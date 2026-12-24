#!/usr/bin/env python3
"""build.py — يدّي كل نشرة build_id فريد، يختمه في index.html، ويكتب version.json.
الاستخدام: python3 build.py [--commit <sha>]"""
import io, json, sys, hashlib, datetime, re, subprocess, os
commit = ""
if '--commit' in sys.argv:
    commit = sys.argv[sys.argv.index('--commit')+1]
elif os.path.isdir('.git'):
    try: commit = subprocess.check_output(['git','rev-parse','--short','HEAD']).decode().strip()
    except Exception: pass
now = datetime.datetime.now().astimezone()
try:
    import subprocess as _sp
    _sp.check_call([sys.executable, 'make_counts.py'], stdout=_sp.DEVNULL)
except Exception as _e:
    print('WARN: make_counts failed:', _e)
src = io.open('index.html', encoding='utf-8').read()
h = hashlib.sha1((src + commit + now.isoformat()).encode('utf-8')).hexdigest()[:6]
build_id = now.strftime('%Y-%m-%d-%H%M') + '-' + h
src2 = re.sub(r'var BUILD = "[^"]*";', 'var BUILD = "%s";' % build_id, src, count=1)
if src2 == src and build_id not in src:
    print('FAIL: BUILD غير موجود في index.html'); sys.exit(1)
import re as _re
try:
    _c = json.load(io.open('counts.json', encoding='utf-8'))
    src2 = _re.sub(r'var COUNTS=\{[^}]*\}; /\* COUNT_HINT \*/', 'var COUNTS=%s; /* COUNT_HINT */' % json.dumps(_c, ensure_ascii=False), src2, count=1)
except Exception:
    pass
io.open('index.html','w',encoding='utf-8').write(src2)
io.open('version.json','w',encoding='utf-8').write(json.dumps({
    'build_id': build_id, 'built_at': now.isoformat(timespec='seconds'), 'git_commit': commit or 'unknown'
}, ensure_ascii=False, indent=1))
print(build_id)
