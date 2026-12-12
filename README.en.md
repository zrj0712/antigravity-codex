# Antigravity × Codex

[简体中文](README.md) · [Model routing](references/model-routing.md) · [Brief templates](references/brief-templates.md) · [MIT](LICENSE)

An Antigravity skill for handing a bounded task to your local Codex CLI. Antigravity owns the contract, integration and verification. Codex can implement a change, investigate a bug, review a diff or discuss a design. The bridge uses Node.js built-ins and Git.

> Ask Codex to fix duplicate orders under concurrent requests. Allow edits only in backend/ and tests/backend/. Add a regression test and leave the changes uncommitted for review.

## Get started

Use Node.js 22+, Git and an authenticated [Codex CLI](https://developers.openai.com/codex/cli/). The development baseline is Windows, Node 24 and codex-cli 0.177.3. Check the flags available in your CLI before dispatching.

Extract the skill ZIP into one [Antigravity skill root](https://antigravity.google/docs/skills/). For a source download, rename the extracted folder to `antigravity-codex`. Back up any previous installation first. The entry point should be at one of these paths.

- Global installation — `~/.gemini/config/skills/antigravity-codex/SKILL.md`
- Project installation — `.agents/skills/antigravity-codex/SKILL.md`

From a Git repository, check a global install in PowerShell.

```powershell
$bridge = Join-Path $HOME ".gemini/config/skills/antigravity-codex/scripts/codex-bridge.mjs"
node "$bridge" doctor
node "$bridge" adversarial-review --uncommitted --focus "transaction rollback" --dry-run
```

In a POSIX shell use the same commands after setting the variable below.

```sh
bridge="$HOME/.gemini/config/skills/antigravity-codex/scripts/codex-bridge.mjs"
```

Start a new conversation in Antigravity and explicitly ask for Codex. The skill excludes casual mentions, quoted instructions and unrelated tasks. The host selects skills. Remove `--dry-run` to dispatch a live request. Both live dispatch and `doctor --probe` may use paid quota.

## Choose a workflow

| Command | Purpose |
| --- | --- |
| `run --structured` | Implement a scoped change with a [structured report](schemas/backend-task.schema.json) |
| `resume --session ID` | Send a correction to an existing session |
| `fork --session ID` | Explore another approach with the same conversation history |
| `discuss` | Ask a read-only question, optionally continuing a discussion |
| `review` | Run native Codex review |
| `adversarial-review` | Inspect a diff in a fresh session with a [review report](schemas/review-output.schema.json) |
| `worktree` | Create, inspect or remove a detached Git worktree |

Write modes request `workspace-write` by default. Reviews and discussions request `read-only`. Use `--allow-paths` with `--strict-scope` to check Git changes after the run. Use separate worktrees for parallel writers. See [security and privacy](SECURITY.md) before sending code or sharing artifacts.

The original presets use `gpt-6.2-sol` and `gpt-6.3-astra`. Availability varies. Set `--model` and `--effort` explicitly or use `--inherit-config-model` for CLI defaults. Add `--with-user-config` only when you also want local configuration and integrations.

Check `result.json` and [verify the diff](references/review-and-land.md). An exit code of 0 may still accompany `parsedOutput.status = "blocked"` or `parsedOutput.verdict = "needs-attention"`.

## Development

Run `npm run check` for syntax checks and offline tests. After committing, run `npm run package` to build the installable ZIP and SHA-256 from HEAD. No dependency installation is required. See [contributing](CONTRIBUTING.md) and the [changelog](CHANGELOG.md).

An independent community project, unaffiliated with Google or OpenAI. [MIT license](LICENSE).
