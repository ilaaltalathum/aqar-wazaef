#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""was/backfill.py — يبني خط أساس لتاريخ الأسعار من قراءات أقدم محفوظة في تاريخ الريبو.

مش بيخترع حاجة: بياخد نسخة كل يوم من الملفات اللي كانت في الريبو فعلًا
(gold.json · currencies.json · fuel.json · med/eg/medicines-index.json)
وبيحوّلها لنفس شكل was/c/daily.json اللي الصفحة بتقراه.

    python3 was/backfill.py                       # آخر ١٤ يوم من تاريخ الريبو
    python3 was/backfill.py --days 30 --dry-run
    python3 was/backfill.py --repo ilaaltalathum/aqar-wazaef

بيحتاج نت (بيقرا من GitHub). آمن يتشغّل أكتر من مرة: بيضيف الأيام الناقصة بس.
"""
import json, os, sys, io, argparse, urllib.request, urllib.parse, datetime, tempfile

API = 'https://api.github.com/repos/%s/commits?path=%s&per_page=100'
RAW = 'https://raw.githubusercontent.com/%s/%s/%s'
UA = {'User-Agent': 'lakeehaly-backfill'}

FILES = [
    ('gold.json', 'gold'),
    ('currencies.json', 'fx'),
    ('fuel.json', 'fuel'),
    ('med/eg/medicines-index.json', 'drugs'),
]


def get(url, binary=False):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=60) as r:
        data = r.read()
    return data if binary else json.loads(data.decode('utf-8'))


def num(x):
    try:
        return round(float(x), 4)
    except (TypeError, ValueError):
        return None


def daily_commits(repo, path, days):
    """آخر كوميت لكل يوم من الأيام اللي الملف اتغيّر فيها."""
    url = API % (repo, urllib.parse.quote(path))
    try:
        rows = get(url)
    except Exception as e:
        sys.stderr.write('تحذير: %s → %s\n' % (path, e))
        return []
    if not isinstance(rows, list):
        return []
    best = {}
    for c in rows:
        d = (c.get('commit', {}).get('committer', {}).get('date') or '')[:10]
        if not d:
            continue
        if d not in best:          # الأحدث لكل يوم (الليست مرتبة من الأحدث)
            best[d] = c['sha']
    out = sorted(best.items(), reverse=True)[:days]
    return list(reversed(out))     # من الأقدم للأحدث


def extract(kind, data):
    if kind == 'gold':
        k = data.get('karat') or {}
        g = {}
        for kar, v in k.items():
            b = num(v.get('buy'))
            if b:
                g[kar] = b
        if (data.get('pound') or {}).get('buy'):
            g['pound'] = num(data['pound']['buy'])
        return {'gold': g} if g else {}
    if kind == 'fx':
        fx = {}
        for code, v in (data.get('rates') or {}).items():
            r = num(v.get('egp_per') or v.get('sell'))
            if r:
                fx[code] = r
        return {'fx': fx} if fx else {}
    if kind == 'fuel':
        fl = {}
        for it in data.get('items') or []:
            p = num(it.get('price'))
            if p is not None and it.get('id'):
                fl[it['id']] = p
        return {'fuel': fl} if fl else {}
    if kind == 'drugs':
        if not data.get('columns'):
            return {}
        c = data['columns']
        out = {}
        for i in range(len(c['id'])):
            p = num(c['price'][i])
            if p is not None:
                out[c['id'][i]] = p
        return {'_drugs_all': out} if out else {}
    return {}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--repo', default='ilaaltalathum/aqar-wazaef')
    ap.add_argument('--out', default=None)
    ap.add_argument('--days', type=int, default=14)
    ap.add_argument('--dry-run', action='store_true')
    a = ap.parse_args()
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    out = a.out or os.path.join(root, 'was', 'c', 'daily.json')

    db = {'v': 1, 'days': {}}
    if os.path.exists(out):
        try:
            db = json.load(io.open(out, encoding='utf-8'))
        except Exception:
            pass
    db.setdefault('days', {})

    per_file = {}
    for path, kind in FILES:
        snaps = daily_commits(a.repo, path, a.days)
        print('%-32s %d نسخة: %s' % (path, len(snaps), ', '.join(d for d, _ in snaps) or '—'))
        per_file[kind] = []
        for day, sha in snaps:
            try:
                data = get(RAW % (a.repo, sha, path))
            except Exception as e:
                sys.stderr.write('  فشل %s@%s: %s\n' % (path, day, e))
                continue
            vals = extract(kind, data)
            if vals:
                per_file[kind].append((day, sha, vals))

    # دمج: الأيام اللي موجودة بالفعل مش بتتلمس
    added = 0
    for kind, snaps in per_file.items():
        prev = None
        for day, sha, vals in snaps:
            d = db['days'].setdefault(day, {})
            if kind == 'drugs':
                allp = vals['_drugs_all']
                if prev is None:
                    d['drugs_base'] = allp
                    d['drugs_base_count'] = len(allp)
                else:
                    changed = {k: v for k, v in allp.items() if prev.get(k) != v}
                    if changed:
                        d.setdefault('drugs', {}).update(changed)
                prev = allp
            else:
                d.setdefault(kind, {}).update(vals[kind])
            d.setdefault('src', {})[kind] = 'github:%s@%s' % (sha[:8], day)
            added += 1

    db['v'] = 1
    db['backfilled_at'] = datetime.datetime.now().astimezone().isoformat(timespec='seconds')
    text = json.dumps(db, ensure_ascii=False, separators=(',', ':'))
    days = sorted(db['days'])
    print('أيام في الملف: %d (%s → %s) · %d بايت · تحديثات %d' % (len(days), days[0], days[-1], len(text.encode()), added))
    if a.dry_run:
        return
    os.makedirs(os.path.dirname(out), exist_ok=True)
    io.open(out, 'w', encoding='utf-8').write(text)
    print('كتبت', out)


if __name__ == '__main__':
    main()
