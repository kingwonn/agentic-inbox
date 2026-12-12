import json,re,html
import os
S=os.environ.get('BRIEF_DIR','tools/brief/')
exec(open(S+'theses.py').read())
rows=json.load(open(S+'rows.json'))
E=html.escape
def cite(k):
    r=rows[k]; return f'<a class=c href="{E(r["url"])}" title="{E(r["date"]+" "+r["title"])}">{r["date"][5:]}{"*" if r["ev"]=="secondary" else ""}</a>'
def inline(t):
    t=E(t,quote=False)
    t=re.sub(r'\{([NGFWEB]\d+)\}',lambda m:cite(m.group(1)),t)
    t=re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',t)
    t=t.replace('[^npm]','<a class=c href="https://registry.npmjs.org/@anthropic-ai/claude-code" title="npm 注册表发版记录">npm</a>')
    return t
def md(block):
    out=[];stack=[];tbl=False
    def close(n):
        while len(stack)>n: out.append('</li></ul>'); stack.pop()
    for line in block.split('\n'):
        m=re.match(r'^( *)- (.*)',line)
        if m:
            d=len(m.group(1))//2+1
            if len(stack)<d: out.append('<ul><li>'); stack.append(d)
            else: close(d); out.append('</li><li>')
            out.append(inline(m.group(2))); continue
        close(0)
        if line.startswith('|'):
            cells=[c.strip() for c in line.strip('|').split('|')]
            if set(''.join(cells))<=set('-'): continue
            if not tbl: out.append('<div class=scroll><table class=tl>'); tbl=True; out.append('<tr>'+''.join(f'<th>{inline(c)}</th>' for c in cells)+'</tr>'); continue
            out.append('<tr>'+''.join(f'<td>{inline(c)}</td>' for c in cells)+'</tr>'); continue
        if tbl: out.append('</table></div>'); tbl=False
        if line.startswith('### '): out.append(f'<h3>{inline(line[4:])}</h3>')
        elif line.strip(): out.append(f'<p>{inline(line)}</p>')
    close(0)
    if tbl: out.append('</table></div>')
    return '\n'.join(out)
body=open(S+'topic_body.md').read()
sec=dict((m.group(1),m.group(2).strip()) for m in re.finditer(r'^## (.+?)\n(.*?)(?=^## |\Z)',body,re.M|re.S))
names={"th-001-harness-absorbed-by-labs":"Harness 层被实验室产品吃掉","th-002-agent-security-gap":"Agent 安全是最确定的独立需求","th-004-context-cost-moat":"成本由上下文和缓存决定","th-003-tier-down-multi-vendor":"默认模型下移一档，多供应商回退","th-005-frontier-pacing-2027h1":"2027 上半年旗舰节奏放缓","th-006-open-weights-lag":"开放权重落后约半年，差距不扩大","th-009-internal-external-gap":"内部模型持续领先对外发布","th-007-world-models-engine-render":"世界模型：显式状态 + 生成渲染","th-008-embodied-brain-plus-policy":"具身：前沿模型做大脑 + 专用小策略"}
groups=[("做 Agent / Harness 产品",["th-001-harness-absorbed-by-labs","th-002-agent-security-gap","th-004-context-cost-moat"]),("选模型和基础设施",["th-003-tier-down-multi-vendor","th-005-frontier-pacing-2027h1","th-006-open-weights-lag","th-009-internal-external-gap"]),("世界模型 / 具身",["th-007-world-models-engine-render","th-008-embodied-brain-plus-policy"])]
gauge=''.join(f'<div class=g><h4>{g}</h4>'+''.join(f'<a class=row href="#{t[:6]}"><span class=nm>{names[t]}</span><span class=tr>{(f'<u style="left:{T[t]["conf0"]*100:.0f}%" title="12-11 为 {T[t]["conf0"]:.2f}"></u>' if T[t].get("conf0") not in (None,T[t]["conf"]) else "")}<i style="left:{T[t]["conf"]*100:.0f}%"></i><b style="left:{T[t]["conf"]*100:.0f}%">{T[t]["conf"]:.2f}</b></span><span class=hz>到 {T[t]["horizon"][:7]}</span></a>' for t in ids)+'</div>' for g,ids in groups)
def ev(L): return ''.join(f'<li>{E(n)} {cite(k)}</li>' for k,n in L)
cards=''.join(f'''<article class=th id="{t[:6]}"><div class=hd><span class=k>{g}</span><span class=cf>置信度 <b>{T[t]["conf"]:.2f}</b>{(f"（12-11 为 {T[t]['conf0']:.2f}）" if T[t].get("conf0") not in (None,T[t]["conf"]) else ("（12-12 新增）" if T[t].get("created") else ""))} · 到 {T[t]["horizon"]} 检验</span></div>
<h3>{E(T[t]["statement"])}</h3><p>{E(T[t]["why"])}</p>
<div class=pc><div><h4>支持</h4><ul>{ev(T[t]["pro"])}</ul></div><div><h4>反对</h4><ul>{ev(T[t]["con"])}</ul></div></div>
<p class=ch><b>什么会让我改变看法：</b>{E(T[t]["change"])}</p>{''.join(f'<p class=rv><b>{d[5:]} 修订：</b>{E(r)}</p>' for d,v,r in T[t].get('hist',[]))}<p class=ind><b>盯住：</b>{"；".join(E(x) for x in T[t]["ind"])}</p></article>''' for g,ids in groups for t in ids)
tpl=open(S+'tpl.html').read()
page=tpl.replace('%NOW%',md(sec['一句话现状'])).replace('%GAUGE%',gauge).replace('%CARDS%',cards).replace('%LAND%',md(sec['格局'])).replace('%TIME%',md(sec['关键事件时间线（最近 90 天，节选）'])).replace('%SPLIT%',md(sec['主要分歧'])).replace('%GAPS%',md(sec['未解问题和数据缺口'])).replace('%BLIND%','<div class=land>'+md(re.sub(r'\[\[(q-[a-z0-9-]+)\]\]',lambda m:__import__('json').loads(open(f'questions/{m.group(1)}.md').read().split('\ntitle: ',1)[1].split('\n',1)[0]),sec['盲区补充（2026-12-12）']))+'</div>').replace('%METHOD%',md(sec['截至日期和口径']))
kf=[('1.5 分','Epoch 能力指数前三名的差距，置信区间重叠','F53'),('$2 / $10','次旗舰每百万 token 的输入/输出价；OpenAI 称 6.1 Sol 以 Astra 五分之一的价格接近 Astra','F20'),('67 个版本','Claude Code 最近 90 天在 npm 的发版数',None),('W = 0.24','真机评测里机器人模型排名跨本体的一致性','E25')]
kfh='<div class=kf>'+''.join(f'<div><b>{E(a)}</b>{E(d)} '+(cite(k) if k else '<a class=c href="https://registry.npmjs.org/@anthropic-ai/claude-code">npm</a>')+'</div>' for a,d,k in kf)+'</div>'
page=page.replace('%KF%',kfh)
open(S+'page/index.html','w').write(page); print(len(page))
