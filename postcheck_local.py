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
# 2026-12-30: عدّاد «صور مفقودة» — لو زاد عن ٢٠٪ ينبّه (مايوقفش الدفع، بس يطبع الرقم)
missing = 0
refs = 0
try:
    idx = json.load(io.open('apt/index.json', encoding='utf-8'))
    for it in idx.get('items', []):
        for u in (it.get('images') or []):
            refs += 1
            if not os.path.exists(u):
                missing += 1
except Exception as e:
    missing = -1
pct = (100.0 * missing / refs) if refs else 0.0
warn = (refs > 0 and missing >= 0 and pct > 20.0)
# 2026-12-30: نسبة كروت «شقق + بيع» اللي بتقع على التايل في أول ٦٠ صف (نفس ترتيب الفهرس)
first60 = 0
first60_tile = 0
try:
    idx2 = json.load(io.open('apt/index.json', encoding='utf-8'))
    for it in idx2.get('items', []):
        if (it.get('kind') or 'apartment') != 'apartment' or (it.get('deal') or 'sale') != 'sale':
            continue
        first60 += 1
        ims = it.get('images') or []
        if not ims or not os.path.exists(ims[0]):
            first60_tile += 1
        if first60 >= 60:
            break
except Exception:
    first60_tile = -1
tile_pct = (100.0 * first60_tile / first60) if first60 else 0.0
tile_warn = first60 > 0 and tile_pct > 30.0
print(json.dumps({'blocks': len(blocks), 'failures': len(fails), 'detail': fails,
                  'img_refs': refs, 'img_missing': missing, 'img_missing_pct': round(pct, 1),
                  'img_warn': warn,
                  'apt60_tile': first60_tile, 'apt60_total': first60, 'apt60_tile_pct': round(tile_pct, 1),
                  'apt60_warn': tile_warn}, ensure_ascii=False))
sys.exit(1 if fails else 0)
