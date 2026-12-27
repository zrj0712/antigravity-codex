# 更新记录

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
