import json,io,sys,os
AQ=os.path.dirname(os.path.abspath(__file__))+'/'
# offers.json الجذر اتشال (٢٧ م.ب) — البوابة بتقرا الفهرس + ملفات المتاجر
_idx=json.load(io.open(AQ+'offers/index.json',encoding='utf-8'))
_st=_idx if isinstance(_idx,list) else _idx.get('stores',[])
d={'updated':(None if isinstance(_idx,list) else _idx.get('updated')),'stores':[]}
for _s in _st:
    _f=str(_s.get('file') or '')
    _o=[]
    try:
        if _f:
            _sub=json.load(io.open(AQ+_f,encoding='utf-8'))
            _o=_sub.get('offers') or []
    except Exception:
        _o=[]
    d['stores'].append({'name':_s.get('name'),'offers':_o})
KEYWORDS=["أرز","لبن","مرتبة","سرير","زبادي","شاي","سكر","زيت","حفاضات","شامبو"]
def norm(s):
    s=str(s or '').lower()
    for a,b in [('أ','ا'),('إ','ا'),('آ','ا'),('ى','ي'),('ة','ه')]: s=s.replace(a,b)
    return s
out={'updated':d.get('updated'),'total':0,'per_store':{},'with_img':0,'with_desc':0,'search':{},'cats':{}}
cats={}
for st in d['stores']:
    n=0; im=0; de=0
    for o in st['offers']:
        n+=1
        if o.get('img'): im+=1
        if (o.get('desc') or '').strip(): de+=1
        c=o.get('category')
        if c: cats[c]=cats.get(c,0)+1
    out['per_store'][st['name']]={'offers':n,'img':im,'desc':de}
    out['total']+=n; out['with_img']+=im; out['with_desc']+=de
for k in KEYWORDS:
    nk=norm(k)
    cnt=0
    for st in d['stores']:
        for o in st['offers']:
            if o.get('ref'): continue
            if nk in norm(o.get('item')): cnt+=1
    out['search'][k]=cnt
out['cats']=cats
p=AQ+('baseline.json' if len(sys.argv)<2 else sys.argv[1])
io.open(p,'w',encoding='utf-8').write(json.dumps(out,ensure_ascii=False,indent=1))
print(json.dumps({k:v for k,v in out.items() if k not in ('cats','per_store')},ensure_ascii=False))
import subprocess
r=subprocess.run([sys.executable,'test_fx.py'],cwd=AQ,capture_output=True,text=True)
fx_ok = 'ALL PASS' in r.stdout
print('FX TEST:', 'PASS' if fx_ok else 'FAIL')
if not fx_ok: print(r.stdout[-500:])
if len(sys.argv)>2:
    base=json.load(io.open(AQ+'baseline.json',encoding='utf-8'))
    worse=[]
    for k in ('total','with_img','with_desc'):
        if out[k]<base[k]: worse.append(f"{k}: {base[k]} -> {out[k]}")
    for st,v in out['per_store'].items():
        b=base['per_store'].get(st)
        if b and v['offers']<b['offers']: worse.append(f"{st}: {b['offers']} -> {v['offers']}")
        if b and v['img']<b['img']: worse.append(f"{st} img: {b['img']} -> {v['img']}")
    for k,v in out['search'].items():
        if v<base['search'].get(k,0): worse.append(f"search {k}: {base['search'][k]} -> {v}")
    if not fx_ok: worse.append('fx test failed')
    # 2026-12-30: نص التاريخ الجاهز في med/index.json — null معناها الواجهة هتقع على Intl (باج تاريخ سابق)
    try:
        _mi = json.load(io.open('med/index.json', encoding='utf-8'))
        if not _mi.get('date_label_ar'):
            worse.append('med/index.json: date_label_ar is null')
        if not _mi.get('checked_label_ar'):
            worse.append('med/index.json: checked_label_ar is null')
    except Exception as _e:
        worse.append('med/index.json unreadable: %s' % _e)
    # 2026-12-30: أي عملة متأخرة (stale) لازم يكون معاها price_changed_at — الواجهة بتبني منه
    # ملاحظة «آخر تحديث لسعر X: يوم شهر سنة، ساعة» بالسنة الكاملة (نص المصدر من غير سنة)
    try:
        for _f in ('currencies.json', 'fx.json'):
            _fx = json.load(io.open(_f, encoding='utf-8'))
            for _k, _v in ((_fx.get('rates') or {}).items()):
                if isinstance(_v, dict) and _v.get('stale') and not _v.get('price_changed_at'):
                    worse.append('%s: rates.%s stale without price_changed_at' % (_f, _k))
    except Exception as _e:
        worse.append('fx stale check: %s' % _e)
    print('REGRESSIONS:' if worse else 'OK — no regressions')
    for w in worse: print(' -',w)
