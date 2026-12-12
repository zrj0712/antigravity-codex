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
  <a href="#默认分工">默认分工</a> · <a href="#核心功能">核心功能</a> · <a href="#快速开始">快速开始</a> · <a href="#使用方式">使用方式</a> · <a href="docs/guide.md">使用手册</a>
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
- **独立审查**　可让 Codex 在新的只读会话中复核实现，返回包含严重程度、文件位置和修复建议的[审查报告](schemas/review-output.schema.json)。

## 快速开始

需要 [Antigravity](https://antigravity.google/docs/skills/)、[Node.js](https://nodejs.org/) 22+、Git 和已登录的 [Codex CLI](https://developers.openai.com/codex/cli/)。无需运行 `npm install`。

### 1. 安装技能

全局安装可在 PowerShell、Bash 或 Zsh 运行以下命令。若已安装，请先备份已有目录。

```sh
git clone https://github.com/zrj0712/antigravity-codex.git "$HOME/.gemini/config/skills/antigravity-codex"
```

也可下载 [Release 中的技能安装包](https://github.com/zrj0712/antigravity-codex/releases/latest)，解压后将 `antigravity-codex` 文件夹放到以下任一位置。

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

`doctor` 应显示 CLI 版本和 `authenticated`。预览结果应包含 `"dryRun": true` 和默认的 `"sandbox": "workspace-write"`。这两条命令都不会调用模型。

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

账号支持的模型可能不同，详见[完整预设与覆盖方法](references/model-routing.md)。写入模式可通过 `ANTIGRAVITY_CODEX_DEFAULT_SANDBOX` 设置默认权限，显式参数优先。`--full-access` 会解除沙箱限制，请仅在明确授权的隔离环境中使用。

**权限边界**　审查和讨论请求 `read-only`，实现、续接和分叉默认请求 `workspace-write`。`--strict-scope` 在执行后检查越界改动，无法提前阻止写入。详见[安全与隐私](SECURITY.md)。

## 常见问题

<details>
<summary>预设模型不可用怎么办？</summary>

告诉 Antigravity 使用你账号支持的模型，或在命令行传入 `--model` 和 `--effort`。`--inherit-config-model` 让 CLI 选择默认值。需要读取本机配置时再加 `--with-user-config`，这也可能启用本地集成。参见[模型路由表](references/model-routing.md)。

</details>

<details>
<summary>如何确认 Codex 实际改了哪些文件？</summary>

查看 `result.json` 中的 `touchedDuringRun` 和 `scopeViolations`，再核对 `git diff`、`git diff --cached` 和未跟踪文件。其他进程同期写入也会影响结果。参见[独立验收清单](references/review-and-land.md)。

</details>

## 支持与贡献

遇到问题时，请按[问题模板](.github/ISSUE_TEMPLATE/bug_report.md)在仓库 Issues 中提供版本、复现步骤和脱敏后的错误。安全问题请走[私下报告渠道](SECURITY.md)。

开发者可在源码根目录运行 `npm run check` 执行离线测试。[贡献指南](CONTRIBUTING.md) · [更新记录](CHANGELOG.md) · [任务模板](references/brief-templates.md)

由 [@zrj0712](https://github.com/zrj0712) 维护，采用 [MIT 许可证](LICENSE)。本项目独立于 Google 和 OpenAI。

第三方来源与致谢见 [NOTICE](NOTICE)。OpenAI 的审查 schema 和改编的提示词材料保留 [Apache-2.0](LICENSES/Apache-2.0.txt) 条款。
