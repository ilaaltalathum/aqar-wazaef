# -*- coding: utf-8 -*-
"""build_offers.py — يبني offers/index.json + ملفات المتاجر + offers.json من offers-master (CSV).

التغييرات عن النسخة القديمة:
 1. الصفوف اللي من غير سعر مش بتترمي — بتتعرض زي اللايف (القديم كان بيرميها بـ no_price).
 2. صفوف status=reference بتفضل في متجرها (جملة ماركت لوحدها) بدل ما تتلمّ كلها في «طلبات».
 3. «طلبات مارت» مش بيتشال من القايمة.
 4. العدّاد count = عدد الصفوف اللي status=verified بس (مش كل الصفوف).
 5. وسم «غير مؤكد» (unv) بيتحط للصفوف اللي عليها unv_flag=1 بس، والعدّاد مش بيتأثر بالوسم.
 6. كل أعمدة الماستر بتمرّ زي ما هي (linkNote, packNote, sizeNum, unitPrice, priceReadAt...) — مفيش حقل بيضيع.

الاستخدام:  python3 build_offers.py offers-master-XXXX.csv [مجلد-الخروج]
"""
import csv, json, sys, os

SRC = sys.argv[1] if len(sys.argv) > 1 else 'offers-master.csv'
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.dirname(os.path.abspath(__file__))

STORES = json.loads(r"""[{"name": "نون", "file": "offers/noon.json", "note": "أسعار صفحة المتجر الرسمية", "url": "https://www.noon.com/egypt-ar/", "verified": true, "key": "noon"}, {"name": "نون مينتس — ٢٠ دقيقة", "file": "offers/noon_express.json", "note": "٢٠ دقيقة", "url": "https://www.noon.com/egypt-ar/", "verified": true, "key": "noon_express"}, {"name": "كارفور", "file": "offers/carrefour.json", "note": "٣ أنواع توصيل: بموعد · سريع ١٢٠ دقيقة · فوري ٤٥ دقيقة", "url": "https://www.carrefour.com.eg/", "verified": true, "key": "carrefour"}, {"name": "كازيون", "file": "offers/kazyon.json", "note": "أسعار الفلاير الرسمي", "url": "https://kazyon.com/", "verified": true, "delivers": true, "evidence": "تأكيد أحمد المباشر ٢٣ ديسمبر ٢٠٢٦ + ٤ فروع ٠٫٤–١ كم من المطرية", "key": "kazyon"}, {"name": "٢بي", "file": "offers/2b.json", "note": "إلكترونيات — لاب توب · جيمنج · موبايلات · تابلت", "url": "https://2b.com.eg/ar/", "verified": true, "key": "2b"}, {"name": "بريدفاست", "file": "offers/breakfast.json", "note": "", "url": "https://breadfast.com/", "verified": true, "key": "breadfast"}, {"name": "الهنا ماركت", "file": "offers/alhana.json", "note": "", "url": "", "verified": true, "key": "alhana"}, {"name": "جوميا", "file": "offers/jumia.json", "note": "أسعار صفحة المتجر الرسمية", "url": "https://www.jumia.com.eg/", "verified": true, "key": "jumia"}, {"name": "أمازون مصر", "file": "offers/amazon.json", "note": "المنتجات اللي عندها صورة وسعر بس", "url": "https://www.amazon.eg/", "verified": false, "key": "amazon"}, {"name": "طلبات مارت", "file": "offers/talabat_mart.json", "note": "أسعار غير مؤكدة من تطبيق طلبات", "url": "https://www.talabat.com/egypt/grocery", "verified": false, "key": "talabat_mart"}, {"name": "جملة ماركت (فتح الله)", "file": "offers/gomla.json", "note": "فروع بس — مش أسعار", "url": "https://gomlamarket.com/", "verified": false, "key": "gomla"}, {"name": "TOWN TEAM", "file": "offers/TOWN TEAM.json", "note": "", "url": "", "verified": false, "key": "TOWN TEAM"}, {"name": "ANTI BASIC", "file": "offers/ANTI BASIC.json", "note": "", "url": "", "verified": false, "key": "ANTI BASIC"}, {"name": "ELBAYAT ELMASRY", "file": "offers/ELBAYAT ELMASRY.json", "note": "", "url": "", "verified": false, "key": "ELBAYAT ELMASRY"}, {"name": "SHAGHAFF", "file": "offers/SHAGHAFF.json", "note": "", "url": "", "verified": false, "key": "SHAGHAFF"}, {"name": "SUTRA", "file": "offers/SUTRA.json", "note": "", "url": "", "verified": false, "key": "SUTRA"}, {"name": "WYA", "file": "offers/WYA.json", "note": "", "url": "", "verified": false, "key": "WYA"}, {"name": "SHE STORE", "file": "offers/SHE STORE.json", "note": "", "url": "", "verified": false, "key": "SHE STORE"}, {"name": "CHIC", "file": "offers/CHIC.json", "note": "", "url": "", "verified": false, "key": "CHIC"}, {"name": "DALY DRESS", "file": "offers/DALY DRESS.json", "note": "", "url": "", "verified": false, "key": "DALY DRESS"}, {"name": "OKHTEIN", "file": "offers/OKHTEIN.json", "note": "", "url": "", "verified": false, "key": "OKHTEIN"}, {"name": "Modish", "file": "offers/Modish.json", "note": "", "url": "", "verified": false, "key": "Modish"}, {"name": "PHILAN", "file": "offers/PHILAN.json", "note": "", "url": "", "verified": false, "key": "PHILAN"}, {"name": "HEKA", "file": "offers/HEKA.json", "note": "", "url": "", "verified": false, "key": "HEKA"}, {"name": "CREATIVE", "file": "offers/CREATIVE.json", "note": "", "url": "", "verified": false, "key": "CREATIVE"}, {"name": "PHARAONIC", "file": "offers/PHARAONIC.json", "note": "", "url": "", "verified": false, "key": "PHARAONIC"}, {"name": "QADIM", "file": "offers/QADIM.json", "note": "", "url": "", "verified": false, "key": "QADIM"}, {"name": "ASHYA", "file": "offers/ASHYA.json", "note": "", "url": "", "verified": false, "key": "ASHYA"}, {"name": "10UP", "file": "offers/10UP.json", "note": "", "url": "", "verified": false, "key": "10UP"}, {"name": "AORS", "file": "offers/AORS.json", "note": "", "url": "", "verified": false, "key": "AORS"}, {"name": "AXIS", "file": "offers/AXIS.json", "note": "", "url": "", "verified": false, "key": "AXIS"}, {"name": "AYM", "file": "offers/AYM.json", "note": "", "url": "", "verified": false, "key": "AYM"}, {"name": "DOCKLAND", "file": "offers/DOCKLAND.json", "note": "", "url": "", "verified": false, "key": "DOCKLAND"}, {"name": "EL KHORDAWATY", "file": "offers/EL KHORDAWATY.json", "note": "", "url": "", "verified": false, "key": "EL KHORDAWATY"}, {"name": "ELVIRA", "file": "offers/ELVIRA.json", "note": "", "url": "", "verified": false, "key": "ELVIRA"}, {"name": "FABY", "file": "offers/FABY.json", "note": "", "url": "", "verified": false, "key": "FABY"}, {"name": "FB1TZ1 JJ", "file": "offers/FB1TZ1 JJ.json", "note": "", "url": "", "verified": false, "key": "FB1TZ1 JJ"}, {"name": "GANOFFICIAL", "file": "offers/GANOFFICIAL.json", "note": "", "url": "", "verified": false, "key": "GANOFFICIAL"}, {"name": "GONATIVE", "file": "offers/GONATIVE.json", "note": "", "url": "", "verified": false, "key": "GONATIVE"}, {"name": "JAITHEBRAND", "file": "offers/JAITHEBRAND.json", "note": "", "url": "", "verified": false, "key": "JAITHEBRAND"}, {"name": "NORIEG", "file": "offers/NORIEG.json", "note": "", "url": "", "verified": false, "key": "NORIEG"}, {"name": "NOVARONLINESTORE", "file": "offers/NOVARONLINESTORE.json", "note": "", "url": "", "verified": false, "key": "NOVARONLINESTORE"}, {"name": "OLIVEEGYPT", "file": "offers/OLIVEEGYPT.json", "note": "", "url": "", "verified": false, "key": "OLIVEEGYPT"}, {"name": "ROYAL TEXT", "file": "offers/ROYAL TEXT.json", "note": "", "url": "", "verified": false, "key": "ROYAL TEXT"}, {"name": "SEERAH", "file": "offers/SEERAH.json", "note": "", "url": "", "verified": false, "key": "SEERAH"}, {"name": "STATELY", "file": "offers/STATELY.json", "note": "", "url": "", "verified": false, "key": "STATELY"}, {"name": "VOGYSTORE", "file": "offers/VOGYSTORE.json", "note": "", "url": "", "verified": false, "key": "VOGYSTORE"}, {"name": "CAESAR", "file": "offers/CAESAR.json", "note": "", "url": "", "verified": false, "key": "CAESAR"}, {"name": "FUNKIFY", "file": "offers/FUNKIFY.json", "note": "", "url": "", "verified": false, "key": "FUNKIFY"}, {"name": "KHOTWH", "file": "offers/KHOTWH.json", "note": "", "url": "", "verified": false, "key": "KHOTWH"}, {"name": "SNUGGS EGYPT", "file": "offers/SNUGGS EGYPT.json", "note": "", "url": "", "verified": false, "key": "SNUGGS EGYPT"}, {"name": "TIE HOUSE", "file": "offers/TIE HOUSE.json", "note": "", "url": "", "verified": false, "key": "TIE HOUSE"}, {"name": "2S EGYPT", "file": "offers/2S EGYPT.json", "note": "", "url": "", "verified": false, "key": "2S EGYPT"}, {"name": "ANDORA", "file": "offers/ANDORA.json", "note": "", "url": "", "verified": false, "key": "ANDORA"}, {"name": "طلبات", "file": "offers/talabat.json", "note": "أسعار مرجعية من تطبيق طلبات — مش سعر بيع حي", "url": "https://www.talabat.com/egypt/grocery", "verified": false, "key": "talabat"}]""")

BASE = ['store','status','unv_flag','name','key','price','old_price','discount_pct','unit_size','category',
        'seen_at','read_at','source_label','source','url','url_note','image','description','delivery_mode','delivery_fee']
NUMS = {'sizeNum','baseQty','baseUnit','unitPrice','zeroPriceCount','priceBefore'}
BOOLS = {'branch','storeDown','essentials','ref','unv'}

def num(v, allow_zero=False):
    try:
        f = float(str(v).replace(',', '').strip())
        return f if (f > 0 or allow_zero) else None
    except Exception:
        return None

def txt(r, *names):
    for n in names:
        v = (r.get(n) or '').strip()
        if v:
            return v
    return ''

rows = list(csv.DictReader(open(SRC, encoding='utf-8-sig')))
EXTRA = [c for c in (rows[0].keys() if rows else []) if c not in BASE and c not in ('unv', 'ref')]
by_store = {}
for r in rows:
    by_store.setdefault((r.get('store') or '').strip(), []).append(r)

idx = {'updated': '', 'stores': []}
root = {'updated': '', 'stores': []}
for meta in STORES:
    key = meta.get('key') or os.path.basename(meta['file']).replace('.json', '')
    offs = []
    for r in by_store.get(key, []):
        status = (r.get('status') or '').strip()
        if status == 'pending':
            continue
        price = num(r.get('price'), allow_zero=True)
        o = {
            'item': (r.get('name') or '').strip(),
            'key': txt(r, 'key', 'name'),
            'size': (r.get('unit_size') or '').strip(),
            'category': (r.get('category') or '').strip(),
            'seen': (r.get('seen_at') or r.get('read_at') or '').strip()[:10],
            'source': txt(r, 'source_label', 'source'),
            'url': (r.get('url') or '').strip(),
            'urlNote': (r.get('url_note') or '').strip(),
            'img': (r.get('image') or '').strip(),
            'desc': (r.get('description') or '').strip(),
            'dmode': (r.get('delivery_mode') or '').strip(),
            'dfee': (r.get('delivery_fee') or '').strip(),
        }
        if price is not None:
            o['price'] = price
        if r.get('read_at'):
            o['read_at'] = r['read_at'].strip()
        old = num(r.get('old_price'))
        if old and (price is None or old > price):
            o['old'] = old
        disc = num(r.get('discount_pct'))
        if disc:
            o['disc'] = disc
        for col in EXTRA:
            v = (r.get(col) or '').strip()
            if not v:
                continue
            try:
                o[col] = float(v) if col in NUMS else (True if (col in BOOLS and v.lower() in ('true','1')) else v)
            except Exception:
                o[col] = v
        if not o.get('sname'):
            o['sname'] = meta['name']
        if status == 'unverified' and (r.get('unv_flag') or '').strip() == '1':
            o['unv'] = True
        if status == 'reference':
            o['ref'] = True
        o['_status'] = status
        offs.append(o)
    ver = sum(1 for o in offs if o.pop('_status') == 'verified')
    p = os.path.join(OUT, meta['file'])
    os.makedirs(os.path.dirname(p) or '.', exist_ok=True)
    json.dump({'name': meta['name'], 'offers': offs}, open(p, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    entry = {'name': meta['name'], 'file': meta['file'], 'count': ver, 'rows': len(offs),
             'verified': bool(meta.get('verified')), 'note': meta.get('note', ''), 'url': meta.get('url', '')}
    if meta.get('delivers') is not None:
        entry['delivers'] = meta['delivers']; entry['evidence'] = meta.get('evidence', '')
    if meta.get('placeholder'):
        entry['placeholder'] = True
    idx['stores'].append(entry)
    rentry = dict(entry); rentry.pop('file', None); rentry['offers'] = offs
    root['stores'].append(rentry)

json.dump(idx, open(os.path.join(OUT, 'offers/index.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
json.dump(root, open(os.path.join(OUT, 'offers.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('stores', len(idx['stores']))
print('rows', sum(e['rows'] for e in idx['stores']), 'verified', sum(e['count'] for e in idx['stores']))
