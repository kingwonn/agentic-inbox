# SOTA 调研：AI 研究追踪、格局测量与深度研究 agent · Frontier Atlas

> 调研日期：2026-12-04。这是调研草稿，不是实现，也没有改动其他设计文档。
> 关联：[01-PRD](../01-PRD.md)、[02-system-design](../02-system-design.md)（5.4 溯源流程、第 6 节模型策略）、[04-cadence-and-distillation](../04-cadence-and-distillation.md)、[sources-review](./sources-review.md)。

## 0. 方法与核实状态说明

本环境出站网络受限，本次**没有直接打开任何原页面**，全部依据来自约 55 次 WebSearch 的结果摘要。所以每个条目都标了核实状态，含义如下：

| 标记 | 含义 |
|---|---|
| **S1** | 搜索摘要确认，且来源是当事方自己的域名（官网、官方文档、论文原文） |
| **S2** | 搜索摘要确认，但来源是二手（媒体、聚合站、第三方对比文章） |
| **M** | 未核实，来自既有印象，本次没有搜到支撑 |

三条通用提醒：

1. 搜索摘要会混入缓存和聚合站内容。凡是具体数字（榜单分数、融资额、星数、日期），启用前都要回到原页面再核一次。
2. 厂商自办基准上的成绩一律当作"声称"，文中都写明了是谁办的。
3. 文中出现的模型名和榜单名次只是搜索结果里的原样转述，不代表我们的判断，也**不应该未经核实就进知识库**。

---

## 1. 摘要：最值得借鉴的 5 个做法

| # | 做法 | 出处 | 借鉴到哪个模块 |
|---|---|---|---|
| 1 | **先发现视角，再按视角提问；用"还没用上的材料"反推下一个问题** | Stanford STORM / Co-STORM | 溯源流程 5.4 的"检索计划"一步；主题深挖 F7。现在的计划只按 9 个栏目列问题，缺少"当时不同阵营的人各自会怎么问" |
| 2 | **引用核对是独立的一步，由另一个上下文来做，并且落到"论断 ↔ 原文引句"这一级** | Anthropic 多 agent 研究系统的 CitationAgent；Elicit 的逐论断引句；DeepTRACE 的审计指标 | PR 自检 F13、指标 G6。2026 年的审计显示深度研究产品的引用准确率只有 40–80%，引用链接有 3–13% 是编出来的，所以"带链接"不等于"有依据" |
| 3 | **给"引用"分类型：支持、反驳、只是提到；并区分"有影响的引用"** | scite Smart Citations；Semantic Scholar 的 influential citations 和引用意图 | 论点的 `evidence_for / evidence_against`；溯源卡的 `lineage_links`（每条边要带依据和类型）；每周的反方透镜 |
| 4 | **预测要可证伪，到期公开打分，允许"部分命中"，并保留累计战绩** | State of AI Report（每年给上年预测判 hit / partial / miss，累计 33 / 13 / 23）；AI Futures Project 对 AI 2027 的"进度百分比"式自评 | 论点的 `resolution` 和季度预测复盘 F10。现有的五个取值里没有"部分命中"的判据，也没有要求在立论时就写好判定标准 |
| 5 | **去重和聚类是两件事；聚类后的"独立来源数"本身就是重要性和可信度的输入** | Feedly（去重与聚类分开）、Kagi News（每个故事记录不同出版方域名数）、Techmeme（链接数和时效排序，人工编辑把关） | 日管道 5.1。现在只有"URL 归一化、哈希去重"，没有"多条信号讲的是同一件事"这一层，会导致同一事件在分诊里被重复打分，也算不出信息源的独占率和领先度 |

另外三个值得记一笔、但排在后面的做法：测量机构给方法论编版本号（METR 的 TH1 → TH1.1 → TH2、Artificial Analysis 的指数 v4 → v5），跨版本数字不可比；Karpathy 的 LLM Wiki 模式里的 `lint`（定期查矛盾、孤儿页、过期论断）；Thoughtworks 技术雷达的"只登记发生了移动的条目"。

---

## 2. 论文发现与研究助手

重点看三件事：怎么判断一篇论文重要、怎么做个性化、怎么呈现谱系。

### 2.1 Semantic Scholar（Ai2）

- **是什么**：Ai2 的开放学术图谱和搜索。产品页自述 2.14 亿篇论文、24.9 亿条引用。
- **SOTA 在哪里**：
  - *重要性*：区分"引用数"和"有影响的引用数"（`influentialCitationCount`，逐条引用有 `isInfluential` 标记）。判定依据是施引论文的**全文**，只有摘要的论文不会被标记，所以数字偏低可能只是覆盖不全。
  - *个性化*：Research Feeds 根据你的文库和阅读行为生成订阅流；可以对某篇论文的新引用、某位作者的新论文设提醒。
  - *谱系的原料*：SPECTER2 论文向量（训练目标是"互相引用的论文向量接近"）、推荐接口、引用和被引接口。
- **我们具体借鉴什么**：
  1. 溯源卡在做网页检索之前，先用它的接口拉一份"引用骨架"：目标论文的参考文献里哪些是有影响的引用（候选的"前人"），被引里哪些是有影响的（候选的"后来的演化"）。这一步是确定性的，不花 LLM。
  2. 论文类实体页增加两个字段：`citations` 和 `influential_citations`，作为"采用"类信号的一个弱指标。
- **不适合照搬**：个性化订阅流是黑箱，不能解释为什么推荐；有影响引用的判定方法在不同资料里说法不一（机器学习分类器或基于特征的启发式），当作弱信号用。新论文发布头几周引用数为零，对"当天分诊"没有帮助。
- **现状（2026）**：在运营。一份 2026-02 的第三方接口文档抄本里仍有 `influentialCitationCount` 字段。数据集向量是 Apache 2.0，接口条款要求署名。
- **来源**：[产品页](https://semanticscholar.org/product) · [API 概览](https://semanticscholar.org/product/api) · [Open Data Platform 论文](https://arxiv.org/pdf/2301.10140) · [CASRAI 指南](https://www.casrai.org/guides/semantic-scholar)
- **核实**：存在与规模 S1；接口字段在 2026 年仍可用 S2；引用意图（背景 / 方法 / 结果）字段和判定方法出处（Valenzuela 等 2015）为 **M**。

### 2.2 Ai2 Asta（ScholarQA、Paper Finder、AstaBench）

- **是什么**：Ai2 的科研助手和配套的 agent 评测。"生成报告"功能给出带行内引用的综述式回答。
- **SOTA 在哪里**：AstaBench 同时报告**答案质量和推理成本**；发布时自家 Asta v0 得分 53.0%，比第二名（ReAct + gpt-5，43.3%）高约 10 分。长篇综述任务 ScholarQA-CS2 上，Asta Scholar QA、Elicit、SciSpace Deep Review 都在 85% 左右或以上。
- **我们具体借鉴什么**：评测深度调研产出时，把成本和质量一起记（见第 8.5 节）。ScholarQA 的报告结构（分节、每节带引用、可展开引句）可以作为主题综述的版式参考。
- **不适合照搬**：只覆盖论文语料，溯源卡大量需要的博客、issue、演讲、当年的帖子不在里面。基准是 Ai2 自办，自家系统第一，按"声称"对待。
- **现状（2026）**：官网在 2026-11 仍有更新，提到 Theorizer 接入，以及发布 8B 的开放权重模型 AstaBrief，用于生成带引用的科学报告。
- **来源**：[AstaBench 博客](https://allenai.org/blog/astabench) · [Asta](https://allenai.org/asta) · [AstaBench 论文](https://arxiv.org/pdf/2510.21652)
- **核实**：S1。Asta 与 Semantic Scholar 数据的具体关系未在摘要里确认。

### 2.3 alphaXiv

- **是什么**：建在 arXiv 之上的阅读、讨论和发现层，定位是"AI 研究的 GitHub"。
- **SOTA 在哪里**：*重要性*靠社区行为（自述每周几十万读者的阅读和互动）形成热门流；助手可以基于热门论文做文献综述。路线图里提到给论文配 Docker 容器和一个"复现容易度"排序指标。
- **我们具体借鉴什么**：把它的热门榜当作每周"查漏"对比的外部榜单之一。"复现容易度"这个思路对应我们的可信度阶梯：从"论文"到"可复现"之间，正好缺一个可观察的指标。
- **不适合照搬**：热度衡量的是关注度，不是正确性或持久性；社区偏向 LLM 和 agent，世界模型和具身的覆盖要自己看。
- **现状（2026）**：2025-11 完成 700 万美元种子轮（Menlo Ventures、Haystack 领投）；之后发布 Assistant 2.0 和付费的 Pro 计划。有俄语报道称有 Deep Research 模式，没有英文一手来源印证。
- **来源**：[SiliconANGLE 融资报道](https://siliconangle.com/2025/11/19/alphaxiv-raises-7m-funding-become-github-ai-research/) · [Assistant 2.0 报道](https://www.distillintelligence.com/news/alphaxiv) · [StartupHub 访谈摘要](https://www.startuphub.ai/ai-news/ai-video/2026/papers-are-obsolete-alphaxiv-is-building-the-tool-layer-for-applied-ai-research)
- **核实**：S2。没有搜到公开接口或订阅地址，能否自动采集未知。

### 2.4 Hugging Face Papers（Daily Papers、Trending）

- **是什么**：Hugging Face 的每日论文和热门论文页。Papers with Code 关停后，原域名跳转到这里。
- **SOTA 在哪里**：*重要性* = 人工或社区提交 + 点赞 + 讨论热度 + 时间。它的独特之处是论文直接挂着模型、数据集、Space，等于自带"有没有可用产物"的信号。
- **我们具体借鉴什么**：
  1. 作为一手发现源启用（清单里已有 `hf-daily-papers`）。社区代码普遍调用 `https://huggingface.co/api/daily_papers`，每条带 arXiv ID、点赞数、评论数。
  2. 点赞数作为分诊的一个输入特征，但只作为"关注度"，不直接折算成重要性。
- **不适合照搬**：榜单功能没有继承下来。有报道说 Papers with Code 当年追踪 3,000–5,000 个任务，Hugging Face 只覆盖约 40 个。所以"某任务的 SOTA 是谁"这个问题，现在没有一个统一的地方能查，得靠 Epoch、Artificial Analysis 和各基准自己的榜单拼起来。
- **现状（2026）**：在运营。
- **来源**：[HF 博客介绍 Daily Papers](https://huggingface.co/blog/daily-papers) · [关停报道（掘金）](https://juejin.cn/post/7537593417100492809) · [社区代码示例](https://huggingface.co/spaces/akhaliq/dailypapershackernews-dev/blob/main/app.py)
- **核实**：页面存在 S1；接口地址只见于第三方代码，**不是官方文档确认的**，稳定性和限流未知（S2）。

### 2.5 Scholar Inbox

- **是什么**：图宾根大学 Andreas Geiger 组做的开放论文推荐平台（ACL 2025 系统演示）。
- **SOTA 在哪里**：*个性化*是本次看到的最干净的公开方案：按每个用户的评分训练基于内容的推荐器；用一张"科学地图"解决冷启动；用**主动学习**反复挑一批论文请用户打分，尽快学到偏好。作者公开了约 80 万条匿名评分数据，并做了 1,100 多人的用户研究。
- **我们具体借鉴什么**：现有的"分诊校准"只是被动回收日报上的有用和无用标记。可以加一个主动学习环节：每周从分诊分数在阈值附近（例如 3.5–4.5）的信号里挑 5–10 条请你打分。这些边界样本对校准的价值，比已经明显高分或低分的样本大得多。
- **不适合照搬**：它推荐的是"你会喜欢读的论文"，我们要的是"会让你修正看法的信号"。纯口味推荐会加重回音室，和我们的口味配平目标相反。
- **现状（2026）**：未搜到 2026 年的状态信息。
- **来源**：[论文](https://arxiv.org/pdf/2504.08385) · [ACL Anthology](https://aclanthology.org/2025.acl-demo.30)
- **核实**：方法 S1；2026 年是否仍在运营 **M**。

### 2.6 arxiv-sanity-lite（Karpathy）

- **是什么**：个人可自建的 arXiv 推荐器，2021 年重写版。
- **SOTA 在哪里**：方法极简：用户给论文打标签，系统对每个标签在摘要的 TF-IDF 特征上训练一个线性 SVM，按分数推荐新论文。两步流水线：拉取新论文，然后计算。
- **我们具体借鉴什么**：采集阶段的"关键词预过滤"可以升级成这个做法：用你已经标过"有用"的信号训练一个轻量线性模型，放在 LLM 分诊之前做确定性预筛。成本接近零，而且每个特征词的权重看得见。
- **不适合照搬**：只看摘要文本，不懂新概念（新词没有权重），所以只能做预筛，不能替代分诊。
- **现状（2026）**：官方演示站已不再维护，需要自己部署。
- **来源**：[GitHub](https://github.com/karpathy/arxiv-sanity-lite) · [CASRAI 指南](https://casrai.org/guides/arxiv-sanity)
- **核实**：S1（仓库）/ S2（维护状态）。

### 2.7 scite

- **是什么**：引用索引，展示每条引用所在的句子，并把引用分成支持、反驳、提及三类。自述 16 亿条以上 Smart Citations，3 亿篇以上全文。
- **SOTA 在哪里**：把"被引 200 次"拆成"被支持几次、被反驳几次"，这是本次看到的唯一一个把引用立场做成产品的。
- **我们具体借鉴什么**：
  1. 概念本身：论点的证据、溯源卡的谱系边，都应该带"立场"和"原句"。
  2. 溯源卡的"当时的争议"栏目，可以专门找反驳型引用作为线索。
- **不适合照搬**：
  - 分类准确率不高。二手资料引用港科大图书馆 2021 年的测试：提及 97%，支持 64%，反驳 59%。另一项 2021 年的评估发现被标为"提及"的 96 条里有 40 条其实应该归为别的类。**没有搜到 2026 年的新准确率数据。**
  - 主要覆盖期刊文献，对 arXiv 预印本和 AI 领域的覆盖没有核实。
  - 所以结论是：借鉴数据结构，自己用 LLM 读原句做立场判断，不要依赖它的标签。
- **现状（2026）**：在运营。母公司关系（Research Solutions）本次未确认。
- **来源**：[功能页](https://scite.ai/features) · [方法论文](https://www.biorxiv.org/content/10.1101/2021.03.15.435418.full.pdf) · [卡尔加里大学指南](https://arctic.ucalgary.ca/news/short-guide-sciteai) · [CASRAI 指南](https://casrai.org/guides/scite-ai)
- **核实**：规模 S1（厂商自述）；准确率 S2 且数据是 2021 年的。

### 2.8 Elicit、Consensus

- **是什么**：面向系统综述的研究助手。Elicit 做检索、筛选、数据抽取、报告；Consensus 对是非题给出"共识仪表"，并有 Deep Search 报告。
- **SOTA 在哪里**：Elicit 的**逐论断引句**：抽取出的答案里每一部分后面带编号，点开能看到支持这一部分的原文段落。理由是一条引句通常只能支持长摘要里的一部分。筛选环节设计成透明、可改。
- **我们具体借鉴什么**：溯源卡和综述里的事实陈述，采用"论断 → 引句 → 来源"三元组，而不是段落末尾挂一个链接（见 8.3）。
- **不适合照搬**：
  - 独立评估比厂商数字保守得多。2026 年 *Research Synthesis Methods* 上的一项研究（Lagisz 等，7 个生命与环境科学综述）发现：重复运行时抽取值的一致率约 90%，但**支持引句只有 46% 一致**；高精度模式下值一致率降到 77%，引句一致率降到 10%；结果对提示词、账号、算法变更都敏感。Elicit 自报的抽取准确率是 94–99%。
  - 启示：让 LLM 自己"附上引句"并不可靠，引句必须用确定性的字符串匹配回原文校验。
- **现状（2026）**：Elicit 博客在 2026 年有 Research Agent、共享文库、API 和 MCP 服务器等更新（具体月份只有二手来源）。Consensus 据二手报道在 2026-05 融资 3,000 万美元。
- **来源**：[Elicit 评估说明](https://elicit.com/blog/how-we-evaluated-elicit-systematic-review) · [Elicit 博客功能标签](https://orion.elicit.com/blog/tag/features) · [Lagisz 等的独立评估](https://www.cambridge.org/core/services/aop-cambridge-core/content/view/C97DAEC70C3173A260F0B12E729E7250) · [对比文章](https://wetheflywheel.com/en/comparisons/elicit-vs-consensus-vs-undermind/)
- **核实**：引句功能 S1；独立评估数字 S1（期刊页摘要）；产品更新日期和融资 S2。

### 2.9 ResearchRabbit、Litmaps、Connected Papers

- **是什么**：基于引用网络的文献图谱工具。
- **SOTA 在哪里**（谱系呈现）：
  - Connected Papers 明确说自己**不是引用树**：相似度基于共被引和文献耦合，从约 5 万篇里挑出几十篇联系最强的，用力导向图布局。两篇论文可以互不引用却靠得很近。
  - ResearchRabbit 在 2025-10 改版后去掉了原来的网络图视图，图的两条轴默认是引用数和发表时间，主打"迭代式地沿引用链扩展"。
- **我们具体借鉴什么**：
  1. 谱系图要区分两种图：**相似图**（谁和谁在解决同一类问题）和**传承图**（谁源于谁）。我们的 `lineage_links` 是后者，这是这些工具都没有做的部分，也是我们的差异点。
  2. 时间线视图用"时间 × 影响力"两条轴，比纯网络图更容易读出演化。
  3. 用共被引找"当时的竞争路线"（`competes_with` 的候选）：和目标论文经常被一起引用、但互不引用的工作。
- **不适合照搬**：它们的边没有语义（不知道是继承、替代还是反驳），而且只有论文，没有产品、协议、开源项目。Harness 方向的谱系有一大半不在论文里。
- **现状（2026）**：Litmaps 在 2025-05 收购 ResearchRabbit（后者自称"合作"），2025-10-20 上线新版。有一处提到 2026-02-05 有大版本更新，未能佐证。Connected Papers 的数据来自 Semantic Scholar 语料。
- **来源**：[ResearchRabbit 新版说明](https://www.researchrabbit.ai/releases/welcome-to-the-new-researchrabbit) · [Aaron Tay 的评测](https://aarontay.substack.com/p/researchrabbits-2025-revamp-iterative) · [收购报道](https://itbrief.co.nz/story/litmaps-acquires-researchrabbit-raises-1-million-for-ai) · [Connected Papers 关于页](https://www.connectedpapers.com/about)
- **核实**：S1 / S2。

### 2.10 FutureHouse（PaperQA2、ContraCrow、WikiCrow）

- **是什么**：做科学文献 agent 的非营利机构。PaperQA2 是开源的文献检索和综述 agent。
- **SOTA 在哪里**：
  - **ContraCrow**：对一篇论文里的每条论断，去文献里找有没有别的论文不同意。论文里对 93 篇生物学论文跑下来，平均每篇找到 2.34 处矛盾。
  - WikiCrow：生成带引用的维基式条目，自称比维基百科的无依据引用率更低。
- **我们具体借鉴什么**：ContraCrow 的做法正好对应"每周反方透镜"：把一条论点拆成若干可检验的论断，逐条主动找反驳证据，而不是泛泛地问"有什么反对意见"。也可以用在溯源卡的"当时的争议"栏目。
- **不适合照搬**："超越人类"是它自己论文和宣传里的说法；领域是生物学；PaperQA2 假设你有论文全文库，我们没有。
- **现状（2026）**：2025 年上线了平台（含文献综述 agent Falcon）；PaperQA 仓库在 2025-12 改用日历版本号。没有搜到 2026 年的专门公告。
- **来源**：[PaperQA2 介绍](https://www.futurehouse.org/paperqa) · [论文](https://arxiv.org/html/2409.13740v2) · [GitHub README](https://raw.githubusercontent.com/Future-House/paper-qa/main/README.md)
- **核实**：S1（均为当事方自述）。

### 2.11 谱系自动生成的研究（THE-Tree、EvoTree、Tree-of-Ideas）

- **是什么**：把引用图变成"技术演化树"的几篇论文。
- **SOTA 在哪里**：
  - THE-Tree（arXiv 2506.21763）：用搜索算法从文献里构建领域演化树，再沿树回溯来验证一个科学论断；称在图补全上比传统引用网络的 hit@1 高 8–14%。
  - EvoTree（arXiv 2609.09561）：自称第一个从引用图自动归纳科学演化树的框架，附带覆盖 11 个 AI 子领域的标注基准。树的结构由图编码和层次聚类决定，**LLM 只负责给节点起名**。
  - Tree-of-Ideas（arXiv 2608.10740）：对每条边提示 LLM 写一段"演化轨迹"（机制层面的对比）和一段缺口分析。
- **我们具体借鉴什么**：
  1. 分工方式：结构尽量来自确定性数据（引用图），LLM 负责解释每条边"变了什么"。这比让 LLM 凭印象画谱系可靠。
  2. 每条 `lineage_links` 附一句"机制层面的差异"（前者怎么做、后者改了什么），而不只是一个关系类型。
  3. EvoTree 的 11 个子领域标注集，可以用来抽查我们生成的谱系关系对不对。
- **不适合照搬**：全是论文原型，没有可直接用的工具；只处理论文之间的关系。
- **现状（2026）**：论文阶段。
- **来源**：[THE-Tree](https://arxiv.org/abs/2506.21763) · [EvoTree](https://arxiv.org/pdf/2609.09561) · [Tree-of-Ideas](https://arxiv.org/html/2608.10740)
- **核实**：S1（论文摘要）。没有读全文，效果数字是作者自报。经典的"主路径分析"本次没有搜到相关结果（**M**）。

---

## 3. AI 格局追踪与测量

重点看方法论、数据怎么来、独立性、能不能做一手数据源、预测怎么复盘。

### 3.1 独立性一览

这张表建议直接合进 `sources.yaml` 的利益相关字段。

| 机构 | 钱从哪来 | 和被测对象的关系 | 结论 |
|---|---|---|---|
| **METR** | 慈善基金会和个人。2026-08 的资金更新称半年内约 7,100 万美元承诺，首笔机构级资金来自 The Audacious Project | 自述不接受前沿 AI 公司的资助，也不接受其员工的捐赠；但接受大量免费的模型访问额度 | 钱上最干净。有人质疑它和 Anthropic 的人员与资金关联（只见于社交媒体转述，未核实） |
| **Epoch AI** | 主要是资助和捐赠（Coefficient Giving，即原 Open Philanthropy，2026 年有一笔大额资助）；同时和若干 AI 相关机构有合同关系 | FrontierMath 由 OpenAI 出资委托，Epoch 到 2024-12-20 才披露，事后承认"不够透明是个错误"。ECI 背后的论文由 Google DeepMind 资助并合著 | 数据开放、方法透明，但具体到某个基准要查资金来源。它有专门的透明度页面 |
| **Artificial Analysis** | 商业公司（Pro 订阅、商业数据授权）。出资方和独立性政策**本次没有搜到** | 自己跑评测；v5 指数里 60% 来自私有测试集或保留答案 | 方法公开程度高，资金来源待查 |
| **Arena（原 LMArena）** | 风投。2026-01 A 轮 1.5 亿美元（估值 17 亿）；2026-10 公布 B 轮 2 亿美元（估值 31 亿） | 模型厂商是付费客户；"Leaderboard Illusion"论文指大厂可以私下测多个变体并撤回差的结果（Arena 否认） | 利益冲突最明显。清单里已列为"只观察"，维持 |
| **Stanford AI Index** | 斯坦福 HAI，有指导委员会和一批数据合作方 | 大量二手汇编，依赖合作方和厂商数据 | 独立，但不是一手测量 |
| **State of AI Report** | Air Street Capital（风投） | 作者有被投公司 | 清单里已标注商业利益，只取年度产出。维持 |

来源：[METR 资金更新](https://metr.org/blog/2026-08-14-funding-update/) · [Epoch 透明度页](https://epoch.ai/about/transparency) · [Epoch 关于 FrontierMath 的澄清](https://epoch.ai/blog/openai-and-frontiermath) · [TechCrunch 报道 FrontierMath](https://techcrunch.com/2025/01/19/ai-benchmarking-organization-criticized-for-waiting-to-disclose-funding-from-openai) · [TechCrunch 报道 LMArena A 轮](https://techcrunch.com/2026/01/06/lmarena-lands-1-7b-valuation-four-months-after-launching-its-product/) · [The Leaderboard Illusion](https://arxiv.org/abs/2504.20879) · [Arena 的回应](https://news.lmarena.ai/our-response)

### 3.2 Epoch AI

- **是什么**：做 AI 趋势数据和基准的研究机构。
- **SOTA 在哪里**：
  - **ECI（Epoch Capabilities Index）**：把 50 多个基准的分数合成一个通用能力刻度；基准难度由模型成绩的重叠统计推断出来，不是人工设定；一个模型至少要有 4 个基准成绩才纳入。这解决了"基准饱和后没法纵向比较"的问题。
  - 明确处理"厂商自报成绩可能是挑过的"：自己跑内部评测，并采集独立榜单。
  - 数据开放：模型数据库每天更新，可下载 CSV（`epoch.ai/data/all_ai_models.csv`）；另有 GPU 集群、数据中心、芯片数据；有 `epochai` Python 客户端；ECI 代码公开。
- **我们具体借鉴什么**：
  1. 直接当一手数据源用（见第 7 节）。
  2. "最少 N 个独立数据点才下结论"的规则，对应到我们的信息源打分（贝叶斯平滑已有）和实体页（少于若干独立评测的模型，能力判断标为"证据不足"）。
  3. 把"厂商自报"和"独立测得"分开存，这和 sources-review 第 8 节问题 2（公司博客默认降为 `claim`）是同一件事，Epoch 的做法支持采纳那条建议。
- **不适合照搬**：合成指数本身是个模型，有它的假设；基准中心的外部数据保留各自的原始许可，不是全部 CC-BY。
- **现状（2026）**：活跃。
- **来源**：[ECI](https://epoch.ai/benchmarks/eci) · [ECI 文档](https://epoch.ai/data/eci-documentation) · [数据使用说明](https://epoch.ai/benchmarks/use-this-data) · [A Rosetta Stone for AI Benchmarks](https://arxiv.org/html/2512.00193v1)
- **核实**：S1。

### 3.3 Artificial Analysis

- **是什么**：独立的模型评测和价格、速度对比。
- **SOTA 在哪里**：
  - **指数带版本号**：当前方法论页是 v5.0.1（v5 文章日期 2026-10-27），9 项评测分四类等权（知识工作、编码、科学、通用）。官方明确说**跨版本分数不可直接比较**。
  - 同时测智能、价格、速度；成本用各家接口返回的 token 数计算；公开提示词模板、评分标准和局限。
  - 另有一个 Progress Index v1 专门做纵向比较，和"当前横向比较"分开。
- **我们具体借鉴什么**：
  1. 直接用作"成本"和"能力"两类信号的一手数据（见第 7 节）。免费接口提供模型列表、头部指数、中位性能、输入输出价格，要求署名。
  2. **数字入库时必须带方法论版本**。否则指数换版时，实体页上的历史数字会悄悄变得不可比。
- **不适合照搬**：逐模型明细、完整价格、分位数是 Pro 才有；免费数据再分发的条款要看清。
- **现状（2026）**：活跃。
- **来源**：[方法论](https://artificialanalysis.ai/methodology/intelligence-benchmarking) · [免费 API 文档](https://artificialanalysis.ai/documentation) · [数据 API](https://artificialanalysis.ai/data-api) · [The Batch 的报道](https://www.deeplearning.ai/the-batch/independent-ai-testing-authority-turns-from-saturated-knowledge-benchmarks-to-harder-business-tests)
- **核实**：S1。v5 里的具体评测名称是摘要转述，未逐项核对。

### 3.4 METR

- **是什么**：做前沿模型自主能力评估的非营利机构，以"50% 时间跨度"指标出名。
- **SOTA 在哪里**：
  - 指标设计：用"人类完成同样任务要多久"来刻度 AI 能力，天然可以外推和证伪。
  - **方法论有版本**：TH1（2025 年原始论文，2019 年以来约 7 个月翻倍）→ TH1.1（2026-01，2023 年后翻倍时间 131 天，原方法下是 165 天）→ TH1.1 + TH2 合并套件（2026-11-20 的季度更新，约 3.6 个月翻倍，95% 区间约 2.1–4.9 个月）。
  - 主动写出不确定性和别的解释。季度更新的标题就是"能力在快速提升，而且越来越难测"。
- **我们具体借鉴什么**：
  1. 一手数据源（已在清单里），直接支撑"前沿模型"和"Harness"两个方向的论点。
  2. **写法**：每个数字带区间，带"还有哪些别的解释"。日报和周报引用测量数据时照这个格式写。
  3. 把它的翻倍时间做成观察清单里的一个"关键指标"，论点可以直接引用它当判定条件。
- **不适合照搬**：任务集有它的分布（偏软件和研究工程），前沿模型的点估计区间很宽。二手来源说合并估计约 40 小时、区间 13–2,645 小时，这个数**没有在 METR 原文里确认**。
- **现状（2026）**：活跃，季度更新。
- **来源**：[2026 Q4 更新](https://metr.org/blog/2026-11-20-q4-2026-capability-update/) · [Time Horizon 1.1](https://metr.org/blog/2026-01-29-time-horizon-1-1/) · [关于页](https://metr.org/about)
- **核实**：翻倍时间 S1；具体模型的时间跨度数字 S2。

### 3.5 Arena（原 LMArena / Chatbot Arena）

- **是什么**：靠用户盲评对战给模型排名的平台。2026-01-28 更名为 Arena。
- **SOTA 在哪里**：真实用户偏好的大规模数据，这是其他榜单没有的。
- **我们具体借鉴什么**：只借鉴一个教训：**"被测方是付费客户"的榜单，名次变化不能单独作为能力信号**。日报引用时附上"（商业榜单，有利益冲突）"的标签，这和口味画像的"解读时提示"是一致的。
- **不适合照搬**：见 3.1。偏好不等于能力；论文指出可以私测多个变体后只公布最好的那个。
- **现状（2026）**：估值 31 亿美元；据报道年化收入在上线不到四个月时为 3,000 万美元；增加了视频评测和一个"对齐指数"。
- **来源**：见 3.1；另有 [Wikipedia](https://en.wikipedia.org/wiki/Arena_(AI_platform))
- **核实**：融资 S2（TechCrunch 等）；2026 年的方法论变更没有搜到一手说明。

### 3.6 HAL（Princeton 的 Holistic Agent Leaderboard）

- **是什么**：agent 评测的统一框架和榜单，论文被 ICLR 2026 接收。
- **SOTA 在哪里**：同时报告**准确率和成本**，有可靠性看板（一致性、鲁棒性、安全）；论文评测了 9 个模型、9 个基准、21,730 次运行，花费约 4 万美元；自动分析 agent 日志。
- **我们具体借鉴什么**：
  1. Harness 方向的一手数据源候选（清单里目前没有，建议加入试用）。
  2. 一个重要的方法论结论：基于 HAL 数据的第三方研究发现，7 个基准的"准确率–成本"帕累托前沿上 35 步里有 27 步在统计上分不出高低。**榜单上相邻名次的差异大多不显著。** 这支持我们在 04 文档 5.4 节里把"榜单领先零点几分"列为噪声。
- **不适合照搬**：无。
- **现状（2026）**：活跃，官网显示 26,597 次运行。
- **来源**：[HAL 官网](https://hal.cs.princeton.edu/) · [论文](https://arxiv.org/abs/2510.11977) · [Beyond Leaderboard Ranks](https://arxiv.org/pdf/2611.21515)
- **核实**：S1。没有搜到订阅方式。

### 3.7 Stanford AI Index

- **是什么**：斯坦福 HAI 的年度报告，2026 版于 2026-04-13 发布。
- **SOTA 在哪里**：覆盖面最广的年度汇编（技术、经济、政策、公众态度），图表和原始数据公开。
- **我们具体借鉴什么**：每年 4 月手动导入一次，用来给四篇全景做"外部对照"（共识透镜：主流怎么看）。清单里已按"年度报告，手动导入"处理，维持。
- **不适合照搬**：年度节奏太慢；大量二手数据；许可是 CC BY-ND（禁止演绎），引用图表时要注意。
- **现状（2026）**：2026 版已出。
- **来源**：[2026 报告页](https://hai.stanford.edu/ai-index/2026-ai-index-report) · [12 条要点](https://hai.stanford.edu/news/inside-the-ai-index-12-takeaways-from-the-2026-report)
- **核实**：存在与日期 S1；原始数据的当前下载位置未确认。

### 3.8 State of AI Report 的预测复盘

- **是什么**：Nathan Benaich 和 Air Street Capital 的年度报告，2026 年是第九年。
- **SOTA 在哪里**：这是本次看到的最成熟的**公开预测复盘**实践：
  - 每年结尾给出约 10 条可证伪的 12 个月预测，下一年公开打分。
  - 判定是三档：命中、部分命中、未中，每条附说明。例如"主权基金向实验室投资超 100 亿美元"判为部分命中，说明是"主权项目是基建合作，不是直接投资实验室"。
  - 2026 版对 2025 年 10 条预测的打分：2 命中、5 部分、3 未中。官网有专页维护累计战绩：到 2026 版为止 33 命中、13 部分、23 未中。
  - 2026 版对未来 12 个月给了 9 条新预测。
- **我们具体借鉴什么**（见 9.2）：
  1. 立论时就写**判定标准**，而不是只写"什么会让我改变看法"。
  2. 增加"部分命中"的明确定义，并要求写一句判定说明。
  3. 维护一张累计战绩表，按置信度区间分桶，这就是 04 文档里"预测校准"要的数据。
  4. 复盘时记录"为什么是部分"：通常是预测的措辞有歧义，这反过来教你下次怎么写。
- **不适合照搬**：
  - 它是自己给自己打分，"部分命中"占比高（13/69），有宽松的空间。我们应该在立论时把"部分"的条件写死。
  - 它的预测没有概率。我们的论点有置信度，可以做它做不了的校准统计。
- **现状（2026）**：2026 版已发布。
- **来源**：[State of AI 2026](https://www.stateof.ai/) · [Air Street 发布文](https://press.airstreet.com/p/state-of-ai-2026) · [预测战绩页](https://www.stateof.ai/predictions/how-accurate-is-the-state-of-ai-report) · [2027 年预测](https://www.stateof.ai/2026-explore/predictions)
- **核实**：2/5/3 和累计战绩 S1（官网摘要）；每条预测的具体判定没有逐条看到。

### 3.9 AI Futures Project 对 AI 2027 的自评

- **是什么**：《AI 2027》情景的作者团队定期给自己的预测打分。
- **SOTA 在哪里**：不是判对错，而是算**"现实进度相当于预测进度的百分之几"**：2026-02 约 65%，7 月初步上调到约 75%，8 月给出 70–90%（取决于用哪些指标），并逐章评价（"编码自动化"一章很准，2026 年中的一章"更像是没中"）。2026-11 又根据 METR 的新数据把时间线提前。另有不隶属于作者的第三方追踪站在独立打分。
- **我们具体借鉴什么**：对"趋势型"论点（例如"harness 层的差异化会超过模型层"），二元判定太粗。可以给论点加一组可量化的**里程碑**，季度复盘时算"进度百分比"，比到期才判一次更早给出反馈。
- **不适合照搬**：百分比依赖选哪些指标，作者自己也承认区间很宽；自评加第三方评的组合我们没有，只能靠 AI 提建议、人来定。
- **现状（2026）**：活跃。
- **来源**：[Forbes 报道](https://www.forbes.com/sites/anishasircar/2026/11/12/ai-futures-project-pulls-its-intelligence-explosion-forecast-into-2027/) · [Wikipedia](https://en.wikipedia.org/wiki/AI_Futures_Project) · [第三方追踪站的对比页](https://ai2027-tracker.com/compare/ai-2027-vs-ai-futures/)
- **核实**：S2。各站百分比互相有出入。

### 3.10 采用和成本类数据（04 文档里说"最容易被忽视"的两类）

| 数据 | 方法 | 能给我们什么 | 局限 | 核实 |
|---|---|---|---|---|
| **Ramp AI Index** | 用 Ramp 处理的公司卡、发票、ACH 交易统计企业 AI 付费采用率，不是问卷。2026-06 起增加采用强度（人均支出、订阅、coding agent、token 支出）。数据同步到 FRED | 企业采用率的月度时间序列，可订阅 | Ramp 自己说样本偏向高增长科技公司；token 支出部分只是子样本 | S1 |
| **OpenRouter 排行与数据集接口** | 平台上真实调用量。和 a16z 合写的研究分析了 100 万亿 token 的匿名元数据 | 模型份额、按用途的份额（编程、翻译等）、开放权重模型占比；有 JSON 接口 | 只反映 OpenRouter 上的流量，直连各家接口的用量不在内 | S1 |
| **Interconnects 的 Artifacts Hub** | Nathan Lambert 团队每天监控 Hugging Face 上的模型，人工挑选；看板展示每日更新的下载量和衍生模型数 | 开放权重模型的采用情况，带编辑判断 | 选择是主观的 | S2 |

来源：[Ramp AI Index](https://ramp.com/data/ai-index) · [Ramp 方法说明](https://ramp.com/data/how-we-built-the-ramp-ai-index) · [FRED 数据](https://fred.stlouisfed.org/data/RAMPAIALL) · [OpenRouter State of AI](https://openrouter.ai/state-of-ai) · [OpenRouter 数据接口文档](https://openrouter.ai/docs/cookbook/administration/data-api) · [Artifacts Log](https://www.interconnects.ai/t/artifacts-log)

Anthropic Economic Index 本次没有搜到结果（**M**）。

---

## 4. 深度研究 agent

### 4.1 这个品类的现实水平（先看审计结果）

决定我们怎么用这类工具的，是下面几项 2026 年的独立审计，而不是各家的宣传：

| 研究 | 发现 | 对我们的含义 |
|---|---|---|
| **DeepTRACE**（Salesforce，ICLR 2026） | 深度研究模式能降低过度自信，引用也更全，但在有争议的问题上**高度一边倒**，仍有大比例论断没有依据；各系统的引用准确率在 **40–80%** 之间 | 溯源卡的"当时的争议"栏目最容易被写偏；要专门检查一边倒 |
| **引用链接幻觉研究**（2026） | 引用链接里 **3–13% 是编造的**（Wayback Machine 上从未有记录），5–18% 打不开。深度研究 agent 的总体幻觉率 10.7%，高于普通带搜索的 LLM（4.8%） | 做得越长、调用越多，编造链接的机会越多。链接存活必须用脚本查 |
| **"Who is the Agent to Blame?"**（EMNLP 2026） | 多 agent 深度研究系统里，强模型的主要错误不是底层 agent 幻觉，而是**编排者在汇总时把引用挂错**；弱模型则每一层都幻觉 | 用强模型时，校验重点放在"最后合成那一步的引用对不对得上"，而不是只查子 agent 的摘录 |
| Elicit 的独立评估（见 2.8） | 模型自己附的引句，重复运行只有 46% 一致 | 引句要回原文做字符串校验 |

来源：[DeepTRACE](https://proceedings.iclr.cc/paper_files/paper/2026/hash/ad08767706825033b99122332293033d-Abstract-Conference.html) · [引用幻觉研究](https://www.researchgate.net/publication/403530214_Detecting_and_Correcting_Reference_Hallucinations_in_Commercial_LLMs_and_Deep_Research_Agents) · [Who is the Agent to Blame?](https://aclanthology.org/2026.emnlp-main.1681/)

核实：S1（论文摘要）。DeepTRACE 各系统的具体数字在不同来源里不一致，只引用了区间。

### 4.2 Stanford STORM 与 Co-STORM

- **是什么**：斯坦福 OVAL 组的开源系统，从零写出维基式长文。STORM 是全自动的；Co-STORM（EMNLP 2024）让人参与多个 agent 的讨论。
- **SOTA 在哪里**：
  - **视角发现**：先去看相近主题的已有文章，从中归纳出若干"视角"，再让每个视角各自提问。解决的是"直接让 LLM 提问，问题又浅又雷同"。
  - **两阶段**：先做"写前研究"（提问、检索、形成大纲和参考资料），再按大纲写带引用的全文。
  - Co-STORM 加了两样东西：一张**动态思维导图**（把收集到的信息组织成层级概念结构）；一个**主持人**角色，输入是"**讨论中还没用到的检索结果**"加上思维导图，输出是一个新问题，用来把讨论引向"你不知道自己不知道的东西"。
  - 人评结果：70% 的参与者更喜欢 Co-STORM 而不是搜索引擎，78% 更喜欢它而不是 RAG 聊天；思维导图 71% 的时候能准确跟上讨论。
- **我们具体借鉴什么**：见 8.1。这是对溯源流程最直接的改进。
- **不适合照搬**：
  - 它的目标是写一篇"全面的百科条目"，我们要的是有立场地回答"为什么是那时"。照搬会得到一篇四平八稳的综述。
  - 视角来自"已有的相近文章"，天然带事后叙事。我们要的是**当时**各阵营的视角，得改造（见 8.1）。
  - 它没有独立的引用校验步骤。
  - STORM 论文里提到的局限（来源偏见、把不相关的事实硬联系起来）本次没有搜到原文确认（**M**）。
- **现状（2026）**：仓库 `stanford-oval/storm` 仍在；斯坦福 CS224V 2026 年的课件称使用量在 2026-09 超过 100 万。星数没有查到。
- **来源**：[GitHub](https://github.com/stanford-oval/storm) · [Co-STORM 论文](https://arxiv.org/abs/2408.15232) · [CS224V 2026 课件](https://web.stanford.edu/class/cs224v/lectures_2026/I-DeepResearch.pdf)
- **核实**：方法 S1；使用量 S1（单一来源）。

### 4.3 Anthropic：多 agent 研究系统（Claude 的 Research 功能）

- **是什么**：Anthropic 在工程博客里公开的 Research 功能架构。
- **SOTA 在哪里**：
  - **编排者–工作者**：主 agent 定计划，并行派出子 agent，每个子 agent 有自己的上下文。
  - **委派要写四样东西**：目标、输出格式、工具和来源的使用指引、任务边界。早期指令含糊时，子 agent 会重复做同样的搜索。
  - **按问题复杂度定投入规模**的明确规则，防止简单问题上过度投入。
  - **独立的 CitationAgent**：研究循环结束后，把所有材料和报告交给它，由它确定每条引用的具体位置。
  - 来源质量：早期 agent 偏爱 SEO 内容农场，靠在提示词里加来源质量的启发式规则修正（Simon Willison 的转述）。
  - 成本：多 agent 系统的 token 用量约为普通对话的 **15 倍**；内部评测上比单 agent 高 90.2%。结论是只在任务价值够高时才用。
- **我们具体借鉴什么**：
  1. 溯源调研用同样的结构：一个编排者，按栏目或按视角派 3–5 个子 agent 并行，最后一步是独立的引用核对。
  2. 委派模板（四要素）写进 `prompts/`。
  3. **成本估算要修正**：系统设计 6.3 节对溯源卡的估计是 0.5–1M 输入 token。如果采用多 agent，这个数很可能偏低，要先实测（见 9.4）。
  4. 来源质量规则直接复用我们已有的信息源分级和口味画像，作为子 agent 的输入。
- **不适合照搬**：它是为通用问答设计的，没有"一手材料优先""事后叙事自检"这类我们特有的要求。
- **现状（2026）**：博客文章是 2025-06 的。没有搜到 2026 年关于 Research 功能当前形态的一手说明。搜索结果提到 Claude Code 有一个内置的 `/deep-research` 工作流，是否适合直接用来跑溯源，没有核实。
- **来源**：[工程博客](https://www.anthropic.com/engineering/multi-agent-research-system) · [Simon Willison 的笔记](https://simonwillison.net/2025/Jun/14/multi-agent-research-system/)
- **核实**：架构和数字 S1；2026 年现状 **M**。

### 4.4 Anthropic 的引用机制（搜索结果块）

- **是什么**：Claude 接口里的 `search_result` 内容块和引用功能。
- **SOTA 在哪里**：把检索结果以结构化块传入（来源、标题、内容），开启引用后模型自动标注，每条引用带 `cited_text`、来源和块索引。来源可以是 URL，也可以是内部标识（文档举的例子是 `kb://article-1234`）。
- **我们具体借鉴什么**：
  1. "问知识库"（F11）把知识库对象当作 `search_result` 块传入，来源写对象 ID，这样回答里的 `[id]` 引用由接口机制产生，而不是靠提示词要求。
  2. 溯源调研里，子 agent 抓回的原文同样以这种块传给写作步骤，引句就有了机器可校验的出处。
- **不适合照搬**：文档摘要里**没有看到"引用指针保证有效"的明确承诺**，所以仍然需要我们自己的字符串校验。在 Claude Code 定时任务里能不能用这个机制，没有核实。
- **现状（2026）**：文档在线。
- **来源**：[搜索结果块文档](https://platform.claude.com/docs/en/build-with-claude/search-results)
- **核实**：S1。

### 4.5 OpenAI Deep Research

- **是什么**：ChatGPT 里的深度研究功能。
- **SOTA 在哪里 / 现状（2026）**：2026-02 升级到 GPT-5.2，增加了连接应用、**限定搜索特定网站**、实时进度、中途打断并补充新来源、全屏报告。接口侧，据第三方站点称专用的 `o3-deep-research` 和 `o4-mini-deep-research` 已在 2026-07-23 下线，深度研究变成"通用推理模型 + 网页搜索工具 + 高推理档位 + 后台模式"的一种调用方式。
- **我们具体借鉴什么**：
  1. **限定来源范围**：溯源调研的第一轮只在一手来源域名里搜（arXiv、作者主页、官方博客、代码仓库），第二轮才放开。这把"一手材料优先"从提示词要求变成了硬约束。
  2. "中途补充来源"对应我们的交互式溯源：你可以在调研进行中丢一个链接进去。
  3. 行业趋势：专用的深度研究模型在消失，变成通用模型的一种用法。这支持我们"用 Fable 自己搭流程"而不是依赖某个封装产品。
- **不适合照搬**：开始前先反问澄清问题的做法是印象（**M**）；对我们来说对象和 9 个栏目是固定的，不太需要。
- **来源**：[The Decoder](https://the-decoder.com/openais-deep-research-now-runs-on-gpt-5-2-and-lets-users-search-specific-websites/) · [OpenAI 的帖子](https://x.com/OpenAI/status/2021299935678026168) · [接口下线说明（第三方）](https://hyperresearch.ai/alternatives/openai-deep-research-api)
- **核实**：2 月的升级 S1/S2；接口下线只有第三方来源，S2。

### 4.6 Google Gemini Deep Research

- **是什么**：Gemini 接口里的深度研究 agent。
- **SOTA 在哪里**：
  - **协作式计划**：先出计划，用户可以在后续交互里修改，批准后再执行。
  - 两个档位：Deep Research（偏速度）和 Deep Research Max（偏全面，面向自动化的上下文收集与综合）。
  - 只能通过 Interactions API 调用，必须后台执行，轮询或流式取结果。
- **我们具体借鉴什么**：**先出计划、人批准后再跑**。溯源卡一张要花 5–10 美元以上，在"检索计划"之后加一个可选的人工确认点（看一眼视角和问题清单，花一分钟），比跑完再发现方向不对便宜得多。交互式触发时启用，定时任务里跳过。
- **不适合照搬**：DeepTRACE 的一份摘要里提到 Gemini 深度研究的引用准确率只有 40.3%（各来源数字不一致），不宜把它的产出直接当证据。
- **现状（2026）**：模型标识是 `deep-research-preview-04-2026` 和 `deep-research-max-preview-04-2026`，仍是预览版。
- **来源**：[Gemini API 文档](https://ai.google.dev/gemini-api/docs/deep-research) · [Phil Schmid 的说明](https://www.philschmid.de/deep-research-update)
- **核实**：S1。

### 4.7 Perplexity Deep Research 与 DRACO

- **是什么**：Perplexity 的深度研究，以及它和哈佛合作发布的基准 DRACO（2026-02）。
- **SOTA 在哪里**：DRACO 的评分方式值得看：每个任务有专门的评分细则，平均 39.3 条标准，其中 20.5 条是事实准确性；分数是 5 次评审运行的均值。Perplexity 自家系统（Opus 4.6）得 70.5%，Gemini Deep Research 59.0%。同一个底座模型（Opus 4.6 加网页搜索和代码执行）裸跑只有 59.8%。
- **我们具体借鉴什么**：
  1. **按任务写评分细则**。溯源卡的 9 个栏目天然可以写成一份细则（见 8.5）。
  2. 评审跑多次取均值，单次 LLM 评审的方差不小。
  3. "同一个模型，编排带来约 10 分差距"这个量级，可以作为我们该不该在流程上花功夫的参考。
- **不适合照搬**：这是厂商自办的基准，任务取自自家产品的真实任务，自家第一。一份独立复测得到的分数低得多（10 个任务里的 8 个上平均 57.8），方法不同，不能直接比。
- **来源**：[DRACO 论文](https://arxiv.org/pdf/2602.11685) · [独立复测](https://hyperresearch.ai/benchmarks/draco)
- **核实**：S1（论文摘要）；独立复测 S2。

### 4.8 开源实现

| 项目 | 架构 | 可借鉴 | 核实 |
|---|---|---|---|
| **GPT Researcher** | 规划者加执行者；一个"主编"协调多个研究员子 agent。一篇日文对比文章把它归为**固定流水线**：生成子问题，并行搜索，计划定了就不再改 | 便宜（一次几美分到几美元）、可预测。适合"主题深挖"里的常规扫描 | S2。星数约 28.9k（2026-08 的第三方数字）；许可证在 MIT 和 Apache-2.0 之间说法不一 |
| **LangChain Open Deep Research** | 监督者–工作者图；监督者看完结果后**决定要不要追加搜索** | "看完再决定是否追加"是和固定流水线的关键差别，溯源调研需要这个 | S1 / S2。约 12.5k 星 |
| **Tongyi DeepResearch**（阿里） | 30.5B 的开放权重模型，专门为长程信息检索训练；有 ReAct 模式和基于 IterResearch 的 Heavy 模式。同系列的 WebWeaver 用**动态大纲**组织网页证据 | 动态大纲的思路和 Co-STORM 的思维导图相通：边检索边改结构，而不是先定死大纲 | S1。成绩是作者自报；WebWeaver 只搜到标题 |

来源：[GPT Researcher](https://github.com/assafelovic/gpt-researcher) · [Open Deep Research](https://github.com/langchain-ai/open_deep_research) · [LangChain 博客](https://www.langchain.com/blog/open-deep-research) · [四个开源实现的设计模式对比（日文）](https://zenn.dev/acompany/articles/c7c9df1244ad05) · [2026 年开源深度研究指南](https://www.digitalapplied.com/blog/open-source-deep-research-agents-2026-guide) · [Tongyi DeepResearch](https://github.com/Alibaba-nlp/DeepResearch)

**结论**：不建议引入其中任何一个作为依赖。它们解决的是"没有强模型和 agent 运行时的时候怎么搭"，而我们已经有 Fable 加 Claude Code 的子 agent。值得拿的是设计模式：视角提问、看完再决定是否追加、动态大纲、独立引用核对。

Hugging Face smolagents 的 open deep research、Google 的 TTD-DR 本次都没有搜到结果（**M**）。

### 4.9 深度研究的评测基准

| 基准 | 测什么 | 怎么评 | 2026 年状态 | 对我们有没有用 |
|---|---|---|---|---|
| **BrowseComp**（OpenAI） | 很难搜到的短答案事实 | 对答案 | 接近饱和：多个聚合榜显示头部模型在 90% 上下，前几名相差不到 0.4 分。各榜设置不同，不可比 | 低。作者自己也说，短答案成绩和开放式问题的关系不清楚 |
| **BrowseComp-Plus**（ACL 2026） | 同上，但用固定的、人工核过的语料 | 可复现 | 已发表 | 方法上有用：**固定语料才能做可复现的比较** |
| **DeepResearch Bench** / II | 博士水平的研究任务，长报告 | RACE（报告质量，LLM 评审，称与人评高度线性相关）加引用相关指标 | 榜首在 55–57 分区间，不同评审模型下名次不同；多个厂商各自宣称第一 | 中。分数依赖评审模型，跨评审不可比 |
| **DRACO**（Perplexity + 哈佛） | 跨领域的准确、完整、客观 | 每任务一份评分细则，评审 5 次取均值 | 2026-02 发布，数据集在 Hugging Face | 中。评分细则的做法值得抄 |
| **DeepTRACE** | 审计：引用准确率、无依据论断比例、一边倒程度、过度自信 | 论断级别的证据矩阵 | ICLR 2026 | **高**。它的指标可以直接做成我们的 PR 自检项 |
| **AstaBench / ScholarQA-CS2** | 科研 agent，含长篇文献综述 | 质量加成本 | 活跃 | 中。成本一并报告的做法值得抄 |

来源：[BrowseComp](https://openai.com/index/browsecomp/) · [BrowseComp-Plus](https://aclanthology.org/2026.acl-long.1023/) · [DeepResearch Bench](https://arxiv.org/pdf/2506.11763) · [DRACO](https://arxiv.org/pdf/2602.11685) · [DeepTRACE](https://arxiv.org/html/2509.04499)

核实：基准存在与方法 S1；名次和分数 S2，多个来源互相矛盾，**不要引用具体名次**。Mind2Web 2、LiveResearchBench、ResearchRubrics、DeepResearchGym 没有搜到结果（**M**）。

一个总的判断：公开基准里**没有一个测"历史溯源"这类任务**（回答"为什么是那时"，区分当时的材料和事后的回顾）。我们得自己做一个小的评测集（见 8.5）。

---

## 5. AI 资讯产品与策展

### 5.1 Techmeme

- **是什么**：科技新闻聚合，2005 年起；2008 年开始引入人工编辑。
- **SOTA 在哪里**：算法按重要性排序，因素包括**指向这篇报道的链接数**和时效；人工编辑改写标题、审核投稿；同一事件的后续报道和讨论挂在主报道下面。
- **我们具体借鉴什么**：
  1. 版式：日报每条 = 一条主来源（尽量一手）+ 下面折叠的"其他报道和讨论"，而不是把同一件事列成多条。
  2. "谁在引用它"作为重要性输入：一条信号被我们启用的其他源引用的次数。
  3. 每周查漏的外部榜单之一（它有 AI 相关的专题页，订阅方式没有核实）。
- **不适合照搬**：全职人工编辑我们没有。它衡量的是"科技圈在谈什么"，偏新闻和商业。
- **现状（2026）**：搜到的方法说明都是 2008–2015 年的旧资料，聚类的具体做法没有公开来源。
- **来源**：[关于页](https://www.techmeme.com/about) · [Wikipedia](https://en.wikipedia.org/wiki/Techmeme) · [十周年回顾](https://news.techmeme.com/150911/10-years)
- **核实**：S1 / S2，资料偏旧。

### 5.2 Feedly（Leo / Feedly AI）

- **是什么**：RSS 阅读器，带 AI 去重、聚类和静音规则。
- **SOTA 在哪里**：文档里把两件事分得很清楚：
  - **去重**：内容相同或非常相似的文章（转载、通稿）。看正文内容，不只看网址；默认开启；**不在同一个来源内部去重**。
  - **聚类**：把报道**同一事件但角度可能不同**的文章归到一起。
  - 另有静音过滤器，用自然语言描述不想看的主题。
- **我们具体借鉴什么**：这个两层区分直接用（见 9.1）。去重后丢弃副本；聚类后**保留**成员，并记录来源数。
- **不适合照搬**：产品本身是付费 SaaS，数据不在我们的 Git 仓库里，和"Markdown + Git 是唯一事实源"冲突。
- **现状（2026）**：在运营。
- **来源**：[去重说明](https://docs.feedly.com/article/218-how-does-deduplication-work) · [工程博客：聚类延迟](https://feedly.com/engineering/posts/reducing-clustering-latency) · [静音过滤器](https://feedly.com/new-features/posts/feedly-ai-and-mute-filters)
- **核实**：S1。

### 5.3 Kagi News

- **是什么**：Kagi 的每日新闻摘要产品，核心代码和文档公开（Kite）。
- **SOTA 在哪里**：
  - 只读公开的 RSS，不抓网页。
  - 按语义相似度聚类，把多家对同一事件的独立报道合成**一个故事对象**；每个故事记录有多少个**不同的出版方域名**参与。
  - **每天只发一次**（UTC 中午前后）。刻意不做信息流。
- **我们具体借鉴什么**：
  1. "故事对象 + 不同出版方域名数"的数据结构。
  2. 每天一次的节奏和我们的非目标（不追求小时级）一致，可以当作这个选择的旁证。
- **不适合照搬**：通用新闻，不是 AI 专门的；"不同域名数"不等于"独立来源数"（十家媒体转述同一篇通稿仍然只有一个源头），我们要再追一步到一手来源。
- **现状（2026）**：在运营。
- **来源**：[Kagi 博客](https://blog.kagi.com/kagi-news) · [Kite 文档：新闻模型](https://mintlify.wiki/kagisearch/kite-public/concepts/news-model) · [Nieman Lab 报道](https://www.niemanlab.org/2025/10/kagi-news-is-an-ai-powered-app-for-keeping-up-with-the-world/)
- **核实**：S1 / S2。

### 5.4 AINews（smol.ai，现属 Latent Space）

- **是什么**：swyx 做的 AI 每日综述，汇总 AI 相关的 Discord、Reddit 和 X 上的讨论。
- **SOTA 在哪里**：
  - **每期公开输入规模**。例如 2025-02 的一期写明检查了 7 个 subreddit、433 个 X 账号、29 个 Discord（211 个频道、6,423 条消息）。
  - 覆盖的是 RSS 够不着的地方（Discord 和 X），这正是我们的非目标所放弃的部分。
  - 2026 年并入 Latent Space，有可搜索的存档和结构化摘要；Latent Space 另外有一个按实体组织的 wiki（每页有来源计数、简介、结构化字段、带日期的时间线）。
- **我们具体借鉴什么**：
  1. 订阅它，把它当作"X 和 Discord 的代理"，而不是自己去监控（清单里有 `latent-space`，建议确认是否包含 AINews 的订阅地址）。
  2. 日报开头加一行覆盖声明："今天处理了 N 个源、M 条信号、聚成 K 个事件，其中 J 条进入日报"。成本很低，对建立信任和发现采集故障都有用。
  3. Latent Space wiki 的实体页结构（来源计数 + 带日期的时间线）和我们的实体页很像，可以对照着看。
- **不适合照搬**：它是社区讨论的摘要，属于三级线索源，不能当证据；去重和排序的内部做法没有公开资料。
- **现状（2026）**：活跃。
- **来源**：[news.smol.ai](https://news.smol.ai) · [Latent Space wiki 的 AINews 条目](https://latent.space/wiki/ainews-3db8768a/) · [旧存档](https://buttondown.com/ainews)
- **核实**：S1（自述）；内部管道 **M**；Latent Space wiki 怎么建的没有搜到。

### 5.5 开源的"AI 新闻聚合"项目里反复出现的模式

搜到的都是个人项目，单个不值得引用，但做法高度一致，可以当作这类管道的"常识基线"：

| 环节 | 通行做法 | 细节 |
|---|---|---|
| 向量 | 小型句向量模型（多数用 all-MiniLM-L6-v2） | 更大的模型聚类更好，推理成本约 3 倍 |
| 去重 | 同源内用 SimHash 抓近似重复；跨源用余弦相似度 | 阈值靠实测调。有项目因为漏掉一对相似度 0.7427 的通稿，把阈值从 0.75 调到 0.72 |
| 聚类 | 只和**最近时间窗口内**的故事质心比较，不和全部历史比 | 理由：同一事件的报道在几小时到几天内到齐 |
| 排序 | 两段式：向量粗筛，再用 LLM 精排；公式做成配置 | 输入信号：来源质量、新鲜度、来源数 |
| 运行 | GitHub Actions 定时，邮件或 Telegram 推送 | 和我们的架构一致 |

来源：[AI_NEWS_DESK](https://github.com/Rithwik007/AI_NEWS_DESK) · [ai-news-aggregator](https://github.com/Santosh-S321/ai-news-aggregator) · [IMPACT](https://github.com/RetryRain/IMPACT)

核实：S2（仓库说明的摘要）。"95% 去重准确率"之类的自报数字不可信，没有采用。

**对我们的含义**：聚类这一步用向量加阈值就够了，属于"确定性脚本"，不需要 LLM。但这要求采集器里跑一个向量模型，是现有设计里没有的组件（见 9.1 的两个方案）。

---

## 6. 个人或小团队的"研究雷达"实践

### 6.1 Karpathy 的 LLM Wiki 模式（2026-04）

- **是什么**：Karpathy 在 2026-04 发的一份 gist，描述让 LLM agent 从原始资料构建并维护一个 Markdown 维基，而不是每次提问都去检索原文。
- **SOTA 在哪里**：
  - 三层：**不可变的原始资料**、LLM 写的维基、一个 schema 文件（通常就是 `CLAUDE.md` 或 `AGENTS.md`）。
  - 三个操作：`ingest`（摄入新资料，创建或更新页面）、`query`、**`lint`**（定期让 LLM 给维基做体检）。二手指南里列的检查项：页面之间的矛盾、没有入链的孤儿页、缺失的概念、被新资料取代的过期论断。
  - 日志用固定的标题前缀，方便用 unix 工具解析。
  - 已有一批实现：Obsidian 插件、无界面的 CLI、给 Claude Code / Cursor / Codex 的技能包。
- **我们具体借鉴什么**：
  1. **我们的架构基本就是这个模式**（信号 = 原始层，知识对象 = 维基，`CLAUDE.md` = schema），这是对 A4 假设（Markdown + Git）的一个有力旁证。
  2. 缺的是 `lint`。现有的"防退化"只有新鲜度衰减，没有**跨页矛盾检查**和**孤儿页检查**。建议加成月度作业（见 9.5）。
  3. "原始层不可变"要明确写成规则：信号文件入库后，AI 只能改它的状态字段，不能改正文。
  4. 有的实现对删除很谨慎：来源被移除时，页面通常是修订而不是删除，删除必须经过审核。和我们的 PR 审核一致。
- **不适合照搬**：gist 是个人使用的模式，没有来源分级、事实与观点分离、人工审定这些，我们在这几点上更严格。多个第三方实现写明 lint 还没做，所以没有现成的可以抄。
- **现状（2026）**：很热，衍生工具多。
- **来源**：[Karpathy 的 gist](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f) · [knowledgework.ai 的解读](https://knowledgework.ai/guides/llm-wiki) · [Obsidian 插件](https://community.obsidian.md/plugins/karpathywiki)
- **核实**：gist 存在 S1；细节多来自二手指南 S2。

### 6.2 Simon Willison 的链接博客和 TIL

- **是什么**：长期公开运营的个人研究笔记体系。清单里已有 `simon-willison` 作为信息源，这里看的是他的**方法**。
- **SOTA 在哪里**：
  - 链接博客的规则：每条链接都要**加一点自己的东西**，并且"证明我读过"。到 2024-12 已发 7,607 条。
  - TIL 的门槛很低："我刚才是不是学到了点什么？"，存在一个 GitHub 仓库里，相当于公开的笔记本。
  - 2026-02 把 TIL、发布、工具、研究等不同类型的内容汇到同一个博客里。
- **我们具体借鉴什么**：
  1. "加一点自己的东西"对应日报每条的"为什么重要"。可以定一条更硬的规则：**为什么重要这句话不能是原文的转述**，必须指向某条论点、某个开放问题或某张溯源卡，否则这条就不该进日报。这和 04 文档里信号的定义是一致的。
  2. 手动投递时允许附一句你自己的话，作为最高优先级的分诊输入。
- **不适合照搬**：他是公开写作，靠读者反馈纠错；我们是私有库，没有这层校验。
- **来源**：[我的链接博客做法](https://simonwillison.net/2024/Dec/22/link-blog/) · [一年的 TIL](https://simonwillison.net/2021/May/2/one-year-of-tils) · [2026-02 的更新](https://simonwillison.net/2026/Feb/20/beats/)
- **核实**：S1。

### 6.3 Gwern 的页面元数据

- **是什么**：gwern.net 每篇长文头部的元数据块。
- **SOTA 在哪里**：每页有**完成状态**（notes / in progress / finished）、**认知状态**（作者对内容有多确信，用词取自 Kesselman 估计用语表，如 highly likely、certain）和**重要性**评级。这个约定被其他个人站点沿用。
- **我们具体借鉴什么**：我们的 `status` 只表达"流程状态"（draft / reviewed / stale），没有表达"这页内容有多可靠"。溯源卡有 `evidence_quality`，但综述和实体页没有。建议给综述和溯源卡加一个统一的 `confidence` 字段，用一组固定用语（见 9.3）。
- **不适合照搬**：他的写作风格是简练、陈述式、不加限定语，把不确定性集中放在头部元数据里。我们要求逐句分开事实、解读、推测，粒度更细，两者不冲突。
- **来源**：[gwern.net/about](https://gwern.net/about) · [设计说明](https://gwern.net/design) · [风格指南](https://gwern.net/style-guide)
- **核实**：S1。

### 6.4 Thoughtworks 技术雷达

- **是什么**：Thoughtworks 每年两期的技术判断汇总。
- **SOTA 在哪里**：
  - 四个环：采纳、试验、评估、暂缓。每个环的门槛写得很具体，例如"试验"要求有生产环境的使用经验。
  - **只登记发生了移动的条目**：对某项技术的看法有显著变化才会出现在当期。
  - 流程：一线团队提名，约 20 人的顾问委员会按象限逐条讨论、投票，从大量提名里筛到约 100 条。官方强调**过程和产出一样有价值**。
  - 提供自建雷达的工具（Google 表格或自托管）。
- **我们具体借鉴什么**：
  1. 月度全景只写"和上月比哪里变了"，没变的不重写。04 文档里已有"全景差异"的提法，这是它的成熟先例。
  2. 给实体（尤其是 Harness 方向的框架、协议、工具）加一个**环位**字段，和方案的 `decision_type` 对齐。实体多了以后，一张雷达图比一堆实体页更容易读。
  3. 每个环位的升降都要有理由和日期，形成历史。
- **不适合照搬**：它靠大量咨询项目的一手使用经验做判断，我们没有；"采纳"这种强建议，个人知识库给不出同等的依据。
- **来源**：[雷达是怎么做出来的](https://www.thoughtworks.com/en-au/insights/blog/how-we-create-technology-radar) · [FAQ](https://www.thoughtworks.com/en-in/radar/faq) · [自建雷达播客](https://www.thoughtworks.com/en-in/insights/podcasts/technology-podcasts/build-your-own-radar-using-technology-radar-governance-tool)
- **核实**：S1。流程描述部分来自 2017 年的文章，可能有变化。

### 6.5 Interconnects 的 Artifacts Log

- **是什么**：Nathan Lambert 团队的开放模型月度盘点，以及后来的 Artifacts Hub 和采用看板。
- **SOTA 在哪里**：小团队如何持续追踪一个细分领域：每天监控 Hugging Face 上的新模型，**人工挑选**（"按我们判断的短期和长期影响"），每月一期编号的盘点，看板自动展示下载量和衍生模型数。
- **我们具体借鉴什么**：这是"前沿模型 → 开源格局"子主题的现成一手加工品，直接订阅（清单里已有 `interconnects`）。它的结构，即自动指标加人工挑选加固定周期的编号盘点，和我们的周报与月报是同一个思路。
- **不适合照搬**：无。
- **来源**：[Artifacts Log](https://www.interconnects.ai/t/artifacts-log)
- **核实**：S1 / S2。

### 6.6 本次没有搜到公开方法的

Jack Clark（Import AI）、Zvi 的周报流程、Andy Matuschak 的常青笔记原则、Astral Codex Ten 的年度预测校准，本次搜索都没有返回可用的结果。它们常被引用，但这里不写具体做法（**M**）。

---

## 7. 可以直接作为一手数据源或工具的

原则：比自己做更好的，就直接用。下表按"现在就能接"到"需要先确认"排序。

### 7.1 建议直接接入的数据源

| 数据源 | 填补哪个信号类型 | 获取方式 | 许可与条件 | 清单里有吗 | 接入前要确认 |
|---|---|---|---|---|---|
| **Epoch AI 模型数据库** | 能力、算力 | 每日更新的 CSV；`epochai` Python 客户端 | CC-BY，需署名 | 有（`epoch-ai`） | 本环境直连不通，要在 GitHub Actions 里验证 |
| **Epoch ECI 和基准中心** | 能力（跨基准可比） | 同上 | ECI 是 CC-BY；外部基准数据保留原许可 | 有 | 同上 |
| **Artificial Analysis 免费 API** | 能力、**成本**、速度 | 注册拿 key；模型列表、头部指数、输入输出价格 | 需署名；明细要 Pro | 有（`artificial-analysis`） | 入库时带方法论版本号 |
| **METR 时间跨度** | 能力（自主性） | 博客，季度更新 | — | 有（`metr`） | 是否有机器可读的数据文件 |
| **Ramp AI Index（经 FRED）** | **采用**（企业） | FRED 时间序列 | 需注明 Ramp 为来源 | **没有** | 序列代码 `RAMPAIALL`；月度 |
| **OpenRouter 排行和数据集接口** | **采用**（开发者）、份额 | JSON 接口 | 条款未核实 | **没有** | 接口是否需要 key、限流 |
| **Hugging Face Daily Papers** | 方法（论文发现） | `huggingface.co/api/daily_papers`（非官方文档确认） | — | 有（`hf-daily-papers`） | 接口稳定性 |
| **HAL** | 能力（agent，带成本） | 网站 | — | **没有** | 有没有订阅或数据下载 |
| **Semantic Scholar API** | 溯源的引用骨架 | REST；有 key 限流更高 | 需署名 | **没有**（它是工具，不是订阅源） | `isInfluential` 和引用上下文字段现在是否可用 |
| **OpenAlex** | 同上，备选 | 2026-02 起必须带 key，按用量计费，每个账号每天 1 美元免费额度；快照批量下载免费 | 数据免费 | **没有** | 免费额度够不够溯源用（按 ID 查单篇几乎不花钱） |

这张表的一个直接效果：sources-review 指出"采用"和"成本"两类信号缺一手数据，Ramp、OpenRouter、Artificial Analysis 三个加起来基本补上了**前沿模型和 Harness** 两个方向。世界模型和具身的缺口（那份报告的缺口一和缺口三）**这次调研没有找到任何可以填补的东西**。

### 7.2 建议作为"查漏"对照的外部榜单

04 文档的周管道里有"对比外部本周精选榜单"，但没有说对比哪些。建议：

| 榜单 | 覆盖 | 性质 |
|---|---|---|
| Hugging Face Trending Papers | 论文 | 社区点赞 |
| alphaXiv 热门 | 论文 | 社区阅读 |
| AINews 每日头条 | 社区讨论（X、Discord、Reddit） | 编辑加 AI |
| Techmeme 的 AI 相关头条 | 新闻、商业 | 算法加人工 |
| Interconnects Artifacts Log | 开放模型 | 人工挑选，月度 |

查漏的口径要定清楚：外部榜单上有、我们没推送的，不自动算漏报。只有你事后认定"这条应该推"才算，这样 G1 的漏报率才有意义。

### 7.3 建议作为工具参考、但不引入依赖的

STORM、GPT Researcher、Open Deep Research、PaperQA2：拿设计模式，不拿代码。理由见 4.8。

### 7.4 不建议用作证据的

- Arena 的名次（利益冲突，见 3.1）。
- 各家深度研究产品的直接输出（引用准确率 40–80%，见 4.1）。可以用来**找线索**，然后回到原文核实，等同于三级源。
- scite 的立场标签（准确率不足，见 2.7）。
- 任何聚合站上的基准名次（互相矛盾，见 4.9）。

---

## 8. 溯源卡和深度调研流程可以借鉴的具体做法

对照系统设计 5.4 的流程图（A 到 J 十步），逐项列出可以加的东西。

### 8.1 检索计划（C 步）：从"按栏目提问"改为"按视角提问"

现在的 C 步是"列出要回答的 9 个栏目的问题"。这会得到正确但平淡的问题。借鉴 STORM 后改成三小步：

1. **发现视角**。STORM 是从相近主题的现有文章里归纳视角；我们改成**当时的**视角，固定一组再加上按对象动态补充的：
   - 提出者（他们认为自己在解决什么）
   - 当时的主流路线（他们为什么不这么做）
   - 当时的批评者或竞争路线
   - 工程落地者（什么让它变得可行：算力、数据、工具）
   - 后来的继承者（他们从中拿走了什么，丢掉了什么）
   - 事后的史家（回顾文章怎么讲这个故事，这是要提防的那一个）
2. **每个视角对 9 个栏目提问**，形成"视角 × 栏目"的问题矩阵。不是每格都要填，但空格要是有意的。
3. **主持人回合**（借鉴 Co-STORM）：第一轮检索后，把"**抓回来但没被任何问题用到的材料**"交给一个步骤，让它提出新问题。这是发现"当时还有一条没人记得的失败路线"的主要途径。

### 8.2 一手材料（D 步）：先拉引用骨架，再限定域名搜索

在网页搜索之前加两个确定性的动作：

1. **引用骨架**（对象是论文或有核心论文时）：用 Semantic Scholar 接口取目标论文的参考文献和被引，筛出有影响的引用。参考文献一侧是"前人的尝试"的候选，被引一侧是"后来的演化"的候选。共被引高但互不引用的，是"竞争路线"的候选。这给后面的 LLM 调研一张有据可查的地图，而不是让它凭印象列前人。
2. **限定域名的第一轮搜索**（借鉴 OpenAI 的站点限定）：第一轮只允许一手来源域名；第二轮才放开到二手。调研日志里分开记两轮各找到了什么。

对于非论文对象（协议、框架、产品），引用骨架换成：仓库的首次提交和早期 issue、最早的公告、设计文档的修订历史。

### 8.3 交叉验证（F 步）：从"至少两个来源"升级为论断台账

现在的规则是"每个关键论断至少 2 个来源，或标注单一来源"。问题在于，两个来源如果都转述同一篇回顾文章，其实只有一个来源。升级为一张**论断台账**，作为调研日志 `ops/runs/<run-id>.md` 的固定部分：

| 字段 | 说明 |
|---|---|
| 论断 | 一句可检验的陈述 |
| 引句 | 来源原文里的原话 |
| 来源 | URL 或信号 ID |
| 来源日期 | 用来区分当时的材料和事后的回顾 |
| 来源类型 | 当时的一手 / 事后的一手（当事人回忆）/ 二手 |
| 独立性 | 这个来源的信息最终来自哪里；两个来源同根就只算一个 |
| 立场 | 支持 / 反驳 / 仅提及（借鉴 scite） |
| 校验 | 引句是否在抓取的原文里逐字匹配到（脚本判定） |

然后有三个**不靠 LLM 的硬校验**（放进 `tools/validate`）：

1. 每个 URL 能打开（针对 3–13% 的编造链接）。
2. 每条引句能在抓取的原文里匹配到（针对"引句只有 46% 一致"）。
3. 标为"当时的一手"的来源，日期落在卡片的 `era` 范围内。

`evidence_quality`（primary-heavy / mixed / retrospective-heavy）从台账里**算出来**，而不是让模型自己填。

### 8.4 自检（I 步）：独立的核对者，加两项新检查

1. **换一个上下文来核对**（借鉴 CitationAgent 和 EMNLP 2026 的发现）。起草者自检容易漏，而且强模型的主要错误恰好发生在汇总时把引用挂错。核对者只拿到卡片正文和台账，逐句检查"这句话的引用，引句是否真的支持它"。
2. **一边倒检查**（借鉴 DeepTRACE）："当时的争议"栏目里，正反双方是否各有至少一个**当时的**来源。只有一方的，标注"未找到当时的反方材料"，而不是把争议写没了。
3. **反驳搜索**（借鉴 ContraCrow）：对卡片里 3–5 条最关键的论断，各做一次专门找反驳的搜索。找到的写进争议栏目；找不到的在日志里记"已搜索反驳，未见"。

现有的三项自检（事后叙事、失败路线、日期）保留。

### 8.5 评测：给溯源卡做一份评分细则和一个小的金标集

公开基准里没有测历史溯源的（见 4.9），所以自己做，规模要小：

- **评分细则**（借鉴 DRACO）：每个栏目 3–5 条可判定的标准，全卡 30–40 条。例如"为什么是那时"栏目：是否列出至少两个使能条件；每个条件是否有当时的来源；是否说明了为什么更早不行。
- **金标集**：M1 的 3 张样板溯源卡由你精修后冻结，作为基准。以后改提示词或流程，先在这 3 张上重跑，对比细则得分、引用准确率、成本。
- **一并报告成本**（借鉴 AstaBench 和 HAL）：每次运行记 token 数、搜索次数、耗时。
- **评审跑多次**：LLM 评审至少跑 3 次取均值。

### 8.6 谱系关系（H 步）

1. 每条 `lineage_links` 增加依据（见 9.3 的字段），没有依据的边不进谱系图。
2. 每条边附一句机制层面的差异（借鉴 Tree-of-Ideas）。
3. 边的来源分三种：作者自己说的（论文的相关工作部分明确写了）、引用图显示的（有影响的引用）、我们推断的。站点上用不同线型画。

### 8.7 流程顺序和人的介入点

- 交互式触发时，在检索计划之后加一个可选的确认点（借鉴 Gemini 的协作式计划）：给你看视角清单和问题矩阵，你可以删改或补一个链接。
- 编排方式（借鉴 Anthropic）：编排者加 3–5 个并行子 agent，每个子 agent 负责一个视角或一组栏目；委派时写清四样：目标、输出格式（就是论断台账的行）、来源指引（一手域名清单、信息源分级）、边界（不要越出自己的视角）。

---

## 9. 对现有设计的具体修改建议

按重要性排序。每条写明改哪个文档的哪一节。**这些只是建议，本次没有改动任何设计文档。**

### 9.1 在信号和事件之间加一层"故事聚类"，并记录独立来源数

- **改哪里**：系统设计 5.1（日管道）、3.3（信号字段）；04 文档 4.2（信息源后验打分）。
- **现状的问题**：
  - 去重只有 URL 哈希。同一件事的官方博客、论文、三篇媒体报道、两条 HN 讨论，会作为 7 条信号各自进分诊，各花一次 token，各打一次分。
  - 信息源后验分里的**独占率**和**领先度**两个指标，定义上就需要知道"哪些信号讲的是同一件事"。没有聚类层，这两个指标算不出来。
- **建议**：
  1. 信号增加 `cluster_id`；聚类结果是一个轻量对象，记录成员信号、最早出现时间、最早的源、不同来源数、**追溯到的一手来源**。
  2. 分诊以聚类为单位，每个聚类只调用一次 LLM，输入是一手来源的内容加其他成员的标题。这同时是降成本的手段：系统设计 6.3 估计每天 150 条信号进分诊，聚类后会明显减少。
  3. 区分两个数：不同出版方数（关注度）和独立来源数（可信度）。前者进重要性，后者进 `evidence_level`。
- **两个实现方案，需要你选**：
  - A：采集器里跑一个小型句向量模型做聚类。确定性、便宜，但给 GitHub Actions 加了一个模型依赖。
  - B：不引入向量，先用标题和实体的确定性规则粗聚，剩下的交给分诊时的 Fable 合并。简单，但更贵，也更不稳定。
  - 我倾向先用 B 跑通 M2，量上来后再换 A。

### 9.2 论点：立论时写判定标准，增加"部分命中"的定义和里程碑

- **改哪里**：系统设计 3.3（论点字段）、5.5（论点更新流程）；04 文档第 8 节（预测校准）。
- **现状的问题**：论点有 `would_change_my_mind` 和 `resolution`（含 `mixed`），但没有要求在立论时写清"到期时凭什么判真、判假、判部分"。State of AI 的复盘显示，"部分命中"通常来自措辞歧义；事后再定标准，就会不自觉地对自己宽松。
- **建议**：
  1. 新增必填字段 `resolution_criteria`：分别写判真、判假、判部分的条件，以及由哪个数据源来判（例如"以 METR 季度更新的数字为准"）。
  2. 新增可选字段 `milestones`：一组带日期和可量化指标的中间里程碑。季度复盘时算进度（借鉴 AI Futures 的做法），不用等到 `horizon`。
  3. 新增 `ops/scorecard.md`：累计战绩表，按置信度分桶（例如 0.5–0.6、0.6–0.7 等）列出命中数、部分数、未中数。这就是"预测校准"闭环的数据载体。
  4. 判定时必须写一句判定说明，判为部分的要写"为什么是部分"。
  5. `evidence_for` 和 `evidence_against` 的每一项增加 `quote`（原句）和 `independence`（和已有证据是否同源）。

### 9.3 溯源流程和数据模型：论断台账、独立核对、带依据的谱系边

- **改哪里**：系统设计 5.4（溯源流程）、3.3（溯源卡字段）；功能列表里溯源相关的条目。
- **建议**（细节见第 8 节）：
  1. 流程图在 C 步前后加"视角发现"和"主持人回合"；D 步前加"引用骨架"；I 步改为"独立核对者"并加一边倒检查和反驳搜索。
  2. 调研日志的固定格式里加**论断台账**；`tools/validate` 加三项硬校验（链接存活、引句匹配、日期落在时间跨度内）。
  3. `lineage_links` 每条边扩展为：

     ```yaml
     lineage_links:
       - rel: derives_from
         target: concept/attention-nmt
         basis: author_stated        # author_stated | citation_graph | inferred
         evidence: sig-... 或 URL
         quote: "原文里说明这层关系的一句话"
         delta: 前者怎么做，后者改了什么（一句话）
     ```

  4. `evidence_quality` 改为由台账计算得出。
  5. 综述和溯源卡增加统一的 `confidence` 字段，用固定的一组用语（借鉴 Gwern）。

### 9.4 模型策略：独立核对者、成本重估、测量数据不走 LLM

- **改哪里**：系统设计第 6 节。
- **建议**：
  1. **F13（PR 自检）不要作为"作业的最后一步"由同一个上下文完成**。对溯源卡（F6）和主题深挖（F7），核对者应该是一个独立的子 agent，只看产出和台账。仍然用 Fable，不涉及换模型。
  2. **F6 的成本估计需要实测后重估**。现在的估计是每张 0.5–1M 输入 token、5–10 美元。Anthropic 自己的数据是多 agent 研究约为普通对话的 15 倍 token。如果采纳第 8 节的做法（多视角、主持人回合、独立核对、反驳搜索），单张成本很可能超出现有估计。建议在 M1 做 3 张样板卡时把实际 token 数记下来，再定每月做几张。
  3. **6.1 清单里增加一行"不用 LLM"的任务**：测量数据采集（Epoch CSV、Artificial Analysis 接口、FRED、OpenRouter）。这些是结构化数字，脚本直接写入，不经过分诊。
  4. 6.2 的"网页工具"一条可以补充：溯源写作步骤尽量用带引用机制的输入方式（见 4.4），让引句有机器可校验的出处。这一条在 Claude Code 定时任务里是否可行，需要先确认。
  5. 这一节里关于 Fable 5.2 本身的说法（价格、档位、fallback、数据保留）本次调研没有涉及，没有意见。

### 9.5 其他较小的建议

| # | 建议 | 改哪里 | 依据 |
|---|---|---|---|
| a | 新增"测量"类数据的存放方式：`metrics/` 目录下按来源存时间序列快照，每条带 `methodology_version` 和采集日期；实体页引用它，而不是把数字抄进正文 | 系统设计 3.1、3.5 | METR 和 Artificial Analysis 都明确说跨版本不可比 |
| b | `sources.yaml` 的利益相关字段拆细：`funding`（钱从哪来）、`subject_relationship`（和被测对象的关系）、`methodology_public`（方法是否公开） | 04 文档 4.3；sources.yaml | 第 3.1 节的表 |
| c | 把"测量机构的独立测量"和"当事人自述"在一级源内部分开。两者现在都是"1 · 一手"，但证据效力不同 | 04 文档 4.1 | Epoch 自己就把厂商自报和独立测得分开存 |
| d | 月度增加 `lint` 作业：跨页矛盾、孤儿页、被新证据取代的论断、论点引用了已归档的事件 | 04 文档第 9 节；系统设计 5.2 | Karpathy 的 LLM Wiki |
| e | 明确"信号文件入库后正文不可变" | 系统设计 4.1；`CLAUDE.md` | 同上 |
| f | 分诊校准加主动学习：每周挑 5–10 条阈值附近的信号请你打分 | 04 文档第 8 节 | Scholar Inbox |
| g | 采集阶段的关键词预过滤，可以升级为在"有用"标记上训练的线性模型（TF-IDF + SVM） | 系统设计 5.1 | arxiv-sanity-lite。M3 以后有足够标记再做 |
| h | 日报开头加覆盖声明（处理了多少源、多少信号、多少聚类） | 功能列表的日报条目 | AINews |
| i | 日报每条的"为什么重要"必须指向一个知识库对象（论点、问题、溯源卡），否则不进日报 | 系统设计 5.3 | Simon Willison 的"加一点自己的东西"；04 文档对信号的定义 |
| j | 月度全景只写变化；实体增加环位字段（采纳 / 试验 / 评估 / 暂缓），和方案的 `decision_type` 对齐 | 04 文档第 7 节；系统设计 3.3 | Thoughtworks 技术雷达 |
| k | 第 7.1 节里清单没有的源，加入试用：Ramp AI Index、OpenRouter 数据、HAL | sources.yaml | 补"采用"和"成本"两类信号 |
| l | 日报和周报引用测量数字时的固定写法：数字 + 区间 + 方法论版本 + 一句"别的解释" | `prompts/` | METR 的写法 |

### 9.6 哪些现有设计得到了旁证，建议不动

- Markdown + Git 作为唯一事实源（Karpathy 的模式和它的一批实现）。
- 日级节奏，不做实时（Kagi News 的每天一次）。
- 人审才能进 `reviewed`（各家深度研究的引用准确率说明这一步省不得）。
- "榜单领先零点几分是噪声"（HAL 数据上的显著性分析）。
- 一手材料优先、公司博客默认当"声称"（Epoch 的做法）。
- 不自建向量库、M1–M3 用 grep（规模小时够用；但注意 9.1 的聚类方案 A 会引入一个向量模型，用途不同）。

---

## 10. 置信度低的部分

### 10.1 整体性的局限

- **没有打开任何一个原页面。** 所有结论来自搜索结果的摘要。摘要可能截断、混入旧缓存、把聚合站的话当成官方的话。
- **没有试用任何一个产品**，也没有跑任何一个开源项目。"SOTA 在哪里"是根据它们的自述和第三方描述判断的，不是实测对比。
- 搜索结果里有不少 2026 年下半年的内容（模型名、榜单名次、arXiv 编号）是我无法用已有知识交叉检验的，只能原样转述并标注。

### 10.2 具体哪些不可靠

| 内容 | 问题 |
|---|---|
| 所有榜单名次和分数（DeepResearch Bench、BrowseComp、DRACO、AstaBench） | 多个来源互相矛盾；评审模型不同；不少是厂商自己读的榜。只应该用"接近饱和""区间在多少之间"这种粗结论 |
| DeepTRACE 里各系统的具体引用准确率 | 不同版本和转述里数字不同。40–80% 的区间来自论文摘要，相对可靠 |
| METR 前沿模型的时间跨度点估计（约 40 小时、16 小时以上等） | 只见于二手来源和 Wikipedia，未在 METR 原文确认。翻倍时间的数字来自官方摘要，较可靠 |
| OpenAI 深度研究专用接口在 2026-07 下线 | 只有一个第三方站点这么说，该站点是卖替代品的 |
| Hugging Face `api/daily_papers` | 只在社区代码里见到，不是官方文档 |
| Semantic Scholar 的"有影响引用"判定方法、引用意图字段 | 两种说法并存；意图字段本次没搜到。**第 8.2 节的引用骨架依赖这些字段，接入前必须先验证** |
| scite 的准确率 | 是 2021 年的数据，经二手转述 |
| alphaXiv 的 Deep Research 模式、ResearchRabbit 2026-02 的大版本 | 单一来源，未能佐证 |
| Techmeme 的方法 | 资料是 2008–2015 年的 |
| AINews 的内部管道、Latent Space wiki 的构建方式 | 没有公开资料 |
| Claude 的 Research 功能在 2026 年的形态；Claude Code 的 `/deep-research` | 架构文章是 2025-06 的；现状没有搜到一手说明 |
| Elicit、Consensus 的 2026 年功能和融资 | 日期和数字来自第三方对比文章 |
| Arena 的 B 轮时间 | 来源之间对"何时完成"说法不一 |
| STORM 的星数和它论文里列的局限 | 没搜到 |
| METR 和 Anthropic 的关联质疑 | 只见于对社交媒体讨论的转述 |

### 10.3 完全没有搜到、只凭印象的（文中均已标 M）

OpenAI 深度研究的澄清提问环节；Semantic Scholar 引用意图分类的出处；主路径分析；Scholar Inbox、Zeta Alpha、Emergent Mind 的 2026 年状态；Undermind；Hugging Face smolagents 的 open deep research；Google 的 TTD-DR；Mind2Web 2、LiveResearchBench、ResearchRubrics、DeepResearchGym；Anthropic Economic Index；Jack Clark、Zvi、Andy Matuschak、Astral Codex Ten 的方法；Metaculus 上的 AI 预测问题；Vals AI 和 Scale SEAL 榜单；Particle 和 Ground News 的方法。

### 10.4 建议本身的不确定性

- **第 8 节的做法是把几个来源的做法拼在一起的设计，没有任何一处验证过它们合起来对溯源卡有效。** 特别是"当时的视角"这个改造，是我对 STORM 的引申，STORM 本身不是这么做的。应该在 M1 的 3 张样板卡上先试，用 8.5 的细则对比改之前和改之后。
- 9.1 的聚类方案 B（不用向量）能不能达到可用的聚类质量，没有依据，是猜测。
- 9.4 的成本重估只是方向性的判断。15 倍这个数是 Anthropic 对自家系统相对于普通对话的说法，不能直接套到我们的流程上。
- 第 7.1 节的数据源，本环境一个都没能直连。许可条款只看了摘要，**商用或再分发前要读原文**。知识库是私有的个人使用，风险较低，但以后分享给小团队（假设 A1）时要重新看。
- 世界模型和具身两个方向在这次调研里几乎没有收获。论文发现工具对它们同样适用，但格局测量（第 3 节）和采用数据（3.10）基本都是针对语言模型和 agent 的。sources-review 的缺口一和缺口三没有因为这次调研而缩小。
