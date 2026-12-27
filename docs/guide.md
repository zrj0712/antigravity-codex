# 桥接器使用手册

以下示例假设技能已全局安装，在目标仓库根目录打开 PowerShell。任务路径和测试命令应与实际项目一致。

```powershell
$bridge = Join-Path $HOME ".gemini/config/skills/antigravity-codex/scripts/codex-bridge.mjs"
$repo = (git rev-parse --show-toplevel)
node "$bridge" --help
node "$bridge" doctor --json
```

## 从只读预览开始

```powershell
node "$bridge" adversarial-review --cd "$repo" --uncommitted --focus "检查事务回滚和重复请求" --dry-run
```

预览会读取本地 Git 状态和必要的差异，输出参数数组、沙箱、任务字节数和路径规则。不会启动 Codex 或保存任务文件，也无法验证账号是否有权使用指定模型。输出仍可能包含本机路径。

确认参数后，去掉 `--dry-run`，可直接使用紧凑 stdout 摘要，或加 `--compact-json`（单行精简 JSON，不含 `allDirtyFiles`）/ `--json-summary`（完整 `result.json`）获取结果。`--uncommitted` 包括已暂存和未暂存差异，未跟踪文件列出路径供模型按需读取。`--base main` 对比共同祖先到 HEAD 的提交，`--commit HEAD` 选择单个提交。三者互斥。默认内嵌差异上限为 32 KiB（可用 `--max-diff-bytes` 调整）；超出上限或缓冲时自动切换为清单模式（完整文件状态、diff 统计与只读查看命令），不再截断半截差异，并要求模型披露未检视文件。

## 审批与兼容性

`run`、`resume` 和 `fork` 在 `workspace-write` 下按以下顺序选择审批策略。单次 `--approval-policy` 优先，其次读取 `ANTIGRAVITY_CODEX_DEFAULT_APPROVAL`，两者均未设置时使用 `auto-review`。

| 策略 | 适用情况 |
| --- | --- |
| `auto-review` | 传入 `codex exec --approve-for-me`。符合条件的请求由独立代理审批，可能获准、被拒绝或超时。 |
| `never` | 不请求审批，沙箱外操作可能直接失败。适用于希望保持原有边界的任务。 |
| `on-request` | 允许 Codex 按需申请审批。无人值守时请求可能无法完成。 |

`review`、`adversarial-review`、`discuss` 始终请求 `read-only + never`。`doctor --probe` 默认同样只读。只读或完整访问模式忽略审批环境变量，不接受显式 `auto-review` 或 `on-request`。不支持的设置会报错。

```powershell
node "$bridge" doctor --json
node "$bridge" run --message "检查默认审批策略" --dry-run
node "$bridge" run --message "本次取消审批请求" --approval-policy never --dry-run
```

- `doctor --json` 中的 `capabilities.autoReview` 表示 CLI 帮助是否列出自动审批参数。`--dry-run` 不启动 Codex，`approvalPolicy` 仅表示请求的策略。
- 实际派发前，若 `codex exec --help` 失败或未列出 `--approve-for-me`，桥接器会在标准错误流中提示，并回退到 `workspace-write + never`。若 CLI 还缺少其他所需参数，任务仍可能失败。
- `result.json` 的 `requestedApprovalPolicy` 记录原始请求，`approvalPolicy` 记录最终选用的策略，`approvalFallback` 记录回退原因。实际派发后若发生拒绝、超时或组织策略限制，桥接器不会自动更换策略重跑任务。
- `codex exec` 为非交互执行，无法中途弹窗请求用户审批。若遇到策略或沙箱拒绝（`policyErrors > 0`、`approval request failed`、`blocked by policy`），应先查阅 `stderr.txt` / `result.json` 定位具体被拒的命令、路径或网络需求，再向用户申请最小权限放宽（优先 `--add-dir` / `--network-access`，必要时仅本次 `--full-access`），获批后通过 `resume --session ID` 续跑。

## 权限选择

`run`、`resume` 和 `fork` 优先使用显式参数，其次读取 `ANTIGRAVITY_CODEX_DEFAULT_SANDBOX`，默认值为 `workspace-write`。变量还支持 `read-only` 和 `danger-full-access`。只读预设默认仍用只读。`review`、`adversarial-review` 和 `discuss` 始终请求只读。`doctor --probe` 默认只读，不继承写入权限变量。

`--full-access` 等价于 `--sandbox danger-full-access`，会解除沙箱限制。请仅在明确授权且有外部隔离的环境中使用。不要把敏感配置写入项目。若只需为当前 PowerShell 会话限制写入，可这样预览并恢复原设置。

```powershell
$previous = $env:ANTIGRAVITY_CODEX_DEFAULT_SANDBOX
try {
  $env:ANTIGRAVITY_CODEX_DEFAULT_SANDBOX = "read-only"
  node "$bridge" run --message "梳理订单模块" --dry-run
} finally {
  $env:ANTIGRAVITY_CODEX_DEFAULT_SANDBOX = $previous
}
```

## 限定编辑范围

```powershell
$brief = Join-Path ([IO.Path]::GetTempPath()) ("orders-" + [guid]::NewGuid() + ".md")
@'
按项目既有订单接口修复重复创建问题。只允许修改 backend/ 和 tests/backend/。
新增能复现问题的测试，并运行项目中已有的订单测试。不要暂存、提交或推送。
'@ | Set-Content -LiteralPath $brief -Encoding utf8

node "$bridge" run --cd "$repo" --preset backend --structured `
  --brief "$brief" --allow-paths "backend/" --allow-paths "tests/backend/" `
  --strict-scope --timeout 25m --dry-run
```

确认后去掉预览选项。多行任务优先使用 UTF-8 文件，短问题可用 `--message`。`--stdin`、`--message`、`--brief` 三选一。完成后自行清理临时任务文件。

路径相对 Git 根目录，支持目录前缀、`*`、`?`、`**`。`--allow-paths` 可重复传入。`--strict-scope` 需要可读的 Git 仓库和至少一条路径。检查依赖运行前后的 Git 状态，忽略文件、临时写入后还原和其他进程的同步修改都可能影响判断。超过 10 MiB 的文件比较大小和修改时间。请复核实际差异。

## 模型、配置与会话

默认忽略用户 `config.toml`，登录状态仍由 Codex 管理。Windows 下会尝试沿用 `[windows] sandbox`。可用 `--no-runtime-hints` 阻止追加本机工具路径。三种常见配置如下。

| 需求 | 选项 |
| --- | --- |
| 指定一个可用的模型和推理强度 | `--model MODEL_ID --effort medium` |
| 让 CLI 自行决定模型和推理强度 | `--inherit-config-model` |
| 使用自己的配置、模型和集成 | `--inherit-config-model --with-user-config` |

可用环境变量 `ANTIGRAVITY_CODEX_MODEL` 覆盖两组模型，`ANTIGRAVITY_CODEX_ADVANCED_MODEL` 单独覆盖高级组。详见[完整路由表](../references/model-routing.md)。

返工时使用 `resume --session ID` 传递增量任务，并重传工作目录、权限范围和结构化选项。在 `workspace-write` 下，`resume` 和 `fork` 同样支持 `--add-dir`（桥接器会自动将其置于子命令之前）。将只读讨论转为编码时，直接用 `resume --session ID --sandbox workspace-write` 续接同线程可复用 prompt cache。`fork` 只分叉对话。只读讨论续接使用 `discuss --session ID`。需要续接时避免使用 `--ephemeral`。

## 独立工作树与补丁

```powershell
$wt = node "$bridge" worktree create --cd "$repo" --name orders | ConvertFrom-Json
$target = $wt.worktreePath
node "$bridge" worktree diff --worktree "$target"
```

将实际任务的 `--cd` 改成 `"$target"`。新工作树默认从 HEAD 创建。若依赖未提交的接口文件，在创建时加 `--copy-contract packages/contracts/orders.ts`。仅支持仓库内的普通文件，复制的内容也会出现在差异中。

审查新文件后再决定是否加入补丁。以下命令只导出并检查能否应用。补丁路径必须是新文件。不要将含密钥的未跟踪文件加入补丁。

```powershell
$patch = Join-Path ([IO.Path]::GetTempPath()) ("orders-" + [guid]::NewGuid() + ".patch")
node "$bridge" worktree diff --worktree "$target" --include-untracked --out "$patch"
git -C "$repo" apply --check "$patch"
```

若已复制的契约和主目录冲突，先核对并排除重复差异。检查通过后可用 `git -C "$repo" apply "$patch"`，随后重新运行集成测试。确认工作树内的改动全部保留后再清理。`worktree remove` 默认拒绝删除脏工作树，`--force` 会丢弃其中的改动。

## 解读结果

默认在系统临时目录下新建独立目录。`--out-dir` 可指定仓库外的新目录。`result.json` 会记录 `brief.txt`、`events.jsonl`、`stderr.txt`、可用时的 `final.txt` 路径，以及 `briefBytes`、`uncachedInputTokens`、`commandStats.outputBytes` 等开销指标。

默认 stdout 会输出紧凑且门禁完备的摘要，包含 `terminal`、`approval`、`approvalFallback`、`policyErrors`、`scopeOk`、`scopeViolations`、`touched`、`schemaValid`、`taskStatus`/`verdict`，以及 `brief=..KiB`、`uncached=`、`cmds=... out=..KiB`。自由文本预览默认按 `--max-output-chars`（默认 `4000`，`0` 为不限，UTF-16 安全截断）控制，完整内容保留在 `final.txt`；传 `--compact-json` 可输出单行精简 JSON 摘要。写模式（`run`/`resume`/`fork`）简报超过 `12 KiB` 时，桥接器仅向 `stderr` 输出提示（不影响 JSON stdout）。

| 退出码 | 含义及处理 |
| --- | --- |
| 0 | 调用完成。检查 `scopeOk`、`schemaValid`、`policyOrApprovalErrors` 和实际交付状态 |
| 1 | 常见于进程、终止事件、结构化校验或诊断失败，查看 `failureReason` |
| 2 | 桥接参数或前置条件不满足 |
| 3 | 严格检查发现越界，或运行期间 Git 快照不可用、HEAD 改变 |
| 4 | 触发递归保护，检查重复委派 |
| 124 | 总时限或空闲时限已到，先检查部分改动 |
| 127 | 找不到可直接启动的 Codex CLI，检查 PATH 和安装方式 |

子进程非零退出码也会透传，结合 `status` 和 `failureReason` 判断。实现报告看 `parsedOutput.status`，审查看 `parsedOutput.verdict` 和 `findings`。内置 schema 会递归校验。自定义 `--output-schema` 会传给 CLI，本地仅复核内置契约所用的关键字，复杂约束请另行验证。

[返回首页](../README.md) · [安全说明](../SECURITY.md)
