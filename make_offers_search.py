#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""2026-12-31: offers/search/part-*.json كانت بتتبني مرة واحدة ومش بتتولّد تاني —
فبقيت ٤٠ صف «فرع» اللي اتشالوا من الكاتالوج، و`total` في index.json (٣٤١٧٦) بيناقض
مجموع الـparts (٣٤٢١٦). السكربت ده بيولّد الـparts من الكاتالوج نفسه (offers/index.json
+ ملفات المتاجر) بنفس ترتيب الأعمدة، وبيمنع صفوف «فرع»، وبيخلي الأرقام رقم واحد."""
import json, io, os, glob, datetime

BRANCH = {'فرع', 'الفروع', 'فروع', 'فرع متجر', 'فرع المتجر', 'branches', 'branch', 'store branch'}
PER = 700
COLS = ["name", "store", "category", "price", "old_price", "url", "size"]


def build(root='.'):
    oi = json.load(io.open(os.path.join(root, 'offers/index.json'), encoding='utf-8'))
    rows = []
    for st in (oi.get('stores') or []):
        f = os.path.join(root, 'offers', os.path.basename(st.get('file') or ''))
        if not os.path.exists(f):
            continue
        j = json.load(io.open(f, encoding='utf-8'))
        lst = j.get('offers') if isinstance(j, dict) else j
        sname = st.get('name') or ''
        for o in (lst or []):
            cat = str(o.get('category') or o.get('cat') or '').strip()
            if cat in BRANCH:
                continue
            rows.append([o.get('item') or o.get('name') or '', sname, cat,
                         o.get('price'), o.get('old'), o.get('url') or '', o.get('size') or ''])
    out = os.path.join(root, 'offers', 'search')
    os.makedirs(out, exist_ok=True)
    parts = []
    n = 0
    for i in range(0, len(rows), PER):
        chunk = rows[i:i + PER]
        name = 'part-%02d.json' % n
        body = json.dumps(chunk, ensure_ascii=False, separators=(',', ':'))
        io.open(os.path.join(out, name), 'w', encoding='utf-8').write(body)
        parts.append({'file': name, 'count': len(chunk), 'bytes': len(body.encode('utf-8'))})
        n += 1
    for f in glob.glob(os.path.join(out, 'part-*.json')):
        b = os.path.basename(f)[5:-5]
        if b.isdigit() and int(b) >= n:
            os.remove(f)
    doc = {'generated_at': datetime.datetime.now().astimezone().isoformat(timespec='seconds'),
           'total': len(rows), 'columns': COLS, 'parts': parts, 'rows_before_merge': len(rows)}
    io.open(os.path.join(out, 'index.json'), 'w', encoding='utf-8').write(json.dumps(doc, ensure_ascii=False))
    print('offers/search: %d parts · %d rows · total %d' % (n, len(rows), doc['total']))
    return doc


if __name__ == '__main__':
    build()
