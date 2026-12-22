# 开发指南（Development Guide）

> **每次 Vibe Coding / 修改代码前先阅读本文件**，并在完成后按第 7 节更新文档。
> 本文件描述项目骨架、不可随意改动的契约、改动分级、扩展方式、构建验证和发布流程。
> 当前完成度与验证状态见 [PROGRESS.md](PROGRESS.md)；骨架/契约变更记录见 [DECISIONS.md](DECISIONS.md)；
> 用户安装与功能说明见 [../README.md](../README.md)；最初设计蓝图见 [BLUEPRINT.md](BLUEPRINT.md)。

## 1. 项目定位与兼容性

- 项目：`dsh-novel-panel`（v1.1.0），DeepSeek Harness（DSH）的本地优先长篇小说工作台 bundle。
- 组成：Host 插件（`index.js`）、Client 插件（`client.js`）、`novel-studio` preset 的 agent-scope 插件（`preset.js`），由 `cordis.patch.yml` 作为同一个 bundle 安装。
- 仅支持 Web 客户端；兼容声明为 `engines.dsh = ^0.3.0-rc.2`，当前在 DSH 0.3.0-rc.2 上验证。
- 升级 DSH 到新的次版本（如 0.4.x）后，必须重新验证并显式更新 `engines.dsh`，Market 才会把新版本视为兼容。
- 不要使用 `^0.3.0` 代替 `^0.3.0-rc.2`：SemVer 会拒绝 `0.3.0-rc.2` 这个预发布版本。

## 2. 骨架（架构不变量）

### 2.1 目录与职责

```text
novel_writing_panel/
  package.json             包名、exports、files、engines.dsh、dsh.bundle/dsh.client、脚本
  cordis.patch.yml         bundle 行：novel-panel + preset-novel-studio（novel-studio preset）
  build.mjs                esbuild 构建：index.js / preset.js / client.js（client.js 使用 DSH 模块包装格式）
  src/
    core.ts                纯文件型领域逻辑：项目/卷/章/场景/锚点/会话注册表、锁、原子写、字数
    host.ts                Host：/novel RPC、novel_read / novel_update 工具、锚点 LLM 解析
    preset.ts              novel-studio preset 的 agent-scope 插件：工具限制 + 动态 persona + 项目上下文
    shared-context.ts      同步读取项目上下文与项目 AI 配置（供 preset 使用）
    store.ts               客户端 store：项目视图、草稿、布局、锚点、会话注册表、2 秒轮询
    client.tsx             客户端 UI：主面板、面板树、大纲/写作/对话/锚点面板、选区菜单、对话框
    styles.css             仅使用 --dsw-alias-* 主题 token 的样式
    layout.ts              递归分割树纯逻辑
    binder.ts              大纲 Binder 树纯逻辑：过滤、自动展开、扁平化为可见行
    companion.ts           实时评论纯逻辑：段落完成判断、字数/估算行数阈值、段落 key
    ai-config.ts           项目级 AI 配置模型：默认提示词、归一化、模板渲染（纯数据，无 Node 依赖）
    usage.ts               Token 用量纯逻辑：类型、归一化、累加、缓存率与紧凑格式化（纯数据，无 Node 依赖）
  locale/{zh,en}.json      插件展示元数据（meta.title / meta.description）
  docs/                    开发指南、进度、决策记录、蓝图、契约历史
  market/                  Market 发布说明与索引源清单
  scripts/verify-market.mjs Market 就绪检查
  tests/                   单元测试与 E2E 脚本
  index.js / preset.js / client.js   构建产物（禁止手改，随源码提交）
```

### 2.2 运行时结构

- **唯一操作层**：`src/core.ts` 是项目领域逻辑唯一实现；Host 的 RPC 与 Agent 工具都调用它，不要为 UI 和工具各写一套逻辑。
- **Host**：`src/host.ts` 注册 `/novel` RPC 和 `novel_read` / `novel_update` 工具；锚点解析通过可选服务 `llm` + `agentDefaultModel` 走宿主模型路由（可使用项目 AI 配置的提示词、参数与 provider/model 覆盖），失败时仍保存 `failed` 锚点。
- **Client**：`src/client.tsx` 注册 `main` key `novel`、`sidebar.panellist` id `novel`、`novel.panel` keyed slot（`editor` / `outline` / `chat` / `anchors` / `companion`）；通过 `ctx.connection.rpc.call('/novel', endpoint, payload)` 调 Host；store 每 2 秒轮询项目修订号。
- **Preset**：`novel-studio` preset 通过 `cordis.patch.yml` 声明，只挂载 `novel-panel-preset`；preset 插件把工具限制为 `novel_read` / `novel_update`，并在每次提示词组装时同步读取项目 `.novel/ai-config.json`，动态注册 `deployment:persona-prefix`（系统提示词 + 附加指令）与项目结构上下文（受注入开关与最大行数控制）。默认 persona 文本在 `src/ai-config.ts`，不再写在 `cordis.patch.yml` 的 persona 行里。
- **Panel 连接**：Panel 之间不直接调用；共享 `store` 上下文（当前项目/场景/选区/布局）和 Host 操作。
- **文件型项目**：项目数据在工作区目录（`novel.yml` / `outline.yml` / `manuscript/*.md` / `.novel/`）；浏览器 `localStorage` 只保存视图状态（`dsh.novel-panel.*`）。

### 2.3 外部契约（不要随意改）

| 契约 | 值 / 规则 |
|---|---|
| 包名 | `dsh-novel-panel`（Market 身份；改名前先读 `docs/DECISIONS.md`） |
| 导出 | `.` → `index.js`；`./client` → `client.js`；`./preset` → `preset.js`；`./locale/*.json`；`./icon`；`./package.json` |
| bundle 行 | `cordis.patch.yml` 插入 `novel-panel`（`dsh-novel-panel`）与 `preset-novel-studio`（`@deepseek-ai/dsh-agent-preset`） |
| preset id | `novel-studio` |
| RPC 通道 | `/novel`（endpoint 见 `src/host.ts`） |
| Agent 工具 | `novel_read`（`what: project \| outline \| stats \| scene \| anchors`）、`novel_update`（scene/chapter/volume/anchor actions） |
| Client slot | `main` key `novel`；`sidebar.panellist` id `novel`；`novel.panel` keyed slot：`editor`、`outline`、`chat`、`anchors`、`companion` |
| 数据文件 | `novel.yml`、`outline.yml`、`manuscript/*.md`、`.novel/anchors.json`、`.novel/chat-sessions.json`、`.novel/ai-config.json`（可选，缺失用默认值；含 `chat` / `anchor` / `selection` / `companion` 四段）、`.novel/companion.json`（实时评论，最多 300 条）、`.novel/ai-usage.json`（写作助手 Token 用量；可选，缺失/损坏按 0 计） |
| RPC（AI 配置 / 伴写 / 用量） | `aiConfig/read` → `{ config, defaults }`；`aiConfig/update`（payload `{ path, config }`）→ `{ config, defaults }`；`aiConfig/complete`（payload `{ path, field, instruction }`）→ `{ field, text }`；`selection/run`（payload `{ path, actionId, text, before, after }`）→ `{ actionId, text }`；`companion/run`（payload `{ path, sceneId, paragraph, before, after, actionId }`）→ `{ comment }`；`companion/list` → `{ comments }`；`companion/delete`（payload `{ path, id }`）→ `{ deleted }`；`usage/read`（payload `{ path }`）→ `{ usage }`（写作助手直连调用累计，`{ totals, byFeature, updatedAt? }`） |
| 浏览器存储 | `dsh.novel-panel.lastProject.v1`、`dsh.novel-panel.layout.v1.<项目路径>`、`dsh.novel-panel.companionPrevLayout.v1.<项目路径>`、`dsh.novel-panel.binder.v1.<项目路径>`、`dsh.novel-panel.recent.v1` |
| 兼容性 | `engines.dsh: ^0.3.0-rc.2`（DSH 0.3.0-rc.2 已验证） |

### 2.4 服务注入与清理规则

- Host 顶层 `inject` 只放必需服务：`['tools', 'connection']`。
- `/novel` RPC 必须放在 `ctx.inject(['connection', 'webServer'], (scope) => { scope.connection.rpc.handle(...) })` 内，等待 WebServer 挂载；否则全新启动会报 `RPC channels require a WebServer` 并激活失败。
- 可选服务 `llm`、`agentDefaultModel`、`workingDirectory` 用 `ctx.get` 按需获取；Client 的 `uiWorkspace` 同理。不要把它们加到顶层 `inject`，否则缺少这些服务的 profile 不会加载插件。
- 所有副作用（RPC、工具、样式、locale、定时器、slot 注册、preset 上下文）必须绑定到 `ctx.effect` / `ctx.inject` / `ctx.on`，并在卸载/禁用时清理；禁止泄漏全局定时器或 DOM。
- 卸载 bundle 时只移除插件注册，不删除用户项目目录；`.novel/` 属于项目辅助数据，也应保留。

## 3. 改动分级与骨架变更规则

### 3.1 分级

| 级别 | 内容 | 要求 |
|---|---|---|
| L0 | 文档、注释、测试 | 更新对应文档；不改变运行时行为 |
| L1 | Bug 修复、不改变外部契约的小重构、i18n、token 内样式 | 补/改测试；`npm run check` 通过；更新 PROGRESS |
| L2 | 通过现有扩展点新增功能 | 优先只加新代码路径，保持旧数据/旧参数兼容；补测试；更新 README/PROGRESS/CHANGELOG |
| L3 | 骨架或外部契约变更 | 必须说明理由；更新本文件与 `docs/DECISIONS.md`；补测试与迁移说明；更新 CHANGELOG |

### 3.2 常见判断

- **允许直接做**：修复错别字/边界 bug；新增 `novel.panel` 种类；在 `/novel` 增加新 endpoint（保持既有 endpoint 返回形状）；给 `novel_update` 增加新 action（不改变既有 action 参数语义）；给场景增加可选字段（读取时给默认值，旧 `outline.yml` 仍可打开）；补充 locale 文案。
- **需要谨慎并说明**：改变 UI 布局默认值、增加新的必填配置、修改轮询间隔、修改 `localStorage` 键、修改 preset 的 persona/工具限制。
- **L3 骨架变更**：改包名、改 `exports`、改 `cordis.patch.yml` 行 id、改 preset id、改 RPC 通道名、改工具名/参数结构、改项目文件格式或 `.novel/` 布局、改构建产物格式、改 `engines.dsh` 下限、改 Host/Client 服务依赖策略、拆分或合并 `src/` 顶层模块。
- **禁止**：手改 `index.js` / `preset.js` / `client.js`；在 `src/` 改完后不构建就提交；引入其他 Harness Client 包；使用字面颜色；在 Session 日志里发明新事件类型；把项目真相放进插件内存或浏览器存储；卸载时删除用户小说文件。

### 3.3 L3 流程

1. 在 `docs/DECISIONS.md` 写一条记录：背景、决策、影响范围、兼容性、验证、文档更新。
2. 更新本文件对应章节（骨架 / 契约 / 命令 / 扩展点）。
3. 实现改动，补足单元测试与（如适用）隔离 profile / 真实浏览器验证。
4. 更新 `docs/PROGRESS.md` 与 `CHANGELOG.md`；用户可见变化更新 `README.md`。
5. 运行 `npm run check`；涉及全新启动时按第 5.3 节验证激活。

## 4. 扩展点：怎样新增功能

### 4.1 新增 Panel 种类

1. 在 `src/client.tsx` 用 `ctx.slots.inject('novel.panel', () => ctx.slots.register({ name: 'novel.panel', key: '<kind>', locale: NS, label: () => t('<label>') }, Component))` 注册。
2. 组件通过注入的 `api`（store）和 `ctx` 读取/操作数据；不要直接 import 其他 Panel 组件或调用其他 Panel。
3. 在 locale 字典添加文案；如需出现在布局预设，在 `src/layout.ts` 或预设逻辑中补充。
4. 补单元测试（如纯逻辑在 `layout.ts`/`store.ts`）并更新 README/PROGRESS。

### 4.2 新增 RPC endpoint

1. 领域逻辑先写到 `src/core.ts`（可单测、纯文件操作）。
2. 在 `src/host.ts` 的 `/novel` switch 中添加 endpoint，返回 `{ ok: true, value }` 或走统一 `errorResult`。
3. 在 `src/store.ts` 增加调用方法，`src/client.tsx` 使用。
4. 在 `tests/host.test.ts` 补 RPC 测试；更新 PROGRESS/README（若用户可见）。

### 4.3 新增 Agent 工具 action

1. 先改 `src/core.ts`，保证与 UI 共用同一实现。
2. 在 `src/host.ts` 的 `novel_update` 分支与 JSON schema 中添加 action；保持既有 action 语义不变。
3. 若 preset 的工具限制/上下文需要变化，同步 `src/preset.ts` 与 `cordis.patch.yml`（L3）。
4. 补 `tests/host.test.ts` 与（必要时）`tests/manifest.test.ts`。

### 4.4 新增场景字段

- 在 `src/core.ts` 的类型、读取归一化、写入 patch 中增加可选字段；旧数据缺省时给安全默认值。
- 同步大纲编辑 UI 与 `novel_update` 的 `patch` schema。
- 不要改变已有字段含义或删除字段；破坏性格式变化属于 L3。

### 4.5 新增 AI 提示词 / 参数

1. 在 `src/ai-config.ts` 的 `AiConfig`、`DEFAULT_AI_CONFIG` 与 `normalizeAiConfig` 中增加字段和默认值（客户端、Host、preset 共用，不要在此文件 import Node 模块）。
2. 若 preset 对话需要读取，改 `src/shared-context.ts` 的 `aiConfigSync` 与 `src/preset.ts` 的 section/context；若锚点解析需要读取，改 `src/host.ts` 的 `parseAnchorCoordinates`。
3. 在 `src/client.tsx` 的 `AiSettingsDialog` 表单与中英文案中暴露字段；保存走 `aiConfig/update`，不要另写存储逻辑。
4. 补 `tests/ai-config.test.ts`（归一化/夹紧/持久化）与 `tests/host.test.ts` / `tests/preset.test.ts`（实际生效）。
5. 若新字段需要 AI 补全：把字段名加入 `src/host.ts` 的 `AI_COMPLETE_FIELDS`，在 `completionSystemPrompt` 写字段级扩写指令与输出契约，并在 `AiSettingsDialog` 用 `promptActions(field, value, apply)` 挂按钮；补 `tests/host.test.ts` 的补全用例。
6. 新增/调整选中菜单动作：默认动作在 `src/ai-config.ts` 的 `DEFAULT_SELECTION_ACTIONS`，归一化在 `normalizeSelectionAction`（最多 `SELECTION_ACTION_LIMIT` 个，id 去重、空 label/prompt 回退匹配 id 的默认动作）；执行在 `src/host.ts` 的 `runSelectionAction`（`selection/run`）；配置 UI 在 `AiSettingsDialog` 的「写作面板 · 选中菜单」section；编辑器菜单与替换/追加逻辑在 `src/client.tsx` 的 `EditorPanel`。不要在前端另存动作配置。
7. 新增/调整实时评论：默认动作与阈值在 `src/ai-config.ts` 的 `DEFAULT_COMPANION_ACTIONS` / `COMPANION_ROLE_ACTIONS` / `AI_CONFIG_LIMITS`，归一化在 `normalizeCompanionAction`（最多 `COMPANION_ACTION_LIMIT` 个）；配置版本为 `COMPANION_CONFIG_VERSION = 2`，旧配置（缺少 `version` 或 `version < 2`）在 `normalizeAiConfig` 中一次性追加缺失的角色动作（`roast` / `foil` / `jester`），并在保存时写回 `version: 2`；新增动作/字段时提升版本并在归一化里做一次性迁移，不要删除用户已保存的自定义动作；`companion.mode` 为 `'brief' | 'deep'`（默认 `brief`），非法值回退 `brief`；段落检测在 `src/companion.ts` 的 `findCompanionParagraphs`（按换行分段、段落需换行或标点结尾、字数或约 40 字/行估算行数达到阈值）；后台队列与基线在 `src/store.ts` 的 `armCompanion` / `checkCompanion` / `processCompanionQueue`；Host 生成与持久化在 `src/host.ts` 的 `runCompanionAction` + `buildCompanionWorkContext` + `COMPANION_MODE_INSTRUCTIONS` + `companion/*` 与 `src/core.ts` 的 `.novel/companion.json` 读写：精简模式 `maxTokens: 600`、前后文各最多 300 字符、段落最多 2000 字符、不注入作品上下文；深度模式 `maxTokens: 1600`、前后文各最多 2000 字符、段落最多 4000 字符，并在 user message 前注入最多 7000 字符的整部作品上下文（书名/作者/描述、卷/章/场景摘要与深字段、总场景数、当前场景、最近 20 条故事锚点）；面板在 `src/client.tsx` 的 `CompanionPanel`（顶部含模式徽标 `.np-companion-mode`），配置 UI 在 `AiSettingsDialog` 的「实时评论（伴写模式）」section（开关、分析模式下拉、阈值与动作卡片）。模式开关是顶栏独立的 `np-companion-toggle` 按钮，调用 store 的 `setCompanionMode(enabled)`：开启时保存当前布局到 `companionPrevLayout` 并应用 `presetLayout('companion')`、同步 `companion.enabled = true`；关闭时恢复保存的布局（无则移除 companion 面板）并同步 `companion.enabled = false`；不要把它重新放回布局下拉。
8. 新增/调整 Token 用量统计：纯类型与工具在 `src/usage.ts`（`TokenUsageTotals` / `ProjectUsage` / `normalizeProjectUsage` / `addTokenUsage` / `addChatUsage` / `cacheHitPercent` / `formatTokenCount`），持久化在 `src/core.ts` 的 `readProjectUsage` / `recordProjectUsage`（`.novel/ai-usage.json`，按 `companion` / `selection` / `completion` / `anchor` 分项，`withProjectLock` + 原子写）；Host 在 `src/host.ts` 的 `tokenUsageFromChunk` / `recordUsage` 中从每次 `llm.stream` 的 `{ type: 'usage' }` 块捕获用量（四类直连调用都传 `dir`，并在 `try/finally` 中记录，失败调用也计入；记录异常被吞掉，不影响 AI 功能），RPC `usage/read` 返回 `{ usage }`；客户端在 `src/store.ts` 增加 `usage` 状态与 `loadUsage()`（打开项目时加载，`completeAiPrompt` / `runSelectionAction` / `addAnchor` / 每条 `companion/run` 成功后刷新），`EditorPanel` 用全局标准 prop `useSessions` 读取项目 `.novel/chat-sessions.json` 中已登记会话的 DSH `tokenUsage` 投影（`projectionsBySession[id].values.tokenUsage`，回退 `byId[id].projectionValues.tokenUsage`），与 `state.usage.totals` 相加后在写作面板顶部左侧渲染 `.np-editor-usage`（总计 tokens + 缓存率，悬停明细含对话助手/写作助手拆分）。不要从 `useProjection` 读取会话用量：写作面板不在 `SessionProvider` 内，`useSessions` 是全局标准 prop。新增直连模型调用时，记得在 `finally` 中调用 `recordUsage(dir, feature, usage)`，并在 store 对应动作成功后调用 `loadUsage()`。

## 5. 构建、测试与验证

### 5.1 命令

```bash
npm install --include=dev   # 仅开发时需要（esbuild、js-yaml、playwright）
npm run build               # 生成 index.js / preset.js / client.js
npm test                    # node --test tests/*.test.ts
npm run verify:market       # manifest / engines / 资源 / patch / npm pack 检查
npm run check               # build + test + verify:market（提交前必须通过）
npm pack --dry-run          # 查看发布包内容
```

### 5.2 测试布局

- `tests/core.test.ts`：项目生命周期、场景/卷/章、锚点、字数、布局纯逻辑。
- `tests/host.test.ts`：RPC 与工具共用操作层、卷操作、锚点 mock LLM、模型不可用降级、`aiConfig` 读写与锚点配置生效、AI 补全字段约束/代码围栏清洗/兜底与错误输入、`selection/run` 动作提示词/上下文拼接/停用与未知动作校验、`companion/run` 提示词与上下文/保存/列表/删除/停用与未知动作校验、精简模式（600 tokens、无作品上下文）与深度模式（1600 tokens、含作品上下文与 Go deeper 提示）校验、`usage/read` 四类直连调用累计/失败调用仍计入/损坏文件回退；mock ctx 支持 `ctx.inject`。
- `tests/layout.test.ts`：递归分割树。
- `tests/binder.test.ts`：大纲 Binder 树（扁平化、折叠、搜索自动展开、状态筛选、可折叠 id）。
- `tests/companion.test.ts`：实时评论段落检测（完成判断、字数/估算行数阈值、段落 key、多段顺序）。
- `tests/ai-config.test.ts`：AI 配置默认值/归一化/夹紧/模板渲染/持久化/损坏回退、选中菜单与实时评论默认动作（含三种角色）/自定义动作/空列表/去重/上限、实时评论配置版本迁移（旧配置补入角色动作一次、v2 空列表保持为空、`mode` 深度/精简/非法回退），preset 同步读取与上下文行数。
- `tests/usage.test.ts`：Token 用量纯逻辑（归一化、累加、缓存率不虚报 100%、紧凑/千分位格式化）与 `.novel/ai-usage.json` 按功能持久化/损坏回退。
- `tests/preset.test.ts`：preset 动态 persona、附加指令、项目上下文开关与 `required` 标记。
- `tests/manifest.test.ts`：包清单、patch 行、locale、构建产物模块 id、Host/preset 入口与 `inject` 约束。
- `tests/e2e/`：Playwright 真实浏览器验收（依赖已登录的 DSH Web 会话与模型输出，可能 SKIP/超时）。

### 5.3 激活与生命周期验证

- 改动 Host / preset / 包结构后，除单测外应验证“全新启动”能加载插件：
  - 隔离 profile：`DSH_HOME=/tmp/<临时目录> dsh plugin --profile test add link:<项目目录>`，再 `dsh --profile test --dump-config` 检查 `novel-panel` / `preset-novel-studio` 行；验证后删除临时目录。
  - 或在本项目部署的 sbt DSH 上同步目录后重启 `dsh-web.service`，检查 journal 中没有 `did not activate` / `RPC channels require a WebServer` 等错误。
- 验证卸载：在隔离 profile 中 `dsh plugin --profile test remove dsh-novel-panel`，确认依赖与 `dsh.profile.bundles` 选择移除。
- UI 改动：遵循 DSH 主题 token 规则，在明暗主题和窄屏下检查；无法做浏览器验证时在回复中明确说明。

## 6. 发布、升级与部署

### 6.1 版本与 Market

1. 更新 `package.json` 的 `version` 与 `CHANGELOG.md`。
2. 运行 `npm run check`；`npm pack --dry-run` 确认文件清单。
3. `npm publish --access public`；给 Git 仓库打 `vX.Y.Z` 标签。
4. Market 收录：内置 Discover 索引可由 `market/plugins.txt` 生成；社区 dsh-market 需要向 awesome-dsh-plugin 提交条目（见 [../market/README.md](../market/README.md)）。
5. 升级 DSH 兼容范围：先验证新版本，再修改 `engines.dsh` 并在 PROGRESS/DECISIONS 记录。

### 6.2 安装 / 升级 / 卸载（DSH）

- 安装：Market 安装、`dsh plugin --profile <profile> add dsh-novel-panel`，或本地目录 `add link:<绝对路径>`。
- 升级：发布新版本后由 Market/`plugin_manager.updateBundle` 处理；升级不修改用户项目文件。
- 卸载：Market/`plugin_manager.removeBundle` 或 `dsh plugin --profile <profile> remove dsh-novel-panel`；不删除用户小说项目数据。
- 当前部署环境（sbt / 192.168.3.5、DSH 0.3.0-rc.2、systemd `dsh-web.service`）的操作步骤与最新验证记录见 [PROGRESS.md](PROGRESS.md)；不要把登录 token 写进仓库文档。

### 6.3 Git 工作流与仓库整洁

- **分支与提交**：默认分支 `main`。小步提交，提交信息用 Conventional Commits 前缀（`feat:` / `fix:` / `docs:` / `chore:` / `refactor:` / `test:`），正文说明改了什么与为什么；不重写已推送的历史。
- **提交前检查**：先运行 `npm run check`（构建 + 单元测试 + Market 检查）并确认通过；再检查 `git status`，只包含本次改动，无临时脚本、截图、测试项目或凭据。
- **必须入库**：`src/`、`tests/`、`docs/`、`README.md`、`AGENTS.md`、`CHANGELOG.md`、`LICENSE`、`package.json`、`package-lock.json`、`cordis.patch.yml`、`locale/`、`icon.svg`、`market/`、`scripts/`、`build.mjs`，以及构建产物 `index.js` / `client.js` / `preset.js`（改 `src/` 后必须重建并一起提交）。
- **不要入库**（已在 `.gitignore`）：`node_modules/`、`.e2e/`（测试状态、截图、临时项目）、`examples/*/.novel/`、`*.log`、`*.tgz`、`*.tmp`、`client.cjs`、`.env*`、`.DS_Store`、编辑器配置与覆盖率目录。用户小说项目目录永远不进仓库。
- **版本与标签**：`package.json`、`package-lock.json`、`CHANGELOG.md` 的版本号保持一致；未发布改动写在 `CHANGELOG.md` 的 `Unreleased`，发布时改为 `X.Y.Z — YYYY-MM-DD` 并打 `vX.Y.Z` 标签（见 6.1）。
- **文档同步**：提交功能改动时同时更新 7 节的文档清单；历史阶段的契约文档（`ANCHORS-CONTRACT.md`、`OUTLINE-REFINE-CONTRACT.md`、`BLUEPRINT.md`）保留作历史记录，当前契约以 `DEVELOPMENT.md` / `DECISIONS.md` 为准。
- **凭据**：不要把 DSH 登录 token、API key、`.credentials.yaml` 或会话日志写进仓库或文档。

### 6.4 GitHub Pages 介绍页

- **源码与地址**：介绍页是纯静态站点，源文件在 `docs/index.html`、`docs/assets/site.css`、`docs/assets/site.js`、`docs/assets/icon.svg`，复用 `docs/screenshots/` 的截图；`docs/.nojekyll` 跳过 Jekyll。发布地址为 <https://l3earn.github.io/novel-studio-panel/>，GitHub Pages 源为 `main` 分支的 `/docs` 目录。
- **本地预览**：`python3 -m http.server 8099 --directory docs`，浏览器打开 `http://127.0.0.1:8099/`。改动 `docs/index.html` 或 `docs/assets/` 后先本地检查再提交。
- **启用 / 更新 Pages**：首次用 `gh api -X POST repos/L3Earn/novel-studio-panel/pages --input - <<'JSON'` 提交 `{"source":{"branch":"main","path":"/docs"}}`；之后推送 `main` 即自动重新构建。查询状态：`gh api repos/L3Earn/novel-studio-panel/pages`。
- **验证**：页面需通过无头浏览器检查：标题与功能卡片/截图按钮数量、全部图片加载、灯箱开关、复制按钮、桌面与 390px 移动端无横向溢出、深色模式、无控制台错误；线上再用 `curl` 确认页面、样式、脚本与截图返回 200。
- **截图更新**：替换 `docs/screenshots/` 中的图片时保持文件名与 `docs/index.html` / `README.md` 的引用一致；截图不应包含登录 token、真实用户会话或私密项目内容。
- **发布记录**：版本发布时在 `CHANGELOG.md` 的对应版本条目记录介绍页变化；站点内容（功能、版本徽章、安装命令）随 `README.md` / `package.json` 同步更新。

## 7. 文档持续更新契约

每次改动完成后，按改动范围更新文档：

| 文档 | 何时更新 |
|---|---|
| `docs/PROGRESS.md` | 每次代码/测试/部署变化：当前状态、验证结果、变更记录 |
| `README.md` | 用户可见功能、安装/升级/卸载、兼容版本变化 |
| `CHANGELOG.md` | 行为、修复、版本变化 |
| `docs/DEVELOPMENT.md` | 骨架、契约、扩展点、命令、测试策略、约束变化 |
| `docs/DECISIONS.md` | 所有 L3 骨架/契约变更；以及重要的兼容性/发布决策 |
| `market/README.md` | Market 发布、索引、安装/升级/卸载流程变化 |

文档风格：中文为主；写清“当前事实”和“验证方式”；不要保留已失效的旧结论；日期用 `YYYY-MM-DD`；文件名与路径使用仓库相对路径或可点击链接。

## 8. 常见陷阱

- **RPC 与 WebServer 时序**：`/novel` 注册必须等待 `webServer`（`ctx.inject(['connection','webServer'])`），否则在全新启动时插件会激活失败。
- **可选服务**：`llm` / `agentDefaultModel` / `workingDirectory` / `uiWorkspace` 不可放进顶层 `inject`；用 `ctx.get` 或 `ctx.inject` 按需等待。
- **构建产物**：`src/` 改动后必须重新构建；`client.js` 的模块 id 由 `package.json` 的 `name` 生成，改包名必须同步 `cordis.patch.yml`、profile 依赖并重建。
- **兼容性范围**：`engines.dsh` 必须包含当前运行版本的预发布后缀；不要写 `^0.3.0`。
- **Market 检查**：`package.json` 不能是 `private: true`；`files` 必须包含构建产物、`cordis.patch.yml`、locale、icon、docs、CHANGELOG、LICENSE；locale 必须有 `meta.title` / `meta.description`。
- **profile 操作**：不要手工编辑 DSH profile 的 `package.json` / `cordis.patch.yml`；优先使用 `plugin_manager` 或 `dsh plugin`。运行中的宿主上切换插件行可能返回 `restart-required`（`unmanaged-plugin`），需要重启服务生效。
- **卸载数据**：卸载插件只移除插件，不删除 `novel.yml`、`outline.yml`、`manuscript/*.md` 或 `.novel/`。
- **主题与样式**：不要写死颜色；不要 import `@deepseek-ai/dsh-client-ui-primitives` 或其他 Harness Client 包。
- **preset 提示词读取**：`novel-studio` preset 关闭了 runtime-context 快照（`suppressRuntimeContext`），项目结构上下文必须注册为 `required: true` 才会被注入；配置关闭时返回空字符串即可不贡献内容。persona section 使用 `interpolate: false`，避免用户自定义提示词里的 `{{...}}` 被当成提示词变量。
- **AI 配置生效时机**：项目 `.novel/ai-config.json` 在每轮对话组装提示词和每次锚点解析时读取；修改后无需重启，但 Host/preset 代码本身的改动需要重启 DSH（或重新加载插件）才生效。
- **AI 补全**：`aiConfig/complete` 使用宿主默认模型路由（`agentDefaultModel` 当前选择 + `llm`），不走锚点解析的 provider/model 覆盖；补全只返回文本，不直接写 `.novel/ai-config.json`，由用户点「保存」后走 `aiConfig/update`。锚点相关字段的兜底逻辑在 `src/host.ts` 的 `completeAiPrompt`，不要在客户端重复实现。
- **选中菜单 AI 动作**：`selection/run` 同样使用宿主默认模型路由（`maxTokens: 2000`，`purpose: 'novel-selection-action'`），按配置动作的 `prompt` 作为 system prompt、选中文本与前后文作为 user message；结果不经过确认直接写入草稿（`replace` 替换选区、`append` 追加在选区后），应用前用当前草稿与选区范围/文本校验，变化时提示重新选择。编辑器里的 `state.aiConfig` 由 store 在打开项目、读取/保存配置时同步。
- **AI 配置版本兼容**：store 对 `aiConfig/read` / `aiConfig/update` 返回的 config 统一调用 `normalizeAiConfig`，不要直接把宿主返回对象塞进 `state.aiConfig`；这样旧宿主缺少新字段（如 `selection`）时回退默认值，而不是让编辑器/配置对话框崩溃。启用 HMR（`patchReload: live`）的 profile 中重新构建后宿主插件可能自动热重载；未生效时再重启 DSH。
- **实时评论（伴写）**：仅在 `companion` 面板存在于当前布局且 `aiConfig.companion.enabled` 为 true 时运行；开启/切换场景时由 `armCompanion` 把当前已有段落记入基线，不回溯分析；段落按换行分隔，`lines` 为约 40 字/行的估算值；后台队列串行调用 `companion/run`，不修改草稿、不移动焦点；`.novel/companion.json` 最多保留 300 条。动作提示词补全字段为 `companionAction.prompt`。精简/深度模式由 Host 的 `companion/run` 读取 `config.companion.mode` 决定：精简模式只把段落与短前后文交给模型（600 tokens），深度模式额外调用 `buildCompanionWorkContext` 读取 meta/outline/anchors 并注入（1600 tokens）；`companion.mode` 缺省或非法时按 `brief` 处理。**配置版本**：`companion.version` 目前为 2，客户端表单必须原样带回 `version`（`toAiSettingsForm` 已处理），否则保存时会再次触发旧配置迁移；`normalizeAiConfig` 只在原始配置缺少 `version` 或 `version < 2` 时追加角色动作，v2 配置的 `actions` 即使为空也不补。
- **Token 用量统计**：写作面板的统计 = 项目对话会话的 DSH `tokenUsage` 投影（客户端 `useSessions` 累加，已打开或已缓存会话才有值）+ 写作助手直连调用（Host 记录的 `.novel/ai-usage.json`）。直连调用用量来自 `llm.stream` 的 `{ type: 'usage', usage }` 块，字段为 `inputTokens`（未缓存）/ `cacheReadTokens` / `cacheWriteTokens` / `outputTokens`；缓存率分母是三者输入之和，无 prompt 输入时返回 `null` 显示「—」，部分命中不得显示为 100%。`recordUsage` 必须吞掉异常，统计失败不能影响伴写/补全/选中动作/锚点的返回；新增直连调用时在 `finally` 中记录并在 store 对应动作成功后刷新 `usage/read`。
