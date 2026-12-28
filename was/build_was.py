#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""was/build_was.py — يبني فهرس البحث لصفحة «كان بكام؟» من ملفات الموقع.

    python3 was/build_was.py            # من جذر الريبو
    python3 was/build_was.py --root . --out was/c

المخرجات: was/c/core.json + was/c/s*.json  (فهرس مقسّم بالحرف، كل ملف ~١٥٠ كيلو)
مفيش أي أرقام مخترعة: كل صف جاي من ملف موجود على الموقع، وكل تاريخ جاي من الملف نفسه.
"""
import json, os, re, sys, math, argparse, datetime

AR = '\u0600-\u06ff'

DIAC = re.compile('[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]')


def norm(s):
    s = (s or '').strip().lower()
    s = DIAC.sub('', s)
    for a, b in (('أ', 'ا'), ('إ', 'ا'), ('آ', 'ا'), ('ٱ', 'ا'), ('ى', 'ي'),
                 ('ة', 'ه'), ('ؤ', 'و'), ('ئ', 'ي'), ('ء', '')):
        s = s.replace(a, b)
    s = re.sub(r'\s+', ' ', s)
    if s.startswith('ال') and len(s) > 4:
        s = s[2:]
    return s


def bucket(s):
    n = norm(s)
    if not n:
        return 'O'
    ch = n[0]
    if 'a' <= ch <= 'z':
        return 'L' + ch
    if ch.isdigit():
        return 'D'
    if '\u0600' <= ch <= '\u06ff':
        return ch
    return 'O'


def lcode(letter):
    if len(letter) == 1:
        return '%x' % ord(letter)
    return letter


def h8(s):
    h = 2166136261
    for b in s.encode('utf-8'):
        h = ((h ^ b) * 16777619) & 0xffffffff
    return '%08x' % h


def jload(root, rel):
    p = os.path.join(root, rel)
    if not os.path.exists(p):
        return None
    with open(p, encoding='utf-8') as f:
        return json.load(f)


def iso(d):
    return d[:10] if d else ''


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--root', default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    ap.add_argument('--out', default=None)
    args = ap.parse_args()
    root = os.path.abspath(args.root)
    out = args.out or os.path.join(root, 'was', 'c')
    os.makedirs(out, exist_ok=True)

    rows = []   # dicts: i(filled later) n k s p o d u e
    events = []
    stats = {}

    def add(n, k, s, p, o=None, d='', u='', e='', od=''):
        rows.append({'n': n, 'k': k, 's': s, 'p': p, 'o': o, 'd': d, 'u': u, 'e': e, 'od': od})

    # ---------- الذهب ----------
    gold = jload(root, 'gold.json') or {}
    hist = jload(root, 'history.json') or []
    ghist = (jload(root, 'gold-history.json') or {}).get('readings') or []
    fhist = (jload(root, 'fx-history.json') or {}).get('readings') or []
    karat = gold.get('karat') or {}
    g_asof = gold.get('as_of') or ''
    names = {'14': 'ذهب عيار ١٤', '18': 'ذهب عيار ١٨', '21': 'ذهب عيار ٢١', '22': 'ذهب عيار ٢٢', '24': 'ذهب عيار ٢٤'}
    gsrc = 'https://www.goldinegypt.com/api/gold-prices'
    for k in ('24', '22', '21', '18', '14'):
        v = karat.get(k)
        if not v:
            continue
        add(names[k] + ' (جرام)', 'g', 'ذهب · سعر الشراء للجرام', v.get('buy'), v.get('sell'),
            iso(v.get('read_at') or g_asof), gsrc, 'g' + k)
    pound = gold.get('pound') or {}
    if pound.get('buy'):
        add('جنيه الذهب (٨ جرام)', 'g', 'ذهب · سعر الشراء', pound.get('buy'), pound.get('sell'),
            iso(pound.get('price_changed_at') or g_asof), 'https://market.isagha.com/prices', 'gpound')
    ounce = [r for r in hist if r.get('ounce_usd')]
    if len(ounce) > 20:
        last = ounce[-1]
        add('أونصة الذهب بالدولار', 'g', 'ذهب · الأونصة عالميًا', last.get('ounce_usd'), None,
            iso(last.get('t')), 'https://open.er-api.com/', 'gounce')
    stats['gold_readings'] = len(hist)

    # ---------- العملات ----------
    cur = jload(root, 'currencies.json') or {}
    rates = cur.get('rates') or {}
    for code, v in rates.items():
        nm = v.get('name') or code
        add('%s (%s) بالجنيه' % (nm, code), 'x', 'عملة · ١ ' + code, v.get('egp_per') or v.get('sell'),
            None, iso(v.get('read_at') or cur.get('as_of')), v.get('source_url') or '', code)
    stats['currencies'] = len(rates)

    # ---------- الوقود ----------
    fuel = jload(root, 'fuel.json') or {}
    for it in fuel.get('items') or []:
        add(it.get('name'), 'f', it.get('unit') or '', it.get('price'),
            it.get('previous_price'), iso(it.get('last_change_date')), '', it.get('id') or '',
            iso(it.get('previous_change_date')))
    stats['fuel'] = len(fuel.get('items') or [])

    # ---------- الأدوية ----------
    mi = jload(root, 'med/eg/medicines-index.json') or {}
    if mi.get('columns'):
        c = mi['columns']
        dd = mi['dict']
        pdd = dd.get('price_dates') or []
        pss = dd.get('price_sources') or []
        grp = dd.get('groups') or []
        n_drug = 0
        for i in range(len(c['id'])):
            pdi = c['price_date_i'][i]
            date = pdd[pdi] if 0 <= pdi < len(pdd) else ''
            if date == 'none':
                date = ''
            gi = c['group_i'][i]
            group = grp[gi] if 0 <= gi < len(grp) else ''
            src = ''
            psi = c['price_src_i'][i]
            if 0 <= psi < len(pss):
                src = {'eg-drugs': 'موسوعة الدواء المصرية', 'chefaa': 'Chefaa', 'EDA': 'هيئة الدواء', 'press': 'نشر صحفي'}.get(pss[psi], pss[psi])
            prev = c['price_prev'][i]
            add(c['name_ar'][i], 'd', group, c['price'][i], prev, date, '', c['id'][i],
                c['price_prev_date'][i] if c['price_prev_date'][i] not in ('', 'none') else '')
            n_drug += 1
        stats['drugs'] = n_drug
        stats['drugs_with_prev'] = sum(1 for i in range(len(c['id'])) if c['price_prev'][i])
    mc = jload(root, 'med/eg/medicines-changes.json') or {}
    for ev in mc.get('events') or []:
        events.append({'t': 'دواء', 'n': ev.get('name_ar'), 'o': ev.get('old'), 'p': ev.get('new'),
                       'd': ev.get('date'), 'u': ev.get('source_url'), 'e': ev.get('source_name') or ''})
    stats['med_events'] = len(events)

    # ---------- عروض المتاجر (اللي فيها سعر قبل الخصم) ----------
    odir = os.path.join(root, 'offers')
    n_off = 0
    n_all = 0
    if os.path.isdir(odir):
        for fn in sorted(os.listdir(odir)):
            if not fn.endswith('.json') or fn.startswith('price-changes') or fn.startswith('truncation'):
                continue
            d = jload(root, os.path.join('offers', fn))
            if d is None:
                continue
            offs = d.get('offers') if isinstance(d, dict) else d
            if not isinstance(offs, list):
                continue
            store = (d.get('name') if isinstance(d, dict) else None) or fn[:-5]
            for o in offs:
                if not isinstance(o, dict):
                    continue
                n_all += 1
                price, old = o.get('price'), o.get('old')
                if not old or not price or old <= price:
                    continue
                n_off += 1
                add(o.get('item'), 'o', store, price, old,
                    iso(o.get('seen') or o.get('priceReadAt')), o.get('url') or '',
                    o.get('category') or '')
    stats['offers_all'] = n_all
    stats['offers_discount'] = n_off

    pch = jload(root, 'offers/price-changes-10pct.json') or []
    n_pch = 0
    for x in pch:
        if not x.get('after'):
            continue
        n_pch += 1
        add(x.get('item'), 'o', x.get('store') or '', x.get('after'), x.get('before'), '',
            x.get('url') or '', 'تغيّر سعر مسجّل')
    stats['offer_changes'] = n_pch

    # ---------- عروض الصيدليات ----------
    ph = jload(root, 'offers-pharma.json') or {}
    n_ph = 0
    for o in ph.get('offers') or []:
        n_ph += 1
        add(o.get('product_name'), 'p', o.get('chain') or '', o.get('price_after'), o.get('price_before'),
            iso(ph.get('as_of')), o.get('url') or '',
            (o.get('currency') or 'EGP') + '|' + (o.get('country') or '') + '|' + (o.get('category') or ''))
    stats['pharma_offers'] = n_ph

    # ---------- مقارنة بين المتاجر ----------
    cross = jload(root, 'cross.json') or {}
    n_cross = 0
    for r in cross.get('rows') or []:
        n_cross += 1
        add(r.get('item'), 'c', 'مقارنة %s متجر' % r.get('n'), r.get('cheapUnitPrice'), None,
            iso(cross.get('updated')), '', (r.get('unitLabel') or '') + '|' + (r.get('cheapStore') or ''))
    stats['cross_items'] = n_cross

    # ---------- التقسيم ----------
    # الذهب والعملات والوقود في core بس (مش في الشاردات) — عشان اللينك يفضل ثابت
    core_rows = [r for r in rows if r['k'] in ('g', 'x', 'f')]
    for r in core_rows:
        r['i'] = '%s-00-%s' % (r['k'], h8(r['n'] + '|' + (r['s'] or '') + '|' + (r['e'] or '')))

    groups = {}
    for r in rows:
        if r['k'] in ('g', 'x', 'f'):
            continue
        groups.setdefault(bucket(r['n']), []).append(r)

    letters = {}
    shards = {}
    sid = 0
    LIMIT = 260 * 1024
    for letter, grp in groups.items():
        grp.sort(key=lambda r: norm(r['n']))
        raw = json.dumps(grp, ensure_ascii=False, separators=(',', ':'))
        parts = 1
        if len(raw.encode()) > LIMIT:
            parts = int(math.ceil(len(raw.encode()) / float(LIMIT)))
        if parts == 1:
            buckets = [grp]
        else:
            buckets = [[] for _ in range(parts)]
            for r in grp:
                buckets[int(h8(r['n'] + r['s'])[:6], 16) % parts].append(r)
        letters[letter] = []
        for b in buckets:
            name = 's%d' % sid
            sid += 1
            for r in b:
                r['i'] = '%s-%s-%s' % (r['k'], lcode(letter), h8(r['n'] + '|' + (r['s'] or '') + '|' + (r['e'] or '')))
            payload = {'v': 1, 'cols': ['i', 'n', 'k', 's', 'p', 'o', 'd', 'u', 'e', 'od'],
                       'rows': [[r['i'], r['n'], r['k'], r['s'], r['p'], r['o'], r['d'], r['u'], r['e'], r['od']] for r in b]}
            with open(os.path.join(out, name + '.json'), 'w', encoding='utf-8') as f:
                json.dump(payload, f, ensure_ascii=False, separators=(',', ':'))
            shards[name] = len(b)
            letters[letter].append(name)

    # ---------- الأساسي ----------
    with open(os.path.join(out, 'core.json'), 'w', encoding='utf-8') as f:
        json.dump({
            'v': 1,
            'generated_at': datetime.datetime.now().astimezone().isoformat(timespec='seconds'),
            'cols': ['i', 'n', 'k', 's', 'p', 'o', 'd', 'u', 'e', 'od'],
            'core': [[r['i'], r['n'], r['k'], r['s'], r['p'], r['o'], r['d'], r['u'], r['e'], r['od']] for r in core_rows],
            'events': events,
            'letters': letters,
            'codes': dict((lcode(L), L) for L in letters),
            'shards': shards,
            'stats': stats,
        }, f, ensure_ascii=False, separators=(',', ':'))

    total = sum(os.path.getsize(os.path.join(out, f)) for f in os.listdir(out))
    print('rows', len(rows), 'shards', len(shards), 'total bytes', total)
    print('stats', json.dumps(stats, ensure_ascii=False))


if __name__ == '__main__':
    main()
