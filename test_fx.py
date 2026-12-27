import json,io,sys,subprocess,re
CASES=[(10,0.19,0.70),(37.25,0.69,2.60),(99,1.84,6.91),(250,4.65,17.45),(1000,18.58,69.79),(6440,119.66,449.45),(45080,837.59,3146.09),(6300000,117054,439677)]
s=io.open('index.html',encoding='utf-8').read()
import glob as _g
for _f in sorted(_g.glob('app*.js')):
    s += '\n<script>\n' + io.open(_f, encoding='utf-8').read() + '\n</script>\n'
blocks=re.findall(r'<script[^>]*>(.*?)</script>', s, re.S)
js=[b for b in blocks if 'var FX={sar:' in b][0]
blk=js[js.index('  var FX={sar:'):js.index('  function fmt(n){')]
prog=blk+"""
var CASES=%s;
var bad=0;
CASES.forEach(function(c){
  var egp=c[0], u=Math.round(toUsd(egp)*100)/100, sr=Math.round(toSar(egp)*100)/100;
  var okU=Math.abs(u-c[1])<=Math.max(0.02, c[1]*0.01), okS=Math.abs(sr-c[2])<=Math.max(0.02, c[2]*0.01);
  if(!okU||!okS){ bad++; console.log('FAIL', egp, 'usd', u, 'expected', c[1], '| sar', sr, 'expected', c[2]); }
  else console.log('ok', egp, u, sr);
});
console.log(bad? ('FAILED '+bad) : 'ALL PASS');
""" % json.dumps(CASES)
io.open('/tmp/fxt.js','w',encoding='utf-8').write(prog)
r=subprocess.run(['node','/tmp/fxt.js'],capture_output=True,text=True)
print(r.stdout[-1200:]); print(r.stderr[-400:])
sys.exit(0 if 'ALL PASS' in r.stdout else 1)
