import json, io, os
def load(p, d=None):
    try:
        return json.load(io.open(p, encoding='utf-8'))
    except Exception:
        return d
items=[]
news=load('news.json',[]) or []
# حماية: لو الشكل اتغيّر لكائن بدل مصفوفة، البناء مايقعش والشريط مايقفش
if isinstance(news, dict): news = news.get('items') or news.get('news') or []
if not isinstance(news, list): news = []
news=[n for n in news if n.get('source_url')]
news.sort(key=lambda n:str(n.get('published_at') or ''), reverse=True)
for n in news[:3]:
    items.append({"kind":"news","text":(n.get('title') or '')[:90],"url":n['source_url'],"ts":n.get('published_at') or ''})
top=load('offers/top.json',[]) or []
if isinstance(top,dict): top=top.get('offers') or []
top=[o for o in top if o.get('url') and o.get('disc') or o.get('discount')]
top.sort(key=lambda o:-(o.get('disc') or o.get('discount') or 0))
for o in top[:3]:
    items.append({"kind":"offer","text":(o.get('item') or '')+" — خصم "+str(round(o.get('disc') or o.get('discount') or 0))+"٪"+((" في "+o['store']) if o.get('store') else ""),"url":o['url'],"ts":o.get('seen') or ''})
g=load('gold.json',{}) or {}
_kar=g.get('karat') or {}
def _ar(x):
    return str(x).translate(str.maketrans('0123456789','٠١٢٣٤٥٦٧٨٩'))
def _asof(iso):
    try:
        t=str(iso)[11:16]
        hh=int(t[:2]); mm=t[3:5]
        sfx='ص' if hh<12 else 'م'
        h12=hh%12 or 12
        return _ar(h12)+':'+_ar(mm)+' '+sfx
    except Exception:
        return ''
if _kar.get('21') and _kar['21'].get('sell'):
    _p21=int(round(_kar['21']['sell']))
    _txt='الدهب ٢١ — بيع '+_ar(format(_p21,','))+' ج.م'
    _a=_asof(g.get('as_of'))
    if _a: _txt+=' · تحديث '+_a
    items.append({"kind":"price","text":_txt,"url":"https://market.isagha.com/prices","ts":g.get('as_of') or ''})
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
