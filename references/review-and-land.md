# Review, Failure Recovery & Worktree Landing

## 1. Gate Check & Failure Recovery

Check stdout gates first (`status`, `exit`, `terminal`, `approval`, `policyErrors`, `scopeOk`, `scopeViolations`, `touched`, `schemaValid`, `taskStatus`/`verdict`). Only open `result.json` or `final.txt` when truncated detail is needed or any gate fails.

- `codex_unavailable` (`127`): Install `@openai/codex` and run `codex login`.
- `approvalFallback` present: CLI lacked `--approve-for-me` or help probe failed; report fallback to `workspace-write + never`.
- Denial / `policyErrors > 0`: **Never retry by removing protections.** Inspect `stderr.txt` and report the denial clearly.
- Windows `0xC0070005` / sandbox exec error: Run `node "$bridge" doctor` to verify `windows.sandbox` and `WindowsApps` PATH stripping.
- `timeout` (`124`): Inspect `touchedDuringRun` and `events.jsonl` first; narrow the brief before resuming.
- `scope_violation` (`3`): Inspect `scopeViolations` and diffs before deciding whether to revert or adjust scope.
- `schema_error` (`1`): Re-ask for schema-compliant JSON via `resume --session <threadId>` (often indicates an incomplete or blocked turn).

## 2. Independent Verification (Never Trust Self-Reports)

1. **Modified tests first:** If `touchedDuringRun` includes existing test files, inspect their diffs before trusting green tests (check for weakened assertions, `.skip`, or mocked-out real paths).
2. **Re-run checks yourself:** Run repo test, typecheck, lint, and build commands in Antigravity's shell (check exit codes & summaries first; expand diagnostics on failure). For migrations, test apply → rollback → re-apply on a scratch DB.
3. **Anti-pattern sweep:** Scan `git diff` + untracked files for hardcoded/stubbed success paths, swallowed exceptions, auth/tenant filter gaps, check-then-act races / missing idempotency, phantom imports, duplicate abstractions, and unrelated reformatting.

## 3. Independent Adversarial Review & Landing

- For risky changes, run a **fresh, read-only** review (avoids anchoring bias; automatically switches to manifest-only when diff > `--max-diff-bytes`, default 32 KiB):
  ```powershell
  node "$bridge" adversarial-review --cd "$repo" --uncommitted --focus "auth, transactions, contract drift" --compact-json
  ```
- **Rework:** Send concise deltas via `resume --session <threadId>` and re-verify.
- **Worktree landing:** Run `worktree diff` (inspect untracked files before passing `--include-untracked`), check and apply the patch to the main repo, re-run integrated checks, then `worktree remove`.
- **Report clearly:** Surface Codex's design decisions, residual risks, and uninspected files. Commit only when asked.
