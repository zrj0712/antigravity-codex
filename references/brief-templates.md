# Compact Brief & Delta Templates

Write briefs as UTF-8 files outside the repo and pass via `--brief <file>`. Keep them self-contained and concise — never include credentials or paste large files Codex can read itself.

## 1. Standard Implementation Skeleton (`run --structured`)

```xml
<task>
Goal: [One sentence]
Targets (read these first; no broad repo scans):
- path/to/file.ts:40-120 — [responsibility]
Contracts (frozen — do not change):
- [Exact endpoint/schema/error contract]
Writable paths: [backend/..., tests/backend/...]
Forbidden paths: [frontend/, lockfiles, unrelated modules]
Constraints:
- Do NOT stage, commit, push, or delegate further.
- Keep output concise; fill schema arrays with [] when empty; do not quote large code blocks.
</task>

<verification_loop>
Run and report exact commands and pass/fail outcomes:
- [Exact test / typecheck / lint command]
If a check cannot run in this environment, mark it `not_run` with a brief reason.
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
