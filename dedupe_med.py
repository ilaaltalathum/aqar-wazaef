#!/usr/bin/env python3
"""Remove rows that are identical in every field except `id` (Ahmed's rule:
same name + size/pack + price + source = duplicate). Keeps the first occurrence,
drops the rest, and records what happened in the meta so the count stays explainable."""
import json, sys

def dedupe_index(path, meta_path):
    d = json.load(open(path, encoding='utf-8'))
    cols = d['columns']
    keys = [k for k in cols if k != 'id']
    L = len(cols['id'])
    rows = [tuple((cols[k][i] if k in cols else None) for k in keys) for i in range(L)]
    seen, keep, dropped = set(), [], []
    for i, r in enumerate(rows):
        if r in seen:
            dropped.append(cols['id'][i])
        else:
            seen.add(r); keep.append(i)
    before = L
    if dropped:
        for k in list(cols):
            arr = cols[k]
            cols[k] = [arr[i] for i in keep]
        d['count'] = len(keep)
        d['merged_duplicates'] = len(dropped)
        d['rows_before_merge'] = before
        json.dump(d, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    m = json.load(open(meta_path, encoding='utf-8'))
    m['count'] = len(keep)
    m['rows_before_merge'] = before
    m['merged_duplicates'] = len(dropped)
    json.dump(m, open(meta_path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    return before, len(keep), dropped

def dedupe_top(path):
    d = json.load(open(path, encoding='utf-8'))
    items = d.get('items') or []
    seen, keep, drop = set(), [], []
    for it in items:
        r = tuple(sorted((k, json.dumps(v, ensure_ascii=False, sort_keys=True)) for k, v in it.items() if k != 'id'))
        if r in seen: drop.append(it.get('id'))
        else: seen.add(r); keep.append(it)
    if drop:
        d['items'] = keep
        d['count'] = len(keep)
        d['merged_duplicates'] = len(drop)
        d['rows_before_merge'] = len(items)
        json.dump(d, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    return len(items), len(keep), drop

def dedupe_links(path, dropped):
    try: l = json.load(open(path, encoding='utf-8'))
    except Exception: return 0
    if not isinstance(l, dict) or not dropped: return 0
    n = 0
    for i in dropped:
        if i in l: del l[i]; n += 1
    if n:
        json.dump(l, open(path, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    return n

if __name__ == '__main__':
    for cc in ('eg', 'sa'):
        b, a, dropped = dedupe_index('med/%s/medicines-index.json' % cc, 'med/%s/medicines-meta.json' % cc)
        tb, ta, tdrop = dedupe_top('med/%s/medicines-top.json' % cc)
        ln = dedupe_links('med/%s/medicines-links.json' % cc, dropped)
        print('%s: index %d -> %d (merged %d) | top %d -> %d (merged %d) | links removed %d' % (cc, b, a, len(dropped), tb, ta, len(tdrop), ln))
