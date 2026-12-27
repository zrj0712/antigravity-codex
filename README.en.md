<h1 align="center">Antigravity × Codex</h1>

<p align="center">
  <strong>Split development work between Antigravity and Codex in one project.</strong>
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
  <a href="#default-roles">Default roles</a> · <a href="#features">Features</a> · <a href="#install-with-an-agent">Install with an agent</a> · <a href="#usage">Usage</a> · <a href="docs/guide.md">CLI guide (中文)</a>
</p>

**antigravity-codex** is a collaboration skill for [Google Antigravity](https://antigravity.google/docs/skills/). It connects Antigravity to your local [OpenAI Codex CLI](https://developers.openai.com/codex/cli/) so the two agents can divide the work on a single development task.

Describe the goal in Antigravity and explicitly ask to involve Codex. Antigravity splits the task, sends Codex the relevant project context, interface definitions and test requirements, and works on its own part. It then integrates the changes and verifies the result. You can manage the work from one conversation without relaying messages or copying code between tools.

## Default roles

| Antigravity | Codex |
| --- | --- |
| Break down requirements, design the architecture and define shared interfaces | Implement backend services, business logic and unit tests against those interfaces |
| Build the UI, interactions and client state management | Handle database migrations, complex refactors and difficult bugs |
| Integrate changes, rerun tests and verify acceptance criteria | Report changes, tests and outstanding issues, then address feedback |

You can change the split. Give one agent an entire module and ask the other to review it independently, or have both discuss a design before editing code.

## Features

- **Explicit delegation.** Antigravity involves Codex only when requested. It selects a model and reasoning effort for the task unless you specify them.
- **Parallel development.** Once the interface is agreed, Codex can work in a separate Git worktree while Antigravity continues in the main checkout.
- **Session continuity.** Antigravity can send a failing test back to the original Codex session or fork the conversation to explore an alternative.
- **Change verification.** The bridge compares Git state before and after a run. Antigravity checks the actual changes, scope and test results against the [implementation report](schemas/backend-task.schema.json).
- **Independent review.** A fresh read-only Codex session can produce a [review report](schemas/review-output.schema.json) with severity, file locations and suggested fixes. Large diffs automatically switch to manifest-first mode (`--max-diff-bytes`, default 32 KiB) instead of embedding truncated diffs.
- **Token efficiency & observability.** Encourages concise outcome-oriented briefs (2–6 KiB) and single-owner reading, emits compact gate-complete stdout with `brief`, `uncached` and command output byte metrics (`--compact-json`, `--max-output-chars`), and reports the actual model and reasoning effort used.

## Install with an agent

Paste this into an agent with web access and permission to work on your machine. Replace “globally” with “in the current project only” for a project installation.

```text
Follow https://raw.githubusercontent.com/zrj0712/antigravity-codex/main/INSTALL.md
to install antigravity-codex globally for Antigravity. Keep any existing installation and run local checks only.
Report the install path, Codex login status, default sandbox and approval policy, current settings and how to change permissions for one run or future runs. Leave my settings unchanged.
```

[Agent installation guide](INSTALL.md) · [Manual installation](#manual-installation)

> [!NOTE]
> Coding defaults to **workspace-write with automatic approval review**. A separate reviewer can approve or deny eligible requests. Reviews and discussions stay read-only. You can [adjust permissions and approvals](#models-and-permissions) at any time.

## Manual installation

You need [Antigravity](https://antigravity.google/docs/skills/), [Node.js](https://nodejs.org/) 22+, Git and an authenticated [Codex CLI](https://developers.openai.com/codex/cli/). Skip `npm install`.

### 1. Install the skill

For a global installation in PowerShell, Bash or Zsh, back up any existing copy first.

```sh
git clone https://github.com/zrj0712/antigravity-codex.git "$HOME/.gemini/config/skills/antigravity-codex"
```

Alternatively, extract the [main branch ZIP](https://github.com/zrj0712/antigravity-codex/archive/refs/heads/main.zip), rename the top-level folder to `antigravity-codex` and place it in either location below. [Release packages](https://github.com/zrj0712/antigravity-codex/releases/latest) default to automatic approval review starting with 1.1.0.

| Scope | Expected entry point |
| --- | --- |
| All projects | `~/.gemini/config/skills/antigravity-codex/SKILL.md` |
| Current project | `.agents/skills/antigravity-codex/SKILL.md` |

### 2. Check the installation

From the root of your target Git repository, run these commands for a global install in PowerShell, Bash or Zsh.

```sh
node "$HOME/.gemini/config/skills/antigravity-codex/scripts/codex-bridge.mjs" doctor
node "$HOME/.gemini/config/skills/antigravity-codex/scripts/codex-bridge.mjs" run --preset backend --message "Preview backend task" --dry-run
```

<details>
<summary>Commands for a project installation</summary>

```sh
node .agents/skills/antigravity-codex/scripts/codex-bridge.mjs doctor
node .agents/skills/antigravity-codex/scripts/codex-bridge.mjs run --preset backend --message "Preview backend task" --dry-run
```

</details>

Look for the CLI version and `authenticated` in the doctor report. The default preview includes `"dryRun": true`, `"sandbox": "workspace-write"` and `"approvalPolicy": "auto-review"`. Both commands run without a model request.

## Usage

Start a new Antigravity conversation in your project and describe how to divide the work. You can use plain language without writing CLI commands.

| Workflow | Prompt for Antigravity |
| --- | --- |
| Automatic assignment | Build full-text search with Codex. Divide the work, integrate the changes and run the tests. |
| Parallel UI and backend | Build the upload UI while Codex implements resumable multipart uploads in a separate worktree. Agree on the API first. |
| Cross-stack debugging | Messages appear twice after reconnecting. Check client subscriptions while Codex traces server retries. Follow the same message ID. |
| Separate tests from implementation | Ask Codex to reproduce the CSV column shift in a failing test. Fix the parser yourself, then rerun the tests. |
| Design discussion | Evaluate offline editing conflicts independently with Codex. Summarize disagreements before changing any code. |
| Independent verification | I implemented export. Compare the UI data with the CSV while Codex reviews the filters in read-only mode. |

A new Codex session cannot read the Antigravity conversation directly. Antigravity prepares a [task brief](references/brief-templates.md) for Codex. Live requests send the relevant content to the model provider and may consume quota.

## Models and permissions

| Task | Preset | Default model | Effort |
| --- | --- | --- | --- |
| Implementation | `backend` | `gpt-6.2-sol` | high |
| Complex refactor | `complex` | `gpt-6.3-astra` | high |
| Migration or independent review | `migration` / `review` | `gpt-6.3-astra` | xhigh |
| Design discussion | `discuss` | `gpt-6.3-astra` | medium |

Availability varies by account. See [all presets and overrides](references/model-routing.md).

**Approvals** — In `workspace-write`, `run`, `resume` and `fork` default to [automatic review](https://learn.chatgpt.com/docs/sandboxing/auto-review). If `codex exec --help` cannot confirm `--approve-for-me` support, the bridge warns and uses `workspace-write + never` before dispatch. Reviews, discussions and the default doctor probe use `read-only + never`.

- Use `--approval-policy never` to skip approval requests. Restricted actions can fail. `on-request` permits approval requests, which may go unanswered in unattended sessions.
- Set `ANTIGRAVITY_CODEX_DEFAULT_APPROVAL` to `auto-review`, `never` or `on-request` for future runs. Explicit flags take priority. Choose `never` to restore the 1.0.0 default.
- Because `codex exec` runs non-interactively, denied actions are never retried silently with looser protections. Antigravity inspects the blocked operation and asks you to approve minimal expansion (`--add-dir`, `--network-access`, or a one-off `--full-access`) before resuming the session.

**For one task**, tell Antigravity to keep Codex read-only or allow workspace edits. The corresponding flags are `--read-only` and `--sandbox workspace-write`. If you only need network access, add `--network-access` to workspace-write mode.

**For future tasks**, set `ANTIGRAVITY_CODEX_DEFAULT_SANDBOX` in the environment that launches Antigravity. Restart and repeat the dry run above. Remove the variable to restore the built-in default. See [setup and reset instructions](INSTALL.md).

- `read-only` allows inspection. `workspace-write` permits workspace edits and is the built-in default for `run`, `resume` and `fork`. Explicit flags take priority. Reviews and discussions always request read-only mode.
- `danger-full-access` removes sandbox isolation. Its single-run shortcut is `--full-access`. Use it only with explicit authorization in an externally isolated environment. `--strict-scope` checks changes after execution. See [security and privacy](SECURITY.md).

## FAQ

<details>
<summary>What if my account cannot use a preset model?</summary>

Tell Antigravity which model to use or pass `--model` and `--effort`. Use `--inherit-config-model` for CLI defaults. Add `--with-user-config` to load local settings, which can also enable other integrations. See [model routing](references/model-routing.md).

</details>

<details>
<summary>How do I verify which files changed?</summary>

Compact stdout already prints `gates`, `touchedDuringRun` and `scopeViolations`, with the full record stored in `result.json`. Inspect `git diff`, `git diff --cached` and untracked files. Concurrent writers can also affect these results. Follow the [verification checklist](references/review-and-land.md).

</details>

## Support and contributions

For bugs, open an issue with the [bug report template](.github/ISSUE_TEMPLATE/bug_report.md). Include versions, reproduction steps and redacted errors. Report sensitive issues [privately](SECURITY.md).

Run `npm run check` from the source root for offline tests. [Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md) · [Brief templates](references/brief-templates.md)

Maintained by [@zrj0712](https://github.com/zrj0712) under the [MIT license](LICENSE). An independent project unaffiliated with Google or OpenAI.

See [NOTICE](NOTICE) for third-party credits. The OpenAI review schema and adapted prompt material retain [Apache-2.0](LICENSES/Apache-2.0.txt) terms.
