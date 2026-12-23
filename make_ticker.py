import json, io, os
def load(p, d=None):
    try:
        return json.load(io.open(p, encoding='utf-8'))
    except Exception:
        return d
items=[]
news=load('news.json',[]) or []
news=[n for n in news if n.get('source_url')]
news.sort(key=lambda n:(0 if n.get('scope')=='local' else 1, -(n.get('importance') or 0), str(n.get('published_at') or '')))
for n in news[:3]:
    items.append({"kind":"news","text":(n.get('title') or '')[:90],"url":n['source_url'],"ts":n.get('published_at') or ''})
top=load('offers/top.json',[]) or []
if isinstance(top,dict): top=top.get('offers') or []
top=[o for o in top if o.get('url') and o.get('disc') or o.get('discount')]
top.sort(key=lambda o:-(o.get('disc') or o.get('discount') or 0))
for o in top[:3]:
    items.append({"kind":"offer","text":(o.get('item') or '')+" — خصم "+str(round(o.get('disc') or o.get('discount') or 0))+"٪"+((" في "+o['store']) if o.get('store') else ""),"url":o['url'],"ts":o.get('seen') or ''})
h=load('history.json',{}) or load('gold-history.json',{}) or {}
pts=(h.get('readings') if isinstance(h,dict) else h) or []
if len(pts)>=2:
    b=pts[-1]
    for k,lab in (("gold21","عيار ٢١"),("gold24","عيار ٢٤"),("k21","عيار ٢١"),("k24","عيار ٢٤")):
        cur=b.get(k)
        if not cur: continue
        prev=None
        for r in reversed(pts[:-1]):
            if r.get(k) and r[k]!=cur:
                prev=r; break
        if not prev: continue
        pct=(cur-prev[k])/prev[k]*100.0
        arrow="زاد" if pct>0 else "نزل"
        items.append({"kind":"price","text":"الدهب "+arrow+" "+("%.2f" % abs(pct))+"٪ — "+lab+" بقى "+format(int(cur),",")+" ج.م","url":"https://market.isagha.com/prices","ts":b.get('at') or ''})
d=load('data.json',{}) or {}
apts=[a for a in (d.get('apartments') or []) if a.get('link') and a.get('price')]
apts.sort(key=lambda a:str(a.get('posted_at') or ''), reverse=True)
seen=set()
for a in apts:
    if a.get('kind') in seen: continue
    seen.add(a.get('kind'))
    try: pr=format(int(float(a['price'])),",")
    except Exception: pr=str(a['price'])
    items.append({"kind":"listing","text":(a.get('area') or '')+" — "+pr+" ج.م","url":a['link'],"ts":a.get('posted_at') or ''})
    if len(seen)>=2: break
out={"generated_at":__import__('datetime').datetime.now().astimezone().isoformat(timespec='seconds'),"items":items}
io.open('ticker.json','w',encoding='utf-8').write(json.dumps(out,ensure_ascii=False,separators=(',',':')))
print('items',len(items),'bytes',os.path.getsize('ticker.json'))
for i in items: print(i['kind'],'|',i['text'][:60],'|',i['url'][:50])
