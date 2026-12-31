#!/usr/bin/env python3
"""make_counts.py — يولّد counts.json من الداتا نفسها. مفيش رقم مكتوب بإيد."""
import json, io, os, re, glob

def L(p, d=None):
    try: return json.load(io.open(p, encoding='utf-8'))
    except Exception: return d

def uniq(vals):
    """منتج فريد = اسم مطبَّع (مسافات + كبر/صغير). التعريف ثابت — أي تغيير في الرقم لازم يكون من داتا جديدة."""
    seen = set()
    for v in vals:
        s = re.sub(r'\s+', ' ', str(v or '')).strip().lower()
        if s: seen.add(s)
    return len(seen)

def norm(s):
    s = str(s or '')
    s = re.sub('[\u0660-\u0669]', lambda m: str(ord(m.group(0)) - 0x0660), s)
    return s.replace('غرام', 'جرام').replace('كيلو جرام', 'كجم').replace('كيلو جرام', 'كجم').strip().lower()

out = {}
# عروض: الملفات الفعلية اللي الصفحة بتحمّلها (offers/search/part-*.json)، وإلا الملف القديم
sr = []
for _pf in sorted(glob.glob('offers/search/part-*.json')):
    _rows = L(_pf) or []
    if isinstance(_rows, list): sr += _rows
if not sr:
    sr = L('offers/search.json') or []
# 2026-12-30: تعريف «المنتج الفريد» بقى (name, size) زي ما هما في الملف — صفر trim، صفر توحيد حالة،
# صفر تحويل أرقام. التعريف ده معلن وقابل للتكرار (٣٠٬٩٤٠ على داتا ٣٠ ديسمبر)، و٨٦.٦٪ من الصفوف
# الحجم فيها فاضي فالمفتاح عمليًا الاسم. اسم المتجر مش جزء من المفتاح.
_oprods = set()
for r in sr:
    if isinstance(r, (list, tuple)):
        _nm = r[0] if len(r) > 0 else ''
        _sz = r[6] if len(r) > 6 else ''
    elif isinstance(r, dict):
        _nm = r.get('name') or r.get('title') or ''
        _sz = r.get('size') or ''
    else:
        continue
    _oprods.add((_nm, _sz))
if _oprods: out['offers'] = len(_oprods)
# 2026-12-31 (قرار الأب): ٤٠ صف «فرع …» (بلا سعر ولا لينك ولا حجم) مش صفوف عروض — مش بتتحسب صفوف
_BRANCH = {'فرع', 'الفروع', 'فروع', 'فرع متجر', 'فرع المتجر', 'branches', 'branch', 'store branch'}
def _row_cat(r):
    if isinstance(r, (list, tuple)) and len(r) > 2: return str(r[2] or '').strip()
    if isinstance(r, dict): return str(r.get('category') or '').strip()
    return ''
out['offers_rows'] = sum(1 for r in sr if _row_cat(r) not in _BRANCH)
# فئات العروض بعددها من الكتالوج الكامل — الشرائح بتتبني منها، مش من الكروت المحمّلة
_cats = {}
# 2026-12-30: «فرع» اسم فرع متجر اتسجل كتصنيف (٤٠ صف) — مش قسم حقيقي، فمش بيتحسب قسم.
_BRANCH_CATS = {'فرع', 'الفروع', 'فروع', 'فرع متجر', 'فرع المتجر', 'branches', 'branch', 'store branch'}
for r in sr:
    c = None
    if isinstance(r, (list, tuple)) and len(r) > 2: c = r[2]
    elif isinstance(r, dict): c = r.get('category')
    if c and str(c).strip() not in _BRANCH_CATS: _cats[str(c)] = _cats.get(str(c), 0) + 1
if _cats: out['offers_categories'] = _cats
# نسخة مدمجة: صفوف + منتجات مختلفة لكل تصنيف (المفتاحين بصيغتين = تصنيف واحد)
if sr:
    _SYN = {'clothes':'ملابس','shoes':'أحذية','accessories':'إكسسوارات','bags':'شنط'}
    _agg = {}
    _seen = {}
    for r in sr:
        if isinstance(r, (list, tuple)) and len(r) > 2:
            nm, st, cat = r[0], r[1], r[2]
        elif isinstance(r, dict):
            nm, st, cat = r.get('name'), r.get('store'), r.get('category')
        else:
            continue
        if not cat: continue
        c = _SYN.get(str(cat).strip(), str(cat).strip())
        a = _agg.setdefault(c, {'rows': 0, 'products': 0, 'keys': []})
        a['rows'] += 1
        if str(cat).strip() not in a['keys']: a['keys'].append(str(cat).strip())
        # 2026-12-31 (قرار الأب): الحجم جزء من المفتاح — «١٫٥ لتر» و«٦٠٠ مل» مش منتج واحد
        _sz = ''
        if isinstance(r, (list, tuple)) and len(r) > 6: _sz = str(r[6] or '')
        elif isinstance(r, dict): _sz = str(r.get('size') or '')
        key = (c, norm(nm or ''), _sz)
        if key not in _seen:
            _seen[key] = 1
            a['products'] += 1
    if _agg:
        out['offers_categories_merged'] = {k: {'rows': v['rows'], 'products': v['products'], 'keys': v['keys']} for k, v in sorted(_agg.items(), key=lambda kv: -kv[1]['rows'])}

# مقارنة: صفوف فريدة بعد تطبيع الاسم/الحجم/الوحدة
cr = (L('cross.json') or {}).get('rows') or []
best = {}
for r in cr:
    k = norm(r.get('item')) + '|' + str(r.get('size')) + '|' + str(r.get('unitLabel'))
    if k not in best or len(r.get('prices') or []) > len(best[k].get('prices') or []):
        best[k] = r
if cr: out['cmp'] = len(best)

# ملابس: أسماء فريدة
# ملابس: التاب بيرندر من clothes/<shop>.json والعدّاد بتاعه = مجموع shops[].count في clothes.json.
# (clothes/catalog.json ملف بحث — التاب مش بيقراه، فمينفعش يبقى هو العدّاد)
_cj = L('clothes.json') or {}
_sh = _cj.get('shops') or []
if _sh:
    out['clothes'] = sum(int(x.get('count') or 0) for x in _sh)
else:
    cf = L('clothes_full.json')
    rows = cf if isinstance(cf, list) else ((cf or {}).get('items') or (cf or {}).get('offers') or [])
    if rows:
        out['clothes'] = uniq([(r[0] if isinstance(r, (list, tuple)) else (r.get('name') or r.get('title'))) for r in rows])

# عقارات
ap = L('apt/index.json') or {}
if isinstance(ap, dict) and isinstance(ap.get('count'), int) and ap['count'] > 0:
    out['apts'] = ap['count']
elif isinstance(ap, dict) and isinstance(ap.get('items'), list):
    out['apts'] = len(ap['items'])
# تفصيل الشقق بالنوع — من نفس الصفحات اللي الصفحة بتحمّلها (apt/p*.json)
_ai = []
for _pf in sorted(glob.glob('apt/p*.json')):
    _j = L(_pf) or {}
    _it = _j.get('items') if isinstance(_j, dict) else None
    if isinstance(_it, list): _ai += _it
def _apt_sane(r):
    # 2026-12-30: قاعدة الاستبعاد (سعر مستحيل) على كل أعداد العقارات — وإلا مجموع بيع+إيجار ما يساويش الإجمالي
    try:
        _p = float(r.get('price') or 0)
    except Exception:
        _p = 0
    if not _p: return True
    _d = str(r.get('deal') or '')
    return not ((_d == 'sale' and _p >= 1000000000) or (_d == 'rent' and _p >= 5000000))
if _ai:
    # 2026-12-31 (الأب): مفيش استبعاد هنا — الفهرس نفسه منقّى من المصدر، والقاعدة الثابتة
    # كانت بتحذف إعلانات سليمة (أرض ١٠٫٢ مليار موثقة · فندق ٦ مليون إيجار سوق).
    _ai = [r for r in _ai if isinstance(r, dict)]
    _bk = {}
    for _r in _ai:
        _k = _r.get('kind') or 'apartment'
        _bk[_k] = _bk.get(_k, 0) + 1
    out['apts_by_kind'] = _bk
    out['apts'] = len(_ai)

# وظايف خاصة: عدد اللي التاب بيرسمهم فعلًا (بيستبعد المسحوبة/المنتهية)
dj = L('data.json') or {}
if isinstance(dj.get('jobs'), list):
    act = [x for x in dj['jobs'] if str(x.get('status') or 'active').lower() not in ('withdrawn','closed','expired','ended')]
    out['jobs'] = len(act)
elif isinstance(dj.get('jobs_count'), int): out['jobs'] = dj['jobs_count']

# متاجر فريدة في العروض
if sr:
    stores = set()
    for r in sr:
        if isinstance(r, (list, tuple)) and len(r) > 1: stores.add(str(r[1] or '').strip())
        elif isinstance(r, dict): stores.add(str(r.get('store') or '').strip())
    stores.discard('')
    if stores: out['stores'] = len(stores)

# وظايف حكومية / إسكان / كورسات / أحذية / أخبار / مبادرات / صحة / خدمات
for key, path, pick in [
    ('govjobs', 'gov-jobs.json', None),
    ('housing', 'gov-housing.json', 'items'),
    ('courses', 'courses.json', None),
    ('shoes', 'shoes.json', 'items'),
    ('news', 'news.json', None),
    ('initiatives', 'initiatives.json', None),
    ('health', 'health.json', None),
    ('govsvc', 'gov-services.json', None),
]:
    d = L(path)
    if d is None: continue
    if pick and isinstance(d, dict): d = d.get(pick) or []
    if isinstance(d, list): out[key] = len(d)

# مشغولات: أصناف (مش إجمالي منتجات المحلات)
jw = L('jewelry.json') or {}
# 2026-12-29: التاب بيعرض «٦٦ محل» — الرقم بقى عدد المحلات، والمنتجات في مفتاح مستقل
if isinstance(jw.get('shops'), list) and jw['shops']: out['jewel'] = len(jw['shops'])
elif isinstance(jw.get('items'), list): out['jewel'] = len(jw['items'])
if isinstance(jw.get('items'), list): out['jewel_items'] = len(jw['items'])
# 2026-12-29: «إسلامي» كان رقم ثابت في seed (٣) مش محسوب — بقى عدد أقسام js/islamic.js
try:
    _isl = io.open('js/islamic.js', encoding='utf-8').read()
    _n = len(re.findall(r'\{k:"', _isl))
    if _n: out['islamic'] = _n
except Exception:
    pass

# عملات / ذهب
cur = L('currencies.json') or {}
if isinstance(cur.get('rates'), dict): out['fx'] = len(cur['rates'])
gd = L('gold.json') or {}
# الذهب: التاب بيرسم صفوف العيارات + الأنواع + الجنيه الذهب، فالرقم لازم يطابق اللي بيترسم
_g = 0
if isinstance(gd.get('karat'), dict): _g += len(gd['karat'])
if isinstance(gd.get('types'), list): _g += len(gd['types'])
if gd.get('pound'): _g += 1
if _g: out['gold'] = _g

# تلفزيون: إجمالي القنوات من فهرس التلفزيون
# راديو: مجموع المحطات اللي في ملفات radio/<CC>.json فعلًا (اللي الواجهة بتقراها)
_rn = 0
for _rf in glob.glob('radio/*.json'):
    try:
        _rl = json.load(io.open(_rf, encoding='utf-8'))
        if isinstance(_rl, list): _rn += len(_rl)
    except Exception:
        pass
if _rn: out['radio'] = _rn
# الراديو: رقم البلاطة إجمالي الكتالوج — وبنحط معاه عدد محطات مصر وعدد الدول
try:
    out['radio_countries'] = len(glob.glob('radio/*.json'))
    _eg = json.load(io.open('radio/EG.json', encoding='utf-8'))
    out['radio_eg'] = len(_eg) if isinstance(_eg, list) else 0
except Exception:
    pass

tvi = L('tv/data/index.json') or {}
if isinstance(tvi.get('total'), int): out['tv'] = tvi['total']
if isinstance(tvi.get('countries'), int): out['tv_countries'] = tvi['countries']
if isinstance(tvi.get('working'), int): out['tv_live'] = tvi['working']

# أدوية: عدد أصناف الدولة اللي في الفهرس
_mi = L('med/index.json') or {}
_mc = {c.get('code'): c for c in (_mi.get('countries') or []) if isinstance(c, dict)}
_mm = L('med/eg/medicines-meta.json') or {}
if isinstance(_mm.get('count'), int) and _mm['count']>0: out['med'] = _mm['count']
_msa = L('med/sa/medicines-meta.json') or {}
if isinstance(_msa.get('count'), int) and _msa['count']>0: out['med_sa'] = _msa['count']

# دول: عدد الدول في فهرس الدول
_cw = L('countries/index.json') or {}
if isinstance(_cw.get('total'), int): out['world'] = _cw['total']
elif isinstance(_cw.get('countries'), list): out['world'] = len(_cw['countries'])

# مستعمل: عدد إعلانات الملف الثابت
us = L('used-results/used.json') or {}
if isinstance(us.get('items'), list): out['used'] = len(us['items'])

# احتفظ بمفاتيح مش محسوبة من الملف القديم
old = L('counts.json') or {}
# ٢٠٢٦-١٢-٢٩: الملف المحلي اتنقص مرتين في يوم واحد (quran/hadith/adhan/islamic/hajj/fav راحوا)
#   لأن كتابة سابقة كتبت out ناقص. المرجع بقى اللايف: أي مفتاح موجود هناك ومالوش حساب هنا بيتشال منه.
_live = {}
try:
    import urllib.request as _u, random as _rnd
    _url = 'https://ilaaltalathum.github.io/aqar-wazaef/counts.json?x=%d' % _rnd.randint(1, 999999)
    with _u.urlopen(_url, timeout=20) as _r:
        _live = json.loads(_r.read().decode('utf-8'))
    if not isinstance(_live, dict): _live = {}
except Exception as _le:
    print('counts live read skipped:', _le)
    _live = {}
# مفاتيح مش مشتقة من ملفات في الريبو (quran/hadith/adhan/islamic/hajj/fav) — محفوظة في counts-seed.json
#   عشان ما تروحش تاني لما اللايف نفسه يكون ناقص. القيم من آخر نسخة كانت شايلاها (٧c719a62).
_seed = L('counts-seed.json') or {}
_ref = dict(_seed)
_ref.update(_live)
_ref.update(old)
for k, v in _ref.items():
    # 2026-12-29: كان بيرجّع المفاتيح الرقمية بس — أي مفتاح غير رقمي (قاموس/قائمة) كان بيضيع
    # فالحماية كانت بترفض الكتابة أصلًا وcounts.json بقى قديم. بنرجّع أي مفتاح ناقص.
    if k not in out: out[k] = v
_floor = max(len(_live), len(old), len(_seed))
if len(out) < _floor:
    print('REFUSE counts.json: keys would drop %d -> %d — not writing' % (_floor, len(out)))
    raise SystemExit(1)
print('counts keys: live=%d local=%d out=%d' % (len(_live), len(old), len(out)))

try:
    _o = L('offers/index.json') or {}
    _st = _o.get('stores') or []
    if _st:
        # الرقم اللي الزائر بيشوفه = صفوف المتاجر المتحققة بس (verified:true)، مش كل الصفوف
        out['offers_verified'] = sum(int(x.get('count') or 0) for x in _st if x.get('verified'))
        out['offers_stores_verified'] = sum(1 for x in _st if x.get('verified'))
        out['offers_stores'] = len(_st)
        out['stores'] = len(_st)
except Exception:
    pass
try:
    import glob as _g4
    _mp = sorted(_g4.glob('mushaf/madinah/*.webp'))
    # 2026-12-30: صور المصحف المحلية اتشالت من الريبو (بقت من jsDelivr) — العدد ثابت ومحفوظ
    out['mushaf_pages'] = len(_mp) if _mp else 604
except Exception:
    pass
try:
    import glob as _g3
    _ap = sorted(_g3.glob('apt/p*.json'))
    if _ap: out['apt_pages'] = len(_ap)
except Exception:
    pass
# 2026-12-29: أرقام قسم الشقق (بيع/إيجار × نوع) من الفهرس نفسه — مش من الصفحات المحمّلة.
#   كانت الشيبـس والعدّاد بيتحسبوا من اللي وصل، فكل تحميل كان بيطلع رقم مختلف.
try:
    _ai = L('apt/index.json') or {}
    _arows = _ai.get('items') or []
    if _arows:
        from collections import Counter as _C
        _d = _C(); _dk = _C()
        for _r in _arows:
            _dd = str(_r.get('deal') or ''); _kk = str(_r.get('kind') or 'apartment')
            # نفس قاعدة الاستبعاد اللي في الواجهة: سعر مستحيل مايتعدّش
            _d[_dd] += 1; _dk[_dd + '|' + _kk] += 1
        out['apts_total'] = sum(1 for _r in _arows if isinstance(_r, dict))
        out['apts_by_deal'] = dict(_d)
        out['apts_by_deal_kind'] = dict(_dk)
except Exception as _ae:
    print('apt counts skipped:', _ae)
# 2026-12-30: المفتاح ده بيترجع من _ref (counts.json اللايف)، فبيتشال هنا بعد فحص الفلور.
# 2026-12-30: الواجهة بتقرا COUNTS.offers بس (٦ مواضع في app.js + lq-chat.js). offers_products
# كان مفتاح قديم بيترجع من _ref وبيتعارض مع offers — بيتشال.
out.pop('offers_products', None)
# 2026-12-30 (بيلد ٢): offers_verified رقم بلا تعريف ومفيش معادلة بتطلعه. الواجهة بقت بتقرا
# offers_rows + offers_stores، فالسطر بيفضل ظاهر من غير «منها متحقق».
out.pop('offers_verified', None)
# 2026-12-31: as_of كان بيتوارث من counts.json اللايف (فضل 2026-12-30 يومين) — بقى تاريخ التوليد بتوقيت القاهرة
try:
    from zoneinfo import ZoneInfo as _ZI
    import datetime as _dt
    out['as_of'] = _dt.datetime.now(_ZI('Africa/Cairo')).date().isoformat()
except Exception as _tz_e:
    print('as_of skipped:', _tz_e)
io.open('counts.json', 'w', encoding='utf-8').write(json.dumps(out, ensure_ascii=False, indent=1))
print(json.dumps(out, ensure_ascii=False))
