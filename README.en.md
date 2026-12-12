<h1 align="center">Antigravity × Codex</h1>

<p align="center">
  <strong>Delegate tasks to your local Codex CLI from Antigravity. Verify the diff and test results in the same workflow.</strong>
</p>

<p align="center">
  <a href="https://github.com/zrj0712/antigravity-codex/actions/workflows/ci.yml"><img alt="Bridge checks" src="https://github.com/zrj0712/antigravity-codex/actions/workflows/ci.yml/badge.svg?branch=main"></a>
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-2563eb"></a>
  <a href="package.json"><img alt="Node.js 22+" src="https://img.shields.io/badge/Node.js-22%2B-43853d"></a>
  <a href="scripts/codex-bridge.mjs"><img alt="Zero npm dependencies" src="https://img.shields.io/badge/npm_dependencies-0-475569"></a>
</p>

<p align="center">
  <a href="README.md">简体中文</a> · English
  <br>
  <a href="#quick-start">Quick start</a> · <a href="#examples">Examples</a> · <a href="docs/guide.md">CLI guide (中文)</a> · <a href="CONTRIBUTING.md">Contributing</a>
</p>

Try this prompt in Antigravity.

> Ask Codex to review my uncommitted changes. If creating an order fails, does the inventory update roll back? Keep the review read-only and include file names, line numbers and suggested fixes.

`antigravity-codex` starts a fresh read-only session for this review. Antigravity checks the findings against the code. When you want a fix, you can specify allowed paths, resume an implementation session or try another approach in a separate Git worktree.

```mermaid
flowchart LR
  A["Antigravity · Define scope"] --> B["Codex · Implement or review"]
  B --> C["Git diff and structured report"]
  C --> D["Antigravity · Verify"]
  D -->|Revise| B
```

## Quick start

You need [Antigravity](https://antigravity.google/docs/skills/), [Node.js](https://nodejs.org/) 22+, Git and an authenticated [Codex CLI](https://developers.openai.com/codex/cli/). Skip `npm install`.

### 1. Install the skill

For a global installation in PowerShell, Bash or Zsh, back up any existing copy first.

```sh
git clone https://github.com/zrj0712/antigravity-codex.git "$HOME/.gemini/config/skills/antigravity-codex"
```

Alternatively, Select **Code → Download ZIP** on GitHub. Extract the archive and rename the folder containing `SKILL.md` to `antigravity-codex`. Back up any existing installation and place the folder in one of the locations below.

| Scope | Expected entry point |
| --- | --- |
| All projects | `~/.gemini/config/skills/antigravity-codex/SKILL.md` |
| Current project | `.agents/skills/antigravity-codex/SKILL.md` |

### 2. Check the installation

From the root of your target Git repository, run these commands for a global install in PowerShell, Bash or Zsh.

```sh
node "$HOME/.gemini/config/skills/antigravity-codex/scripts/codex-bridge.mjs" doctor
node "$HOME/.gemini/config/skills/antigravity-codex/scripts/codex-bridge.mjs" adversarial-review --uncommitted --dry-run
```

<details>
<summary>Commands for a project installation</summary>

```sh
node .agents/skills/antigravity-codex/scripts/codex-bridge.mjs doctor
node .agents/skills/antigravity-codex/scripts/codex-bridge.mjs adversarial-review --uncommitted --dry-run
```

</details>

Look for the CLI version and `authenticated` in the doctor report. The preview should include `"dryRun": true` and `"sandbox": "read-only"`. Both commands run without a model request.

### 3. Request a review

Open a project with uncommitted changes in Antigravity. Start a new conversation and paste the prompt above. The skill delegates only when you explicitly request Codex. Live requests send task details and relevant code to the model provider and may consume quota.

> [!TIP]
> A successful run can still uncover problems. Check `parsedOutput.verdict` in `result.json`. If it says `needs-attention`, verify the evidence and recommendations in `parsedOutput.findings`.

## Examples

| Ask Antigravity | Command |
| --- | --- |
| Ask Codex to compare two cache invalidation strategies without editing files. | `discuss` |
| Have Codex fix duplicate orders and add a regression test. Limit edits to `backend/` and `tests/backend/`. | `run --structured` |
| Ask Codex to continue the previous implementation and test retries after a timeout. | `resume --session` |
| Ask Codex to fork the previous session and try a unique database constraint in a separate worktree. | `fork --session` + `worktree` |
| Run a native Codex review of this branch against main. | `review --base main` |

**Permissions** — Reviews and discussions request `read-only`. Implementation, resume and fork default to `workspace-write`. The `--strict-scope` check detects changes after execution. Use separate worktrees for parallel edits. See [security and privacy](SECURITY.md).

## Models and permissions

| Task | Preset | Default model | Effort |
| --- | --- | --- | --- |
| Implementation | `backend` | `gpt-6.2-sol` | high |
| Complex refactor | `complex` | `gpt-6.3-astra` | high |
| Migration or independent review | `migration` / `review` | `gpt-6.3-astra` | xhigh |
| Design discussion | `discuss` | `gpt-6.3-astra` | medium |

Availability varies by account. See [all presets and overrides](references/model-routing.md). Set `ANTIGRAVITY_CODEX_DEFAULT_SANDBOX` to choose the write-mode default. Explicit flags take priority. `--full-access` removes sandbox isolation. Use it only in explicitly authorized, isolated environments.

## FAQ

<details>
<summary>What if my account cannot use a preset model?</summary>

Tell Antigravity which model to use or pass `--model` and `--effort`. Use `--inherit-config-model` for CLI defaults. Add `--with-user-config` to load local settings, which can also enable other integrations. See [model routing](references/model-routing.md).

</details>

<details>
<summary>How do I verify which files changed?</summary>

Check `touchedDuringRun` and `scopeViolations` in `result.json`. Inspect `git diff`, `git diff --cached` and untracked files. Concurrent writers can also affect these results. Follow the [verification checklist](references/review-and-land.md).

</details>

## Support and contributions

For bugs, open an issue with the [bug report template](.github/ISSUE_TEMPLATE/bug_report.md). Include versions, reproduction steps and redacted errors. Report sensitive issues [privately](SECURITY.md).

Run `npm run check` from the source root for offline tests. [Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md) · [Brief templates](references/brief-templates.md)

Maintained by [@zrj0712](https://github.com/zrj0712) under the [MIT license](LICENSE). An independent project unaffiliated with Google or OpenAI.

See [NOTICE](NOTICE) for third-party credits. The OpenAI review schema and adapted prompt material retain [Apache-2.0](LICENSES/Apache-2.0.txt) terms.
