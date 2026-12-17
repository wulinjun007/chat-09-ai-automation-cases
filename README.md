# 对话 09｜AI 自动化落地案例站：按证据分级，挑能复现的做

- 在线页面：https://wulinjun007.github.io/chat-09-ai-automation-cases/
- 完整报告：[report.md](report.md)（十节：需求、分层思维、GitHub 仓库、第一性原理、建站、100×、HMI 风险、心智模型、去 AI 味、验证）
- 交互工具：案例证据分级器（筛选、分级、7 天复现计划、登记新案例、CSV 导出）
- 视觉风格：地铁线路图

## 本地运行

直接用浏览器打开 index.html 即可，无需安装依赖。

## 测试

```bash
node tests/core.test.js          # 核心逻辑单元测试
# 交互测试需 Playwright：tests/ui.interact.mjs 导出一个接收 page 的函数
```

## 说明

- 页面里 3 张照片为 AI 生成，已在图注标明；为了用 GitHub API 推送，图片以内嵌方式写进 index.html，assets/ 目录未入库。
- 数据来源与核验状态见 report.md。阈值和价格均为建议值，推断已标注。
- 代码以 MIT 许可发布；第三方仓库信息仅为引用。
