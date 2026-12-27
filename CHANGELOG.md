# 更新记录

## 1.2.1 · 目标导向简报、Token 可观测性与被拒审批续跑

- **目标导向简报与停止规则**（`SKILL.md`、`references/brief-templates.md`、`references/model-routing.md`）：区分契约精确度与实现自由度（常规 2–6 KiB、复杂 ≤ 8 KiB）、按内聚性而非文件数拆分任务、授权已知快速的模块级编译/类型检查并增加停止规则避免改完后多轮猜测性重读；按未解复杂度与失败后果选择模型。
- **汇报透明度**：Antigravity 向用户汇报任何 Codex 结果时，必须写明实际使用的模型与推理强度（`model=... effort=...`）。
- **非交互被拒审批续跑流程**（`SKILL.md`、`references/review-and-land.md`）：保持轻量 `codex exec`，发生策略/沙箱/审批拒绝时禁止自行降级护栏；先排查具体被拒需求并经 `ask_question` 向用户申请最小权限放宽（`--add-dir`、`--network-access` 或单次 `--full-access`），仅在获批后携带参数执行 `resume --session <threadId>` 续跑。
- **桥接器可观测性**（`scripts/codex-bridge.mjs`）：新增 UTF-8 `briefBytes`、`commandStats.outputBytes`（含失败命令）与 `uncachedInputTokens`，同步输出至 `result.json`、`--compact-json` 及 stdout 统计行（字节统一 `KiB`）；写模式简报超过 `12 KiB` 仅向 `stderr` 输出提示，不破坏 JSON stdout。
- **文档与测试**：同步更新 `README.md`、`README.en.md`、`docs/guide.md`、`SECURITY.md`；新增 2 项离线回归测试，`npm run check` 共 20 项通过。

## 1.2.0 · 双端省 Token 精简改造与 Manifest-First 审查

- 精简 `SKILL.md` 与 `references/*.md`（严格按需加载），并完善 `schemas/*.json` 简明输出约束；明确单主读分工、`discuss → resume` 复用会话缓存以及 stdout 门禁全绿时跳过重读 `result.json`。
- `resume` 与 `fork`（在 `workspace-write` 下）支持透传 `--add-dir`（位于子命令之前），配合既有前置 `-s`/`--approve-for-me` 顺畅衔接 `discuss → resume`。
- `adversarial-review` 改为 manifest-first：新增 `--max-diff-bytes`（默认 `32768`），超限或 `ENOBUFS` 时输出完整文件清单与只读查看命令，不再截断半截 diff；保留 `--` 参数隔离与不可信数据提示。
- 优化默认 stdout 为紧凑且门禁完备的摘要（含 `terminal`、`approval`、`policyErrors`、`scopeOk`、`scopeViolations`、`touched`、`schemaValid`、`taskStatus`/`verdict`），结构化输出渲染为可读摘要；新增 `--max-output-chars`（默认 `4000`，`0` 不限，UTF-16 代理对安全截断）与 `--compact-json` 单行摘要输出（省略 `allDirtyFiles`）。
- 修复 `discuss` 传入 `<peer_context>` 时的重复包装，并在 `discuss --session` 续聊时直接透传原文。
- 保留 `1.1.0` 的全部安全护栏、`workspace-write` 默认 `auto-review` 审批及旧 CLI 自动回退策略。

## 1.1.0 · 工作区写入默认自动审批

- `run`、`resume`、`fork` 在 `workspace-write` 下默认使用 `auto-review`。可用 `--approval-policy never` 或设置 `ANTIGRAVITY_CODEX_DEFAULT_APPROVAL=never` 恢复 1.0.0 行为。
- 审查和讨论保持 `read-only + never`，自检探测默认同样只读。完整访问不继承自动审批。非工作区写入模式拒绝不相容的审批参数。
- `doctor --json` 新增 `capabilities.autoReview`。实际派发前检测 CLI 能力，未确认支持时提示并回退到 `workspace-write + never`。任务被拒绝后不会更换策略重试。
- `--dry-run` 展示请求的审批策略，`result.json` 区分请求策略、实际传参和回退原因。

## 1.0.0 · 首个公开版本

- 合并 `--full-access`、写入模式默认权限环境变量和只读模式回归测试。
- 安装包附带第三方来源声明和 Apache-2.0 许可证。

### 从私用版迁移

- `run`、`resume` 和 `fork` 的默认沙箱从 `danger-full-access` 调整为 `workspace-write`。需要完整访问时需显式指定。审查和讨论固定请求只读权限，`doctor --probe` 默认只读。
- `--out-dir` 必须指向新目录，补丁输出拒绝覆盖已有文件。Windows 不再把未知批处理包装器交给 shell 执行。
- `--strict-scope` 要求可用的 Git 快照与路径规则，无法判断范围时返回失败。

### 新增与修复

- 新增 `--dry-run`、模型环境变量、双语首页、离线测试和跨平台 CI 配置。
- 修复 `fork`、原生 `review` 以及 `resume` 的沙箱参数传递，修正自动审批选项冲突。
- 修复尾部 `**` 匹配，重命名按原路径和新路径分别检查。结构化输出递归检查内置 schema 的嵌套字段。
- 工作树支持二进制补丁和显式包含未跟踪文件。复制契约时检查路径与符号链接。
- 使用 MIT 许可证，将运行所需文件与开发文档分开打包。
