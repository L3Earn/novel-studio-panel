# 小说工作台（Novel Studio）· DSH bundle

在 DeepSeek Harness 主栏打开一个本地优先、AI 辅助的长篇小说工作台。
当前版本 **v1.1.0**（npm 包名 `dsh-novel-panel`）：文件型项目 + Host 操作层/Agent 工具 + 可分割工作台界面 + 专属小说对话 + AI 故事锚点 + AI 配置中心 + 实时伴写（角色/精简与深度模式）+ Token 用量统计。

**兼容 DSH 版本**：`engines.dsh = ^0.3.0-rc.2`（当前已在 DSH **0.3.0-rc.2** 上验证；接受 0.3.0-rc.2 及后续 0.3.x，拒绝 0.4.0 直到重新验证）。仅支持 Web 客户端。

**在线介绍页**：<https://l3earn.github.io/novel-studio-panel/>（GitHub Pages，源码在 `docs/index.html` 与 `docs/assets/`）。

**开发前必读**：每次 Vibe Coding / 修改代码前先读 [AGENTS.md](AGENTS.md) 与 [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)；骨架与契约变更记录在 [docs/DECISIONS.md](docs/DECISIONS.md)。

- 开发进度与现状：[docs/PROGRESS.md](docs/PROGRESS.md)
- 开发指南（骨架、扩展点、验证与发布）：[docs/DEVELOPMENT.md](docs/DEVELOPMENT.md)
- 骨架与契约变更记录：[docs/DECISIONS.md](docs/DECISIONS.md)
- 最初设计蓝图：[docs/BLUEPRINT.md](docs/BLUEPRINT.md)
- 市场/发布说明：[market/README.md](market/README.md)
- 变更记录：[CHANGELOG.md](CHANGELOG.md)

## 界面截图

> 截图来自真实运行的 Novel Studio（示例项目《雾港来信》）。

**主工作台**：大纲 Binder、写作面板与专属对话；写作面板左上角显示 Token 用量与缓存率。

![主工作台：大纲 Binder、写作面板与专属对话](docs/screenshots/workbench.png)

**实时伴写**：五种角色评论卡片与精简/深度模式徽标。

![实时伴写：角色评论卡片与精简/深度模式](docs/screenshots/companion.png)

**AI 配置中心**：实时伴写配置（分析模式、触发阈值与评论动作）与对话助手提示词（支持 AI 补全）。

![AI 配置中心：实时伴写配置](docs/screenshots/ai-config.png)

![AI 配置中心：对话助手提示词与 AI 补全](docs/screenshots/ai-config-assistant.png)

**选区浮动菜单**：引用到对话、添加锚点与可配置 AI 动作（补全 / 润色 / 文风修改）。

![选区浮动菜单：引用到对话、添加锚点与 AI 动作](docs/screenshots/selection-menu.png)

**AI 故事锚点**：从段落解析出的故事坐标、来源段落与场景跳转。

![AI 故事锚点：故事坐标与来源段落](docs/screenshots/anchors.png)

## 功能

- **左侧栏入口「小说工作台」**：打开后占用主栏；DSH 左侧栏、右侧栏保持原样。
- **三栏默认布局**：`大纲 | 写作 | 对话`，全部是工作台里的 Panel。
- **Panel 系统**：
  - 拖动 Panel 标题前的握把到另一个 Panel 的 **左/右/上/下边缘** → 在那个方向分割；
  - 拖到 **中央** → 交换两个 Panel；
  - 标题栏按钮：向右分割、向下分割、关闭（最后一个不能关）；
  - 拖动 Panel 之间的分隔条改比例；分隔条可聚焦，用方向键微调（Shift 加速）；
  - 顶部「添加面板」把新 Panel 加到激活的 Panel 旁；
  - 「布局」下拉：默认三栏 / 专注写作 / 大纲+写作 / 写作+对话；
  - 布局按项目保存在浏览器 localStorage，刷新后保持。
- **项目管理**：
  - 顶部项目下拉列出当前项目、最近项目、DSH 工作区里检测到的项目；
  - 「打开项目…」「新建项目…」对话框：可输入路径或用「浏览…」调用 DSH 内置目录选择器；
  - 新建项目可填书名；已存在的项目目录直接打开并提示；
  - 切换项目/场景/页面隐藏前会先保存草稿；每 2 秒轮询项目修订号。
- **大纲 Panel（Binder 树）**：Scrivener 式单行树，项目 → 卷 → 章 → 场景，用缩进表达层级。
  - 每行只有折叠箭头、文件夹/文档图标、标题和状态点；点击场景驱动写作 Panel，点击文件夹折叠/展开。
  - 右键菜单或悬停「更多」按钮：重命名、新建子项、编辑信息、上移/下移、删除（带确认，删除卷/章会清理正文文件）。
  - 键盘：↑↓ 移动焦点、← 折叠或回到父级、→ 展开或进入子级、Enter/空格 打开或折叠、F2 重命名。
  - 场景「编辑信息」：标题、状态、POV、出场人物、目标字数、摘要、冲突、钩子、伏笔、笔记，写入 `outline.yml`，Agent 可读。
  - 工具栏：搜索（跨标题/摘要/POV/人物/冲突/钩子/伏笔/笔记）、状态筛选、全部展开/折叠、新建卷；
    搜索/筛选时自动展开命中节点。
  - 折叠状态按项目保存在浏览器 localStorage；新增场景/章节/卷或选中场景时会自动展开其父级。
- **写作 Panel**：
  - 跟随当前场景；自动保存（900ms 防抖；切场景/切项目/页面隐藏/关闭前也会保存）、`Cmd/Ctrl+S` 立即保存；
  - 外部改动检测（未修改的草稿自动刷新，正在编辑的草稿提示冲突而不是覆盖）；
  - 场景标题、状态可编辑；写作面板左上方显示本项目累计 Token 用量与缓存命中率（对话助手会话 + 写作助手 AI 调用，悬停可看输入/缓存读/输出与两部分明细）；
  - 底部状态栏显示：框选时「已选 N 字」、输入速度（最近 60 秒，字/分钟）、当前场景正文总字数（CJK 字符 + 拉丁词）；
  - **选区浮动菜单**：选中正文后出现「引用到对话」和「添加锚点」。
- **锚点 Panel（Anchors）**：从「添加面板」添加，种类 `anchors`。
  - 「添加锚点」把选中的段落交给 Host，用宿主模型解析成故事坐标并保存；
  - 坐标：摘要、人物、地点、故事时间、情节功能、情绪、标签；另有原文摘录、场景 id、状态、错误信息；
  - 可跳转到场景、删除；数据保存在项目 `.novel/anchors.json`（最多 500 条）。
  - 模型不可用或解析失败时仍保存为 `failed` 锚点并保留错误信息，不阻塞写作。
- **对话 Panel（专属会话）**：这里使用专属的 `novel-studio` 助手，不会与普通 DSH 对话混在一起。
  - 新建对话用 `novel-studio` preset 创建会话；会话登记在项目 `.novel/chat-sessions.json`；
  - 面板只列出本项目登记的专属会话；同目录的普通会话不会出现；
  - preset 把工具限制为 `novel_read` / `novel_update` 两个，并注入当前项目的大纲上下文；
  - 嵌入真实 DSH 会话（`conversation.content`），输入框常驻；选中正文后可在对话面板插入引用。
- **AI 配置中心**：在 Novel Studio 工作台顶栏点「AI 配置」打开（位于工作台面板内，不是 DSH 全局设置）。
  - 对话框顶部有四个标签页：**对话助手 / 选中菜单 / 实时伴写 / 锚点解析**，点击即可快速切换配置区域，不需要来回滚动。
  - 配置按项目保存到 `.novel/ai-config.json`，旧项目没有该文件时使用内置默认值；
  - 写作助手（对话）：系统提示词、附加指令、是否注入项目结构上下文、上下文最大行数；修改后从下一条消息起生效，
    对话模型仍由会话中的模型选择器控制；
  - AI 锚点解析：系统提示词、用户提示词模板（用 `{{passage}}` 表示选中原文）、最大输出 tokens、
    原文最大字符数，以及可选的模型提供方/模型覆盖（留空使用宿主默认模型）；
  - **AI 补全**：所有提示词字段（对话系统提示词、附加指令/写作风格、锚点系统提示词、锚点用户提示词模板、选中动作提示词、评论动作提示词）都可以先写一句笼统想法
    （如「编剧类助手」「冷峻克制的写作风格」），点「AI 补全」让 AI 扩写成完整提示词；可「撤销补全」恢复补全前内容；
    锚点字段会自动保留 JSON 输出契约与 `{{passage}}` 占位符；补全使用宿主默认模型路由；
  - **选中菜单（写作面板）**：选择文字后出现的浮动菜单也可配置——可开关内置的「引用到对话」「添加锚点」，
    并增删/排序/启用自定义 AI 动作（默认带「补全」「润色」「文风修改」）。每个动作可设按钮名称、AI 指令/提示词
    （同样支持 AI 补全）和结果应用方式（替换选中文本 / 追加到选中文本后）。点击动作后，AI 根据选中文本与前后文处理并直接应用，
    随后照常自动保存；每次最多 12 个动作；
  - 「恢复默认」一键填回默认值，保存前不会写入文件；删除 `.novel/ai-config.json` 也会恢复默认。
- **实时评论（伴写模式）**：工作台顶栏的「实时伴写」按钮是一键开关——点击开启时切换到「大纲 | 写作 | 实时评论」布局，
  再次点击恢复开启前的布局并暂停实时评论；按钮右侧紧挨着一个齿轮按钮，点击直接打开 AI 配置中心的「实时伴写」标签页。
  也可以从「添加面板」单独加入「实时评论」（面板种类 `companion`）。
  - 一段较长的段落完成后（默认 ≥30 字或 ≥3 行估算、输入停顿 1.2 秒；均可在 AI 配置中心调整），
    AI 在侧边栏异步生成互动评论或整理，不修改正文、不抢焦点、不弹出对话框，类似并行后台任务；
  - 内置五种评论角色：**评论**、**整理**、**吐槽**、**捧哏**、**古灵精怪的逗哏**（后三者随 v2 配置自动补入旧项目）；
  - 两种分析模式：默认 **精简模式**——只针对当前段落做简短、浅层的互动；可切换 **深度模式**——额外把作品大纲、
    卷/章/场景摘要与故事锚点等整部作品上下文交给 AI，做更深入的思考、联系与复盘（面板顶部会显示当前模式徽标）；
  - 只分析开启后新完成（或文本变化后重新完成）的段落，不回溯分析已有段落；面板按当前场景展示评论卡片，
    可删除；评论保存在项目 `.novel/companion.json`（最多 300 条）；
  - 在「AI 配置」→「实时评论（伴写模式）」中可开关该模式、选择分析模式（精简 / 深度）、调整触发字数/估算行数/停顿毫秒，
    并增删/排序/启停/改名/改提示词（支持 AI 补全）评论动作；默认五个动作「评论」「整理」「吐槽」「捧哏」「古灵精怪的逗哏」。
- **Agent 工具**：
  - `novel_read`：`what: project | outline | stats | scene | anchors`；
  - `novel_update`：`scene.write`（带 `baseRevision` 冲突检测）、`scene.add`、`scene.update`、`scene.move`、`scene.delete`；
    `chapter.add`、`chapter.update`、`chapter.move`、`chapter.delete`；
    `volume.add`、`volume.update`、`volume.move`、`volume.delete`；`anchor.delete`。
  - 项目目录默认取会话工作目录（含 `novel.yml`），也可传 `path`。

## 兼容性与安装 / 升级 / 卸载

这个项目是一个标准的 DSH bundle（`dsh.bundle.patch` + `dsh.client`），可被 DSH Plugin Manager 和 DSH Plugin Market 直接安装、升级和卸载。

### 兼容版本

- `package.json` 的 `engines.dsh` 为 `^0.3.0-rc.2`。
- 当前验证环境：DSH **0.3.0-rc.2**，Web profile。
- 升级 DSH 到新的次版本（如 0.4.x）后，需重新验证并放宽 `engines.dsh`，Market 才会把该版本视为兼容。

### 安装

- **Market / 插件页**：在 DSH 的 **Plugins → Discover** 找到 `dsh-novel-panel` 点安装，或在 **Plugins → Add plugin** 输入 npm 包名 `dsh-novel-panel`。
- **命令行**：`dsh plugin --profile <profile> add dsh-novel-panel`。
- **本地开发目录**：在 **Plugins → Add plugin** 选择本目录，或用 `plugin_manager` 的 `install_bundle` 安装这个目录（会以 `link:` 方式加入 profile）。

### 升级

- 发布新版本后（更新 `package.json` 版本并 `npm publish`，或打 Git 标签 `vX.Y.Z`），Market 会在 **Installed** 中提示更新，点击更新即调用 `plugin_manager.updateBundle`。
- 升级不会改动小说项目目录里的 `novel.yml`、`outline.yml`、`manuscript/*.md` 和 `.novel/` 数据。
- 从旧的本地包 `@local/dsh-novel-panel` 迁移：先在插件管理里移除旧 bundle，再安装 `dsh-novel-panel`。

### 卸载

- 在 **Plugins → Installed** 移除 `dsh-novel-panel`，或 `plugin_manager` 的 `remove_bundle`；bundle 插入的 Host 行、preset 行、`/novel` RPC、`novel_read` / `novel_update` 工具和客户端面板会一起被清理。
- 卸载不会删除你的小说项目文件；浏览器 `localStorage` 里 `dsh.novel-panel.*` 前缀的视图状态可以安全忽略或手动清除。

### 开发与发布检查

```bash
npm install --include=dev   # 仅开发时需要（esbuild、js-yaml、playwright）
npm run check               # 构建 + 单元测试 + Market 就绪检查（manifest/engines/图标/打包文件）
npm run verify:market       # 只跑 Market 就绪检查
npm pack --dry-run          # 查看 npm 发布包内容
```

`index.js`、`preset.js`、`client.js` 是构建产物，随源码一起入库（便于直接安装）；改 `src/` 后必须重新构建并提交，否则装的是旧代码。
`npm run check` 会重新构建并运行全部单元测试（47 项）与 Market 检查。

## 项目格式

一个小说项目就是一个本地目录（建议注册为 DSH 工作区）：

```
我的小说/
  novel.yml                 书名、作者、语言、描述
  outline.yml               卷 → 章 → 场景（id、标题、file、摘要、状态、POV、人物、目标字数、冲突、钩子、伏笔、笔记）
  manuscript/s-001.md       正文，纯 Markdown，一个场景一个文件
  bible/characters/…        人物卡等设定（当前仅存放，未做界面）
  notes/
  .novel/
    chat-sessions.json      项目专属对话会话注册表
    anchors.json            故事锚点
    ai-config.json          项目级 AI 配置（提示词与锚点解析参数；缺失时用内置默认值）
    companion.json          实时评论（伴写模式）的评论记录
    ai-usage.json           写作助手（伴写/补全/选中动作/锚点）累计 Token 用量（缺失或损坏按 0 计）
```

- `outline.yml` 是结构唯一真相；正文文件路径写在 `file` 字段里。
- 场景 id 稳定；新建场景自动分配 `s-<n>` 与 `manuscript/s-<n>.md`。
- 写文件用临时文件 + 原子重命名；同一项目的写操作在 Host 进程内串行化。
- `.novel/` 是辅助数据，可删除重建（锚点、会话注册表、实时评论、Token 用量统计会丢失；删除 `ai-config.json` 恢复默认 AI 配置）。
- 可以直接打开 `examples/示例小说` 试用。

## 真实浏览器验收

用 Playwright 驱动本机 Chrome 对运行中的 DSH Web GUI 做端到端验收（12 项测试）：

```bash
# 一次登录：把含 token 的本地链接交给测试浏览器（仅存 .e2e/state.json，已 gitignore）
DSH_LOGIN_URL='http://127.0.0.1:3080/?token=...' node tests/e2e/login.mjs
# 运行验收
node tests/e2e/run.mjs
```

覆盖：打开工作台/新建项目/三栏默认布局、写作自动保存与标题状态/刷新保持、大纲 Binder 树增删改排序、
章节信息/排序/删除与持久化、大纲细化（卷 CRUD、场景深度字段、搜索/筛选/折叠/全部展开折叠）、
AI 配置中心（对话/锚点提示词与参数保存、重开持久化、恢复默认、AI 补全与撤销、选中菜单 AI 动作与内置动作开关）、
实时评论（布局预设、段落完成后异步生成评论/整理且不抢焦点、评论持久化、阈值与动作定制、角色动作与精简/深度模式）、
写作面板 Token 用量统计（对话会话 + 写作助手累计与缓存率显示）、
面板分割/拖动/缩放/关闭/添加/四种布局预设、对话自动绑定/引用选区/发消息/新建对话、
专属会话（preset 工具限制、项目上下文、项目级注册表、与普通会话隔离）、
选区菜单与 AI 锚点、项目对话框（最近项目、浏览目录、错误路径）、布局适配、明暗主题与无溢出。
截图在 `.e2e/screenshots/`，最近一次运行日志在 `.e2e/last-run.log`。

说明：涉及模型回复的断言依赖模型输出，可能 `SKIP` 或超时；暗色主题测试依赖宿主 Settings 菜单时序，打不开时会 `SKIP`。

## 已知限制

- 仅支持 Web 客户端；面板暂不支持浮动/独立窗口。
- 锚点 Panel 不在默认布局/布局预设里，需要通过「添加面板」加入。
- 选区浮动菜单位于文本区域附近（视口坐标夹紧），不是精确光标位置。
- 锚点解析使用宿主默认模型；失败会保存 `failed` 锚点，不阻塞写作。
- 通过路径打开的项目不会自动注册为 DSH 工作区；新建对话用会话 `cwd` 绑定项目目录。
- 外部改动通过 2 秒修订号轮询发现，不是实时推送；连续失败三次后顶部显示读取错误。
- 保存冲突时需点「重新加载」读取磁盘版本后再改；不会自动合并。
- `novel-studio` preset 只开放 `novel_read` / `novel_update`；助手无法通过 bash/文件工具直接改稿。
- 专属对话记录在项目 `.novel/chat-sessions.json`；删除项目目录即一并清除，不会污染全局会话历史。
- 引用选区只对当前已绑定的会话生效；切换场景会清除引用。
- 写作面板的 Token 用量 = 本项目已登记对话会话的 DSH Token 统计（已打开或已缓存的会话）+ 写作助手直连模型调用（伴写/补全/选中动作/锚点，保存在 `.novel/ai-usage.json`）；从未在本机打开且没有缓存的旧会话在打开前可能不计入；缓存率 = 缓存读取 ÷（未缓存输入 + 缓存读取 + 缓存写入），与 DSH 对话统计口径一致。
- 主题完全跟随 DSH 明暗（仅用 `--dsw-alias-*` token），窄面板下顶部控件会换行。
- 构建产物未做 TypeScript 类型检查（esbuild 只转译）。
- 尚未实现：Bible/设定面板、搜索/分析/导出面板、故事事件与角色反应系统（见 BLUEPRINT 第 6 节）、浮动面板。
