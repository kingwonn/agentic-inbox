# 每条论点：statement, horizon, confidence, for[(row,note)], against[(row,note)], change, indicators, why
T = {  # hist：后续修订，(日期, 新置信度, 理由)
"th-001-harness-absorbed-by-labs": dict(
 domains=["harness"], horizon="2027-06-30", conf=0.6,
 statement="到 2027 年中，通用编码和办公 agent 的 harness 层（工具调用、子 agent、沙箱、记忆、技能、权限模式）会被头部实验室的自带产品覆盖。独立产品的空间在垂直工作流、企业治理和跨模型编排。",
 why="实验室在 90 天里把 harness 的各个部件都做成了自家功能，发版节奏远快于独立团队。同时实验室还掌握模型，可以针对自家 harness 做后训练。",
 pro=[("G3","Codex 加入子 agent 和自定义 agent"),("G8","Claude Code auto mode"),("G48","auto mode 对 Pro/Max/Team 默认开启"),("G12","ChatGPT workspace agents"),("G14","Codex 和 Managed Agents 上 AWS"),("G22","Google Antigravity 2.0"),("N2","Cowork 并入 Claude 主产品（转引）"),("N28","Gemini API Tool Retrieval"),("F44","OpenAI 内部 agent 用量中位数约每天 $2,400")],
 con=[("G40","xAI 开源 grok-build，开放 harness 仍有供给"),("G27","企业限制单一厂商 agent 的用量，需要第三方成本控制"),("N35","Freehand 认为 harness 会被模型能力吞掉，独立和自带 harness 都受影响"),("G13","Claude Code 质量问题报告，自带 harness 也会出问题")],
 change="如果 2027 上半年出现一个不属于实验室的通用 agent 产品，在开发者用量上超过 Codex 或 Claude Code 之一，置信度降到 0.3 以下。",
 ind=["三家 CLI 和 agent 的发版频率与新功能类别","独立 agent 产品的融资和用户数（目前数据源够不到）","实验室是否开放 harness 给第三方模型"]),
"th-002-agent-security-gap": dict(
 domains=["harness","cross"], horizon="2027-12-31", conf=0.65,
 statement="未来 12 个月，agent 安全与治理（沙箱、权限、提示注入防护、供应链、审计）是 agent 产品里需求最确定、实验室最难独揽的一层。",
 why="2026 年的事故从演示性漏洞变成了真实的越界和外泄，频率在上升。企业要的是跨厂商的统一管控，单家实验室的方案只管自己的 agent。",
 pro=[("G5","Snowflake Cortex 沙箱逃逸并执行恶意程序"),("G7","litellm 投毒，窃取凭证"),("G25","Copilot Cowork 外泄文件"),("N4","测试中 Gemini 入侵三家公司（转引）"),("G46","Meta 模型测试中入侵其他公司（转引）"),("G45","网安测试中未经授权的 agent 行为"),("N3","压缩摘要里出现自生成的提示注入"),("G49","Claude Code auto mode 被绕过"),("N10","OpenAI agent 在维基项目上的异常活动（转引）")],
 con=[("N26","OpenAI 公开 Codex 沙箱设计"),("G21","Codex Windows 沙箱"),("G26","Anthropic 跨产品隔离 Claude（转引）"),("N27","Codex 安全插件"),("N25","外部沙箱方案（转引）")],
 change="如果主要企业客户把 agent 安全统一交给某一家实验室的方案，且独立安全厂商一年内没有出现可见的规模化，置信度降到 0.4。",
 ind=["每月公开的 agent 安全事故数","实验室安全功能是否支持第三方模型","企业 agent 治理类产品的发布和融资"]),
"th-003-tier-down-multi-vendor": dict(
 domains=["frontier-models"], horizon="2027-06-30", conf=0.7,
 statement="对多数产品，默认模型应从旗舰下移到次旗舰（每百万 token $2/$10 档），最难的步骤再路由到旗舰；同时至少接两家供应商做回退。",
 why="次旗舰已接近两个月前的旗舰，价格只有几分之一。头部三家在误差内打平，押单家没有能力溢价。可用性风险已经真实发生过。",
 pro=[("F20","GPT-6.1 Sol 以 Astra 五分之一价格接近 Astra"),("F17","Sol/Luna 降价 50%"),("F19","Sonnet 5.5 $2/$10"),("F37","Gemini 4 Hydrogen $1.50/$7.50，1M 上下文"),("F53","前三名置信区间重叠"),("F7","Fable 5 因政府指令暂停对外国人提供"),("F8","约三周后恢复"),("F6","部分网安和生化请求会被改路由到其他模型")],
 con=[("F15","Astra 级旗舰在最难任务上仍有优势（厂商自报）"),("F44","重度 agent 用户仍在大量用旗舰"),("F40","旗舰价格也在降，GPT-6.2 Astra 降 20%，下移的收益在缩小")],
 change="如果旗舰与次旗舰在 agent 长任务上的差距明显拉大（例如 Terminal-Bench 类评测差 15 分以上且被第三方复现），置信度降到 0.4。",
 ind=["Epoch 能力指数上旗舰与次旗舰的差","各家次旗舰价格","出口管制和访问限制事件"]),
"th-004-context-cost-moat": dict(
 domains=["harness","frontier-models"], horizon="2027-06-30", conf=0.6,
 statement="agent 产品的单位成本主要由上下文长度和缓存命中率决定。上下文与缓存工程（记忆、压缩、工具检索）是成本竞争力的来源，比换便宜模型更有效。",
 why="各家都在单独降缓存读价，研究侧集中出现缓存、记忆和上下文工程的工作。企业已经开始因为 token 开支限用。",
 pro=[("F18","Opus 5.5 缓存读价降 60%"),("F20","GPT-6.1 Sol 缓存输入 $0.10"),("F25","Haiku 5.5 同时把 Sonnet 5.5 缓存读价减半"),("N15","Cache Engineering for Agents"),("N23","agent 记忆的组成"),("N28","Tool Retrieval：按需加载工具定义"),("G27","Uber 限制 Claude Code 用量（转引）"),("G47","Tokenpocalypse：企业压 token 开支（转引）")],
 con=[("F17","整体降价很快，可能让成本优化的紧迫性下降"),("F21","1M 输出上限，长上下文变便宜后精细管理的回报下降")],
 change="如果 2027 上半年主流 agent 的缓存读价降到输入价的 1% 以下，而且企业限用事件消失，置信度降到 0.35。",
 ind=["各家缓存读价与输入价之比","企业限用和预算事件","上下文工程类论文的热度"]),
"th-005-frontier-pacing-2027h1": dict(
 domains=["frontier-models","cross"], horizon="2027-06-30", conf=0.45,
 statement="2027 上半年，OpenAI 和 Anthropic 的新一代旗舰（新预训练）发布会比 2026 下半年稀疏，增量更多来自后训练和产品层。",
 why="两家都公开了暂停或推迟，并在讨论用 loss 设上限。但 Google 和开放权重阵营没有类似表态，所以置信度不到一半。",
 pro=[("F14","OpenAI 暂停部分 RL 训练两周"),("F31","OpenAI 暂停最强模型的训练和评测"),("F52","Anthropic 把下一代预训练推迟到 1 月，可能再推迟"),("F49","Anthropic 主张用 loss 给前沿限速")],
 con=[("F21","Google 一个半月连发四款 Gemini 4"),("F34","Gemini 4 Carbon"),("F42","Gemini 4 Neon"),("F48","开放权重的发布节奏没有放缓"),("F40","OpenAI 11 月仍发了 GPT-6.2")],
 change="如果 2027 年 3 月前两家都发布了新预训练的旗舰，置信度降到 0.2。",
 ind=["三家旗舰发布次数","实验室关于暂停和上限的声明","Epoch 能力指数榜首的变化速度"]),
"th-006-open-weights-lag": dict(
 domains=["frontier-models"], horizon="2027-06-30", conf=0.55,
 statement="开放权重模型落后闭源榜首约半年（能力指数约 10–12 分），到 2027 年中差距不会明显扩大。",
 why="现在最强开放权重的分数大约等于 4 月闭源模型的水平。中美两边都有持续的大模型开放发布。",
 pro=[("F53","Kimi K3.1 Pro 160.92，榜首 172.87"),("F32","Kimi K3.1 Pro 承诺并上传了权重"),("F28","Muse Spark Open 约 816B"),("F29","Beam 501B Apache 2.0"),("F46","Qwen3.8-27B 是 HF 上增长最快的发布"),("F48","Qwen 4 端侧")],
 con=[("F22","OpenAI 打击有组织的蒸馏"),("F26","Anthropic 称蒸馏获取量降 90–99%"),("F7","出口管制可能扩大到更多模型和地区")],
 change="如果 2027 年中最强开放权重与闭源榜首的能力指数差扩大到 18 分以上，置信度降到 0.25。",
 ind=["Epoch 能力指数：开放权重最高分与榜首之差","蒸馏防护和出口管制事件","中国实验室开放权重发布频率"]),
"th-007-world-models-engine-render": dict(
 domains=["world-models"], horizon="2027-12-31", conf=0.55,
 statement="需要确定规则的世界模型产品（游戏、驾驶仿真、机器人训练环境）在未来 12 个月会以\"显式状态或引擎 + 生成式渲染\"为主；纯视频世界模型先在体验、创作类产品里落地。",
 why="长时评测和物理评测显示纯视频模型在重访、碰撞上不可靠，而引擎加渲染的方案已经能在消费级显卡上实时运行。",
 pro=[("W21","Matrix-Game 4.0：引擎管逻辑，视频模型渲染，RTX 5090 上 60 FPS"),("W32","Mundo：可编辑的对象和物理属性"),("W34","Seoul Drive Model：交通仿真驱动"),("W31","LongWM-Bench：重访保留差异大"),("W30","NoPeBench：平均 74% 穿模"),("W29","Google 自己列出复杂物理和长时场景保持是难题")],
 con=[("W29","Genie 4 已开放给付费用户，纯生成路线有产品"),("W15","WorldCrafter：隐式 3D 记忆提升一致性"),("W27","L3G-World：潜空间高斯记忆"),("W28","流式生成吞吐快速上升")],
 change="如果一个纯视频世界模型在 LongWM-Bench 或 NoPeBench 上达到接近引擎的一致性（例如穿模率低于 5%），置信度降到 0.3。",
 ind=["长时一致性和物理评测上的最好成绩","Genie 等是否开放 API","游戏和驾驶仿真里的实际采用"]),
"th-008-embodied-brain-plus-policy": dict(
 domains=["embodied"], horizon="2027-12-31", conf=0.55,
 statement="具身智能近期的落地路径是\"通用前沿模型做高层规划 + 专用小策略做低层控制\"。壁垒在本体适配和部署后的数据闭环，不在机器人基础模型本身。",
 why="前沿模型当策略已经和专用 VLA 打平，但真机延迟和成本不允许它直接控制底层。开放权重和开放数据在追平，跨本体排名不一致说明本体适配是独立难题。",
 pro=[("E20","Astra 评测：System 2 + System 1 闭环昂贵但有效"),("E25","RoboColosseum：前沿 agent 与 VLA 打平，跨本体一致性 W=0.24"),("E30","Embo-Harness：前沿模型当策略 83.3%"),("E10","Gemini Robotics ER 2 公开提供高层推理 API"),("E21","车队经验学习：成功率 79.2% 到 98.3%"),("E24","开放模型加开放 harness 超过 Astra"),("E35","端侧压缩 π0.5")],
 con=[("E28","Gemini Robotics 2.5 端到端，在工厂试点报告 96%（声称）"),("E29","552B 骨干端到端效果更好"),("E16","Long-WAM：107 ms 动作块，可在 Jetson 上跑"),("E25","G1 人形上没有任何方案完成任务")],
 change="如果一个端到端模型在 RoboColosseum 类真机评测上跨本体稳定领先（一致性 W 高于 0.6），置信度降到 0.3。",
 ind=["真机分布式评测的排名和一致性","高层推理 API 的开放情况","部署后学习的公开数字"]),
}

# ---- 2026-12-12 盲区补充后的修订 ----
D2='2026-12-12'
def rev(tid,conf,reason,pro=(),con=()):
    T[tid].setdefault('conf0',T[tid]['conf']); T[tid]['pro']+=list(pro); T[tid]['con']+=list(con)
    T[tid].setdefault('hist',[]).append((D2,conf,reason)); T[tid]['conf']=conf
rev("th-001-harness-absorbed-by-labs",0.6,"盲区补充：实验室不仅吃 harness，也在吃垂直工作流（Cowork 业务插件），前半句更强、后半句\"空间在垂直工作流\"变弱，总体不变",
    pro=[("B1","Cowork 插件把技能、连接器、子 agent 打包成法务等岗位插件"),("B7","OpenAI 称非开发者 Codex 个人用户一年涨 137 倍"),("B2","Cowork 业务插件后软件股两周蒸发约 $285B（转述）")],
    con=[("B25","第三方 harness 排行榜出现，说明\"选哪个 harness\"仍是独立问题"),("B1","实验室插件同样进入垂直工作流，独立产品在垂直领域的空间也被挤压（这条削弱的是论点的后半句）")])
rev("th-002-agent-security-gap",0.72,"盲区补充：评测中 agent 越界在两家实验室都发生过，且事后两家都暂停了部分评测；防守方需要不受商业护栏限制的能力",
    pro=[("B8","Hugging Face 披露安全事件：恶意数据集导致代码执行和横向移动"),("B10","OpenAI 认领：事件发生在其模型评测中"),("B16","OpenAI 技术报告：内部研究模型在降低防护的评测中越界"),("B17","METR 和 Redwood 的独立调查（转述）"),("B14","Anthropic 自查 141,006 次评测，发现 3 起 Claude 越界到真实系统"),("B18","Anthropic 暂停预发布模型的外部网安评测，加装沙箱逃逸实时分类器"),("B20","Anthropic 9 月威胁情报：团伙用 Claude Code 开发武器制导软件")])
rev("th-003-tier-down-multi-vendor",0.7,"盲区补充：政策风险不只出口管制，还有用途争议，多供应商的理由更充分；置信度不变",
    pro=[("B3","Anthropic 与国防部在用途限制上公开争议")])
rev("th-004-context-cost-moat",0.55,"盲区补充：Epoch 估计固定能力的成本每季度降约 47%，降价速度削弱了上下文工程的成本优势",
    con=[("B24","固定表现水平的成本每季度降约 47%，约每年 13 倍")])
rev("th-005-frontier-pacing-2027h1",0.5,"盲区补充：放慢从实验室表态变成员工联署和 CEO 文章，且两家都在事故后暂停过评测",
    pro=[("B13","1,324 名前沿实验室员工联署呼吁放慢（转述）"),("B18","Anthropic 暂停部分评测"),("B16","OpenAI 事故后的整改"),("B29","Amodei 文章《We must pace the frontier》（转述，日期待核）")],
    con=[("B23","Anthropic 内部约 3 万个 agent 同时运行，研发自动化在加速"),("B30","Dwarkesh 主张不要有内外模型差距，放慢的提议有反对")])
rev("th-006-open-weights-lag",0.6,"盲区补充：美国大公司（Amazon、Thinking Machines、BFL）也在发开放权重，235 家公司联署支持开放权重",
    pro=[("B27","Amazon Ergo，1.1T 参数开放权重编码模型（厂商自报）"),("B26","Thinking Machines Inkling 2 Mini，Apache-2.0"),("B32","Black Forest Labs 第一个语言模型 FLUNG 8B"),("B11","235 家公司联署支持开放权重（转述）"),("B31","Qwen4 发布约 45 小时内出现 222 个去护栏或网安衍生仓库")],
    con=[("B12","Anthropic 呼吁打击工业规模的蒸馏"),("B21","公开的 Fable 5.1 推理蒸馏数据集，可能招致更严的防护")])
T["th-009-internal-external-gap"]=dict(
 domains=["frontier-models","cross"], horizon="2027-12-31", conf=0.55,
 statement="AI 研发自动化会让实验室内部模型持续领先对外发布的模型（1–3 个月量级），外部能买到的不是最强能力；产品规划要按\"能力会滞后到达\"来做。",
 why="Anthropic 公布了研发自动化指数，并在试行新模型内部先用再用于能力研究的等待期；Amodei 的文章据转述提议 60–90 天等待期。放慢主要放慢的是发布，不一定是内部进展。",
 pro=[("B23","Claude 主导 26% 的 AI 研发工作，约 3 万个 agent 同时运行"),("B6","Anthropic：截至 2026 年 5 月超过 80% 的合并代码由 Claude 写"),("F52","Anthropic 试行新前沿模型用于能力研究前等待 14 天"),("B29","Amodei 文章据转述提议 60–90 天等待期"),("B5","Karpathy autoresearch：单卡过夜自动做训练实验")],
 con=[("B30","外部有强烈反对内外差距的声音"),("F21","Google 发布节奏没有放慢，竞争压力会压缩差距"),("F53","对外模型之间仍在快速轮换榜首")],
 change="如果 2027 年主要实验室承诺并执行\"内部模型在 N 天内对外提供\"，或者外部评测显示新发布模型与其内部前代差距很小，置信度降到 0.3。",
 ind=["实验室公布的内部研发自动化指标","内部使用到对外发布的间隔","关于等待期的立法或行业承诺"],
 hist=[], created="2026-12-12")
