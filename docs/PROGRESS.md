# Novel Studio 开发进度与现状（2026-12-22）

> 项目：`dsh-novel-panel` v1.1.0（可发布的通用 DSH bundle，仅 Web 客户端）
> 运行环境：本机 DSH 0.3.0-rc.2（web profile，GUI `http://127.0.0.1:3080`）；sbt 服务器（192.168.3.5，DSH 0.3.0-rc.2，systemd `dsh-web.service`，插件目录 `/home/joffrey/projects/novel/novel_writing_panel`）
> 工作区：`/Users/joffrey/projects/novel/novel_writing_panel`（git 仓库，默认分支 `main`）

**兼容性声明**：`engines.dsh = ^0.3.0-rc.2`，已在 DSH 0.3.0-rc.2 验证；接受 0.3.0-rc.2 及后续 0.3.x，拒绝 0.4.0 直到重新验证。

本文记录当前已经完成的功能、代码结构、数据格式、验证状态、已知问题和后续计划。
安装/使用说明见 [README.md](../README.md)，最初的设计方案见 [BLUEPRINT.md](BLUEPRINT.md)。
开发前必读：[AGENTS.md](../AGENTS.md)、[DEVELOPMENT.md](DEVELOPMENT.md)；骨架/契约变更记录见 [DECISIONS.md](DECISIONS.md)。

---

## 1. 当前完成度一览

| 模块 | 状态 | 说明 |
|---|---|---|
| DSH bundle（Host + Client + Preset） | ✅ 已完成 | `index.js` / `client.js` / `preset.js`，已安装进 web profile |
| 通用可插拔 / Market 生命周期 | ✅ 已完成 | 非 private 包名 `dsh-novel-panel`、`engines.dsh`、`verify:market`、标准 bundle 行可安装/升级/卸载 |
| 开发指南与文档契约 | ✅ 已完成 | `AGENTS.md` + `docs/DEVELOPMENT.md` + `docs/DECISIONS.md`；L0–L3 改动分级、骨架保护、持续更新规则 |
| 主面板 + 左侧栏入口 | ✅ 已完成 | `main` key `novel`，`sidebar.panellist` id `novel` |
| 可分割面板系统 | ✅ 已完成 | 递归分割树、拖动分割/交换、缩放、关闭、添加、布局预设、按项目持久化 |
| 项目管理 | ✅ 已完成 | 打开/新建对话框、路径浏览、最近项目、工作区项目探测、错误提示 |
| 大纲（Binder 树） | ✅ 已完成 | 单行节点、文件夹/文档图标、缩进、右键菜单、键盘导航、搜索/状态筛选、折叠持久化 |
| AI 配置中心 | ✅ 已完成 | 工作台顶栏「AI 配置」对话框：对话助手与锚点解析的提示词/参数、写作面板选中菜单与 AI 动作，按项目存 `.novel/ai-config.json`；提示词支持 AI 补全/撤销 |
| 实时评论（伴写模式） | ✅ 已完成 | 段落完成后在侧边栏异步生成评论/整理/吐槽/捧哏/古灵精怪的逗哏，不抢焦点、不打断写作；默认精简模式，可切深度模式结合大纲与锚点深入分析；触发阈值、停顿与评论动作可在 AI 配置中心定制 |
| Token 用量统计 | ✅ 已完成 | 写作面板顶部左侧显示本项目累计 Token 用量与缓存命中率（对话助手会话 + 写作助手直连调用），悬停查看输入/缓存读/输出与两部分明细；写作助手用量持久化到 `.novel/ai-usage.json` |
| 场景深度字段 | ✅ 已完成 | POV、人物、目标字数、摘要、冲突、钩子、伏笔、笔记 |
| 写作编辑器 | ✅ 已完成 | 自动保存、冲突检测、标题/状态、字数、选区浮动菜单 |
| 选区浮动菜单 | ✅ 已完成 | 「引用到对话」「添加锚点」 |
| AI 故事锚点（Anchors） | ✅ 已完成 | Host 模型路由解析坐标、`.novel/anchors.json`、锚点面板、Agent 可读 |
| 专属对话（Dedicated Chat） | ✅ 已完成 | `novel-studio` preset、项目级会话注册表、仅列出专属会话、工具限制 |
| 单元测试 | ✅ 47/47 通过 | `node --test tests/*.test.ts`（含 Binder 树、AI 配置、preset 动态提示词、AI 补全、选中动作、实时评论段落检测与角色/模式迁移、Token 用量统计与持久化、manifest / patch / locale / 构建入口测试） |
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

- **Binder 树**：项目 → 卷 → 章 → 场景，单行节点（折叠箭头 + 文件夹/文档图标 + 标题 + 状态点），缩进表达层级。
  - 点击场景驱动写作面板；点击文件夹折叠/展开；双击标题重命名。
  - 右键菜单或行尾「更多」按钮：卷（重命名、新建章节、上移/下移、删除）、章（重命名、新建场景、编辑信息、上移/下移、删除）、场景（重命名、编辑信息、上移/下移、删除）；项目根行可新建卷/全部展开/全部折叠。
  - 卷/章行悬停显示「新建子项」按钮；删除卷/章/场景带确认，并清理对应正文文件。
  - 场景「编辑信息」对话框：标题、状态、POV、出场人物、目标字数、摘要、冲突、钩子、伏笔、笔记。
  - 键盘：↑↓ 移动焦点、Home/End、← 折叠或回到父级、→ 展开或进入子级、Enter/空格 打开或折叠、F2 重命名、ContextMenu 键打开菜单。
- **工具栏**：搜索框（跨标题/摘要/POV/人物/冲突/钩子/伏笔/笔记）、状态筛选（全部/草稿/写作中/完成）、全部展开/全部折叠、新建卷。
- **折叠持久化**：折叠节点 id 按项目保存在浏览器 localStorage（`dsh.novel-panel.binder.v1.<项目路径>`）；搜索/筛选时强制展开命中路径且不改变折叠状态；新增场景/章节/卷或选中场景时自动展开其父级。
- 字数、摘要、章节进度与字数分布条不再占用树行；总字数仍在顶栏，章节/场景详细信息在「编辑信息」对话框查看。

### 2.4 写作（Editor）

- 跟随当前场景；自动保存（900ms 防抖；切场景/切项目/页面隐藏/关闭前也会保存）。
- `Cmd/Ctrl+S` 立即保存；冲突时显示「重新加载」；未保存/保存中/已保存/冲突状态可见。
- 场景标题、状态（草稿/写作中/完成）可直接编辑；底部状态栏显示：
  - 框选时的已选字数（`Selected N words`，按 `countWords` 统计；编辑/取消选区后自动隐藏）；
  - 输入速度（最近 60 秒滑动窗口，字/分钟；停止输入后每秒衰减，60 秒无输入归零；切场景清零）；
  - 当前场景正文总字数（`Body N words`，CJK 字符 + 拉丁词）。
- 顶部左侧显示本项目累计 Token 用量与缓存率（`.np-editor-usage`，详见 2.10），悬停显示明细；不占用标题输入框空间。
- 外部改动检测：未修改的草稿自动刷新；正在编辑的草稿标记冲突而不是覆盖。
- **选区浮动菜单**：在正文中选中文本后出现：
  - 「引用到对话」：把选区插入已绑定对话面板的输入框草稿；
  - 「添加锚点」：把选区交给 Host，用模型解析成故事坐标并保存为锚点。

### 2.5 锚点（Anchors）

- 数据：项目内 `.novel/anchors.json`（最多 500 条，id 形如 `a-001`）。
- 锚点字段：`id, sceneId, text, createdAt, summary, characters[], location, storyTime, plotFunction, emotion, tags[], status(pending|ready|failed), error?`。
- 解析：Host 通过 `agentDefaultModel` + `llm` 走宿主模型路由，`purpose: 'novel-anchor'`，要求严格 JSON；防御性解析；模型不可用或解析失败时仍创建 `failed` 锚点并保留错误信息，不阻塞作者。
  系统提示词、用户提示词模板、`maxTokens`、原文截断长度与可选的 provider/model 覆盖均来自项目 AI 配置（`.novel/ai-config.json`），缺失时使用内置默认值。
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
  - persona：小说写作助手，默认文本在 `src/ai-config.ts`；preset 每次组装提示词时从项目 `.novel/ai-config.json` 同步读取（`aiConfigSync`），支持系统提示词与附加指令，修改后下一条消息生效；
  - 工具限制：仅 `novel_read` / `novel_update`（`tools.restrict({ allow: [...] })`）；
  - 项目上下文：从会话工作目录读取 `novel.yml` / `outline.yml`，注入书名、卷/章/场景结构与摘要（`shared-context.ts` 的 `projectContextSync`）；
    受配置的「注入项目结构上下文」开关与最大行数控制，注册为 `required: true` 以在关闭 runtime-context 快照时仍能注入。

### 2.7 实时评论（Companion）

- **定位**：写作时的“实时评论/伴写”模式。一段较长的段落完成后，AI 在侧边栏异步生成互动评论或整理；不修改正文、不切换焦点、不弹出对话框，类似并行后台任务。
- **角色**（v2 默认 5 个动作）：除「评论」「整理」外，内置「吐槽」（嘴毒但善意地指出离谱/尴尬/老套/逻辑不通处）、「捧哏」（热情捧场、顺着作者思路接梗追问）、「古灵精怪的逗哏」（跳脱俏皮地接话、抛新角度）；三者定义在 `COMPANION_ROLE_ACTIONS`，旧项目配置在归一化时一次性补入并写回 `version: 2`。
- **分析模式**（`companion.mode`，默认 `brief`）：**精简模式**只针对当前段落做简短、浅层的互动（`maxTokens: 600`、前后文各最多 300 字符、段落最多 2000 字符，不注入作品上下文）；**深度模式**额外把整部作品上下文交给 AI（`maxTokens: 1600`、前后文各最多 2000 字符、段落最多 4000 字符，前置最多 7000 字符的作品上下文：书名/作者/描述、卷/章/场景摘要与深字段、总场景数、当前场景、最近 20 条故事锚点），system prompt 追加 `Go deeper` 指令，做更深入的思考、联系与复盘。面板顶部显示当前模式徽标（`.np-companion-mode`）；配置中心「实时评论（伴写模式）」提供「分析模式」下拉（精简模式 / 深度模式）与说明。
- **面板与布局**：新增面板种类 `companion`（标题「实时评论 / Live notes」），可通过「添加面板」加入；布局预设 `companion`（大纲 | 写作 | 实时评论）由工作台顶栏独立的「实时伴写」按钮一键切换：开启时记住当前布局并应用该预设、同时把 `companion.enabled` 设为 true；再次点击恢复之前布局并把 `companion.enabled` 设为 false；开启前的布局保存在浏览器 `dsh.novel-panel.companionPrevLayout.v1.<项目路径>`（无记录时关闭会直接移除 companion 面板）。「布局」下拉不再提供该项。仅在「实时评论」面板打开且配置启用时运行。
- **快捷配置**：「实时伴写」按钮右侧有齿轮按钮（`np-companion-config-btn`，title「实时伴写设置」），点击直接打开 AI 配置中心并定位到「实时伴写」标签页；顶栏「AI 配置」按钮默认打开「对话助手」标签页。
- **触发条件**（`companion` 配置，均可在 AI 配置中心调整）：
  - `enabled`（默认开启）；
  - `minChars`（10–2000，默认 30）：段落字数达到即触发；
  - `minLines`（1–50，默认 3）：估算行数（约 40 字/行）达到也触发；
  - `debounceMs`（300–10000，默认 1200）：输入停顿多久后检查；
  - 段落以换行分隔；段落后面有换行或结尾是标点（。！？…等）才算“完成”；未完成的行不会触发。
- **动作**（`companion.actions`，最多 10 个）：每项 `{ id, label, prompt, enabled }`；默认内置「评论」「整理」「吐槽」「捧哏」「古灵精怪的逗哏」；可增删、排序、启停、改名、改提示词，提示词支持 AI 补全/撤销补全（字段 `companionAction.prompt`）。配置带 `version` 字段（当前 2）：缺少 `version` 或 `version < 2` 的旧配置在 `normalizeAiConfig` 中一次性追加缺失的角色动作并写回 `version: 2`；已是 v2 的配置（含自定义或空动作列表）原样保留；表单保存时原样带回 `version`，避免重复迁移。
- **后台流程**：
  - 打开项目时加载 `.novel/companion.json` 中的历史评论；启用面板/切换场景时对当前已有段落建立基线，**不会**回溯分析已有段落，只分析之后新完成（或文本变化后重新完成）且达到阈值的段落；
  - 编辑器防抖后调用 store 的 `checkCompanion`，把新段落 × 已启用动作放入串行后台队列；队列逐条调用 RPC `companion/run`（payload `{ path, sceneId, paragraph, before, after, actionId }`），不阻塞输入、不改变编辑器焦点；
  - Host 读取项目 AI 配置中的动作 `prompt` 与 `companion.mode` 作为 system prompt，按模式拼接前后文/段落（精简：前后文各 300、段落 2000、`maxTokens: 600`；深度：前后文各 2000、段落 4000、`maxTokens: 1600` 并前置作品上下文），经宿主默认模型路由（`purpose: 'novel-companion'`）生成结果，剥离代码围栏后保存为评论（`id` 形如 `c-001`，最多 300 条）并返回；
  - 面板按当前场景展示评论卡片（动作标签、时间、段落摘录、评论正文、删除按钮），新评论插入后实时刷新；处理中显示「正在分析新段落…」；顶部显示监听状态与触发阈值。
- **RPC**：`companion/run`、`companion/list`、`companion/delete`；动作未知/停用、段落为空、模式关闭均返回 `novel/invalid-input`，删除不存在评论返回 `novel/comment-not-found`。

### 2.8 AI 配置中心（AI Settings）

- 入口：Novel Studio 工作台顶栏「AI 配置」按钮（位于工作台面板内，不是 DSH 全局 Settings）；对话框标题「AI 配置中心 / AI configuration」。
- **标签页**：对话框顶部四个 tab（对话助手 / 选中菜单 / 实时伴写 / 锚点解析）快速切换配置区域，只显示当前区域；切换 tab 不丢失表单内容，保存/恢复默认对全部区域生效。
- 配置按项目保存到 `.novel/ai-config.json`；读取时归一化、数字范围夹紧，缺失/损坏文件回退默认值。
- **写作助手（对话）**：
  - `chat.systemPrompt`：专属对话系统提示词（默认即原 `cordis.patch.yml` persona 文本）；
  - `chat.extraInstructions`：附加指令，追加在系统提示词之后；
  - `chat.includeProjectContext`：是否注入项目结构上下文（默认开启）；
  - `chat.contextMaxLines`：项目结构上下文最大行数（20–400，默认 120）。
- **AI 锚点解析**：
  - `anchor.systemPrompt`：系统提示词（默认要求严格 JSON）；
  - `anchor.userPromptTemplate`：用户提示词模板，`{{passage}}` 替换为选中原文，缺省占位符时追加在末尾；
  - `anchor.maxTokens`：最大输出 tokens（64–8192，默认 800）；
  - `anchor.passageLimit`：发给模型的原文最大字符数（200–20000，默认 6000）；
  - `anchor.provider` / `anchor.model`：可选模型覆盖；任一留空则使用宿主默认模型路由（两项都填才生效）。
- 「恢复默认」填回内置默认值（保存前不写盘）；「保存」经 RPC `aiConfig/update` 原子写入并提示「AI 设置已保存」。
- Host RPC：`aiConfig/read` 返回 `{ config, defaults }`；`aiConfig/update` 合并写入并返回 `{ config, defaults }`。
- **AI 补全**：所有提示词字段（`chat.systemPrompt`、`chat.extraInstructions`、`anchor.systemPrompt`、`anchor.userPromptTemplate`、`selectionAction.prompt`、`companionAction.prompt`）各有「AI 补全」按钮：
  - 用户在字段里写一句笼统想法（如「编剧类助手」「冷峻克制的写作风格」），Host 按字段生成提示词工程指令，经宿主默认模型路由（`agentDefaultModel` + `llm`，`purpose: 'novel-ai-config'`，`maxTokens: 1500`）扩写成完整提示词并回填字段；
  - 返回内容会剥离外层 Markdown 代码围栏；`anchor.userPromptTemplate` 缺少 `{{passage}}` 时自动追加，`anchor.systemPrompt` 缺少 JSON 要求时自动追加严格 JSON 输出契约；
  - 「撤销补全」恢复补全前文本；补全中禁用保存/恢复默认/其它补全按钮；字段为空时按钮禁用；模型不可用或返回空内容时报错不写入；
  - 补全结果只修改表单，仍需点「保存」才写入 `.novel/ai-config.json`。
- Host RPC：`aiConfig/complete`（payload `{ path, field, instruction }`）→ `{ field, text }`；`field` 非法或 `instruction` 为空返回 `novel/invalid-input`。
- **选中菜单（写作面板）**：
  - 配置字段 `selection: { showQuote, showAnchor, actions[] }`；`showQuote` / `showAnchor` 控制内置「引用到对话」「添加锚点」是否显示；
  - `actions` 最多 12 项，每项 `{ id, label, prompt, mode: 'replace' | 'append', enabled }`；默认内置「补全」（append）、「润色」（replace）、「文风修改」（replace），可在配置中心改名、改提示词、切换应用方式、启用/停用、上移/下移、删除，也可新增自定义动作；`prompt` 支持「AI 补全/撤销补全」（字段 `selectionAction.prompt`）；
  - 写作面板选中文字后，浮动菜单按配置显示内置动作与已启用的 AI 动作；点击 AI 动作经 RPC `selection/run`（payload `{ path, actionId, text, before, after }`）调用宿主默认模型路由（`purpose: 'novel-selection-action'`，`maxTokens: 2000`，前后文各最多 1500 字符、选中文本最多 8000 字符），返回文本剥离代码围栏后直接应用到编辑器：`replace` 替换选区、`append` 追加到选区后；应用后写入草稿并触发自动保存；
  - 处理中按钮显示「AI 处理中…」并禁用其它动作；若选区文本在处理期间变化会提示重新选择而不覆盖；动作未知或已停用返回 `novel/invalid-input`。
- 对话模型仍由 DSH 会话的模型选择器控制；配置中心只负责提示词与锚点解析参数。
- **实时评论（伴写模式）**：`companion` 配置的开关、分析模式（精简/深度）、`minChars`、`minLines`、`debounceMs` 与动作列表（默认评论/整理/吐槽/捧哏/古灵精怪的逗哏，支持增删/排序/启停/改名/改提示词 + AI 补全）；表单原样保留配置 `version`。

### 2.9 Agent 工具

- `novel_read`：`what: project | outline | stats | scene | anchors`；项目目录默认取会话工作目录（含 `novel.yml`），也可传 `path`。
- `novel_update`：
  - `scene.write`（可带 `baseRevision` 检测冲突）、`scene.add`、`scene.update`、`scene.move`、`scene.delete`；
  - `chapter.add`、`chapter.update`、`chapter.move`、`chapter.delete`；
  - `volume.add`、`volume.update`、`volume.move`、`volume.delete`；
  - `anchor.delete`。
- UI 与 Agent 共用同一套 core 操作层（Host RPC `/novel` 与工具调用同一函数）。

### 2.10 Token 用量统计（写作面板）

- **位置**：写作面板顶部左侧（`.np-editor-usage`，位于场景标题行上方），显示「总计 N tokens」与「缓存率 P%」；鼠标悬停显示明细 tooltip（总 token、未缓存输入、缓存读取、缓存写入（>0 时）、输出、对话助手、写作助手）。中英文案走 Client locale（`tokenUsage*` 键）。
- **口径**：项目累计 AI 用量 = 对话助手 + 写作助手。
  - 对话助手：客户端用 `useSessions` 快照的 `projectionsBySession[id].values.tokenUsage`（回退 `byId[id].projectionValues.tokenUsage`）累加项目登记在 `.novel/chat-sessions.json` 的会话；字段为 DSH `TokenUsageProjection` 的 `uncachedInputTokens / cacheReadTokens / cacheWriteTokens / outputTokens`。
  - 写作助手：Host 在每次直连模型调用（`companion/run`、`selection/run`、`aiConfig/complete`、`anchor/add` 解析）收到 provider 的 `usage` 流式块时，把 `{calls, inputTokens, cacheReadTokens, cacheWriteTokens, outputTokens}` 累加到 `.novel/ai-usage.json`（`totals` 与 `byFeature`：`companion` / `selection` / `completion` / `anchor`）；流中途报错但已上报 usage 的调用同样计入。
  - 合计：`inputTokens`（未缓存）+ `cacheReadTokens` + `cacheWriteTokens` + `outputTokens`；缓存率 = `cacheReadTokens / (inputTokens + cacheReadTokens + cacheWriteTokens)`，无 prompt 输入时显示「—」，部分命中不会四舍五入成 100%（必要时显示一位小数）。
- **数据与容错**：`.novel/ai-usage.json` 缺失/损坏/字段非法时归一化为 0；`recordProjectUsage` 使用 `withProjectLock` + 原子写；用量统计失败不影响 AI 功能本身（Host `recordUsage` 吞掉异常）。
- **刷新**：打开项目时加载；`completeAiPrompt` / `runSelectionAction` / `addAnchor` / 每条 `companion/run` 成功后由 store `loadUsage()` 重新读取 `usage/read`；对话会话用量来自 DSH 会话列表投影，随会话更新实时变化。
- **RPC**：`usage/read`（payload `{ path }`）→ `{ usage: { totals, byFeature, updatedAt? } }`。
- **代码**：纯逻辑与类型在 `src/usage.ts`（`addTokenUsage` / `addChatUsage` / `cacheHitPercent` / `formatTokenCount` / `normalizeProjectUsage`），持久化在 `src/core.ts` 的 `readProjectUsage` / `recordProjectUsage`，Host 记录在 `src/host.ts` 的 `tokenUsageFromChunk` / `recordUsage` 与 `usage/read`，客户端在 `src/store.ts` 的 `usage` / `loadUsage` 与 `src/client.tsx` 的 `EditorPanel`（`.np-editor-usage`）。

---

## 3. 代码结构

```
novel_writing_panel/
  AGENTS.md               每次 Vibe Coding 前必读的硬规则摘要
  package.json            v1.1.0，exports: . / client / preset / locale / icon / package.json；engines.dsh ^0.3.0-rc.2
  cordis.patch.yml        bundle patch：插入 novel-panel 行 + preset-novel-studio 预设
  build.mjs               esbuild 构建：index.js / preset.js（Host ESM）+ client.js（DSH 浏览器模块）
  LICENSE / CHANGELOG.md  MIT 许可证与变更记录
  scripts/verify-market.mjs  Market 就绪检查（manifest、engines、导出资源、patch 行、打包文件）
  market/                 发布说明与 Market 索引源清单（plugins.txt）
  src/
    core.ts               纯文件型领域逻辑（项目/大纲/场景/卷/章/锚点、锁、原子写、字数）
    host.ts               Host：/novel RPC 通道、novel_read / novel_update 工具、锚点 LLM 解析
    preset.ts             novel-studio preset 的 agent-scope 插件（工具限制 + 项目上下文）
    shared-context.ts     同步读取项目上下文（供 preset 使用）
    store.ts              客户端 store（项目视图、草稿、布局、锚点、会话注册表、轮询）
    client.tsx            客户端 UI（主面板、面板树、大纲/写作/对话/锚点/实时评论面板、选区菜单、配置中心、对话框）
    styles.css            主题 token 样式（仅 --dsw-alias-*）
    layout.ts             递归分割树纯逻辑
    binder.ts             大纲 Binder 树纯逻辑（过滤、自动展开、扁平化）
    companion.ts          实时评论纯逻辑：段落完成判断、字数/估算行数阈值、段落 key
    ai-config.ts          项目级 AI 配置模型：默认提示词、归一化、模板渲染（无 Node 依赖，可打包进客户端）
    usage.ts              Token 用量纯逻辑：类型、归一化、累加、缓存率与紧凑格式化（无 Node 依赖）
  tests/manifest.test.ts 包清单 / patch / locale / 构建模块 id 校验
  locale/{zh,en}.json     插件展示元数据
  docs/
    BLUEPRINT.md          最初设计蓝图（含故事事件/角色反应的后续设计）
    PROGRESS.md           本文件
    DEVELOPMENT.md        开发指南：骨架、契约、改动分级、扩展点、验证与发布流程
    DECISIONS.md          骨架/契约变更记录（L3 决策）
    OUTLINE-REFINE-CONTRACT.md   大纲细化阶段的 subagent 契约（历史记录）
    ANCHORS-CONTRACT.md          锚点阶段的 subagent 契约（历史记录）
    index.html                   GitHub Pages 静态介绍页（https://l3earn.github.io/novel-studio-panel/）
    assets/                      介绍页样式、脚本与图标（site.css / site.js / icon.svg）
    .nojekyll                    跳过 GitHub Pages 的 Jekyll 处理
    screenshots/          README 使用的主要功能截图（工作台、实时伴写、AI 配置中心、选区菜单、锚点）
  examples/示例小说/       示例项目（雾港来信，2 个场景）
  tests/
    core.test.ts          核心逻辑单测
    host.test.ts          RPC/工具/LLM 解析单测（含 mock llm）
    layout.test.ts        布局树单测
    binder.test.ts        Binder 树纯逻辑单测
    companion.test.ts     实时评论段落检测单测
    ai-config.test.ts     AI 配置归一化/迁移/持久化单测
    usage.test.ts         Token 用量纯逻辑与持久化单测
    preset.test.ts        preset 动态 persona / 上下文单测
    manifest.test.ts      包清单 / patch / locale / 构建入口单测
    e2e/login.mjs         Playwright 登录脚本（一次性保存 .e2e/state.json）
    e2e/run.mjs           真实浏览器 E2E 套件（12 项）
  index.js / client.js / preset.js   构建产物（需随 src 重新构建）
  .e2e/                   测试状态、截图、测试项目（已 gitignore）
```

### 3.1 构建与测试命令

```bash
npm install --include=dev
npm run check                 # 构建 + 47 项单测 + Market 就绪检查
npm run verify:market         # 只跑 Market 就绪检查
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
    ai-config.json          项目级 AI 配置（{chat: {...}, anchor: {...}, selection: {...}, companion: {enabled, mode: 'brief' | 'deep', version: 2, minChars, minLines, debounceMs, actions: [{id, label, prompt, enabled}]}}；缺失时用默认值）
    companion.json          实时评论（[{id, sceneId, actionId, actionLabel, paragraph, text, createdAt}]，最多 300 条）
    ai-usage.json           写作助手 Token 用量（{totals: {calls, inputTokens, cacheReadTokens, cacheWriteTokens, outputTokens}, byFeature: {companion?, selection?, completion?, anchor?}, updatedAt?}；缺失/损坏按 0 计）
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
- `.novel/` 是辅助数据，可删除重建（锚点、会话注册表、实时评论、Token 用量统计会丢失；删除 `ai-config.json` 恢复默认 AI 配置）。

---

## 5. 验证状态

### 5.1 单元测试（2026-12-22 确认）

```
node --test tests/*.test.ts → 47 pass, 0 fail
```

覆盖：字数统计、项目生命周期、深场景字段持久化、卷 CRUD（含正文清理）、锚点 CRUD 与 500 条上限、RPC 与工具共用操作层、卷 RPC/工具、锚点 RPC 通过 mock LLM 解析坐标、模型不可用时锚点仍创建 failed、布局树与实时评论布局预设、Binder 树（扁平化/折叠/搜索自动展开/状态筛选/可折叠 id）、AI 配置（默认值/归一化/夹紧/模板渲染/持久化/损坏回退/选中菜单与实时评论默认动作含三种角色/自定义动作/空列表/去重/上限/实时评论配置版本迁移/分析模式深度与精简及非法回退）、实时评论段落检测（完成判断/字数与估算行数阈值/哈希 key/多段顺序）、preset 动态 persona 与项目上下文开关/行数、Host `aiConfig` RPC 与锚点解析使用自定义提示词/参数/模型覆盖、AI 补全（字段级系统提示词/模型参数/代码围栏清洗/锚点占位符与 JSON 契约兜底/非法字段与空指令/无模型降级/选中动作与评论动作提示词补全）、选中动作执行（配置提示词/上下文拼接/代码围栏清洗/停用与未知动作/空文本校验）、实时评论 RPC（`companion/run` 提示词与上下文/代码围栏清洗/保存与列表/删除/不存在错误/模式关闭与未知动作/精简模式 600 tokens 且无作品上下文/深度模式 1600 tokens 且含作品上下文与 Go deeper 指令）、Token 用量（纯逻辑归一化/累加/缓存率不虚报 100%/紧凑格式化、`.novel/ai-usage.json` 按功能持久化/损坏回退、Host 四类直连调用记录 usage/失败调用仍计入/损坏文件回退）、包清单/patch/locale/构建模块 id、Host 与 preset 构建入口及可选服务注入。

### 5.2 Market 生命周期验证（2026-12-21）

- `npm run check`：构建成功；24 项单测全部通过；`verify:market` 44 项检查通过（manifest、`engines.dsh`、locale、图标、patch 行、npm pack 文件清单）。
- 隔离临时 profile（`DSH_HOME=/tmp/...`，不触碰当前 profile）：
  - `dsh plugin --profile test add link:<本目录>`：依赖写入 `dsh-novel-panel: link:...`，bundle 选择自动加入 `dsh.profile.bundles`；`--dump-config` 显示 `novel-panel` 与 `preset-novel-studio` 行。
  - `dsh plugin --profile test add <npm pack 生成的 tgz>`：tarball 安装成功，`--dump-config` 行完整。
  - `dsh plugin --profile test remove dsh-novel-panel`：依赖与 bundle 选择均移除，tarball 安装无 `node_modules` 残留；link 安装可能留下无害符号链接。
- 当前 `web` profile 已迁移：移除 `@local/dsh-novel-panel`，安装 `dsh-novel-panel@1.0.0`（link 本目录）；`list_plugins` 显示 `include:novel-panel` 与 `include:preset-novel-studio` 均为 `active`，`novel_read` 在示例项目上可用。
- 在已运行的宿主上切换插件行会返回 `restart-required` / `unmanaged-plugin`（旧进程启动时加载的是旧 bundle 行）；重启 DSH 后切换与卸载才能完全实时生效。
- 在 `sbt`（192.168.3.5，DSH 0.3.0-rc.2，systemd `dsh-web.service`）上全新启动验证：首次启动发现 `/novel` RPC 在 WebServer 挂载前注册会报 `RPC channels require a WebServer`；已改为在 `ctx.inject(['connection', 'webServer'])` 内注册，重启后无激活错误，`novel-panel` 与 `preset-novel-studio` 行正常加载。

### 5.3 真实浏览器 E2E

用 Playwright 驱动本机 Chrome 访问运行中的 DSH GUI（`http://127.0.0.1:3080`），
测试脚本 `tests/e2e/run.mjs` 共 12 项：

1. 打开工作台、新建项目、默认三栏
2. 写作自动保存、字数/标题/状态、刷新保持
3. 大纲场景增删改排序、章节新建/重命名
4. 章节详情、进度、排序、删除
5. 大纲 Binder：卷 CRUD、场景深度字段、搜索/筛选/折叠/全部展开折叠
6. 面板分割、拖动、缩放、关闭、添加、持久化、布局预设
7. 对话自动绑定、引用选区、发消息、新建对话
8. 专属会话：项目注册表、preset、工具限制、项目上下文
9. 选区菜单：引用到对话、AI 锚点（坐标）、锚点面板
10. 项目对话框：最近项目、浏览目录、错误路径、示例项目
11. 布局适配：无横向溢出、输入框可见
12. 暗色主题 token 与无溢出

最近一次完整运行（2026-12-21，日志 `.e2e/last-run.log`）：**12 pass / 0 fail**（3 项 SKIP 为模型/时序依赖断言）。
- 大纲 Binder 相关用例（第 3–5 项）全部通过：场景增删改排序、章节新建/重命名、章节信息持久化、卷 CRUD、场景深度字段、搜索/筛选/折叠。
- 专属会话用例中工具名断言 `SKIP`（模型未在 60s 内按要求回答），但用例本身通过；工具限制另有确定性验证（`preset.ts` 的 `tools.restrict({ allow: ['novel_read','novel_update'] })` 与单测）。
- 暗色主题开关 `SKIP`（Settings 对话框未打开），随后的主题 token 与无溢出断言通过。
- 额外的浏览器交互检查：折叠状态刷新后保持、全部展开/折叠、右键菜单、键盘导航（↑↓/←/→/F2）均通过，控制台无错误。

说明：

- 测试中涉及模型回复的断言（工具名、项目标题、锚点坐标、聊天回复）依赖模型输出，可能因模型慢/输出不符而
  `SKIP` 或超时；这些能力另有确定性验证（单测 mock、单独运行时的浏览器验证）。
- 暗色主题测试依赖宿主 Settings 菜单的时序；打不开时会 `SKIP` 而不是失败，暗色渲染已在独立运行中验证。
- E2E 测试会在 `.e2e/projects/novel-e2e` 创建临时项目，并在 DSH 中创建测试会话（未自动归档）。
- 建议把模型依赖的断言改为"发消息成功 + 收到任意 assistant 回复"的弱断言，避免因模型抖动导致整轮失败。

### 5.4 AI 配置中心验证（隔离 profile，2026-12-21）

- 用隔离的 `DSH_HOME=/tmp/novel-ai-dsh-home`（复制 web profile，链接本目录）在 `127.0.0.1:3081` 启动全新 DSH，验证新 Host/preset 代码无需重启主实例。
- 浏览器实测：打开 `.e2e/projects/novel-e2e` → 顶栏「AI 配置」→ 修改对话/锚点提示词与全部参数 → 保存，`.novel/ai-config.json` 内容与表单一致、显示「AI settings saved.」；重开对话框值保持；「恢复默认」保存后回到默认值；控制台无错误。
- 新建专属对话会话后解压会话日志：自定义 persona、附加指令与项目结构上下文均出现在系统提示词中（`includeProjectContext: true`）；关闭注入时上下文为空（单测覆盖）。
- AI 补全实测（真实模型路由）：在对话系统提示词填入「你是编剧类助手，擅长把小说改写成剧本。」点「AI 补全」，得到 1356 字完整编剧助手提示词（含工具使用规则）；「撤销补全」恢复原文；在附加指令填入「写作风格：冷峻、克制、短句为主」补全得到 852 字风格规则；保存后 `.novel/ai-config.json` 写入补全结果；控制台无错误。
- 选中菜单实测（真实模型路由）：配置中心显示「写作面板 · 选中菜单」，默认 3 个动作（补全/润色/文风修改）；关闭「引用到对话」、新增「扩写」（追加模式）并保存，`.novel/ai-config.json` 的 `selection` 与表单一致；在写作面板全选「他推开门，雨声涌了进来。」后浮动菜单显示 Add anchor/补全/润色/文风修改/扩写（不显示 Quote to chat）；点「润色」替换为「他推开门，雨声随之涌了进来。」；再点「扩写」在原文后追加约 119 字扩写内容；控制台无错误。
- 主实例（3080，启用 HMR）实测：重新构建后打开 AI 配置中心，三个 section 正常加载、默认 3 个动作显示；取消勾选「引用到对话」保存后 `.novel/ai-config.json` 的 `selection.showQuote` 为 false，编辑器选中菜单不再显示 Quote to chat；控制台无错误。
- 实时评论实测（隔离 profile，真实模型路由）：配置中心显示「实时评论（伴写模式）」默认开启、阈值 30/3/1200、默认动作「评论」「整理」；切换「实时评论模式」布局后为 大纲/写作/实时评论 三栏；在写作面板输入 45 字长段落后约 12 秒出现 2 张评论卡片（评论、整理），焦点始终停留在写作 textarea；`.novel/companion.json` 生成、刷新页面后评论与布局保持；把最少字数改为 40 并停用「整理」后，输入 42 字新段落只新增 1 张「评论」卡片，焦点未变、控制台无错误。
- 主实例（3080，启用 HMR）实测：打开项目并切到「实时评论模式」后输入新的 42 字段落，约 10 秒内出现 2 张评论卡片并写入 `.novel/companion.json`，控制台无错误（与基线文本相同的段落不会重复触发）。
- 顶栏「实时伴写」按钮实测（3080）：点击后布局从 大纲/写作/对话 切换为 大纲/写作/实时评论，按钮进入激活态；再次点击恢复 大纲/写作/对话 并写入 `companion.enabled: false`（约 1.5–2 秒完成保存）；「布局」下拉只剩默认/专注/大纲+写作/写作+对话，控制台无错误。
- 齿轮按钮实测（3080）：点击「实时伴写」右侧齿轮后配置对话框直接定位到 Live notes 标签页并显示「Live comments (companion mode)」；点击顶栏「AI 配置」默认显示 Assistant 标签页；控制台无错误。
- 写作面板底部状态栏实测（3080）：输入「今天天气很好，我们出发了。」后显示 `Body 11 words`；全选后显示 `Selected 11 words`；继续输入后 `Typing` 显示非零字/分钟并随停顿衰减，已选字数在编辑后消失；控制台无错误。
- 实时伴写角色与精简/深度模式实测（隔离 profile，真实模型路由，2026-12-22）：配置中心「实时评论（伴写模式）」显示 5 个默认动作（评论/整理/吐槽/捧哏/古灵精怪的逗哏）与「分析模式」下拉（默认 Brief mode，可选 Deep mode）；在精简模式下写入 56 字新段落，约 18 秒后出现 5 张卡片（古灵精怪的逗哏 172 字、捧哏 103 字、吐槽 123 字、整理 255 字、评论 201 字），动作标签齐全且段落匹配、代码围栏已剥离；切换 Deep mode 保存后面板徽标变为 Deep mode，写入另一段 54 字新段落，约 70 秒后出现 5 张深度卡片（古灵精怪的逗哏 523 字、捧哏 426 字、吐槽 1210 字、整理 1171 字、评论 572 字），输出明显比精简模式更长更深入；`.novel/ai-config.json` 写入 `mode: deep`、`version: 2`、5 个动作，`.novel/companion.json` 保存 10 条评论；控制台无错误。
- 写作面板 Token 用量统计实测（隔离 profile，复制测试项目会话与投影缓存，真实模型路由，2026-12-22）：打开项目后写作面板左上角显示 `Total 2.9k tokens Cache 92%`，悬停明细为 `Total tokens: 2,937 / Uncached input: 244 / Cache read: 2,688 / Output: 5 / Chat assistant: 2,937 / Writing assistant: 0`（来自已绑定对话会话的 DSH `tokenUsage` 投影）；打开 AI 配置点「AI 补全」触发一次真实模型调用后，统计变为 `Total 4.3k tokens Cache 85%`，明细 `Writing assistant: 1,381`，`.novel/ai-usage.json` 写入 `calls: 1, inputTokens: 246, outputTokens: 1135, byFeature.completion.calls: 1`；统计条位于写作面板最顶部且左对齐（`usageBox.y - editorBox.y = 0`、`x = 0`）；控制台无错误。
- 当前 3080 主进程是在改动前启动的，宿主 RPC / preset 新代码需重启 DSH 后生效；客户端刷新即可看到「AI 配置」按钮。

### 5.5 GitHub Pages 介绍页（2026-12-22）

- 站点：`docs/index.html` + `docs/assets/{site.css,site.js,icon.svg}` + `docs/screenshots/`；GitHub Pages 源为 `main` 分支的 `/docs` 目录（`docs/.nojekyll` 跳过 Jekyll）。
- 内容：Hero（DSH Plugin / v1.1.0 / DSH ^0.3.0-rc.2 / MIT 徽章与主工作台截图）、8 项功能网格、6 张截图灯箱、架构说明、三步安装与本地开发命令（复制按钮）、文档链接与页脚；支持响应式布局与 `prefers-color-scheme` 深色模式。
- 本地验证（`python3 -m http.server 8099 --directory docs` + Playwright）：标题与 8 个功能卡片、6 个截图按钮、全部图片加载成功（naturalWidth > 0）、灯箱打开/关闭与说明文字、复制按钮显示「已复制」、桌面 1440px 与移动 390px 均无横向溢出、深色模式背景切换正常、无控制台错误。
- 线上验证：GitHub Pages 从 `main /docs` 构建后，`https://l3earn.github.io/novel-studio-panel/` 返回 200；页面、样式、脚本、图标与 6 张截图均可访问。

---

## 6. 已知问题与限制

- 构建产物 `index.js` / `client.js` / `preset.js` 随源码入库（便于直接安装）；改 `src/` 后必须重新构建并提交，否则装的是旧代码。
- 仅支持 Web 客户端。
- 面板暂不支持浮动/独立窗口；仅分割树。
- 锚点面板不在默认布局/布局预设里，需通过「添加面板」加入。
- 选区浮动菜单使用文本区域附近的视口坐标（已做边界夹紧），不是精确的光标位置。
- 锚点解析默认走宿主默认模型、默认最多 800 tokens（可在 AI 配置中心修改或覆盖 provider/model）；失败会保存 `failed` 锚点（含 error），不会阻塞写作。
- AI 配置按项目保存在 `.novel/ai-config.json`，没有全局默认配置；对话模型由 DSH 会话模型选择器控制，配置中心不切换会话模型。
- 选中菜单 AI 动作走宿主默认模型路由，单次 `maxTokens` 固定 2000、前后文各最多 1500 字符、选中文本最多 8000 字符；结果直接应用到草稿（无二次确认，靠编辑器自动保存/外部版本与选区变化校验），暂不支持流式预览与动作级模型覆盖。
- 实时评论仅在「实时评论」面板打开且 `companion.enabled` 开启时运行；只分析开启后新完成（或文本变化后重新完成）且达到阈值的段落，不回溯分析已有段落；段落按换行分隔，行数按约 40 字/行估算；每条评论独立调用宿主默认模型（精简模式 `maxTokens: 600`、深度模式 1600，不支持动作级模型覆盖），最多保存 300 条，暂不支持流式/回复；深度模式的作品上下文最多 7000 字符，只读取书名/描述、大纲摘要与深字段、最近 20 条锚点，不读取其他场景正文；模式切换后保存配置会重新建立段落基线，已有段落不会因切模式而自动重分析。
- 写作面板 Token 用量 = 本项目已登记对话会话的 DSH Token 统计（已打开或已缓存的会话）+ 写作助手直连模型调用（伴写/补全/选中动作/锚点，保存在 `.novel/ai-usage.json`）；从未在本机打开且没有投影缓存的旧会话在打开前可能不计入；对话助手用量不写入 `.novel/ai-usage.json`；缓存率 = 缓存读取 ÷（未缓存输入 + 缓存读取 + 缓存写入），无 prompt 输入时显示「—」；删除 `.novel/ai-usage.json` 可清零写作助手用量。
- 专属对话的提示词/上下文修改在下一轮组装系统提示词时生效；已创建的旧会话在下一轮会收到系统提示词更新。
- 项目路径打开的项目不会自动注册为 DSH 工作区；新建对话用会话 `cwd` 绑定项目目录。
- 外部改动靠 2 秒修订号轮询，非实时推送。
- 保存冲突需手动「重新加载」，不会自动合并。
- 专属对话注册表在项目 `.novel/chat-sessions.json`；删除项目目录会丢失该注册表（会话本身仍在 DSH 历史里）。
- 在已运行的宿主上安装/切换 bundle 行会返回 `restart-required`（`restartReason: unmanaged-plugin`：当前进程启动时加载的是旧 bundle 行）。客户端热更新通常可用；preset 或卸载/切换相关改动建议重启 DSH 后验证。
- 构建只做 esbuild 转译，未做 TypeScript 类型检查。
- Binder 目前只展示当前项目；项目级文档（大纲/设定/人物/Untitled）与多项目并列 Binder 尚未实现（属 L3 契约变更，需扩展 `outline.yml` / RPC / 工具或工作区项目列表）。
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
9. **Binder 深化（L3）**：项目级文档（大纲/设定/人物）与多项目并列 Binder；先写 `docs/DECISIONS.md` 再改 `outline.yml` / RPC / 工具契约。
10. **AI 配置增强**：全局默认配置（跨项目继承）、模型下拉选择（替代手填 provider/model）、项目上下文模板编辑、按会话覆盖提示词。
11. **选中动作增强**：流式结果预览/应用前确认、应用后可撤销、动作级模型与 maxTokens 配置、按场景类型或快捷键触发。
12. **实时评论增强**：流式更新评论、对评论继续追问/标记已读、按场景/段落筛选、动作级模型与 maxTokens、更精细的段落完成检测。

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
| 2026-12-21 | 通用插件化 | 包名改为 `dsh-novel-panel` 并去掉 private；声明 `engines.dsh ^0.3.0-rc.2`；可选服务注入；新增 LICENSE/CHANGELOG/market 文档与 `verify:market`；19 项单测通过；web profile 已迁移到 `dsh-novel-panel` |
| 2026-12-21 | 开发指南 | 新增 `AGENTS.md`、`docs/DEVELOPMENT.md`、`docs/DECISIONS.md`：明确骨架/契约、L0–L3 改动分级、扩展点、验证与文档持续更新契约；记录 RPC 等待 WebServer 的修复 |
| 2026-12-21 | 大纲 Binder | 把 outline 面板改造成 Scrivener 式 Binder 树：单行节点 + 文件夹/文档图标 + 缩进、右键菜单、键盘导航、悬停新建/更多按钮、全部展开/折叠、折叠状态按项目持久化；移除树内字数分布/摘要/进度卡片；新增 `src/binder.ts` 与 5 项单测（24 项单测通过） |
| 2026-12-21 | AI 配置中心 | 工作台顶栏新增「AI 配置」入口：对话助手系统提示词/附加指令/项目上下文开关与行数、锚点解析系统提示词/用户模板/maxTokens/原文截断/provider-model 覆盖，按项目保存到 `.novel/ai-config.json`；Host 新增 `aiConfig/read`、`aiConfig/update`；preset 改为动态 persona + 上下文读取项目配置并修复项目上下文被 runtime-context 抑制的问题；31 项单测通过，隔离 profile 浏览器验证通过 |
| 2026-12-21 | AI 配置 AI 补全 | 配置中心四个提示词字段新增「AI 补全」：输入笼统想法（如编剧类助手、写作风格）由宿主模型扩写为完整提示词并回填，支持撤销补全；锚点字段自动兜底 `{{passage}}` 占位符与严格 JSON 输出契约；新增 `aiConfig/complete` RPC 与单测；32 项单测通过，隔离 profile 真实模型浏览器验证通过 |
| 2026-12-21 | 选中菜单 AI 动作 | AI 配置中心新增「写作面板 · 选中菜单」：内置动作「引用到对话」「添加锚点」可开关，自定义 AI 动作可增删/排序/启停/改名/改提示词（支持 AI 补全）/切换替换或追加；默认内置补全、润色、文风修改；写作面板选中浮动菜单按配置渲染并调用 `selection/run` 应用结果；34 项单测通过，隔离 profile 真实模型浏览器验证通过 |
| 2026-12-22 | 实时评论伴写模式 | 新增 `companion` 面板（实时评论）与「实时评论模式」布局预设；段落完成后异步在侧边栏生成评论/整理，不抢焦点、不打断写作；AI 配置中心新增实时评论 section（开关、触发字数/行数、停顿毫秒、评论动作增删排序启停与提示词 AI 补全）；Host 新增 `companion/run`、`companion/list`、`companion/delete` 并持久化到 `.novel/companion.json`；42 项单测通过，隔离 profile 真实模型浏览器验证通过 |
| 2026-12-22 | 实时伴写按钮 | 实时伴写改为工作台顶栏独立开关按钮（「实时伴写」/ Live notes）：一键开启/关闭，开启记住原布局并切到伴写布局、同步 `companion.enabled`，关闭恢复原布局并暂停；移除布局下拉中的重复选项；保存开启前布局到 `dsh.novel-panel.companionPrevLayout.v1.<项目路径>` |
| 2026-12-22 | 写作面板底部状态栏 | 底部状态栏新增：框选时的已选字数、最近 60 秒输入速度（字/分钟，停止输入后衰减）、当前场景正文总字数；编辑时清除过期选区显示 |
| 2026-12-21 | AI 配置兼容修复 | 修复客户端在宿主返回旧结构配置（缺少 `selection`）时编辑器与配置对话框崩溃的问题：store 统一用 `normalizeAiConfig` 归一化 `aiConfig/read`、`aiConfig/update` 返回值，缺失字段回退默认值 |
| 2026-12-22 | 实时伴写角色与模式 | 新增「吐槽」「捧哏」「古灵精怪的逗哏」三个角色动作（默认共 5 个，上限 10）；新增分析模式 `companion.mode`（默认精简模式：只针对当前段落简短互动；深度模式：结合大纲/摘要/锚点等整部作品上下文深入思考与复盘），面板显示模式徽标；配置升级为 `version: 2`，旧配置一次性补入角色动作，v2 自定义/空动作列表保持不变；Host 精简 600 tokens / 深度 1600 tokens 并注入作品上下文；43 项单测通过，隔离 profile 真实模型浏览器验证通过 |
| 2026-12-22 | 写作面板 Token 用量统计 | 写作面板顶部左侧显示本项目累计 Token 用量与缓存率（对话助手会话 DSH tokenUsage 投影 + 写作助手直连调用）；新增 `src/usage.ts` 纯逻辑、`.novel/ai-usage.json` 持久化（按伴写/选中动作/补全/锚点分项）、Host 记录每次模型调用 usage（含失败调用）与 `usage/read` RPC；store 增加 `usage` 状态与 AI 调用后刷新；47 项单测通过，隔离 profile 真实模型浏览器验证通过 |
| 2026-12-22 | 截图与文档 | README 增加主要功能截图（主工作台、实时伴写、AI 配置中心、选区浮动菜单、AI 故事锚点），截图存于 `docs/screenshots/`；GitHub 仓库增加 `dsh-plugin` topic |
| 2026-12-22 | GitHub Pages 介绍页 | 新增 `docs/index.html`、`docs/assets/`（样式/脚本/图标）与 `.nojekyll`，构建静态介绍页；通过 `gh api` 启用 GitHub Pages（源 `main /docs`），发布到 `https://l3earn.github.io/novel-studio-panel/`；README 增加在线介绍页链接，`package.json` 补 `homepage` / `repository` |
