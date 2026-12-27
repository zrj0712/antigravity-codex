# Compact Brief & Delta Templates

Write briefs as UTF-8 files outside the repo and pass via `--brief <file>`. Target **2–6 KiB** normally (up to 8 KiB for complex tasks; bridge notes on stderr above 12 KiB). Keep outcomes, frozen contracts, UI specifics, and boundaries exact — omit line-by-line pseudo-code and never include credentials or paste large files Codex can read itself.

## 1. Standard Implementation Skeleton (`run --structured`)

```xml
<task>
Outcome: [Observable behavior, including failure/empty states]
Entry points (line ranges only if already known):
- path/to/file.ts (symbolName) — [role]
Frozen contracts (do not change):
- [Exact signature/schema/error semantics/invariants; exact UI copy or reference if appearance matters]
Writable paths: [backend/..., tests/backend/...]
Forbidden paths & non-goals: [frontend/, lockfiles, preserve existing dirty work]
Constraints:
- Batch related file reads into fewer commands (avoid small 5–15 line micro-reads) and scope `git diff --stat -- <writable_paths>`.
- Stopping rule: after edits, run permitted checks and inspect the scoped diff once; if a check is unavailable, report `not_run` with the reason — avoid repeated speculative rereads unless investigating a concrete defect.
- Do NOT stage, commit, push, or delegate further.
- Keep output concise; fill schema arrays with [] when empty; do not quote large code blocks.
</task>

<verification_loop>
Permitted fast check (module-scoped compile/typecheck/unit test if known-fast):
- [Exact command; watch build artifacts against --strict-scope]
Deferred slow/device/E2E checks (owned by Antigravity — do not run):
- [Optional command or "none"]
If a permitted check cannot run in this environment, mark it `not_run` with a brief reason.
</verification_loop>
```

*Add only when relevant:*
- **Migration:** Rollback plan, lock/backfill risk, and scratch-DB apply → rollback → re-apply check.
- **Investigation / read-only:** State "Do NOT modify files", symptoms, exact reproduction command, and ask for root cause + minimal fix plan grounded in `file:line`.

## 2. Rework Delta (`resume --session <threadId>`)

```xml
<delta>
Fix only the following; leave all other files untouched:
1. [file:line — concrete defect & expected behavior]
Re-run: [exact check command]. Do NOT stage, commit, or push. Keep response concise.
</delta>
```

## 3. `discuss → resume` Transition (Reuse Prompt Cache)

Pass explicit write sandbox (`--sandbox workspace-write`, optionally `--add-dir` if needed) when resuming a read-only `discuss` thread:

```xml
<delta>
Decision confirmed; the earlier read-only constraint is superseded for this turn.
Writable paths: [backend/..., tests/backend/...] (do NOT touch anything else).
Implement: [1-3 concrete bullets referencing agreed plan].
Verify: [exact command]. Do NOT stage, commit, or push. Keep response concise.
</delta>
```

## 4. Peer Discussion (`discuss`)

Pass a **plain-text** brief (the bridge automatically wraps it in `<peer_context>`, `<topic>`, and `<grounding_rules>` — do not duplicate those XML tags):

```text
Inspect only: [paths/line ranges].
Context: [2-3 sentences + hard constraints].
Question: [Exact tradeoffs/assumptions to stress-test].
Reply concisely (< 600 words, no whole-file dumps).
```
