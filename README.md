<h1 align="center">Antigravity × Codex</h1>

<p align="center">
  <strong>在 Antigravity 里把任务交给本地 Codex，按实际改动和测试结果验收。</strong>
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
  <a href="#快速开始">快速开始</a> · <a href="#使用示例">使用示例</a> · <a href="docs/guide.md">使用手册</a> · <a href="CONTRIBUTING.md">参与贡献</a>
</p>

在 Antigravity 对话里试试这句话。

> 让 Codex 审查我还没提交的改动，重点看订单写入失败时库存会不会回滚。只读，给出文件、行号和修复建议。

`antigravity-codex` 会为这次审查开启独立的只读会话。Antigravity 再对照代码复核每条发现。需要修复时，你可以限定可改目录、沿用上次会话，或在独立 Git 工作树里尝试另一种实现。

```mermaid
flowchart LR
  A["Antigravity · 明确接口与范围"] --> B["Codex · 实现或审查"]
  B --> C["Git 差异与结构化报告"]
  C --> D["Antigravity · 独立复核"]
  D -->|返工| B
```

## 快速开始

需要 [Antigravity](https://antigravity.google/docs/skills/)、[Node.js](https://nodejs.org/) 22+、Git 和已登录的 [Codex CLI](https://developers.openai.com/codex/cli/)。无需运行 `npm install`。

### 1. 安装技能

全局安装可在 PowerShell、Bash 或 Zsh 运行以下命令。若已安装，请先备份已有目录。

```sh
git clone https://github.com/zrj0712/antigravity-codex.git "$HOME/.gemini/config/skills/antigravity-codex"
```

也可以在 GitHub 选择 **Code → Download ZIP**。解压后，把含有 `SKILL.md` 的文件夹改名为 `antigravity-codex`，放到以下任一位置。已有同名目录时先备份。

| 使用范围 | 安装后应能找到的文件 |
| --- | --- |
| 所有项目 | `~/.gemini/config/skills/antigravity-codex/SKILL.md` |
| 仅当前项目 | `.agents/skills/antigravity-codex/SKILL.md` |

### 2. 验证安装

在目标 Git 仓库根目录运行以下命令。全局安装的示例适用于 PowerShell、Bash 和 Zsh。

```sh
node "$HOME/.gemini/config/skills/antigravity-codex/scripts/codex-bridge.mjs" doctor
node "$HOME/.gemini/config/skills/antigravity-codex/scripts/codex-bridge.mjs" adversarial-review --uncommitted --dry-run
```

<details>
<summary>使用项目级安装？展开查看命令</summary>

```sh
node .agents/skills/antigravity-codex/scripts/codex-bridge.mjs doctor
node .agents/skills/antigravity-codex/scripts/codex-bridge.mjs adversarial-review --uncommitted --dry-run
```

</details>

`doctor` 应显示 CLI 版本和 `authenticated`。预览结果应包含 `"dryRun": true` 和 `"sandbox": "read-only"`。这两条命令都不会调用模型。

### 3. 发起第一次审查

在 Antigravity 打开有未提交改动的项目，新建对话并发送页首示例。技能只在你明确要求使用 Codex 时委派任务。实际调用会把相关代码和任务发送给模型服务，可能消耗额度。

> [!TIP]
> 审查运行成功只表示流程完成。打开 `result.json`，查看 `parsedOutput.verdict`。如果是 `needs-attention`，请逐项核对 `parsedOutput.findings` 里的证据和建议。

## 使用示例

| 你可以这样说 | 对应命令 |
| --- | --- |
| 让 Codex 比较两种缓存失效方案，先别改代码。 | `discuss` |
| 让 Codex 修复重复下单，只改 `backend/` 和 `tests/backend/`，补回归测试。 | `run --structured` |
| 让 Codex 接着上次实现，补测请求超时后的重试。 | `resume --session` |
| 让 Codex 从上次会话分叉，在独立工作树里试试数据库唯一约束。 | `fork --session` + `worktree` |
| 让 Codex 做一次原生代码审查，对比当前分支与 main。 | `review --base main` |

**权限边界**　审查和讨论请求 `read-only`，实现、续接和分叉默认请求 `workspace-write`。`--strict-scope` 只能在执行后检测越界改动。并行编辑请使用独立工作树。详见[安全与隐私](SECURITY.md)。

## 模型与权限

| 场景 | 预设 | 默认模型 | 推理强度 |
| --- | --- | --- | --- |
| 常规实现 | `backend` | `gpt-6.2-sol` | high |
| 复杂重构 | `complex` | `gpt-6.3-astra` | high |
| 迁移或独立审查 | `migration` / `review` | `gpt-6.3-astra` | xhigh |
| 方案讨论 | `discuss` | `gpt-6.3-astra` | medium |

账号支持的模型可能不同，详见[完整预设与覆盖方法](references/model-routing.md)。写入模式可通过 `ANTIGRAVITY_CODEX_DEFAULT_SANDBOX` 设置默认权限，显式参数优先。`--full-access` 会解除沙箱限制，请仅在明确授权的隔离环境中使用。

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
