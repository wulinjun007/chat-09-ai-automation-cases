# 对话 09｜AI 自动化落地案例站：按证据分级，挑能复现的做

在线页面：https://wulinjun007.github.io/chat-09-ai-automation-cases/  
仓库：https://github.com/wulinjun007/chat-09-ai-automation-cases  
原对话：https://grok.com/c/3837dbd3-25da-4c41-8618-ee7ceeb80278

> 时间均为上海时间。案例数字来源：用户 Grok 对话，未独立核验（抽样核验的 4 条单独写明）。价格和阈值是建议值，判断标推断。

## 01 需求：专家 4 问，再用 ①–⑤ 重写

用户在 Grok 里的原需求：检索全球已落地的 AI 自动化项目，覆盖客服、设计、营销、招聘、采购、财务、教育、制造、知识管理 9 个领域，首批 100 个有业务流程或效果证据的案例；提取原工作方式、自动化步骤、模型、人工参与、异常处理、投入、节省时间和失败原因；优先小团队和个人能复现的；只有宣传材料的单独分类。

Grok 实际给了约 30 个案例（不到 100），大多是企业自报或厂商案例，测量细节少。这个站不假装补齐了 100 个，而是先把已有的 29 条按证据强弱分好级，给出补到 100 条的方法。

### 专家会先问的 4 个问题

| 问题 | 回答 |
|---|---|
| 「落地」怎么算？上线演示算不算？ | 不算。至少要有一个能说清的业务流程（谁、在哪一步、用什么替代了什么）。只有总数和 ROI 百分比的，归「只有宣传材料」。 |
| 证据强弱用什么尺子？ | 7 项：前后基线、测量期、样本规模、独立来源、失败披露、人工与异常处理、具体量化结果。每项有分（权重是建议值），合计 100 分，分 A/B/C/D 四级。宣传类单独标记，不靠分数判断。 |
| 「小团队可复现」的门槛是什么？ | 推断：1–2 人、每月工具费在几百元以内（建议值）、不需要企业系统集成、能在 7 天内用现成工具搭出窄范围试点。 |
| 这份案例库最后给谁用、拿来做什么？ | 给你自己：挑 2–3 个能复现的做成作品或服务；也可以做成付费案例库，但前提是逐条核验，现在不卖。 |

### 重写后的需求

① 范围：9 个领域，单条案例必须写出原流程和自动化步骤；宣传类单列，不混进主库。  
② 字段：组织、领域、原工作方式、自动化步骤、模型、人工参与、异常处理、投入成本、节省效果、失败或教训、证据分、等级、复现度、缺的证据、来源。  
③ 证据：每条打 7 项证据分；没有单个案例流程、只有聚合数字的归入宣传类；所有数字标「来源：用户 Grok 对话，未独立核验」，抽样核验过的写明。  
④ 复现：每条给出一份 7 天复现计划，强制包含基线测量和三条出口（正常 / 超时 / 人工退回）。  
⑤ 扩充：从 29 条补到 100 条，按「一手来源优先（公司新闻稿、财报、监管文件）→ 厂商案例 → 媒体」的顺序找，每补一条都过一遍同样的分级。

## 02 不同年薪层级怎么想这件事（全部为推断）

| 层级 | 关注点 | 评估闭环 | 对抗检查 | 目标函数 |
|---|---|---|---|---|
| 30–80 万 | 把案例整理全、格式统一 | 每周抽 5 条回查原文 | 问自己：这个数字是谁说的？ | 最大化：可用案例数 |
| 100–300 万 | 哪几条能复现成服务或作品 | 选 3 条做 7 天试点，对比基线 | 找反例：同样方案失败的公司（如 Klarna 回补人工） | 最大化：复现成功率 × 单条价值 |
| 500 万–千万 | 自动化在哪一层留人最值钱 | 按季度看例外率和返工率的变化 | 假设厂商案例全部打七折，结论还成立吗 | 最小化：每件业务的总成本（机器 + 人工审核 + 返工） |
| 上亿 | 行业流程里哪个环节会被重新分工 | 跟踪 3–5 家公司 2–3 年的公开数据 | 看监管和舆论风险（招聘偏见、客服质量） | 最大化：长期可持续的流程改造份额 |

推断：对你现在最有用的是第二层的思路，先把「可复现」和「有基线」作为筛子，不追求案例数。

## 03 GitHub 仓库：18 个，逐个核验

核验方式：2026-12-17 14:20–14:45（上海时间）用 GitHub API 逐个读取仓库信息和默认分支最新一条提交；API 返回 NOASSERTION 的，再读仓库根目录 LICENSE 原文确认。Star 是当时读数，会变。评分是我按「小团队复现这些案例」这个用途打的，属于推断。

| 排名 | 仓库 | 最新提交（上海时间） | 许可证（API 返回 → 实际） | Star | 适配 | 协同 | 追踪恢复 | 维护许可 | 总分 | 标注 | 用途 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | [n8n-io/n8n](https://github.com/n8n-io/n8n) | 026fa46 · 2026-12-17 10:50 | NOASSERTION → Sustainable Use License（非 OSI，限制转售托管） | 214,400 | 36 | 27 | 18 | 6 | **87** | 实测通过 | 低代码流程编排，IF 分支和错误工作流可以把异常单独送去人工队列 |
| 2 | [activepieces/activepieces](https://github.com/activepieces/activepieces) | 5bb0f4a · 2026-12-17 06:01 | NOASSERTION → MIT（ee 目录另有商业许可） | 26,151 | 33 | 26 | 16 | 8 | **83** | 实测受限 | 开源流程自动化，核心 MIT，带人工审批步骤 |
| 3 | [langgenius/dify](https://github.com/langgenius/dify) | e751d37 · 2026-12-17 12:43 | NOASSERTION → 修改版 Apache-2.0（禁止未授权多租户、不能去 Logo） | 163,197 | 34 | 25 | 16 | 6 | **81** | 实测受限 | LLM 应用和工作流平台，内置知识库和日志 |
| 4 | [chatwoot/chatwoot](https://github.com/chatwoot/chatwoot) | 5bbfbf8 · 2026-12-17 14:16 | NOASSERTION → MIT（enterprise 目录另有许可） | 41,569 | 30 | 26 | 14 | 8 | **78** | 源码或文档可见 | 开源客服收件箱，机器人答不了可以转人工坐席 |
| 5 | [langflow-ai/langflow](https://github.com/langflow-ai/langflow) | b9ba7fa · 2026-12-16 04:17 | MIT → MIT | 157,341 | 30 | 22 | 14 | 10 | **76** | 源码或文档可见 | 可视化搭 LLM 流程，适合做 RAG 和分类原型 |
| 6 | [windmill-labs/windmill](https://github.com/windmill-labs/windmill) | 90d3265 · 2026-12-17 09:13 | NOASSERTION → AGPL-3.0 / Apache-2.0 混合，企业功能闭源 | 19,129 | 28 | 24 | 18 | 6 | **76** | 源码或文档可见 | 脚本 + 流程 + 审批，重试和运行记录完整 |
| 7 | [deepset-ai/haystack](https://github.com/deepset-ai/haystack) | 88f1592 · 2026-12-17 01:07 | Apache-2.0 → Apache-2.0 | 27,257 | 30 | 20 | 14 | 10 | **74** | 源码或文档可见 | 检索问答管道，适合知识管理类案例 |
| 8 | [infiniflow/ragflow](https://github.com/infiniflow/ragflow) | 1dc6996 · 2026-12-17 13:23 | Apache-2.0 → Apache-2.0 | 95,629 | 30 | 20 | 14 | 9 | **73** | 源码或文档可见 | 带文档解析的 RAG 引擎，答案附引用 |
| 9 | [Zipstack/unstract](https://github.com/Zipstack/unstract) | c31b73e · 2026-12-17 13:39 | AGPL-3.0 → AGPL-3.0 | 7,515 | 30 | 22 | 14 | 6 | **72** | 源码或文档可见 | 把非结构化文档抽成结构化字段，适合发票和合同 |
| 10 | [docling-project/docling](https://github.com/docling-project/docling) | 75bbd03 · 2026-12-16 21:10 | MIT → MIT | 72,073 | 31 | 18 | 10 | 10 | **69** | 源码或文档可见 | PDF/Office 文档转结构化文本，财务文档前处理 |
| 11 | [run-llama/llama_index](https://github.com/run-llama/llama_index) | 7735c13 · 2026-12-17 06:19 | MIT → MIT | 53,272 | 28 | 18 | 12 | 10 | **68** | 源码或文档可见 | 数据接入与检索框架 |
| 12 | [Mintplex-Labs/anything-llm](https://github.com/Mintplex-Labs/anything-llm) | fe7f7d8 · 2026-12-17 05:00 | MIT → MIT | 69,323 | 29 | 18 | 10 | 9 | **66** | 源码或文档可见 | 桌面/自托管知识库问答，个人可直接装 |
| 13 | [paperless-ngx/paperless-ngx](https://github.com/paperless-ngx/paperless-ngx) | 5d05376 · 2026-12-17 13:26 | GPL-3.0 → GPL-3.0 | 49,389 | 26 | 18 | 12 | 8 | **64** | 源码或文档可见 | 纸质文档扫描归档与自动分类 |
| 14 | [FlowiseAI/Flowise](https://github.com/FlowiseAI/Flowise) | 9291856 · 2026-08-13 20:38 · 已归档 | NOASSERTION → Apache-2.0 + enterprise 目录商业许可；已归档 | 55,618 | 28 | 22 | 12 | 2 | **64** | 源码或文档可见 | 拖拽式 LLM 流程；仓库已归档，新项目不建议选 |
| 15 | [crewAIInc/crewAI](https://github.com/crewAIInc/crewAI) | 5b7c413 · 2026-12-17 00:13 | MIT → MIT | 61,968 | 24 | 20 | 10 | 9 | **63** | 源码或文档可见 | 多智能体协作框架 |
| 16 | [invoice-x/invoice2data](https://github.com/invoice-x/invoice2data) | f138fa6 · 2026-12-16 03:54 | MIT → MIT | 2,268 | 30 | 15 | 8 | 8 | **61** | 源码或文档可见 | 用模板规则从发票 PDF 抽字段，不依赖模型 |
| 17 | [huginn/huginn](https://github.com/huginn/huginn) | 28536de · 2026-12-14 02:15 | MIT → MIT | 50,787 | 22 | 18 | 12 | 7 | **59** | 源码或文档可见 | 老牌自托管自动化代理 |
| 18 | [opendatalab/MinerU](https://github.com/opendatalab/MinerU) | b9dce50 · 2026-12-14 13:07 | NOASSERTION → MinerU 开源许可（Apache-2.0 + 商用门槛附加条款） | 85,314 | 26 | 14 | 8 | 6 | **54** | 源码或文档可见 | PDF 转 Markdown，含表格公式 |

### 每个仓库一张评分卡

<div class="cards"><figure><img src="media/repo-01.svg" alt="n8n-io/n8n 评分卡" loading="lazy" width="360" height="260"></figure><figure><img src="media/repo-02.svg" alt="activepieces/activepieces 评分卡" loading="lazy" width="360" height="260"></figure><figure><img src="media/repo-03.svg" alt="langgenius/dify 评分卡" loading="lazy" width="360" height="260"></figure><figure><img src="media/repo-04.svg" alt="chatwoot/chatwoot 评分卡" loading="lazy" width="360" height="260"></figure><figure><img src="media/repo-05.svg" alt="langflow-ai/langflow 评分卡" loading="lazy" width="360" height="260"></figure><figure><img src="media/repo-06.svg" alt="windmill-labs/windmill 评分卡" loading="lazy" width="360" height="260"></figure><figure><img src="media/repo-07.svg" alt="deepset-ai/haystack 评分卡" loading="lazy" width="360" height="260"></figure><figure><img src="media/repo-08.svg" alt="infiniflow/ragflow 评分卡" loading="lazy" width="360" height="260"></figure><figure><img src="media/repo-09.svg" alt="Zipstack/unstract 评分卡" loading="lazy" width="360" height="260"></figure><figure><img src="media/repo-10.svg" alt="docling-project/docling 评分卡" loading="lazy" width="360" height="260"></figure><figure><img src="media/repo-11.svg" alt="run-llama/llama_index 评分卡" loading="lazy" width="360" height="260"></figure><figure><img src="media/repo-12.svg" alt="Mintplex-Labs/anything-llm 评分卡" loading="lazy" width="360" height="260"></figure><figure><img src="media/repo-13.svg" alt="paperless-ngx/paperless-ngx 评分卡" loading="lazy" width="360" height="260"></figure><figure><img src="media/repo-14.svg" alt="FlowiseAI/Flowise 评分卡" loading="lazy" width="360" height="260"></figure><figure><img src="media/repo-15.svg" alt="crewAIInc/crewAI 评分卡" loading="lazy" width="360" height="260"></figure><figure><img src="media/repo-16.svg" alt="invoice-x/invoice2data 评分卡" loading="lazy" width="360" height="260"></figure><figure><img src="media/repo-17.svg" alt="huginn/huginn 评分卡" loading="lazy" width="360" height="260"></figure><figure><img src="media/repo-18.svg" alt="opendatalab/MinerU 评分卡" loading="lazy" width="360" height="260"></figure></div>

### 三分支图：正常 / 超时 / 人工退回

<figure class="wide"><img src="media/branch.svg" alt="正常、超时、人工退回三条线路" width="900" height="380"></figure>

### Top 3 试跑

| 仓库 | 结果 | 做了什么 |
|---|---|---|
| n8n | **实测通过** | 用 npm 装了 n8n 2.50.14（2026-12-17 14:50 前后，上海时间），导入 6 节点工作流：示例发票 → 三方匹配（Code 节点）→ IF 分支 → 自动过账 / 人工例外队列。执行 n8n execute --id chat09wf 返回 status=success：6 张示例发票 3 张自动过账，3 张进人工队列（金额偏差>2%、收货数量与 PO 不符、金额缺失）。工作流和输出在 trials/。 |
| activepieces | **实测受限** | 官方自托管方式是 Docker Compose；这台机器没有 Docker，没跑起来。只读了 LICENSE（核心 MIT，ee 目录另有许可）。 |
| dify | **实测受限** | 官方自托管方式是 docker compose（多容器 + 数据库）；同样因为没有 Docker 没跑。只核验了 LICENSE 附加条款。 |

受限项的可复制命令（需要你本机有 Docker）：

```bash
# activepieces
git clone --depth 1 https://github.com/activepieces/activepieces.git && cd activepieces
docker compose up -d   # 然后打开 http://localhost:8080

# dify
git clone --depth 1 https://github.com/langgenius/dify.git && cd dify/docker
cp .env.example .env && docker compose up -d   # 然后打开 http://localhost/install
```

### 最值得移植的机制

**n8n 的「异常是一条独立输出」**：IF 节点把不符合规则的件送到另一条分支，工作流出错时还能触发单独的错误工作流。移植到这个案例库：没写异常处理的案例，「人工与异常处理」这一项拿不到分；生成的复现计划强制写三条出口。试跑里 6 张示例发票有 3 张走了人工例外分支，原因分别是金额偏差、收货数量不符、金额缺失。

## 04 第一性原理 7 问

1. **自动化省下的到底是什么？** 是每件事的处理时间，减去新增的审核和返工时间。只报前者的案例都偏乐观。
2. **为什么大多数案例数字偏好看？** 发布者是厂商或公司公关，没有动机写失败。所以要看有没有基线和测量期。
3. **哪些任务最容易自动化成功？** 窄、高频、规则清楚、错了能被发现的：发票匹配、一线问答、内容变体。对话里的成功案例几乎都在这类。
4. **人工必须留在哪？** 错了代价高、或需要判断的地方：法律条款、招聘终面、品牌审核、例外件。
5. **异常怎么处理决定成败吗？** 是。Klarna 和招聘面部分析的教训都出在异常和质量上，而不是主流程。
6. **小团队的优势是什么？** 流程短、改得快、能直接看每一件的结果；劣势是没有大样本证明效果。
7. **怎么证明自己复现成功？** 同样 20 件任务，前后各量一次用时、错误、返工和审核时间，数据自己留存。

### 结论行动

- 本周：用站内工具筛「复现度 高」，按证据分排，前几位是 Duolingo 课程（C24）、Deliveroo 发票（C11）、中型厂 AP 匹配（C12）。从财务线挑 1 条。
- 7 天：按工具生成的复现计划，用 n8n（已实测能跑通异常分流）做发票三方匹配的小试点，先量基线。
- 30 天：把案例库补到 60 条，全部核验到一手来源后再考虑公开或收费。

## 05 网站与交互工具

- 交互工具：案例证据分级器。29 条案例按 9 个领域线路筛选，按证据等级或复现度排序。点任意一站，看原流程、人工环节和缺的证据，再一键生成 7 天复现计划（可复制或下载 .md）。也能登记新案例并实时算等级，筛选结果可导出 CSV。
- 视觉风格：地铁线路图（暖灰站牌底 + 9 条纯色线路 + 白色站点圆环 + 粗体站名）。每个领域是一条线路，案例是站点。不用渐变。
- 图片：3 张为 AI 生成（页面上都标了「AI 生成」），只做氛围示意，不代表任何真实公司。
- 代码：零依赖原生 JS。lib/case-core.js（分级、筛选、CSV、复现计划）可以在 Node 里单独测试。
- 部署：public 仓库 chat-09-ai-automation-cases，main 放源码，gh-pages 放站点，Pages 只从 gh-pages 分支提供，没有 Actions，有 .nojekyll。

## 06 100× 分析（只分析，不改代码）

如果这个站的使用量放大 100 倍，或案例从 29 条变成 2,900 条，会先坏掉的地方：

| 方面 | 现在的做法 | 放大 100 倍后的问题 | 建议改法（未实施） |
|---|---|---|---|
| 数据 | 案例写死在 JS 文件里 | 2,900 条一次加载约 1MB，手机上筛选会卡 | 拆成按领域的 JSON，按需加载 |
| 核验 | 人工抽样 5 条 | 无法人工逐条核验 | 每条存来源 URL 和抓取日期，定期检查链接失效 |
| 证据分 | 6 项二元打分 | 粒度太粗，A 级会扎堆 | 改为 0/0.5/1 三档，加「来源类型」维度 |
| 用户自填 | 存在浏览器本地 | 换设备丢失，无法共享 | 导出/导入 JSON；需要共享再考虑后端 |
| 去重 | 无 | 同一公司多次被不同媒体报道会重复 | 按「组织 + 流程 + 年份」去重 |
| 许可 | 案例文字来自对话摘录 | 公开商用可能涉及引用规范 | 只保留事实字段和链接，不复制原文段落 |
| 维护 | 一个人 | 数字过期没人更新 | 每条加「最后核验日期」，超过 12 个月标黄（建议值） |

## 07 对照 HMI 主线的 20 个风险

你的主线是转向汽车 HMI / 智能座舱。这个案例站对主线有帮助也有分心风险：

| # | 风险 | 级别 | 应对 |
|---|---|---|---|
| 1 | 花太多时间凑满 100 条，挤占作品集时间 | 高 | 每周最多 3 小时（建议值） |
| 2 | 案例里没有汽车行业，和 HMI 面试关系弱 | 高 | 补 10 条车企/座舱相关案例（语音助手、客服、质检） |
| 3 | 数字未核验就引用，面试被追问答不上 | 高 | 引用前只用 A/B 级且核验过的 |
| 4 | 把「自动化」讲成「替代人」，和 HMI 以人为本的叙事冲突 | 中 | 强调人工参与和异常处理设计 |
| 5 | 厂商案例偏乐观，导致判断失误 | 中 | 全部打七折做敏感性检查 |
| 6 | 公开站点引用他人数据的版权问题 | 中 | 只写事实摘要和来源链接 |
| 7 | 工具像数据库，看不出你的交互设计能力 | 中 | 在作品集中讲清筛选、分级、复现计划的交互取舍 |
| 8 | 地铁图风格在小屏上信息过密 | 低 | 已做移动端单列布局 |
| 9 | 案例很快过时 | 中 | 加最后核验日期 |
| 10 | 招聘类案例涉及偏见争议 | 中 | 写清 Unilever 移除面部分析的教训 |
| 11 | 把复现计划当成交付承诺 | 中 | 页面注明阈值是建议值 |
| 12 | 和之前「AI 自动化套餐」方向（副业 09）重复 | 低 | 本站只做证据库，不卖配置服务 |
| 13 | n8n 许可限制转售托管 | 中 | 只自用或给客户在其自有环境部署 |
| 14 | Flowise 仓库已归档，选型踩坑 | 低 | 表中已标注 |
| 15 | 本地存储的自填案例丢失 | 低 | 提供 CSV 导出 |
| 16 | 面试官质疑「这是 AI 帮你整理的」 | 中 | 保留核验记录和你自己的判断栏 |
| 17 | 精力分散到太多方向 | 高 | 这站只做到可用，不追加功能 |
| 18 | 座舱场景的异常处理和办公自动化差异大 | 中 | 迁移时重新定义超时阈值（驾驶中更短） |
| 19 | 对话中的个人信息泄露 | 低 | 已检查，无个人信息 |
| 20 | 「100 个案例」目标没完成被当作失败 | 低 | 页面写明现状 29 条和补齐方法 |

## 08 20 个心智模型 + 额外模型

| # | 模型 | 用在这里 |
|---|---|---|
| 1 | 幸存者偏差 | 公开的都是成功案例，失败的公司不写 |
| 2 | 基础比率 | 先问同类项目一般成功率多少，再看单个案例 |
| 3 | 激励 | 厂商写案例是为了卖货 |
| 4 | 证据等级 | 独立审计 > 公司财报 > 新闻稿 > 厂商案例 > 聚合统计 |
| 5 | 帕累托 | 20% 高频任务占大部分工作量，先自动化它们 |
| 6 | 瓶颈理论 | 自动化非瓶颈环节不会让整体变快 |
| 7 | 反脆弱 | 留人工出口的系统出错时能恢复 |
| 8 | 二阶效应 | 客服全自动 → 质量下降 → 品牌受损（Klarna） |
| 9 | 古德哈特定律 | 只看「自动解决率」会诱导系统把难题推掉 |
| 10 | 逆向思维 | 先列出怎样会失败，再设计防线 |
| 11 | 能力圈 | 选你懂流程的领域复现（设计、交互、文档） |
| 12 | 最小可行试点 | 只自动化一步，量清楚再扩 |
| 13 | 机会成本 | 每小时花在案例库上，就少一小时做 HMI 作品 |
| 14 | 复利 | 核验过的案例每条都能长期复用 |
| 15 | 林迪效应 | 存在多年的方案（如发票 OCR）更可能继续有效 |
| 16 | 地图不是领土 | 案例描述不等于实际流程 |
| 17 | 奥卡姆剃刀 | 规则能解决的不必上大模型（invoice2data 用模板就能抽字段） |
| 18 | 安全边际 | 节省数字打七折后仍划算才做 |
| 19 | 反馈回路 | 人工退回原因要回流到规则或提示词 |
| 20 | 可逆性 | 先做可回退的自动化（草稿而不是直接发送） |

额外模型：**人机分工光谱**（全人工 → 人主机辅 → 机主人审 → 全自动，大多数成功案例停在第三档）；**例外率曲线**（自动化率上升时例外件更难，单件人工时间会变长）。

## 09 五轮去 AI 味

完整记录在 iterations/ROUND_LOG.md，摘要：

| 轮次 | 发现的问题 | 怎么改的 | 改前 → 改后 |
|---|---|---|---|
| R1 | 正文每节同时有「圆牌编号 01」和标题「01 需求」，编号出现两次，像模板拼出来的 | 正文节头改成一条线路色带，只保留标题里的编号 | 重复编号 10 处 → 0 处 |
| R2 | D 级文案写成「只有宣传材料」，结果 Lightspeed、Shopify 品牌等 8 条有具体数字的案例被归进宣传类，和需求里「宣传材料单独分类」的意思不符 | 宣传类改为只看是否有单个案例流程（3 条），D 级改叫「只有结果数字，流程和测量细节都缺」；测试加「非宣传案例不被当成宣传」 | 误归宣传 8 条 → 0 条 |
| R3 | 证据分不看「有没有具体量化结果」，有 65% 解决率的 C02 和什么数字都没有的案例同分 | 新增第 7 项「具体量化结果」10 分，基线 25→20、测量期 15→10，总分仍 100；表单和测试同步 | 等级分布 A3/B2/C13/D11 → A3/B9/C10/D7 |
| R4 | 工具说明一句 110 字以上；首屏写「29 个站点」，但其中 3 条是宣传类 | 拆成 4 个短句；首屏改为「26 个案例站，另有 3 条宣传材料放在支线」 | 长句 1 → 0；首屏数字与数据一致 |
| R5 | 截图复查：没选线路时 9 个线路按钮都是半透明，看起来像被禁用；桌面端详情框初始一大片空白 | 没选时全部按钮实色，选中后才淡化其他线路；空白框改为显示当前筛选的等级分布和等级含义 | 「像禁用」的按钮 10 个 → 0；空白详情框 → 有内容 |

## 10 验证 {#verify}

| 检查项 | 结果 | 时间（上海时间） |
|---|---|---|
| curl HEAD https://wulinjun007.github.io/chat-09-ai-automation-cases/ | HTTP/2 200 | 2026-12-17 15:14 |
| 线上文件与本地逐字节一致（index.html / app.js / styles.css 的 md5） | 3/3 一致 | 2026-12-17 15:15 |
| 核心逻辑单元测试 node tests/core.test.js | 19/19 通过 | 2026-12-17 15:16 |
| 线上页面交互测试（Playwright 无头，tests/ui.interact.mjs） | 13/13 通过，无脚本报错 | 2026-12-17 15:16 |
| 横向溢出（1366px 桌面 / 390px 手机） | 0 / 0 像素 | 2026-12-17 15:16 |
| deai_check.py 去 AI 味扫描 | 0 个问题 | 2026-12-17 15:05 |
| 部署方式 | public 仓库，Pages 来自 gh-pages 分支根目录，无 Actions，含 .nojekyll；首次上线提交 7c4064e | 2026-12-17 15:13 |
| Top3 试跑 | n8n 实测通过（6 张示例发票 3 自动 / 3 人工）；activepieces、dify 实测受限（无 Docker） | 2026-12-17 14:54 |
| 仓库核验 | 18 个仓库最新提交与许可证逐个读取 | 2026-12-17 14:20–14:45 |

没有验证的：真实模型或真实业务数据上的效果；案例数字的逐条一手核验（见 01 与 03）。
