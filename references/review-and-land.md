# Independent Review, Verification & Landing Checklist

Codex implements in its sandbox; **Antigravity owns verification, integration, and Git landing**. Never trust Codex's self-reported `verification` or `changed_files` on faith.

---

## 1. Check Run Integrity First (`result.json`)

Before inspecting code, verify every health signal in `result.json`:
- `status === "completed"` and `exitCode === 0` and `terminalEvent === "turn.completed"`
- `policyOrApprovalErrors` is empty. Inspect `requestedApprovalPolicy`, `approvalPolicy` and `approvalFallback` before diagnosing failed commands. Check which verification steps actually ran.
- `scopeOk` is true and `scopeViolations` is empty (if non-empty, inspect every out-of-scope file before accepting or reverting it)
- For `--structured` implementation runs, `schemaValid === true` and `parsedOutput.status === "completed"`

If the run failed, timed out, or was aborted: **never reflexively run `git checkout` or `git clean`**. Inspect `git status`, `git diff`, `git diff --cached`, and untracked files first so partial evidence is not destroyed.

---

## 2. Inspect Modified Tests Before Running Gates

If `touchedDuringRun` includes pre-existing test files, inspect their diffs **first**:
- Did Codex weaken assertions (e.g., exact equality → truthy/contains)?
- Did Codex add `.skip`, `xit`, `@pytest.mark.skip`, or comment out assertions?
- Did Codex change mocks in a way that bypasses the real code path?

Unrequested edits to existing tests are contract changes — flag them or send a rework delta via `resume --session <threadId>`.

---

## 3. Re-Run Verification Gates Independently

Run the project's actual test, typecheck, lint, and build commands from Antigravity's own shell and read the full output:
- Unit & integration tests (backend package-scoped, then full suite if cross-cutting)
- Typechecker / compiler / linter
- For **migrations**: apply → rollback → re-apply on a clean scratch DB and check schema drift
- For **API endpoints**: confirm request/response shapes match the frozen contract used by the frontend (run E2E / contract test if available)
- For **removals / renames**: grep the entire repo for dangling references

---

## 4. Backend Implementer Anti-Pattern Sweep

Even when tests pass, check the diff (`git diff` + every untracked file) for common generated-code flaws:
1. **Hardcoded / stubbed success paths** (canned `{ ok: true }`, fallback mock data in production code).
2. **Swallowed exceptions** (`catch (e) { return null; }` hiding DB/network failures instead of surfacing or mapping errors per contract).
3. **Auth / tenant boundary gaps** (missing ownership/tenant filter in SQL/ORM queries, trusting client-supplied user IDs, missing authorization middleware).
4. **Concurrency & idempotency gaps** (check-then-act races without DB unique constraints/transactions, non-atomic balance/quota updates, unsafe retry loops).
5. **Unverified imports or phantom APIs** (check against `package.json` / `pyproject.toml` / lockfile).
6. **Duplicate abstractions** (introducing a second HTTP client, logger, error class, or DB helper beside the repo's existing one).
7. **Scope creep / root reformatting** (touching frontend files, lockfiles, or unrelated modules).

---

## 5. Independent Adversarial Review (When Worth It)

When a second review is within scope, consider a **fresh, read-only** adversarial review using the configured advanced model:

```powershell
node "$bridge" adversarial-review --cd "<repo>" --uncommitted --focus "auth, transaction safety, and contract compatibility"
```

**Why a fresh session?** Reusing the implementation thread causes anchoring bias — an independent read-only session actively tries to break the change.

---

## 6. Rework vs. Land

- **Needs fixes:** Send a concise delta prompt via `resume --session <threadId>` (do not resend the whole brief). Re-run checks 1–4 after rework.
- **Ready to land:**
  - If Codex worked in a bridge-managed worktree, inspect `worktree diff`, check untracked files, include approved new files with `--include-untracked`, and check the patch against the main workspace before applying, re-run integrated frontend+backend checks, then remove the temporary worktree.
  - **Surface, don't absorb:** Report Codex's design decisions, residual risks, and any non-blocking nitpicks clearly to the user.
  - Only commit if the user requested a commit or explicitly opted into an auto-commit queue.
