#!/usr/bin/env python3
"""feature_gate.py — بوابة الميزات. أي ميزة required فاشلة = فشل النشر (exit 1).
الفحص هنا ساكن (على index.html). الفحص بالضغط الحقيقي بيتعمل من cloud browser
وبيتسجل في review/gate-report.json، والاتنين لازم يعدّوا."""
import json, sys, io, os, datetime
F = json.load(io.open('features.json', encoding='utf-8'))
src = io.open('index.html', encoding='utf-8').read()
# الكود اللي اتطلّع لملفات خارجية لازم يتفحص برضه (app.js وغيره)
import glob as _glob
for _f in sorted(_glob.glob('app*.js')+_glob.glob('app*.css')):
    src += '\n' + io.open(_f, encoding='utf-8').read()
import re
def check(c):
    if c['type'] == 'filters_first':
        m = re.search(r'<section id="panel-%s"[^>]*>\s*<div class="filters"' % re.escape(c['v']), src)
        return bool(m)
    return c['v'] in src
ok, bad = [], []
for f in F['features']:
    miss = [c['v'] for c in f['checks'] if not check(c)]
    (ok if not miss else bad).append((f['id'], f['required'], miss))
fails = [b for b in bad if b[1]]
print('features.json: %d ميزة · عدّت: %d · فشلت: %d (منها required: %d)' % (len(F['features']), len(ok), len(bad), len(fails)))
for fid, req, miss in bad:
    print('  %s %s — ناقص: %s' % ('FAIL' if req else 'WARN', fid, ', '.join(miss)))
os.makedirs('review', exist_ok=True)
json.dump({'at': datetime.datetime.now().astimezone().isoformat(timespec='seconds'),
           'total': len(F['features']), 'passed': [o[0] for o in ok],
           'failed': [{'id': b[0], 'required': b[1], 'missing': b[2]} for b in bad]},
          io.open('review/gate-report.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
sys.exit(1 if fails else 0)
