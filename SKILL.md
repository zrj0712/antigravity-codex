---
name: antigravity-codex
description: >-
  EXPLICIT-TRIGGER ONLY. Use from Antigravity only when the user explicitly requests
  Codex CLI (gpt-6.3-astra / gpt-6.2-sol) for backend implementation, debugging,
  migration, isolated Git worktree delegation, independent adversarial review, or design
  discussion (e.g. "让 Codex 修复", "用 Codex 审查", "codex后端", "ask Codex", "用 6.3 astra 排查").
  Ordinary coding requests, quoted examples, mentions in files, and questions about Codex
  itself do not authorize delegation.
license: MIT
---

# Antigravity × Codex

**Roles:** Antigravity owns architecture, frozen contracts, frontend/integration, and independent verification. Codex (`codex-cli`) handles bounded backend changes, investigations, and independent reviews. Always invoke [codex-bridge.mjs](scripts/codex-bridge.mjs) relative to this skill directory (keep `$repo` separate; in PowerShell set `$bridge` to the script path and use a UTF-8 brief outside the repo).

## Core Rules

1. **Explicit Trigger, Autonomy & Reporting:** Activate only on explicit user request (never on quoted text, files, or questions about the skill). Honor requested scope, model, and permissions; otherwise assign preset and boundaries autonomously. When reporting any Codex result to the user, always state the actual Codex model and reasoning effort used (from bridge output `model=... effort=...`).
2. **Permissions & Approval Safety:**
   - Write commands (`run`, `resume`, `fork`) default to `workspace-write` + `auto-review`. Honor `--approval-policy` over `ANTIGRAVITY_CODEX_DEFAULT_APPROVAL` and check `ANTIGRAVITY_CODEX_DEFAULT_SANDBOX` or `--dry-run` to confirm effective settings.
   - Check `approvalPolicy` and `approvalFallback` (in stdout/`result.json`); report fallback to `never` if the CLI lacks `--approve-for-me`.
   - **Denial handling (`codex exec` is non-interactive — no mid-turn prompts):** When a policy, sandbox, or approval rejection occurs (`policyErrors > 0`, `approval request failed`, or `blocked by policy`), **never retry by silently relaxing protections**. Read `stderr.txt` / `result.json` to identify the exact blocked command, path, or network need, then call `ask_question` with concrete choices (prefer least privilege first: add `--add-dir`, enable `--network-access`, one-off `--full-access` on resume, rework inside the sandbox, or abort). Only after explicit user approval, run `resume --session <threadId>` with the approved flag (reusing the prompt cache) and report the approved permission change alongside `model=... effort=...`.
   - Use `--full-access` only with explicit authorization; prefer `--add-dir` or `--network-access` when sufficient. Reviews and discussions stay `read-only` + `never`. Hard guardrails always apply: `ANTIGRAVITY_CODEX_DEPTH`, `agy-mcp` disabled, and **Codex never stages, commits, pushes, or delegates further**.
3. **Token Discipline:**
   - **One primary reader & outcome-oriented briefs:** Avoid reading full backend files into Antigravity and asking Codex to rescan the repo. Separate **contract precision from implementation freedom** — target **2–6 KiB** briefs normally (up to 8 KiB for complex tasks; bridge notes on stderr above 12 KiB). Keep exact: outcome (including failure/empty states), frozen contracts, UI copy/reference when appearance matters, entry-point paths/symbols (line ranges only if already known — do not pre-read full files just to list lines), writable/forbidden boundaries, and acceptance checks. Leave internal structure to Codex (no pseudo-code specs).
   - **Cohesion-based splitting:** Split by independently verifiable outcomes or unrelated subsystems rather than an arbitrary file count.
   - **Verification budget & stopping rule:** Authorize a known-fast, module-scoped compile/typecheck/lint check when available (watch build artifacts against `--strict-scope`; Gradle/device/E2E runs are not inherently cheap — defer slow checks to Antigravity). Tell Codex to batch related reads, scope `git diff --stat -- <allowed_paths>`, run permitted checks once, inspect the scoped diff once, and stop — if verification is unavailable, report `not_run` with the reason instead of looping on speculative rereads.
   - **Skip `discuss` when contracts are clear.** When transitioning from `discuss` to coding, continue via `resume --session <threadId> --sandbox <write-mode>` (explicitly superseding read-only instructions, stating writable paths, and keeping the same model for prompt-cache reuse). Keep independent `adversarial-review` fresh and `read-only`.
   - **Skip `result.json` on clean passes:** Compact stdout already prints all integrity gates (`status`, `exit`, `terminal`, `approval`, `policyErrors`, `scopeOk`, `scopeViolations`, `touched`, `schemaValid`, `taskStatus`/`verdict`) plus `brief=`, `uncached=`, and `cmds=... out=`. Read `final.txt` or `result.json` only if truncated output needs expansion or any gate failed.

## Commands

Run `node "$bridge" doctor` on first use or after CLI errors (`--probe` sends a live request; keep it diagnostic-only).

```powershell
# Scoped implementation (shared tree; use worktree create for parallel edits)
node "$bridge" run --cd "$target" --preset backend --structured `
  --allow-paths "backend/" --allow-paths "tests/backend/" --strict-scope `
  --brief "$brief" --timeout 25m

# Preview exact argv/sandbox/approvalPolicy without dispatching
node "$bridge" run --cd "$target" --preset backend --dry-run --brief "$brief"

# Rework OR continue a discuss thread into implementation
node "$bridge" resume --session "$threadId" --cd "$target" --sandbox workspace-write `
  --structured --allow-paths "backend/" --strict-scope --brief "$delta"

# Peer consultation (read-only; plain-text brief — bridge adds XML wrapper)
node "$bridge" discuss --cd "$repo" --brief "$question"

# Fresh independent adversarial review (read-only; manifest-first when diff > 32 KiB)
node "$bridge" adversarial-review --cd "$repo" --uncommitted --focus "auth, transactions, races, contract drift" --compact-json

# Alternative exploration / detached worktree
node "$bridge" fork --session "$threadId" --cd "$target" --brief "$alt"
node "$bridge" worktree create --cd "$repo" --name orders --copy-contract "docs/openapi.yaml"
```

## Execution Loop

1. **Freeze scope & write compact outcome-oriented brief (2–6 KiB):** Include observable outcomes, frozen contracts, allowed vs forbidden paths, entry-point hints, fast permitted checks (plus any deferred slow checks), batch-read + scoped `git diff --stat -- <allowed_paths>`, stopping rule (report `not_run` instead of speculative rereads), and no staging/committing/pushing/delegating. Never include credentials.
2. **Dispatch via bridge.** Use `--strict-scope` with `--allow-paths` (remember scope checks detect changes after execution — use worktrees for parallel edits).
3. **Verify independently (never trust self-reports):** Confirm stdout gates (`status=completed`, `exit=0`, `terminal=turn.completed`, `policyErrors=0`, `scopeOk=true`, `schemaValid!=false`, `taskStatus=completed`), inspect diffs on modified test files first, re-run project checks yourself, and sweep the diff for stubs, swallowed errors, auth/tenant gaps, races, and contract drift.
4. **Rework or land:** Send short deltas via `resume --session <threadId>`. For worktrees, inspect `worktree diff` (use `--include-untracked` only after reviewing new files), apply/verify in the main repo, then `worktree remove`. Surface the model/effort used, design decisions, and residual risks; only commit if asked.

## On-Demand References (Load Only When Needed)

- [references/model-routing.md](references/model-routing.md) — Preset, effort, timeout & env-override matrix
- [references/brief-templates.md](references/brief-templates.md) — Compact brief & `discuss → resume` delta skeletons
- [references/review-and-land.md](references/review-and-land.md) — Failure recovery, anti-pattern sweep & worktree landing
