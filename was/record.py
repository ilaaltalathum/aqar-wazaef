#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""was/record.py — لقطة يومية لتاريخ الأسعار (بتكبر صفحة «كان بكام؟»).

بتقرأ من ملفات الموقع نفسها (مفيش أي مصدر جديد، مفيش أي رقم مخترع):

    history.json                     → آخر قراءة ذهب ٢١/٢٤ + الدولار
    gold.json                        → كل العيارات + جنيه الذهب
    currencies.json                  → العملات
    fuel.json                        → الوقود
    med/eg/medicines-index.json      → أسعار الأدوية (المتغيّر بس بعد أول مرة)

وبتضيفهم لملف واحد: was/c/daily.json

    python3 was/record.py                 # يضيف/يحدّث لقطة النهاردة
    python3 was/record.py --root .        # من جذر الريبو (الافتراضي)
    python3 was/record.py --date 2026-12-28
    python3 was/record.py --dry-run       # يطبع اللي هيتكتب من غير ما يكتب

آمن يتشغّل كل يوم: نفس اليوم بيتحدّث مش بيتكرر، وأي يوم قديم بيتحفظ زي ما هو.
أول تشغيلة بتخزّن كل أسعار الأدوية (خط أساس)؛ بعد كده المتغيّر بس.
"""
import json, os, sys, time, argparse, datetime, urllib.request


LIVE_BASE = None   # لما يتحدد، بنقرا من الموقع المنشور بدل ملفات محلية


def jload(root, rel):
    if LIVE_BASE:
        u = LIVE_BASE.rstrip('/') + '/' + rel + '?t=%d' % int(time.time())
        try:
            req = urllib.request.Request(u, headers={'User-Agent': 'lakeehaly-record', 'Cache-Control': 'no-cache'})
            with urllib.request.urlopen(req, timeout=90) as r:
                return json.loads(r.read().decode('utf-8'))
        except Exception as e:
            sys.stderr.write('تحذير: مقدرتش أجيب %s (%s)\n' % (u, e))
            return None
    p = os.path.join(root, rel)
    if not os.path.exists(p):
        return None
    try:
        with open(p, encoding='utf-8') as f:
            return json.load(f)
    except Exception as e:
        sys.stderr.write('تحذير: مقدرتش أقرا %s (%s)\n' % (rel, e))
        return None


def d10(s):
    return (s or '')[:10]


def num(x):
    try:
        return round(float(x), 4)
    except (TypeError, ValueError):
        return None


def last_known(days, upto):
    """آخر سعر معروف لكل دواء: أحدث خط أساس + التغييرات اللي بعده."""
    base = {}
    for d in sorted(x for x in days if x <= upto):
        s = days[d]
        if s.get('drugs_base'):
            base = dict(s['drugs_base'])
        if s.get('drugs'):
            base.update(s['drugs'])
    return base


def snapshot(root, day, prev, known=None):
    snap = {'at': datetime.datetime.now().astimezone().isoformat(timespec='seconds')}
    src = {}

    gold = jload(root, 'gold.json') or {}
    karat = gold.get('karat') or {}
    g = {}
    for k, v in karat.items():
        b = num(v.get('buy'))
        if b:
            g[k] = b
    if gold.get('pound', {}).get('buy'):
        g['pound'] = num(gold['pound']['buy'])
    if g:
        snap['gold'] = g
        src['gold'] = gold.get('source_url') or ''

    cur = jload(root, 'currencies.json') or {}
    fx = {}
    for code, v in (cur.get('rates') or {}).items():
        r = num(v.get('egp_per') or v.get('sell'))
        if r:
            fx[code] = r
    if fx:
        snap['fx'] = fx
        src['fx'] = cur.get('source_url') or ''

    hist = jload(root, 'history.json') or []
    if hist:
        last = hist[-1]
        snap['hist'] = {'t': last.get('t'), 'gold21': num(last.get('gold21')), 'gold24': num(last.get('gold24')),
                        'usd': num(last.get('usd'))}
        src['hist'] = last.get('source') or ''

    fuel = jload(root, 'fuel.json') or {}
    fl = {}
    for it in fuel.get('items') or []:
        p = num(it.get('price'))
        if p is not None and it.get('id'):
            fl[it['id']] = p
    if fl:
        snap['fuel'] = fl
        src['fuel'] = 'fuel.json'

    mi = jload(root, 'med/eg/medicines-index.json') or {}
    if mi.get('columns'):
        c = mi['columns']
        known = known if known is not None else {}
        changed = {}
        base = {}
        first_run = not known
        for i in range(len(c['id'])):
            pid, price = c['id'][i], num(c['price'][i])
            if price is None:
                continue
            if first_run:
                base[pid] = price
                continue
            old = known.get(pid)
            if old is None or abs(old - price) > 0.001:
                changed[pid] = price
        if base:
            snap['drugs_base'] = base
            snap['drugs_base_count'] = len(base)
        if changed:
            snap['drugs'] = changed
        src['drugs'] = 'med/eg/medicines-index.json'

    if src:
        snap['src'] = src
    return snap


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    ap.add_argument('--out', default=None)
    ap.add_argument('--date', default=None)
    ap.add_argument('--dry-run', action='store_true')
    ap.add_argument('--live', action='store_true', help='اقرا من الموقع المنشور بدل ملفات محلية')
    ap.add_argument('--base', default='https://ilaaltalathum.github.io/aqar-wazaef/')
    a = ap.parse_args()
    global LIVE_BASE
    if a.live:
        LIVE_BASE = a.base
    root = os.path.abspath(a.root)
    out = a.out or os.path.join(root, 'was', 'c', 'daily.json')
    day = a.date or datetime.date.today().isoformat()

    db = {'v': 1, 'days': {}}
    if os.path.exists(out):
        try:
            with open(out, encoding='utf-8') as f:
                db = json.load(f)
        except Exception as e:
            sys.stderr.write('تحذير: daily.json مكسور (%s) — هبدأ ملف جديد\n' % e)
    db.setdefault('days', {})
    prev_day = max([d for d in db['days'] if d < day], default=None)
    prev = db['days'].get(prev_day) if prev_day else None
    known = last_known(db['days'], prev_day) if prev_day else {}

    snap = snapshot(root, day, prev, known)
    db['days'][day] = snap
    db['v'] = 1
    db['updated_at'] = datetime.datetime.now().astimezone().isoformat(timespec='seconds')

    text = json.dumps(db, ensure_ascii=False, separators=(',', ':'))
    size = len(text.encode())
    if a.dry_run:
        print('day', day, 'prev', prev_day, 'bytes', size)
        print('keys', sorted(snap.keys()))
        for k in ('gold', 'fx', 'fuel', 'hist'):
            if k in snap:
                print(' ', k, json.dumps(snap[k], ensure_ascii=False)[:200])
        if 'drugs' in snap:
            print('  drugs changed', len(snap['drugs']))
        if 'drugs_base' in snap:
            print('  drugs_base', len(snap['drugs_base']))
        return
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, 'w', encoding='utf-8') as f:
        f.write(text)
    print('كتبت %s — اليوم %s — %d بايت — أيام محفوظة: %d' % (out, day, size, len(db['days'])))


if __name__ == '__main__':
    main()
