#!/usr/bin/env python3
"""postcheck.py — فحص ما بعد النشر: يسحب index.html من اللايف، يستخرج كل بلوك سكريبت،
ويعمل node --check على كل واحد. أي فشل = الرفعة فاشلة.
الاستخدام: python3 postcheck.py [url]"""
import re, sys, json, subprocess, tempfile, os, urllib.request

URL = sys.argv[1] if len(sys.argv) > 1 else "https://ilaaltalathum.github.io/aqar-wazaef/index.html"

def get(u):
    req = urllib.request.Request(u, headers={"Cache-Control": "no-cache", "User-Agent": "postcheck"})
    return urllib.request.urlopen(req, timeout=60).read().decode("utf-8", "replace")

html = get(URL + ("&" if "?" in URL else "?") + "cb=" + str(os.getpid()))
m = re.search(r'data-build="([^"]+)"', html)
build = m.group(1) if m else "?"

blocks = re.findall(r'<script(?![^>]*\bsrc=)[^>]*>(.*?)</script>', html, re.S)
bad = []
for i, b in enumerate(blocks):
    if not b.strip():
        continue
    f = tempfile.NamedTemporaryFile("w", suffix=".js", delete=False, encoding="utf-8")
    f.write(b); f.close()
    r = subprocess.run(["node", "--check", f.name], capture_output=True, text=True)
    if r.returncode != 0:
        bad.append((i, r.stderr.strip().split("\n")[0:3]))
    os.unlink(f.name)

print(json.dumps({"build": build, "blocks": len(blocks), "failures": len(bad), "detail": bad}, ensure_ascii=False))
sys.exit(1 if bad else 0)
