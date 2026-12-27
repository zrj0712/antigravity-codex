# Security and privacy

请只在可信仓库运行。提交问题前删除令牌、用户名、内部路径、私有代码和原始日志。安全问题请使用私下渠道报告。

## Execution boundaries

- Dispatch sends prompts and potentially repository data to the configured model provider. Review requests can include diffs, names of untracked files and runtime paths. Use `--dry-run` to inspect arguments locally. Review the actual repository separately.
- Write modes default to `workspace-write` with `--approve-for-me`. An [automatic reviewer](https://learn.chatgpt.com/docs/sandboxing/auto-review) can see the approval request and relevant context, and may approve actions outside the initial sandbox. Use `--approval-policy never` or `ANTIGRAVITY_CODEX_DEFAULT_APPROVAL=never` if you want no approval requests. A blocked operation may then fail. If the CLI lacks the flag, the bridge warns and falls back to `workspace-write + never` before dispatch. It never retries denied tasks with broader permissions. When a restricted run is denied, Antigravity inspects the blocked operation and asks the user for explicit approval (preferring `--add-dir` or `--network-access`) before resuming.
- Review and discussion modes request `read-only + never`. These settings govern the CLI's shell sandbox. The bridge itself still reads Git state and writes local artifacts. External integrations have their own permissions.
- `--network-access`, `--add-dir` and `--with-user-config` can expand access. `--full-access` is shorthand for `--sandbox danger-full-access`. Both remove sandbox isolation. `--bypass-all` also skips approvals. Check `ANTIGRAVITY_CODEX_DEFAULT_SANDBOX` before using a shared environment. It affects write modes only. Reserve them for explicitly authorized, externally isolated environments. See the [Codex CLI reference](https://developers.openai.com/codex/cli/reference/).
- The bridge uses the current environment, Git and executable search path. Only use trusted binaries, hooks, repository configuration and MCP servers. The recursion marker and default handling of `agy-mcp` reduce accidental recursion. They cannot contain malicious code.
- `--allow-paths` and `--strict-scope` compare Git snapshots after a run. They cannot prevent writes, attribute changes to a process, or cover ignored files and changes outside the repository. Separate concurrent worktrees and inspect all changes before landing.
- Worktree operations act on the local checkout. Review untracked files before using `--include-untracked`. Check copied contracts and keep patches private. Removing a dirty worktree with `--force` can permanently discard work.

## Logs and reports

Each dispatch creates a new directory under the system temp directory unless `--out-dir` selects a new path. It may contain the full prompt, repository context, command output, session identifiers, diagnostics and final response. `--ephemeral` affects Codex session persistence only. Delete local artifacts when no longer needed. Redact paths and configuration details from `doctor --json` before sharing.

If private vulnerability reporting is enabled, use **Security → Report a vulnerability** on the repository. Otherwise contact the maintainer privately through a channel listed on their GitHub profile. If no private channel is available, request one in an issue without disclosing sensitive details. Include versions, impact and a minimal sanitized reproduction.
