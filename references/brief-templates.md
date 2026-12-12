# Brief & Prompt Templates for Codex

Prompt conventions adapted and modified for Antigravity from OpenAI’s codex-plugin-cc (Apache-2.0). See [NOTICE](../NOTICE).

Codex starts every fresh `run` in an isolated process with **zero memory of your Antigravity conversation**. Anything not in the brief or in the working tree does not exist to Codex.

Prefer compact XML-tagged blocks over rambling prose. Include only the blocks the task needs.

---

## 1. Backend Feature Implementation (Primary Template)

Use with `node codex-bridge.mjs run --preset backend --structured --allow-paths <backend-dir> ...`.

```xml
<task>
Task ID: BE-001
Objective: [1-2 sentences stating exact observable backend behavior to build]

Frozen Contract (source of truth — do NOT alter):
- [path/to/openapi.yaml or packages/contracts/orders.ts or prisma/schema.prisma]
- [Key request/response fields, status codes, error codes, auth invariants]

Scope & Ownership:
- Writable paths: [e.g. backend/src/orders/**, backend/tests/orders/**]
- Read-only reference paths: [e.g. packages/contracts/**, frontend/**]
- Forbidden: Do NOT touch frontend files, root config/lockfiles, or unrelated modules. Do NOT upgrade or add dependencies unless explicitly authorized below.
- Dependency policy: [No new dependencies / Allowed: <pkg>]

Key Invariants & Edge Cases:
- [e.g. Concurrent duplicate requests with the same Idempotency-Key create exactly one order]
- [e.g. Return 409 Conflict with existing error shape on key mismatch]
</task>

<default_follow_through_policy>
Default to the most reasonable low-risk interpretation consistent with existing repository conventions and keep going. Only stop with status "blocked" if a missing detail materially alters the frozen contract, data safety, or security boundary.
</default_follow_through_policy>

<completeness_contract>
Implement the task completely before stopping: handlers, validation, service/domain logic, persistence/queries, error mapping, and automated tests covering both happy paths and failure/edge cases.
</completeness_contract>

<verification_loop>
Run these exact package-scoped checks before finishing and fix any failures they surface:
  [exact test command, e.g. pnpm --filter api test]
  [exact typecheck/lint command, e.g. pnpm --filter api typecheck]
Confirm only files inside Writable paths were modified.
</verification_loop>

<action_safety>
Keep changes strictly scoped to this task. No unrelated refactors, renames, or root-wide reformatting.
Do NOT run git add, git commit, or git push — Antigravity verifies the diff and handles authorized Git operations.
Do NOT invoke agy-mcp or recursive external agent tools.
</action_safety>

<structured_output_contract>
Return valid JSON matching the attached output schema (status, summary, changed_files, verification, design_decisions, residual_risks, blockers).
</structured_output_contract>
```

---

## 2. Backend Bugfix / Root-Cause Fix

Use with `--preset complex` (or `--preset deep-bug` for concurrency/distributed bugs).

```xml
<task>
Investigate and fix: [exact symptom, failing test name, error trace, or repro steps].
Writable paths: [paths]. Leave all unrelated files untouched.
</task>

<missing_context_gating>
Do not guess missing repository facts, library APIs, or runtime state. Inspect the actual files and installed dependencies, or report explicitly what remains unknown.
</missing_context_gating>

<completeness_contract>
Identify the true root cause, implement the smallest safe fix, add a regression test that fails without the fix and passes with it, and check for sibling occurrences of the same bug pattern within the allowed scope.
</completeness_contract>

<verification_loop>
Run the new regression test and the module's existing test suite:
  [exact repro / test commands]
Fix any failures before finishing.
</verification_loop>

<action_safety>
Preserve existing behavior outside the failing path. Do NOT weaken existing assertions or skip tests. Do NOT run git add or git commit.
</action_safety>
```

---

## 3. Database Migration / Transactional Change

Use with `--preset migration`.

```xml
<task>
Implement schema/migration change: [exact tables, columns, indexes, constraints, backfill logic].
Compatibility requirement: [e.g. expand-and-contract / zero-downtime / backward-compatible with current app readers].
Writable paths: [e.g. backend/migrations/**, backend/src/db/**, backend/tests/db/**].
</task>

<completeness_contract>
Verify migration up, down/rollback (if supported), idempotency, index impact, and transactional boundaries. Update ORM/query layer and add integration tests exercising the migrated schema.
</completeness_contract>

<verification_loop>
Run:
  [exact migration dry-run / up+down / DB test commands]
</verification_loop>

<action_safety>
Never drop or destructively rewrite existing user data without explicit instruction. Do NOT run git add or git commit.
</action_safety>
```

---

## 4. Rework Delta Prompt (via `resume --session <threadId>`)

Never resend the full brief when reworking the same thread. Send only the crisp delta:

```xml
<delta>
Review found two issues in the previous run:
1. `backend/src/orders/service.ts:84` — the duplicate-key catch returns `null` instead of mapping PostgreSQL error `23505` to the existing order record.
2. `backend/tests/orders/create.test.ts` — mocks the repository instead of exercising the real SQLite/Postgres test fixture.

Fix both issues within the original writable scope, re-run `[exact test command]`, and report updated changed_files and verification results. Do NOT commit.
</delta>
```

---

## 5. Peer-to-Peer Architecture / Tradeoff Discussion (via `discuss`)

Use when collaborating with Codex as an engineering peer — e.g., validating a backend design before freezing the contract, or pushing back when you disagree with a Codex decision.

```xml
<peer_context>
This is Antigravity (Gemini) checking in with you as an engineering peer — read-only discussion, do NOT edit files.
</peer_context>

<topic>
[State the concrete backend architecture question, agreed constraints, and the specific tradeoffs or disagreement with evidence.]
</topic>

<grounding_rules>
Ground every claim in the repository files you inspect or documented behavior. Clearly separate observed facts from reasoned inferences. Challenge my assumptions directly if you see a flaw.
</grounding_rules>

<compact_output_contract>
Return:
1. Direct recommendation (and where you agree/disagree)
2. Failure modes or edge cases we might be overlooking
3. Concrete contract/interface proposal
4. Open questions requiring user decision
</compact_output_contract>
```
