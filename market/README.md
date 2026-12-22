# DSH Plugin Market readiness

`dsh-novel-panel` is a standard DSH bundle (`dsh.bundle.patch` + `dsh.client`), so the DSH Plugin Manager and the community Plugin Market can install, upgrade and remove it without special handling.

Current release: **1.1.0** — binder tree, AI config center with prompt completion, configurable selection actions, live companion mode (roles + brief/deep analysis), token usage statistics, and the `usage/read` RPC.

## Compatibility

- `package.json` declares `engines.dsh: ^0.3.0-rc.2`.
- Verified against DSH `0.3.0-rc.2` (Web profile).
- The range accepts DSH `0.3.0-rc.2` and later `0.3.x` releases, and rejects `0.4.0` until it is tested and the range is updated.

## Publish a release (npm)

```bash
npm login
npm run check          # build, unit tests, market readiness checks
npm pack --dry-run     # inspect the published file list
npm publish --access public
git tag v1.1.0 && git push --tags
```

Before publishing, add `repository`, `homepage` and `author` to `package.json` if you have a public Git repository. The community market reads those fields for its card links.

After publishing, the built-in DSH Plugin Market (Discover tab) can list it through a format-1 index generated from `plugins.txt` in this directory:

```bash
# in a DeepSeek Harness source checkout
pnpm --filter @deepseek-ai/dsh-plugin-market-generator start \
  --input /path/to/dsh-novel-panel/market/plugins.txt \
  --output site/index.json --title "Novel Studio"
```

Host `index.json` (and the generated `icons/` directory) on an HTTPS static host, then add that URL under **Plugins → Discover → Add index source**.

## List in the community Plugin Market (dsh-market)

dsh-market reads the curated [awesome-dsh-plugin](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin) catalog. Open a PR there adding `data/plugins/<owner>__<repo>.yml`:

```yaml
url: https://github.com/<owner>/<repo>
name: <owner>/<repo>
category: ui
description:
  en: Local-first long-form novel workbench with outline, writing, live-notes and dedicated AI chat panels, an AI config center, companion roles and token usage stats, plus novel_read and novel_update tools.
  zh: 本地优先的长篇小说写作工作台，提供大纲、写作、实时评论和专属 AI 对话面板、AI 配置中心、伴写角色与 Token 用量统计，以及 novel_read / novel_update 工具。
```

Add the `dsh-plugin` topic to the repository. The market card, install, update and uninstall then work through the standard `plugin_manager` operations.

## Install / upgrade / uninstall

- **Install**: **Plugins → Discover → Install** (or `dsh plugin --profile <profile> add dsh-novel-panel`).
- **Upgrade**: the market compares the installed version with the npm registry (or pinned Git commit). Publish a new version and tag it; **Installed → Update** calls `plugin_manager.updateBundle`. Project files and `.novel/` data are untouched.
- **Uninstall**: **Plugins → Installed → Remove** calls `plugin_manager.removeBundle`; the bundle rows, `/novel` RPC channel, agent tools and client slots are disposed. Your novel project directories and `.novel/` data remain on disk; browser localStorage keys prefixed `dsh.novel-panel.` are harmless leftovers.
