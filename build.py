#!/usr/bin/env python3
"""build.py — يدّي كل نشرة build_id فريد، يختمه في index.html، ويكتب version.json.
الاستخدام: python3 build.py [--commit <sha>]"""
import io, json, sys, hashlib, datetime, re, subprocess, os
commit = ""
if '--commit' in sys.argv:
    commit = sys.argv[sys.argv.index('--commit')+1]
elif os.path.isdir('.git'):
    try: commit = subprocess.check_output(['git','rev-parse','--short','HEAD']).decode().strip()
    except Exception: pass
now = datetime.datetime.now().astimezone()
# (٠-٠) شواردز الشقق — مفيش سكربت تاني بيعملها، وكانت بتتنسى فتخلي العدّاد مختلف عن الفهرس.
def _write_apt_shards(per=280):
    import glob as _g
    if not os.path.exists('apt/index.json'):
        return
    _idx = json.load(io.open('apt/index.json', encoding='utf-8'))
    _items = _idx.get('items') or []
    if not _items:
        return
    def _key(r):
        _d = str(r.get('deal') or ''); _k = str(r.get('kind') or 'apartment')
        try:
            _p = float(r.get('price') or 0)
        except Exception:
            _p = 0
        if _d == 'sale' and _k == 'apartment': return (0, _p)
        if _d == 'rent': return (1, _p)
        return (2, _p)
    _items = sorted(_items, key=_key)
    _n = 0
    for _i in range(0, len(_items), per):
        _chunk = _items[_i:_i+per]
        io.open('apt/p%d.json' % _n, 'w', encoding='utf-8').write(
            json.dumps({'count': len(_chunk), 'items': _chunk}, ensure_ascii=False, separators=(',', ':')))
        _n += 1
    for _f in _g.glob('apt/p*.json'):
        _b = os.path.basename(_f)[1:-5]
        if _b.isdigit() and int(_b) >= _n:
            os.remove(_f)
    print('BUILD apt shards: %d shards, %d rows' % (_n, len(_items)))
try:
    _write_apt_shards()
except Exception as _e0:
    print('WARN: apt shards failed:', _e0)
# (٠-أ) jobs.json هو مصدر الوظايف — لازم يتدمج في data.json قبل split_data (وإلا الموقع بيفضل على القديم)
try:
    _jf = 'jobs.json'
    if os.path.exists(_jf):
        _jrows = json.load(io.open(_jf, encoding='utf-8'))
        if isinstance(_jrows, list) and _jrows:
            _dd = json.load(io.open('data.json', encoding='utf-8'))
            _active = [x for x in _jrows if (x.get('status') or 'active') == 'active']
            _need = ((_dd.get('jobs') or []) != _jrows) or (_dd.get('jobs_count') != len(_active))
            if _need:
                _dd['jobs'] = _jrows
                _dd['jobs_count'] = len(_active)          # الهيدر لازم يمشي مع المصفوفة
                _dd['jobs_updated'] = now.isoformat(timespec='seconds')
                json.dump(_dd, io.open('data.json','w',encoding='utf-8'), ensure_ascii=False)
                print('BUILD data.json jobs merged (%d rows, %d active)' % (len(_jrows), len(_active)))
except Exception as _je:
    print('WARN: jobs merge failed:', _je)
try:
    import subprocess as _sp
    _sp.check_call([sys.executable, 'make_counts.py'], stdout=_sp.DEVNULL)
    # فحص نحوي لكل بلوك سكريبت + كل ملفات الجافاسكريبت قبل ما البيلد يتحسب ناجح
    _sp.check_call([sys.executable, 'jscheck.py', 'index.html'])
    for _js in ['lq-chat.js','aqar-fix.js','deadlinks.js','ph.js','tv.js','sw.js','theme-studio.js','quran-reader.js','adhkar.js','ruqyah-section.js']:
        _sp.check_call(['node','--check',_js], stdout=_sp.DEVNULL)
except Exception as _e:
    print('WARN: make_counts failed:', _e)
# (٠) بوابة JS: أي سكريبت داخلي أو ملف .js خارجي فيه خطأ صياغة = البيلد يفشل (ممنوع نرفع كود مكسور)
try:
    _g = subprocess.run([sys.executable, 'jsgate.py'], capture_output=True, text=True)
    print((_g.stdout or '').strip())
    if _g.returncode != 0:
        print('FAIL: بوابة JS رفضت البيلد — شوف الرسالة فوق ومترفعش.')
        sys.exit(1)
except FileNotFoundError:
    pass

src = io.open('index.html', encoding='utf-8').read()
h = hashlib.sha1((src + commit + now.isoformat()).encode('utf-8')).hexdigest()[:6]
build_id = now.strftime('%Y-%m-%d-%H%M') + '-' + h
src2 = re.sub(r'var BUILD = "[^"]*";', 'var BUILD = "%s";' % build_id, src, count=1)
# الملفات الخارجية اللي فيها BUILD لازم تتحدّث برضه (app.js اتطلّع من index.html)
import glob as _g
for _f in _g.glob('app*.js'):
    _t = io.open(_f, encoding='utf-8').read()
    _n = re.sub(r'var BUILD = "[^"]*";', 'var BUILD = "%s";' % build_id, _t)
    if _n != _t:
        io.open(_f, 'w', encoding='utf-8').write(_n)
        print('BUILD updated in', _f)
# data-build على وسم <html> — كل الكود اللي بيبستر ملفات البيانات بيقراه من هنا
src2 = re.sub(r'<html([^>]*?)>', lambda m: '<html' + (m.group(1) if 'data-build' not in m.group(1) else re.sub(r'\s*data-build="[^"]*"', '', m.group(1))) + ' data-build="' + build_id + '">', src2, count=1)
if src2 == src and build_id not in src:
    print('FAIL: BUILD غير موجود في index.html'); sys.exit(1)
import re as _re
try:
    # إحصاءات دليل الصيدليات من ملفات السجلات نفسها — index.json ما يفضلش متأخر عن الداتا
    try:
        _pi_path = 'pharm/index.json'
        _pi = json.load(io.open(_pi_path, encoding='utf-8'))
        _pi_dirty = False
        for _c0 in (_pi.get('countries') or []):
            _f = 'pharm/' + (_c0.get('file') or ('pharmacies_' + str(_c0.get('cc', '')).lower() + '.json'))
            if not os.path.exists(_f):
                continue
            try:
                _d0 = json.load(io.open(_f, encoding='utf-8'))
            except Exception:
                continue
            _recs = _d0.get('records') or []
            if not _recs:
                continue
            _names = sorted({r.get('admin1') for r in _recs if r.get('admin1')})
            _vals = {
                'records': len(_recs),
                'with_phone': sum(1 for r in _recs if r.get('phone') not in (None, '')),
                'with_address': sum(1 for r in _recs if r.get('address') not in (None, '')),
                'open_24h': sum(1 for r in _recs if r.get('open_24h') is True),
                'admin1_count': len(_names),
                'admin1_names': _names,
            }
            for _k, _v in _vals.items():
                if _c0.get(_k) != _v:
                    _c0[_k] = _v
                    _pi_dirty = True
        if _pi_dirty:
            json.dump(_pi, io.open(_pi_path, 'w', encoding='utf-8'), ensure_ascii=False)
            print('BUILD pharm/index.json stats refreshed')
    except Exception as _e:
        print('pharm index refresh skipped:', _e)
    # 2026-12-30: date_label_ar / checked_label_ar في med/index.json — نص جاهز بالسنة،
    # بيتولّد من التواريخ نفسها عشان الواجهة ما تحتاجش Intl (اللي طلّع تاريخ غلط قبل كده)
    try:
        _mp = 'med/index.json'
        _mi = json.load(io.open(_mp, encoding='utf-8'))
        _AR_M = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر']
        def _ar_label(v):
            if not v: return None
            t = str(v)[:10]
            try:
                y, m, d = t.split('-')
                _s = '%d %s %s' % (int(d), _AR_M[int(m)-1], y)
                # أرقام هندية زي باقي الموقع (fmt) — النص ده بيتعرض للزائر كما هو
                return _s.translate(str.maketrans('0123456789','٠١٢٣٤٥٦٧٨٩'))
            except Exception:
                return None
        _dirty = False
        _sd = _ar_label(_mi.get('source_data_date'))
        _lc = _ar_label(_mi.get('last_checked'))
        if _sd and _mi.get('date_label_ar') != _sd:
            _mi['date_label_ar'] = _sd; _dirty = True
        if _lc and _mi.get('checked_label_ar') != _lc:
            _mi['checked_label_ar'] = _lc; _dirty = True
        if _dirty:
            json.dump(_mi, io.open(_mp, 'w', encoding='utf-8'), ensure_ascii=False)
            print('BUILD med/index.json date labels:', _mi.get('date_label_ar'), '|', _mi.get('checked_label_ar'))
    except Exception as _e:
        print('med date labels skipped:', _e)
    _c = json.load(io.open('counts.json', encoding='utf-8'))
    # أعداد مشتقة من الداتا نفسها — مش أرقام مكتوبة بالإيد
    try:
        _d = json.load(io.open('donations/donations.json', encoding='utf-8'))
        _ents = _d.get('entities') if isinstance(_d, dict) else None
        if isinstance(_ents, list) and _ents:
            # 2026-12-31 (الأب): الصفوف المدموجة (merged_from) مش بتتعرض ⇒ متتحسبش في الإجمالي
            _vis=[x for x in _ents if not x.get('merged_from')]
            _c['donations'] = len(_vis)
            _ents = _vis
            # 2026-12-31: ميتا الملف كانت بتقول ٩١٠ بينما المعروض ٩٠٢ ⇒ نكتب الأعداد من الصفوف المعروضة
            try:
                _m=_d.get('meta') or {}
                _cn=_m.get('counts') or {}
                _cn['entities']=len(_vis)
                _cn['verified']=sum(1 for x in _vis if x.get('v'))
                # 2027-01-01 (الأب): كل الأعداد من الصفوف المعروضة — مش أرقام مكتوبة بإيد
                _par=[x for x in _vis if x.get('m')]
                _cn['parents']=len(_par)
                _cn['branch_rows']=len(_vis)-len(_par)
                _cn['verified_parents']=sum(1 for x in _par if x.get('v'))
                _cn['verified_branches']=sum(1 for x in _vis if x.get('v') and not x.get('m'))
                _m['counts']=_cn; _d['meta']=_m
                io.open('donations/donations.json','w',encoding='utf-8').write(
                    json.dumps(_d, ensure_ascii=False, separators=(',',':')))
            except Exception as _de:
                print('donations meta fix skipped:', _de)
            _cc = {e.get('cc') for e in _ents if e.get('cc')}
            if _cc:
                _c['donations_countries'] = len(_cc)
            # 2027-01-01 (الأب): كل أعداد التبرعات في counts.json من نفس الصفوف المعروضة —
            # كانت جاية من donations/counts.json (ملف ملخّص قديم) فطلعت أرقام تانية على الشاشة.
            try:
                from collections import Counter as _Ctr
                _don=_Ctr((e.get('don') or '') for e in _vis)
                _c['donations']=len(_vis)
                _c['donations_verified']=sum(1 for e in _vis if e.get('v'))
                _c['donations_needs_confirmation']=_don.get('need',0)
                _c['donations_don_link']=_don.get('link',0)
                _c['donations_don_site']=_don.get('site',0)
                _c['donations_don_hq']=_don.get('hq',0)
                _c['donations_don_need']=_don.get('need',0)
                _c['donations_don_branch']=_don.get('branch',0)
                _c['donations_no_online_route']=sum(1 for e in _vis if e.get('nor'))
                _c['donations_with_site']=_don.get('site',0)
                _c['donations_site_down']=sum(1 for e in _vis if e.get('url_down'))
                _c['donations_failed']=0
                _c['donations_verified_no_link']=sum(1 for e in _vis if e.get('v') and (e.get('don') or '')!='link')
                _c['by_country']=dict(_Ctr((e.get('co') or '') for e in _vis if e.get('co')).most_common())
                _c['by_category']=dict(_Ctr((e.get('cat') or '') for e in _vis if e.get('cat')))
                _c['by_method']={
                    'لينك':_don.get('link',0),
                    'صفحة الجهة الرسمية':_don.get('site',0),
                    'التبرع عبر مقر الجمعية':_don.get('hq',0),
                    'محتاجة تأكيد':_don.get('need',0),
                    'فرع':_don.get('branch',0)
                }
            except Exception as _dce:
                print('donations counts skipped:', _dce)
            # صفحة أولى صغيرة (٦٠ جهة) عشان قسم التبرعات يفتح بسرعة بدل ما يستنى ٨٨٠ كيلو
            try:
                _meta = dict(_d.get('meta') or {})
                try:
                    _oldf = json.load(io.open('donations/first.json', encoding='utf-8'))
                    _op = ((_oldf.get('meta') or {}).get('pages') if isinstance(_oldf, dict) else None)
                    if isinstance(_op, dict):
                        _meta['pages'] = _op
                except Exception:
                    pass
                _first = {'meta': _meta, 'entities': _ents[:60]}
                io.open('donations/first.json', 'w', encoding='utf-8').write(
                    json.dumps(_first, ensure_ascii=False, separators=(',', ':')))
            except Exception as _fe:
                print('donations first page skipped:', _fe)
    except Exception:
        pass
    try:
        _ix = json.load(io.open('clothes/feed/index.json', encoding='utf-8'))
        if isinstance(_ix, dict) and isinstance(_ix.get('shops'), list) and _ix['shops']:
            _c['clothes_stores'] = len(_ix['shops'])
    except Exception:
        pass
    try:
        _sd = json.load(io.open('clothes/shops-delivery.json', encoding='utf-8'))
        _n = (_sd.get('counts') or {}).get('confirmed_all_egypt') if isinstance(_sd, dict) else None
        if isinstance(_n, int) and _n:
            _c['clothes_delivery'] = _n
    except Exception:
        pass
    # 2026-12-31 (الأب): parts بتاعة offers/search كانت بتتبني مرة واحدة ومش بتتولّد تاني،
    # فبقيت ٤٠ صف «فرع» ومجموعها ٣٤٢١٦ بينما total ٣٤١٧٦. بقت تتولّد من الكاتالوج كل بيلد.
    try:
        import make_offers_search as _mos
        _mos.build('.')
    except Exception as _e:
        print('WARN: offers/search parts failed:', _e)
    # ٢٠٢٦-١٢-٢٩: offers_rows كان رقم قديم مخزّن (٣٨٬٩٠٧) بينما مجموع count في offers/index.json ٣٨٬٨٤٠
    #   → رقمين لنفس الحاجة على الشاشة. بنشتقه من الفهرس كل بيلد.
    # ٢٠٢٦-١٢-٢٩: أرقام العروض كانت في ٣ أماكن (offers_rows · مجموع الأقسام · offers/search/index.json)
    #   وكل واحد بيجي من مصدر مختلف → ٣٨٨٤٠ مقابل ٣٨٩٠٧. بنحسبهم مرة واحدة من ملفات المتاجر نفسها.
    try:
        _oi = json.load(io.open('offers/index.json', encoding='utf-8'))
        _rows = 0
        _cats = {}
        _catprod = {}
        _seen = {}
        for _st in (_oi.get('stores') or []):
            _f = 'offers/' + os.path.basename(_st.get('file') or '')
            if not os.path.exists(_f):
                continue
            _j = json.load(io.open(_f, encoding='utf-8'))
            _list = _j.get('offers') if isinstance(_j, dict) else _j
            _st_rows = 0
            for _o in (_list or []):
                _k = str(_o.get('category') or _o.get('cat') or '').strip()
                # 2026-12-31: صفوف «فرع …» مش صفوف عروض — مش بتتحسب في offers_rows
                if _k in {'فرع', 'الفروع', 'فروع', 'فرع متجر', 'فرع المتجر', 'branches', 'branch', 'store branch'}:
                    continue
                _rows += 1
                _st_rows += 1
                # 2026-12-30: اسم فرع متجر مش قسم — بيتشال من الأقسام (نفس القايمة في make_counts).
                if not _k or _k in {'فرع', 'الفروع', 'فروع', 'فرع متجر', 'فرع المتجر', 'branches', 'branch', 'store branch'}:
                    continue
                _cats[_k] = _cats.get(_k, 0) + 1
                _pk = (str(_o.get('item') or '') + '|' + str(_o.get('size') or '')).strip().lower()
                _kk = (_k, _pk)
                if _kk not in _seen:
                    _seen[_kk] = 1
                    _catprod[_k] = _catprod.get(_k, 0) + 1
            # 2026-12-31: صفوف المتجر نفسها من غير «فرع» — عشان مجموع المتاجر = offers_rows
            try:
                if _st.get('rows') != _st_rows:
                    if _st.get('count') == _st.get('rows'): _st['count'] = _st_rows
                    _st['rows'] = _st_rows
                    _oi['_storeRowsFixed'] = True
            except Exception:
                pass
        if _rows:
            _old_merged = _c.get('offers_categories_merged') or {}
            _merged = {}
            _used = set()
            for _name, _info in _old_merged.items():
                _keys = [k for k in (_info.get('keys') or []) if k in _cats]
                if not _keys:
                    continue
                _r = sum(_cats[k] for k in _keys)
                _p = sum(_catprod.get(k, 0) for k in _keys)
                _merged[_name] = {'rows': _r, 'products': _p, 'keys': _keys}
                _used.update(_keys)
            for _k, _v in _cats.items():
                if _k in _used:
                    continue
                _merged[_k] = {'rows': _v, 'products': _catprod.get(_k, 0), 'keys': [_k]}
            _c['offers_categories'] = _cats
            _c['offers_categories_merged'] = dict(sorted(_merged.items(), key=lambda kv: -kv[1]['rows']))
            _c['offers_rows'] = _rows
            # 2026-12-30: الرقمين دول بقوا مسؤولية make_counts.py لوحده — تعريف واحد معلن
            # (name, size) خام من صفوف search/part-*.json. البلوك ده كان بيكتب تعريف تالت
            # (category|item|size من ملفات المتاجر) ويغلب make_counts بعد ما يخلص.
            # سايبين offers_categories / offers_categories_merged هنا لأنها شرائح الفئات.
            _prod_sum = sum(v.get('products', 0) for v in _c.get('offers_categories_merged', {}).values())
            _c.pop('offers_products', None)
            _c['offers_stores'] = len([x for x in (_oi.get('stores') or []) if x.get('file')])
            if _oi.get('total') != _rows or _oi.pop('_storeRowsFixed', False):
                _oi['total'] = _rows
                io.open('offers/index.json', 'w', encoding='utf-8').write(
                    json.dumps(_oi, ensure_ascii=False, separators=(',', ':')))
            try:
                _sp = 'offers/search/index.json'
                _sj = json.load(io.open(_sp, encoding='utf-8'))
                _changed = False
                if _sj.get('total') != _rows:
                    _sj['total'] = _rows; _changed = True
                if _sj.get('rows_before_merge') != _rows:
                    _sj['rows_before_merge'] = _rows; _changed = True
                _today = now.strftime('%Y-%m-%d')
                if _sj.get('generated_at') != _today:
                    _sj['generated_at'] = _today; _changed = True
                if _changed:
                    io.open(_sp, 'w', encoding='utf-8').write(
                        json.dumps(_sj, ensure_ascii=False, separators=(',', ':')))
                    print('BUILD offers/search/index.json totals ->', _rows)
            except Exception as _se:
                print('offers/search totals skipped:', _se)
            _cat_sum = sum(v['rows'] for v in _c['offers_categories_merged'].values())
            print('BUILD offers counts: rows=%d categories=%d search=%s' % (
                _c['offers_rows'], _cat_sum,
                (lambda: (json.load(io.open('offers/search/index.json', encoding='utf-8')).get('total')))()))
            if _cat_sum != _c['offers_rows']:
                print('BUILD WARNING offers counts mismatch: categories %d != rows %d' % (_cat_sum, _c['offers_rows']))
            if not isinstance(_c.get('offers'), int):
                print('BUILD WARNING offers missing from counts.json')
            print('BUILD offers: products=%s rows=%s stores=%s' % (_c.get('offers'), _c.get('offers_rows'), _c.get('offers_stores')))
            # ٢٠٢٦-١٢-٢٩: clothes لازم يساوي صفوف فيد الملابس (نفس اللي التاب بيرسمه).
            #   فئات العروض مصدر تاني → مفتاح منفصل offers_cat_clothes، مش نفس الرقم.
            _cl_keys = ['ملابس', 'clothes', 'shoes', 'accessories']
            _clcat = sum(int(_cats.get(k, 0)) for k in _cl_keys)
            if _clcat:
                _c['offers_cat_clothes'] = _clcat
            try:
                _fe = 0
                for _fp in sorted(_g.glob('clothes/feed/feed-*.json')):
                    _fj = json.load(io.open(_fp, encoding='utf-8'))
                    _fe += len(_fj.get('items') or [])
                if _fe:
                    _c['clothes'] = _fe
                    print('BUILD clothes: feed rows=%d · offers categories=%d (مصدرين مختلفين)' % (_fe, _clcat))
            except Exception as _fe2:
                print('clothes feed count skipped:', _fe2)
    except Exception as _oe:
        print('offers counts derive skipped:', _oe)
    # counts.json لازم يتكتب كمان — الأرقام المشتقة (تبرعات/ملابس) كانت بتتحسب وبتتنسى
    try:
        _old = json.load(io.open('counts.json', encoding='utf-8'))
    except Exception:
        _old = None
    if _old != _c:
        io.open('counts.json', 'w', encoding='utf-8').write(json.dumps(_c, ensure_ascii=False, indent=1))
        print('BUILD counts.json updated')
    # ٢٠٢٦-١٢-٢٩: النمط القديم [^}]* كان بيفشل بعد ما counts.json بقى فيه كائنات متداخلة
    #   (offers_categories_merged) → COUNTS كان بيفضل أرقام قديمة (offers 30653). بقى غير جشع لحد الماركر.
    src2 = _re.sub(r'var COUNTS=.*?; /\* COUNT_HINT \*/', lambda m: 'var COUNTS=%s; /* COUNT_HINT */' % json.dumps(_c, ensure_ascii=False), src2, count=1, flags=_re.S)
except Exception:
    pass
# نسخ الملفات المحلية: ?v=<build> على كل src/href محلي (كاش GitHub Pages 600 ثانية)
# يُطبَّق على وسوم HTML فقط وخارج بلوكات <script> عشان ميبوظش سلاسل JS
def _tag_ver(html):
    def rep(m):
        tag = m.group(0)
        def attr(a):
            name, url = a.group(1), a.group(2)
            if url.startswith(('http://','https://','//','data:','#','mailto:','tel:')): return a.group(0)
            url = re.sub(r'([?&])v=[^&]*', r'\1', url).rstrip('?&')
            sep = '&' if '?' in url else '?'
            return '%s="%s%sv=%s"' % (name, url, sep, build_id)
        return re.sub(r'(\b(?:src|href))="([^"]+)"', attr, tag)
    return re.sub(r'<(?:script|link|img|source|iframe)\b[^>]*>', rep, html)

# --- محتوى أولي محقون وقت البيلد: مفيش لحظة فراغ في الشريط ولا شارة الدهب ---
def _esc(x):
    return str(x).replace('&','&amp;').replace('<','&lt;').replace('>','&gt;').replace('"','&quot;')
def _ar(x):
    return str(x).translate(str.maketrans('0123456789','٠١٢٣٤٥٦٧٨٩'))
def _asof_ar(iso):
    try:
        t=str(iso)[11:16]; hh=int(t[:2]); mm=t[3:5]
        return _ar(hh%12 or 12)+':'+_ar(mm)+(' ص' if hh<12 else ' م')
    except Exception:
        return ''
# (١) شارة الدهب: رقم + وقته من gold.json
src2 = re.sub(r'(<span class="t">الدهب</span>)(<b>[^<]*</b>)?(<span class="asof"[^>]*>[^<]*</span>)?',
              r'\1<b>—</b>', src2, count=1)
try:
    _g = json.load(io.open('gold.json', encoding='utf-8'))
except Exception:
    _g = {}
_k21 = ((_g.get('karat') or {}).get('21') or {}).get('sell')
if _k21:
    _num = _ar(format(int(round(_k21)), ',')).replace(',', '٬')
    _a = _asof_ar(_g.get('as_of'))
    _rep = '<b>٢١ · ' + _num + '</b>'
    if _a:
        _rep += '<span class="asof" style="font-size:10px;opacity:.85;margin-inline-start:3px">' + _a + '</span>'
    src2 = src2.replace('<span class="t">الدهب</span><b>—</b>', '<span class="t">الدهب</span>' + _rep, 1)
# holidays.json: من صفحة رئاسة الجمهورية — ولو ما رجعتش، آخر نسخة محفوظة بتفضل
try:
    subprocess.run([sys.executable, 'make_holidays.py'], check=False, stdout=subprocess.DEVNULL, timeout=30)
except Exception:
    pass
# ticker.json: يتعاد بناؤه **قبل** كتابة index.html** عشان الشريط ياخد نفس الجولة
try:
    subprocess.run([sys.executable, 'make_ticker.py'], check=False, stdout=subprocess.DEVNULL)
except Exception:
    pass
# (٢) الشريط: أول ٦ عناصر من ticker.json
src2 = re.sub(r'<div class="tickertrack" id="tickerTrack">[\s\S]*?</div>',
              '<div class="tickertrack" id="tickerTrack"></div>', src2, count=1)
try:
    _t = json.load(io.open('ticker.json', encoding='utf-8'))
    _items = (_t.get('items') or [])[:6]
except Exception:
    _items = []
if _items:
    _h = []
    for _i, _it in enumerate(_items):
        if _i:
            _h.append('<span class="tdot">•</span>')
        _h.append('<a href="' + _esc(_it.get('url') or '#') + '" target="_blank" rel="noopener nofollow">' + _esc(_it.get('text') or '') + '</a>')
    src2 = src2.replace('<div class="tickertrack" id="tickerTrack"></div>',
                        '<div class="tickertrack" id="tickerTrack">' + ''.join(_h) + '</div>', 1)


# ---- دمج الأصول: JS في ملفين (sync + defer) وCSS في ملف واحد ----
def _bundle_all(html):
    import posixpath
    # (١) JS
    tags = list(re.finditer(r'<script\b([^>]*?)src="([^"]+)"([^>]*?)>\s*</script>', html, re.S))
    sync_f, def_f, spans = [], [], []
    for m in tags:
        url = m.group(2).split('?')[0]
        if url.startswith(('http://','https://','//')) or '/bundle-' in url or url.startswith('bundle-'):
            continue
        if not os.path.exists(url):
            continue
        (def_f if 'defer' in (m.group(1) + m.group(3)) else sync_f).append(url)
        spans.append((m.start(), m.end(), 'defer' in (m.group(1) + m.group(3))))
    def _write(files, name):
        if not files: return None
        out = []
        for f in files:
            out.append('/* ==== %s ==== */\n' % f)
            out.append(io.open(f, encoding='utf-8').read())
            out.append('\n;\n')
        io.open(name, 'w', encoding='utf-8').write(''.join(out))
        return name
    # manifest: لو index.html بقى فيه باندل بالفعل، نعيد بناء الباندل من نفس القايمة كل بيلد
    man = 'assets/bundle-manifest.json'
    if not sync_f and not def_f:
        try:
            m = json.load(io.open(man, encoding='utf-8'))
            sync_f = [f for f in m.get('sync', []) if os.path.exists(f)]
            def_f = [f for f in m.get('defer', []) if os.path.exists(f)]
        except Exception:
            pass
    else:
        try:
            os.makedirs('assets', exist_ok=True)
            io.open(man, 'w', encoding='utf-8').write(json.dumps({'sync': sync_f, 'defer': def_f}, ensure_ascii=False, indent=1))
        except Exception:
            pass
    bs = _write(sync_f, 'js/bundle-s.js')
    bd = _write(def_f, 'js/bundle-d.js')
    # تصغير: الدمج لوحده بيكبّر الحجم المنقول (gzip بيلاقي تكرار أقل) — terser بيرجّعه تحت
    _terser = 'node_modules/.bin/terser'
    if os.path.exists(_terser):
        for _b in (bs, bd):
            if not _b: continue
            try:
                subprocess.run([_terser, _b, '-c', '-m', '--comments', 'false', '-o', _b],
                               check=True, capture_output=True, timeout=180)
            except Exception as _e:
                print('TERSER FAIL', _b, _e)
    # استبدال: أول وسم في كل مجموعة يبقى الباندل، والباقي يتشال
    repl = []
    # الباندل المتزامن لازم يقعد في مكان آخر سكربت متزامن (آخر الصفحة) — بلوكات كتير بتدور على
    # عناصر DOM وقت التنفيذ، فلو اتنقل للهيد مش هتلاقيها وترجع من غير ما تشتغل
    last_sync = max([i for i, (a, b, d) in enumerate(spans) if not d], default=-1)
    first_defer = min([i for i, (a, b, d) in enumerate(spans) if d], default=-1)
    for i, (a, b, is_def) in enumerate(spans):
        nm = bd if is_def else bs
        if not nm:
            repl.append((a, b, '')); continue
        put = (is_def and i == first_defer) or ((not is_def) and i == last_sync)
        if put:
            attr = ' defer' if is_def else ''
            repl.append((a, b, '<script src="%s"%s></script>' % (nm, attr)))
        else:
            repl.append((a, b, ''))
    for (a, b, new) in reversed(repl):
        html = html[:a] + new + html[b:]
    # (٢) CSS
    links = list(re.finditer(r'<link\b[^>]*?rel="stylesheet"[^>]*?>', html))
    css_files, lspans = [], []
    _cm = man if 'man' in dir() else 'assets/bundle-manifest.json'
    for m in links:
        hm = re.search(r'href="([^"]+)"', m.group(0))
        if not hm: continue
        url = hm.group(1).split('?')[0]
        if url.startswith(('http://','https://','//')) or 'bundle' in url or not os.path.exists(url):
            continue
        css_files.append(url); lspans.append((m.start(), m.end()))
    if not css_files:
        try:
            _mj = json.load(io.open('assets/bundle-manifest.json', encoding='utf-8'))
            css_files = [f for f in _mj.get('css', []) if os.path.exists(f)]
        except Exception:
            pass
    else:
        try:
            _mj = {}
            try: _mj = json.load(io.open('assets/bundle-manifest.json', encoding='utf-8'))
            except Exception: pass
            _mj['css'] = css_files
            io.open('assets/bundle-manifest.json', 'w', encoding='utf-8').write(json.dumps(_mj, ensure_ascii=False, indent=1))
        except Exception:
            pass
    if css_files:
        chunks = []
        for f in css_files:
            d = posixpath.dirname(f)
            t = io.open(f, encoding='utf-8').read()
            def _u(mm, d=d):
                u = mm.group(1).strip('\'"')
                if u.startswith(('data:','http://','https://','//','#')): return mm.group(0)
                return 'url("%s")' % posixpath.normpath(posixpath.join(d, u.split('?')[0]))
            t = re.sub(r'url\(([^)]+)\)', _u, t)
            chunks.append('/* ==== %s ==== */\n%s\n' % (f, t))
        io.open('bundle.css', 'w', encoding='utf-8').write('\n'.join(chunks))
        first = True
        for (a, b) in reversed(lspans):
            html = html[:a] + ('<link rel="stylesheet" href="bundle.css">' if first else '') + html[b:]
            first = False
    return html

src2 = _bundle_all(src2)
_parts = re.split(r'(<script\b[^>]*>.*?</script>)', src2, flags=re.S)
for _i in range(0, len(_parts), 2):
    _parts[_i] = _tag_ver(_parts[_i])
# وسم <script src> نفسه محتاج نسخة كمان
for _i in range(1, len(_parts), 2):
    _parts[_i] = _tag_ver(_parts[_i])
src2 = ''.join(_parts)
# lq/index.html: app.js من غير ?v= كان بيتكاش ٦٠٠ ثانية فالتحديثات متوصلش
try:
    _lp='lq/index.html'
    _lh=io.open(_lp,encoding='utf-8').read()
    _new=_re.sub(r'src="app\.js(\?v=[^"]*)?"', 'src="app.js?v=%s"' % build_id, _lh)
    if _new!=_lh:
        io.open(_lp,'w',encoding='utf-8').write(_new)
        print('BUILD lq/index.html versioned')
except Exception as _e:
    print('lq version stamp failed', _e)
# (٠-ح) شريط «حالة البيانات» في الفوتر: ستاتيك وقت البيلد، من طوابع حقيقية من ملفات الداتا.
# قاعدة: مصدر مالوش وقت حقيقي في الداتا = مفيش سطر ليه. ممنوع طابع متولّد أو مخترع.
_FMAX_ISO = None
_FMAX_TXT = None
def _fstat_block():
    _AR = '٠١٢٣٤٥٦٧٨٩'
    _MON = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر']
    def _ar(v):
        return ''.join(_AR[int(c)] if c.isdigit() else c for c in str(v))
    def _load(p):
        try:
            return json.load(io.open(p, encoding='utf-8'))
        except Exception:
            return {}
    def _parse(v):
        if not isinstance(v, str) or not v.strip():
            return None
        try:
            d = datetime.datetime.fromisoformat(v.strip())
        except Exception:
            try:
                d = datetime.datetime.strptime(v.strip()[:10], '%Y-%m-%d')
            except Exception:
                return None
        if d.tzinfo is None:
            d = d.replace(tzinfo=now.tzinfo)
        return d.astimezone(now.tzinfo)
    def _clock(d):
        hh = (d.hour % 12) or 12
        return _ar('%d:%02d' % (hh, d.minute)) + (' ص' if d.hour < 12 else ' م')
    _srcs = [
        ('الدهب', 'gold.json', 'as_of'),
        ('الدولار', 'fx.json', 'as_of'),
        ('الوقود', 'fuel.json', 'checked_at'),
        ('الأخبار', 'ticker.json', 'generated_at'),
        ('الأدوية', 'med/index.json', 'last_checked'),
        ('الأحاديث', 'audio/hadith/bukhari/index.json', 'generated'),
        ('الشقق', 'apt/index.json', 'generated_at'),
        ('الوظائف', 'data.json', 'jobs_updated'),
    ]
    _cache, _rows = {}, []
    _maxts = None
    for _name, _path, _key in _srcs:
        if _path not in _cache:
            _cache[_path] = _load(_path)
        _ts = _parse(_cache[_path].get(_key))
        if _ts is None:
            continue
        _age = max(0.0, (now - _ts).total_seconds() / 3600.0)
        if _age <= 6:
            _cls, _lbl = 'ok', 'محدّث'
        elif _age <= 24:
            _cls, _lbl = 'mid', 'متوسط'
        else:
            _cls, _lbl = 'old', 'قديم'
        # 2026-12-31 (قرار الأب): كل سطر في الفوتر = تاريخ كامل بالسنة + الوقت — «٣٠/١٢» من غير سنة ممنوع
        _when = _ar(_ts.day) + ' ' + _MON[_ts.month - 1] + ' ' + _ar(_ts.year) + ' · ' + _clock(_ts)
        _rows.append('<li><b>%s</b> <span class="fw">%s</span> <span class="st %s">%s</span></li>' % (_name, _when, _cls, _lbl))
        if _maxts is None or _ts > _maxts:
            _maxts = _ts
    if not _rows:
        return ''
    # 2026-12-30 (تعليمات المالك): «آخر تحديث للبيانات» = أحدث وقت في الجدول نفسه (max)، مش وقت البناء.
    # كان بيقول ٢:٠٦ م وجنبه «الأخبار ٣:١٥ م» — رقم بيكدب على نفسه.
    global _FMAX_ISO, _FMAX_TXT
    if _maxts is not None:
        _FMAX_ISO = _maxts.isoformat(timespec='seconds')
        _FMAX_TXT = '%s %s %s، %s' % (_ar(_maxts.day), _MON[_maxts.month - 1], _ar(_maxts.year), _clock(_maxts))
    return '\n      ' + '\n      '.join(_rows) + '\n    '
# (٠-ط) ختم «آخر تحديث» ورقم النسخة ستاتيك وقت البيلد — ممنوع سطر فاضي «—» في الفوتر
def _static_stamp():
    _AR = '٠١٢٣٤٥٦٧٨٩'
    _MON = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر']
    def _ar(v):
        return ''.join(_AR[int(c)] if c.isdigit() else c for c in str(v))
    _hh = (now.hour % 12) or 12
    return 'آخر تحديث للبيانات: %s %s %s، %s:%s %s' % (
        _ar(now.day), _MON[now.month - 1], _ar(now.year), _ar(_hh), _ar('%02d' % now.minute), 'ص' if now.hour < 12 else 'م')
try:
    if '__STAMP__' in src2:
        src2 = src2.replace('__STAMP__', _static_stamp(), 1)
    if '__BUILDTAG__' in src2:
        src2 = src2.replace('__BUILDTAG__', build_id.split('-')[-1], 1)
    # رقم النسخة في الفوتر: يتكتب كل بيلد من البيلد نفسه — القيمة المكتوبة بإيد بتقدم بعد أول نشر
    src2 = re.sub(r'(<span id="verBuild">)[^<]*(</span>)',
                  lambda m: m.group(1) + 'نسخة ' + build_id.split('-')[-1] + m.group(2), src2, count=1)
except Exception as _se:
    print('WARN: static stamp failed:', _se)
try:
    # 2026-12-31 (الأب): أوقات الفوتر من ملفات الداتا نفسها — ملف واحد صغير (stamps.json).
    # نفس السكربت بيتشغّل في كل دفع داتا (بدون بيلد) عشان الفوتر يبقى صح من غير إعادة بناء.
    try:
        import make_stamps as _ms
        _ms.write('.')
    except Exception as _e:
        # 2026-12-31 (الأب): ممنوع بيلد ينشر فوتر فاضي — الفشل هنا بيوقف البيلد كله.
        raise SystemExit('BUILD ABORTED: stamps.json failed: %s' % _e)
    if '<!--FSTAT-->' in src2:
        # 2026-12-31 (الأب): «كل رقم على الموقع له مصدره ووقته». سطور الفوتر والـ«آخر تحديث»
        # بقوا يتحسبوا وقت التحميل في app.js من نفس ملفات الداتا اللي التابات بتقراها.
        # البيلد بيسيب المكان فاضي و«—» بس — ممنوع أي سطر أو وقت بيتولّد هنا.
        src2 = re.sub(r'<!--FSTAT-->.*?<!--/FSTAT-->', '<!--FSTAT--><!--/FSTAT-->', src2, count=1, flags=re.S)
        src2 = re.sub(r'(<ul class="fstat" id="fstat")(?:\s+data-max="[^"]*")*', r'\1', src2, count=1)
        src2 = re.sub(r'(<span id="stamp">)[^<]*(</span>)', lambda m: m.group(1) + 'آخر تحديث للبيانات: —' + m.group(2), src2, count=1)
        print('BUILD fstat: runtime-rendered (0 baked rows)')
except Exception as _fe:
    print('WARN: fstat failed:', _fe)
io.open('index.html','w',encoding='utf-8').write(src2)
io.open('version.json','w',encoding='utf-8').write(json.dumps({
    'build_id': build_id, 'built_at': now.isoformat(timespec='seconds'), 'git_commit': commit or 'unknown'
}, ensure_ascii=False, indent=1))
print(build_id)
