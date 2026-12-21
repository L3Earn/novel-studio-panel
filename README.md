# 小说工作台（Novel Studio）· DSH bundle

在 DeepSeek Harness 主栏打开一个本地优先、AI 辅助的长篇小说工作台。
当前版本 **v0.2.0**：文件型项目 + Host 操作层/Agent 工具 + 可分割工作台界面 + 专属小说对话 + AI 故事锚点。

- 开发进度与现状：[docs/PROGRESS.md](docs/PROGRESS.md)
- 最初设计蓝图：[docs/BLUEPRINT.md](docs/BLUEPRINT.md)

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
- **大纲 Panel（细化）**：卷/章/场景三级完整管理。
  - 卷：折叠展开、状态点、字数/章数统计、新建卷、重命名、加章、上移/下移、删除（带确认，删除整卷正文文件）。
  - 章：折叠展开、状态点、摘要、进度（字数/目标字数+进度条）、重命名、加场景、编辑信息、上移/下移、删除。
  - 场景：点击驱动写作 Panel；重命名、上移/下移、删除、**编辑信息**——标题、状态、POV、出场人物、目标字数、
    摘要、冲突、钩子、伏笔、笔记，写入 `outline.yml`，Agent 可读。
  - 工具栏：搜索（跨标题/摘要/POV/人物/冲突/钩子/伏笔/笔记）、状态筛选、新建卷、字数分布条。
    搜索/筛选时自动展开命中节点，不改变折叠状态。
- **写作 Panel**：
  - 跟随当前场景；自动保存（900ms 防抖；切场景/切项目/页面隐藏/关闭前也会保存）、`Cmd/Ctrl+S` 立即保存；
  - 外部改动检测（未修改的草稿自动刷新，正在编辑的草稿提示冲突而不是覆盖）；
  - 场景标题、状态可编辑；底部字数统计（CJK 字符 + 拉丁词）；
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
- **Agent 工具**：
  - `novel_read`：`what: project | outline | stats | scene | anchors`；
  - `novel_update`：`scene.write`（带 `baseRevision` 冲突检测）、`scene.add`、`scene.update`、`scene.move`、`scene.delete`；
    `chapter.add`、`chapter.update`、`chapter.move`、`chapter.delete`；
    `volume.add`、`volume.update`、`volume.move`、`volume.delete`；`anchor.delete`。
  - 项目目录默认取会话工作目录（含 `novel.yml`），也可传 `path`。

## 安装

在 DSH 里通过 **Plugins → Add plugin** 选择本目录，或用 `plugin_manager` 安装这个目录。
改过源码后运行：

```bash
npm install --include=dev   # 仅开发时需要（esbuild、js-yaml、playwright）
npm run build               # 生成 index.js、preset.js（Host）与 client.js（Client）
npm test                    # core + host + layout 单元测试（14 项）
```

`index.js`、`preset.js`、`client.js` 是构建产物，随源码一起入库（便于直接安装）；改 `src/` 后必须重新构建并提交，否则装的是旧代码。
修改后可在插件管理里重新启用 `include:novel-panel`；若返回 `restart-required`（preset 行不在托管插件列表），
客户端界面通常已热更新，preset 相关改动建议重启 DSH 后验证。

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
```

- `outline.yml` 是结构唯一真相；正文文件路径写在 `file` 字段里。
- 场景 id 稳定；新建场景自动分配 `s-<n>` 与 `manuscript/s-<n>.md`。
- 写文件用临时文件 + 原子重命名；同一项目的写操作在 Host 进程内串行化。
- `.novel/` 是辅助数据，可删除重建（锚点、会话注册表会丢失）。
- 可以直接打开 `examples/示例小说` 试用。

## 真实浏览器验收

用 Playwright 驱动本机 Chrome 对运行中的 DSH Web GUI 做端到端验收（12 项测试）：

```bash
# 一次登录：把含 token 的本地链接交给测试浏览器（仅存 .e2e/state.json，已 gitignore）
DSH_LOGIN_URL='http://127.0.0.1:3080/?token=...' node tests/e2e/login.mjs
# 运行验收
node tests/e2e/run.mjs
```

覆盖：打开工作台/新建项目/三栏默认布局、写作自动保存与标题状态/刷新保持、大纲增删改排序、
章节信息/进度/排序/删除与持久化、大纲细化（卷 CRUD、场景深度字段、搜索/筛选/折叠、字数分布）、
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
- 主题完全跟随 DSH 明暗（仅用 `--dsw-alias-*` token），窄面板下顶部控件会换行。
- 构建产物未做 TypeScript 类型检查（esbuild 只转译）。
- 尚未实现：Bible/设定面板、搜索/分析/导出面板、故事事件与角色反应系统（见 BLUEPRINT 第 6 节）、浮动面板。
