<h1 align="center">Antigravity × Codex</h1>

<p align="center">
  <strong>让 Antigravity 和 Codex 分工开发同一个项目。</strong>
</p>

<p align="center">
  <a href="https://github.com/zrj0712/antigravity-codex/actions/workflows/ci.yml"><img alt="Bridge checks" src="https://github.com/zrj0712/antigravity-codex/actions/workflows/ci.yml/badge.svg?branch=main"></a>
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-2563eb"></a>
  <a href="package.json"><img alt="Node.js 22+" src="https://img.shields.io/badge/Node.js-22%2B-43853d"></a>
  <a href="scripts/codex-bridge.mjs"><img alt="Zero npm dependencies" src="https://img.shields.io/badge/npm_dependencies-0-475569"></a>
</p>

<p align="center">
  简体中文 · <a href="README.en.md">English</a>
  <br>
  <a href="#默认分工">默认分工</a> · <a href="#核心功能">核心功能</a> · <a href="#agent-一键安装">Agent 一键安装</a> · <a href="#使用方式">使用方式</a> · <a href="docs/guide.md">使用手册</a>
</p>

**antigravity-codex** 是一款让 [Google Antigravity](https://antigravity.google/docs/skills/) 和 [OpenAI Codex CLI](https://developers.openai.com/codex/cli/) 协同开发的 Skill。它安装在 Antigravity 中，支持自动拆分任务、并行开发、联调返工和独立代码审查。

你在一个对话里提出需求，指定 Codex 参与。Antigravity 会通过本机的 Codex CLI 分派任务，传递接口约定和测试要求，同时完成自己负责的部分，最后整合代码并验证结果。你无需在两个窗口之间来回转述需求、复制代码或传递报错。

## 默认分工

| Antigravity 负责 | Codex 负责 |
| --- | --- |
| 拆解需求、设计架构、确定前后端接口 | 按接口实现后端服务、业务逻辑和单元测试 |
| 开发前端页面、实现交互逻辑、管理客户端状态 | 处理数据库迁移、复杂重构和疑难 Bug |
| 整合代码、联调、独立复测和最终验收 | 汇报改动、测试结果和遗留问题，按反馈返工 |

分工可以调整。你可以指定某一方负责整个模块，让另一方独立审查，也可以让双方先讨论方案，暂时不改代码。

## 核心功能

- **按需调用**　只有你明确要求使用 Codex 时才启用协作。Antigravity 会根据任务选择模型和推理强度，也支持你直接指定。
- **并行开发**　双方先约定接口，再分头实现。Codex 可以在独立的 Git 工作树里开发，Antigravity 同时在主工作区继续工作。
- **会话续接**　联调发现问题时，Antigravity 可以把失败用例发回原 Codex 会话，也能从已有会话分叉，探索另一种实现。
- **变更核对**　桥接脚本记录运行前后的 Git 差异。Antigravity 对照[交付报告](schemas/backend-task.schema.json)检查实际改动、修改范围和测试结果。
- **独立审查**　可让 Codex 在新的只读会话中复核实现，返回包含严重程度、文件位置和修复建议的[审查报告](schemas/review-output.schema.json)。大差异自动切换清单模式（`--max-diff-bytes`，默认 32 KiB），避免塞入冗长半截 diff。
- **省 Token 与可观测**　鼓励目标导向的简短简报（2–6 KiB）与单主读分工，默认输出包含全量门禁和 `brief` / `uncached` / `cmds out` 指标的紧凑摘要（支持 `--compact-json` 与 `--max-output-chars`），并在每次汇报中标明实际使用的模型与推理强度。

## Agent 一键安装

把下面整段复制给能联网、能操作本机文件的 Agent。默认安装到 Antigravity 全局目录。只想在一个仓库使用时，把“全局安装”改成“仅安装到当前项目”。

```text
请按 https://raw.githubusercontent.com/zrj0712/antigravity-codex/main/INSTALL.md
为 Antigravity 全局安装 antigravity-codex。已有安装请保留，只做本地检查。
完成后告诉我安装位置、Codex 登录状态、默认沙箱、审批策略和当前设置，以及如何临时或长期调整权限。不要替我修改权限。
```

[查看 Agent 安装指南](INSTALL.md) · [手动安装](#手动安装)

> [!NOTE]
> 开发任务默认使用 **工作区写入 + 自动审批**。符合条件的请求会交给独立的审批代理判断，可能被拒绝。审查和讨论保持只读。你可以随时[调整权限和审批策略](#模型与权限)。

## 手动安装

需要 [Antigravity](https://antigravity.google/docs/skills/)、[Node.js](https://nodejs.org/) 22+、Git 和已登录的 [Codex CLI](https://developers.openai.com/codex/cli/)。无需运行 `npm install`。

### 1. 安装技能

全局安装可在 PowerShell、Bash 或 Zsh 运行以下命令。若已安装，请先备份已有目录。

```sh
git clone https://github.com/zrj0712/antigravity-codex.git "$HOME/.gemini/config/skills/antigravity-codex"
```

也可下载 [main 分支源码](https://github.com/zrj0712/antigravity-codex/archive/refs/heads/main.zip)，解压后将最外层目录改名为 `antigravity-codex`，放到以下任一位置。[Release 安装包](https://github.com/zrj0712/antigravity-codex/releases/latest) 从 1.1.0 起默认启用自动审批。

| 使用范围 | 安装后应能找到的文件 |
| --- | --- |
| 所有项目 | `~/.gemini/config/skills/antigravity-codex/SKILL.md` |
| 仅当前项目 | `.agents/skills/antigravity-codex/SKILL.md` |

### 2. 验证安装

在目标 Git 仓库根目录运行以下命令。全局安装的示例适用于 PowerShell、Bash 和 Zsh。

```sh
node "$HOME/.gemini/config/skills/antigravity-codex/scripts/codex-bridge.mjs" doctor
node "$HOME/.gemini/config/skills/antigravity-codex/scripts/codex-bridge.mjs" run --preset backend --message "Preview backend task" --dry-run
```

<details>
<summary>使用项目级安装？展开查看命令</summary>

```sh
node .agents/skills/antigravity-codex/scripts/codex-bridge.mjs doctor
node .agents/skills/antigravity-codex/scripts/codex-bridge.mjs run --preset backend --message "Preview backend task" --dry-run
```

</details>

`doctor` 应显示 CLI 版本和 `authenticated`。默认预览应显示 `"dryRun": true`、`"sandbox": "workspace-write"` 和 `"approvalPolicy": "auto-review"`。这两条命令都不会调用模型。

## 使用方式

安装后，在项目里新开一个 Antigravity 对话，用自然语言说明分工即可。日常使用无需手写 CLI 命令。

| 协作方式 | 可以直接发给 Antigravity 的指令 |
| --- | --- |
| 自动分工 | 和 Codex 一起实现全文搜索，你们自己分工，最后联调并跑测试。 |
| 前后端并行 | 你做文件上传页面，让 Codex 在独立工作树里实现分片上传和断点续传。先把接口定好再开工。 |
| 跨端排障 | 消息重连后重复显示。你查前端订阅，Codex 查服务端重发，跟踪同一个消息 ID。 |
| 测试与实现分离 | 让 Codex 先写能复现 CSV 错列的回归测试，你来修解析器，最后重跑测试。 |
| 方案讨论 | 你和 Codex 分别评估离线编辑的冲突处理方案，列出分歧，先不改代码。 |
| 独立验收 | 我已写完导出功能。你核对页面和 CSV 的数据，让 Codex 只读审查筛选逻辑。 |

新建的 Codex 会话无法直接读取 Antigravity 聊天记录。Antigravity 会整理一份[任务说明](references/brief-templates.md)传给 Codex。实际调用会向模型服务发送相关内容，可能消耗额度。

## 模型与权限

| 场景 | 预设 | 默认模型 | 推理强度 |
| --- | --- | --- | --- |
| 常规实现 | `backend` | `gpt-6.2-sol` | high |
| 复杂重构 | `complex` | `gpt-6.3-astra` | high |
| 迁移或独立审查 | `migration` / `review` | `gpt-6.3-astra` | xhigh |
| 方案讨论 | `discuss` | `gpt-6.3-astra` | medium |

账号支持的模型可能不同，详见[完整预设与覆盖方法](references/model-routing.md)。

**审批策略**　`run`、`resume`、`fork` 在 `workspace-write` 下默认启用 [Codex 自动审批](https://learn.chatgpt.com/docs/sandboxing/auto-review)。桥接器在派发前检查 `codex exec --help`。如果无法确认支持 `--approve-for-me`，会提示并保留工作区沙箱，回退到 `never`。审查、讨论和默认自检探测均使用 `read-only + never`。

- 单次使用 `--approval-policy never` 可取消审批请求，受限操作可能直接失败。`on-request` 允许请求审批，在无人值守的环境中可能无法获得回应。
- 长期设置 `ANTIGRAVITY_CODEX_DEFAULT_APPROVAL`，可选 `auto-review`、`never`、`on-request`。显式参数优先。设为 `never` 即可恢复 1.0.0 的默认行为。详见[审批与兼容性](docs/guide.md)。
- `codex exec` 为非交互执行。若运行中被策略或沙箱拒绝，Antigravity 不会自行放宽护栏重试，而是先定位具体被拒操作，向用户申请最小放宽（如 `--add-dir`、`--network-access` 或单次 `--full-access`），获批后再用 `resume` 续跑原会话。

**临时调整**　直接告诉 Antigravity「这次让 Codex 只读分析，不修改文件」或「这次允许 Codex 在工作区写入」。对应参数为 `--read-only` 和 `--sandbox workspace-write`。若只需要联网，可在工作区写入模式下单独加 `--network-access`。

**长期调整**　在启动 Antigravity 的环境中设置 `ANTIGRAVITY_CODEX_DEFAULT_SANDBOX`，重启后用上面的 `--dry-run` 核对。删除该变量即可恢复内置默认值。详见[设置与恢复步骤](INSTALL.md)。

- `read-only` 只读。`workspace-write` 允许工作区写入，是 `run`、`resume`、`fork` 的内置默认值。单次显式参数优先，审查和讨论始终请求只读。
- `danger-full-access` 解除沙箱限制，单次参数为 `--full-access`。仅在明确授权且有外部隔离的环境中使用。`--strict-scope` 只能事后检测越界改动。详见[安全说明](SECURITY.md)。

## 常见问题

<details>
<summary>预设模型不可用怎么办？</summary>

告诉 Antigravity 使用你账号支持的模型，或在命令行传入 `--model` 和 `--effort`。`--inherit-config-model` 让 CLI 选择默认值。需要读取本机配置时再加 `--with-user-config`，这也可能启用本地集成。参见[模型路由表](references/model-routing.md)。

</details>

<details>
<summary>如何确认 Codex 实际改了哪些文件？</summary>

默认紧凑输出已直接列出 `gates`、`touchedDuringRun` 与 `scopeViolations`，完整明细保存在 `result.json`。建议再核对 `git diff`、`git diff --cached` 和未跟踪文件。其他进程同期写入也会影响结果。参见[独立验收清单](references/review-and-land.md)。

</details>

## 支持与贡献

遇到问题时，请按[问题模板](.github/ISSUE_TEMPLATE/bug_report.md)在仓库 Issues 中提供版本、复现步骤和脱敏后的错误。安全问题请走[私下报告渠道](SECURITY.md)。

开发者可在源码根目录运行 `npm run check` 执行离线测试。[贡献指南](CONTRIBUTING.md) · [更新记录](CHANGELOG.md) · [任务模板](references/brief-templates.md)

由 [@zrj0712](https://github.com/zrj0712) 维护，采用 [MIT 许可证](LICENSE)。本项目独立于 Google 和 OpenAI。

第三方来源与致谢见 [NOTICE](NOTICE)。OpenAI 的审查 schema 和改编的提示词材料保留 [Apache-2.0](LICENSES/Apache-2.0.txt) 条款。
