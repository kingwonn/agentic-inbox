import csv,json,re,sys
import os
S=os.environ.get('BRIEF_DIR','tools/brief/')
exec(open(S+'theses.py').read())
import glob
rm={}
for f in glob.glob('events/2026/*.md'):
    x=open(f).read(); i=re.search(r'^id: (\S+)',x,re.M).group(1); m=re.search(r'^backfill_row: (\S+)',x,re.M)
    if m: rm[m.group(1)]=i
for w,e in [('W7','E6'),('W18','E18'),('W20','E22'),('W24','E23')]: rm[w]=rm[e]  # 同一事件，两个方向
rows={}
for f,p in [('backfill/now-scan/harness_recent.csv','N'),('backfill/now-scan/2026-h1/harness_gapfill.csv','G'),('backfill/now-scan/frontier-models.csv','F'),('backfill/now-scan/world-models.csv','W'),('backfill/now-scan/embodied.csv','E'),('backfill/now-scan/blindspots.csv','B')]:
    for i,r in enumerate(csv.DictReader(open(f)),1): rows[f'{p}{i}']=r
def ref(k): return rm[k]
J=json.dumps
def link(text): return re.sub(r'\{([NGFWEB]\d+)\}',lambda m:f'[[{ref(m.group(1))}]]',text)
D='2026-12-11'
for tid,t in T.items():
    D0=t.get('created',D); last=max([D0]+[h[0] for h in t.get('hist',[])])
    ev=lambda L:''.join(f'\n  - {{ref: {ref(k)}, note: {J(n,ensure_ascii=False)}}}' for k,n in L)
    srcs=sorted({rows[k]['url'] for k,_ in t['pro']+t['con']})
    title=open(f'theses/{tid}.md').read().split('\ntitle: ',1)[1].split('\n',1)[0]
    fm=f"""---
id: {tid}
type: thesis
title: {title}
domains: [{', '.join(t['domains'])}]
tags: [landscape-2026-12]
status: draft
created: {D0}
updated: {last}
authors: ["ai:session"]
reviewed_by: null
sources:{''.join(chr(10)+'  - '+u for u in srcs)}
statement: {J(t['statement'],ensure_ascii=False)}
horizon: {t['horizon']}
confidence: {t['conf']}
confidence_history:
  - {{date: {D0}, value: {t.get('conf0',t['conf'])}, reason: 初始判断，依据 {D0} 近期扫描}}{''.join(f'{chr(10)}  - {{date: {d}, value: {v}, reason: {J(r,ensure_ascii=False)}}}' for d,v,r in t.get('hist',[]))}
evidence_for:{ev(t['pro'])}
evidence_against:{ev(t['con'])}
would_change_my_mind: {J(t['change'],ensure_ascii=False)}
resolution: open
related: [topic/landscape-2026-12]
indicators:{''.join(f'{chr(10)}  - {{id: {tid[:6]}-i{i}, watch: {J(w,ensure_ascii=False)}}}' for i,w in enumerate(t['ind'],1))}
---
"""
    bl=lambda L:'\n'.join(f'- {n}[[{ref(k)}]]' for k,n in L)
    body=f"""
## 论点

{t['statement']}

置信度 {t['conf']}，到 {t['horizon']} 检验。

## 为什么现在这么判断

{t['why']}

## 正面证据

{bl(t['pro'])}

## 反面证据

{bl(t['con'])}

## 什么会让我改变看法

{t['change']}

## 修订记录

- {D0}：初稿（AI 起草，待人审），置信度 {t.get('conf0',t['conf'])}，依据 [[topic/landscape-2026-12]]
{''.join(f'- {d}：置信度改为 {v}。{r}{chr(10)}' for d,v,r in t.get('hist',[]))}"""
    open(f'theses/{tid}.md','w').write(fm+body)
# topic
tsrc=sorted({rows[k]['url'] for k in set(re.findall(r'\{([NGFWEB]\d+)\}',open(S+'topic_body.md').read()))})
fm=f"""---
id: topic/landscape-2026-12
type: topic
title: AI 前沿格局：截至 2026-12-11
domains: [frontier-models, harness, world-models, embodied, cross]
tags: [landscape, now-scan]
status: draft
created: {D}
updated: 2026-12-12
authors: ["ai:session"]
reviewed_by: null
sources:{''.join(chr(10)+'  - '+u for u in tsrc)}
scope: "四个方向的格局、最近 90 天的变化和主要分歧；判断放在 th-001 至 th-008"
panorama: true
fresh_until: 2027-01-11
---
"""
open('topics/landscape-2026-12.md','w').write(fm+'\n'+link(open(S+'topic_body.md').read()))
# 网页数据
json.dump({k:{'date':r['date'],'title':r['title'],'url':r['url'],'ev':r['evidence'],'id':ref(k)} for k,r in rows.items()},open(S+'rows.json','w'),ensure_ascii=False)
print('ok')
