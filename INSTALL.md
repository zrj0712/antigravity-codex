# Install antigravity-codex for Antigravity

[中文权限设置](#自行调整权限) · [Change permissions](#change-permissions) · [README](README.md)

## 给安装 Agent 的说明

按用户指定的范围安装，默认仅安装到 Antigravity 全局目录。发现已有安装时保留原文件。只做下方列出的本地检查，不调用模型，不擅自更改权限或账号配置。请用用户的语言反馈结果，区分**内置默认值**与**当前环境的预览值**。

中文反馈可参考下方格式。请用实际结果替换括号内容，检查失败时标明原因和未验证项。

> [已安装 / 已保留原安装 / 安装未完成]，目录为 [实际路径]。Codex CLI [版本及登录状态]。
>
> 本版开发任务默认使用 `workspace-write + auto-review`，符合条件的操作交给独立代理审批，可能被拒绝。本机预览为 [实际沙箱与审批策略]，CLI 支持情况为 [检测结果及是否需要回退]。审查和讨论保持 `read-only + never`。
>
> 单次任务可直接说“这次只读”或“这次允许写入工作区”。可用 `--approval-policy never` 取消单次审批请求。长期调整可分别设置 `ANTIGRAVITY_CODEX_DEFAULT_SANDBOX` 和 `ANTIGRAVITY_CODEX_DEFAULT_APPROVAL`，移除覆盖即可恢复默认值。`--full-access` 会解除沙箱限制。[说明本次是否改动配置，以及下一步如何加载技能或完成登录。]

## Instructions for the installing agent

Use this guide when the user asks you to install the skill. Respond in the user's language. Install only the requested skill on the machine running Antigravity. Keep the user's existing permissions, environment, CLI configuration and credentials unchanged.

### 1. Select the destination

Use the [Antigravity skill directories](https://antigravity.google/docs/skills/). Choose **one** according to the request. Global is the default. For project scope, resolve the intended project root first.

| Scope | Destination |
| --- | --- |
| Global | `~/.gemini/config/skills/antigravity-codex` |
| Project | `<project-root>/.agents/skills/antigravity-codex` |

Check for Node.js 22+, Git and Codex CLI. Report missing prerequisites. Avoid installing unrelated software or starting an interactive login. Missing Codex or login can be reported separately from whether the skill files are installed.

### 2. Install once

- **Existing destination** — Preserve it. Do not pull, reset, replace or delete it. If it is a trusted copy of the skill, proceed to local verification. If it is incomplete, unrelated or an unexpected link, report the conflict without running code from it.
- **New destination** — Use the matching command below from a trusted directory. For project scope run it from the selected project root. No npm dependency installation is needed.

Global installation in PowerShell, Bash or Zsh

```sh
git clone --depth 1 https://github.com/zrj0712/antigravity-codex.git "$HOME/.gemini/config/skills/antigravity-codex"
```

Project installation

```sh
git clone --depth 1 https://github.com/zrj0712/antigravity-codex.git ".agents/skills/antigravity-codex"
```

If cloning fails, leave any existing files alone. The [release ZIP](https://github.com/zrj0712/antigravity-codex/releases/latest) is an alternative for an empty destination. Verify its matching SHA-256 before extracting. Release 1.0.0 uses `never` by default. Prefer the main branch for the new default until a 1.1.0 or later package is available. Avoid nesting the skill directory twice.

### 3. Verify locally

Confirm that `SKILL.md`, `scripts/codex-bridge.mjs`, `references/` and `schemas/` are directly inside the selected directory. From that directory run the following checks. Do not run `doctor --probe` or send a live task during installation.

```sh
node scripts/codex-bridge.mjs doctor --json
node scripts/codex-bridge.mjs run --preset backend --message "Check write settings" --dry-run
node scripts/codex-bridge.mjs discuss --message "Check read settings" --dry-run
```

- Read `codexVersion` and `loginStatus` from the doctor report. Do not paste the full diagnostic output, environment or credentials into chat.
- Check `dryRun: true` and read `sandbox` from both previews. Report the write-mode value actually returned, even if it differs from the built-in default. Discussion should return `read-only`. If a check fails, say which check failed and mark the corresponding setting unverified. Never retry with higher permissions.
- Read `approvalPolicy` in each preview. For `auto-review`, check `doctor --json` for `capabilities.autoReview`. When false, report that real dispatch falls back to `workspace-write + never` if the capability check still fails. Never claim the sandbox is unrestricted just because automatic review is available.
- If these fields are absent on an older installation, inspect the preview's `argv` for `approval_policy=never` or `--approve-for-me`. Report only observed settings, or mark them unverified. Keep the installed version unchanged.
- A preview shows what the bridge requests in the current process. A separately launched Antigravity app may inherit different variables. Local checks cannot prove a live model call or host sandbox enforcement.

### 4. Tell the user about permissions

Always include this information in the completion message, including for existing installations. Keep it short and use the observed values.

1. Report the path, whether you installed or preserved the skill, CLI version, login status and any missing prerequisites. Suggest opening a new Antigravity conversation to load the skill.
2. Explain that from 1.1.0 the bridge defaults to `workspace-write + auto-review` for `run`, `resume` and `fork`. Eligible actions can be approved or denied by a separate reviewer. Report the **observed sandbox and approval policy** separately. Reviews and discussions request `read-only + never`.
3. Explain how to request `--read-only` or `--sandbox workspace-write` for one task. Mention `--approval-policy never` to suppress approval requests. Explain how to set or remove `ANTIGRAVITY_CODEX_DEFAULT_SANDBOX` and `ANTIGRAVITY_CODEX_DEFAULT_APPROVAL` for future tasks. Mention that `--full-access` removes sandbox isolation. If the preview reports `danger-full-access`, highlight it explicitly. Do not enable it during installation.
4. Confirm whether you changed any settings. If the CLI is signed out, suggest `codex login`. Never ask for a token in chat.

## 自行调整权限

**单次任务**可以直接告诉 Antigravity「这次 Codex 只读」或「这次允许写入工作区」。对应参数为 `--read-only` 和 `--sandbox workspace-write`。单次参数优先于环境变量。审查和讨论保持只读。

**调整审批策略**　工作区写入模式默认使用 `auto-review`。单次设置用 `--approval-policy never`，后续任务可设置 `ANTIGRAVITY_CODEX_DEFAULT_APPROVAL`。可选 `auto-review`（自动审批）、`never`（不申请审批）或 `on-request`（按需申请）。单次参数优先。旧版 CLI 未提供自动审批参数时，桥接器会提示并保持工作区写入，回退到 `never`。

**后续任务**可以自行设置 `ANTIGRAVITY_CODEX_DEFAULT_SANDBOX`。下面的命令把默认值改成只读。设置前先记下已有值。恢复时，若原先有值就重新填回该值，原先未设置才删除变量。修改后重新启动 Antigravity，并在同一环境中运行上面的预览命令。

## Change permissions

For one task ask Antigravity to use `--read-only` or `--sandbox workspace-write`. Explicit flags take priority over the environment. Reviews and discussions stay read-only.

For workspace-write approval preferences, use `--approval-policy` for one task or `ANTIGRAVITY_CODEX_DEFAULT_APPROVAL` for future tasks. Choose `auto-review` (default), `never` (no requests) or `on-request` (allow requests). If the CLI cannot confirm support for automatic review, the bridge warns and falls back to `workspace-write + never` before dispatch.

For future tasks set `ANTIGRAVITY_CODEX_DEFAULT_SANDBOX`. The examples below set read-only mode. Record any previous value first and restore it instead of removing an existing preference. Restart Antigravity and verify with the dry run above in the same environment.

| Value / 值 | Effect / 效果 |
| --- | --- |
| `read-only` | Inspect without editing / 只读检查 |
| `workspace-write` | Workspace edits, built-in default / 允许工作区写入，内置默认 |
| `danger-full-access` | Removes sandbox isolation, equivalent to `--full-access` / 解除沙箱限制，仅用于已授权且有外部隔离的环境 |

To change approvals using the commands below, replace the variable name with `ANTIGRAVITY_CODEX_DEFAULT_APPROVAL` and the example value with `never`. Remove the variable to restore automatic review.

要用下方命令调整审批策略，请把变量名替换为 `ANTIGRAVITY_CODEX_DEFAULT_APPROVAL`，示例值替换为 `never`。移除该变量可恢复自动审批。

### Windows · PowerShell

Set the user preference for future processes / 设置用户级默认值

```powershell
[Environment]::SetEnvironmentVariable("ANTIGRAVITY_CODEX_DEFAULT_SANDBOX", "read-only", "User")
```

Remove the user preference / 删除用户级覆盖设置

```powershell
[Environment]::SetEnvironmentVariable("ANTIGRAVITY_CODEX_DEFAULT_SANDBOX", $null, "User")
```

### macOS / Linux · Bash / Zsh

Set in the shell that starts Antigravity / 在启动 Antigravity 的终端中设置

```sh
export ANTIGRAVITY_CODEX_DEFAULT_SANDBOX=read-only
```

Unset in that shell / 在同一终端取消

```sh
unset ANTIGRAVITY_CODEX_DEFAULT_SANDBOX
```

For persistence add the export to the startup file used by your launcher. Remove that line to reset. GUI applications may use a separate environment.

如需长期生效，请将 `export` 行加入启动 Antigravity 时实际加载的配置文件。恢复时删除该行。通过图形界面启动的应用可能不会读取终端配置。

[CLI guide](docs/guide.md) · [Security and privacy](SECURITY.md) · [Codex CLI reference](https://developers.openai.com/codex/cli/reference/)
