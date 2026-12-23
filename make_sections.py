import json, io, os, datetime
def L(p,d=None):
    try: return json.load(io.open(p,encoding='utf-8'))
    except Exception: return d
now=datetime.datetime.now().astimezone()
def days_ago(ts):
    try:
        t=datetime.datetime.fromisoformat(str(ts).replace('Z','+00:00'))
        if t.tzinfo is None: t=t.replace(tzinfo=now.tzinfo)
        return (now-t).total_seconds()/86400.0
    except Exception:
        return None
def spark(dates, n=14):
    buckets=[0]*n
    for d in dates:
        a=days_ago(d)
        if a is None or a<0 or a>=n: continue
        buckets[n-1-int(a)]+=1
    return buckets
def first_img(rows, keys=('img','image','image_url','img_url','photo','thumb')):
    for r in rows:
        for k in keys:
            v=r.get(k)
            if isinstance(v,str) and v.startswith('http'): return v
            if isinstance(v,list) and v and isinstance(v[0],str) and v[0].startswith('http'): return v[0]
    return None
counts=L('counts.json',{}) or {}
data=L('data.json',{}) or {}
apts=data.get('apartments') or []
jobs=data.get('jobs') or []
news=L('news.json',[]) or []
top=(L('offers/top.json',{}) or {}).get('offers') or []
clothes=(L('clothes.json',{}) or {}).get('items') or []
jewel=(L('jewelry.json',{}) or {}).get('items') or []
gal=L('apt-gal.json',{}) or {}
def apt_img():
    for a in sorted(apts,key=lambda x:str(x.get('posted_at') or ''),reverse=True):
        g=gal.get(a.get('link') or '')
        if g and g[0]: return g[0]
    return None
def newest_date(rows,*keys):
    ds=[r.get(k) for r in rows for k in keys]
    ds=[d for d in ds if d]
    return max(ds) if ds else None
secs=[]
def add(key,name,count,rows,datekeys,img=None,extra=None):
    ds=[]
    for r in rows:
        for k in datekeys:
            if r.get(k):
                ds.append(r.get(k)); break
    s={"key":key,"name":name,"count":count,"newest_img":img or first_img(rows),"new_24h":sum(1 for d in ds if (days_ago(d) is not None and days_ago(d)<=1)),"spark":spark(ds)}
    if extra: s.update(extra)
    secs.append(s)
add("apts","عقارات وأراضي",counts.get('apts') or len(apts),apts,('posted_at','last_seen_at','checked_at'),apt_img())
add("jobs","وظايف",counts.get('jobs') or len(jobs),jobs,('posted_at','published_at','last_seen_at'))
add("govjobs","وظايف حكومية",counts.get('govjobs'),[],())
add("news","أخبار",counts.get('news') or len(news),news,('published_at',))
add("offers","عروض",counts.get('offers'),top,('seen',))
add("clothes","ملابس",counts.get('clothes'),clothes,('seen','updated_at'))
add("jewel","مشغولات",counts.get('jewel'),jewel,('seen','read_at','price_read_at'))
add("shoes","أحذية",counts.get('shoes'),[],())
add("cmp","مقارنة",counts.get('cmp'),[],())
add("fx","عملات",counts.get('fx'),[],())
add("gold","ذهب",counts.get('gold'),[],())
add("housing","إسكان",counts.get('housing'),[],())
add("courses","كورسات",counts.get('courses'),[],())
add("used","مستعمل",counts.get('used'),[],())
def arr(p):
    j=L(p,[]) or []
    if isinstance(j,dict): j=j.get('items') or j.get('rows') or []
    return j
for k,nm,f in (("gov","خدمات حكومية","gov-services.json"),("health","الصحة","health.json"),("init","مبادرات","initiatives.json")):
    rows=arr(f)
    add(k,nm,len(rows) or None,rows,('posted_at','published_at','updated_at','seen'))
out={"generated_at":now.isoformat(timespec='seconds'),"sections":secs}
io.open('sections.json','w',encoding='utf-8').write(json.dumps(out,ensure_ascii=False,separators=(',',':')))
print('sections',len(secs),'bytes',os.path.getsize('sections.json'))
for s in secs: print(s['key'],s['count'],'img' if s['newest_img'] else '-','new24',s['new_24h'],'spark',sum(s['spark']))
