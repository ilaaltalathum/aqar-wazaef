#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""regress.py — بصمة الموقع كاملة (بوابة «مضربتش حاجة تاني»).

Usage:
  python3 tools/regress.py --url https://ilaaltalathum.github.io/aqar-wazaef/ --out before.json --widths 390
  python3 tools/regress.py --url ... --out before.json --widths 1585 --merge   # يضيف عرض تاني لنفس الملف
  python3 tools/regress.py --compare before.json after.json [--allow tab:islamic.h]

لكل تاب من التابات: عدد الكروت، ارتفاع القسم، عدد مجموعات الفلاتر وخياراتها،
أول ٣ عناوين، عدد الكروت اللي فيها رقم، scrollWidth/clientWidth للصفحة والقسم،
أزرار الهيدر والفوتر، إيرورات الكونسول، ومفاتيح counts.json.
"""
import argparse, base64, json, os, re, subprocess, sys, time, urllib.request

PORT = int(os.environ.get("REGRESS_PORT", "9811"))

def http_json(url, timeout=2):
    return json.load(urllib.request.urlopen(url, timeout=timeout))

class CDP:
    def __init__(self, port, userdir, width, height, mobile, dpr=1):
        self.p = subprocess.Popen([
            "google-chrome", "--headless=new", "--disable-gpu", "--no-sandbox",
            "--hide-scrollbars", "--mute-audio", "--disable-dev-shm-usage",
            "--remote-debugging-port=%d" % port, "--user-data-dir=%s" % userdir,
            "about:blank"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        self.ws = None
        t0 = time.time()
        while time.time() - t0 < 40:
            try:
                j = http_json("http://127.0.0.1:%d/json/list" % port)
                pg = [t for t in j if t.get("type") == "page"]
                if pg:
                    import websocket
                    self.ws = websocket.create_connection(pg[0]["webSocketDebuggerUrl"], timeout=120)
                    break
            except Exception:
                pass
            time.sleep(0.25)
        if not self.ws:
            raise SystemExit("chrome did not start on port %d" % port)
        self.i = 0
        self.errors = []
        self.cmd("Page.enable"); self.cmd("Runtime.enable"); self.cmd("Log.enable")
        self.cmd("Emulation.setDeviceMetricsOverride", width=width, height=height,
                 deviceScaleFactor=dpr, mobile=mobile)

    def cmd(self, method, **params):
        self.i += 1
        mid = self.i
        self.ws.send(json.dumps({"id": mid, "method": method, "params": params}))
        while True:
            r = json.loads(self.ws.recv())
            m = r.get("method")
            if m == "Runtime.exceptionThrown":
                d = r["params"].get("exceptionDetails", {})
                txt = (d.get("exception", {}) or {}).get("description") or d.get("text") or "exception"
                self.errors.append("exception: " + str(txt).split("\n")[0][:200])
            elif m == "Log.entryAdded":
                e = r["params"].get("entry", {})
                if e.get("level") == "error":
                    self.errors.append("log: " + str(e.get("text"))[:200])
            elif m == "Runtime.consoleAPICalled":
                p = r["params"]
                if p.get("type") == "error":
                    self.errors.append("console: " + " ".join(
                        str(a.get("value", a.get("description", ""))) for a in p.get("args", []))[:200])
            if r.get("id") == mid:
                return r.get("result", {})

    def ev(self, expr):
        r = self.cmd("Runtime.evaluate", expression=expr, returnByValue=True, awaitPromise=True, timeout=120000)
        return r.get("result", {}).get("value")

    def close(self):
        try: self.ws.close()
        except Exception: pass
        try: self.p.terminate()
        except Exception: pass

PROBE = r"""
(function(){
  var k=%(k)s;
  var p=document.getElementById('panel-'+k) || document.getElementById('panel-'+({clothes:'fashion'}[k]||k));
  if(!p) return JSON.stringify({missing:true});
  function vis(n){ var r=n.getBoundingClientRect(); var cs=getComputedStyle(n); return r.height>0 && r.width>0 && cs.visibility!=='hidden' && cs.display!=='none'; }
  var CARD='[class*="card"],article,[class*="apt"],[class*="offer"],[class*="store"],[class*="item"]';
  var all=[].slice.call(p.querySelectorAll('*'));
  var cards=all.filter(function(n){ return n.matches && n.matches(CARD) && vis(n); });
  var seen={}, uniq=[];
  cards.forEach(function(n){ if(seen[n]) return; seen[n]=1; uniq.push(n); });
  cards=uniq;
  var txt=function(n){ return (n.innerText||n.textContent||'').replace(/\s+/g,' ').trim(); };
  var titles=cards.slice(0,3).map(function(n){ return txt(n).slice(0,60); });
  var withNum=cards.filter(function(n){ return /[0-9\u0660-\u0669]/.test(txt(n)); }).length;
  var groups=[], chips=[].slice.call(p.querySelectorAll('[class*="chip"],[class*="flt"],[class*="filters"] select,[class*="filter"] select'));
  var gmap={};
  chips.forEach(function(c){ if(!vis(c)) return; var par=c.parentElement; if(!par) return;
    var key=par.className||par.id||par.tagName; if(!gmap[key]){ gmap[key]=[]; } gmap[key].push(txt(c).slice(0,24)); });
  Object.keys(gmap).forEach(function(g){ groups.push({group:g, n:gmap[g].length, opts:gmap[g].slice(0,12)}); });
  var sels=[].slice.call(p.querySelectorAll('select')).map(function(s){ return {id:s.id||'', n:s.options.length, vis:vis(s)}; });
  var btns=all.filter(function(n){ return n.tagName==='BUTTON' && vis(n); }).length;
  var r=p.getBoundingClientRect();
  return JSON.stringify({
    cards: cards.length, titles: titles, with_num: withNum,
    h: Math.round(r.height), scrollH: p.scrollHeight,
    nodes: all.filter(vis).length, btns: btns,
    filter_groups: groups.length, groups: groups, selects: sels,
    sw: p.scrollWidth, cw: p.clientWidth
  });
})()
"""

CHROME_PROBE = r"""
(function(){
  function vis(n){ var r=n.getBoundingClientRect(); return r.height>0 && r.width>0; }
  var out=[];
  [['header','header, #appHeader, .hdr, #hdr'],['footer','footer, #appFooter, .ftr']].forEach(function(pair){
    var roots=[].slice.call(document.querySelectorAll(pair[1])).filter(vis);
    roots.slice(0,3).forEach(function(root,ri){
      [].slice.call(root.querySelectorAll('button,a')).forEach(function(b){
        var t=(b.innerText||b.textContent||'').replace(/\s+/g,' ').trim().slice(0,28);
        var r=b.getBoundingClientRect();
        out.push({z:pair[0], i:ri, id:b.id||'', cls:(b.className||'').toString().slice(0,40),
                  t:t, h:Math.round(r.height), w:Math.round(r.width), vis:vis(b)});
      });
    });
  });
  return JSON.stringify(out);
})()
"""

def measure(url, width, height, mobile):
    import shutil
    userdir = "/tmp/regress-%d-%d" % (width, int(time.time()))
    shutil.rmtree(userdir, ignore_errors=True)
    c = CDP(PORT, userdir, width, height, mobile)
    try:
        c.cmd("Page.navigate", url=url + ("&" if "?" in url else "?") + "rg=%d" % int(time.time()))
        t0 = time.time()
        while time.time() - t0 < 45:
            if c.ev("document.readyState") == "complete":
                break
            time.sleep(0.3)
        time.sleep(3)
        build = c.ev("(function(){var f=document.querySelector('footer');var m=(document.body.innerText||'').match(/build ([0-9-]+)/);return m?m[1]:'';})()")
        tabs = c.ev("JSON.stringify([].slice.call(document.querySelectorAll('.tab[data-tab]')).map(function(t){return t.getAttribute('data-tab');}))")
        tabs = json.loads(tabs or "[]")
        page = json.loads(c.ev("""JSON.stringify({sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,
            docH:document.body.scrollHeight,title:document.title})"""))
        chrome = json.loads(c.ev(CHROME_PROBE) or "[]")
        counts = c.ev("fetch('counts.json',{cache:'no-store'}).then(function(r){return r.text();}).catch(function(){return '';})")
        try:
            counts = json.loads(counts) if counts else {}
        except Exception:
            counts = {"_raw": str(counts)[:200]}
        res = {}
        for k in tabs:
            ok = c.ev("(function(){var t=document.querySelector('.tab[data-tab=\"%s\"]');if(!t)return 0;t.click();return 1;})()" % k)
            if not ok:
                res[k] = {"missing_tab": True}
                continue
            t0 = time.time()
            while time.time() - t0 < 6:
                h = c.ev("(function(){var p=document.getElementById('panel-%s');return p?Math.round(p.getBoundingClientRect().height):0;})()" % k)
                if h and h > 0:
                    break
                time.sleep(0.4)
            time.sleep(0.8)
            try:
                d = json.loads(c.ev(PROBE % {"k": json.dumps(k)}) or "{}")
            except Exception as e:
                d = {"probe_error": str(e)[:120]}
            d["err_at_tab"] = len(c.errors)
            res[k] = d
        return {"url": url, "width": width, "height": height, "build": build,
                "page": page, "tabs": res, "chrome": chrome,
                "counts": counts, "errors": c.errors[:40], "errors_total": len(c.errors)}
    finally:
        c.close()

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--url", default="https://ilaaltalathum.github.io/aqar-wazaef/")
    ap.add_argument("--out", default="regress.json")
    ap.add_argument("--widths", default="390")
    ap.add_argument("--merge", action="store_true", help="merge into existing --out instead of overwriting")
    ap.add_argument("--compare", nargs=2, metavar=("BEFORE", "AFTER"))
    ap.add_argument("--allow", default="", help="allowed changed fields, e.g. tab:islamic.h,page.docH")
    a = ap.parse_args()

    if a.compare:
        b = json.load(open(a.compare[0], encoding="utf-8"))
        f = json.load(open(a.compare[1], encoding="utf-8"))
        allow = set(x.strip() for x in a.allow.split(",") if x.strip())
        diffs = []
        for w in sorted(set(b.get("widths", {})) | set(f.get("widths", {}))):
            bw, fw = b["widths"].get(w, {}), f["widths"].get(w, {})
            if not bw or not fw:
                diffs.append("%s: width missing on one side" % w)
                continue
            for field in ("page", "counts"):
                bv, fv = bw.get(field, {}), fw.get(field, {})
                for key in sorted(set(bv) | set(fv)):
                    if bv.get(key) != fv.get(key):
                        tag = "%s:%s.%s" % (w, field, key)
                        if tag in allow:
                            continue
                        diffs.append("%s  %r -> %r" % (tag, bv.get(key), fv.get(key)))
            bt, ft = bw.get("tabs", {}), fw.get("tabs", {})
            for k in sorted(set(bt) | set(ft)):
                if k not in bt or k not in ft:
                    diffs.append("%s:tab:%s missing on one side" % (w, k))
                    continue
                for key in sorted(set(bt[k]) | set(ft[k])):
                    if key in ("err_at_tab",):
                        continue
                    if key in ("groups", "titles", "opts"):
                        if bt[k].get(key) != ft[k].get(key):
                            tag = "%s:tab:%s.%s" % (w, k, key)
                            if tag in allow:
                                continue
                            diffs.append("%s  %s" % (tag, json.dumps(bt[k].get(key), ensure_ascii=False)[:180] + " -> " + json.dumps(ft[k].get(key), ensure_ascii=False)[:180]))
                        continue
                    if bt[k].get(key) != ft[k].get(key):
                        tag = "%s:tab:%s.%s" % (w, k, key)
                        if tag in allow:
                            continue
                        diffs.append("%s  %r -> %r" % (tag, bt[k].get(key), ft[k].get(key)))
            bc, fc = bw.get("chrome", []), fw.get("chrome", [])
            if len(bc) != len(fc):
                diffs.append("%s:chrome count %d -> %d" % (w, len(bc), len(fc)))
            else:
                for x, y in zip(bc, fc):
                    if x != y:
                        tag = "%s:chrome:%s%s" % (w, x.get("z"), x.get("id") or x.get("t") or "")
                        if tag in allow:
                            continue
                        diffs.append("%s  %s -> %s" % (tag, json.dumps(x, ensure_ascii=False)[:140], json.dumps(y, ensure_ascii=False)[:140]))
            if bw.get("errors_total") != fw.get("errors_total"):
                diffs.append("%s:errors_total %r -> %r" % (w, bw.get("errors_total"), fw.get("errors_total")))
        print("DIFFS: %d" % len(diffs))
        for d in diffs[:120]:
            print(" -", d)
        sys.exit(1 if diffs else 0)

    data = {"url": a.url, "ts": time.strftime("%Y-%m-%dT%H:%M:%S"), "widths": {}}
    if a.merge and os.path.exists(a.out):
        data = json.load(open(a.out, encoding="utf-8"))
    for w in [int(x) for x in a.widths.split(",")]:
        h = 844 if w < 700 else 1000
        r = measure(a.url, w, h, w < 700)
        data["widths"][str(w)] = r
        print("%d: build=%s tabs=%d errors=%d" % (w, r.get("build"), len(r.get("tabs", {})), r.get("errors_total", 0)))
    data["ts"] = time.strftime("%Y-%m-%dT%H:%M:%S")
    json.dump(data, open(a.out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print("wrote", a.out)

if __name__ == "__main__":
    main()
