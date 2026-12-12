# 参与贡献

欢迎提交可复现的问题、跨平台兼容性改进、测试和文档修正。涉及隐私或安全的内容请先看 [SECURITY.md](SECURITY.md)。

## 开发环境

准备 Git、Node.js 22 或更高版本和 npm。在仓库根目录执行下列命令。测试通过临时 Git 仓库和模拟 CLI 验证桥接器，无需登录 Codex 或安装依赖。

```sh
npm run check
node scripts/codex-bridge.mjs --help
node scripts/codex-bridge.mjs discuss --message "Check routing" --dry-run
```

## 提交修改

- 复现问题时提供操作系统、Node.js、Git、Codex CLI 版本和脱敏后的最小命令。请说明预期结果与实际结果。
- 修改参数或模型路由时同步更新帮助、技能入口和文档。修改运行文件时核对 `tools/package.mjs` 的文件清单。
- 新行为请增加离线测试。检查 `git diff --check` 和将要提交的文件，确保不含本地日志、私有路径和凭证。
- Pull Request 中说明变更动机、验证命令和兼容性影响，特别是权限和会话行为。

## 维护者发布流程

1. 同步 `package.json`、README 示例版本和 [CHANGELOG.md](CHANGELOG.md)。运行 `npm run check`，提交全部发布输入。
2. 执行 `npm run package`。脚本通过 `git archive` 从 HEAD 的明确清单生成 `dist/antigravity-codex-vX.Y.Z.zip` 和 `.sha256`。
3. 解压到空目录，检查 `antigravity-codex/SKILL.md`、许可证、引用和 `node antigravity-codex/scripts/codex-bridge.mjs --help`。
4. 确认 CI 通过后，为对应提交创建版本标签和 GitHub Release，附上安装包与校验文件。
