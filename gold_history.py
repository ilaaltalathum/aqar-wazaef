#!/usr/bin/env python3
"""gold_history.py — ياخد قراءة ذهب/عملات ويسجلها في gold-history.json و fx-history.json.
مبيسجلش قراءة لو المصدر مش راجع أرقام. بيقص لأحدث ٧ أيام."""
import json, io, re, sys, datetime, urllib.request, os
NOW = datetime.datetime.now().astimezone()
def get(url):
    req = urllib.request.Request(url, headers={'User-Agent':'Mozilla/5.0 (compatible; la2ehali/1.0)'})
    return urllib.request.urlopen(req, timeout=25).read().decode('utf-8', 'ignore')
def load(p, key):
    try: return json.load(io.open(p, encoding='utf-8'))
    except Exception: return {key: []}
def save(p, obj):
    io.open(p, 'w', encoding='utf-8').write(json.dumps(obj, ensure_ascii=False, indent=1))
def prune(readings):
    cut = (NOW - datetime.timedelta(days=7)).isoformat(timespec='minutes')
    return [r for r in readings if r.get('at','') >= cut]
added = []
# gold
try:
    html = get('https://market.isagha.com/prices')
    txt = re.sub(r'<[^>]+>', ' ', html)
    def grab(k):
        m = re.search(r'عيار\s*%s\D{0,80}?بيع\s*(\d[\d,\.]*)' % k, txt)
        if m: return int(float(m.group(1).replace(',', '')))
        m = re.search(r'عيار\s*%s\s+(\d[\d,\.]*)\s*ج' % k, txt)
        if m: return int(float(m.group(1).replace(',', '')))
        return None
    k24, k21, k18 = grab('24'), grab('21'), grab('18')
    pound = None
    mp = re.search(r'جنيه\s*ذهب\D{0,80}?(\d{1,3}(?:,\d{3})+)', txt)
    if mp: pound = int(mp.group(1).replace(',', ''))
    if k21 and 3000 < k21 < 20000:
        g = load('gold-history.json', 'readings')
        recg = {'at': NOW.isoformat(timespec='minutes'), 'k24': k24, 'k21': k21, 'k18': k18, 'pound': pound}
        if g['readings'] and g['readings'][-1].get('at') == recg['at']: g['readings'][-1] = recg
        else: g['readings'].append(recg)
        g['readings'] = prune(g['readings'])
        save('gold-history.json', g)
        added.append('gold k21=%s' % k21)
    else:
        print('gold: مش لاقي رقم معقول — مفيش قراءة', file=sys.stderr)
except Exception as e:
    print('gold fetch failed:', e, file=sys.stderr)
# fx
try:
    j = json.loads(get('https://open.er-api.com/v6/latest/EGP'))
    r = j.get('rates', {})
    usd, sar = r.get('USD'), r.get('SAR')
    if usd and sar:
        f = load('fx-history.json', 'readings')
        rec = {'at': NOW.isoformat(timespec='minutes'), 'usd_egp': round(1/usd, 2), 'sar_egp': round(1/sar, 2)}
        if f['readings'] and f['readings'][-1].get('at') == rec['at']: f['readings'][-1] = rec
        else: f['readings'].append(rec)
        f['readings'] = prune(f['readings'])
        save('fx-history.json', f)
        added.append('fx usd=%.2f sar=%.2f' % (1/usd, 1/sar))
except Exception as e:
    print('fx fetch failed:', e, file=sys.stderr)
print(NOW.isoformat(timespec='minutes'), '|', ', '.join(added) or 'لا جديد')
