# Model & Effort Routing

Use `ANTIGRAVITY_CODEX_MODEL` / `ANTIGRAVITY_CODEX_ADVANCED_MODEL` to override default models. Explicit `--model`, `--effort`, `--sandbox`, and `--approval-policy` flags always override presets and environment defaults.

| Preset | Model Role | Effort | Mode | Timeout / Idle | Typical Use |
|---|---|---|---|---|---|
| `fast` | standard (`gpt-6.2-sol`) | `low` | write* | `10m` / `5m` | Boilerplate, DTOs, small mechanical edits |
| `backend-lite` | standard (`gpt-6.2-sol`) | `medium` | write* | `15m` / `8m` | Single CRUD endpoint, small unit tests |
| `backend` (default) | standard (`gpt-6.2-sol`) | `high` | write* | `25m` / `10m` | Multi-file backend features + tests |
| `complex` | advanced (`gpt-6.3-astra`) | `high` | write* | `35m` / `12m` | Cross-module refactors, tricky logic |
| `migration` | advanced (`gpt-6.3-astra`) | `xhigh` | write* | `45m` / `15m` | Schema migrations, transactional integrity |
| `review` | advanced (`gpt-6.3-astra`) | `xhigh` | `read-only` | `20m` / `10m` | Independent adversarial review (`review` defaults to `high`) |
| `discuss` | advanced (`gpt-6.3-astra`) | `medium` | `read-only` | `15m` / `8m` | Peer architecture & tradeoff discussion |
| `deep-bug` | advanced (`gpt-6.3-astra`) | `max` | write* | `60m` / `20m` | Races, deadlocks, stubborn regressions |
| `ultra` | advanced (`gpt-6.3-astra`) | `ultra` | write* | `90m` / `25m` | Last-resort unresolved bugs only |

\* Write default is `workspace-write` + `auto-review` (overridable via `ANTIGRAVITY_CODEX_DEFAULT_SANDBOX`, `ANTIGRAVITY_CODEX_DEFAULT_APPROVAL`, `--full-access`, `--sandbox`, or `--approval-policy`). Read-only modes always use `never`.

**Token rule:** Route by **unresolved complexity and failure consequences**, not brief style or length alone (an outcome-oriented CRUD task can stay `backend-lite`/`backend`; a tightly specified race/concurrency fix may still require `complex`/`deep-bug`). Prefer 2–6 KiB outcome-oriented briefs over higher effort. When resuming a `discuss` thread directly into coding, keeping the same model maximizes prompt-cache reuse; switching models starts a fresh cache. Do not retry failures with higher cost or looser permissions unless justified.
