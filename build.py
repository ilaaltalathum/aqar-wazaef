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
# نسخ الملفات المحلية: ?v=<build> على كل src/href محلي (كاش GitHub Pages 600 ثانية)
# يُطبَّق على وسوم HTML فقط وخارج بلوكات <script> عشان ميبوظش سلاسل JS
def _tag_ver(html):
    def rep(m):
        tag = m.group(0)
        def attr(a):
            name, url = a.group(1), a.group(2)
            if url.startswith(('http://','https://','//','data:','#','mailto:','tel:')): return a.group(0)
            url = re.sub(r'([?&])v=[^&]*', r'\1', url).rstrip('?&')
            sep = '&' if '?' in url else '?'
            return '%s="%s%sv=%s"' % (name, url, sep, build_id)
        return re.sub(r'(\b(?:src|href))="([^"]+)"', attr, tag)
    return re.sub(r'<(?:script|link|img|source|iframe)\b[^>]*>', rep, html)
_parts = re.split(r'(<script\b[^>]*>.*?</script>)', src2, flags=re.S)
for _i in range(0, len(_parts), 2):
    _parts[_i] = _tag_ver(_parts[_i])
# وسم <script src> نفسه محتاج نسخة كمان
for _i in range(1, len(_parts), 2):
    _parts[_i] = _tag_ver(_parts[_i])
src2 = ''.join(_parts)
io.open('index.html','w',encoding='utf-8').write(src2)
# ticker.json: كل رقم دهب/عملة بيتحسب من gold.json (مش من history قديم)
try:
    subprocess.run([sys.executable, 'make_ticker.py'], check=False, stdout=subprocess.DEVNULL)
except Exception:
    pass
io.open('version.json','w',encoding='utf-8').write(json.dumps({
    'build_id': build_id, 'built_at': now.isoformat(timespec='seconds'), 'git_commit': commit or 'unknown'
}, ensure_ascii=False, indent=1))
print(build_id)
