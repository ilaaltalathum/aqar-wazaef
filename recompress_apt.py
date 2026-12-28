"""تصغير صور الشقق: 360px عرض، webp q55. بيسيب الصورة الأصلية لو الناتج أكبر منها."""
import glob, io, os, sys
from multiprocessing import Pool
from PIL import Image

W, Q = 360, 55

def one(path):
    try:
        before = os.path.getsize(path)
        im = Image.open(path)
        im.load()
        if im.size[0] <= W:
            return (before, before, 0)
        if im.size[0] > W:
            nh = max(1, round(im.size[1] * W / im.size[0]))
            im2 = im.convert('RGB').resize((W, nh), Image.LANCZOS)
        else:
            im2 = im.convert('RGB')
        buf = io.BytesIO()
        im2.save(buf, 'WEBP', quality=Q, method=4)
        data = buf.getvalue()
        if len(data) < before:
            with open(path, 'wb') as f:
                f.write(data)
            return (before, len(data), 1)
        return (before, before, 0)
    except Exception as e:
        return (0, 0, -1)

if __name__ == '__main__':
    files = sorted(glob.glob('img/apt/**/*.webp', recursive=True))
    print('files', len(files), flush=True)
    tb = ta = saved = skipped = failed = 0
    with Pool(6) as p:
        for i, (b, a, st) in enumerate(p.imap_unordered(one, files, chunksize=64), 1):
            tb += b; ta += a
            if st == 1: saved += 1
            elif st == 0: skipped += 1
            else: failed += 1
            if i % 2000 == 0:
                print(f'{i} done | {tb/1048576:.0f}MB -> {ta/1048576:.0f}MB', flush=True)
    print(f'TOTAL {tb/1048576:.1f}MB -> {ta/1048576:.1f}MB | saved {saved} skipped {skipped} failed {failed}')
