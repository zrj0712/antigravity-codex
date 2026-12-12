# Antigravity × Codex

[English](README.en.md) · [使用手册](docs/guide.md) · [模型路由](references/model-routing.md) · [MIT](LICENSE)

一个让 Antigravity 按需调用本地 Codex CLI 的社区 Skill。你可以把后端实现、疑难 Bug 或一次独立审查交给 Codex，由 Antigravity 约定接口、联调并复核结果。

> 让 Codex 实现订单幂等，只改 backend/ 和 tests/backend/。先按现有接口补回归测试，完成后把实际改动和测试结果交给我，不要提交。

桥接器从标准输入发送 UTF-8 任务，记录会话 ID、命令结果和 Git 变化。返工可以接着同一会话，独立审查可以另起只读会话。脚本只使用 Node.js 内置模块。

## 安装与首次验证

准备 Node.js 22 或更高版本、Git 和已登录的 [Codex CLI](https://developers.openai.com/codex/cli/)。在终端用 `codex --version` 和 `codex login status` 确认环境。开发基线为 Windows、Node.js 24 和 codex-cli 0.177.3，各版本支持的选项可能不同。

1. 下载 `antigravity-codex-v1.0.0.zip`，按需核对同名 `.sha256` 文件。也可以下载仓库源码，将最外层目录改名为 `antigravity-codex`。
2. 将整个 `antigravity-codex` 目录放入下表中的一个位置。已有同名技能时先备份。确认 `SKILL.md` 直接位于该目录下。[Antigravity 技能目录说明](https://antigravity.google/docs/skills/)
3. 在目标 Git 仓库中运行下面的检查。然后在 Antigravity 中新开对话，明确说出“让 Codex …”。

| 安装范围 | 安装后的入口 |
| --- | --- |
| 全局 | `~/.gemini/config/skills/antigravity-codex/SKILL.md` |
| 当前项目 | `.agents/skills/antigravity-codex/SKILL.md` |

**PowerShell**（全局安装）

```powershell
$bridge = Join-Path $HOME ".gemini/config/skills/antigravity-codex/scripts/codex-bridge.mjs"
node "$bridge" doctor
node "$bridge" adversarial-review --uncommitted --focus "事务回滚" --dry-run
```

**macOS / Linux**（全局安装）

```sh
bridge="$HOME/.gemini/config/skills/antigravity-codex/scripts/codex-bridge.mjs"
node "$bridge" doctor
node "$bridge" discuss --message "梳理项目的模块依赖" --dry-run
```

项目安装时将脚本路径改为 `.agents/skills/antigravity-codex/scripts/codex-bridge.mjs`。`doctor` 查看本机状态，`--dry-run` 只预览参数。去掉 `--dry-run` 或执行 `doctor --probe` 会调用模型，可能消耗额度。

## 在 Antigravity 中使用

| 你可以这样说 | 对应操作 |
| --- | --- |
| 让 Codex 只读讨论一下缓存失效策略，先别写代码 | `discuss`，可接续讨论 |
| 用 Codex 修复并发重复下单，补一条能复现的测试 | `run`，按难度选预设 |
| 让 Codex 在上次会话里修复遗漏的边界条件 | `resume --session`，发送增量要求 |
| 让 Codex 基于上次会话尝试另一个实现 | `fork --session`，文件隔离另用 worktree |
| 用 Codex 审查未提交的改动，重点看租户隔离，给结构化结论 | `adversarial-review`，只读新会话 |

技能只在用户明确要求调用时委派任务。提问“Codex 是什么”、引用示例或普通开发请求都不应触发调用。实际技能选择由宿主负责。

## 默认行为与兼容性

- **写入权限**　`run`、`resume`、`fork` 默认请求 `workspace-write`。原私用版的完整访问保留为显式选项。`review`、`adversarial-review`、`discuss` 固定请求 `read-only`。
- **模型选择**　沿用原作者的 `gpt-6.2-sol` 和 `gpt-6.3-astra` 预设，账号可用性因环境而异。可传 `--model` 和 `--effort`，或用 `--inherit-config-model` 交给 CLI 选择。有关本机配置的读取方式见[使用手册](docs/guide.md)。
- **验收**　`--strict-scope` 在运行结束后检查改动，无法阻止写入。退出码为 0 时仍要看 `parsedOutput.status` 或 `parsedOutput.verdict`、实际差异和测试结果。
- **隐私**　任务、代码差异和命令输出可能进入模型上下文及本地日志。使用前请阅读[安全说明](SECURITY.md)，请勿公开原始日志。

## 开发与发布

在源码仓库根目录执行 `npm run check` 运行离线测试。提交修改后执行 `npm run package`，即可从当前 Git 提交生成仅含技能运行文件和许可证的 ZIP 及 SHA-256。无需 `npm install`。

[贡献指南](CONTRIBUTING.md) · [更新记录](CHANGELOG.md) · [技能入口](SKILL.md) · [任务模板](references/brief-templates.md)

本项目由社区独立维护，与 Google 或 OpenAI 无官方隶属关系。代码和文档采用 [MIT 许可证](LICENSE)。
