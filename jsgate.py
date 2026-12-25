# -*- coding: utf-8 -*-
"""بوابة JS:
1) كل <script> داخلي (بأي attributes) + كل ملف .js خارجي → node --check لوحده.
2) تقرير (مش فشل): أي رقم عربي-هندي يظهر في سياق كود جافاسكريبت — للمراجعة اليدوية بس.
   الأرقام العربي في النصوص والتعليقات مشروع (مثال مقصود: var AR_DIGITS="٠١٢٣٤٥٦٧٨٩").
الفشل (خروج 1) = أي بلوك <script> ما يعدّي node --check."""
import re, os, subprocess, sys, tempfile, glob

AR_DIGITS = set('\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'
                '\u06f0\u06f1\u06f2\u06f3\u06f4\u06f5\u06f6\u06f7\u06f8\u06f9')

def scan_code_digits(src):
    """يرجّع [(سطر, الحرف)] لكل رقم عربي-هندي ظاهر في سياق كود (مش نص/تعليق)."""
    bad = []
    i, n = 0, len(src)
    line = 1
    state = None   # None | "'" | '"' | '`' | '//' | '/*'
    while i < n:
        c = src[i]
        nxt = src[i+1] if i+1 < n else ''
        if c == '\n':
            line += 1
            if state == '//':
                state = None
        if state is None:
            if c == '/' and nxt == '/':
                state = '//'; i += 2; continue
            if c == '/' and nxt == '*':
                state = '/*'; i += 2; continue
            if c in ('"', "'", '`'):
                state = c; i += 1; continue
            if c in AR_DIGITS:
                bad.append((line, c))
        else:
            if state in ('"', "'", '`'):
                if c == '\\':
                    i += 2; continue
                if c == state:
                    state = None
            elif state == '/*':
                if c == '*' and nxt == '/':
                    state = None; i += 2; continue
        i += 1
    return bad

def run_check(path, label, report):
    r = subprocess.run(['node', '--check', path], capture_output=True, text=True)
    if r.returncode != 0:
        first = (r.stderr or '').strip().split('\n')[:6]
        report.append((label, 'syntax', ' | '.join(first)))

src = open('index.html', encoding='utf-8').read()
blocks = []
for m in re.finditer(r'<script\b([^>]*)>(.*?)</script\s*>', src, re.S | re.I):
    if re.search(r'\bsrc\s*=', m.group(1), re.I):
        continue
    if not m.group(2).strip():
        continue
    blocks.append((src[:m.start()].count('\n') + 1, m.group(2)))

fails = []
tmp = tempfile.mkdtemp(prefix='jsgate-')
digit_hits = []
for i, (line, body) in enumerate(blocks):
    p = os.path.join(tmp, 'inline-%02d.js' % i)
    open(p, 'w', encoding='utf-8').write(body)
    run_check(p, 'inline @line %d' % line, fails)
    for ln, ch in scan_code_digits(body):
        digit_hits.append(('index.html inline @line %d' % line, line + ln - 1, ch))

externals = sorted(set(f for pat in ('*.js', '*/*.js') for f in glob.glob(pat)))
for f in externals:
    run_check(f, f, fails)
    try:
        body = open(f, encoding='utf-8').read()
    except Exception:
        continue
    for ln, ch in scan_code_digits(body):
        digit_hits.append((f, ln, ch))

print('inline scripts checked: %d' % len(blocks))
print('external js checked: %d' % len(externals))
print('syntax failures: %d' % len(fails))
for f in fails:
    print('FAIL', f[0], f[1], '->', f[2])
print('arabic-indic digits in CODE context: %d' % len(digit_hits))
for h in digit_hits[:20]:
    print('DIGIT', h[0], 'line', h[1], 'char', h[2])
sys.exit(1 if fails else 0)
