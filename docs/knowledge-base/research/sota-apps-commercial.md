# SOTA 调研 · 商业产品横向：每日简报、AI 阅读器、反馈学习、监控、预测追踪、Claude 应用

> 这是调研，不是实现。配套阅读：[sota-synthesis.md](./sota-synthesis.md)、[sota-intel-and-credibility.md](./sota-intel-and-credibility.md)、[sota-ai-tracking-and-deep-research.md](./sota-ai-tracking-and-deep-research.md)。

| 项 | 说明 |
|---|---|
| 日期 | 2026-12-04 |
| 范围 | 商业产品，重点是 2025–2026 年的新产品和新功能。六类：每日简报、AI 阅读器、反馈学习、研究监控、判断与预测、Claude artifact 应用 |
| 方法 | 39 次 WebSearch（37 次 standard，2 次 extended）。尝试用 WebFetch 打开 9 个原页，**全部失败** |
| 核实程度 | **全文没有一条是"打开原页"核实的**。本环境出站网络受限，openai.com、help.openai.com、blog.newsblur.com、readwise.io、exa.ai、techcrunch.com、en.wikipedia.org、newsletter.failory.com 都无法解析。所有事实都来自搜索结果摘要 |
| 已有调研不重复 | Feedly Leo、Kagi News、Techmeme、AINews、Scholar Inbox、alphaXiv、HF Papers、Semantic Scholar、Elicit、Consensus、scite、ResearchRabbit、各家 Deep Research、STORM。Ground News 和 Metaculus 在 sota-intel-and-credibility 里已有，本文只补新信息 |

本文用三个核实标记：

| 标记 | 含义 |
|---|---|
| `摘要·一手` | 搜索摘要引用的是厂商自己的博客、文档或帮助页 |
| `摘要·二手` | 摘要来自媒体或第三方博客；多家一致时会注明 |
| `未搜到` | 本次没搜到，不写结论 |

"我们的推论"是本文作者的设计建议，不是任何来源的说法。引用具体数字和日期前，请回到原页核对。

---

## 1. 摘要：最值得借鉴的 7 个做法

| # | 做法 | 出处 | 对应我们的环节 | 一句话 |
|---|---|---|---|---|
| 1 | **规则保存时立刻对最近的内容回放**：写一条自然语言分类规则，保存后马上看到它会把最近的故事分成什么样 | NewsBlur 自然语言分类器（2026-04） | 标注/反馈、信源迭代 | 我们改定档规则后要等到下一次日报才看到效果。应该在改规则时就对过去 7–14 天的信号重跑一遍，显示"哪些会升档、哪些会降档" |
| 2 | **反馈是有作用域、有优先级、可集中管理的规则**：单个源 / 文件夹 / 全局三种作用域；喜欢、不喜欢、"超级不喜欢"（压过任何喜欢）三种强度；一个页面管理所有训练 | NewsBlur Intelligence Trainer 2026 年的几次更新 | 标注/反馈 | 用户的"无用"不该只是一条记录。它应该能落成一条看得见、能撤销、有作用范围的规则 |
| 3 | **每条通过和没通过的结果都留下"逐条标准的理由"** | Exa Websets 的 evaluations 字段 | 日报分诊、封存回看 | 我们封存的是分诊结论。应该连同"每条定档规则是否满足、为什么"一起封存，没入选的 140 条也留，90 天后才查得清是哪条规则错了 |
| 4 | **用"回复"来教它**：直接回复简报就能纠错、补充背景、加待办；简报分"要紧"和"知道就行"两层 | Google CC（Your Day Ahead） | 日报、app 形态 | 改判入口放在阅读的地方，不要让人跳去另一个表单。日报的两层结构比十条平铺好读 |
| 5 | **反馈历史对用户可见、可删** | ChatGPT Pulse 的 Curate / Feedback history | 标注/反馈、信源迭代 | 用户能看到"系统从我这里学了什么"，学歪了可以删。我们用 Git 天然有历史，但需要一个人能读的视图 |
| 6 | **预测到期自动提醒判定，三种结果：是 / 否 / 说不清** | Fatebook | 判断层、预测复盘 | "说不清"是独立一档，不强行归到对或错。判定后自动更新 Brier 分和校准图，可导出 CSV |
| 7 | **论点要"锁定原文 + 事先写好推翻条件"** | 2026 年一批投资论点追踪产品（Ascend、Walnut 等，厂商自述） | 判断层 | 论点一旦写下，原文不许悄悄改，只能追加修订。推翻条件要具体到可观察的事实 |

另外两个反面教训，比上面任何一条都重要：

- **"系统替你猜兴趣的主动信息流"这条路在 2026 年并不顺**。ChatGPT Pulse 上线约 9 个月后被下线，换成用户自己写指令的定时任务（2026-06）。Huxe 运营约 8 个月后关停（2026-05）。Artifact 更早（2024-01）以"市场不够大"关闭。我们的设计是"人写规则 + AI 执行 + 人审"，和活下来的方向一致。这是好消息，但也说明不要往"自动猜口味"上加码。
- **Claude 的"装成应用"是 2026-11-24 才出的测试版**，装好的应用必须联网并登录 Claude，改一次 artifact 就可能要重新授权。它适合做阅读和标注的壳，不适合当事实源或唯一入口。

---

## 2. 主动式每日简报助手

### 2.1 ChatGPT Pulse（OpenAI，2025-09 上线，2026-06 宣布下线）

- **做什么**：每晚根据聊天记录、记忆和反馈做一轮异步调研，早上给 5–10 张卡片。可选接 Gmail、Google 日历、Drive。只给 Pro 用户（每月 200 美元），先上手机端。`摘要·二手，多家一致`
- **最值得借鉴**：反馈的三件套。①每张卡片点赞/点踩；②"Curate for tomorrow"按钮，用一句话告诉它明天想看什么；③"Feedback history"页面列出你给过的所有反馈，可以删。卡片当天不保存就过期。`摘要·一手（帮助页摘要）`
- **短板，不该学的**：
  - 2026-06-17 OpenAI 上线新的定时任务（Scheduled Tasks）时宣布 Pulse 14 天后下线，帮助页的说法是让用户"让 ChatGPT 安排一个每日简报"。官方理由是定时任务"更快、更可靠、更好管理"。`摘要·二手，多家一致（9to5Mac、Gigazine、AlternativeTo、Digit）`
  - 上线期间的批评集中在：内容泛、不解决具体问题、要的数据权限太大。Tom's Guide 有一篇观点文章称它是"2025 年最差的新 AI 工具"。这是个人评论，不是系统评测。`摘要·二手`
  - 我们的推论：靠聊天记录猜兴趣，没有明确的信源表和规则，用户看不出"为什么是这十条"，也没法修。我们已有信源画像和定档规则，这正是 Pulse 缺的。
- **替代品的一个细节值得记**：新的定时任务最多每小时跑一次，**长期没人看的任务会自动暂停**。`摘要·二手`
- **来源**：[帮助页](https://help.openai.com/en/articles/12293630-chatgpt-pulse)、[发布文](https://openai.com/index/introducing-chatgpt-pulse/)、[9to5Mac](https://9to5mac.com/2026/06/17/openai-launches-scheduled-tasks-in-chatgpt-details-here/)、[AlternativeTo](https://alternativeto.net/news/2026/6/chatgpt-launches-new-scheduled-tasks-and-prepares-to-sunset-pulse/)、[Digit](https://www.digit.in/news/general/openai-is-retiring-chatgpt-pulse-and-replacing-it-with-scheduled-tasks-here-is-why.html)、[Tom's Guide 评论](https://www.tomsguide.com/ai/i-test-ai-for-a-living-and-this-is-hands-down-the-worst-new-ai-tool-of-2025)

### 2.2 Google CC（Google Labs，2025-12-16）和 Gemini Daily Brief（2026-05）

- **做什么**：CC 接 Gmail、日历、Drive，每天早上发一封"Your Day Ahead"邮件。Daily Brief 是 2026 年 I/O 上进 Gemini 应用的同类功能，2026-09 起在美国不再要求付费订阅，只支持英语、个人账号。`摘要·一手 + 二手`
- **最值得借鉴**：
  - **回复邮件就是反馈**。用户直接回复简报来纠正信息、教它记住事情、加待办。没有单独的设置页。`摘要·二手，多家一致`
  - **两层结构**："Top of Mind"放当天必须处理的，"FYI"放知道就行的。`摘要·二手`
- **短板**：内容是个人事务（邮件、日程），不是领域资讯。CC 现在是否还在单独运营，`未搜到`。Daily Brief 有一篇早期评测偏负面，提到 Google 此前砍掉过类似的 Daily Hub。`摘要·二手`
- **来源**：[Google 博客](https://blog.google/technology/google-labs/cc-ai-agent/)、[labs.google/cc](https://labs.google/cc)、[9to5Google CC](https://9to5google.com/2025/12/16/google-labs-cc/)、[Daily Brief 介绍页](https://gemini.google/overview/daily-brief)、[9to5Google 免费化](https://9to5google.com/2026/09/08/gemini-daily-brief-free/)、[The Next Web](https://thenextweb.com/news/google-gemini-app-daily-brief-redesign-io-2026)

### 2.3 Google Daily Listen（Search Labs，2025-01）

- **做什么**：根据 Discover 和搜索里关注的话题，生成 5 分钟以内的音频摘要，带文字稿。`摘要·二手`
- **可借鉴**：时长封顶（5 分钟）。这和我们"最多 10 条"是同一个思路。
- **状态**：2026 年是否还在、是否转正，`未搜到`。搜到的全是 2025-01 的发布报道。
- **来源**：[9to5Google](https://9to5google.com/2025/01/08/google-discover-daily-listen/)、[TechCrunch](https://techcrunch.com/2025/01/09/googles-daily-listen-ai-feature-generates-a-podcast-based-on-your-discover-feed)

### 2.4 Huxe（前 NotebookLM 团队，2025-09 上线，2026-05 关停）

- **做什么**：接邮箱、日历和兴趣，每天早上生成一段音频简报；还有按话题持续更新的"电台"。融资 460 万美元。`摘要·二手`
- **为什么关**：2026-05-21 前后下架，给用户的邮件只说"团队要去做别的事"。多家报道指出关停发生在 Spotify 发布类似功能的第二天，但这是媒体的联系，公司没有这么说。`摘要·二手，多家一致`
- **对我们的意义**：音频简报已经是大平台的标配功能（Spotify 2026-05 发布了 Studio 和 Personal Podcasts，可以按日或按周定时生成）。我们的推论：如果以后想听日报，接现成的语音合成就行，不值得自己做。
- **来源**：[TechCrunch 发布](https://techcrunch.com/2025/09/23/former-notebooklm-devs-new-app-huxe-taps-audio-to-help-you-with-news-and-research)、[Startup Researcher 关停](https://www.startupresearcher.com/news/ai-podcast-generator-huxe-shuts-down)、[Spotify Studio](https://techcrunch.com/2026/05/21/spotify-debuts-a-new-desktop-app-for-creating-personal-podcasts/)、[Spotify 新闻稿](https://newsroom.spotify.com/2026-05-07/personal-podcasts-launch/)

### 2.5 同类：Perplexity 定时任务、NewsBlur Daily Briefing

| 产品 | 做什么 | 可借鉴 | 短板 | 核实 |
|---|---|---|---|---|
| Perplexity Tasks / Scheduled Searches | 用一句话定一个重复查询，按频率跑完通知你。Pro 最多 10 个任务（2025-10 的说法） | 任务有上限，逼人取舍 | 没有信源控制，没有反馈闭环。Discover 信息流只能选话题和语言；是否从搜索记录学习，`未搜到` | `摘要·二手` [TechPP](https://techpp.com/2025/10/09/perplexity-tasks/) |
| NewsBlur Daily Briefing（2026-03-25） | 读你订阅的源，给每条打分，写成分节的摘要。可按日、一天两三次或按周；可选邮件 | **打分公式是公开的五项混合**：全站阅读热度、该源的互动、你读这个源的频率、你的训练规则、时效。**自定义关键词分节**：加一个关键词，有匹配时每期都单列一节。可以自己选模型 | 分节是固定几类（头条、长文、多家报道）。训练规则在公式里占多大权重，`未搜到` | `摘要·一手` [博客](https://blog.newsblur.com/2026/03/25/daily-briefing/) |

---

## 3. AI 阅读器和个性化资讯

### 3.1 Readwise Reader（Ghostreader）

- **做什么**：稍后读 + RSS + 高亮，AI 助手叫 Ghostreader。`摘要·一手`
- **最值得借鉴**：
  - **提示词是用户资产**。摘要、提问等每个动作背后都是一条可编辑的提示词，可以逐条指定模型，可以设成入库时自动跑。`摘要·一手（文档摘要）`
  - **Feed 和 Library 分开，Feed 再分"没看过 / 看过"**。自动推来的东西进 Feed，人主动存的进 Library。这是对"机器采集的"和"我认可的"的结构性区分。`摘要·一手`
  - **2026-08 更新**：Ghostreader 可以访问整个库并执行操作（打标签、移动、改元数据）；官方 MCP 和命令行，附带几个起步技能：研究一个话题、消化我的阅读、分诊收件箱、找相似。`摘要·一手（更新公告摘要）`
- **短板**：
  - Feed 里的条目默认不自动摘要，要自己填 OpenAI 密钥才行。也就是说它的 AI 主要服务于"你已经决定要读的东西"，不做分诊。
  - 没搜到任何"按相关度给 Feed 排序"或"从反馈中学习"的功能。`未搜到`
- **对我们**：我们的推论——它的 MCP 说明"阅读器开放给外部 AI 来分诊"已是产品方向。如果你本来就用 Reader 读长文，可以让日报里的链接一键送进 Reader，高亮再回流，不必自己造阅读器。
- **来源**：[Ghostreader 文档](https://docs.readwise.io/reader/docs/faqs/ghostreader)、[2026-08 更新](https://readwise.io/reader/update-aug2026)、[Readwise MCP](https://readwise.io/mcp)、[2025-12 更新](https://readwise.io/reader/update-dec2025)

### 3.2 Particle

- **做什么**：把多家报道聚成一个故事，AI 写摘要。2025-05 上网页版，2026-02 加了播客片段。有每月 2.99 美元的订阅。`摘要·二手（TechCrunch）`
- **最值得借鉴**：**实体页**。点故事里的人、产品或机构，打开一页：定义、相关故事、相关文章、相关实体、相关话题。`摘要·二手`
  - 对我们：这就是"来时路"的入口形态。在日报里点"某实验室"或"某模型"，直接到它的时间线。
- **次要**："Opposite Sides"把一件事的两方立场并排摘要。2024 年发布时就有，现状 `未搜到`。
- **短板**：面向大众新闻，立场只分两边。前沿技术的分歧不是左右，是"乐观 / 怀疑 / 厂商自述"之类，照搬没用。
- **来源**：[TechCrunch 网页版](https://techcrunch.com/2025/05/06/particle-brings-its-ai-powered-news-reader-to-the-web)、[TechCrunch 播客片段](https://techcrunch.com/2026/02/23/particles-ai-news-app-listens-to-podcasts-for-interesting-clips-so-you-you-dont-have-to/)

### 3.3 Inoreader Intelligence

- **做什么**：RSS 阅读器加 AI。2025-03 上文章摘要，2025-04 上"情报报告"（对一批文章跑一条提示词），2026-03 报告可以定时跑。`摘要·一手 + 二手`
- **最值得借鉴**：**报告是自动化的触发器**。"生成了新报告"本身可以触发后续规则。2026 年第二季度起可选 OpenAI、Anthropic、Mistral，或者填自己的密钥。过滤器在内容到达时就把不相关的藏起来。`摘要·一手`
- **短板**：AI 用量按额度计费，和摘要共用一个池子。面向团队监控，没搜到个人反馈学习。
- **来源**：[2026 Q1 亮点](https://www.inoreader.com/blog/2026/03/inoreader-q1-highlights-upgrades-to-teams-and-automated-insights.html)、[2026 Q2 亮点](https://www.inoreader.com/blog/2026/07/inoreader-q2-highlights-more-control-less-friction.html)、[AlternativeTo](https://alternativeto.net/news/2026/3/automated-intelligence-reports-arrive-in-inoreader)（搜索结果里的博客链接是 jp.inoreader.com 镜像域名，这里改写成了主域名，未验证能否打开）

### 3.4 Perplexity Discover

- 一句话：分类信息流，可选话题和语言，部分条目可朗读。个性化浅，来源多是第三方描述。对我们没有新东西。`摘要·二手`

### 3.5 Ground News（已有调研，只补一点）

- 盲区公式、三家评级取平均、所有权数据，见 [sota-intel-and-credibility §4.4](./sota-intel-and-credibility.md)。
- 本次补充：**"My News Bias"** 是给用户自己的阅读做画像——你读的东西的立场分布、所有权分布、可信度得分，再据此推荐盲区故事。`摘要·一手（订阅页摘要）`。具体怎么算，`未搜到`。
- 对我们：每月给"进了日报并被你标为有用的信号"做一次同样的画像，看是否越来越偏向某一类源。
- **来源**：[rating-system](https://ground.news/rating-system)、[CJR](https://www.cjr.org/analysis/the-business-of-balance-ground-news.php)

### 3.6 Artifact（2023-01 上线，2024-01 宣布关闭，2024-04 被 Yahoo 收购）

- **做什么**：Instagram 两位创始人做的个性化新闻应用。`摘要·二手，多家一致`
- **最值得借鉴**：**标题党改写**。用户把一个标题标成标题党；标的人够多，就用 GPT-4 重写标题；改得最多的再由人复核后推给所有人。Six Colors 有文章称这是它的杀手功能。Yahoo 新闻 2024-06 改版时保留了这个功能。`摘要·二手`
  - 对我们：日报条目的标题由 AI 按"发生了什么事"重写，原标题留作副标题。炒作倾向高的源尤其需要。
- **为什么关**：Systrom 的原话是"有一群核心用户很喜欢，但市场机会不够大，不值得继续这样投入"。TechCrunch 报道 2023-10 新增安装只有约 1.2 万。`摘要·二手，多家一致`
- **对我们的意义**：关闭原因是商业上的，不是产品不好用。个人工具不需要市场。但它说明"为资讯阅读付出持续精力的人很少"，所以别指望有现成社区可以借力。
- **来源**：[TechCrunch 关闭](https://techcrunch.com/2024/01/12/instagram-co-founders-news-aggregation-startup-artifact-to-shut-down)、[Medium 公告](https://medium.com/artifact-news/shutting-down-artifact-1e70de46d419)、[TechCrunch 标题改写](https://techcrunch.com/2023/06/02/artifact-news-app-now-uses-ai-to-rewrite-headline-of-a-clickbait-article)、[Six Colors](https://sixcolors.com/post/2024/01/artifacts-killer-feature-was-rewriting-bad-headlines/)、[Yahoo 新闻稿](https://www.yahooinc.com/press/yahoo-news-app-reimagined-with-next-level-personalization-from-artifact)

### 3.7 Folo（原 Follow，开源 AI RSS 阅读器）

- **做什么**：一条时间线看所有订阅，AI 把几百条压成一份摘要，可定时生成日报或周报。`摘要·一手（GitHub 说明）`
- **可借鉴**：**Actions**——用自己写的规则对新条目做过滤、加星、改写、通知、摘要。
- **短板**：没搜到独立评测。许可证两处说法不一致（AGPL / GPLv3），要用代码前先核对。
- **来源**：[GitHub](https://github.com/RSSNext/Folo)、[folo.is](https://folo.is/)

---

## 4. 会从用户反馈中学习的筛选

### 4.1 NewsBlur Intelligence Trainer（本次调研里最值得细看的一个）

NewsBlur 从 2011 年起就有训练器。2025-11 到 2026-04 连续做了五次更新，基本把"显式反馈"这件事做到了目前能找到的最细。全部 `摘要·一手（官方博客摘要）`。

**它的数据模型**

| 维度 | 取值 |
|---|---|
| 训练对象 | 作者、标签、标题关键词（免费）；全文任意短语（2025-11）；URL、正则（2026-01）；自然语言描述，文字和图片都行（2026-04） |
| 强度 | 喜欢、不喜欢、**超级不喜欢**（2026-03，压过任何喜欢） |
| 作用域 | 单个源、文件夹、全局（2026-02）。给一条故事打分时，会检查所有适用的规则 |
| 结果 | 每条故事落到三档之一：Focus（重点）、Unread（普通）、Hidden（隐藏） |
| 通知 | 可以给**单条规则**开通知（2026-03）。例如"标题里出现某词就提醒我" |

**最值得借鉴的一个具体做法：保存即回放**

写一条自然语言规则（"关注……"或"隐藏……"），保存的同时系统就用它把你最近的故事分一遍，你马上看到效果。

对我们的翻译：

1. 用户改判时写的原因，由 AI 起草成一条规则变更。
2. 提交前，用新规则对过去 7–14 天已封存的信号重跑一遍。
3. 在 PR 里列出差异：哪些条目会升档、哪些会降档、哪些原来在日报里现在会掉出去。
4. 人看过差异再合并。

这把"规则改得对不对"从 90 天后才知道，提前到了当场知道一部分。

**其他可借鉴的**

- **"Manage Training"页**：所有训练过的规则集中在一处，可以查、改、删。和 Pulse 的反馈历史是同一个思路，但这里的单位是规则，不是一次次点击。
- **在读的地方训练**：选中正文里的一段话，直接点赞或点踩，就生成一条全文短语规则。
- **规则透明**：打分是规则叠加，不是黑箱模型。用户能说清一条故事为什么被藏了。

**效果如何**

- `未搜到` 任何量化数据（多少用户在用训练器、训练后准确率怎样）。
- 论坛里有用户反映 URL 规则在 iOS 上没生效。`摘要·一手（论坛）`
- 我们的推论：它不是"学习"，是"用户手写规则，系统帮你把写规则这件事变轻"。这恰好和我们的设计一致。代价是规则会越积越多、互相打架，所以它才需要"超级不喜欢"这种优先级，以及一个集中管理页。我们迟早也会遇到。

**不该学的**

- 功能按订阅档位切得很碎（免费、Premium、Archive、Pro 各管一部分）。与我们无关。
- 关键词和正则对前沿技术资讯太脆：同一件事有十种说法。我们应以自然语言规则为主，关键词只用来做硬性排除。

**来源**：[训练器大改 2026-01](https://blog.newsblur.com/2026/01/22/intelligence-trainer-overhaul/)、[全局与文件夹作用域 2026-02](https://blog.newsblur.com/2026/02/02/global-and-folder-scoped-intelligence-training/)、[超级不喜欢与规则通知 2026-03](https://blog.newsblur.com/2026/03/27/super-dislikes-and-classifier-notifications/)、[自然语言分类器 2026-04](https://blog.newsblur.com/2026/04/02/natural-language-text-and-image-classifiers/)、[全文短语 2025-11](https://blog.newsblur.com/2025/11/03/text-based-intelligence-classifiers/)、[功能页](https://newsblur.com/features/intelligence-training)

### 4.2 其他产品的显式反馈设计对比

| 产品 | 反馈入口 | 反馈变成什么 | 用户能否看到和修改学到的东西 | 核实 |
|---|---|---|---|---|
| NewsBlur | 在故事上点属性的赞/踩；选中文字；写自然语言 | 一条有作用域的规则 | 能，集中管理页 | `摘要·一手` |
| ChatGPT Pulse（已下线） | 卡片赞/踩；"为明天策展"一句话 | 进入记忆，影响明天的调研 | 能看和删反馈历史，但看不到它怎么理解 | `摘要·一手` |
| Google CC | 回复邮件 | 被"记住" | `未搜到` | `摘要·二手` |
| Artifact（已关闭） | 标记标题党 | 够多人标就触发改写 | 群体信号，个人无法单独生效 | `摘要·二手` |
| Readwise Reader | 无评分反馈；用户改提示词 | 提示词本身 | 能，提示词就是配置 | `摘要·一手` |
| Feedly Leo（已有调研） | 一句话带过：训练优先级，"少看这类" | 模型 | 部分 | 见已有调研 |

**共同结论（我们的推论）**：做得好的，反馈都落成了**用户读得懂的东西**（规则或提示词）。落进黑箱的（Pulse），用户既不信也修不了。

---

## 5. 研究监控类

### 5.1 Exa Websets

- **做什么**：你描述要找的一类东西和几条判定标准，它搜索、逐条核对、补充字段，结果是一张表。可以用定时器（支持 cron）保持更新，有 webhook。`摘要·一手（文档摘要）`
- **最值得借鉴**：**每条结果带一个 evaluations 数组，记录每条标准是否满足以及理由**。没通过的不进表，但作为"已评估"保留，可以看到它为什么被筛掉。`摘要·一手`
  - 对我们：每天约 150 条信号，现在只有入选的 10 条有较完整的记录。把分诊拆成"逐条规则判定 + 理由"，对全部 150 条都存。封存回看时就能回答：漏掉的那条重要信号，是哪条规则判错了，还是规则本身没覆盖。
- **其他**：每个集合最多 10 个补充字段；事件保留 60 天。`摘要·一手`
- **短板**：
  - 它是给"找公司、找人、找论文列表"用的，不是资讯流。
  - 第三方集成文档提到 Exa 移除了旧的"refresh"型监控，另有一个独立的 Monitors API。接口在变，接入前要看当前文档。`摘要·二手（AGPT 文档）`
  - 价格和核对准确率，`未搜到`。
- **来源**：[Websets 文档](https://exa.ai/docs/websets)、[工作原理](https://exa.ai/docs/websets/api/how-it-works.md)、[浏览结果](https://exa.ai/docs/websets/dashboard/walkthroughs/Exploring-your-results)、[最佳实践](https://exa.ai/docs/websets/best-practices)

### 5.2 Yutori Scouts（2025 年）

- **做什么**：用一句话设一个"侦察员"，它在云端持续盯着网上的某件事，必要时操作浏览器，**只在有相关更新时才通知**。也有开发者接口。后来又出了 Yutori Delegate。`摘要·一手 + 二手`
- **可借鉴**："没有新东西就不打扰"是默认行为。对我们的周更话题（世界模型、具身）尤其合适：没动静的那周不必硬凑。
- **短板**：报告长什么样、有没有反馈机制，`未搜到`（专门搜了一次没搜到）。有第三方称一次运行平均调用 76 个代理、约 0.35 美元，未经 Yutori 自己的材料证实。
- **来源**：[Introducing Scouts](https://yutori.com/blog/introducing-scouts)、[架构博客](https://yutori.com/blog/building-the-proactive-multi-agent-architecture-powering-scouts)、[文档](https://docs.yutori.com/)

### 5.3 Parallel Monitor API

- **做什么**："一直开着的搜索"。定义一个查询，按 1 小时到 30 天的周期跑，有新的相关信息就推到 webhook。可查历史执行记录，有"模拟事件"接口用来测试。`摘要·一手（文档摘要）`
- **可借鉴**：**模拟事件接口**。监控规则写完能立刻测，不用等真事件发生。和 NewsBlur 的"保存即回放"是同一个道理。
- **短板**：还在 alpha，文档里 v1alpha 和 v1 两种路径并存。
- **来源**：[产品页](https://parallel.ai/products/monitor)、[webhook 文档](https://docs.parallel.ai/monitor-api/monitor-webhooks)

### 5.4 通用助手里的"定时任务"

ChatGPT Scheduled Tasks（2026-06）、Perplexity Tasks、Gemini 的同类功能，本质相同：一句提示词加一个频率。优点是零配置。缺点是没有信源表、没有去重、没有历史对比、没有反馈。它们是我们这套系统的"最低配置对照组"：如果 Frontier Atlas 的日报不比"让 ChatGPT 每天早上总结一下 AI 新闻"明显好，那些额外的机制就白做了。**建议拿它当基线**。

---

## 6. 判断与预测追踪类

### 6.1 Fatebook（Sage Future）

- **做什么**：最快地记一条预测并跟踪。网页、Slack、Discord、Chrome 和 Firefox 扩展。开源。`摘要·二手（LessWrong / EA Forum 的官方发布帖）`
- **最值得借鉴**：
  - **到期邮件提醒你判定，三个选项：YES / NO / AMBIGUOUS**。"说不清"是正式的一档。
  - 判定后自动累计：Brier 分、相对 Brier 分（和同题其他人比）、校准图。
  - **记一条预测的成本极低**：浏览器扩展一个快捷键弹出输入框；预测链接贴到别处会变成可交互的嵌入卡片。
  - 可导出全部预测为 CSV。
- **短板**：
  - 只有"问题 + 概率 + 判定日"，**没有证据字段**，不记录"我为什么这么想"。这正是我们论点结构多出来的部分。
  - 标签只加在问题上；按标签分别看校准是用户提过的需求，是否已做 `未搜到`。
  - 浏览器扩展最后更新是 2024 年（Chrome 2024-02，Firefox 2024-10），2025–2026 的新动向 `未搜到`。可能处于维护状态。
- **来源**：[发布帖](https://www.lesswrong.com/posts/yS3d46m23wRKDQobt/introducing-fatebook-the-fastest-way-to-make-and-track)、[GitHub](https://github.com/Sage-Future/fatebook)、[Chrome 扩展](https://chromewebstore.google.com/detail/fatebook-for-chrome/bbmkpfopjckjieficoddmcjmlkggillm)

### 6.2 Metaculus（已有调研，只补个人记录相关）

- **私有问题**：可以写一个只有自己看得到的问题，自己判定，然后用平台现成的战绩工具（Brier、校准曲线）。`摘要·二手（LessWrong 讨论）`
- **Reaffirm Predictions**（2025 年的功能）：帮你找出需要更新的预测，对仍然坚持的一键"再确认"。`摘要·二手（EA Forum 帖）`
  - 对我们：论点的置信度长期不动，有两种情况——"我看过了，没变"和"我忘了"。"再确认"把两者分开。每周盲标时顺手列出 30 天没动过的论点，一键确认或修改。
- **Key Factors**：问题页上有"关键因素"区，用户可以添加"可能影响这个预测的因素"。`摘要·一手（问题页摘要）`。它的发布时间、是否有方向和权重，`未搜到`（搜了两次）。
- **社区经验**：个人校准要一两年、几百条预测才有意义。`摘要·二手`。这和 sota-intel-and-credibility 里"十几条论点画不出校准曲线"的结论一致。
- **来源**：[Metaculus FAQ](https://metaculus.com/faq)、[State of Metaculus](https://forum.effectivealtruism.org/posts/nYDrSmBPmSteERG8n/the-state-of-metaculus)、[个人预测讨论](https://lesswrong.com/posts/9KKwukomzKnaApra2/personal-predictions-for-decisions-seeking-insights)

### 6.3 Manifold

- 结论：**不适合做个人预测记录**。它曾有每个用户的校准页，有用户帖子称后来被拿掉了，理由是"盈利已经能说明水平"；现状 `未搜到`。有未公开市场和自己判定的市场，但社区自己指出自判市场会让校准数字失真。`摘要·二手（站内讨论）`
- **来源**：[站内讨论](https://manifold.markets/GazDownright/will-manifold-bring-back-calibratio)、[全站校准页](https://manifold.markets/calibration)

### 6.4 把"论点"和证据挂钩的产品：投资论点追踪器

2026 年出现了一批面向个人投资者的"论点监控"工具（Ascend、Walnut、Helm Terminal、MyThesis、ThesisLoop 等）。**来源几乎全是厂商自述，没有独立评测，下面只取设计思路，不代表这些产品好用。** `摘要·二手，厂商自述`

值得借鉴的三个概念：

| 概念 | 意思 | 对应我们 |
|---|---|---|
| 论点锁定（thesis lock） | 论点写下后原文不可改，只能追加修订记录 | 论点文件的"原始陈述"段落只追加不覆盖。Git 能查历史，但应在文件结构上就分开"当初怎么说"和"现在怎么看" |
| 推翻条件（kill criteria） | 事先写好"看到什么就说明我错了"，要具体到可观察的事实 | 我们已有"判定标准"。检查它是否具体到能被一条信号直接触发 |
| 证据来源和时间戳 | 没有时间戳、方法、证据链和历史记录的预测，事后总能被改写 | 每条正反证据链接到具体信号和采集日期 |

Ascend 声称能把推翻条件对着财报和新闻自动判定。我们的推论：自动判定可以做成"AI 提议、人确认"，和日报 PR 同一个流程。

- **来源**：[Walnut](https://walnutinvest.com/resources/how-to-build-an-investment-thesis-with-ai)、[Ascend（Product Hunt）](https://www.producthunt.com/p/ascend-14/ascend-13)、[AllMind 声称台账方法](https://allmind.ai/research/ai-investment-thesis-validation-diligence)

**没搜到的**：面向"技术趋势判断"而非投资的同类商业产品。这一格目前是空的。

---

## 7. 用 Claude artifact 装成 app 的公开案例

### 7.1 功能本身（2026-11-24 测试版）

全部 `摘要·二手`，多家一致。Anthropic 自己的说明页是 [claude.com/resources/articles/install-as-app](https://claude.com/resources/articles/install-as-app)，本次没能打开。

| 项 | 说法 |
|---|---|
| 是什么 | 在 Claude 桌面版里把一个 artifact 装成独立应用，有自己的图标和窗口 |
| 要求 | Claude 桌面版 6.28899.0 以上；macOS 13 或 Windows 10 以上 |
| 装在哪 | macOS 在用户目录的 Applications 下的 Claude Apps 文件夹，可被 Spotlight 搜到；Windows 在开始菜单和桌面快捷方式 |
| 能做什么 | 发通知、注册全局快捷键、窗口置顶、在菜单栏或系统托盘放控件。每项单独授权 |
| 读写本地文件 | 需要"完整电脑访问"权限：可运行程序、读写删文件而不逐次询问。只能授给自己做的应用，或同组织的人做的（Team / Enterprise） |
| **必须联网并登录** | 离线不能用 |
| **用量** | 应用向 Claude 发的请求计入你的套餐额度 |
| **更新** | 装好的应用会跟随 artifact 的后续修改。修改后权限是否要重新确认，两个来源说法不同，官方表述 `未搜到` |
| 审核 | Anthropic 不审核应用 |

**对 Frontier Atlas 的含义（我们的推论）**

- 好处：读本地 Git 仓库里的 Markdown、到点发通知、菜单栏显示"今天有 N 条待审"，这三件事它都能做，而且不用自己打包应用。
- 约束一：离线不能用，所以它只能是**壳**。事实源必须仍是仓库里的文件，换任何编辑器都能读。
- 约束二：标注数据要**写回文件**，不能只存在应用内部。否则应用一出问题，反馈就丢了。
- 约束三：测试版发布才 10 天，行为还可能变。先做只读的阅读界面，再加写入。
- 约束四："完整电脑访问"权限很大。应用里的写操作应限定在仓库的固定子目录。

### 7.2 搜到的公开案例

| 案例 | 内容 | 和我们的相关度 | 核实 |
|---|---|---|---|
| "AI 幕僚长"每日简报（Matt Paige，Substack） | 作者把自己的每日简报做成 artifact 再装成桌面应用，并写了教程 | **最接近**。但只看到标题和一句描述，具体怎么读文件、怎么刷新 `未搜到` | `摘要·二手` [链接](https://mattpaige68.substack.com/p/i-turned-my-ai-chief-of-staff-into) |
| 菜单栏仪表盘（ceos3c） | 一句提示词生成的菜单栏小应用，显示频道数据 | 证明菜单栏形态可行 | `摘要·二手` [链接](https://www.ceos3c.com/ai/claude-artifacts-desktop-apps/) |
| 番茄钟（Anthropic 的示例） | 菜单栏计时器 | 低 | `摘要·二手` |
| 每日订单追踪（示例提示词） | 示例 | 低 | `摘要·二手` [链接](https://aialvin.substack.com/p/turn-any-claude-artifact-into-a-desktop) |

**没搜到的**：用这个功能做 RSS 阅读器、资讯面板或个人知识库的公开案例。专门搜了一次。功能太新，合理。

**相邻但不是同一个东西**：2026 年有不少人用 Claude Code 或 Claude 桌面版加本地文件夹做"个人操作系统"式的每日简报（例如一个文件夹存所有文件，每天 6:30 重建一页"The Brief"）。有一篇指南提醒：本地定时任务要求机器开着且醒着；云端任务不受此限，但读不到本地文件。`摘要·二手，个人博客`。这和我们"云端采集 + PR 交付 + 本地阅读"的分工一致。

---

## 8. 对 Frontier Atlas 的建议

### 8.1 建议吸收

按投入从小到大排。

| # | 做法 | 来自 | 落到哪里 | 为什么 |
|---|---|---|---|---|
| 1 | 日报分两层："要紧"和"知道就行"；标题由 AI 按事实重写，原标题作副标题 | Google CC、Artifact | 日报模板 | 改模板就行。高炒作源的标题不该原样进日报 |
| 2 | 论点和预测的判定加第三档"说不清"；到期自动提醒 | Fatebook | 判断层 | 强行二选一会污染准确率 |
| 3 | 论点"原始陈述"只追加不覆盖；每周列出 30 天未动的论点，一键"再确认" | 论点追踪器、Metaculus Reaffirm | 判断层、每周盲标 | 区分"看过没变"和"忘了" |
| 4 | 分诊结果对全部约 150 条都存"逐条规则是否满足 + 理由" | Exa Websets | 分诊、封存 | 90 天回看时才能定位是哪条规则的问题 |
| 5 | 改判原因落成一条有作用域（单源 / 一类源 / 全局）的规则；有一页集中列出所有生效的规则和它们的来历 | NewsBlur | 反馈、信源迭代 | 反馈要变成人读得懂、能撤销的东西 |
| 6 | **规则变更在合并前对过去 7–14 天的封存信号回放，PR 里列出差异** | NewsBlur、Parallel 的模拟事件 | 信源和规则迭代 | 这是本次调研最有价值的一条。把规则验证从 90 天缩短到当场 |
| 7 | 在阅读的地方反馈：选中一句话直接标"有用 / 无用 / 存疑"；改判是就地的一个输入框 | NewsBlur、Google CC | app 形态 | 反馈入口离阅读越远，给的反馈越少 |
| 8 | 实体页：点日报里的机构、模型、人，到它的时间线 | Particle | app 形态、来时路 | "来时路"的自然入口 |
| 9 | 没动静就不硬凑；长期没被打开的栏目自动降频或暂停 | Yutori Scouts、ChatGPT 定时任务 | 日报 | "最多 10 条"应该是上限，不是配额 |
| 10 | 每月给"被标为有用的信号"做一次来源和立场画像 | Ground News My News Bias | 信源迭代 | 检查反馈闭环有没有把口味越收越窄 |

### 8.2 不建议

| 做法 | 来自 | 为什么不 |
|---|---|---|
| 从行为（点了什么、读了多久、聊过什么）隐式推断兴趣 | Pulse、Artifact、Discover 类 | 一个人的数据量撑不起来；学到什么用户看不见。Pulse 的下线是最近的例子 |
| 自己做音频简报 | Huxe、Daily Listen | 已是平台标配，Huxe 因此关停。需要时接现成的语音合成 |
| 关键词和正则作为主要筛选手段 | NewsBlur 的老功能 | 前沿话题说法太多变。只用于硬性排除 |
| 左右两分的立场对照 | Particle、Ground News | 我们的分歧轴不是左右。用已有的口味画像 |
| 把桌面应用当事实源，或把标注只存在应用里 | — | 应用必须联网登录，且功能还在测试。文件才是事实源 |
| 用市场或积分来给自己的预测打分 | Manifold | 自判市场会让校准失真，平台自己都拿掉了个人校准页 |
| 一上来就给应用"完整电脑访问"并做写入 | Claude 装成应用 | 权限大、功能新。先只读 |

### 8.3 值得你亲自试用的

| 产品 | 试什么 | 为什么要亲手试 | 成本 |
|---|---|---|---|
| **NewsBlur**（Premium Archive） | 导入 20–30 个现有信源，用一周训练器；重点试自然语言规则的"保存即回放"和 Manage Training 页 | 这是唯一把显式反馈做到这么细、还在积极迭代的产品。本次调研没能打开它的博客原文，交互细节只有亲手用才看得清。也能直接感受"规则多了以后乱不乱" | 约 99 美元/年，可先看免费档 |
| **Fatebook** | 把现有的 5–10 条论点各拆一条预测记进去，等第一封判定提醒 | 感受"记一条预测只要 10 秒"是什么体验，以及缺了证据字段有多不方便。免费、开源，代码可以直接读 | 免费 |
| **ChatGPT 定时任务**（或 Perplexity Tasks） | 设一个"每天早上总结前沿模型、Agent、世界模型、具身的重要动向，最多 10 条"，跑两周 | 当基线。每周盲标时把它的输出混进去比一比。如果分不出好坏，说明我们的额外机制还没产生价值 | 已有订阅即可 |
| **Claude 装成应用** | 先做一个只读的"今日日报"小应用：读仓库里当天的 Markdown，菜单栏显示待审条数，到点通知 | 功能才出 10 天，文档和二手报道在更新权限等细节上互相矛盾。花一小时试出真实行为，比再搜十次有用 | 已有 |
| **Readwise Reader**（如果你已经在用） | 试官方 MCP 的"分诊收件箱"技能；看日报链接送进 Reader、高亮再导出是否顺 | 判断长文阅读要不要自己做。很可能不用 | 已有订阅则无额外成本 |
| **Exa Websets**（可选） | 建一个"过去 30 天发布的具身智能新模型或新数据集"的集合，设两三条标准，看它的逐条理由长什么样 | 看 evaluations 的实际形态，决定我们的分诊记录格式 | 按量计费，价格未搜到 |

不必试：Particle、Ground News（大众新闻，看介绍就够）、Inoreader（团队监控取向）、Manifold、各家投资论点追踪器（只取概念）。

### 8.4 本次没能确认、建议后续补查的

1. NewsBlur 四篇博客原文里的界面截图和打分优先级细节（建议直接试用代替）。
2. Anthropic 关于"装成应用"的官方帮助页：artifact 修改后权限何时重新确认；本地文件访问的范围能否限定到某个目录。
3. Matt Paige 那篇"AI 幕僚长"文章的具体做法。
4. Metaculus Key Factors 的结构（是否有方向、强度、投票）。
5. Fatebook 2025–2026 年是否还在更新，以及是否已支持按标签看校准。
6. Google CC 现在是否还单独存在，还是已并入 Gemini Daily Brief。
7. Yutori Scouts 的报告格式和反馈机制。

### 8.5 需要放开的网络域名

如果之后要在这个环境里打开原页核实，需要在会话的网络设置里允许这些域名：`openai.com`、`help.openai.com`、`blog.newsblur.com`、`readwise.io`、`exa.ai`、`techcrunch.com`、`en.wikipedia.org`、`newsletter.failory.com`。本次这八个都无法解析；其他域名没有试。
