# Novel Studio 开发进度与现状（2026-12-21）

> 项目：`@local/dsh-novel-panel` v0.2.0（本地 DSH bundle，仅 Web 客户端）
> 运行环境：DSH 0.3.0-rc.2，web profile，GUI `http://127.0.0.1:3080`
> 工作区：`/Users/joffrey/projects/novel/novel_writing_panel`（git 仓库，默认分支 `main`）

本文记录当前已经完成的功能、代码结构、数据格式、验证状态、已知问题和后续计划。
安装/使用说明见 [README.md](../README.md)，最初的设计方案见 [BLUEPRINT.md](BLUEPRINT.md)。

---

## 1. 当前完成度一览

| 模块 | 状态 | 说明 |
|---|---|---|
| DSH bundle（Host + Client + Preset） | ✅ 已完成 | `index.js` / `client.js` / `preset.js`，已安装进 web profile |
| 主面板 + 左侧栏入口 | ✅ 已完成 | `main` key `novel`，`sidebar.panellist` id `novel` |
| 可分割面板系统 | ✅ 已完成 | 递归分割树、拖动分割/交换、缩放、关闭、添加、布局预设、按项目持久化 |
| 项目管理 | ✅ 已完成 | 打开/新建对话框、路径浏览、最近项目、工作区项目探测、错误提示 |
| 大纲（卷/章/场景） | ✅ 已完成 | 三级 CRUD、排序、折叠、搜索、状态筛选、字数分布、章节进度 |
| 场景深度字段 | ✅ 已完成 | POV、人物、目标字数、摘要、冲突、钩子、伏笔、笔记 |
| 写作编辑器 | ✅ 已完成 | 自动保存、冲突检测、标题/状态、字数、选区浮动菜单 |
| 选区浮动菜单 | ✅ 已完成 | 「引用到对话」「添加锚点」 |
| AI 故事锚点（Anchors） | ✅ 已完成 | Host 模型路由解析坐标、`.novel/anchors.json`、锚点面板、Agent 可读 |
| 专属对话（Dedicated Chat） | ✅ 已完成 | `novel-studio` preset、项目级会话注册表、仅列出专属会话、工具限制 |
| 单元测试 | ✅ 14/14 通过 | `node --test tests/*.test.ts` |
| 真实浏览器 E2E | ⚠️ 见第 5 节 | Playwright 驱动本机 Chrome，12 项测试；个别模型相关断言可能 SKIP |

---

## 2. 功能明细

### 2.1 面板系统

- 工作台是 `main` 槽位里的全局面板（key `novel`），左侧栏有入口，不占用 DSH 右侧栏。
- 面板树是递归二元分割树；默认三栏 `大纲 | 写作 | 对话`。
- 交互：
  - 拖动面板标题前的握把到另一个面板的左/右/上/下边缘 → 分割；拖到中央 → 交换；
  - 标题栏按钮：向右分割、向下分割、关闭（最后一个不可关）；
  - 分隔条可拖动，也可聚焦后用方向键调整（Shift 加速）；
  - 顶部「添加面板」把新面板加在激活面板旁；
  - 「布局」下拉：默认三栏 / 专注写作 / 大纲+写作 / 写作+对话；
  - 布局按项目保存在浏览器 `localStorage`，刷新后保持。
- 面板种类通过 `novel.panel` keyed slot 注册：`editor`、`outline`、`chat`、`anchors`（可扩展）。

### 2.2 项目管理

- 顶部项目下拉列出：当前项目、最近项目、DSH 工作区里检测到的项目。
- 「打开项目…」「新建项目…」对话框：可输入路径，或用「浏览…」调用 DSH 内置目录选择器。
- 新建项目可填书名；已存在的项目目录会直接打开并提示，不会覆盖。
- 切换项目/场景/页面隐藏前会先保存未保存的草稿；保存失败会阻止切换并提示。
- 每 2 秒轮询项目修订号；连续失败三次后顶部显示读取错误。
- 空状态卡片：新建项目 / 打开项目 / 最近项目列表。

### 2.3 大纲（Outline）

- **卷**：折叠/展开、状态点、字数与章数统计、新建卷、重命名、加章、上移/下移、删除（带确认，删除整卷正文文件）。
- **章**：折叠/展开、状态点、摘要、进度（字数 / 目标字数 + 进度条）、重命名、加场景、编辑信息（标题/状态/摘要/目标字数）、上移/下移、删除（带确认，删除该章所有场景和正文文件）。
- **场景**：
  - 点击驱动写作面板；双击标题重命名；上移/下移/删除（带确认）；
  - 「编辑信息」对话框：标题、状态、POV、出场人物、目标字数、摘要、冲突、钩子、伏笔、笔记；
  - 场景行显示状态点、状态、字数。
- **工具栏**：搜索框（跨标题/摘要/POV/人物/冲突/钩子/伏笔/笔记）、状态筛选（全部/草稿/写作中/完成）、新建卷按钮。
- **字数分布条**：总字数 + 草稿/写作中/完成 的分布。
- 搜索/筛选时自动展开命中节点，不改变折叠状态。

### 2.4 写作（Editor）

- 跟随当前场景；自动保存（900ms 防抖；切场景/切项目/页面隐藏/关闭前也会保存）。
- `Cmd/Ctrl+S` 立即保存；冲突时显示「重新加载」；未保存/保存中/已保存/冲突状态可见。
- 场景标题、状态（草稿/写作中/完成）可直接编辑；底部显示字数（CJK 字符 + 拉丁词）。
- 外部改动检测：未修改的草稿自动刷新；正在编辑的草稿标记冲突而不是覆盖。
- **选区浮动菜单**：在正文中选中文本后出现：
  - 「引用到对话」：把选区插入已绑定对话面板的输入框草稿；
  - 「添加锚点」：把选区交给 Host，用模型解析成故事坐标并保存为锚点。

### 2.5 锚点（Anchors）

- 数据：项目内 `.novel/anchors.json`（最多 500 条，id 形如 `a-001`）。
- 锚点字段：`id, sceneId, text, createdAt, summary, characters[], location, storyTime, plotFunction, emotion, tags[], status(pending|ready|failed), error?`。
- 解析：Host 通过 `agentDefaultModel` + `llm` 走宿主模型路由，`purpose: 'novel-anchor'`，要求严格 JSON；防御性解析；模型不可用或解析失败时仍创建 `failed` 锚点并保留错误信息，不阻塞作者。
- **锚点面板**（面板种类 `anchors`，从「添加面板」添加）：
  - 列出锚点：场景 id、原文摘录、七项坐标（摘要/人物/地点/故事时间/情节功能/情绪/标签）、状态、错误；
  - 「跳转」到对应场景；删除（带确认）。
- Agent：`novel_read` 支持 `what: 'anchors'`；`novel_update` 支持 `anchor.delete`。

### 2.6 对话（Dedicated Chat）

- 新建对话用专属 `novel-studio` preset 创建会话（`ctx.sessions.create({ cwd, agentPreset: 'novel-studio' })`）。
- 项目级会话注册表 `.novel/chat-sessions.json`；对话面板**只列出本项目登记的会话**，同目录普通 DSH 对话不会出现。
- 首次打开自动绑定最近登记的会话；没有则显示「新建对话」。
- 嵌入真实 DSH 会话（`conversation.content` factory，`variant: embedded`，`phase: active`，`hero: false`），输入框常驻。
- 引用条：选中正文后可在对话面板插入选区引用。
- 专属助手能力（`novel-studio` preset）：
  - persona：小说写作助手；
  - 工具限制：仅 `novel_read` / `novel_update`（`tools.restrict({ allow: [...] })`）；
  - 项目上下文：从会话工作目录读取 `novel.yml` / `outline.yml`，注入书名、卷/章/场景结构与摘要（`shared-context.ts` 的 `projectContextSync`）。

### 2.7 Agent 工具

- `novel_read`：`what: project | outline | stats | scene | anchors`；项目目录默认取会话工作目录（含 `novel.yml`），也可传 `path`。
- `novel_update`：
  - `scene.write`（可带 `baseRevision` 检测冲突）、`scene.add`、`scene.update`、`scene.move`、`scene.delete`；
  - `chapter.add`、`chapter.update`、`chapter.move`、`chapter.delete`；
  - `volume.add`、`volume.update`、`volume.move`、`volume.delete`；
  - `anchor.delete`。
- UI 与 Agent 共用同一套 core 操作层（Host RPC `/novel` 与工具调用同一函数）。

---

## 3. 代码结构

```
novel_writing_panel/
  package.json            v0.2.0，exports: . / client / preset / locale / icon
  cordis.patch.yml        bundle patch：插入 novel-panel 行 + preset-novel-studio 预设
  build.mjs               esbuild 构建：index.js / preset.js（Host ESM）+ client.js（DSH 浏览器模块）
  src/
    core.ts               纯文件型领域逻辑（项目/大纲/场景/卷/章/锚点、锁、原子写、字数）
    host.ts               Host：/novel RPC 通道、novel_read / novel_update 工具、锚点 LLM 解析
    preset.ts             novel-studio preset 的 agent-scope 插件（工具限制 + 项目上下文）
    shared-context.ts     同步读取项目上下文（供 preset 使用）
    store.ts              客户端 store（项目视图、草稿、布局、锚点、会话注册表、轮询）
    client.tsx            客户端 UI（主面板、面板树、大纲/写作/对话/锚点面板、选区菜单、对话框）
    styles.css            主题 token 样式（仅 --dsw-alias-*）
    layout.ts             递归分割树纯逻辑
  locale/{zh,en}.json     插件展示元数据
  docs/
    BLUEPRINT.md          最初设计蓝图（含故事事件/角色反应的后续设计）
    PROGRESS.md           本文件
    OUTLINE-REFINE-CONTRACT.md   大纲细化阶段的 subagent 契约（历史记录）
    ANCHORS-CONTRACT.md          锚点阶段的 subagent 契约（历史记录）
  examples/示例小说/       示例项目（雾港来信，2 个场景）
  tests/
    core.test.ts          核心逻辑单测
    host.test.ts          RPC/工具/LLM 解析单测（含 mock llm）
    layout.test.ts        布局树单测
    e2e/login.mjs         Playwright 登录脚本（一次性保存 .e2e/state.json）
    e2e/run.mjs           真实浏览器 E2E 套件（12 项）
  index.js / client.js / preset.js   构建产物（需随 src 重新构建）
  .e2e/                   测试状态、截图、测试项目（已 gitignore）
```

### 3.1 构建与测试命令

```bash
npm install --include=dev
npm run build                 # 生成 index.js、preset.js、client.js
node --test tests/*.test.ts   # 14 项单测
# 真实浏览器验收（需要已登录的 DSH Web 会话）
DSH_LOGIN_URL='http://127.0.0.1:3080/?token=...' node tests/e2e/login.mjs
node tests/e2e/run.mjs
```

修改源码后需重新 `npm run build`，再在 DSH 插件管理中重新启用 `include:novel-panel`（或重启 DSH）。

---

## 4. 数据格式

项目目录（= DSH 工作区目录）：

```
我的小说/
  novel.yml                 书名、作者、语言、描述
  outline.yml               卷 → 章 → 场景（结构唯一真相）
  manuscript/s-001.md       正文，纯 Markdown，一个场景一个文件
  bible/characters/…        人物卡等设定（当前仅存放，未做界面）
  notes/
  .novel/
    chat-sessions.json      项目专属对话会话注册表（[{sessionId, createdAt}]）
    anchors.json            故事锚点（[{id, sceneId, text, createdAt, summary, characters, location, storyTime, plotFunction, emotion, tags, status, error?}]）
```

`outline.yml` 字段：

- 卷：`id, title, summary?, status?, chapters[]`
- 章：`id, title, summary?, status?, targetWords?, scenes[]`
- 场景：`id, title, file, summary?, status?, pov?, characters[], targetWords?, conflict?, hook?, foreshadowing?, notes?`

约束：

- 写文件使用临时文件 + 原子重命名；同一项目的写操作在 Host 进程内串行化（`withProjectLock`）。
- 场景 id 稳定；新建场景分配 `s-<n>` 与 `manuscript/s-<n>.md`。
- 场景正文写入带 `baseRevision`（内容 sha1）冲突检测。
- 锚点最多 500 条，超出时保留最新。
- `.novel/` 是辅助数据，可删除重建（锚点、会话注册表会丢失）。

---

## 5. 验证状态

### 5.1 单元测试（2026-12-21 确认）

```
node --test tests/*.test.ts → 14 pass, 0 fail
```

覆盖：字数统计、项目生命周期、深场景字段持久化、卷 CRUD（含正文清理）、锚点 CRUD 与 500 条上限、RPC 与工具共用操作层、卷 RPC/工具、锚点 RPC 通过 mock LLM 解析坐标、模型不可用时锚点仍创建 failed、布局树。

### 5.2 真实浏览器 E2E

用 Playwright 驱动本机 Chrome 访问运行中的 DSH GUI（`http://127.0.0.1:3080`），
测试脚本 `tests/e2e/run.mjs` 共 12 项：

1. 打开工作台、新建项目、默认三栏
2. 写作自动保存、字数/标题/状态、刷新保持
3. 大纲场景增删改排序、章节新建/重命名
4. 章节详情、进度、排序、删除
5. 大纲细化：卷 CRUD、场景深度字段、搜索/筛选/折叠/字数分布
6. 面板分割、拖动、缩放、关闭、添加、持久化、布局预设
7. 对话自动绑定、引用选区、发消息、新建对话
8. 专属会话：项目注册表、preset、工具限制、项目上下文
9. 选区菜单：引用到对话、AI 锚点（坐标）、锚点面板
10. 项目对话框：最近项目、浏览目录、错误路径、示例项目
11. 布局适配：无横向溢出、输入框可见
12. 暗色主题 token 与无溢出

最近一次完整运行（2026-12-21，日志 `.e2e/last-run.log`）：**11 pass / 1 fail**。
- 失败项：`chat auto-binds a session, quotes the selection, sends a message, and creates a new chat`，
  在等待模型回复 `ZQ7X` 时 120s 超时（模型回复慢/未返回，属模型依赖抖动；该用例在前几轮曾通过）。
- 上一轮失败的第一个测试（编辑器 textarea 竞态）已通过：现在显式等待 `.np-editor-text` 后再断言。
- 专属会话用例中工具名/项目标题断言本轮 `SKIP`（模型未在 60s 内完成或未按要求回答），但用例本身通过；
  工具限制另有确定性验证（`preset.ts` 的 `tools.restrict({ allow: ['novel_read','novel_update'] })` 与单测）。
- 暗色主题测试本轮通过。

说明：

- 测试中涉及模型回复的断言（工具名、项目标题、锚点坐标、聊天回复）依赖模型输出，可能因模型慢/输出不符而
  `SKIP` 或超时；这些能力另有确定性验证（单测 mock、单独运行时的浏览器验证）。
- 暗色主题测试依赖宿主 Settings 菜单的时序；打不开时会 `SKIP` 而不是失败，暗色渲染已在独立运行中验证。
- E2E 测试会在 `.e2e/projects/novel-e2e` 创建临时项目，并在 DSH 中创建测试会话（未自动归档）。
- 建议把模型依赖的断言改为"发消息成功 + 收到任意 assistant 回复"的弱断言，避免因模型抖动导致整轮失败。

---

## 6. 已知问题与限制

- 构建产物 `index.js` / `client.js` / `preset.js` 随源码入库（便于直接安装）；改 `src/` 后必须重新构建并提交，否则装的是旧代码。
- 仅支持 Web 客户端。
- 面板暂不支持浮动/独立窗口；仅分割树。
- 锚点面板不在默认布局/布局预设里，需通过「添加面板」加入。
- 选区浮动菜单使用文本区域附近的视口坐标（已做边界夹紧），不是精确的光标位置。
- 锚点解析走宿主默认模型，单次最多约 800 tokens；失败会保存 `failed` 锚点（含 error），不会阻塞写作。
- 项目路径打开的项目不会自动注册为 DSH 工作区；新建对话用会话 `cwd` 绑定项目目录。
- 外部改动靠 2 秒修订号轮询，非实时推送。
- 保存冲突需手动「重新加载」，不会自动合并。
- 专属对话注册表在项目 `.novel/chat-sessions.json`；删除项目目录会丢失该注册表（会话本身仍在 DSH 历史里）。
- 通过 `plugin_manager.set_plugin` 重新启用 `include:novel-panel` 时会返回 `restart-required`（原因：preset 行不是插件列表里的托管行）。客户端热更新可用；preset 相关改动建议重启 DSH 后验证。
- 构建只做 esbuild 转译，未做 TypeScript 类型检查。
- 尚未实现：浮动面板、Bible/设定面板、搜索/分析/导出面板、故事事件与角色反应系统（见 BLUEPRINT 第 6 节）、故事时间线视图。

---

## 7. 下一步建议

1. **确认 E2E 全绿**：把模型相关的弱断言固定下来（发消息成功 + 收到任意 assistant 回复），避免模型抖动导致整轮失败。
2. **清理测试会话**：E2E 创建的 DSH 会话可在会话面板归档/删除；测试项目在 `.e2e/projects/`（已忽略）。
3. **锚点深化**：锚点面板加入默认布局/预设；从锚点生成场景摘要或续写；锚点时间线视图；锚点去重。
4. **Bible/设定面板**：人物卡、世界观、关系图，与大纲/写作/对话联动。
5. **故事事件与角色反应**（BLUEPRINT 第 6 节）：事件日志、角色长期状态、确定性路由 + 可选 LLM 反应、审阅收件箱。
6. **浮动面板**：把面板拖出为独立浮动窗口（DSH dockkit 有参考实现）。
7. **导出**：Markdown 合并、EPUB。
8. **打磨**：选区菜单精确跟随光标、面板最小宽度保护、窄屏响应式、设置里选择锚点解析模型。

---

## 8. 变更记录

| 日期 | 阶段 | 内容 |
|---|---|---|
| 2026-12-20 | 蓝图 | 完成 `docs/BLUEPRINT.md`，确立 DSH 原生架构（主面板、Panel 槽位、Host 操作层、文件型项目） |
| 2026-12-20 | MVP | Host 服务/RPC/工具、三栏工作台、大纲/写作/对话面板、分割树、示例项目 |
| 2026-12-20 | 打磨 | 顶栏与项目对话框、目录浏览、布局预设、键盘缩放、自动保存/冲突修复、引用到对话 |
| 2026-12-20 | 章节管理 | 章节状态/摘要/目标字数/进度、章节排序与删除、`chapter.*` RPC/工具 |
| 2026-12-20 | 专属对话 | `novel-studio` preset、工具限制、项目上下文注入、项目级会话注册表 |
| 2026-12-21 | 大纲细化 | 卷 CRUD、场景深度字段（POV/冲突/钩子/伏笔/笔记等）、折叠/搜索/筛选/字数分布 |
| 2026-12-21 | 选区与锚点 | 选区浮动菜单（引用到对话 / 添加锚点）、Host 模型解析故事坐标、锚点面板、Agent 工具 |
| 2026-12-21 | 文档 | 本进度文档；README 更新到当前功能与验证状态 |
| 2026-12-21 | 版本管理 | 初始化 git 仓库（main）、完善 `.gitignore`、首次提交 |
