/* ===== inline block 1 ===== */
/* دمج الطلبات المتزامنة لنفس الرابط: كان offers/index.json بيتطلب ٥ مرات
   وcounts.json ٣ مرات في نفس اللحظة. مفيش كاش — بس الطلب الواحد بيتشارك. */
(function(){
  try{
    var _f=window.fetch;
    if(!_f||_f.__dedupe) return;
    var inflight={}, TTL={};
    window.fetch=function(input,init){
      var u=(typeof input==="string")?input:(input&&input.url);
      var m=(init&&init.method)||"GET";
      if(!u||m.toUpperCase()!=="GET") return _f.apply(this,arguments);
      var key=u.replace(/([?&])(cb|r|_)=[^&]*/g,"").replace(/[?&]$/,"");
      if(inflight[key]) return inflight[key].then(function(r){ return r.clone(); });
      /* كاش قصير (١٥ ثانية) للملفات الصغيرة المتكررة: gold counts currencies fx version gov-services gov-housing quran-reciters offers/index */
      var _cacheable=/(gold|counts|currencies|fx|version|gov-services|gov-housing|quran-reciters)\.json|offers\/index\.json/.test(key);
      if(_cacheable && TTL[key] && (Date.now()-TTL[key].t)<15000) return Promise.resolve(TTL[key].r.clone());
      var pr=_f.apply(this,arguments);
      inflight[key]=pr;
      pr.then(function(resp){
        delete inflight[key];
        try{ if(_cacheable && resp && resp.ok){ TTL[key]={t:Date.now(),r:resp.clone()}; } }catch(e){}
      },function(){ delete inflight[key]; });
      return pr;
    };
    window.fetch.__dedupe=1;
  }catch(e){}
})();

/* ===== inline block 2 ===== */
window.fixName=window.fixName||function(v){return String(v==null?"":v).replace(/_+/g," ").replace(/\s+/g," ").replace(/الولايات/g,"الولايات").replace(/انشاء الله/g,"إن شاء الله").replace(/الاسبوع/g,"الأسبوع").trim();};window.__isEn=window.__isEn||function(){try{return (localStorage.getItem("aq_lang")||"ar")==="en";}catch(e){return false;}};window.L=window.L||function(){try{return (localStorage.getItem("aq_lang")==="en")?"en":"ar";}catch(e){return "ar";}};
/* اللغة تتقرا وتتطبق قبل أول رسم: ?lang=en أو الاختيار المحفوظ */
try{
  var _q=(location.search.match(/[?&]lang=(en|ar)\b/)||[])[1];
  if(_q){ try{ localStorage.setItem("aq_lang",_q); }catch(e){} }
  var _lg=(function(){ try{ return localStorage.getItem("aq_lang")==="en"?"en":"ar"; }catch(e){ return "ar"; } })();
  if(_lg==="en"){ document.documentElement.setAttribute("lang","en"); document.documentElement.setAttribute("dir","ltr"); }
}catch(e){}

/* ===== inline block 3 ===== */
(function(){try{
  var t=localStorage.getItem("aq_theme")||"auto";
  var d=t==="dark"||(t==="auto"&&window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches);
  if(d) document.documentElement.setAttribute("data-theme","dark");
  try{ if(!location.hash) document.documentElement.setAttribute("data-home","1"); }catch(e){}
}catch(e){}})();

/* ===== inline block 4 ===== */
(function(){try{/* 2026-12-29: ?embed=1 — مفيش تحويل الجذر جوه إطار */if(new URLSearchParams(location.search).has("embed"))return;if(window.top!==window.self&&window.top.location.host!==window.location.host){window.top.location=window.location.href;}}catch(e){try{window.top.location=window.location.href;}catch(_){}}})();

/* ===== inline block 5 ===== */
/* حماية: أي طلب ما يعلّقش الصفحة أكتر من ١٥ ثانية */(function(){var of=window.fetch;if(!of)return;window.fetch=function(u,o){o=o||{};try{if(!o.signal&&typeof AbortController!=="undefined"){var c=new AbortController();o.signal=c.signal;setTimeout(function(){try{c.abort();}catch(e){}},15000);}}catch(e){}return of.call(this,u,o);};})();

/* ===== inline block 6 ===== */
/* تحميل عند الطلب: الملابس والتبرعات مش في المسار الحرج — بيتحمّلوا لما القسم يتفتح */
(function(){
  var MAP={fashion:'clothes-catalog.js',clothes:'clothes-catalog.js',donations:'donations.js'}, done={};
  var MULTI={};
  /* ملفات بتبني بنية أقسام كاملة (tv/quran-reader/adhkar) — تتحمّل بعد load، مش على تفاعل */
  var AFTERLOAD=['tv.js','quran-reader.js','adhkar.js','donations.js'];
  function one(f){
    if(done[f]) return; done[f]=1;
    var s=document.createElement('script'); s.defer=true;
    s.src=f+'?v='+encodeURIComponent(window.BUILD||'1');
    document.head.appendChild(s);
  }
  function load(k){ (MULTI[k]||(MAP[k]?[MAP[k]]:[])).forEach(one); }
  document.addEventListener('click',function(e){
    var t=e.target&&e.target.closest?e.target.closest('[data-tab]'):null;
    if(t) load(t.getAttribute('data-tab'));
  },true);
  /* أي فتح للتاب من غير كليك (hash، goTab، زر خارجي) لازم يحمّل السكربت كمان */
  function fromHash(){ var h=(location.hash||'').replace('#',''); if(h) load(h); }
  window.addEventListener('hashchange',fromHash);
  document.addEventListener('DOMContentLoaded',fromHash);
  setTimeout(fromHash,60);
  (function hook(){
    if(window.goTab && !window.goTab.__lz){ var g=window.goTab; var w=function(n){ try{ load(n); }catch(e){} return g.apply(this,arguments); }; w.__lz=1; window.goTab=w; return; }
    setTimeout(hook,120);
  })();
  function afterLoad(){
    AFTERLOAD.forEach(one);
  }
  if(document.readyState==='complete') setTimeout(afterLoad,0);
  else window.addEventListener('load',afterLoad);
  window.__lazyLoad=load;
})();

/* ===== inline block 7 ===== */
/* 2026-12-28: تأجيل المؤقتات غير الحرجة — ممنوع تشغيل حلقة قبل التفاعل */
  function __idle(fn,t){ try{ if(window.requestIdleCallback) requestIdleCallback(fn,{timeout:t||3000}); else setTimeout(fn,t||1500); }catch(e){ setTimeout(fn,t||1500); } }
performance.mark("iblk1_s");
(function(){
  var BUILD = (function(){ return document.documentElement.getAttribute("data-build")||""; })();
  function norm(s){ return String(s||"").toLowerCase().replace(/[\u064B-\u065F\u0670]/g,"").replace(/[\u0623\u0625\u0622]/g,"ا").replace(/\u0649/g,"ي").replace(/\u0629/g,"ه").replace(/\s+/g," ").trim(); }
  function fmt(x){ try{ if(window.__isEn&&window.__isEn()) return Number(x).toLocaleString("en-US"); return Number(x).toLocaleString("ar-EG"); }catch(e){ return String(x); } }
  (function(){ var ARD="٠١٢٣٤٥٦٧٨٩"; function toAscii(t){ return String(t).replace(/[٠-٩]/g,function(d){ return String(ARD.indexOf(d)); }); }
    ["build","hits"].forEach(function(id){ var el=document.getElementById(id); if(!el) return;
      el.setAttribute("dir","ltr"); el.setAttribute("data-num","1"); el.style.direction="ltr"; el.style.unicodeBidi="isolate";
      var fix=function(){ var t=el.textContent||""; var a2=toAscii(t); if(a2!==t) el.textContent=a2; };
      try{ new MutationObserver(fix).observe(el,{childList:true,characterData:true,subtree:true}); }catch(e){}
      setTimeout(fix,600); setTimeout(fix,1800); setTimeout(fix,4000);
    }); })();
  var b=document.getElementById("ofiltersBtn"), p=document.getElementById("panel-offers");
  if(b&&p){ b.addEventListener("click",function(){ var open=p.classList.toggle("ofull"); b.textContent=open?"أقل فلاتر ▴":"كل الفلاتر ▾"; }); }

  function arNum(x,dec){
    var n=Number(x); if(!isFinite(n)) return "—";
    /* الوضع الإنجليزي: أرقام لاتينية بفواصل en-US (1,234.56) — مش ٬/٫ */
    if(window.__isEn && window.__isEn()){
      try{ return n.toLocaleString("en-US",{minimumFractionDigits:(dec===undefined?2:dec),maximumFractionDigits:(dec===undefined?2:dec)}); }catch(e){}
    }
    var f=n.toFixed(dec===undefined?2:dec).split(".");
    if(f[0].length>3){ var _s=f[0], _o="", _c=0; for(var _i=_s.length-1;_i>=0;_i--){ _o=_s.charAt(_i)+_o; _c++; if(_c%3===0&&_i>0) _o="٬"+_o; } f[0]=_o; }
    var out=f.join("٫");
    return out.replace(/[0-9]/g,function(d){ return "٠١٢٣٤٥٦٧٨٩"[+d]; });
  }
  function parseNum(v){
    var m={"٠":"0","١":"1","٢":"2","٣":"3","٤":"4","٥":"5","٦":"6","٧":"7","٨":"8","٩":"9","٫":".","٬":"","،":""};
    var t=String(v||"").replace(/[٠-٩٫٬،]/g,function(c){ return m[c]!==undefined?m[c]:c; }).replace(/[^0-9.]/g,"");
    var n=parseFloat(t); return isFinite(n)?n:null;
  }

  function initTicker(){
    var bar=document.getElementById("tickerBar"), tr=document.getElementById("tickerTrack");
    if(!bar||!tr) return;
    function paintItems(items){
      /* نبني في fragment الأول — لو أي عنصر بايظ الشريط مايفضلش فاضي */
      try{
        var frag=document.createDocumentFragment(), twice=items.concat(items), ok=0;
        twice.forEach(function(it,i){
          if(!it) return;
          if(i){ var d=document.createElement("span"); d.className="tdot"; d.textContent="•"; frag.appendChild(d); }
          var a=document.createElement("a"); a.href=it.url||"#"; a.target="_blank"; a.rel="noopener nofollow"; a.textContent=fixName(it.text);
          frag.appendChild(a); ok++;
        });
        if(!ok) return;
        tr.innerHTML=""; tr.appendChild(frag); bar.hidden=false;
      }catch(e){}
    }
    var LASTKEY="";
    function keyOf(items){ return JSON.stringify(items.map(function(x){ return [x.kind,x.text,x.url]; })); }
    function pull(first){
      return fetch("ticker.json?t="+Date.now(),{cache:"no-store"}).then(function(r){ return r.ok? r.json():null; }).then(function(j){
        var items=(j&&j.items)||[];
        /* استبعاد أخبار اللايف ستايل/الترفيه/المشاهير — الشريط يفضل أخبار جدية (سياسة/اقتصاد/صحة/عقارات/ذهب/رياضة/طقس) */
        try{
          var NOGO=/(مطبخ|وصف[ةه]|فنان|فنانة|ممثل|ممثلة|مسلسل|حفل|زفاف|موض[ةه]|برجك|طالع|مشاهير|أزياء|recipe|kitchen|celebrity|celebrities|fashion|horoscope)/i;
          items=items.filter(function(it){ var t=String((it&&(it.title||it.t))||""); return !NOGO.test(t); });
        }catch(e){}
        if(!items.length){ if(first && !tr.children.length) bar.hidden=true; return; }   /* فاضي؟ نسيب اللي عندنا زي ما هو — والشريط مايتخفيش لو فيه محتوى */
        var k=keyOf(items);
        if(k===LASTKEY) return;                                    /* مفيش جديد؟ مفيش أي تغيير على الشاشة */
        LASTKEY=k;
        var vw0=bar.querySelector(".tview"), keep=vw0?vw0.scrollLeft:0;
        paintItems(items);
        if(vw0){ try{ vw0.scrollLeft=keep; }catch(e){} }
      }).catch(function(){});
    }
    pull(true);
      /* أمان: لو الشريط فضل فاضي بعد التحميل، نعيد الرسم من ticker.json (مش يتخفي أبدًا وفيه عناصر) */
      [2500,6000,12000].forEach(function(ms){ setTimeout(function(){ if(!tr.children.length){ LASTKEY=""; pull(true); } }, ms); });
      var prev=document.getElementById("tPrev"), next=document.getElementById("tNext"), sp=document.getElementById("tSpeed");
      var SPEEDS=(window.__isEn())?["1×","2×","0.5×"]:["عادي","سريع","بطيء"], CLS=["","fast","slow"];
      var si=parseInt(localStorage.getItem("aq_tick_speed")||"0",10)||0;
      var LVL=[["عادي","Normal"],["سريع","Fast"],["بطيء","Slow"]];
      function applySpeed(){ bar.classList.remove("fast","slow"); if(CLS[si]) bar.classList.add(CLS[si]);
        if(sp){ sp.setAttribute("data-lv",String(si));
          var _n=(window.__isEn&&window.__isEn())?LVL[si][1]:LVL[si][0];
          var _t=((window.__isEn&&window.__isEn())?"Ticker speed: ":"سرعة الشريط: ")+_n;
          sp.setAttribute("aria-label",_t); sp.setAttribute("title",_t); }
      }
      applySpeed();
      sp.addEventListener("click",function(){ si=(si+1)%3; localStorage.setItem("aq_tick_speed",String(si)); applySpeed(); });
      function nudge(dir){
        var view=bar.querySelector(".tview"); if(!view) return;
        bar.classList.add("paused");
        var step=Math.max(120,Math.round(view.clientWidth*0.6));
        view.scrollBy({left:dir*step,behavior:"smooth"});
        clearTimeout(nudge._h); nudge._h=setTimeout(function(){ bar.classList.remove("paused"); },2500);
      }
      if(prev) prev.addEventListener("click",function(){ nudge(1); });
      if(next) next.addEventListener("click",function(){ nudge(-1); });
      setInterval(function(){ pull(false); },600000);
      var vw=bar.querySelector(".tview");
      if(vw){
        var sx=0;
        vw.addEventListener("touchstart",function(e){ sx=e.touches[0].clientX; bar.classList.add("paused"); },{passive:true});
        vw.addEventListener("touchend",function(e){ var dx=e.changedTouches[0].clientX-sx; if(Math.abs(dx)>30){ nudge(dx>0?-1:1); } else { bar.classList.remove("paused"); } },{passive:true});
      }
  }
  __idle(function(){ initTicker(); },3000); /* مؤجّل: التيكر مش لازم قبل التفاعل */   /* مؤقّت عادي: requestIdleCallback مابيشتغلش في التاب في الخلفية */
  setTimeout(function(){ var tr0=document.getElementById("tickerTrack"), b0=document.getElementById("tickerBar"); if(b0 && tr0 && tr0.children.length) b0.hidden=false; },1500);

  function sparkline(vals){
    if(!vals||!vals.length||vals.every(function(v){return !v;})) return "";
    var w=46,h=18,max=Math.max.apply(null,vals)||1,step=w/Math.max(1,vals.length-1);
    var pts=vals.map(function(v,i){ return (i*step).toFixed(1)+","+(h-(v/max)*(h-2)-1).toFixed(1); }).join(" ");
    return '<svg viewBox="0 0 '+w+' '+h+'" preserveAspectRatio="none"><polyline fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" points="'+pts+'"/></svg>';
  }
  var WALL_KEYS=["islamic", "used", "radio", "tv", "hajj", "fav", "apts", "jobs", "govjobs", "news", "offers", "clothes", "jewel", "shoes", "cmp", "fx", "gold", "housing", "courses", "govsvc", "health", "med", "initiatives", "nafsi", "donations"]; /* «مستعمل» مش هنا: التاب مخفي ومفيش ولا طلب في used-queue — كارت من غير رقم أسوأ من كارت مش موجود */
  var WALL_ICONS={med:'<svg class="sico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="12" rx="3"/><path d="M12 8v12"/><path d="M8 5h8"/></svg>',tv:'<svg class="sico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="18" height="12" rx="2"/><path d="M8 3l4 4 4-4"/></svg>',nafsi:'<svg class="sico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.5 3-6 7-6s7 2.5 7 6"/></svg>',islamic:'<svg class="sico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16v14H4z"/><path d="M8 6V4h8v2M9 10h6M9 14h6"/></svg>',radio:'<svg class="sico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M5.6 5.6a9 9 0 000 12.8M18.4 5.6a9 9 0 010 12.8M8.5 8.5a5 5 0 000 7M15.5 8.5a5 5 0 010 7"/></svg>',hajj:'<svg class="sico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 4v5c0 4-3 7-7 9-4-2-7-5-7-9V7z"/><path d="M12 8v5"/></svg>',fav:'<svg class="sico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.5-7-9a4 4 0 017-2 4 4 0 017 2c0 4.5-7 9-7 9z"/><path d="M12 9v0"/></svg>',apts:'<svg class="sico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 6v11H4V9z"/><path d="M9 20v-6h6v6"/></svg>',jobs:'<svg class="sico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2"/></svg>',govjobs:'<svg class="sico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 21h18M5 21V10l7-5 7 5v11"/><path d="M9 21v-6h6v6"/></svg>',news:'<svg class="sico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9h6M7 13h6M7 17h4"/></svg>',offers:'<svg class="sico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8h12l1 12H5z"/><path d="M9 8V6a3 3 0 016 0v2"/></svg>',clothes:'<svg class="sico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 4l4 2 4-2 4 4-3 3v9H7v-9L4 8z"/></svg>',jewel:'<svg class="sico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4h12l3 6-9 10L3 10z"/><path d="M3 10h18"/></svg>',shoes:'<svg class="sico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 17h18v-3c-4 0-6-4-10-4H3z"/><path d="M3 17v2h18v-2"/></svg>',cmp:'<svg class="sico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18M5 8l-3 6h6zM19 8l-3 6h6z"/></svg>',fx:'<svg class="sico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="9" r="5"/><circle cx="15" cy="15" r="5"/></svg>',gold:'<svg class="sico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="14" width="7" height="6"/><rect x="12" y="14" width="7" height="6"/><rect x="7" y="8" width="7" height="6"/></svg>',housing:'<svg class="sico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 21V9l8-5 8 5v12"/><path d="M9 21v-5h6v5"/></svg>',courses:'<svg class="sico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h7a3 3 0 013 3v11a3 3 0 00-3-3H4z"/><path d="M20 5h-7a3 3 0 00-3 3v11a3 3 0 013-3h7z"/></svg>',used:'<svg class="sico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12l9-9 9 9-9 9z"/><circle cx="12" cy="12" r="2"/></svg>',govsvc:'<svg class="sico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',health:'<svg class="sico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.5-7-9a4 4 0 017-2 4 4 0 017 2c0 4.5-7 9-7 9z"/></svg>',initiatives:'<svg class="sico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.5 5 5.5.8-4 4 1 5.5-5-2.7-5 2.7 1-5.5-4-4 5.5-.8z"/></svg>'};
  var WALL_GRAD=["linear-gradient(150deg,#0f766e,#134e4a)","linear-gradient(150deg,#155e75,#0c4a6e)","linear-gradient(150deg,#7c2d12,#431407)","linear-gradient(150deg,#4c1d95,#2e1065)","linear-gradient(150deg,#166534,#052e16)","linear-gradient(150deg,#9d174d,#500724)","linear-gradient(150deg,#b45309,#451a03)","linear-gradient(150deg,#1e40af,#172554)","linear-gradient(150deg,#3f6212,#1a2e05)","linear-gradient(150deg,#0e7490,#083344)","linear-gradient(150deg,#6d28d9,#3b0764)","linear-gradient(150deg,#be123c,#4c0519)","linear-gradient(150deg,#047857,#022c22)","linear-gradient(150deg,#a16207,#422006)","linear-gradient(150deg,#1d4ed8,#1e1b4b)","linear-gradient(150deg,#0f766e,#0b3b39)","linear-gradient(150deg,#7e22ce,#2e1065)","linear-gradient(150deg,#b91c1c,#450a0a)","linear-gradient(150deg,#15803d,#052e16)","linear-gradient(150deg,#0369a1,#082f49)","linear-gradient(150deg,#c2410c,#431407)"];
  var WALL_PHOTO={"apts":"img/sections/apts.webp","offers":"img/sections/offers.webp","jewel":"img/sections/jewel.webp","shoes":"img/sections/shoes.webp"};
  var WALL_NAME_FALLBACK={tv:'القنوات',nafsi:'نفسي'};
  function wallTabName(key){
    var t=document.querySelector('.tab[data-tab="'+key+'"]')||document.querySelector('.tabs .tab[data-tab="'+key+'"]');
    if(!t) return WALL_NAME_FALLBACK[key]||key;
    var c=t.cloneNode(true), n=c.querySelector(".cnt"); if(n) n.parentNode.removeChild(n);
    var s=(c.textContent||"").replace(/\s+/g," ").trim();
    try{ if(window.__isEn&&window.__isEn()&&window.__tr){ var tr=window.__tr(s); if(tr&&tr!==s) s=tr; } }catch(e){}
    return s||key;
  }
  window.__wallRelabel=function(){
    var host=document.getElementById("swall"); if(!host) return;
    [].slice.call(host.querySelectorAll(".stile[data-skey]")).forEach(function(a){
      var k=a.getAttribute("data-skey"); var nm=a.querySelector(".snm"); if(!nm) return;
      var v=wallTabName(k); if(v && nm.textContent!==v) nm.textContent=v;
    });
  };
  function wallGo(ev,key){
    if(key==='fashion') key='clothes';   /* تاب واحد للملابس (data-tab=clothes) — البانل panel-fashion بيفتح من __tabGo */
    var t=document.querySelector('.tab[data-tab="'+key+'"]');
    if(t){ ev.preventDefault(); document.documentElement.removeAttribute("data-home"); document.body.classList.remove("wallmode"); t.click();
      /* التاب اللي بيتعمل من سكربت خارجي (زي التلفزيون) مش بيحدّث الهاش — نظبطه هنا */
      try{ if(location.hash!=='#'+key) history.replaceState(null,'','#'+key); }catch(e){} }
    else {
      /* التاب لسه مااتعملش (سكربت بيتحمّل / الصفحة لسه بتحمّل) — نستنى ونضغط أول ما يظهر بدل ما الضغطة تضيع */
      ev.preventDefault();
      var _tries=0, _wait=setInterval(function(){
        _tries++;
        var tt=document.querySelector('.tab[data-tab="'+key+'"]');
        if(tt){ clearInterval(_wait); document.documentElement.removeAttribute("data-home"); document.body.classList.remove("wallmode"); tt.click(); try{ if(location.hash!=='#'+key) history.replaceState(null,'','#'+key); }catch(e){} }
        else if(_tries>100){ clearInterval(_wait); }
      },100);
    }
  }
  function wallPhoto(a,src){
    if(!src) return;
    var im=document.createElement("img");
    im.alt=""; im.loading="lazy"; im.referrerPolicy="no-referrer";
    /* أبعاد صريحة: بدونها الصور كانت بتغيّر مقاس البلاطة بعد الرسم (إزاحات #swall) */
    im.width=175; im.height=154; im.decoding="async";
    im.onerror=function(){ try{ a.classList.add("nop"); if(im.parentNode) im.parentNode.removeChild(im); }catch(e){} };
    im.onload=function(){ a.classList.remove("nop"); };
    /* absUrl may live in the other <script> block — local fallback keeps the wall photos loading */
    var absUrl=window.absUrl||function(u){ try{ u=String(u==null?"":u); if(/^(https?:)?\/\//i.test(u)||u.indexOf("data:")===0) return u; if(/^(img|images|ofimg|logos)\//.test(u)) return "https://ilaaltalathum.github.io/aqar-assets/"+u; return new URL(u, document.baseURI).href; }catch(e){ return u; } };
    im.src=encodeURI(absUrl(src));
    a.insertBefore(im,a.firstChild);
  }
  function wallBuild(){
    var host=document.getElementById("swall"); if(!host) return;
    /* 2026-12-28: لو البلاطات الساكنة موجودة نكمّلها بدل ما نمسحها — المسح كان بيشيل صورة الـLCP المحمّلة مسبقًا ويعيد بناء الحيط */
    var reuse = host.children.length === WALL_KEYS.length && host.querySelector('[data-skey]') !== null;
    if(!reuse) host.innerHTML="";
    WALL_KEYS.forEach(function(key){
      var a = reuse ? (host.querySelector('[data-skey="'+key+'"]') || document.createElement("a")) : document.createElement("a");
      if(!reuse){ a.className="stile nop"; a.href="#"+key; a.setAttribute("data-skey",key); }
      if(WALL_PHOTO[key] && !a.querySelector("img")) wallPhoto(a,WALL_PHOTO[key]);
      if(!WALL_PHOTO[key]){ try{ a.style.background=WALL_GRAD[WALL_KEYS.indexOf(key)%WALL_GRAD.length]; }catch(e){} }
      /* 2026-12-28: تعديل مش إضافة — كان بيضيف .sin/.snm/.scnt جديدة فوق الساكنة (٢ اسم و٢ عدّاد لكل بلاطة) */
      if(!WALL_PHOTO[key] && WALL_ICONS[key] && !a.querySelector(".sicow")){ var ic=document.createElement("span"); ic.className="sicow"; ic.innerHTML=WALL_ICONS[key]; a.appendChild(ic); }
      if(!a.querySelector(".sgrad")){ var g=document.createElement("div"); g.className="sgrad"; a.appendChild(g); }
      var inn=a.querySelector(".sin");
      if(!inn){ inn=document.createElement("div"); inn.className="sin"; a.appendChild(inn); }
      var nm=inn.querySelector(".snm");
      if(!nm){ nm=document.createElement("div"); nm.className="snm"; inn.appendChild(nm); }
      nm.textContent=wallTabName(key);
      var cn=inn.querySelector(".scnt");
      if(!cn){ cn=document.createElement("div"); cn.className="scnt"; inn.appendChild(cn); }
      cn.textContent=(key==="used"?"بحث":"\u2014");
      a.addEventListener("click",function(ev){ wallGo(ev,key); });
      host.appendChild(a);
    });
    host.hidden=false;
    try{ if(window.__syncWall) window.__syncWall(); }catch(e){}
  }
  function wallDecorate(tries){
    fetch("sections.json?t="+Date.now(),{cache:"no-store"}).then(function(r){ return r.ok? r.json():null; }).then(function(j){
      var secs=(j&&j.sections)||[]; if(!secs.length) throw new Error("no sections");
      var map={}; secs.forEach(function(sc){ map[sc.key]=sc; });
      [].slice.call(document.querySelectorAll("#swall .stile[data-skey]")).forEach(function(a){
        var k=a.getAttribute("data-skey"), sc=map[k];
        if(k==="fav"){ var _fc=a.querySelector(".scnt"); if(_fc && _fc.textContent.trim()==="\u2014"){ _fc.textContent=(window.__isEn())?"Empty":"فاضي"; } }
        if(!sc) return;
        if(sc.newest_img && !a.querySelector("img")){ wallPhoto(a,sc.newest_img); }
        var cn=a.querySelector(".scnt");
        if(cn && cn.textContent==="\u2014" && k==="fav" && !sc.count){ cn.textContent=(window.__isEn())?"Empty":"فاضي"; }
        if(cn && cn.textContent==="\u2014" && sc.count!=null && typeof sc.count==="number" && sc.count>0 && k!=="used"){
          try{ cn.textContent=fmt(sc.count); }catch(e){ cn.textContent=String(sc.count); }
        }
      });
      try{ if(window.__syncWall) window.__syncWall(); }catch(e){}
    }).catch(function(){ if(tries<5) setTimeout(function(){ wallDecorate(tries+1); },1500+tries*1500); });
  }
  function wallDonCount(){
    try{
      fetch('donations/meta.json?t='+Date.now(),{cache:'no-store'}).then(function(r){ return r.ok?r.json():null; }).then(function(j){
        if(!j||typeof j.count!=='number') return;
        var a=document.querySelector('#swall .stile[data-skey="donations"] .scnt');
        window.__DON_COUNT=j.count;
        if(a){ try{ a.textContent=fmt(j.count); }catch(e){ a.textContent=String(j.count); } }
        try{ if(window.__syncWall) window.__syncWall(); }catch(e){}
      }).catch(function(){});
    }catch(e){}
  }
  function initWall(){ wallBuild(); wallDecorate(0); wallDonCount(); }
  setTimeout(initWall,600);
  /* watchdog: the wall is built from the page's own tab list, so the page can never stay blank */
  [2000,5000,9000,15000].forEach(function(ms){
    setTimeout(function(){
      var h=document.getElementById("swall");
      if(h && !h.children.length){ try{ wallBuild(); }catch(e){} }
    },ms);
  });

  // header live chips: gold price + new-since-last-visit  (hdr v2: shared live state)
  (function(){
    var L=window.__AQ_LIVE=window.__AQ_LIVE||{gold:null,goldHref:"#gold",diff:null};
    function fire(){ try{ window.dispatchEvent(new Event("aq-live")); }catch(e){} }
    function asOfText(iso){
      try{
        var d=new Date(iso); if(isNaN(d)) return "";
        var hh=d.getHours(), mm=d.getMinutes(), sfx=(hh<12?"ص":"م"), h12=(hh%12)||12;
        return String(h12)+":"+(mm<10?"0":"")+mm+" "+sfx;
      }catch(e){ return ""; }
    }
    function pullGold(){
      return fetch("gold.json?t="+Date.now(),{cache:"no-store"}).then(function(r){return r.ok?r.json():null;}).then(function(j){
        if(!j) return;                              /* فشل: سيب آخر رقم صح مع وقته */
        var k=j.karat||{}, v=(k["21"]&&k["21"].sell)||j.k21||j.gold21;
        if(!v) return;
        L.gold=Number(v); L.goldHref=j.source_url||"#gold";
        var chip=document.getElementById("hGold"), af=chip?chip.querySelector(".asof"):null;
        if(af){ var t=asOfText(j.as_of); if(t) af.textContent=t; }
        fire();
      }).catch(function(){});
    }
    pullGold();
    setInterval(pullGold, 300000);   /* كل ٥ دقايق — من غير ريفريش ولا سكرول */
    try{
      var prev=parseInt(localStorage.getItem("aq_visit_count")||"0",10)||0;
      (window.__countsP=window.__countsP||fetch("counts.json?t="+Date.now(),{cache:"no-store"}).then(function(r){return r.ok?r.json():null;})).then(function(c){
        if(!c) return;
        var tot=(c.apts||0)+(c.offers||0)+(c.news||0)+(c.jewel||0)+(c.clothes||0);
        L.diff = prev? Math.max(0,tot-prev) : 0;
        localStorage.setItem("aq_visit_count",String(tot));
        fire();
      }).catch(function(){});
    }catch(e){}
  })();

  // custom intro player (progress + time) instead of native controls
  (function(){
    var a=document.getElementById("introAudio"), fill=document.getElementById("introFill"),
        tm=document.getElementById("introTime"), btn=document.getElementById("introBtn"), bar=document.getElementById("introBar");
    if(!a||!fill||!tm) return;
    function ar2(n){ var m=Math.floor(n/60), s=Math.floor(n%60); var t=(m)+":"+(s<10?"0":"")+s; return t.replace(/[0-9]/g,function(d){return "٠١٢٣٤٥٦٧٨٩"[+d];}); }
    a.addEventListener("timeupdate",function(){
      var d=a.duration||0; if(!d) return;
      fill.style.width=Math.round(a.currentTime/d*100)+"%";
      tm.textContent=ar2(a.currentTime)+" / "+ar2(d);
    });
    if(bar){ bar.addEventListener("click",function(ev){
      var r=bar.getBoundingClientRect(); var p=(ev.clientX-r.left)/r.width;
      if(p<0||p>1||!a.duration) return; a.currentTime=p*a.duration;
    }); }
    if(btn){ btn.addEventListener("click",function(){ if(a.paused){ a.play(); btn.textContent="إيقاف التعريف"; } else { a.pause(); btn.textContent="استمع للتعريف"; } }); }
    a.addEventListener("ended",function(){ if(btn) btn.textContent="استمع للتعريف"; });
  })();

  // generic per-tab search (delegated: works even if a panel re-renders)
  (function(){
    function nrm(v){ return String(v||"").toLowerCase().replace(/[\u064B-\u065F\u0670]/g,"").replace(/[\u0623\u0625\u0622]/g,"ا").replace(/\u0649/g,"ي").replace(/\u0629/g,"ه").replace(/\s+/g," ").trim(); }
    function bestHost(panel,panelId){
      var cands=[panel.querySelector(".grid"),panel.querySelector('[id$="Body"]'),document.getElementById(panelId),document.getElementById(panelId+"Body"),panel];
      var best=null,bn=-1;
      cands.forEach(function(c){ if(!c) return; var n=c.querySelectorAll("article.card").length; if(n>bn){ bn=n; best=c; } });
      return {host:best||panel,cards:bn};
    }
    var EMPTY_MSG={
      initiatives:"مفيش مبادرات مطابقة للفلتر ده — جرّب تشيل الفلتر أو تدوّر بكلمة تانية.",
      health:"مفيش إعلانات صحية مطابقة — جرّب تشيل الفلتر أو تدوّر بكلمة تانية.",
      courses:"مفيش كورسات مطابقة — جرّب تشيل الفلتر أو تدوّر بكلمة تانية.",
      used:"مفيش إعلانات مستعمل مطابقة — امسح البحث أو جرّب كلمة تانية.",
      jewel:"مفيش قطع مطابقة — اختار «كل المحلات» أو غيّر العيار.",
      clothes:"مفيش قطع مطابقة — امسح البحث أو غيّر المتجر.",
      housing:"مفيش طرح مطابق للفلتر ده — وريني كل الطروحات.",
      govjobs:"مفيش وظايف حكومية مطابقة للفلتر ده — جرّب تشيل الفلتر.",
      govsvc:"مفيش خدمات مطابقة — جرّب تشيل الفلتر أو تدوّر بكلمة تانية.",
      shoes:"مفيش أحذية مطابقة — امسح البحث أو غيّر المقاس.",
      jobs:"مفيش وظايف مطابقة للبحث ده — جرّب كلمة تانية.",
      news:"مفيش أخبار مطابقة — جرّب تشيل الفلتر.",
      cmp:"مفيش أصناف مطابقة — جرّب تشيل الفلتر.",
      gold:"مفيش عروض مطابقة — جرّب تشيل الفلتر."
    };
    function showTabEmpty(panel, host, shown, total, nq){
      var pid=panel.id.replace("panel-",""), id="emp-"+pid;
      var e=document.getElementById(id);
      if(!(nq && total>0 && shown===0)){ if(e && e.parentNode) e.parentNode.removeChild(e); return; }
      if(!e){ e=document.createElement("div"); e.className="empty"; e.id=id; host.appendChild(e); }
      e.textContent=EMPTY_MSG[pid]||"مفيش نتايج مطابقة — جرّب كلمة تانية.";
    }
    function applyFilter(panelId, q){
      var panel=document.getElementById("panel-"+panelId); if(!panel) return 0;
      var bh=bestHost(panel,panelId), host=bh.host;
      var nq=nrm(q), shown=0, total=0;
      var cards=[].slice.call(panel.querySelectorAll("article.card"));
      if(!cards.length && host) cards=[].slice.call(host.children).filter(function(c){ return c.tagName==="ARTICLE"||(c.querySelectorAll&&c.querySelectorAll("article.card").length); });
      cards.forEach(function(c){
        total++;
        if(!nq){ c.style.display=""; shown++; return; }
        var ok=nrm(c.textContent).indexOf(nq)>=0;
        c.style.display=ok?"":"none"; if(ok) shown++;
      });
      var meta=panel.querySelector('[id$="Meta"]');
      if(meta && nq) meta.textContent=fmt(shown)+" من "+fmt(total)+" بعد البحث";
      else if(meta && !nq && panelId==="govsvc"){ /* leave default text */ }
      showTabEmpty(panel, host, shown, total, nq);
      return shown;
    }
    document.addEventListener("input",function(ev){
      var el=ev.target; if(!el||!el.id||el.id.indexOf("qs-")!==0) return;
      var pid=el.id.slice(3);
      clearTimeout(el._t); el._t=setTimeout(function(){ applyFilter(pid, el.value); },120);
    },true);
    window.__tabFilter=applyFilter;
    // zero-count chips are not clickable, anywhere, after any render
    (function(){
      var t=null;
      function zero(c){
        if(c.disabled) return true;
        var tx=(c.textContent||"").replace(/[\u0660-\u0669]/g,function(d){return String(d.charCodeAt(0)-0x0660);}).trim();
        var m=tx.match(/(\d[\d,\.]*)\s*$/); if(!m) return false;
        var n=parseInt(m[1].replace(/[^\d]/g,""),10);
        return n===0;
      }
      function pass(){
        [].slice.call(document.querySelectorAll(".chip")).forEach(function(c){
          if(/^الكل/.test((c.textContent||"").trim())) return;
          if(zero(c)){ c.disabled=true; c.style.opacity=".45"; c.style.cursor="default"; }
        });
      }
      new MutationObserver(function(){ clearTimeout(t); t=setTimeout(pass,150); }).observe(document.body,{childList:true,subtree:true});
      document.addEventListener("click",function(){ setTimeout(pass,200); },true);
      setTimeout(pass,1500);
    })();
    var ids=["jobs","govjobs","initiatives","health","govsvc","gold","jewel","clothes","shoes","housing","courses","news","used","cmp"];
    var map={"jobs":"jobs","cmp":"cmpBody","govjobs":"govJobsBody","initiatives":"initBody","health":"healthBody","govsvc":"gsvcBody","gold":"goldBody","jewel":"jewelBody","clothes":"clothesBody","shoes":"shoesBody","housing":"housingBody","courses":"coursesBody","news":"newsBody","used":"usedBody"};
    ids.forEach(function(id){
      var panel=document.getElementById("panel-"+id); if(!panel) return;
      var host=document.getElementById(map[id]||"");
      if(!host){ host=panel.querySelector(".grid")||panel.querySelector("[id$='Body']"); }
      var box=panel.querySelector(".filters");
      if(!box || !host) return;
      var inp=document.createElement("input");
      inp.type="search"; inp.id="qs-"+id; inp.placeholder="دوّر جوه القسم ده…"; inp.setAttribute("aria-label","بحث في القسم");
      inp.style.cssText="width:100%;margin:0 0 8px;padding:9px 12px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font-family:inherit;font-size:.86rem";
      box.insertBefore(inp, box.firstChild);
      var t=null;
      inp.addEventListener("input",function(){
        clearTimeout(t); var v=this.value;
        t=setTimeout(function(){
          var q=norm(v);
          [].slice.call(host.children).forEach(function(c){
            if(!q){ c.style.display=""; return; }
            c.style.display = norm(c.textContent).indexOf(q)>=0 ? "" : "none";
          });
        },140);
      });
    });
  })();

  // filters button label with selected count
  (function(){
    function upd(){
      var b=document.getElementById("allFiltersBtn"); if(!b) return;
      var n=0;
      [].slice.call(document.querySelectorAll("#areaChips .chip.active,#areaChips .chip.on,#aptFields .chip.active,#aptFields .chip.on")).forEach(function(c){
        if(c.textContent.indexOf("الكل")<0) n++;
      });
      [].slice.call(document.querySelectorAll("#panel-apts .row2 select")).forEach(function(sel){ if(sel.value && sel.value!=="all") n++; });
      var t=n? ("الفلاتر ("+arNum(n,0)+") ▾") : "الفلاتر ▾";
      if(b.textContent!==t) b.textContent=t;
    }
    __idle(function(){ setInterval(upd,2500); },4000); /* عدّاد الفلاتر: مؤجّل ومبطّأ — كان كل ١٫٢ ثانية */
  })();

  // wall mode: the wall is the home state ("الكل" = all sections, no tab open)
  (function(){
    function panels(){ return [].slice.call(document.querySelectorAll('section[id^="panel-"]')); }
    window.__showWall=function(){
      panels().forEach(function(p){ p.hidden=true; });
      document.body.classList.add("wallmode");
      var w=document.getElementById("swall");
      if(w){ w.hidden=false; w.style.display=""; [].slice.call(w.children).forEach(function(el){ if(el.classList&&el.classList.contains("stile")) el.style.display=""; }); try{ w.scrollIntoView({behavior:"auto",block:"start"}); }catch(e){} }
      if(location.hash) history.replaceState(null,"",location.pathname+location.search);
    };
    function leaveWall(){ document.body.classList.remove("wallmode"); }
    document.addEventListener("click",function(ev){
      var t=ev.target.closest? ev.target.closest(".tab,.stile"):null;
      if(t && (ev.isTrusted || ev.__nav)){ document.documentElement.removeAttribute("data-home"); leaveWall(); }
    },true);
    var all=document.getElementById("navlist");
    if(all){ document.addEventListener("click",function(ev){
      var a=ev.target.closest? ev.target.closest('a[href="#all"]'):null;
      if(a){ ev.preventDefault(); window.__showWall(); }
    },true); }
    function home(){ if(!location.hash && !document.body.classList.contains("wallmode")) window.__showWall(); }
    home();   /* 2026-12-28: نداء واحد بس — كان ٣ نداءات = ٣ إزاحات */
  })();

  // right drawer nav
  (function(){
    var fab=document.getElementById("navfab"), dr=document.getElementById("navdrawer"),
        bk=document.getElementById("navback"), list=document.getElementById("navlist");
    if(!fab||!dr||!list) return;
    function build(){
      list.innerHTML="";
      var q=document.createElement("input");
      q.type="search"; q.id="navQ"; q.placeholder="دوّر على قسم…"; q.setAttribute("aria-label","بحث في الأقسام");
      q.style.cssText="width:100%;min-height:44px;margin:0 0 8px;padding:0 12px;border:1px solid var(--line);border-radius:12px;background:var(--bg);color:var(--ink);font-family:inherit;font-weight:800;font-size:14px";
      q.addEventListener("input",function(){
        var v=this.value.trim();
        Array.prototype.forEach.call(list.querySelectorAll("a"),function(a){ a.style.display=(!v || (a.textContent||"").indexOf(v)>=0)?"":"none"; });
      });
      list.appendChild(q);
      var all=document.createElement("a"); all.href="#all"; all.innerHTML='<span>الكل</span><span class="dc">الرئيسية</span>';
      all.addEventListener("click",function(ev){ ev.preventDefault(); close(); var w=document.getElementById("swall"); if(w) w.scrollIntoView({behavior:"smooth",block:"start"}); });
      list.appendChild(all);
      [].slice.call(document.querySelectorAll(".tab")).forEach(function(t){
        var key=t.getAttribute("data-tab");
        var cnt=(t.querySelector(".cnt")||{}).textContent||"";
        if(!cnt.trim()) cnt=fallbackCnt(key);
        var nm=t.textContent.replace(cnt,"").trim();
        var a=document.createElement("a"); a.href="#"+key; a.setAttribute("data-dkey",key);
        var s1=document.createElement("span"); s1.textContent=nm; a.appendChild(s1);
        var s2=document.createElement("span"); s2.className="dc"; s2.textContent=cnt; a.appendChild(s2);
        a.addEventListener("click",function(ev){ ev.preventDefault(); ev.__nav=true; document.documentElement.removeAttribute("data-home"); document.body.classList.remove("wallmode"); close(); var _e=new MouseEvent("click",{bubbles:true}); t.dispatchEvent(_e); mark(key); window.scrollTo({top:Math.max(0,(document.getElementById("swall")||{offsetTop:0}).offsetTop+220),behavior:"smooth"}); });
        list.appendChild(a);
      });
      mark(location.hash.replace("#","").split("?")[0]||"apts");
    }
    function arNum(n){ return String(n).replace(/\d/g,function(d){return "٠١٢٣٤٥٦٧٨٩"[d];}); }
    function fallbackCnt(key){
      try{
        if(key==="islamic"){ var n=(window.ISL_SECTIONS||[]).length; return n?arNum(n):""; }
        if(key==="nafsi"){ var m=document.querySelectorAll("#panel-nafsi a.go").length; return m?arNum(m):""; }
        if(window.COUNTS && typeof COUNTS[key]==="number") return arNum(COUNTS[key]);
      }catch(e){}
      return "";
    }
    function mark(key){ [].slice.call(list.querySelectorAll("a[data-dkey]")).forEach(function(a){ a.classList.toggle("cur", a.getAttribute("data-dkey")===key); }); }
    function open(){ dr.classList.add("open"); bk.classList.add("open"); fab.setAttribute("aria-expanded","true"); }
    function close(){ dr.classList.remove("open"); bk.classList.remove("open"); fab.setAttribute("aria-expanded","false"); }
    fab.addEventListener("click",function(){ if(dr.classList.contains("open")) close(); else { build(); open(); } });
    bk.addEventListener("click",close);
    document.addEventListener("keydown",function(e){ if(e.key==="Escape") close(); });
    document.addEventListener("click",function(ev){ var t=ev.target.closest? ev.target.closest(".tab"):null; if(t) mark(t.getAttribute("data-tab")); },true);
  })();

  // sticky section bar + wall as the only nav
  (function(){
    var bar=document.getElementById("secbar"), now=document.getElementById("secnow"),
        back=document.getElementById("secback"), wall=document.getElementById("swall");
    if(!bar||!now||!wall) return;
    function upd(){
      var wb=wall.getBoundingClientRect();
      if(wb.bottom<60) bar.classList.add("show"); else bar.classList.remove("show");
    }
    window.addEventListener("scroll",upd,{passive:true});
    __idle(function(){ setInterval(upd,1500); },4000); /* شريط الرجوع: مؤجّل بعد أول تفاعل/خمول */
    back.addEventListener("click",function(){ wall.scrollIntoView({behavior:"smooth",block:"start"}); });
    document.addEventListener("click",function(ev){
      var t=ev.target.closest? ev.target.closest(".tab"):null;
      if(!t) return;
      var nm=t.textContent.replace(/\s*\(.*\)\s*/,"").trim();
      now.textContent=nm.split("  ")[0];
    },true);
    if(location.hash){ var h=location.hash.replace("#","").split("?")[0]; var t=document.querySelector('.tab[data-tab="'+h+'"]'); if(t){ now.textContent=t.textContent.replace(/\(.*\)/,"").trim(); } }
  })();

  var FXJ=null;
  function fxOptions(sel,cur){
    var codes=Object.keys(FXJ.rates).filter(function(k){ return FXJ.rates[k] && FXJ.rates[k].per_egp; });
    if(codes.indexOf("EGP")<0) codes.unshift("EGP");
    sel.innerHTML="";
    codes.forEach(function(k){
      var nm=(FXJ.rates[k]&&FXJ.rates[k].name)||"الجنيه المصري";
      var o=document.createElement("option"); o.value=k; o.textContent=nm+" ("+k+")";
      if(k===cur) o.selected=true; sel.appendChild(o);
    });
  }
  function perEgp(code){ if(code==="EGP") return 1; var r=FXJ&&FXJ.rates&&FXJ.rates[code]; return r&&r.per_egp? r.per_egp:null; }
  function fxCalcLabels(){
    try{
      var box=document.getElementById("fxCalc"); if(!box) return;
      var en=!!(window.__isEn&&window.__isEn());
      var sn=box.querySelector(".storename"); if(sn) sn.textContent=en?"Currency converter":"حاسبة تحويل";
      var bg=box.querySelector(".badge"); if(bg) bg.textContent=en?"Live":"تحويل لحظي";
      var cb=document.getElementById("fxCopy"); if(cb) cb.textContent=en?"Copy result":"انسخ النتيجة";
    }catch(e){}
  }
  try{ window.__fxCalcLabels=fxCalcLabels; }catch(e){}
  function fxRun(){
    if(!FXJ) return;
    var out=document.getElementById("fxCalcOut"), meta=document.getElementById("fxCalcMeta");
    var amt=parseNum(document.getElementById("fxAmt").value);
    var F=document.getElementById("fxFrom").value, T=document.getElementById("fxTo").value;
    var pf=perEgp(F), pt=perEgp(T);
    var _enL=(window.__isEn&&window.__isEn());
    if(amt===null||amt<=0){ out.textContent=_enL?"Enter a valid amount":"اكتب مبلغ صحيح"; meta.textContent=""; return; }
    if(pf===null||pt===null){ out.textContent=_enL?("No rate for "+((pf===null)?F:T)+" right now"):("سعر "+((pf===null)?F:T)+" مش متاح دلوقتي"); meta.textContent=""; return; }
    var res=(amt/pf)*pt;
    /* 2026-12-31 (الأب): «٥٣٬٥٣٠٫٣٢ EGP» كانت بتتعرض مقلوبة («EGP ٠٣٥٬٣٥٢») لأن الأرقام العربية
       والكود اللاتيني في سطر RTL بيتقلبوا في العرض. الحل: عزل LTR حوالين الناتج كله. */
    out.innerHTML='<span dir="ltr" style="unicode-bidi:isolate;display:inline-block">'+arNum(res,2)+" "+T+'</span>';
    var _en=(window.__isEn&&window.__isEn());
    var when=FXJ.as_of? new Date(FXJ.as_of).toLocaleString(_en?'en-GB':'ar-EG',{hour:"2-digit",minute:"2-digit",day:"2-digit",month:"2-digit",year:"numeric"}) : "—";
    meta.innerHTML="";
    meta.appendChild(document.createTextNode(_en?("At the rate read "+when+" · Source: "):("بسعر قراءة "+when+" · المصدر: ")));
    var a=document.createElement("a"); a.href=FXJ.source_url||"https://open.er-api.com/v6/EGP"; a.target="_blank"; a.rel="noopener nofollow";
    var _src=FXJ.source||"سعر السوق";
    if(_en && _src.indexOf("مصادر متعددة")>=0) _src="Multiple sources — each currency from its own";
    a.textContent=_src; a.style.cssText="color:var(--brand);font-weight:800;text-decoration:underline";
    meta.appendChild(a);
  }
  function initFxCalc(){
    var box=document.getElementById("fxCalc"); if(!box) return;
    fetch("currencies.json?t="+Date.now(),{cache:"no-store"}).then(function(r){ return r.ok? r.json():null; }).then(function(j){
      if(!j||!j.rates){ box.hidden=true; return; }
      FXJ=j;
      var from=document.getElementById("fxFrom"), to=document.getElementById("fxTo");
      fxOptions(from,"USD"); fxOptions(to,"EGP");
      box.hidden=false;
      fxCalcLabels();
      ["fxAmt","fxFrom","fxTo"].forEach(function(id){ var e=document.getElementById(id); e.addEventListener("input",fxRun); e.addEventListener("change",fxRun); });
      document.getElementById("fxSwap").addEventListener("click",function(){
        var a=from.value; from.value=to.value; to.value=a; fxRun();
      });
      document.getElementById("fxCopy").addEventListener("click",function(){
        var txt=document.getElementById("fxCalcOut").textContent;
        var _enC=(window.__isEn&&window.__isEn());
        try{ navigator.clipboard.writeText(txt); this.textContent=_enC?"Copied ✓":"اتنسخ ✓"; var self=this; setTimeout(function(){ self.textContent=_enC?"Copy result":"انسخ النتيجة"; },1600); }catch(e){}
      });
      fxRun();
    }).catch(function(){ box.hidden=true; });
  }
  try{ window.__fxCalcRun = function(){ try{ fxRun(); }catch(e){} }; }catch(e){}
  if(window.requestIdleCallback) requestIdleCallback(initFxCalc,{timeout:2500}); else setTimeout(initFxCalc,1200);
})();

performance.mark("iblk1_e");try{performance.measure("iblk1","iblk1_s","iblk1_e");}catch(e){}

/* ===== inline block 8 ===== */
/* 2026-12-28: درجة الحرارة كانت بتختفي على الموبايل لأنها جوه .hdr-top اللي بيتخفي في وضع الكومباكت — ننقلها جوه الهيدر الكومباكت */
(function(){
  function mv(){
    try{
      var t=document.getElementById('hdrTemp'), c=document.getElementById('hdrCompact');
      if(!t||!c) return;
      if(window.innerWidth<=640){
        if(t.parentNode!==c){ var s=document.getElementById('hdrCompactSearch'); c.insertBefore(t, s||null); }
      } else {
        var top=document.querySelector('#hdr .hdr-top');
        if(top && t.parentNode!==top){ top.insertBefore(t, document.getElementById('themeBtn')||null); }
      }
    }catch(e){}
  }
  setTimeout(mv,700); setTimeout(mv,2200); setTimeout(mv,4000);
  window.addEventListener('resize',mv);
})();

/* ===== inline block 9 ===== */
/* 2026-12-28: الشريحة النشطة كانت تفضل بره الشاشة (left -405) والشريط واقف على scrollLeft 0 —
   كل ما التاب يتغيّر بنمرّر الشريحة النشطة لنص الشريط، بنعومة. */
(function(){
  var nav=null, t=null;
  function center(){
    try{
      nav=nav||document.querySelector('nav.tabs'); if(!nav) return;
      var a=nav.querySelector('.tab.active'); if(!a) return;
      var nr=nav.getBoundingClientRect(), ar=a.getBoundingClientRect();
      if(ar.left>=nr.left+4 && ar.right<=nr.right-4) return;   /* باينة خلاص */
      try{ a.scrollIntoView({inline:'center', block:'nearest', behavior:'smooth'}); }
      catch(e){ nav.scrollLeft += (ar.left-nr.left) - (nr.width-ar.width)/2; }
    }catch(e){}
  }
  function kick(){ clearTimeout(t); t=setTimeout(center,80); }
  function start(){
    nav=document.querySelector('nav.tabs'); if(!nav) return;
    try{ new MutationObserver(kick).observe(nav,{subtree:true,attributes:true,attributeFilter:['class']}); }catch(e){}
    nav.addEventListener('click',function(e){ if(e.target.closest && e.target.closest('.tab[data-tab]')) kick(); },true);
    kick();
  }
  if(document.readyState!=='loading') start(); else document.addEventListener('DOMContentLoaded',start);
  setTimeout(center,1200); setTimeout(center,3000);
})();

/* ===== inline block 10 ===== */
/* زرار «اسألني» بيترسم فورًا (نفس شكل وأبعاد زرار lq-chat.js بالحرف).
   محرّك الشات نفسه (44 كيلو) مش بيتحمّل غير أول ما حد يدوس — أو فورًا لو الرابط فيه بحث (deep link). */
(function(){
  if(document.getElementById('lq-fab')) return;
  var LOADED=false;
  function load(openIt){
    if(LOADED) return; LOADED=true;
    var b=document.documentElement.getAttribute('data-build')||'';
    var s=document.createElement('script');
    s.src='lq-chat.js'+(b?('?v='+encodeURIComponent(b)):'');
    s.onload=function(){
      var st=document.getElementById('lq-fab-css'); if(st) st.remove();
      var mine=document.getElementById('lq-fab-stub'); if(mine) mine.remove();
      var real=document.getElementById('lq-fab'); if(real&&real!==mine) real.classList.remove('lq-hide');
      if(openIt && window.LQChat && window.LQChat.open) window.LQChat.open();
    };
    document.body.appendChild(s);
  }
  var btn=document.createElement('button');
  btn.id='lq-fab-stub'; btn.type='button'; btn.className='';
  btn.setAttribute('aria-label','اسأل مساعد لاقيهالي');
  btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3l1.9 4.6L18.5 9.5 13.9 11.4 12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z" fill="#fff"/><path d="M18.5 15l.9 2.1 2.1.9-2.1.9-.9 2.1-.9-2.1-2.1-.9 2.1-.9.9-2.1z" fill="#ffd79a"/></svg><span>اسألني</span><i class="lq-dot"></i>';
  btn.style.cssText='position:fixed;left:12px;bottom:74px;z-index:145;display:flex;align-items:center;gap:8px;border:0;cursor:pointer;background:linear-gradient(160deg,var(--brand,#0b6b63),var(--brand-2,#074540));color:#fff;font-family:inherit;font-weight:800;font-size:.82rem;padding:0 15px 0 12px;height:46px;border-radius:23px;white-space:nowrap;box-shadow:0 14px 30px -12px rgba(7,69,64,.75)';
  btn.onclick=function(){ load(true); };
  (document.body||document.documentElement).appendChild(btn);
  try{ if((location.hash||'').indexOf('?q=')>-1) load(false); }catch(e){}
})();

/* ===== inline block 11 ===== */
/* inlined gold_freshness.js */
/* gold_freshness.js — سطر "قراءة" و"آخر تغير في السعر" + تحذير السعر القافل + سطر المصدر التاني.
   الإدراج: <script src="gold_freshness.js?v=2026-12-28-0404-abc485" defer><\/script> بعد سكربت الصفحة.
   بيقرا: gold.json · fx.json · gold_sources.json  (كلهم على نفس المسار)
   مش بيلمس أي عنصر موجود — بيضيف عناصر جديدة تحت #goldMeta و#fxMeta بس.
   أي خطأ بيتمسك ويسكت، عشان ما يكسرش التاب. */
(function () {
  'use strict';
  var BUILD = window.BUILD || '';
  function q(id) { return document.getElementById(id); }
  function num(n, d) {
    if (n === null || n === undefined || isNaN(n)) return '—';
    try { return Number(n).toLocaleString('ar-EG', { maximumFractionDigits: d == null ? 2 : d }); }
    catch (e) { return String(n); }
  }
  function when(iso) {
    if (!iso) return '—';
    try {
      var d = new Date(iso);
      if (isNaN(d)) return String(iso);
      var _lc = (window.__isEn && window.__isEn()) ? 'en-GB' : 'ar-EG';
      return d.toLocaleString(_lc, { hour: '2-digit', minute: '2-digit', day: '2-digit', month: 'short', year: 'numeric' });
    } catch (e) { return String(iso); }
  }
  function get(url) {
    return fetch(url + '?v=' + encodeURIComponent(BUILD), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }
  function line(host, text, color, weight) {
    if (!host) return null;
    /* 2026-12-31 (الأب): نفس السطر كان بيترسم مرتين (التحذير البرتقالي فوق الحاسبة).
       أي سطر بنفس النص موجود جنب الـhost خلاص ⇒ مش بنضيفه تاني. */
    try {
      var _sib = host.parentNode ? host.parentNode.children : null;
      if (_sib) for (var _i = 0; _i < _sib.length; _i++) {
        var _e = _sib[_i];
        if (_e !== host && _e.nodeType === 1 && (_e.textContent || '').trim() === text) return _e;
      }
    } catch (e) {}
    var el = document.createElement('div');
    el.textContent = text;
    el.style.cssText = 'font-size:.78rem;margin-top:4px;line-height:1.7;color:' + (color || 'inherit') +
      ';font-weight:' + (weight || '400');
    host.parentNode.insertBefore(el, host.nextSibling);
    return el;
  }
  function freshness(host, obj, label) {
    if (!host || !obj) return;
    var asOf = obj.as_of;
    var changed = null, worst = 0;
    var holders = [];
    if (obj.karat) { Object.keys(obj.karat).forEach(function (k) { holders.push(obj.karat[k]); }); }
    if (obj.rates) { Object.keys(obj.rates).forEach(function (k) { holders.push(obj.rates[k]); }); }
    holders.forEach(function (v) {
      if (!v) return;
      var h = typeof v.static_hours === 'number' ? v.static_hours : 0;
      if (h > worst) { worst = h; changed = v.price_changed_at; }
    });
    if (!changed) return;
    /* ٢٠٢٧-٠١-٠١ (الأب): سطر واحد للقدم في الهيدر — وقت «آخر فحص» أصلاً في سطر الميتا فوقه */
    var _enF = (window.__isEn && window.__isEn());
    var _hrs = Math.round(worst);
    line(host, (_enF ? ('Price unchanged since ' + when(changed)) : ('السعر ثابت من ' + when(changed))) +
      (worst >= 6 ? (_enF ? (' — unchanged for ' + num(_hrs, 0) + ' hours, the market may have moved.')
                          : (' — السوق ممكن يكون اتحرك (' + num(_hrs, 0) + ' ساعة)')) : ''),
      worst >= 6 ? '#b45309' : null, worst >= 6 ? '700' : '600');
    /* 2026-12-31: في تاب العملات (fxMeta) البيانات دي عيارات ذهب — التحذير بيقول للزائر حاجة عن غير اللي
       قدامه. تاب العملات عنده تحذيره لكل عملة ([data-fx-stale]). */
    /* سطر التحذير المنفصل اتشال — دخل جوّه سطر القدم فوق */
  }
  function secondSource(host) {
    if (!host) return;
    get('gold_sources.json').then(function (j) {
      if (!j || !j.diff || !j.diff['21'] || Math.abs(j.diff['21'].egp) < 25) {
        /* مفيش gold_sources.json محدّث — استخدم تعارض المصادر اللي في gold.json نفسه */
        return get('gold.json').then(function (g) {
          if (!g || !g.sources_conflict) return;
          var diff = Math.abs(Number(g.sources_diff_21) || 0);
          var _p21 = (g.karat && g.karat['21'] && g.karat['21'].sell) || '';
          var _s1 = g.source || 'iSagha';
          var _s2 = (g.second_source && g.second_source.name) || '';
          var _v2 = (g.second_source && g.second_source.karat21_sell) || '';
          var _pair = '(' + _s1 + ' ' + num(_p21) + (_s2 ? ' · ' + _s2 + ' ' + num(_v2) : '') + ')';
          var note = (window.__isEn && window.__isEn())
            ? ('Sources differ on 21k by about ' + num(diff) + ' EGP ' + _pair + '. Check before buying.')
            : ('المصادر مختلفة على عيار ٢١ بحوالي ' + num(diff) + ' جنيه ' + _pair + '. اتأكد قبل ما تشتري.');
          var _old = host.querySelectorAll('.gconflict');
          for (var _i = 0; _i < _old.length; _i++) { try { _old[_i].parentNode.removeChild(_old[_i]); } catch (e) {} }
          var _gc = document.createElement('div');
          _gc.className = 'gconflict';
          _gc.style.cssText = 'font-size:12px;color:#6b7280;font-weight:600;margin-top:2px';
          _gc.textContent = note;
          host.appendChild(_gc);
        }).catch(function () {});
      }
      var d = j.diff['21'];
      if (!d || Math.abs(d.egp) < 25) return;
      var alt = (j.sources || []).filter(function (s) { return !s.is_primary; })[0];
      if (!alt) return;
      var v = alt.karat && alt.karat['21'];
      if (!v) return;
      line(host, 'مصدر تاني — ' + alt.name + ': عيار ٢١ ' + num(v.buy) + ' / ' + num(v.sell) +
        ' (قراءة ' + when(alt.read_at) + ') · الفرق ' + num(Math.abs(d.egp)) + ' ج.م (' +
        num(Math.abs(d.pct)) + '٪)', '#6b7280', '600');
      line(host, 'الرقم الأساسي من ' + ((j.sources[0] || {}).name || 'آي صاغة') + '.', '#9ca3af', '400');
    });
  }
  function reSecond() {
    try {
      if (location.hash.indexOf('gold') < 0) return;
      var h = q('goldMeta');
      if (h) secondSource(h);
    } catch (e) {}
  }
  try { window.addEventListener('hashchange', function () { setTimeout(reSecond, 900); }); } catch (e) {}
  function run() {
    try {
      /* 2026-12-31 (الأب): التحذير كان بيترسم مرتين — لأن run() بتتنادى أكتر من مرة (تحميل + بعد الرسم)
         وكل نداء بيلمس ويرجع يضيف. توكن: النداء الأحدث بس هو اللي يكتب. */
      var _tok = (window.__fxFreshTok = (window.__fxFreshTok || 0) + 1);
      var goldHost = q('goldMeta'), fxHost = q('fxMeta');
      if (goldHost) { goldHost.innerHTML = ''; get('gold.json').then(function (j) { if (window.__fxFreshTok !== _tok) return; try { freshness(goldHost, j); } catch (e) {} }); }
      if (fxHost) { fxHost.innerHTML = ''; get('currencies.json').then(function (j) { if (window.__fxFreshTok !== _tok) return; try { freshness(fxHost, j); } catch (e) {} }); }
      if (goldHost) secondSource(goldHost);
    } catch (e) { /* never break the tab */ }
  }
  try{ window.__fxFreshRun = run; }catch(e){}
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else setTimeout(run, 800);
})();

/* ===== inline block 12 ===== */
/* أقسام التاب الإسلامي في ملف لوحده — بيتحمّل أول ما التاب يتفتح */
(function(){
  function load(){
    if(window.__ISL_JS) return; window.__ISL_JS=1;
    var b=document.documentElement.getAttribute("data-build")||"";
    var s=document.createElement("script"); s.src="js/islamic.js"+(b?("?v="+encodeURIComponent(b)):"");
    s.async=false; document.body.appendChild(s);
  }
  document.addEventListener("click",function(e){
    try{ var t=e.target&&e.target.closest?e.target.closest('[data-tab="islamic"]'):null; if(t) load(); }catch(err){}
  },true);
  if((location.hash||"").indexOf("islamic")>=0) load();
  window.__loadIslamic=load;
})();

/* ===== inline block 13 ===== */
/* 2026-12-28: كارت «الرقية الشرعية» كان بيفتح الحاوية فاضية — الرسم مش بيتنادى من مسار الكارت.
   بنربط mount على أي كليك جوه قسم الرقية، وبنخفي شيبس/بودي الفاضي بعد التركيب. */
(function(){
  function mountRq(){
    var s=document.getElementById('rqSection'); if(!s) return;
    if(!window.RQ_SECTION){ try{ console.error('[ruqya] RQ_SECTION missing'); }catch(e){} return; }
    if(!s.getAttribute('data-mounted')){
      try{ window.RQ_SECTION.mount(s); s.setAttribute('data-mounted','1'); }catch(e){ try{console.error('[ruqya] mount',e);}catch(_){} }
    }
    s.hidden=false; s.style.display='block';
    var b=document.getElementById('rqBody'); if(b){ b.style.display='none'; }
    var t=document.getElementById('rqTabs'); if(t){ t.style.display='none'; }
  }
  window.__rqForce=mountRq;
  document.addEventListener('click',function(e){
    var t=e.target&&e.target.closest?e.target.closest('button[data-isl="ruqya"],#islSec-ruqya button,#rqNow'):null;
    if(t) setTimeout(mountRq,120);
  },true);
  if((location.hash||'').indexOf('ruqya')>=0) setTimeout(mountRq,1500);
  window.addEventListener('hashchange',function(){ if((location.hash||'').indexOf('ruqya')>=0) setTimeout(mountRq,400); });
})();

/* ===== inline block 14 ===== */
/* 2026-12-28: تاب القرآن كان بيعرض التفسير والمصحف مع الوضع النشط في نفس الوقت.
   كل وضع يعرض نفسه بس: قارئ (مسموع/مقروء/تحفيظ/خطط) · تفسير · مصحف. */
(function(){
  function el(id){ return document.getElementById(id); }
  function hide(n){ if(!n) return; n.hidden=true; try{ n.style.setProperty('display','none','important'); }catch(e){ n.style.display='none'; } }
  function show(n){ if(!n) return; n.removeAttribute('hidden'); try{ n.style.setProperty('display','block','important'); }catch(e){ n.style.display=''; } }
  /* شبكة الأوضاع كانت بتتكرر (تفسير ٣ مرات) — بنسيب أول .qr-jump بس */
  function dedupeJumps(){
    var all=[].slice.call(document.querySelectorAll('.qr-jump'));
    var seen={};
    all.forEach(function(j){
      var key=[].slice.call(j.querySelectorAll('[data-jump]')).map(function(b){return b.getAttribute('data-jump');}).join(',');
      if(seen[key]){ j.parentNode && j.parentNode.removeChild(j); } else { seen[key]=1; }
    });
  }
  function mode(m){
    var tf=el('tafsirSec'), mf=el('mushafSec'), qr=el('quranReader');
    if(m==='tafsir'){ show(tf); hide(mf); if(qr) qr.style.display='none'; }
    else if(m==='mushaf'){ hide(tf); show(mf); if(qr) qr.style.display=''; }
    else { hide(tf); hide(mf); if(qr) qr.style.display=''; }
    window.__qMode=m;
  }
  function burst(m){ mode(m); [120,400,900,1800,3200].forEach(function(t){ setTimeout(function(){ if(window.__qMode===m) mode(m); },t); }); }
  window.__qModeSet=burst;
  document.addEventListener('click',function(e){
    var t=e.target; if(!t||!t.closest) return;
    if(t.closest('.qr-jb[data-jump="tafsirSec"]')) return burst('tafsir');
    if(t.closest('.qr-jb[data-jump="mushafSec"]')) return burst('mushaf');
    if(t.closest('.qr-tab[data-m]')) return burst('reader');
    if(t.closest('#tfBack')) return burst('mushaf');
  },true);
  /* الحالة الابتدائية: القارئ بس */
  /* شبكة الأوضاع على الموبايل: ٤ أزرار بس (مسموع · قراءة · تفسير · تحفيظ).
     «خطط الحفظ» تاب و«مصحف» زرار قفز — الاتنين مكررين مع «قراءة»/«تحفيظ». */
  function trimModes(){
    try{
      var p=document.querySelector('.qr-tab[data-m="plans"]'); if(p) p.style.setProperty('display','none','important');
      /* صف القفز (تفسير/مصحف) مكرر مع الأربع كروت — يتشال كله، كان بيسيب «تفسير» خامسة */
      var jr=document.querySelectorAll('#panel-quran .qr-jump');
      for(var i=0;i<jr.length;i++){ jr[i].style.setProperty('display','none','important'); }
    }catch(e){}
  }
  window.__trimModes=trimModes;
  /* أي إعادة رسم بتحط hidden/display على التفسير بعد كليك — بنعيد تثبيت الوضع */
  (function(){
    var t=null;
    function kick(){ clearTimeout(t); t=setTimeout(function(){ if(window.__qMode) mode(window.__qMode); trimModes(); },40); }
    function attach(){
      var host=document.getElementById('panel-quran'); if(!host) return;
      try{
        new MutationObserver(kick).observe(host,{subtree:true,attributes:true,attributeFilter:['hidden','style','class']});
      }catch(e){}
    }
    if(document.readyState!=='loading') attach(); else document.addEventListener('DOMContentLoaded',attach);
  })();
  /* الحالة الابتدائية: مفيش تفسير ولا مصحف ظاهرين */
  function bootHide(){ var tf=document.getElementById('tafsirSec'), mf=document.getElementById('mushafSec'); if(tf&&!window.__qMode) hide(tf); if(mf&&!window.__qMode) hide(mf); }
  /* إخفاء ابتدائي فقط — من غير أي اعتراض للكليك. الأزرار ترسم بنفسها (متحقق على 0227). */
  [800,1800,3200].forEach(function(ms){ setTimeout(function(){
    if(window.__qMode) return;
    var tf=document.getElementById('tafsirSec'), mf=document.getElementById('mushafSec');
    if(tf){ tf.hidden=true; try{ tf.style.setProperty('display','none','important'); }catch(e){} }
    if(mf){ mf.hidden=true; try{ mf.style.setProperty('display','none','important'); }catch(e){} }
  },ms); });
  /* ممنوع نفرض وضع ابتدائي: ده اللي كسّر الديسكتوب. بنعمل بس تنظيف للشبكة. */
  [600,1500,3000].forEach(function(t){ setTimeout(function(){ dedupeJumps(); trimModes(); },t); });
})();

/* ===== inline block 15 ===== */
/* 2026-12-28: الرجوع — كل فتح تاب خطوة في الهيستوري + popstate يفتح التاب المطلوب.
   الفلتر جوه نفس التاب بيفضل replaceState (منطق writeURL في app.js). */
(function(){
  var last=((location.hash||'').replace('#','').split('?')[0])||'apts';
  var popping=false;
  document.addEventListener('click',function(e){
    var t=e.target&&e.target.closest?e.target.closest('[data-tab]'):null;
    if(!t||popping) return;
    var name=t.getAttribute('data-tab'); if(!name) return;
    setTimeout(function(){
      if(name===last) return;
      try{ history.pushState({panel:name},'',"#"+name); last=name; }catch(_){}
    },320);
  },true);
  window.addEventListener('popstate',function(ev){
    var p=(ev.state&&ev.state.panel)||((location.hash||'').replace('#','').split('?')[0]);
    if(!p) return;
    last=p; popping=true;
    var b=document.querySelector('.tab[data-tab="'+p+'"]');
    if(b) try{ b.click(); }catch(_){}
    setTimeout(function(){ popping=false; },400);
  });
})();

/* ===== inline block 16 ===== */
/* 2026-12-28: مُطبِّع أرقام عربي للنصوص العربية كلها (مش العدّادات بس).
   بيشتغل على البانل الظاهر بعد الرسم، وبيستثني السكربتات والكود والروابط واللاتيني. */
(function(){
  var SKIP={SCRIPT:1,STYLE:1,CODE:1,PRE:1,TEXTAREA:1,NOSCRIPT:1,SVG:1};
  var BLOCK='a[href],[dir="ltr"],#buildStamp,.buildinfo,.bld,.bd,time,.ltr,.mono,.chip,.tvchip';
  function norm(root){
    if(!root) return 0;
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null,false), n, c=0;
    while((n=w.nextNode())){
      var p=n.parentNode; if(!p||SKIP[p.nodeName]) continue;
      if(p.closest&&p.closest(BLOCK)) continue;
      var t=n.nodeValue;
      if(!/[0-9]/.test(t)) continue;
      var arN=(t.match(/[\u0600-\u06FF]/g)||[]).length, latN=(t.match(/[A-Za-z]/g)||[]).length;
      /* نص طويل أغلبه لاتيني = عنوان/اسم أجنبي — مانلمسوش. الشيب القصير («161 SAR») بنلمسه. */
      if(latN>arN && t.trim().length>14) continue;
      /* رقم ملاصق لحرف لاتيني (100% داخل عنوان إنجليزي) يفضل زي ما هو */
      var out=t.replace(/([A-Za-z]?)([0-9]+)([A-Za-z]?)/g,function(m,a,d,b){
        if(a||b) return m;
        return d.replace(/[0-9]/g,function(x){return "٠١٢٣٤٥٦٧٨٩"[+x];});
      });
      if(out!==t){ n.nodeValue=out; c++; }
    }
    return c;
  }
  window.__arDigits=norm;
  function visiblePanels(){
    var out=[].slice.call(document.querySelectorAll('section[id^="panel-"]')).filter(function(p){ return !p.hidden && p.getBoundingClientRect().height>0; });
    return out.length?out:[document.body];
  }
  function sweep(){ visiblePanels().forEach(function(p){ try{ norm(p); fixMixed(p); }catch(e){} }); }
  /* العقد المخلوطة: توكن فيه لاتيني + أرقام عربية → الأرقام ترجع لاتينية (GY51L٥٢٦٣ ← GY51L5263).
     مفيش أي تحويل تاني — أسماء الراديو والأكواد والأرقام المستقلة متلمستش. */
  var A2L={'٠':'0','١':'1','٢':'2','٣':'3','٤':'4','٥':'5','٦':'6','٧':'7','٨':'8','٩':'9'};
  function fixMixed(root){
    if(!root) return 0;
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null,false), n, c=0;
    while((n=w.nextNode())){
      var t=n.nodeValue||'';
      if(!/[A-Za-z]/.test(t) || !/[٠-٩]/.test(t)) continue;
      var out=t.replace(/\S+/g,function(tok){
        if(!/[A-Za-z]/.test(tok)) return tok;
        if(!/[٠-٩]/.test(tok)) return tok;
        return tok.replace(/[٠-٩]/g,function(d){ return A2L[d]; });
      });
      if(out!==t){ n.nodeValue=out; c++; }
    }
    return c;
  }
  window.__fixMixed=fixMixed;
  window.__arSweep=sweep;
  document.addEventListener('click',function(e){
    var t=e.target&&e.target.closest?e.target.closest('[data-tab],[data-isl],.qr-tab,.chip'):null;
    if(!t) return;
    [500,1400,2600].forEach(function(ms){ setTimeout(sweep,ms); });
  },true);
  /* كود البيلد على وش المستخدم — بيتشال من الفوتر (بيفضل في data-build للقياس) */
  function hideBuild(){
    var re=/\bbuild\s+\d{4}-\d{2}-\d{2}/i;
    [].slice.call(document.querySelectorAll('footer,footer *, #stamp, #checked')).forEach(function(e){
      if(e.children.length) return;
      if(re.test(e.textContent||'')){ e.style.setProperty('display','none','important'); }
    });
    /* النص اللي جنبه «نسخة xxxxxx» */
    [].slice.call(document.querySelectorAll('footer *')).forEach(function(e){
      if(e.children.length) return;
      if(/^\s*نسخة\s+[0-9a-f]{6}\s*$/i.test(e.textContent||'')) e.style.setProperty('display','none','important');
    });
  }
  window.__hideBuild=hideBuild;
  /* شريحة بعدد صفر = فلتر بيرجّع ولا حاجة — تتشال */
  function hideZeroChips(){
    var map={'٠':'0','١':'1','٢':'2','٣':'3','٤':'4','٥':'5','٦':'6','٧':'7','٨':'8','٩':'9','٬':'','،':''};
    [].slice.call(document.querySelectorAll('.chip,.tvchip,.fxchip,.qr-chip')).forEach(function(c){
      if(c.style.display==='none') return;
      if(c.dataset&&c.dataset.hz==='1') return;
      var t=(c.textContent||'').trim();
      var m=t.match(/([٠-٩0-9][٠-٩0-9٬]*)\s*$/);
      if(!m) return;
      var n=parseInt(m[1].replace(/[٠-٩٬]/g,function(d){return map[d];}),10);
      if(n===0){ c.style.setProperty('display','none','important'); try{ c.dataset.hz='1'; }catch(e){} }
    });
  }
  window.__hideZeroChips=hideZeroChips;
  /* قاعدة الشرائح: اسم لاتيني ← عدد لاتيني · اسم عربي ← عدد عربي · وفاصل ظاهر بينهم */
  var AR2L={'٠':'0','١':'1','٢':'2','٣':'3','٤':'4','٥':'5','٦':'6','٧':'7','٨':'8','٩':'9','٬':''};
  function fixChips(){
    [].slice.call(document.querySelectorAll('.chip,.tvchip')).forEach(function(c){
      if(c.dataset&&c.dataset.fx===c.textContent) return;   /* اتظبطت خلاص — متتلمسش تاني */
      var t=(c.textContent||'').trim(); if(!t) return;
      var dL=c.getAttribute&&c.getAttribute('data-label'), dC=c.getAttribute&&c.getAttribute('data-count');
      var name, num;
      if(dL!=null && String(dL).trim()!==''){ name=String(dL).trim(); num=(dC==null?'':String(dC).trim()); if(num==='') return; }
      else {
        var m=t.match(/^(.*?)\s*([٠-٩0-9][٠-٩0-9٬,]*)$/); if(!m) return;
        name=m[1].replace(/\s*·\s*$/,'').trim(); num=m[2];
      }
      if(!name) return;
      var L2A={'0':'٠','1':'١','2':'٢','3':'٣','4':'٤','5':'٥','6':'٦','7':'٧','8':'٨','9':'٩'};
      var lat=/[A-Za-z]/.test(name);
      if(lat){ num=num.replace(/[٠-٩٬]/g,function(d){return AR2L[d];});
        /* فواصل آلاف لاتينية زي باقي الموقع (5,999) — الرقم الخام في data-count من غير فواصل */
        if(/^\d{4,}$/.test(num)) num=Number(num).toLocaleString('en-US');
      } else {
        if(/^\d{4,}$/.test(num)) num=Number(num).toLocaleString('en-US',{useGrouping:false});
        num=num.replace(/[0-9]/g,function(d){return L2A[d];});
        /* فواصل آلاف عربية كل ٣ أرقام */
        var _d=String(num).split(''), _o='', _c=0;
        for(var _i=_d.length-1;_i>=0;_i--){ _o=_d[_i]+_o; _c++; if(_c%3===0&&_i>0) _o='\u066C'+_o; }
        num=_o;
      }
      var want=name+' · '+num;
      if(t!==want) c.textContent=want;
      if(!c.getAttribute||c.getAttribute('dir')!=='auto'){ try{ c.setAttribute('dir','auto'); }catch(e){} }
      try{ c.dataset.fx=want; }catch(e){}
    });
  }
  window.__fixChips=fixChips;
  /* الحل الصح: نطبّق قاعدة الشرائح فور أي رسم جديد (مش بمؤقت) */
  (function(){
    var t=null;
    function kick(){ clearTimeout(t); t=setTimeout(function(){ try{ fixChips(); hideZeroChips(); }catch(e){} },30); }
    function attach(){
      ['storeChips','catChips','discChips','priceChips','timeChips','dnSecs','dnFilters','cmpChips','cmpStoreChips','ccBody','pchChips'].forEach(function(id){
        var n=document.getElementById(id); if(!n) return;
        try{ new MutationObserver(kick).observe(n,{childList:true,subtree:true}); }catch(e){}
      });
    }
    if(document.readyState!=='loading') attach(); else document.addEventListener('DOMContentLoaded',attach);
  })();
  /* الشرائح بتترسم بعد التحميل (داتا العروض بتوصل متأخر) — ٣ محاولات بس، مش ٤٥ لفة setInterval */
  (function(){
    [300,1200,2600].forEach(function(ms){ setTimeout(function(){ try{ hideBuild(); hideZeroChips(); fixChips(); }catch(e){} },ms); });
  })();
  [1200,2600,4500].forEach(function(ms){ setTimeout(sweep,ms); });
})();

/* ===== inline block 17 ===== */
/* 2026-12-28: التحميل النضيف بـ#hash كان بيسيب الشاشة على الحيطة من غير بانل — نفتحه زي popstate */
(function(){
  function openFromHash(){
    var h=(location.hash||'').replace('#','').split('?')[0];
    if(!h) return;
    var p=document.getElementById('panel-'+h);
    if(p && !p.hidden) return;
    var ALIAS={isl:'islamic',islam:'islamic',quran:'islamic',adhkar:'islamic',dua:'islamic'};
    var key=ALIAS[h]||h;
    var b=document.querySelector('.tab[data-tab="'+key+'"]');
    if(b) try{ b.click(); }catch(e){}
  }
  document.addEventListener('DOMContentLoaded',function(){ setTimeout(openFromHash,700); });
  window.addEventListener('load',function(){ setTimeout(openFromHash,300); });
  /* القسم الإسلامي: شبكة واحدة في المرة — ٧ أقسام في المستوى الأول، ٤ أوضاع جوه القرآن */
  (function(){
    function syncIsl(){
      var row=document.getElementById('islSectionsRow');
      var tabs=document.querySelector('#panel-islamic .qr-tabs')||document.querySelector('.qr-tabs');
      var mounts=document.getElementById('islSecMounts');
      var inSec=false;
      /* 2026-12-28: skinah بيتفتح افتراضيًا من blk-07 — مايتحسبش «قسم مفتوح» إلا لو هو المختار،
         وإلا شبكة السبعة تفضل مقفولة على #islamic وكارت القرآن يختفي (كان بياخد 12 مؤقت للالتفاف) */
      /* 2026-12-28: #islSec-quran حاوية فاضية (مفيش محتوى جواها) و#islSec-skinah بيتفتح افتراضيًا —
         الاتنين مايتحسبوش «قسم مفتوح»، وإلا شبكة السبعة تتقفل وكارت القرآن يختفي على #islamic */
      if(mounts) inSec=[].slice.call(mounts.children).some(function(m){ return !m.hidden && m.id!=="islSec-quran" && (m.id!=="islSec-skinah" || window.__islSel==="skinah"); });
      var quranOpen=!!(window.__islSel==='quran' && inSec);
      if(row) row.style.setProperty('display', inSec?'none':'','important');
      /* أوضاع القرآن تظهر بس جوه قسم القرآن — في المستوى الأول ٧ أقسام بس */
      if(tabs) tabs.style.setProperty('display','none','important');
    }
    window.__syncIsl=syncIsl;
    document.addEventListener('click',function(e){
      var t=e.target&&e.target.closest?e.target.closest('[data-isl],.qr-tab,#islBackBtn'):null;
      if(!t) return;
      [80,400,1200].forEach(function(ms){ setTimeout(syncIsl,ms); });
    },true);
    [800,2000,4000].forEach(function(ms){ setTimeout(syncIsl,ms); });
  })();
})();

/* ===== inline block 18 ===== */
performance.mark("iblk2_s");
(function(){
  var bar=document.getElementById("prayerBar"); if(!bar) return;
  var audio=document.getElementById("aqAudio"); if(!audio) return;
  /* every new source starts non-looping; the adhkar player turns loop on after it starts */
  try{ var __origPlay=window.__aqPlay; if(typeof __origPlay==="function"){ window.__aqPlay=function(n,u,f){ audio.loop=false; if(audio.dataset){ audio.dataset.name=n||""; audio.dataset.live="1"; } return __origPlay.apply(window,arguments); }; } }catch(_){}
  var T=function(a,e){ try{ return localStorage.getItem("aq_lang")==="en"?e:a; }catch(_){ return a; } };

  /* ---- button next to the radio button ---- */
  var btn=document.createElement("button");
  btn.type="button"; btn.id="pbAdhkar"; btn.innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.4c-3.6 0-6.5 2.6-6.5 5.9 0 2.2 1.2 3.7 2.4 5.1.9 1 1.6 2 1.6 3.1v.6h5v-.6c0-1.1.7-2.1 1.6-3.1 1.2-1.4 2.4-2.9 2.4-5.1 0-3.3-2.9-5.9-6.5-5.9z"/><path d="M9.6 20.6h4.8"/></svg>'; btn.setAttribute("aria-label","الأذكار المسموعة — أذكار ورقية وأذان"); btn.title="الأذكار المسموعة";
  var radioBtn=document.getElementById("pbPlay");
  /* قبل زرار الإذاعة: عشان adhan.js بيحط كارت «اسمع الأذان» بعد pbPlay، فزرارنا يفضل ملزوق في pbPlay */
  /* اللمبة اتشالت خلاص: السبحة في شيت الأدوات بقت البديل — الزرار مبيتحطش في الصفحة */
  btn.style.display="none";

  /* ---- player strip (progress · speed · download · stop) ---- */
  var strip=document.createElement("div"); strip.id="aqBar"; strip.className="aqp";
  var RATES=[0.75,1,1.25,1.5,2];
  function rateLbl(v){ return String(v).replace(".", "٫")+"×"; }
  strip.innerHTML=
    '<div class="lqp-t" id="aqName"></div>'+
    '<span class="lqp-live"><span class="dotp" aria-hidden="true"></span>بث مباشر <span id="aqConn" hidden>· بيتصل…</span></span>'+
    '<div class="lqp-seek"><span class="lqp-time" id="aqCur">٠:٠٠</span>'+
      '<input type="range" id="aqSeek" min="0" max="1000" value="0" aria-label="شريط التقدم">'+
      '<span class="lqp-time" id="aqDur">٠:٠٠</span></div>'+
    '<div class="lqp-ctl">'+
      '<button type="button" id="aqPrev" aria-label="السابق">⏮</button>'+
      '<button type="button" id="aqPlay" aria-label="تشغيل أو إيقاف">⏸</button>'+
      '<button type="button" id="aqNext" aria-label="التالي">⏭</button>'+

      '<span class="lqp-vol"><input type="range" id="aqVol" min="0" max="100" value="100" aria-label="مستوى الصوت"></span>'+
      '<a id="aqDl" download aria-label="تحميل الملف" href="#">⬇</a>'+
      '<button type="button" id="aqClose" aria-label="إغلاق المشغّل">✕</button>'+
    '</div>';
  document.body.appendChild(strip);

  var nameEl=document.getElementById("aqName"), seek=document.getElementById("aqSeek"),
      curEl=document.getElementById("aqCur"), durEl=document.getElementById("aqDur"),
      dlEl=document.getElementById("aqDl"), playBtn2=document.getElementById("aqPlay"),
      prevBtn=document.getElementById("aqPrev"), nextBtn=document.getElementById("aqNext"),
      volEl=document.getElementById("aqVol");

  /* ---- speed: saved choice, buttons not a select ---- */
  var sp=1; try{ sp=parseFloat(localStorage.getItem("aq_speed")||"1")||1; }catch(_){}
  if(RATES.indexOf(sp)<0) sp=1;
  var rateSel=document.getElementById("aqRate");
  function paintRate(){ if(rateSel) rateSel.value=String(sp); }
  function setRate(v){ sp=v; audio.playbackRate=v; paintRate(); try{ localStorage.setItem("aq_speed",String(v)); }catch(_){} }
  setRate(1);   /* سرعة واحدة ثابتة — مفيش اختيار */

  /* ---- volume ---- */
  var vol=1; try{ vol=parseFloat(localStorage.getItem("aq_vol")||"1"); if(!isFinite(vol)) vol=1; }catch(_){ vol=1; }
  audio.volume=Math.max(0,Math.min(1,vol)); volEl.value=String(Math.round(audio.volume*100));
  volEl.oninput=function(){ var v=Math.max(0,Math.min(1,(+this.value)/100)); audio.volume=v; try{ localStorage.setItem("aq_vol",String(v)); }catch(_){} };

  function fmt(s){ s=Math.max(0,Math.floor(s||0)); var m=Math.floor(s/60), x=s%60; return m+":"+(x<10?"0":"")+x; }
  function show(){
    if(!audio.dataset.name){ strip.classList.remove("on"); return; }
    nameEl.textContent=audio.dataset.name;
    strip.classList.add("on");
    strip.classList.toggle("live", audio.dataset.live==="1");
    try{ document.body.style.paddingBottom=(strip.offsetHeight+78)+"px"; }catch(_){}
  }
  function hide(){ strip.classList.remove("on"); try{ document.body.style.paddingBottom=""; }catch(_){} }
  function paintPlay(){ playBtn2.textContent = audio.paused ? "▶" : "⏸"; playBtn2.setAttribute("aria-label", audio.paused?"تشغيل":"إيقاف مؤقت"); }
  audio.addEventListener("timeupdate",function(){
    var d=audio.duration;
    if(!isFinite(d)||d<=0){ curEl.textContent="٠:٠٠"; durEl.textContent=""; return; }
    seek.value=String(Math.round(audio.currentTime/d*1000));
    curEl.textContent=fmt(audio.currentTime); durEl.textContent=fmt(d);
  });
  seek.addEventListener("input",function(){ var d=audio.duration; if(isFinite(d)&&d>0) audio.currentTime=(+seek.value/1000)*d; });
  audio.addEventListener("loadstart",function(){ var c=document.getElementById("aqConn"); if(c) c.hidden=false; });
  audio.addEventListener("playing",function(){ var c=document.getElementById("aqConn"); if(c) c.hidden=true; show(); paintPlay();
    try{ nameEl.textContent=audio.dataset.name||""; nameEl.setAttribute("title", audio.dataset.name||""); }catch(_){} try{ nameEl.textContent=audio.dataset.name||""; dlEl.href=audio.currentSrc||audio.src||"#"; }catch(_){} btn.classList.add("on"); });
  audio.addEventListener("pause",function(){ paintPlay(); if(audio.ended&&!audio.loop) hide(); });
  audio.addEventListener("emptied",function(){ hide(); btn.classList.remove("on"); });
  playBtn2.onclick=function(){ if(audio.paused){ var pr=audio.play(); if(pr&&pr.catch) pr.catch(function(){}); } else { audio.pause(); } };

  /* ---- قائمة تشغيل للـ⏮/⏭: اللي بيشغّل بيحددها، ولو مفيش بنتحرك ١٥ ثانية ---- */
  var Q=null, QI=0;
  window.__aqQueue=function(items,index){ Q=(items||[]).slice(); QI=index||0; };
  function step(d){
    if(Q && Q.length>1){ QI=(QI+d+Q.length)%Q.length; var it=Q[QI]; if(it&&window.__aqPlayFile) window.__aqPlayFile(it.name,it.url,it.loop); return; }
    var t=(audio.currentTime||0)+d*15; if(isFinite(audio.duration)&&audio.duration>0) t=Math.max(0,Math.min(audio.duration,t)); else t=Math.max(0,t);
    try{ audio.currentTime=t; }catch(_){}
  }
  var closeBtn=document.getElementById("aqClose");
  if(closeBtn) closeBtn.onclick=function(){
    try{ audio.pause(); }catch(_){}
    try{ audio.removeAttribute("src"); audio.load(); }catch(_){}
    if(audio.dataset) audio.dataset.name="";
    hide(); btn.classList.remove("on");
    try{ if(window.__aqQueue) window.__aqQueue([],0); }catch(_){}
  };
  prevBtn.onclick=function(){ step(-1); };
  nextBtn.onclick=function(){ step(1); };

  /* ---- adhkar sheet ---- */
  var sheet=document.getElementById("adhSheet"), listEl=document.getElementById("adhList"),
      errEl=document.getElementById("adhErr"), loopChk=document.getElementById("adhLoopChk");
  var ITEMS=null, curId=null;
  /* single player for the whole site: radio, adhkar and ruqyah all go through here */
  window.__aqPlayFile=function(name,url,loop,live){
    try{ if(window.AQ_AUDIO_STOP_ALL) window.AQ_AUDIO_STOP_ALL(audio); }catch(_){}
    try{ audio.pause(); }catch(_){}
    if(audio.dataset){ audio.dataset.name=name||""; audio.dataset.live=live?"1":"0"; }
    strip.classList.toggle("live", !!live);
    audio.src=url; audio.loop=!!loop;
    var pr=audio.play();
    if(pr&&pr.catch) pr.catch(function(){});
    show();
  };
  window.__aqIsPlaying=function(){ return !!(audio.currentSrc||audio.src) && !audio.paused; };
  function markRow(id){ curId=id; Array.prototype.forEach.call(listEl.querySelectorAll(".adhRow"),function(r){ r.classList.toggle("on", r.getAttribute("data-id")===id); }); }
  function close(){ sheet.classList.remove("open"); }
  document.getElementById("adhX").onclick=close;
  sheet.addEventListener("click",function(e){ if(e.target===sheet) close(); });
  document.addEventListener("keydown",function(e){ if(e.key==="Escape") close(); });

  function paintList(){
    listEl.innerHTML="";
    ITEMS.forEach(function(x){
      var b=document.createElement("button"); b.type="button"; b.className="adhRow"; b.setAttribute("data-id",x.id);
      var t=document.createElement("span"); t.className="t";
      var nm=document.createElement("b"); nm.textContent=x.name; t.appendChild(nm);
      var sub=document.createElement("span");
      var rec=(x.reciter && x.reciter.indexOf("غير")!==0)?x.reciter:T("قارئ غير مذكور على المصدر","Reciter not stated in the source");
      sub.textContent=rec+" · "+fmt(x.duration_sec);
      t.appendChild(sub);
      var p=document.createElement("span"); p.className="p"; p.textContent="▶";
      b.appendChild(t); b.appendChild(p);
      b.onclick=function(){ play(x); };
      listEl.appendChild(b);
    });
  }
  function play(x){
    errEl.hidden=true;
    var url="adhkar/"+x.file;
    if(audio.dataset) audio.dataset.name=x.name;
    /* play directly: keeps the radio button as a radio button, and stops anything else first */
    try{ if(window.AQ_AUDIO_STOP_ALL) window.AQ_AUDIO_STOP_ALL(audio); }catch(_){}
    audio.pause();
    if(audio.dataset) audio.dataset.live="0";
    audio.src=url; audio.loop=!!loopChk.checked;
    if(audio.dataset) audio.dataset.name=x.name;
    var pr=audio.play();
    if(pr&&pr.catch) pr.catch(function(){ errEl.hidden=false; errEl.textContent=T("الملف مش راضي يشتغل — جرّب تاني.","The file would not play — try again."); });
    markRow(x.id);
    show();
  }
  function openSheet(){
    sheet.classList.add("open"); btn.classList.add("on");
    if(ITEMS){ return; }
    errEl.hidden=false; errEl.textContent=T("بيتحمّل…","Loading…");
    var base="adhkar/adhkar.json?v="+encodeURIComponent(document.documentElement.getAttribute("data-build")||"");
    var tries=3;
    (function grab(){
      fetch(base+"&r="+Math.random().toString(36).slice(2),{cache:"no-store"})
        .then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); })
        .then(function(j){ ITEMS=(j||[]).slice(); if(!ITEMS.length) throw new Error("empty"); errEl.hidden=true; errEl.textContent=""; paintList(); })
        .catch(function(e){ tries--; if(tries>0){ setTimeout(grab,400); return; } ITEMS=null; errEl.hidden=false; errEl.textContent=T("قائمة الأذكار مش راضية تتحمّل — اقفل وافتح تاني.","The adhkar list did not load — close and reopen."); });
    })();
  }
  btn.onclick=function(){
    if(sheet.classList.contains("open")){ close(); return; }
    openSheet();
  };
  audio.addEventListener("error",function(){ if(audio.dataset&&audio.dataset.name){ errEl.hidden=false; errEl.textContent=T("الملف مش راضٍ يشتغل — جرّب ذكر تاني.","The file would not play — try another."); } });
})();

performance.mark("iblk2_e");try{performance.measure("iblk2","iblk2_s","iblk2_e");}catch(e){}

/* ===== inline block 19 ===== */
(function(){
  var sheet=document.getElementById("fuelSheet"); if(!sheet) return;
  var listEl=document.getElementById("fList"), metaEl=document.getElementById("fMeta"), footEl=document.getElementById("fFoot");
  var DATA=null, LOADING=false;
  function ar(n){ return String(n).replace(/[0-9]/g,function(d){ return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }
  function num(v,dec){
    if(v==null||v==="") return "—"; var s=Number(v); if(!isFinite(s)) return "—";
    var t=s.toFixed(dec==null?2:dec).replace(/\.00$/,""); var p=t.split(".");
    p[0]=p[0].replace(/\B(?=(\d{3})+(?!\d))/g,"٬"); return ar(p.join("٫"));
  }
  function pct(v){ var s=Number(v); if(!isFinite(s)) return ""; return ar((s>0?"+":"")+s.toFixed(2).replace(".","٫"))+"٪"; }
  function esc(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
  function dAr(iso){ try{ var d=new Date(iso); if(isNaN(d.getTime())) return String(iso||""); var m=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"]; return ar(d.getDate())+" "+m[d.getMonth()]+" "+ar(d.getFullYear()); }catch(e){ return String(iso||""); } }
  function row(it){
    var up=(it.direction_code==="up");
    var dir=(it.direction||"").trim();
    var chg;
    if(!dir || dir==="من غير تغيير" || Number(it.change)===0){
      chg='<span class="fChg flat">من غير تغيير</span>';
    } else {
      chg='<span class="fChg '+(up?"up":"flat")+'">'+(up?"▲ ":"▼ ")+ar((Number(it.change)>0?"+":"−")+String(Math.abs(Number(it.change))).replace(".","٫"))+' جنيه · '+pct(it.change_percent)+' · آخر تغيير: '+esc(dAr(it.last_change_date))+'</span>';
    }
    var extra='';
    if(it.previous_price!=null){ extra+='<span class="fSmall">قبلها: '+num(it.previous_price)+' جنيه'+(it.previous_change_date?(' (اللي قبلها '+dAr(it.previous_change_date)+')'):'')+'</span>'; }
    extra+='<span class="fSmall">الزيادة الجاية: '+esc(it.next_change||"مفيش موعد معلن")+'</span>';
    var src=(it.source&&it.source.url)?('<span class="fSmall">المصدر: '+esc(it.source.name||"")+'</span>'):'';
    var href=(it.source&&it.source.url)?esc(it.source.url):"#";
    return '<a class="fCard" href="'+href+'" target="_blank" rel="noopener nofollow">'
      +'<span class="fTop"><span class="fLabel">'+esc(it.name||it.id)+'</span>'
      +'<span class="fPrice">'+num(it.price)+'<span class="u">'+esc(it.unit||"جنيه")+'</span></span></span>'
      +chg+extra+src+'</a>';
  }
  function render(){
    if(!DATA) return;
    var items=DATA.items||[];
    metaEl.innerHTML=(DATA.status_now?esc(DATA.status_now)+'<br>':"")+'<b>'+num(items.length,0)+' أصناف</b> · آخر تحديث للملف: '+esc(dAr(DATA.updated_at||DATA.as_of));
    var lc=DATA.last_change||{}, nc=DATA.next_change||{};
    var warn='';
    if(lc.date) warn+='<div class="fNote">آخر تحريك للأسعار: <b>'+esc(dAr(lc.date))+'</b> ('+esc(lc.type||"")+'). '+esc(lc.official_basis||"")+'</div>';
    if(nc.status||nc.official_statement) warn+='<div class="fNote">الزيادة الجاية: <b>'+esc(nc.status||"مفيش موعد معلن")+'</b>. '+esc(nc.official_statement||"")+(nc.has_announced_increase_date?"":" <b>موعد المراجعة ده مش قرار زيادة.</b>")+'</div>';
    listEl.innerHTML=warn+items.map(row).join("");
    footEl.innerHTML='<button type="button" class="fGo" id="fGo">افتح قسم العملات والوقود</button>';
    var go=document.getElementById("fGo");
    if(go) go.onclick=function(){ close(); var t=document.querySelector('.tab[data-tab="fx"]'); if(t) t.click(); };
  }
  function load(){
    if(DATA){ render(); return; } if(LOADING) return; LOADING=true;
    listEl.innerHTML='<div class="fMeta">بيحمّل…</div>';
    var b=encodeURIComponent(document.documentElement.getAttribute("data-build")||"");
    fetch("fuel.json?v="+b,{cache:"no-store"}).then(function(r){ return r.ok?r.json():null; }).then(function(j){
      LOADING=false;
      if(!j||!j.items){ listEl.innerHTML='<div class="fMeta">أسعار الوقود مش متاحة دلوقتي.</div>'; return; }
      DATA=j; render(); fillChip();
    }).catch(function(){ LOADING=false; listEl.innerHTML='<div class="fMeta">أسعار الوقود مش متاحة دلوقتي.</div>'; });
  }
  function fillChip(){
    var el=document.getElementById("hFuelVal"); if(!el||!DATA||!DATA.items) return;
    var it=DATA.items.filter(function(x){ return x.id==="gasoline_92"; })[0]||DATA.items[0];
    if(it&&it.price!=null) el.textContent=num(it.price);
  }
  function open(){ sheet.classList.add("open"); document.body.style.overflow="hidden"; load(); }
  function close(){ sheet.classList.remove("open"); document.body.style.overflow=""; }
  window.__fuelSheetOpen=open;
  var x=document.getElementById("fX"); if(x) x.onclick=close;
  sheet.addEventListener("click",function(e){ if(e.target===sheet) close(); });
  document.addEventListener("keydown",function(e){ if(e.key==="Escape"&&sheet.classList.contains("open")) close(); });
  document.addEventListener("click",function(e){
    var a=e.target&&e.target.closest?e.target.closest("#hFuel"):null;
    if(!a) return; e.preventDefault(); open();
  },true);
  /* رقم الزرار من الملف نفسه، مش محفور في الكود */
  var b=encodeURIComponent(document.documentElement.getAttribute("data-build")||"");
  fetch("fuel.json?v="+b,{cache:"no-store"}).then(function(r){ return r.ok?r.json():null; }).then(function(j){ if(j&&j.items){ DATA=j; fillChip(); } }).catch(function(){});
})();

/* ===== inline block 20 ===== */
(function(){
  var btn=document.getElementById("pbDate"), pop=document.getElementById("datePop");
  if(!btn||!pop) return;
  var HIJ=["محرم","صفر","ربيع الأول","ربيع الآخر","جمادى الأولى","جمادى الآخرة","رجب","شعبان","رمضان","شوال","ذو القعدة","ذو الحجة"];
  var COP=["توت","بابه","هاتور","كيهك","طوبة","أمشير","برمهات","برمودة","بشنس","بؤونة","أبيب","مسرى","النسئ"];
  var GRE=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  function ar(n){ return String(n).replace(/[0-9]/g,function(d){ return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }
  function parts(d,cal){
    try{
      var f=new Intl.DateTimeFormat("en-u-ca-"+cal,{day:"numeric",month:"numeric",year:"numeric",timeZone:"Africa/Cairo"});
      var o={}; f.formatToParts(d).forEach(function(p){ o[p.type]=p.value; });
      return {d:parseInt(o.day,10), m:parseInt(o.month,10), y:parseInt(o.year,10)};
    }catch(e){ return null; }
  }
  function greg(d){
    try{
      var f=new Intl.DateTimeFormat("en-GB",{day:"numeric",month:"numeric",year:"numeric",timeZone:"Africa/Cairo"});
      var o={}; f.formatToParts(d).forEach(function(p){ o[p.type]=p.value; });
      return {d:parseInt(o.day,10), m:parseInt(o.month,10), y:parseInt(o.year,10)};
    }catch(e){ return {d:d.getDate(),m:d.getMonth()+1,y:d.getFullYear()}; }
  }
  function paint(){
    var now=new Date();
    var g=greg(now), h=parts(now,"islamic-umalqura"), c=parts(now,"coptic");
    var _EN=window.__isEn();
    var GEM=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    var gTxt=_EN?(g.d+" "+GEM[g.m-1]+" "+g.y):(ar(g.d)+" "+GRE[g.m-1]+" "+ar(g.y));
    btn.textContent=_EN?(g.d+" "+GEM[g.m-1]):(ar(g.d)+" "+GRE[g.m-1]);   /* مختصر جنب الساعة */
    btn.setAttribute("aria-label","التاريخ: "+gTxt);
    pop.innerHTML='<div class="drow"><span class="dk">ميلادي</span><span class="dv">'+gTxt+'</span></div>'
      +(h?('<div class="drow"><span class="dk">هجري (أم القرى)</span><span class="dv">'+ar(h.d)+" "+HIJ[h.m-1]+" "+ar(h.y)+'</span></div>'):'')
      +(c?('<div class="drow"><span class="dk">قبطي</span><span class="dv">'+ar(c.d)+" "+COP[c.m-1]+" "+ar(c.y)+'</span></div>'):'');
  }
  function place(){
    var r=btn.getBoundingClientRect();
    /* ممنوع يغطي الهيدر: أقل ارتفاع = ارتفاع الهيدر المقاس + ٦px */
    var hh=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hdr-h"))||52;
    var minTop=hh+6;
    var top=Math.max(minTop,Math.min(r.bottom+6, window.innerHeight-160));
    if(window.innerWidth<=520){ pop.style.left="8px"; pop.style.right="8px"; pop.style.top=Math.round(top)+"px"; return; }
    pop.style.right=""; pop.style.left=Math.round(Math.max(8,Math.min(r.left, window.innerWidth-260)))+"px"; pop.style.top=Math.round(top)+"px";
  }
  function open(){ paint(); place(); pop.classList.add("open"); btn.setAttribute("aria-expanded","true"); }
  function close(){ pop.classList.remove("open"); btn.setAttribute("aria-expanded","false"); }
  btn.addEventListener("click",function(e){ e.stopPropagation(); pop.classList.contains("open")?close():open(); });
  document.addEventListener("click",function(e){ if(!pop.classList.contains("open")) return; if(!e.target.isConnected) return; if(pop.contains(e.target)||(e.target.closest&&e.target.closest("#pbDate"))) return; close(); });
  document.addEventListener("keydown",function(e){ if(e.key==="Escape") close(); });
  function nextMidnight(){
    var now=new Date(), n=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1,0,0,30);
    setTimeout(function(){ paint(); nextMidnight(); }, Math.max(30000, n-now));
  }
  document.addEventListener("visibilitychange",function(){ if(!document.hidden) paint(); });
  paint(); nextMidnight();
})();

/* ===== inline block 21 ===== */
(function(){
  var list=document.getElementById('dmTasList'), head=document.getElementById('dmTasbih');
  if(!list||!head) return;
  var ITEMS=null, KEY='tasbih_v1';
  function ar(v){ if(window.__isEn&&window.__isEn()) return String(v); return String(v).replace(/[0-9]/g,function(d){ return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[+d]; }); }
  function esc(x){ return String(x==null?'':x).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  function state(){ try{ return JSON.parse(localStorage.getItem(KEY)||'{}')||{}; }catch(_){ return {}; } }
  function save(o){ try{ localStorage.setItem(KEY,JSON.stringify(o)); }catch(_){} }
  function get(id){ var s=state(); return s[id]||{n:0,goal:0}; }
  function set(id,o){ var s=state(); s[id]=o; save(s); }
  function countTxt(st){ return ar(st.n)+' / '+(st.goal===0?'\u221e':ar(st.goal)); }
  function label(id,item){ var st=get(id), n=item.querySelector('.ts-count'); if(n) n.textContent=countTxt(st); }
  function paint(){
    if(!ITEMS) return;
    list.innerHTML=ITEMS.map(function(it){
      var st=get(it.id);
      var sec=(it.duration_sec==null?'':esc(it.duration_sec)+(window.__isEn()?'s':' \u062b'));
      return '<div class="ts-item" data-id="'+esc(it.id)+'">'
        + '<button class="ts-tap" type="button"><span class="ts-name">'+esc(it.name)+'</span>'
        + '<span class="ts-count">'+countTxt(st)+'</span></button>'
        + '<div class="ts-meta">'+sec+(sec&&it.reciter?' \u00b7 ':'')+esc(it.reciter||'')+'</div>'
        + '<div class="ts-row">'
        + '<button class="ts-goal" data-goal="33" type="button"'+(st.goal===33?' aria-pressed="true"':'')+'>'+ar(33)+'</button>'
        + '<button class="ts-goal" data-goal="100" type="button"'+(st.goal===100?' aria-pressed="true"':'')+'>'+ar(100)+'</button>'
        + '<button class="ts-goal" data-goal="0" type="button"'+(st.goal===0?' aria-pressed="true"':'')+'>'+(window.__isEn&&window.__isEn()?'Open':'\u0645\u0641\u062a\u0648\u062d')+'</button>'
        + '<button class="ts-reset" type="button">'+(window.__isEn&&window.__isEn()?'Reset':'\u0635\u0641\u0631')+'</button>'
        + '<button class="ts-play" type="button" aria-label="\u0627\u0633\u0645\u0639">\u25b6</button></div></div>';
    }).join('');
  }
  function load(){
    if(ITEMS){ list.hidden=false; return; }
    list.hidden=false;
    list.innerHTML='<div class="dst">\u0628\u064a\u062a\u062d\u0645\u0651\u0644\u2026</div>';
    var b=document.documentElement.getAttribute('data-build')||'';
    fetch('adhkar/adhkar.json'+(b?'?v='+encodeURIComponent(b):''),{cache:'no-store'})
      .then(function(r){ if(!r.ok) throw 0; return r.json(); })
      .then(function(j){ ITEMS=(j||[]).slice(); if(!ITEMS.length) throw 0; paint(); })
      .catch(function(){ list.innerHTML='<div class="dst">\u0642\u0627\u064a\u0645\u0629 \u0627\u0644\u0623\u0630\u0643\u0627\u0631 \u0645\u0634 \u0631\u0627\u0636\u064a\u0629 \u062a\u062a\u062d\u0645\u0651\u0644 \u2014 \u0627\u0642\u0641\u0644 \u0648\u0627\u0641\u062a\u062d \u062a\u0627\u0646\u064a.</div>'; });
  }
  head.addEventListener('click',function(e){ e.stopPropagation(); if(list.hidden){ load(); } else { list.hidden=true; } });
  list.addEventListener('click',function(e){
    e.stopPropagation();
    var item=e.target.closest?e.target.closest('.ts-item'):null; if(!item) return;
    var id=item.getAttribute('data-id');
    if(e.target.closest('.ts-play')){
      var it=ITEMS.filter(function(x){ return x.id===id; })[0];
      if(it&&typeof window.__aqPlay==='function'){ try{ window.__aqPlay(it.name,'adhkar/'+it.file,[]); }catch(_){} }
      return;
    }
    var g=e.target.closest('.ts-goal');
    if(g){
      var st0=get(id); st0.goal=Number(g.getAttribute('data-goal'))||0; set(id,st0);
      var bs=item.querySelectorAll('.ts-goal');
      for(var i=0;i<bs.length;i++){ if(bs[i]===g) bs[i].setAttribute('aria-pressed','true'); else bs[i].removeAttribute('aria-pressed'); }
      label(id,item); return;
    }
    if(e.target.closest('.ts-reset')){ var r=get(id); r.n=0; set(id,r); item.classList.remove('done'); label(id,item); return; }
    if(e.target.closest('.ts-tap')){
      var st=get(id); st.n=(st.n||0)+1;
      if(st.goal>0 && st.n>=st.goal){
        set(id,{n:0,goal:st.goal});
        item.classList.add('done');
        try{ if(navigator.vibrate) navigator.vibrate(30); }catch(_){}
        var nEl=item.querySelector('.ts-count'); if(nEl) nEl.textContent='\u062a\u0645 \u2713';
        setTimeout(function(){ item.classList.remove('done'); label(id,item); },1100);
        return;
      }
      set(id,st); label(id,item);
    }
  });
})();

/* ===== inline block 22 ===== */
performance.mark("iblk4_s");
(function(){
  var TABS=['apts','jobs','govviews','offers','gold','jewel','clothes','shoes','housing','courses','news','used','radio','tv','islamic','quran','hadith','adhan','hajj'];
  var rotTimer=null, rotOn=false;
  function tabButtons(){ return [].slice.call(document.querySelectorAll('.tab[data-tab]')); }
  function curTab(){ var a=document.querySelector('.tab.active[data-tab]'); return a?a.getAttribute('data-tab'):null; }
  function goTab(k){ var b=document.querySelector('.tab[data-tab="'+k+'"]'); if(b){ b.click(); try{ b.scrollIntoView({block:'nearest',inline:'center'}); }catch(e){} return true; } return false; }
  function stepTab(dir){
    var bs=tabButtons(); if(!bs.length) return;
    var i=bs.map(function(b){return b.getAttribute('data-tab');}).indexOf(curTab());
    if(i<0) i=0;
    var n=(i+dir+bs.length)%bs.length;
    bs[n].click();
  }
  function buildBar(){
    if(document.getElementById('tvBar')) return;
    var bar=document.createElement('div'); bar.id='tvBar'; bar.setAttribute('role','toolbar');
    bar.setAttribute('aria-label','وضع التلفزيون');
    var nm=document.createElement('span'); nm.className='tvname'; nm.id='tvName'; bar.appendChild(nm);
    var rot=document.createElement('button'); rot.type='button'; rot.id='tvRot'; rot.textContent='تبديل تلقائي';
    rot.onclick=function(){ rotOn=!rotOn; rot.classList.toggle('on',rotOn); setRot(); };
    bar.appendChild(rot);
    var l=document.createElement('button'); l.type='button'; l.setAttribute('data-k','prev'); l.textContent='◀'; l.setAttribute('aria-label','القسم السابق'); l.onclick=function(){ stepTab(-1); }; bar.appendChild(l);
    var r=document.createElement('button'); r.type='button'; r.setAttribute('data-k','next'); r.textContent='▶'; r.setAttribute('aria-label','القسم التالي'); r.onclick=function(){ stepTab(1); }; bar.appendChild(r);
    var x=document.createElement('button'); x.type='button'; x.setAttribute('data-k','close'); x.textContent='اقفل ✕'; x.onclick=exitTV; bar.appendChild(x);
    var d=document.createElement('div'); d.id='tvDots'; d.style.cssText='display:flex;align-items:center;gap:5px;margin-inline-start:8px;flex-wrap:wrap;max-width:40vw';
    bar.appendChild(d);
    document.body.appendChild(bar);
  }
  function setRot(){
    if(rotTimer){ clearInterval(rotTimer); rotTimer=null; }
    if(rotOn){ rotTimer=setInterval(function(){ stepTab(1); paintDots(); }, 15000); }
    paintDots();
  }
  function paintDots(){
    var d=document.getElementById('tvDots'); if(!d) return;
    var bs=tabButtons(); if(!bs.length) return;
    var i=bs.map(function(b){return b.getAttribute('data-tab');}).indexOf(curTab());
    if(d.children.length!==bs.length){
      d.innerHTML='';
      bs.forEach(function(b,k){ var s=document.createElement('i'); s.style.cssText='width:7px;height:7px;border-radius:99px;background:rgba(255,255,255,.28);display:inline-block'; d.appendChild(s); });
    }
    for(var k=0;k<d.children.length;k++) d.children[k].style.background=(k===i)?'#2dd4bf':'rgba(255,255,255,.28)';
    var rb=document.getElementById('tvRot'); if(rb) rb.classList.toggle('on',rotOn);
  }
  function tvLabels(){
    var en=(window.__isEn&&window.__isEn());
    var rb=document.getElementById('tvRot'); if(rb) rb.textContent=en?'Auto-rotate':'تبديل تلقائي';
    var bar=document.getElementById('tvBar'); if(!bar) return;
    var bs=bar.querySelectorAll('button');
    for(var i=0;i<bs.length;i++){
      var b=bs[i], k=b.getAttribute('data-k');
      if(k==='prev'){ b.textContent='◀'; b.setAttribute('aria-label',en?'Previous section':'القسم السابق'); }
      else if(k==='next'){ b.textContent='▶'; b.setAttribute('aria-label',en?'Next section':'القسم التالي'); }
      else if(k==='close'){ b.textContent=en?'Close ✕':'اقفل ✕'; }
    }
  }
  function syncName(){
    tvLabels();
    var n=document.getElementById('tvName'); if(!n) return;
    var b=document.querySelector('.tab.active[data-tab]');
    var lab=b?(b.textContent||'').replace(/\s+/g,' ').replace(/\(?\d[\d,]*\)?/g,'').trim():'';
    var pre=(window.__isEn&&window.__isEn())?'TV mode':'وضع التلفزيون';
    n.textContent=pre+(lab?(' · '+lab):'');
  }
  function enterTV(){
    buildBar();
    document.documentElement.classList.add('tv-mode');
    if(!rotOn){ rotOn=true; setRot(); }
    syncName(); paintDots();
    try{ if(document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function(){}); }catch(e){}
    window.scrollTo(0,0);
    try{ window.dispatchEvent(new CustomEvent('aq-tv',{detail:{on:true}})); }catch(e){}
  }
  function exitTV(){
    document.documentElement.classList.remove('tv-mode');
    rotOn=false; setRot();
    var rb=document.getElementById('tvRot'); if(rb) rb.classList.remove('on');
    try{ if(document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function(){}); }catch(e){}
    try{ window.dispatchEvent(new CustomEvent('aq-tv',{detail:{on:false}})); }catch(e){}
  }
  /* أي قايمة بتتبني بعد تطبيق اللغة لازم تمر على نفس الترجمة */
  (function(){
    var t=null;
    var run=function(){ try{ if(window.__translateOptions) window.__translateOptions(document); }catch(e){} };
    try{
      new MutationObserver(function(recs){
        var hit=false;
        for(var i=0;i<recs.length;i++){ var r=recs[i]; if(r.addedNodes){ for(var j=0;j<r.addedNodes.length;j++){ var n=r.addedNodes[j]; if(n.nodeType===1 && (n.tagName==='OPTION'||(n.querySelector&&n.querySelector('option')))){ hit=true; break; } } } if(hit) break; }
        if(hit){ clearTimeout(t); t=setTimeout(run,300); }
      }).observe(document.body,{childList:true,subtree:true});
    }catch(e){}
    document.addEventListener('click',function(ev){ var b=ev.target&&ev.target.closest?ev.target.closest('.tab,select'):null; if(b) setTimeout(run,500); },true);
  })();
  window.__tvEnter=enterTV; window.__tvExit=exitTV;
  document.addEventListener('keydown',function(e){
    if(!document.documentElement.classList.contains('tv-mode')) return;
    var k=e.key;
    if(k==='ArrowRight'){ e.preventDefault(); stepTab(1); syncName(); }
    else if(k==='ArrowLeft'){ e.preventDefault(); stepTab(-1); syncName(); }
    else if(k==='ArrowDown'){ e.preventDefault(); window.scrollBy(0,Math.round(window.innerHeight*0.8)); }
    else if(k==='ArrowUp'){ e.preventDefault(); window.scrollBy(0,-Math.round(window.innerHeight*0.8)); }
    else if(k==='Enter'){ var a=document.activeElement; if(a&&a!==document.body){ if(a.click) a.click(); } }
    else if(k==='Escape'){ exitTV(); }
    else if(k==='t'||k==='T'){ var rb=document.getElementById('tvRot'); if(rb) rb.click(); }
    else if(k===' '||k==='Spacebar'){ e.preventDefault(); var rb2=document.getElementById('tvRot'); if(rb2) rb2.click(); }
  },true);
  document.addEventListener('click',function(ev){ if(document.documentElement.classList.contains('tv-mode')){ syncName(); paintDots(); } },true);
  /* تايل في درج الأدوات */
  (function(){
    var tries=0;
    var iv=setInterval(function(){
      tries++;
      var grid=document.getElementById('appsGrid');
      if(grid && !document.getElementById('tvTile')){
        var wrap=document.createElement('div'); wrap.style.cssText='display:flex;flex-direction:column;align-items:center;gap:2px';
        var b=document.createElement('button'); b.type='button'; b.id='tvTile';
        b.setAttribute('aria-label','شكل التلفزيون');
        b.textContent='📺'; b.style.cssText='min-height:44px;min-width:44px;font-size:1.3rem;background:transparent;border:0;color:inherit;cursor:pointer';
        b.onclick=function(){ var sh=document.getElementById('appsSheet'); if(sh) sh.hidden=true; enterTV(); };
        var lb=document.createElement('span'); lb.className='ap-lbl'; lb.textContent='شكل التلفزيون';
        wrap.appendChild(b); wrap.appendChild(lb); grid.appendChild(wrap);
      }
      if(tries>40) clearInterval(iv);
    },250);
  })();
})();

performance.mark("iblk4_e");try{performance.measure("iblk4","iblk4_s","iblk4_e");}catch(e){}

/* ===== inline block 23 ===== */
performance.mark("iblk3_s");
(function(){
  var sheet=document.getElementById('clkSheet'), scrim=document.getElementById('clkScrim');
  var openBtn=document.getElementById('pbClock'); if(!sheet||!openBtn) return;
  function isEn(){ try{ return (localStorage.getItem('aq_lang')||'ar')==='en'; }catch(e){ return false; } }
  function T(a,e){ return isEn()?e:a; }
  function dg(n,len){ var s=String(n); while(s.length<(len||2)) s='0'+s; return isEn()?s:s.replace(/[0-9]/g,function(d){ return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[+d]; }); }
  var TZ='Africa/Cairo', iv=null, page='clock';

  /* ---------- ساعة عقارب ---------- */
  var marks=document.getElementById('clkMarks');
  if(marks){ var h=''; for(var i=0;i<12;i++){ var a=(i*30-90)*Math.PI/180, r1=(i%3===0)?76:80, r2=86;
      h+='<line x1="'+(100+Math.cos(a)*r1).toFixed(1)+'" y1="'+(100+Math.sin(a)*r1).toFixed(1)+'" x2="'+(100+Math.cos(a)*r2).toFixed(1)+'" y2="'+(100+Math.sin(a)*r2).toFixed(1)+'" stroke="currentColor" stroke-opacity="'+(i%3===0?'.7':'.35')+'" stroke-width="'+(i%3===0?3:2)+'" stroke-linecap="round"/>'; }
    marks.innerHTML=h; }
  var cH=document.getElementById('clkH'), cM=document.getElementById('clkM'), cS=document.getElementById('clkS'),
      dig=document.getElementById('clkDig'), dte=document.getElementById('clkDate');
  function zoned(now,tz){
    try{ var p=new Intl.DateTimeFormat('en-GB',{timeZone:tz,hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).formatToParts(now), o={};
      p.forEach(function(x){ o[x.type]=x.value; }); return {h:+o.hour%24,m:+o.minute,s:+o.second}; }
    catch(e){ return {h:now.getHours(),m:now.getMinutes(),s:now.getSeconds()}; }
  }
  function paintClock(){
    var now=new Date(), t=zoned(now,TZ);
    var sec=t.s+t.s*0; var hA=((t.h%12)+t.m/60)*30, mA=(t.m+t.s/60)*6, sA=t.s*6;
    if(cH) cH.setAttribute('transform','rotate('+hA+' 100 100)');
    if(cM) cM.setAttribute('transform','rotate('+mA+' 100 100)');
    if(cS) cS.setAttribute('transform','rotate('+sA+' 100 100)');
    if(dig) dig.textContent=dg(t.h)+':'+dg(t.m)+':'+dg(t.s);
    if(dte){ try{ dte.textContent=new Intl.DateTimeFormat(isEn()?'en-GB':'ar-EG',{timeZone:TZ,weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(now); }catch(e){ dte.textContent=now.toDateString(); } }
  }

  /* ---------- ستوب واتش ---------- */
  var swAcc=0, swT0=0, swRun=false, swLaps=[];
  var swDig=document.getElementById('swDig'), swGo=document.getElementById('swGo'), swLap=document.getElementById('swLap'),
      swRst=document.getElementById('swRst'), swLapsEl=document.getElementById('swLaps');
  function swMs(){ return swAcc+(swRun?(Date.now()-swT0):0); }
  function swFmt(ms){ var m=Math.floor(ms/60000), s=Math.floor(ms%60000/1000), c=Math.floor(ms%1000/10);
    return dg(m)+':'+dg(s)+'.'+dg(c); }
  function paintSw(){ if(swDig) swDig.textContent=swFmt(swMs()); }
  if(swGo) swGo.onclick=function(){ if(swRun){ swAcc=swMs(); swRun=false; swGo.textContent=T('بدء','Start'); swGo.classList.add('pri'); }
    else { swT0=Date.now(); swRun=true; swGo.textContent=T('إيقاف','Stop'); swGo.classList.remove('pri'); }
    if(swLap) swLap.disabled=!swRun; paintSw(); };
  if(swLap) swLap.onclick=function(){ if(!swRun) return; swLaps.unshift(swMs()); if(swLaps.length>30) swLaps.pop();
    var h=''; swLaps.forEach(function(v,i){ h+='<li><span>'+T('لفة ','Lap ')+dg(swLaps.length-i)+'</span><span>'+swFmt(v)+'</span></li>'; }); if(swLapsEl) swLapsEl.innerHTML=h; };
  if(swRst) swRst.onclick=function(){ swRun=false; swAcc=0; swLaps=[]; if(swGo){ swGo.textContent=T('بدء','Start'); swGo.classList.add('pri'); } if(swLap) swLap.disabled=true; if(swLapsEl) swLapsEl.innerHTML=''; paintSw(); };

  /* ---------- تايمر ---------- */
  var tmTotal=5*60000, tmEnd=0, tmRun=false, tmBeep=0;
  var tmDig=document.getElementById('tmDig'), tmGo=document.getElementById('tmGo'), tmRst=document.getElementById('tmRst');
  function tmLeft(){ return tmRun? Math.max(0,tmEnd-Date.now()) : tmTotal; }
  function tmFmt(ms){ var s=Math.round(ms/1000), m=Math.floor(s/60); s=s%60; return dg(m)+':'+dg(s); }
  function paintTm(){
    if(!tmDig) return; tmDig.textContent=tmFmt(tmLeft());
    if(tmRun&&tmLeft()<=0){ tmRun=false; if(tmGo){ tmGo.textContent=T('بدء','Start'); tmGo.classList.add('pri'); } beep(); }
  }
  function beep(){
    try{
      var AC=window.AudioContext||window.webkitAudioContext; if(!AC) return; var ctx=beep.ctx||(beep.ctx=new AC());
      var t0=ctx.currentTime;
      for(var i=0;i<3;i++){ var o=ctx.createOscillator(), g=ctx.createGain();
        o.type='sine'; o.frequency.value=880; g.gain.setValueAtTime(0.0001,t0+i*0.45);
        g.gain.exponentialRampToValueAtTime(0.35,t0+i*0.45+0.03); g.gain.exponentialRampToValueAtTime(0.0001,t0+i*0.45+0.35);
        o.connect(g); g.connect(ctx.destination); o.start(t0+i*0.45); o.stop(t0+i*0.45+0.4); }
    }catch(e){}
    try{ if(navigator.vibrate) navigator.vibrate([180,90,180]); }catch(e){}
  }
  if(tmGo) tmGo.onclick=function(){
    if(tmRun){ tmTotal=tmLeft(); tmRun=false; tmGo.textContent=T('بدء','Start'); tmGo.classList.add('pri'); }
    else { if(tmTotal<=0) return; tmEnd=Date.now()+tmTotal; tmRun=true; tmGo.textContent=T('إيقاف','Pause'); tmGo.classList.remove('pri');
      try{ var AC=window.AudioContext||window.webkitAudioContext; if(AC&&!beep.ctx) beep.ctx=new AC(); if(beep.ctx&&beep.ctx.state==='suspended') beep.ctx.resume(); }catch(e){} }
    paintTm(); };
  if(tmRst) tmRst.onclick=function(){ tmRun=false; tmTotal=5*60000; if(tmGo){ tmGo.textContent=T('بدء','Start'); tmGo.classList.add('pri'); } paintTm(); };
  Array.prototype.slice.call(document.querySelectorAll('[data-tm]')).forEach(function(b){
    b.onclick=function(){ var m=+b.getAttribute('data-tm'); tmTotal=m*60000; tmRun=false; if(tmGo){ tmGo.textContent=T('بدء','Start'); tmGo.classList.add('pri'); } paintTm(); };
  });

  /* ---------- ساعات عالمية ---------- */
  var WZ=[['القاهرة','Cairo','Africa/Cairo'],['الرياض','Riyadh','Asia/Riyadh'],['دبي','Dubai','Asia/Dubai'],
          ['مكة','Makkah','Asia/Riyadh'],['لندن','London','Europe/London'],['نيويورك','New York','America/New_York'],
          ['إستانبول','Istanbul','Europe/Istanbul'],['برلين','Berlin','Europe/Berlin']];
  var wzEl=document.getElementById('clkWz'), wzBuilt=false;
  function buildWz(){ if(!wzEl||wzBuilt) return; wzBuilt=true;
    wzEl.innerHTML=WZ.map(function(c,i){ return '<div class="clkwzr"><span class="c">'+T(c[0],c[1])+'</span><span class="t" id="wz'+i+'">--:--</span><span class="d" id="wzd'+i+'"></span></div>'; }).join(''); }
  function paintWz(){
    if(page!=='wz') return; buildWz();
    WZ.forEach(function(c,i){ var t=zoned(new Date(),c[2]);
      var e1=document.getElementById('wz'+i), e2=document.getElementById('wzd'+i);
      if(e1) e1.textContent=dg(t.h)+':'+dg(t.m)+':'+dg(t.s);
      if(e2){ var d=''; try{ d=new Intl.DateTimeFormat(isEn()?'en-GB':'ar-EG',{timeZone:c[2],weekday:'short',hour:'2-digit',minute:'2-digit',hour12:true}).format(new Date()); }catch(e){} if(e2.textContent!==d) e2.textContent=d; } });
  }

  /* ---------- التشغيل ---------- */
  function paint(){ if(page==='clock') paintClock(); else if(page==='sw') paintSw(); else if(page==='tm') paintTm(); else paintWz(); }
  function setPage(p){
    page=p;
    Array.prototype.slice.call(sheet.querySelectorAll('.clktab')).forEach(function(b){ b.classList.toggle('on',b.getAttribute('data-clk')===p); b.setAttribute('aria-selected',b.getAttribute('data-clk')===p?'true':'false'); });
    Array.prototype.slice.call(sheet.querySelectorAll('.clkpage')).forEach(function(b){ b.classList.toggle('on',b.getAttribute('data-clkpage')===p); });
    paint();
  }
  Array.prototype.slice.call(sheet.querySelectorAll('.clktab')).forEach(function(b){ b.onclick=function(){ setPage(b.getAttribute('data-clk')); }; });
  function open(p){
    if(p) setPage(p);
    sheet.hidden=false; scrim.hidden=false;
    if(!iv) iv=setInterval(paint,250);
    paint();
    try{ document.documentElement.style.overflow='hidden'; }catch(e){}
    try{ document.getElementById('clkClose').focus({preventScroll:true}); }catch(e){}
  }
  function close(){
    sheet.hidden=true; scrim.hidden=true;
    if(iv){ clearInterval(iv); iv=null; }
    try{ document.documentElement.style.overflow=''; }catch(e){}
  }
  window.__openClock=open; window.__closeClock=close;
  openBtn.addEventListener('click',function(ev){ ev.preventDefault(); ev.stopPropagation(); if(sheet.hidden) open('clock'); else close(); });
  var cl=document.getElementById('clkClose'); if(cl) cl.onclick=close;
  scrim.addEventListener('click',close);
  document.addEventListener('keydown',function(e){
    if(sheet.hidden) return;
    if(e.key==='Escape'){ e.preventDefault(); e.stopImmediatePropagation(); close(); }
  },true);
  window.addEventListener('aq-lang',function(){ if(!sheet.hidden){ paint(); } });
  try{ var tz0=new Intl.DateTimeFormat('en-GB',{timeZone:TZ}).format(new Date()); }catch(e){ TZ='Africa/Cairo'; }
})();

performance.mark("iblk3_e");try{performance.measure("iblk3","iblk3_s","iblk3_e");}catch(e){}

/* ===== inline block 24 ===== */
/* قسم القرآن في ملف لوحده — بيتحمّل أول ما التاب يتفتح، مش على أول شاشة */
(function(){
  function load(){
    if(window.__QURAN_JS) return; window.__QURAN_JS=1;
    var b=document.documentElement.getAttribute("data-build")||"";
    var s=document.createElement("script"); s.src="js/quran.js"+(b?("?v="+encodeURIComponent(b)):"");
    s.async=false; document.body.appendChild(s);
  }
  document.addEventListener("click",function(e){
    try{ var t=e.target&&e.target.closest?e.target.closest('[data-tab="quran"]'):null; if(t) load(); }catch(err){}
  },true);
  if((location.hash||"").indexOf("quran")>=0) load();
  window.__loadQuran=load;
})();

/* ===== inline block 25 ===== */
(function(){
  var face=document.getElementById('clkFace'); if(!face) return;
  var NS='http://www.w3.org/2000/svg';
  function mk(t,a,par){ var e=document.createElementNS(NS,t); for(var k in a) e.setAttribute(k,a[k]); if(par) par.appendChild(e); return e; }
  var toAr=function(n){ return String(n).replace(/[0-9]/g,function(d){ return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[+d]; }); };
  /* أرقام ١٢ كاملة */
  var g12=mk('g',{id:'skNums12'},face);
  for(var i=1;i<=12;i++){ var ang=(i*30-90)*Math.PI/180, r=72;
    var t=mk('text',{x:(100+Math.cos(ang)*r).toFixed(1), y:(100+Math.sin(ang)*r+5).toFixed(1),'text-anchor':'middle','font-size':'13','font-weight':'800',fill:'#eaf6f7'},g12);
    t.textContent=toAr(i); }
  /* دايرتين صغيرتين: ثواني تحت (٦) · ٢٤ ساعة فوق (١٢) */
  var sub=mk('g',{id:'skSub'},face);
  function dial(cx,cy,r,label){
    mk('circle',{cx:cx,cy:cy,r:r,fill:'rgba(6,20,22,.55)',stroke:'#2dd4bf','stroke-opacity':'.55','stroke-width':'1.2'},sub);
    var hand=mk('line',{x1:cx,y1:cy,x2:cx,y2:cy-r+3,stroke:'#f2b544','stroke-width':'1.8','stroke-linecap':'round'},sub);
    var lab=mk('text',{x:cx,y:cy+r+9,'text-anchor':'middle','font-size':'6.4',fill:'#9fb9bd','font-weight':'700'},sub);
    lab.textContent=label;
    return hand;
  }
  var secHand=dial(100,143,15,'\u062b\u0648\u0627\u0646\u064a');
  var h24Hand=dial(100,57,15,'\u0662\u0664 \u0633\u0627\u0639\u0629');
  function tick11(){
    var _sk=document.documentElement.getAttribute('data-clock-skin'); if(_sk!=='13') return;
    var d=document.getElementById('clkDig'); var txt=(d&&d.textContent)||'';
    var p=txt.split(':'); if(p.length<3) return;
    var toN=function(x){ return parseInt(String(x).replace(/[\u0660-\u0669]/g,function(c){ return String(c.charCodeAt(0)-0x0660); }),10)||0; };
    var h=toN(p[0]), m=toN(p[1]), sec=toN(p[2]);
    secHand.setAttribute('transform','rotate('+(sec*6)+' 100 143)');
    h24Hand.setAttribute('transform','rotate('+((h%24)*15+m*0.25)+' 100 57)');
  }
  var dig=document.getElementById('clkDig');
  if(dig) new MutationObserver(tick11).observe(dig,{childList:true,characterData:true,subtree:true});
  var prev=window.__clkSkin;
  window.__clkSkin=function(n){
    if(prev) prev(n);
    document.documentElement.setAttribute('data-clock-skin',String(n));
    g12.style.display=(n===11||n===13)?'':'none';
    sub.style.display=(n===11||n===13)?'':'none';
    var nums=document.getElementById('skNums'); if(nums&&(n===11||n===13)) nums.style.display='none';
    tick11();
  };
  tick11();
})();
