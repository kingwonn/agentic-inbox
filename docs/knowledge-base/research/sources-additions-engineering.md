# 信息源补充：工程实践方向（AI infra、Harness、AI native 开发、X 账号）

> 核实日期：2026-12-04。配套文件：[`sources-additions-engineering.yaml`](./sources-additions-engineering.yaml)（64 个新候选源 + 52 个 X 账号）。
> 这是对 [`sources.yaml`](./sources.yaml) 的补充草稿，没有改动原文件。绝大多数条目只看到了搜索摘要，订阅地址大部分没有实测。

## 0. 结论先行

1. **新增 64 个候选源，建议首批启用 15 个**，30 个试用，19 个只观察。另给出 52 个 X 账号，建议首批只采 15 个。
2. **三块里 Harness 和 AI native 开发的材料很多，而且质量不错。** 2026 年 Uber、DoorDash、Dropbox、Stripe、Spotify、Cursor 都写了带具体数字的长文。AI infra 的公司博客也够用，但**写 infra 的个人博客几乎没找到**，这块的个人声音主要在 X 上。
3. **公司工程博客最大的麻烦是订阅。** 64 个源里 49 个没有找到订阅地址。能按 AI 标签订阅的只确认了 3 家（Cloudflare、DoorDash、Vanishing Gradients），其余要抓分类页或按关键词过滤。
4. **X 可以低成本做，不需要全量监控。** 建议两层：先用 AINews（每天汇总 X 上的讨论）免费覆盖大面；再用官方 API 按量付费只拉 15 个账号，估算每月 10 美元左右。第三方桥接（RSSHub、Nitter）在 2026 年基本不可靠。
5. **播客不建议一上来就自己转写。** 先用有官方文字稿的节目，其次是第三方已有的转写，最后才是自己跑转写。

### 最值得先启用的（按三块 + X 分别给）

**AI infra（3 个）**

| 源 | 理由 |
|---|---|
| vLLM Blog | 开源推理引擎的事实标准之一，有确认的 RSS，全部文章都相关 |
| Cloudflare Blog（agents 标签） | 有按标签的 RSS；既写 agent 运行环境（沙箱、Code Mode），也写自己内部怎么用 |
| Hugging Face Blog（试用，但建议第一批就接） | 唯一能直连核实的 infra 源；可以直接读它的 GitHub 索引文件并按标签过滤 |

**Harness 工程（4 个）**

| 源 | 理由 |
|---|---|
| Cursor Blog（Research 分类） | 直接讲 harness 怎么做，是最对口的一手材料 |
| DoorDash Engineering（LLM 分类） | 2026 年最系统的生产 agent 案例，分五篇讲；已有 AI 专属分类 |
| Dropbox Tech（Machine Learning 分类） | 上下文工程和评测的做法可以直接借鉴；有确认的全站 feed |
| Hamel Husain | 评测讲得最清楚，对工具保持怀疑；有确认的 RSS |

**AI native 开发（4 个）**

| 源 | 理由 |
|---|---|
| Uber Engineering | 你点名的。给了规模化的真实数字（70% 以上 PR 来自 agent、成本下降幅度） |
| The Pragmatic Engineer（通讯 + 播客） | 靠一手访谈写各公司内部怎么用 AI 开发，会追问数据 |
| Armin Ronacher | 资深工程师全力用 agent 写代码的持续记录，既投入又挑剔 |
| Vercel Blog | 你点名的。同时是 agent 基础设施的卖方和重度用户 |

**X（先做这两件）**

| 做法 | 理由 |
|---|---|
| 启用 AINews | 每天汇总 X、Reddit、Discord 上的 AI 讨论，不花钱就能知道"X 上今天在聊什么" |
| 官方 API 拉 15 个优先级 1 的账号 | 只拉必须看原话的人：@bcherny、@trq212、@thsottiaux、@dexhorthy、@HamelHusain、@karpathy、@steipete、@badlogicgames、@mitchellh、@GergelyOrosz、@tobi、@tri_dao、@bernhardsson、@charles_irl、@dotey |

另外两个建议启用但不产生日常信号的：ZenML LLMOps Database（做专题时用来查案例）和 Anthropic System Cards（追"来时路"用）。

## 1. 方法与局限

- 约 60 次 WebSearch，5 轮 curl 直连探测，2 次 WebFetch（都被会话网络策略拒绝）。比原计划的 40–60 次搜索略多，因为调研中途范围调整，加了 AI infra 和 X 两块。
- **本环境几乎连不上任何目标站点。** 试了 14 个公司博客和个人博客的订阅地址，全部失败。能直连的只有 `anthropic.com`、`raw.githubusercontent.com`、`pypi.org`。x.com 也连不上。
- 所以 64 个源里，54 个是 `search`（只看到搜索摘要），5 个是 `direct`，5 个是 `unverified`（全凭印象）。
- `direct` 的 5 个：Hugging Face Blog（读到它在 GitHub 上的索引文件，最新一条是今天）、OpenAI Cookbook（读到 `registry.yaml`，最新一篇 2026-10-23）、Claude Cookbooks、Jason Liu 博客（读到源仓库）、Anthropic System Cards 页面。
- **没有编造订阅地址。** 有几个地址我有印象（例如 Eugene Yan 的 `/rss/`、Armin Ronacher 的 `/feed.atom`、Hugging Face 的 `/blog/feed.xml`），但这次没能确认，所以 `feed_url` 留空，印象写在 `notes` 里。
- **X handle 没有一个是在 x.com 上直接核实的。** 52 个里 30 个在搜索结果里出现过（多数是 digg.com 的 X 账号页这类第三方聚合页），22 个是凭印象填的。

置信度低的地方：

- 所有"每周条数"都是估计。
- 搜索摘要里的日期经常互相矛盾（同一篇文章在不同页面上日期不同），`notes` 里写明了。
- 公司文章里的数字（PR 占比、成本降幅等）都来自摘要，没有读到原文。入库前要回原文核对。
- 几条只有单一二手来源的说法没有采信，只在备注里提到：Anyscale 被 Nscale 收购、Meta 发布编码 agent Muse Code、"goose 替代了 40% 工程师"（这条是标题党）。

## 2. 概览统计

| 分块 | 数量 | 首批启用 | 试用 | 只观察 |
|---|---|---|---|---|
| AI infra | 14 | 2 | 8 | 4 |
| Harness 工程 | 30 | 7 | 11 | 12 |
| AI native 开发 | 17 | 5 | 10 | 2 |
| 具身 / 世界模型 | 2 | 0 | 1 | 1 |
| X 间接覆盖（AINews） | 1 | 1 | 0 | 0 |
| 合计 | 64 | 15 | 30 | 19 |

说明：分块按 yaml 里的 `track` 字段统计。个人博客、案例库、播客都归到它主要讲的那一块，所以 Harness 的数字偏大。

- 级别：一级 39，二级 23，三级 2。
- 类型：media 38、podcast 10、rss 9、github 3、newsletter 2、conference 2。
- 语言：英文 60，中文 4（全是播客）。
- 核实：direct 5，search 54，unverified 5。
- 订阅地址：search 确认 6 个，按平台规则推出 9 个，没有找到 49 个。

## 3. 候选表

状态一列：启用 / 试用 / 观察。完整画像见 yaml。

### 3.1 AI infra

| 源 | 状态 | 最近活动 | 订阅 | 怎么只取相关内容 |
|---|---|---|---|---|
| vLLM Blog | 启用 | 2026-11-18 | 有 RSS（搜索确认） | 不用过滤 |
| Cloudflare Blog | 启用 | 2026-04 之后 | 有按标签的 RSS（搜索确认） | 只订 `/tag/agents/rss`，也可加 `/tag/ai/` |
| Hugging Face Blog | 试用 | 2026-12-04（直连） | 轮询 GitHub 上的 `_blog.yml` | 按标签：agents、evaluation、inference、robotics |
| SGLang（lmsys.org 博客） | 试用 | 2026-11-17 | 只有 GitHub Releases（规则推出） | 博客里混有 Arena 文章，按标题过滤 |
| NVIDIA Technical Blog | 试用 | 2026-09-22 | 没找到 | 只抓 `inference-performance` 等标签页 |
| Baseten Blog | 试用 | 2026-06 | 没找到 | 关键词过滤，去掉融资和合作公告 |
| Together AI Research Blog | 试用 | 2026-05 | 没找到 | 只取 research-blog 页 |
| Anyscale Blog | 试用 | 2026-09-08 | 没找到 | 关键词：Ray Serve LLM、routing |
| Modal Blog | 试用 | 未知 | 没找到 | 未核实，启用前先确认地址 |
| Fireworks AI Blog | 观察 | 2026-11-04 | 没找到 | 多为模型上架公告 |
| Databricks Blog | 观察 | 2026 | 没找到 | 只看 agent-bricks 标签 |
| 《Inference Engineering》（书） | 观察 | 2026 | 不适用 | 一次性参考资料，附录有阅读清单 |
| MLSys Industry Track | 观察 | 2026-05 | 不适用 | 一年看一次 |
| Software Engineering Daily（播客） | 试用 | 2026-03 | 没确认 | 按标题挑 AI 基础设施的几期；有官方文字稿 |

### 3.2 Harness 工程

| 源 | 状态 | 最近活动 | 订阅 | 怎么只取相关内容 |
|---|---|---|---|---|
| Cursor Blog | 启用 | 2026-04-30 | 没找到 | 只抓 `topic/research` 分类页 |
| DoorDash Engineering | 启用 | 2026-08 | 分类 feed（规则推出） | 已有 LLM 专属分类 |
| Dropbox Tech | 启用 | 2026-11-05 | 全站 feed（搜索确认） | 按链接路径只留 `/machine-learning/` |
| Hamel Husain | 启用 | 2026-09-30 | 有 RSS（搜索确认） | 不用过滤 |
| Eugene Yan | 启用 | 2026-05-27 | 没确认 | 不用过滤；可走邮件订阅 |
| ZenML LLMOps Database | 启用 | 2026 | 不适用 | 按需检索，不订阅 |
| Anthropic System Cards | 启用 | 2026-12-04（直连） | 没有 | 每周抓一次页面 |
| OpenAI Cookbook | 试用 | 2026-10-23（直连） | 轮询 `registry.yaml` | 按标签过滤 |
| Replit Blog | 试用 | 2026-10 | 没找到 | 只抓 eng 和 ai 分类页 |
| Cognition Blog | 试用 | 2026-11 | 没找到 | 关键词过滤，宣传成分重 |
| Amp News | 试用 | 2026-11-12 | 没找到 | 量小，不用过滤 |
| HumanLayer Blog | 试用 | 未知 | 没找到 | 量小，不用过滤 |
| Pinterest Engineering | 试用 | 2026-03-19 | Medium feed（规则推出） | 关键词：agent、LLM、MCP |
| Jason Liu | 试用 | 未知 | 没确认 | 量中等，带货味较重 |
| Vanishing Gradients（播客） | 试用 | 2026-04-13 | 按标签 RSS（搜索确认） | 订 agents 标签 |
| 42章经（播客） | 试用 | 2026-03-14 | 没确认 | 人工挑期 |
| AI Engineer 演讲库 | 试用 | 2026-07 | 有机器可读索引（未实测） | 按主题筛 |
| InfoQ | 试用 | 2026-11 | 没确认 | 只当发现线索 |
| 观察（12 个） | 观察 | — | — | Claude Cookbooks、Google Developers Blog、Notion、Intercom、LinkedIn、Shreya Shankar、Chip Huyen、Drew Breunig、Training Data、MLST、OnBoard!、晚点聊 |

### 3.3 AI native 开发

| 源 | 状态 | 最近活动 | 订阅 | 怎么只取相关内容 |
|---|---|---|---|---|
| Uber Engineering | 启用 | 2026-11-23 | 没找到 | 关键词过滤；注意各国子路径去重 |
| Vercel Blog | 启用 | 2026-11-16 | 没确认；有 `blog.md` 索引（未实测） | 标签页 `?tag=ai` 或关键词 |
| The Pragmatic Engineer | 启用 | 2026-10 | Substack feed（规则推出） | 标签页 `/t/ai-engineering`；付费文章只有开头 |
| Armin Ronacher | 启用 | 2026-06-23 | 没确认 | 不用过滤 |
| Pragmatic Engineer Podcast | 启用 | 2026 | 没确认 | 人工挑期 |
| Shopify Engineering | 试用 | 2026-04-22 | 没找到 | 已有 AI 专属主题页；更新很慢 |
| Stripe Dev Blog | 试用 | 2026-02 前后 | 没找到 | 主题页 developer productivity |
| Ramp Engineering | 试用 | 未知 | 没找到 | 量小；不要采 ramp.com/blog |
| Spotify Engineering | 试用 | 2026-06 | 没找到 | 标签页 developer-experience |
| Meta Engineering | 试用 | 2026-11-18 | 分类 feed（规则推出） | 只订 ml-applications 分类 |
| GitHub Blog | 试用 | 2026 | 分类 feed（规则推出） | 只订 ai-and-ml，可再收窄到 coding-agent 标签 |
| Factory News | 试用 | 2026-05-27 | 没找到 | 量小 |
| Block / goose | 试用 | 2026-08-18 | 没找到 | 内容分散在三个站 |
| How I AI（播客） | 试用 | 2026-10 | 没确认 | 人工挑期 |
| 十字路口（播客） | 试用 | 2026-10-18 | 没确认 | 人工挑期 |
| 观察（2 个） | 观察 | — | — | Netflix TechBlog、Geoffrey Huntley |

你点名的五家里：Vercel、Uber 建议启用；Shopify 试用（博客更新太慢，Shopify 的做法更多出现在 CEO 的 X 账号上）；OpenAI 和 Anthropic 的工程博客已在原清单里，这次补了 OpenAI Cookbook 和 Anthropic System Cards。

### 3.4 具身与世界模型（只留 2 个）

| 源 | 状态 | 说明 |
|---|---|---|
| Waymo Blog | 试用 | 原清单没有 Waymo。2026-02 的 Waymo World Model 是世界模型真正用在生产里的少数例子 |
| Boston Dynamics Blog | 观察 | 2025-08 那篇 LBM 文章是少见的具身工程方案文，但之后没有搜到新文章 |

## 4. X 精选名单（52 个）

完整字段见 yaml 的 `x_accounts`。这里按方向列出，**粗体是建议首批采集的 15 个**。标 `?` 的 handle 是凭印象填的，没有搜索结果佐证。

| 方向 | 账号 |
|---|---|
| Harness（15） | **@bcherny**、**@trq212**、**@thsottiaux**、**@dexhorthy**、**@HamelHusain**、@_catwu、@alexalbert__、@sh_reya、@hwchase17?、@claudedevs、@OpenAIDevs?、@jxnlco、@eugeneyan、@simonw?、@swyx? |
| AI native 开发（19，含中文 3） | **@karpathy?**、**@steipete**、**@badlogicgames?**、**@mitchellh**、**@GergelyOrosz**、**@tobi**、**@dotey?**、@mitsuhiko?、@Steve_Yegge?、@thorstenball?、@thdxr、@mntruell、@rauchg、@vista8、@GeoffreyHuntley?、@kieranklaassen、@ericzakariasson、@amasad、@oran_ge |
| AI infra（12，含中文 1） | **@tri_dao**、**@bernhardsson**、**@charles_irl**、@philipkiely、@woosuk_k、@lm_zheng、@soumithchintala?、@vllm_project?、@ggerganov?、@awnihannun?、@dylan522p?、@karminski3? |
| 前沿模型（6，含中文 1） | @OfficialLoganK、@op7418?、@sama?、@natolambert?、@ArtificialAnlys?、@_akhaliq? |

选人的标准：

- **一手**：优先选做产品的人（Claude Code、Codex、vLLM、Modal 的负责人或核心工程师），他们说的是原话，不是转述。
- **有反对意见**：特意放了几个对主流做法持保留态度的人，例如 @badlogicgames（主张极简 harness）、@mitchellh（态度克制的资深工程师）、@GergelyOrosz（会泼冷水）、@HamelHusain（批评流于形式的评测）、@thdxr（常唱反调）。
- **利益相关要记着**：52 个里大多数人在为自己的产品说话。yaml 里每个账号都写了利益相关和炒作倾向。CEO 账号（@sama、@rauchg、@amasad）炒作分最高，只在需要原话时用。
- **已被别处覆盖的不重复采**：Simon Willison、swyx、Nathan Lambert、SemiAnalysis、Artificial Analysis 在原清单里已经有博客或通讯，X 上列为优先级 3。

需要你知道的几点：

- 原清单 `x-watchlist` 条目里的具身和世界模型账号（LeCun、Fei-Fei Li、Jim Fan、Sergey Levine 等 12 个）这次没有动，也没有核实，因为范围收窄到了工程实践。
- 中文账号只找到 5 个，其中 3 个的 handle 没能确认。一份"2026 年 129 个中文 X 博主"清单在搜索结果里出现了，但页面打不开，没能用上。
- @mntruell 的搜索摘要里出现了 SpaceXAI 字样，和"Cursor CEO"的印象不符。没有核实，采集前请先看一眼他的主页。

## 5. X 的采集办法

### 5.1 四条路

| 办法 | 成本 | 可行性 | 风险 |
|---|---|---|---|
| **间接覆盖**：AINews、Simon Willison、Pragmatic Engineer 等已经在汇总 X | 0 | 高，今天就能用 | 是别人筛过、模型摘要过的，会漏会错；看不到原话 |
| **官方 API 按量付费** | 读一条帖子 0.005 美元 | 高 | 价格和规则变得快，要设预算上限 |
| **第三方桥接**（RSSHub、Nitter 类） | 0 | 低 | 见下 |
| **手动**：在 X 上建一个 List，每周挑几条转发到采集邮箱 | 你的时间 | 高 | 靠人坚持 |

### 5.2 官方 API 的价格和估算

来自搜索摘要里的 X 官方文档和几篇 2026 年的第三方整理，没有打开官方定价页核对：

- 2026 年起 X API 只有按量付费，原来每月 200 美元的 Basic 档已取消（一处记录的生效日期是 2026-04-28）。
- 读帖子每条 0.005 美元，读用户资料每个 0.010 美元。同一条帖子在同一个 UTC 日内重复读只计一次。
- 按量付费每月上限是 200 万还是 300 万条，各来源说法不一。我们的用量差三四个数量级，不受影响。
- 没有找到"时间线接口"的单独价格。按"每返回一条帖子计一次"推算，这是我的推断，不是官方数字。

估算（假设每个账号每天 5 条原创帖，不拉回复）：

| 采集范围 | 每天读取 | 每天费用 | 每月费用 |
|---|---|---|---|
| 15 个账号（优先级 1） | 75 条 | 约 0.4 美元 | 约 11 美元 |
| 32 个账号（优先级 1 + 2） | 160 条 | 约 0.8 美元 | 约 24 美元 |
| 全部 52 个 | 260 条 | 约 1.3 美元 | 约 39 美元 |

"每天 5 条"是估计，没有实测。重度发帖的人（例如 @steipete）会远超这个数，要给每个账号设每日上限。

### 5.3 第三方桥接为什么不建议

- **Nitter 类基本没了。** 一个厂商页面（更新于 2026 年底）称 XCancel 在 2026-10-27 因法律程序暂停，nitter.net 返回 410，剩下的小实例随时可能停。
- **RSSHub 的 X 路由要用登录账号的 cookie**，而且经常坏：2026 年有多个修复请求在处理接口 404 和查询 ID 变更。
- 用自己的账号 cookie 去抓，有被封号的可能。这次没有找到封号概率的数据，只能说风险存在。要用的话只能用小号。
- 这条路也违反 X 的服务条款。是否采用留给你决定，我的建议是不用。

### 5.4 建议

1. **现在就做**：启用 AINews（走邮件订阅进采集邮箱）。它加上原清单里的 Simon Willison、Latent Space，已经能覆盖 X 上大部分工程讨论。
2. **跑两周后再决定第二步**：如果发现经常需要回 X 找原话，就开官方 API，只拉 15 个优先级 1 的账号，每天一次，预算上限设每天 0.5 美元。
3. **每个账号每天合成一条信号**，不要一帖一条。否则 15 个账号就会给日报多加 75 条信号，分诊成本会涨一半。
4. **拉之前先人工核一遍 handle**。22 个凭印象填的 handle 必须先在 X 上确认，否则会采错人。

### 5.5 和 PRD 非目标的关系

PRD 5.4 写的是"不全量监控 X/Twitter；只通过 newsletter、手动投递和少量 RSS 覆盖"。

这个方案没有推翻它，是把它收紧成了可执行的版本：

- 仍然**不做**全量监控：不搜关键词，不拉回复和转发链，不追实时。
- **新增**的只是一份固定名单（上限 50 个），每天批量拉一次。这和订阅 50 个博客的性质一样。
- 建议把 PRD 那一条改写为："不全量监控 X；只采集一份不超过 50 个账号的精选名单（每日一次），其余靠 newsletter 和手动投递。"改不改由你定。

## 6. 播客的采集方案

按新的范围，播客只留了和三块工程实践相关的 10 档（英文 6，中文 4；中文里 OnBoard! 和晚点聊未能确认近况）。原清单里的 Latent Space 仍然是这三块最对口的播客：2026 年它有 Baseten 的推理工程专场、NVIDIA 谈 agent 推理、Notion 和 GitHub 谈 agent。建议把它从试用提到启用。

### 6.1 我怎么判断"高品质"

三条：嘉宾是不是当事人；主持人会不会追问；有没有完整文字稿（有文字稿才能低成本进知识库）。

| 节目 | 嘉宾层级 | 深度 | 文字稿 | 建议 |
|---|---|---|---|---|
| Pragmatic Engineer Podcast | 高（Claude Code 负责人等） | 高，主持人是工程师 | 印象中节目页带，未确认 | 启用 |
| Latent Space（原清单） | 高 | 中高，提问友好 | 节目页带文字稿（搜索摘要可见） | 建议改为启用 |
| Software Engineering Daily | 中高（基础设施公司创始人） | 中 | **有官方文字稿文件**（搜索结果里直接出现了 .txt） | 试用 |
| Vanishing Gradients | 中高（开源作者、工程师） | 高 | 未确认 | 试用 |
| How I AI | 中（实际使用者） | 中低，偏演示 | 第三方有部分转写 | 试用 |
| Training Data（Sequoia） | 高（CTO 级） | 中，偏站台 | 印象中节目页带 | 观察 |
| MLST | 高（研究者） | 很高，但偏理论 | 未确认 | 观察 |
| 十字路口 | 中（创业者） | 中，投资视角 | Podwise 有逐期摘要 | 试用 |
| 42章经 | 中 | 中高，单主题 | 文字稿常被虎嗅转载 | 试用 |
| OnBoard! | 高（硅谷一线华人工程师） | 高 | 第三方有部分 | 观察，先确认是否还在更新 |

没有收录的：No Priors、Cognitive Revolution、Gradient Dissent、TWIML、Practical AI。这次没搜到它们 2026 年的近况，而且和三块工程实践的相关度不如上面几档。

### 6.2 拿文字的顺序

1. **官方文字稿**。Latent Space、Dwarkesh、Software Engineering Daily 有；Pragmatic Engineer、Training Data 印象中有。这几档直接抓节目页，不用转写。
2. **节目说明（show notes）**。大多数节目都有带时间轴的说明。只用来分诊（判断这一期值不值得处理）足够了。
3. **第三方已有的转写或摘要**。中文节目看 Podwise（搜索确认它收录了十字路口和 42章经）；42章经还可以用虎嗅上的转载稿。二手文字要标明来源。
4. **YouTube 字幕**。常用的 `youtube-transcript-api` 包还在维护（PyPI 上最新版是 2026-12-03），但它的说明文档明确写着：YouTube 封了大部分云厂商的 IP，在云上跑多半会失败，要配住宅代理。所以**在 GitHub Actions 里直接用它大概率不行**。这一点是直连读到的文档原文。
5. **自己转写**。放在最后。

### 6.3 自己转写的成本

量的估计：如果启用 6 档播客，每周大约 8 期、12 小时音频。

| 办法 | 单价 | 每周 12 小时的费用 | 说明 |
|---|---|---|---|
| Groq 托管的 Whisper | 约 0.04 美元/小时（一篇 2026 年第三方指南） | 约 0.5 美元 | 最便宜；单价未在官方页面核实 |
| OpenAI 的转写 API | 两个来源差别很大：印象中是 0.006 美元/分钟，一篇第三方文章写 0.02 美元/分钟 | 约 4–14 美元 | 需要到官方定价页确认 |
| 自己跑 faster-whisper | 0（用 GitHub Actions 的机器） | 0 | 见下 |

自己跑的可行性：faster-whisper 的官方基准是，13 分钟的音频用 small 模型在 CPU 上约 1–2.5 分钟，用 large 模型在 GPU 上约 1 分钟。照这个比例，GitHub Actions 的 CPU 机器跑一期 90 分钟的节目用 small 模型大约要 10–20 分钟。这是按比例推的，没有实测，而且 small 模型的中文和专有名词准确率会差一些。

**转写不是主要成本，后面的阅读才是。** 一期 90 分钟的节目大约 2 万多词。直接丢给分诊模型会很贵。建议先用便宜模型把每期压成 500 字摘要加 5–10 条带时间戳的要点，再进分诊。

### 6.4 建议

- 第一阶段只接有官方文字稿的 3 档：Latent Space、Pragmatic Engineer Podcast、Software Engineering Daily。不做任何转写。
- 中文两档（十字路口、42章经）先只抓节目说明做分诊，遇到值得深读的一期再手动处理。
- 跑一个月后，如果确实有好节目因为没文字稿进不来，再加 Groq 转写，预算每周 1 美元以内。
- 小宇宙的订阅地址这次仍然没能确认。搜索到的信息是：很多节目托管在别的平台，本身有公开 RSS；Podwise 导入小宇宙节目时借助了 RSSHub。建议优先找节目在 Apple Podcasts 上的 feed。

## 7. 对现有覆盖矩阵的影响

对照 `sources-review.md` 第 3 节。

**补上的：**

- **Harness 方向补了"用的人"。** 原来一级源几乎全是卖 agent 工具的厂商和框架仓库。现在加了十几家把 agent 用进生产的公司（Uber、DoorDash、Dropbox、Stripe、Spotify、Pinterest 等）。它们不卖 AI 产品，利益冲突比厂商弱。
- **评测的"解读"层。** 原矩阵里评测"几乎全在一级，缺解读"。Hamel Husain、Eugene Yan、Shreya Shankar 正好补这一格。
- **算力方向补了推理这一层。** 原来算力"薄，靠 SemiAnalysis 一家"，讲的是芯片和资本开支。现在加了 vLLM、SGLang、NVIDIA 技术博客和四五家推理云，讲的是推理怎么做快、怎么做便宜。
- **AI native 开发是新的一块。** 原清单没有这个角度。
- **X 从占位变成了可执行的名单。**
- **二级的工程视角。** 原来二级 24 个源里工程视角不多。这次加了 Pragmatic Engineer、Armin Ronacher 等，立场偏中性，有几个明确会泼冷水。

**没补上的：**

- **世界模型：基本没动。** 这次只加了 Waymo 一个。原报告指出的最大缺口——没有独立评测、没有持续输出的独立批评者——仍然在。这次范围收窄后也没有再找。
- **具身：基本没动。** 只加了 Boston Dynamics（只观察）。具身方向的"工程方案"类材料很少公开，公司多发视频少写文章。可比较的独立数据仍然缺。
- **AI infra 的个人声音。** 没找到持续写推理和训练基础设施的独立个人博客。这块的个人内容主要在 X 上（Tri Dao、Erik Bernhardsson、Charles Frye），所以 X 名单里 infra 账号的优先级给得高。
- **训练基础设施。** 找到的几乎全是推理。训练侧（集群调度、数据管线、成本）只有 Meta Engineering 和 MLSys 沾边。
- **中文工程实践。** 中文只有 4 档播客和 5 个 X 账号，没有找到一家写 AI 工程实践的中文公司技术博客。这次没有专门搜（美团、字节、阿里的技术博客值得下次查）。
- **怀疑派。** 新增源里立场偏乐观的仍占多数。真正持批评态度的只有 MLST（只观察）和 X 上的几个人。Harness 方向"说 agent 没那么好用"的系统性声音仍然少。
- **独立性。** 新增的 39 个一级源全是当事人自述。公司写自己用 AI 的成效，和厂商写自己的产品一样，都会挑好的说。Pragmatic Engineer 是目前唯一从外部去核实这些说法的源。

## 8. 首批启用数量的建议

现状：每天约 150 条信号，分诊约 6 美元，折合每条约 0.04 美元。

建议首批启用的 15 个源，估算带来的增量：

| 来源 | 每周新增信号（过滤后，估计） |
|---|---|
| 7 个公司博客（vLLM、Cloudflare、Cursor、Uber、Vercel、DoorDash、Dropbox） | 约 7 条 |
| 4 个个人博客和通讯 | 约 3–4 条 |
| AINews | 5 条（每条很长） |
| Pragmatic Engineer Podcast | 1 条 |
| ZenML、Anthropic System Cards | 接近 0（按需查、偶尔更新） |
| 合计 | 每周约 16–17 条，每天 2–3 条 |

也就是说，**15 个源全开，日信号量只涨 2% 左右，分诊成本每天多 0.1 美元上下。** 工程博客更新慢，量不是问题。

真正要控制的是三样：

1. **没过滤的公司博客。** Vercel、Uber、Dropbox 如果不过滤，每周会多出 8–10 条无关文章。量不大，但会拉低日报质量。先上关键词过滤，再启用。
2. **X。** 15 个账号如果一帖一条，每天会多 75 条信号，分诊成本涨约 3 美元。按 5.4 节的做法每个账号每天合成一条，就只多 15 条、约 0.6 美元。
3. **长内容。** AINews 每期和播客文字稿都很长。按条数算不多，但每条的阅读成本是普通文章的 5–20 倍。建议先摘要再分诊。

所以建议：

- **第一周**：启用 15 个源里有订阅地址或能直连的 8 个（vLLM、Cloudflare、DoorDash、Dropbox、Hamel、Pragmatic Engineer、Anthropic System Cards、AINews），再加 Hugging Face Blog 和 OpenAI Cookbook 这两个能直连轮询的。
- **第二周**：给没有订阅地址的 5 个（Cursor、Uber、Vercel、Eugene Yan、Armin Ronacher）写页面抓取或确认 feed 地址后启用。Pragmatic Engineer Podcast 等确认了文字稿来源再接；ZenML 案例库不采集，只在做专题时查。
- **第三周起**：视情况开 X 的 15 个账号和 30 个试用源里表现好的。
- 全部做完后，估计日信号量在 170–180 条，分诊成本每天 7 美元左右。X 的 API 费用另算，每月约 11 美元。

以上数字全部基于估计的更新频率，没有实测。

## 9. 未能核实的事项

**订阅地址**

- 49 个源没有找到订阅地址。其中你点名的 Vercel、Uber、Shopify 都在内。
- 9 个按平台规则推出的地址没有实测（DoorDash、Meta、GitHub 的分类 feed；Pinterest、Netflix 的 Medium feed；Pragmatic Engineer 的 Substack feed；三个 GitHub 仓库的 atom）。
- 搜索结果里出现了几个"给机器读的索引"（Vercel 的 `blog.md`、Fireworks 的 `blog.md`、Intercom 的 `_md/blog.md`、Factory 和 Baseten 的 `llms.txt`、AI Engineer 的 `/data`）。如果可用，会比 RSS 还方便。都没有实测。

**源本身**

- 5 个源全凭印象，没有任何搜索结果佐证：Modal Blog、Shreya Shankar 个人站、Drew Breunig、Geoffrey Huntley、晚点聊。
- 没有确认 2026 年是否还在更新：Chip Huyen（最近确认 2025-01）、LinkedIn Engineering、OnBoard!（最近确认 2025-03）、Boston Dynamics Blog、Vanishing Gradients（最近确认 2026-04）。
- Ramp 的 `builders.ramp.com` 没有搜到，工程文章实际在 `engineering.ramp.com`。
- Intercom 的 `fin.ai/research` 没有搜到任何页面。
- Linear 有没有写过"我们怎么用 coding agent"，没有搜到。
- 用户提到的 `applied-llms.org` 没有搜到任何结果，没有收录。
- 系统卡的汇总页只确认了 Anthropic 的。OpenAI 和 Google 有没有同类页面，没有查到。

**X**

- 22 个 handle 凭印象填写。30 个"搜索确认"的也只是在第三方聚合页上见到，不是 x.com。
- 没有确认任何账号最近是否还在活跃发帖。
- X API 的价格没有在官方页面核对；"时间线按返回条数计费"是推断。
- RSSHub 的封号风险没有找到数据。

**播客**

- 各节目是否有完整文字稿，只有 Latent Space 和 Software Engineering Daily 有搜索证据，其余是印象。
- 转写服务的单价没有在任何官方定价页核对，OpenAI 的价格有两个差三倍的说法。
- 小宇宙节目的 RSS 地址仍然没有确认（原清单遗留的问题）。

**内容**

- 所有公司文章里的数字都来自搜索摘要。
- 几处人事和公司变动只有单一来源：Eugene Yan 入职 Anthropic 的时间、Anyscale 被收购、AINews 并入 Latent Space 的具体安排。

## 10. 调研过但没有收录的

| 对象 | 原因 |
|---|---|
| Airbnb Tech Blog | 没有搜到 2026 年的 agent 工程文章；Airbnb 的做法出现在 Latent Space 访谈里 |
| Figma、Linear、Slack 的工程博客 | 没有搜到相关内容 |
| Toyota Research Institute | 没有搜到 2026 年的文章 |
| Google Research Blog | 搜索没有返回结果 |
| ByteByteGo | 是对公司文章的二手转述，InfoQ 已经承担这个角色 |
| No Priors、Cognitive Revolution、Gradient Dissent、TWIML、Practical AI | 没有确认近况，与三块的相关度不够高 |
| eugeneyan/applied-ml（GitHub 合集） | 直连确认存在，但内容以传统机器学习为主，更新时间不明 |
| Nitter、XCancel 等 X 镜像 | 2026 年已基本下线 |
