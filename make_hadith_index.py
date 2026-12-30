#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""2026-12-29: فهرس صوت الأحاديث كان بيتجدد بالإيد فبيوقف عن متابعة الملفات المرفوعة.
السكربت بيبني الفهرس من الملفات الفعلية: مجلد الريبو + مجلد الأصول (لو موجود) + قايمة Hugging Face (لو الشبكة متاحة).
مفيش مدخل لملف مش موجود، ومفيش ملف موجود من غير مدخل. المدة بتيجي من الفهرس القديم، وإلا ffprobe (ملف محلي أو رابط HF)."""
import json, os, glob, re, io, sys, subprocess, datetime, urllib.request

ROOT = os.path.dirname(os.path.abspath(__file__))
INDEX = os.path.join(ROOT, 'audio', 'hadith', 'bukhari', 'index.json')
HF_API = 'https://huggingface.co/api/datasets/ilaaltalathum/aqar-wazaef-hadith-audio/tree/main?recursive=true'
HF_RAW = 'https://huggingface.co/datasets/ilaaltalathum/aqar-wazaef-hadith-audio/resolve/main/'
ASSETS_DIRS = [os.environ.get('AQ_ASSETS_AUDIO', ''), '/tmp/as4/audio/hadith/bukhari']
ASSETS_API = 'https://api.github.com/repos/ilaaltalathum/aqar-assets/git/trees/main?recursive=1'


def assets_files():
    """قايمة aqar-assets من GitHub نفسه — المجلد المحلي ممكن يكون قديم أو ناقص."""
    try:
        j = api_pages(ASSETS_API, max_pages=4)
        out = set()
        for x in j:
            p = x.get('path') or ''
            if x.get('type') == 'blob' and p.startswith('audio/hadith/bukhari/') and p.lower().endswith('.mp3'):
                out.add(p.split('/')[-1])
        return out
    except Exception as e:
        print('hadith-index: assets list unavailable (%s) — local only' % e)
        return set()


def api_pages(url, timeout=25, max_pages=40):
    """2026-12-30: HF والـGitHub بيرجّعوا ١٠٠٠ مدخل في الصفحة. بدون متابعة Link كنا بنشوف
    ٩٩٧ ملف من ١٥٢٢ — فالفهرس كان بيقف عند ٥٩٨١ والجديد ما بيظهرش خالص."""
    out, seen = [], 0
    while url and seen < max_pages:
        req = urllib.request.Request(url, headers={'User-Agent': 'aqar-hadith-index/1'})
        with urllib.request.urlopen(req, timeout=timeout) as r:
            j = json.load(r)
            if isinstance(j, dict):
                j = j.get('tree') or j.get('files') or []
            out += [x for x in j if isinstance(x, dict)]
            link = r.headers.get('Link') or ''
        seen += 1
        nxt = ''
        for part in link.split(','):
            if 'rel="next"' in part and '<' in part and '>' in part:
                nxt = part.split('<')[1].split('>')[0]
        url = nxt
    return out


def hf_files():
    try:
        j = api_pages(HF_API)
        return set(x['path'] for x in j if x.get('type') == 'file' and x['path'].lower().endswith('.mp3'))
    except Exception as e:
        print('hadith-index: HF list unavailable (%s) — local only' % e)
        return set()


def dur_of(path):
    try:
        out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path],
                             capture_output=True, text=True, timeout=30).stdout.strip().splitlines()
        if out:
            return int(round(float(out[0])))
    except Exception:
        pass
    return 0


def main():
    old = {}
    if os.path.exists(INDEX):
        try:
            old = json.load(io.open(INDEX, encoding='utf-8'))
        except Exception:
            old = {}
    durs = dict((x['file'], x.get('dur')) for x in old.get('items', []) if x.get('file'))

    files = set()
    for d in [os.path.join(ROOT, 'audio', 'hadith', 'bukhari')] + [x for x in ASSETS_DIRS if x]:
        for p in glob.glob(os.path.join(d, '*.mp3')):
            files.add(os.path.basename(p))
    files |= hf_files()
    files |= assets_files()

    def resolve(f):
        """المدة: الفهرس القديم ← ملف محلي (ريبو/أصول) ← ffprobe على رابط HF."""
        local = os.path.join(ROOT, 'audio', 'hadith', 'bukhari', f)
        if not os.path.exists(local):
            for a in [x for x in ASSETS_DIRS if x]:
                if os.path.exists(os.path.join(a, f)):
                    local = os.path.join(a, f)
                    break
        return dur_of(local if os.path.exists(local) else HF_RAW + f)

    valid = []
    for f in sorted(files):
        m = re.match(r'^(\d+)[a-z]?\.mp3$', f)
        if m:
            valid.append((f, int(m.group(1))))
    need = [f for f, _ in valid if durs.get(f) is None]
    probed = {}
    if need:
        # 2026-12-30: ffprobe على رابط HF بيفتح الشبكة لكل ملف — بالتوازي بدل واحد ورا التاني.
        try:
            from concurrent.futures import ThreadPoolExecutor
            with ThreadPoolExecutor(max_workers=8) as ex:
                probed = dict(zip(need, ex.map(resolve, need)))
        except Exception:
            probed = dict((f, resolve(f)) for f in need)

    items, unknown = [], []
    for f, num in valid:
        d = durs.get(f)
        if d is None:
            d = probed.get(f) or 0
            if not d:
                unknown.append(f)
        items.append({'number': num, 'file': f, 'dur': int(d or 0)})

    # 2026-12-29: الواجهة بتبني خريطة بالمفتاح number، فلو النسخة «b» جت بعد الأصل بتغلبه.
    # بنخلّي الأصل آخر واحد لكل رقم عشان هو اللي يتشغّل.
    items.sort(key=lambda x: (x['number'], 0 if re.match(r'^\d+\.mp3$', x['file']) else 1))
    out = {'generated': datetime.datetime.now().astimezone().replace(microsecond=0).isoformat(),
           'book': old.get('book', 'bukhari'), 'items': items}
    json.dump(out, io.open(INDEX, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('hadith-index: files=%d items=%d unknown-duration=%d generated=%s' % (len(files), len(items), len(unknown), out['generated']))
    return 0


if __name__ == '__main__':
    sys.exit(main())
