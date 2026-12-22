# 长篇小说写作工作台 · 蓝图（DSH 原生方案）

> **状态说明（2026-12-22）**：本文是最初的设计蓝图，描述整体方向与后续分期。
> 已实现部分的现状、功能清单、数据格式与验证结果见 [PROGRESS.md](PROGRESS.md)；
> 安装与使用见 [README.md](../README.md)。
>

> 目标：在 DeepSeek Harness（DSH）里做一个本地优先、AI 辅助的长篇小说工作台。
> 工作台由一组可无限分割、可拖动、可组合的 Panel 构成；每个 Panel 都是同一项目模型上的一个视图，
> 它们通过共享上下文与共享操作"内在连接"，而不是彼此直接调用。
>
> 本文只做设计，不含实现。文中涉及的 DSH 机制已对照本机安装的 DSH 0.3.0-rc.2（源码 checkout
> `/Users/joffrey/projects/ai/deepseek-harness`）与正在运行的 Web profile 核实过，逐条列在
> 第 11 节。

---

## 0. 结论先行

**把它做成一个 DSH bundle（Host 半 + Client 半），而不是一个独立 Web 应用，也不是往右侧栏塞功能。**

```
@local/dsh-novel        Host：项目模型、文件读写、RPC、Agent 工具
@local/dsh-novel-ui     Client：注册一个全局主面板「小说工作台」
novel-core              纯 TypeScript 领域逻辑（不依赖 DSH，可单测）
```

Client 半把一个**全局主面板**注册进 `main` 槽位（key 为 `novel`），并在左侧栏的
`sidebar.panellist` 加一个入口（`id` 也用同一个 `novel`，点入口即 `selectPanel('novel')`）。
进入后，主栏显示工作台：

- 工作台内部是一个**递归分割树**：每个叶子是一个 Panel 实例，可以横/竖无限分割、拖动、
  浮动、合并；默认布局就是你说的三栏：`大纲 | 写作 | Chat`。
- **Panel 种类是扩展点**：用 DSH 的 keyed slot（`novel.panel`）注册，第三方 bundle 可以加
  "时间线""人物关系图""修订统计"等面板，而不用改工作台本体。
- **Panel 之间不互相调用**。它们共享一份"项目上下文"（当前场景、选区、当前 Panel）和
  一组 Host 操作；数据本身在项目目录的文件里。
- **AI 不是另起一套聊天**。Chat Panel 里嵌入的是真正的 DSH 会话（复用 `conversation.content`
  factory），Agent 通过 Host 工具读写同一批项目文件，所以 UI 和 Agent 永远看到同一份稿子。

一句话概括"最合乎 DSH 的方式"：

> **项目数据放工作区文件，状态与操作放 Host，界面用 slot 组合，Panel 用共享上下文连接，
> 对话就是 DSH 会话。**

---

## 1. 从 DSH 的机制反推设计原则

DSH 的插件实践里有几条硬约束，直接决定了这个项目的形状：

| DSH 机制 | 对本项目的含义 |
|---|---|
| **会话日志是模型所见的唯一真相**；插件内存只是派生缓存 | 小说正文、大纲、设定不能藏在插件自己的 JSON 或浏览器内存里。放进工作区文件；Agent 通过工具读写，工具调用自然进入会话日志。Panel 布局只是视图状态，不是项目数据。 |
| **Host 拥有权威状态与操作**；Client 只渲染和调用 | 所有修改（改正文、移动场景、改大纲状态）只在 Host 实现一次。UI 和 Agent 工具调用同一个方法。 |
| **一个操作，两个调用者**（`user-actions`） | 不给 UI 和工具各写一套逻辑。 |
| **扩展点是 slot**；UI 插件不 import 其他 Harness Client 包 | Panel 种类用 slot 注册；组件用 `--dsw-alias-*` 主题 token 自己写样式，不引 dockkit / primitives。 |
| **不要让模型看到插件私有的新事件类型** | 不在 Session 日志里发明事件类型；需要项目状态就放文件或存储服务。 |
| **插件是 bundle**（`cordis.patch.yml` + 本地安装） | 整个项目就是一个本地 bundle，装在当前 profile 里，改完重建即可生效。 |

---

## 2. 放在 DSH 界面的哪个位置

DSH Web 外壳是固定的三栏：左侧栏 `sidebar`、主栏 `main`、右侧栏 `rightbar`。

### 2.1 选全局主面板，不选右侧栏

- 左侧栏负责**工作区与会话导航**（保留原样）。
- 主栏是 `main` keyed slot：默认 key 是 `conversation`，插件可以注册自己的 key，并通过
  `ctx.layout.selectPanel('novel')` 切换过去。这正是"小说工作台"该占的位置：它需要整块宽度，
  要能任意分割，而且**不应该绑定到某一个会话**。
- 右侧栏是**按 Session 的停靠面**：每个会话一个、最多两个横向 pane、布局按会话保存在
  localStorage。它适合"对话旁边的辅助窗口"（文件、浏览器、终端、已有的因果工作台），
  不适合作为多栏、无限分割的写作主界面。

所以：**工作台占主栏；右侧栏保留给 DSH 原生工具**，两者不冲突。用户在写小说时仍然可以
在右侧栏打开文件、终端或因果工作台。

### 2.2 Chat Panel 复用真正的会话

DSH 的 `conversation.content` 是一个 Component Factory，可以带一个 `SessionReference` 在
任意位置渲染完整对话（正文、输入框、消息操作）。实验性的 side-chat 插件就是这样把子会话
渲染进右侧栏标签页的。我们的 Chat Panel 走同一条路：

- 每个 Chat Panel 绑定一个 DSH 会话 id；
- 用 `SessionProvider` + `conversation.content` 的 embedded 变体渲染，不重写聊天、输入框、
  审批、工具卡片；
- 同一个会话仍然可以从左侧栏以主对话方式打开，两者是同一份日志。

---

## 3. 架构总览

```
┌──────────────────────── DSH Web GUI ─────────────────────────┐
│ sidebar（DSH） │ main: novel 工作台            │ rightbar（DSH）│
│ 工作区/会话     │ ┌────────┬───────────┬──────┐ │ 文件/终端/浏览器 │
│                │ │ 大纲   │ 写作       │ Chat │ │ 因果工作台 ...   │
│                │ │ outline│ editor     │ 会话 │ │                 │
│                │ └────────┴───────────┴──────┘ │                 │
│                │   ↑ 递归分割树 + 浮动层         │                 │
└────────────────┴───────────────────────────────┴─────────────────┘
          │  slots / RPC / 会话保留
┌─────────▼──────────────────────────────────────────────────────┐
│ Client bundle: dsh-novel-ui                                     │
│  · 主面板 NovelStudio（分割树、布局、面板目录）                    │
│  · Panel 种类槽位 novel.panel（keyed）                           │
│  · 项目上下文 store（当前项目/场景/选区/当前 Panel）               │
│  · RPC 客户端 + 修订号轮询                                        │
└─────────┬──────────────────────────────────────────────────────┘
          │ connection.rpc  (/novel)
┌─────────▼──────────────────────────────────────────────────────┐
│ Host bundle: dsh-novel                                          │
│  · NovelService：项目加载、读写、大纲操作、字数、索引              │
│  · Agent 工具：novel_read / novel_update ...                     │
│  · 系统提示片段（可选）+ 项目上下文注入（后续）                    │
│  · 文件监听/修订号                                               │
└─────────┬──────────────────────────────────────────────────────┘
          │
┌─────────▼──────────────────────────────────────────────────────┐
│ 项目目录（= DSH Workspace，本地文件）                             │
│  novel.yml / outline.yml / manuscript/*.md / bible/ / .novel/   │
└────────────────────────────────────────────────────────────────┘
```

领域逻辑放在独立的 `novel-core` 包里：解析大纲、扫描场景、字数统计、维护不变量。它不依赖
DSH，可以用单元测试覆盖；Host 插件只是把 `novel-core` 的操作包成服务、RPC 和工具。

---

## 4. 面板系统

### 4.1 两个概念：种类（kind）与实例（instance）

- **Panel 种类**：`editor`、`outline`、`chat`、`bible`…… 是一段 UI 代码，通过 keyed slot
  `novel.panel` 注册，key 就是种类 id。种类声明自己的标题、图标、可接收的参数，以及
  "新实例默认参数"。
- **Panel 实例**：`{ id, kind, params, binding }`。比如两个 editor 实例可以一个跟随当前场景、
  一个钉死在第 3 章；两个 chat 实例可以绑定不同会话。

工作台只认识"种类 id → 渲染哪个组件"，不认识具体功能。这就是"Panel 无限可分、可组合"的
扩展基础。

```
novel.panel（keyed slot）
  key = 'editor'  → EditorPanel
  key = 'outline' → OutlinePanel
  key = 'chat'    → ChatPanel
  key = 'bible'   → BiblePanel        （可后续由另一个 bundle 提供）
  ...
```

新增种类只需要一个 bundle 在 `ctx.slots.inject('novel.panel', …)` 里注册；工作台的"添加
面板"菜单直接从槽位注册表读取（`ctx.slots.entriesOfSlot('novel.panel')`），不需要中心
配置。

### 4.2 分割树

```
Node = { type: 'split', dir: 'row' | 'column', ratio: number, children: [Node, Node] }
     | { type: 'panel', panelId: string }

Layout = { root: Node, floats: FloatPanel[], activePanelId: string }
```

- `split` 二元分割，`dir` 决定左右还是上下；`ratio` 是子节点比例，拖动分隔条修改。
- 叶子是 Panel 实例；`floats` 是独立于树的浮动面板（可拖动、可缩放、可再停靠回树）。
- **无限分割**：树可以任意深度；只对"单个 pane 的最小可用尺寸"做保护（太窄时禁止继续
  分割或显示滚动），不设硬性深度上限。
- 交互：
  - 拖动 Panel 标题栏到另一 Panel 的左/右/上/下边缘 → 在那个方向分割；
  - 拖到中央 → 移动/换位；
  - 拖出工作台 → 浮动；拖回边缘 → 停靠；
  - 拖动分隔条改比例；关闭 Panel 后空间自动合并；
  - 键盘快捷键（后续）：分割、聚焦、切换布局预设。
- 拖动预览在本地状态里画，松手才提交一次布局操作；实现时沿用 DSH 右侧栏 docking 的经验
  （pointer capture、松手才记录、最小宽度规则），但**不 import dockkit**。

**为什么不直接复用 DSH 的 dockkit？** `ui-dockkit` 是内部引擎，README 明确说导出随时可能
变化，而且 DSH 插件规则禁止把其他 Harness Client 包当模块加载。右侧栏最多两个 pane 的
限制也在它的上层。所以工作台自带一个小的分割树实现。等到这套交互被验证、值得成为 DSH
通用能力时，再考虑向上游贡献一个"递归面板"能力——那是以后的事，不是第一版的前提。

### 4.3 布局的持久化

- 布局是**视图状态**，不是项目真相。按项目（工作区路径）存在浏览器 `localStorage`，与 DSH
  右侧栏保存布局的做法一致；校验失败时回退到默认布局。
- **命名布局**（"写作""修订""世界观"）是"Panel 组合"的落地：可以保存在项目目录
  `.novel/layouts/*.yml` 里，便于随项目走、也可跨机器复用；这是可选功能，第一版先只做
  浏览器本地保存 + 内置默认预设。
- 默认预设：`大纲 | 写作 | Chat`（左中右三栏）。

### 4.4 组合（Panel 组合）

- "写作" = outline + editor + chat
- "修订" = editor + 分析/笔记
- "世界观" = bible + 时间线/关系图 + chat
- 组合就是一套布局 + 每个 Panel 的绑定；切换组合不丢数据，只是换视图。

---

## 5. Panel 之间的"内在连接"

关键设计：**Panel 之间不直接互相调用，也不互相持有引用**。所有连接都经过两个共享物：

1. **项目上下文（Client 侧的小型 observable store）**
   - `projectId`、当前场景 `activeSceneId`、编辑器选区 `selection`、当前焦点 Panel、
     钉住的引用（人物/设定条目）。
   - 每个 Panel 从注入的 props 里拿到订阅入口，按最小切片订阅。
2. **项目操作（Host 侧，唯一实现）**
   - 读/写场景、更新大纲节点、移动场景、改状态…… UI 通过 RPC 调用，Agent 通过工具调用。

典型连接：

| 动作 | 连接方式 |
|---|---|
| 在大纲里点一个场景 | 大纲写 `activeSceneId`；"跟随当前场景"的 Editor 自动切过去 |
| 在 Editor 里选中一段 | 写 `selection`；Chat Panel 的"引用选区"把这段作为引用插进输入框草稿 |
| Chat 里 Agent 用工具改了正文 | Host 写文件、修订号 +1；Editor 发现修订号变化后刷新（本地有未保存修改时先提示冲突） |
| 在 Bible 里点一个人物 | 写"钉住的引用"；大纲/搜索 Panel 可以过滤或高亮 |
| 发生了一件与某角色相关的事 | 事件写入 `story/events.jsonl`；路由到该角色的 Actor；订阅该角色的 Panel 刷新，创作性反应进入收件箱（见第 6 节） |
| 多个 Editor | 每个实例有 `binding`：`follow`（跟随当前场景）或 `pinned(sceneId)`，像 IDE 的预览标签 vs 固定标签 |

为什么这样最合适：Panel 数量可以无限增长，如果 Panel 两两连接，复杂度是 N²；共享上下文 +
共享操作是线性的。这也符合 DSH "Host 拥有状态、UI 渲染、框架驱动"的分工。

---

## 6. 故事事件与长期实体：让角色"长期在场"

你描述的"Panel 像插件一样注册、监听事件；某个角色因为过去的事，在相关事件发生时持续作出反应"，
可以做，而且和 DSH 的模型很合。关键是分清两层，不要把"角色"做成一个常驻的 Agent 进程。

- **Panel 订阅事件**（UI 层）：Panel 注册时从注入的 props 拿到事件订阅入口，只订阅自己关心的
  切片；事件来了就刷新。这是轻量的，DSH 的 observable + slot 注入就能做。
- **角色长期产生效应**（领域层）：**持久化的角色状态 + 故事事件日志 + 反应规则**。智能（LLM）
  只在需要判断"他会怎么想/怎么做"时被调用一次，而不是让角色 7×24 在线。

### 6.1 故事事件日志

- 位置：项目目录里的 `story/events.jsonl`（追加写，一行一个事件，属于项目数据，随项目走）。
  `.novel/` 仍只放派生数据。
- 事件形状（示意）：

```yaml
id: e-000123
type: promise.made          # 小写点分类型，初始版本先定一小套
sceneId: s-014              # 发生在哪个场景
storyTime: 第3天·黄昏        # 故事内时间，可为空
participants: [c-linshen, c-zhou]   # 明确参与者
tags: [约定, 隐瞒]
summary: 林深答应三天内交出钥匙
source: author              # author | agent
createdAt: 2026-12-20T12:00:00Z
schema: 1
```

- 初始事件类型一小套即可：`scene.committed`、`character.entered/left`、
  `relationship.changed`、`promise.made/broken`、`secret.revealed`、`object.transferred`、
  `character.harmed`、`timeline.advanced`。类型和 payload 带 `schema` 版本，后续可扩。
- **谁写入**：作者在 UI 里记一笔（场景提交时自动带上参与者，或"添加事件"表单）；Agent 用
  `novel_event_append` 工具写（同样经过 Host 服务）。所有事件都是项目数据，不是 DSH 的
  Session 事件——不要在会话日志里发明新事件类型。

### 6.2 长期实体（Actor）

- 角色/势力/地点是一个持久实体：
  - **身份**：id、名字、别名、关系边（谁在乎谁、敌对、亏欠……）；
  - **状态**：目标、已知信息、亏欠/承诺、怨恨、情绪基线、当前位置、上次出场；
  - **订阅**：默认"与自己或一度关系人相关的事件"；可以给角色加"关注"边（例如他关心某人的
    安危）或自定义规则；也可以设成"静默观察"（只记状态，不主动给建议）。
- 存放：身份与人物卡在 `bible/characters/<id>.md`；会演变的状态在 `story/actors/<id>.yml`
  （作者可读可改）。状态由事件**折叠**得到，折叠视图是可重建缓存；被接受的改变作为新事件
  追加，因此始终可重放。

### 6.3 反应管线

一次事件写入后：

1. **路由（确定性，便宜）**：按参与者、tags、关系边、关注边、未结线索，找出需要被通知的
   Actor。不需要 LLM。
2. **反应**：
   - 确定性规则优先：`promise.made` → 加一条承诺；`secret.revealed` → 更新"谁知道"；
     `character.harmed` → 记怨恨/情绪变化……这些是小的数据规则，结果可预测。
   - **只在模糊/创作性的判断上调用 LLM**："他会怎么想、可能怎么做？"按场景**批量**跑一次，
     而不是每个角色每个事件跑一次；调用走宿主模型路由（`dsh-causalloop` 的 `ai/complete`
     已是现成参考），或交给 DSH 子代理做重分析。
3. **产出是"反应记录"**：`{ id, actorId, triggerEventId, kind, status, content, provenance }`。
   确定性的状态变更可以直接生效（并作为事件留痕）；创作性的建议进入**待审收件箱**，不自动改稿。
4. **作者审阅**：在"反应"面板里接受（应用状态变更，或把建议插进大纲/笔记）或忽略（记录为
   已忽略，不再反复出现）。
5. **长期效应**：角色的目标、亏欠、怨恨、已知信息、未结线索都留在状态里；以后相关事件发生时，
   路由会再次命中他，于是他"记得"以前的事并作出反应。这就是"长远地产生效应"。

成本控制：确定性路由先行；LLM 只对标记为"主要角色"或显式订阅的 Actor、按场景批量调用；
每个场景有上限；可以整体关掉。

### 6.4 Panel 如何"像插件一样"监听

- `novel.panel` 槽位的组件从注入的 face 里拿到：`project`、`context`、
  `events: { subscribe, recent, cursor }`、`actions`。工作台宿主统一订阅故事事件
  （RPC 轮询/游标），分发给共享 store；每个 Panel 按最小切片订阅（例如"参与者包含
  c-linshen 的事件"）。
- 例子：**角色面板**显示某角色状态 + 最近触发他的事件 + 待处理反应；**反应收件箱**列出所有
  pending 建议；**时间线**订阅全部事件。它们都只是 `novel.panel` 的新 key，不需要互相引用。
- 反应规则属于领域数据（Host 侧），不写在 UI 里；Panel 只负责显示与操作。

### 6.5 这算麻烦吗？

- **不麻烦的部分**：事件日志、确定性路由、状态折叠、收件箱——都是普通领域建模和文件格式，
  和 DSH 的难点无关，甚至可以比面板系统更早做。
- **需要花心思的部分**：LLM 反应的成本与一致性（批量、来源记录、可关闭、审阅后生效）；
  事件语义的约定（什么算"发生了一件事"）；长篇的事件/记忆膨胀（按角色折叠 + 摘要，参考 DSH
  的 projection 思路）。
- **不建议**：每个角色一个常驻 DSH Agent/Session 一直监听。DSH 的 Agent 是会话驱动的，常驻
  会持续消耗 token；N 个角色 × M 个事件会爆炸；记忆分散在 N 个会话里也难保持一致。用
  "数据 + 按需调用模型"更可控，也更符合 DSH "框架驱动、插件计算"的分工。
- **复杂度曲线**：v1 只做事件日志 + 显式参与者 + 确定性规则 + 收件箱；LLM 反应是可选的
  第二步。这样第一版不难。

---

## 7. 项目数据模型（工作区文件）

项目就是一个 DSH Workspace 目录（本地目录，天然可 Git、可备份、可被现有文件工具访问）：

```
我的小说/
  novel.yml               项目元信息：书名、作者、语言、目标字数、默认视角……
  outline.yml             卷 → 章 → 场景 的树，唯一的"结构真相"
  manuscript/
    001-初遇.md           正文，纯 Markdown，一个场景一个文件
    002-夜谈.md
  bible/
    characters/林深.md     人物卡（Markdown）
    world/……              世界观条目
    timeline.md           时间线
  notes/                  随手记、灵感
  .novel/                 派生数据（索引、字数缓存、可选布局预设），可删可重建
```

- **`outline.yml` 是结构唯一真相**：每个场景条目有稳定 id、标题、对应文件、摘要、状态、
  POV、出场人物、目标字数。文件重命名只改 `file` 字段，引用不会断。
- **正文是纯 Markdown**：没有私有格式，用户随时可以用别的编辑器打开；也直接复用 DSH 现有
  的文件读写工具。
- **`.novel/` 只放派生数据**：索引/字数从文件重建，删掉不会丢稿。
- **ID 用短稳定 id**（如 `s-001`），不用文件路径当身份。
- **字数**：中文按 CJK 字符计、西文按词计，规则放在 `novel-core` 里，可配置。
- **并发写入**：Host 对同一文件的写入串行化；写前比较修订号，不匹配就返回冲突而不是覆盖；
  写文件用"临时文件 + 原子重命名"。Editor 自动保存做防抖，冲突时提示而不是静默覆盖。

---

## 8. Host 半：操作、RPC、Agent 工具

### 8.1 NovelService

一个 Host 服务，负责：

- `listProjects()` / `openProject(workspacePath)`：识别哪些工作区是小说项目（有 `novel.yml`）。
- `readOutline()` / `updateOutline(op)`：增删改卷/章/场景、移动、改状态。
- `readScene(id)` / `writeScene(id, text, baseRevision)`：读/写正文，带冲突检测。
- `readBible()` / `writeBible(...)`、`searchProject(query)`、`stats()`。
- `revision()`：项目修订号，任何写操作后递增。

### 8.2 暴露给 UI

本地 bundle 没法跑 DSH 仓库里的 Typert 代码生成，所以走 Connection 的通用 RPC 通道（现有的
本地插件 `dsh-causalloop` 已经这么做，可直接参考其写法）：

```ts
// Host
export const inject = ['connection', ...]
ctx.connection.rpc.handle('/novel', async (endpoint, payload) => { ... })

// Client
const result = await ctx.connection.rpc.call('/novel', 'scene/write', payload)
```

返回形状沿用 Connection 的 RPC 结果信封（`ok` + `value` / `error`）。如果以后这套东西要
并入 DSH 仓库，再改成标准的 Typert Remote 即可。

### 8.3 暴露给 Agent

用 `ctx.tools.register()` 注册少量工具，参数与 `NovelService` 方法一一对应：

- `novel_read`：项目概览 / 大纲 / 某个场景 / 设定条目 / 统计（按 `what` 分派）。
- `novel_update`：按动作修改大纲（新建场景、移动、改状态、写摘要）或写正文（带 `baseRevision`）。

原则：**工具不另写业务逻辑**，只调用 `NovelService`；UI 和工具调同一个方法、看到同样的失败。
现有 DSH 的文件工具（read/edit/glob/grep）也照常可用，所以正文本身不强制只能通过 novel
工具访问；novel 工具的价值在于维护结构不变量（大纲与文件一致、移动场景、稳定 ID）。

### 8.4 项目上下文进入 Agent

后续阶段：当会话属于小说工作区时，用 `agent.inject()` 注入一小段"当前项目"上下文（书名、
当前场景、项目约定），或者把项目约定写进一个 "Novelist" agent preset 的 persona/系统提示。
注入发生在会话日志里，可重放、可追溯，不依赖插件内存。

### 8.5 变更如何到达界面

Agent 在工具里改文件，UI 需要知道。第一版用**修订号轮询**（每 2 秒一次 `revision`，只有
变化时才拉取具体内容）——简单、可靠，`dsh-causalloop` 已验证过这个模式。后续如有必要，
再升级为 Host 推送/Remote stream。轮询间隔放进 bundle 的 Config，不写死。

---

## 9. 第一版的面板种类

| 种类 | 作用 | 说明 |
|---|---|---|
| `editor` | 写作 | 纯文本编辑器 + 主题 token，Markdown 正文，自动保存、字数、选区；先不做富文本/复杂排版 |
| `outline` | 大纲 | 卷/章/场景树，拖拽排序、状态、摘要；点击写 `activeSceneId` |
| `chat` | AI 对话/灵感 | 嵌入真实 DSH 会话；"引用选区"进输入框；绑定会话 |
| `bible` | 设定/人物 | 浏览、编辑 `bible/` 下的 Markdown（v1.5 也可提前） |

后续（不属于第一版）：搜索面板、分析面板（字数/节奏/一致性报告）、时间线/人物关系图、
导出面板（Markdown 合并 / EPUB）、修订对比面板。它们都是 `novel.panel` 槽位的新 key，
不需要改工作台。

Chat Panel 的会话从哪来：

- 列出当前项目工作区里的会话供选择（已有会话）。
- "新建对话"：由 Host 在项目工作区创建会话并返回 id，Client 保留该会话引用后嵌入渲染
  （与 side-chat 插件的做法同路）。具体创建入口在实现前用一个最小实验验证。
- 同一个会话可以同时在主对话和 Chat Panel 打开；它们读同一份会话日志。

---

## 10. 包结构、安装与分期

### 10.1 目录

```
novel_writing_panel/
  packages/
    novel-core/            纯 TS：项目解析、大纲、字数、不变量、测试
    dsh-novel/             bundle（Host + Client）
      package.json         dsh.bundle.patch + dsh.client
      cordis.patch.yml     插入 Host 与 Client 两行
      index.js             Host 入口
      client.js            Client 产物（DSH 浏览器模块格式，React 来自宿主）
      src/                 源码
      locale/{zh,en}.json  meta.title / meta.description + UI 文案
      icon.svg
      docs/DETAIL.md
  examples/样例小说/        测试用项目（含 novel.yml / outline.yml / 正文）
  docs/BLUEPRINT.md
```

- Client 产物按 DSH 的客户端模块格式构建（可参考本地 `dsh-causalloop` 的 `build.mjs`：
  esbuild 打包，`react`/`react-dom` 声明为 external，共享宿主实例）。
- bundle 通过 `plugin_manager` 的 `install_bundle` 安装（或用户在 Plugins → Add plugin 选
  目录）；改完重建后重新启用即可热加载。
- 另可做一个可选 preset bundle：声明 `@deepseek-ai/dsh-agent-preset`，persona 为小说编辑/
  写作助手，挂上 novel 工具和需要的文件工具。

### 10.2 分期（每期都可验证）

| 期 | 内容 | 验收 |
|---|---|---|
| **P0 领域核心** | `novel-core` + 样例项目 + 单测：解析、大纲、字数、冲突检测 | 单测通过；用样例项目跑通读写 |
| **P1 Host 半** | NovelService、`/novel` RPC、`novel_read`/`novel_update` 工具、修订号 | 在 DSH 里让 Agent 通过工具建场景、写正文、改大纲；文件确实变化 |
| **P2 工作台外壳** | 主面板 + 左侧栏入口、分割树、默认三栏、Panel 槽位、Editor/Outline/Chat | 安装后打开工作台，能看到三栏，拖动能分割/合并，编辑能保存 |
| **P3 连接与完善** | 跟随/钉住绑定、引用选区、Bible、命名布局、冲突提示、故事事件日志 + 确定性角色状态与反应收件箱 | 大纲点击驱动 Editor；选区能引用进 Chat；Agent 改动出现在 Editor；记一个事件后相关角色出现在收件箱，接受后状态改变 |
| **P4 打磨与智能反应** | Novelist preset、LLM 反应（按场景批量、来源记录）、分析/搜索面板、导出 | 按需 |

P0/P1 不需要动界面，能最快验证"UI 与 Agent 共用一个操作"这个核心；P2 才开始做面板系统。

### 10.3 验证方式（按 DSH 习惯）

- 安装后用 `cordis_inspect` 检查 `main`/`sidebar.panellist` 的注册与面板槽位；
- 打开实际 GUI 检查主题、明暗、窄窗口、布局持久化；
- 对"UI 操作 vs 工具操作"做对照：同样的写场景/移动场景，结果与失败信息一致；
- 清理测试造成的状态改动。

---

## 11. 设计所依据的 DSH 事实（已核实）

| 事实 | 出处 |
|---|---|
| 主栏是 `main` keyed slot；`conversation` 是保留 key；插件可用 `ctx.layout.selectPanel(id)` 切换 | `packages/client/ui-layout/README.md`；`ui-schedule`、`ui-plugin-manager` 的 `main` 注册 |
| 左侧栏入口注册在 `sidebar.panellist`（`id`、`order`、`label` + 图标组件） | `ui-sidebar/src/client/index.ts`；`ui-plugin-manager/src/client/index.ts` |
| 右侧栏按会话停靠，最多两个横向 pane，布局存 localStorage，tab 类型由 `ctx.sidebarRightTabs` 注册 | `packages/client/ui-sidebar-right/README.md` |
| `ui-dockkit` 是内部引擎，导出不稳定；插件不得 import 其他 Harness Client 包 | `ui-dockkit/README.md`；dsh-doc `practices.md` |
| `conversation.content` 是可在任意位置渲染完整对话的 Factory；side-chat 插件在右侧栏标签页里嵌入会话 | `ui-conversation/src/client/apply.ts`；`packages/experimental/client-ui-sidechat/README.md` |
| Host 插件可用 `ctx.connection.rpc.handle(channel, handler)` 注册 RPC 通道；Client 用 `ctx.connection.rpc.call` | `packages/client/connection/src/rpc.ts`；本地 `dsh-causalloop/src/host.ts`、`src/client.tsx` |
| Agent 工具用 `ctx.tools.register()`；操作应"一个实现、两个调用者" | dsh-doc `practices.md`、`user-actions.md`；`dsh-causalloop/src/host.ts` |
| 主面板页面需为 `--dsh-frame-top-clearance` 留出顶部空间 | `ui-plugin-manager`、`ui-schedule` 的页面样式 |
| 插件是 bundle：`dsh.bundle.patch` + `dsh.client`，本地安装后生效 | dsh-doc `host-plugin.md`、`plugin-development.md` |
| 当前运行环境：DSH 0.3.0-rc.2，web profile，GUI `http://127.0.0.1:3080` | `$DSH_INSTALL_DIR/package.json`；会话环境 |

---

## 12. 需要你拍板的几件事

1. **位置**：工作台占主栏（本蓝图推荐），还是先做成右侧栏里的一个标签页？
2. **项目边界**：一个小说项目 = 一个 DSH 工作区目录（推荐）？还是希望工作台能直接打开任意
   本地目录？
3. **项目格式**：`outline.yml`（结构）+ Markdown 正文（推荐），还是完全用 Markdown 文件树
   （目录即结构）？
4. **第一版面板**：Editor / Outline / Chat 三个（推荐），Bible 放到 1.5？
5. **Chat 会话**：沿用项目工作区里已有会话 + 可新建，还是每个项目固定一个"写作会话"？
6. **下一步**：先做 P0+P1（领域核心 + Host 工具，最快验证），还是直接做到 P2 能看见界面？
7. **角色反应**：第一版做到"事件日志 + 确定性规则 + 收件箱"（推荐），还是直接把 LLM
   反应也做进去？
