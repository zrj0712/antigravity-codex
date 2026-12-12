# Model selection and timeouts

These IDs reproduce the original routing profile. Availability and supported effort levels depend on the CLI, account and provider. Check them before dispatch. Keep an explicit user choice.

| Preset | Default model | Effort | Typical use |
|---|---|---|---|
| `fast` | `gpt-6.2-sol` | low | Mechanical edits |
| `backend-lite` | `gpt-6.2-sol` | medium | CRUD, isolated tests |
| `backend` | `gpt-6.2-sol` | high | Feature spanning service, storage and tests |
| `complex` | `gpt-6.3-astra` | high | Cross-module refactor |
| `migration` | `gpt-6.3-astra` | xhigh | Schema and transactional changes |
| `deep-bug` | `gpt-6.3-astra` | max | Hard-to-reproduce concurrency bugs |
| `review` | `gpt-6.3-astra` | xhigh | Independent structured review |
| `discuss` | `gpt-6.3-astra` | medium | Design tradeoffs |
| `ultra` | `gpt-6.3-astra` | ultra | Explicit user request only |

`run` defaults to `backend`. Native `review` uses the advanced model at high effort. `adversarial-review` defaults to `review`. `discuss` defaults to its namesake preset. `resume` and `fork` leave model and effort to Codex unless supplied. Review and discussion modes always request read-only execution, including with an implementation preset.

## Overrides

- `--model` and `--effort` override the corresponding preset values independently.
- `ANTIGRAVITY_CODEX_MODEL` replaces both model defaults. `ANTIGRAVITY_CODEX_ADVANCED_MODEL` overrides the advanced family separately. These variables do not change effort levels.
- `--inherit-config-model` omits preset model and effort flags. By default the bridge passes `--ignore-user-config`. Add `--with-user-config` to load local defaults, including other configured integrations. Explicit model and effort flags still win.
- If a model is unavailable, select an accessible ID and supported effort or use `--inherit-config-model`. Do not silently switch an explicitly requested model.

## Watchdogs

The default overall timeout is 30 minutes. The idle timeout resets on stdout or stderr and defaults to 15 minutes. Set them independently with `--timeout` and `--idle-timeout`. Examples include `5m`, `1h15m` and `off`. Use a shorter limit for small edits and budget more time for integration tests. On exit 124 inspect partial changes before retrying.
