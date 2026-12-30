#!/usr/bin/env python3
"""offers/cat-stores.json — خريطة فئة → أسماء المتاجر اللي فيها الصفوف دي.
الغرض: لما الزائر يختار فئة، نحمّل المتاجر اللي فيها الفئة قبل ما نفلتر —
وإلا الفلتر بيشتغل على المتاجر المحمّلة بس ويطلع «٠» لفئة موجودة في الكتالوج."""
import json, io, os, glob
idx = json.load(io.open('offers/index.json', encoding='utf-8'))
stores = idx.get('stores') or []
name_by_file = {}
for s in stores:
    f = (s.get('file') or '').replace('\\', '/').split('/')[-1]
    if f:
        name_by_file[f] = s.get('name')
out = {}
missing = 0
for path in glob.glob('offers/*.json'):
    base = os.path.basename(path)
    if base in ('index.json', 'cat-stores.json'):
        continue
    try:
        d = json.load(io.open(path, encoding='utf-8'))
    except Exception:
        continue
    nm = name_by_file.get(base) or (d.get('name') if isinstance(d, dict) else None)
    if not nm:
        missing += 1
        continue
    items = d.get('offers') if isinstance(d, dict) else None
    if not isinstance(items, list):
        continue
    seen = set()
    for r in items:
        if isinstance(r, dict):
            c = r.get('category')
            if c and c not in seen:
                seen.add(c)
    for c in seen:
        out.setdefault(c, []).append(nm)
json.dump(out, io.open('offers/cat-stores.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('cat-stores: %d فئة · %d متجر (متاجر مش لاقية اسمها: %d)' % (len(out), len({n for v in out.values() for n in v}), missing))
