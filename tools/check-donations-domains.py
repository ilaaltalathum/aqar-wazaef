#!/usr/bin/env python3
"""فحص نطاقات جهات التبرع ومقارنتها بالمحفوظ.
سطر واحد: python3 tools/check-donations-domains.py [--out FILE]
بيطلع JSON فيه: النطاقات اللي اتغيرت، المواقع اللي وقعت، والجهات اللي الصفحة ما ظهرش فيها اسمها.
الخروج بكود 1 لو فيه أي تغيير أو موقع واقع (عشان الوكيل المجدول يبلّغ).
"""
import json, io, re, sys, time, urllib.request, urllib.error, concurrent.futures as cf
from urllib.parse import urlparse

SRC = 'donations/donations.json'
out_path = None
if '--out' in sys.argv: out_path = sys.argv[sys.argv.index('--out')+1]

d = json.load(io.open(SRC, encoding='utf-8'))
ents = d['entities']
bad = set(d['meta'].get('dw_domains') or [])

def reg(host):
    h = (host or '').lower().split(':')[0]
    parts = h.split('.')
    two = '.'.join(parts[-2:]) if len(parts) >= 2 else h
    if len(parts) >= 3 and two in ('com.eg','org.eg','net.eg','gov.eg','com.sa','org.sa','com.jo','org.jo','co.uk','org.uk','com.qa','org.qa','com.kw','org.kw','com.bh','org.bh','com.om','org.om','com.lb','org.lb','com.ye','org.ye','com.sy','org.sy','com.iq','org.iq','com.ly','org.ly','com.sd','org.sd','com.tn','org.tn','com.dz','org.dz','com.ma','org.ma','org.ps','com.ps','gov.sa','gov.eg','gov.jo','gov.qa','gov.kw','gov.bh','gov.om','gov.ae','ae.org'):
        return '.'.join(parts[-3:])
    return two

def norm(s):
    s = re.sub(r'[\u064B-\u065F\u0670]', '', s or '')
    s = s.replace('أ','ا').replace('إ','ا').replace('آ','ا').replace('ى','ي').replace('ة','ه')
    return re.sub(r'\s+', ' ', s).strip().lower()

def urls_of(e):
    out = []
    if e.get('url'): out.append(e['url'])
    for m in (e.get('m') or []):
        v = m.get('v') or ''
        if re.match(r'^https?://', v): out.append(v)
    return out

def check(e):
    us = urls_of(e)
    rec = {'id': e['id'], 'name': e.get('name','')}
    if not us:
        rec.update({'state':'no_url'}); return rec
    hits = [u for u in us if reg(urlparse(u).hostname or '') in bad]
    if hits:
        rec.update({'state':'blocked','url':hits[0]}); return rec
    u = us[0]
    try:
        req = urllib.request.Request(u, headers={'User-Agent':'Mozilla/5.0 (compatible; aqar-linkcheck/1.0)'})
        with urllib.request.urlopen(req, timeout=9) as r:
            final, status, raw = r.geturl(), r.status, r.read(180000).decode('utf-8','ignore')
    except urllib.error.HTTPError as ex:
        rec.update({'state':'http_%s' % ex.code, 'url':u}); return rec
    except Exception as ex:
        rec.update({'state':'err_'+type(ex).__name__, 'url':u}); return rec
    exp, orig = reg(urlparse(final).hostname or ''), reg(urlparse(u).hostname or '')
    seen = norm(e['name'])[:14] in norm(raw) or any(len(t) >= 5 and t in norm(raw) for t in norm(e['name']).split()[:3])
    rec.update({'state':'ok','expected_domain':exp,'url':u,'final':final,'moved':exp != orig,'name_seen':bool(seen),'status':status})
    return rec

res = []
with cf.ThreadPoolExecutor(max_workers=24) as ex:
    for r in ex.map(check, ents): res.append(r)

changed, dead, blocked, name_missing, no_url, ok = [], [], [], [], [], 0
for r in res:
    st = r['state']
    if st == 'ok':
        ok += 1
        old = next((x.get('ed') for x in ents if x['id'] == r['id']), None)
        if old and r.get('expected_domain') and old != r['expected_domain']:
            changed.append({'id': r['id'], 'name': r['name'], 'was': old, 'now': r['expected_domain'], 'url': r['url']})
        if not r.get('name_seen'): name_missing.append({'id': r['id'], 'name': r['name'], 'url': r['url']})
    elif st == 'blocked': blocked.append({'id': r['id'], 'name': r['name'], 'url': r['url']})
    elif st == 'no_url': no_url.append({'id': r['id'], 'name': r['name']})
    else: dead.append({'id': r['id'], 'name': r['name'], 'url': r.get('url'), 'reason': st})

report = {
    'ran_at': time.strftime('%Y-%m-%dT%H:%M:%S%z'),
    'source': SRC, 'source_as_of': d['meta'].get('as_of'),
    'total': len(ents), 'ok': ok,
    'changed_domain': changed, 'dead': dead, 'blocked': blocked,
    'name_not_found': name_missing, 'no_url': no_url,
    'counts': {'changed': len(changed), 'dead': len(dead), 'blocked': len(blocked),
               'name_not_found': len(name_missing), 'no_url': len(no_url)},
}
txt = json.dumps(report, ensure_ascii=False, indent=1)
if out_path: io.open(out_path, 'w', encoding='utf-8').write(txt)
else: print(txt)
sys.exit(1 if (changed or dead or blocked) else 0)
