# 对话 09｜AI 自动化落地案例站：先看证据，再谈自动化

- 在线页面：https://wulinjun007.github.io/chat-09-ai-automation-cases/
- 完整报告：[report.md](report.md)
- 交互工具：案例筛选器、7 项证据地形图、100 分标尺试算器、7 天复现计划、新案例登记、CSV 导出
- 数据：29 条案例（`lib/cases.js`）、18 个 GitHub 仓库（`lib/repos.js`，Star / 语言 / 更新时间于 2026-12-17 通过 GitHub API 读取）

## 这次重设计

- 方向：Apple Keynote 式数据叙事，参考 appleslides.com 的深色留白、超大字号和分屏节奏。
- 视觉：黑底首屏 + 白 / 浅灰 / 黑交替分区；大字号标题、圆形评分、环图、柱图、点阵图、分栏风险看板和流程动效。
- 可读性：首屏直接给结论（29 条记录只有 3 条 A 级）；案例卡片带 7 项证据打点；证据地形图把 29 条案例摊在 0–100 分横轴上；18 个仓库按「小团队能不能用」重排。
- 动效：参考 GitHub Primer 的时长分层，状态反馈 100–280ms；入场只播一次；流程动画可重播；没有无限循环；支持 `prefers-reduced-motion`。
- 组件：胶囊按钮、分段控件、开关、底部抽屉（移动端详情）、吸顶详情面板、可滚动点阵图、可筛选榜单。

## 目录

- `index.html` / `styles.css` / `app.js`：站点主体，零构建依赖。
- `lib/case-core.js`：证据分级、筛选、CSV、复现计划。
- `lib/cases.js`：29 条案例数据。
- `lib/repos.js`：18 个 GitHub 仓库评分与实时元数据。
- `media/avatars/`：仓库所属组织的 GitHub 头像（160px）。
- `tests/core.test.js`：核心逻辑与仓库数据单元测试。
- `tests/ui.interact.mjs` + `tests/run-ui.cjs`：Playwright 页面交互测试。
- `iterations/`：去 AI 味记录与扫描脚本。
- `trials/`：n8n 试跑工作流与输出。
- `report.md`：完整报告（十节）。

## 本地运行

```bash
python3 -m http.server 8080
# 打开 http://127.0.0.1:8080/
```

也可以用浏览器直接打开 `index.html`。

## 测试

```bash
node tests/core.test.js
NODE_PATH=$(npm root -g) node tests/run-ui.cjs   # 需要本机已装 Playwright 与 Chromium
python3 iterations/deai_check.py .
```

## 说明

- 案例数字来自用户 Grok 对话整理，未独立核验；抽样核验过的 4 条单独写明。
- 仓库评分与中文定位是本站整理的推断；Star、语言、更新时间通过 GitHub API 读取，会变。
- 阈值与价格均为建议值，推断已标注。
- 代码以 MIT 许可发布；第三方仓库信息、头像与商标仅为引用。
