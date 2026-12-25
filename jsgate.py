# -*- coding: utf-8 -*-
"""بوابة JS: بتستخرج كل سكريبت داخلي في index.html (بأي attributes) + كل ملف .js خارجي،
وتشغّل node --check على كل واحد لوحده. أي فشل = خروج بكود 1 (يعني ممنوع الرفع)."""
import re, os, subprocess, sys, tempfile, glob

HTML = 'index.html'
src = open(HTML, encoding='utf-8').read()

# كل <script ...> ... </script> — سواء عليه attributes أو لأ
blocks = []
for m in re.finditer(r'<script\b([^>]*)>(.*?)</script\s*>', src, re.S | re.I):
    attrs, body = m.group(1), m.group(2)
    if re.search(r'\bsrc\s*=', attrs, re.I):
        continue
    if not body.strip():
        continue
    line = src[:m.start()].count('\n') + 1
    blocks.append((line, body))

fails = []
tmp = tempfile.mkdtemp(prefix='jsgate-')
for i, (line, body) in enumerate(blocks):
    p = os.path.join(tmp, 'inline-%02d.js' % i)
    open(p, 'w', encoding='utf-8').write(body)
    r = subprocess.run(['node', '--check', p], capture_output=True, text=True)
    if r.returncode != 0:
        first = (r.stderr or '').strip().split('\n')[:6]
        fails.append((HTML, 'inline @line %d' % line, ' | '.join(first)))

externals = []
for pat in ('*.js', '*/*.js'):
    externals.extend(glob.glob(pat))
externals = sorted(set(f for f in externals if not f.startswith('node_modules')))
for f in externals:
    r = subprocess.run(['node', '--check', f], capture_output=True, text=True)
    if r.returncode != 0:
        first = (r.stderr or '').strip().split('\n')[:6]
        fails.append((f, 'external', ' | '.join(first)))

print('inline scripts checked: %d' % len(blocks))
print('external js checked: %d' % len(externals))
print('failed: %d' % len(fails))
for f in fails:
    print('FAIL', f[0], f[1], '->', f[2])
sys.exit(1 if fails else 0)
