
(function(){
  var sheet=document.getElementById("goldSheet"); if(!sheet) return;
  var listEl=document.getElementById("gList"), metaEl=document.getElementById("gMeta"), footEl=document.getElementById("gFoot");
  var DATA=null, LOADING=false;
  function ar(n){ return String(n).replace(/[0-9]/g,function(d){ return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }
  function num(v,dec){
    if(v==null||v==="") return "—";
    var s=Number(v); if(!isFinite(s)) return "—";
    var d=(dec==null?2:dec);
    var t=s.toFixed(d).replace(/\.00$/,"");
    var p=t.split(".");
    p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,"٬");
    return ar(p.join("٫"));
  }
  function pct(v){ var s=Number(v); if(!isFinite(s)) return ""; return ar((s>0?"+":"")+s.toFixed(2).replace(".","٫"))+"٪"; }
  function hhmm(iso){
    try{
      var d=new Date(iso); if(isNaN(d.getTime())) return "";
      var h=d.getHours(), m=d.getMinutes(), ap=(h<12?"ص":"م"), h12=h%12; if(h12===0) h12=12;
      return ar(h12)+":"+ar((m<10?"0":"")+m)+" "+ap;
    }catch(e){ return ""; }
  }
  function esc(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
  function srcAr(n){ return String(n||"").replace(/isagha/ig,"آي صاغة"); }

  function row(it){
    var unit=it.unit==="USD"?"$":"ج.م";
    var dir=it.direction||"flat";
    var cls=(dir==="up"?"up":(dir==="down"?"down":"flat"));
    var arrow=(dir==="up"?"▲ ":dir==="down"?"▼ ":"");
    var chg;
    if(dir==="flat"||it.change==null||Number(it.change)===0){
      chg='<span class="gChg flat">من غير تغيير</span>';
    } else {
      var sign=(Number(it.change)>0?"+":"−");
      var when=it.changed_at?(" · من "+hhmm(it.changed_at)):"";
      chg='<span class="gChg '+cls+'">'+arrow+sign+num(Math.abs(Number(it.change)))+' '+(unit==="$"?"$":"ج.م")+' · '+pct(it.change_pct)+when+'</span>';
    }
    var price=(unit==="$"?"$"+num(it.price):num(it.price)+" ج.م");
    var extra="";
    if(it.sell_egp!=null && it.key!=="ounce"){ extra+='<span class="gSrcName">سعر الشراء: '+num(it.buy_egp)+' ج.م · سعر البيع: '+num(it.sell_egp)+' ج.م</span>'; }
    if(it.price_egp_derived){ extra+='<span class="gNote">محسوب: '+num(it.price_egp_derived,0)+' ج.م (سعر الأونصة بالدولار × الدولار) — مش سعر معلن في المصدر.</span>'; }
    if(it.stale_note_ar){ extra+='<span class="gNote">'+esc(it.stale_note_ar)+'</span>'; }
    if(it.change_since_prev_day_close!=null){
      var pd=Number(it.change_since_prev_day_close);
      extra+='<span class="gSrcName">من إمبارح: '+(pd===0?"من غير تغيير":((pd>0?"+":"−")+num(Math.abs(pd))+" "+(unit==="$"?"$":"ج.م")+" ("+pct(it.change_since_prev_day_close_pct)+")"))+'</span>';
    }
    return '<a class="gCard" href="'+esc(it.source_url||"#")+'" target="_blank" rel="noopener nofollow">'
      +'<span class="gTop"><span class="gLabel">'+esc(it.label||it.key)+'</span>'
      +'<span class="gPrice">'+price+'<span class="u">'+unit+'</span></span></span>'
      +chg+extra
      +'<span class="gSrcName">المصدر: '+esc(srcAr(it.source_name))+'</span></a>';
  }

  function render(){
    if(!DATA){ return; }
    var items=DATA.items||[];
    var asOf=DATA.as_of?hhmm(DATA.as_of):"";
    metaEl.innerHTML='آخر تحديث: <b>'+(asOf||"—")+'</b>'+(DATA.source_name?(" · "+esc(srcAr(DATA.source_name))):"")
      +'<br>السعر المعروض = <b>سعر البيع</b>. '+esc(DATA.price_meaning_ar||"");
    var ageH=0;
    try{ ageH=(Date.now()-new Date(DATA.as_of).getTime())/3600000; }catch(e){}
    var warn="";
    if(DATA.source_health_ar) warn+='<div class="gWarn">'+esc(DATA.source_health_ar)+'</div>';
    else if(ageH>3) warn+='<div class="gWarn">آخر تحديث للسعر من '+num(Math.round(ageH),0)+' ساعة — السعر ممكن يكون اتغيّر من ساعتها.</div>';
    listEl.innerHTML=warn+items.map(row).join("");
    var url=DATA.source_url||"";
    footEl.innerHTML=(url?('<a href="'+esc(url)+'" target="_blank" rel="noopener nofollow">كل الأسعار من نفس الصفحة — '+esc(srcAr(DATA.source_name))+' ↗</a>'):"")
      +'<button type="button" class="gGo" id="gGo">افتح قسم الدهب في الموقع</button>';
    var go=document.getElementById("gGo");
    if(go) go.onclick=function(){ close(); try{ location.hash="#gold"; }catch(e){} var t=document.querySelector('.tab[data-tab="gold"]'); if(t) t.click(); };
  }
  function load(){
    if(DATA){ render(); return; }
    if(LOADING) return; LOADING=true;
    listEl.innerHTML='<div class="gMeta">بيحمّل…</div>';
    var b=encodeURIComponent(document.documentElement.getAttribute("data-build")||"");
    fetch("gold_screen.json?v="+b,{cache:"no-store"}).then(function(r){ return r.ok?r.json():null; }).then(function(j){
      LOADING=false;
      if(!j||!j.items){ listEl.innerHTML='<div class="gMeta">أسعار الدهب مش متاحة دلوقتي.</div>'; return; }
      DATA=j; render();
    }).catch(function(){ LOADING=false; listEl.innerHTML='<div class="gMeta">أسعار الدهب مش متاحة دلوقتي.</div>'; });
  }
  function open(){ sheet.classList.add("open"); document.body.style.overflow="hidden"; load(); }
  function close(){ sheet.classList.remove("open"); document.body.style.overflow=""; }
  window.__goldSheetOpen=open;
  var x=document.getElementById("gX"); if(x) x.onclick=close;
  sheet.addEventListener("click",function(e){ if(e.target===sheet) close(); });
  document.addEventListener("keydown",function(e){ if(e.key==="Escape" && sheet.classList.contains("open")) close(); });
  document.addEventListener("click",function(e){
    var a=e.target&&e.target.closest?e.target.closest("#hGold"):null;
    if(!a) return;
    e.preventDefault(); open();
  },true);
})();

;

/* الأذكار المسموعة (١٧ قسم) + السكينة — الداتا على aqar-assets */
(function(){
  var AB=function(){ return "assets/data/"; };
  /* كل ملف بيانات لازم ياخد ?v=<build> — وإلا المتصفح بيفضل يخدم نسخة قديمة */
  var AQV=function(u){ var b=(document.documentElement.getAttribute("data-build")||"").trim(); if(!b) return u; return u+(u.indexOf("?")>-1?"&":"?")+"v="+encodeURIComponent(b); };
  function ar(n){ return String(n).replace(/[0-9]/g,function(d){ return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }
  function esc(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
  function mmss(x){ var t=Math.round(+x||0); return ar(Math.floor(t/60))+":"+ar(("0"+(t%60)).slice(-2)); }
  var A=null, PLAY=null, BAR=null, ACTIVE=null;
  function cur(){ return ACTIVE || player(); }
  function player(){ if(A) return A; A=document.createElement("audio"); A.preload="none"; A.style.display="none"; document.body.appendChild(A); return A; }
  /* شريط المشغّل المسجّل: ثابت تحت — الاسم كامل، × يوقف فورًا ويشيل الشريط */
  function ensureBar(){
    if(BAR) return BAR;
    var st=document.createElement("style");
    st.textContent='#recBar{position:fixed;inset-inline:0;bottom:0;z-index:9999;display:flex;align-items:center;gap:8px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:var(--card,#fff);border-top:1px solid var(--line,#cbd5e1);box-shadow:0 -8px 24px -18px rgba(0,0,0,.5);font-family:inherit}'
      +'#recBar[hidden]{display:none !important}'
      +'#recBar .rc-t{flex:1 1 auto;min-width:60px;font-size:.8rem;font-weight:900;color:var(--ink,#0f172a);line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
      +'#recBar .rc-i{flex:0 0 auto;min-height:44px;min-width:44px;border:0;background:transparent;color:var(--ink,#0f172a);font-family:inherit;font-size:17px;font-weight:900;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;text-decoration:none;padding:0 2px;opacity:.92}'
      +'#recBar .rc-i:active{background:var(--chip,#eef2f2);border-radius:10px}'
      +'#recBar .rc-sel{flex:0 0 auto;min-height:36px;border:1px solid var(--line,#cbd5e1);border-radius:10px;background:var(--chip,#eef2f2);color:var(--ink,#0f172a);font:inherit;font-weight:800;font-size:12px;padding:0 4px}'
      +'#recBar .rc-x{flex:0 0 auto;min-height:44px;min-width:44px;border:1px solid var(--line,#cbd5e1);border-radius:12px;background:var(--card,#fff);color:var(--ink,#0f172a);font-family:inherit;font-weight:900;font-size:1rem;cursor:pointer}'
      +'body.has-recbar{padding-bottom:calc(96px + env(safe-area-inset-bottom))}';
    (document.head||document.documentElement).appendChild(st);
    BAR=document.createElement("div"); BAR.id="recBar"; BAR.hidden=true;
    BAR.setAttribute("role","region"); BAR.setAttribute("aria-label","المشغّل");
    BAR.innerHTML='<button type="button" class="rc-i" id="rcPlay" aria-label="تشغيل أو إيقاف">⏸</button>'
      +'<div class="rc-t" id="rcTitle"></div>'
      +'<button type="button" class="rc-i" id="rcRep" aria-label="تكرار" aria-pressed="false">🔁</button>'
      +'<a class="rc-i" id="rcDl" href="#" download aria-label="تحميل">⬇</a>'
      +'<button type="button" class="rc-i" id="rcX" aria-label="اقفل المشغّل">✕</button>';
    document.body.appendChild(BAR);
    var _rep=0;
    var repEl=BAR.querySelector("#rcRep"); if(repEl) repEl.onclick=function(){ _rep=_rep?0:1; var a=player(); a.loop=!!_rep; repEl.setAttribute("aria-pressed",_rep?"true":"false"); repEl.style.opacity=_rep?"1":".6"; };
    try{ player().playbackRate=1; }catch(e){}   /* سرعة واحدة ثابتة — مفيش اختيار */
    var dlEl2=BAR.querySelector("#rcDl"); if(dlEl2) dlEl2.onclick=function(){ try{ var a2=cur(); this.href=a2.currentSrc||a2.src||"#"; }catch(e){} };
    BAR.querySelector("#rcPlay").onclick=function(){
      var a=cur();
      if(a.paused){ a.play().then(function(){ BAR.querySelector("#rcPlay").textContent="⏸"; }).catch(function(){}); }
      else { a.pause(); BAR.querySelector("#rcPlay").textContent="▶"; }
    };
    BAR.querySelector("#rcX").onclick=function(){ closeBar(); };
    return BAR;
  }
  function padForBar(){
    try{
      var b=document.getElementById("recBar"), nb=document.getElementById("bottombar");
      var h=(b&&!b.hidden?b.offsetHeight:0)+((nb&&getComputedStyle(nb).display!=="none")?nb.offsetHeight:0)+14;
      document.body.style.paddingBottom = h>20 ? (h+"px") : "";
    }catch(e){}
  }
  window.__padForBar=padForBar;
  function closeBar(){
    try{ var a=cur(); a.pause(); if(!ACTIVE){ a.removeAttribute("src"); a.load(); } }catch(e){}
    if(BAR){ BAR.hidden=true; }
    document.body.classList.remove("has-recbar");
    try{ document.body.style.paddingBottom=""; }catch(e){}
    PLAY=null; ACTIVE=null;
    document.querySelectorAll(".sk-play,[data-play]").forEach(function(b){
      if(b.tagName==="BUTTON") b.textContent=b.hasAttribute("data-play")?b.textContent.replace(/^وقف$/,"اسمع"):"▶ اسمع";
    });
  }
  function play(url,btn,title){
    ACTIVE=null;
    var a=player(), bar=ensureBar();
    if(PLAY===btn && !a.paused){ a.pause(); if(btn.tagName==="BUTTON") btn.textContent="▶ اسمع"; bar.querySelector("#rcPlay").textContent="▶"; PLAY=null; return; }
    document.querySelectorAll(".sk-play").forEach(function(b){ if(b.tagName==="BUTTON") b.textContent="▶ اسمع"; });
    a.src=url; PLAY=btn;
    bar.querySelector("#rcTitle").textContent=title||"";
    bar.hidden=false; document.body.classList.add("has-recbar"); padForBar();
    bar.querySelector("#rcPlay").textContent="⏸";
    a.onended=function(){ if(btn.tagName==="BUTTON") btn.textContent="▶ اسمع"; PLAY=null; bar.querySelector("#rcPlay").textContent="▶"; };
    /* الأرشيف بطيء في أول بايت — بنستنى لحد ٣٠ ثانية وبنحاول مرتين قبل ما نقول إنه مش شغال */
    a.preload="auto";
    if(btn.tagName==="BUTTON") btn.textContent="… بيتحمّل";
    var done=false, tries=0;
    function ok(){ if(done) return; done=true; if(btn.tagName==="BUTTON") btn.textContent="⏸"; }
    function retryOrFail(){
      if(done) return;
      if(tries<2){
        tries++;
        try{ a.load(); a.play().then(ok).catch(function(){}); }catch(e){}
        setTimeout(retryOrFail, 10000);
        return;
      }
      if(btn.tagName==="BUTTON") btn.textContent="مش راضي يشغّل"; PLAY=null;
    }
    a.addEventListener("playing", ok, {once:true});
    a.addEventListener("canplay", function(){ if(!a.paused) ok(); }, {once:true});
    a.play().then(ok).catch(function(){ setTimeout(retryOrFail, 8000); });
    setTimeout(function(){ if(!done && a.readyState<2) retryOrFail(); else if(a.readyState>=2) ok(); }, 12000);
  }
  /* مشغّل موحّد: أي عنصر صوت برّه (المصحف · الإذاعة · الأذان) يستخدم نفس الشريط */
  function bindExternal(el,title){
    if(!el) return null;
    var bar=ensureBar(); ACTIVE=el;
    bar.querySelector("#rcTitle").textContent=title||"";
    bar.hidden=false; document.body.classList.add("has-recbar"); padForBar();
    bar.querySelector("#rcPlay").textContent = el.paused?"▶":"⏸";
    if(!el.__recWired){
      el.__recWired=true;
      el.addEventListener("play",function(){ try{ var b=ensureBar(); b.hidden=false; b.querySelector("#rcPlay").textContent="⏸"; document.body.classList.add("has-recbar"); }catch(e){} });
      el.addEventListener("pause",function(){ try{ ensureBar().querySelector("#rcPlay").textContent="▶"; }catch(e){} });
      el.addEventListener("ended",function(){ try{ ensureBar().querySelector("#rcPlay").textContent="▶"; }catch(e){} });
    }
    return bar;
  }
  window.__recBindExternal=bindExternal;
  /* أي تشغيل على #aqAudio (مصحف · إذاعة · أذان · أذكار) يطلع في نفس الشريط */
  function wireAq(){
    var aq=document.getElementById("aqAudio");
    if(!aq || aq.__recAuto) return;
    aq.__recAuto=true;
    aq.addEventListener("play",function(){
      try{
        var t=(aq.dataset&&aq.dataset.name)||"";
        if(!t){ var n=document.getElementById("aqName"); if(n && n.textContent.trim()) t=n.textContent.trim(); }
        if(!t){ var st=document.getElementById("qrStatus"); if(st && st.textContent.trim()) t=st.textContent.trim(); }
        if(!t){ var ss=document.getElementById("qrSurah"); if(ss && ss.options[ss.selectedIndex]) t=ss.options[ss.selectedIndex].text; }
        bindExternal(aq, t||"بيشتغل");
      }catch(e){}
    });
    aq.addEventListener("playing",function(){ try{ var b=ensureBar(); b.hidden=false; b.querySelector("#rcPlay").textContent="⏸"; document.body.classList.add("has-recbar"); }catch(e){} });
  }
  setTimeout(wireAq,0); setInterval(wireAq,2000);
  window.__recPlay=play; window.__recClose=closeBar;
  /* كل تشغيل على #aqAudio (المصحف/الإذاعة/الأذان) يظهر في نفس الشريط */
  try{
    var _origAqFile=window.__aqPlayFile;
    if(typeof _origAqFile==="function"){
      window.__aqPlayFile=function(name,url,loop,live){
        var r=_origAqFile.apply(window,arguments);
        try{ var af=document.getElementById("aqAudio"); if(af) bindExternal(af, name||""); }catch(e){}
        return r;
      };
    }
  }catch(e){}
  try{
    var _origAqPlay=window.__aqPlay;
    if(typeof _origAqPlay==="function"){
      window.__aqPlay=function(name,url,fb){
        var r=_origAqPlay.apply(window,arguments);
        try{ var aq=document.getElementById("aqAudio"); if(aq) bindExternal(aq, name||""); }catch(e){}
        return r;
      };
    }
  }catch(e){}
  function clipsHTML(clips){
    return (clips||[]).map(function(c,i){
      var url=c.direct_audio_url||"";
      return '<div class="sk-clip"><div class="sk-ci"><b>'+esc(c.title||"")+'</b>'
        +'<span class="sk-meta">'+esc(c.reciter||"")+(c.duration_sec?(" · "+mmss(c.duration_sec)):"")+'</span></div>'
        +(url?('<button type="button" class="sk-play" data-u="'+esc(url)+'">▶ اسمع</button>')
          :(c.source_url?('<a class="sk-play" href="'+esc(c.source_url)+'" target="_blank" rel="noopener noreferrer nofollow">اسمع على يوتيوب</a>'):'<span class="sk-meta">الصوت مش متاح</span>'))
        +'</div>';
    }).join("");
  }
  function css(){
    if(document.getElementById("skCss")) return;
    var st=document.createElement("style"); st.id="skCss";
    st.textContent=''
      +'#islSec-skinah .sk-sec,#adhkarLib .sk-sec{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:10px 12px;margin:0 0 10px}'
      +'#islSec-skinah h4,#adhkarLib h4{margin:0 0 6px;font-size:.92rem;font-weight:900;color:var(--ink)}'
      +'#islSec-skinah .sk-ayah{font-size:.95rem;line-height:2.1;color:var(--ink);margin:0 0 6px;font-family:"Noto Naskh Arabic",serif}'
      +'#islSec-skinah .sk-ref{font-size:.74rem;font-weight:800;color:var(--muted);margin:0 0 10px}'
      +'.sk-clip{display:flex;align-items:center;gap:8px;padding:7px 0;border-top:1px dashed var(--line)}'
      +'.sk-clip:first-of-type{border-top:0}'
      +'.sk-ci{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px}'
      +'.sk-ci b{font-size:.8rem;font-weight:800;color:var(--ink);line-height:1.5}'
      +'.sk-meta{font-size:.72rem;font-weight:700;color:var(--muted)}'
      +'.sk-play{flex:0 0 auto;min-height:40px;padding:0 12px;border:1px solid var(--line);border-radius:10px;background:var(--chip);color:var(--ink);font-family:inherit;font-weight:900;font-size:.76rem;cursor:pointer}'
      +'#adhkarLib{margin-top:14px}'
      +'#adhkarLib .ad-counts{font-size:.72rem;font-weight:800;color:var(--muted)}'
      +'#adhkarLib .ad-seg{display:flex;gap:6px;margin:8px 0 10px}'
      +'#adhkarLib .ad-seg-b{flex:1 1 0;min-height:42px;border:1px solid var(--line);border-radius:12px;background:var(--chip);color:var(--ink);font-family:inherit;font-weight:900;font-size:.82rem;cursor:pointer}'
      +'#adhkarLib .ad-seg-b.on{background:var(--brand);color:#fff;border-color:var(--brand)}'
      +'#adhkarLib .ad-item{padding:10px 0;border-top:1px dashed var(--line)}'
      +'#adhkarLib .ad-item:first-of-type{border-top:0}'
      +'#adhkarLib .ad-txt{font-size:.92rem;line-height:2.1;color:var(--ink);margin:0 0 6px;white-space:pre-wrap}'
      +'#adhkarLib .ad-label{display:flex;align-items:center;gap:8px;margin:0 0 4px;flex-wrap:wrap}'
      +'#adhkarLib .ad-label b{font-size:.8rem;font-weight:900;color:var(--ink)}'
      +'#adhkarLib .ad-qref{font-size:.72rem;font-weight:800;color:var(--brand)}'
      +'#adhkarLib .ad-rep{display:inline-block;font-size:.72rem;font-weight:900;color:var(--brand);border:1px solid var(--brand);border-radius:999px;padding:1px 9px}'
      +'#adhkarLib .ad-virtue{margin:8px 0 0;padding:8px 10px;border-radius:12px;background:var(--chip);font-size:.78rem;line-height:1.9;color:var(--ink)}'
      +'#adhkarLib .ad-vsrc{display:block;font-size:.7rem;font-weight:800;color:var(--muted);margin-top:4px}'
      +'#adhkarLib .ad-src{margin:8px 0 0}'
      +'#adhkarLib .ad-src summary{font-size:.74rem;font-weight:900;color:var(--brand);cursor:pointer;min-height:36px;display:flex;align-items:center}'
      +'#adhkarLib .ad-src p{font-size:.72rem;line-height:1.8;color:var(--muted);margin:4px 0}'
      +'#adhkarLib .ad-src .ad-takh{color:var(--ink);opacity:.85}'
      +'#adhkarLib details{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:8px 12px;margin:0 0 8px}'
      +'#adhkarLib summary{font-weight:900;font-size:.86rem;color:var(--ink);cursor:pointer;min-height:40px;display:flex;align-items:center;justify-content:space-between;gap:8px}'
      +'#adhkarLib summary .n{font-size:.72rem;color:var(--muted);font-weight:800}';
    (document.head||document.documentElement).appendChild(st);
  }
  function wire(root){
    Array.prototype.forEach.call(root.querySelectorAll(".sk-play"),function(b){
      b.onclick=function(){ var c=b.closest(".sk-clip"); play(b.getAttribute("data-u"),b,c?(c.querySelector("b")||{}).textContent:""); };
    });
  }
  function getJ(u){ return fetch(u,{cache:"no-store"}).then(function(r){ return r.ok?r.json():null; }).catch(function(){ return null; }); }
  function buildSkinah(){
    var host=document.getElementById("islSec-skinah"); if(!host||host.getAttribute("data-built")) return;
    host.setAttribute("data-built","1");
    getJ(AQV(AB()+"skinah.json")).then(function(j){
      if(!j){ host.innerHTML='<div class="sk-sec"><h4>السكينة</h4><p class="sk-meta">الداتا مش متاحة دلوقتي — جرّب تحديث الصفحة.</p></div>'; return; }
      var h='<div class="sk-sec"><h4>آيات السكينة</h4>';
      (j.ayat||[]).forEach(function(a){ h+='<p class="sk-ayah">'+esc(a.text||"")+'</p><p class="sk-ref">'+esc(a.ref||"")+'</p>'; });
      h+='</div><div class="sk-sec"><h4>اسمع السكينة</h4>'+clipsHTML(j.clips)+'</div>';
      host.innerHTML=h; wire(host);
    });
  }
  function itemsHTML(items){
    return (items||[]).map(function(it){
      var h='<div class="ad-item">';
      if(it.label||it.quran_ref){
        h+='<div class="ad-label">'+(it.label?('<b>'+esc(it.label)+'</b>'):'')+(it.quran_ref?('<span class="ad-qref">'+esc(it.quran_ref)+'</span>'):'')+'</div>';
      }
      h+='<p class="ad-txt">'+esc(it.text||"")+'</p>';
      if(+it.repeat>1){ h+='<span class="ad-rep">×'+ar(it.repeat)+'</span>'; }
      if(it.virtue){ h+='<div class="ad-virtue">'+esc(it.virtue)+(it.virtue_source?('<span class="ad-vsrc">'+esc(it.virtue_source)+'</span>'):'')+'</div>'; }
      if(it.source||it.takhreej){
        h+='<details class="ad-src"><summary>المصدر والتخريج</summary>'
          +(it.source?('<p>'+esc(it.source)+'</p>'):'')
          +(it.takhreej?('<p class="ad-takh">'+esc(it.takhreej)+'</p>'):'')
          +'</details>';
      }
      return h+'</div>';
    }).join("");
  }
  function buildLib(){
    var host=document.getElementById("adhkarLib"); if(!host||host.getAttribute("data-built")) return;
    host.setAttribute("data-built","1");
    Promise.all([getJ(AQV(AB()+"adhkar-texts.json")), getJ(AQV(AB()+"adhkar-audio.json"))]).then(function(res){
      var TX=res[0], AU=res[1];
      if(!TX&&!AU){ host.innerHTML='<div class="sk-sec"><p class="sk-meta">مكتبة الأذكار مش متاحة دلوقتي — جرّب تحديث الصفحة.</p></div>'; return; }
      var audioBy={}; ((AU&&AU.sections)||[]).forEach(function(x){ audioBy[x.section]=x; });
      var secs=(TX&&TX.sections)||((AU&&AU.sections)||[]).map(function(x){ return {section:x.section, section_ar:x.section_ar, items:[]}; });
      var h='<div class="sk-sec"><h4>الأذكار — مقروء ومسموع</h4><p class="sk-meta">'+ar(secs.length)+' قسم · '+ar(secs.reduce(function(a,x){ return a+((x.items||[]).length); },0))+' ذكر · '+ar(((AU&&AU.sections)||[]).reduce(function(a,x){ return a+((x.clips||[]).length); },0))+' مقطع صوتي</p></div>';
      secs.forEach(function(sec,si){
        var au=audioBy[sec.section], clips=(au&&au.clips)||[];
        h+='<section class="sk-sec ad-sec" data-sec="'+esc(sec.section)+'">'
          +'<h4>'+esc(sec.section_ar||sec.section)+' <span class="ad-counts">— '+ar((sec.items||[]).length)+' ذكر · '+ar(clips.length)+' مقاطع</span></h4>'
          +'<div class="ad-seg" role="group"><button type="button" class="ad-seg-b on" data-v="read">مقروء</button><button type="button" class="ad-seg-b" data-v="listen">مسموع</button></div>'
          +'<div class="ad-pane ad-read">'+itemsHTML(sec.items)+'</div>'
          +'<div class="ad-pane ad-listen" hidden>'+clipsHTML(clips)+'</div>'
          +'</section>';
      });
      host.innerHTML=h;
      Array.prototype.forEach.call(host.querySelectorAll(".ad-seg"),function(seg){
        Array.prototype.forEach.call(seg.querySelectorAll(".ad-seg-b"),function(b){
          b.onclick=function(){
            var sec=seg.closest(".ad-sec"), v=b.getAttribute("data-v");
            Array.prototype.forEach.call(seg.querySelectorAll(".ad-seg-b"),function(x){ x.classList.toggle("on",x===b); });
            sec.querySelector(".ad-read").hidden=(v!=="read");
            sec.querySelector(".ad-listen").hidden=(v!=="listen");
          };
        });
      });
      wire(host);
    });
  }
  function mount(){
    css();
    var panel=document.getElementById("panel-islamic"); if(!panel) return;
    var mounts=document.getElementById("islSecMounts")||panel;
    var adh=document.getElementById("islSec-adhkar");   /* موجود في الـHTML */

    var sk=document.getElementById("islSec-skinah");   /* موجود في الـHTML */
    if(!sk) return;
    window.__skOpen=function(){
      try{ if(window.AQ_ISL_SHOW) window.AQ_ISL_SHOW("skinah"); }catch(e){}
      Array.prototype.forEach.call(document.querySelectorAll("#islSec-skinah,#islSec-quran,#islSec-adhkar,#islSec-doaa,#islSec-ruqya,#islSec-zad"),function(m){ m.hidden = (m.id!=="islSec-skinah"); });
      document.querySelectorAll("#islSectionsRow button").forEach(function(x){ x.classList.toggle("on",/السكينة/.test(x.textContent||"")); });
      buildSkinah(); sk.scrollIntoView({block:"start"});
    };
    var row=document.getElementById("islSectionsRow");
    if(false){
      var b=document.createElement("button"); b.type="button"; b.setAttribute("data-islgo","skinah");
      b.textContent="السكينة"; b.style.cssText="min-height:46px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);font-family:inherit;font-weight:900;font-size:.9rem;cursor:pointer";
      b.onclick=function(){
        try{ if(window.AQ_ISL_SHOW) window.AQ_ISL_SHOW("skinah"); }catch(e){}
        Array.prototype.forEach.call(document.querySelectorAll("#islSec-skinah,#islSec-quran,#islSec-adhkar,#islSec-doaa,#islSec-ruqya,#islSec-zad"),function(m){ m.hidden = (m.id!=="islSec-skinah"); });
        document.querySelectorAll("#islSectionsRow button").forEach(function(x){ x.classList.toggle("on",x===b); });
        buildSkinah(); sk.scrollIntoView({block:"start"});
      };
      row.appendChild(b);
    }
    buildSkinah(); buildLib();
  }
  var t=0, iv=setInterval(function(){ t++; try{ mount(); }catch(e){} if(t>20) clearInterval(iv); },700);
  document.addEventListener("click",function(e){
    var tb=e.target&&e.target.closest?e.target.closest('.tab[data-tab="islamic"]'):null;
    if(tb){ setTimeout(function(){ try{ mount(); }catch(_){} },80); setTimeout(function(){ try{ mount(); }catch(_){} },600); }
  },true);
  window.__skMount=mount;
})();

;

(function(){
  var el=document.getElementById("verBuild"), btn=document.getElementById("verRefresh");
  var B=document.documentElement.getAttribute("data-build")||"";
  var pending=false, busyUntil=0, announced=false;
  function shortBuild(b){ var t=String(b||""); var p=t.split("-"); return p.length>1?p[p.length-1]:(t.slice(-6)||"—"); }
  function label(extra){ if(el){ var sb=shortBuild(B); el.textContent="نسخة "+sb+(extra?(" · "+extra):""); el.title="الإصدار الكامل: "+(B||"—")+(extra?(" · "+extra):""); } }
  label("");
  function toast(msg,sticky){
    try{
      var t=document.getElementById("toast");
      if(!t){ t=document.createElement("div"); t.id="toast"; t.className="toast"; document.body.appendChild(t); }
      t.textContent=msg; t.classList.add("show");
      if(sticky) return;   /* رسالة «فيه نسخة جديدة» تفضل لحد ما المستخدم يدوس تحديث */
      setTimeout(function(){ if(!t.getAttribute("data-sticky")) t.classList.remove("show"); },3000);
    }catch(e){}
  }
  function hardReload(){
    try{ sessionStorage.setItem("aq_restore",JSON.stringify({h:location.hash||"",y:window.pageYOffset||0,t:Date.now()})); }catch(e){}
    try{ location.replace(location.pathname+"?v="+Date.now()+(location.hash||"")); }catch(e){ location.reload(); }
  }
  /* استرجاع القسم والسكرول بعد التحديث اليدوي */
  try{
    var rs=JSON.parse(sessionStorage.getItem("aq_restore")||"null");
    if(rs && rs.t && (Date.now()-rs.t)<120000){
      sessionStorage.removeItem("aq_restore");
      window.addEventListener("load",function(){
        setTimeout(function(){
          if(rs.h && location.hash!==rs.h){ try{ location.hash=rs.h; }catch(e){} }
          try{ window.scrollTo(0, rs.y||0); }catch(e){}
        },900);
      });
    }
  }catch(e){}
  if(btn) btn.addEventListener("click",hardReload);
  /* المستخدم بيكتب أو بيشغّل صوت؟ نأجل التحديث */
  function busy(){
    try{
      var a=document.activeElement;
      if(a && (a.tagName==="INPUT"||a.tagName==="TEXTAREA"||a.isContentEditable)) return true;
      var auds=document.querySelectorAll("audio,video");
      for(var i=0;i<auds.length;i++){ if(!auds[i].paused && !auds[i].ended) return true; }
    }catch(e){}
    return Date.now()<busyUntil;
  }
  function check(){
    fetch("version.json?t="+Date.now(),{cache:"no-store"}).then(function(r){ return r.ok?r.json():null; }).then(function(j){
      var live=j&&j.build_id; if(!live||live===B) return;
      if(busy()){ pending=true; label("فيه نسخة جديدة — اضغط «تحديث»"); if(btn){ btn.style.background="var(--brand)"; btn.style.color="#fff"; } return; }
      if(announced) return; announced=true;
      /* مفيش إعادة تحميل ذاتية — بنقول للمستخدم بس، وهو يضغط «تحديث» */
      label("فيه نسخة جديدة — اضغط «تحديث»");
      if(btn){ btn.style.background="var(--brand)"; btn.style.color="#fff"; }
      toast("فيه نسخة جديدة — اضغط «تحديث»",true);
    }).catch(function(){});
  }
  setTimeout(check,8000);
  setInterval(check,600000);
})();

;

/* تسجيل Service Worker: كل ريفريش يجيب آخر نسخة (شبكة أولًا) */
(function(){
  if(!('serviceWorker' in navigator)) return;
  try{
    navigator.serviceWorker.register('sw.js', {scope:'./', updateViaCache:'none'}).then(function(reg){
      setInterval(function(){ try{ reg.update(); }catch(e){} }, 60000);
    }).catch(function(){});
  }catch(e){}
})();

;

(function(){
  "use strict";
  var AR=["٠","١","٢","٣","٤","٥","٦","٧","٨","٩"];
  function ar(n){ return String(n).replace(/\d/g,function(d){ return AR[+d]; }); }
  function isEN(){ return (document.documentElement.getAttribute("lang")||"ar").indexOf("en")===0; }
  var MONTHS_AR=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  var MONTHS_EN=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  /* ---------- ١) التاريخ أفقي جنب الساعة — زرار يبدّل ميلادي/هجري/قبطي ---------- */
  var dateEl=document.getElementById("clockDate");
  var HIJ=["محرم","صفر","ربيع الأول","ربيع الآخر","جمادى الأولى","جمادى الآخرة","رجب","شعبان","رمضان","شوال","ذو القعدة","ذو الحجة"];
  var COP=["توت","بابه","هاتور","كيهك","طوبة","أمشير","برمهات","برمودة","بشنس","بؤونة","أبيب","مسرى","النسئ"];
  var MODES=["greg","hijri","coptic"];
  var MODE_NAMES={greg:"ميلادي",hijri:"هجري",coptic:"قبطي"};
  function mode(){ try{ var m=localStorage.getItem("aq_date_mode")||"greg"; return MODES.indexOf(m)>=0?m:"greg"; }catch(e){ return "greg"; } }
  function partsOf(d,cal){
    try{
      var f=new Intl.DateTimeFormat("en-u-ca-"+cal,{day:"numeric",month:"numeric",year:"numeric",timeZone:"Africa/Cairo"});
      var o={}; f.formatToParts(d).forEach(function(p){ o[p.type]=p.value; });
      return {d:parseInt(o.day,10),m:parseInt(o.month,10),y:parseInt(o.year,10)};
    }catch(e){ return null; }
  }
  function paintDate(){
    if(!dateEl) return;
    var d=new Date(), m=mode(), txt="", full="";
    if(m==="greg"){
      var mo=isEN()?MONTHS_EN[d.getMonth()]:MONTHS_AR[d.getMonth()];
      txt=isEN()?(d.getDate()+" "+mo+" "+d.getFullYear()):(ar(d.getDate())+" "+mo+" "+ar(d.getFullYear()));
      full=d.toLocaleDateString(isEN()?"en-GB":"ar-EG",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
    } else if(m==="hijri"){
      var h=partsOf(d,"islamic-umalqura");
      txt=h?(ar(h.d)+" "+(HIJ[h.m-1]||"")+" "+ar(h.y)):"—";
      full=h?(ar(h.d)+" "+(HIJ[h.m-1]||"")+" "+ar(h.y)+" هـ"):"—";
    } else {
      var c=partsOf(d,"coptic");
      txt=c?(ar(c.d)+" "+(COP[c.m-1]||"")+" "+ar(c.y)):"—";
      full=c?(ar(c.d)+" "+(COP[c.m-1]||"")+" "+ar(c.y)+" ق"):"—";
    }
    /* السنة بتظهر في كل تاريخ على الموقع — الهيدر كمان */
    dateEl.textContent=txt;
    dateEl.setAttribute("data-mode",m);
    dateEl.setAttribute("aria-label","التاريخ "+MODE_NAMES[m]+": "+full+" — اضغط للتبديل");
    dateEl.setAttribute("title",full+" ("+MODE_NAMES[m]+") — اضغط للتبديل");
  }
  /* الشيت: HTML ثابت في الصفحة — التاريخ بثلاث تقاويم + الفصل الحالي والجاي */
  var dSheet=document.getElementById("dateSheet"), dScrim=document.getElementById("dateScrim");
  function fillDateSheet(){
    var d=new Date();
    var g=document.getElementById("dGreg"), hh=document.getElementById("dHijri"), cp=document.getElementById("dCoptic");
    var mo=MONTHS_AR[d.getMonth()];
    if(g) g.textContent=ar(d.getDate())+" "+mo+" "+ar(d.getFullYear());
    var h=partsOf(d,"islamic-umalqura");
    if(hh) hh.textContent=h?(ar(h.d)+" "+(HIJ[h.m-1]||"")+" "+ar(h.y)+" هـ"):"—";
    var c=partsOf(d,"coptic");
    if(cp) cp.textContent=c?(ar(c.d)+" "+(COP[c.m-1]||"")+" "+ar(c.y)+" ق"):"—";
    var info=seasonInfo();
    var sn=document.getElementById("dSeasonNow"), sx=document.getElementById("dSeasonNext");
    if(sn&&info) sn.textContent=info.now+" · من "+info.from+" إلى "+info.to;
    if(sx&&info) sx.textContent=info.next+" · يبدأ "+info.nextStart;
    var dc=document.getElementById("dCity"); if(dc) dc.textContent=(document.getElementById("pbCityName")||{}).textContent||"—";
    Array.prototype.forEach.call(document.querySelectorAll("#dateSheet .dbtn"),function(b){
      b.setAttribute("aria-pressed", b.getAttribute("data-mode")===mode()?"true":"false");
    });
  }
  /* الإجازات الرسمية — holidays.json بيتولّد من صفحة رئاسة الجمهورية */
  var HOL=null, HOL_ERR=false;
  function arDate(iso){
    var p=String(iso||"").split("-"); if(p.length<3) return "";
    return ar(parseInt(p[2],10))+" "+(MONTHS_AR[parseInt(p[1],10)-1]||"");
  }
  function holAll(){
    var out=[], ys=(HOL&&HOL.years)||[];
    function push(x, y){ var o={}; for(var k in x){ if(Object.prototype.hasOwnProperty.call(x,k)) o[k]=x[k]; } o._y=y; out.push(o); }
    if(ys.length){ ys.forEach(function(y){ (y.items||[]).forEach(function(x){ push(x, y.year); }); }); }
    else { (HOL.items||[]).forEach(function(x){ push(x, HOL.year); }); }
    return out;
  }
  function holSources(){
    var seen={}, out=[];
    holAll().forEach(function(x){ var n=x.source_name||""; if(n && !seen[n]){ seen[n]=1; out.push(n); } });
    return out;
  }
  function paintHolidays(){
    var nextEl=document.getElementById("dHolNext"), listEl=document.getElementById("dHolList"), srcEl=document.getElementById("dHolSrc");
    if(!listEl) return;
    if(HOL_ERR){ if(nextEl) nextEl.textContent="مش متاح"; listEl.innerHTML='<div class="dhempty">قايمة الإجازات مش متاحة دلوقتي.</div>'; return; }
    if(!HOL){ if(nextEl) nextEl.textContent="بيتحمّل…"; return; }
    var today=new Date(); today.setHours(0,0,0,0);
    var all=holAll();
    var dated=all.filter(function(x){ return !!x.date; });
    var undated=all.filter(function(x){ return !x.date; });
    var items=dated.filter(function(x){ var e=new Date((x.end_date||x.date)+"T00:00:00"); return e>=today; });
    items.sort(function(a,b){ return a.date<b.date?-1:1; });
    var thisY=today.getFullYear();
    if(items.length){
      var f=items[0], d=new Date(f.date+"T00:00:00");
      var days=Math.max(0,Math.round((d-today)/86400000));
      if(nextEl) nextEl.textContent=f.name+(f.status==="pending"?" (مبدئي)":"")+" · "+(days===0?"النهاردة":"فاضل "+ar(days)+(days===1?" يوم":" يوم"));
      listEl.innerHTML=items.map(function(x){
        var dd=new Date(x.date+"T00:00:00");
        var wd=dd.toLocaleDateString("ar-EG",{weekday:"long"});
        var yx=dd.getFullYear();
        var badge=(x.status==="pending")?('<i class="hp">'+((x.note&&x.note.indexOf("لسه")>-1)?"التاريخ لسه ما اتعلنش":"مبدئي · معلّق على الرؤية")+'</i>'):"";
        return '<div class="dhrow"><b>'+x.name+badge+'</b><span>'+wd+" "+arDate(x.date)+(x.days>1?(" · "+ar(x.days)+" أيام"):"")+' <i class="hy">'+ar(yx)+'</i>'+'</span></div>';
      }).join("");
    } else {
      if(nextEl) nextEl.textContent="مفيش إجازة باقية";
      listEl.innerHTML='<div class="dhempty">مفيش إجازات رسمية باقية في القايمة.</div>';
    }
    if(undated.length){
      listEl.innerHTML+=undated.map(function(x){
        return '<div class="dhrow"><b>'+x.name+'</b><span>'+(x.note||"التاريخ لسه ما اتعلنش رسميًا")+'</span></div>';
      }).join("");
    }
    if(srcEl){
      var srcs=holSources(), fa=(HOL.fetched_at||"").slice(0,10);
      var line="المصادر: "+(srcs.length?srcs.join(" · "):(HOL.source_name||"رئاسة الجمهورية"));
      srcEl.textContent=line+(fa?(" · آخر تحديث: "+arDate(fa)):"");
    }
  }
  function loadHolidays(){
    if(HOL||HOL_ERR) return;
    var b=encodeURIComponent(document.documentElement.getAttribute("data-build")||"");
    fetch("holidays.json?v="+b,{cache:"no-store"}).then(function(r){ return r.ok?r.json():null; })
      .then(function(j){ if(j&&j.items){ HOL=j; } else { HOL_ERR=true; } paintHolidays(); })
      .catch(function(){ HOL_ERR=true; paintHolidays(); });
  }
  function openDateSheet(){ if(!dSheet) return; fillDateSheet(); paintHolidays(); loadHolidays(); dSheet.hidden=false; if(dScrim) dScrim.hidden=false; }
  function closeDateSheet(){ if(!dSheet) return; dSheet.hidden=true; if(dScrim) dScrim.hidden=true; }
  if(dateEl) dateEl.addEventListener("click",openDateSheet);
  var dc=document.getElementById("dateClose"); if(dc) dc.addEventListener("click",closeDateSheet);
  if(dScrim) dScrim.addEventListener("click",closeDateSheet);
  document.addEventListener("keydown",function(e){ if(e.key==="Escape"&&dSheet&&!dSheet.hidden) closeDateSheet(); });
  Array.prototype.forEach.call(document.querySelectorAll("#dateSheet .dbtn"),function(b){
    b.addEventListener("click",function(){
      try{ localStorage.setItem("aq_date_mode", b.getAttribute("data-mode")); }catch(e){}
      paintDate(); closeDateSheet();
    });
  });
  window.addEventListener("aq-lang",function(){ paintDate(); });
  paintDate(); setInterval(paintDate,30000);

  /* ---------- ٢) أيقونة الراديو في الهيدر ---------- */
  var pbOld=document.getElementById("pbPlay");
  if(pbOld){ pbOld.style.setProperty("display","none","important"); pbOld.setAttribute("aria-hidden","true"); pbOld.setAttribute("tabindex","-1"); }
  var radioBtn=document.getElementById("radioBtn");
  if(radioBtn){
    radioBtn.addEventListener("click",function(){
      var t=document.querySelector('.tab[data-tab="radio"]');
      if(t){ t.click(); try{ t.scrollIntoView({block:"nearest",inline:"center"}); }catch(e){} }
    });
    document.addEventListener("click",function(e){
      var t=e.target&&e.target.closest?e.target.closest('.tab[data-tab="radio"]'):null;
      radioBtn.classList.toggle("on",!!t);
    },true);
  }

  /* ---------- ٣) مودال مواقيت الصلاة ---------- */
  var sheet=document.getElementById("ptSheet"), scrim=document.getElementById("ptScrim");
  var rowsEl=document.getElementById("ptRows"), cityEl=document.getElementById("ptCity"), footEl=document.getElementById("ptFoot");
  var ENNAMES={Fajr:"Fajr",Sunrise:"Sunrise",Dhuhr:"Dhuhr",Asr:"Asr",Maghrib:"Maghrib",Isha:"Isha"};
  var NAMES=[["Fajr","الفجر"],["Dhuhr","الظهر"],["Asr","العصر"],["Maghrib","المغرب"],["Isha","العشاء"]];
  function timings(){
    try{
      var c=JSON.parse(localStorage.getItem("aq_prayer")||"null");
      return (c&&c.timings)?c.timings:null;
    }catch(e){ return null; }
  }
  function hhmm(v){ var m=String(v||"").match(/(\d{1,2}):(\d{2})/); return m?(m[1]+":"+m[2]):""; }
  function nowMins(){
    try{
      var f=new Intl.DateTimeFormat("en-GB",{timeZone:"Africa/Cairo",hour:"2-digit",minute:"2-digit",hour12:false}).format(new Date());
      var p=f.split(":"); return (+p[0])*60+(+p[1]);
    }catch(e){ return (new Date().getHours())*60+new Date().getMinutes(); }
  }
  function toMins(v){ var m=hhmm(v).split(":"); return m.length===2?((+m[0])*60+(+m[1])):-1; }
  function paintSheet(){
    if(!rowsEl) return;
    var t=timings();
    var city=(document.getElementById("pbCityName")||{}).textContent||"القاهرة";
    if(cityEl) cityEl.textContent=city+" ▾";
    if(!t){ rowsEl.innerHTML='<div class="ptrow" style="grid-column:1/-1"><b>مواقيت الصلاة بتتحمّل…</b></div>'; if(footEl) footEl.textContent="لو ما ظهرتش، اضغط تحديث"; return; }
    var nm=nowMins(), best=-1, bestIdx=-1, h="";
    for(var i=0;i<NAMES.length;i++){
      var v=hhmm(t[NAMES[i][0]]), mm=toMins(t[NAMES[i][0]]);
      if(mm>nm && (best<0||mm<best)){ best=mm; bestIdx=i; }
      h+='<div class="ptrow'+(i===bestIdx?" now":"")+'" data-p="'+NAMES[i][0]+'"><b>'+(isEN()?ENNAMES[NAMES[i][0]]:NAMES[i][1])+'</b><i>'+(isEN()?v:ar(v))+'</i></div>';
    }
    rowsEl.innerHTML=h;
    if(footEl){
      var line;
      var _e=isEN();
      if(bestIdx>=0) line=(_e?"Next: ":"الجاية: ")+(_e?ENNAMES[bestIdx]:NAMES[bestIdx][1])+" — "+(_e?hhmm(t[NAMES[bestIdx][0]]):ar(hhmm(t[NAMES[bestIdx][0]])));
      else line=(_e?"Next: Fajr tomorrow — ":"الجاية: فجر بكرة — ")+(_e?hhmm(t.Fajr):ar(hhmm(t.Fajr)));
      footEl.textContent=line+" · "+city;
    }
  }
  function openSheet(){ if(!sheet) return; paintSheet(); sheet.hidden=false; if(scrim) scrim.hidden=false; document.body.classList.add("ptopen"); }
  function closeSheet(){ if(!sheet) return; sheet.hidden=true; if(scrim) scrim.hidden=true; document.body.classList.remove("ptopen"); }
  var nextEl=document.getElementById("pbNext");
  if(nextEl){ nextEl.style.cursor="pointer"; nextEl.setAttribute("role","button"); nextEl.setAttribute("tabindex","0"); nextEl.setAttribute("aria-haspopup","dialog");
    nextEl.addEventListener("click",openSheet);
    nextEl.addEventListener("keydown",function(e){ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); openSheet(); } });
  }
  var ptClose=document.getElementById("ptClose"); if(ptClose) ptClose.addEventListener("click",closeSheet);
  if(scrim) scrim.addEventListener("click",closeSheet);
  document.addEventListener("keydown",function(e){ if(e.key==="Escape"&&sheet&&!sheet.hidden) closeSheet(); });
  if(cityEl) cityEl.addEventListener("click",function(){
    closeSheet();
    var b=document.getElementById("pbCity");
    if(b) b.click();
    setTimeout(function(){ try{ if(document.getElementById("pbPop").classList.contains("open")) openSheet(); }catch(e){} },120);
  });
  window.addEventListener("aq-city",function(){ paintSheet(); setTimeout(paintSheet,900); });
  window.addEventListener("aq-lang",function(){ paintDate(); paintSheet(); });
  setInterval(function(){ if(sheet&&!sheet.hidden) paintSheet(); },60000);
  setTimeout(paintSheet,1200); setTimeout(paintSheet,4000);

  /* ---------- ٤) سطر الفصول الفلكية ---------- */
  var seEl=document.getElementById("seasonLine");
  /* بدايات الفصول الفلكية (نصف الكرة الشمالي) — تواريخ ثابتة معروفة لكل سنة */
  var SEASONS=[
    ["الشتاء","winter",12,21],["الربيع","spring",3,20],["الصيف","summer",6,21],["الخريف","autumn",9,22]
  ];
  function startOf(y,i){
    var S=SEASONS[i];
    var m=S[2], d=S[3];
    /* تصحيح السنة الكبيسة لبداية الربيع/الخريف مش لازم — الفرق يوم بحد أقصى، وده فلكي تقريبي */
    return new Date(y,m-1,d,0,0,0);
  }
  function seasonInfo(){
    var now=new Date(), y=now.getFullYear(), list=[];
    for(var yy=y-1; yy<=y+1; yy++){ for(var i=0;i<4;i++){ list.push({i:i,d:startOf(yy,i)}); } }
    list.sort(function(a,b){ return a.d-b.d; });
    var cur=null,nxt=null;
    for(var k=0;k<list.length;k++){ if(list[k].d<=now) cur=list[k]; else { nxt=list[k]; break; } }
    if(!cur||!nxt) return null;
    var end=new Date(nxt.d.getTime()-86400000);
    function fmt(d){ return ar(d.getDate())+" "+MONTHS_AR[d.getMonth()]+" "+ar(d.getFullYear()); }
    return {now:SEASONS[cur.i][0], from:fmt(cur.d), to:fmt(end), next:SEASONS[nxt.i][0], nextStart:fmt(nxt.d)};
  }
  window.__seasonInfo=seasonInfo;
  function paintSeason(){ if(!seEl) return; var i=seasonInfo(); if(!i) return; seEl.textContent=i.now; }
  paintSeason();
  window.__hdrSeason=paintSeason;
})();

;

/* ---------- إعدادات الموقع: درج بينزل من فوق، ٣ أقسام ---------- */
(function(){
  var drawer=document.getElementById("setDrawer"), scrim=document.getElementById("setScrim");
  if(!drawer) return;
  var C=window.AQ_CITIES||[];
  var CN={"Egypt":"مصر","Saudi Arabia":"السعودية","United Arab Emirates":"الإمارات","Qatar":"قطر",
          "Kuwait":"الكويت","Jordan":"الأردن","Lebanon":"لبنان","Turkey":"تركيا",
          "United Kingdom":"بريطانيا","France":"فرنسا","United States":"أمريكا"};
  var selC=document.getElementById("setCountry"), selT=document.getElementById("setCity");
  var nowEl=document.getElementById("setNow"), cov=document.getElementById("setCoverage");
  var langBtn=document.getElementById("setLang"), adhanGo=document.getElementById("setAdhanGo");
  function lang(){ try{ return localStorage.getItem("aq_lang")==="en"?"en":"ar"; }catch(e){ return "ar"; } }
  function curIdx(){
    var man=false; try{ man=localStorage.getItem("aq_city_manual")==="1"; }catch(e){}
    var i=0; try{ i=parseInt(localStorage.getItem("aq_city")||"0",10)||0; }catch(e){}
    if(!man) i=0;
    return (i>=0&&i<C.length)?i:0;
  }
  function countries(){
    var seen=[],out=[];
    C.forEach(function(c){ if(seen.indexOf(c.country)<0){ seen.push(c.country); out.push(c.country); } });
    return out;
  }
  function fillCountries(){
    if(!selC) return;
    selC.innerHTML=countries().map(function(cn){
      return '<option value="'+cn+'">'+(CN[cn]||cn)+'</option>';
    }).join("");
  }
  function fillCities(country, pick){
    if(!selT) return;
    var rows=[];
    C.forEach(function(c,i){ if(c.country===country) rows.push({i:i,c:c}); });
    selT.innerHTML=rows.map(function(r){
      return '<option value="'+r.i+'">'+(lang()==="en"?r.c.en:r.c.ar)+'</option>';
    }).join("");
    var want=pick;
    if(want==null){ var ci=curIdx(); if(C[ci]&&C[ci].country===country) want=ci; }
    if(want!=null && selT.querySelector('option[value="'+want+'"]')) selT.value=String(want);
    if(!selT.value && rows.length) selT.value=String(rows[0].i);
  }
  function paintNow(){
    var c=C[curIdx()];
    if(nowEl&&c) nowEl.textContent=(lang()==="en"?c.en:c.ar)+" — "+(CN[c.country]||c.country);
    if(cov){
      cov.textContent=(c&&c.country==="Egypt")
        ? "الطقس ومواعيد الصلاة بيتغيروا مع المدينة. الذهب والبنزين والإجازات الرسمية والماتشات كلها لمصر."
        : "الطقس ومواعيد الصلاة بيتغيروا مع المدينة. الذهب والبنزين والإجازات الرسمية والماتشات — البيانات متاحة لمصر بس دلوقتي.";
    }
  }
  function setTab(name){
    Array.prototype.forEach.call(drawer.querySelectorAll(".settab"),function(b){
      b.setAttribute("aria-selected", b.getAttribute("data-set")===name?"true":"false");
    });
    Array.prototype.forEach.call(drawer.querySelectorAll(".setpane"),function(p){
      if(p.getAttribute("data-setp")===name) p.removeAttribute("hidden"); else p.setAttribute("hidden","");
    });
    if(name==="place"){
      var c=C[curIdx()];
      if(c&&selC){ selC.value=c.country; fillCities(c.country, curIdx()); }
      paintNow();
    }
  }
  /* تابات الإعدادات مكانش عليها أي handler — عشان كده «عام» و«إعدادات الأذان» مكانوش بيتفتحوا */
  Array.prototype.forEach.call(drawer.querySelectorAll(".settab"),function(b){
    b.onclick=function(){ setTab(b.getAttribute("data-set")); };
  });
  function open(section){
    if(langBtn) langBtn.textContent=(lang()==="en"?"العربية":"English");
    fillCountries();
    var c=C[curIdx()]; if(c&&selC) selC.value=c.country;
    if(c) fillCities(c.country, curIdx());
    paintNow();
    setTab(section||"general");
    /* لو الإعدادات اتفتحت من جوه شيت الأدوات: اقفل الشيت الأول */
    try{ var _ap=document.getElementById("appsSheet"); if(_ap && !_ap.hidden){ _ap.hidden=true; var _ab=document.getElementById("hdrApps"); if(_ab) _ab.setAttribute("aria-expanded","false"); } }catch(_e){}
    drawer.hidden=false; if(scrim) scrim.hidden=false;
    requestAnimationFrame(function(){ drawer.classList.add("open"); });
  }
  function close(){
    drawer.classList.remove("open");
    setTimeout(function(){ drawer.hidden=true; if(scrim) scrim.hidden=true; },230);
  }
  if(selC) selC.addEventListener("change",function(){ fillCities(selC.value,null); paintNow(); });
  if(selT) selT.addEventListener("change",function(){
    try{ localStorage.setItem("aq_city",selT.value); localStorage.setItem("aq_city_manual","1"); }catch(e){}
    paintNow();
    try{ window.dispatchEvent(new CustomEvent("aq-city")); }catch(e){}
  });
  if(langBtn) langBtn.addEventListener("click",function(){
    var to=(lang()==="en"?"ar":"en");
    try{ localStorage.setItem("aq_lang",to); }catch(e){}
    if(window.__setLang){ try{ window.__setLang(to); }catch(e){} }   /* التحويل في نفس اللحظة */
    langBtn.textContent=(to==="en"?"العربية":"English");
    try{ window.dispatchEvent(new CustomEvent("aq-lang")); }catch(e){}
    paintNow(); if(selT) fillCities(selC?selC.value:C[curIdx()].country, curIdx());
  });
  if(adhanGo) adhanGo.addEventListener("click",function(){
    close();
    var t=document.querySelector('.tab[data-tab="adhan"]'); if(t){ t.click(); try{ t.scrollIntoView({block:"nearest",inline:"center"}); }catch(e){} }
  });
  var cl=document.getElementById("setClose"); if(cl) cl.addEventListener("click",close);
  if(scrim) scrim.addEventListener("click",close);
  document.addEventListener("keydown",function(e){ if(e.key==="Escape"&&!drawer.hidden) close(); });
  window.addEventListener("aq-set-open",function(e){ open(e&&e.detail&&e.detail.section); });
  window.addEventListener("aq-city",function(){ paintNow(); });
  window.addEventListener("aq-lang",function(){ paintNow(); });
  var hb=document.getElementById("pbCity"); if(hb) hb.addEventListener("click",function(){ open("place"); });
})();

;

/* ---------- إسلامي: تنقّل هرمي — القرآن يفتح مستوى تاني ---------- */
(function(){
  var row=document.getElementById("islQuranRow");
  var sect=document.getElementById("islSectionsRow");
  if(!row||!sect) return;
  function lvl2(){
    row.hidden=false;
    try{ row.scrollIntoView({block:"nearest"}); }catch(e){}
  }
  var n=0, iv=setInterval(function(){
    var S=window.ISL_SECTIONS||[];
    for(var i=0;i<S.length;i++){ if(S[i].k==="quran"){ S[i].go=lvl2; clearInterval(iv); return; } }
    if(++n>60) clearInterval(iv);
  },250);
  /* أي قسم تاني → اقفل المستوى التاني */
  sect.addEventListener("click",function(e){
    var b=e.target&&e.target.closest?e.target.closest("button[data-isl]"):null;
    if(b && b.getAttribute("data-isl")!=="quran") row.hidden=true;
  },true);
  document.addEventListener("click",function(e){
    var b=e.target&&e.target.closest?e.target.closest(".qr-tab"):null;
    if(b){ try{ document.documentElement.removeAttribute("data-tf"); }catch(e){} var r3=document.getElementById("quranReader"); if(r3) r3.style.display=""; }
  },true);
  function goQ(mode){
    var t=document.querySelector('.tab[data-tab="quran"]');
    if(!t) return;
    t.click();
    setTimeout(function(){
      if(mode==="tafsir"){
        var j=document.querySelector('.qr-jb[data-jump="tafsirSec"]');
        if(j){ j.click(); }
        var s2=document.getElementById("tafsirSec");
        if(s2){
          s2.hidden=false;
          try{ document.documentElement.setAttribute("data-tf","1"); }catch(e){}
          var rd=document.getElementById("quranReader");
          if(rd) rd.style.display="none";
          var bk=document.getElementById("tfBack");
          if(!bk){
            bk=document.createElement("button");
            bk.id="tfBack"; bk.type="button"; bk.className="qr-btn";
            bk.textContent="‹ رجوع للمصحف";
            bk.style.cssText="margin:0 0 8px;min-height:40px";
            bk.onclick=function(){
              try{ document.documentElement.removeAttribute("data-tf"); }catch(e){}
              var r2=document.getElementById("quranReader"); if(r2) r2.style.display="";
              var s3=document.getElementById("tafsirSec"); if(s3) s3.hidden=true;
              var jj=document.querySelector('.qr-jb[data-jump="mushafSec"]'); if(jj) try{ jj.click(); }catch(e){}
              try{ window.scrollTo(0,0); }catch(e){}
            };
            s2.insertBefore(bk, s2.firstChild);
          }
          try{ window.scrollTo(0,0); }catch(e){}
          try{ s2.scrollIntoView({block:"start"}); }catch(e){}
          if(window.__tfPaint) try{ window.__tfPaint(); }catch(e){}
        }
        return;
      }
      var b=document.querySelector('.qr-tab[data-m="'+mode+'"]');
      if(b) b.click();
    },380);
  }
  Array.prototype.forEach.call(row.querySelectorAll("[data-qm]"),function(b){
    b.addEventListener("click",function(){ goQ(b.getAttribute("data-qm")); });
  });
})();

;

(function(){
  function init(){
    if(window.__adSecF) return;
    var secs=document.querySelectorAll("section.ad-sec[data-sec]");
    if(!secs.length) return;
    var wrap=secs[0].parentNode;
    window.__adSecF=true;
    var bar=document.createElement("div");
    bar.id="adSecBar"; bar.className="ad-secbar"; bar.setAttribute("role","tablist");
    bar.style.cssText="display:flex;gap:6px;overflow-x:auto;padding:6px 2px;margin:0 0 8px";
    function show(key){
      var n=0;
      [].forEach.call(secs,function(sec){
        var on=(key==="all")||(sec.getAttribute("data-sec")===key);
        sec.hidden=!on;
        if(on) n+=sec.querySelectorAll(".ad-item").length;
      });
      [].forEach.call(bar.children,function(b){ b.classList.toggle("on",b.getAttribute("data-sec")===key); b.setAttribute("aria-selected",b.getAttribute("data-sec")===key?"true":"false"); });
      var m=document.getElementById("adSecCount");
      var nm="كل الأقسام";
      if(key!=="all"){
        var cb=null;
        [].forEach.call(bar.children,function(b2){ if(b2.getAttribute("data-sec")===key) cb=b2; });
        if(cb){ nm=String(cb.textContent||"").split("—")[0].replace(/\s*\([^)]*\)\s*$/,"").trim() || key.replace(/_/g," "); }
        else nm=key.replace(/_/g," ");
      }
      if(m) m.textContent=nm+" · "+String(n).replace(/[0-9]/g,function(x){return "٠١٢٣٤٥٦٧٨٩"[+x];})+" ذكر";
    }
    function mk(key,label,n){
      var b=document.createElement("button"); b.type="button"; b.className="chip"; b.setAttribute("role","tab");
      b.setAttribute("data-sec",key); b.style.whiteSpace="nowrap";
      b.textContent=label+(n!=null?(" ("+String(n).replace(/[0-9]/g,function(d){return "٠١٢٣٤٥٦٧٨٩"[+d];})+")"):"");   /* عربي من أول frame — بدون ar() */
      b.onclick=function(){ show(key); };
      bar.appendChild(b); return b;
    }
    var allN=0;
    [].forEach.call(secs,function(sec){ allN+=sec.querySelectorAll(".ad-item").length; });
    mk("all","كل الأقسام",allN);
    [].forEach.call(secs,function(sec){
      var key=sec.getAttribute("data-sec");
      var h=sec.querySelector("h4, .ad-h, .adsec-h, h3, h2, strong, b");
      var LBL={morning:"أذكار الصباح",evening:"أذكار المساء",sleep:"أذكار النوم",waking:"أذكار الاستيقاظ",after_prayer:"أذكار بعد الصلاة",general:"أذكار عامة",prayer:"أذكار الصلاة",wudu:"أذكار الوضوء",home:"أذكار البيت",travel:"أذكار السفر",food:"أذكار الطعام",illness:"أذكار المرض",hajj:"أذكار الحج",rain:"دعاء المطر",night:"أذكار الليل"};
      var label=h?h.textContent.trim():(LBL[key]||sec.getAttribute("data-name")||key.replace(/_/g," "));
      var n=sec.querySelectorAll(".ad-item").length;
      mk(key,label,n);
      if(h){ h.style.cursor="pointer"; h.title="اضغط لعرض القسم ده بس"; h.onclick=function(){ show(key); try{ sec.scrollIntoView({block:"start"}); }catch(e){} }; }
    });
    var cnt=document.createElement("div"); cnt.id="adSecCount";
    cnt.style.cssText="font-size:.78rem;font-weight:800;color:var(--muted);margin:0 0 6px";
    wrap.insertBefore(cnt, wrap.firstChild);
    wrap.insertBefore(bar, cnt);
    show("all");
  }
  document.addEventListener("click",function(){ setTimeout(init,300); },true);
  setInterval(init,1500);
})();
