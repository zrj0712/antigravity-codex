import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { delimiter, join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const bridge = fileURLToPath(new URL("../scripts/codex-bridge.mjs", import.meta.url));
const win = process.platform === "win32";

// The fake CLI records the exact argv, stdin and recursion marker it received.
const stub = `#!/usr/bin/env node
const fs = require("node:fs");
const args = process.argv.slice(2);
if (args[0] === "--version") { console.log("codex-cli stub"); process.exit(0); }
if (args[0] !== "exec") process.exit(2);
if (args[1] === "--help") {
  if (process.env.HELP_MODE === "error") process.exit(1);
  console.log(process.env.HELP_MODE === "legacy" ? "  --sandbox" : "  --approve-for-me, --not-so-yolo");
  process.exit(0);
}
if (process.env.CALL_LOG) fs.appendFileSync(process.env.CALL_LOG, "x");
if (process.env.DENIED) { console.error("blocked by policy"); process.exit(1); }
const prompt = fs.readFileSync(0, "utf8");
const depth = process.env.ANTIGRAVITY_CODEX_DEPTH;
const answer = process.env.REPLY || JSON.stringify({args, prompt, depth});
if (process.env.TOUCH) fs.writeFileSync(process.env.TOUCH, "updated");
if (process.env.WAIT) setTimeout(() => {}, 20000);
fs.writeFileSync(args[args.indexOf("-o") + 1], answer);
console.log(JSON.stringify({type:"thread.started",thread_id:"id-1"}));
console.log(JSON.stringify({type:"item.completed",item:{type:"command_execution",exit_code:0,status:"completed",...(process.env.CMD_OUT?{aggregated_output:process.env.CMD_OUT}:{})}}));
if (process.env.CMD_FAIL) console.log(JSON.stringify({type:"item.completed",item:{type:"command_execution",exit_code:1,status:"failed",aggregated_output:process.env.CMD_FAIL}}));
const usage = process.env.USAGE_JSON ? JSON.parse(process.env.USAGE_JSON) : {output_tokens:7};
process.stdout.write(JSON.stringify({type:"turn.completed",usage}));
`;

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), "ag-bridge-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const bin = join(dir, "bin");
  const cwd = join(dir, "中文 repo");
  const home = join(dir, "config");
  for (const path of [bin, cwd, home, join(cwd, "backend")]) mkdirSync(path);
  const env = { ...process.env, CODEX_HOME: home, ANTIGRAVITY_CODEX_DEPTH: "0", ANTIGRAVITY_CODEX_DEFAULT_SANDBOX: "",
    ANTIGRAVITY_CODEX_DEFAULT_APPROVAL: "", HELP_MODE: "", CALL_LOG: "", DENIED: "",
    ANTIGRAVITY_CODEX_MODEL: "test-standard", ANTIGRAVITY_CODEX_ADVANCED_MODEL: "test-advanced" };
  for (const key of Object.keys(env)) {
    if (key.toUpperCase() === "PATH") env[key] = bin + delimiter + env[key];
    if (/^GIT_(DIR|WORK_TREE|INDEX_FILE|COMMON_DIR)$/.test(key)) delete env[key];
  }
  if (win) {
    const target = join(bin, "node_modules", "@openai", "codex", "bin");
    mkdirSync(target, { recursive: true });
    writeFileSync(join(bin, "codex.cmd"), "@exit /b 99");
    writeFileSync(join(target, "codex.js"), stub);
  } else {
    writeFileSync(join(bin, "codex"), stub, { mode: 0o755 });
  }
  const git = (...args) => execFileSync("git", args, { cwd, env, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
  git("init", "-q");
  git("config", "user.name", "Test");
  git("config", "user.email", "test@example.invalid");
  git("config", "commit.gpgsign", "false");
  git("config", "core.autocrlf", "false");
  writeFileSync(join(cwd, "front.txt"), "base\n");
  git("add", ".");
  git("commit", "-qm", "base");
  const call = (args, extra = {}, input = "") => {
    const res = spawnSync(process.execPath, [bridge, ...args], {
      cwd, encoding: "utf8", env: { ...env, ...extra }, timeout: 15000, input,
    });
    assert.ifError(res.error);
    return res;
  };
  let id = 0;
  const dispatch = (args, extra, expected = 0, input) => {
    const out = join(dir, "out-" + ++id);
    const res = call([...args, "--no-runtime-hints", "--out-dir", out, "--json-summary"], extra, input);
    assert.equal(res.status, expected, res.stderr + res.stdout);
    const result = JSON.parse(res.stdout);
    assert.equal(result.codexVersion, "codex-cli stub");
    assert.equal(JSON.parse(readFileSync(result.resultPath)).exitCode, expected);
    return result;
  };
  return { dir, cwd, git, call, dispatch };
}

test("UTF-8 stdin, glob, pre-existing work, JSONL without final newline", t => {
  const { cwd, dispatch } = fixture(t);
  writeFileSync(join(cwd, "front.txt"), "unrelated");
  const prompt = '测试 "quotes" & $HOME\n第二行';
  const result = dispatch(["run", "--stdin", "--strict-scope", "--allow-paths", "backend/**"],
    { TOUCH: "backend/订单.md" }, 0, prompt);
  assert.deepEqual(result.touchedDuringRun.map(f => f.path), ["backend/订单.md"]);
  assert.equal(result.scopeOk, true);
  assert.equal(result.commandStats.succeeded, 1);
  assert.equal(result.usage.output_tokens, 7);
  assert.equal(result.threadId, "id-1");
  const received = JSON.parse(result.finalMessage);
  assert.equal(received.prompt, prompt);
  assert.equal(received.depth, "1");
  assert.deepEqual(received.args.slice(0, 2), ["exec", "--approve-for-me"]);
  assert.ok(!received.args.includes("-s") && !received.args.some(arg => arg.startsWith("approval_policy=")));
  assert.equal(result.approvalPolicy, "auto-review");
  assert.equal(result.approvalFallback, null);
  assert.ok(received.args.includes("--ignore-user-config"));
  assert.ok(received.args.includes("test-standard"));
});

test("strict scope catches edits to an already dirty file", t => {
  const { cwd, dispatch } = fixture(t);
  writeFileSync(join(cwd, "front.txt"), "dirty");
  const result = dispatch(["run", "--message", "edit", "--strict-scope", "--allow-paths", "backend/"],
    { TOUCH: "front.txt" }, 3);
  assert.equal(result.scopeOk, false);
  assert.deepEqual(result.scopeViolations, ["front.txt"]);
});

test("sandbox is set on exec before each subcommand", t => {
  const { dispatch } = fixture(t);
  for (const mode of ["review", "resume", "fork", "discuss"]) {
    const args = mode === "review" ? ["--uncommitted"] : ["--session", "test", "--message", "go"];
    const res = dispatch([mode, "--preset", "backend", ...args]);
    const sent = JSON.parse(res.finalMessage).args;
    if (["review", "discuss"].includes(mode)) {
      assert.deepEqual(sent.slice(0, 4), ["exec", "-s", "read-only", mode === "discuss" ? "resume" : mode]);
      assert.ok(sent.includes("approval_policy=never"));
      assert.equal(res.approvalPolicy, "never");
    } else {
      assert.deepEqual(sent.slice(0, 3), ["exec", "--approve-for-me", mode]);
      assert.ok(!sent.includes("-s"));
      assert.equal(res.approvalPolicy, "auto-review");
    }
  }
});

test("bad options, missing scope and recursion stop before dispatch", t => {
  const { call, dir } = fixture(t);
  for (const args of [
    ["review", "--bypass-all"], ["discuss", "--sandbox", "workspace-write"],
    ["review", "--uncommitted", "--base", "main"], ["run", "--preset", "constructor"],
    ["run", "--strict-scope"], ["run", "--message", "one", "--stdin"],
    ["run", "--message", "go", "--cd", dir, "--strict-scope", "--allow-paths", "backend/"],
    ["run", "--message", "go", "--out-dir", dir], ["run", "--timeout", "30000000h"],
    ["worktree", "create", "--copy-contract", "../escape.txt"],
  ]) assert.equal(call(args).status, 2, args.join(" "));
  assert.equal(call(["run", "--message", "x"], { ANTIGRAVITY_CODEX_DEPTH: "1" }).status, 4);
});

test("nested schema errors name the field, valid review succeeds", t => {
  const { dispatch } = fixture(t);
  const reply = { verdict: "approve", summary: "ok", findings: [], next_steps: [] };
  const args = ["adversarial-review", "--uncommitted"];
  assert.equal(dispatch(args, { REPLY: JSON.stringify(reply) }).schemaValid, true);
  reply.findings.push({severity: "low", title:"T", body:"B", file:"x", line_start:1, line_end:1,
    confidence: 2, recommendation:"R"});
  const res = dispatch(args, { REPLY: JSON.stringify(reply) }, 1);
  assert.equal(res.status, "schema_error");
  assert.match(res.failureReason, /findings\[0\]\.confidence/);
});

test("binary patch round-trips new files without staging them", t => {
  const { dir, git, cwd, call } = fixture(t);
  const patch = join(dir, "changes.patch");
  writeFileSync(join(cwd, "front.txt"), "edited\n");
  writeFileSync(join(cwd, "new.bin"), Buffer.from([0, 255, 1]));
  const args = ["worktree", "diff", "--worktree", cwd, "--out", patch, "--include-untracked"];
  const run = call(args);
  assert.equal(run.status, 0, run.stderr);
  assert.equal(git("diff", "--cached"), "");
  git("apply", "--check", "--reverse", patch);
  assert.match(readFileSync(patch, "utf8"), /GIT binary patch/);
  assert.notEqual(call(args).status, 0);
});

test("idle timeout reports 124 even with a partial reply", t => {
  const { dispatch } = fixture(t);
  const res = dispatch(["run", "--message", "wait", "--idle-timeout", "1s"], { WAIT: "1" }, 124);
  assert.equal(res.status, "timeout");
});

test("dry run shows review argv without leaking the brief or creating output", t => {
  const { dir, call } = fixture(t);
  const out = join(dir, "preview");
  const res = call(["adversarial-review", "--uncommitted", "--focus", "private text", "--dry-run", "--out-dir", out]);
  assert.equal(res.status, 0, res.stderr);
  const preview = JSON.parse(res.stdout);
  assert.equal(preview.sandbox, "read-only");
  assert.equal(preview.approvalPolicy, "never");
  assert.ok(preview.argv.includes("approval_policy=never"));
  assert.ok(preview.argv.includes("test-advanced"));
  assert.ok(preview.argv.includes("--output-schema"));
  assert.ok(preview.promptBytes > 0);
  assert.ok(!res.stdout.includes("private text"));
  assert.equal(existsSync(out), false);
});

test("explicit flags and CLI defaults take precedence over routing", t => {
  const { call } = fixture(t);
  const args = ["run", "--dry-run", "--message", "x", "--no-runtime-hints", "--preset", "complex"];
  const preview = (...extra) => JSON.parse(call([...args, ...extra]).stdout).argv;
  const manual = preview("--model", "other", "--effort", "low", "--sandbox", "danger-full-access");
  assert.ok(manual.includes("other") && manual.includes("model_reasoning_effort=low"));
  assert.ok(manual.includes("danger-full-access"));
  const local = preview("--inherit-config-model", "--with-user-config");
  assert.ok(!local.includes("-m") && !local.includes("--ignore-user-config"));
  assert.ok(local.includes("mcp_servers.agy-mcp.enabled=false"));
  const auto = preview("--approval-policy", "auto-review");
  assert.ok(auto.includes("--approve-for-me") && !auto.includes("-s"));
});

test("sandbox defaults respect explicit choices and never upgrade review or discussion", t => {
  const { call } = fixture(t);
  const run = (args, value = "danger-full-access") => call([...args, "--dry-run", "--no-runtime-hints"],
    { ANTIGRAVITY_CODEX_DEFAULT_SANDBOX: value });
  const check = (args, expected, value) => {
    const result = run(args, value);
    assert.equal(result.status, 0, result.stderr);
    const { argv, sandbox } = JSON.parse(result.stdout);
    assert.equal(sandbox, expected);
    assert.deepEqual(argv.slice(0, 3), ["exec", "-s", expected]);
  };
  const task = ["run", "--message", "test", "--preset", "backend"];
  check(task, "danger-full-access");
  check([...task, "--read-only"], "read-only");
  check([...task, "--full-access"], "danger-full-access", "workspace-write");
  check(["fork", "--session", "abc", "--message", "test"], "read-only", "read-only");
  check(["resume", "--session", "abc", "--message", "test"], "danger-full-access");
  check(["review"], "read-only");
  check(["adversarial-review", "--preset", "complex"], "read-only");
  check(["discuss", "--preset", "backend", "--message", "test"], "read-only");
  assert.equal(run(task, "typo").status, 2);
  assert.equal(run(["review", "--full-access"]).status, 2);
  assert.equal(run([...task, "--read-only", "--full-access"]).status, 2);
});

test("workspace approvals follow flag, environment, default precedence and respect sandbox", t => {
  const { call } = fixture(t);
  const preview = (policy, ...flags) => {
    const res = call(["run", "--message", "test", "--dry-run", "--no-runtime-hints", ...flags],
      { ANTIGRAVITY_CODEX_DEFAULT_APPROVAL: policy });
    assert.equal(res.status, 0, res.stderr);
    return JSON.parse(res.stdout);
  };
  for (const policy of ["never", "on-request"]) {
    const p = preview(policy);
    assert.equal(p.approvalPolicy, policy);
    assert.ok(p.argv.includes("approval_policy=" + policy));
    assert.deepEqual(p.argv.slice(0, 3), ["exec", "-s", "workspace-write"]);
    assert.ok(preview(policy, "--approval-policy", "auto-review").argv.includes("--approve-for-me"));
  }
  assert.equal(preview("auto-review", "--approval-policy", "never").approvalPolicy, "never");
  for (const flag of ["--full-access", "--read-only", "--bypass-all"]) {
    const p = preview("auto-review", flag);
    assert.equal(p.approvalPolicy, "never");
    assert.ok(!p.argv.includes("--approve-for-me"));
  }
  assert.equal(call(["run", "--message", "x", "--dry-run"], { ANTIGRAVITY_CODEX_DEFAULT_APPROVAL: "bad" }).status, 2);
  assert.equal(call(["review", "--approval-policy", "on-request"]).status, 2);
  assert.equal(call(["run", "--full-access", "--approval-policy", "auto-review"]).status, 2);
});

test("missing CLI support or failed help probe falls back before dispatch with a warning", t => {
  const { call, dir } = fixture(t);
  for (const mode of ["legacy", "error"]) {
    const log = join(dir, mode + ".calls");
    const res = call(["run", "--message", "test", "--no-runtime-hints", "--json-summary",
      "--out-dir", join(dir, mode)], { HELP_MODE: mode, CALL_LOG: log });
    assert.equal(res.status, 0, res.stderr);
    assert.match(res.stderr, /WARNING .*approval_policy=never/);
    assert.equal(readFileSync(log, "utf8"), "x");
    const result = JSON.parse(readFileSync(JSON.parse(res.stdout).resultPath, "utf8"));
    assert.equal(result.requestedApprovalPolicy, "auto-review");
    assert.equal(result.approvalPolicy, "never");
    assert.match(result.approvalFallback, /workspace-write/);
    const { args } = JSON.parse(result.finalMessage);
    assert.deepEqual(args.slice(0, 3), ["exec", "-s", "workspace-write"]);
    assert.ok(args.includes("approval_policy=never") && !args.includes("--approve-for-me"));
  }
});

test("a denied action never triggers fallback or a second run", t => {
  const { dispatch, dir } = fixture(t);
  const log = join(dir, "attempts");
  const result = dispatch(["run", "--message", "test"], { DENIED: "1", CALL_LOG: log }, 1);
  assert.equal(readFileSync(log, "utf8"), "x");
  assert.equal(result.status, "failed");
  assert.equal(result.approvalPolicy, "auto-review");
  assert.equal(result.approvalFallback, null);
});

test("doctor reports support without a live task", t => {
  const { call, dir } = fixture(t);
  const log = join(dir, "doctor-attempts");
  for (const mode of ["current", "legacy"]) {
    const result = call(["doctor", "--json"], { HELP_MODE: mode, CALL_LOG: log });
    assert.equal(result.status, 0, result.stderr);
    const report = JSON.parse(result.stdout);
    assert.equal(report.capabilities.autoReview, mode === "current");
    assert.equal(report.probe, null);
    assert.equal(existsSync(log), false);
  }
});

test("resume and fork forward --add-dir before subcommand in workspace-write", t => {
  const { call, dir } = fixture(t);
  const extra = join(dir, "shared");
  mkdirSync(extra);
  for (const mode of ["resume", "fork"]) {
    const res = call([mode, "--session", "abc", "--message", "go", "--add-dir", extra, "--dry-run", "--no-runtime-hints"]);
    assert.equal(res.status, 0, res.stderr);
    const { argv } = JSON.parse(res.stdout);
    const addIdx = argv.indexOf("--add-dir");
    const subIdx = argv.indexOf(mode);
    assert.ok(addIdx > 0 && addIdx < subIdx, argv.join(" "));
    assert.equal(argv[addIdx + 1], extra);
  }
  assert.equal(call(["resume", "--session", "abc", "--message", "go", "--add-dir", extra, "--read-only"]).status, 2);
});

test("adversarial-review switches to manifest-only mode above --max-diff-bytes", t => {
  const { cwd, dispatch } = fixture(t);
  writeFileSync(join(cwd, "front.txt"), "x".repeat(200) + "\n");
  writeFileSync(join(cwd, "new.txt"), "untracked\n");
  const res = dispatch(["adversarial-review", "--uncommitted", "--max-diff-bytes", "32"],
    { REPLY: JSON.stringify({ verdict: "approve", summary: "ok", findings: [], next_steps: [] }) });
  const brief = readFileSync(res.briefPath, "utf8");
  assert.match(brief, /Manifest-only mode/);
  assert.match(brief, /new\.txt/);
  assert.match(brief, /untrusted data/);
  assert.ok(!brief.includes("x".repeat(150)));
  assert.equal(callBadOption(t, ["adversarial-review", "--max-diff-bytes", "-1"]), 2);
});

function callBadOption(t, args) {
  return fixture(t).call(args).status;
}

test("compact stdout truncates UTF-16 safely and --compact-json omits allDirtyFiles", t => {
  const { dir, call } = fixture(t);
  const longText = "abcdefghij😀klmnop";
  const out1 = join(dir, "compact-text");
  const textRun = call(["run", "--message", "x", "--no-runtime-hints", "--max-output-chars", "11", "--out-dir", out1],
    { REPLY: longText });
  assert.equal(textRun.status, 0, textRun.stderr);
  assert.match(textRun.stdout, /terminal=turn\.completed/);
  assert.match(textRun.stdout, /approval=auto-review/);
  assert.match(textRun.stdout, /gates: policyErrors=0 scopeOk=true scopeViolations=0 touched=0/);
  assert.match(textRun.stdout, /abcdefghij\n\.\.\. \[truncated/);
  assert.ok(!textRun.stdout.includes("\uD83D"), "must not split surrogate pair");
  assert.match(textRun.stdout, /final\.txt/);

  const out2 = join(dir, "compact-json");
  const jsonRun = call(["run", "--message", "x", "--no-runtime-hints", "--compact-json", "--max-output-chars", "5", "--out-dir", out2],
    { REPLY: "0123456789" });
  assert.equal(jsonRun.status, 0, jsonRun.stderr);
  const lines = jsonRun.stdout.trim().split(/\r?\n/);
  assert.equal(lines.length, 1);
  const digest = JSON.parse(lines[0]);
  assert.equal(digest.finalPreview, "01234");
  assert.equal(digest.previewTruncated, true);
  assert.equal(digest.approvalPolicy, "auto-review");
  assert.equal(Object.hasOwn(digest, "allDirtyFiles"), false);
});

test("discuss avoids double-wrapping peer_context and passes raw text on resume", t => {
  const { dispatch } = fixture(t);
  const wrapped = "<peer_context>\ncustom\n</peer_context>\n<topic>\nhello\n</topic>";
  const fresh = dispatch(["discuss", "--message", wrapped]);
  const freshPrompt = JSON.parse(fresh.finalMessage).prompt;
  assert.equal((freshPrompt.match(/<peer_context>/g) || []).length, 1);
  assert.match(freshPrompt, /<grounding_rules>/);
  const resumed = dispatch(["discuss", "--session", "id-1", "--message", "follow up"]);
  assert.equal(JSON.parse(resumed.finalMessage).prompt, "follow up");
});

test("reports briefBytes, command outputBytes (including failures), and uncachedInputTokens", t => {
  const { dir, call } = fixture(t);
  const prompt = "检查中文";
  const okOut = "成功输出";
  const failOut = "err!";
  const expectedBriefBytes = Buffer.byteLength(prompt, "utf8");
  const expectedOutBytes = Buffer.byteLength(okOut, "utf8") + Buffer.byteLength(failOut, "utf8");
  const usage = { input_tokens: 1000, cached_input_tokens: 750, output_tokens: 20, reasoning_output_tokens: 5 };
  const extraEnv = { CMD_OUT: okOut, CMD_FAIL: failOut, USAGE_JSON: JSON.stringify(usage) };

  const out1 = join(dir, "metrics-text");
  const textRun = call(["run", "--message", prompt, "--no-runtime-hints", "--out-dir", out1], extraEnv);
  assert.equal(textRun.status, 0, textRun.stderr);
  assert.match(textRun.stdout, /usage: in=1000 \(cached=750 uncached=250\) out=20 reasoning=5/);
  assert.match(textRun.stdout, /brief=0\.0KiB/);
  assert.match(textRun.stdout, /cmds=2 \(ok=1 fail=1 out=0\.0KiB\)/);
  const result = JSON.parse(readFileSync(join(out1, "result.json"), "utf8"));
  assert.equal(result.briefBytes, expectedBriefBytes);
  assert.equal(result.uncachedInputTokens, 250);
  assert.equal(result.commandStats.outputBytes, expectedOutBytes);

  const out2 = join(dir, "metrics-json");
  const jsonRun = call(["run", "--message", prompt, "--no-runtime-hints", "--compact-json", "--out-dir", out2], extraEnv);
  assert.equal(jsonRun.status, 0, jsonRun.stderr);
  const digest = JSON.parse(jsonRun.stdout);
  assert.equal(digest.briefBytes, expectedBriefBytes);
  assert.equal(digest.uncachedInputTokens, 250);
  assert.equal(digest.commandStats.outputBytes, expectedOutBytes);
});

test("warns on stderr for oversized write briefs without corrupting JSON stdout", t => {
  const { dir, cwd, call } = fixture(t);
  const bigBrief = join(dir, "big-brief.txt");
  writeFileSync(bigBrief, "a".repeat(12 * 1024 + 100), "utf8");

  const compactRun = call([
    "run", "--brief", bigBrief, "--no-runtime-hints", "--compact-json", "--out-dir", join(dir, "big-compact"),
  ]);
  assert.equal(compactRun.status, 0, compactRun.stderr);
  assert.match(compactRun.stderr, /codex-bridge: NOTE brief is 12\.1KiB/);
  assert.equal(JSON.parse(compactRun.stdout).briefBytes, 12 * 1024 + 100);

  const jsonRun = call([
    "run", "--brief", bigBrief, "--no-runtime-hints", "--json-summary", "--out-dir", join(dir, "big-json"),
  ]);
  assert.equal(jsonRun.status, 0, jsonRun.stderr);
  assert.match(jsonRun.stderr, /codex-bridge: NOTE brief is 12\.1KiB/);
  assert.equal(JSON.parse(jsonRun.stdout).briefBytes, 12 * 1024 + 100);

  writeFileSync(join(cwd, "front.txt"), "z".repeat(13 * 1024) + "\n", "utf8");
  const reviewRun = call([
    "adversarial-review", "--uncommitted", "--no-runtime-hints", "--compact-json", "--out-dir", join(dir, "big-review"),
  ], { REPLY: JSON.stringify({ verdict: "approve", summary: "ok", findings: [], next_steps: [] }) });
  assert.equal(reviewRun.status, 0, reviewRun.stderr);
  assert.doesNotMatch(reviewRun.stderr, /NOTE brief is/);
  assert.ok(JSON.parse(reviewRun.stdout).briefBytes > 0);
});
