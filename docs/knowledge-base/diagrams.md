# 系统图 · Frontier Atlas

| 项 | 内容 |
|---|---|
| 版本 | v0.2，2026-12-04 |
| 地位 | **图的唯一版本**。改图只改这里；FigJam 里的系统图是 v0.1 快照，不再维护 |
| 渲染 | GitHub、Obsidian 都能直接渲染 Mermaid；本地可以用 `npx @mermaid-js/mermaid-cli` 导出 SVG |
| 图例 | **虚线框**是 SOTA 调研（[research/sota-synthesis.md](./research/sota-synthesis.md)）或评测文档（[05-evaluation.md](./05-evaluation.md)）提出、尚待合入 02 文档的改动 |

和 v0.1（FigJam）相比的简化：
- 架构图拆成"采集与写入"和"阅读与展示"两张，每张只画主路径
- 溯源调研流程合并为 7 步，从上到下排
- 数据模型只画对象和关系，字段见 02 文档第 3 节
- 新增第 8 张"评测数据流"和第 9 张"迭代循环"

02 文档里的 Mermaid 图暂时保留，合入修改清单时改为指向本文。

---

## 1. 架构 · 采集与写入

```mermaid
flowchart LR
  subgraph SRC["信息源"]
    FEED["RSS · arXiv<br/>GitHub · Hugging Face"]
    MAIL["Newsletter 邮件<br/>经 agentic-inbox 只读 MCP"]
    MAN["手动投递"]
  end

  subgraph GA["GitHub Actions · 脚本"]
    COL["采集 · 规范化 · 去重"]
    PRE["关键词预过滤"]
  end

  subgraph CC["Claude Code 定时任务 · Fable 5.2"]
    CLU["当日聚类"]
    TRI["分诊<br/>按规则定档"]
    INT["整合 · 写日报"]
  end

  SIG[("signals/")]
  PLOG[("ops/prefilter/<br/>被滤掉的条目")]
  SEAL[("ops/sealed/<br/>只追加")]
  KB[("知识对象<br/>事件 · 实体 · 论点 …")]
  YOU(["你<br/>审 PR · 标有用"])

  FEED & MAIL & MAN --> COL --> PRE --> SIG --> CLU --> TRI --> INT -->|PR| YOU -->|合并| KB
  PRE -.-> PLOG
  TRI -.-> SEAL

  classDef pending stroke-dasharray: 5 4
  class CLU,PLOG,SEAL pending
```

溯源、主题深挖、方案起草是按需的交互式作业，走第 4 张图的流程，同样以 PR 写入仓库。

## 2. 架构 · 阅读与展示

```mermaid
flowchart LR
  REPO["frontier-atlas 仓库<br/>Markdown + Git"]

  subgraph DER["派生数据 · 脚本"]
    G["ops/graph.json<br/>关系图"]
    IDX["检索索引<br/>全文 + 向量"]
    MET["ops/ 指标<br/>记分卡"]
  end

  subgraph VIEW["阅读"]
    OBS["Obsidian<br/>M1 起"]
    SITE["Quartz 静态站<br/>Cloudflare Pages · M4"]
    ASK["问答<br/>Fable 5.2"]
  end

  YOU(["你"])

  REPO --> G & IDX & MET
  REPO --> OBS & SITE
  G & MET --> SITE
  IDX --> ASK
  OBS & SITE & ASK --> YOU
```

## 3. 日管道

```mermaid
sequenceDiagram
  autonumber
  participant GA as GitHub Actions
  participant R as 仓库
  participant CC as Claude Code<br/>Fable 5.2
  participant U as 你

  Note over GA: 拉取 · 去重 · 预过滤
  GA->>R: 新信号、预过滤日志、外部榜单快照
  CC->>R: 读新信号、观察清单、活跃论点
  Note over CC: 当日聚类 → 分诊（按规则定档）
  CC->>R: 写封存记录 ops/sealed/
  Note over CC: 3 档及以上生成事件、更新实体<br/>4 档及以上进日报精选（上限 10）
  CC->>R: 开 PR「daily: 日期」
  U->>R: 标有用 / 无用 · 改判 · 合并
```

第 2 步里的预过滤日志和外部榜单快照、第 4 步的封存，都来自 05 文档，尚待合入 02 文档第 5.1 节。

## 4. 溯源卡调研流程

```mermaid
flowchart TD
  A["输入：溯源 X<br/>链接 · 名词 · 信号 ID"] --> B{"lineage/ 里已有？"}
  B -->|有| B2["增量回填"]
  B -->|没有| C["定视角、列问题<br/>覆盖溯源卡 9 个栏目"]
  C --> D["检索<br/>一手材料优先，二手补充"]
  D --> E["论断台账<br/>关键论断至少 2 个来源<br/>否则标为单一来源"]
  E --> F["起草卡片<br/>推测显式标注<br/>附谱系边和论点链接建议"]
  F --> G["独立上下文核对<br/>事后叙事？失败路线？日期？"]
  G -->|不通过| D
  G -->|通过| H["开 PR，附调研日志"]

  classDef pending stroke-dasharray: 5 4
  class C,E,G pending
```

## 5. 数据模型

```mermaid
flowchart TB
  SIG["信号"] -->|归入| CL["故事聚类"]
  CL -->|升为| EVT["事件"]
  EVT -->|涉及| ENT["实体"]
  ENT -->|有来时路| LIN["溯源卡"]
  LIN -->|谱系关系| LIN
  LIN -->|印证| PAT["规律"]
  TOP["主题综述"] -->|综述| ENT
  EVT -->|正反证据| TH["论点"]
  LIN -->|历史类比| TH
  TH -->|支撑| PLAN["方案"]
  TH ---|待验证| Q["开放问题"]
  BR["简报"] -.->|汇总| EVT

  classDef pending stroke-dasharray: 5 4
  class CL pending
```

- 关系都存在 frontmatter 里，正文 `[[id]]` 双链作补充
- 待拍板：论断层（D1，论点证据指向 `对象id#论断id`）；谱系边改为实体之间的关系（D6）。见 sota-synthesis 2.1 节

## 6. 信号生命周期

```mermaid
stateDiagram-v2
  direction LR
  [*] --> new: 采集 / 投递
  new --> dropped: 去重命中
  new --> triaged: 分诊并封存
  triaged --> dropped: 1 档
  triaged --> kept: 2 档
  triaged --> weak: 新颖度高、重要性低
  triaged --> integrated: 3 档及以上，生成事件
  weak --> integrated: 30 天内被独立印证
  kept --> [*]
  integrated --> [*]
  dropped --> [*]: 90 天后只清正文，元数据保留
```

- `weak` 30 天内没有被印证的转入 `dropped`（图里省略了这条边）
- 关键词预过滤掉的条目不会成为信号，只在 `ops/prefilter/` 留一行
- `kept`（只留作信号）和"只清正文"来自 05 文档，尚待合入 02 文档第 4.1 节

## 7. 知识对象生命周期

```mermaid
stateDiagram-v2
  [*] --> draft: AI 或人创建
  draft --> reviewed: 人合并 PR 时标记
  reviewed --> draft: 有重大修改
  reviewed --> stale: 超过新鲜期
  stale --> draft: AI 重写
  reviewed --> archived
  archived --> [*]
```

待拍板（D7）：`status` 只留 `draft / reviewed / archived`，"过期"改由脚本按新鲜期推导，不再作为状态。

## 8. 评测数据流

```mermaid
flowchart LR
  subgraph J["当时的判断 · 每天自动记录"]
    S["封存的分诊结果"]
    P["预过滤日志"]
  end

  subgraph T["真值"]
    D["即时 · 日报有用 / 无用"]
    W["每周 · 盲标 20 条"]
    H["T+90 · 外部分 0–4<br/>来自外部榜单快照和外部指标"]
    QR["每季 · 你的回顾判定"]
  end

  CMP{{"对照<br/>判断 vs 真值"}}

  subgraph O["产出"]
    SM["信号指标<br/>精确率 · 误杀率 · 召回 · 稳定性"]
    SRC["信源记分卡 · 留一法"]
    REG["回归测试集"]
  end

  J --> CMP
  T --> CMP
  CMP --> SM & SRC & REG
```

M1 只上线"当时的判断"和真值里的即时、每周两项；T+90 外部分和产出从 M2、M3 开始。详见 05 文档第 11 节。

## 9. 迭代循环

```mermaid
flowchart LR
  OBS["① 观察<br/>标注 · 改判 · 查漏 · 后见分"] --> DIAG{"② 归因"}

  DIAG -->|没采到| SRC["信源循环<br/>补源 · 试用 · 降级"]
  DIAG -->|预过滤丢 · 规则错| RULE["信号循环<br/>改关键词 · 改规则"]
  DIAG -->|你的口味变了| TASTE["判定循环<br/>口味说明书 · 锚点集"]

  SRC & RULE & TASTE --> PROP["③ 提案<br/>附预期效果和回看日期"]
  PROP --> SHADOW["④ 影子重放<br/>差异清单 · 回归测试"]
  SHADOW --> OK(["⑤ 你批准<br/>版本号加一"])
  OK --> LOOK["⑥ 回看<br/>不达预期就回滚"]
  LOOK -.->|下一轮| OBS
```

详见 [06-iteration.md](./06-iteration.md)。
