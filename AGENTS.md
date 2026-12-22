# AGENTS.md · 小说工作台开发指南入口

> 每次 Vibe Coding / 修改代码前先读本文件，再读 [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)。
> 本文件是硬规则摘要；完整架构、扩展点、验证和发布流程以 `docs/DEVELOPMENT.md` 为准。
> 当前状态与最近验证见 [docs/PROGRESS.md](docs/PROGRESS.md)，骨架变更记录见 [docs/DECISIONS.md](docs/DECISIONS.md)。

## 开始前（必须）

1. 读 [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) 的「骨架」「改动分级」「开发流程」三节。
2. 读 [docs/PROGRESS.md](docs/PROGRESS.md) 的当前完成度、已知限制和最近验证。
3. 执行 `git status`，确认工作区已有改动，不要覆盖无关修改。
4. 判断本次改动属于哪一级：
   - **L0 文档/测试**：只改文档或测试，不改运行时代码。
   - **L1 Bug 修复 / 小重构**：不改变外部契约。
   - **L2 新增功能**：优先通过现有扩展点实现。
   - **L3 骨架 / 契约变更**：必须写明理由，更新 `docs/DEVELOPMENT.md` 与 `docs/DECISIONS.md`，并补测试。
5. 确认 DSH 兼容范围：`package.json` 的 `engines.dsh` 当前为 `^0.3.0-rc.2`，已验证运行版本为 DSH 0.3.0-rc.2。

## 不要随便修改的骨架

- **包与产物**：包名 `dsh-novel-panel`；`index.js`、`preset.js`、`client.js` 由 `build.mjs` 生成，禁止手改。改 `src/` 后必须 `npm run build` 并提交产物。
- **bundle 接线**：`cordis.patch.yml` 中的 `novel-panel` 行、`preset-novel-studio` 行、`novel-studio` preset id，以及 `package.json` 的 `exports` / `dsh.bundle.patch` / `dsh.client`。
- **Host 契约**：RPC 通道 `/novel`；工具名 `novel_read` / `novel_update`；Host 只强依赖 `tools`、`connection`；RPC 必须在 `ctx.inject(['connection', 'webServer'], ...)` 内注册。
- **可选服务**：`llm`、`agentDefaultModel`、`workingDirectory`、`uiWorkspace` 用 `ctx.get` 按需获取，不要加回顶层 `inject`。
- **Client 契约**：`main` key `novel`、`sidebar.panellist` id `novel`、`novel.panel` keyed slot（`editor` / `outline` / `chat` / `anchors` / `companion`）、`localStorage` 键前缀 `dsh.novel-panel.`。
- **数据格式**：`novel.yml`、`outline.yml`（结构唯一真相）、`manuscript/*.md`、`.novel/`（辅助数据：`anchors.json`、`chat-sessions.json`、`ai-config.json`、`companion.json`、`ai-usage.json`）。场景 id 稳定；写入用临时文件 + 原子重命名；同项目写操作串行化；`scene.write` 用 `baseRevision` 检测冲突。
- **清理与可插拔**：所有定时器、样式、RPC、工具、slot、preset 注册都用 `ctx.effect` / `ctx.inject` / `ctx.on` 并在卸载时清理；卸载不得删除用户小说项目数据。
- **UI 规则**：只用 `--dsw-alias-*` 主题 token；不 import 其他 Harness Client 包；不替换应用根节点；UI 文案走 Client locale。
- **会话日志**：不要在 Session 日志里发明新事件类型；项目真相只放工作区文件。

## 允许的改动

- Bug 修复、文档、测试、i18n、仅使用主题 token 的样式调整。
- 不改变外部契约的小重构（保持 RPC 返回形状、工具参数、文件格式和 id 规则）。
- 新增功能优先走现有扩展点：新增 `novel.panel` 种类、`/novel` 新 endpoint、`novel_update` 新 action、带默认值的可选场景字段。
- 确需骨架变更时：先写 `docs/DECISIONS.md`，更新 `docs/DEVELOPMENT.md`，补测试与验证，再改代码。

## 完成前检查

- `npm run check` 通过（构建 + 单元测试 + Market 就绪检查）。
- 更新 [docs/PROGRESS.md](docs/PROGRESS.md)：当前状态、验证结果、变更记录。
- 用户可见行为 / 安装 / 兼容性变化：更新 [README.md](README.md)。
- 行为或版本变化：更新 [CHANGELOG.md](CHANGELOG.md)。
- 骨架、约束、扩展点、命令变化：更新 [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) 与 [docs/DECISIONS.md](docs/DECISIONS.md)。
- 涉及 UI / 交互改动：按 `docs/DEVELOPMENT.md` 的验证说明检查；无法验证时在回复中说明原因。
- 提交前确认 `git status` 只包含本次改动；构建产物、文档与 `CHANGELOG.md` 同步提交；不要提交 `.e2e/`、`node_modules/`、临时文件或凭据（详见 `docs/DEVELOPMENT.md` 6.3）。
