import re,sys,subprocess,tempfile,os
p=sys.argv[1] if len(sys.argv)>1 else 'index.html'
s=open(p,encoding='utf-8').read()
blocks=re.findall(r'<script(?![^>]*\bsrc=)[^>]*>(.*?)</script>', s, re.S)
bad=0
for i,b in enumerate(blocks):
    if not b.strip(): continue
    f=tempfile.NamedTemporaryFile('w',suffix='.js',delete=False,encoding='utf-8')
    f.write(b); f.close()
    r=subprocess.run(['node','--check',f.name],capture_output=True,text=True)
    if r.returncode!=0:
        bad+=1
        print('BLOCK',i,'FAIL'); print(r.stderr[:400])
    os.unlink(f.name)
print(p,'inline blocks',len(blocks),'failures',bad)
