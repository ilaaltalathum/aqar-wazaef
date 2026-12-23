# -*- coding: utf-8 -*-
"""يبني offers/index.json + ملفات المتاجر من offers-master (CSV) بقاعدة الحالة:
verified=يتعرض · unverified=يتعرض بوسم · reference=مرجع مش سعر بيع · pending=ميتعرضش.
العدّاد = عدد verified بالظبط."""
import csv, json, sys, os
from collections import OrderedDict, Counter

SRC = sys.argv[1] if len(sys.argv) > 1 else '/downloads/offers-master-b880a181.csv'
OUT = os.path.dirname(os.path.abspath(__file__))

STORES = OrderedDict([
 ('noon',        dict(name='نون', file='offers/noon.json', url='https://www.noon.com/egypt-ar/', note='أسعار صفحة المتجر الرسمية', verified=True)),
 ('noon_express',dict(name='نون مينتس — ٢٠ دقيقة', file='offers/noon_express.json', url='https://www.noon.com/egypt-ar/', note='٢٠ دقيقة', verified=True)),
 ('carrefour',   dict(name='كارفور', file='offers/carrefour.json', url='https://www.carrefour.com.eg/', note='٣ أنواع توصيل: بموعد · سريع ١٢٠ دقيقة · فوري ٤٥ دقيقة', verified=True)),
 ('kazyon',      dict(name='كازيون', file='offers/kazyon.json', url='https://kazyon.com/', note='أسعار الفلاير الرسمي', verified=True, delivers=True, evidence='تأكيد أحمد المباشر ٢٣ ديسمبر ٢٠٢٦ + ٤ فروع ٠٫٤–١ كم من المطرية')),
 ('2b',          dict(name='٢بي', file='offers/2b.json', url='https://2b.com.eg/ar/', note='إلكترونيات — لاب توب · جيمنج · موبايلات · تابلت', verified=True)),
 ('breadfast',   dict(name='بريدفاست', file='offers/breakfast.json', url='https://breadfast.com/', note='', verified=True)),
 ('alhana',      dict(name='الهنا ماركت', file='offers/alhana.json', url='', note='', verified=True)),
 ('amazon',      dict(name='أمازون مصر', file='offers/amazon.json', url='https://www.amazon.eg/', note='المنتجات اللي عندها صورة وسعر بس', verified=False)),
 ('talabat_mart',dict(name='طلبات مارت', file='offers/talabat.json', url='https://www.talabat.com/egypt/grocery', note='مفيش صف verified — بيتجمع', verified=False, placeholder=True)),
])

def num(v):
    try:
        f = float(str(v).replace(',', '').strip())
        return f if f > 0 else None
    except Exception:
        return None

rows = list(csv.DictReader(open(SRC, encoding='utf-8-sig')))
stats = Counter()
per = {k: [] for k in STORES}
refs = []

for r in rows:
    st = (r.get('store') or '').strip()
    status = (r.get('status') or '').strip()
    stats[status] += 1
    price = num(r.get('price'))
    if not price:
        stats['no_price'] += 1
        continue
    if status == 'pending':
        continue
    name = (r.get('name') or '').strip()
    o = {
        'item': name,
        'key': (r.get('key') or name).strip(),
        'price': price,
        'size': (r.get('unit_size') or '').strip(),
        'category': (r.get('category') or '').strip(),
        'seen': (r.get('seen_at') or r.get('read_at') or '').strip()[:10],
        'source': (r.get('source_label') or r.get('source') or '').strip(),
        'url': (r.get('url') or '').strip(),
        'urlNote': (r.get('url_note') or '').strip(),
        'img': (r.get('image') or r.get('image_url') or '').strip(),
        'desc': (r.get('description') or '').strip() or 'الوصف مش متاح على المتجر',
        'dmode': (r.get('delivery_mode') or '').strip(),
        'dfee': (r.get('delivery_fee') or '').strip(),
    }
    old = num(r.get('old_price'))
    if old and old > price:
        o['old'] = old
    disc = num(r.get('discount_pct'))
    if disc:
        o['disc'] = disc
    if status == 'unverified':
        o['unv'] = True
    if status == 'reference':
        o['ref'] = True
        o['sname'] = 'طلبات'
        refs.append(o)
        continue
    if st not in per:
        per.setdefault(st, [])
        STORES[st] = dict(name=st, file='offers/%s.json' % st, url='', note='', verified=False)
        per[st] = []
    o['sname'] = STORES[st]['name']
    per[st].append(o)

# طلبات: صفوف مرجعية
if refs:
    STORES['talabat'] = dict(name='طلبات', file='offers/talabat.json', url='https://www.talabat.com/egypt/grocery',
                             note='أسعار مرجعية من تطبيق طلبات — مش سعر بيع حي', verified=False)
    per['talabat'] = refs
    STORES.pop('talabat_mart', None)

idx = {'updated': '', 'stores': []}
total_verified = 0
for k, meta in STORES.items():
    offs = per.get(k, [])
    if not offs and not meta.get('placeholder'):
        continue
    ver = sum(1 for o in offs if not o.get('ref') and not o.get('unv'))
    total_verified += ver
    payload = {'name': meta['name'], 'offers': offs}
    p = os.path.join(OUT, meta['file'])
    os.makedirs(os.path.dirname(p), exist_ok=True)
    json.dump(payload, open(p, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    entry = {'name': meta['name'], 'file': meta['file'], 'count': ver, 'rows': len(offs), 'verified': bool(meta.get('verified')),
             'note': meta.get('note', ''), 'url': meta.get('url', ''), 'verifiedCount': ver}
    if meta.get('delivers') is not None:
        entry['delivers'] = meta['delivers']; entry['evidence'] = meta.get('evidence', '')
    if meta.get('placeholder'):
        entry['placeholder'] = True
    idx['stores'].append(entry)

idx['updated'] = ''
json.dump(idx, open(os.path.join(OUT, 'offers/index.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))

# الملف اللي الموقع بيقراه فعلاً: offers.json في الجذر (كل المتاجر inline)
root = {'updated': idx['updated'], 'stores': []}
for k, meta in STORES.items():
    offs = per.get(k, [])
    if not offs and not meta.get('placeholder'):
        continue
    ver = sum(1 for o in offs if not o.get('ref') and not o.get('unv'))
    entry = {'name': meta['name'], 'count': ver, 'rows': len(offs), 'verified': bool(meta.get('verified')),
             'note': meta.get('note', ''), 'url': meta.get('url', ''), 'offers': offs}
    if meta.get('delivers') is not None:
        entry['delivers'] = meta['delivers']; entry['evidence'] = meta.get('evidence', '')
    if meta.get('placeholder'):
        entry['placeholder'] = True
    root['stores'].append(entry)
json.dump(root, open(os.path.join(OUT, 'offers.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('root offers.json stores', len(root['stores']), 'rows', sum(x['rows'] for x in root['stores']))
print('rows', len(rows), dict(stats))
print('verified total', total_verified)
for e in idx['stores']:
    print(' ', e['name'], e['count'], 'verified', e['verifiedCount'])
