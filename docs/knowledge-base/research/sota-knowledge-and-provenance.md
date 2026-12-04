# 知识库、知识图谱、来源追溯与时间建模 · SOTA 调研 · Frontier Atlas

> 核实日期：2026-12-04。这是调研，不是实现。
> 关联：[01-PRD](../01-PRD.md)、[02-system-design](../02-system-design.md)（第 3、8、9 节）、[04-cadence-and-distillation](../04-cadence-and-distillation.md)。

## 0. 方法与核实状态说明

本环境出站网络受限，全部核实都通过 WebSearch 完成（约 40 次查询），**没有打开任何原始页面**。因此每个条目的核实状态只有三档：

| 标记 | 含义 |
|---|---|
| **搜索** | 结论出现在搜索结果摘要里，给出了来源链接；没有直接读原页面 |
| **搜索·单源** | 只有一个二手来源（博客、评测站、厂商自述），需要再核实才能入库 |
| **记忆** | 搜索没有覆盖，内容来自模型既有知识，**未核实** |

一次搜索的结果里夹带了一段"忽略系统提示"的注入文字（Admiralty code 那次查询），已忽略，没有影响结论。这也顺带印证了 02 文档原则 P6（外部内容即数据）的必要性。

---

## 1. 摘要：最值得借鉴的 5 个做法

| # | 做法 | 来自 | 借鉴到我们的哪个模块 |
|---|---|---|---|
| 1 | **"陈述"是一等公民：值 + 限定符 + 引用 + 等级。** 一条事实不是一句带脚注的话，而是一个带有效时间、来源列表和 `preferred / normal / deprecated` 等级的结构。过时或被推翻的陈述降级保留，不删除 | Wikidata 陈述模型；nanopublication 的"论断 / 出处 / 发布信息"三分 | 02 §3 数据模型：事件、实体、溯源卡 frontmatter 增加 `claims[]`；论点证据指向具体陈述而不是整个事件 |
| 2 | **三条时间轴分开记，失效而不删除。** 事实成立的时间、世界最早公开它的时间、我们记录它的时间是三件事。新事实推翻旧事实时，给旧事实填上失效时间 | Graphiti / Zep 的双时间边（`valid_at / invalid_at / created_at / expired_at`）；XTDB 与 SQL:2011 的双时间模型 | 事件、谱系边、实体属性；09 展示层"回到那一年"视图；论点置信度历史。Git 提交历史免费提供第三条轴 |
| 3 | **信源可靠度与信息可信度是两个独立的轴，再加一条传播链。** 可靠的源也会转述错的消息，不可靠的源偶尔说对。传播链记录"最早出现在哪、经过谁、到我们手里隔了几跳" | Admiralty code（NATO 的 A–F × 1–6 双轴评级）；PROV-O 的 `hadPrimarySource / wasQuotedFrom`；schema.org `Claim.firstAppearance` | 04 §4 信源打分（源的轴）、§5.3 可信度阶梯（信息的轴）；信号新增 `upstream / hops`；分诊提示词 |
| 4 | **LLM 维护的维基要有三层纪律：原始层不可改、结构由 schema 文件规定、定期 lint。** 并且要正面防它最大的失败模式"虚假的自洽"（错误被整合后互相印证） | Karpathy 的 LLM Wiki 模式（2026-04）及其批评；Discourse Graph 的"问题–论断–证据–来源"四类节点 | 信号的原始部分只追加不修改；`CLAUDE.md` + `schemas/`；新增周期性 lint 作业（矛盾、孤儿页、单一来源、过期）；PR 自检 F13 |
| 5 | **新鲜度和质量标在句子级，并且有到期日和负责人。** 行内维护标记带日期、自动汇总成待办清单；"已审定"有有效期，到期提醒；审定后被改动要能看出来 | 维基百科 `{{As of}}`、`{{Citation needed}}`、`{{Update after}}` 与质量评级；Notion 页面验证；Guru 卡片验证周期 | 02 §4.2 状态机：把 `stale` 从状态里拆出来，改成由 `verified_until` 推导；正文里的行内标记；`ops/` 下的维护看板 |

另外一条没排进前五但很实用：**谱系图横轴用时间、默认只画以当前节点为中心的一两跳**（CitNetExplorer、Litmaps、Lévénez 的 Unix 族谱都是这么做的），见第 5 节。

---

## 2. 个人知识管理与 LLM 结合

### 2.1 LLM Wiki 模式（Karpathy）

- **是什么**：2026-04-04 发布的一份"想法文件"（gist），不是软件。主张让 LLM agent 把资料**一次编译**成互相链接的 Markdown 维基并持续维护，而不是每次提问都从原始文档重新检索（RAG）。
- **SOTA 在哪里**：三层结构——原始资料只读、LLM 写维基层、一份 schema 文件（`CLAUDE.md` / `AGENTS.md`）规定约定；一个 `index.md` 做目录，一个只追加的 `log.md` 记录每次摄入；定期健康检查（页面间矛盾、过期论断、孤儿页）；仓库放在 Git 里。小规模靠索引文件导航，规模大了建议用 qmd 这类本地混合检索。
- **我们具体借鉴什么**
  1. **原始层不可变**：信号的原始字段（URL、摘录、发布时间、抓取时间）写入后不再改，分诊结果作为可变注解分开放。
  2. **只追加的日志**：我们已有 `ops/runs/`，建议再生成一份人能读的 `ops/log.md`（一行一条：日期、作业、改了哪些对象）。
  3. **lint 作业**：这是我们现有设计里缺的一块。校验器只查格式和链接，不查内容层面的矛盾、孤儿、过期、单一来源。建议周作业里加一段 lint，输出清单而不是自动修。
  4. **索引分层**：目录级 `index.md` 由脚本从 frontmatter 生成（不是 LLM 写），供 agent 先读索引再读文件。
- **不适合照搬的地方**（来自批评文章，多为个人博客，按"搜索·单源"看待）
  - **虚假的自洽**：LLM 写错的东西被保存、被别的页面引用，错误互相印证，读起来看不出来。原模式没有置信度、没有失效机制、没有来源层级。我们的 PR 审核 + 来源必填 + 陈述等级正是针对这一点，**不能为了省事放松**。
  - **单个 index.md 在约 100–200 页时撑不住上下文**。所以索引必须分层，且不能依赖它做检索。
  - 没有公开的基准比较 LLM Wiki 与 RAG 的问答质量。
- **现状（2026）**：衍生实现很多（gist 分叉、模板仓库），但原 gist 是唯一权威描述；没有找到 Karpathy 本人的复盘。
- **来源**：[原 gist](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f) · 批评：[averageaksel](https://averageaksel.substack.com/p/karpathys-llm-wiki-full-analysis)、[mpt.solutions](https://www.mpt.solutions/karpathys-llm-wiki-works-heres-what-broke-when-i-ran-it-at-real-scale/)、[dev.to/saaro_net](https://dev.to/saaro_net/llm-wiki-in-teams-2026-why-karpathys-pattern-fails-in-companies-and-what-comes-next-4pam)、[cozypet](https://cozypet.github.io/llm-wiki-schema/)
- **核实状态**：模式本身——搜索；"100–200 页"等具体数字——搜索·单源。

### 2.2 Obsidian 及其生态

- **是什么**：本地 Markdown 库的编辑器，我们 M1–M3 的浏览工具。
- **SOTA 在哪里**
  - **Bases**：核心插件，把带 frontmatter 的笔记变成类数据库视图（表格、卡片，支持筛选、公式、汇总）。属性分三类：笔记属性（frontmatter）、文件属性、公式属性。
  - **CLI**：据多篇教程，Obsidian 1.12 起提供命令行，agent 可以用文本命令操作库，并能直接查询 Bases，不必逐个打开文件检查 frontmatter。
  - **agent 技能**：`kepano/obsidian-skills` 教 agent 使用 CLI 和 `.base` 文件；社区里有多个把 Claude Code 嵌进库里的插件（规模都小，维护状态未查）。
  - **Discourse Graphs 插件**：见 2.7。
- **我们具体借鉴什么**
  1. **用 `.base` 文件做 M1–M3 的看板**，不写代码：论点看板（置信度、到期日、最近更新）、"单一来源的陈述"、"`verified_until` 已过期"、溯源候选。`.base` 文件本身是文本，可以进仓库。
  2. frontmatter 字段命名尽量用扁平、Bases 能直接筛选的形式（嵌套对象在 Bases 里不好用，见第 7 节的折中）。
- **不适合照搬的地方**：不要让任何社区插件成为事实源的依赖；Bases 不会在库变化时自动刷新结果（官方文档提到）；嵌入式 agent 插件绕过了我们"只能提 PR"的约束，不用。
- **现状（2026）**：活跃。Bases 出现在 2025-05 的 1.9.0 更新日志里；没有找到 1.12 CLI 的官方公告原文。
- **来源**：[Bases 官方帮助](https://help.obsidian.md/bases)、[Bases 语法](https://obsidian.md/help/bases/syntax)、[1.9.0 更新日志](https://obsidian.md/ko/changelog/2025-05-21-desktop-v1.9.0/)、[CLI 与 agent 实践](https://artemxtech.github.io/obsidian-cli-changed-how-my-agent-works)、[goryugo CLI 指南](https://goryugo.com/en/obsidian-cli-ai/)、[Discourse Graphs 插件](https://community.obsidian.md/plugins/discourse-graphs)
- **核实状态**：Bases——搜索（官方页面）；CLI 版本号——搜索·单源。

### 2.3 Tana

- **是什么**：以 supertag（给节点套上带字段的类型）著称的大纲式知识图谱工具。
- **SOTA 在哪里**：supertag 是"类型即模板"的最好示范——打上标签，节点立刻有固定字段、可被查询。
- **我们具体借鉴什么**：只借鉴思想，我们的 `type` + JSON Schema + 模板已经是文件版的 supertag。可以再借一点：**一个对象可以叠加多个类型**（例如一个实体同时是"基准"和"数据集"），我们现在是单一 `kind`，遇到这种情况用 `tags` 兜底即可，不必改模型。
- **不适合照搬的地方**：数据在云端私有格式里，和"Git 是唯一事实源"冲突。
- **现状（2026）**：**产品已经分叉**。2026-03 公司宣布做一个面向协作和 agent 的新产品；原来的大纲工具改名 Tana Outliner（`outliner.tana.inc`），继续维护；新的 "Tana" 定位成 agentic 会议平台，2026-11-03 发布"带自己的 agent 进会议"。评测文章里说的 "Tana" 多数指 Outliner。
- **来源**：[The next chapter for Tana](https://outliner.tana.inc/blog/the-next-chapter-for-tana)、[Tana Current 2026-10](https://outliner.tana.inc/blog/tana-current-october-2026)、[新闻稿](https://www.mynewsdesk.com/tana/pressreleases/tana-launches-bring-your-own-agent-to-the-meeting-your-ai-agents-do-the-work-while-you-talk-3475270)
- **核实状态**：搜索（官方博客与新闻稿）。

### 2.4 Mem

- **是什么**：最早的"AI 原生笔记"产品之一。
- **现状（2026）**：**正在关停**。2026-11-16 宣布；2026-12-18 笔记变只读；2027-01-15 停止服务；已暂停计费，要求用户导出。
- **我们具体借鉴什么**：一条反面教训——"文件优先于应用"。它直接支持 02 文档的原则 P1，也提醒我们：**任何派生层（索引、站点、图数据库、向量库）都必须能从仓库重建**，不能让知识只存在于某个服务里。
- **来源**：[unite.ai](https://www.unite.ai/mem-announces-ai-note-taking-shutdown-and-pauses-customer-billing/)、[emergent.sh](https://emergent.sh/news/mem-ai-shuts-down-note-taking-app-closes)、[Medium 评论](https://kurtis-redux.medium.com/mem-ai-is-shutting-down-what-the-fall-of-an-ai-native-note-taking-pioneer-teaches-us-about-file-3f048a6f50bc)
- **核实状态**：搜索（多个二手来源日期一致，没有读到官方公告原文）。

### 2.5 Notion AI

- **是什么**：团队文档与数据库工具，带内置 agent。
- **SOTA 在哪里**
  - **Custom Agents**：可按计划或事件触发，权限默认最小化，配置变更进审计日志；2026-05-04 起按积分计费。
  - **页面验证**：页面可以被标为"已验证"，**可以设有效期**（到某个时间或无限期），到期后给负责人发提醒；已验证页面在搜索和 @ 提及里带蓝色对勾；验证必须有负责人。有第三方问答 agent 模板只从已验证页面回答，并在"页面在验证后被改过"时警告、在已验证页面互相矛盾时把两边都摆出来。
- **我们具体借鉴什么**
  1. `reviewed` 加**有效期** `verified_until`，到期进待办清单（见第 6、9 节）。
  2. **"审定后被改过"检测**：记录审定时的提交哈希，之后正文有变化就在站点上显示"审定后有修改"。
  3. **问答分层引用**：回答时区分"来自已审定对象"和"来自草稿"，矛盾时两边都列。这条可以直接写进 02 §8 的问答规则。
- **不适合照搬的地方**：私有云存储；验证是页面级的，粒度比我们需要的粗。
- **来源**：[Wikis & verified pages](https://notion.com/help/wikis-and-verified-pages)、[页面验证指南](https://www.notion.com/help/guides/verify-knowledge-your-teammates-can-trust-with-page-verification)、[Custom Agents](https://www.notion.com/help/custom-agents)、[Knowledge Base Q&A 模板](https://www.notion.com/da/custom-agent-templates/gaw-knowledge-base-qa)
- **核实状态**：搜索（官方帮助页）。

### 2.6 Readwise / Reader

- **是什么**：稍后读和高亮管理。
- **SOTA 在哪里**：有官方 MCP 服务（覆盖 Readwise 高亮和 Reader 文档，旧的仅 Readwise 版在弃用）和官方 CLI（`@readwise/cli`，是 MCP 的封装）；可以把整个 Reader 库导出成 Markdown 压缩包；另有官方 Obsidian 插件同步高亮。
- **我们具体借鉴什么**
  1. **高亮即引文锚点**：Readwise 的核心资产是"原文片段 + 位置 + 来源"。我们的来源引用也应该带**原文摘录和定位符**（章节、表号、时间戳），而不是只给 URL。这是让人审能在 30 秒内核对一条事实的关键。
  2. 如果你平时用 Reader 读长文，可以把它当成一个**手动投递入口**：打了某个标签的文档通过 CLI 导出成信号。属于可选项，不在 MVP。
- **不适合照搬的地方**：付费云服务，不当事实源；Ghostreader（内置 AI）本次没有搜到信息。
- **来源**：[Readwise MCP](https://docs.readwise.io/tools/mcp)、[Readwise CLI](https://docs.readwise.io/tools/cli)
- **核实状态**：MCP 与 CLI——搜索（官方文档）；Ghostreader——未核实。

### 2.7 Logseq

- **现状（2026）**：数据库版（Logseq 2.0）2026-07-13 进入公开 beta，10 月有 2.0.2 beta；README 仍警告可能丢数据；文件版改名 Logseq OG，只维护不加功能。
- **我们具体借鉴什么**：没有要借鉴的功能。值得记一笔的是**它从"文件为源"转向"数据库为源"**，原因是文件模型在块级引用和性能上吃力。我们的应对是不做块级引用，只做对象级和陈述级（`id#c1`）引用，保持文件模型够用。
- **来源**：[logseq.org 指南](https://www.logseq.org/guide/logseq-db/)、[reasoncore](https://reasoncore.dev/post/logseq-20-beta-db-version-whats-new-and-how-to-migrate)
- **核实状态**：搜索·单源（第三方指南，日期互相一致）。

### 2.8 常青笔记、卡片盒与 Discourse Graph

- **是什么**
  - **常青笔记**（Andy Matuschak）：笔记要原子化（一条一个核心想法）、按概念而不是按来源组织、密集互链，**标题写成一个论断**；笔记会跨项目持续演化积累。
  - **卡片盒**（Zettelkasten）：文献笔记（对来源的摘记）与永久笔记（自己的想法）分开。
  - **Discourse Graph**（Joel Chan 等）：把研究拆成四类节点——问题、论断、证据、来源；关系有"支持、反对、启发、源于"。有 Roam 和 Obsidian 插件（后者依赖 Datacore，可在 tldraw 画布上摆节点）。
- **SOTA 在哪里**：Discourse Graph 是目前把"论证结构"做成数据模型最清楚的方案，论文明确承认它还没被广泛采用。
- **我们具体借鉴什么**
  1. **我们的结构和 Discourse Graph 几乎一一对应**：开放问题 = 问题，论点 = 论断，事件里的陈述 = 证据，信号 = 来源。借它的一个关键区分：**证据是"某个来源里的某个具体观察"，不是整篇文章**。所以论点的 `evidence_for` 应该指向陈述（`evt-...#c1`），不是整个事件。
  2. **标题写成论断**：论点已经这样做了。建议规律（Pattern）和开放问题也强制——规律的标题是一句可被反驳的话，问题的标题是一个问句。
  3. **文献笔记与永久笔记分开** = 信号/事件（别人说了什么）与论点（我怎么看）分开。我们已经做到；要守住的是**AI 不替人写"永久笔记"**（论点只能建议），这点现有设计是对的。
  4. **按概念而不是按来源组织**：实体页和主题综述不应该写成"某文说……某文说……"的流水账，而是按论断组织、每条论断挂多个来源。写进模板和 PR 自检。
- **不适合照搬的地方**：卡片盒强调"自己动手写才算想过"，AI 起草与之有张力。折中是 04 文档里已有的"每月写一段自己的反思"和"论点只能由人改"。原子化到一条想法一个文件，对我们的事实层太碎（见第 7 节的分层方案）。
- **来源**：[Evergreen notes](https://notes.andymatuschak.org/z4SDCZQeRo4xFEQ8H4qrSqd68ucpgE6LU155C)、[应当原子化](https://notes.andymatuschak.org/zNUaiGAXp21eorsER1Jm9yU)、[应当面向概念](https://notes.andymatuschak.org/z2hQEhqWkdRLL9JUwfawZZx)、[Discourse Graph 论文](https://arxiv.org/html/2407.20666v2)、[Protocol Labs 访谈](https://protocol.ai/blog/discourse-graph-qa/)、[Obsidian 插件](https://community.obsidian.md/plugins/discourse-graphs)
- **核实状态**：常青笔记原则、Discourse Graph 模型——搜索；卡片盒的文献/永久笔记区分——记忆。

---

## 3. 知识图谱与检索

### 3.1 微软 GraphRAG 与 LazyGraphRAG

- **是什么**：GraphRAG 先用 LLM 从全文抽取实体和关系建图，做社区划分并给每个社区写摘要，用来回答"整个语料的主要主题是什么"这类全局问题。LazyGraphRAG 把 LLM 工作推迟到查询时。
- **SOTA 在哪里**：微软自己的数字——LazyGraphRAG 的建索引成本与向量 RAG 相同，约为完整 GraphRAG 的 0.1%；查询成本比 GraphRAG 全局搜索低 700 倍以上而质量相当。分工：向量 RAG 适合答案在某一段里的局部问题，GraphRAG 类方法适合全局问题。
- **我们具体借鉴什么**
  1. **"全局问题需要预先写好的摘要层"这个洞见**。我们的主题综述、月度全景、周报就是**人审过的社区摘要**，比自动生成的可靠。问答时全局问题应该先读这一层，而不是去检索信号。把这条写进 02 §8。
  2. **查询时才做图扩展**（Lazy 的思路）：命中若干对象后，沿 `graph.json` 取一两跳邻居再让模型读，不需要预计算任何东西。
- **不适合照搬的地方**：我们的图是**显式的、人审过的**（frontmatter 里的关系），再让 LLM 从正文抽一张图，只会得到一张更脏、与事实源不一致的图。完整 GraphRAG 的建索引成本对几千个文件也不划算。
- **现状（2026）**：仓库已到 v3.x（v3.0 拆成多包的 monorepo，配置有破坏性变更）。一篇个人博客称最新版本是 2026-10-08 的 v3.3.0，且 README 写明项目进入维护模式——**这一点只有单一来源，未能确认**。
- **来源**：[LazyGraphRAG](https://www.microsoft.com/en-us/research/blog/lazygraphrag/)、[breaking-changes.md](https://github.com/microsoft/graphrag/blob/main/breaking-changes.md)、[v3.0.0](https://newreleases.io/project/github/microsoft/graphrag/release/v3.0.0)、[维护模式说法](https://blog.tomrochette.com/agents/retrieval/graphrag/)
- **核实状态**：成本数字——搜索（微软博客，厂商自述）；维护模式——搜索·单源；"GraphRAG 与 agent 直接 grep 在小语料上的对比基准"——**没有找到**。

### 3.2 LightRAG

- **是什么**：港大 HKUDS 的轻量图增强 RAG，EMNLP 2025 Findings。
- **SOTA 在哪里**：双层检索（低层针对具体实体和关系，高层针对主题）；增量更新不需要重建整个索引（论文称 GraphRAG 的社区结构在新增数据时要整体重建）。
- **我们具体借鉴什么**：只借"**双层检索**"的提问分流——问答先判断是具体问题（查实体、事件、陈述）还是主题问题（查综述、全景），走不同的入口。这用提示词就能做到，不需要引入它。
- **不适合照搬的地方**：同 GraphRAG，图是 LLM 抽的。
- **现状（2026）**：没有搜到 2026 年的新进展。
- **来源**：[论文](https://arxiv.org/abs/2410.05779v3)、[ACL Anthology](https://preview.aclanthology.org/new-sigs/2025.findings-emnlp.568/)
- **核实状态**：机制——搜索（论文摘要）；成本对比数字（$0.15 对 $4–7）——搜索·单源，不采用。

### 3.3 Graphiti / Zep：时间知识图谱

- **是什么**：Zep 开源的时间图谱库，给 agent 做长期记忆。
- **SOTA 在哪里**：**每条边（事实）带四个时间戳**
  - `valid_at`：这条关系在现实中开始成立的时间
  - `invalid_at`：不再成立的时间（仍成立则为空）
  - `created_at`：系统摄入的时间
  - `expired_at`：系统把它标为失效的时间

  新事实与旧事实矛盾时**不删除旧边**，而是把旧边的 `invalid_at` 设为新事实的 `valid_at`、`expired_at` 设为当前时间。查询可以按时间点过滤（`valid_at <= T 且 (invalid_at > T 或为空)`）。迟到的信息（事后才得知的旧事）可以正确落位。实体类型可用 Pydantic 自定义。
- **我们具体借鉴什么**
  1. **四个时间戳的语义**直接搬进陈述和谱系边（字段名见第 7 节）。其中 `created_at / expired_at` 这一对由 Git 历史提供，不必手写。
  2. **失效而不删除**：写进 `CLAUDE.md`——AI 发现新事实推翻旧事实时，不改写旧陈述，而是新增一条并给旧的填 `valid.to` 和 `superseded_by`。
  3. **时间点查询**就是"回到那一年"视图的过滤条件。
- **不适合照搬的地方**
  - 它需要图数据库（Neo4j 或 FalkorDB；Kuzu 驱动因上游停止维护已弃用），与 M1–M3"不需要任何服务"冲突。
  - 图由 LLM 自动抽取和去重，不可复现，没有人审环节；我们要的恰恰是人审。
  - 它面向对话记忆，不面向带引文的研究知识库；**边上没有"来源列表"和"可信度"**这一层。
- **现状（2026）**：活跃。找到的最新版本号是 v0.30.2；MCP 服务 1.0 默认捆绑 FalkorDB。基准成绩有争议：原论文在 LongMemEval 上是 71.2%（gpt-4o），Zep 自己的页面现在写 90.2%，而一篇 2026 年的独立论文说两天内没能跑完 Zep 的索引构建、另一张对比表列的是 63.8%。
- **来源**：[时间模型文档](https://mintlify.com/getzep/graphiti/concepts/temporal-model)、[Zep 论文](https://arxiv.org/html/2501.13956v1)、[仓库](https://github.com/getzep/graphiti)、[MCP 1.0](https://blog.getzep.com/graphiti-hits-20k-stars-mcp-server-1-0/)、[Zep 基准页](https://www.getzep.com/research/memory-benchmarks/)、[独立评测](https://arxiv.org/pdf/2604.01707)
- **核实状态**：时间字段语义——搜索（多个来源一致，但其中一篇 Zep 博客对两个维度的命名与文档相反，以字段语义为准）；版本号——搜索，未确认是否是今天的最新版。

### 3.4 双时间模型（XTDB、SQL:2011）

- **是什么**：数据库领域的标准做法。**有效时间**是事实在现实中成立的时间；**事务时间**是系统记录它的时间。SQL:2011 分别用"应用时间段表"和"系统版本表"支持；XTDB 以它为核心，可以问"按第 3 天的认知，第 2 天谁在美国"。
- **是否适合"回到那一年"视图——结论：适合，但两条轴不够，需要三条**

  | 轴 | 含义 | 在我们这里 | 用途 |
  |---|---|---|---|
  | 有效时间 | 事情发生或成立的时间 | 事件 `date`、陈述 `valid.from/to`、谱系边 `valid.from` | 时间线、谱系图的年份滑块 |
  | **公开时间** | 世界最早能知道这件事的时间 | 来源的 `published`、陈述的 `first_reported` | **区分"当时就这么说"和"事后才这么讲"**，防事后叙事 |
  | 事务时间 | 我们记录它的时间 | Git 提交时间（免费）；信号 `fetched` | 复盘"我当时知道什么、怎么判断的" |

  原因：我们的溯源卡绝大多数是**回填**的（2026 年写 2017 年的事）。如果"回到 2017"按事务时间过滤，图是空的；按有效时间过滤，会把 2023 年的回顾文章里的说法也当成 2017 年的认知。所以"回到那一年"应该是：**有效时间 ≤ 那一年，并且可以再打开一个开关"只看当时的材料"（来源的公开时间 ≤ 那一年）**。这个开关直接服务 PRD 里"事后叙事偏差"那条风险。
  事务时间那条轴另有用处：季度复盘时看"做这个判断那天，知识库里有什么"，用 `git checkout` 到那天的提交即可，不需要建模。
- **不适合照搬的地方**：不要引入双时间数据库。几万个文件的规模，把陈述展开成一张 SQLite 表，用两列日期做过滤就够了。
- **来源**：[Temporal database](https://en.wikipedia.org/wiki/Temporal_database)、[XTDB 双时间](https://v1-docs.xtdb.com/concepts/bitemporality)、[JUXT 博客](https://juxt.pro/blog/value-of-bitemporality)
- **核实状态**：模型定义——搜索；"三条轴"是本报告的设计推论，不是引用。

### 3.5 agent 记忆系统

- **是什么**：Mem0（抽取短文本片段）、Zep（时间图谱）、Letta（agent 在对话中自己整理记忆）等。
- **SOTA 在哪里**：**没有可信的排名。** LongMemEval 和 LoCoMo 上的头部成绩已经挤在 92%–96%，接近饱和；厂商自报与独立复现差距很大（一篇博客称 Mem0 开源版独立测试 32.4%，而托管版自报 93–94%；Zep 见上）。
- **我们具体借鉴什么**：两个方向性的结论。
  1. 这个领域的基准数字**不能作为选型依据**。这本身是一条可以进知识库的观察（Harness 方向，信号类型"评测"）。
  2. 2026 年有几篇论文专门做"带来源的记忆"（provenance-aware memory、防止"来源角色坍缩"的类型化记忆）。说明**"记忆里的每条内容要记住它是谁说的、是事实还是转述"正在成为共识**，和我们的方向一致。
- **不适合照搬的地方**：这些系统为对话个性化设计，自动写入、无人审。我们不需要其中任何一个。
- **来源**：[Atlan 对比](https://atlan.com/know/best-ai-agent-memory-frameworks-2026/)、[独立基准博客](https://dev.to/everest_an/-i-benchmarked-ai-agent-memory-in-2026-and-the-numbers-tell-a-different-story-than-the-marketing-2ae4)、[Agent Zero Memory](https://arxiv.org/pdf/2608.29606)、[类型化记忆](https://arxiv.org/pdf/2605.25869)
- **核实状态**：搜索·单源居多；具体分数一律不采信。"文件系统记忆胜过专用记忆系统"的说法**没有搜到依据**。

### 3.6 本地 Markdown 检索：qmd

- **是什么**：本地运行的 Markdown 搜索引擎，BM25 全文 + 向量 + LLM 重排，带 MCP 服务和 Claude Code 插件；重排可关（只做 RRF 融合）。
- **我们具体借鉴什么**：到了需要语义召回的阶段，**先试它而不是自己搭向量库**。它是派生索引，删掉可重建，符合 P1。
- **不适合照搬的地方**：默认用本地 GGUF 模型做嵌入和重排，在 GitHub Actions 或云端会话里跑要另配；对中文的检索质量本次没有核实。
- **来源**：[tobi/qmd](https://github.com/tobi/qmd)
- **核实状态**：搜索（仓库描述）；中文效果——未核实。

---

## 4. 来源追溯与声明建模

### 4.1 Wikidata 的陈述模型

- **是什么**：Wikidata 的每条陈述 = 属性 + 值，外加任意多个**限定符**和任意多组**引用**，以及一个**等级**。
- **SOTA 在哪里**：这是世界上规模最大、运转时间最长的"带出处的事实"模型。
  - **限定符**说明这条陈述在什么条件下成立，最常用的是时间：开始时间、结束时间、时间点。
  - **引用**是一组属性–值对：出处是某个已建条目的出版物用"载于"，是网页用"参考网址"，再加"检索日期"。
  - **等级**三档：`preferred`（最新或最能代表共识的）、`normal`（默认）、`deprecated`（**已知是错的**，区别于"只是过时了"）。过时但当时为真的陈述保留为 normal 并带结束时间。
- **我们具体借鉴什么**——这是整份报告最重要的一条
  1. **陈述结构**：`值 + 限定符（时间）+ 引用[] + 等级`，直接成为第 7 节数据模型的骨架。
  2. **"过时"与"错误"分开**：过时 = 有 `valid.to`；错误 = `rank: deprecated` 加 `deprecated_reason`。两者都保留。溯源卡里"当时人们以为……后来发现不对"正需要这种表达。
  3. **同一属性允许多条互相冲突的陈述并存**，各带各的来源，用等级标出当前采信哪条。这解决"两个来源给出不同的发布日期或不同的参数量"时该写哪个的问题。
  4. **引用里必带检索日期**。
- **不适合照搬的地方**：不用 P 编号和 Q 编号，不建属性本体；我们的陈述是一句自然语言加少量结构字段，不是三元组。强行三元组化会丢掉研究性陈述里的限定条件。
- **来源**：[Help:Qualifiers](https://www.wikidata.org/wiki/Help:Qualifiers)、[Help:Ranking（存档）](https://webcf.waybackmachine.org/web/20220322134249/https://www.wikidata.org/wiki/Special:MyLanguage/Help:Ranking)、[stated in (P248)](https://www.wikidata.org/wiki/Property:P248)、[P813 讨论页](https://www.wikidata.org/wiki/Property_talk:P813)、[WikiEdu 教程](https://dashboard.wikiedu.org/training/professional-development/adding-to-wikidata/adding-sources-wikidata)
- **核实状态**：陈述结构、等级、引用属性——搜索；时间限定符的官方用法细则没有读到原文。

### 4.2 Nanopublication（微出版物）

- **是什么**：把**单个论断**连同出处打包成最小的可发布单元。一个微出版物由三张 RDF 图组成：**论断**（说了什么）、**出处**（这个论断从哪来、怎么得出的）、**发布信息**（这个微出版物是谁在什么时候创建的），外加一张把三者连起来的头图。标识符用 Trusty URI（内含内容哈希，内容一改标识就变，保证不可篡改）。
- **SOTA 在哪里**：两点设计很干净。
  - **"论断的出处"和"记录的出处"分开**：某个结果是谁在哪篇论文里报告的，与这条记录是谁（哪个模型、哪次运行）在哪天写进知识库的，是两回事。
  - **不可变 + 撤回/取代是新的记录**：发现错误不改原文，而是发布一条 `retracts`（撤回）或 `supersedes`（取代）；只有原作者的签名才能撤回，别人只能发一条评论或更正。
- **我们具体借鉴什么**
  1. **三分法**映射到陈述：`text`（论断）/ `sources` + `chain`（论断的出处）/ `recorded`（发布信息：谁写的、哪次运行、谁审的）。现有通用 frontmatter 里 `authors` 和 `sources` 是对象级的，陈述级没有。
  2. **取代链**：`supersedes / superseded_by / retracted`。
  3. **内容哈希**只用在信号上：`content_hash` 记录抓取时的内容摘要，用来发现"原文后来被悄悄改了"（公告、模型卡常见）。
- **不适合照搬的地方**：RDF、命名图、签名、去中心化注册——全部太重，一个人用的 Git 仓库里 Git 本身已经提供不可变历史和署名。2025 年有论文指出标准微出版物只能表达"论断来自单一来源"，无法表达"由多个可能互相冲突的来源得出"，并提议加第四张图——**我们的陈述必须支持多来源**，所以这一点上不跟它。
- **现状（2026）**：小众但仍在维护（Knowledge Pixels、Nanodash）；没有搜到 2026 年的规范变更。
- **来源**：[Nanopublications 综述](https://ar5iv.labs.arxiv.org/html/1809.06532)、[多来源扩展（2025）](https://link.springer.com/article/10.1007/s00799-025-00431-x)、[Knowledge Pixels FAQ](https://registry.knowledgepixels.com/np/RARplnH5vXPc_Ew5Ub0jSI_pjPvl3gDSMkw_5fKzb3ivc.nq.txt)、[撤回可见性讨论](https://groups.google.com/g/nanopub-users/c/timA_pmETz0)
- **核实状态**：搜索。

### 4.3 W3C PROV

- **是什么**：2013 年的 W3C 推荐标准，用**实体、活动、代理**三类东西描述出处。
- **SOTA 在哪里**：词汇分三级（起步、扩展、限定）。对我们有用的关系：

  | PROV 关系 | 含义 | 我们的对应 |
  |---|---|---|
  | `wasDerivedFrom` | 一个实体由另一个派生 | 对象的 `sources` |
  | `hadPrimarySource` | 二手实体指向更早的一手实体（例：博客的一手来源是某篇新闻） | 信号的 `upstream`（传播链的上一环） |
  | `wasQuotedFrom` | 通过重复原文的一部分而来 | 来源里的 `quote` |
  | `wasRevisionOf` | 是另一个实体的修订版 | 信号的 `revision_of`（论文 v2、模型卡更新） |
  | `wasGeneratedBy` | 由哪个活动产生 | `recorded.run`（指向 `ops/runs/`） |
  | `wasAttributedTo` | 归属于哪个代理 | `authors`、`recorded.by` |
  | `wasInvalidatedBy` | 被哪个活动作废 | `superseded_by` |

- **我们具体借鉴什么**：**只借词汇和区分，不借语法。** 最有价值的是 `hadPrimarySource` 与 `wasQuotedFrom`、`wasDerivedFrom` 的区分——"转述了它""引用了它的原话""基于它得出"是三种不同强度的来源关系。来源的 `role` 字段照此分档。再就是"实体、活动、代理"三分提醒我们**运行记录（活动）应该能从每个对象反查到**，现在 `ops/runs/` 是单向的。
- **不适合照搬的地方**：不在 frontmatter 里写 `prov:` 前缀，不输出 RDF。限定级词汇（把每条关系再实体化以附加属性）完全用不上。如果将来要对外发布数据，可以写一个脚本把我们的字段映射到 PROV-O，这是一对一的。
- **来源**：[PROV-O](https://www.w3.org/TR/prov-o/)、[扩展词汇](https://dvcs.w3.org/hg/prov/raw-file/tip/ontology/prov-o-html-sections/description-expanded-terms.inc.html)
- **核实状态**：搜索；`hadPrimarySource` 的定义摘要被截断，语义以"二手指向更早的一手"为准。

### 4.4 ClaimReview 与 schema.org 的 Claim

- **是什么**：事实核查机构用的结构化标记。`ClaimReview` 是"对某个论断的一次核查"；`Claim` 是论断本身。
- **SOTA 在哪里**：两个属性很对我们的路。
  - `firstAppearance`：这个论断**已知最早**出现在哪个作品里。
  - `appearance`：它出现过的其他地方，可以重复多次。

  也就是说它把"**论断**"和"**论断的各次出现**"分成两层——同一句话被十家媒体转述，是一个论断、十次出现，而不是十条证据。
- **我们具体借鉴什么**
  1. **论断与出现分层**：这正是"传播链"的数据结构，也是防止"十篇转载被当成十个独立佐证"的办法。陈述的 `origin` = firstAppearance，`chain` = 按时间排的 appearance，`independent_sources` 只数**彼此独立**的来源。
  2. ClaimReview 的"核查结论与被核查的论断分开"对应我们的"事件里的陈述"与"人审结论"分开。
- **不适合照搬的地方**：ClaimReview 是给搜索引擎看的网页标记，评级是单一的文字标签（真/假/误导），对"尚无定论的技术声称"太粗。
- **现状（2026）**：据第三方文章，Google 在 2025-06 宣布不再为 ClaimReview 显示富媒体结果；Google 的文档页在搜索结果里仍把它列为受支持类型，未能确认当前状态。无论如何，**它作为数据词汇仍然可用**，与搜索展示无关。
- **来源**：[Google 文档](https://developers.google.com/search/docs/appearance/structured-data/factcheck)、[Claim 属性定义（第三方镜像）](https://metacpan.org/pod/SemanticWeb::Schema::Claim)、[弃用说法](https://rankmath.com/kb/factcheck-schema/)
- **核实状态**：属性含义——搜索（没有读到 schema.org 原页）；弃用——搜索·单源。

### 4.5 Admiralty code：信源与信息分开评级

- **是什么**：北约情报体系的评级法（AJP-2.1），源自 1940 年代的英国皇家海军。**两个独立的刻度**合成一个代码，例如 B2。
  - 信源可靠度 A–F：A 完全可靠 … E 不可靠，F 无法判断
  - 信息可信度 1–6：1 已被其他来源证实，2 很可能为真，3 可能为真，4 存疑，5 不大可能，6 无法判断
- **SOTA 在哪里**：强制分析者**分别**考虑两个维度；"无法判断"是一个正式的档位，不等于"不可靠"。OpenCTI、MISP 等威胁情报平台直接内置了这套刻度。
- **我们具体借鉴什么**——直接回应"信源的 eval"和"信号的 eval"
  1. **两个轴分开存、分开算**：
     - 信源轴放在 `sources.yaml`（04 §4 的先验分 + 后验分），是源的属性，随时间变。
     - 信息轴放在每条陈述上（04 §5.3 的可信度阶梯 `evidence_level` + 佐证情况）。
     - 现在信号上的 `source_tier` 与 `claim_type` 把两者部分揉在了一起，见第 9 节。
  2. **"无法判断"单列**：新源在观察期内是 `unknown`，不是低分。04 文档的贝叶斯平滑是数值上的同一件事，但展示时应该明确写"样本不足"。
  3. **合成显示**：日报里每条后面跟一个紧凑代码，例如 `B·论文` 或 `一级源·声称·单一来源`，一眼看出是"好源说的未证实的话"还是"差源转的已证实的事"。
  4. **"已被其他来源证实"要求独立来源**：与 4.4 的"出现"去重合起来用。
- **不适合照搬的地方**：1–6 档是为"单条情报真不真"设计的，没有"可复现""被采用"这种技术领域的证据阶梯。**保留我们自己的五级阶梯**，只借"双轴 + 无法判断"的结构。
- **来源**：[Admiralty code](https://en.wikipedia.org/wiki/Admiralty_code)、[Intelligence source and information reliability](https://en.wikipedia.org/wiki/Intelligence_source_and_information_reliability)、[OpenCTI 可靠度与置信度](https://docs.opencti.io/latest/usage/reliability-confidence/)
- **核实状态**：搜索；中间几档的措辞各来源略有出入。

### 4.6 科学论断抽取与引用语境

- **是什么**
  - **原子论断分解**：FActScore 把长文本拆成原子事实逐条核对；后续工作（VeriScore、FaStFact、DecompScore）指出它的问题——默认所有论断都可验证、拆得太碎会丢上下文、逐句拆分效率低。
  - **科学论断核查**：SciFact 基准及其上的系统；SciClaims 做了抽取、检索、核查的端到端流程。
  - **引用语境分类**：scite 把每次引用分成"支持、反驳、提及"；Semantic Scholar 按引用意图分"背景、方法、结果"并标"高影响力引用"。
- **SOTA 在哪里**：有两个对我们有用的经验数字。scite 的分布是**约 92.6% 提及、6.5% 支持、0.8% 反驳**；一项人工对比发现，被 scite 标为"提及"的 96 条里有 40 条更应算支持、17 条更应算反驳。
- **我们具体借鉴什么**
  1. **陈述要"去上下文化"且"可验证"**：每条 `text` 必须脱离原文也能读懂（代词还原、带上主体和时间），并且只为**可验证**的内容建陈述。观点和预测用 `kind` 区分，不混进事实。写进分诊与整合的提示词。
  2. **只为承重的事实建结构化陈述**，不要把每句话都原子化（见第 7 节分层）。文献里对过度分解的批评支持这一点。
  3. **谱系边的"引用意图"**：一篇论文引了另一篇，绝大多数只是提及。所以 `derives_from` 这类边**不能从引用关系自动推出**，必须有依据（作者自述、方法直接沿用），并标出依据类型。这直接影响第 9 节对 `lineage_links` 的修改。
  4. **自动立场标注不可靠**：分诊产出的 `thesis_links.stance` 应被当作建议，这与现有设计一致；可以加一个抽检指标（每月人工复核若干条，算一致率）。
- **不适合照搬的地方**：不需要引入这些模型或基准；ORKG（开放研究知识图谱）本次没有搜到信息。
- **来源**：[FActScore](https://arxiv.org/html/2305.14251)、[VeriScore](https://arxiv.org/pdf/2406.19276.pdf)、[FaStFact](https://arxiv.org/html/2510.12839v1)、[SciClaims](https://arxiv.org/pdf/2503.18526v2)、[scite 论文](https://www.biorxiv.org/content/10.1101/2021.03.15.435418.full.pdf)、[引用语境分析（港大图书馆）](https://blog-sc.hku.hk/know-your-citations-better-with-citation-context-analysis/)、[人工对比](https://jmla.pitt.edu/ojs/jmla/article/download/1331/1431?inline=1)
- **核实状态**：搜索（论文摘要与图书馆指南）；ORKG——未核实。

### 4.7 标准取舍一览

| 标准 | 在 frontmatter 里采用什么 | 不采用什么 |
|---|---|---|
| Wikidata 陈述 | 结构（值、时间限定、引用列表、三档等级）、检索日期 | P/Q 编号、三元组化、属性本体 |
| 双时间模型 | `valid.from/to`、`first_reported`；事务时间交给 Git | 双时间数据库 |
| Admiralty code | 双轴分开、"无法判断"单列 | 1–6 的具体档位 |
| PROV-O | 来源角色的区分（一手来源 / 引述 / 派生 / 修订）、对象可反查到运行记录 | `prov:` 语法、RDF、限定级词汇 |
| schema.org Claim | `origin`（最早出现）与 `chain`（各次出现）分层 | JSON-LD 标记、ClaimReview 评级 |
| Nanopublication | 论断 / 出处 / 记录信息三分；取代与撤回；信号的内容哈希 | 命名图、Trusty URI、签名、注册网络 |
| GraphRAG / Graphiti | 摘要层回答全局问题；查询时图扩展；失效不删除 | LLM 抽图、图数据库 |

---

## 5. 谱系与时间线可视化

### 5.1 Connected Papers

- **是什么**：输入一篇种子论文，生成一张相关论文图。
- **SOTA 在哪里**：图**不是引用树**。相似度基于共被引和文献耦合，从约 5 万篇里选出几十篇与种子联系最强的，用力导向布局让相似的聚在一起。"前驱工作"和"衍生工作"是**另外两张列表**，按传统引用关系算（图中论文最常引用的、最常引用图中论文的）。
- **我们具体借鉴什么**
  1. **一张图只画几十个节点**，以一个种子为中心。这是规模问题的根本答案：永远不画全图。
  2. **"前驱 / 本体 / 后继"三栏**的阅读方式，02 §9 溯源卡页右侧的迷你谱系图已经是这个思路，保持。
  3. 节点大小表示重要性、颜色深浅表示年份——用视觉通道而不是文字承载次要信息。
- **不适合照搬的地方**：力导向布局**不表达时间方向**，看不出谁先谁后；相似度图也不是谱系。我们的谱系图有明确的有向、有类型的边，应该用分层布局而不是力导向（02 §9.2 写的是"力导向图或分层 DAG"，建议定为后者）。
- **现状（2026）**：免费版每月限 5 张新图；数据依赖 Semantic Scholar，专著和教材覆盖不全。
- **来源**：[About](https://www.connectedpapers.com/about)、[亚利桑那大学指南](https://libguides.library.arizona.edu/ai-researchers/connectedpapers)、[UCL 引用网络工具](https://library-guides.ucl.ac.uk/research-metrics/citation-network-tools)
- **核实状态**：搜索。确切的权重算法未公开。

### 5.2 Litmaps、ResearchRabbit

- **SOTA 在哪里**：Litmaps 的特色是**把相关工作排在一条时间轴上**（横轴为年份）。ResearchRabbit 围绕种子论文生成引用网络。
- **我们具体借鉴什么**：横轴 = 时间，纵轴另作他用（Litmaps 用的是被引量；我们可以用"领域泳道"或"层：模型 / Harness / 环境"）。这样谱系图和时间线其实是**同一张图的两种密度**。
- **现状（2026）**：两者现在同属一家公司，ResearchRabbit 在 2025-10 重新发布为 2.0。
- **来源**：[Paperguide 对比](https://paperguide.ai/blog/litmaps-vs-researchrabbit/)、[2026 评测](https://effortlessacademic.com/research-rabbit-2026-review-for-researchers/)
- **核实状态**：搜索·单源（Paperguide 是竞品，评分不采信；归属与时间轴特性多处一致）。

### 5.3 学术史图谱：HistCite、CitNetExplorer、主路径分析

- **是什么**
  - **HistCite**（Garfield 的"算法编史学"）：对一组文献画出**按年代排列的引用网络**。
  - **CitNetExplorer**：继承这一思路，按发表年份纵向排列最重要的文献及其引用关系，能处理上百万条记录——靠的是**只显示最重要的几十到一百个节点、可下钻**。
  - **主路径分析**（Hummon & Doreian, 1989）：在引用网络（有向无环图）里给每条边算"穿行次数"，把最重要的边串成一条**主干路径**，即一个领域发展的骨架。
- **我们具体借鉴什么**
  1. **年份做轴的分层 DAG** 是画技术演化的成熟范式，直接采用。
  2. **主干高亮**：谱系图规模大了以后，默认只画主干（每个节点保留最重要的一条入边），其余边淡化或折叠。我们的图小而且是人工维护的，不需要算穿行次数，给边加一个 `primary: true` 让人标出"最主要的那条来路"即可。
  3. **下钻而不是缩放**：选中一个子领域后重新布局，而不是在一张大图上放大。
- **不适合照搬的地方**：这些方法的输入是引用数据。有文献批评主路径偏好长路径；2025 年有预印本指出只看单一路径过于受限，许多接近最优的路径会突出不同的关键节点——这提醒我们**主干是一种叙事，不是事实**，图上要允许切换，且溯源卡正文要保留"失败路线"和"当时的竞争者"。
- **来源**：[CitNetExplorer 论文](https://arxiv.org/pdf/1404.5322)、[主路径分析](https://en.wikipedia.org/wiki/Main_path_analysis)、[HistCite 与主路径](https://arxiv.org/pdf/0911.1454)、[多路径批评](https://arxiv.org/abs/2512.12355v1)
- **核实状态**：搜索；年份轴的具体布局细节没有读到官方文档。

### 5.4 知名的技术族谱

- **是什么**：Éric Lévénez 的 Unix 历史图（同一站点还有 Windows 和编程语言的历史图）；LLM 综述里的"进化树"图。
- **SOTA 在哪里**：Lévénez 的图是这类图的经典范例：横向时间轴、每个系统一条水平线、分叉和影响用箭头。作者自己说明这是**高度简化**的，实际的类 Unix 系统可能有图上的十倍。图是手绘的宽幅横版，没有源数据（有人后来把它录入成数据）。
- **我们具体借鉴什么**
  1. **"泳道 + 分叉线"**：一条技术路线一条横线，线的起止表示存续时间，`forks_into / merges_with / replaces` 分别画成分叉、汇合、终止。这比"节点 + 边"更适合表达"替代"和"存续"。它要求边和节点有**起止时间**——又一次指向 `valid.from/to`。
  2. **公开承认简化**：每张图注明"显示 N 个节点中的 M 个，筛选条件是……"。
  3. **数据与图分离**：图从 `graph.json` 生成，绝不手绘。
- **来源**：[Unix History](https://web.fe.up.pt/~jmcruz/etc/unix/unix-levenez)、[Tufte 论坛讨论](https://www.edwardtufte.com/?p=378)、[TUHS 邮件列表](https://minnie.tuhs.org/mailman3/hyperkitty/list/tuhs@tuhs.org/thread/IRIZNXU23GEOUMS3M2FCXU2AEOY32CF3)
- **核实状态**：Unix 图——搜索；LLM 进化树图（印象中出自 2023 年的一篇 LLM 实用指南综述）——记忆，未核实。

### 5.5 时间线工具

- **搜到的**：Markwhen（用纯文本写事件，生成时间线、甘特图、日历）；TimelineJS（Knight Lab，叙事型交互时间线）。搜索结果多为榜单类页面，信息量很低。
- **未核实、来自记忆的选项**：Mermaid 的 `timeline` 和 `gitGraph` 图（GitHub 可直接渲染，适合 M1–M3）；vis-timeline（可缩放、可分组的交互时间线组件）；ELK 或 dagre（分层 DAG 布局）；Cytoscape.js（图交互）；Quartz 自带的图谱视图是力导向的局部图。
- **我们具体借鉴什么**
  - M1–M3：溯源卡里的时间线用 Mermaid `timeline` 或直接用表格，零开发。
  - M4：时间线和谱系图都从 `events/` 和 `graph.json` 生成。时间线用可分组的组件（按领域分泳道）；谱系图用分层布局、x 轴锁定年份。
- **关于 Quartz 的补充**：文档索引显示 Quartz 已到 v5，采用插件式架构，并支持 Bases（表格、卡片、画廊视图）。这意味着 M1 用 Obsidian 写的 `.base` 看板有可能直接带到 M4 的站点上。**需要在动手前实测确认。**
- **来源**：[Quartz 仓库](https://github.com/jackyzha0/quartz)、[Quartz 文档索引](https://docsearch.algolia.com/mcp/docs/repo/jackyzha0/quartz)
- **核实状态**：Markwhen、TimelineJS——搜索·单源；Mermaid、vis-timeline、ELK、Cytoscape——记忆；Quartz v5 与 Bases——搜索·单源。

### 5.6 画清楚与规模应对：设计建议汇总

1. **x 轴永远是时间。** 谱系图用分层 DAG，不用力导向。
2. **默认视图是以一个节点为中心的 1–2 跳**（前驱 → 本体 → 后继）。全局图只作为导航入口，并且只画主干。
3. **泳道**：按领域或按"模型 / Harness / 环境"分行。
4. **边的视觉编码**：线型区分关系类型（实线 = 源于或分叉；虚线 = 受启发；带终止符 = 替代；双线 = 竞争），**透明度或虚实表示依据强度**（当时有明确依据 / 事后回顾的说法 / 推断）。
5. **年份滑块 = 有效时间过滤**；再加一个"只看当时的材料"开关（见 3.4）。
6. **规模控制的顺序**：筛选（领域、关系类型、重要性）→ 主干 → 折叠（把一组节点聚成一个"簇"节点，点击展开）→ 下钻重排。不要依赖缩放。
7. **每张图注明显示了多少、隐藏了多少。**
8. 节点上显示质量等级（见 6.1）和是否已审定，让读者知道哪一段来路是扎实的。

---

## 6. 知识库质量与新鲜度

### 6.1 维基百科的质量评级

- **是什么**：条目质量分 Stub、Start、C、B、GA（优良）、A、FA（典范）几级。低几级的差别比较主观，主要看覆盖度；B 以上覆盖已基本完整，更看文字和格式。评估指南建议"取覆盖、行文、格式三方面里最低的那一级"。GA 和 FA 不是由维基专题自行评定的，要走**独立的评审流程**。
- **我们具体借鉴什么**
  1. **成熟度与审定状态分开**。`status: reviewed` 回答"人看过没有"；它不回答"这张卡写得有多完整"。给溯源卡和主题综述加一个 `maturity`：

     | 级别 | 溯源卡的判定标准（建议） |
     |---|---|
     | `stub` | 只有一句话定位和几条链接 |
     | `start` | 九个栏目里至少五个有内容；有时间线 |
     | `solid` | 九个栏目齐全；关键陈述都有来源；记录了至少一条失败路线或当时的争议 |
     | `exemplar` | 关键陈述均有当时的一手来源或标明为回顾；每条关键陈述 ≥ 2 个独立来源或明确标注单一来源；人工通读审定 |

  2. **"取最低项"规则**：成熟度由脚本按清单算出上限，人只能在上限内确认，不能凭感觉往高了标。
  3. **最高级必须人工通读**，对应 GA/FA 的独立评审。G4 指标"经人审过的溯源卡数"建议改成"`solid` 及以上的溯源卡数"。
- **不适合照搬的地方**：七级太多，四级够用。
- **来源**：[Content assessment](https://www.wikipedia.org/wiki/Wikipedia:1.0/A)、[Assessing articles](https://www.wikipedia.org/wiki/Wikipedia:ARTASS)
- **核实状态**：搜索。

### 6.2 维基百科的行内维护标记

- **是什么**
  - `{{Citation needed|date=May 2024}}`（"来源请求"）：标在缺来源的句子后面，带年月；日期可省，机器人会补；条目自动进入"含无来源陈述的条目"分类（英文维基约 52 万页）。还有一组变体，例如"需要更多来源"。
  - `{{As of|年|月}}`：标在**会过时的陈述**上（"截至 2019 年，……"），条目自动进入按年月分的隐藏分类"含可能过时陈述的条目"。说明页特别指出：这个分类**不是积压清单**，里面的条目不一定都要改，它只是让人能按时间找到该复查的句子。
  - `{{Update after|日期}}`：已知何时需要更新的陈述，到期才浮现。
- **SOTA 在哪里**：三点合起来是一套很成熟的机制——标记**在句子上**而不是页面上；标记**带日期**；标记**自动汇总成按时间排序的工作清单**。
- **我们具体借鉴什么**——对现有 stale 机制最直接的升级
  1. **句子级标记**，用 Markdown 里不显眼但可被脚本识别的写法，例如 HTML 注释或约定的行内标签：

     ```markdown
     截至 2026-11，该协议已被四家主要厂商采用。<!-- as-of: 2026-11 -->
     该模型据称在内部评测中超过了前代。<!-- cn: 2026-12-04 单一来源，待独立验证 -->
     正式版预计在 2027 年一季度发布。<!-- update-after: 2027-04-01 -->
     ```

  2. `tools/lint` 扫描全库，生成 `ops/maintenance.md`：按日期排序的"待补来源""可能已过时""到期应更新"三张清单。周报作业读这份清单挑若干条处理。
  3. **AI 起草时遇到没有来源的句子，不是删掉也不是编一个，而是打上"待补来源"标记**。这给了模型一个诚实的出口，比"来源必填否则校验失败"更能减少硬凑来源。校验器的规则相应改成：`reviewed` 的对象里不允许有未处理的"待补来源"。
  4. "不是积压清单"这一点也要学：**新鲜度标记是提示，不是债务**，不要让待办数字变成压力来源（呼应 PRD 的"维护成本失控"风险）。
- **不适合照搬的地方**：维基的标记面向读者显示；我们主要给脚本和 AI 用，站点上可以渲染成小图标。
- **来源**：[Template:Citation needed](https://www.wikipedia.org/wiki/T:CN)、[Template:As of](https://www.wikipedia.org/wiki/Template:Asof)、[Wikipedia:As of](https://www.Wikipedia.com/wiki/Wikipedia:AO)、[按年分类示例](https://www.wikipedia.org/wiki/Category:Articles_containing_potentially_dated_statements_from_2019)、[Template:Update after](https://www.wikipedia.com/wiki/Template:Old)
- **核实状态**：搜索。"更好来源请求""验证失败"这两个标记没有搜到说明，凭记忆知道它们存在——未核实。

### 6.3 文档系统的验证与过期：Notion、Guru

- **是什么**
  - **Notion**：见 2.5。验证有负责人、有有效期、到期提醒。
  - **Guru**：每张卡片有**验证人**（个人或小组）和**验证周期**（30 天、90 天……或"永不过期"）；到期后卡片变成"未验证"并进入验证人的任务队列，**但仍然可搜索、可见**；有一个"信任分"用于按集合衡量整体可信度（官方示例是每个集合不低于 80%，具体算法没有查到）。Guru 现在建议多数内容设为"永不过期"，让"知识 agent"做持续的质量检查。
- **我们具体借鉴什么**
  1. **过期不等于降级为草稿**。现有状态机里 `reviewed → stale → draft` 是一条单线，过期的内容和从未审过的内容最后落到同一个状态，丢了信息。应改成两个正交维度：审定状态（`draft / reviewed / archived`）和新鲜度（由 `verified_until` 推导，不存成状态）。
  2. **验证周期按类型设默认值、按对象可覆盖**：

     | 类型 | 建议默认周期 |
     |---|---|
     | 论点 | 30 天无新证据则提示（沿用 04 §9） |
     | 主题综述、领域全景 | 90 天 |
     | 实体页（活跃的模型、产品、机构） | 180 天 |
     | 事件 | 永不过期（历史事实；出错走更正） |
     | 溯源卡 | 永不过期，但"后来的演化"一栏 365 天 |
     | 规律 | 每季度随复盘检查 |

  3. **覆盖率指标**：`ops/metrics.md` 加一行"在有效期内的已审定对象占比"，相当于 Guru 的信任分，按领域分列。
  4. **从"定期全量复查"转向"事件触发复查"**（Guru 的新建议背后的思路）：新信号命中某个实体或综述时，才提示"这页可能需要更新"，而不是到日子就全部标黄。我们的观察清单机制已经有这个雏形，可以把"被新信号命中的已审定对象"作为复查的主要来源，周期只做兜底。
- **来源**：[Notion 验证](https://notion.com/help/wikis-and-verified-pages)、[Guru 验证文档](https://help.getguru.com/docs/verifying-and-unverifying-cards)、[Guru 验证功能页](https://getguru.com/features/verification)
- **核实状态**：搜索（官方帮助页）；Guru 信任分算法——未查到。

---

## 7. "一条事实"的推荐数据模型

### 7.1 三层粒度：不要把每句话都结构化

| 层 | 是什么 | 用在哪 | 成本 |
|---|---|---|---|
| **L0 脚注** | 正文里每个事实句挂 `[^src]`，脚注指向信号或 URL，并带摘录或定位 | 所有正文（现有原则 P4） | 最低 |
| **L1 结构化陈述** | frontmatter 里 `claims[]` 的一项，带时间、来源角色、可信度、等级 | **承重的事实**：被论点引为证据的、溯源卡时间线上的关键节点、数字和日期、有争议或来源不一致的、"首次"类断言 | 中 |
| **L2 独立文件** | 一条陈述一个文件 | **暂不做**。只有当同一条陈述被很多对象引用、或争议本身值得长期追踪时再考虑；届时更可能是升级成一个开放问题 | 高 |

判断是否升到 L1 的一句话标准：**如果这条事实错了，会不会有某条论点、某张溯源卡的结论跟着错？** 会，就建结构化陈述。

陈述放在哪个对象里：发生在某个时间点的事实放在**事件**里；关于某个东西的持久属性放在**实体**里；关于来路的断言放在**溯源卡**里。引用写作 `<对象 id>#<陈述 id>`，例如 `evt-20261203-foo-release#c1`。

### 7.2 完整示例

```yaml
# events/2026/evt-20261203-foo-release.md
id: evt-20261203-foo-release
type: event
title: Foo Labs 发布 Foo-3
date: 2026-12-03
date_precision: day
kind: release
actors: [org/foo-labs]
subjects: [model/foo-3]

claims:
  - id: c1
    text: Foo Labs 称 Foo-3 在 BarBench 上得分 71.4，高于此前公开最高分 66.0。
    kind: measurement            # fact | measurement | attribution | interpretation | forecast
    rank: normal                 # preferred | normal | deprecated

    # ── 时间 ──────────────────────────────────────────
    valid: {from: 2026-12-03, to: null, precision: day}   # 有效时间：这件事从何时成立
    first_reported: 2026-12-03   # 公开时间：世界最早能知道它的时间
    first_seen: 2026-12-04       # 得知时间：我们最早看到它的时间（信号的 fetched）
    last_checked: 2026-12-04     # 最近一次有人或 AI 回到来源核对的时间
    # 记录时间（写入知识库）不手写，由 Git 提交历史给出

    # ── 可信度（信息轴） ────────────────────────────────
    evidence_level: claimed      # rumor | claimed | paper | reproduced | adopted（04 §5.3 的阶梯）
    corroboration: single        # single | multiple-dependent | multiple-independent | disputed
    independent_sources: 1       # 只数彼此独立的来源；转载同一份公告算 1

    # ── 来源（论断的出处） ──────────────────────────────
    sources:
      - ref: sig-20261204-ab12cd34
        role: primary            # primary 一手 | quoting 引述原话 | derived 转述或分析 | corroborating 独立佐证 | disputing 反驳
        hops: 0                  # 距一手来源的跳数
        self_reported: true      # 当事人自述（利益相关）
        published: 2026-12-03
        retrieved: 2026-12-04
        locator: "模型卡 · Evaluation 表 2"
        quote: "Foo-3 achieves 71.4 on BarBench"   # ≤ 200 字，原文原语言
      - ref: sig-20261204-ef56ab78
        role: derived
        hops: 1
        upstream: sig-20261204-ab12cd34   # 它转述的是哪一条
        published: 2026-12-04
        retrieved: 2026-12-04

    # ── 传播链（论断的各次出现，按时间排） ─────────────────
    origin: sig-20261204-ab12cd34         # 已知最早出现
    chain:
      - {ref: sig-20261204-ab12cd34, at: 2026-12-03, how: origin}
      - {ref: sig-20261204-ef56ab78, at: 2026-12-04, how: relay,   via: newsletter}
      - {ref: sig-20261204-0a1b2c3d, at: 2026-12-04, how: comment, via: blog}
    reached_us_via: sig-20261204-ef56ab78  # 我们最初是从哪条线索知道的

    # ── 取代与更正 ─────────────────────────────────────
    supersedes: null
    superseded_by: null
    deprecated_reason: null      # rank 为 deprecated 时必填

    # ── 记录信息（这条记录本身的出处） ─────────────────────
    recorded:
      by: ai:claude-fable-5-2
      run: ops/runs/2026-12-04-daily.md
      reviewed_by: null          # 人审后填写
      reviewed_at: null
```

之后独立评测出现时，**不改写 c1**，而是追加：

```yaml
  - id: c2
    text: 独立评测机构 Baz 复现 Foo-3 在 BarBench 上的得分为 68.9，低于官方的 71.4。
    kind: measurement
    rank: preferred              # 当前采信这一条
    valid: {from: 2026-12-18, to: null, precision: day}
    first_reported: 2026-12-18
    first_seen: 2026-12-19
    evidence_level: reproduced
    corroboration: multiple-independent
    independent_sources: 2
    sources:
      - {ref: sig-20261219-11223344, role: primary, hops: 0, self_reported: false,
         published: 2026-12-18, retrieved: 2026-12-19, locator: "排行榜 2026-12-18 快照"}
    relates_to: {id: c1, how: qualifies}   # qualifies 限定 | confirms 证实 | contradicts 反驳 | supersedes 取代
```

c1 保持 `rank: normal`、仍然有效（官方确实这么声称过）；如果 c1 被证明是错的，则改为 `rank: deprecated` 并填 `deprecated_reason`。

### 7.3 字段说明与来历

| 字段 | 必填 | 来历 | 说明 |
|---|---|---|---|
| `id`、`text`、`kind` | 是 | 原子论断研究 | `text` 要去上下文化、可独立验证；归属性的话写成"某某称……" |
| `rank` | 是（默认 normal） | Wikidata | 冲突陈述并存时标出采信哪条；`deprecated` 表示已知错误 |
| `valid.from / to` | 是（`from`） | Graphiti、双时间模型 | 有效时间；`to` 为空表示仍成立 |
| `first_reported` | 是 | schema.org `firstAppearance` | 公开时间；与 `valid.from` 差距大，说明是事后披露或回顾 |
| `first_seen` | 是 | 双时间模型 | 得知时间；可由最早来源的 `retrieved` 自动填 |
| `last_checked` | 否 | Wikidata "检索日期" | 用于新鲜度 |
| `evidence_level` | 是 | 04 §5.3 | 沿用现有五级阶梯 |
| `corroboration`、`independent_sources` | 是 | Admiralty code、ClaimReview | 由脚本根据 `sources` 和 `upstream` 关系核算，防止转载被当成佐证 |
| `sources[].role`、`hops`、`upstream` | 是 | PROV-O | `hops` 与 `upstream` 构成传播链的边 |
| `sources[].self_reported` | 是 | 04 §4.3 利益相关 | 从 `sources.yaml` 的口味画像带出 |
| `sources[].quote`、`locator` | 一手来源必填 | Readwise 高亮、PROV `wasQuotedFrom` | 让人审能快速核对 |
| `origin`、`chain`、`reached_us_via` | 否（重要性 ≥ 4 或溯源卡关键节点时填） | schema.org Claim | 传播链的时间序 |
| `supersedes`、`superseded_by`、`deprecated_reason`、`relates_to` | 视情况 | nanopublication、Wikidata | 失效不删除 |
| `recorded.*` | 是（脚本填） | nanopublication 的发布信息、PROV 活动 | 能从陈述反查到运行记录 |

**最小必填集**（AI 起草一条 L1 陈述至少要写的）：`id、text、kind、valid.from、first_reported、evidence_level、sources[ref, role, hops]`。其余字段由脚本推导或在重要时补全。

**信源可靠度不写在陈述里。** 它是源的属性，放在 `sources.yaml`（先验级别 + 后验分 + 口味画像），展示时由脚本把两个轴拼成一个紧凑代码。唯一例外是 `self_reported`，因为它是"这个源对这条陈述而言"的属性。

### 7.4 "回到那一年"与"我当时怎么看"两种查询

把所有 `claims[]` 展开成一张派生表（M4 的 SQLite 里），两种视图就是两条过滤：

```sql
-- 回到 2019 年：那时成立的事实
SELECT * FROM claims
WHERE valid_from <= '2019-12-31'
  AND (valid_to IS NULL OR valid_to > '2019-12-31')
  AND rank != 'deprecated';

-- 加上"只看当时的材料"：排除事后回顾才出现的说法
  AND first_reported <= '2019-12-31';
```

"我在 2026-12-04 那天知道什么"不需要查询：检出那天的提交即可。

### 7.5 与 Obsidian Bases 的兼容

嵌套的 `claims[]` 在 Bases 里不好筛选。折中办法：由校验脚本在对象顶层维护几个**派生的扁平字段**，专供看板使用，例如 `claims_count`、`claims_single_source`、`min_evidence_level`、`oldest_last_checked`。这些字段由脚本写，AI 和人都不手改。

---

## 8. 检索与图谱的推荐演进路线

原则：**按"观察到的失败"升级，不按文件数升级。** 先建一套问答评测题（30–50 题，含具体查询、全局综述、时间限定"截至 2025 年 6 月……"、多跳谱系"X 的前驱的前驱是什么"四类），每次升级前后都跑一遍。

| 阶段 | 大致规模 | 做什么 | 升级触发条件 | 明确不做 |
|---|---|---|---|---|
| **S0**（M1–M3） | < 约 3 千个文件 | agent 直接 `grep` 和读文件；脚本从 frontmatter 生成分层 `index.md`（每个目录一份，根目录一份总览）；Obsidian Bases 做看板 | — | 任何索引服务 |
| **S1**（M4） | 约 3 千 – 1 万 | `tools/index` 生成一个 SQLite 文件：`objects` 表（frontmatter 扁平化）、`edges` 表（即 `graph.json`）、`claims` 表（第 7 节）、`sources` 表、FTS5 全文索引。问答 agent 通过只读 SQL 和全文检索找对象，再读原文件 | `grep` 开始漏掉同义表述；一次问答读的文件数明显变多；需要时间过滤和聚合查询 | 向量库 |
| **S2** | 约 1 万以上，或评测题里语义召回失败 | 混合检索：BM25 + 向量 + 重排。优先试 qmd 这类现成的本地工具，其次 `sqlite-vec`；按对象和按章节各建一份向量 | 评测题里"换个说法就找不到"的比例超过你能接受的水平 | 自建向量服务 |
| **S3** | 图的边数上万，或多跳问题失败 | **在我们自己的显式图上做图感知检索**：命中对象后沿 `edges` 扩展 1–2 跳；全局问题先读主题综述和全景（人审过的"社区摘要"）；需要时用查询时摘要（LazyGraphRAG 的思路） | 多跳谱系题、跨领域综述题持续答不好 | 让 LLM 从正文重新抽一张图 |
| **S4**（大概率不需要） | 5 万以上，或知识库要给其他 agent 当实时记忆 | 把 `claims` 和 `edges` 同步到时间图数据库（Graphiti 一类）作为**派生的只读索引** | 有多个 agent 需要低延迟的时间点查询 | 让图数据库成为事实源 |

几点补充：

1. **为什么不上 GraphRAG / LightRAG**：它们解决的是"没有图，从文本里抽一张"。我们有一张人审过的显式图。它们值得借的是"摘要层回答全局问题"和"提问分流"，这两点用提示词和现有对象就能实现。
2. **为什么不上 Graphiti**：值得借的是时间边模型，已经吸收进第 7 节。它的自动抽取与人审流程冲突，图数据库与"无服务"冲突。
3. **S1 的 `claims` 表就是我们的"时间知识图谱"**：陈述是带时间和来源的边或属性，SQL 两列日期就能做时间点查询。几万条陈述的规模，SQLite 绰绰有余。
4. **中文全文检索要注意分词**：SQLite FTS5 默认的分词器不切分中文，需要用三元组分词器或外接分词（未核实，来自记忆；做 S1 时先验证）。
5. **所有索引都是派生物**：`tools/index` 必须能从一个干净的检出重建全部索引，并在 CI 里跑一遍，防止索引逻辑和 schema 漂移。
6. **问答规则的补充**（建议写进 02 §8）：
   - 具体问题先查陈述和事件，全局问题先读综述和全景。
   - 引用精确到陈述（`[evt-...#c1]`），并显示它的证据级别。
   - 区分"来自已审定对象"与"来自草稿"；互相矛盾的陈述两边都列。
   - 带时间的问题按 7.4 过滤，回答里写明"按截至某日的有效事实"。

---

## 9. 对现有数据模型（02 文档第 3 节）的具体修改建议

按重要性排序。前三条是最重要的。

### 9.1 增加陈述层 `claims[]`，论点证据指向陈述【最重要】

- **现状**：事实只存在于正文句子和脚注里；`evidence_for: [{ref: evt-...}]` 指向整个事件；对象级的 `sources: [...]` 是一个不分角色的列表。
- **问题**：无法表达"这条事实有几个独立来源""哪条是一手""两个来源说法不一致""这条后来被推翻了"；论点的证据粒度太粗，事后复盘时不知道当时依据的究竟是事件里的哪句话。
- **修改**
  - 事件、实体、溯源卡的 frontmatter 增加 `claims[]`，结构见第 7 节。
  - 论点的 `evidence_for / evidence_against` 的 `ref` 允许并鼓励写成 `<对象 id>#<陈述 id>`。
  - 对象级 `sources` 保留，含义改为"本对象引用过的全部信号"的并集，由脚本从脚注和 `claims[].sources` 汇总，不手写。
  - `schemas/` 增加陈述的 JSON Schema；校验器增加：`reviewed` 对象里的 L1 陈述必须有至少一个 `role: primary` 的来源，否则 `corroboration` 必须是 `single` 且正文带"待补来源"标记。

### 9.2 把三条时间轴写清楚；谱系边带时间和来源，并统一边的端点【最重要】

- **现状**
  - 时间字段分散且语义不明：通用的 `created / updated`，事件的 `date`，信号的 `published / fetched`，溯源卡的 `era`。
  - `lineage_links` 的边只有 `{rel, target}`。
  - **一处不一致**：3.4 节的关系图写的是"溯源卡 — 谱系关系 — 溯源卡"，但 3.3 节示例里边的 `target` 是 `concept/attention-nmt`、`concept/rnn-seq2seq`，是**实体**。
- **问题**：不区分"发生时间"和"披露时间"，"回到那一年"视图会混进事后叙事；谱系边本身也是论断（"A 受 B 启发"常常是事后说法），却没有来源和依据；边挂在溯源卡上，意味着还没写溯源卡的实体进不了谱系图。
- **修改**
  - 在 3.2 节加一张"时间字段语义"表，明确三条轴（见 3.4），并规定：`created / updated` 是记录时间的便利副本，以 Git 为准。
  - **谱系边定义为实体与实体之间的关系**，溯源卡是对某个实体来路的叙述。字段从 `lineage_links` 改名为 `relations`，实体和溯源卡都可以带；`graph.json` 以实体为节点。同步修正 3.4 节的关系图。
  - 每条边增加字段：

    ```yaml
    relations:
      - rel: derives_from
        target: concept/attention-nmt
        valid: {from: 2017-06}          # 这条关系从何时成立
        basis: contemporaneous          # contemporaneous 当时有明确依据 | retrospective 事后回顾 | inferred 我们的推断
        claim: lin/transformer#c3       # 支撑这条边的陈述（来源挂在陈述上）
        primary: true                   # 是否主干来路（画图时高亮）
        note: 原论文引言明确以此为出发点
    ```

  - `basis` 与现有的 `evidence_quality`（primary-heavy / mixed / retrospective-heavy）呼应：后者可以由脚本从各条边和陈述的 `basis` 统计得出，不再手填。
  - 关系取值建议补两个：`extends`（在其上扩展，介于"源于"和"受启发"之间，最常见）和 `refutes`（证伪或否定）。"失败路线"需要 `refutes` 或 `replaces` 才能在图上画出来。

### 9.3 拆开揉在一起的可信度字段；把 `stale` 从状态里拆出来【最重要】

- **现状**
  - 信号上有 `source_tier`（1–3）、`triage.claim_type`（claim / verified / opinion / rumor）；04 文档又新增 `evidence_level`（五级阶梯）；溯源卡有 `evidence_quality`；事件也有 `claim_type`。
  - 状态机 `draft → reviewed → stale → draft`，`stale` 是一个存储的状态。
- **问题**
  - `claim_type` 混了两个维度：**这是哪类陈述**（事实还是观点）和**核实到了什么程度**（声称、已验证、传言）。"已验证"和 `evidence_level` 的"可复现 / 被采用"重叠。
  - 信源轴和信息轴没有明确分开（见 4.5）。
  - `stale` 作为状态有三个问题：过期后回到 `draft`，与"从未审过"无法区分；状态翻转需要提交，制造噪音；它是可以算出来的。
- **修改**
  - `claim_type` 拆成两个字段：`kind`（`fact | measurement | attribution | interpretation | opinion | forecast`）和 `evidence_level`（沿用 04 的五级）。`verified` 不再是取值，改由 `evidence_level ≥ reproduced` 或 `corroboration: multiple-independent` 表达。
  - 信号上的 `source_tier` 保留，但注明它是**入库时的快照**；现行级别和后验分以 `sources.yaml` 为准。
  - `status` 只保留 `draft | reviewed | archived`。新增：

    ```yaml
    reviewed_by: human:<你>
    reviewed_at: 2026-12-04
    reviewed_commit: 3f2a9c1        # 审定时的提交，用于检测"审定后有修改"
    verified_until: 2027-03-04      # 按类型给默认周期，可覆盖；事件默认为空（不过期）
    maturity: start                 # stub | start | solid | exemplar，仅溯源卡与主题综述
    ```

  - 新鲜度（`fresh / due / overdue`）和"审定后有修改"由 `tools/lint` 计算并写入 `ops/maintenance.md` 与站点，不存入对象。
  - 4.2 节状态机相应简化为 `draft ⇄ reviewed → archived`，旁注"新鲜度是派生属性"。

### 9.4 信号：原始部分不可变，分诊注解可变且带版本

- 把信号字段分成两组并在 schema 里标明：**原始组**（`url、canonical_url、source、published、fetched、title、authors、raw_excerpt`）写入后不可修改，校验器在 PR 里检查；**注解组**（`triage`、`state`）可修改。
- 原始组增加：
  - `content_hash`：抓取内容的摘要，用于发现原文被改。
  - `archive_url`：存档链接（可空）。链接失效是长期知识库最确定会发生的事。
  - `upstream`：这条信号转述或引用的上游信号或 URL（传播链的边）。
  - `hops`：距一手来源的跳数，一手为 0。
  - `revision_of`：是另一条信号的修订版（论文新版本、模型卡更新）。
  - `lang`：原文语言。
- `triage` 增加 `prompt_version` 和 `run`，以便分诊提示词改版后能区分新旧结果、做前后对比。

### 9.5 取代、撤回与更正

- 通用 frontmatter 增加 `supersedes / superseded_by`（对象级），陈述级见第 7 节。
- `CLAUDE.md` 写明规则：**不删除、不静默改写已审定的事实**；更正 = 新增一条 + 旧条目降级或填结束时间 + 写明原因。
- 增加一个轻量的更正记录：对象末尾固定栏目"更正记录"（日期、改了什么、为什么），溯源卡和综述尤其需要。

### 9.6 记录信息可反查

- `authors: [ai:claude-fable-5-2]` 扩成 `generated_by: {agent, run}`，`run` 指向 `ops/runs/` 里的记录；或者保持 `authors` 不变，另加 `runs: [...]`。目标是从任何对象一步跳到"这是哪次作业写的、当时搜过什么、为什么采信"。

### 9.7 行内维护标记进入模板和校验

- 约定三种标记（见 6.2）：截至某时、待补来源、到期更新。写进 `templates/` 和 `CLAUDE.md`。
- `tools/validate` 认识这些标记；`tools/lint` 汇总它们。

### 9.8 小处

- **对象类型数不一致**：PRD 5.2 写"7 类知识对象外加信号"，系统设计 3.1 列了 10 类（多了规律和简报）。README 或 PRD 对齐一下。
- **实体 `kind` 单值**：遇到一物多类时用 `tags` 补充，暂不改模型。
- **事件与陈述的关系**：一个事件通常对应 1–5 条陈述。事件的 `claim_type` 字段删掉，改由其下陈述的 `evidence_level` 的最低值或最高值派生。
- **规律和开放问题的标题**：规律的标题写成可被反驳的一句话；问题的标题写成问句（见 2.8）。
- **04 文档第 11 节待合入的字段**（`signal_kind、evidence_level、watchlist_hits`、状态 `weak`）与本报告不冲突，可以一起合。

### 9.9 分阶段落地建议

不要一次全上，避免违背 PRD 的"过度工程"风险：

| 阶段 | 落地 |
|---|---|
| M1 | 9.3 的字段拆分与状态简化；9.2 的时间语义表与 `relations` 改名及端点统一；9.7 的行内标记；陈述层**只在 3 张样板溯源卡和 10 条种子论点的证据上试用**，用来验证第 7 节的字段是否顺手 |
| M2 | 9.4 信号的不可变与传播链字段；分诊产出 L1 陈述（仅重要性 ≥ 4）；`tools/lint` 第一版 |
| M3 | `independent_sources` 的脚本核算；`reached_us_via` 回流到信源后验分的"领先度"和"独占率"；更正记录 |
| M4 | `claims` 派生表、时间点查询、谱系图的年份滑块与"只看当时的材料"开关、成熟度徽标 |

---

## 10. 置信度低的部分

### 10.1 没有核实或只有单一来源的事实

| 内容 | 状态 |
|---|---|
| 微软 GraphRAG 进入维护模式、最新版 v3.3.0（2026-10-08） | 单一个人博客，未能在 GitHub 或 PyPI 确认 |
| Obsidian CLI 自 1.12 起提供 | 多篇教程一致，未见官方公告 |
| Quartz v5 及其对 Bases 的支持 | 来自文档索引的摘要，未读原文 |
| Graphiti 最新版本号（v0.30.2） | 未确认是否为今天的最新版 |
| Zep、Mem0 的基准分数 | 厂商自报与独立结果互相矛盾，一律不采信 |
| LLM Wiki 在约 100–200 页时索引失效；某测试里 17% 的差距 | 单篇博客的经验数字 |
| Google 已停止展示 ClaimReview 富媒体结果 | 第三方说法，官方文档摘要未体现 |
| Mem 关停的具体日期 | 多个二手来源一致，未读官方公告 |
| Logseq DB 版的 beta 日期 | 第三方指南 |
| Litmaps 与 ResearchRabbit 的归属和定价 | 来自竞品的对比文章 |
| LightRAG 与 GraphRAG 的成本对比数字 | 单篇博客，未采用 |

### 10.2 完全来自记忆、搜索没有覆盖的内容

- 卡片盒方法里文献笔记与永久笔记的区分。
- Mermaid `timeline` / `gitGraph`、vis-timeline、ELK / dagre、Cytoscape.js 作为可视化选项。
- LLM "进化树"图的出处。
- SQLite FTS5 默认分词器不切分中文、需要三元组分词器。
- 维基百科"更好来源请求""验证失败"标记。
- Readwise 的 Ghostreader 现状。
- ORKG（开放研究知识图谱）现状。

### 10.3 没有找到答案的问题

- **GraphRAG 类方法与"agent 直接 grep"在几千个文件规模上的对比基准**：没有搜到。第 8 节的规模阈值（3 千、1 万、5 万）是**工程经验估计，不是有数据支持的结论**，所以建议按评测题的失败情况而不是按文件数升级。
- **LLM Wiki 与 RAG 的问答质量对比**：批评文章自己也说没有公开基准。
- **"文件系统式记忆优于专用记忆系统"** 的依据：没有搜到。
- **Wikidata 时间限定符在引用里的官方用法细则**：没有读到原文。

### 10.4 设计判断上的不确定

- **L1 陈述的填写成本**是本报告最大的未知数。第 7 节的完整示例有二十多个字段，即使最小必填集只有七个，也可能让 AI 起草变慢、让人审变累，与"每日审阅 ≤ 15 分钟"冲突。因此建议 M1 只在少量样板上试用，实测每条陈述的起草和审阅耗时之后再决定推广范围。如果太重，退路是：只保留 `text、valid.from、first_reported、evidence_level、sources[ref, role]` 五项。
- **`independent_sources` 的自动核算**依赖 `upstream` 填得准。判断"两个来源是否独立"本身是个难题（两家媒体可能引用同一位匿名人士），脚本只能给下限，最终要人判断。
- **"三条时间轴"** 是本报告根据双时间模型和我们"回填为主"的特点做的推论，没有找到直接采用这种三轴划分的先例；相近的概念是时间数据库文献里的"决策时间"。
- **谱系边改为实体间关系**会改动 3.3 和 3.4 两节，并影响已经规划的溯源卡模板。我认为这是对的（否则没写溯源卡的实体进不了图），但它是一个需要你拍板的结构性改动。
- **成熟度四级的判定标准**是建议稿，没有经过实际卡片检验。
- **验证周期的默认值**（30 / 90 / 180 / 365 天）是参照 Guru 的常见档位和 04 文档已有数字定的，没有数据支持。
