#!/usr/bin/env python3
"""Block the deploy if any inline <script> in the built index.html has a syntax error."""
import re, io, json, subprocess, tempfile, os, sys
src = io.open('index.html', encoding='utf-8').read()
blocks = re.findall(r'<script\b(?![^>]*\bsrc=)[^>]*>(.*?)</script>', src, re.S)
fails = []
for i, b in enumerate(blocks):
    if not b.strip():
        continue
    fd, path = tempfile.mkstemp(suffix='.js')
    with os.fdopen(fd, 'w', encoding='utf-8') as f:
        f.write(b)
    r = subprocess.run(['node', '--check', path], capture_output=True, text=True)
    if r.returncode != 0:
        fails.append({'block': i, 'err': (r.stderr or '').strip().splitlines()[:3]})
    os.unlink(path)
print(json.dumps({'blocks': len(blocks), 'failures': len(fails), 'detail': fails}, ensure_ascii=False))
sys.exit(1 if fails else 0)
