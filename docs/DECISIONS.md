# 骨架与契约变更记录（Decisions）

> 所有 L3 骨架 / 外部契约变更都要在这里追加记录。
> 追加时写清：背景、决策、影响范围、兼容性、验证、文档更新。不要删除历史记录。

## 记录模板

```markdown
## YYYY-MM-DD · <决策标题>
- 类型：骨架变更 / 契约变更 / 兼容性 / 发布
- 背景：
- 决策：
- 影响范围：
- 兼容性：
- 验证：
- 文档更新：
```

## 2026-12-20 · 初始架构
- 类型：骨架变更
- 背景：需要一个本地优先、AI 辅助的长篇小说工作台，并保持 UI 与 Agent 操作同一份项目数据。
- 决策：采用 DSH 原生 bundle（Host + Client + Preset）；项目数据放工作区文件（`novel.yml`、`outline.yml`、`manuscript/*.md`）；Host 暴露 `/novel` RPC 与 `novel_read` / `novel_update` 工具；Client 注册 `main` key `novel` 与 `novel.panel` keyed slot；专属对话使用 `novel-studio` preset。
- 影响范围：`src/core.ts`、`src/host.ts`、`src/client.tsx`、`src/preset.ts`、`cordis.patch.yml`。
- 兼容性：初始实现；项目文件格式成为后续兼容性基线。
- 验证：单元测试、E2E 验收。
- 文档更新：`docs/BLUEPRINT.md`、`README.md`、`docs/PROGRESS.md`。

## 2026-12-21 · 通用可插拔插件与 Market 生命周期
- 类型：契约变更 / 发布
- 背景：项目需要从本地 `@local/dsh-novel-panel` 整理为可发布、可插拔的通用 DSH 插件，供 DSH Plugin Market 安装、升级和卸载。
- 决策：包名改为 `dsh-novel-panel` 并移除 `private`；声明 `engines.dsh: ^0.3.0-rc.2`；可选服务改为 `ctx.get`；补 LICENSE / CHANGELOG / market 文档 / `verify:market` / manifest 测试。
- 影响范围：`package.json`、`cordis.patch.yml`、`src/host.ts`、`src/preset.ts`、`src/client.tsx`、构建产物、文档。
- 兼容性：旧本地包 `@local/dsh-novel-panel` 需迁移到新包名；项目文件格式、RPC 通道、工具名、preset id、slot 名保持不变。
- 验证：`npm run check`（19 项单测 + 44 项 Market 检查）；隔离 profile 安装/卸载；本机 web profile 迁移；sbt 部署验证。
- 文档更新：`README.md`、`docs/PROGRESS.md`、`market/README.md`、`CHANGELOG.md`、`docs/DEVELOPMENT.md`。

## 2026-12-21 · `/novel` RPC 等待 WebServer 挂载
- 类型：契约变更（生命周期）
- 背景：在 sbt 上全新启动 DSH 时，`novel-panel` 行早于 WebServer 挂载激活，直接调用 `ctx.connection.rpc.handle` 报 `connection: RPC channels require a WebServer`，导致插件未激活。
- 决策：Host 的 RPC 注册改为 `ctx.inject(['connection', 'webServer'], (scope) => { scope.connection.rpc.handle(...) })`；工具仍只依赖 `tools`。
- 影响范围：`src/host.ts`、`tests/host.test.ts`、构建产物 `index.js`。
- 兼容性：本地运行中宿主热加载不受影响；修复全新启动场景；不改变 `/novel` 通道或 endpoint 契约。
- 验证：`npm run check` 19 项通过；sbt 重启 `dsh-web.service` 后 journal 无激活错误，`--dump-config` 正常列出插件行。
- 文档更新：`docs/DEVELOPMENT.md`、`docs/PROGRESS.md`、`CHANGELOG.md`。

## 2026-12-21 · 项目级 AI 配置中心与动态提示词
- 类型：契约变更（数据文件 / preset 配置）/ 功能
- 背景：工作台内主要 AI 功能（`novel-studio` 对话助手、AI 锚点解析）的提示词与参数原本硬编码在 `cordis.patch.yml` 与 `src/host.ts`，作者无法在 Novel Studio 内调整。
- 决策：新增项目级 AI 配置 `.novel/ai-config.json`（可选，缺失/损坏回退内置默认值），由 `src/ai-config.ts` 统一默认值与归一化；Host 新增 `aiConfig/read` / `aiConfig/update` RPC；锚点解析读取配置的系统提示词、用户模板、`maxTokens`、`passageLimit` 与可选 provider/model 覆盖；`novel-studio` preset 移除静态 `@deepseek-ai/dsh-persona` 行，改为在 `novel-panel-preset` 中动态注册 `deployment:persona-prefix` section（`interpolate: false`）并同步读取项目配置；项目结构上下文改为 `required: true` 以在 `suppressRuntimeContext()` 下仍能注入，并由 `chat.includeProjectContext` / `chat.contextMaxLines` 控制；工作台顶栏新增「AI 配置」入口（位于 Novel Studio 内，不是 DSH 全局 Settings）。
- 影响范围：`src/ai-config.ts`（新）、`src/core.ts`、`src/host.ts`、`src/preset.ts`、`src/shared-context.ts`、`src/store.ts`、`src/client.tsx`、`src/styles.css`、`cordis.patch.yml`、构建产物、测试与文档。
- 兼容性：旧项目没有 `.novel/ai-config.json` 时使用默认提示词与参数（默认 persona 文本与原 `cordis.patch.yml` 相同；锚点默认 800 tokens / 6000 字符 / 宿主默认模型）；`outline.yml`、既有 RPC endpoint、Agent 工具与 preset id 不变；移除 preset 的静态 persona 行不改变 preset id 与工具限制。同时修复项目结构上下文此前被 `includeRuntimeContext: false`（等价 `suppressRuntimeContext()`）抑制的问题（原注册为 `required: false`）。
- 验证：`npm run check`（31 项单测 + 44 项 Market 检查）；隔离 profile（`DSH_HOME=/tmp/...`，端口 3081）浏览器验证 AI 配置对话框读写/持久化/恢复默认；新建 `novel-studio` 会话日志确认自定义 persona、附加指令与项目上下文注入；`tests/preset.test.ts` 与 `tests/host.test.ts` 覆盖配置生效。
- 文档更新：`README.md`、`docs/PROGRESS.md`、`docs/DEVELOPMENT.md`、`CHANGELOG.md`。

## 2026-12-22 · 实时评论（伴写）模式
- 类型：契约变更（新增面板种类 / 数据文件 / RPC）/ 功能
- 背景：作者希望写作过程中，段落完成后在侧边栏异步获得互动评论或整理，不修改正文、不抢焦点、不打断创作；触发条件与评论方式需要可定制。
- 决策：新增 `novel.panel` 种类 `companion`（实时评论面板）与布局预设 `companion`（实时评论模式：大纲 | 写作 | 实时评论）；在项目 AI 配置 `.novel/ai-config.json` 增加 `companion: { enabled, minChars, minLines, debounceMs, actions[] }`（默认 30 字 / 3 行估算 / 1200ms，动作默认「评论」「整理」，最多 8 个）；新增 `src/companion.ts` 纯逻辑（换行分段、完成判断、字数/估算行数阈值、段落哈希）；Host 新增 `companion/run`、`companion/list`、`companion/delete` RPC，结果保存到 `.novel/companion.json`（最多 300 条）；客户端 store 维护串行后台队列与段落基线，只分析开启后新完成或文本变化后重新完成的段落，编辑器防抖后入队，结果仅更新侧边栏评论，不修改草稿、不移动焦点；AI 配置中心新增「实时评论（伴写模式）」section（开关、阈值、动作增删排序启停与提示词 AI 补全）。
- 影响范围：`src/ai-config.ts`、`src/companion.ts`（新）、`src/core.ts`、`src/host.ts`、`src/store.ts`、`src/client.tsx`、`src/layout.ts`、`src/styles.css`、构建产物、测试与文档。
- 兼容性：既有 `novel.panel` 种类、旧布局（localStorage 中不含 companion 仍可用）、既有 RPC endpoint、Agent 工具、`outline.yml` 不变；旧 `.novel/ai-config.json` 缺少 `companion` 时归一化回退默认值；`.novel/companion.json` 为可选辅助数据，缺失/损坏视为空，删除文件可清空实时评论。
- 验证：`npm run check`（42 项单测 + 44 项 Market 检查）；隔离 profile（`DSH_HOME=/tmp/...`，端口 3081）真实模型浏览器验证：配置中心默认值与动作、切换实时评论模式、45 字长段落完成后约 12 秒出现评论/整理两张卡片且焦点仍在写作 textarea、刷新后评论与布局保持、修改阈值并停用「整理」后 42 字新段落只新增「评论」卡片；控制台无错误。
- 文档更新：`README.md`、`docs/PROGRESS.md`、`docs/DEVELOPMENT.md`、`CHANGELOG.md`。

## 2026-12-22 · 实时伴写改为顶栏独立按钮开关
- 类型：契约变更（浏览器存储键 / UI 交互）
- 背景：实时伴写模式原本需要从「布局」下拉选择「实时评论模式」，用户希望它是一个独立按钮，一点击就切换。
- 决策：工作台顶栏新增独立的「实时伴写 / Live notes」开关按钮（`np-companion-toggle`），移除布局下拉中的 companion 选项；点击开启时把当前布局保存到浏览器 `dsh.novel-panel.companionPrevLayout.v1.<项目路径>`，应用 `companion` 布局预设（大纲 | 写作 | 实时评论）并把 `companion.enabled` 设为 true；再次点击恢复保存的布局（没有记录则移除 companion 面板）并把 `companion.enabled` 设为 false。布局预设 `companion` 保留，供按钮内部使用。
- 影响范围：`src/store.ts`（`setCompanionMode` 与 companionPrevLayout 存储）、`src/client.tsx`（顶栏按钮、移除布局下拉选项）、`src/styles.css`。
- 兼容性：旧布局与既有面板种类不变；新增 localStorage 视图状态键；`companion.enabled` 仍可在 AI 配置中心开关，按钮激活态 = 布局含 companion 面板且 `companion.enabled` 为 true。
- 验证：`npm run check`（42 项单测 + 44 项 Market 检查）；主实例 3080 浏览器实测：点击按钮布局从 大纲/写作/对话 切为 大纲/写作/实时评论、按钮进入激活态；再次点击恢复原布局并写入 `companion.enabled: false`；布局下拉不再有该项；控制台无错误。
- 文档更新：`README.md`、`docs/PROGRESS.md`、`docs/DEVELOPMENT.md`、`CHANGELOG.md`。

## 2026-12-22 · 实时伴写角色与精简/深度模式
- 类型：契约变更（AI 配置结构新增字段与版本迁移）/ 功能
- 背景：实时伴写默认只有「评论」「整理」两个偏中性的动作，作者希望增加更有性格的互动角色（吐槽、捧哏、古灵精怪的逗哏）；同时默认分析应保持轻量，只在用户主动选择时才结合作品整体上下文做深度分析，避免每次评论都消耗大量上下文与输出。
- 决策：`companion` 配置新增 `mode: 'brief' | 'deep'`（默认 `brief`）与 `version: number`（当前 `COMPANION_CONFIG_VERSION = 2`）；`DEFAULT_COMPANION_ACTIONS` 改为「评论」「整理」+ `COMPANION_ROLE_ACTIONS` 的「吐槽」「捧哏」「古灵精怪的逗哏」，`COMPANION_ACTION_LIMIT` 提高到 10；`normalizeAiConfig` 对缺少 `version` 或 `version < 2` 的旧配置一次性追加缺失的角色动作并写回 `version: 2`，已是 v2 的配置（含自定义/空动作列表）不再改动，非法 `mode` 回退 `brief`；Host `runCompanionAction` 按模式设置 `maxTokens`（精简 600 / 深度 1600）、前后文与段落截断长度与 system 指令（`COMPANION_MODE_INSTRUCTIONS`），深度模式额外调用 `buildCompanionWorkContext` 读取 `novel.yml` / `outline.yml` / `anchors.json` 构造最多 7000 字符的作品上下文并前置到 user message；AI 配置中心「实时评论（伴写模式）」新增「分析模式」下拉与说明，`CompanionPanel` 顶部显示当前模式徽标。
- 影响范围：`src/ai-config.ts`、`src/host.ts`、`src/store.ts`（队列前后文截断 1200 → 2000）、`src/client.tsx`、`src/styles.css`、构建产物、测试与文档。
- 兼容性：旧 `.novel/ai-config.json` 缺少 `mode` / `version` 时归一化回退默认并迁移一次；客户端表单保存时原样带回 `version`，不会重复追加角色动作；`.novel/companion.json` 格式、RPC 参数/返回形状、Agent 工具、`outline.yml` 与既有面板种类均不变。
- 验证：`npm run check`（43 项单测 + 44 项 Market 检查）；隔离 profile（`DSH_HOME=/tmp/...`，端口 3081）真实模型浏览器验证：配置中心 5 个默认动作与精简/深度下拉、精简模式 56 字段落 5 张卡片（103–255 字）、深度模式 54 字段落 5 张卡片（426–1210 字）、`.novel/ai-config.json` 写入 `mode: deep` / `version: 2`、`.novel/companion.json` 保存 10 条评论；控制台无错误。
- 文档更新：`README.md`、`docs/PROGRESS.md`、`docs/DEVELOPMENT.md`、`CHANGELOG.md`。

## 2026-12-22 · 写作面板 Token 用量统计
- 类型：契约变更（新增数据文件与 RPC）/ 功能
- 背景：作者希望在写作时直接看到本项目总共用了多少 Token、缓存命中率多少，而不必切到对话面板或外部账单；统计需要覆盖对话助手与写作助手（实时伴写、AI 补全、选中动作、锚点解析）两部分。
- 决策：写作面板顶部左侧新增统计条（`.np-editor-usage`），显示「总计 N tokens」与「缓存率 P%」，悬停显示输入/缓存读/缓存写/输出与「对话助手 / 写作助手」拆分；项目累计用量 = 项目已登记对话会话的 DSH `tokenUsage` 投影（客户端 `useSessions` 累加，不新造会话统计）+ 写作助手直连模型调用；Host 在 `aiConfig/complete`、`selection/run`、`companion/run`、`anchor/add` 解析的 `llm.stream` 中捕获 provider 的 `usage` 块（失败调用也计入已上报部分），按功能累加并持久化到 `.novel/ai-usage.json`（`totals` + `byFeature`，`withProjectLock` + 原子写）；新增 `usage/read` RPC；新增 `src/usage.ts` 纯逻辑（类型、归一化、累加、缓存率、紧凑/千分位格式化）；store 增加 `usage` 状态与 `loadUsage()`，打开项目及 AI 动作成功后刷新；缓存率 = 缓存读取 ÷（未缓存输入 + 缓存读取 + 缓存写入），无 prompt 输入显示「—」，部分命中不四舍五入为 100%。
- 影响范围：`src/usage.ts`（新）、`src/core.ts`、`src/host.ts`、`src/store.ts`、`src/client.tsx`、`src/styles.css`、构建产物、测试与文档。
- 兼容性：既有 RPC 参数/返回形状、Agent 工具、`outline.yml`、`ai-config.json`、`companion.json`、面板种类均不变；`.novel/ai-usage.json` 为可选辅助数据，缺失/损坏/字段非法按 0 计，删除可清零写作助手用量；`usage/read` 为新增 endpoint。
- 验证：`npm run check`（47 项单测 + 44 项 Market 检查）；隔离 profile（复制测试项目会话与投影缓存，端口 3081）真实模型浏览器验证：打开项目后写作面板左上角显示 `Total 2.9k tokens Cache 92%`（对话助手 2,937）；点「AI 补全」触发真实调用后变为 `Total 4.3k tokens Cache 85%`（写作助手 1,381），`.novel/ai-usage.json` 写入 `calls: 1, inputTokens: 246, outputTokens: 1135`；统计条位于写作面板顶部左对齐；控制台无错误。
- 文档更新：`README.md`、`docs/PROGRESS.md`、`docs/DEVELOPMENT.md`、`CHANGELOG.md`。
