#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""2026-12-31 (الأب): أوقات الفوتر من ملفات الداتا نفسها، في ملف واحد صغير.
بيتولّد في البيلد وفي كل دفع داتا (نبضة ذهب/عملات، أخبار، أدوية) — عشان الفوتر يبقى صح
من غير إعادة بناء. المصدر اللي مش مقروء ⇒ null ⇒ الفرونت بيكتب «غير متاح» (مفيش وقت موروث)."""
import json, io, os, datetime

SRC = [
    ('الدهب',   'gold.json',                        'as_of'),
    ('الدولار', 'fx.json',                          'as_of'),
    ('الوقود',  'fuel.json',                        'checked_at'),
    ('الأخبار', 'news.json',                        '__max_published_at'),
    ('الأدوية', 'med/index.json',                   'last_checked'),
    ('الأحاديث', 'audio/hadith/bukhari/index.json', 'generated'),
    ('الشقق',   'apt/index.json',                   'generated_at'),
    ('الوظائف', 'data.json',                        'jobs_updated'),
]


def build_rows(root='.'):
    rows = []
    for name, path, key in SRC:
        p = os.path.join(root, path)
        iso = None
        try:
            j = json.load(io.open(p, encoding='utf-8'))
            if key == '__max_published_at':
                items = j if isinstance(j, list) else ((j or {}).get('items') or [])
                vals = [str(x.get('published_at')) for x in items if isinstance(x, dict) and x.get('published_at')]
                iso = max(vals) if vals else None
            elif isinstance(j, dict):
                iso = j.get(key)
        except Exception as e:
            print('stamps: %s unreadable (%s)' % (path, e))
        rows.append({'n': name, 'iso': iso})
    return rows


def write(root='.'):
    rows = build_rows(root)
    now = datetime.datetime.now().astimezone()
    out = {'generated_at': now.isoformat(timespec='seconds'), 'rows': rows}
    with io.open(os.path.join(root, 'stamps.json'), 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False)
    _have = sum(1 for r in rows if r['iso'])
    print('stamps.json: %d rows · %d with a source time' % (len(rows), _have))
    # 2026-12-31 (الأب): ملف بلا أي وقت مصدر = فوتر بيكدب. البيلد لازم يفشل، مش ينشر.
    if not _have:
        raise RuntimeError('stamps.json: مفيش ولا وقت مصدر — الفوتر هيفضل فاضي، البيلد اتوقف')
    return out


if __name__ == '__main__':
    write()
