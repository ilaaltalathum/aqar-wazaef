/* ==== js/inline-bundle.js ==== */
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
(function(){try{if(window.top!==window.self&&window.top.location.host!==window.location.host){window.top.location=window.location.href;}}catch(e){try{window.top.location=window.location.href;}catch(_){}}})();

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
      function applySpeed(){ bar.classList.remove("fast","slow"); if(CLS[si]) bar.classList.add(CLS[si]); sp.textContent=SPEEDS[si]; }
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
    out.textContent=arNum(res,2)+" "+T;
    var _en=(window.__isEn&&window.__isEn());
    var when=FXJ.as_of? new Date(FXJ.as_of).toLocaleString(_en?'en-GB':'ar-EG',{hour:"2-digit",minute:"2-digit",day:"2-digit",month:"2-digit"}) : "—";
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
      return d.toLocaleString(_lc, { hour: '2-digit', minute: '2-digit', day: '2-digit', month: 'short' });
    } catch (e) { return String(iso); }
  }
  function get(url) {
    return fetch(url + '?v=' + encodeURIComponent(BUILD), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }
  function line(host, text, color, weight) {
    if (!host) return null;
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
    var _enF = (window.__isEn && window.__isEn());
    line(host, _enF ? ('Read: ' + when(asOf) + ' · last price change: ' + when(changed))
                    : ('قراءة: ' + when(asOf) + ' · آخر تغير في السعر: ' + when(changed)), null, '600');
    if (worst >= 6) {
      line(host, _enF ? ('⚠ Price unchanged for ' + num(Math.round(worst), 0) + ' hours — the market may have moved.')
                      : ('⚠ السعر مش اتغيّر من ' + num(Math.round(worst), 0) + ' ساعة — السوق ممكن يكون اتحرك.'),
        '#b45309', '700');
    }
  }
  function secondSource(host) {
    if (!host) return;
    get('gold_sources.json').then(function (j) {
      if (!j || !j.diff) return;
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
  function run() {
    try {
      var goldHost = q('goldMeta'), fxHost = q('fxMeta');
      if (goldHost) { goldHost.innerHTML = ''; get('gold.json').then(function (j) { try { freshness(goldHost, j); } catch (e) {} }); }
      if (fxHost) { fxHost.innerHTML = ''; get('currencies.json').then(function (j) { try { freshness(fxHost, j); } catch (e) {} }); }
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

;
/* ==== theme-studio.js ==== */
/* ============================================================
   استوديو الشكل — بيحفظ شكل الموقع على الجهاز، ويشتغل على
   نفس متغيرات الألوان اللي الصفحة مبنية عليها.
   ============================================================ */
(function () {
  "use strict";
  if (window.LookStudio) return;

  var KEY = "lq_look_v1";
  var root = document.documentElement;
  var DEF = { v: 1, mode: "auto", hue: 190, chroma: 0.095, colors: {}, radius: 20, icons: "soft", dens: 1, wall: true, hist: [] };
  var S = load();
  var undoStack = [];
  var applying = false;
  var ui = {};
  var saveT;

  /* ---------------- تخزين ---------------- */
  function load() {
    var o;
    try { o = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { o = null; }
    if (!o || typeof o !== "object") return clone(DEF);
    var s = clone(DEF);
    ["mode", "hue", "chroma", "radius", "icons", "dens", "wall"].forEach(function (k) {
      if (o[k] !== undefined && o[k] !== null) s[k] = o[k];
    });
    if (o.colors && typeof o.colors === "object") s.colors = o.colors;
    if (Array.isArray(o.hist)) s.hist = o.hist.slice(0, 6);
    return s;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function pushUndo() {
    undoStack.push(JSON.stringify(S));
    if (undoStack.length > 40) undoStack.shift();
  }

  /* ---------------- حساب الألوان ---------------- */
  function srgb2lin(c) { return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
  function lin2srgb(c) { return c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055; }

  function oklch(L, C, h) {
    var a = C * Math.cos(h * Math.PI / 180), b = C * Math.sin(h * Math.PI / 180);
    var l_ = L + 0.3963377774 * a + 0.2158037573 * b;
    var m_ = L - 0.1055613458 * a - 0.0638541728 * b;
    var s_ = L - 0.0894841775 * a - 1.2914855480 * b;
    var l = l_ * l_ * l_, m = m_ * m_ * m_, s = s_ * s_ * s_;
    var r = 4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
    var g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
    var bl = -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s;
    if (r < -0.0005 || g < -0.0005 || bl < -0.0005 || r > 1.0005 || g > 1.0005 || bl > 1.0005) {
      var lo = 0, hi = C;
      for (var i = 0; i < 14; i++) {
        var mid = (lo + hi) / 2, t = oklchRaw(L, mid, h);
        if (t[0] < 0 || t[0] > 1 || t[1] < 0 || t[1] > 1 || t[2] < 0 || t[2] > 1) hi = mid; else lo = mid;
      }
      var q = oklchRaw(L, lo, h);
      return [clamp255(q[0]), clamp255(q[1]), clamp255(q[2])];
    }
    return [clamp255(lin2srgb(r)), clamp255(lin2srgb(g)), clamp255(lin2srgb(bl))];
  }
  function oklchRaw(L, C, h) {
    var a = C * Math.cos(h * Math.PI / 180), b = C * Math.sin(h * Math.PI / 180);
    var l_ = L + 0.3963377774 * a + 0.2158037573 * b;
    var m_ = L - 0.1055613458 * a - 0.0638541728 * b;
    var s_ = L - 0.0894841775 * a - 1.2914855480 * b;
    var l = l_ * l_ * l_, m = m_ * m_ * m_, s = s_ * s_ * s_;
    return [
      lin2srgb(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
      lin2srgb(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
      lin2srgb(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s)
    ];
  }
  function clamp255(v) { return Math.max(0, Math.min(255, Math.round(v * 255))); }

  function toOklch(rgb) {
    var r = srgb2lin(rgb[0] / 255), g = srgb2lin(rgb[1] / 255), b = srgb2lin(rgb[2] / 255);
    var l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    var m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    var s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    var L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s;
    var A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s;
    var B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s;
    var C = Math.sqrt(A * A + B * B);
    var h = Math.atan2(B, A) * 180 / Math.PI;
    if (h < 0) h += 360;
    return { L: L, C: C, h: h };
  }
  function hex2rgb(h) {
    h = String(h || "").replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    if (isNaN(n)) return [0, 0, 0];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function rgb2hex(c) {
    return "#" + c.map(function (v) { return ("0" + v.toString(16)).slice(-2); }).join("");
  }
  function rgba(c, a) { return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  function mix(c1, c2, t) {
    return [Math.round(c1[0] + (c2[0] - c1[0]) * t), Math.round(c1[1] + (c2[1] - c1[1]) * t), Math.round(c1[2] + (c2[2] - c1[2]) * t)];
  }
  function lum(c) {
    var r = srgb2lin(c[0] / 255), g = srgb2lin(c[1] / 255), b = srgb2lin(c[2] / 255);
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  }
  function ratio(a, b) {
    var l1 = lum(a), l2 = lum(b);
    if (l1 < l2) { var t = l1; l1 = l2; l2 = t; }
    return (l1 + 0.05) / (l2 + 0.05);
  }
  function withL(c, L) { var o = toOklch(c); return oklch(Math.max(0, Math.min(1, L)), o.C, o.h); }
  function fix(fg, bg, min) {
    if (ratio(fg, bg) >= min) return { c: fg, fixed: false };
    var o = toOklch(fg), b = toOklch(bg);
    var dir = b.L > 0.5 ? -1 : 1, L = o.L, out = fg, n = 0;
    while (ratio(out, bg) < min && n < 70) {
      L += dir * 0.02; n++;
      if (L < 0.02) { dir = 1; L = 0.06; }
      if (L > 0.98) { dir = -1; L = 0.94; }
      out = oklch(L, o.C * (1 - Math.min(0.8, n * 0.01)), o.h);
    }
    return { c: out, fixed: true };
  }
  function onColor(bg) {
    return ratio([255, 255, 255], bg) >= 4.5 ? [255, 255, 255] : oklch(0.17, 0.02, toOklch(bg).h);
  }

  /* ---------------- لوحة الألوان ---------------- */
  function isDark() {
    if (S.mode === "dark") return true;
    if (S.mode === "light") return false;
    return !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
  }

  function pal() {
    var dark = isDark(), H = ((+S.hue || 0) % 360 + 360) % 360;
    var C = Math.max(0, Math.min(0.18, +S.chroma || 0));
    var col = S.colors || {};
    var P = { dark: dark, H: H };

    P.bg = col.bg ? hex2rgb(col.bg) : oklch(dark ? 0.176 : 0.972, dark ? 0.016 : 0.010, H);
    P.card = col.card ? hex2rgb(col.card) : oklch(dark ? 0.223 : 0.998, dark ? 0.014 : 0.003, H);
    P.ink = col.ink ? hex2rgb(col.ink) : oklch(dark ? 0.945 : 0.215, dark ? 0.010 : 0.028, H);
    P.muted = oklch(dark ? 0.74 : 0.50, 0.018, H);
    P.line = oklch(dark ? 0.315 : 0.905, 0.016, H);
    P.brand = col.brand ? hex2rgb(col.brand) : oklch(dark ? 0.70 : 0.435, dark ? Math.min(C, 0.11) : Math.min(C, 0.115), H);
    P.brand2 = col.brand2 ? hex2rgb(col.brand2) : oklch(dark ? 0.255 : 0.30, dark ? 0.045 : 0.075, H);
    var ah = (H >= 140 && H <= 330) ? 68 + (H - 140) * 0.10 : (H + 190) % 360;
    P.accent = col.accent ? hex2rgb(col.accent) : oklch(dark ? 0.755 : 0.665, dark ? 0.125 : 0.145, ah);

    var ga = fix(P.accent, P.bg, 3.1); P.accent = ga.c;
    var g = fix(P.ink, P.bg, 7); P.ink = g.c; P.inkFixed = g.fixed;
    g = fix(P.muted, P.bg, 4.5); P.muted = g.c; P.mutedFixed = g.fixed;
    P.onBrand = onColor(P.brand);
    P.onAccent = onColor(P.accent);
    P.onHead = [255, 255, 255];

    P.price = dark ? withL(P.brand, 0.84) : P.brand2;
    if (ratio(P.price, P.card) < 4.5) P.price = withL(P.brand, dark ? 0.88 : 0.26);
    P.chip = mix(P.card, P.brand, dark ? 0.14 : 0.06);
    P.tint = rgba(P.brand, dark ? 0.17 : 0.09);
    P.deep = dark ? mix(P.bg, [0, 0, 0], 0.3) : mix(P.brand2, [0, 0, 0], 0.18);
    P.glass = "rgba(255,255,255,.12)";
    var sh = mix(P.brand2, [0, 0, 0], dark ? 0.55 : 0.35);
    P.shade = sh[0] + "," + sh[1] + "," + sh[2];
    var hc = Math.max(0.05, Math.min(0.13, toOklch(P.brand).C * 1.05));
    P.headA = oklch(dark ? 0.185 : 0.262, hc * (dark ? 0.55 : 0.82), H);
    P.headB = oklch(dark ? 0.232 : 0.378, hc * (dark ? 0.7 : 0.98), H);
    P.headC = oklch(dark ? 0.282 : 0.452, hc * (dark ? 0.75 : 1.0), H + 7);
    P.headGlow = rgba(P.accent, dark ? 0.26 : 0.3);
    P.ok = oklch(dark ? 0.78 : 0.5, 0.13, 150);
    P.warn = oklch(dark ? 0.8 : 0.55, 0.12, 75);
    P.bad = oklch(dark ? 0.72 : 0.52, 0.16, 25);
    P.okbg = rgba(P.ok, 0.14);
    P.warnbg = rgba(P.warn, 0.14);
    P.badbg = rgba(P.bad, 0.14);
    P.shadow = dark ? "none" : "0 1px 2px rgba(8,38,36,.05), 0 16px 36px -20px " + rgba(P.brand2, 0.34);
    P.radius = Math.round(+S.radius || 0);
    P.pill = P.radius >= 18 ? 999 : (8 + P.radius * 4);
    P.dens = +S.dens || 1;
    P.icoR = { soft: "11px", round: "50%", sharp: "4px", diamond: "2px" }[S.icons] || "11px";
    P.icoClip = S.icons === "diamond" ? "polygon(50% 0,100% 50%,50% 100%,0 50%)" : "none";
    P.fabR = S.icons === "diamond" ? "2px" : (S.icons === "round" ? "50%" : (S.icons === "sharp" ? "6px" : "14px"));
    return P;
  }

  var TILE_OFFSET = [0, -14, 12, -26, 22, -6, 18, -32, 8, 30, -20, 4, 24, -22, 14, -34, 20, -10, 28, -28, 2];
  function tiles(P) {
    var out = {};
    for (var i = 0; i < 21; i++) {
      var h = P.H + TILE_OFFSET[i];
      var a = oklch(P.dark ? 0.425 : 0.475, 0.105, h);
      var b = oklch(P.dark ? 0.265 : 0.305, 0.078, h);
      out["--t" + (i + 1)] = "linear-gradient(150deg," + rgb2hex(a) + "," + rgb2hex(b) + ")";
    }
    return out;
  }

  /* ---------------- التطبيق ---------------- */
  function applyVars() {
    if (!document.documentElement) return null;
    root = document.documentElement;
    var P = pal(), st = root.style;
    st.setProperty("--bg", rgb2hex(P.bg));
    st.setProperty("--card", rgb2hex(P.card));
    st.setProperty("--ink", rgb2hex(P.ink));
    st.setProperty("--muted", rgb2hex(P.muted));
    st.setProperty("--line", rgb2hex(P.line));
    st.setProperty("--brand", rgb2hex(P.brand));
    st.setProperty("--brand-2", rgb2hex(P.brand2));
    st.setProperty("--accent", rgb2hex(P.accent));
    st.setProperty("--chip", rgb2hex(P.chip));
    st.setProperty("--radius", P.radius + "px");
    st.setProperty("--shadow", P.shadow);
    st.setProperty("--mark-gold", rgb2hex(P.accent));
    st.setProperty("--on-brand", rgb2hex(P.onBrand));
    st.setProperty("--on-accent", rgb2hex(P.onAccent));
    st.setProperty("--on-head", rgb2hex(P.onHead));
    st.setProperty("--price", rgb2hex(P.price));
    st.setProperty("--tint", P.tint);
    st.setProperty("--deep", rgb2hex(P.deep));
    st.setProperty("--on-deep", "#ffffff");
    st.setProperty("--glass", P.glass);
    st.setProperty("--shade", P.shade);
    st.setProperty("--track", rgb2hex(mix(P.card, P.ink, P.dark ? 0.26 : 0.16)));
    st.setProperty("--head-a", rgb2hex(P.headA));
    st.setProperty("--head-b", rgb2hex(P.headB));
    st.setProperty("--head-c", rgb2hex(P.headC));
    st.setProperty("--head-glow", P.headGlow);
    st.setProperty("--pill", P.pill + "px");
    st.setProperty("--dens", P.dens);
    st.setProperty("--ico-r", P.icoR);
    st.setProperty("--ico-clip", P.icoClip);
    st.setProperty("--fab-r", P.fabR);
    st.setProperty("--ok", rgb2hex(P.ok));
    st.setProperty("--warn", rgb2hex(P.warn));
    st.setProperty("--bad", rgb2hex(P.bad));
    st.setProperty("--okbg", P.okbg);
    st.setProperty("--warnbg", P.warnbg);
    st.setProperty("--badbg", P.badbg);
    var t = tiles(P);
    for (var k in t) st.setProperty(k, t[k]);

    root.setAttribute("data-look", "1");
    root.setAttribute("data-ico", S.icons || "soft");
    root.setAttribute("data-look-dark", P.dark ? "1" : "0");
    root.setAttribute("data-wall", S.wall ? "1" : "0");
    applying = true;
    if (P.dark) root.setAttribute("data-theme", "dark"); else root.removeAttribute("data-theme");
    applying = false;
    try { localStorage.setItem("aq_theme", S.mode); } catch (e) {}
    var tb = document.getElementById("themeBtn");
    if (tb) tb.textContent = P.dark ? "☀ نهاري" : "☾ ليلي";
    return P;
  }

  function apply() {
    var P = applyVars();
    if (!P) return null;
    save();
    syncUI(P);
    noteHist();
    return P;
  }

  function commit(fn) {
    pushUndo();
    fn();
    apply();
  }

  /* ---------------- اسم ← ثيم ---------------- */
  var WORDS = {
    "بحري": [232, .105], "بحر": [232, .105], "ذهبي": [82, .125], "ذهب": [82, .125], "زيتوني": [116, .06],
    "حجري": [70, .014], "فجري": [18, .09], "ليلي": [262, .055], "ليل": [262, .055], "نعناعي": [168, .095],
    "عنابي": [8, .105], "بنفسجي": [300, .105], "رملي": [72, .05], "نحاسي": [40, .10], "فستقي": [98, .065],
    "سماوي": [222, .085], "خمري": [350, .105], "فحمي": [250, .012], "وردي": [348, .085], "فيروزي": [196, .095],
    "برتقالي": [50, .13], "ليموني": [108, .115], "ارجواني": [318, .105], "أرجواني": [318, .105],
    "ثلجي": [215, .045], "صحراوي": [62, .065], "ياقوتي": [2, .115], "زمردي": [158, .10], "عسلي": [68, .115],
    "كحلي": [266, .07], "مرجاني": [28, .11], "نبيتي": [352, .11], "قهوي": [45, .05], "فضي": [245, .012],
    "زيتي": [112, .055], "موف": [296, .065], "توتي": [330, .095], "أخضر": [148, .095], "اخضر": [148, .095],
    "أزرق": [248, .10], "ازرق": [248, .10], "أحمر": [27, .14], "احمر": [27, .14], "أصفر": [96, .13], "اصفر": [96, .13],
    "برونزي": [36, .08], "بترولي": [200, .075], "نيلي": [272, .095], "سالمون": [22, .10], "لبني": [218, .07],
    "نحاس": [38, .09], "زبرجدي": [162, .09], "كستنائي": [30, .095], "خردلي": [88, .095], "بمبي": [338, .095]
  };
  var MODS = { "داكن": "dark", "غامق": "dark", "ليلي": "dark", "ليل": "dark", "مظلم": "dark",
    "فاتح": "light", "نهاري": "light", "صبح": "light", "مضيء": "light",
    "هادي": "calm", "هادئ": "calm", "بسيط": "calm", "جريء": "bold", "قوي": "bold", "زاهي": "bold", "فاقع": "bold" };

  function norm(s) {
    return String(s || "").toLowerCase()
      .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
      .replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .replace(/[^\u0621-\u064Aa-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
  }
  function hashHue(s) {
    var h = 0;
    for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 3600;
    return h / 10;
  }
  function fromName(txt) {
    var t = norm(txt), hit = null, hitWord = "", mode = null, mood = null, key;
    for (key in WORDS) { if (t.indexOf(norm(key)) >= 0) { hit = WORDS[key]; hitWord = key; break; } }
    for (key in MODS) { if (t.indexOf(norm(key)) >= 0) { if (MODS[key] === "dark" || MODS[key] === "light") mode = MODS[key]; else mood = MODS[key]; } }
    var hue = hit ? hit[0] : hashHue(t || "لاقيهالي");
    var ch = hit ? hit[1] : 0.09;
    if (mood === "calm") ch *= 0.55;
    if (mood === "bold") ch = Math.min(0.18, ch * 1.7 + 0.03);
    return { hue: hue, chroma: ch, mode: mode, known: !!hit, word: hitWord, mood: mood };
  }

  /* ---------------- صورة ← ألوان ---------------- */
  function fromImage(file, done) {
    if (!file || !/^image\//.test(file.type || "")) { done(null); return; }
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      try {
        var n = 60, cv = document.createElement("canvas");
        cv.width = n; cv.height = n;
        var ctx = cv.getContext("2d"), s = Math.min(img.width, img.height);
        ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, n, n);
        var d = ctx.getImageData(0, 0, n, n).data;
        var buckets = new Array(24).fill(0), chromaSum = new Array(24).fill(0), counts = new Array(24).fill(0);
        var q = {}, sw = [];
        for (var i = 0; i < d.length; i += 4) {
          if (d[i + 3] < 200) continue;
          var rgb = [d[i], d[i + 1], d[i + 2]], o = toOklch(rgb);
          if (o.L > 0.95 || o.L < 0.08 || o.C < 0.02) continue;
          var b = Math.floor(o.h / 15) % 24;
          buckets[b] += o.C; chromaSum[b] += o.C; counts[b]++;
          var kq = ((rgb[0] >> 4) << 8) | ((rgb[1] >> 4) << 4) | (rgb[2] >> 4);
          if (!q[kq]) { q[kq] = 1; sw.push(rgb); } else q[kq]++;
        }
        var best = 0;
        for (var j = 1; j < 24; j++) if (buckets[j] > buckets[best]) best = j;
        var hue = best * 15 + 7.5;
        if (!buckets[best]) { hue = hashHue("image"); }
        var ch = counts[best] ? Math.max(0.05, Math.min(0.16, chromaSum[best] / counts[best] * 1.15)) : 0.09;
        var uniq = [], seen = [];
        sw.sort(function (a, b2) { return q[((b2[0] >> 4) << 8) | ((b2[1] >> 4) << 4) | (b2[2] >> 4)] - q[((a[0] >> 4) << 8) | ((a[1] >> 4) << 4) | (a[2] >> 4)]; });
        for (var m = 0; m < sw.length && uniq.length < 6; m++) {
          var c = sw[m], far = true;
          for (var z = 0; z < seen.length; z++) if (Math.abs(seen[z][0] - c[0]) + Math.abs(seen[z][1] - c[1]) + Math.abs(seen[z][2] - c[2]) < 60) { far = false; break; }
          if (far) { seen.push(c); uniq.push(c); }
        }
        done({ hue: hue, chroma: ch, swatches: uniq.map(rgb2hex) });
      } catch (e) { done(null); }
      URL.revokeObjectURL(url);
    };
    img.onerror = function () { done(null); URL.revokeObjectURL(url); };
    img.src = url;
  }

  /* ---------------- الواجهة ---------------- */
  var ICO_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a9 9 0 1 0 0 18h1.6a2 2 0 0 0 0-4h-.6a2 2 0 0 1 0-4H17a4 4 0 0 0 4-4c0-3.3-4-6-9-6Z"/><circle cx="7.5" cy="10" r="1"/><circle cx="11" cy="7.5" r="1"/><circle cx="15" cy="8.5" r="1"/></svg>';
  var UP_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/></svg>';

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function build() {
    if (document.getElementById("lqs")) return;

    var fab = el("button", "", ICO_SVG);
    fab.id = "lqs-fab"; fab.type = "button";
    fab.setAttribute("aria-label", "استوديو الشكل — غيّر ألوان الموقع وشكله");
    fab.title = "شكل الموقع";
    document.body.appendChild(fab);
    ui.fab = fab;

    var sh = el("div", "");
    sh.id = "lqs";
    sh.setAttribute("role", "dialog");
    sh.setAttribute("aria-modal", "true");
    sh.setAttribute("aria-label", "استوديو الشكل");
    sh.innerHTML =
      '<div id="lqs-hd">' +
        '<div class="lqs-ttl"><span class="lqs-stamp" id="lqsStamp"></span>' +
        '<div class="lqs-tx"><b>استوديو الشكل</b><small id="lqsSub">غيّر وش الموقع — بيتحفظ لوحده</small></div></div>' +
        '<button class="lqs-hbtn" id="lqsUndo" type="button" aria-label="تراجع" title="رجّع اللي قبله">↶</button>' +
        '<button class="lqs-hbtn" id="lqsPeek" type="button" aria-label="اضغط مطوّل وشوف الأصل" title="اضغط مطوّل: شوف الأصل">قبل</button>' +
        '<button class="lqs-hbtn" id="lqsClose" type="button" aria-label="اقفل">✕</button>' +
      '</div>' +
      '<div id="lqs-body">' +

      '<section class="lqs-sec"><div class="lqs-sh"><h3>معاينة حية</h3><span class="lqs-tag ok" id="lqsGuardTag">الوضوح تمام</span></div>' +
        '<div id="lqsPv"><div class="pv-hd"><b>لاقيهالي</b><span class="pv-chip">الدهب ٠,١٢٠</span></div>' +
        '<div class="pv-body"><div class="pv-tabs"><span class="pv-tab on">شقق</span><span class="pv-tab">وظايف</span><span class="pv-tab">عروض</span></div>' +
        '<div class="pv-card"><span class="pv-k">تمليك · المطرية</span><span class="pv-t">شقة ١٢٠ متر — ٣ أوض وريسبشن</span>' +
        '<span class="pv-pr">٢,٤٥٠,٠٠٠ ج</span><span class="pv-m">آخر تأكيد للسعر: النهاردة</span>' +
        '<div class="pv-b"><span class="pv-go">شوف الإعلان</span><span class="pv-go alt">قارن</span></div></div>' +
        '<div class="pv-ico"><i></i></div></div></div>' +
      '</section>' +

      '<section class="lqs-sec"><div class="lqs-sh"><h3>ابدأ من إيه؟</h3><span class="lqs-tag">٣ طرق</span></div>' +
        '<div class="lqs-seg" id="lqsSeedSeg"><button type="button" data-pane="color" class="on">لون</button><button type="button" data-pane="name">اسم</button><button type="button" data-pane="photo">صورة</button></div>' +
        '<div class="lqs-pane on" data-pane="color" style="margin-top:10px">' +
          '<div class="lqs-hue"><canvas id="lqsRing" width="236" height="236" aria-label="دايرة درجات اللون"></canvas>' +
          '<div class="side"><div class="lqs-dots" id="lqsDots"></div>' +
          '<label class="lqs-row" style="border:0;padding:0"><span class="lbl">الحيوية</span><input type="range" id="lqsChroma" min="0" max="18" step="1" aria-label="حيوية اللون"><span class="val" id="lqsChromaV"></span></label>' +
          '</div></div>' +
          '<p class="lqs-hint">اسحب على الدايرة واختار درجة، والباقي بيتولّد لوحده: خلفية، كروت، أزرار، وألوان الأقسام.</p>' +
        '</div>' +
        '<div class="lqs-pane" data-pane="name" style="margin-top:10px">' +
          '<input class="lqs-in" id="lqsName" type="text" placeholder="اكتب: بحري · ذهبي · زيتوني · فجر…" autocomplete="off" aria-label="اسم الثيم">' +
          '<div class="lqs-sug" id="lqsSug"></div>' +
          '<p class="lqs-hint">تقدر تزوّد كلمة زي «داكن» أو «هادي» أو «جريء» — والاسم اللي مش معروف بيعمل ثيم ثابت من حروفه.</p>' +
        '</div>' +
        '<div class="lqs-pane" data-pane="photo" style="margin-top:10px">' +
          '<div class="lqs-drop" id="lqsDrop">' + UP_SVG + '<b>ارفع صورة والثيم يطلع منها</b><small>صورة شقة، بحر، قماش… أي حاجة</small></div>' +
          '<input type="file" id="lqsFile" accept="image/*" hidden>' +
          '<div class="lqs-swatches" id="lqsSws"></div>' +
        '</div>' +
      '</section>' +

      '<section class="lqs-sec"><div class="lqs-sh"><h3>الشكل</h3></div>' +
        '<div class="lqs-row"><span class="lbl">الوضع</span><div class="lqs-seg" id="lqsMode" style="flex:1"><button type="button" data-v="auto">تلقائي</button><button type="button" data-v="light">فاتح</button><button type="button" data-v="dark">داكن</button></div></div>' +
        '<div class="lqs-row"><span class="lbl">الزوايا</span><input type="range" id="lqsRadius" min="0" max="28" step="1" aria-label="الزوايا"><span class="val" id="lqsRadiusV"></span></div>' +
        '<div class="lqs-row"><span class="lbl">الكثافة</span><div class="lqs-seg" id="lqsDens" style="flex:1"><button type="button" data-v="0.92">مضغوط</button><button type="button" data-v="1">عادي</button><button type="button" data-v="1.08">واسع</button></div></div>' +
        '<div class="lqs-sh" style="margin:14px 0 8px"><h3>شكل الأيقونات</h3></div>' +
        '<div class="lqs-shapes" id="lqsShapes">' +
          '<button type="button" class="lqs-shape" data-ico="soft"><span class="box"></span>ناعم</button>' +
          '<button type="button" class="lqs-shape" data-ico="round"><span class="box"></span>دايري</button>' +
          '<button type="button" class="lqs-shape" data-ico="sharp"><span class="box"></span>حاد</button>' +
          '<button type="button" class="lqs-shape" data-ico="diamond"><span class="box"></span>معيّن</button>' +
        '</div>' +
        '<div class="lqs-row" style="margin-top:10px"><span class="lbl">ألوان الأقسام</span><div class="lqs-seg" id="lqsWall" style="flex:1"><button type="button" data-v="1">مع الثيم</button><button type="button" data-v="0">أصلية</button></div></div>' +
      '</section>' +

      '<section class="lqs-sec"><div class="lqs-sh"><h3>الألوان</h3><span class="lqs-tag">حارس الوضوح شغال</span></div>' +
        '<div id="lqsColorRows"></div>' +
        '<div class="lqs-guard" id="lqsGuard"></div>' +
        '<div class="lqs-note" id="lqsFixNote" hidden></div>' +
      '</section>' +

      '<section class="lqs-sec"><div class="lqs-sh"><h3>آخر الأشكال</h3><span class="lqs-tag">دوس ترجع</span></div>' +
        '<div class="lqs-hist" id="lqsHist"></div></section>' +

      '</div>' +
      '<div id="lqs-ft"><div class="lqs-saved"><i></i><span id="lqsSavedTxt">محفوظ على جهازك</span></div>' +
        '<button type="button" id="lqsReset">الأصل</button><button type="button" id="lqsDone">تم</button></div>';
    document.body.appendChild(sh);
    ui.sheet = sh;
    ui.body = sh.querySelector("#lqs-body");

    buildColorRows();
    wire();
    drawRing();
  }

  var VARS = ["--bg", "--card", "--ink", "--muted", "--line", "--brand", "--brand-2", "--accent", "--chip",
    "--radius", "--shadow", "--mark-gold", "--on-brand", "--on-accent", "--on-head", "--price", "--tint",
    "--deep", "--on-deep", "--glass", "--head-a", "--head-b", "--head-c", "--head-glow", "--pill", "--dens",
    "--ico-r", "--ico-clip", "--fab-r", "--ok", "--warn", "--bad", "--okbg", "--warnbg", "--badbg", "--shade", "--track"];
  for (var ti = 1; ti <= 21; ti++) VARS.push("--t" + ti);

  function clearVars() {
    for (var i = 0; i < VARS.length; i++) root.style.removeProperty(VARS[i]);
    root.removeAttribute("data-look");
    root.removeAttribute("data-ico");
    root.removeAttribute("data-look-dark");
    root.removeAttribute("data-wall");
  }

  function buildColorRows() {
    var rows = [
      ["brand", "الأساسي", "لون الموقع الأساسي"],
      ["accent", "التمييز", "لون الأزرار التانية واللمسات"],
      ["bg", "الخلفية", "خلفية الصفحة"],
      ["ink", "النص", "لون الكلام"]
    ];
    var host = ui.sheet.querySelector("#lqsColorRows"), P = pal();
    host.innerHTML = "";
    rows.forEach(function (r) {
      var cur = rgb2hex({ brand: P.brand, accent: P.accent, bg: P.bg, ink: P.ink }[r[0]]);
      var row = el("div", "lqs-row");
      row.innerHTML = '<span class="lbl">' + r[1] + '</span><span class="hex" id="lqsHex-' + r[0] + '">' + cur + '</span>' +
        '<input type="color" id="lqsCol-' + r[0] + '" value="' + cur + '" aria-label="' + r[2] + '">';
      host.appendChild(row);
      row.querySelector("input").addEventListener("input", function () {
        var hex = this.value, key = r[0];
        commit(function () {
          S.colors = S.colors || {};
          S.colors[key] = hex;
          if (key === "brand") {
            var o = toOklch(hex2rgb(hex));
            S.hue = o.h; S.chroma = Math.max(0, Math.min(0.18, o.C));
          }
        });
      });
    });
  }

  function meter(nm, a, b, min) {
    var r = ratio(a, b), pct = Math.max(4, Math.min(100, r / 14 * 100));
    var cls = r >= min ? "" : (r >= min * 0.82 ? "mid" : "low");
    return '<div class="lqs-meter"><span class="nm">' + nm + '</span><span class="bar"><i class="' + cls +
      '" style="width:' + pct + '%"></i></span><span class="n">' + r.toFixed(1) + '</span></div>';
  }

  function syncUI(P) {
    if (!ui.sheet) return;
    P = P || pal();
    ui.sheet.querySelector("#lqsStamp").style.background =
      "conic-gradient(" + rgb2hex(P.brand) + " 0 28%," + rgb2hex(P.accent) + " 0 54%," + rgb2hex(P.bg) + " 0 78%," + rgb2hex(P.ink) + " 0)";
    var mode = ui.sheet.querySelector("#lqsMode");
    mode.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", b.dataset.v === S.mode); });
    var dens = ui.sheet.querySelector("#lqsDens");
    dens.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", Math.abs(+b.dataset.v - S.dens) < 0.001); });
    var wall = ui.sheet.querySelector("#lqsWall");
    wall.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", (b.dataset.v === "1") === !!S.wall); });
    ui.sheet.querySelectorAll(".lqs-shape").forEach(function (b) { b.classList.toggle("on", b.dataset.ico === S.icons); });
    var r = ui.sheet.querySelector("#lqsRadius");
    r.value = S.radius; ui.sheet.querySelector("#lqsRadiusV").textContent = S.radius + "px";
    var ch = ui.sheet.querySelector("#lqsChroma");
    ch.value = Math.round((+S.chroma || 0) * 100);
    ui.sheet.querySelector("#lqsChromaV").textContent = Math.round((+S.chroma || 0) * 100) + "";
    ["brand", "accent", "bg", "ink"].forEach(function (k) {
      var inp = document.getElementById("lqsCol-" + k), hx = document.getElementById("lqsHex-" + k);
      var v = rgb2hex({ brand: P.brand, accent: P.accent, bg: P.bg, ink: P.ink }[k]);
      if (inp && document.activeElement !== inp) inp.value = v;
      if (hx) hx.textContent = v;
    });
    ui.sheet.querySelector("#lqsGuard").innerHTML =
      meter("النص على الخلفية", P.ink, P.bg, 7) + meter("النص الباهت", P.muted, P.bg, 4.5) +
      meter("الأساسي على الخلفية", P.brand, P.bg, 3) + meter("التمييز على الخلفية", P.accent, P.bg, 3) +
      meter("الكلام على الأزرار", P.onBrand, P.brand, 4.5);
    var ok = ratio(P.ink, P.bg) >= 7 && ratio(P.muted, P.bg) >= 4.5 && ratio(P.brand, P.bg) >= 3 &&
      ratio(P.accent, P.bg) >= 3 && ratio(P.onBrand, P.brand) >= 4.5;
    var tag = ui.sheet.querySelector("#lqsGuardTag");
    tag.textContent = ok ? "الوضوح تمام" : "فيه لون مش مقروء";
    tag.className = "lqs-tag " + (ok ? "ok" : "bad");
    var note = ui.sheet.querySelector("#lqsFixNote");
    if (P.inkFixed || P.mutedFixed) {
      note.hidden = false;
      note.className = "lqs-note warn";
      note.textContent = "ظبّطنا درجة " + (P.inkFixed ? "النص" : "النص الباهت") + " شوية عشان يفضل مقروء على الخلفية اللي اخترتها.";
    } else { note.hidden = true; }
    var u = ui.sheet.querySelector("#lqsUndo");
    u.disabled = !undoStack.length;
    renderHist(P);
    drawRing();
  }

  function renderHist(P) {
    var host = ui.sheet.querySelector("#lqsHist");
    host.innerHTML = "";
    if (!S.hist.length) {
      host.innerHTML = '<p class="lqs-hint" style="margin:0">لسه مفيش أشكال محفوظة. أي تغيير هيتسجل هنا ترجعله بضغطة.</p>';
      return;
    }
    S.hist.forEach(function (h, i) {
      var c = h.c || ["#000", "#000", "#fff", "#fff"];
      var b = el("button", "lqs-hi" + (i === 0 ? " on" : ""));
      b.type = "button";
      b.innerHTML = '<span class="st" style="background:conic-gradient(' + c[0] + ' 0 28%,' + c[1] + ' 0 54%,' + c[2] + ' 0 78%,' + c[3] + ' 0)"></span><span>' + (i === 0 ? "دلوقتي" : (i + 1)) + '</span>';
      b.onclick = function () {
        commit(function () {
          var keepHist = S.hist;
          var st = clone(h); delete st.k; delete st.c;
          S = Object.assign(clone(DEF), st);
          S.hist = keepHist;
        });
      };
      host.appendChild(b);
    });
  }

  var histT;
  function noteHist() {
    clearTimeout(histT);
    histT = setTimeout(function () {
      var P = pal();
      var c = [rgb2hex(P.brand), rgb2hex(P.accent), rgb2hex(P.bg), rgb2hex(P.ink)];
      var k = c.join("|");
      if (S.hist[0] && S.hist[0].k === k) return;
      var snap = clone(S); delete snap.hist;
      snap.k = k; snap.c = c;
      S.hist = [snap].concat(S.hist || []).slice(0, 6);
      save(); syncUI(P);
    }, 700);
  }

  function drawRing() {
    var cv = ui.sheet && ui.sheet.querySelector("#lqsRing");
    if (!cv) return;
    var ctx = cv.getContext("2d"), W = cv.width, R = W / 2, rad = R - 13, i, steps = 144;
    ctx.clearRect(0, 0, W, W);
    ctx.lineWidth = 20;
    for (i = 0; i < steps; i++) {
      var a0 = i / steps * Math.PI * 2 - Math.PI / 2, a1 = (i + 1.4) / steps * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath(); ctx.arc(R, R, rad, a0, a1);
      ctx.strokeStyle = rgb2hex(oklch(0.66, 0.15, (i / steps * 360 + 180) % 360));
      ctx.stroke();
    }
    var ang = (S.hue || 0) * Math.PI / 180 - Math.PI / 2;
    var kx = R + rad * Math.cos(ang), ky = R + rad * Math.sin(ang);
    ctx.beginPath(); ctx.arc(kx, ky, 13, 0, Math.PI * 2);
    ctx.fillStyle = rgb2hex(oklch(0.6, Math.min(0.18, +S.chroma || 0.09), S.hue || 0));
    ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "#fff"; ctx.stroke();
    ctx.beginPath(); ctx.arc(R, R, 34, 0, Math.PI * 2);
    ctx.fillStyle = rgb2hex(pal().card); ctx.fill();
    ctx.fillStyle = rgb2hex(pal().ink); ctx.font = "700 13px Cairo, Tahoma, sans-serif";
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(Math.round(S.hue) + "°", R, R);
  }

  /* ---------------- الأحداث ---------------- */
  var peeking = null;

  function openSheet() {
    build();
    if (ui.sheet.classList.contains("on")) return;
    ui.sheet.classList.add("on");
    ui._scroll = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    syncUI(pal());
    setTimeout(function () { try { ui.body.scrollTop = 0; } catch (e) {} }, 10);
  }
  function closeSheet() {
    if (!ui.sheet) return;
    ui.sheet.classList.remove("on");
    document.body.style.overflow = ui._scroll || "";
  }

  function resetAll() {
    clearTimeout(histT);
    clearVars();
    try { localStorage.removeItem(KEY); localStorage.setItem("aq_theme", "auto"); } catch (e) {}
    var d = !!(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
    applying = true;
    if (d) root.setAttribute("data-theme", "dark"); else root.removeAttribute("data-theme");
    applying = false;
    var tb = document.getElementById("themeBtn");
    if (tb) tb.textContent = d ? "☀ نهاري" : "☾ ليلي";
    S = clone(DEF); undoStack.length = 0; hasSaved = false;
    if (ui.sheet) syncUI(pal());
  }

  function wire() {
    var $ = function (s) { return ui.sheet.querySelector(s); };
    ui.fab.onclick = openSheet;
    $("#lqsClose").onclick = closeSheet;
    $("#lqsDone").onclick = closeSheet;
    $("#lqsReset").onclick = function () {
      resetAll();
      $("#lqsSavedTxt").textContent = "رجّعنا الشكل الأصلي";
      setTimeout(function () { var t = document.getElementById("lqsSavedTxt"); if (t) t.textContent = "محفوظ على جهازك"; }, 2400);
    };
    $("#lqsUndo").onclick = function () {
      if (!undoStack.length) return;
      S = JSON.parse(undoStack.pop());
      apply();
    };
    var pk = $("#lqsPeek");
    var peekOn = function (e) {
      e.preventDefault();
      if (peeking) return;
      peeking = {
        css: root.getAttribute("style") || "",
        look: root.getAttribute("data-look"), ico: root.getAttribute("data-ico"),
        dark: root.getAttribute("data-look-dark"), wall: root.getAttribute("data-wall"),
        theme: root.getAttribute("data-theme")
      };
      clearVars();
      var saved = "auto";
      try { saved = localStorage.getItem("aq_theme") || "auto"; } catch (er) {}
      var d = saved === "dark" || (saved === "auto" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
      if (d) root.setAttribute("data-theme", "dark"); else root.removeAttribute("data-theme");
      pk.textContent = "الأصل";
    };
    var peekOff = function () {
      if (!peeking) return;
      root.setAttribute("style", peeking.css);
      if (peeking.look) root.setAttribute("data-look", peeking.look);
      if (peeking.ico) root.setAttribute("data-ico", peeking.ico);
      if (peeking.dark) root.setAttribute("data-look-dark", peeking.dark);
      if (peeking.wall) root.setAttribute("data-wall", peeking.wall);
      if (peeking.theme) root.setAttribute("data-theme", peeking.theme); else root.removeAttribute("data-theme");
      peeking = null;
      pk.textContent = "قبل";
      syncUI(pal());
    };
    pk.addEventListener("pointerdown", peekOn);
    pk.addEventListener("pointerup", peekOff);
    pk.addEventListener("pointerleave", peekOff);
    pk.addEventListener("pointercancel", peekOff);

    $("#lqsSeedSeg").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      this.querySelectorAll("button").forEach(function (x) { x.classList.toggle("on", x === b); });
      ui.sheet.querySelectorAll(".lqs-pane").forEach(function (p) { p.classList.toggle("on", p.dataset.pane === b.dataset.pane); });
      if (b.dataset.pane === "color") drawRing();
    });

    /* دايرة اللون */
    var ring = $("#lqsRing"), dragging = false;
    function ringMove(ev) {
      var r = ring.getBoundingClientRect();
      var x = (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left;
      var y = (ev.touches ? ev.touches[0].clientY : ev.clientY) - r.top;
      var cx = r.width / 2, cy = r.height / 2;
      var h = (Math.atan2(y - cy, x - cx) + Math.PI / 2) * 180 / Math.PI;
      h = ((h % 360) + 360) % 360;
      S.hue = Math.round(h);
      if (!dragging) { S.colors = {}; dragging = true; }
      apply();
    }
    ring.addEventListener("pointerdown", function (e) {
      e.preventDefault(); pushUndo(); S.colors = {}; dragging = false;
      ring.setPointerCapture && ring.setPointerCapture(e.pointerId);
      ringMove(e);
      ring._down = true;
    });
    ring.addEventListener("pointermove", function (e) { if (ring._down) ringMove(e); });
    ring.addEventListener("pointerup", function () { ring._down = false; noteHist(); });
    ring.addEventListener("pointercancel", function () { ring._down = false; });

    $("#lqsChroma").addEventListener("input", function () {
      S.chroma = (+this.value) / 100;
      $("#lqsChromaV").textContent = this.value;
      apply();
    });
    $("#lqsChroma").addEventListener("change", noteHist);

    /* ألوان جاهزة */
    var seeds = [[190, .095], [82, .125], [232, .105], [350, .105], [148, .095], [28, .11], [268, .07], [300, .105]];
    var dots = $("#lqsDots");
    seeds.forEach(function (s) {
      var b = el("button", "lqs-dot");
      b.type = "button";
      b.style.background = rgb2hex(oklch(0.62, s[1], s[0]));
      b.setAttribute("aria-label", "لون");
      b.onclick = function () {
        commit(function () { S.hue = s[0]; S.chroma = s[1]; S.colors = {}; });
        noteHist();
      };
      dots.appendChild(b);
    });

    /* الاسم */
    var nameT;
    $("#lqsName").addEventListener("input", function () {
      var v = this.value;
      clearTimeout(nameT);
      nameT = setTimeout(function () {
        if (!norm(v)) return;
        var f = fromName(v);
        commit(function () {
          S.hue = Math.round(f.hue); S.chroma = +f.chroma.toFixed(3);
          if (f.mode) S.mode = f.mode;
          S.colors = {};
        });
        noteHist();
      }, 420);
    });
    var sug = $("#lqsSug");
    ["بحري", "ذهبي", "زيتوني", "فجري", "عنابي", "نعناعي", "حجري", "ليل داكن"].forEach(function (w) {
      var b = el("button", "", w); b.type = "button";
      b.onclick = function () {
        $("#lqsName").value = w;
        var f = fromName(w);
        commit(function () {
          S.hue = Math.round(f.hue); S.chroma = +f.chroma.toFixed(3);
          if (f.mode) S.mode = f.mode;
          S.colors = {};
        });
        noteHist();
      };
      sug.appendChild(b);
    });

    /* الصورة */
    var drop = $("#lqsDrop"), file = $("#lqsFile");
    drop.onclick = function () { file.click(); };
    file.addEventListener("change", function () {
      var f = this.files && this.files[0];
      if (!f) return;
      drop.querySelector("b").textContent = "بنقرا الصورة…";
      fromImage(f, function (res) {
        drop.querySelector("b").textContent = "ارفع صورة والثيم يطلع منها";
        if (!res) { drop.querySelector("small").textContent = "مقدرناش نقرا الصورة — جرّب صورة تانية"; return; }
        commit(function () { S.hue = Math.round(res.hue); S.chroma = +res.chroma.toFixed(3); S.colors = {}; });
        noteHist();
        var host = $("#lqsSws"); host.innerHTML = "";
        res.swatches.forEach(function (hex) {
          var b = el("button", "lqs-sw"); b.type = "button"; b.style.background = hex;
          b.setAttribute("aria-label", "ابدأ من " + hex);
          b.onclick = function () {
            var o = toOklch(hex2rgb(hex));
            commit(function () { S.hue = Math.round(o.h); S.chroma = Math.max(0.03, Math.min(0.18, o.C)); S.colors = {}; });
            noteHist();
          };
          host.appendChild(b);
        });
      });
    });
    ["dragenter", "dragover"].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("hot"); });
    });
    ["dragleave", "drop"].forEach(function (ev) {
      drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove("hot"); });
    });
    drop.addEventListener("drop", function (e) {
      var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (!f) return;
      var dt = new DataTransfer(); dt.items.add(f); file.files = dt.files;
      file.dispatchEvent(new Event("change"));
    });

    /* الوضع / الكثافة / الزوايا / الأيقونات / الألوان */
    $("#lqsMode").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      commit(function () { S.mode = b.dataset.v; });
    });
    $("#lqsDens").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      commit(function () { S.dens = +b.dataset.v; });
    });
    $("#lqsRadius").addEventListener("input", function () {
      S.radius = +this.value; $("#lqsRadiusV").textContent = S.radius + "px"; apply();
    });
    $("#lqsRadius").addEventListener("change", noteHist);
    $("#lqsShapes").addEventListener("click", function (e) {
      var b = e.target.closest(".lqs-shape"); if (!b) return;
      commit(function () { S.icons = b.dataset.ico; });
    });
    $("#lqsWall").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      commit(function () { S.wall = b.dataset.v === "1"; });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && ui.sheet && ui.sheet.classList.contains("on")) closeSheet();
    });
  }

  function addNavLink() {
    var dr = document.getElementById("navdrawer");
    if (!dr || document.getElementById("lqs-navlink")) return;
    var b = el("button", "", ICO_SVG + "<span>شكل الموقع</span>");
    b.id = "lqs-navlink"; b.type = "button";
    b.onclick = function () {
      try { document.getElementById("navback").click(); } catch (e) {}
      openSheet();
    };
    dr.appendChild(b);
  }

  function watchTheme() {
    try {
      new MutationObserver(function () {
        if (applying) return;
        var dark = root.getAttribute("data-theme") === "dark";
        var cur = S.mode === "dark" || (S.mode === "auto" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches);
        if (dark !== cur) { S.mode = dark ? "dark" : "light"; apply(); }
      }).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
    } catch (e) {}
    if (window.matchMedia) {
      try {
        window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", function () {
          if (S.mode === "auto" && hasSaved) apply();
        });
      } catch (e) {}
    }
  }

  /* ---------------- تشغيل ---------------- */
  var hasSaved = false;
  try { hasSaved = !!localStorage.getItem(KEY); } catch (e) {}

  function after() {
    build();
    addNavLink();
    if (hasSaved) applyVars();
    syncUI(pal());
    watchTheme();
    var tb = document.getElementById("themeBtn");
    if (tb) tb.addEventListener("dblclick", openSheet);
  }

  if (hasSaved) { try { applyVars(); } catch (e) {} }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", after);
  else after();

  window.LookStudio = {
    open: openSheet,
    close: closeSheet,
    reset: resetAll,
    state: function () { return clone(S); },
    set: function (patch) { pushUndo(); Object.keys(patch).forEach(function (k) { S[k] = patch[k]; }); hasSaved = true; apply(); },
    pal: function () { return pal(); }
  };
})();

;
/* ==== app.js ==== */
try{window.__T0=Math.round(performance.now());}catch(e){}

(function(){
  "use strict";
  /* عدّاد أمين: ما نعرضش صفر قبل ما الداتا توصل */
  window.liveNum=function(panelId, n, en){
    if(n>0) return en?Number(n).toLocaleString("en-US"):fmtN(n);
    var busy=false;
    try{ busy=!!document.querySelector("#"+panelId+" .card.skel, #"+panelId+" .clothesSkel, #"+panelId+" .skel"); }catch(e){}
    if(busy) return "\u2026";
    return en?"0":fmtN(0);
  };
  var __toastFmt=null;
  function toastClock(d){
    try{
      if(!__toastFmt) __toastFmt=new Intl.DateTimeFormat("ar-EG",{timeZone:"Africa/Cairo",hour:"2-digit",minute:"2-digit",hour12:true});
      return __toastFmt.format(d);
    }catch(e){ var hh=d.getHours(), mm=d.getMinutes(); return (((hh%12)||12)+"")+":"+((mm<10?"0":"")+mm)+(hh<12?" ص":" م"); }
  }
  var DATA_URL = "data-core.json";   /* الشقق اتشالت منه — بتيجي من apt/index.json */
  var OFFERS_URL = "offers.json";
  var BUILD = "2026-12-28-1333-48bdfd";
  var SB_URL = "https://cucvisnvbqphmlcvammq.supabase.co";
  var SB_KEY = "sb_publishable_NtDF7VaLvfohWPqF0JtXbA_wejPNvi1";
  function sbHeaders(){ return {"apikey":SB_KEY,"Authorization":"Bearer "+SB_KEY,"Content-Type":"application/json"}; }
  function sbGet(table){
    return fetch(SB_URL+"/rest/v1/"+table+"?select=name&active=eq.true&order=created_at.asc",{headers:sbHeaders(),cache:"no-store"})
      .then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); })
      .then(function(rows){ return rows.map(function(x){return x.name||x.title;}).filter(Boolean); });
  }
  function sbAdd(table,field,val){
    var body={}; body[field]=val;
    return fetch(SB_URL+"/rest/v1/"+table,{method:"POST",headers:sbHeaders(),body:JSON.stringify(body)})
      .catch(function(e){ console.error("sb add",e); });
  }
  function sbDeactivate(table,field,val){
    return fetch(SB_URL+"/rest/v1/"+table+"?"+field+"=eq."+encodeURIComponent(val),{method:"PATCH",headers:sbHeaders(),body:JSON.stringify({active:false})})
      .catch(function(e){ console.error("sb del",e); });
  }
  var LS_LASTCHECK="aq_last_check";
  function currentScope(){
    if(state.tab==="apts"){
      var ar=state.selectedAreas||[];
      var one=(ar.length===1)?ar[0]:null;
      /* the apartments agent expects kind = "apartments|<district>" */
      return {kind:(one?("apartments|"+one):"apartments"), scope: ar.length===1 ? ar[0] : (ar.length? ar.join("، ") : "all")};
    }
    if(state.tab==="offers"){ return {kind:"offers", scope: state.store==="all" ? "all" : state.store}; }
    return {kind:"jobs", scope: (state.roles&&state.roles.length)? state.roles.join("، ") : "all"};
  }
  function fileRequest(kind, q, scope){
    var body={kind:kind||"all", query:q||null, note:scope?("scope: "+scope):"طلب من زرار التحديث"};
    return fetch(SB_URL+"/rest/v1/search_requests",{method:"POST",headers:Object.assign({Prefer:"return=minimal"},sbHeaders()),body:JSON.stringify(body)})
      .then(function(r){
        return r.text().then(function(t){
          var id=null; try{ var j=JSON.parse(t); id=(j&&j[0]&&j[0].id)||null; }catch(e){}
          return {ok:r.ok, status:r.status, id:id, body:String(t||"").slice(0,240)};
        });
      })
      .catch(function(e){ return {ok:false, status:0, id:null, body:String((e&&e.message)||e)}; });
  }
  function showReq(r, label, scopeTxt){
    var n=$("reqNote"); if(!n) return;
    n.hidden=false;
    n.className="card reqnote"+(r&&r.ok?"":" bad");
    n.innerHTML="";
    var t=clockNow();
    var head=el("div",null,(r&&r.ok)
      ? ("الطلب اتسجل في السيرفر"+(r.id?(" — رقم "+ar(r.id)):"")+" · "+t)
      : ("الطلب فشل — كود "+(r?r.status:"?")+" · "+t));
    head.style.fontWeight="800";
    n.appendChild(head);
    var sub=el("div",null,(r&&r.ok)
      ? ("القسم: "+label+(scopeTxt?(" · "+scopeTxt):"")+" — النتايج بتتجمع وبتظهر هنا لما تنزل؛ الصفحة بتقرأ آخر البيانات كل مرة تفتحها.")
      : ("السبب: "+String((r&&r.body)||"مفيش رد من السيرفر").slice(0,160)));
    sub.style.color="#475569";
    n.appendChild(sub);
    arabize(n);
  }
  function sbFileRequest(){
    var body={kind:"all", query:(state.tab==="offers"? (state.qo||""):(state.q||"")) || null, note:"طلب من زرار التحديث"};
    return fetch(SB_URL+"/rest/v1/search_requests",{method:"POST",headers:sbHeaders(),body:JSON.stringify(body)})
      .then(function(r){ return r.ok; }).catch(function(){ return false; });
  }
  function sbOffersMeta(){
    return fetch(SB_URL+"/rest/v1/offers?select=seen_at&order=seen_at.desc&limit=1",{headers:Object.assign({"Prefer":"count=exact"},sbHeaders()),cache:"no-store"})
      .then(function(r){ var c=r.headers.get("content-range")||""; var n=(c.split("/")[1]||"0"); return r.json().then(function(rows){ return {total:parseInt(n,10)||0, last:rows&&rows[0]?rows[0].seen_at:null}; }); })
      .catch(function(){ return {total:0,last:null}; });
  }
  function sbFresh(){
    var since=localStorage.getItem(LS_LASTCHECK);
    if(!since) return Promise.resolve(0);
    return fetch(SB_URL+"/rest/v1/offers?select=id&seen_at=gt."+encodeURIComponent(since),{headers:Object.assign({"Prefer":"count=exact","Range":"0-0"},sbHeaders()),cache:"no-store"})
      .then(function(r){ var c=r.headers.get("content-range")||""; return parseInt((c.split("/")[1]||"0"),10)||0; })
      .catch(function(){ return 0; });
  }
  function loadRemote(){
    return Promise.all([
      sbGet("areas").catch(function(){return lsGet(LS_AREAS);}),
      Promise.resolve(lsGet(LS_ROLES))
    ]).then(function(res){
      state.remoteAreas=res[0]||[]; state.remoteRoles=res[1]||[];
      if(state.data){ mergeRemote(); renderChips(); renderRoleChips(); renderApts(); renderJobs(); }
    });
  }
  function mergeRemote(){
    var d=state.data; if(!d) return;
    var ar=(d.areas||[]).slice(); (state.remoteAreas||[]).concat(lsGet(LS_AREAS)).forEach(function(a){ if(ar.map(norm).indexOf(norm(a))<0) ar.push(a); });
    d.areas=ar;
    var ro=(d.job_roles||[]).slice(); (state.remoteRoles||[]).concat(lsGet(LS_ROLES)).forEach(function(a){ if(ro.map(norm).indexOf(norm(a))<0) ro.push(a); });
    d.job_roles=ro;
  }
  var LS_AREAS="aq_added_areas", LS_ROLES="aq_added_roles";
  function lsGet(k){ try{ var v=JSON.parse(localStorage.getItem(k)||"[]"); return Array.isArray(v)?v:[]; }catch(e){ return []; } }
  function lsSet(k,arr){ try{ localStorage.setItem(k, JSON.stringify(arr)); }catch(e){} }
  function lsAdd(k,val){ var a=lsGet(k); if(a.map(norm).indexOf(norm(val))<0){ a.push(val); lsSet(k,a);} return a; }
  function lsDel(k,val){ var a=lsGet(k).filter(function(z){return norm(z)!==norm(val);}); lsSet(k,a); return a; }
  var AREAS = ["المطرية","الزيتون","العبور","الفسطاط"];
  var state = {tab:"",   /* 2026-12-28: الحيط هو الصفحة الرئيسية — مفيش تاب يفتح لوحده */ ppmBand:"all", priceBand:"all", selectedAreas:[], sort:"price-asc", q:"", type:"all", roles:[], qo:"", store:"all", cat:"all", osort:"disc", refPage:0, qj:"", cmpMode:"all", cmpQ:"", cmpStore:"all", cmpShown:12, subAreas:[], fRooms:[], fFinish:[], fDeal:[], pmin:null, pmax:null, sinceDays:0, cmpSort:"diff", data:null};

  function $(id){return document.getElementById(id);}
  var AR_DIGITS="٠١٢٣٤٥٦٧٨٩";
  /* ---- مساعدات نص عربي ---- */
  /* اسم من متجر: الشرطات السفلية بتخرب الشكل — مسافة بدالها (طبقة عرض بس) */
  function fixName(v){ return String(v==null?"":v).replace(/_+/g," ").replace(/\s+/g," ").trim(); }
  try{ window.fixName=fixName; }catch(e){}
  function companyAr(c){ var t=String(c==null?"":c); return /^upwork client$/i.test(t.trim())?"عميل على Upwork":t; }
  var CAT_AR={clothes:"ملابس",clothing:"ملابس",shoe:"أحذية",shoes:"أحذية","حذاء":"أحذية","أحذية":"أحذية",bags:"شنط",bag:"شنطة",accessories:"إكسسوارات",sale:"تخفيضات",women:"حريمي",men:"رجالي",kids:"أطفالي",unisex:"للجنسين"};
  function catAr(c){ var t=String(c==null?"":c).trim(); if(!t) return ""; return CAT_AR[t.toLowerCase()]||t; }
  function srcAr(s){ return String(s==null?"":s).replace(/isagha/ig,"آي صاغة"); }
  function isLatinText(s){
    var t=String(s||""), la=(t.match(/[A-Za-z]/g)||[]).length, ar2=(t.match(/[؀-ۿ]/g)||[]).length;
    return la>0 && la>ar2;
  }
  /* وصف جاي من متجر: نفكّ الترميز، نشيل الشرطات السفلية، ولو إنجليزي نقلبه فاضي (قرار أحمد D01/D02) */
  function descAr(s){
    var t=decText(s).replace(/_/g," ").replace(/\s+/g," ").trim();
    if(!t) return "";
    return isLatinText(t)?"":t;
  }
  function curAr(c){
    var t=String(c==null?"":c).trim().toUpperCase();
    var m={EGP:"ج.م",USD:"دولار",SAR:"ريال",AED:"درهم",KWD:"دينار كويتي",QAR:"ريال قطري",OMR:"ريال عماني",BHD:"دينار بحريني",JOD:"دينار أردني",EUR:"يورو",GBP:"جنيه إسترليني"};
    return m[t]||t;
  }
  function storeAr(s){
    var t=String(s==null?"":s).trim();
    var _en=(window.__isEn&&window.__isEn())?true:false;   /* الاسم محتوى، ولاحقة التوصيل واجهة */
    if(/^نون مينتس — ٢٠ دقيقة$/.test(t)||/^نون مينتس ٢٠ دقيقة$/.test(t)) return _en? "نون مينتس — 20 min delivery" : "نون مينتس — توصيل ٢٠ دقيقة";
    if(/^نون مينتس$/.test(t)) return _en? "نون مينتس — standard delivery" : "نون مينتس — توصيل عادي";
    return t;
  }
  /* صيغة تاريخ واحدة في الموقع كله (قرار D15): «٢٤ ديسمبر ٢٠٢٦، ٧:٤٤ م» */
  function fmtStamp(iso){
    if(!iso) return "";
    var t=String(iso).trim(), d=new Date(t);
    if(isNaN(d.getTime())) return t;
    var mo=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
    var moEn=["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    var _e=(window.__isEn&&window.__isEn());
    var out=_e?(d.getDate()+" "+moEn[d.getMonth()]+" "+d.getFullYear()):(fmt(d.getDate())+" "+mo[d.getMonth()]+" "+fmt(d.getFullYear()));
    if(!/^\d{4}-\d{2}-\d{2}$/.test(t)){
      var hh=d.getHours(), mm=d.getMinutes(), sfx=hh<12?"ص":"م", h12=(hh%12)||12;
      out+=_e?(", "+h12+":"+("0"+mm).slice(-2)+" "+(hh<12?"AM":"PM")):("، "+ar(h12)+":"+ar(("0"+mm).slice(-2))+" "+sfx);
    }
    return out;
  }
  var BIDI=/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g;
  var __LAT=/[A-Za-z]/;
  function ar(x){
    var s=String(x).replace(BIDI,"");
    if(!/[0-9]/.test(s) && !/[٠-٩][.][٠-٩]/.test(s) && !/[٠-٩]{1,2}:[٠-٩]{2} [صم]/.test(s)) return s;
    var parts=s.split(/(\s+)/), prevLat=false, out=[];
    for(var i=0;i<parts.length;i++){
      var p=parts[i];
      if(/^\s*$/.test(p)){ out.push(p); continue; }
      var lat=__LAT.test(p)||prevLat;
      out.push(lat?p:p.replace(/[0-9]/g,function(d){ return AR_DIGITS[+d]; }));
      prevLat=__LAT.test(p);
    }
    var r=out.join("");
    r=r.replace(/([٠-٩]),(?=[٠-٩]{3}(?![٠-٩]))/g,"$1٬");
    r=r.replace(/([٠-٩])\.(?=[٠-٩])/g,"$1٫");
    /* ساعة مكررة بعد الصيغة الموحدة */
    r=r.replace(/([٠-٩]{1,2}:[٠-٩]{2} [صم])\s*·\s*[٠-٩]{1,2}:[٠-٩]{2}(?![٠-٩])/g,"$1");
    /* بند ٦: فاصل واحد بين التاريخ والساعة */
    r=r.replace(/([٠-٩]{4})\s*·\s*([٠-٩]{1,2}:[٠-٩]{2})/g,"$1، $2");
    return r;
  }
  var __arabMOInstalled=false;
  var __arbQueued=false;
  function arabizeBody(root){
    /* في وضع en مفيش أرقام هندية — والمراقب ده كان بيحوّل عقد النص مباشرة (مش عن طريق arabize) */
    if(window.__isEn && window.__isEn()) return;
    if(__arbQueued) return;
    __arbQueued=true;
    (window.requestAnimationFrame||function(f){setTimeout(f,16);})(function(){
      __arbQueued=false;
      try{ arabize(root||document.body); }catch(e){}
    });
    if(window.MutationObserver && !__arabMOInstalled){
      __arabMOInstalled=true;
      var mo=new MutationObserver(function(muts){
        if(window.__isEn && window.__isEn()) return;   /* وضع en: مفيش تحويل لأرقام هندية إطلاقًا */
        if(window.__moBusy) return; window.__moBusy=true;   /* منع إعادة الدخول — اللوب كان بيولّد سجلات بلا نهاية */
        try{
        for(var i=0;i<muts.length;i++){
          var added=muts[i].addedNodes;
          for(var j=0;j<added.length;j++){
            var n=added[j];
            if(n.nodeType===3){ var _pp=n.parentNode; if(_pp && /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/.test(_pp.nodeName)) continue; var _v=n.nodeValue; if(/[0-9]/.test(_v)||/[\u0600-\u06FF],[ \u00a0]*[\u0600-\u06FF]/.test(_v)) n.nodeValue=ar(_v.replace(/([\u0600-\u06FF]),[ \u00a0]*([\u0600-\u06FF])/g,"$1،$2")); }
            else if(n.nodeType===1){ arabize(n); }
          }
        }
        }finally{ window.__moBusy=false; }
      });
      mo.observe(document.body,{childList:true,subtree:true});
      window.__arabMO=mo;
    }
  }
  function arabize(root){
    if(window.__isEn && window.__isEn()) return;   /* في وضع en مفيش أرقام هندية ولا فواصل عربية */
    if(!root || !document.createTreeWalker) return;
    try{
      var w=document.createTreeWalker(root, 4 /* SHOW_TEXT */, null), n, list=[];
      while((n=w.nextNode())){ var p=n.parentNode; if(p && /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/.test(p.nodeName)) continue; list.push(n); }
      list.forEach(function(t){
        var v=t.nodeValue;
        if(!/[0-9]/.test(v) && !/[\u0600-\u06FF],[ \u00a0]*[\u0600-\u06FF]/.test(v)) return;
        var pn=t.parentNode;
        if(pn && pn.getAttribute && pn.getAttribute("dir")==="auto" && !/[\u0600-\u06FF]/.test(v)) return;
        if(pn && pn.closest && pn.closest('[dir="ltr"],[data-num="1"]')) return;
        /* فاصلة لاتينية وسط نص عربي = فاصلة عربية */
        v=v.replace(/([\u0600-\u06FF]),[ \u00a0]*([\u0600-\u06FF])/g,"$1،$2");
        /* ممنوع الكتابة لو النص نفسه — كل كتابة بتولّد سجل mutation حتى لو القيمة متطابقة */
        var _nv=ar(v); if(_nv!==t.nodeValue) t.nodeValue=_nv;
      });
    }catch(e){}
  }
  var FX={sar:0.06979, usd:0.01858, date:"2026-12-23"};
  var ARD="٠١٢٣٤٥٦٧٨٩";
  function arD(x){ return String(x).replace(/[0-9]/g,function(d){ return ARD[+d]; }); }
  function dec2(v){
    var n=Math.round(Math.abs(Number(v))*100)/100;
    return arD(n.toFixed(2)).replace(".", "\u066B");
  }
  function fmtWords(v){
    v=Math.round(Math.abs(Number(v)));
    var m=Math.floor(v/1000000), k=Math.floor((v%1000000)/1000), r=v%1000;
    var parts=[];
    if(m) parts.push(arD(m)+" مليون");
    if(k) parts.push(arD(k)+" ألف");
    if(r) parts.push(arD(r));
    if(!parts.length) parts.push(arD(0));
    return parts.join(" و");
  }
  /* رقم + اسم بالعربي الصح: ١ وظيفة / وظيفتين / ٥ وظائف / ١٢ وظيفة */
  var PL_EN={"قطعة":"items","وظيفة":"jobs","مبادرة":"initiatives","عملة":"currencies","عرض":"offers","سنة":"years","خدمة":"services","خبر":"news","إعلان":"listings","إعلان صحي":"health listings","برنامج":"programmes","صيدلية":"pharmacies","جهة":"organisations","حذاء":"pairs","مستشفى":"hospitals","طبيب":"doctors"};
  /* ليبل شريحة فلتر: من خريطة القسم، وبعدها القاموس لو إنجليزي — طبقة واحدة لكل الفلاتر */
  function _ml(g,v){
    var out=(g&&g.map&&g.map[v]!=null)?g.map[v]:v;
    try{ if(window.__isEn&&window.__isEn()&&window.__tr){ var t=window.__tr(out); if(t&&t!==out) return t; } }catch(e){}
    return out;
  }
  function plNum(n,one,two,few,many){
    var t=Math.round(Number(n)||0);
    if(window.__isEn&&window.__isEn()){
      var u=PL_EN[many]||PL_EN[few];
      if(!u) return fmt(t)+" "+many;
      if(t===1) u=u.replace(/ies$/,'y').replace(/s$/,'');
      return fmt(t)+" "+u;
    }
    if(t===2) return two;
    if(t>=3&&t<=10) return fmt(t)+" "+few;
    return fmt(t)+" "+many;
  }
  function plAdj(n,twoAdj,adj){ return Math.round(Number(n)||0)===2?twoAdj:adj; }
  /* رقم + اسم بالعربي الصح: ١ وظيفة / وظيفتين / ٥ وظائف / ١٢ وظيفة */
  var PL_EN={"قطعة":"items","وظيفة":"jobs","مبادرة":"initiatives","عملة":"currencies","عرض":"offers","سنة":"years","خدمة":"services","خبر":"news","إعلان":"listings","إعلان صحي":"health listings","برنامج":"programmes","صيدلية":"pharmacies","جهة":"organisations","حذاء":"pairs","مستشفى":"hospitals","طبيب":"doctors"};
  function plNum(n,one,two,few,many){
    var t=Math.round(Number(n)||0);
    if(window.__isEn&&window.__isEn()){
      var u=PL_EN[many]||PL_EN[few];
      if(!u) return fmt(t)+" "+many;
      if(t===1) u=u.replace(/ies$/,'y').replace(/s$/,'');
      return fmt(t)+" "+u;
    }
    if(t===2) return two;
    if(t>=3&&t<=10) return fmt(t)+" "+few;
    return fmt(t)+" "+many;
  }
  function plAdj(n,twoAdj,adj){ return Math.round(Number(n)||0)===2?twoAdj:adj; }
  function arPlural(n,one,two,many,generic){
    var t=Math.round(n);
    if(t<=1) return one;
    if(t===2) return two;
    if(t>=3&&t<=10) return fmt(t)+" "+many;
    return fmt(t)+" "+generic;
  }
  function parseArRel(txt){
    if(!txt) return null;
    var t=String(txt).trim();
    if(!t) return null;
    var m=t.match(/(\d+)\s*([^\s]+)/), n=m?parseInt(m[1],10):null, w=m?m[2]:t;
    var mult=null;
    if(/ثاني|ثوان/.test(w)) mult=1/60;
    else if(/دقيق|دقائق/.test(w)) mult=1;
    else if(/ساع/.test(w)) mult=60;
    else if(/يوم|أيام|ايام/.test(w)) mult=1440;
    else if(/سبوع|سابيع/.test(w)) mult=10080;
    else if(/شهر|أشهر|شهور/.test(w)) mult=43200;
    else if(/سن/.test(w)) mult=525600;
    if(mult===null) return null;
    if(n===null) n=/(تين|ين)$/.test(w)?2:1;
    return Math.round(n*mult);
  }
  function relAge(ts){
    if(!ts) return "";
    var _enA=(window.__isEn&&window.__isEn())?true:false;
    var d=(ts instanceof Date)?ts:new Date(ts);
    if(isNaN(d.getTime())){
      var wm=String(ts).match(/(\d+)\s*\S*سبوع\S*/);
      if(wm){ var wn=parseInt(wm[1],10); if(wn===1) return "من أسبوع"; if(wn===2) return "من أسبوعين"; return "من "+fmt(wn)+" أسابيع"; }
      var pm=parseArRel(ts);
      if(pm==null) return "";
      d=new Date(Date.now()-pm*60000);
    }
    var now=new Date(), mins=Math.floor((now-d.getTime())/60000);
    if(mins<0) mins=0;
    var dateOnly=/^\d{4}-\d{2}-\d{2}$/.test(String(ts).trim());
    if(_enA){
      /* EN: نفس الحساب، صياغة إنجليزية */
      if(dateOnly && d.toDateString()===now.toDateString()) return "today";
      var _pl=function(n,one,many){ return fmt(n)+" "+((n===1)?one:many)+" ago"; };
      if(mins<60) return _pl(Math.max(1,mins),"minute","minutes");
      var _h=Math.floor(mins/60);
      if(mins<1440) return _pl(_h,"hour","hours");
      var _dd=Math.floor(mins/1440);
      if(_dd===7) return "1 week ago";
      if(_dd===14) return "2 weeks ago";
      if(_dd<30) return _pl(_dd,"day","days");
      if(_dd<365) return _pl(Math.floor(_dd/30),"month","months");
      return _pl(Math.floor(_dd/365),"year","years");
    }
    if(dateOnly && d.toDateString()===now.toDateString()) return "النهاردة";
    if(mins<60) return "من "+arPlural(Math.max(1,mins),"دقيقة","دقيقتين","دقايق","دقيقة");
    var hrs=Math.floor(mins/60);
    if(mins<1440) return "من "+arPlural(hrs,"ساعة","ساعتين","ساعات","ساعة");
    var days=Math.floor(mins/1440);
    if(days===7) return "من أسبوع";
    if(days===14) return "من أسبوعين";
    if(days<30) return "من "+arPlural(days,"يوم","يومين","أيام","يوم");
    if(days<365){ var mo=Math.floor(days/30); return "من "+arPlural(mo,"شهر","شهرين","شهور","شهر"); }
    var yr=Math.floor(days/365); return "من "+arPlural(yr,"سنة","سنتين","سنين","سنة");
  }
  function relLine(label, ts, fallback){
    if(ts && isNaN(new Date(ts).getTime())){
      var pm=parseArRel(ts);
      if(pm!=null) ts=new Date(Date.now()-pm*60000).toISOString();
    }
    var t=relAge(ts);
    var e=el("div","rel", label+": "+(t||fallback));
    if(ts) e.setAttribute("data-ts", String(ts));
    e.setAttribute("data-lbl", label);
    e.setAttribute("data-fb", fallback||"");
    return e;
  }
  function tickRel(){
    var nodes=document.querySelectorAll(".rel[data-ts]");
    for(var i=0;i<nodes.length;i++){
      var n=nodes[i], t=relAge(n.getAttribute("data-ts"));
      if(t) n.textContent=n.getAttribute("data-lbl")+": "+t;
    }
  }
  function fmtMoney(egp){
    if(egp===null||egp===undefined||egp==="") return "—";
    var v=Number(egp);
    if(!isFinite(v)) return "—";
    /* أرقام بفاصل آلاف — الحروف مستحيل تتحقق منها ومش مقروءة في المقارنة */
    var a=Math.abs(v);
    var str=(Math.round(a*100)%100===0)? String(Math.round(a)) : a.toFixed(2);
    var bits=str.split(".");
    if(window.__isEn&&window.__isEn()){
      /* EN: لاتيني + فاصلة إنجليزي + EGP — ممنوع «ج.م» في وضع إنجليزي */
      var en=Number(str).toLocaleString("en-US",{maximumFractionDigits:2});
      return (v<0?"-":"")+en+" EGP";
    }
    bits[0]=bits[0].replace(/\B(?=(\d{3})+(?!\d))/g,"٬");
    return (v<0?"-":"")+arD(bits.join("\u066B"))+" ج.م";
  }
  function fxAmt(x){
    var v=Math.abs(Number(x));
    if(!isFinite(v)) return "—";
    if(v>=1000000){
      var m=v/1000000;
      var tm=Math.round(m*10)/10;
      return arD(String(tm)).replace(".", "\u066B")+" مليون";
    }
    if(v>=1000){
      var k=v/1000;
      var t=(k>=100? Math.round(k) : Math.round(k*10)/10);
      return arD(String(t)).replace(".", "\u066B")+" ألف";
    }
    return dec2(v);
  }
  function money(n){ return fmtMoney(n).replace(/ ج\.م$/,""); }
  function amount(n){ return fmtMoney(n).replace(/ ج\.م$/,""); }
  function toUsd(egp){ var v=Number(egp); return isFinite(v)? v*FX.usd : NaN; }
  function toSar(egp){ var v=Number(egp); return isFinite(v)? v*FX.sar : NaN; }
  function fmtFx(egp){
    var v=Number(egp);
    if(!isFinite(v)||v<=0) return "";
    var u=toUsd(v), sr=toSar(v);
    if(window.__isEn&&window.__isEn()) return "\u2248 "+fxAmt(u)+" USD \u00b7 \u2248 "+fxAmt(sr)+" SAR";
    return "\u2248 "+fxAmt(u)+" دولار \u00b7 \u2248 "+fxAmt(sr)+" ريال";
  }
  function fxLine(egp){ return fmtFx(egp); }
  /* فواصل الآلاف بدون regex — خطّي، مش O(n²) */
  function grp(str, sep){
    var t=String(str), neg=false;
    if(t.charAt(0)==="-"){ neg=true; t=t.slice(1); }
    var out="", c=0;
    for(var i=t.length-1;i>=0;i--){ out=t.charAt(i)+out; c++; if(c%3===0 && i>0) out=sep+out; }
    return (neg?"-":"")+out;
  }
  function fmtN(n){
    if(n===null||n===undefined||n==="") return "";
    var x=Number(n); if(isNaN(x)) return "";
    if(window.__isEn&&window.__isEn()){ try{ return x.toLocaleString("en-US"); }catch(e){ return String(x); } }
    var parts=String(Math.round(x*100)/100).split(".");
    parts[0]=grp(parts[0],"٬");
    return ar(parts.join("."));
  }
  function fmt(n){
    if(n===null||n===undefined||n==="") return "—";
    /* في en: فواصل آلاف en-US زي باقي الموقع (36,236) مش 36236 */
    if(window.__isEn&&window.__isEn()){ try{ return Number(n).toLocaleString("en-US",{maximumFractionDigits:2}); }catch(e){ return String(n); } }
    return ar(Number(n).toLocaleString("en-US",{useGrouping:false,maximumFractionDigits:2}));
  }
  function bdi(text, cls){
    var b=document.createElement("bdi");
    b.setAttribute("dir","ltr");
    if(cls) b.className=cls;
    b.textContent=text;
    return b;
  }
  /* نص جاي مشفّر من صفحات المتاجر (%20...) — نفكّه قبل العرض */
  function decText(s){
    s=String(s==null?"":s);
    if(/%[0-9A-Fa-f]{2}/.test(s)){ try{ s=decodeURIComponent(s.replace(/\+/g," ")); }catch(e){} }
    return s;
  }
  /* صورة كارت لو موجودة (صحة · مبادرات · إسكان · حج) — graphic = لوجو بـcontain */
  /* بلوك بديل بنفس مقاس الصورة لما الكارت مالوش صورة */
  function phNode(name, tab, h, small){
    try{ if(window.phBlock) return window.phBlock({name:name||"", tab:tab||"", h:h||150, small:!!small}); }catch(e){}
    var d=document.createElement("div"); d.className="noph";
    d.style.cssText="width:100%;height:"+(h||150)+"px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:.8rem;color:#64748b;background:#eef2f0";
    d.textContent=(name||""); return d;
  }
  function cardImg(x){
    if(!x||!x.img) return null;
    var im=document.createElement("img");
    im.alt=""; im.loading="lazy"; im.decoding="async"; im.referrerPolicy="no-referrer";
    im.src=(window.absUrl?window.absUrl(x.img):x.img);
    try{ var _nm=String(x.img).split("/").pop();
      if(window.SMALL_IMGS&&window.SMALL_IMGS[_nm]){ var _sm=im.src.replace("img/apt/","img/apt/s/");
        if(_sm!==im.src){ im.srcset=_sm+" 400w, "+im.src+" 900w"; im.sizes="(max-width:420px) 92vw, 320px"; } } }catch(e){}
    if(x.imgKind==="graphic"){
      im.style.cssText="width:100%;height:120px;object-fit:contain;background:#f1f5f9;border-radius:12px;display:block;padding:8px;box-sizing:border-box";
    } else {
      im.style.cssText="width:100%;height:160px;object-fit:cover;border-radius:12px;display:block;background:#eef2f7";
    }
    im.onerror=function(){ this.style.display="none"; };
    return im;
  }
  function el(tag, cls, text){
    var e=document.createElement(tag);
    if(cls) e.className=cls;
    if(text!==undefined&&text!==null) e.textContent=text;
    return e;
  }
  var AR_MONTHS=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  function arDate(d){ return fmtStamp(d instanceof Date?d.toISOString():d); }
  function dateLabel(iso){
    if(!iso) return "—";
    var d=new Date(iso);
    if(isNaN(d.getTime())) return String(iso);
    return arDate(d);
  }
  function cleanLoc(s){
    if(!s) return "";
    var t=String(s);
    var ix=t.indexOf("إتصل واتس آب");
    if(ix>-1){ var cut=t.lastIndexOf(",",ix); if(cut<0) cut=t.lastIndexOf("،",ix); t=(cut>-1?t.slice(0,cut):t.slice(0,ix)); }
    t=t.replace(/\s+/g," ").trim();
    t=t.replace(/[,،]\s*$/,"").trim();
    return t;
  }
  function toast(msg){
    var t=$("toast"); t.textContent=msg; t.classList.add("show");
    clearTimeout(toast._h); toast._h=setTimeout(function(){t.classList.remove("show");},2200);
  }

  function counts(){
    var c={};
    aptFiltered(["area"]).forEach(function(r){ var a=r.area; if(a){ var k=norm(a); c[k]=(c[k]||0)+1; } });
    return c;
  }

  function areaList(){
    var base=(state.data.areas&&state.data.areas.length)?state.data.areas.slice():AREAS.slice();
    return base;
  }
  function renderChips(){
    var box=$("areaChips"); if(!box) return; box.innerHTML="";
    var c=counts(), total=aptFiltered().length;
    var all=el("button","chip"+(state.selectedAreas.length===0?" active":""),"الكل");
    all.type="button";
    var _hasRows=!!(state.data&&state.data.apartments&&state.data.apartments.length);
    all.appendChild(el("span","cnt",_hasRows?fmt(total):"\u2026"));
    all.onclick=function(){state.selectedAreas=[]; renderChips(); renderApts();};
    box.appendChild(all);
    areaList().forEach(function(a){
      var on=state.selectedAreas.indexOf(a)>=0;
      var n=c[norm(a)]||0;
      if(!n && !on) return;   /* D19: الشريحة اللي عدّادها صفر متظهرش */
      var b=el("button","chip"+(on?" active":""),a);
      b.type="button";
      b.appendChild(el("span","cnt",fmt(n)));
      b.onclick=function(){
        var i=state.selectedAreas.indexOf(a);
        if(i>=0) state.selectedAreas.splice(i,1); else state.selectedAreas.push(a);
        renderChips(); renderApts();
      };
      var x=el("span","x","\u00D7");
      x.title="حذف المنطقة";
      x.onclick=function(ev){
        ev.stopPropagation();
        if(!window.confirm("تشيلها؟ ("+a+")")) return;
        var known=areaList().filter(function(z){return z!==a;});
        state.data.areas=known;
        var k=state.selectedAreas.indexOf(a); if(k>=0) state.selectedAreas.splice(k,1);
        lsDel(LS_AREAS, a); sbDeactivate("areas","name",a);
        if(window.__AQ_DELETE_AREA__){ try{ window.__AQ_DELETE_AREA__(a); }catch(e){} }
        renderChips(); renderApts(); toast("اتشالت "+a);
      };
      b.appendChild(x);
      box.appendChild(b);
    });
    var add=el("button","chip","+ إضافة منطقة");
    add.type="button";
    add.onclick=function(){
      var v=window.prompt("اسم المنطقة (مثال: مدينة نصر)","");
      if(!v) return;
      v=v.trim();
      if(!v) return;
      var known=areaList();
      var match=known.filter(function(a){return norm(a)===norm(v)||norm(a).indexOf(norm(v))>=0||norm(v).indexOf(norm(a))>=0;})[0];
      if(match && norm(match)!==norm(v)){ toast("قصدك "+match+"؟ ضفناها"); v=match; }
      if(known.indexOf(v)<0){ known.push(v); state.data.areas=known; }
      if(state.selectedAreas.indexOf(v)<0) state.selectedAreas.push(v);
      lsAdd(LS_AREAS, v); sbAdd("areas","name",v);
      if(window.__AQ_ADD_AREA__){ try{ window.__AQ_ADD_AREA__(v); }catch(e){} }
      renderChips(); renderApts(); toast("اتضافت "+v);
    };
    box.appendChild(add);
  }

  function aptFiltered(skip){
    skip=skip||[];
    function on(k){ return skip.indexOf(k)<0; }
    var list=(state.data.apartments||[]).slice();
    if(on("area")&&state.selectedAreas.length){ var _sel=state.selectedAreas.map(norm); list=list.filter(function(r){ return _sel.indexOf(norm(r.area))>=0; }); }
    if(on("sub")&&state.subAreas.length){ var _sb=state.subAreas.map(norm); list=list.filter(function(r){ var v=r.sub_area||r.zone; return v && _sb.indexOf(norm(v))>=0; }); }
    if(on("frooms")&&state.fRooms.length){ var _rm=state.fRooms.map(norm); list=list.filter(function(r){ return r.rooms!==null&&r.rooms!==undefined && _rm.indexOf(norm(r.rooms))>=0; }); }
    if(on("ffinish")&&state.fFinish.length){ var _fi=state.fFinish.map(norm); list=list.filter(function(r){ return _fi.indexOf(norm(r.finish))>=0; }); }
    if(on("fdeal")&&state.fDeal.length){ var _dl=state.fDeal.map(norm); list=list.filter(function(r){ return _dl.indexOf(norm(r.deal))>=0; }); }
    if(on("kind")&&state.aptKind&&state.aptKind!=="all"){ list=list.filter(function(r){ return (r.kind||"apartment")===state.aptKind; }); }
    var BANDS={b1:[0,500000],b2:[500000,750000],b3:[750000,1000000],b4:[1000000,Infinity]};
    if(on("price")&&state.priceBand && state.priceBand!=="all"){
      var bb=BANDS[state.priceBand];
      list=list.filter(function(r){ var p=r.price; return p!==null&&p!==undefined&&p>=bb[0]&&p<bb[1]; });
    }
    var PB={m1:[0,5000],m2:[5000,7500],m3:[7500,10000],m4:[10000,Infinity]};
    if(on("ppm")&&state.ppmBand && state.ppmBand!=="all"){
      var pb=PB[state.ppmBand];
      list=list.filter(function(r){ var v=r.ppm; return v!==null&&v!==undefined&&v>=pb[0]&&v<pb[1]; });
    }
    if(on("price")&&(state.prMin!=null||state.prMax!=null)){
      list=list.filter(function(r){ var p=r.price; if(p===null||p===undefined||p==="") return false; p=Number(p);
        if(state.prMin!=null&&p<state.prMin) return false; if(state.prMax!=null&&p>state.prMax) return false; return true; });
    }
    if(on("size")&&(state.szMin!=null||state.szMax!=null)){
      list=list.filter(function(r){ var z=r.size_m2; if(z===null||z===undefined||z==="") return false; z=Number(z);
        if(state.szMin!=null&&z<state.szMin) return false; if(state.szMax!=null&&z>state.szMax) return false; return true; });
    }
    if(on("smart")&&typeof FXAPT!=="undefined"&&FXAPT.anySmart()){ list=list.filter(FXAPT.passSmart); }
    APT_FKEYS.forEach(function(k){
      if(on(k)&&APTF[k]!=="all"){ var gf=APT_FGET[k]; list=list.filter(function(r){ return aptNorm(gf(r))===APTF[k]; }); }
    });
    if(on("q")&&state.q){
      var q=state.q.trim().toLowerCase();
      list=list.filter(function(r){
        return norm((r.desc||"")+" "+(r.title||"")+" "+(r.location||"")+" "+(r.area||"")+" "+(r.sub_area||"")+" "+(r.type||"")+" "+(r.finish||"")+" "+(r.source||"")+" "+((r.deal==="rent")?"إيجار":"تمليك")).indexOf(norm(q))>=0;
      });
    }
    var s=state.sort;
    var ts=function(x){ if(!x) return null; var v=x.posted_at||x.posted_at_estimated; if(!v) return null; var d=Date.parse(v); return isNaN(d)?null:d; };
    var sz=function(x){ if(!x) return null; var v=(x.size_m2!=null?x.size_m2:(x.size!=null?x.size:null)); return (typeof v==='number'&&isFinite(v))?v:null; };
    list.sort(byCompleteness);
    list.sort(function(a,b){
      function v(x,k){var n=x[k]; return (n===null||n===undefined)?Infinity:n;}
      if(s==="new"||s==="old"){
        var da=ts(a), db=ts(b);
        if(da===null&&db===null) return 0;
        if(da===null) return 1;
        if(db===null) return -1;
        return s==="new" ? (db-da) : (da-db);
      }
      if(s==="complete") return completeScore(b)-completeScore(a);   /* كان no-op: الخيار موجود ومش بيرتّب */
      if(s==="price-asc") return v(a,"price")-v(b,"price");
      if(s==="price-desc") return (b.price||0)-(a.price||0);
      if(s==="size-desc"){ var ba=sz(b), aa=sz(a); if(ba===null&&aa===null) return 0; if(ba===null) return 1; if(aa===null) return -1; return ba-aa; }
      if(s==="size-asc"){ var b2=sz(b), a2=sz(a); if(b2===null&&a2===null) return 0; if(a2===null) return 1; if(b2===null) return -1; return a2-b2; }
      if(s==="ppm-asc") return v(a,"ppm")-v(b,"ppm");
      if(s==="ppm-desc") return (b.ppm||0)-(a.ppm||0);
      return 0;
    });
    return list;
  }


  function digits(x){ return String(x||"").replace(/[^0-9]/g,""); }
  function aptHasImg(r){ return !!(r&&r.link&&APT_GAL[r.link]&&APT_GAL[r.link].length); }
  function hasImg(r){
    if(!r) return false;
    if(r.id&&String(r.id).indexOf("aq-")===0) return aptHasImg(r);
    if(r.img||r.thumb||r.photo||r.image||r.pic) return true;
    var a=r.images||r.imgs; if(a&&a.length) return true;
    return false;
  }
  function completeScore(r){
    if(!r) return 0;
    var s=0;
    if(hasImg(r)) s+=8;
    if(r.price||r.new_price||r.price_now) s+=4;
    if((r.desc&&String(r.desc).trim().length>20)||(r.title&&String(r.title).length>20)) s+=2;
    if(r.read_at||r.last_verified_at||r.price_read_at||r.last_seen_at||r.posted_at||r.date) s+=1;
    return s;
  }
  function byCompleteness(a,b){ return completeScore(b)-completeScore(a); }
  var APT_GAL={};
  function aptPh(r){
    var wrap=el("div","galwrap");
    var ph=el("div","aptph");
    ph.style.cssText="width:100%;max-width:100%;box-sizing:border-box;min-height:96px;border-radius:14px;display:flex;align-items:center;justify-content:center;gap:4px;background:linear-gradient(135deg,#0d5b52,#0f766e);color:#e7fbf6;font-weight:800;font-size:.9rem;overflow:hidden";
    ph.style.flexDirection="column"; ph.style.padding="12px 16px"; ph.style.textAlign="center";
    var _loc=[r.area||"", r.sub_area||"", (r.deal==="rent"?"إيجار":(r.deal==="sale"?"تمليك":"شقة"))].filter(function(x){ return x; }).join("\u00B7");
    var _h=el("div","",_loc); _h.style.cssText="font-size:.84rem;opacity:.92;line-height:1.6;max-width:100%;white-space:normal;overflow-wrap:anywhere;word-break:break-word";
    ph.appendChild(_h);
    var _specs=[];
    var _rooms=(r.rooms!==undefined&&r.rooms!==null)?r.rooms:r.r;
    var _baths=(r.baths!==undefined&&r.baths!==null)?r.baths:r.b;
    var _m2=(r.size_m2!==undefined&&r.size_m2!==null)?r.size_m2:r.m2;
    var _fin=r.finish||r.f;
    var _floor=(r.floor!==undefined&&r.floor!==null)?r.floor:r.fl;
    var _pay=r.payment||r.pm;
    if(_rooms) _specs.push(arNum(_rooms,0)+" غرف");
    if(_baths) _specs.push(arNum(_baths,0)+" حمام");
    if(_m2) _specs.push(arNum(_m2,0)+" م²");
    if(_fin) _specs.push(_fin);
    if(r.furnished===true||r.fu===true||r.fu==="yes"||r.fu==="مفروش"||r.furnished==="مفروش") _specs.push("مفروش");
    if(_floor) _specs.push("دور "+(_floor===String(_floor)&&isNaN(Number(_floor))?_floor:arNum(_floor,0)));
    if(_pay) _specs.push(_pay);
    if(_specs.length){
      var _sp=el("div",""); _sp.style.cssText="display:flex;flex-wrap:wrap;gap:4px;justify-content:center;max-width:100%;padding:0 2px";
      _specs.slice(0,5).forEach(function(t){
        var ch=el("span","",t);
        ch.style.cssText="background:rgba(255,255,255,.16);padding:2px 9px;border-radius:999px;font-size:12px;font-weight:800;line-height:1.8;white-space:nowrap";
        _sp.appendChild(ch);
      });
      ph.appendChild(_sp);
    }
    wrap.appendChild(ph); return wrap;
  }
  function gallery(r){
    var full=(r.link&&APT_GAL[r.link])?APT_GAL[r.link].map(function(x){ return absUrl(x); }):null;
    var imgs=(full&&full.length)?full:(r.imgs||[]).map(function(x){ return /^https?:/i.test(x)?x:absUrl(x.indexOf("img/")===0?x:("img/"+x)); });
    if(!imgs.length) return aptPh(r);
    var wrap=el("div","galwrap");
    var g=el("div","gal");
    var _mobile=(window.innerWidth||999)<700;
    var _cap=_mobile?1:imgs.length;   /* موبايل: صورة واحدة بس في الكارت — الباقي عند الفتح */
    imgs.slice(0,_cap).forEach(function(src,i){
      var im=document.createElement("img");
      im.width=400; im.height=300; im.decoding="async";
      im.loading="lazy"; im.fetchPriority=(i===0?"auto":"low");
      var _nm=String(src).split("/").pop();
      var _small=(window.SMALL_IMGS&&window.SMALL_IMGS[_nm])?String(src).replace("img/apt/","img/apt/s/"):src;
      if(_small!==src){ im.srcset=_small+" 400w, "+src+" 900w"; im.sizes="(max-width:420px) 92vw, 320px"; im.src=_small; }
      else { im.src=src; }
      if(i>0) im.className="lazyimg";
      im.alt=""; 
      im.onerror=function(){ this.style.display="none"; };
      g.appendChild(im);
    });
    wrap.appendChild(g);
    if(imgs.length>1){
      var extra=imgs.length-1;
      var bd=el("button","galcount","+"+fmt(extra)+" صورة");
      if(extra<1){ bd.style.display="none"; }
      bd.type="button"; bd.setAttribute("aria-label","افتح معرض الصور");
      bd.onclick=function(e){ e.preventDefault(); e.stopPropagation(); var f=g.querySelector("img"); if(f&&window.__lb) window.__lb.open(f); };
      wrap.appendChild(bd);
    }
    if(imgs.length>1){
      var prev=el("button","gnav prev","\u2039"), next=el("button","gnav next","\u203A");
      prev.type="button"; next.type="button";
      prev.setAttribute("aria-label","السابق"); next.setAttribute("aria-label","التالي");
      prev.onclick=function(){ g.scrollBy({left:-g.clientWidth,behavior:"smooth"}); };
      next.onclick=function(){ g.scrollBy({left:g.clientWidth,behavior:"smooth"}); };
      wrap.appendChild(prev); wrap.appendChild(next);
    }
    return wrap;
  }
  function contactRow(r){
    var row=el("div","contact");
    var ph=digits(r.phone);
    if(ph){
      var call=el("a","cbtn call","\u0627\u062A\u0635\u0627\u0644");
      call.href="tel:"+ph;
      var wa=el("a","cbtn wa","\u0648\u0627\u062A\u0633\u0627\u0628");
      var intl = ph.indexOf("0")===0 ? "20"+ph.slice(1) : ph;
      wa.href="https://wa.me/"+intl; wa.target="_blank"; wa.rel="noopener";
      row.appendChild(call); row.appendChild(wa);
    } else {
      row.appendChild(el("span","pnote", r.phone_note || "الرقم على الإعلان الأصلي"));
    }
    return row;
  }
  var APT_CHECKED=null;
  function facetCounts(items, groups, active){
    var res={};
    groups.forEach(function(g){
      var others=items.filter(function(r){
        return groups.every(function(g2){
          if(g2.k===g.k) return true;
          var sel=active[g2.k];
          return sel==="all" || sel===undefined || sel===null || g2.get(r)===sel;
        });
      });
      var m={__all:others.length};
      others.forEach(function(r){ var v=g.get(r); if(v) m[v]=(m[v]||0)+1; });
      res[g.k]=m;
    });
    return res;
  }
  function renderAptFieldChips(){
    var host=$("aptFields"); if(!host) return;
    host.innerHTML="";
    var all=(state.data&&state.data.apartments)||[];
    var need=(COUNTS&&COUNTS.apts)?COUNTS.apts:1;
    if(!all.length || all.length<need){
      return;
    }
    var groups=[
      {k:"deal", label:"العقار", map:DEAL_L, get:APT_FGET.deal},
      {k:"status", label:"الحالة", map:STATUS_L, get:APT_FGET.status},
      {k:"ptype", label:"النوع", map:PTYPE_L, get:APT_FGET.ptype},
      {k:"finish", label:"التشطيب", map:FINISH_L, get:APT_FGET.finish},
      {k:"floor", label:"الدور", map:FLOOR_L, get:APT_FGET.floor},
      {k:"payment", label:"السداد", map:PAYM_L, get:APT_FGET.payment},
      {k:"down", label:"المقدم", map:{has:"فيه مقدم"}, get:APT_FGET.down},
      {k:"rooms", label:"الغرف", map:{}, get:APT_FGET.rooms}
    ];
    var pools={};
    groups.forEach(function(g){ pools[g.k]=aptFiltered([g.k]); });
    groups.forEach(function(g){
      var pool=pools[g.k];
      var vals={__all:pool.length};
      pool.forEach(function(r){ var v=aptNorm(g.get(r)); vals[v]=(vals[v]||0)+1; });
      var keys=Object.keys(vals).filter(function(k){ return k!=="__all"; });
      if(keys.length<1) return;
      var row=el("div","fgroup");
      row.appendChild(el("span","flabel",window.__tr(g.label)));
      var allChip=el("button","chip"+(APTF[g.k]==="all"?" active":""),(window.__isEn()?"All ":"الكل ")+fmt((state.data&&state.data.apartments&&state.data.apartments.length)||pool.length));
      allChip.type="button"; allChip.onclick=function(){ APTF[g.k]="all"; renderAptFieldChips(); renderApts(); };
      row.appendChild(allChip);
      keys.forEach(function(v){
        var n=vals[v]||0;
        var _enF=(window.__isEn&&window.__isEn());
        var _enMap={yes:"Yes",no:"No",unknown:"Not stated"};
        var lbl=(v==="__null")?(_enF?"Not stated":"مش معلن"):((_enF&&_enMap[v])?_enMap[v]:(g.map[v]||(g.k==="down"?(v==="has"?"فيه مقدم":v):(g.k==="rooms"?v+" غرف":v))));
        var b=el("button","chip"+(APTF[g.k]===v?" active":""),window.__tr(lbl)+" "+(window.__isEn()?Number(n).toLocaleString("en-US"):fmt(n)));
        b.type="button";
        if(!n){ b.disabled=true; b.style.opacity=".45"; b.style.cursor="default"; }
        else b.onclick=function(){ APTF[g.k]=v; renderAptFieldChips(); renderApts(); };
        row.appendChild(b);
      });
      host.appendChild(row);
    });
  }
  function aptCard(r){
    var c=el("article","card aptc");
    try{ c.setAttribute("data-kind", String(r.kind||"apartment")); }catch(e){}
    var gal=gallery(r); if(gal) c.appendChild(gal);
    if(r.title){ var h=el("h3","apttitle",r.title); h.setAttribute("dir","auto"); c.appendChild(h); }
    var _ppm=(typeof r.ppm==="number"&&isFinite(r.ppm))?r.ppm:null;
    var _outlier=(_ppm!==null && (_ppm>200000 || _ppm<500));
    var p=el("div","price"+( _outlier?" unverified":""),fmtMoney(r.price));
    p.setAttribute("title",String(r.price)+" ج.م"); p.setAttribute("data-num","1");
    if(_outlier) p.setAttribute("title",String(r.price)+" ج.م · سعر المتر "+fmtN(_ppm)+" ج.م — خارج النطاق المعقول");
    c.appendChild(p);
    if(r.price_flag) c.appendChild(el("div","aptwarn",(window.__isEn()?"⚠ Price flagged by the data: looks like a price per m² or an incomplete number":"⚠ السعر موسوم في الداتا: يبدو سعر متر أو رقم ناقص")));
    else if(_outlier) c.appendChild(el("div","aptwarn",(window.__isEn()?"⚠ Price not verified — outside the normal range":"⚠ سعر غير مؤكد — خارج النطاق المعقول")));
    if(r.area || r.sub_area){
      var locTxt=[r.area||"", r.sub_area||"", (r.deal?(DEAL_L[r.deal]||r.deal):"")].filter(function(x){ return x; }).join(" · ");
      c.appendChild(el("div","aptmeta",locTxt));
    }
    var lbl=(r.posted_label||"").trim();
    var when=lbl||(r.posted_at?(relAge(r.posted_at)||arDate(r.posted_at)):"مش معلن");
    c.appendChild(el("div","aptmeta","أعلن: "+when+" · "+(r.source||"مش معلن")));
    var pd="تاريخ النشر مش معلن";
    if(r.posted_at){ var pdt=new Date(r.posted_at); if(!isNaN(pdt.getTime())) pd=arDate(r.posted_at); }
    c.appendChild(el("div","aptmeta","نُشر: "+pd));
    var txt=(r.desc||"").trim();
    c.appendChild(el("p","desc"+(txt?" open":" empty"), txt?("الوصف: "+txt):"الوصف: مش معلن"));
    function num(v){ return v!==null&&v!==undefined&&v!==""&&!isNaN(Number(v)); }
    var rows=[
      ["المساحة", num(r.size_m2)?(fmtN(r.size_m2)+" م²"):"مش معلن"],
      ["سعر المتر", num(r.ppm)?(fmtN(r.ppm)+" ج.م"):"مش معلن"],
      ["الغرف", num(r.rooms)?fmtN(r.rooms):"مش معلن"],
      ["الحمامات", num(r.baths)?fmtN(r.baths):"مش معلن"],
      ["الدور", (r.floor!==null&&r.floor!==undefined&&r.floor!=="")?fmtN(r.floor):"مش معلن"],
      ["التشطيب", r.finish?(FINISH_L[r.finish]||r.finish):"مش معلن"],
      ["السداد", r.payment?(PAY_L[r.payment]||r.payment):"مش معلن"],
      ["المقدم", num(r.down)?(fmtN(r.down)+" ج.م"):"مش معلن"],
      ["نوع الإعلان", r.deal?(DEAL_L[r.deal]||r.deal):"مش معلن"],
      ["الحالة", r.status?(STATUS_L[r.status]||r.status):"مش معلن"]
    ];
    var g2=el("div","aptgrid");
    rows.forEach(function(kv){
      var cell=el("div","aptcell");
      cell.appendChild(el("span","k",kv[0]));
      cell.appendChild(el("b","v",kv[1]));
      g2.appendChild(cell);
    });
    c.appendChild(g2);
    var loc=cleanLoc(r.location);
    c.appendChild(el("div","aptmeta","المنطقة: "+(loc||"مش معلن")));
    var lv=r.last_verified_at||r.checked_at||r.last_seen_at;
    if(r.status==="unverified"){ var vEl=el("div","aptmeta","مصدره محظور عن الفحص"); vEl.style.cssText="color:#8a6d3b"; c.appendChild(vEl); } else if(lv){ var when=(relAge(lv)||arDate(lv)); if(when) c.appendChild(el("div","aptmeta","آخر فحص: "+when)); }
    var foot=el("div","foot");
    var a=el("a","go","افتح الإعلان الأصلي ↗");
    a.href=r.link||"#"; a.target="_blank"; a.rel="noopener nofollow";
    if(!r.link && r.id){
      a.addEventListener("click",function(ev){
        ev.preventDefault();
        var self=this;
        loadJson("apt/"+encodeURIComponent(r.id)+".json").then(function(d){
          if(d&&d.link){ self.href=d.link; window.open(d.link,"_blank","noopener"); }
          else toast("لينك الإعلان مش متاح");
        }).catch(function(){ toast("لينك الإعلان مش متاح"); });
      });
    }
    foot.appendChild(a); c.appendChild(foot);
    return c;
  }

  function aptOtherFilters(){
    var any=APT_FKEYS.some(function(k){ return APTF[k]!=="all"; });
    return !!(state.selectedAreas.length || state.subAreas.length || (state.priceBand&&state.priceBand!=="all") || (state.ppmBand&&state.ppmBand!=="all") ||
      state.prMin!=null || state.prMax!=null || state.szMin!=null || state.szMax!=null ||
      (typeof FXAPT!=="undefined" && FXAPT.anySmart()) || any || (state.q&&state.q.trim()));
  }
  function aptFiltersActive(){
    var any=APT_FKEYS.some(function(k){ return APTF[k]!=="all"; });
    return !!(state.selectedAreas.length || state.subAreas.length || (state.priceBand&&state.priceBand!=="all") || (state.ppmBand&&state.ppmBand!=="all") ||
      state.prMin!=null || state.prMax!=null || state.szMin!=null || state.szMax!=null ||
      (state.aptKind && state.aptKind!=="all") ||
      (typeof FXAPT!=="undefined" && FXAPT.anySmart()) || any || (state.q&&state.q.trim()));
  }
  // ---- faceted filter tree (data-driven, counts = union in group, intersect across groups) ----
  function facetPool(skipKeys){
    // reuse aptFiltered but skip the groups we're counting for
    return aptFiltered(skipKeys);
  }
  function cntOf(list, fn){ var n=0; list.forEach(function(r){ if(fn(r)) n++; }); return n; }
  function buildFacets(){
    var base=aptFiltered(["area","sub","frooms","ffinish","fdeal"]);
    var data=(state.data&&state.data.apartments)||[];
    var areas={}, subs={}, rooms={}, fin={}, deal={};
    data.forEach(function(r){ if(r.area) areas[norm(r.area)]=(areas[norm(r.area)]||0)+1; });
    // counts as-if-added (intersect with all other active filters)
    var out={area:[],sub:[],rooms:[],finish:[],deal:[]};
    Object.keys(areas).forEach(function(k){
      var nm=(data.filter(function(r){return norm(r.area)===k;})[0]||{}).area||k;
      var n=cntOf(base,function(r){ return norm(r.area)===k; });
      out.area.push({k:k,label:nm,n:n,sel:state.selectedAreas.map(norm).indexOf(k)>=0});
    });
    out.area.sort(function(a,b){ return b.n-a.n; });
    // sub areas only for selected areas (or all when none)
    var selA=state.selectedAreas.map(norm);
    var subBase=aptFiltered(["sub","frooms","ffinish","fdeal"]);
    data.forEach(function(r){
      var v=r.sub_area||r.zone; if(!v) return;
      if(selA.length && selA.indexOf(norm(r.area))<0) return;
      var k=norm(v); if(!subs[k]) subs[k]={label:v,area:r.area};
    });
    Object.keys(subs).forEach(function(k){
      out.sub.push({k:k,label:subs[k].label,n:cntOf(subBase,function(r){return norm(r.sub_area||r.zone)===k;}),sel:state.subAreas.map(norm).indexOf(k)>=0});
    });
    out.sub.sort(function(a,b){return b.n-a.n;});
    var rBase=aptFiltered(["frooms","ffinish","fdeal"]);
    var rSeen={}, fSeen={}, dSeen={};
    data.forEach(function(r){ if(r.rooms!==null&&r.rooms!==undefined) rSeen[norm(r.rooms)]=1; if(r.finish) fSeen[norm(r.finish)]=1; if(r.deal) dSeen[norm(r.deal)]=1; });
    Object.keys(rSeen).forEach(function(k){ out.rooms.push({k:k,label:k+" غرف",n:cntOf(rBase,function(r){return norm(r.rooms)===k;}),sel:state.fRooms.map(norm).indexOf(k)>=0}); });
    Object.keys(fSeen).forEach(function(k){ out.finish.push({k:k,label:(FINISH_L[k]||k),n:cntOf(rBase,function(r){return norm(r.finish)===k;}),sel:state.fFinish.map(norm).indexOf(k)>=0}); });
    Object.keys(dSeen).forEach(function(k){ out.deal.push({k:k,label:(DEAL_L[k]||k),n:cntOf(rBase,function(r){return norm(r.deal)===k;}),sel:state.fDeal.map(norm).indexOf(k)>=0}); });
    out.rooms.sort(function(a,b){return parseFloat(a.k)-parseFloat(b.k);});
    return out;
  }
  function renderFacetTree(){
    var host=$("facetTree"); if(!host) return;
    var f=buildFacets();
    host.innerHTML="";
    function group(title,items,apply,openByDefault){
      if(!items.length) return;
      var d=document.createElement("details");
      if(openByDefault||items.some(function(i){return i.sel;})) d.open=true;
      var sm=document.createElement("summary");
      sm.textContent=title; sm.style.cssText="cursor:pointer;font-weight:900;font-size:.86rem;padding:6px 2px";
      d.appendChild(sm);
      var box=document.createElement("div");
      box.style.cssText="display:flex;flex-wrap:wrap;gap:10px;padding:4px 2px 10px";
      items.slice(0,40).forEach(function(it){
        var b=document.createElement("button");
        b.type="button"; b.className="chip"+(it.sel?" active":"");
        b.style.cssText="min-height:38px;padding:8px 14px";
        b.appendChild(document.createTextNode(it.label));
        var c=document.createElement("span"); c.className="cnt"; c.textContent=String(it.n); b.appendChild(c);
        if(it.n===0 && !it.sel){ b.disabled=true; b.style.opacity=".4"; }
        b.onclick=function(){ apply(it.k); };
        box.appendChild(b);
      });
      d.appendChild(box);
      host.appendChild(d);
    }
    function toggle(arrKey,k){ var i=state[arrKey].map(norm).indexOf(k); if(i>=0) state[arrKey].splice(i,1); else state[arrKey].push(k); renderApts(); }
    group("المنطقة",f.area,function(k){ var i=state.selectedAreas.map(norm).indexOf(k); if(i>=0) state.selectedAreas.splice(i,1); else { var lbl=f.area.filter(function(x){return x.k===k;})[0].label; state.selectedAreas.push(lbl);} state.subAreas=[]; renderApts(); },true);
    group("الحي / المنطقة الفرعية",f.sub,function(k){ toggle("subAreas",k); },false);
    group("الغرف",f.rooms,function(k){ toggle("fRooms",k); },false);
    group("التشطيب",f.finish,function(k){ toggle("fFinish",k); },false);
    group("تمليك / إيجار",f.deal,function(k){ toggle("fDeal",k); },false);
  }
  function renderFacetChips(){
    var host=$("facetChips"); if(!host) return;
    host.innerHTML="";
    var items=[];
    state.selectedAreas.forEach(function(a){ items.push({t:a,rm:function(){ var i=state.selectedAreas.indexOf(a); if(i>=0) state.selectedAreas.splice(i,1); state.subAreas=[]; renderApts(); }}); });
    state.subAreas.forEach(function(a){ items.push({t:a,rm:function(){ var i=state.subAreas.indexOf(a); if(i>=0) state.subAreas.splice(i,1); renderApts(); }}); });
    state.fRooms.forEach(function(a){ items.push({t:a+" غرف",rm:function(){ var i=state.fRooms.indexOf(a); if(i>=0) state.fRooms.splice(i,1); renderApts(); }}); });
    state.fFinish.forEach(function(a){ items.push({t:(FINISH_L[a]||a),rm:function(){ var i=state.fFinish.indexOf(a); if(i>=0) state.fFinish.splice(i,1); renderApts(); }}); });
    state.fDeal.forEach(function(a){ items.push({t:(DEAL_L[a]||a),rm:function(){ var i=state.fDeal.indexOf(a); if(i>=0) state.fDeal.splice(i,1); renderApts(); }}); });
    items.forEach(function(it){
      var b=document.createElement("button"); b.type="button"; b.className="chip active";
      b.style.cssText="min-height:36px;padding:7px 12px";
      b.appendChild(document.createTextNode(it.t));
      var x=document.createElement("span"); x.className="x"; x.textContent="\u00D7"; x.style.cssText="margin-inline-start:6px;cursor:pointer"; b.appendChild(x);
      b.onclick=it.rm; host.appendChild(b);
    });
    if(items.length){
      var clr=document.createElement("button"); clr.type="button"; clr.className="chip"; clr.textContent="مسح الكل";
      clr.style.cssText="min-height:36px;padding:7px 12px;font-weight:900";
      clr.onclick=function(){ state.selectedAreas=[]; state.subAreas=[]; state.fRooms=[]; state.fFinish=[]; state.fDeal=[]; renderApts(); };
      host.appendChild(clr);
    }
    host.style.display=items.length?"flex":"none";
  }

  (function(){
    var sel=document.getElementById("aptSort"); if(!sel) return;
    try{ var sv=localStorage.getItem("aq_sort_apts"); if(sv){ state.sort=sv; sel.value=sv; } }catch(e){}
    sel.onchange=function(){ state.sort=this.value; try{ localStorage.setItem("aq_sort_apts",this.value); }catch(e){} state.aptShown=24; renderApts(); };
  })();
  function renderApts(){
    /* counter is rendered by FXAPT.afterRender so it always matches what is drawn */
    var fsig=JSON.stringify([APTF,state.selectedAreas,state.priceBand,state.ppmBand,state.q,state.sort]);
    if(fsig!==state._aptSig){ state._aptSig=fsig; state.aptShown=24; }
    if(typeof FXAPT==="undefined"){
      renderAptFieldChips(); if(typeof renderChips==="function") renderChips();
      try{ renderFacetTree(); renderFacetChips(); }catch(e){ console.error("facet",e); }
    }
    var rs=$("aptResults"); if(rs && aptFiltersActive()) rs.hidden=true;
    setTimeout(function(){ TABTOTAL.apts=aptFiltered().length; updateTabCounts(); },0);
    if(state.data&&state.data.apartments_updated) APT_CHECKED=state.data.apartments_updated;
    var box=$("apts");
    var needN=(COUNTS&&COUNTS.apts)?COUNTS.apts:1;
    var have=(state.data&&state.data.apartments)?state.data.apartments.length:0;
    if(!have){
      /* إعادة محاولة تلقائية ٣ مرات قبل ما نطلب من المستخدم يعمل حاجة */
      state._aptRetry=(state._aptRetry||0);
      if(state._aptRetry<3){
        state._aptRetry++;
        box.innerHTML="";
        var wt=el("div","empty","بيحمّل الشقق…");
        box.appendChild(wt);
        setTimeout(function(){ try{ if(typeof load==="function") load({silent:true}); }catch(e){} }, 900*state._aptRetry);
        if($("aptsEmpty")) $("aptsEmpty").hidden=true;
        return;
      }
      box.innerHTML="";
      var lw=el("div","empty","الشقق مش محمّلة — الشبكة مقطوعة أو السيرفر مش بيرد. اضغط لإعادة المحاولة");
      lw.style.cursor="pointer"; lw.onclick=function(){ state._aptRetry=0; location.reload(); };
      box.appendChild(lw); if($("aptsEmpty")) $("aptsEmpty").hidden=true; return;
    }
    state._aptRetry=0;
    (function(){
      var host=document.getElementById("aptKindChips");
      if(!host){
        var pan=document.getElementById("panel-apts"); if(!pan) return;
        var fil=pan.querySelector(".filters")||pan;
        host=document.createElement("div"); host.id="aptKindChips";
        host.style.cssText="display:flex;gap:6px;overflow-x:auto;flex-wrap:nowrap;padding:0 0 6px;width:100%";
        fil.insertBefore(host,fil.firstChild);
      }
      var all=(state.data&&state.data.apartments)||[];
      /* الأرقام من counts.json (المولّد من الداتا كلها) من أول لحظة — مش من الصفحات اللي وصلت،
         عشان العدّاد ما يكبرش قدام الزائر وهو بيحمّل. التحميل بيزوّد الكروت مش الأرقام. */
      var cnt={all:0}, _known=false;
      try{
        if(window.COUNTS&&COUNTS.apts_by_kind){ var _bk=COUNTS.apts_by_kind; cnt={all:(COUNTS.apts||0)};
          Object.keys(_bk).forEach(function(k){ cnt[k]=_bk[k]||0; }); _known=true; }
      }catch(e){}
      if(!_known && all.length){ all.forEach(function(r){ var k=r.kind||"apartment"; cnt[k]=(cnt[k]||0)+1; }); cnt.all=all.length; _known=true; }
      /* الأنواع بقت ٧ في فهرس v8 — الشرائح تتولد من اللي موجود فعلًا */
      var KIND_L={apartment:["شقق","Apartments"],shop:["محلات","Shops"],land:["أراضي","Land"],factory:["مصانع","Factories"],warehouse:["مخازن","Warehouses"],garage:["جراجات","Garages"],cemetery:["مقابر","Cemeteries"],other:["تاني","Other"]};
      var _order=["apartment","shop","land","factory","warehouse","garage","cemetery","other"];
      var _present=Object.keys(cnt).filter(function(k){ return k!=="all" && cnt[k]>0; });
      _present.sort(function(a,b){ var ia=_order.indexOf(a),ib=_order.indexOf(b); return (ia<0?99:ia)-(ib<0?99:ib); });
      var defs=[{k:"all",l:"الكل",e:"All"}].concat(_present.map(function(k){ var L2=KIND_L[k]||[k,k]; return {k:k,l:L2[0],e:L2[1]}; }));
      host.innerHTML="";
      defs.forEach(function(d){
        var b=document.createElement("button"); b.type="button";
        b.className="chip"+((state.aptKind||"all")===d.k?" active":"");
        var _cl=(_known? (window.__isEn()?Number(cnt[d.k]||0).toLocaleString("en-US"):fmt(cnt[d.k]||0)) : "\u2026");
        b.textContent=((window.__isEn&&window.__isEn())?(d.e||d.l):window.__tr(d.l))+" "+_cl;
        b.onclick=function(){ state.aptKind=d.k; state.aptShown=24; renderApts(); };
        host.appendChild(b);
      });
    })();
    box.innerHTML="";
    var list=aptFiltered();
    /* FX: the smart empty state owns this case (one-tap recovery, no silent filter wipe) */
    if(!list.length && aptFiltersActive() && typeof FXAPT==="undefined"){
      try{
        state.selectedAreas=[]; state.subAreas=[]; state.q=""; state.priceBand="all"; state.ppmBand="all";
        APT_FKEYS.forEach(function(k){APTF[k]="all";});
        var _q=$("q"); if(_q) _q.value="";
        list=aptFiltered();
        if(list.length){ try{ toast("الفلاتر المحفوظة مالهاش نتايج — رجّعناها للكل"); }catch(e){} }
      }catch(e){}
    }
    (function(){
      var qb=document.getElementById("aptQBar"); if(!qb) return;
      var qq=String(state.q||"").trim();
      if(!qq){ qb.hidden=true; qb.textContent=""; return; }
      qb.hidden=false; qb.textContent="";
      qb.appendChild(document.createTextNode(fmt(list.length)+" نتيجة لـ«"+qq+"»"));
      var cb=document.createElement("button");
      cb.type="button"; cb.className="chip"; cb.textContent="مسح";
      cb.onclick=function(){ state.q=""; var qi=document.getElementById("q"); if(qi) qi.value=""; renderApts(); };
      qb.appendChild(cb);
    })();
    var RANK={active:0,active_older_check:1,unverified:2,gone:3};
    list=list.slice().sort(function(a,b){ return (RANK[a.status]===undefined?1:RANK[a.status])-(RANK[b.status]===undefined?1:RANK[b.status]); });
    list.sort(byCompleteness);
    var CAP=state.aptShown||24;
    list.slice(0,CAP).forEach(function(r){box.appendChild(aptCard(r));});
    if(list.length>CAP){
      var more=el("button","pbtn",(window.__isEn()?"Show more (+":"شوف المزيد (+")+fmt(Math.min(24,list.length-CAP))+")");
      more.type="button"; more.id="aptMoreBtn"; more.style.cssText="display:block;margin:10px auto 16px";
      more.onclick=function(){ state.aptShown=Math.min((state.aptShown||24)+24,120); renderApts(); };
      box.appendChild(more);
      if(window.IntersectionObserver && !state.aptIO){
        state.aptIO=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ state.aptShown=Math.min((state.aptShown||24)+24,120); renderApts(); } }); },{rootMargin:"300px"});
      }
      if(state.aptIO) state.aptIO.observe(more);
    }
    var emp=$("aptsEmpty");
    if(emp){
      if(list.length===0 && typeof FXAPT!=="undefined"){ FXAPT.renderEmpty(emp); }
      else if(list.length===0){ emp.textContent=window.__loadingText("مفيش نتايج بالفلتر ده."); }
      emp.hidden = list.length>0;
    }
    if(typeof FXAPT!=="undefined"){ try{
      var _totN=(window.COUNTS&&typeof COUNTS.apts==="number"&&COUNTS.apts>0)?COUNTS.apts:have;
      var _filtN;
      if(state.aptKind&&state.aptKind!=="all"&&!aptOtherFilters()&&window.COUNTS&&COUNTS.apts_by_kind){
        _filtN=(COUNTS.apts_by_kind[state.aptKind]||list.length);   /* فلتر النوع لوحده: رقم ثابت من الكتالوج */
      } else {
        _filtN=(typeof aptFiltersActive==="function"&&aptFiltersActive())?list.length:_totN;
      }
      FXAPT.afterRender(Math.min(list.length,CAP), _filtN, _totN); }catch(e){ console.error("fx",e); } }
    $("n-apts").textContent = "⁦("+fmt(list.length)+")⁩";
    if(typeof refreshClearButtons==="function") refreshClearButtons();
  }

  function jobTypes(){
    var t={}; jobsFiltered(["type"]).forEach(function(j){t[j.type||"أخرى"]=(t[j.type||"أخرى"]||0)+1;});
    return t;
  }
  function renderTypeChips(){
    var box=$("typeChips"); box.innerHTML="";
    var t=jobTypes(), total=jobsFiltered().length;
    var keys=Object.keys(t);
    var items=[{k:"all",label:"الكل",n:total}].concat(keys.map(function(k){return {k:k,label:k,n:t[k]};}));
    items.forEach(function(it){
      var b=el("button","chip"+(state.type===it.k?" active":""),it.label);
      b.type="button"; b.appendChild(el("span","cnt",String(it.n)));
      b.onclick=function(){state.type=it.k; renderTypeChips(); renderJobs();};
      box.appendChild(b);
    });
  }
  var JOBF={mode:"all",country:"all",accepts:"all"};
  var MODE_L={remote:"ريموت",onsite:"أون سايت",hybrid:"هايبرد"};
  function aqPastDate(v){
    if(!v) return false;
    var t=Date.parse(v); if(isNaN(t)) return false;
    return t < Date.now();
  }
  function expiredTag(){
    var b=el("span","badge","انتهت ومبقتش متاحة");
    b.style.cssText="background:#e5e7eb;color:#6b7280;font-weight:800;border:1px solid #d1d5db";
    return b;
  }
  function dimExpired(c){ if(!c) return; c.style.opacity=".62"; c.style.filter="grayscale(.22)"; }
  /* بادج موحّد لكل التابات: closes_at في الماضي > status مقفول/منتهي > open/ongoing متاحة > upcoming هيفتح قريب > غير كده مفيش */
  function aqCloseOf(x){
    if(!x) return "";
    var v=x.closes_at||x.apply_closes_at||x.deadline||"";
    return v?String(v):"";
  }
  function aqStatusOf(x){
    if(!x) return "open";
    var cs=aqCloseOf(x);
    if(cs && aqPastDate(/^\d{4}-\d{2}-\d{2}$/.test(String(cs))?(cs+"T23:59:59"):cs)) return "closed";
    var os=x.apply_opens_at||x.open_at||null;
    if(os){ var d=new Date(os); if(!isNaN(d.getTime()) && d.getTime()>Date.now()) return "upcoming"; }
    var s=String(x.status||"").toLowerCase();
    if(s==="closed"||s==="ended") return "closed";
    if(s==="upcoming"||s==="soon") return "upcoming";
    return "open";
  }
  function aqStatusOf(x){
    if(!x) return "open";
    var cs=aqCloseOf(x);
    if(cs && aqPastDate(/^\d{4}-\d{2}-\d{2}$/.test(String(cs))?(cs+"T23:59:59"):cs)) return "closed";
    var os=x.apply_opens_at||x.open_at||null;
    if(os){ var d=new Date(os); if(!isNaN(d.getTime()) && d.getTime()>Date.now()) return "upcoming"; }
    var s=String(x.status||"").toLowerCase();
    if(s==="closed"||s==="ended") return "closed";
    if(s==="upcoming"||s==="soon") return "upcoming";
    return "open";
  }
  function aqStatusBadge(x){
    if(!x) return null;
    var cs=aqCloseOf(x);
    var st=String(x.status||"").toLowerCase();
    var b=null, grey="background:#e5e7eb;color:#6b7280;font-weight:800;border:1px solid #d1d5db";
    if(cs && aqPastDate(/^\d{4}-\d{2}-\d{2}$/.test(cs)?(cs+"T23:59:59"):cs)){
      b=el("span","badge","منتهية · "+govDate(cs)); b.style.cssText=grey;
    } else if(st==="closed"||st==="ended"){
      b=el("span","badge","منتهية"); b.style.cssText=grey;
    } else if(st==="open"||st==="ongoing"){
      b=el("span","badge hire","متاحة");
    } else if(st==="upcoming"||st==="soon"){
      b=el("span","badge","هيفتح قريب"); b.style.cssText="background:#dbeafe;color:#1e40af;font-weight:800";
    }
    return b;
  }
  function jobDeadlineBadge(x){
    if(!x.deadline) return null;
    var d=new Date(x.deadline); if(isNaN(d.getTime())) return null;
    var days=Math.ceil((d - new Date())/86400000);
    if(days<0){ var eb=el("span","badge","انتهت ومبقتش متاحة · آخر ميعاد "+govDate(x.deadline)); eb.style.cssText="background:#e5e7eb;color:#6b7280;font-weight:800"; return eb; }
    var b=el("span","badge", (days<=1?"آخر ميعاد ":"آخر ميعاد ")+govDate(x.deadline));
    b.style.background = days<=1 ? "#fee2e2" : (days<=7 ? "#fef3c7" : "#e2e8f0");
    b.style.color = days<=1 ? "#b91c1c" : (days<=7 ? "#92400e" : "#334155");
    return b;
  }
  function renderJobFieldChips(){
    var host=$("jobFields"); if(!host) return;
    host.innerHTML="";
    var all=(state.data&&state.data.jobs)||[];
    var groups=[
      {k:"mode",label:"مكان العمل",get:function(r){return r.work_mode;},map:MODE_L},
      {k:"country",label:"البلد",get:function(r){return r.country;},map:{}},
      {k:"accepts",label:"بتقبل مصريين",get:function(r){ if(r.accepts_egypt===true) return "yes"; if(r.accepts_egypt===false) return "no"; return "unknown"; },map:{yes:"أيوه",no:"لأ",unknown:"مش معلن"}}
    ];
    groups.forEach(function(g){
      var pool=jobsFiltered([g.k]);
      var vals={__all:pool.length}; pool.forEach(function(r){ var v=g.get(r); if(v) vals[v]=(vals[v]||0)+1; });
      var keys=Object.keys(vals).filter(function(k){return k!=="__all";});
      if(keys.length<2) return;
      var row=el("div","fgroup");
      row.appendChild(el("span","flabel",window.__tr(g.label)));
      var ac=el("button","chip"+(JOBF[g.k]==="all"?" active":""),"الكل "+fmt(jobsFiltered().length));
      ac.type="button"; ac.onclick=function(){ JOBF[g.k]="all"; renderJobFieldChips(); renderJobs(); };
      row.appendChild(ac);
      keys.forEach(function(v){
        var n=vals[v]||0;
        var b=el("button","chip"+(JOBF[g.k]===v?" active":""),_ml(g,v)+fmt(n));
        b.type="button";
        if(!n&&JOBF[g.k]!==v){ b.disabled=true; b.style.opacity=".4"; b.style.cursor="default"; }
        else b.onclick=function(){ JOBF[g.k]=v; renderJobFieldChips(); renderJobs(); };
        row.appendChild(b);
      });
      host.appendChild(row);
    });
  }
  function jobCard(j){
    var c=el("article","card");
    var _je=(window.__isEn&&window.__isEn())?true:false;
    var _MODE_EN={remote:"Remote",onsite:"On-site",hybrid:"Hybrid"};
    if(j.logo_local){
      var lw=el("div","galwrap"); var im=document.createElement("img");
      im.src=absUrl(j.logo_local); im.alt=j.company||""; im.loading="lazy"; im.decoding="async";
      im.style.cssText="width:100%;height:104px;object-fit:contain;background:#fff;border-radius:12px;display:block;padding:10px;border:1px solid #eef2f0";
      lw.appendChild(im); c.appendChild(lw);
    } else {
      var ph2=el("div","noph",(j.company||"الشركة"));
      ph2.style.cssText="height:84px;display:flex;align-items:center;justify-content:center;background:#f1f5f9;border-radius:12px;color:#475569;font-weight:700";
      c.appendChild(ph2);
    }
    var top=el("div","top");
    if(j.type) top.appendChild(el("span","badge "+(j.type.indexOf("عقد")>=0?"contract":"hire"),j.type));
    if(j.location) top.appendChild(el("span","badge",j.location));
    c.appendChild(top);
    c.appendChild(el("div","price",j.title));
    if(j.work_mode) c.appendChild(el("span","badge",(_je?(_MODE_EN[j.work_mode]||j.work_mode):(MODE_L[j.work_mode]||j.work_mode))));
    if(j.country) c.appendChild(el("div","posted",(_je?"Country: ":"البلد: ")+j.country+(j.city?(" · "+j.city):"")));
    c.appendChild(el("div","posted",(_je?"Accepts Egyptians: ":"بتقبل مصريين: ")+(j.accepts_egypt===true?(_je?"Yes":"أيوه"):(j.accepts_egypt===false?(_je?"No":"لأ"):(_je?"Not stated":"مش معلن")))));
    if(j.experience_years) c.appendChild(el("div","posted",(_je?"Experience: ":"الخبرة: ")+plNum(j.experience_years,"سنة واحدة","سنتين","سنوات","سنة")));
    if(j.salary_min||j.salary_max){
      var cur=j.salary_currency||"";
      c.appendChild(el("div","posted",(_je?"Salary: ":"الراتب: ")+(j.salary_min?fmtN(j.salary_min):"?")+(j.salary_max?(" – "+fmtN(j.salary_max)):"")+" "+curAr(cur)));
    } else c.appendChild(el("div","posted",_je?"Salary: not stated":"الراتب: مش معلن"));
    if(j.link_dead){ var lbd=el("span","badge",_je?"Original link dead · 404":"اللينك الأصلي مش شغال · ٤٠٤"); lbd.style.cssText="background:#fee2e2;color:#991b1b;font-weight:800"; c.appendChild(lbd); }
    var dlb=jobDeadlineBadge(j); if(dlb) c.appendChild(dlb); else c.appendChild(el("div","posted",_je?"Deadline: not stated":"آخر ميعاد: مش معلن"));
    c.appendChild(relLine(_je?"Posted":"نُشِر", j.posted_at||j.posted, _je?"Source doesn't publish the posting date":"المصدر مش بينشر تاريخ الإعلان"));
    var comp=el("div","meta"); var s=el("span"); s.appendChild(el("b",null,companyAr(j.company))); comp.appendChild(s); c.appendChild(comp);
    var jt=(j.description||j.note||"").trim();
    var jd=el("p","desc"+(jt?"":" empty"), jt||(_je?"No description in the ad":"مفيش وصف في الإعلان"));
    c.appendChild(jd);
    if(jt.length>110){
      var jmb=el("button","more",_je?"More":"المزيد"); jmb.type="button";
      jmb.onclick=function(){var o=jd.classList.toggle("open"); jmb.textContent=_je?(o?"Less":"More"):(o?"أقل":"المزيد");};
      c.appendChild(jmb);
    }
    var foot=el("div","foot");
    foot.appendChild(el("span","posted",""));
    var _jl=j.link||j.source_url||j.apply_url||j.url||"";
    var a=el("a","go alt",_jl?(_je?"Apply ↗":"قدّم على الوظيفة ↗"):(_je?"Original job ↗":"الوظيفة الأصلية ↗"));
    a.href=(_jl||"#"); a.target="_blank"; a.rel="noopener nofollow";
    foot.appendChild(a); c.appendChild(foot);
    return c;
  }
  function roleList(){
    var d=(state.data.job_roles&&state.data.job_roles.length)?state.data.job_roles:["Oracle Apps Technical","Oracle EBS Technical"];
    var jobs=(state.data&&state.data.jobs)||[];
    var mine=lsGet(LS_ROLES);
    return d.filter(function(r){
      if(mine.map(norm).indexOf(norm(r))>=0) return true;
      return jobs.some(function(j){ return jobMatchesRole(j,r); });
    });
  }
  var ROLE_SYN={
    apps:["apps","ebs","e-business","ebusiness","r12","ebs12"],
    ebs:["ebs","apps","e-business","ebusiness","r12","ebs12"],
    erp:["erp","fusion","ebs","cloud erp"],
    fusion:["fusion","cloud"],
    technical:["technical","techno","developer","dev","pl/sql","plsql","oic","vbcs","bip","oaf","apex","forms","integration"],
    techno:["techno","technical","functional"],
    functional:["functional","techno"],
    forms:["forms","oaf","apex","pl/sql"],
    apex:["apex","ords","pl/sql"],
    dba:["dba","database admin","admin"],
    "pl/sql":["pl/sql","plsql","sql"],
    pl:["pl/sql","plsql"],
    plsql:["plsql","pl/sql","sql"],
    sql:["sql","pl/sql","plsql"],
    oic:["oic","integration","vbcs"],
    integration:["integration","oic","vbcs"],
    developer:["developer","dev","technical"],
    cloud:["cloud","fusion","oic"]
  };
  function jobMatchesRole(j,role){
    var t=norm((j.title||"")+" "+(j.company||"")+" "+(j.note||""));
    var words=norm(role).split(/[^\p{L}\p{N}\/]+/u).filter(function(w){return w.length>1;});
    if(!words.length) words=norm(role).split(" ").filter(Boolean);
    return words.every(function(w0){
      var w=w0.replace(/s$/,"");
      var syn=ROLE_SYN[w]||ROLE_SYN[w0]||[w];
      for(var i=0;i<syn.length;i++){ if(t.indexOf(syn[i])>=0) return true; }
      return false;
    });
  }
  function renderRoleChips(){
    var box=$("roleChips"); if(!box) return;
    box.innerHTML="";
    var pool=jobsFiltered(["role"]);
    var all=el("button","chip"+(state.roles.length===0?" active":""),"كل الوظايف");
    all.type="button"; all.appendChild(el("span","cnt",String(jobsFiltered().length)));
    all.onclick=function(){state.roles=[]; renderRoleChips(); renderJobs();};
    box.appendChild(all);
    roleList().forEach(function(r){
      var on=state.roles.indexOf(r)>=0;
      var n=pool.filter(function(j){return jobMatchesRole(j,r);}).length;
      var b=el("button","chip"+(on?" active":""),r);
      b.type="button"; b.appendChild(el("span","cnt",String(n)));
      b.onclick=function(){
        var i=state.roles.indexOf(r);
        if(i>=0) state.roles.splice(i,1); else state.roles.push(r);
        renderRoleChips(); renderJobs();
      };
      var x=el("span","x","\u00D7"); x.title="حذف المسمى";
      x.onclick=function(ev){
        ev.stopPropagation();
        if(!window.confirm("تشيلها؟ ("+r+")")) return;
        var known=roleList().filter(function(z){return z!==r;});
        state.data.job_roles=known;
        var k=state.roles.indexOf(r); if(k>=0) state.roles.splice(k,1);
        if(window.__AQ_DELETE_ROLE__){ try{ window.__AQ_DELETE_ROLE__(r); }catch(e){} }
        renderRoleChips(); renderJobs(); toast("اتشالت "+r);
      };
      b.appendChild(x);
      box.appendChild(b);
    });
    var add=el("button","chip","+ إضافة وظيفة");
    add.type="button";
    add.onclick=function(){
      var v=window.prompt("المسمى الوظيفي (مثال: Oracle APEX Developer)","");
      if(!v) return; v=v.trim(); if(!v) return;
      var known=roleList();
      if(known.indexOf(v)<0){ known.push(v); state.data.job_roles=known; }
      if(state.roles.indexOf(v)<0) state.roles.push(v);
      lsAdd(LS_ROLES, v); sbAdd("job_titles","title",v);
      if(window.__AQ_ADD_ROLE__){ try{ window.__AQ_ADD_ROLE__(v); }catch(e){} }
      renderRoleChips(); renderJobs(); toast("اتضافت "+v);
    };
    box.appendChild(add);
  }
  function jobsFiltered(skip){
    skip=skip||[];
    function on(k){ return skip.indexOf(k)<0; }
    var list=(state.data.jobs||[]).filter(function(j){return (j.status||"active")==="active";}).filter(function(j){return !on("type")||state.type==="all"||(j.type||"أخرى")===state.type;});
    if(on("role")&&state.roles.length) list=list.filter(function(j){return state.roles.some(function(r){return jobMatchesRole(j,r);});});
    if(on("mode")&&JOBF.mode!=="all") list=list.filter(function(j){ return j.work_mode===JOBF.mode; });
    if(on("country")&&JOBF.country!=="all") list=list.filter(function(j){ return j.country===JOBF.country; });
    if(on("accepts")&&JOBF.accepts!=="all") list=list.filter(function(j){
      var v=(j.accepts_egypt===true)?"yes":((j.accepts_egypt===false)?"no":"unknown");
      return v===JOBF.accepts;
    });
    var qj=norm(state.qj);
    if(on("qj")&&qj) list=list.filter(function(j){ return norm((j.title||"")+" "+(j.company||"")+" "+(j.note||"")+" "+(j.location||"")).indexOf(qj)>=0; });
    return list;
  }
  function jobSortKey(j,mode){
    if(mode==="new"||mode==="old"){ var d=j.posted_at||j.posted; var t=d?Date.parse(d):NaN; return isNaN(t)?null:t; }
    if(mode==="price-asc"||mode==="price-desc"){ var v=(j.salary_max||j.salary_min||null); return (typeof v==="number"&&isFinite(v))?v:null; }
    if(mode==="complete"){ return completeScore(j); }   /* تسمية واحدة = سلوك واحد (كان عدّاد حقول مختلف) */
    return null;
  }
  function sortJobs(list){
    var mode=state.jobSort||"new";
    var keyed=list.map(function(x,i){ return {x:x,i:i,k:jobSortKey(x,mode)}; });
    keyed.sort(function(a,b){
      if(mode==="new"||mode==="old"||mode==="price-asc"||mode==="price-desc"){
        if(a.k===null&&b.k===null) return a.i-b.i;
        if(a.k===null) return 1; if(b.k===null) return -1;
        var asc=(mode==="old"||mode==="price-asc");
        return asc?(a.k-b.k):(b.k-a.k);
      }
      if(mode==="complete"){ if(b.k!==a.k) return b.k-a.k; return a.i-b.i; }
      return a.i-b.i;
    });
    return keyed.map(function(o){ return o.x; });
  }
  (function(){
    var sel=document.getElementById("jobSort"); if(!sel) return;
    try{ var sv=localStorage.getItem("aq_sort_jobs"); if(sv){ state.jobSort=sv; sel.value=sv; } }catch(e){}
    sel.onchange=function(){ state.jobSort=this.value; try{ localStorage.setItem("aq_sort_jobs",this.value); }catch(e){} renderJobs(); };
  })();
  function renderJobs(){
    renderJobFieldChips(); if(typeof renderTypeChips==="function") renderTypeChips(); if(typeof renderRoleChips==="function") renderRoleChips();
    if(state.data&&state.data.jobs){
      state.data.jobs=state.data.jobs.filter(function(r){ return (r.status||"active")!=="withdrawn" && (r.status||"active")!=="closed"; });
    }
    setTimeout(function(){ var b=$("jobs"); if(b){ TABTOTAL.jobs=b.querySelectorAll("article.card").length; updateTabCounts(); } },0);
    var box=$("jobs"); box.innerHTML="";
    var list=sortJobs(jobsFiltered());
    list.forEach(function(j){box.appendChild(jobCard(j));});
    var _jstate=state.jobsState||"loading";
    var _je=$("jobsEmpty");
    if(_jstate!=="ok"){
      /* لسه بيحمّل أو الفيتش فشل: مفيش رسالة فراغ خالص */
      if(_jstate==="loading"){
        /* نص واحد بس: السكلتون بيشيل الكلمة، والرسالة المخفية تتكتب بس لو السكلتون مش متاح */
        box.innerHTML="";   /* كروت قديمة وقت التحميل = ادّعاء إن الداتا وصلت */
        var _lbl=(window.__isEn()? 'Loading…' : 'بيحمّل…');
        var _sk0=0; try{ (window.skelInto||function(){})(box,_lbl); _sk0=box.querySelectorAll(".skel").length; }catch(e){}
        if(_je){ _je.hidden=!!_sk0; _je.textContent=_lbl; }
      } else {
        if(_je){
          _je.hidden=false;
          _je.textContent=(window.__isEn()? "Couldn't load the jobs — tap to retry" : "مش قادر أجيب الوظايف — اضغط لإعادة المحاولة");
          _je.style.cursor="pointer";
          _je.onclick=function(){ state.jobsState="loading"; renderJobs(); load({silent:false}); };
        }
      }
      var _jm0=$("jobsMeta"); if(_jm0) _jm0.textContent="";
      return;
    }
    if(_je){
      _je.hidden=list.length>0;
      _je.onclick=null;
      var _q=(state.qj||"").trim(), _tot=(state.data.jobs||[]).length;
      if(!_je.hidden){
        _je.textContent = (!state.data || !state.data.jobs)
          ? (window.__isEn()? 'Loading…' : 'بيحمّل…')
          : _q
          ? (window.__isEn()? ('No matches for \u00ab'+_q+'\u00bb \u2014 0 of '+fmt(_tot)) : ('\u0645\u0641\u064a\u0634 \u0646\u062a\u0627\u064a\u062c \u0644\u0640 \u00ab'+_q+'\u00bb \u2014 \u0660 \u0645\u0646 '+fmt(_tot)))
          : (window.__isEn()? 'No jobs in this section yet.' : '\u0645\u0641\u064a\u0634 \u0648\u0638\u0627\u064a\u0641 \u0641\u064a \u0627\u0644\u0642\u0633\u0645 \u062f\u0647 \u0644\u0633\u0647.');
      }
    }
    var _jt=(state.data.jobs||[]).length;
    var _jm=$("jobsMeta");
    if(_jm) _jm.textContent=(window.__isEn())?((list.length===1?"1 job shown":fmt(list.length)+" jobs shown")+(_jt!==list.length?(" of "+fmt(_jt)+" · filter match"):"")):(plNum(list.length,"وظيفة","وظيفتين","وظائف","وظيفة")+" "+plAdj(list.length,"معروضتين","معروضة")+(_jt!==list.length?(" من "+fmt(_jt)+" · مطابقة للفلتر"):""));
    TABTOTAL.jobs=_jt; updateTabCounts();
  }

  function norm(s){
    return String(s||"").toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g,"")
      .replace(/[\u0623\u0625\u0622]/g,"\u0627")
      .replace(/\u0649/g,"\u064A")
      .replace(/\u0629/g,"\u0647")
      .replace(/\s+/g," ").trim();
  }
  function stores(){ return (state.data.stores||[]); }
  function stampStores(){
    (state.data.stores||[]).forEach(function(st){
      (st.offers||[]).forEach(function(o){ o.store=st.name; o.storeUrl=st.url||""; });
    });
  }
  function hit(text,q){
    if(!q) return true;
    var t=norm(text);
    if(t.indexOf(q)>=0) return true;
    var q2=q.replace(/^ال/,""), t2=t.replace(/^ال/,"");
    if(q2!==q && t2.indexOf(q2)>=0) return true;
    if(t2!==t && t.indexOf(q2)>=0) return true;
    return false;
  }
  var offersLoaded=false;
  function fetchOffers(tryN){
    tryN=tryN||0;
    return fetch(OFFERS_URL+"?v="+encodeURIComponent(BUILD)+"&t="+Date.now(),{cache:"no-store"}).then(function(r){
      if(!r.ok) throw new Error("HTTP "+r.status); return r.json();
    }).catch(function(e){
      if(tryN<2){ return new Promise(function(res){ setTimeout(res,1200); }).then(function(){ return fetchOffers(tryN+1); }); }
      throw e;
    }).then(function(d){
      if(!window.__SPLIT_INDEX){ state.data.stores=d.stores||[]; }
      state.data.offers_updated=d.updated; offersLoaded=true;
    });
  }
  var offersPromise=null, splitStarted=false;
  var IMG_BASE="https://ilaaltalathum.github.io/aqar-assets/";
  function absUrl(u){ try{ u=String(u==null?"":u); if(/^(https?:)?\/\//i.test(u)||u.indexOf("data:")===0) return u;
    /* صور الشقق بقت في مستودع الموقع نفسه (img/apt) — مش aqar-assets */
    if(/^img\/apt\//.test(u)) return new URL(u, document.baseURI).href;
    if(/^(img|images|ofimg|logos)\//.test(u)) return IMG_BASE+u; return new URL(u, document.baseURI).href; }catch(e){ return u; } }
  try{ window.absUrl=absUrl; window.IMG_BASE=IMG_BASE; }catch(e){}
  function loadOffersSplit(){
    if(splitStarted) return offersPromise||Promise.resolve();
    splitStarted=true;
    var idx=null;
    function grabIdx(n){
      var u="offers/index.json?v="+encodeURIComponent(BUILD)+"&r="+Math.random().toString(36).slice(2);
      return fetch(u,{cache:"no-store"})
        .then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); })
        .catch(function(e){ if(n>1){ return new Promise(function(res){ setTimeout(res,350); }).then(function(){ return grabIdx(n-1); }); } throw e; });
    }
    offersPromise=grabIdx(3)
      .then(function(j){
        idx=j;
        var slist=(Array.isArray(j)?j:((j&&j.stores)||[]));
        TABTOTAL.offers=slist.reduce(function(a,x){ return a+(x.count||0); },0);
        updateTabCounts();
        state.data.stores=slist.map(function(x){ return {name:x.name,offers:[],verified:x.verified,note:x.note,url:x.url,_file:(x._file||x.file),_count:x.count}; });
        window.__SPLIT_STORES=state.data.stores; window.__SPLIT_INDEX=true;
        renderStores(); renderCatChips();
        /* مش بنرسم العروض هنا — الرسم الأول بعد ما top.json يوصل (كان بيرسم مرتين) */
        try{ if(window.__syncWall) window.__syncWall(); }catch(e){}
        /* load a small top-offers sample for the "all stores" view, and fetch each store's file only when opened */
        function grabTop(n){
          /* طلب واحد مشترك + كاش على مستوى النسخة — كان بيتبعت ٤ مرات (٢٨٠ كيلو) */
          if(window.__topP) return window.__topP;
          window.__topP=fetch("offers/top.json?v="+encodeURIComponent(BUILD),{cache:"force-cache"})
            .then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); })
            .catch(function(e){ if(n>1){ return new Promise(function(res){ setTimeout(res,500); }).then(function(){ window.__topP=null; return grabTop(n-1); }); } throw e; });
          return window.__topP;
        }
        return grabTop(3)
          .then(function(t){
            var rows=(t&&t.offers)||[];
            rows.forEach(function(o){
              var target=state.data.stores.filter(function(y){ return y.name===(o.store||o.sname); })[0];
              if(target){ target.offers.push(o); }
            });
            state.data.stores.forEach(function(st){ st._partial=true; });
            window.__topDone=true;
            renderStores(); renderCatChips(); renderOffers();
          })
          .catch(function(){ /* sample failing must not break the page */ });
      })
      .then(function(){ offersLoaded=true; if(!window.__topDone) window.__topDone=true; renderStores(); renderCatChips(); renderOffers(); })
      .then(function(){ /* أمان: لو top.json علّق، منسيبش العروض مرسومة أبدًا */
        setTimeout(function(){ try{ if(!window.__topDone){ window.__topDone=true; renderStores(); renderCatChips(); renderOffers(); } }catch(e){} }, 4000);
      })
      .catch(function(e){ offersPromise=null; splitStarted=false; throw e; });
    return offersPromise;
  }
  function ensureStoreFull(name){
    if(!name||name==="all") return Promise.resolve();
    var st=state.data.stores.filter(function(y){ return y.name===name; })[0];
    if(!st) return Promise.resolve();
    if(st._full) return Promise.resolve();
    if(st._loading) return st._loadingP||Promise.resolve();
    if(!st._file){
      return loadJson("offers/index.json").then(function(j){
        var sl2=(Array.isArray(j)?j:((j&&j.stores)||[]));
        var m=sl2.filter(function(x){ return x.name===st.name; })[0];
        if(m&&(m._file||m.file)){ st._file=(m._file||m.file); st._count=m.count; }
        return ensureStoreFull(name);
      }).catch(function(){});
    }
    st._loading=true;
    st._loadingP=fetch(st._file+"?v="+encodeURIComponent(BUILD),{cache:"no-store"})
      .then(function(r){ return r.ok?r.json():null; })
      .then(function(sd){ if(sd){ var arr=sd.offers||sd.items||[]; st.offers=arr; st._count=arr.length; st._partial=false; st._full=true; } })
      .catch(function(e){ console.warn("store load",name,e); })
      .then(function(){ st._loading=false; renderStores(); renderCatChips(); renderOffers(); });
    return st._loadingP;
  }
  function ensureOffers(){
    if(!splitStarted){ return loadOffersSplit().then(function(){ offersLoaded=true; }).catch(function(){ return Promise.resolve(); }); }
    if(stores().length && stores().some(function(x){return (x.offers||[]).length;})){ offersLoaded=true; return Promise.resolve(); }
    var done=function(){ renderStores(); renderCatChips(); renderOffers(); };
    return loadOffersSplit().then(done).catch(function(e){
      console.error(e);
      var box=$("storeChips");
      if(box && !stores().length){ box.innerHTML='<div class="empty">مش قادرين نحمّل العروض دلوقتي — اضغط «تحديث» أو حاول تاني بعد شوية.</div>'; }
    });
  }
  function allOffers(includeRef){
    var out=[];
    stores().forEach(function(st){
      (st.offers||[]).forEach(function(o){
        if(!includeRef && o.ref) return;
        out.push({store:st.name,storeUrl:st.url||"",item:o.item,price:(st.priceHold?null:o.price),priceHold:st.priceHold||null,old:o.old,disc:o.disc,size:o.size,category:o.category,source:o.source,seen:o.seen,url:o.url,img:o.img,sec:o.sec,skind:o.skind,slabel:o.slabel,sdate:o.sdate,desc:o.desc,sname:o.sname,dmode:o.dmode,dfee:o.dfee,ref:!!o.ref,unv:!!o.unv,urlNote:o.urlNote,linkNote:o.linkNote,priceSource:o.priceSource,verified:o.verified,branch:!!o.branch});
      });
    });
    return out;
  }
  function ageMins(iso){ if(!iso) return null; var t=Date.parse(iso); if(isNaN(t)) return null; var m=Math.floor((Date.now()-t)/60000); return m<0?0:m; }
  function unitPhrase(n, one, two, few, many){
    if(n===1) return one;
    if(n===2) return two;
    if(n>=3 && n<=10) return fmt(n)+" "+few;
    return fmt(n)+" "+many;
  }
  function ageText(iso){
    var m=ageMins(iso); if(m===null) return null;
    var txt, _en=(window.__isEn&&window.__isEn());
    if(m<1) txt=_en?"just now":"دلوقتي";
    else if(m<60) txt=_en?(m+" min ago"):("من "+unitPhrase(m,"دقيقة","دقيقتين","دقايق","دقيقة"));
    else if(m<1440){ var h=Math.max(1,Math.round(m/60)); txt=_en?(h+(h===1?" hour ago":" hours ago")):("من "+unitPhrase(h,"ساعة","ساعتين","ساعات","ساعة")); }
    else { var d=Math.max(1,Math.round(m/1440)); txt=_en?(d+(d===1?" day ago":" days ago")):("من "+unitPhrase(d,"يوم","يومين","أيام","يوم")); }
    return {text:txt, cls:(m<60?"fresh":(m<360?"warm":"stale"))};
  }
  var PHC=["#0f766e","#b45309","#7c3aed","#be123c","#1d4ed8","#4d7c0f","#a21caf","#0e7490"];
  /* صور العروض بتيجي من CDN المتاجر بأحجامها الأصلية (511KB لصورة كارت صغير).
     shopify بيدعم ?width= — بنطلب مقاس الكارت بدل الأصل. الأصل نفسه مش بيتغيّر. */
  function thumbUrl(u,w){
    try{ if(/cdn\.shopify\.com\//i.test(u)) return u + (u.indexOf("?")>=0?"&":"?") + "width=" + w; }catch(e){}
    return u;
  }
  window.__thumbUrl=thumbUrl;
  function offerThumb(o){
    var letter=String(o.item||"?").trim().charAt(0)||"?";
    if(o.img){
      var im=document.createElement("img");
      im.className="othumb"; im.src=thumbUrl(o.img,360); im.alt=""; im.loading="lazy"; im.decoding="async"; im.setAttribute("referrerpolicy","no-referrer");
      try{ if(/cdn\.shopify\.com\//i.test(o.img)){ im.setAttribute("data-thumb","1"); im.srcset=thumbUrl(o.img,360)+" 360w, "+thumbUrl(o.img,720)+" 720w"; im.sizes="(max-width:520px) 45vw, 160px"; } }catch(e){}
      im.onerror=function(){
        /* لو معامل العرض رجّع صورة فاضية أو فشل: نرجع للأصل مرة واحدة، وبعدها بديل */
        if(!this._fb && this.getAttribute("data-thumb")==="1"){
          this._fb=1; this.removeAttribute("srcset"); this.removeAttribute("sizes");
          this.setAttribute("data-thumb","0"); this.src=o.img; return;
        }
        var fb=phBlock(letter); if(this.parentNode) this.parentNode.replaceChild(fb,this);
      };
      return im;
    }
    var fb=phBlock(letter); fb.style.background="#e5e7eb"; fb.style.color="#6b7280";
    return fb;
  }
  function phBlock(letter){
    var b=el("div","othumb ph",letter);
    var code=letter.charCodeAt(0)||0;
    b.style.background=PHC[code%PHC.length];
    return b;
  }
  var STORE_SEARCH={
    "نون مينتس — ٢٠ دقيقة":"https://minutes.noon.com/egypt-ar/search?q={q}",
    "نون":"https://www.noon.com/egypt-ar/search/?q={q}",
    "كارفور":"https://www.carrefouregypt.com/mafegy/ar/v4/search?keyword={q}",
    "أمازون مصر":"https://www.amazon.eg/s?k={q}"
  };
  var CART=[], CART_KEY="aq_cart_v1", DELIVERY={"نون مينتس — ٢٠ دقيقة":35,"الهنا ماركت":55};
  var HIST=null;
  function loadHist(){ if(HIST) return Promise.resolve(HIST);
    var hv=(document.documentElement.getAttribute("data-build")||"").trim();
    return fetch("history.json"+(hv?("?v="+encodeURIComponent(hv)):("?t="+Date.now())),{cache:"no-store"})
      .then(function(r){return r.json();}).then(function(j){HIST=j; return j;}).catch(function(){HIST={items:{}}; return HIST;}); }
  function sparkFor(n){
    if(!HIST||!HIST.items) return null;
    var it=HIST.items[n]; if(!it||!it.s||it.s.length<3) return null;
    var pts=it.s.slice(-12), v=pts.map(function(x){return x[1];});
    var mn=Math.min.apply(null,v), mx=Math.max.apply(null,v), w=54, h=16;
    if(mx===mn) mx=mn+1;
    var d=pts.map(function(x,i){ var px=(i/(pts.length-1))*w, py=h-((x[1]-mn)/(mx-mn))*h; return (i?"L":"M")+px.toFixed(1)+" "+py.toFixed(1); }).join(" ");
    var svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
    svg.setAttribute("class","spark"); svg.setAttribute("width",w); svg.setAttribute("height",h); svg.setAttribute("viewBox","0 0 "+w+" "+h);
    var path=document.createElementNS("http://www.w3.org/2000/svg","path");
    path.setAttribute("d",d); path.setAttribute("fill","none"); path.setAttribute("stroke","#0b6b63"); path.setAttribute("stroke-width","1.6");
    svg.appendChild(path); return svg;
  }
  function loadCart(){
    try{ CART=JSON.parse(localStorage.getItem(CART_KEY)||"[]")||[]; }catch(e){ CART=[]; }
    CART=(CART||[]).filter(function(c){ return c && c.n; }).map(function(c){
      return {n:c.n, item:c.item||c.n, store:c.store||"", price:(typeof c.price==="number"?c.price:null), qty:Math.max(1,Math.min(9,parseInt(c.qty||1,10)||1))};
    });
  }
  function saveCart(){ try{ localStorage.setItem(CART_KEY, JSON.stringify(CART)); }catch(e){} renderCartBtn(); }
  function inCart(n){ return CART.some(function(c){ return c.n===n; }); }
  function cartQty(){ var t=0; CART.forEach(function(c){ t+=(c.qty||1); }); return t; }
  function isCartOpen(){ var p=$("cartPanel"); return !!(p && p.classList.contains("open")); }
  function openCart(){ var p=$("cartPanel"), sc=$("cartScrim"); if(!p) return; if(!CART.length) return; renderCartPanel(); p.classList.add("open"); p.setAttribute("aria-hidden","false"); if(sc) sc.classList.add("show"); document.body.style.overflow="hidden"; }
  function closeCart(){ var p=$("cartPanel"), sc=$("cartScrim"); if(!p) return; p.classList.remove("open"); p.setAttribute("aria-hidden","true"); if(sc) sc.classList.remove("show"); document.body.style.overflow=""; }
  function addToCart(o){
    var n=baseName(o.item); if(!n) return;
    var ex=null; CART.forEach(function(c){ if(c.n===n) ex=c; });
    if(ex){ if(ex.qty<9) ex.qty++; }
    else { CART.push({n:n, item:o.item, store:o.store||"", price:(typeof o.price==="number"?o.price:null), qty:1}); }
    saveCart(); if(isCartOpen()) renderCartPanel();
  }
  function planFor(n){
    var best=null;
    allOffers().forEach(function(x){
      if(baseName(x.item)!==n) return;
      if(x.price===null||x.price===undefined||x.price<=0) return;
      if(!best || x.price<best.price) best={store:x.store, price:x.price, url:x.url||""};
    });
    return best;
  }
  function cartPlan(){
    var byStore={}, split=0, missing=0;
    CART.forEach(function(c){
      var b=planFor(c.n), q=(c.qty||1);
      if(!b){ missing++; return; }
      split+=b.price*q; byStore[b.store]=(byStore[b.store]||0)+b.price*q;
    });
    var single=null;
    Object.keys(byStore).forEach(function(st){
      var tot=0;
      CART.forEach(function(c){ var b=planFor(c.n); if(b && b.store===st) tot+=b.price*(c.qty||1); });
      if(!single || tot<single.total) single={store:st, total:tot};
    });
    return {split:split, byStore:byStore, single:single, missing:missing};
  }
  function renderCartBtn(){
    var b=($("cartBtn")||$("cartBtn2")); if(!b) return;
    b.textContent="السلة ("+ar(cartQty())+")";
    b.classList.toggle("has", CART.length>0);
  }
  function renderCartPanel(){
    var p=$("cartBody"); if(!p) return;
    p.innerHTML="";
    var f=$("cartFoot"); if(f) f.innerHTML="";
    if(!CART.length){
      p.appendChild(el("div","cartempty","السلة فاضية — دوس «+» على أي صنف عشان تضيفه."));
      return;
    }
    var pl=cartPlan();
    var bestName="تقسيم على "+ar(Object.keys(pl.byStore).length)+" متجر", bestTotal=pl.split;
    var wholeStore=(pl.single && pl.single.total<=pl.split);
    if(wholeStore){ bestName="تشتري كله من "+pl.single.store; bestTotal=pl.single.total; }
    var bc=el("div","cartbest");
    bc.appendChild(el("div","lbl","الأوفر"));
    var big=el("div","big",fmt(bestTotal)+((window.__isEn&&window.__isEn())?" EGP":" ج.م")); bc.appendChild(big);
    bc.appendChild(el("div","sub",bestName+(wholeStore&&DELIVERY[pl.single.store]?((window.__isEn&&window.__isEn())?(" · delivery "+ar(DELIVERY[pl.single.store])+" EGP"):(" · توصيل "+ar(DELIVERY[pl.single.store])+" ج.م")):"")));
    if(pl.single && pl.single.total>pl.split && (pl.single.total-pl.split)>=1){
      bc.appendChild(el("div","saved",(window.__isEn&&window.__isEn())?("You save "+fmt(pl.single.total-pl.split)+" EGP versus buying everything from one store"):("وفّرت "+fmt(pl.single.total-pl.split)+" ج.م عن الشراء كله من متجر واحد")));
    }
    p.appendChild(bc);
    p.appendChild(el("div","cartsec","الأصناف ("+ar(cartQty())+")"));
    CART.forEach(function(c){
      var b=planFor(c.n), q=(c.qty||1);
      var row=el("div","cartitem");
      var nm=el("div","nm"); nm.textContent=c.item||c.n; nm.setAttribute("dir","auto"); row.appendChild(nm);
      var pr=el("div","pr"); pr.appendChild(document.createTextNode(b?fmtMoney(b.price):"—")); row.appendChild(pr);
      var st=el("div","st",(b?b.store:"مفيش سعر معروف")+(q>1?(" · "+fmtMoney(b?b.price*q:0)+" × "+ar(q)):""));
      st.style.gridColumn="1/-1";
      var sp=sparkFor(c.n); if(sp) st.appendChild(sp);
      row.appendChild(st);
      var rb=el("div","rowb");
      var qb=el("div","qty");
      var minus=el("button",null,"−"); minus.type="button"; minus.setAttribute("aria-label","تقليل الكمية");
      minus.onclick=function(){ if(q>1){ c.qty=q-1; } else { CART=CART.filter(function(x){return x.n!==c.n;}); } saveCart(); renderCartPanel(); };
      var num=el("span","n",ar(q));
      var plus=el("button",null,"+"); plus.type="button"; plus.setAttribute("aria-label","زيادة الكمية");
      plus.onclick=function(){ if((c.qty||1)<9) c.qty=(c.qty||1)+1; saveCart(); renderCartPanel(); };
      qb.appendChild(minus); qb.appendChild(num); qb.appendChild(plus);
      rb.appendChild(qb);
      var del=el("button","cartdel","حذف"); del.type="button";
      del.onclick=function(){ CART=CART.filter(function(x){return x.n!==c.n;}); saveCart(); renderCartPanel(); };
      rb.appendChild(del);
      row.appendChild(rb);
      p.appendChild(row);
    });
    p.appendChild(el("div","cartsec","التفاصيل"));
    Object.keys(pl.byStore).forEach(function(st){
      var ln=el("div","cartline");
      ln.appendChild(el("span",null,st));
      ln.appendChild(el("b",null,fmt(pl.byStore[st])+((window.__isEn&&window.__isEn())?" EGP":" ج.م")));
      p.appendChild(ln);
    });
    if(pl.missing) p.appendChild(el("div","cartline dim","مفيش سعر لـ"+ar(pl.missing)+" صنف — مش داخل في الحساب"));
    var seenSt={};
    Object.keys(pl.byStore).forEach(function(st){
      if(seenSt[st]) return; seenSt[st]=1;
      var feeTxt="غير معروف", modes={};
      allOffers().forEach(function(x){ if(x.store!==st) return; if(x.dmode) modes[x.dmode]=1; if(x.dfee){ feeTxt = /^[0-9]/.test(x.dfee) ? (x.dfee+" ج.م") : x.dfee; } });
      var md=Object.keys(modes).join(" / ");
      p.appendChild(el("div","cartnote","توصيل "+st+": "+feeTxt+(md?(" · "+md):"")));
    });
    p.appendChild(el("div","cartnote","الفرق محسوب على أسعار المنتجات — التوصيل مش داخل في المقارنة."));
    if(f){
      var tot=el("div","tot");
      tot.appendChild(el("span",null,"إجمالي الأصناف"));
      tot.appendChild(el("b",null,fmt(bestTotal)+((window.__isEn&&window.__isEn())?" EGP":" ج.م")));
      f.appendChild(tot);
    }
    arabizeBody();
  }
  function baseName(s){
    return norm(String(s||"")).replace(/[\u064b-\u0652]/g,"").replace(/\s+/g," ").trim();
  }
  var BRANDSET={};
  ("المراعي جهينة دانون لامار نستله كادبوري كوكاكولا بيبسي شيبسي ليز سيكريت عافية الضحي الاطيب صفين جرين نسكويك رينبو جرو مزارع دومتي بوك بريزيدنت لاكتيل بيتي التاج فريش ايديا سيلكت الامير الروابي داري الطيب امريكانا كايرو فاين ديتول سافو كلوركس بريز بانتي كولجيت سنسوداين اريال برسيل فيرري دريم نادين ايفا مولفيكس لورباك هاينز اندومي كونتي اوكسي نيدو كلوريل ابوت زانوسي سامسونج شارب توشيبا ال جي lg سوني فيليبس مولينكس براون كينوود هوم اندرو").split(" ").forEach(function(b){BRANDSET[deAr(b)]=1;});
  var GENERIC={};
  ("من مع علي في و او عدد عبوه علبه عبوة حجم كبير صغير").split(" ").forEach(function(b){GENERIC[b]=1;});
  function deAr(x){
    return String(x||"").replace(/[\u064b-\u0652]/g,"").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").toLowerCase().replace(/[^\w\u0621-\u064a0-9\. ]/g," ").replace(/\s+/g," ").trim();
  }
  var U={ "جم":1,"جرام":1,"جرامات":1,"g":1,"كجم":1000,"كيلو":1000,"كيلوجرام":1000,"kg":1000,"مل":1,"ml":1,"لتر":1000,"ل":1000,"lt":1000,"liter":1000 };
  function szOf(o){
    var t=deAr((o.item||"")+" "+(o.size||""));
    var m=t.match(/(\d+(?:\.\d+)?)\s*(كجم|كيلوجرام|كيلو|جرامات|جرام|جم|kg|g|مل|ml|لتر|lt|liter|ل)/);
    if(!m) return null;
    var u=m[2], dim=("كجم كيلوجرام كيلو جرامات جرام جم kg g").split(" ").indexOf(u)>=0?"mass":"vol";
    return {v:parseFloat(m[1])*(U[u]||1), dim:dim, u:u, n:parseFloat(m[1])};
  }
  function brandOf(o){
    var w=deAr(o.item).split(" ").slice(0,3);
    for(var i=0;i<w.length;i++){ if(BRANDSET[w[i]]) return w[i]; }
    return null;
  }
  function ttype(o,brand){
    var t=deAr(o.item).replace(/\d+(?:\.\d+)?\s*(كجم|كيلوجرام|كيلو|جرامات|جرام|جم|kg|g|مل|ml|لتر|lt|liter|ل)/g," ").replace(/[0-9%]/g," ");
    var out=[];
    t.split(" ").forEach(function(w){ if(w.length>2 && w!==brand && !GENERIC[w] && out.indexOf(w)<0) out.push(w); });
    return out;
  }
  function unitPrice(price,sz){
    if(!sz || !sz.v || !price) return null;
    return sz.dim==="mass" ? price/(sz.v/1000) : price/(sz.v/1000);
  }
  function sameProduct(o){
    var b=brandOf(o), z=szOf(o);
    if(!b || !z) return [];
    var T=ttype(o,b);
    if(!T.length) return [];
    var per={};
    allOffers().forEach(function(x){
      if(x.store===o.store) return;
      if(brandOf(x)!==b) return;
      var zx=szOf(x); if(!zx || zx.dim!==z.dim) return;
      if(Math.abs(zx.v-z.v)/Math.max(zx.v,z.v)>0.05) return;
      var TX=ttype(x,b); if(!TX.length) return;
      var inter=T.filter(function(w){return TX.indexOf(w)>=0;}).length;
      var uni=T.length+TX.length-inter;
      if(inter<1 || inter/uni<0.5) return;
      var cur=per[x.store];
      if(!cur || (x.price||1e12)<(cur.price||1e12)) per[x.store]={store:x.store,price:x.price,item:x.item,sz:zx};
    });
    return Object.keys(per).map(function(k){return per[k];});
  }
  function compareStrip(o){
    if(o && (o.ref || o.skind==="ref")) return null;
    var others=sameProduct(o);
    if(!others.length) return null;
    var z=szOf(o);
    var rows=[{store:o.store, price:o.price, url:o.url, item:o.item, sz:z}].concat(others.map(function(x){return {store:x.store,price:x.price,url:x.url,item:x.item,sz:x.sz};}));
    rows=rows.filter(function(r){ return r.price!==null&&r.price!==undefined&&r.price>0; });
    var expanded=[];
    rows.forEach(function(r){
      if(/كارفور/.test(r.store||"")){
        expanded.push({store:r.store+" · سريع", price:r.price, url:r.url, item:r.item, sz:r.sz});
        expanded.push({store:r.store+" · بموعد", price:r.price, url:r.url, item:r.item, sz:r.sz});
      } else expanded.push(r);
    });
    rows=expanded;
    if(rows.length<2) return null;
    rows.sort(byCompleteness);
    rows.sort(function(a,b){ return a.price-b.price; });
    var wrap=el("div","cmp");
    var bar=el("div","cmpbar");
    rows.forEach(function(r,i){
      var b=el("span","cmpseg"+(i===0?" best":""));
      b.style.flexGrow=String(Math.max(1,Math.round(100/rows.length)));
      b.title=r.store+" — "+fmtMoney(r.price);
      bar.appendChild(b);
    });
    wrap.appendChild(bar);
    var lbl=el("div","cmplbl","الأرخص: "+rows[0].store+" — "+fmtMoney(rows[0].price));
    wrap.appendChild(lbl);
    var why=el("div","cmpwhy","مطابقة: ماركة + نوع + حجم (±٥٪)");
    wrap.appendChild(why);
    var btn=el("button","morebtn","قارن المتاجر");
    btn.type="button";
    var tbl=el("div","cmptbl"); tbl.hidden=true;
    rows.forEach(function(r,i){
      var line=el("div","cmpline"+(i===0?" best":""));
      line.appendChild(el("span","cmpstore",r.store));
      var pr=el("b",null,fmtMoney(r.price)); line.appendChild(pr);
      var up=unitPrice(r.price,r.sz);
      if(up){ var ups=el("span","cmpunit",fmtMoney(up)+"/"+(r.sz.dim==="mass"?"كجم":"لتر")); line.appendChild(ups); }
      if(r.url){ var a=el("a","cmplink","↗"); a.href=r.url; a.target="_blank"; a.rel="noopener nofollow"; line.appendChild(a); }
      tbl.appendChild(line);
    });
    btn.onclick=function(){ tbl.hidden=!tbl.hidden; btn.textContent=tbl.hidden?"قارن المتاجر":"إخفاء"; };
    wrap.appendChild(btn); wrap.appendChild(tbl);
    return wrap;
  }
  var PCH={}, PCH_ITEM={}, PCH_READY=false;
  /* مفتاح موحّد: المسافات الغريبة (nbsp) كانت بتخلي ٣ صفوف مش متطابقة */
  /* المفتاح لازم يطابق صفوف offers/search كمان: نفس norm() بتاعة البحث (تشكيل/همزات/مسافات) */
  /* فهرس مزدوج: store|item + item لوحده — لأن صفوف offers/search مش دايمًا بنفس اسم المتجر */
  function pchKey(store,item){ return norm(store)+"|"+norm(item); }
  function pchItem(item){ return norm(item); }
  function pchLookup(store,item){ try{ return PCH[pchKey(store,item)] || PCH_ITEM[pchItem(item)] || null; }catch(e){ return null; } }
  function loadPriceChanges(){
    if(PCH_READY) return Promise.resolve(PCH);
    return fetch("offers/price-changes-10pct.json?v="+encodeURIComponent(BUILD),{cache:"no-store"})
      .then(function(r){ return r.ok? r.json() : []; })
      .then(function(list){
        var skip={};
        return fetch("offers/truncation-fixes.json?v="+encodeURIComponent(BUILD),{cache:"no-store"})
          .then(function(r){ return r.ok? r.json() : []; })
          .then(function(fx){ (fx||[]).forEach(function(x){ skip[pchKey(x.store,x.item)]=1; }); })
          .catch(function(){})
          .then(function(){
            (list||[]).forEach(function(x){
              var k=pchKey(x.store,x.item);
              if(skip[k]) return;
              if(typeof x.pct!=="number" || Math.abs(x.pct)<10) return;   /* الملف ١٠٪ — العتبة ٣٠ كانت بتسقط كل الصفوف */
              PCH[k]={pct:x.pct, before:x.before, after:x.after};
              PCH_ITEM[pchItem(x.item)]={pct:x.pct, before:x.before, after:x.after};
            });
            PCH_READY=true;
            try{ if(state.tab==="offers") renderOffers(); }catch(e){}
            return PCH;
          });
      })
      .catch(function(){ PCH_READY=true; return PCH; });
  }
  function offerRow(o, showStore){
    var _enO=(window.__isEn&&window.__isEn())?true:false;
    var r=el("div","offerrow");
    r.appendChild(offerThumb(o));
    var nm=el("div","nm");
    var ttl=el("div","ititle",fixName(o.item||"")); ttl.setAttribute("dir","auto"); nm.appendChild(ttl);
    var dsrc=(o.desc||o.sname||"").trim();
    if(dsrc && dsrc!==(o.item||"").trim()){
      var dsc=el("div","odesc",dsrc); dsc.setAttribute("dir","auto"); nm.appendChild(dsc);
    }
    var meta=el("div","ostore");
    if(o.store) meta.appendChild(document.createTextNode((showStore?"":"· ")+o.store));
    if(o.seen){
      var ago=Math.max(0,Math.round((Date.now()-Date.parse(o.seen))/60000));
      var agoTxt = _enO ? relAge(o.seen) : (ago<60 ? ("من "+ar(ago)+" دقيقة") : (ago<1440 ? ("من "+ar(Math.round(ago/60))+" ساعة") : ("من "+ar(Math.round(ago/1440))+" يوم")));
      var rl=el("span","seenlbl",(_enO?"checked ":"اتأكدنا منه ")+agoTxt+" · "+priceReadLabel(o.seen));
      meta.appendChild(rl);
    }
    if(o.unv){ var ub=el("span","badge unv",_enO?"Price unconfirmed — aggregator source":"سعر غير مؤكد — مرجع تجميعي"); meta.appendChild(ub); }
    if(o.priceSource && /aggregator/i.test(String(o.priceSource))){ var agb=el("span","badge agg",_enO?"Price from an aggregator":"سعر من موقع تجميع"); agb.title=String(o.priceSource); meta.appendChild(agb); }
    if(o.priceHold){ var hb=el("span","badge",_enO?"Price not verified":"السعر مش متحقق"); hb.title=String(o.priceHold); meta.appendChild(hb); }
    /* سعر قديم بلا قراءة جديدة: يفضل معروض بتاريخه — مش بيتشال ومش بيتقدم كإنه سعر النهاردة */
    if(!o.readAt && !o.priceHold && !o.priceUnavailable && !o.ref && o.price && /كارفور|carrefour/i.test(String(o.store||""))){
      var _sb=el("span","badge",(window.__isEn&&window.__isEn())?("Old price — "+(o.seen?dateLabel(o.seen):"date unknown")):("سعر قديم — "+(o.seen?dateLabel(o.seen):"تاريخ غير معروف")));
      _sb.style.cssText="background:#fef3c7;color:#92400e;font-weight:900";
      meta.appendChild(_sb);
    }
    if(o.priceUnavailable || o.priceUnconfirmedSince){
      var ub=el("span","badge unc",(window.__isEn&&window.__isEn())?"Price unconfirmed":"سعر غير مؤكد");
      ub.style.cssText="background:#fee2e2;color:#991b1b;font-weight:900;border:1px solid #fca5a5";
      ub.title=String(o.priceNote||"السعر مش مؤكد من صفحة المنتج");
      meta.appendChild(ub);
    }
    try{
      var _pk=pchKey(o.store,o.item);
      var _pc=pchLookup(o.store,o.item);
      if(_pc){
        var up=_pc.pct>0;
        var pb=el("span","badge", (up?"▲ +":"▼ ")+fmtN(Math.abs(_pc.pct))+"٪");
        pb.title=(window.__isEn()?"was ":"كان ")+fmtMoney(_pc.before)+(window.__isEn()?" — now ":" — بقى ")+fmtMoney(_pc.after)+(window.__isEn()?" (more than 10%)":" (أكتر من ١٠٪)");
        pb.style.cssText="background:"+(up?"#fee2e2;color:#b91c1c":"#dcfce7;color:#166534")+";font-weight:900";
        meta.appendChild(pb);
      }
    }catch(e){}

    if(o.ref || o.skind==="ref"){
      var rb=el("span","badge ref",((window.__isEn&&window.__isEn())?"Reference: Talabat":"مرجع: طلبات")+(o.sdate?(" · "+o.sdate):""));
      meta.appendChild(rb);
    }
    nm.appendChild(meta);
    r.appendChild(nm);
    if(o.branch){
      var bn=el("div","pr",(window.__isEn&&window.__isEn())?"branch":"فرع"); pr=bn; r.appendChild(pr);
      return r;
    }
    var pr=el("div","pr");
    if(o.priceHold){ pr.appendChild(document.createTextNode((window.__isEn&&window.__isEn())?"Price not available":"السعر غير متاح")); }
    else {
      pr.appendChild(document.createTextNode(fmtMoney(o.price)));
      if(o.old && o.old>o.price){ var od=el("span","old"); od.appendChild(document.createTextNode(fmtMoney(o.old))); pr.appendChild(od); }
      if(o.disc){ var ds=el("span","disc",(window.__isEn&&window.__isEn())?"off ":"خصم "); ds.appendChild(bdi(fmt(o.disc)+((window.__isEn&&window.__isEn())?"%":"٪"))); pr.appendChild(ds); }
    }
    r.appendChild(pr);
    if(!o.priceHold && !o.ref && o.skind!=="ref"){
      var fl=fxLine(o.price);
      if(fl){ var fxe=el("div","fxline",fl);  r.appendChild(fxe); }
    }
    var acts=el("div","acts");
    if(!o.ref && o.skind!=="ref" && !o.priceHold){
      var addBtn=el("button","addbtn","+");
      addBtn.type="button"; addBtn.title="أضف للسلة";
      addBtn.onclick=function(){ addToCart(o); toast("اتضاف للسلة"); };
      acts.appendChild(addBtn);
    }
    var url=(o.url||"").trim();
    var linkNote=String(o.linkNote||o.urlNote||"").trim();
    if(linkNote && window.__isEn&&window.__isEn()){
      if(/مفيش لينك منتج مباشر/.test(linkNote) && /السعر من صفحة القسم/.test(linkNote)) linkNote="No direct product link on the store page — the price is from the section page";
      else if(/السعر من صفحة القسم/.test(linkNote)) linkNote="Price from the store section page";
      else if(/مفيش لينك منتج مباشر/.test(linkNote)) linkNote="No direct product link on the store page";
    }
    if(url){
      var _enL=(window.__isEn&&window.__isEn())?true:false;
      var lbl = o.sec ? (_enL?"Store section ↗":"القسم في المتجر ↗") : (_enL?"Offer ↗":"العرض ↗");
      var a=el("a","go", lbl);
      a.href=url; a.target="_blank"; a.rel="noopener nofollow";
      a.title=(o.item||"")+(o.sec?" — بيفتح قسم المتجر":(o.priceSource?(" — "+o.priceSource):""));
      acts.appendChild(a);
    } else {
      var dbtn=el("button","go off",(window.__isEn&&window.__isEn())?"No direct link — see it on the store":"مفيش لينك مباشر — شوفه على المتجر");
      dbtn.type="button"; dbtn.disabled=true; dbtn.setAttribute("aria-disabled","true");
      dbtn.title=linkNote||((window.__isEn&&window.__isEn())?"No direct product link on the store page":"مفيش لينك منتج مباشر على صفحة المتجر");
      acts.appendChild(dbtn);
    }
    r.appendChild(acts);
    if(!url && linkNote){ var _ln=el("div","linknote",linkNote); _ln.title=linkNote; r.appendChild(_ln); }
    var cmp=compareStrip(o);
    if(cmp){ r.appendChild(cmp); }
    return r;
  }

  function renderCmpCount(){ var n=$("n-cmp"); if(n && CROSS) n.textContent=fmt((CROSS.rows||[]).length); }
  /* ملاحظة المتجر جاية عربي من offers/index.json — في EN بنترجم الأنماط المعروفة بس،
     وأي حاجة مش معروفة بتفضل زي ما هي (ممنوع نخترع نص) */
  function noteEn(t){
    var s0=String(t||"");
    if(!(window.__isEn&&window.__isEn()) || !/[\u0621-\u064A]/.test(s0)) return s0;
    var out=s0
      .replace(/أسعار صفحة المتجر الرسمية/g,"Official store-page prices")
      .replace(/([\d\u0660-\u0669]+)\s*صف جديد مقروء من صفحات الأقسام/g,function(m,d){ return String(d).replace(/[\u0660-\u0669]/g,function(x){ return String(x.charCodeAt(0)-0x0660); })+" new rows read from section pages"; })
      .replace(/صفحات الأقسام/g,"section pages")
      .replace(/أسعار طلبات بتتقرأ من التطبيق/g,"Talabat prices read from the app")
      .replace(/بتتجمع دلوقتي/g,"being collected now")
      .replace(/([\u0660-\u0669]+)/g,function(d){ return String(d.charCodeAt(0)-0x0660); })
      .replace(/يناير/g,"Jan").replace(/فبراير/g,"Feb").replace(/مارس/g,"Mar").replace(/أبريل/g,"Apr").replace(/مايو/g,"May").replace(/يونيو/g,"Jun").replace(/يوليو/g,"Jul").replace(/أغسطس/g,"Aug").replace(/سبتمبر/g,"Sep").replace(/أكتوبر/g,"Oct").replace(/نوفمبر/g,"Nov").replace(/ديسمبر/g,"Dec");
    return out;
  }
  window.__noteEn=noteEn;
  function ensureStore(name){
    var st=stores().filter(function(x){return x.name===name;})[0];
    if(!st||st._full||!st.file) return Promise.resolve();
    return fetch(st.file+"?v="+encodeURIComponent(BUILD)+"&t="+Date.now(),{cache:"no-store"})
      .then(function(r){ return r.json(); })
      .then(function(j){ st.offers=(j&&j.offers)?j.offers:[]; st._full=true; })
      .catch(function(){ st._full=true; });
  }
  var DELIVF="all";
  function renderStoresPage(){
    var host=$("storesPage"); if(!host) return;
    fetch("stores.json?v="+encodeURIComponent(BUILD)+"&t="+Date.now(),{cache:"no-store"})
      .then(function(r){ return r.json(); })
      .then(function(j){
        var all=j.stores||[];
        var chips=$("delivChips");
        if(chips){
          chips.innerHTML="";
          var g=el("div","fgroup"); g.appendChild(el("span","flabel","التوصيل للمطرية"));
          [["all","الكل",all.length],["yes","بيوصل",all.filter(function(x){return x.delivers===true;}).length],
           ["no","مش بيوصل",all.filter(function(x){return x.delivers===false;}).length],
           ["unk","مش معلن",all.filter(function(x){return x.delivers===null||x.delivers===undefined;}).length]].forEach(function(c){
            var b=el("button","chip"+(DELIVF===c[0]?" active":""),c[1]+fmt(c[2]));
            b.type="button"; b.onclick=function(){ DELIVF=c[0]; renderStoresPage(); }; g.appendChild(b);
          });
          chips.appendChild(g);
        }
        var list=all.filter(function(x){
          if(DELIVF==="all") return true;
          if(DELIVF==="yes") return x.delivers===true;
          if(DELIVF==="no") return x.delivers===false;
          return x.delivers===null||x.delivers===undefined;
        });
        host.innerHTML="";
        var head=el("div","storehead");
        head.appendChild(el("div","storename",(window.__isEn()?"Stores & delivery (":"المتاجر والتوصيل (")+fmt(all.length)+")"));
        host.appendChild(head);
        list.forEach(function(x){
          var row=el("div","resrow");
          var nm=el("div",null,x.name+" — "+fmt(x.count)+(window.__isEn()?" offers":" عرض"));
          nm.style.fontWeight="800";
          row.appendChild(nm);
          var st=x.delivers===true?"بيوصل":(x.delivers===false?"مش بيوصل":"مش معلن");
          var bd=el("span","badge "+(x.delivers===true?"hire":(x.delivers===false?"contract":"src")),st);
          row.appendChild(bd);
          if(x.reason){ var rs=el("div","cmpt",x.reason); rs.style.fontSize=".82rem"; row.appendChild(rs); }
          if(x.modes){ row.appendChild(el("div","cmpt","أنواع التوصيل: "+x.modes)); }
          host.appendChild(row);
        });
        arabize(host);
      })
      .catch(function(){ host.innerHTML='<div class="posted">مش قادرين نقرأ بيانات المتاجر دلوقتي.</div>'; });
  }
  function toggleStoresPage(){
    var p=$("storesPage"), b=$("storesToggle");
    if(!p||!b) return;
    p.hidden=!p.hidden;
    b.textContent=p.hidden?((window.__isEn()?"Stores & delivery ▾":"المتاجر والتوصيل ▾")):((window.__isEn()?"Close stores ▴":"اقفل المتاجر ▴"));
    if(!p.hidden) renderStoresPage();
  }
  function renderStores(){
    stampStores();
    var box=$("storeChips"); box.innerHTML="";
    var st=stores();
    var total=allOffers().filter(function(o){return !o.ref && !o.unv;}).length;
    var cOk=function(o){ return state.cat==="all" || catHit(o.category,state.cat); };
    var qn=norm(state.qo);
    var cQ=function(o,stName){ return !qn || hit(o.item,qn) || hit(stName||"",qn); };
    var countFor=function(x){
      var arr=(x.offers||[]).filter(cOk).filter(function(o){ return cQ(o,x.name); });
      if(x.name==="طلبات") return arr.filter(function(o){return o.ref && !o.branch;}).length;
      return arr.filter(function(o){return !o.ref || o.branch;}).length;
    };
    var allN=function(){
      var n=0; st.forEach(function(x){ if(x.name==="طلبات") return; n+=countFor(x); }); return n;
    };
    /* hide stores that carry no priced offers (e.g. branch-only listings) so a chip never opens an empty list */
    var knownCount=function(x){
      if(x._count!==undefined&&x._count!==null) return x._count;
      if(x.count!==undefined&&x.count!==null) return x.count;
      return null;
    };
    var usable=st.filter(function(x){
      var kc=knownCount(x);
      if(kc!==null) return kc>0;
      return countFor(x)>0 && !(x.note && /فروع/.test(x.note));
    });
    var idxTotal=st.reduce(function(a,x){ var kc=knownCount(x); return a+(kc||0); },0);
    var items=[{k:"all",label:(window.__isEn()?"All stores":"كل المتاجر"),n:(qn?allN():(idxTotal||total))}].concat(usable.map(function(x){var kc=knownCount(x);return {k:x.name,label:x.name,n:(kc!==null?kc:countFor(x))};}));
    items.forEach(function(it){
      var b=el("button","chip"+(state.store===it.k?" active":""),it.label);
      var isPh=(it.k!=="all") && st.some(function(x){return x.name===it.k && x.placeholder;});
      b.type="button"; b.appendChild(el("span","cnt", isPh ? "\u2014" : String(it.n)));
      b.onclick=function(){ state.store=it.k;
        if(it.k==="all" && state.qo){ state.qo=""; try{ var qe0=$("qo"); if(qe0) qe0.value=""; }catch(e){} }   /* «كل المتاجر» تمسح البحث كمان */
        ensureStore(it.k).then(function(){ renderStores(); renderCatChips(); renderOffers(); }); };
      box.appendChild(b);
    });
  }
  var CAT_KEYS={};
  function catHit(cat,key){ if(!key||key==="all") return true; var arr=CAT_KEYS[key]; return arr? arr.indexOf(cat)>=0 : cat===key; }
  function renderCatChips(){
    var box=$("catChips"); if(!box) return;
    box.innerHTML="";
    /* الشرائح من الكتالوج الكامل مش من البول المعروض: الزائر لازم يشوف كل الفئات (٥٤) وأعدادها،
       والفلتر هو اللي يختار. (كانت بتتبني من الكروت المعروضة فتطلع ١٩ فئة بس.) */
    var all=allOffers();
    var cats={}, _catTotal=0, _MERGED=null;
    try{ if(window.COUNTS&&COUNTS.offers_categories_merged) _MERGED=COUNTS.offers_categories_merged; }catch(e){}
    try{
      if(_MERGED){
        /* العدد للزائر = منتجات مختلفة، مش صفوف (الصنف الواحد بيتكرر في كل متجر) */
        Object.keys(_MERGED).forEach(function(k){ var m=_MERGED[k]; cats[k]=(typeof m==='object')?(m.products||0):(m||0); _catTotal+=cats[k]; });
      } else if(window.COUNTS&&COUNTS.offers_categories){
        Object.keys(COUNTS.offers_categories).forEach(function(k){ cats[k]=COUNTS.offers_categories[k]; _catTotal+=cats[k]; });
      }
    }catch(e){}
    if(!Object.keys(cats).length){ all.forEach(function(o){ if(o.category) cats[o.category]=(cats[o.category]||0)+1; }); }
    var keys=Object.keys(cats).sort(function(a,b){return cats[b]-cats[a];});
  var CAT_EN={"ملابس": "Clothing", "clothes": "Clothing", "بقالة": "Groceries", "مكونات طبخ": "Cooking ingredients", "ألبان وأجبان": "Dairy & cheese", "مشروبات": "Drinks", "إلكترونيات": "Electronics", "مراتب وأثاث": "Mattresses & furniture", "منظفات": "Cleaning products", "shoes": "Shoes", "سناكس وحلويات": "Snacks & sweets", "accessories": "Accessories", "عناية شخصية": "Personal care", "مستلزمات منزل": "Household supplies", "خضار وفاكهة": "Fruit & vegetables", "دواجن ولحوم": "Poultry & meat", "شاي": "Tea", "زيوت طعام": "Cooking oil", "معلبات": "Canned goods", "مكرونة ونودلز": "Pasta & noodles", "بيض": "Eggs", "زيوت": "Oils", "أرز": "Rice", "صابون": "Soap", "سكر ومحليات": "Sugar & sweeteners", "منظفات منزلية": "Household cleaners", "أطفال": "Baby", "فرع": "Branch", "مخبوزات": "Bakery", "تونة": "Tuna", "ألبان": "Dairy", "سكر": "Sugar", "أجهزة منزلية": "Home appliances", "مجمدات": "Frozen", "أسماك": "Fish", "مياه": "Water", "فول": "Fava beans", "سناكس ومشروبات": "Snacks & drinks", "بقوليات": "Legumes", "أطعمة طازجة": "Fresh food", "عصائر": "Juices", "عصير": "Juice", "أجبان": "Cheeses", "مكرونة": "Pasta", "شاي ومشروبات ساخنة": "Tea & hot drinks", "جبن": "Cheese", "لحوم وأسماك ومجمدات": "Meat, fish & frozen", "ألبان وأجبان وبيض": "Dairy, cheese & eggs", "مشروبات ساخنة": "Hot drinks", "أدوات مطبخ": "Kitchen tools", "شاشات وتلفزيونات": "TVs & screens", "موبايلات": "Mobile phones", "عروض كازيون": "Kazyon offers", "لابتوبات": "Laptops"};
  function catEn(k){ if(!(window.__isEn&&window.__isEn())) return k; return CAT_EN[String(k||'').trim()]||k; }
    /* «ملابس» و«clothes» فئة واحدة بمفتاحين في الداتا — نجمعهم في شيب واحد
       والفلتر يطابق المفتاحين (CAT_KEYS) عشان مايفلترش نص النتايج. */
    var groups={};
    keys.forEach(function(k){
      var canon=CAT_EN[String(k||"").trim()]||String(k||"").trim();
      var g=groups[canon]||(groups[canon]={label:catEn(k),ar:String(k||"").trim(),keys:[],n:0});
      g.keys.push(k); g.n+=cats[k];
      if(String(k||"").trim()===canon) g.ar=canon;
    });
    CAT_KEYS={};
    var gkeys=Object.keys(groups).sort(function(a,b){return groups[b].n-groups[a].n;});
    var items=[{k:"all",label:((window.__isEn&&window.__isEn())?"All categories":"كل الفئات"),n:(_catTotal||all.length)}].concat(gkeys.map(function(c){
      var g=groups[c];
      var primary=g.keys.slice().sort(function(x,y){return cats[y]-cats[x];})[0];
      if(g.keys.length>1) CAT_KEYS[primary]=g.keys;
      return {k:primary,label:(window.__isEn&&window.__isEn())?g.label:g.ar,n:g.n};
    }));
    items.forEach(function(it){
      var b=el("button","chip"+(state.cat===it.k?" active":""),it.label);
      b.type="button"; b.appendChild(el("span","cnt",String(it.n)));
      b.onclick=function(){ state.cat=(it.k||"all");
        if((it.k||"all")==="all" && state.qo){ state.qo=""; try{ var qe1=$("qo"); if(qe1) qe1.value=""; }catch(e){} }   /* «كل الفئات» تمسح البحث كمان */
        renderCatChips(); renderStores(); renderOffers(); };
      box.appendChild(b);
    });
  }
  var searchSeq=0;
  var SIDX=null, SIDX_P=null, __gesture=false;
  (function(){ ["pointerdown","keydown","touchstart","click"].forEach(function(ev){
      document.addEventListener(ev,function(){ __gesture=true; },{once:true,passive:true});
    }); })();
  function idbOpen(){ return new Promise(function(res,rej){ try{ var r=indexedDB.open("aqar-idx",1); r.onupgradeneeded=function(){ try{ r.result.createObjectStore("kv"); }catch(e){} }; r.onsuccess=function(){ res(r.result); }; r.onerror=function(){ rej(r.error); }; }catch(e){ rej(e); } }); }
  function idbGet(k){ return idbOpen().then(function(db){ return new Promise(function(res){ try{ var t=db.transaction("kv","readonly").objectStore("kv").get(k); t.onsuccess=function(){ res(t.result||null); }; t.onerror=function(){ res(null); }; }catch(e){ res(null); } }); }).catch(function(){ return null; }); }
  function idbPut(k,v){ return idbOpen().then(function(db){ return new Promise(function(res){ try{ var t=db.transaction("kv","readwrite").objectStore("kv").put(v,k); t.onsuccess=function(){ res(1); }; t.onerror=function(){ res(0); }; }catch(e){ res(0); } }); }).catch(function(){ return 0; }); }
  function loadSearchShards(cb){
    var v="?v="+encodeURIComponent(BUILD);
    var old=function(){
      return fetch("offers/search.json"+v,{cache:"no-store"}).then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); });
    };
    return fetch("offers/search/index.json"+v,{cache:"no-store"}).then(function(r){
      if(!r.ok) throw new Error("HTTP "+r.status); return r.json();
    }).then(function(meta){
      var parts=(meta&&meta.parts)||[];
      if(!parts.length) return old();
      var slots=[], nextIdx=0, done=0, PAR=8;
      function one(){
        var k=nextIdx++;
        if(k>=parts.length) return Promise.resolve();
        return fetch("offers/search/"+parts[k].file+v,{cache:"no-store"}).then(function(r){ return r.ok?r.json():[]; }).then(function(rows){
          slots[k]=(rows&&rows.length)?rows:[];
          done++;
          if(cb) cb(Math.min(0.99,done/parts.length));
          return one();
        });
      }
      var workers=[]; for(var w=0;w<PAR && w<parts.length;w++) workers.push(one());
      return Promise.all(workers).then(function(){ var out=[]; for(var q=0;q<slots.length;q++){ var a=slots[q]||[]; for(var m=0;m<a.length;m++) out.push(a[m]); } return out; });
    }).catch(function(){ return old(); });
  }
  function loadSearchIndex(cb){
    if(!__gesture){
      return new Promise(function(res){
        var go=function(){ __gesture=true; res(loadSearchIndex(cb)); };
        document.addEventListener("pointerdown",go,{once:true});
        document.addEventListener("keydown",go,{once:true});
      });
    }
    if(SIDX){ cb(1); return Promise.resolve(SIDX); }
    if(SIDX_P) return SIDX_P;
    var key="search:"+BUILD;
    SIDX_P=idbGet(key).then(function(c){
      if(c && c.length){ SIDX=c; cb(1); return c; }
      return loadSearchShards(cb).then(function(arr){
        SIDX=arr; cb(1); idbPut(key,arr); return arr;
      });
    }).catch(function(e){ SIDX_P=null; throw e; });
    return SIDX_P;
  }
  function runSearch(q, list){
    searchSeq++;
    var mySeq=searchSeq;
    var box=$("offers");
    var panel=el("div","card searchprog"); panel.style.gridColumn="1/-1";
    var head=el("div","proghead","بنجهّب فهرس البحث…");
    panel.appendChild(head);
    var track=el("div","progtrack"), fill=el("div","progfill");
    fill.style.width="0%"; track.appendChild(fill); panel.appendChild(track);
    var wrap=el("div","card searchres"); wrap.style.display="block"; wrap.style.gridColumn="1/-1";
    box.innerHTML=""; box.appendChild(panel); box.appendChild(wrap);
    var oc=$("offersCount"); if(oc) oc.hidden=true;
    loadSearchIndex(function(pp){
      if(mySeq!==searchSeq) return;
      fill.style.width=Math.round(pp*100)+"%";
      head.textContent = pp<1 ? ("بنجهّب فهرس البحث… "+ar(Math.round(pp*100))+"٪") : "بيدور…";
    }).then(function(rows){
      if(mySeq!==searchSeq) return;
      var nq=norm(q), hits=[];
      for(var i=0;i<rows.length && hits.length<400;i++){
        var r=rows[i];
        if(norm(r[0]).indexOf(nq)>=0 || norm(r[1]).indexOf(nq)>=0){ hits.push(r); }
      }
      fill.style.width="100%";
      head.textContent="خلص — "+fmt(hits.length)+(hits.length>=400?"+":"")+" نتيجة من "+fmt(rows.length)+" صنف · آخر قراءة "+clockNow();
      wrap.innerHTML="";
      hits.forEach(function(r){
        try{ wrap.appendChild(offerRow({store:r[1], item:r[0], category:r[2], price:r[3], old:r[4], url:r[5]||"", size:r[6]||"", unv:r[7]===1, priceUnconfirmedSince:r[8]||null, priceNote:r[9]||null}, true)); }catch(e){}
      });
      var oc2=$("offersCount"); if(oc2){ oc2.hidden=false; oc2.textContent=fmt(hits.length)+" نتيجة"; }
      var oe=$("offersEmpty"); if(oe){ oe.hidden=hits.length>0; if(!hits.length){ oe.textContent="مفيش نتايج لـ«"+q+"» — جرّب كلمة تانية."; } }
      arabizeBody();
    }).catch(function(){
      head.textContent="مش قادرين نحمّل فهرس البحث دلوقتي — جرّب تاني.";
    });
  }
  var MONTHS_AR=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  function dayLabel(iso){
    var t=String(iso||""); if(t.length<10) return "";
    var d=parseInt(t.slice(8,10),10), m=parseInt(t.slice(5,7),10), y=parseInt(t.slice(0,4),10);
    if(!d||!m) return "";
    var now=new Date();
    var dt=new Date(y,m-1,d);
    var diff=Math.round((new Date(now.getFullYear(),now.getMonth(),now.getDate())-dt)/86400000);
    if(diff===0) return "النهاردة";
    if(diff===1) return "امبارح";
    if(diff>1 && diff<=30) return "من "+ar(diff)+" يوم";
    var lbl=ar(d)+" "+(MONTHS_AR[m-1]||"")+" "+ar(y);
    return lbl;
  }
  function postedLabel(posted){
    var t=String(posted||"").trim();
    if(!t) return "";
    var m=t.match(/(\d{4}-\d{2}-\d{2})/);
    if(m) return dayLabel(m[1]);
    return t.replace(/^نُشِر\s*/,"").replace(/^نشر\s*/,"");
  }
  function priceReadLabel(iso){
    var t=String(iso||""); if(t.length<16) return "";
    var hh=parseInt(t.slice(11,13),10), mm=t.slice(14,16);
    if(window.__isEn&&window.__isEn()){
      var ap=hh<12?"AM":"PM"; var h12e=hh%12; if(!h12e) h12e=12;
      return h12e+":"+mm+" "+ap;
    }
    var suffix=hh<12?"ص":"م";
    var h12=hh%12; if(!h12) h12=12;
    return ar(h12)+":"+ar(mm)+" "+suffix;
  }
  var PRICE_BANDS=[
    {k:"all", label:"كل الأسعار", min:null, max:null},
    {k:"b1", label:"أقل من ٢٥٠", min:null, max:250},
    {k:"b0", label:"أقل من ٢٥", min:null, max:25},
    {k:"b2", label:"٢٥–٥٠", min:25, max:50},
    {k:"b3", label:"٥٠–١٠٠", min:50, max:100},
    {k:"b4", label:"١٠٠–٢٥٠", min:100, max:250},
    {k:"b5", label:"فوق ٢٥٠", min:250, max:null, minExclusive:true}
  ];
  var TIME_BANDS=[{k:0,label:"كل الأوقات"},{k:1,label:"آخر ٢٤ ساعة"},{k:3,label:"آخر ٣ أيام"},{k:7,label:"آخر أسبوع"},{k:30,label:"آخر شهر"}];
  function renderRangeChips(){
    var pc=$("priceChips");
    if(pc){
      pc.innerHTML="";
      var base=filterOffers({pmin:null,pmax:null,sinceDays:0});
      PRICE_BANDS.forEach(function(b){
        var n=base.filter(function(o){
          if(b.min!==null && (b.minExclusive ? (o.price||0)<=b.min : (o.price||0)<b.min)) return false;
          if(b.max!==null && (o.price||0)>b.max) return false;
          return true;
        }).length;
        var btn=el("button","chip"+((state.pmin===b.min && state.pmax===b.max)?" active":""),b.label);
        btn.type="button"; btn.appendChild(el("span","cnt"," ("+fmt(n)+")"));
        btn.onclick=function(){ state.pmin=b.min; state.pmax=b.max; renderRangeChips(); renderOffers(); };
        pc.appendChild(btn);
      });
    }
    var tc=$("timeChips");
    if(tc){
      tc.innerHTML="";
      var base2=filterOffers({sinceDays:0});
      TIME_BANDS.forEach(function(b){
        var n;
        if(!b.k) n=base2.length;
        else { var cut=Date.now()-b.k*86400000; n=base2.filter(function(o){ return o.seen && Date.parse(o.seen)>=cut; }).length; }
        var btn=el("button","chip"+((state.sinceDays||0)===b.k?" active":""),b.label);
        btn.type="button"; btn.appendChild(el("span","cnt",String(n)));
        btn.onclick=function(){ state.sinceDays=b.k; renderRangeChips(); renderOffers(); };
        tc.appendChild(btn);
      });
    }
  }
  var LIVE_KEY="aq_live_last", LIVE_MS=30000;
  function liveRemaining(){
    var t=parseInt(localStorage.getItem(LIVE_KEY)||"0",10)||0;
    var left=Math.ceil((LIVE_MS-(Date.now()-t))/1000);
    return left>0?left:0;
  }
  function doLiveRefresh(){
    var out=$("liveOut"), prog=$("liveProg");
    var left=liveRemaining();
    if(left>0){ out.hidden=false; out.textContent="استنى "+ar(left)+" ثانية قبل ما تحدّث تاني."; return; }
    localStorage.setItem(LIVE_KEY,String(Date.now()));
    prog.hidden=false; prog.innerHTML="";
    var bars={};
    stores().forEach(function(st){
      if(st.name==="طلبات") return;
      var row=el("div","progrow");
      row.appendChild(el("span","progname",st.name));
      var tr=el("div","progtrack"), fl=el("div","progfill"); fl.style.width="0%"; tr.appendChild(fl);
      row.appendChild(tr);
      var pc=el("span","progpc","٠٪"); pc.setAttribute("dir","ltr"); row.appendChild(pc);
      prog.appendChild(row);
      bars[st.name]={fill:fl,pc:pc,row:row};
    });
    /* التحديث بيجيب ملفات المتاجر الظاهرة بس — مش offers.json الكبير */
    var _need={};
    Array.prototype.forEach.call(document.querySelectorAll("#offers .offerrow"),function(row){
      var meta=row.querySelector(".ostore"); if(!meta) return;
      var nm=meta.childNodes[0]?String(meta.childNodes[0].textContent).trim():"";
      if(nm) _need[nm]=1;
    });
    var _want=Object.keys(_need).map(function(nm){
      var st=stores().filter(function(x){return x.name===nm;})[0];
      if(!st||!st._file) return Promise.resolve();
      return fetch(st._file+"?v="+encodeURIComponent(BUILD)+"&t="+Date.now(),{cache:"no-store"})
        .then(function(r){ return r.ok?r.json():null; })
        .then(function(sd){ if(sd){ st.offers=sd.offers||sd.items||[]; st._full=true; } })
        .catch(function(){});
    });
    Promise.all(_want)
      .then(function(){
        var d={stores:stores()};
        var fresh={};
        (d.stores||[]).forEach(function(st){
          if(st.name==="طلبات") return;
          (st.offers||[]).forEach(function(o){ if(!o.ref) fresh[st.name+"||"+o.item]=o; });
        });
        var names=Object.keys(bars), i=0;
        function step(){
          if(i>=names.length){ finish(); return; }
          var nm=names[i++];
          var b=bars[nm];
          b.fill.style.width="100%"; b.pc.textContent="١٠٠٪";
          var newest=null;
          (d.stores||[]).forEach(function(st){ if(st.name!==nm) return; (st.offers||[]).forEach(function(o){ if(o.seen && (!newest||Date.parse(o.seen)>Date.parse(newest))) newest=o.seen; }); });
          if(nm==="كارفور" && newest && (Date.now()-Date.parse(newest))>8*3600000){
            b.pc.textContent="مقفول"; b.pc.style.color="#b45309";
            b.row.appendChild(el("span","progerr","آخر قراءة "+clockOf(newest)));
          }
          setTimeout(step,220);
        }
        var rows=Array.from(document.querySelectorAll("#offers .offerrow"));
        var changed=0, total=0;
        rows.forEach(function(row){
          var tEl=row.querySelector(".ititle"); if(!tEl) return;
          var nm=tEl.textContent.trim();
          var meta=row.querySelector(".ostore"); if(!meta) return;
          var stName=meta.childNodes[0]?String(meta.childNodes[0].textContent).trim():"";
          var f=fresh[stName+"||"+nm]; if(!f) return;
          total++;
          var pr=row.querySelector(".pr"); if(!pr) return;
          var shown=row.getAttribute("data-price");
          if(shown===null){ row.setAttribute("data-price",String(f.price)); return; }
          if(Math.abs(Number(shown)-Number(f.price))>0.001){
            changed++;
            pr.innerHTML="";
            var oldEl=el("span","old",fmtMoney(Number(shown))); pr.appendChild(oldEl);
            pr.appendChild(document.createTextNode(" "));
            pr.appendChild(el("b",null,fmtMoney(f.price)));
            var arrow=el("span","disc",(f.price>Number(shown))?"\u2191":"\u2193");
            pr.appendChild(arrow);
            row.setAttribute("data-price",String(f.price));
            row.style.background="#fffbeb";
          }
        });
        out.hidden=false;
        out.textContent="اتحدّث "+ar(total)+" سعر · اتغير "+ar(changed)+" · "+clockNow();
        prog.hidden=true;
        arabizeBody();
      })
      .catch(function(e){ prog.hidden=true; out.hidden=false; out.textContent="مش قادرين نقرأ الأسعار دلوقتي — جرّب تاني."; });
  }
  function clockOf(iso){
    var t=String(iso||""); if(t.length<16) return "—";
    return ar(parseInt(t.slice(11,13),10)%12||12)+":"+ar(t.slice(14,16));
  }
  function filterOffers(opt){
    opt=opt||{};
    var cat=(opt.cat!==undefined?opt.cat:state.cat)||"all";
    var store=(opt.store!==undefined?opt.store:state.store)||"all";
    var q=norm(opt.q!==undefined?opt.q:state.qo);
    var sort=opt.sort||state.osort||"disc";
    var list=allOffers(true).filter(function(o){ return store==="all" ? !o.ref : (o.store===store); });
    if(cat!=="all") list=list.filter(function(o){ return o.category===cat; });
    if(q) list=list.filter(function(o){ return hit(o.item,q)||hit(o.store,q); });
    var pmin=(opt.pmin!==undefined?opt.pmin:state.pmin), pmax=(opt.pmax!==undefined?opt.pmax:state.pmax);
    if(pmin!==null && pmin!==undefined && pmin!=="") list=list.filter(function(o){ return (o.price||0)>=Number(pmin); });
    if(pmax!==null && pmax!==undefined && pmax!=="") list=list.filter(function(o){ return (o.price||0)<=Number(pmax); });
    var days=(opt.sinceDays!==undefined?opt.sinceDays:state.sinceDays)||0;
    if(days>0){
      var cut=Date.now()-days*86400000;
      list=list.filter(function(o){ return o.seen && Date.parse(o.seen)>=cut; });
    }
    var dmin=state.discMin||0;
    if(dmin>0) list=list.filter(function(o){ return (o.disc||0)>=dmin; });
    if(typeof FXOFF!=="undefined" && FXOFF.anySmart()){ list=list.filter(FXOFF.passSmart); }
    var ts=function(o){ return o.seen?Date.parse(o.seen):0; };
    list.sort(byCompleteness);
    list.sort(function(a,b){
      if(sort==="price-asc"||sort==="price") return (a.price||1e12)-(b.price||1e12);
      if(sort==="price-desc") return (b.price||0)-(a.price||0);
      if(sort==="new") return ts(b)-ts(a);
      if(sort==="old") return ts(a)-ts(b);
      return (b.disc||0)-(a.disc||0);
    });
    return list;
  }
  function renderDiscChips(){
    var host=$("discChips"); if(!host) return;
    host.innerHTML="";
    var all=allOffers(true).filter(function(o){return !o.ref;});
    updateTabCounts();
    var defs=[{k:0,l:"كل العروض"},{k:10,l:"خصم ١٠٪+"},{k:25,l:"خصم ٢٥٪+"},{k:50,l:"خصم ٥٠٪+"}];
    defs.forEach(function(d){
      var n=d.k===0?all.length:all.filter(function(o){return (o.disc||0)>=d.k;}).length;
      var b=el("button","chip"+((state.discMin||0)===d.k?" active":""),d.l+fmt(n));
      b.type="button"; b.onclick=function(){ state.discMin=d.k; renderDiscChips(); renderOffers(); };
      host.appendChild(b);
    });
  }
  /* 2026-12-28: الإخفاء بـdisplay:none مش بيمنع تحميل الصور — البانل المخفي مايترسمش خالص */
  function panelIsVisible(id){
    try{ var p=document.getElementById(id); if(!p||p.hidden) return false;
      var r=p.getBoundingClientRect(); return r.height>0; }catch(e){ return false; }
  }
  var __lastOffSig=null;
  /* الفلاتر اللي filterOffers() بتقراها فعليًا — مصدر واحد للبصمة وللفلترة.
     أي فلتر جديد يتضاف هنا، مش لازم حد يفتكر يحدّث البصمة بإيده. */
  var OFF_FILTER_KEYS=["tab","store","cat","qo","sort","osort","pmin","pmax","sinceDays","discMin","pchOnly","offAll"];
  function offersSig(){
    try{
      var st=(typeof stores==="function"?stores():[])||[];
      var n=0; for(var i=0;i<st.length;i++){ n+=((st[i].offers||[]).length); }
      var parts=OFF_FILTER_KEYS.map(function(k){ var v=state[k]; return (v===undefined||v===null)?"~":String(v); });
      /* فلاتر FXOFF الذكية: بنسجّل المفاتيح الشغالة نفسها، مش «فيه فلتر ولا لأ» — عشان التبديل
         بين فلترين ذكيين ما يبقاش نفس البصمة */
      var sm=""; try{ if(state.offSmart) sm=Object.keys(state.offSmart).filter(function(k){return state.offSmart[k];}).sort().join(","); }catch(e){}
      parts.push("sm:"+sm);
      parts.push(st.length,n);
      return parts.join("|");
    }catch(e){ return "x"+Date.now(); }
  }
  function renderOffers(){
    /* 2026-12-28: البحث كان بيدوّر في الـ٦٠٧ المحمّلين بس (٣ نتايج لـ«قهوة» من ١٠٠ في الفهرس).
       أي بحث = العرض الكامل (٣٨٨٧٦ صف)، والباقي يفضل جوه «شوف كل العروض» */
    try{ if(norm(state.qo||"").length) state.offAll=true; }catch(e){}
    /* 2026-12-28: الرسم المتكرر كان بيعيد بناء الكروت وصورها ٣ مرات (١٥٢→١٨٨ صورة و٢٫٥→٣ ميجا) */
    try{ if(!window.__topDone && !state.offAll) return; }catch(e){}
    try{ if(!panelIsVisible("panel-offers") && !state.offAll){ window.__offersDirty=true; return; } }catch(e){}
    var _sig=offersSig();
    if(_sig===__lastOffSig && document.querySelector("#panel-offers .card")) return;
    __lastOffSig=_sig;
    renderOffersCore();
    /* 2026-12-28: صور العروض lazy — كانت ٢.٤ ميجا بتنزل وإحنا على تاب الشقق */
    try{ var _im=document.querySelectorAll('#panel-offers img'); for(var _i=0;_i<_im.length;_i++){ var _x=_im[_i]; if(_x.loading!=='lazy') _x.loading='lazy'; if(!_x.getAttribute('decoding')) _x.decoding='async'; } }catch(e){}
    try{ if(typeof FXOFF!=="undefined" && state.tab==="offers") FXOFF.afterRender(); }catch(e){ console.error("fxoff",e); }
  }
  var ALLP={rows:null,shown:120};
  function renderAllOffers(){
    var box=$("offers"); if(!box) return;
    box.innerHTML="";
    var head=el("article","card"); head.style.gridColumn="1/-1";
    head.appendChild(el("div","ititle","كل العروض"));
    var cnt=el("div","posted","بيتحمّل فهرس العروض…"); head.appendChild(cnt);
    var back=el("button","go","رجوع للمتاجر"); back.type="button";
    back.onclick=function(){ state.offAll=false; renderOffers(); };
    head.appendChild(back);
    box.appendChild(head);
    var list=el("div"); list.style.gridColumn="1/-1"; box.appendChild(list);
    function paintAll(){
      var rows=ALLP.rows||[];
      /* 2026-12-28: البحث كان مالوش أي تأثير في «شوف كل العروض» — بنفلتر بنفس منطق العرض العادي */
      var _qn=norm(state.qo);
      if(_qn){ rows=rows.filter(function(r){ try{
        return hit(r[0],_qn) || hit(String(r[1]||""),_qn) || hit(String(r[2]||""),_qn) || hit(String(r[6]||""),_qn);
      }catch(e){ return true; } }); }
      /* الشيب بيفلتر على الكتالوج الكامل (٨٨٦ ٣٨) مش على الـ٦٠٧ المحمّلين */
      /* رجعنا لنطاق 0206: الفلتر على المحمّل مش على الكتالوج (الكتالوج كان بيزوّد ٢٧ مكرر) */
      if(state.pchOnly){
        try{
          var _seen={}, _out=[];
          rows.forEach(function(r){
            if(!pchLookup(r[1], r[0])) return;
            var k=norm(r[0]);
            if(_seen[k]) return;              /* نفس المنتج بمفتاحين = صف مكرر */
            _seen[k]=1; _out.push(r);
          });
          rows=_out;
        }catch(e){}
      }
      list.innerHTML="";
      rows.slice(0,ALLP.shown).forEach(function(r){ try{ list.appendChild(offerRow({store:r[1],item:r[0],category:r[2],price:r[3],old:r[4],url:r[5]||"",size:r[6]||"",unv:r[7]===1,priceUnconfirmedSince:r[8]||null,priceNote:r[9]||null},true)); }catch(e){} });
      var oc=$("offersCount"); if(oc){ oc.hidden=false; var _oN=(typeof COUNTS.offers==="number"?COUNTS.offers:rows.length); oc.textContent=(window.__isEn()?("Showing "+fmt(Math.min(ALLP.shown,rows.length))+" of "+fmt(rows.length)+" results"):("بتشوف "+fmt(Math.min(ALLP.shown,rows.length))+" من "+fmt(rows.length)+" نتيجة"));try{ var _vr=(window.__OFFERS_VERIFIED||null); if(_vr){ var _sp=document.createElement("span"); _sp.style.cssText="display:block;font-weight:700;font-size:.8rem;color:var(--muted);margin-top:2px"; _sp.textContent=(window.__isEn()?(_vr.rows+" price offers from "+_vr.stores+" stores"):(fmt(_vr.rows)+" عرض سعر من "+fmt(_vr.stores)+" متجر")); oc.appendChild(_sp); } }catch(e){} }
      if(ALLP.shown<rows.length){
        var mb=el("button","go",(window.__isEn()?"Show 500 more (":"شوف ٥٠٠ زيادة (")+fmt(rows.length-ALLP.shown)+(window.__isEn()?")":" فاضل)")); mb.type="button"; mb.style.gridColumn="1/-1";
        mb.onclick=function(){ ALLP.shown+=500; paintAll(); };
        list.appendChild(mb);
      }
      try{ arabizeBody(); }catch(e){}
    }
    if(ALLP.rows){ paintAll(); return; }
    loadSearchIndex(function(){}).then(function(rows){
      ALLP.rows=rows; ALLP.shown=120;
      var storesN={}; rows.forEach(function(r){ storesN[r[1]]=1; });
      var _catN=(typeof COUNTS.offers==="number"?COUNTS.offers:null);
    cnt.textContent=(_catN? (fmt(_catN)+" منتج · "):"")+plNum(rows.length,"عرض","عرضين","عروض","عرض")+" سعر من "+plNum(Object.keys(storesN).length,"متجر","متجرين","متاجر","متجر");
      paintAll();
    }).catch(function(){ cnt.textContent="مش قادرين نحمّل فهرس العروض دلوقتي — جرّب تاني."; });
  }
  function renderOffersCore(){
    if(state.offAll){ renderAllOffers(); return; }
    /* 2026-12-28: أي بحث لازم يعدّي على الفهرس الكامل — مش على الـ٦٠٧ المحمّلين */
    try{ if(norm(state.qo||"").length){ state.offAll=true; renderAllOffers(); return; } }catch(e){}
    var qn=norm(state.qo);
    stampStores();
    if(state.store && state.store!=="all"){ ensureStoreFull(state.store); }
    var box=$("offers");
    var hasRows=stores().some(function(x){ return (x.offers||[]).length; });
    if(!hasRows){
      ["storeChips","catChips","discChips","priceChips","timeChips"].forEach(function(id){
        var h=$(id); if(!h) return;
        h.innerHTML='<div class="fgroup"><span class="flabel">بيتحمّل…</span></div>';
      });
      box.innerHTML='<div class="empty">بيتحمّل العروض… (ده بياخد شوية أول مرة)</div>';
      if(!splitStarted || !offersPromise){
        loadOffersSplit().catch(function(){});
        if(!window.__offersRetry){ window.__offersRetry=setTimeout(function(){ window.__offersRetry=null; try{ if(!stores().some(function(x){ return (x.offers||[]).length; })) renderOffers(); }catch(e){} }, 5000); }
      }
      return;
    }
    if(typeof FXOFF==="undefined"){ renderDiscChips(); renderRangeChips(); }
    box.innerHTML="";
    var newest=null;
    stores().forEach(function(st){ (st.offers||[]).forEach(function(o){ if(o.seen && (!newest || Date.parse(o.seen)>Date.parse(newest))) newest=o.seen; }); });
    var lr=$("lastRound");
    if(!newest) newest=state.data.offers_updated||null;
    if(lr){ var agl=ageText(newest); lr.textContent = agl ? ((window.__isEn()?"Last check: ":"آخر فحص: ")+agl.text) : (window.__isEn()?"Last check: —":"آخر فحص: —"); }
    var q=norm(state.qo);
    if(!state.cat) state.cat="all";
    var list=filterOffers({cat:state.cat, store:state.store, q:state.qo, sort:state.osort});
    if(q){
      renderStores();
      runSearch(q, list);
      $("offersEmpty").hidden=true;
    } else {
      var catSel=(state.cat!=="all");
      var catOk=function(o){ return !catSel || o.category===state.cat; };
      var anyOffFilter=(state.pchOnly || catSel || (state.store&&state.store!=="all") || (state.discMin||0)>0 || (state.pmin!==null&&state.pmin!==undefined&&state.pmin!=="") || (state.pmax!==null&&state.pmax!==undefined&&state.pmax!=="") || (state.sinceDays||0)>0);
      /* شيب «اتغيّر سعره +١٠٪» — من غيره الـ٢٣٦ صف مش واصلين للزائر */
      (function(){
        var host=$("pchChips"); if(!host) return;
        host.innerHTML="";
        var n=0; try{ n=Object.keys(PCH||{}).length; }catch(e){ n=0; }
        if(!n) return;
        var b=el("button","chip"+(state.pchOnly?" active":""),"اتغيّر سعره +١٠٪ ("+fmt(n)+")");
        b.type="button";
        b.onclick=function(){ state.pchOnly=!state.pchOnly; renderOffers(); };
        host.appendChild(b);
      })();
      var offPred=function(o){
        if(state.pchOnly){ try{ if(!pchLookup(o.store,o.item)) return false; }catch(e){} }
        if(!catOk(o)) return false;
        if((state.discMin||0)>0 && (o.disc||0)<state.discMin) return false;
        if(state.pmin!==null&&state.pmin!==undefined&&state.pmin!==""&&(o.price||0)<Number(state.pmin)) return false;
        if(state.pmax!==null&&state.pmax!==undefined&&state.pmax!==""&&(o.price||0)>Number(state.pmax)) return false;
        var dy=(state.sinceDays||0);
        if(dy>0){ var cut=Date.now()-dy*86400000; if(!(o.seen&&Date.parse(o.seen)>=cut)) return false; }
        if(typeof FXOFF!=="undefined" && !FXOFF.passOne(o)) return false;
        return true;
      };
      var catTotal=0;
      var _pchN=0;
      $("offersEmpty").hidden=true;
      var oc0=$("offersCount"); if(oc0) oc0.hidden=true;
      var _pchDone=false;
      stores().forEach(function(st){
        if(state.store!=="all" && st.name!==state.store) return;
        var allMine=(st.offers||[]);
        var mine=allMine.filter(function(o){return !o.ref;}).filter(offPred);
        var refsOnly=allMine.length>0 && allMine.every(function(o){return o.ref;});
        catTotal+=mine.length; if(state.pchOnly) _pchN+=mine.length;
        if(anyOffFilter && !mine.length && !st.placeholder) return;
        var c=el("article","card scard");
        var head=el("div","storehead");
        var nm=el("div","storename");
        var av=el("span","savatar",String(st.name||"?").trim().charAt(0));
        av.style.background=PHC[(String(st.name||"").charCodeAt(0)||0)%PHC.length];
        nm.appendChild(av);
        nm.appendChild(document.createTextNode((st.name||"")+(st.verified?" \u2705":"")));
        head.appendChild(nm);
        var badgeN = refsOnly ? allMine.filter(function(o){return o.ref;}).length : (function(){ var _u={}; mine.forEach(function(o){ _u[norm(o.item||"")]=1; }); return Object.keys(_u).length; })();
        head.appendChild(el("span","badge", st.placeholder ? "قريبًا" : (String(badgeN)+(window.__isEn()?" offers":" عرض"))));
        c.appendChild(head);
        if(refsOnly){
          c.appendChild(el("p","desc","أسعار تطبيق طلبات مش لحظية — اتنقلت لقسم «أسعار مرجعية (مش لحظية)» تحت، ومش داخلة في الأرخص ولا السلة."));
        }
        if(st.placeholder){
          var ph=el("p","desc", st.note || "أسعار طلبات بتتقرأ من التطبيق — بتتجمع دلوقتي");
          ph.style.webkitLineClamp="none"; ph.style.fontWeight="600";
          c.appendChild(ph);
          box.appendChild(c);
          return;
        }
        var offsAll=mine.slice().sort(function(a,b){return (a.price||1e12)-(b.price||1e12);});
        var stats=el("div","meta");
        var nums=offsAll.map(function(o){return o.price;}).filter(function(p){return typeof p==="number" && isFinite(p) && p>0;});
        var cheapest = nums.length ? Math.min.apply(null,nums) : null;
        if(cheapest!==null && state.cat!=="all"){
          var s1=el("span","cheapchip");
          s1.appendChild(document.createTextNode("أرخص في القسم: "));
          s1.appendChild(el("b",null,fmtMoney(cheapest)));
          stats.appendChild(s1);
        }
        var last=mine.map(function(o){return o.seen||"";}).sort().pop();
        if(last){ var s2=el("span"); s2.appendChild(document.createTextNode((window.__isEn()?"Last pull: ":"آخر سحب: ")+String(last).slice(0,10))); stats.appendChild(s2); }
        c.appendChild(stats);
        if(st.note){ var nt=el("p","desc",noteEn(st.note)); nt.style.webkitLineClamp="3"; c.appendChild(nt); }
        var oc=$("offersCount");
        if(oc && qn){ oc.hidden=false; oc.textContent=fmt(mine.length)+" نتيجة لـ«"+String(state.qo).trim()+"»"+(state.store!=="all"?(" في "+state.store):""); }
        else if(oc){ oc.hidden=true; }
        if(state.pchOnly && !_pchDone){
          _pchDone=true;
          var _pcEl=$("pchChips")&&$("pchChips").querySelector(".chip");
          if(_pcEl){ var _txt=(_pcEl.textContent||"").replace(/[（(][^）)]*[）)]/,"("+fmt(_pchN)+")"); _pcEl.textContent=_txt; }
          var _ocEl=$("offersCount");
          if(_ocEl){ _ocEl.hidden=false; _ocEl.textContent=(window.__isEn()?("Showing "+fmt(_pchN)+" items whose price changed"):("بتشوف "+fmt(_pchN)+" صنف اتغيّر سعره")); }
        }
        var shownCount=(state.store!=="all") ? Math.max(24, state.offShow||24) : (anyOffFilter?12:6);
        var offs=mine.slice().sort(byCompleteness).sort(function(a,b){return (b.disc||0)-(a.disc||0);}).slice(0,shownCount);
        var moreN=Math.max(0, mine.length-shownCount);
        var _grp={}, _ord=[];
        offs.forEach(function(o){ var _k=norm(o.item||""); if(!_grp[_k]){ _grp[_k]={first:o,n:0}; _ord.push(_k); } _grp[_k].n++; });
        _ord.forEach(function(_k){
          var _g=_grp[_k]; var _row=offerRow(_g.first,false);
          if(_g.n>1){ try{ var _ti=_row.querySelector(".ititle"); if(_ti){ var _gb=el("span","badge", (window.__isEn()?(_g.n+" sizes"):(_g.n+" أحجام"))); _gb.style.marginInlineStart="6px"; _ti.appendChild(_gb); } }catch(e){} }
          c.appendChild(_row);
        });
        var foot=el("div","foot");
        if(moreN>0 && state.store==="all"){
          var mb=el("button","go",(window.__isEn()?"More (":"المزيد (")+fmt(moreN)+")");
          mb.type="button";
          mb.onclick=function(){ state.offShow=(state.offShow||24)+60; renderOffers(); };
          foot.appendChild(mb);
        } else if(moreN>0){
          var mb2=el("button","go",(window.__isEn()?"Show more (+":"شوف المزيد (+")+fmt(Math.min(60,moreN))+")");
          mb2.type="button";
          mb2.onclick=function(){ state.offShow=(state.offShow||24)+60; renderOffers(); };
          foot.appendChild(mb2);
        }
        if(st.url){ var a=el("a","go","المتجر ↗"); a.href=st.url; a.target="_blank"; a.rel="noopener nofollow"; foot.appendChild(a); }
        c.appendChild(foot);
        box.appendChild(c);
      });
      var refs=[];
      stores().forEach(function(st){ (st.offers||[]).forEach(function(o){ if(o.ref) refs.push(o); }); });
      if(refs.length && (state.store==="all" || state.store==="طلبات")){
        refs.sort(function(a,b){ return Date.parse(b.seen||0)-Date.parse(a.seen||0); });
        var rc=el("article","card refcard");
        rc.style.gridColumn="1/-1";
        var rh=el("div","storehead");
        rh.appendChild(el("div","storename","طلبات — أسعار مرجعية (مش لحظية)"));
        rh.appendChild(el("span","badge ref",fmt(refs.length)+" صف"));
        rc.appendChild(rh);
        var rn=el("p","desc","دي أسعار من تطبيق طلبات اتشافتها في التاريخ المكتوب على كل صف — مش لحظية، ومش داخلة في «الأرخص» ولا السلة ولا المقارنة.");
        rn.style.webkitLineClamp="4"; rc.appendChild(rn);
        var rlist=refs.filter(catOk);
        var per=24, pages=Math.max(1,Math.ceil(rlist.length/per));
        if(state.refPage>=pages) state.refPage=0;
        var from=state.refPage*per;
        rlist.slice(from,from+per).forEach(function(o){ rc.appendChild(offerRow(o,true)); });
        if(pages>1){
          var pg=el("div","refpager");
          var prev=el("button","pbtn","السابق"); prev.type="button"; prev.disabled=(state.refPage===0);
          prev.onclick=function(){ state.refPage=Math.max(0,state.refPage-1); renderOffers(); var x=document.querySelector(".refcard"); if(x) x.scrollIntoView({block:"start"}); };
          var nxt=el("button","pbtn","التالي"); nxt.type="button"; nxt.disabled=(state.refPage>=pages-1);
          nxt.onclick=function(){ state.refPage=Math.min(pages-1,state.refPage+1); renderOffers(); var x=document.querySelector(".refcard"); if(x) x.scrollIntoView({block:"start"}); };
          pg.appendChild(prev);
          pg.appendChild(el("span","pinfo","صفحة "+ar(state.refPage+1)+" من "+ar(pages)+" · "+ar(rlist.length)+" صف"));
          pg.appendChild(nxt);
          rc.appendChild(pg);
        }
        box.appendChild(rc);
      }
      var allc=el("article","card"); allc.style.gridColumn="1/-1";
      allc.appendChild(el("div","ititle","كل العروض"));
      allc.appendChild(el("div","posted","التاب بيرسم كل متجر لوحده. لو عايز تشوف كل الأصناف ورا بعض بالترتيب:"));
      var ab=el("button","go","شوف كل العروض"); ab.type="button";
      ab.onclick=function(){ state.offAll=true; renderOffers(); };
      allc.appendChild(ab);
      box.appendChild(allc);
      var drawnN=box.querySelectorAll(".offerrow").length;
      $("offersEmpty").hidden=catTotal>0;
      var oc2=$("offersCount");
      if(oc2){
        if(anyOffFilter){
          oc2.hidden=false;
          oc2.textContent = window.__isEn()? (fmt(catTotal)+" offers"+(state.store&&state.store!=="all"?(" at "+state.store):" matching the filter")+(drawnN<catTotal?(" · showing "+fmt(drawnN)):"")) : (fmt(catTotal)+" عرض"+(state.store&&state.store!=="all"?(" في "+state.store):" مطابق للفلتر")+(drawnN<catTotal?(" · بتشوف "+fmt(drawnN)):""));
        } else {
          oc2.hidden=false;
          oc2.textContent = window.__isEn()? ("Loading "+fmt(catTotal)+" of "+fmt((typeof COUNTS.offers==="number"?COUNTS.offers:catTotal))+(drawnN<catTotal?(" · showing "+fmt(drawnN)+" — pick a store or filter"):"")) : ("بتحمّل "+fmt(catTotal)+" من "+fmt((typeof COUNTS.offers==="number"?COUNTS.offers:catTotal))+(drawnN<catTotal?(" · بتشوف "+fmt(drawnN)+" — اختار متجر أو فلتر"):""));
        }
        try{ var _vr=window.__OFFERS_VERIFIED; if(_vr){ var _sp=document.createElement("span");
          _sp.style.cssText="display:block;font-weight:700;font-size:.8rem;color:var(--muted);margin-top:2px";
          _sp.textContent=fmt(_vr.rows)+" عرض سعر من "+fmt(_vr.stores)+" متجر";
          oc2.appendChild(_sp); } }catch(e){}

      }
    }
    if(typeof refreshClearButtons==="function") refreshClearButtons();
  }

  function clockNow(){
    var d=new Date();
    return d.toLocaleTimeString("en-GB",{timeZone:"Africa/Cairo",hour:"2-digit",minute:"2-digit",second:"2-digit"});
  }
  var lastSig=null;
  function setStamp(){
    var d=state.data||{};
    var parts=[];
    if(d.apartments_updated) parts.push("الشقق: "+dateLabel(d.apartments_updated));
    if(d.jobs_updated) parts.push("الوظايف: "+dateLabel(d.jobs_updated));
    var txt="آخر تحديث للبيانات — "+(parts.join(" · ")||"—");
    var shortTxt=(window.__isEn()?"Data last updated: ":"آخر تحديث للبيانات: ")+(d.apartments_updated?dateLabel(d.apartments_updated):"—");
    var st=$("stamp"); st.textContent=shortTxt; st.title=txt;
    var fs=$("footStamp"); if(fs){ fs.textContent=txt; }
  }
  function setChecked(ok, changed){
    var t=clockNow();
    var el2=$("checked");
    if(!ok){ el2.textContent="فشل — بيحاول تاني"; el2.style.background="rgba(220,38,38,.5)"; return; }
    el2.textContent = (window.__isEn()?"Updated · ":"تم التحديث · ")+"⁦"+t+"⁩"+(changed?"":(window.__isEn()?" · nothing new":" · مفيش جديد"));
    el2.style.background="rgba(255,255,255,.16)";
  }
  function renderResults(){
    var host=$("aptResults");
    if(host){ host.innerHTML=""; host.hidden=true; }
    return Promise.resolve();
    /* legacy results panel removed by request */
    if(!host) return Promise.resolve();
    return fetch("results/apartments.json?v="+encodeURIComponent(BUILD)+"&t="+Date.now(),{cache:"no-store"})
      .then(function(r){ if(!r.ok) throw 0; return r.json(); })
      .then(function(j){
        host.innerHTML="";
        if(!j || !j.count || !(j.items||[]).length){ host.hidden=true; return; }
        host.hidden=false;
        var head=el("div","storehead");
        head.appendChild(el("div","storename","نتايج طلبك: "+(j.scope||"")));
        head.appendChild(el("span","badge",fmt(j.count)+" إعلان"));
        host.appendChild(head);
        var BODY=el("div","resbody"); BODY.hidden=true;
        var rbtn=el("button","pbtn","اعرض التفاصيل ▾"); rbtn.type="button";
        rbtn.onclick=function(){ BODY.hidden=!BODY.hidden; rbtn.textContent=BODY.hidden?"اعرض التفاصيل ▾":"اقفل التفاصيل ▴"; };
        host.appendChild(rbtn); host.appendChild(BODY);
        BODY.appendChild(el("p","desc","اتأكدنا منه: "+seenLabel(j.updated_at)+" · مرتب من الأرخص"));
        if(j.status){ BODY.appendChild(el("p","desc",j.status)); }
        (j.items||[]).slice(0,24).forEach(function(it){
          var row=el("div","resrow");
          var imgsList=(it.images&&it.images.length)?it.images:(it.img?[it.img]:[]);
          if(imgsList.length){
            var gal=el("div","resgal");
            imgsList.forEach(function(src,idx){
              var im2=document.createElement("img");
              im2.src=absUrl(src); im2.alt=""; im2.loading=(idx===0?"eager":"lazy"); im2.decoding="async";
              im2.onerror=function(){ this.style.display="none"; };
              gal.appendChild(im2);
            });
            row.appendChild(gal);
            if(imgsList.length>1){
              var cnt=el("div","resgalcnt",ar(1)+" من "+ar(imgsList.length));
              row.appendChild(cnt);
              gal.addEventListener("scroll",function(){
                var i=Math.round(gal.scrollLeft/Math.max(1,gal.clientWidth))+1;
                cnt.textContent=ar(Math.min(imgsList.length,Math.max(1,i)))+" من "+ar(imgsList.length);
              },{passive:true});
            }
          }
          var top=el("div","restop");
          var ttl=el("div","ititle",fixName(it.title||"شقة")); ttl.setAttribute("dir","auto"); top.appendChild(ttl);
          var pr=el("div","resprice",""); pr.setAttribute("data-num","1"); pr.setAttribute("dir","rtl");
          pr.appendChild(document.createTextNode(fmtMoney(it.price)));
          pr.setAttribute("title",String(it.price)+" ج.م");
          top.appendChild(pr);
          row.appendChild(top);
          var meta=el("div","ostore",(it.area||"")+(it.size?(" · "+it.size+" م٢"):"")+(it.source?(" · "+it.source):"")+(it.read_at?(" · أُعلن: "+postedLabel(it.read_at)):" · تاريخ الإعلان مش متاح"));
          row.appendChild(meta);
          var fl2=fxLine(it.price); if(fl2){ var fe2=el("div","fxline",fl2); row.appendChild(fe2); }
          if(it.desc){
            var dsc2=el("p","desc",it.desc);
            dsc2.style.cssText="margin:6px 0 0;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;line-height:1.7;font-size:.85rem;color:#475569";
            row.appendChild(dsc2);
            if(String(it.desc).length>140){
              var dmb=el("button","more","التفاصيل");
              dmb.type="button";
              dmb.onclick=function(){ var open=dsc2.style.webkitLineClamp==="unset"; dsc2.style.webkitLineClamp=open?"3":"unset"; dmb.textContent=open?"التفاصيل":"أقل"; };
              row.appendChild(dmb);
            }
          }
          if(it.read_at){ var rl2=el("div","posted","نازل "+postedLabel(it.read_at)); row.appendChild(rl2); }
          var acts=el("div","resacts");
          if(it.url){ var a=el("a","go","الإعلان ↗"); a.href=it.url; a.target="_blank"; a.rel="noopener nofollow"; acts.appendChild(a); }
          else acts.appendChild(el("span","badge","مفيش لينك"));
          row.appendChild(acts);
          BODY.appendChild(row);
        });
        arabize(host);
      })
      .catch(function(){ host.hidden=true; });
  }
  var CROSS=null, CURR=null, GOLD=null, JEWEL=null;
  var DATA_BASE="";
  window.__FETCHN=0;
  (function(){ var _f=window.fetch;
    window.fetch=function(u,o){
      try{ if(DATA_BASE && typeof u==="string" && !/^(https?:)?\/\//.test(u) && u.indexOf("../")!==0 && u.charAt(0)!=="/"){ u=DATA_BASE+u; } }catch(e){}
      var _isJson=false;
      try{ _isJson = typeof u==="string" && /\.json(\?|$)/.test(u); }catch(e){}
      if(_isJson) window.__FETCHN++;
      var _pr=_f.call(window,u,o);
      if(_isJson){ var _done=function(){ window.__FETCHN=Math.max(0,window.__FETCHN-1); }; _pr.then(_done,_done); }
      return _pr;
    };
  })();
  /* نص «مفيش نتايج» مايظهرش قبل ما التحميل يخلص */
  window.__loadingText=function(msg){ return (window.__FETCHN>0) ? (window.__isEn()?"Loading…":"بيحمّل…") : msg; };
  var JSONCACHE={};
  /* نفس الملف بيتطلب أكتر من مرة في الفتحة — بنشارك الطلب الواحد ونكاشه بالـbuild */
  function loadJson(f,tryN){
    tryN=tryN||0;
    if(tryN===0 && JSONCACHE[f]) return JSONCACHE[f];
    var pr=fetch(f+"?v="+encodeURIComponent(BUILD),{cache:"default"}).then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); })
      .catch(function(e){
        var _m=String((e&&e.message)||"");
        if(_m.indexOf("already read")>=0){
          delete JSONCACHE[f];
          return fetch(f+"?v="+encodeURIComponent(BUILD)+"&t="+Date.now(),{cache:"no-store"}).then(function(r2){ if(!r2.ok) throw new Error("HTTP "+r2.status); return r2.json(); });
        }
        if(tryN<2){ return new Promise(function(res){ setTimeout(res,900); }).then(function(){ return loadJson(f,tryN+1); }); }
        throw e;
      });
    if(tryN===0){ JSONCACHE[f]=pr; pr.catch(function(){ delete JSONCACHE[f]; });
      try{ window.__LQ_JSON=window.__LQ_JSON||{}; window.__LQ_JSON[f]=pr; pr.catch(function(){ try{ delete window.__LQ_JSON[f]; }catch(e){} }); }catch(e){} }
    return pr;
  }
  function metaLine(elId, asOf, src, url, readAt){
    var e=$(elId); if(!e) return;
    e.textContent="";
    e.appendChild(document.createTextNode((window.__isEn()?"Last updated: ":"آخر تحديث: ")+seenLabel(asOf)));
    if(src){
      e.appendChild(document.createTextNode((window.__isEn&&window.__isEn())?" · Source: ":" · المصدر: "));
      if(url && String(url).indexOf("http")===0){
        var a=document.createElement("a"); a.href=url; a.target="_blank"; a.rel="noopener nofollow"; a.textContent=srcAr(src);
        a.style.cssText="color:var(--brand);font-weight:800;text-decoration:underline";
        e.appendChild(a);
      } else { e.appendChild(document.createTextNode(srcAr(src))); }
    }
    /* باتش ٥: «مقروء» تظهر بس لو وقتها مختلف عن «آخر تحديث» */
    var _upd=seenLabel(asOf), _read=seenLabel(readAt||asOf);
    if(_read && _read!==_upd){ var t=document.createElement("span"); t.textContent=" · مقروء "+_read; t.style.cssText="opacity:.75"; e.appendChild(t); }
  }
  function renderFxHist(){
    var host=$("fxHist"); if(!host) return;
    loadJson("fx-history.json").then(function(h){
      renderHistory(host,{hist:(h&&h.readings)||[],pick:"usd_egp",label:"تغيّر الدولار (جنيه لكل دولار)",range:window.__fxRange||"24h"});
    }).catch(function(){ renderHistory(host,{hist:[],pick:"usd_egp",label:"تغير الدولار"}); });
  }
  var FXF={src:"all",sort:"default"};
  var FX_SIDE=(function(){ try{ return localStorage.getItem("aq_fx_side")==="buy"?"buy":"sell"; }catch(e){ return "sell"; } })();
  /* آخر قراءة ناجحة للعملات بتتحفظ محليًا: لو المصدر وقع، الجدول يفضل معروض بعمره بدل ما يختفي */
  function loadJsonCached(name){
    return loadJson(name).then(function(v){
      try{ localStorage.setItem("aqfx_"+name, JSON.stringify({t:Date.now(), v:v})); }catch(e){}
      return v;
    }).catch(function(e){
      try{ var c=JSON.parse(localStorage.getItem("aqfx_"+name)||"null"); if(c && c.v) return c.v; }catch(_){}
      throw e;
    });
  }
  function renderFx(){
    var box=$("fxBody"), chips=$("fxChips"); if(!box) return;
    Promise.all([loadJsonCached("currencies.json"), loadJsonCached("fx.json").catch(function(){ return null; })]).then(function(arr){
      var j=arr[0], fj=arr[1]||{};
      CURR=j;
      setTimeout(renderFxHist,0);
      var eurR=(fj.rates&&fj.rates.eur&&typeof fj.rates.eur.buy==="number")?fj.rates.eur:null;
      var all=[];
      Object.keys(j.rates).forEach(function(k){
        var r=j.rates[k];
        var isBank=!!(r.bank||(k==="EUR"&&eurR));
        var _fr=(fj.rates&&(fj.rates[k]||fj.rates[String(k).toLowerCase()]||fj.rates[String(k).toUpperCase()]))||null;
        var _buy=(_fr&&typeof _fr.buy==="number")?_fr.buy:null, _sell=(_fr&&typeof _fr.sell==="number")?_fr.sell:null;
        all.push({code:k,name:r.name,egp:r.egp_per,perEgp:r.per_egp,bank:isBank,buy:_buy,sell:_sell,eur:(k==="EUR"&&eurR)?eurR:null});
      });
      var groups=[{k:"src",label:"المصدر",get:function(c){return c.bank?"bank":"market";},map:{bank:"البنك المركزي",market:"سعر السوق"}}];
      var cur=all.filter(function(c){ return FXF.src==="all" || (c.bank?"bank":"market")===FXF.src; });
      if(FXF.sort==="price-asc") cur.sort(function(a,b){ return (a.egp||0)-(b.egp||0); });
      else if(FXF.sort==="price-desc") cur.sort(function(a,b){ return (b.egp||0)-(a.egp||0); });
      else if(FXF.sort==="name") cur.sort(function(a,b){ return String(a.name||"").localeCompare(String(b.name||""),"ar"); });
      if(chips){
        chips.innerHTML="";
        chips.style.cssText="display:flex;flex-direction:column;gap:2px;width:100%;max-width:100%;min-width:0";
        var fc=initFacet(all,groups,FXF);
        groups.forEach(function(g){
          var vals=fc[g.k]||{__all:0};
          var keys=Object.keys(vals).filter(function(k){return k!=="__all";}).sort(function(a,b){ return (vals[b]||0)-(vals[a]||0); });
          if(keys.length<2) return;
          var row=el("div","fgroup");
          row.style.cssText="width:100%;max-width:100%;box-sizing:border-box;flex-wrap:wrap;overflow:visible;gap:5px;margin:0";
          var ac=el("button","chip"+(FXF[g.k]==="all"?" active":""),"الكل"); ac.type="button";
          ac.style.cssText="font-size:12px;padding:4px 7px;min-height:44px";
          ac.appendChild(el("span","cnt",String(vals.__all||0)));
          ac.onclick=function(){ FXF[g.k]="all"; renderFx(); }; row.appendChild(ac);
          keys.forEach(function(v){
            var n=vals[v]||0;
            var b=el("button","chip"+(FXF[g.k]===v?" active":""),_ml(g,v)); b.type="button";
            b.style.cssText="font-size:12px;padding:4px 7px;min-height:44px";
            b.appendChild(el("span","cnt",String(n)));
            if(!n && FXF[g.k]!==v){ b.disabled=true; b.style.opacity=".45"; }
            else b.onclick=function(){ FXF[g.k]=v; renderFx(); };
            row.appendChild(b);
          });
          chips.appendChild(row);
        });
      }
      box.innerHTML="";
      cur.forEach(function(c2){
        var k=c2.code, r=j.rates[k];
        var c=el("article","card");
        var h=el("div","cmprowh"); h.appendChild(el("div",null,r.name)); var _cd=el("span","fxcode",k); h.appendChild(_cd);
        h.appendChild(el("span","badge",c2.bank?"البنك المركزي":"سعر السوق"));
        c.appendChild(h);
        if(c2.eur){
          c.appendChild(el("div","price","شراء "+fmtMoney(c2.eur.buy)));
          c.appendChild(el("div","price","بيع "+fmtMoney(c2.eur.sell)));
          var noteSrc="مصدر اليورو: البنك المركزي عبر sarflive";
          var ns=el("div","posted",noteSrc); ns.style.cssText="font-size:12px;color:#8a6d3b";
          if(fj.eur_source && String(fj.eur_source).indexOf("http")===0){
            var la=document.createElement("a"); la.href=fj.eur_source; la.target="_blank"; la.rel="noopener noreferrer"; la.textContent=" (المصدر)";
            la.style.cssText="color:var(--brand);font-weight:800;text-decoration:underline"; ns.appendChild(la);
          }
          c.appendChild(ns);
        } else {
          var _side=(FX_SIDE==="buy")?c2.buy:c2.sell;
          var _hasSide=(_side!=null&&isFinite(_side));
          var _v=_hasSide?_side:r.egp_per;
          var _pe=(_v&&_v>0)?(1/_v):r.per_egp;
          c.appendChild(el("div","price",fmtMoney(_v)+" لكل ١ "+k));
          var _lab=_hasSide?((FX_SIDE==="buy")?"سعر الشراء (آي صاغة)":"سعر البيع (آي صاغة)"):"سعر السوق (مفيش شراء/بيع منشور للعملة دي)";
          /* D03: عملة قيمتها أقل من ٠٫١ جنيه — الاتجاه المعكوس بس، ممنوع تقريب يطلّع رقم غلط */
          if(_pe && _pe<0.1) c.appendChild(el("div","fxline",_lab+" · ١ "+k+" = "+fmtN(Math.round((1/_pe)*100)/100)+" ج.م"));
          else c.appendChild(el("div","fxline",_lab+" · ١ جنيه = "+fxAmt(_pe)+" "+k));
        }
        try{
          var _r=j.rates[k]||{};
          if(_r.source_url){
            var sl=el("div","posted","المصدر: ");
            sl.style.cssText="font-size:12px;color:var(--muted);margin-top:2px";
            var sa=document.createElement("a"); sa.href=_r.source_url; sa.target="_blank"; sa.rel="noopener nofollow";
            sa.textContent=_r.source_name||"المصدر"; sa.style.cssText="color:var(--brand);font-weight:800;text-decoration:underline";
            sl.appendChild(sa);
            if(_r.read_at) sl.appendChild(document.createTextNode(" · قراءة "+seenLabel(_r.read_at)));
            c.appendChild(sl);
          }
          if(_r.read_at){ var _age=Date.now()-Date.parse(_r.read_at); if(isFinite(_age)&&_age>3600000){ var wd=el("div",null,"القراءة دي أقدم من ساعة — اتأكد قبل ما تعتمد عليها"); wd.style.cssText="font-size:12px;font-weight:800;color:#92400e;background:#fef3c7;border-radius:8px;padding:4px 7px;margin-top:4px"; c.appendChild(wd); } }
        }catch(e){}
        box.appendChild(c);
      });
      var gc=$("fxCount");
      if(gc){
        gc.innerHTML="";
        gc.style.cssText="display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:flex-start;margin:4px 0 0";
        var _withSide=all.filter(function(x){ return x.buy!=null&&x.sell!=null; }).length;
        gc.appendChild(el("span",null,(window.__isEn&&window.__isEn())?(fmt(cur.length)+" of "+fmt(all.length)+" currencies"+(cur.length<all.length?" · matches filter":"")+" · buy/sell published for "+fmt(_withSide)):(fmt(cur.length)+" من "+plNum(all.length,"عملة","عملتين","عملات","عملة")+(cur.length<all.length?" · مطابق للفلتر":"")+" · بيع/شراء منشور لـ"+fmt(_withSide))));
        [["sell",(window.__isEn&&window.__isEn())?"Sell":"بيع"],["buy",(window.__isEn&&window.__isEn())?"Buy":"شراء"]].forEach(function(sd){ var b=document.createElement("button"); b.type="button";
          b.className="chip"+(FX_SIDE===sd[0]?" active":""); b.textContent=sd[1];
          b.onclick=function(){ FX_SIDE=sd[0]; try{ localStorage.setItem("aq_fx_side",sd[0]); }catch(e){} renderFx(); };
          gc.appendChild(b); });
        var sel=document.createElement("select"); sel.id="fxSort"; sel.setAttribute("aria-label","ترتيب العملات");
        sel.style.cssText="font-family:inherit;font-size:.78rem;padding:5px 8px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);min-height:34px;margin-inline-start:auto";
        [{k:"default",l:"الترتيب: الافتراضي",e:"Sort: Default"},{k:"price-desc",l:"الأغلى (جنيه/وحدة)",e:"Highest (EGP/unit)"},{k:"price-asc",l:"الأرخص (جنيه/وحدة)",e:"Lowest (EGP/unit)"},{k:"name",l:"أبجدي",e:"Alphabetical"}].forEach(function(o){
          var op=document.createElement("option"); op.value=o.k; op.textContent=(window.__isEn&&window.__isEn())?o.e:o.l; if(FXF.sort===o.k) op.selected=true; sel.appendChild(op);
        });
        sel.onchange=function(){ FXF.sort=this.value; renderFx(); };
        gc.appendChild(sel);
      }
      /* اسم المصدر من الفيد نفسه، مش من نص عام: من source_url لكل عملة */
      var _fxLabel=(function(){
        try{
          var hosts={};
          Object.keys((fj&&fj.rates)||{}).forEach(function(k){ var u=fj.rates[k]&&fj.rates[k].source_url; if(u){ try{ hosts[String(new URL(u).hostname).replace(/^www\./,"")]=1; }catch(e){} } });
          var hs=Object.keys(hosts); if(!hs.length) return null;
          var NM={"market.isagha.com":"آي صاغة","isagha.com":"آي صاغة","sarflive.com":"سعر لايف"};
          return hs.map(function(h){ return NM[h]||h; }).join(" + ");
        }catch(e){ return null; }
      })();
      metaLine("fxMeta", (fj&&fj.as_of)?fj.as_of:j.as_of, _fxLabel, null);
      try{
        var _st=$("fxStale");
        if(_st){
          if(fj && fj.stale_warning && fj.as_of){
            _st.hidden=false;
            _st.textContent=((window.__isEn&&window.__isEn())?("\u26a0 These figures are not current — last update from source: "):("\u26a0 الأرقام دي مش محدّثة دلوقتي — آخر تحديث من المصدر: "))+seenLabel(fj.as_of);
          } else { _st.hidden=true; _st.textContent=""; }
        }
      }catch(e){}
      arabize(box);
      try{ refreshClearButtons(); }catch(e){}
    }).catch(function(){ box.innerHTML='<div class="empty">مش قادرين نحمّل أسعار العملات دلوقتي.</div>'; });
  }
  function sparkSVG(vals, w, h){
    var min=Math.min.apply(null,vals), max=Math.max.apply(null,vals);
    var pad=(max-min)||Math.max(1,Math.abs(max)*0.001);
    min-=pad; max+=pad;
    var n=vals.length, step=w/Math.max(1,n-1);
    var pts=vals.map(function(v,i){
      var x=i*step, y=h-((v-min)/(max-min))*h;
      return x.toFixed(1)+","+y.toFixed(1);
    }).join(" ");
    var up=vals[vals.length-1]>=vals[0];
    var col=up?"#0a7a4f":"#b91c1c";
    return '<svg viewBox="0 0 '+w+' '+h+'" width="100%" height="'+h+'" preserveAspectRatio="none" role="img" aria-label="رسم تغير السعر">'
      +'<polyline fill="none" stroke="'+col+'" stroke-width="2.5" points="'+pts+'"/></svg>';
  }
  function renderHistory(host, opts){
    if(!host) return;
    var hist=opts.hist||[], pick=opts.pick, label=opts.label||"";
    var rng=opts.range||"24h";
    var cut={ "1h":3600e3, "24h":86400e3, "7d":7*86400e3 }[rng]||86400e3;
    var now=Date.now();
    var pts=hist.filter(function(r){ var t=Date.parse(r.at); return !isNaN(t) && (now-t)<=cut && r[pick]!==null && r[pick]!==undefined; });
    host.innerHTML="";
    var head=el("div","storehead");
    head.appendChild(el("div","storename",label));
    host.appendChild(head);
    var row=el("div","fgroup");
    var _cuts={"1h":3600e3,"24h":86400e3,"7d":7*86400e3};
    var cntH=function(k){ var c=_cuts[k]||86400e3; return hist.filter(function(r){ var t=Date.parse(r.at); return !isNaN(t) && (now-t)<=c && r[pick]!==null && r[pick]!==undefined; }).length; };
    [["1h","آخر ساعة"],["24h","آخر ٢٤ ساعة"],["7d","آخر ٧ أيام"]].forEach(function(r){
      var n=cntH(r[0]);
      var b=el("button","chip"+(rng===r[0]?" active":""),r[1]); b.type="button";
      b.appendChild(el("span","cnt",String(n)));
      if(n<2){ b.disabled=true; b.style.opacity=".45"; b.title="مفيش قراءات كفاية في الفترة دي"; }
      b.onclick=function(){ if(n<2) return; opts.range=r[0]; renderHistory(host,opts); };
      row.appendChild(b);
    });
    host.appendChild(row);
    host.appendChild(el("div","posted","الشرايح دي بتغيّر الرسم بس — سعر النهاردة فوق مش مرتبط بفترة."));
    if(pts.length<2){
      host.appendChild(el("div","posted","بنبدأ نسجّل من دلوقتي — الرسم هيتكوّن خلال ساعات ("+fmt(pts.length)+" قراءة)"));
      return;
    }
    var vals=pts.map(function(r){ return Number(r[pick]); });
    var first=vals[0], last=vals[vals.length-1], diff=last-first;
    var pct=first?((diff/first)*100):0;
    var arrow=diff>0?"▲":(diff<0?"▼":"—");
    var chg=el("div","posted","من "+fmtMoney(first)+" لـ "+fmtMoney(last)+" · "+arrow+" "+fmtMoney(Math.abs(diff))+" ("+fmtN(Math.abs(pct).toFixed(2))+"٪)");
    chg.style.fontWeight="800";
    chg.style.color=diff>0?"#0a7a4f":(diff<0?"#b91c1c":"#475569");
    host.appendChild(chg);
    var chart=el("div","sparkbox"); chart.innerHTML=sparkSVG(vals,300,70);
    host.appendChild(chart);
    host.appendChild(el("div","posted",fmt(pts.length)+" قراءة · آخر قراءة "+seenLabel(pts[pts.length-1].at)));
    arabize(host);
  }
  var GCHART={range:"year",pick:"gold21"};
  function renderGoldChart(){
    var host=$("goldChart"); if(!host) return;
    function draw(){
      var rng=GCHART.range, pick=GCHART.pick;
      var cut={ "24h":86400e3, "7d":7*86400e3, "30d":30*86400e3, "year":370*86400e3 }[rng]||370*86400e3;
      var now=Date.now();
      var pts=(GCHART.all||[]).filter(function(r){
        var t=Date.parse(r.t); if(isNaN(t)) return false;
        if(rng==="24h" && r.kind!=="intraday") return false;
        return (now-t)<=cut && r[pick]!==null && r[pick]!==undefined;
      });
      host.innerHTML="";
      var head=el("div","storehead");
      head.appendChild(el("div","storename",(window.__isEn&&window.__isEn())?("Price change — "+(pick==="gold21"?"21K":(pick==="gold24"?"24K":"USD"))):("تغيّر السعر — "+(pick==="gold21"?"عيار ٢١":(pick==="gold24"?"عيار ٢٤":"الدولار")))));
      var srcTxt = pts.length? (pts[pts.length-1].source||"") : "";
      head.appendChild(el("span","badge",srcTxt.indexOf("isagha")>=0?"آي صاغة":(srcTxt?"goldinegypt":"—")));
      host.appendChild(head);
      var r1=el("div","fgroup");
      var _cut={"24h":86400e3,"7d":7*86400e3,"30d":30*86400e3,"year":370*86400e3};
      var cntFor=function(k){
        var c=_cut[k]||370*86400e3;
        return (GCHART.all||[]).filter(function(r){ var t=Date.parse(r.t); if(isNaN(t)) return false; if(k==="24h"&&r.kind!=="intraday") return false; return (now-t)<=c && r[pick]!==null && r[pick]!==undefined; }).length;
      };
      [["24h","٢٤ ساعة"],["7d","٧ أيام"],["30d","٣٠ يوم"],["year","سنة"]].forEach(function(r){
        var n=cntFor(r[0]);
        var b=el("button","chip"+(rng===r[0]?" active":""),r[1]); b.type="button";
        b.appendChild(el("span","cnt",String(n)));
        if(n<3){ b.disabled=true; b.style.opacity=".45"; b.title="مفيش نقط كفاية في الفترة دي"; }
        b.onclick=function(){ if(n<3) return; GCHART.range=r[0]; draw(); }; r1.appendChild(b);
      });
      host.appendChild(r1);
      host.appendChild(el("div","posted","الشرايح دي بتغيّر الرسم البياني بس — أسعار النهاردة فوق مش مرتبطة بفترة."));
      var r2=el("div","fgroup");
      [["gold21","عيار ٢١"],["gold24","عيار ٢٤"],["usd","الدولار"]].forEach(function(r){
        var b=el("button","chip"+(pick===r[0]?" active":""),r[1]); b.type="button";
        b.onclick=function(){ GCHART.pick=r[0]; draw(); }; r2.appendChild(b);
      });
      host.appendChild(r2);
      if(pts.length<3){
        var msg=(rng==="24h")?"لسه بنجمع بيانات — الرسم يظهر بعد ٢٤ ساعة من التسجيل":("مفيش نقط كفاية في الفترة دي ("+fmt(pts.length)+" نقطة)");
        host.appendChild(el("div","posted",msg));
        arabize(host); return;
      }
      var vals=pts.map(function(r){ return Number(r[pick]); });
      var first=vals[0], last=vals[vals.length-1], diff=last-first;
      var pct=first?((diff/first)*100):0;
      var chg=el("div","posted",(diff>0?"▲ +":(diff<0?"▼ −":"— "))+fmtN(Math.abs(pct).toFixed(2))+"٪ · من "+fmtN(first)+" لـ "+fmtN(last)+" ج.م");
      chg.style.fontWeight="800"; chg.style.color=diff>0?"#0a7a4f":(diff<0?"#b91c1c":"#475569");
      host.appendChild(chg);
      var box2=el("div","sparkbox"); box2.innerHTML=sparkSVG(vals,Math.min(760,Math.max(280,window.innerWidth-80)),110);
      host.appendChild(box2);
      host.appendChild(el("div","posted",fmt(pts.length)+" نقطة · آخر نقطة "+seenLabel(pts[pts.length-1].t)+" · المصدر: "+(pts[pts.length-1].source||"—")));
      arabize(host);
    }
    if(GCHART.all){ draw(); return; }
    fetch("history.json?v="+encodeURIComponent(BUILD)+"&t="+Date.now(),{cache:"no-store"})
      .then(function(r){ if(!r.ok) throw 0; return r.json(); })
      .then(function(j){ GCHART.all=(j&&j.points)?j.points:(j||[]); draw(); })
      .catch(function(){ host.innerHTML='<div class="posted">مش قادرين نقرأ بيانات الرسم دلوقتي.</div>'; });
  }
  var GOLDF={kind:"all",karat:"all",sort:"default",wt:"all",coin:"all",price:"all"};
  function goldCards(j){
    var out=[], order=["24","22","21","18","14"];
    order.forEach(function(k){
      if(!j.karat || !j.karat[k]) return;
      var g=j.karat[k];
      out.push({kind:"gram",karat:k,title:"عيار "+arD(k),badge:"جرام",sell:g.sell,buy:g.buy});
    });
    if(j.pound) out.push({kind:"pound",karat:"21",title:"جنيه الذهب",badge:"٨ جرام عيار ٢١",sell:j.pound.sell,buy:j.pound.buy});
    if(j.ounce_usd) out.push({kind:"ounce",karat:null,title:"أونصة الذهب",badge:"دولار",usd:j.ounce_usd.sell,usdBuy:j.ounce_usd.buy});
    (j.types||[]).forEach(function(t){
      var n=Number(t.count)||0;
      if(!n) return; /* ليرة الذهب: صفر عروض — مش بتظهر ومفيش شريحة ليها */
      out.push({
        kind:(t.kind==="bar")?"bar":"coin",
        karat:(t.karat===null||t.karat===undefined)?null:String(t.karat),
        tkey:t.key, tlabel:t.label||t.key, wt:(t.weight_g===null||t.weight_g===undefined)?null:Number(t.weight_g),
        count:n, minP:(t.min_price===null||t.min_price===undefined)?null:Number(t.min_price),
        maxP:(t.max_price===null||t.max_price===undefined)?null:Number(t.max_price),
        sample:(t.samples&&t.samples[0]&&t.samples[0].url)||null
      });
    });
    return out;
  }
  function renderGoldCalc(G){
    var host=$("goldCalc"); if(!host) return;
    var kar=(G&&G.karat)||{};
    var ks=Object.keys(kar).filter(function(k){ var v=kar[k]; return v && typeof v.sell==="number" && typeof v.buy==="number"; }).sort(function(a,b){ return Number(b)-Number(a); });
    if(!ks.length){ host.hidden=true; return; }
    host.hidden=false;
    var st=(window.__gc=window.__gc||{w:"",k:ks[0],m:""});
    if(ks.indexOf(String(st.k))<0) st.k=ks[0];
    host.innerHTML="";
    var h=el("div","ititle","حاسبة الذهب"); h.style.cssText="font-weight:900;font-size:1rem;margin:0 0 8px"; host.appendChild(h);
    var l1=el("div",null,"الوزن بالجرام"); l1.style.cssText="font-size:.78rem;font-weight:800;margin:0 0 4px;color:var(--muted)"; host.appendChild(l1);
    var win=document.createElement("input"); win.type="text"; win.inputMode="decimal"; win.value=st.w||""; win.placeholder="مثال: ٧٫٥"; win.setAttribute("aria-label","الوزن بالجرام");
    win.style.cssText="width:100%;min-height:44px;padding:0 12px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font-family:inherit;font-size:1rem;font-weight:800;text-align:center";
    host.appendChild(win);
    var l2=el("div",null,"العيار"); l2.style.cssText="font-size:.78rem;font-weight:800;margin:10px 0 4px;color:var(--muted)"; host.appendChild(l2);
    var krow=document.createElement("div"); krow.style.cssText="display:flex;gap:6px;flex-wrap:wrap";
    var btns={};
    ks.forEach(function(k){
      var b=document.createElement("button"); b.type="button"; b.textContent="عيار "+k; b.setAttribute("data-k",k);
      b.style.cssText="flex:1 1 60px;min-height:40px;border:1px solid var(--line);border-radius:999px;background:var(--card);color:var(--ink);font-family:inherit;font-weight:900;font-size:.86rem;cursor:pointer";
      b.onclick=function(){ st.k=k; paint(); calc(); };
      btns[k]=b; krow.appendChild(b);
    });
    host.appendChild(krow);
    var l3=el("div",null,"المصنعية جنيه/جرام (اختياري)"); l3.style.cssText="font-size:.78rem;font-weight:800;margin:10px 0 4px;color:var(--muted)"; host.appendChild(l3);
    var min=document.createElement("input"); min.type="text"; min.inputMode="decimal"; min.value=st.m||""; min.placeholder="٠"; min.setAttribute("aria-label","المصنعية لكل جرام");
    min.style.cssText="width:100%;min-height:44px;padding:0 12px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font-family:inherit;font-size:1rem;font-weight:800;text-align:center";
    host.appendChild(min);
    var out=document.createElement("div"); out.style.cssText="margin-top:10px"; host.appendChild(out);
    function paint(){ ks.forEach(function(k){ var b=btns[k]; var on=(k===st.k); b.style.background=on?"var(--brand)":"var(--card)"; b.style.color=on?"#fff":"var(--ink)"; b.style.borderColor=on?"var(--brand)":"var(--line)"; }); }
    var DIG={"٠":"0","١":"1","٢":"2","٣":"3","٤":"4","٥":"5","٦":"6","٧":"7","٨":"8","٩":"9","٫":".","٬":"","،":""};
    function gcParse(v){
      var t=String(v==null?"":v).replace(/[\u0660-\u0669\u066B\u066C\u060C]/g,function(c){ return (DIG[c]!==undefined)?DIG[c]:c; }).replace(/[^0-9.]/g,"");
      var n=parseFloat(t); return (isFinite(n)&&n>=0)?n:null;
    }
    function gcNum(n,dec){
      var f=Number(n).toFixed(dec===undefined?2:dec).split(".");
      f[0]=grp(f[0],"\u066C");
      return f.join("\u066B").replace(/[0-9]/g,function(d){ return "٠١٢٣٤٥٦٧٨٩"[+d]; });
    }
    function gcMoney(n){ return gcNum(n,2); }
    function num(v){ return gcParse(v); }
    function wl(w){ return gcNum(w,(Math.round(w*100)%100)?2:0); }
    function readLabel(iso){
      var t=String(iso||""); var m=t.match(/T(\d{2}):(\d{2})/); if(!m) return "";
      var hh=Number(m[1]), mm=m[2]; var h12=hh%12; if(h12===0) h12=12;
      return gcNum(h12,0)+":"+String(mm).replace(/[0-9]/g,function(d){ return "٠١٢٣٤٥٦٧٨٩"[+d]; })+(hh<12?" ص":" م");
    }
    function calc(){
      st.w=win.value; st.m=min.value;
      var w=num(win.value), m=num(min.value); if(m===null) m=0;
      var p=kar[st.k]; out.innerHTML="";
      if(w===null||w<=0){ out.appendChild(el("div","empty","اكتب الوزن بالجرام عشان نحسب.")); return; }
      var total=w*p.sell + m*w, back=w*p.buy;
      var big=document.createElement("div"); big.textContent=gcMoney(total);
      big.style.cssText="font-size:1.7rem;font-weight:900;color:var(--brand);margin:4px 0 2px"; out.appendChild(big);
      var det=document.createElement("div");
      det.textContent=wl(w)+" جم × "+gcMoney(p.sell)+(m>0?(" + مصنعية "+gcMoney(m)+" × "+wl(w)+" جم"):"")+" = "+gcMoney(total);
      det.style.cssText="font-size:.78rem;color:var(--muted);font-weight:700"; out.appendChild(det);
      var b2=document.createElement("div");
      b2.textContent="لو هتبيع: "+gcMoney(back)+" ("+wl(w)+" جم × "+gcMoney(p.buy)+")";
      b2.style.cssText="font-size:.84rem;font-weight:800;margin-top:8px"; out.appendChild(b2);
      if(G.as_of){ var age=Date.now()-Date.parse(G.as_of); if(isFinite(age)&&age>3600000){ var wd=document.createElement("div"); wd.textContent="السعر من قراءة قديمة — اتأكد قبل ما تحسب."; wd.style.cssText="font-size:.78rem;font-weight:800;color:#92400e;background:#fef3c7;border-radius:10px;padding:6px 8px;margin-top:8px"; out.appendChild(wd); } }
      var src=document.createElement("div"); src.style.cssText="font-size:12px;color:var(--muted);margin-top:8px";
      src.appendChild(document.createTextNode("السعر من "));
      if(G.source_url){ var a=document.createElement("a"); a.href=G.source_url; a.target="_blank"; a.rel="noopener nofollow"; a.textContent=G.source||"المصدر"; a.style.cssText="color:var(--brand);font-weight:800;text-decoration:underline"; src.appendChild(a); }
      else { src.appendChild(document.createTextNode(G.source||"مصدر غير معلن")); }
      if(G.as_of) src.appendChild(document.createTextNode(" · قراءة "+readLabel(G.as_of)));
      out.appendChild(src);
    }
    win.addEventListener("input",calc); min.addEventListener("input",calc);
    paint(); calc();
  }
  function renderGold(){
    var box=$("goldBody"), chips=$("goldChips"); if(!box) return;
    loadJson("gold.json").then(function(j){
      GOLD=j;
      try{ renderGoldCalc(j); }catch(e){}
      var all=goldCards(j);
      function gWt(c){ if(c.kind!=="bar"||c.wt===null) return null; return c.wt<=0.5?"w1":(c.wt<=5?"w2":"w3"); }
      function gPrice(c){
        var v=(c.minP!=null)?c.minP:((c.kind==="ounce")?null:c.sell);
        if(v===null||v===undefined) return null;
        if(v<5000) return "p1"; if(v<25000) return "p2"; if(v<60000) return "p3"; return "p4";
      }
      var groups=[
        {k:"kind",label:"الفئة",get:function(c){return c.kind;},map:{gram:"جرام",pound:"جنيه",ounce:"أونصة",bar:"سبائك",coin:"جنيهات"}},
        {k:"karat",label:"العيار",get:function(c){return c.karat;},map:{}},
        {k:"wt",label:"الوزن (سبائك)",get:gWt,map:{w1:"أقل من ١ جم",w2:"١–٥ جم",w3:"أكبر من ٥ جم"}},
        {k:"coin",label:"فئة الجنيه (بالعروض)",get:function(c){ return (c.kind==="coin"&&c.tkey)?c.tkey:null; },map:{},weight:function(c){ return Number(c.count)||0; }},
        {k:"price",label:"مدى السعر",get:gPrice,map:{p1:"أقل من ٥ آلاف",p2:"٥–٢٥ ألف",p3:"٢٥–٦٠ ألف",p4:"٦٠ ألف وأكتر"}}
      ];
      var COINL={};
      (j.types||[]).forEach(function(t){ if(t.kind==="coin") COINL[t.key]=t.label||t.key; });
      var cur=all.filter(function(c){
        if(GOLDF.kind!=="all" && c.kind!==GOLDF.kind) return false;
        if(GOLDF.karat!=="all" && String(c.karat)!==String(GOLDF.karat)) return false;
        if(GOLDF.wt!=="all" && gWt(c)!==GOLDF.wt) return false;
        if(GOLDF.coin!=="all" && c.tkey!==GOLDF.coin) return false;
        if(GOLDF.price!=="all" && gPrice(c)!==GOLDF.price) return false;
        return true;
      });
      var egp=function(c){ return (c.kind==="ounce")?null:c.sell; };
      if(GOLDF.sort==="price-asc") cur.sort(function(a,b){ var A=egp(a),B=egp(b); if(A===null) return 1; if(B===null) return -1; return A-B; });
      else if(GOLDF.sort==="price-desc") cur.sort(function(a,b){ var A=egp(a),B=egp(b); if(A===null) return 1; if(B===null) return -1; return B-A; });
      else if(GOLDF.sort==="karat") cur.sort(function(a,b){ return (Number(b.karat)||0)-(Number(a.karat)||0); });
      if(chips){
        chips.innerHTML="";
        chips.style.cssText="display:"+(window.__goldOpen?"flex":"none")+";flex-direction:column;gap:2px;width:100%;max-width:100%;min-width:0";
        var fc=initFacet(all,groups,GOLDF);
        groups.forEach(function(g){
          var vals=fc[g.k]||{__all:0};
          if(g.k==="coin" && GOLDF.kind!=="coin") return;
          var keys=Object.keys(vals).filter(function(k){return k!=="__all";});
          if(g.k==="karat") keys.sort(function(a,b){ return Number(b)-Number(a); });
          else keys.sort(function(a,b){ return (vals[b]||0)-(vals[a]||0); });
          if(keys.length<2) return;
          var row=el("div","fgroup");
          row.style.cssText="width:100%;max-width:100%;box-sizing:border-box;flex-wrap:wrap;overflow:visible;gap:5px;margin:0";
          row.appendChild(el("span","flabel",window.__tr(g.label)));
          var _sum=0; keys.forEach(function(v){ _sum+=(g.weight?keys.filter(function(x){return x===v;}).reduce(function(acc,x){ var cc=all.filter(function(c2){ return g.get(c2)===x; }); return acc+(g.weight?cc.reduce(function(a2,c3){return a2+(g.weight(c3)||0);},0):(vals[x]||0)); },0):(vals[v]||0)); });
          var ac=el("button","chip"+(GOLDF[g.k]==="all"?" active":""),"الكل"); ac.type="button";
          ac.style.cssText="font-size:12px;padding:4px 7px;min-height:44px";
          ac.appendChild(el("span","cnt",String(_sum)));
          ac.onclick=function(){ GOLDF[g.k]="all"; renderGold(); }; row.appendChild(ac);
          keys.forEach(function(v){
            var n=vals[v]||0;
            if(g.weight){ n=all.filter(function(c2){ return g.get(c2)===v; }).reduce(function(a2,c3){ return a2+(g.weight(c3)||0); },0); }
            var lab=(g.k==="coin")?(COINL[v]||v):(g.k==="karat"?("عيار "+arD(v)):(g.map[v]||arD(v)));
            var b=el("button","chip"+(GOLDF[g.k]===v?" active":""),lab); b.type="button";
            b.style.cssText="font-size:12px;padding:4px 7px;min-height:44px";
            b.appendChild(el("span","cnt",String(n)));
            if(!n && GOLDF[g.k]!==v){ b.disabled=true; b.style.opacity=".45"; }
            else b.onclick=function(){ GOLDF[g.k]=v; renderGold(); };
            row.appendChild(b);
          });
          chips.appendChild(row);
        });
      }
      box.innerHTML="";
      if(!cur.length){
        var _e=el("div","empty","مفيش أسعار مطابقة للفلاتر اللي مختارة دلوقتي.");
        _e.style.cssText="padding:14px;border:1px dashed var(--line);border-radius:14px;text-align:center;font-weight:700;color:var(--muted)";
        var _cb=document.createElement("button"); _cb.type="button"; _cb.className="chip active";
        _cb.textContent="مسح الفلاتر ("+fmt(all.length)+" سعر متاح)"; _cb.style.cssText="margin-top:10px;min-height:40px;display:block;margin-inline:auto";
        _cb.onclick=function(){ GOLDF={kind:"all",karat:"all",sort:"default",wt:"all",coin:"all",price:"all"}; renderGold(); };
        _e.appendChild(_cb); box.appendChild(_e);
      }
      cur.forEach(function(c2){
        var c=el("article","card");
        var h=el("div","cmprowh");
        h.appendChild(el("div",null,c2.title)); h.appendChild(el("span","badge",c2.badge));
        c.appendChild(h);
        if(c2.tkey){
          var rng="";
          if(c2.minP!==null&&c2.maxP!==null) rng=(c2.minP===c2.maxP)?fmtMoney(c2.minP):("من "+fmtMoney(c2.minP)+" لـ "+fmtMoney(c2.maxP));
          else rng="السعر مش منشور";
          c.appendChild(el("div","price",rng));
          var _enM=(window.__isEn&&window.__isEn());
          c.appendChild(el("div","cmpt",fmt(c2.count)+(_enM?" offers in market":" عرض في السوق")+(c2.wt!==null?((_enM?" · ":" · ")+(_enM?fmt(c2.wt):arD(String(c2.wt)))+(_enM?" EGP":" جم")):"")+(c2.karat?((_enM?" · ":" · عيار ")+(_enM?String(c2.karat)+"K":arD(c2.karat))):"")));
          if(c2.sample){ var sl=el("a","go alt","أمثلة الأسعار ↗"); sl.href=c2.sample; sl.target="_blank"; sl.rel="noopener nofollow"; c.appendChild(sl); }
        } else if(c2.kind==="ounce"){
          c.appendChild(el("div","price",arD(Number(c2.usd).toFixed(2))+" دولار"));
          if(c2.usdBuy!==null&&c2.usdBuy!==undefined) c.appendChild(el("div","cmpt",(window.__isEn&&window.__isEn())?("Buy: "+Number(c2.usdBuy).toFixed(2)+" USD"):("شراء: "+arD(Number(c2.usdBuy).toFixed(2))+" دولار")));
        } else {
          c.appendChild(el("div","price",fmtMoney(c2.sell)));
          /* كارت العيار: بيع · شراء بس. التحويلات للعملات مكانها كارت الأونصة */
          var _enB=(window.__isEn&&window.__isEn()); c.appendChild(el("div","cmpt",_enB?("Buy: "+fmt(c2.buy)+" EGP"):("شراء: "+fmtMoney(c2.buy))));
        }
        box.appendChild(c);
      });
      try{ TABTOTAL.gold=all.length; TOTAL.gold=all.length; updateTabCounts(); }catch(e){}   /* العدّاد = اللي بيترسم فعلًا */
      var gc=$("goldCount");
      if(gc){
        gc.innerHTML="";
        gc.style.cssText="display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:flex-start;margin:4px 0 0";
        var gtxt=el("span",null,(window.__isEn&&window.__isEn())? (fmt(cur.length)+" of "+fmt(all.length)+" prices shown"+(cur.length===0?" · no match":(cur.length<all.length?" · matches filter":""))) : (fmt(cur.length)+" من "+fmt(all.length)+" سعر معروض"+(cur.length===0?" · مفيش مطابقة":(cur.length<all.length?" · مطابق للفلتر":""))));
        gc.appendChild(gtxt);
        var sel=document.createElement("select"); sel.id="goldSort";
        sel.setAttribute("aria-label","ترتيب أسعار الذهب");
        sel.style.cssText="font-family:inherit;font-size:.78rem;padding:5px 8px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);min-height:34px;margin-inline-start:auto";
        [{k:"default",l:"الترتيب: الافتراضي"},{k:"price-asc",l:"الأرخص أولًا"},{k:"price-desc",l:"الأغلى أولًا"},{k:"karat",l:"العيار الأعلى"}].forEach(function(o){
          var op=document.createElement("option"); op.value=o.k; op.textContent=window.__optLabel(o.l); if(GOLDF.sort===o.k) op.selected=true; sel.appendChild(op);
        });
        sel.onchange=function(){ GOLDF.sort=this.value; renderGold(); };
        gc.appendChild(sel);
      }
      metaLine("goldMeta", j.as_of, j.source, j.source_url);
      try{ var _gc=$("goldCount"), _gm=$("goldMeta"); if(_gc&&_gm&&_gm.parentNode===_gc){ _gc.parentNode.insertBefore(_gm,_gc.nextSibling); } if(_gm){ _gm.style.cssText="font-size:12px;margin:2px 0 8px;color:var(--muted);white-space:normal;overflow:visible;width:100%"; } }catch(e){}
      loadJson("gold-history.json").then(function(h){
        var gh=$("goldHist"); if(gh) gh.hidden=true;
      renderGoldChart();
      }).catch(function(){ renderHistory($("goldHist"),{hist:[],pick:"k21",label:"تغير عيار ٢١"}); });
      arabize(box);
      try{ refreshClearButtons(); }catch(e){}
    }).catch(function(e){ try{ window.__GOLDERR=String((e&&e.stack)||e).slice(0,400); }catch(_){} box.innerHTML='<div class="empty">مش قادرين نحمّل أسعار الذهب دلوقتي.</div>'; });
  }
  var NEWS=null, NF={date:"all",scope:"all",cat:"all",src:"all",q:"",shown:30};
  function newsDay(x){ return String(x.published_at||"").slice(0,10); }
  function newsPass(x){
    var today=newsDay({published_at:new Date().toISOString()});
    var d=newsDay(x);
    if(NF.date!=="all"){
      if(!d) return false;
      var t=new Date(today+"T00:00:00"), dd=new Date(d+"T00:00:00");
      var diff=Math.round((t-dd)/86400000);
      if(NF.date==="today" && diff!==0) return false;
      if(NF.date==="yday" && diff!==1) return false;
      if(NF.date==="7" && diff>6) return false;
      if(NF.date==="30" && diff>29) return false;
      if(NF.date.indexOf("d:")===0 && d!==NF.date.slice(2)) return false;
    }
    if(NF.scope!=="all" && (x.scope||"local")!==NF.scope) return false;
    if(NF.cat!=="all" && (x.category||"")!==NF.cat) return false;
    if(NF.src!=="all" && (x.source_name||"")!==NF.src) return false;
    if(NF.q){
      var hay=norm((x.title||"")+" "+(x.summary||"")+" "+(x.source_name||"")+" "+(x.category||""));
      if(hay.indexOf(norm(NF.q))<0) return false;
    }
    return true;
  }
  function newsSortMode(){ try{ return localStorage.getItem("aq_sort_news")||"default"; }catch(e){ return "default"; } }
  function newsScore(x){
    var n=0; ["title","summary","category","source_name","source_url","image_url","published_at"].forEach(function(k){ var v=x[k]; if(v!==undefined&&v!==null&&v!=="") n++; }); return n;
  }
  function renderNews(){
    var box=$("newsBody"), chips=$("newsChips"), meta=$("newsMeta");
    if(!box) return;
    function paint(){
      var all=NEWS||[];
      if(!all.length){ if(chips){chips.innerHTML=""; var lg=el("div","fgroup"); lg.appendChild(el("span","flabel","بيحمّل…")); chips.appendChild(lg);} box.innerHTML=""; return; }
      var cur=all.filter(newsPass).slice();
      var nmode=newsSortMode();
      if(nmode==="new") cur.sort(function(a,b){ return String(b.published_at||"").localeCompare(String(a.published_at||"")); });
      else if(nmode==="old") cur.sort(function(a,b){ return String(a.published_at||"").localeCompare(String(b.published_at||"")); });
      else if(nmode==="complete") cur.sort(function(a,b){ return newsScore(b)-newsScore(a); });
      else cur.sort(function(a,b){ var ia=a.importance||0, ib=b.importance||0; if(ib!==ia) return ib-ia; return String(b.published_at||"").localeCompare(String(a.published_at||"")); });
      if(chips){
        chips.innerHTML="";
        chips.style.flexDirection="column"; chips.style.gap="2px"; chips.style.width="100%"; chips.style.maxWidth="100%"; chips.style.minWidth="0";
        /* أعداد كل شريحة من نفس المصدر اللي بيرسم: نحط الفلتر بتاعها ونشيله ونسأل newsPass */
        function poolFor(key,val){
          var saved=NF[key]; NF[key]=val;
          var out=all.filter(newsPass);
          NF[key]=saved; return out;
        }
        var _enN=(window.__isEn&&window.__isEn())?true:false;
        var g0=el("div","fgroup"); g0.appendChild(el("span","flabel",_enN?"Date":"التاريخ"));
        [{k:"today",l:_enN?"Today":"النهاردة"},{k:"yday",l:_enN?"Yesterday":"أمس"},{k:"7",l:_enN?"Last 7 days":"آخر ٧ أيام"},{k:"30",l:_enN?"Last 30 days":"آخر ٣٠ يوم"},{k:"all",l:_enN?"All":"الكل"}].forEach(function(c){
          var n=poolFor("date",c.k).length;
          var b=el("button","chip"+(NF.date===c.k?" active":""),c.l); b.type="button";
          b.appendChild(el("span","cnt",String(n)));
          /* شرائح التاريخ لازم تفضل قابلة للاختيار حتى لو النتيجة صفر — عشان المستخدم يشوف «مفيش أخبار أمس» بدل زرار ميت */
          b.disabled=false; b.style.opacity=""; b.style.cursor="pointer";
          b.onclick=function(){ NF.date=c.k; NF.shown=30; renderNews(); }; g0.appendChild(b);
        });
        var di=document.createElement("input"); di.type="date"; di.value=(NF.date.indexOf("d:")===0?NF.date.slice(2):"");
        di.onchange=function(){ if(di.value){ NF.date="d:"+di.value; NF.shown=30; renderNews(); } };
        di.style.cssText="font-family:inherit;font-size:.8rem;padding:6px 8px;border:1px solid var(--line);border-radius:10px";
        g0.appendChild(di); chips.appendChild(g0);
        var g1=el("div","fgroup"); g1.appendChild(el("span","flabel","النطاق"));
        [{k:"all",l:"الكل"},{k:"local",l:"محلي"},{k:"world",l:"عالمي"}].forEach(function(c){
          var n=poolFor("scope",c.k).length;
          var b=el("button","chip"+(NF.scope===c.k?" active":""),c.l); b.type="button";
          b.appendChild(el("span","cnt",String(n)));
          b.onclick=function(){ NF.scope=c.k; renderNews(); }; g1.appendChild(b);
        });
        chips.appendChild(g1);
        var cats={}; poolFor("cat","all").forEach(function(x){ var k=x.category||""; if(k) cats[k]=(cats[k]||0)+1; });
        var g2=el("div","fgroup"); g2.appendChild(el("span","flabel","الفئة"));
        var ca=el("button","chip"+(NF.cat==="all"?" active":""),"الكل"); ca.type="button"; ca.appendChild(el("span","cnt",String(poolFor("cat","all").length))); ca.onclick=function(){ NF.cat="all"; renderNews(); }; g2.appendChild(ca);
        Object.keys(cats).forEach(function(k){
          var b=el("button","chip"+(NF.cat===k?" active":""),k); b.type="button"; b.appendChild(el("span","cnt",String(cats[k]))); b.onclick=function(){ NF.cat=k; renderNews(); }; g2.appendChild(b);
        });
        chips.appendChild(g2);
        var srcs={}; poolFor("src","all").forEach(function(x){ var k=x.source_name||""; if(k) srcs[k]=(srcs[k]||0)+1; });
        var g3=el("div","fgroup"); g3.appendChild(el("span","flabel","المصدر"));
        var sa=el("button","chip"+(NF.src==="all"?" active":""),"الكل"); sa.type="button"; sa.appendChild(el("span","cnt",String(poolFor("src","all").length))); sa.onclick=function(){ NF.src="all"; renderNews(); }; g3.appendChild(sa);
        Object.keys(srcs).sort(function(a,b){ return srcs[b]-srcs[a]; }).forEach(function(k){
          var b=el("button","chip"+(NF.src===k?" active":""),k); b.type="button"; b.appendChild(el("span","cnt",String(srcs[k]))); b.onclick=function(){ NF.src=k; renderNews(); }; g3.appendChild(b);
        });
        chips.appendChild(g3);
        [].slice.call(chips.children).forEach(function(r){ r.style.cssText="width:100%;max-width:100%;box-sizing:border-box;scroll-snap-type:none"; var lb=r.querySelector(".flabel"); if(lb){ lb.style.position="sticky"; lb.style.right="0"; lb.style.background="var(--bg,#f6f8f7)"; lb.style.zIndex="2"; lb.style.paddingInlineEnd="6px"; } r.scrollLeft=0; });
      }
      if(meta){
        meta.textContent=(cur.length>NF.shown?(window.__C(NF.shown,cur.length,"{n} خبر من {total}","{n} of {total} news")):((window.__isEn&&window.__isEn())?(window.__num(cur.length)+" news"):plNum(cur.length,"خبر","خبرين","أخبار","خبر")))+(NF.date==="today"?" النهاردة":"");
        var _newest=(all||[]).map(function(x){ return x.published_at||x.checked_at||""; }).filter(Boolean).sort().pop();
        if(_newest) meta.textContent+=((window.__isEn&&window.__isEn())?" · Last updated: ":" · آخر تحديث: ")+fmtStamp(_newest);
      }
      box.innerHTML="";
      if(!cur.length){ box.appendChild(el("div","empty","مفيش أخبار مطابقة للفلتر ده.")); arabizeBody(); return; }
      cur.slice(0,NF.shown).forEach(function(x){
        var c=el("article","card");
        var _nsrc = x.img ? (window.absUrl?window.absUrl(x.img):x.img) : (x.image_url ? encodeURI(x.image_url) : "");
        if(_nsrc){
          var g=el("div","resgal");
          var im=document.createElement("img"); im.src=_nsrc; im.loading="lazy"; im.decoding="async"; im.referrerPolicy="no-referrer";
          im.onerror=function(){ this.style.display="none"; try{ var _p=this.parentNode; if(_p && !_p.querySelector(".noph")){ var _d=document.createElement("div"); _d.className="noph"; _d.textContent="\ud83d\udcf0"; _d.__phname=(x.source_name||""); _d.style.cssText="width:100%;height:176px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:1.8rem;background:#eef2f0"; _p.appendChild(_d); } }catch(e){} };
          g.appendChild(im); c.appendChild(g);
        } else {
          var ph=phNode(x.source_name||"","news",176); ph.setAttribute("data-ph-upgraded","1"); c.appendChild(ph);
        }
        var t=el("div","ititle",fixName(x.title||"")); t.setAttribute("dir","auto"); c.appendChild(t);
        var top=el("div","top");
        top.appendChild(el("span","badge",(x.scope==="world"?"عالمي":"محلي")));
        if(x.category) top.appendChild(el("span","badge src",x.category));
        c.appendChild(top);
        if(x.summary){ var sm=el("div","odesc",x.summary); sm.setAttribute("dir","auto"); sm.style.cssText="font-size:.85rem;line-height:1.6;color:var(--muted)"; c.appendChild(sm); }
        var pd=x.published_at?new Date(x.published_at):null;
        c.appendChild(el("div","posted",(x.source_name||"")+" · "+(pd&&!isNaN(pd.getTime())?(arDate(x.published_at)+" · "+fmt(pd.getHours())+":"+("0"+pd.getMinutes()).slice(-2)):"مش معلن")));
        if(x.source_url){ var a=el("a","go","الخبر كامل ↗"); a.href=x.source_url; a.target="_blank"; a.rel="noopener nofollow"; c.appendChild(a); attachDeadBadge(c,x.source_url); }
        box.appendChild(c);
      });
      if(cur.length>NF.shown){
        var mb=el("button","pbtn",(window.__isEn()?"Show more (+":"شوف المزيد (+")+fmt(Math.min(30,cur.length-NF.shown))+")");
        mb.type="button"; mb.style.cssText="display:block;margin:10px auto 16px";
        mb.onclick=function(){ NF.shown+=30; renderNews(); };
        box.appendChild(mb);
      }
      arabizeBody();
      try{ refreshClearButtons(); }catch(e){}
    }
    if(NEWS){ paint(); return; }
    /* الأخبار ٣٢٣ كيلو — أول ٦٠ من ٥٠ كيلو، والباقي بيوصل في الخلفية */
    loadJson("news-pages/first.json").then(function(j){ NEWS=Array.isArray(j)?j:(j.items||[]); paint();
        loadJson("news.json").then(function(fj){ var arr=Array.isArray(fj)?fj:(fj.items||[]); if(arr && arr.length){ NEWS=arr; try{ paint(); }catch(e){} } }).catch(function(){});
      })
      .catch(function(){ box.innerHTML='<div class="empty">مفيش أخبار دلوقتي.</div>'; });
  }

  var JW_CACHE={};
  var JWF={kind:"all",karat:"all",shop:"all",wt:"all",disc:"all",sort:"default",shown:60};
  var JWL={}; /* shop|kind -> items */
  function jwImg(u){ if(!u) return ""; try{ return encodeURI(decodeURI(u)); }catch(e){ return encodeURI(u); } }
  function jwShops(){ return ((state.jewelMeta||{}).shops)||[]; }
  var __jwPaintT=null;
  function jwRepaint(){
    if(__jwPaintT) return;
    __jwPaintT=setTimeout(function(){ __jwPaintT=null; try{ renderJewel(); }catch(e){} }, 700);
  }
  function jwLoadOne(shop,kind){
    var k=shop+"|"+kind;
    if(JWL[k]) return Promise.resolve();
    return fetch("jewelry/"+shop+"-"+kind+".json?v="+encodeURIComponent(BUILD))
      .then(function(r){ return r.ok?r.json():null; })
      .then(function(j){ JWL[k]=(j&&j.items)?j.items:[]; if(JWF.loading) jwRepaint(); })
      .catch(function(){ JWL[k]=[]; });
  }
  function jwShopKinds(shop){
    var s=jwShops().filter(function(x){return x.key===shop;})[0]||{};
    var c=s.counts||{}; return Object.keys(c).filter(function(k){return c[k]>0;});
  }
  function ensureJewelShop(key){
    if(!key||key==="all") return Promise.resolve();
    var ks=jwShopKinds(key);
    if(!ks.length) ks=["gold"];
    return Promise.all(ks.map(function(k){ return jwLoadOne(key,k); }));
  }
  function ensureJewelKind(kind){
    if(!kind||kind==="all") return Promise.resolve();
    var shops=jwShops().filter(function(s){ return s.counts && s.counts[kind]>0; });
    return Promise.all(shops.map(function(s){ return jwLoadOne(s.key,kind); }));
  }
  function jwPool(){
    var meta2=state.jewelMeta||{shops:[],items:[]};
    if(JWF.shop!=="all"){
      var ks=(JWF.kind==="all")?jwShopKinds(JWF.shop):[JWF.kind];
      var out=[];
      ks.forEach(function(k){ out=out.concat(JWL[JWF.shop+"|"+k]||[]); });
      return out;
    }
    if(JWF.kind!=="all"){
      var all=[];
      jwShops().forEach(function(s){ if(s.counts&&s.counts[JWF.kind]>0){ all=all.concat(JWL[s.key+"|"+JWF.kind]||[]); } });
      return all;
    }
    return (meta2.items||[]).slice();
  }
  function jwPass(x){
    if(JWF.kind!=="all" && (x.kind||"gold")!==JWF.kind) return false;
    if(JWF.karat!=="all"){
      var k=x.karat?String(x.karat):(x.purity?String(x.purity):null);
      if(JWF.karat==="__null"){ if(k) return false; }
      else if(!k || k!==JWF.karat) return false;
    }
    if(JWF.disc==="yes" && !(x.price!=null && x.disc>0)) return false;   /* سعر null = مفيش خصم نحسبه */
    if(JWF.wt!=="all"){
      var w=x.weight;
      if(JWF.wt==="__null"){ return (w===null||w===undefined); }
      if(w===null||w===undefined) return false;
      if(JWF.wt==="w1" && !(w<3)) return false;
      if(JWF.wt==="w2" && !(w>=3&&w<6)) return false;
      if(JWF.wt==="w3" && !(w>=6&&w<10)) return false;
      if(JWF.wt==="w4" && !(w>=10)) return false;
    }
    return true;
  }
  var JW_ASOF="", CUR_TOTAL=0;
  function renderJewel(kind){
    var chips=$("jewelChips"), box=$("jewelBody"), meta=$("jewelMeta");
    if(!box) return;
    if(kind) JWF.kind=kind;
    function paint(){
      var meta2=state.jewelMeta||{shops:[],items:[]};
      var pool=jwPool();
      var cur=pool.filter(jwPass);
      /* سعر null = غير متاح: يتأخّر في الترتيب، وميتحسبش «أرخص» */
      function _jwn(v){ return (v===null||v===undefined||v==="")?null:Number(v); }
      if(JWF.sort==="price-asc") cur.sort(function(a,b){ var x=_jwn(a.price),y=_jwn(b.price); if(x===null&&y===null) return 0; if(x===null) return 1; if(y===null) return -1; return x-y; });
      else if(JWF.sort==="price-desc") cur.sort(function(a,b){ var x=_jwn(a.price),y=_jwn(b.price); if(x===null&&y===null) return 0; if(x===null) return 1; if(y===null) return -1; return y-x; });
      else if(JWF.sort==="new") cur.sort(function(a,b){ return String(b.posted||"").localeCompare(String(a.posted||"")); });
      if(meta){
        var totalAll=(meta2.shops||[]).reduce(function(a2,s){return a2+(s.count||0);},0);
        CUR_TOTAL=totalAll;
        if(JWF.shop==="all"){
          var _allFilters=(JWF.kind==="all"&&JWF.karat==="all"&&JWF.wt==="all"&&JWF.disc==="all");
          meta.textContent = _allFilters
            ? ((window.__isEn&&window.__isEn())?("Sample of "+fmt(cur.length)+" from the catalogue ("+fmt(totalAll)+") — showing "+fmt(Math.min(JWF.shown||60,cur.length))+" · pick a type or a shop"):("عيّنة "+fmt(cur.length)+" من الكتالوج ("+fmt(totalAll)+") — بتشوف "+fmt(Math.min(JWF.shown||60,cur.length))+" منها · اختار نوع أو محل تشوفه منه"))
            : ((window.__isEn&&window.__isEn())?("Showing "+fmt(Math.min(JWF.shown||60,cur.length))+" of "+plNum(cur.length,"قطعة","قطعتين","قطع","قطعة")+" · tap Show more"):("بتشوف "+fmt(Math.min(JWF.shown||60,cur.length))+" من "+plNum(cur.length,"قطعة","قطعتين","قطع","قطعة")+" · اضغط شوف المزيد"));
        } else {
          var lbl=(meta2.shops.filter(function(s){return s.key===JWF.shop;})[0]||{}).label||"";
          meta.textContent = "بتشوف "+fmt(Math.min(JWF.shown||60,cur.length))+" من "+plNum(cur.length,"قطعة","قطعتين","قطع","قطعة")+" عند "+lbl+" (الكتالوج "+fmt(totalAll)+")";
        }
        if(JWF.loading) meta.textContent="بيحمّل "+JWF.loading+"… "+fmt(cur.length)+" قطعة وصلوا لحد دلوقتي · بتشوف "+fmt(Math.min(JWF.shown||60,cur.length));
      }
      if(chips){
        chips.innerHTML="";
        if(!pool.length){ var lg=el("div","fgroup"); lg.appendChild(el("span","flabel","بيحمّل…")); chips.appendChild(lg); box.innerHTML=""; return; }
        /* الشرائح تعدّ اللي المستخدم يوصله فعلًا (pool)، مش حجم الكتالوج — الرقم الكبير بيظهر كسياق في سطر العدّاد */
        var totK={gold:0,diamond:0,silver:0}, tot=pool.length;
        pool.forEach(function(x){ var k=x.kind||x.type; if(totK[k]!==undefined) totK[k]++; });
        var catalogN=0; (meta2.shops||[]).forEach(function(s){ catalogN+=s.count||0; });
        var g1=el("div","fgroup"); g1.appendChild(el("span","flabel","النوع"));
        [{k:"all",l:"الكل",e:"All",n:tot},{k:"gold",l:"ذهب",e:"Gold",n:totK.gold},{k:"diamond",l:"ألماس",e:"Diamond",n:totK.diamond},{k:"silver",l:"فضة",e:"Silver",n:totK.silver}].forEach(function(c){
          var b=el("button","chip"+(JWF.kind===c.k?" active":""),((window.__isEn&&window.__isEn())?(c.e||c.l):c.l)+" "+fmt(c.n));
          b.type="button"; b.onclick=function(){ JWF.kind=c.k; JWF.shown=60; JWF.loading=c.l; try{ renderJewel(); }catch(e){} ensureJewelKind(c.k).then(function(){ JWF.loading=null; renderJewel(); }); }; g1.appendChild(b);
        });
        chips.appendChild(g1);
        var g2=el("div","fgroup"); g2.appendChild(el("span","flabel",(window.__isEn&&window.__isEn())?"Karat":"العيار"));
        var ac=el("button","chip"+(JWF.karat==="all"?" active":""),"الكل");
        ac.type="button"; ac.onclick=function(){ JWF.karat="all"; renderJewel(); }; g2.appendChild(ac);
        var kc={}, knull=0;
        pool.forEach(function(x){ var k=x.karat?String(x.karat):(x.purity?String(x.purity):null); if(k) kc[k]=(kc[k]||0)+1; else knull++; });
        ["14","18","21","24","75","750","800","900","925","999"].forEach(function(kv){
          var b=el("button","chip"+(JWF.karat===kv?" active":""),kv+" "+fmt(kc[kv]||0));
          b.type="button"; if(!kc[kv]){ b.disabled=true; b.style.opacity=".45"; } else b.onclick=function(){ JWF.karat=kv; renderJewel(); }; g2.appendChild(b);
        });
        if(knull){ var bn=el("button","chip"+(JWF.karat==="__null"?" active":""),"مش معلن "+fmt(knull)); bn.type="button"; bn.onclick=function(){ JWF.karat="__null"; renderJewel(); }; g2.appendChild(bn); }
        chips.appendChild(g2);
        var g3=el("div","fgroup"); g3.appendChild(el("span","flabel","الوزن"));
        var wa=el("button","chip"+(JWF.wt==="all"?" active":""),"الكل");
        wa.type="button"; wa.onclick=function(){ JWF.wt="all"; renderJewel(); }; g3.appendChild(wa);
        [{k:"w1",l:"أقل من ٣ جم"},{k:"w2",l:"٣–٦ جم"},{k:"w3",l:"٦–١٠ جم"},{k:"w4",l:"١٠ جم+"}].forEach(function(w){
          var b=el("button","chip"+(JWF.wt===w.k?" active":""),w.l);
          b.type="button"; b.onclick=function(){ JWF.wt=w.k; renderJewel(); }; g3.appendChild(b);
        });
        var wnull=pool.filter(function(x){ return x.weight===null||x.weight===undefined; }).length;
        if(wnull){ var bw=el("button","chip"+(JWF.wt==="__null"?" active":""),"مش معلن "+fmt(wnull)); bw.type="button"; bw.onclick=function(){ JWF.wt="__null"; renderJewel(); }; g3.appendChild(bw); }
        chips.appendChild(g3);
        var g4=el("div","fgroup"); g4.appendChild(el("span","flabel","خصم"));
        [{k:"all",l:"الكل"},{k:"yes",l:"فيه خصم"}].forEach(function(d){
          var b=el("button","chip"+(JWF.disc===d.k?" active":""),d.l);
          b.type="button"; b.onclick=function(){ JWF.disc=d.k; renderJewel(); }; g4.appendChild(b);
        });
        chips.appendChild(g4);
        var gs=el("div","fgroup"); gs.appendChild(el("span","flabel","الترتيب"));
        [{k:"default",l:"الافتراضي"},{k:"price-asc",l:"الأرخص"},{k:"price-desc",l:"الأغلى"},{k:"new",l:"الأحدث"}].forEach(function(o){
          var b=el("button","chip"+(JWF.sort===o.k?" active":""),o.l); b.type="button"; b.onclick=function(){ JWF.sort=o.k; JWF.shown=60; renderJewel(); }; gs.appendChild(b);
        });
        chips.appendChild(gs);
        var g5=el("div","fgroup"); g5.appendChild(el("span","flabel","المحل"));
        var sa=el("button","chip"+(JWF.shop==="all"?" active":""),((window.__isEn&&window.__isEn())?"All shops ":"كل المحلات ")+fmt(tot));
        sa.type="button"; sa.onclick=function(){ JWF.shop="all"; JWF.shown=60; renderJewel(); }; g5.appendChild(sa);
        var shops=(meta2.shops||[]);
        var collapsed=shops.length>10 && !state.jwShopsOpen;
        (collapsed?shops.slice(0,10):shops).forEach(function(s){
          var _sn=(s.count||0)||pool.filter(function(x){ return (x.shop||x.shop_key||x.store)===s.key; }).length;
          var b=el("button","chip"+(JWF.shop===s.key?" active":""),(s.label||s.key)+fmt(_sn));
          b.type="button"; b.onclick=function(){ JWF.shop=s.key; JWF.shown=60; JWF.loading=(s.label||s.key); try{ renderJewel(); }catch(e){} ensureJewelShop(s.key).then(function(){ JWF.loading=null; renderJewel(); }); }; g5.appendChild(b);
        });
        if(shops.length>10){
          var tg=el("button","chip"+(state.jwShopsOpen?" active":""),(state.jwShopsOpen?"اقفل المحلات":("كل المحلات ("+ar(shops.length)+" محل) · "+ar(CUR_TOTAL||0)+" قطعة")));
          tg.type="button"; tg.onclick=function(){ state.jwShopsOpen=!state.jwShopsOpen; renderJewel(); }; g5.appendChild(tg);
        }
        chips.appendChild(g5);
      }
      box.innerHTML="";
      var head=el("div","resultcount");
      var gp=(window.__GOLDNOW__||{});
      if(gp.k21){
        head.textContent = "سعر النهاردة: عيار ٢١ "+fmtN(gp.k21)+" ج.م · عيار ٢٤ "+fmtN(gp.k24)+" ج.م · دولار "+fmtN(gp.usd)+" ج.م"+(gp.as_of?(" · "+relAge(gp.as_of)||""):"")+(gp.source?(" · "+gp.source):"");
      } else {
        head.textContent = "سعر النهاردة: بيحمّل…";
        if(!window.__GOLDREQ){ window.__GOLDREQ=1;
          Promise.all([loadJson("gold.json").catch(function(){return null;}),loadJson("fx.json").catch(function(){return null;})]).then(function(a){
            var j=a[0]||{}, f=a[1]||{};
            var k21=(j.karat&&j.karat["21"])?j.karat["21"].sell:null;
            var k24=(j.karat&&j.karat["24"])?j.karat["24"].sell:null;
            var usd=(f.usd_egp||f.usd||null);
            if(k21||k24){ window.__GOLDNOW__={k21:k21,k24:k24,usd:usd,as_of:j.as_of,source:j.source}; renderJewel(); }
          }).catch(function(){});
        }
      }
      head.style.cssText="font-weight:800;margin:0 0 8px";
      box.appendChild(head);
      if(!cur.length){ var em=el("div","empty","مفيش قطع في القسم ده."); box.appendChild(em); arabizeBody(); return; }
      var shown=JWF.shown||60;
      cur.slice(0,shown).forEach(function(x){
        var c=el("article","card");
        var src=jwImg(x.img);
        if(src){
          var gal=el("div","resgal");
          var im=document.createElement("img"); im.src=src; im.loading="lazy"; im.decoding="async"; im.referrerPolicy="no-referrer";
          im.onerror=function(){ this.style.display="none"; var p=this.parentNode; if(p){ var d=document.createElement("div"); d.className="noph"; d.textContent="مفيش صورة"; d.style.cssText="width:100%;height:150px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:.8rem;color:#64748b;background:#eef2f0"; p.appendChild(d);} };
          gal.appendChild(im); c.appendChild(gal);
        } else {
          var ph=el("div","noph","مفيش صورة"); ph.style.cssText="width:100%;height:150px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:.8rem;color:#64748b;background:#eef2f0"; c.appendChild(ph);
        }
        var t=el("div","ititle",fixName(x.title||"")); t.setAttribute("dir","auto"); c.appendChild(t);
        var _enK=(window.__isEn&&window.__isEn());
        c.appendChild(el("div","ostore",(x.shopLabel||x.shop||"")+" · "+(_enK?(x.kind==="gold"?"Gold":(x.kind==="diamond"?"Diamond":"Silver")):(x.kind==="gold"?"ذهب":(x.kind==="diamond"?"ألماس":"فضة")))));
        if(x.shopLabel && /\./.test(String(x.shopLabel))){ var _sd=el("div","posted","المتجر: "+x.shopLabel); _sd.style.cssText="font-size:11px;color:var(--muted);opacity:.8"; c.appendChild(_sd); }
        var _wLine="العيار: "+(x.karat?String(x.karat):(x.purity?("فضة "+x.purity):"مش معلن"))+(x.weight?(" · الوزن: "+fmtN(x.weight)+" جم"):"");
        c.appendChild(el("div","posted",_wLine));
        if(x.kind==="diamond") c.appendChild(el("div","posted","الحجر: "+(x.stone||"مش معلن")+(x.carat?(" · "+x.carat+" قيراط"):"")));
        var _p=(x.price===null||x.price===undefined||x.price==="")?null:Number(x.price);
        c.appendChild(el("div","price", _p===null? (x.quoteOnly? "بالطلب" : "السعر غير متاح") : fmtMoney(_p)));
        if(_p===null){ var _w=(x.weight?(fmt(x.weight)+" جم · "):""); c.appendChild(el("div","cmpt", x.quoteOnly? (_w+"المحل بيبيع بالطلب — السعر عند الاستفسار") : (_w+"محتاج نتأكد من السعر قبل ما نعرضه"))); }
        if(x.before && x.before>x.price){ c.appendChild(el("div","cmpt",(window.__isEn()?"was ":"كان ")+fmtMoney(x.before)+(x.disc?((window.__isEn()?" · off ":" · خصم ")+ar(Math.round(x.disc))+"٪"):""))); }
        c.appendChild(el("div","posted","نُشر "+postedLabel(x.posted||JW_ASOF)+(x.posted?"":" (آخر تحديث سعرنا)")));
        if(descAr(x.desc)){ var d1=el("div","odesc",descAr(x.desc)); d1.setAttribute("dir","auto"); d1.style.cssText="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:.85rem;line-height:1.5"; c.appendChild(d1); }
        if(x.url){ var a=el("a","go","القطعة ↗"); a.href=x.url; a.target="_blank"; a.rel="noopener noreferrer"; c.appendChild(a); }
        box.appendChild(c);
      });
      var shl=el("div","resultcount","بتشوف "+fmt(Math.min(shown,cur.length))+" من "+plNum(cur.length,"قطعة","قطعتين","قطع","قطعة")+(JWF.shop==="all"?" (المعروض من الفهرس)":""));
      shl.style.cssText="font-weight:800;margin:6px 0";
      box.appendChild(shl);
      if(cur.length>shown){
        var mb=el("button","pbtn","شوف المزيد (+"+fmt(Math.min(60,cur.length-shown))+")");
        mb.type="button"; mb.style.cssText="display:block;margin:10px auto 16px";
        mb.onclick=function(){ JWF.shown=shown+60; renderJewel(); };
        box.appendChild(mb);
      }
      arabizeBody();
      try{ refreshClearButtons(); }catch(e){}
    }
    if(state.jewelMeta){ paint(); return; }
    /* الملف الكامل ٤١٨ كيلو — بنرسم أول ٦٠ من صفحة ١٣٥ كيلو، والباقي بيوصل في الخلفية */
    fetch("jewelry-pages/first.json?v="+encodeURIComponent(BUILD)+"&t="+Date.now(),{cache:"no-store"})
      .then(function(r){ if(!r.ok) throw 0; return r.json(); })
      .then(function(j){ state.jewelMeta={shops:(j.shops||[]),items:(j.items||[])}; var nn=$("n-jewel"); if(nn) nn.textContent="("+fmt((j.shops||[]).reduce(function(a,s){return a+(s.count||0);},0))+")"; paint();
        fetch("jewelry.json?v="+encodeURIComponent(BUILD)+"&t="+Date.now(),{cache:"no-store"})
          .then(function(r){ return r.ok?r.json():null; })
          .then(function(fj){ if(fj && fj.items && fj.items.length){ state.jewelMeta={shops:(fj.shops||[]),items:fj.items}; try{ paint(); }catch(e){} } })
          .catch(function(){});
      })
      .catch(function(){ box.innerHTML='<div class="empty">مش قادرين نقرأ المشغولات دلوقتي.</div>'; });
  }

  var SHOP_L={noon:"نون",lcwaikiki:"LC Waikiki",townteam:"TOWN TEAM",dalydress:"DALY DRESS",okhtein:"OKHTEIN",sutra:"SUTRA",antibasic:"ANTI BASIC",chic:"CHIC",elbayat:"ELBAYAT ELMASRY",wya:"WYA",shaghaff:"SHAGHAFF",shestore:"SHE STORE",modish:"Modish",philan:"PHILAN",heka:"HEKA",creative:"CREATIVE",ashya:"ASHYA",qadim:"QADIM",pharaonic:"PHARAONIC"};
  var SHOES=null;
  var CLOTHF={shop:"all"};
  var CLOTHCACHE={}, CLOTHTRY={};
  function clothSortMode(){ if(state.clothSort) return state.clothSort; try{ return localStorage.getItem("aq_sort_clothes")||"default"; }catch(e){ return "default"; } }
  function clothLoadedShops(){ try{ var m={}; (clothesMeta().shops||[]).forEach(function(s){ m[s.key]=1; }); return Object.keys(CLOTHCACHE).filter(function(k){ return m[k]; }).length; }catch(e){ return 0; } }
  function clothLoadOrder(){
    var a=(clothesMeta().shops||[]).slice();
    a.sort(function(x,y){ return (x.count||0)-(y.count||0); });
    return a;
  }
  function loadNextClothesShop(){
    var order=clothLoadOrder();
    for(var i=0;i<order.length;i++){
      var k=order[i].key;
      if(!k||CLOTHCACHE[k]||CLOTHTRY[k]) continue;
      CLOTHTRY[k]=1;
      return ensureClothesShop(k);
    }
    return Promise.resolve();
  }
  function clothFeed(gender){
    var keys=Object.keys(CLOTHCACHE), arrs=keys.map(function(k){ return CLOTHCACHE[k]||[]; });
    var max=0; arrs.forEach(function(a){ if(a.length>max) max=a.length; });
    var out=[];
    for(var i=0;i<max;i++){
      for(var j=0;j<arrs.length;j++){
        var it=arrs[j][i];
        if(!it) continue;
        if(gender!=="all" && it.gender!==gender && it.gender!=="unisex") continue;
        if(it.cat){ var _c=catAr(it.cat); if(_c!==it.cat) it.cat=_c; }
        out.push(it);
      }
    }
    return out;
  }
  function clothCompleteScore(it){
    var n=0;
    if(it.title) n++;
    if(it.price) n++;
    if(it.images && it.images.length) n++;
    if(it.url) n++;
    if(it.cat) n++;
    if(it.size) n++;
    if(it.desc) n++;
    return n;
  }
  function sortClothes(list){
    var mode=clothSortMode();
    var a=list.slice();
    if(mode==="price-asc") a.sort(function(x,y){ return (x.price||1e12)-(y.price||1e12); });
    else if(mode==="price-desc") a.sort(function(x,y){ return (y.price||0)-(x.price||0); });
    else if(mode==="disc") a.sort(function(x,y){ return (y.disc||0)-(x.disc||0); });
    else if(mode==="complete") a.sort(function(x,y){ return clothCompleteScore(y)-clothCompleteScore(x); });
    return a;
  }
  function ensureClothesPool(target,gender,done){
    var all=(clothesMeta().shops||[]);
    if(clothFeed(gender).length>=target || clothLoadedShops()>=all.length){ done(); return; }
    loadNextClothesShop().then(function(){ ensureClothesPool(target,gender,done); });
  }
  function clothesMeta(){ return state.clothesMeta||{shops:[],items:[]}; }
  function ensureClothesShop(key){
    if(!key||key==="all"||CLOTHCACHE[key]) return Promise.resolve();
    return fetch("clothes/"+key+".json?v="+encodeURIComponent(BUILD)+"&t="+Date.now(),{cache:"no-store"})
      .then(function(r){ return r.json(); })
      .then(function(j){ CLOTHCACHE[key]=(j&&j.items)?j.items:[]; })
      .catch(function(){ CLOTHCACHE[key]=[]; });
  }
  function renderClothesChipsOnly(gender){
    /* بانل الملابس القديم ميت (clothes-catalog.js هو اللي بيرسم) — كان بيكرر
       شيب «من غير براند» بالعربي جنب «No brand» في نفس صف البراند. */
    return;
    var chips=$("clothesChips"); if(!chips) return;
    chips.innerHTML="";
    var meta=clothesMeta();
    /* الأعداد من نفس المصدر اللي بيرسم: الـpool المحمّل (أو المتجر المختار) — مش من كتالوج المتاجر */
    function poolFor(g){
      if(CLOTHF.shop && CLOTHF.shop!=="all"){
        return (CLOTHCACHE[CLOTHF.shop]||[]).filter(function(x){ return g==="all" || x.gender===g || x.gender==="unisex"; });
      }
      return clothFeed(g);
    }
    var tot={all:poolFor("all").length,men:poolFor("men").length,women:poolFor("women").length,kids:poolFor("kids").length};
    /* الأعداد متظهرش صفر قبل ما الداتا توصل — «…» مش ٠ */
    var _clReady = poolFor("all").length>0;
    [{k:"all",l:"الكل"},{k:"men",l:"رجالي"},{k:"women",l:"حريمي"},{k:"kids",l:"أطفالي"}].forEach(function(cc){
      var b=el("button","chip"+(gender===cc.k?" active":""),cc.l);
      b.type="button"; b.appendChild(el("span","cnt",_clReady?fmt(tot[cc.k]||0):"…"));
      b.onclick=function(){ state.gender=cc.k; state.clothesShown=60; renderClothes(cc.k); };
      chips.appendChild(b);
    });
  }
  function skelInto(box, label){
    if(!box || box.querySelector(".clothesSkel")) return;
    var wrap=document.createElement("div"); wrap.className="clothesSkel"; wrap.setAttribute("aria-busy","true");
    wrap.style.cssText="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;width:100%";
    for(var i=0;i<6;i++){
      var d=document.createElement("div"); d.className="card skel";
      d.style.cssText="min-height:230px;border-radius:14px;background:linear-gradient(90deg,#e9eeec 25%,#f4f7f6 37%,#e9eeec 63%);background-size:400% 100%;animation:aqskel 1.4s ease infinite";
      wrap.appendChild(d);
    }
    var n=document.createElement("div"); n.textContent=label||"بيتحمّل…";
    n.style.cssText="grid-column:1/-1;font-size:.85rem;color:#63736f;margin:2px 0";
    wrap.appendChild(n); box.appendChild(wrap);
    try{
      var mo=new MutationObserver(function(){
        if(box.querySelector(".card:not(.skel), article, .empty, .cmpcard")){ wrap.remove(); mo.disconnect(); }
      });
      mo.observe(box,{childList:true,subtree:true});
      setTimeout(function(){ try{ mo.disconnect(); }catch(e){} }, 20000);
    }catch(e){}
  }
  try{ window.skelInto=skelInto; }catch(e){}
  function clothesSkeleton(box){
    if(!box || box.querySelector(".clothesSkel") || box.querySelector(".card")) return;
    var wrap=document.createElement("div"); wrap.className="clothesSkel"; wrap.setAttribute("aria-busy","true");
    wrap.style.cssText="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;width:100%";
    for(var i=0;i<6;i++){
      var d=document.createElement("div"); d.className="card skel";
      d.style.cssText="min-height:230px;border-radius:14px;background:linear-gradient(90deg,#e9eeec 25%,#f4f7f6 37%,#e9eeec 63%);background-size:400% 100%;animation:aqskel 1.4s ease infinite";
      wrap.appendChild(d);
    }
    var n=document.createElement("div"); n.textContent="بيتحمّل…";
    n.style.cssText="grid-column:1/-1;font-size:.85rem;color:#63736f;margin:2px 0";
    wrap.appendChild(n); box.appendChild(wrap);
  }
  (function(){ try{ if(!document.getElementById("aqskelKf")){ var st=document.createElement("style"); st.id="aqskelKf";
    st.textContent="@keyframes aqskel{0%{background-position:100% 50%}100%{background-position:0 50%}}"; document.head.appendChild(st); } }catch(e){} })();
  function renderClothes(gender){
    /* 2026-12-28: تأجيل — شبكة الملابس وصورها (٢.٦ ميجا) كانت بتتحمّل وإحنا على تاب الشقق */
    try{ if(state.tab!=="fashion" && state.tab!=="clothes"){ window.__clothesPending=gender||"all"; return; } }catch(e){}
    renderClothesCore(gender);
    try{ if(typeof FXCL!=="undefined") FXCL.afterRender(); }catch(e){ console.error("fxcl",e); }
  }
  function renderClothesCore(gender){
    /* بانل الملابس القديم ميت: clothes-catalog.js هو اللي بيرسم (#ccBody · ١٠٠٠ كارت).
       كان بيفضل يكتب «بتشوف ٦٠ من ٧٣» في DOM مخفي وبيوقّع أي حد بيقرا الصفحة. */
    try{ var _m=$("clothesMeta"); if(_m) _m.textContent=""; var _b=$("clothesBody"); if(_b) _b.innerHTML=""; }catch(e){}
    return;
    var chips=$("clothesChips");
    var box=$("clothesBody"); if(!box) return;
    clothesSkeleton(box);
    loadJson("clothes.json").then(function(j){
      state.clothesMeta={shops:(j.shops||[]),items:(j.items||[])};
      var meta=clothesMeta();
      var totN=(meta.shops||[]).reduce(function(a2,s){return a2+(s.count||0);},0);
      var ncl=$("n-clothes"); if(ncl) ncl.textContent="("+fmt(totN)+")";
      try{ TABTOTAL.clothes=totN; }catch(e){}
      renderClothesChipsOnly(gender);
      var shopRow=document.getElementById("clothesShops");
      if(shopRow){
        shopRow.innerHTML="";
        var shops=meta.shops||[];
        if(shops.length>1){
          var g2=el("div","fgroup"); g2.appendChild(el("span","flabel","المتجر"));
          var total=shops.reduce(function(a,s){return a+(s.count||0);},0);
          var ac=el("button","chip"+(CLOTHF.shop==="all"?" active":""),"الكل "+fmt(clothFeed("all").length));
          ac.type="button"; ac.onclick=function(){ CLOTHF.shop="all"; state.clothesShown=60; renderClothes(gender); }; g2.appendChild(ac);
          var keys=shops.map(function(s){return s.key;});
          var lab={}; shops.forEach(function(s){ lab[s.key]=s.label; });
          var cnt={}; shops.forEach(function(s){ cnt[s.key]=s.count; });
          var collapsed=keys.length>10 && !state.shopsOpen;
          var vis=collapsed?keys.slice(0,10):keys;
          vis.forEach(function(sp){
            var b=el("button","chip"+(CLOTHF.shop===sp?" active":""),(lab[sp]||sp)+fmt(cnt[sp]||0));
            b.type="button";
            b.onclick=function(){ CLOTHF.shop=sp; state.clothesShown=60; ensureClothesShop(sp).then(function(){ renderClothes(gender); }); };
            g2.appendChild(b);
          });
          if(keys.length>10){
            var tg=el("button","chip"+(state.shopsOpen?" active":""),(state.shopsOpen?"اقفل المتاجر":("كل المتاجر ("+ar(keys.length)+")")));
            tg.type="button"; tg.onclick=function(){ state.shopsOpen=!state.shopsOpen; renderClothes(gender); }; g2.appendChild(tg);
          }
          shopRow.appendChild(g2);
        }
      }
      var shopSel=CLOTHF.shop||"all";
      var shown=state.clothesShown||60;
      var totAll=(meta.shops||[]).reduce(function(a,s){return a+(s.count||0);},0);
      function paint(){
      var items=(shopSel==="all") ? clothFeed(gender) : (CLOTHCACHE[shopSel]||[]).filter(function(x){ return (gender==="all" || x.gender===gender || x.gender==="unisex"); });
      if(typeof FXCL!=="undefined"){ items=items.filter(function(x){ try{ return FXCL.passOne(x); }catch(e){ return true; } }); }
      items=sortClothes(items);
      box.innerHTML="";
      if(!items.length){ box.innerHTML='<div class="empty">مفيش قطع في القسم ده.</div>'; arabizeBody(); try{ if(typeof FXCL!=="undefined") FXCL.afterRender(); }catch(e){} return; }
      var noteTxt = (shopSel==="all")
        ? "" : "";
      var _flt="";
      if(shopSel!=="all"){ try{ var _s=(meta.shops||[]).filter(function(x){return String(x.id||x.slug||x.name||"")===String(shopSel);})[0]; _flt=_s?(_s.name||_s.ar||_s.en||shopSel):shopSel; }catch(e){ _flt=shopSel; } }
      else if(gender && gender!=="all"){ _flt=({men:"رجالي",women:"حريمي",kids:"أطفالي",unisex:"يونيسكس"})[gender]||gender; }
      var cm=$("clothesMeta"); if(cm) cm.textContent=fmt(items.length)+" قطعة مطابقة"+(shopSel==="all"?" في اللي اتحمّل":"")+(items.length>shown?(" · بتشوف "+fmt(shown)):"")+(_flt?(" · "+_flt):"");
      try{ renderClothesChipsOnly(gender); }catch(e){}
      if(noteTxt) box.appendChild(el("div","resultcount",noteTxt));
      items.slice(0,shown).forEach(function(it){
        var c=el("article","card");
        var imgs=it.images||[];
        if(imgs.length){
          var gal=el("div","resgal");
          imgs.forEach(function(src,idx){ var im=document.createElement("img"); im.src=absUrl(src); im.loading="lazy"; im.decoding="async"; im.referrerPolicy="no-referrer"; im.onerror=function(){ this.style.display="none"; var p=this.parentNode; if(p&&!p.querySelector("img:not([style*='none'])")){ var d=document.createElement("div"); d.className="noph"; d.textContent="مفيش صورة"; d.style.cssText="width:100%;height:150px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:.8rem;color:#64748b;background:#eef2f0"; p.appendChild(d);} }; gal.appendChild(im); });
          c.appendChild(gal);
        } else {
          var ph=el("div","othumb ph","مفيش صورة"); ph.style.cssText="width:100%;height:150px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:.8rem;color:#64748b;background:#eef2f0"; c.appendChild(ph);
        }
        var t=el("div","ititle",fixName(it.title||"")); t.setAttribute("dir","auto"); c.appendChild(t);
        c.appendChild(el("div","ostore",(it.shopLabel||SHOP_L[it.shop]||it.shop||"")+(it.cat?(" · "+catAr(it.cat)):"")+(it.size?(" · مقاس "+it.size):"")));
        if(it.desc && it.desc.trim() && it.desc.trim()!==(it.title||"").trim() && it.desc.indexOf("مش متاح")<0){
          var dsc2=el("div","odesc",it.desc.trim());
          dsc2.style.cssText="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:.85rem;line-height:1.5";
          var _enR=(window.__isEn&&window.__isEn());
          var more2=el("button","pbtn",_enR?"Read more":"اقرأ المزيد"); more2.type="button";
          more2.onclick=function(){ var open=dsc2.style.webkitLineClamp==="unset"; dsc2.style.webkitLineClamp=open?"2":"unset"; more2.textContent=open?(_enR?"Read more":"اقرأ المزيد"):(_enR?"Less":"أقل"); };
          c.appendChild(dsc2); c.appendChild(more2);
        }
        c.appendChild(el("div","price",fmtMoney(it.price)));
        c.appendChild(el("div","fxline",fmtFx(it.price)));
        if(it.was && it.was>it.price){ c.appendChild(el("div","cmpt",(window.__isEn()?"was ":"كان ")+fmtMoney(it.was)+(it.disc?((window.__isEn()?" · off ":" · خصم ")+ar(Math.round(it.disc))+"٪"):""))); }
        c.appendChild(el("div","posted",it.posted?("نازل "+postedLabel(it.posted)):"تاريخ الإعلان مش منشور على المتجر"));
        if(it.offer_ends_at && aqPastDate(it.offer_ends_at)){ c.appendChild(expiredTag()); dimExpired(c); c.appendChild(el("div","posted","العرض كان متاح لحد: "+govDate(it.offer_ends_at))); }
        else c.appendChild(el("div","posted", it.offer_ends_at?((window.__isEn&&window.__isEn())?"Offer valid until: ":"العرض متاح لحد: ")+govDate(it.offer_ends_at):((window.__isEn&&window.__isEn())?"No end date":"العرض مش محدد بمدة")));
        if(it.url){ var a=el("a","go","القطعة ↗"); a.href=it.url; a.target="_blank"; a.rel="noopener nofollow"; c.appendChild(a); }
        box.appendChild(c);
      });
      if(items.length>shown){
        var mb=el("button","pbtn","شوف المزيد (+"+fmt(Math.min(60,items.length-shown))+")");
        mb.type="button"; mb.style.cssText="display:block;margin:10px auto 16px";
        mb.onclick=function(){ state.clothesShown=shown+60; renderClothes(gender); };
        box.appendChild(mb);
      } else if(shopSel==="all" && clothLoadedShops()<(meta.shops||[]).length){
        var mb2=el("button","pbtn","شوف المزيد من متاجر تانية ("+ar(clothLoadedShops())+"/"+ar((meta.shops||[]).length)+")");
        mb2.type="button"; mb2.style.cssText="display:block;margin:10px auto 16px";
        mb2.onclick=function(){ mb2.disabled=true; mb2.textContent="بيتحمّل…"; loadNextClothesShop().then(function(){ renderClothes(gender); }); };
        box.appendChild(mb2);
      }
      arabizeBody();
      try{ refreshClearButtons(); }catch(e){}
      try{ if(typeof FXCL!=="undefined") FXCL.afterRender(); }catch(e){}
      }
      if(shopSel==="all"){ ensureClothesPool(Math.max(shown, clothSortMode()!=="default"?600:shown), gender, function(){ paint(); }); }
      else { paint(); }
    }).catch(function(){
      box.innerHTML='<div class="empty">مقدرتش أجيب إعلانات الملابس — جرّب تحديث الصفحة.</div>';
    });
  }

  var SHOES_SHOWN=60;
  function shoesSortMode(){ try{ return localStorage.getItem("aq_sort_shoes")||"price-asc"; }catch(e){ return "price-asc"; } }
  function sortShoes(list){
    var mode=shoesSortMode();
    var a=list.slice();
    if(mode==="price-desc") a.sort(function(x,y){ return (y.price||0)-(x.price||0); });
    else if(mode==="disc") a.sort(function(x,y){ return (y.discount||0)-(x.discount||0); });
    else if(mode==="new") a.sort(function(x,y){ return String(y.posted_at||"").localeCompare(String(x.posted_at||"")); });
    else if(mode==="complete") a.sort(function(x,y){ return shoeScore(y)-shoeScore(x); });
    else a.sort(function(x,y){ return (x.price||1e12)-(y.price||1e12); });
    return a;
  }
  function shoeScore(x){
    var n=0; ["title","price","img","url","shop","size_range","posted_at"].forEach(function(k){ var v=x[k]; if(v!==undefined&&v!==null&&v!=="") n++; }); return n;
  }
  function renderShoes(gender){
    try{ if(!panelIsVisible("panel-shoes")){ window.__shoesDirty=true; return; } }catch(e){}
    renderShoesCore(gender);
    try{ if(typeof FXSH!=="undefined") FXSH.afterRender(); }catch(e){ console.error("fxsh",e); }
  }
  function renderShoesCore(gender){
    var box=$("shoesBody"), chips=$("shoesChips"), meta=$("shoesMeta");
    if(box) skelInto(box);
    function paint(){
      var all=(SHOES&&SHOES.items)||[];
      var cnt={all:all.length,men:0,women:0,kids:0};
      all.forEach(function(x){ if(cnt[x.gender]!=null) cnt[x.gender]++; });
      if(chips){ chips.innerHTML="";
        var _en=(window.__isEn&&window.__isEn())?true:false;
        [{k:"all",l:_en?"All":"الكل"},{k:"men",l:_en?"Men":"رجالي"},{k:"women",l:_en?"Women":"حريمي"},{k:"kids",l:_en?"Kids":"أطفالي"}].forEach(function(c){
          var b=el("button","chip"+(gender===c.k?" active":""),c.l+" \u00b7 "+fmt(cnt[c.k]||0));
          b.type="button"; b.onclick=function(){ SHOES_SHOWN=60; state.gender=c.k; renderShoes(c.k); };
          chips.appendChild(b);
        });
      }
      var items=sortShoes(all.filter(function(x){ return gender==="all"||x.gender===gender; }));
      if(typeof FXSH!=="undefined"){ items=items.filter(function(x){ try{ return FXSH.passOne(x); }catch(e){ return true; } }); }
      box.innerHTML="";
      if(!items.length){ box.innerHTML='<div class="empty">'+((window.__isEn&&window.__isEn())?'No shoes in this section yet.':'مفيش أحذية في القسم ده دلوقتي.')+'</div>'; }
      items.slice(0,SHOES_SHOWN).forEach(function(x){
        var c=el("article","card");
        if(x.img){
          var iw=el("div","galwrap");
          var im=document.createElement("img"); im.src=absUrl(x.img); im.alt=x.title||""; im.loading="lazy"; im.decoding="async";
          im.style.cssText="width:100%;height:190px;object-fit:cover;border-radius:12px;display:block;background:#eef2f7";
          iw.appendChild(im); c.appendChild(iw);
        } else {
          var ph=el("div","noph","مفيش صورة");
          ph.style.cssText="height:120px;display:flex;align-items:center;justify-content:center;background:#f1f5f9;border-radius:12px;color:#64748b;font-weight:700";
          c.appendChild(ph);
        }
        var p=el("div","price",fmtMoney(x.price)); p.setAttribute("data-num","1");
        if(x.price_before&&x.price_before>x.price){
          p.appendChild(el("small","old",fmtMoney(x.price_before)));
          if(x.discount) p.appendChild(el("span","disc",fmt(x.discount)+"٪"));
        }
        c.appendChild(p);
        c.appendChild(el("div","ititle",fixName(x.title||"")));
        if(x.size_range) c.appendChild(el("div","posted","المقاسات: "+x.size_range));
        c.appendChild(el("div","posted","المتجر: نون"+(x.in_stock?" · متاح":" · مش متاح")));
        c.appendChild(relLine("نُشر", x.posted_at, "تاريخ الإعلان مش منشور على نون"));
        c.appendChild(relLine("آخر تأكيد", x.checked_at, "مش متاح"));
        if(x.url){ var a2=el("a","go","العرض على نون ↗"); a2.href=x.url; a2.target="_blank"; a2.rel="noopener nofollow"; c.appendChild(a2); }
        box.appendChild(c);
      });
      TABTOTAL.shoes=all.length;
      var _en2=(window.__isEn&&window.__isEn())?true:false;
      if(meta) meta.textContent=_en2
        ? ("Showing "+fmt(Math.min(SHOES_SHOWN,items.length))+" of "+fmt(items.length)+" items · Source: "+((SHOES&&SHOES.source)||"Noon"))
        : (fmt(Math.min(SHOES_SHOWN,items.length))+" من "+fmt(items.length)+" قطعة · المصدر: "+(SHOES&&SHOES.source||"نون"));
      var _sm=document.getElementById("shMore");
      if(_sm){ _sm.hidden=items.length<=SHOES_SHOWN;
        _sm.textContent=(_en2?"Show more (+":"شوف المزيد (+")+fmt(Math.min(60,Math.max(0,items.length-SHOES_SHOWN)))+")";
        _sm.onclick=function(){ SHOES_SHOWN+=60; paint(); }; }
      arabize(box);
    }
    if(SHOES){ paint(); return; }
    box.innerHTML='<div class="empty">بنجهّز كتالوج الأحذية…</div>';
    loadJson("shoes.json").then(function(j){ SHOES=j; paint(); })
      .catch(function(){ box.innerHTML='<div class="empty">مفيش بيانات أحذية متاحة دلوقتي.</div>'; });
  }
  var GOVJOBS=null;
  var GOVF={auth:"all"};
  function govDate(v){ return fmtStamp(v); }
  var BRANCHES=null, BRANCHES_OPEN=false;
  var CMPBOX=null, CMPBOX_OPEN=false;
  function renderCmpBox(){
    var host=$("cmpBox"); if(!host) return;
    if(!CMPBOX){
      (function(){
        var ctl=(typeof AbortController!=="undefined")?new AbortController():null;
        var tm=ctl?setTimeout(function(){ try{ ctl.abort(); }catch(e){} },6000):null;
        return fetch("offers/compare.json?v="+encodeURIComponent(BUILD),{cache:"no-store",signal:ctl?ctl.signal:undefined})
          .then(function(r){ if(tm) clearTimeout(tm); return r.ok?r.json():null; })
          .catch(function(){ if(tm) clearTimeout(tm); return null; });
      })().then(function(j){return j;})
        .then(function(j){ if(!j) return; CMPBOX=j; renderCmpBox(); }).catch(function(){});
      return;
    }
    host.innerHTML="";
    var items=(CMPBOX.items||[]);
    var btn=el("button","pbtn","الأرخص فين — "+fmt(items.length)+" مقارنة "+(CMPBOX_OPEN?"▴":"▾"));
    btn.type="button"; btn.onclick=function(){ CMPBOX_OPEN=!CMPBOX_OPEN; renderCmpBox(); };
    host.appendChild(btn);
    if(!CMPBOX_OPEN) return;
    var wrap=el("div","branchlist");
    items.slice(0,60).forEach(function(it){
      var row=el("div","branchrow");
      row.appendChild(el("div","bname",it.name+(it.unit?(" · "+it.unit):"")));
      var big=it.pct>30;
      var tag=el("span","badge",(it.n||0)+" متاجر"); if(big){ tag.style.cssText="background:#fee2e2;color:#b91c1c"; }
      row.appendChild(tag);
      if(big) row.appendChild(el("span","badge src","فرق كبير"));
      row.appendChild(el("div","posted","أرخص: "+it.cheap_store+" — "+fmtMoney(it.cheap)));
      if(it.max) row.appendChild(el("div","posted","أغلى: "+fmtMoney(it.max)));
      row.appendChild(el("div","posted","الفرق: "+fmtMoney(it.spread)+(it.pct?(" ("+fmtN(it.pct)+"٪)"):"")));
      row.appendChild(el("div","posted",it.date?((window.__isEn()?"Price date: ":"تاريخ السعر: ")+it.date):(window.__isEn()?"Price date not available":"تاريخ السعر مش متاح")));
      wrap.appendChild(row);
    });
    if(items.length>60) wrap.appendChild(el("div","posted","بيان أول ٦٠ مقارنة من "+fmt(items.length)+" — الباقي في الملف الكامل."));
    host.appendChild(wrap);
    arabize(host);
  }
  function renderBranches(){
    var host=$("branchBox"); if(!host) return;
    if(!BRANCHES){
      fetch("gomla-branches.json?v="+encodeURIComponent(BUILD),{cache:"no-store"}).then(function(r){return r.ok?r.json():null;})
        .then(function(j){ if(!j) return; BRANCHES=j; renderBranches(); }).catch(function(){});
      return;
    }
    host.innerHTML="";
    var _bl=(BRANCHES.offers||BRANCHES.branches||[]);
    var btn=el("button","pbtn","فروع "+(BRANCHES.name||BRANCHES.store||"المتاجر")+" ("+fmt(_bl.length)+") "+(BRANCHES_OPEN?"▴":"▾"));
    btn.type="button";
    btn.onclick=function(){ BRANCHES_OPEN=!BRANCHES_OPEN; renderBranches(); };
    host.appendChild(btn);
    if(!BRANCHES_OPEN) return;
    var wrap=el("div","branchlist");
    _bl.forEach(function(b){
      var row=el("div","branchrow");
      row.appendChild(el("div","bname",b.item||b.name||""));
      if(b.address||b.desc) row.appendChild(el("div","posted",b.address||b.desc));
      if(b.phone){ var a=el("a","go alt","اتصل"); a.href="tel:"+String(b.phone).replace(/\s+/g,""); row.appendChild(a); }
      row.appendChild(el("div","posted","التوصيل: "+(b.delivery||"مش معلن")));
      wrap.appendChild(row);
    });
    host.appendChild(wrap);
    arabize(host);
  }

  var INITF={entity:"all",kind:"all",status:"all",dl:"all"};
  var INIT_L={ministry:"وزارة",government:"حكومية",central_bank:"البنك المركزي",bank:"بنك",private:"شركة خاصة",ngo:"جمعية/مؤسسة",international:"منظمة دولية"};
  var KIND_L2={training:"تدريب",funding:"تمويل مشروعات",grant:"منحة",aid:"دعم عيني",competition:"مسابقة",workshop:"ورشة",incubator:"حاضنة",accelerator:"مسرّعة",scholarship:"منحة دراسية",hackathon:"هاكاثون"};
  var INIT_DL_L={opennow:"مفتوح دلوقتي",soon:"بيقفل في ٧ أيام",late:"عدّى ميعاده",none:"مفيش ميعاد"};
  function initDl(r){
    if(r.status==="closed") return "late";
    if(!r.deadline) return "none";
    var t=Date.parse(r.deadline); if(isNaN(t)) return "none";
    var d=t-Date.now();
    if(d<0) return "late";
    if(d<=7*86400000) return "soon";
    return "opennow";
  }
  var BEN_L={youth:"شباب",graduates:"خريجين",women:"نساء",children:"أطفال",families:"أسر أولى بالرعاية",disabled:"ذوو إعاقة"};
  var COV_L={"gov-wide":"الجمهورية",online:"أونلاين",cairo:"القاهرة",matariya:"المطرية والمناطق"};
  function initFacet(items,groups,active){
    var res={};
    groups.forEach(function(g){
      var pool=items.filter(function(r){
        return groups.every(function(g2){
          if(g2.k===g.k) return true;
          var sel=active[g2.k];
          return sel==="all" || g2.get(r)===sel;
        });
      });
      var m={__all:pool.length};
      pool.forEach(function(r){ var v=g.get(r); if(v) m[v]=(m[v]||0)+1; });
      res[g.k]=m;
    });
    return res;
  }
  function sortModeFor(tab,def){ try{ return localStorage.getItem("aq_sort_"+tab)||def||"default"; }catch(e){ return def||"default"; } }
  function sortVal(x,keys){
    for(var i=0;i<(keys||[]).length;i++){
      var v=x[keys[i]];
      if(v===undefined||v===null||v==="") continue;
      if(typeof v==="string" && /\d{4}-\d{2}-\d{2}/.test(v)){ var t=Date.parse(v); if(!isNaN(t)) return t; continue; }
      var n=Number(v); if(isFinite(n)) return n;
    }
    return null;
  }
  function rowComplete(x,fields){
    var n=0; (fields||[]).forEach(function(k){ var v=x[k]; if(Array.isArray(v)){ if(v.length) n++; } else if(v!==undefined&&v!==null&&v!=="") n++; }); return n;
  }
  function genericSort(list,tab,opt){
    opt=opt||{}; var mode=sortModeFor(tab,opt.def); var a=list.slice();
    var dv=function(x){ return sortVal(x,opt.date||[]); }, pv=function(x){ return sortVal(x,opt.price||[]); };
    if(mode==="new") a.sort(function(x,y){ var A=dv(x),B=dv(y); if(A===null&&B===null) return 0; if(A===null) return 1; if(B===null) return -1; return B-A; });
    else if(mode==="old") a.sort(function(x,y){ var A=dv(x),B=dv(y); if(A===null&&B===null) return 0; if(A===null) return 1; if(B===null) return -1; return A-B; });
    else if(mode==="price-asc") a.sort(function(x,y){ var A=pv(x),B=pv(y); if(A===null&&B===null) return 0; if(A===null) return 1; if(B===null) return -1; return A-B; });
    else if(mode==="price-desc") a.sort(function(x,y){ var A=pv(x),B=pv(y); if(A===null&&B===null) return 0; if(A===null) return 1; if(B===null) return -1; return B-A; });
    else if(mode==="complete") a.sort(function(x,y){ return rowComplete(y,opt.fields)-rowComplete(x,opt.fields); });
    return a;
  }
  var LINKAUDIT=null;
  function loadLinkAudit(){
    return fetch("link-audit.json?v="+encodeURIComponent(BUILD),{cache:"no-store"})
      .then(function(r){ return r.ok?r.json():null; })
      .then(function(j){ if(j&&j.dead) LINKAUDIT=j.dead; })
      .catch(function(){});
  }
  function attachDeadBadge(host,url){
    if(!LINKAUDIT||!url||!host) return;
    var code=LINKAUDIT[url]; if(!code) return;
    var b=el("span","badge","اللينك مش شغال · "+ar(code));
    b.style.cssText="background:#fee2e2;color:#991b1b;font-weight:800";
    b.title="الخادم رجّع "+code+" — اللينك ميت ومحتاج مصدر تاني";
    host.appendChild(b);
  }
  function renderInitiatives(){
    var box=$("initBody"), chips=$("initChips"), meta=$("initMeta");
    if(!box) return;
    function paint(list){
      var groups=[
        {k:"entity",label:"الجهة",get:function(r){return r.organizer_type;},map:INIT_L},
        {k:"kind",label:"النوع",get:function(r){return r.kind;},map:KIND_L2},
        {k:"status",label:"الحالة",get:function(r){return r.status||"unknown";},map:{open:"مفتوح",closed:"مقفول",unknown:"مش معلن"}},
        {k:"dl",label:"التقديم",get:function(r){return initDl(r);},map:INIT_DL_L}
      ];
      var cur=list.filter(function(r){
        if(INITF.dl!=="all" && initDl(r)!==INITF.dl) return false;
        return (INITF.entity==="all"||r.organizer_type===INITF.entity)
          && (INITF.kind==="all"||r.kind===INITF.kind)
          && (INITF.status==="all"||(r.status||"unknown")===INITF.status);
      });
      cur=genericSort(cur,"initiatives",{date:["deadline","checked_at"],fields:["title","organizer","kind","status","deadline","apply_url","summary","source_url","coverage"]});
      if(meta) meta.textContent = plNum(cur.length,"مبادرة","مبادرتين","مبادرات","مبادرة")+(INITF.entity!=="all"||INITF.kind!=="all"||INITF.status!=="all"?" مطابقة للفلتر":"");
      if(chips){
        chips.innerHTML="";
        chips.style.flexDirection="column"; chips.style.gap="2px"; chips.style.width="100%"; chips.style.maxWidth="100%";
        var fc=initFacet(list,groups,INITF);
        groups.forEach(function(g){
          var vals=fc[g.k]||{__all:0};
          var keys=Object.keys(vals).filter(function(k){return k!=="__all";}).sort(function(a,b){return (vals[b]||0)-(vals[a]||0);});
          if(!keys.length) return;
          var row=el("div","fgroup"); row.style.cssText="width:100%;max-width:100%;box-sizing:border-box;scroll-snap-type:none"; row.appendChild(el("span","flabel",window.__tr(g.label)));
          var ac=el("button","chip"+(INITF[g.k]==="all"?" active":""),"الكل "+fmt((fc[g.k]||{}).__all||0));
          ac.type="button"; ac.onclick=function(){ INITF[g.k]="all"; renderInitiatives(); }; row.appendChild(ac);
          keys.forEach(function(v){
            var n=vals[v]||0;
            var b=el("button","chip"+(INITF[g.k]===v?" active":""),_ml(g,v)+fmt(n));
            b.type="button";
            if(!n){ b.disabled=true; b.style.opacity=".45"; b.style.cursor="default"; }
            else b.onclick=function(){ INITF[g.k]=v; renderInitiatives(); };
            row.appendChild(b);
          });
          chips.appendChild(row);
        });
      }
      box.innerHTML="";
      if(!cur.length){ box.innerHTML='<div class="empty">مفيش مبادرات في القسم ده.</div>'; return; }
      cur.forEach(function(x){
        var c=el("article","card");
        var _ci=cardImg(x); if(_ci) c.appendChild(_ci); else { var _pb=phNode(x.organizer||fixName(x.title||""),"initiatives",160); _pb.setAttribute("data-ph-upgraded","1"); c.appendChild(_pb); }
        c.appendChild(el("div","ititle",fixName(x.title||"")));
        c.appendChild(el("div","ostore",(x.organizer||"")+(x.organizer_type?(" · "+(INIT_L[x.organizer_type]||x.organizer_type)):"")));
        if(x.kind) c.appendChild(el("div","posted","النوع: "+(KIND_L2[x.kind]||x.kind)));
        var sbI=aqStatusBadge(x); if(sbI) c.appendChild(sbI);
        if(x.status==="closed" && x.deadline && aqPastDate(x.deadline)){ dimExpired(c); }
        if(x.status==="open" && x.deadline && aqPastDate(x.deadline)){
          c.appendChild(expiredTag()); dimExpired(c);
          c.appendChild(el("div","posted","آخر ميعاد: "+govDate(x.deadline)));
        } else if(x.status==="open" && x.deadline){
          var dl=Date.parse(x.deadline);
          if(!isNaN(dl)){
            var days=Math.ceil((dl-Date.now())/86400000);
            if(days>=0 && days<=7){ var db=el("span","badge","آخر ميعاد: "+govDate(x.deadline)+" · باقي "+ar(days)+" يوم"); db.style.cssText="background:#fee2e2;color:#991b1b;font-weight:800"; c.appendChild(db); }
            else c.appendChild(el("div","posted","آخر ميعاد: "+govDate(x.deadline)));
          }
        }
        if(x.beneficiary && x.beneficiary.length) c.appendChild(el("div","posted","المستفيد: "+x.beneficiary.map(function(b){return BEN_L[b]||b;}).join(" · ")));
        if(x.coverage) c.appendChild(el("div","posted","التغطية: "+(COV_L[x.coverage]||x.coverage)));
        if(x.cost) c.appendChild(el("div","posted","التكلفة: "+(x.cost==="free"?"مجاني":(x.cost==="paid"?"بمدفوع":"مش معلن"))));
        if(x.individual_allowed===false) c.appendChild(el("div","posted","التقديم: شركات"));
        else if(x.individual_allowed===true) c.appendChild(el("div","posted","التقديم: فردي"));
        if(x.summary){ var sm=el("div","odesc",x.summary); sm.setAttribute("dir","auto"); sm.style.cssText="display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;font-size:.85rem;line-height:1.55"; c.appendChild(sm); }
        var acts=el("div","acts");
        if(x.apply_url){ var a1=el("a","go","قدّم ↗"); a1.href=x.apply_url; a1.target="_blank"; a1.rel="noopener nofollow"; acts.appendChild(a1); attachDeadBadge(acts,x.apply_url); }
        if(x.details_url){ var a2=el("a","go","التفاصيل ↗"); a2.href=x.details_url; a2.target="_blank"; a2.rel="noopener nofollow"; acts.appendChild(a2); attachDeadBadge(acts,x.details_url); }
        if(acts.children.length) c.appendChild(acts);
        box.appendChild(c);
      });
      arabizeBody();
      try{ refreshClearButtons(); }catch(e){}
    }
    if(state.init){ paint(state.init); return; }
    fetch("initiatives.json?v="+encodeURIComponent(BUILD)+"&t="+Date.now(),{cache:"no-store"})
      .then(function(r){ if(!r.ok) throw 0; return r.json(); })
      .then(function(j){ state.init=(j&&j.items)?j.items:(j||[]); paint(state.init); var nn=$("n-init"); if(nn) nn.textContent="("+fmt(state.init.length)+")"; })
      .catch(function(){ box.innerHTML='<div class="empty">مش قادرين نقرأ المبادرات دلوقتي — جرّب تاني.</div>'; });
  }

  var HLTHF={kind:"all",org:"all",status:"all",cov:"all",aud:"all",cost:"all"};
  var HAUD_L={everyone:"للجميع",children:"أطفال",adults:"بالغين",women:"نساء",families:"أسر",pregnant:"حوامل",chronic:"أمراض مزمنة",unknown:"مش معلن"};
  function audKey(r){
    var a=r.audience; if(!a) return "unknown";
    var arr=(Array.isArray(a)?a.map(String):[String(a)]).slice().sort();
    if(arr.length===1) return (arr[0]==="all")?"everyone":arr[0];
    return arr.map(function(x){ return x==="all"?"everyone":x; }).join("+");
  }
  function audLabel(v){
    if(!v) return "مش معلن";
    return String(v).split("+").map(function(x){ return HAUD_L[x]||x; }).join(" + ");
  }
  var HKIND_L={screening:"فحص مبكر",clinic:"عيادة/قافلة",awareness:"توعية",vaccination:"تطعيم",campaign:"حملة قومية",medicine:"نواقص أدوية"};
  var HORG_L={mohp:"وزارة الصحة",government:"حكومية",public_authority:"هيئة حكومية",health_org:"جمعية صحية",government_hospital:"مستشفى حكومي"};
  var HCOV_L={"gov-wide":"الجمهورية",cairo:"القاهرة",matariya:"المطرية والمناطق",unknown:"مش معلن"};
  function renderHealth(){
    var box=$("healthBody"), chips=$("healthChips"), meta=$("healthMeta");
    if(!box) return;
    function paint(list){
      var groups=[
        {k:"kind",label:"النوع",get:function(r){return r.kind||"unknown";},map:HKIND_L},
        {k:"org",label:"الجهة",get:function(r){return r.organizer_type||"unknown";},map:HORG_L},
        {k:"status",label:"الحالة",get:function(r){return r.status||"unknown";},map:{ongoing:"جاري",ended:"منتهي",unknown:"مش معلن"}},
        {k:"cov",label:"التغطية",get:function(r){return r.coverage||"unknown";},map:HCOV_L},
        {k:"aud",label:"الجمهور",get:function(r){ return audKey(r); },map:{},labelFn:audLabel},
        {k:"cost",label:"التكلفة",get:function(r){return r.cost==="free"?"free":"unknown";},map:{free:"مجاني",unknown:"مش معلن"}}
      ];
      var cur=list.filter(function(r){
        if(HLTHF.aud!=="all" && audKey(r)!==HLTHF.aud) return false;
        if(HLTHF.cost!=="all" && (r.cost==="free"?"free":"unknown")!==HLTHF.cost) return false;
        return (HLTHF.kind==="all"||(r.kind||"unknown")===HLTHF.kind)
          && (HLTHF.org==="all"||(r.organizer_type||"unknown")===HLTHF.org)
          && (HLTHF.status==="all"||(r.status||"unknown")===HLTHF.status)
          && (HLTHF.cov==="all"||(r.coverage||"unknown")===HLTHF.cov);
      });
      cur=genericSort(cur,"health",{date:["start_date","checked_at"],fields:["title","organizer","kind","status","start_date","place","apply_url","source_url","coverage"]});
      if(meta) meta.textContent = plNum(cur.length,"إعلان صحي","إعلانين صحيين","إعلانات صحية","إعلان صحي")+(HLTHF.kind!=="all"||HLTHF.org!=="all"||HLTHF.status!=="all"||HLTHF.cov!=="all"?" مطابق للفلتر":"");
      if(chips){
        chips.innerHTML="";
        chips.style.flexDirection="column"; chips.style.gap="2px"; chips.style.width="100%"; chips.style.maxWidth="100%";
        var fc=initFacet(list,groups,HLTHF);
        groups.forEach(function(g){
          var vals=fc[g.k]||{__all:0};
          var keys=Object.keys(vals).filter(function(k){return k!=="__all";}).sort(function(a,b){return (vals[b]||0)-(vals[a]||0);});
          if(!keys.length) return;
          var row=el("div","fgroup"); row.style.cssText="width:100%;max-width:100%;box-sizing:border-box;scroll-snap-type:none"; row.appendChild(el("span","flabel",window.__tr(g.label)));
          var ac=el("button","chip"+(HLTHF[g.k]==="all"?" active":""),"الكل "+fmt((fc[g.k]||{}).__all||0));
          ac.type="button"; ac.onclick=function(){ HLTHF[g.k]="all"; renderHealth(); }; row.appendChild(ac);
          keys.forEach(function(v){
            var n=vals[v]||0;
            var b=el("button","chip"+(HLTHF[g.k]===v?" active":""),(g.labelFn?g.labelFn(v):_ml(g,v))+fmt(n));
            b.type="button";
            if(!n){ b.disabled=true; b.style.opacity=".45"; b.style.cursor="default"; }
            else b.onclick=function(){ HLTHF[g.k]=v; renderHealth(); };
            row.appendChild(b);
          });
          chips.appendChild(row);
        });
      }
      box.innerHTML="";
      if(!cur.length){ box.innerHTML='<div class="empty">مفيش إعلانات صحية في القسم ده.</div>'; return; }
      cur.forEach(function(x){
        var c=el("article","card");
        var _ci=cardImg(x); if(_ci) c.appendChild(_ci); else { var _pb=phNode(x.organizer||fixName(x.title||""),"health",160); _pb.setAttribute("data-ph-upgraded","1"); c.appendChild(_pb); }
        c.appendChild(el("div","ititle",fixName(x.title||"")));
        c.appendChild(el("div","ostore",(x.organizer||"")+(x.organizer_type?(" · "+(HORG_L[x.organizer_type]||x.organizer_type)):"")));
        if(x.kind) c.appendChild(el("div","posted","النوع: "+(HKIND_L[x.kind]||x.kind)));
        var sbH=aqStatusBadge(x); if(sbH) c.appendChild(sbH);
        if(x.start_date) c.appendChild(el("div","posted","يبدأ: "+govDate(x.start_date)));
        if(x.end_date) c.appendChild(el("div","posted","ينتهي: "+govDate(x.end_date)));
        c.appendChild(el("div","posted","التغطية: "+(HCOV_L[x.coverage||"unknown"]||"مش معلن")));
        if(x.place) c.appendChild(el("div","posted","المكان: "+x.place));
        c.appendChild(el("div","posted","التكلفة: "+(x.cost==="free"?"مجاني":(x.cost==="paid"?"بمدفوع":"مش معلن"))));
        if(x.registration){ var rg=el("div","odesc",x.registration); rg.setAttribute("dir","auto"); rg.style.cssText="display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;font-size:.85rem;line-height:1.55"; c.appendChild(rg); }
        var acts=el("div","acts");
        var u=x.apply_url||x.source_url;
        if(u){ var a1=el("a","go",x.apply_url?"قدّم ↗":"التفاصيل ↗"); a1.href=u; a1.target="_blank"; a1.rel="noopener nofollow"; acts.appendChild(a1); attachDeadBadge(acts,u); }
        if(acts.children.length) c.appendChild(acts);
        box.appendChild(c);
      });
      arabizeBody();
      try{ refreshClearButtons(); }catch(e){}
    }
    if(state.health){ paint(state.health); return; }
    fetch("health.json?v="+encodeURIComponent(BUILD)+"&t="+Date.now(),{cache:"no-store"})
      .then(function(r){ if(!r.ok) throw 0; return r.json(); })
      .then(function(j){ state.health=(j&&j.items)?j.items:(j||[]); paint(state.health); var nn=$("n-health"); if(nn) nn.textContent="("+fmt(state.health.length)+")"; })
      .catch(function(){ box.innerHTML='<div class="empty">مش قادرين نقرأ إعلانات الصحة دلوقتي.</div>'; });
  }

  var GSVF={cat:"all",online:"all",ent:"all"};
  function renderGovSvc(){
    var box=$("gsvcBody"), chips=$("gsvcChips"), meta=$("gsvcMeta");
    if(!box) return;
    function paint(list){
      var groups=[
        {k:"cat",label:"الفئة",get:function(r){return r.category||"أخرى";},map:{}},
        {k:"online",label:"طريقة التقديم",get:function(r){return r.online?"online":"paper";},map:{online:"أونلاين",paper:"ورقي"}},
        {k:"ent",label:"الجهة",get:function(r){return r.entity||"مش معلن";},map:{}}
      ];
      var cur=list.filter(function(r){
        return (GSVF.cat==="all"||(r.category||"أخرى")===GSVF.cat)
          && (GSVF.online==="all"||((r.online?"online":"paper")===GSVF.online))
          && (GSVF.ent==="all"||(r.entity||"مش معلن")===GSVF.ent);
      });
      cur=genericSort(cur,"govsvc",{fields:["name","entity","category","description","requirements","fees","duration","apply_url","source_url"]});
      if(meta) meta.textContent = plNum(cur.length,"خدمة","خدمتين","خدمات","خدمة")+(GSVF.cat!=="all"||GSVF.online!=="all"||GSVF.ent!=="all"?" مطابقة للفلتر":"");
      if(chips){
        chips.innerHTML="";
        var fc=initFacet(list,groups,GSVF);
        groups.forEach(function(g){
          var vals=fc[g.k]||{__all:0};
          var keys=Object.keys(vals).filter(function(k){return k!=="__all";}).sort(function(a,b){return (vals[b]||0)-(vals[a]||0);});
          if(!keys.length) return;
          var row=el("div","fgroup"); row.appendChild(el("span","flabel",window.__tr(g.label)));
          var ac=el("button","chip"+(GSVF[g.k]==="all"?" active":""),"الكل "+fmt((fc[g.k]||{}).__all||0));
          ac.type="button"; ac.onclick=function(){ GSVF[g.k]="all"; renderGovSvc(); }; row.appendChild(ac);
          keys.forEach(function(v){
            var n=vals[v]||0;
            var b=el("button","chip"+(GSVF[g.k]===v?" active":""),_ml(g,v)+fmt(n));
            b.type="button";
            if(!n){ b.disabled=true; b.style.opacity=".45"; b.style.cursor="default"; }
            else b.onclick=function(){ GSVF[g.k]=v; renderGovSvc(); };
            row.appendChild(b);
          });
          chips.appendChild(row);
        });
      }
      box.innerHTML="";
      if(!cur.length){ box.innerHTML='<div class="empty">مفيش خدمات في القسم ده.</div>'; return; }
      cur.forEach(function(x){
        var c=el("article","card");
        c.appendChild(el("div","ititle",fixName(x.name||"")));
        c.appendChild(el("div","ostore",x.entity||""));
        if(x.category) c.appendChild(el("div","posted","الفئة: "+x.category));
        c.appendChild(el("span","badge "+(x.online?"hire":"src"), x.online?"أونلاين":"ورقي"));
        var svcT=el("div","posted","خدمة مستمرة"); svcT.style.cssText="color:#0b6b63;font-weight:800"; c.appendChild(svcT);
        if(x.description){ var d1=el("div","odesc",x.description); d1.setAttribute("dir","auto"); d1.style.cssText="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:.85rem;line-height:1.55"; c.appendChild(d1); }
        if(x.requirements){ c.appendChild(el("div","posted","المطلوب: "+x.requirements)); }
        if(x.fees||x.duration){
          var _fd=[]; if(x.fees) _fd.push("الرسوم: "+x.fees); if(x.duration) _fd.push("المدة: "+x.duration);
          c.appendChild(el("div","posted",_fd.join(" · ")));
        } else c.appendChild(el("div","posted","الرسوم والمدة على البوابة الرسمية"));
        if(x.hotline){ var hl=el("a","posted","الخط الساخن: "+x.hotline); hl.href="tel:"+String(x.hotline).replace(/[^0-9+]/g,""); hl.style.cssText="color:#0b6b63;font-weight:800;text-decoration:none"; c.appendChild(hl); }
        var acts=el("div","acts");
        if(x.apply_url){ var a1=el("a","go","قدّم أونلاين ↗"); a1.href=x.apply_url; a1.target="_blank"; a1.rel="noopener nofollow"; acts.appendChild(a1); }
        if(x.details_url){ var a2=el("a","go","التفاصيل ↗"); a2.href=x.details_url; a2.target="_blank"; a2.rel="noopener nofollow"; acts.appendChild(a2); attachDeadBadge(acts,x.details_url); }
        if(acts.children.length) c.appendChild(acts);
        box.appendChild(c);
      });
      arabizeBody(box);
      try{ refreshClearButtons(); }catch(e){}
    }
    if(state.govsvc){ paint(state.govsvc); return; }
    fetch("gov-services.json?v="+encodeURIComponent(BUILD)+"&t="+Date.now(),{cache:"no-store"})
      .then(function(r){ if(!r.ok) throw 0; return r.json(); })
      .then(function(j){ state.govsvc=(j&&j.items)?j.items:(j||[]); paint(state.govsvc); var nn=$("n-govsvc"); if(nn) nn.textContent="("+fmt(state.govsvc.length)+")"; })
      .catch(function(){ box.innerHTML='<div class="empty">مش قادرين نقرأ الخدمات دلوقتي.</div>'; });
  }
  function renderGovJobs(mode){
    var box=$("govBody"), chips=$("govChips"), meta=$("govMeta");
    function paint(){
      var all=(GOVJOBS||[]);
      var st={open:0,upcoming:0,closed:0}; all.forEach(function(x){ var s=aqStatusOf(x); if(st[s]!=null) st[s]++; });
      var m=mode||"all";
      state.govMode=m;
      if(GOVF.auth!=="all"){ }

      if(chips){ chips.innerHTML="";
        var authPool=all.filter(function(x){ return GOVF.auth==="all"||x.authority===GOVF.auth; });
        var auths={}; all.forEach(function(x){ if(x.authority) auths[x.authority]=(auths[x.authority]||0)+1; });
        if(Object.keys(auths).length>1){
          var arow=el("div","fgroup"); arow.appendChild(el("span","flabel","الجهة"));
          var ac=el("button","chip"+(GOVF.auth==="all"?" active":""),"الكل "+fmt(all.length));
          ac.type="button"; ac.onclick=function(){ GOVF.auth="all"; renderGovJobs(state.govMode||"all"); }; arow.appendChild(ac);
          Object.keys(auths).forEach(function(a){
            var b2=el("button","chip"+(GOVF.auth===a?" active":""),a+fmt(auths[a]));
            b2.type="button"; b2.onclick=function(){ GOVF.auth=a; renderGovJobs(state.govMode||"all"); }; arow.appendChild(b2);
          });
          chips.appendChild(arow);
        }
        var st2={all:authPool.length,open:0,upcoming:0,closed:0};
        authPool.forEach(function(x){ var s=aqStatusOf(x); if(st2[s]!=null) st2[s]++; });
        var srow=el("div","fgroup"); srow.appendChild(el("span","flabel","الحالة"));
        [{k:"all",l:"الكل"},{k:"open",l:"مفتوح"},{k:"upcoming",l:"قريب"},{k:"closed",l:"مقفول"}].forEach(function(c){
          var n=st2[c.k]||0;
          var b=el("button","chip"+(m===c.k?" active":""),c.l+fmt(n)); b.type="button";
          if(!n&&m!==c.k){ b.disabled=true; b.style.opacity=".45"; }
          else b.onclick=function(){ state.govMode=c.k; renderGovJobs(c.k); };
          srow.appendChild(b);
        });
        chips.appendChild(srow);
      }
      var items=genericSort(all.filter(function(x){ return (m==="all"||aqStatusOf(x)===m) && (GOVF.auth==="all"||x.authority===GOVF.auth); }),"govjobs",{date:["apply_closes_at","apply_opens_at"],fields:["title","authority","grade","qualification","salary","apply_url","description"]});
      box.innerHTML="";
      if(!items.length){ box.innerHTML='<div class="empty">مفيش وظايف حكومية في القسم ده دلوقتي.</div>'; }
      items.forEach(function(x){
        var c=el("article","card");
        if(x.logo_local){ var lw=el("div","galwrap"); var im=document.createElement("img");
          im.src=absUrl(x.logo_local); im.alt=x.authority||""; im.loading="lazy";
          im.style.cssText="width:100%;height:104px;object-fit:contain;background:#fff;border-radius:12px;display:block;padding:10px;border:1px solid #eef2f0";
          lw.appendChild(im); c.appendChild(lw);
        } else { var ph=el("div","noph","الجهة: "+(x.authority||"")); ph.style.cssText="height:90px;display:flex;align-items:center;justify-content:center;background:#f1f5f9;border-radius:12px;color:#475569;font-weight:700"; c.appendChild(ph); }
        c.appendChild(el("div","ititle",fixName(x.title||"")));
        c.appendChild(el("div","ostore",x.authority||""));
        var sbJ=aqStatusBadge(x); if(sbJ) c.appendChild(sbJ);
        if(x.grade) c.appendChild(el("div","posted","الدرجة: "+x.grade));
        if(x.qualification) c.appendChild(el("div","posted","المؤهل: "+x.qualification));
        if(x.experience) c.appendChild(el("div","posted","الخبرة: "+x.experience));
        if(x.age_limit) c.appendChild(el("div","posted","السن: "+x.age_limit));
        if(x.location) c.appendChild(el("div","posted","المكان: "+x.location));
        c.appendChild(el("div","posted","عدد الوظائف: "+(x.vacancies?fmt(x.vacancies):"العدد مش معلن")));
        c.appendChild(el("div","posted","الراتب: "+(x.salary||"مش معلن")));
        if(x.apply_opens_at) c.appendChild(el("div","posted","يفتح: "+govDate(x.apply_opens_at)));
        c.appendChild(el("div","posted",x.apply_closes_at?("يقفل: "+govDate(x.apply_closes_at)):"ميعاد القفل مش معلن"));
        if(x.apply_closes_at){
          var dd=new Date(x.apply_closes_at);
          if(!isNaN(dd.getTime())){
            var left=Math.ceil((dd-new Date())/86400000);
            if(left>=0 && left<=1){
              var wb=el("span","badge","آخر ميعاد "+govDate(x.apply_closes_at));
              wb.style.cssText="background:#fee2e2;color:#b91c1c;font-weight:900";
              c.appendChild(wb);
            }
          }
        }
        if(x.description){ var d1=el("p","desc",x.description); c.appendChild(d1); }
        if(x.documents) c.appendChild(el("div","posted","المستندات: "+x.documents));
        if(x.apply_url && x.status!=="closed"){ var a=el("a","go","قدّم ↗"); a.href=x.apply_url; a.target="_blank"; a.rel="noopener nofollow"; c.appendChild(a); attachDeadBadge(c,x.apply_url); }
        if(x.source_url){ var s2=el("a","go alt","صفحة المصدر ↗"); s2.href=x.source_url; s2.target="_blank"; s2.rel="noopener nofollow"; c.appendChild(s2); }
        box.appendChild(c);
      });
      var _tot=Math.max((all||[]).length,(items||[]).length,st.open+st.upcoming+st.closed);
      if(meta && !all.length){ meta.textContent=(window.__isEn()?"Loading…":"بيحمّل…"); }
      else if(meta) meta.textContent=window.__C(items.length,_tot,"{n} وظائف معروضة من {total}","{n} of {total} jobs shown")+" · "+window.__C(st.open,0,"{n} مفتوح","{n} open")+" · "+window.__C(st.upcoming,0,"{n} قريب","{n} upcoming")+(st.closed?(" · "+window.__C(st.closed,0,"{n} مقفول","{n} closed")):"");
      TABTOTAL.govjobs=all.length; updateTabCounts();
      arabize(box);
    }
    if(GOVJOBS){ paint(); return; }
    box.innerHTML='<div class="empty">بنجهّز وظايف الحكومة…</div>';
    loadJson("gov-jobs.json").then(function(j){ GOVJOBS=Array.isArray(j)?j:(j.items||[]); paint(); })
      .catch(function(){ box.innerHTML='<div class="empty">مفيش بيانات وظايف حكومية دلوقتي.</div>'; });
  }
  function renderHousing(mode){
    var chips=$("housingChips");
    var box=$("housingBody"); if(!box) return;
    if(mode==="auto") mode=null;
    loadJson("gov-housing.json").then(function(j){
      var allH=j.items||[];
      var st={open:0,upcoming:0,closed:0};
      allH.forEach(function(x){ var s=(x.status||"open"); if(s==="soon") s="upcoming"; if(s==="open" && x.open_at){ var _o=new Date(x.open_at); if(!isNaN(_o.getTime()) && _o.getTime()>Date.now()) s="upcoming"; } if(st[s]!=null) st[s]++; });
      if(!mode){
        mode=(state.housingMode&&state.housingMode!=="auto")?state.housingMode:(["upcoming","open","closed"].filter(function(m2){ return st[m2]>0; })[0]||"open");
      }
      state.housingMode=mode;
      var nonEmpty=["open","upcoming","closed"].filter(function(k){ return (st[k]||0)>0; });
      if(chips){ chips.innerHTML="";
        if(nonEmpty.length>1){
          [{k:"open",l:"متاح دلوقتي"},{k:"upcoming",l:"قريب"},{k:"closed",l:"أرشيف"}].forEach(function(c){
            var n=st[c.k]||0;
            var b=el("button","chip"+(mode===c.k?" active":""),c.l); b.type="button";
            b.appendChild(el("span","cnt",String(n)));
            if(!n&&mode!==c.k){ b.disabled=true; b.style.opacity=".45"; b.style.cursor="default"; }
            else b.onclick=function(){ state.housingUser=true; renderHousing(c.k); };
            chips.appendChild(b);
          });
        }
      }
      var items=genericSort(allH.filter(function(x){ var s=(x.status||"open"); if(s==="soon") s="upcoming"; return s===mode; }),"housing",{date:["deadline","open_at"],price:["price_from"],fields:["title","authority","city","unit_types","price_from","payment","deadline","apply_url"]});
      items=items.slice().sort(function(a,b){ var ra=(a.rank==null?99:a.rank), rb=(b.rank==null?99:b.rank); return ra-rb; });
      box.innerHTML="";
      var _upOpen=allH.filter(function(x){ var s2=(x.status||"open"); return s2==="upcoming" && x.open_at; }).map(function(x){ return x.open_at; }).sort()[0];
      var _openToAll=allH.some(function(x){ var s2=(x.status||"open"); return s2==="open" && !/مدرجين/.test(x.note||""); });
      if(!_openToAll){ var _hl=el("div","cmpwarn",_upOpen?("مفيش طرح مفتوح للجميع دلوقتي — أقرب طرح يفتح "+dateLabel(_upOpen)):"مفيش طرح مفتوح للجميع دلوقتي."); _hl.style.fontWeight="900"; box.appendChild(_hl); }
      if(!items.length){ box.innerHTML='<div class="empty">مفيش إعلانات إسكان في القسم ده دلوقتي — أول ما ينزل إعلان هيظهر هنا.</div>'; }
      items.forEach(function(x){
        var c=el("article","card");
        var _ci=cardImg(x); if(_ci) c.appendChild(_ci);
        c.appendChild(el("div","ititle",fixName(x.title||"")));
        c.appendChild(el("div","ostore",(x.authority||"")+(x.project?(" · "+x.project):"")));
        /* نوع الطرح ظاهر على الكارت: تمليك ≠ إيجار مدعوم — ده اللي بيغيّر قرار الزائر */
        try{
          var _KL={units:["وحدات تمليك","Owner-occupied units"],rent:["إيجار مدعوم","Subsidised rent"],land:["أراضي","Land"],commercial:["تجاري","Commercial"],industrial:["صناعي","Industrial"],cooperative:["تعاوني","Cooperative"],rural:["ريف","Rural"]};
          var _kl=String(x.kind_label||"").trim();
          var _raw=/^(units|land|rent|commercial|industrial|cooperative|rural)$/i.test(_kl);
          var _map=_KL[x.kind]||["",""];
          var _en=(window.__isEn&&window.__isEn());
          var _hasAr=/[\u0621-\u064A]/.test(_kl);
          /* في EN: ممنوع يبان ليبل عربي خام؛ وفي AR: ممنوع يبان مفتاح خام زي «units» */
          var _k2=(_en&&_hasAr) ? (_map[1]||x.kind||"") : ((!_raw && _kl) ? _kl : ((_en?_map[1]:_map[0]) || x.kind || ""));
          if(_k2){
            var _kb=el("div","hkbadge",_k2);
            _kb.style.cssText="display:inline-block;font-size:.62rem;font-weight:800;border-radius:6px;padding:1px 7px;margin:2px 0 4px;background:"+(x.kind==="rent"?"#e0f2fe;color:#075985;border:1px solid #7dd3fc":"#f1f5f9;color:#334155;border:1px solid #cbd5e1");
            c.appendChild(_kb);
          }
          if(x.income_limits) c.appendChild(el("p","desc","حدود الدخل: "+x.income_limits));
          if(x.down_payment!==null && x.down_payment!==undefined) c.appendChild(el("p","desc","مقدم الحجز: "+(Number(x.down_payment)===0?(window.__isEn&&window.__isEn()?"0 (no down payment)":"٠ — بدون مقدم"):fmtMoney(x.down_payment))));
          if(x.submission_state) c.appendChild(el("p","desc","حالة التقديم: "+(x.submission_state==="closed"?(window.__isEn&&window.__isEn()?"closed":"مقفول"):x.submission_state)));
        }catch(e){}
        if(x.price_from){ c.appendChild(el("div","price",fmtMoney(x.price_from)+(x.price_to?(" — "+fmtMoney(x.price_to)):""))); }
        if(x.payment){ c.appendChild(el("p","desc",x.payment)); }
        if(x.unit_types) c.appendChild(el("p","desc",x.unit_types));
        if(x.conditions){ var cd=el("p","desc","الشروط: "+x.conditions); cd.style.webkitLineClamp="3"; c.appendChild(cd); }
        if(x.note){ var nt=el("p","desc",x.note); nt.style.fontWeight="800"; nt.style.color="#b45309"; c.appendChild(nt); }
        var sbHo=x.badge? el("span","badge",x.badge) : aqStatusBadge(x); if(sbHo) c.appendChild(sbHo);
        if(x.deadline) c.appendChild(el("div","posted","آخر ميعاد: "+postedLabel(x.deadline)));
        if(x.deadline && aqPastDate(x.deadline)){ dimExpired(c); }
        if(x.source_type==="media"){ var mw=el("div","cmpwarn","مصدر إعلامي — مش إعلان رسمي"); c.appendChild(mw); }
        if(x.apply_url){ var a=el("a","go","قدّم ↗"); a.href=x.apply_url; a.target="_blank"; a.rel="noopener nofollow"; c.appendChild(a); attachDeadBadge(c,x.apply_url); }
        box.appendChild(c);
      });
      var mm=$("housingMeta"); if(mm) mm.textContent=window.__C(items.length,allH.length,"{n} إعلانات معروضة من {total}","{n} of {total} listings shown")+((window.__isEn&&window.__isEn())?" · Source: ":" · المصدر: ")+(j.source||"");
      TABTOTAL.housing=allH.length;
      arabize(box);
    }).catch(function(e){ try{ window.__HOUSERR=String((e&&e.stack)||e).slice(0,400); }catch(_){} box.innerHTML='<div class="empty">'+window.__loadingText('مفيش بيانات إسكان متاحة دلوقتي.')+'</div>'; });
  }
  function arDate(v){ return fmtStamp(v); }
  var COURSE_WARN={"mcit-digilians-3":"البوابة مش متاحة وقت الفحص — جرّب تاني"};
  var COURSEF={cost:"all",mode:"all",status:"all",field:"all",dur:"all"}; var CF_ALL=false;
  var CMODE_L={online:"أونلاين",onsite:"حضوري",hybrid:"مختلط"};
  var CSTAT_L={open:"مفتوح",upcoming:"قريب",closed:"مقفول"};
  var CDUR_L={short:"ساعات (أقل من ١٠)",long:"ساعات (١٠+)",months:"بالشهور",none:"مش مذكور"};
  function courseFields(x){
    return String(x.field||"").split("·").map(function(t){ return t.trim(); }).filter(Boolean);
  }
  function courseDur(x){
    var d=String(x.duration||"").trim();
    if(!d) return "none";
    var latin=d.replace(/[٠-٩]/g,function(c){ return String("٠١٢٣٤٥٦٧٨٩".indexOf(c)); });
    if(/شهر|أشهر|شهرًا/.test(d)) return "months";
    if(/ساعة|ساعات|دقيقة|دقائق/.test(d)){
      var m=latin.match(/[0-9]+/);
      if(!m) return "short";
      var n=parseInt(m[0],10);
      if(/ساعة|ساعات/.test(d)) return n<10?"short":"long";
      return "short";
    }
    return "none";
  }
  function courseMatch(x, skip){
    var paid=(x.cost==="paid"||x.paid===true);
    if(skip!=="cost" && COURSEF.cost!=="all" && ((COURSEF.cost==="paid")!==paid)) return false;
    if(skip!=="mode" && COURSEF.mode!=="all" && x.mode!==COURSEF.mode) return false;
    if(skip!=="status" && COURSEF.status!=="all" && x.status!==COURSEF.status) return false;
    if(skip!=="field" && COURSEF.field!=="all" && courseFields(x).indexOf(COURSEF.field)<0) return false;
    if(skip!=="dur" && COURSEF.dur!=="all" && courseDur(x)!==COURSEF.dur) return false;
    return true;
  }
  function renderCourses(mode){
    var cfb=$("coursesFiltersBtn"), cch=$("coursesChips");
    if(cfb && cch && !cfb.dataset.wired){ cfb.dataset.wired="1"; cfb.onclick=function(){ var open=getComputedStyle(cch).display!=="none"; cch.style.display=open?"none":"flex"; cfb.setAttribute("aria-expanded",open?"false":"true"); cfb.textContent=open?"الفلاتر ▾":"الفلاتر ▴"; }; }
    var chips=$("coursesChips");
    function buildChips(all){
      if(!chips) return;
      chips.innerHTML="";
      chips.style.flexDirection="column"; chips.style.gap="2px"; chips.style.width="100%"; chips.style.maxWidth="100%";
      function rowFor(label){
        var row=el("div","fgroup");
        row.style.cssText="width:100%;max-width:100%;box-sizing:border-box;scroll-snap-type:none";
        row.appendChild(el("span","flabel",label));
        chips.appendChild(row);
        return row;
      }
      function allChip(row,key){
        var n=all.filter(function(x){ return courseMatch(x,key); }).length;
        var ac=el("button","chip"+(COURSEF[key]==="all"?" active":""),"الكل "+fmt(n));
        ac.type="button"; ac.onclick=function(){ COURSEF[key]="all"; renderCourses(mode); };
        row.appendChild(ac);
      }
      var single=[
        {k:"cost",label:"السعر",get:function(x){return (x.cost==="paid"||x.paid===true)?"paid":"free";},map:{free:"مجاني",paid:"بمقابل"}},
        {k:"mode",label:"النوع",get:function(x){return x.mode||null;},map:CMODE_L},
        {k:"status",label:"الحالة",get:function(x){return x.status||null;},map:CSTAT_L},
        {k:"dur",label:"المدة",get:function(x){return courseDur(x);},map:CDUR_L}
      ];
      single.forEach(function(g){
        var vals={};
        all.forEach(function(x){ if(!courseMatch(x,g.k)) return; var v=g.get(x); if(v) vals[v]=(vals[v]||0)+1; });
        var keys=Object.keys(vals);
        if(keys.length<2) return;
        var row=rowFor(g.label);
        allChip(row,g.k);
        keys.sort(function(a,b){ return vals[b]-vals[a]; }).forEach(function(v){
          var n=vals[v]||0;
          var b=el("button","chip"+(COURSEF[g.k]===v?" active":""),_ml(g,v)+fmt(n));
          b.type="button";
          if(!n && COURSEF[g.k]!==v){ b.disabled=true; b.style.opacity=".45"; }
          else b.onclick=function(){ COURSEF[g.k]=v; renderCourses(mode); };
          row.appendChild(b);
        });
      });
      var topics={};
      all.forEach(function(x){ if(!courseMatch(x,"field")) return; courseFields(x).forEach(function(t){ topics[t]=(topics[t]||0)+1; }); });
      var tkeys=Object.keys(topics);
      if(tkeys.length>=2){
        var trow=rowFor("المجال");
        allChip(trow,"field");
        var tlim=CF_ALL?tkeys.length:8;
        tkeys.sort(function(a,b){ return topics[b]-topics[a]; }).slice(0,tlim).forEach(function(t){
          var n=topics[t]||0;
          var lab=t.length>22?(t.slice(0,20)+"…"):t;
          var b=el("button","chip"+(COURSEF.field===t?" active":""),lab+fmt(n));
          b.type="button"; b.title=t;
          if(!n && COURSEF.field!==t){ b.disabled=true; b.style.opacity=".45"; }
          else b.onclick=function(){ COURSEF.field=t; renderCourses(mode); };
          trow.appendChild(b);
        });
        if(tkeys.length>8){
          var xb=el("button","chip",CF_ALL?"أقل ▴":("كل المجالات"+fmt(tkeys.length)+" ▾"));
          xb.type="button"; xb.onclick=function(){ CF_ALL=!CF_ALL; renderCourses(mode); };
          trow.appendChild(xb);
        }
      }
    }
    var box=$("coursesBody"); if(!box) return;
    loadJson("courses.json").then(function(j){
      var all=Array.isArray(j)?j:(j.items||[]);
      buildChips(all);
      var items0=all.filter(function(x){ return courseMatch(x,null); });
      var items=genericSort(items0,"courses",{date:["apply_closes_at","apply_opens_at"],fields:["title","provider","field","duration","mode","city","cost","apply_url","description"]});
      box.innerHTML="";
      if(!items.length){ box.innerHTML='<div class="empty">مفيش برامج في القسم ده دلوقتي.</div>'; }
      items.forEach(function(x){
        var c=el("article","card");
        c.appendChild(el("div","ititle",fixName(x.title||"")));
        c.appendChild(el("div","ostore",(x.provider||"")+(x.field?(" · "+x.field):"")));
        var bits=[]; if(x.duration) bits.push(x.duration);
        if(x.mode==="onsite") bits.push("حضوري"); else if(x.mode==="online") bits.push("أونلاين"); else if(x.mode==="hybrid") bits.push("مختلط"); else if(x.mode) bits.push(x.mode);
        if(x.city) bits.push(x.city);
        if(bits.length) c.appendChild(el("div","posted",bits.join(" · ")));
        c.appendChild(el("div","posted",(x.cost==="paid")?"بمقابل":"مجاني"));
        var dl="";
        if(x.status==="closed") dl="التقديم مقفول"+(x.apply_closes_at?(" · كان لحد "+arDate(x.apply_closes_at)):"");
        else if(x.apply_closes_at) dl="التقديم لحد "+arDate(x.apply_closes_at);
        else dl="التسجيل مستمر";
        c.appendChild(el("div","posted",dl));
        var sbC=aqStatusBadge(x); if(sbC) c.appendChild(sbC);
        if(x.status==="closed" && x.apply_closes_at && aqPastDate(x.apply_closes_at)){ dimExpired(c); }
        if(x.eligibility){ var e1=el("p","desc",x.eligibility); c.appendChild(e1); }
        if(x.description){ var d1=el("p","desc",x.description); c.appendChild(d1); }
        if(COURSE_WARN[x.id]) c.appendChild(el("div","cmpwarn",COURSE_WARN[x.id]));
        if(x.apply_url && x.status!=="closed"){
          var a=el("a","go","قدّم ↗"); a.href=x.apply_url; a.target="_blank"; a.rel="noopener nofollow"; c.appendChild(a);
        }
        var src=x.source_url||(x.sources&&x.sources[0]);
        if(src){ var s2=el("a","go alt","صفحة المصدر ↗"); s2.href=src; s2.target="_blank"; s2.rel="noopener nofollow"; c.appendChild(s2); }
        c.appendChild(el("div","posted","اتأكدنا منه: "+arDate(x.checked_at)));
        box.appendChild(c);
      });
      var m=$("coursesMeta"); if(m) m.textContent=(items.length<all.length?window.__C(items.length,all.length,"{n} برامج من {total}","{n} of {total} programmes"):window.__C(items.length,0,"{n} برامج","{n} programmes"));
      arabize(box);
    }).catch(function(e){ try{ window.__COURSERR=String((e&&e.stack)||e).slice(0,400); }catch(_){} box.innerHTML='<div class="empty">'+window.__loadingText('مفيش بيانات كورسات متاحة دلوقتي.')+'</div>'; });
  }
  var usedTimer=null;
  function drawUsed(items, meta, box){
    items=items||[];
    box.innerHTML="";
    if(!items.length){ box.innerHTML='<div class="empty">مفيش إعلانات مستعمل دلوقتي.</div>'; return; }
    items.forEach(function(it){
      var c=el("article","card");
      var imgs=it.images||(it.image?[it.image]:[]);
      if(imgs.length){ var im=document.createElement("img"); im.src=absUrl(imgs[0]); im.alt=""; im.loading="lazy"; im.decoding="async"; im.style.cssText="width:100%;height:160px;object-fit:cover;border-radius:14px"; c.appendChild(im); }
      else { var ph3=phNode(x.shopLabel||x.shop||"","clothes",160,true); ph3.setAttribute("data-ph-upgraded","1"); c.appendChild(ph3); }
      c.appendChild(el("div","ititle",fixName(it.title||"")));
      if(descAr(it.desc)){ var d=el("p","desc",descAr(it.desc)); c.appendChild(d); }
      if(it.price){ c.appendChild(el("div","price",fmtMoney(it.price))); c.appendChild(el("div","fxline",fmtFx(it.price))); }
      else { c.appendChild(el("div","price","السعر مش معلن")); }
      c.appendChild(el("div","ostore",(it.city||"")+(it.source?(" · "+it.source):"")));
      if(it.posted_at) c.appendChild(el("div","posted","نُشر "+postedLabel(it.posted_at)));
      if(it.url){ var a=el("a","go","الإعلان ↗"); a.href=it.url; a.target="_blank"; a.rel="noopener nofollow"; c.appendChild(a); }
      else { c.appendChild(el("div","posted",(window.__isEn&&window.__isEn())?"No direct link":"مفيش لينك مباشر")); }
      box.appendChild(c);
    });
    if(meta) meta.textContent=plNum(items.length,"إعلان","إعلانين","إعلانات","إعلان");
    arabize(box);
  }
  function loadUsedStatic(){
    var box=$("usedBody"), meta=$("usedMeta");
    if(!box) return;
    if(meta) meta.textContent="بيحمّل…";
    loadJson("used-results/used.json?v="+encodeURIComponent(BUILD)).then(function(j){
      var items=genericSort((j&&j.items)||[],"used",{date:["posted_at"],price:["price"],fields:["title","desc","price","url","images","city","source"]});
      drawUsed(items, meta, box);
    }).catch(function(){ box.innerHTML='<div class="empty">مفيش إعلانات مستعمل دلوقتي.</div>'; if(meta) meta.textContent=""; });
  }
  function renderUsedResults(reqId, q){
    var box=$("usedBody"), meta=$("usedMeta");
    if(!reqId){ loadUsedStatic(); return; }
    box.innerHTML='<div class="empty">مفيش إعلانات مستعمل لسه — أول ما تنزل هتظهر هنا.</div>';
    if(meta) meta.textContent="الطلب اتسجل · بنلف على المواقع";
    var tries=0;
    clearInterval(usedTimer);
    usedTimer=setInterval(function(){
      tries++;
      if(tries>12){ clearInterval(usedTimer); loadUsedStatic(); return; } if(false){ box.innerHTML=''; return; }
      loadJson("used-results/"+reqId+".json").then(function(j){
        clearInterval(usedTimer);
        var items=genericSort(j.items||[],"used",{date:["posted_at"],price:["price"],fields:["title","desc","price","url","images","city","source"]});
        box.innerHTML="";
        if(!items.length){ box.innerHTML='<div class="empty">'+window.__loadingText('مفيش نتايج للطلب ده.')+'</div>'; }
        items.forEach(function(it){
          var c=el("article","card");
          var imgs=it.images||(it.image?[it.image]:[]);
          if(imgs.length){ var im=document.createElement("img"); im.src=absUrl(imgs[0]); im.alt=""; im.loading="lazy"; im.decoding="async"; im.style.cssText="width:100%;height:160px;object-fit:cover;border-radius:14px;background:#eef2f7"; im.onerror=function(){ var p2=this.parentNode; if(p2){ this.style.display="none"; var d2=document.createElement("div"); d2.className="noph"; d2.textContent="مفيش صورة"; d2.style.cssText="width:100%;height:160px;border-radius:14px;display:flex;align-items:center;justify-content:center;background:#f1f5f9;color:#64748b;font-weight:700"; p2.insertBefore(d2,this); } }; c.appendChild(im); }
          else { var ph3=phNode(x.shopLabel||x.shop||"","clothes",160,true); ph3.setAttribute("data-ph-upgraded","1"); c.appendChild(ph3); }
          c.appendChild(el("div","ititle",fixName(it.title||"")));
          if(it.desc){ var d=el("p","desc",decText(it.desc)); c.appendChild(d); }
          if(it.price){ c.appendChild(el("div","price",fmtMoney(it.price))); c.appendChild(el("div","fxline",fmtFx(it.price))); }
          c.appendChild(el("div","ostore",(it.city||"")+(it.source?(" · "+it.source):"")));
          if(it.posted_at) c.appendChild(el("div","posted","نُشر "+postedLabel(it.posted_at)));
          if(it.url){ var a=el("a","go","الإعلان ↗"); a.href=it.url; a.target="_blank"; a.rel="noopener nofollow"; c.appendChild(a); }
          box.appendChild(c);
        });
        if(meta) meta.textContent=fmt(items.length)+" نتيجة";
        arabize(box);
      }).catch(function(){});
    },10000);
  }
  /* توحيد الحروف: ة/ه · أإآ/ا · ى/ي · تشكيل — عشان «حاسبة» تلاقي «حاسبه» */
  function normAr(x){
    return String(x==null?"":x).toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g,"")
      .replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/ؤ/g,"و").replace(/ئ/g,"ي")
      .replace(/\s+/g," ").trim();
  }
  function searchUsed(){
    var q=($("qused").value||"").trim();
    if(!q){ loadUsedStatic(); return; }
    var box=$("usedBody"), meta=$("usedMeta");
    /* ١) نتايج فورية من الإعلانات المنزّلة — البحث مايستناش السيرفر */
    if(meta) meta.textContent="بندوّر…";
    loadJson("used-results/used.json?v="+encodeURIComponent(BUILD)).then(function(j){
      var all=(j&&j.items)||[];
      var t=normAr(q);
      var hits=all.filter(function(it){
        var s=normAr([it.title,it.desc,it.city,it.source,it.shop,it.shopLabel,(it.tags||[]).join(" ")].join(" "));
        return s.indexOf(t)>-1;
      });
      if(!hits.length){
        box.innerHTML='<div class="empty">مفيش نتايج لـ«'+q.replace(/[<>&]/g,"")+'» في الإعلانات المنزّلة. سجّلنا طلبك وبنلف على المواقع.</div>';
        if(meta) meta.textContent="٠ نتيجة";
        return;
      }
      var items=genericSort(hits,"used",{date:["posted_at"],price:["price"],fields:["title","desc","price","url","images","city","source"]});
      drawUsed(items, meta, box);
    }).catch(function(){ if(box) box.innerHTML='<div class="empty">مش قادرين نبحث دلوقتي — جرّب تاني.</div>'; });
    /* ٢) تسجيل الطلب في الخلفية — من غير ما يعطّل الشاشة */
    try{
      fetch(SB_URL+"/rest/v1/search_requests",{method:"POST",headers:Object.assign({Prefer:"return=minimal"},sbHeaders()),
        body:JSON.stringify({kind:"used",query:q,note:"طلب من تاب مستعمل",handled:false})}).catch(function(){});
    }catch(e){}
  }
  var FXLOADED=false;
  function loadFx(){
    if(FXLOADED) return Promise.resolve(FX);
    return fetch("fx.json?v="+encodeURIComponent(BUILD),{cache:"no-store"}).then(function(r){ if(!r.ok) throw 0; return r.json(); })
      .then(function(j){ if(j&&j.sar&&j.usd){ FX={sar:+j.sar, usd:+j.usd, date:j.date||FX.date, as_of:j.as_of||null, read_at:j.read_at||null}; } FXLOADED=true; })
      .catch(function(){ FXLOADED=true; })
      .then(function(){ renderFxNote(); return FX; });
  }
  function fxDateLabel(iso){
    var t=String(iso||""); var m=parseInt(t.slice(5,7),10), d=parseInt(t.slice(8,10),10);
    var months=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
    if(!m||!d) return "";
    return d+" "+(months[m-1]||"");
  }
  function renderFxNote(){
    var n=$("fxNote"); if(!n) return;
    var when=FX.as_of?(" · قراءة "+seenLabel(FX.as_of)):"";
    n.textContent="سعر الصرف: الدولار "+arD((1/FX.usd).toFixed(2))+" جنيه · الريال "+arD((1/FX.sar).toFixed(2))+" جنيه — "+fxDateLabel(FX.date)+when;
  }
  function loadCross(){
    if(CROSS) return Promise.resolve(CROSS);
    return withTimeout(fetch("cross.json?v="+encodeURIComponent(BUILD),{cache:"no-store"}).then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); }),12000)
      .then(function(j){
        try{
          var _nd=function(x){ return String(x||"").replace(/[\u0660-\u0669]/g,function(d){ return String(d.charCodeAt(0)-0x0660); }).replace(/غرام/g,"جرام").replace(/كيلو ?جرام/g,"كجم").replace(/\s+/g," ").trim().toLowerCase(); };
          var best={}, order=[];
          (j.rows||[]).forEach(function(r){
            var k=_nd(r.item)+"|"+r.size+"|"+r.unitLabel;
            if(!best[k]){ best[k]=r; order.push(k); }
            else if((r.prices||[]).length > (best[k].prices||[]).length){ best[k]=r; }
          });
          j.rows=order.map(function(k){ return best[k]; });
        }catch(e){}
        return j;
      })
      .then(function(j){ CROSS=j; renderCmpCount(); return j; })
      .catch(function(){ CROSS={rows:[],_err:true}; return CROSS; });
  }
  function seenLabel(iso){
    /* D15 + بند ٦: صيغة واحدة وفاصل واحد بدل الفاصلين */
    return fmtStamp(iso);
  }
  function renderCmp(){
    var box=$("cmpBody"); if(!box) return;
    box.innerHTML="";
    /* فرّق بين «لسه بيحمّل» و«مفيش بيانات»: قبل وصول المقارنة مفيش رسالة فراغ */
    if(!CROSS){
      (window.skelInto||function(){})(box);
      if(!box.children.length){ box.appendChild(el("div","empty",(window.__isEn&&window.__isEn())?"Loading…":"بيحمّل…")); }
      return;
    }
    (window.skelInto||function(){})(box);
    var rows0=(CROSS&&CROSS.rows)||[];
    var q=norm(state.cmpQ||"");
    var rows=q? rows0.filter(function(r){ return hit(r.item,q); }) : rows0.slice();
    var mode=state.cmpMode||"all";
    var stSel=state.cmpStore||"all";
    var modeOk=function(r){ if(mode==="all") return true; if(mode==="check") return !!r.check; if(mode==="2") return r.n===2 && !r.check; return r.n>=3 && !r.check; };
    var hasStore=function(r,name){
      return r.prices.some(function(p){
        if(name==="طلبات") return p.ref;
        return p.store===name && !p.ref;
      });
    };
    var names=[];
    rows0.forEach(function(r){ r.prices.forEach(function(p){ var nm=p.ref?"طلبات":p.store; if(names.indexOf(nm)<0) names.push(nm); }); });
    var sc=$("cmpStoreChips");
    if(sc){
      sc.innerHTML="";
      var mk=function(k,label,n){
        var b=el("button","chip"+(stSel===k?" active":""),label);
        b.type="button"; b.appendChild(el("span","cnt",String(n)));
        b.onclick=function(){ state.cmpStore=k; state.cmpShown=48; renderCmp(); };
        sc.appendChild(b);
      };
      mk("all","كل المتاجر",rows.filter(modeOk).length);
      names.forEach(function(nm){ mk(nm,storeAr(nm),rows.filter(function(r){return modeOk(r)&&hasStore(r,nm);}).length); });
      /* فاصل بين اسم المتجر والعدد في شيب المقارنة */
    }
    var chips=$("cmpChips"); chips.innerHTML="";
    var _in=function(r){ return (!stSel||stSel==="all"||hasStore(r,stSel)); };
    var _line=el("span","cmpline",(stSel&&stSel!=="all")?(" · "+fmt(rows.filter(_in).length)+" صنف في "+storeAr(stSel)):(" · "+fmt(rows.filter(_in).length)+" صنف"));
    _line.style.cssText="font-size:.78rem;font-weight:800;color:var(--muted)";
    chips.appendChild(_line);
    var defs=[
      {k:"3", label:"٣ متاجر وأكتر", n:rows.filter(function(r){return (!stSel||stSel==="all"||hasStore(r,stSel)) && r.n>=3 && !r.check;}).length},
      {k:"2", label:"متجرين", n:rows.filter(function(r){return (!stSel||stSel==="all"||hasStore(r,stSel)) && r.n===2 && !r.check;}).length},
      {k:"check", label:"يحتاج تحقق", n:rows.filter(function(r){return (!stSel||stSel==="all"||hasStore(r,stSel)) && r.check;}).length}
    ];
    defs.forEach(function(d){
      var b=el("button","chip"+(mode===d.k?" active":""),d.label);
      b.type="button"; b.appendChild(el("span","cnt",String(d.n)));
      b.onclick=function(){ state.cmpMode=(state.cmpMode===d.k?"all":d.k); state.cmpShown=48; renderCmp(); };
      chips.appendChild(b);
    });
    var list=rows.filter(function(r){
      if(stSel!=="all" && !hasStore(r,stSel)) return false;
      if(mode==="all") return true;
      if(mode==="check") return r.check;
      if(mode==="2") return r.n===2 && !r.check;
      return r.n>=3 && !r.check;
    });
    TABTOTAL.cmp=list.length;
    var cc=$("cmpCount");
    if(cc){ cc.hidden=false; var _sh=Math.min(state.cmpShown||12,list.length); cc.textContent=fmt(list.length)+" صنف"+(_sh<list.length?(" · بتشوف "+fmt(_sh)):"")+(mode==="check"?" · أسعار مختلفة جدًا":" · مرتب بالأرخص"); }
    var _isOk0=function(r){ return !!(r.verifiedPair && r.allFresh!==false); };
    var _nOk0=list.filter(_isOk0).length, _nRest0=list.length-_nOk0;
    var _fn=el("div","posted","كل أسعار "+fmt(_nOk0)+" صنف من النهاردة — و"+fmt(_nRest0)+" صنف فيه سعر أقدم من النهاردة، معروض بتاريخه، اتأكد قبل ما تمشي."); _fn.style.fontWeight="800"; box.appendChild(_fn);
    if(!list.length){
      if(CROSS&&CROSS._err && !((CROSS.rows||[]).length)){
      var rb=el("div","empty",(window.__isEn&&window.__isEn())?"Couldn't load the comparison file — tap to retry":"مش قادر أجيب ملف المقارنة — اضغط لإعادة المحاولة");
      rb.style.cursor="pointer"; rb.onclick=function(){ CROSS=null; loadCross().then(function(){ renderCmp(); }); };
      box.appendChild(rb); arabizeBody(); return;
    }
    var msg=(state.cmpQ? ("مفيش نتايج لـ«"+String(state.cmpQ).trim()+"»") : "مفيش أصناف")+(stSel!=="all"?(" في "+stSel):"")+" في القسم ده — جرّب كلمة تانية أو «كل المتاجر».";
      box.appendChild(el("div","empty",msg)); arabizeBody(); return;
    }
    var _isOk=function(r){ return !!(r.verifiedPair && r.allFresh!==false); };
    list=list.slice().sort(function(a,b){ return (_isOk(a)?0:1)-(_isOk(b)?0:1); });
    var _nOk=list.filter(_isOk).length, _nRest=list.length-_nOk;
    var shown=(state.cmpShown||12);
    var page=list.slice(0,shown);
    if(list.length>shown){
      var mbx=el("button","pbtn","شوف المزيد (+"+fmt(Math.min(48,list.length-shown))+")");
      mbx.type="button"; mbx.style.margin="10px auto 16px"; mbx.style.display="block";
      mbx.onclick=function(){ state.cmpShown=shown+48; renderCmp(); };
      box.appendChild(mbx);
    }
    var _lastSec=null;
    page.forEach(function(r){
      var _sec=_isOk(r)?"ok":"old";
      if(_sec!==_lastSec){
        _lastSec=_sec;
        var _hd=el("div","cmpwarn", _sec==="ok" ? (fmt(_nOk)+" مقارنة مؤكدة النهاردة") : ("باقي المقارنات: "+fmt(_nRest)+" — أسعار قديمة أو مش متحققة، من غير حكم «أرخص»"));
        _hd.style.fontWeight="900"; _hd.style.fontSize=".9rem"; _hd.style.gridColumn="1/-1";
        box.appendChild(_hd);
      }
      var c=el("article","card"+(mode==="check"?" cmpcheckcard":""));
      var h=el("div","cmprowh");
      var nm=el("div",null,r.item); nm.setAttribute("dir","auto");
      h.appendChild(nm);
      h.appendChild(el("span","badge",fmt(r.n)+" متاجر"));
      r._unitOk = !!r.unitLabel && r.prices.every(function(p){ return p.unitPrice!=null; });
      if(r._unitOk){ h.appendChild(el("span","badge","سعر الوحدة: "+r.unitLabel)); }
      c.appendChild(h);
      if(!r._unitOk){ c.appendChild(el("div","cmpwarn","سعر الوحدة مش مؤكد — بنعرض سعر كل متجر بس، من غير «أرخص متجر».")); }
      if(r.verifiedPair){
        var _unitAr=({g:"جم",ml:"مل"}[r.unit]||r.unit||"");
        var _sz=r.size? (fmtN(r.size)+" "+_unitAr) : "";
        if(_sz){ h.appendChild(el("span","badge",_sz)); }
        var _cl=el("div","posted", (r.allFresh===false) ? "في أسعار قديمة — مفيش حكم «أرخص»" : ((r.spreadPct!=null && r.spreadPct<2) ? ("تقريبًا نفس السعر — الفرق "+fmtN(r.spreadPct)+"٪") : ("الأرخص: "+(r.cheapStore||"")+(r.spreadPct!=null?(" بفرق "+fmtN(r.spreadPct)+"٪"):""))));
        _cl.style.fontWeight="900"; c.appendChild(_cl);
      }
      if(r.allFresh===false){ c.appendChild(el("div","cmpwarn",r.priceNote? (r.priceNote+" — اتأكد قبل ما تمشي") : "في أسعار قديمة — اتأكد قبل ما تمشي")); }
      if(!r.verifiedPair && r.allFresh!==false){ var _uv=el("span","badge","سعر النهاردة · مش متحقق"); _uv.style.cssText="background:#fef3c7;color:#92400e;font-weight:900"; h.appendChild(_uv); }
      var g=el("div","cmpgrid");
      r.prices.slice().sort(function(a,b){ return (a.ref?1:0)-(b.ref?1:0) || a.price-b.price; }).forEach(function(p){
        var isCheap=(p.k===r.cheap && !r.check && r._unitOk && r.allFresh!==false);
        var cell=el("div","cmpprice"+(isCheap?" cheap":"")+(p.ref?" ref":""));
        var top=el("div","cmps");
        top.appendChild(el("span",null,p.store));
        if(isCheap) top.appendChild(el("span","tagcheap","الأرخص"));
        else if(p.ref) top.appendChild(el("span","tagref","مرجع"));
        cell.appendChild(top);
        var v;
        var _unav = p.priceUnavailable || p.priceUnconfirmedSince;   /* الصف بس مش كفاية — كل سعر بيتحكم في نفسه */
        if(_unav){
          /* سعر قديم على صنف مش متوفر أسوأ من «غير متوفر» — منعرضش رقم */
          v=el("div","cmpv","غير متوفر");
          v.style.cssText="color:#991b1b;font-weight:900";
        }
        else if(p.url){ v=el("a","cmpv",""); v.href=p.url; v.target="_blank"; v.rel="noopener nofollow"; v.appendChild(document.createTextNode(fmtMoney(p.price))); }
        else { v=el("div","cmpv",""); v.appendChild(document.createTextNode(fmtMoney(p.price))); }
        cell.appendChild(v);
        if(!_unav && p.unitPrice!=null && p.unitLabel){ var up=el("div","cmpt",fmtN(p.unitPrice)+" "+p.unitLabel); up.style.fontWeight="800"; cell.appendChild(up); }
        if(p.unitSource==="name-derived"){ var ud=el("span","badge src","حجم مقدّر"); ud.title="الحجم مشتق من اسم المنتج، مش من المتجر"; cell.appendChild(ud); }
        /* سعر غير مؤكد: من صفحة المنتج نفسها (priceUnconfirmedSince / priceUnavailable) أو من الصف (hasUnconfirmed) */
        var _unconf = p.priceUnconfirmedSince || p.priceUnavailable || (r.hasUnconfirmed && !p.ref);
        if(_unconf){
          var uw=el("span","badge unc","سعر غير مؤكد");
          uw.style.cssText="background:#fee2e2;color:#991b1b;font-weight:900;border:1px solid #fca5a5";
          uw.title=p.priceNote||r.priceNote||"السعر مش مؤكد من صفحة المنتج";
          cell.appendChild(uw);
        }
        if(!p.url){ var nl=el("div","cmpt","مفيش لينك"); cell.appendChild(nl); }
        if(!p.ref && !_unav){ var fxl=fxLine(p.price); if(fxl){ var fe=el("div","cmpt",fxl);  cell.appendChild(fe); } }
        var _pd=p.priceDate||p.seen;
        var _stale=(p.stale!==undefined)? !!p.stale : false;
        var _rt=p.readAt? String(p.readAt).slice(11,16) : "";
        var t=el("div","cmpt",(_stale?("سعر "+dateLabel(_pd)):"سعر النهاردة")+(_rt?(" · "+_rt):"")); if(_stale){ t.style.color="#64748b"; } cell.appendChild(t);
        if(p.url){ var ol=el("a","cmpt","افتح في "+String(p.store||"")); ol.href=p.url; ol.target="_blank"; ol.rel="noopener nofollow"; ol.style.fontWeight="800"; cell.appendChild(ol); }
        g.appendChild(cell);
      });
      c.appendChild(g);
      if(r.check){ c.appendChild(el("div","cmpwarn","السعر مختلف جدًا — يمكن الحجم مختلف. متحسبش في الأرخص ولا السلة.")); }
      box.appendChild(c);
    });
    if(list.length>shown){
      var mb=el("button","pbtn","المزيد — بتشوف "+fmt(shown)+" من "+fmt(list.length));
      mb.type="button";
      mb.onclick=function(){ state.cmpShown=shown+24; renderCmp(); };
      box.appendChild(mb);
    }
    arabizeBody();
    try{ refreshClearButtons(); }catch(e){}
  }
  function renderAll(){
    var y=window.scrollY;
    renderApts();
    if(state.tab==="jobs"){ renderTypeChips(); renderRoleChips(); renderJobs(); }
    if(state.tab==="offers"){ renderStores(); renderCatChips(); renderOffers(); }
    arabizeBody(); setStamp(); updateTabCounts(); setTimeout(updateTabCounts,1500);
    arabize(document.body);
    window.scrollTo(0,y);
  }

  function embedded(){
    var n=document.getElementById("aq-data");
    if(!n) return null;
    try{return JSON.parse(n.textContent);}catch(e){return null;}
  }
  function fetchEmbedded(){
    return fetch(location.pathname+"?t="+Date.now(),{cache:"no-store"}).then(function(r){
      if(!r.ok) throw new Error("HTTP "+r.status);
      return r.text();
    }).then(function(t){
      var doc=new DOMParser().parseFromString(t,"text/html");
      var n=doc.getElementById("aq-data");
      if(!n) throw new Error("no data");
      return JSON.parse(n.textContent);
    });
  }
  function applyLocal(data){
    if(!data) return data;
    var la=lsGet(LS_AREAS); if(la.length){ var ar=(data.areas||[]).slice(); la.forEach(function(a){ if(ar.map(norm).indexOf(norm(a))<0) ar.push(a); }); data.areas=ar; }
    var lr=lsGet(LS_ROLES); if(lr.length){ var ro=(data.job_roles||[]).slice(); lr.forEach(function(a){ if(ro.map(norm).indexOf(norm(a))<0) ro.push(a); }); data.job_roles=ro; }
    return data;
  }
  function withTimeout(pr, ms){
    return new Promise(function(res,rej){
      var t=setTimeout(function(){ rej(new Error("timeout")); }, ms||12000);
      pr.then(function(v){ clearTimeout(t); res(v); }, function(e){ clearTimeout(t); rej(e); });
    });
  }
  function fetchJson(tryN){
    tryN=tryN||0;
    if(tryN===0 && window.__DATA_P) return window.__DATA_P;
    var _pr=withTimeout(fetch(DATA_URL+"?v="+encodeURIComponent(BUILD),{cache:"default"}).then(function(r){
      if(!r.ok) throw new Error("HTTP "+r.status);
      return r.json();
    }),12000).catch(function(e){
      if(String(e&&e.message)==="timeout") throw e;   /* timeout: مفيش فايدة من fallback — نطلع err على طول */
      /* لو النسخة المقسّمة مش موجودة (كاش قديم) نرجع للملف الكامل */
      if(DATA_URL!=="data.json"){ DATA_URL="data.json"; window.__DATA_P=null; return fetchJson(0); }
      if(tryN<2){ return new Promise(function(res){ setTimeout(res,1200); }).then(function(){ return fetchJson(tryN+1); }); }
      throw e;
    });
    if(tryN===0){ window.__DATA_P=_pr; _pr.catch(function(){ window.__DATA_P=null; }); }
    return _pr;
  }
  var APT_SPLIT=false;
  window.__ensureApts=function(){
    try{
      if(state.data&&(state.data.apartments||[]).length) return;
      if(window.__APTS_REQ) return; window.__APTS_REQ=1;
      loadAptIndex().then(function(mapped){ if(mapped&&state.data){ state.data.apartments=mapped; try{ renderApts(); }catch(e){} try{ updateTabCounts(); }catch(e){} } });
    }catch(e){}
  };
  function mapAptItem(x){
        if(x.id!==undefined){
          return {id:String(x.id),title:x.title||"",price:x.price,area:(x.area_name||(typeof x.area==="string"?x.area:null)),sub_area:x.sub_area,
                  deal:x.deal,rent_period:x.rent_period,property_type:x.type,kind:x.kind,status:x.status,
                  posted_at:x.posted_at,size_m2:x.area,rooms:x.rooms,baths:x.baths,finish:x.finish,
                  floor:x.floor,payment:x.payment,image_count:x.image_count,desc:x.description,
                  link:x.source_url||null,source:x.source,imgs:(x.images||[]),location:x.area_name,_split:true,
                  price_flag:x.price_flag||null,
                  ppm:(x.price&&x.area)?Math.round(x.price/x.area):null};
        }
        return {id:x.i,title:x.t,price:x.p,area:x.a,sub_area:x.s,deal:x.d,rent_period:x.rp,
                property_type:x.ty,kind:x.k,status:x.st,posted_at:x.pa,size_m2:x.m2,rooms:x.r,finish:x.f,
                baths:x.b,furnished:x.fu,payment:x.pm,floor:x.fl,image_count:x.ic,
                imgs:(x.im?[x.im]:[]),
                link:null,_split:true,
                ppm:(x.p&&x.m2)?Math.round(x.p/x.m2):null};
  }
  /* الصفحة الأولى بس في البداية — الباقي في الخلفية (كان ٢.٤ ميجا مرة واحدة) */
  /* الشقق ٢.٤ ميجا: لو المستخدم فتح تاب العقارات قبل الـ٦ ثواني، نحمّلها فورًا
     بدل ما يستنى المؤقت. __ensureApts كانت كود ميت — بقت مربوطة. */
  try{
    document.addEventListener("click",function(e){
      var t=e.target&&e.target.closest?e.target.closest('[data-tab="apts"],a.stile,.go'):null;
      if(!t) return;
      var dt=t.getAttribute&&t.getAttribute("data-tab");
      if(dt==="apts" || /عقار|شقق/.test(t.textContent||"")){
        try{ window.__ensureApts(); }catch(err){}
      }
    },true);
  }catch(e){}
  function loadAptIndex(){
    return loadJson("apt/p0.json").then(function(j){
      var items=(j&&j.items)||[];
      if(!items.length) return null;
      var mapped=items.map(mapAptItem);
      APT_SPLIT=true;
      window.__aptLoaded=1;
      /* باقي الصفحات تبدأ بعد ما الصفحة تخلص تحميل — مش تنافس الموارد الحرجة */
      var _startBg=function(){
      if(window.__aptBgStarted) return; window.__aptBgStarted=1;
      (function next(n){
        if(n>=(COUNTS.apt_pages||20)) return;
        setTimeout(function(){
          loadJson("apt/p"+n+".json").then(function(k){
            var more=(k&&k.items)||[];
            if(!more.length){ window.__aptLoaded=2; return; }
            if(state.data && state.data.apartments){
              var _seen={}; state.data.apartments.forEach(function(x){ _seen[x.id]=1; });
              more.map(mapAptItem).forEach(function(x){ if(!_seen[x.id]){ _seen[x.id]=1; state.data.apartments.push(x); } });
              try{ renderApts(); }catch(e){}
            }
            next(n+1);
          }).catch(function(){ window.__aptLoaded=2; });
        }, 400);
      })(1);
      };
      if(document.readyState==='complete') setTimeout(_startBg,1200);
      else window.addEventListener('load',function(){ setTimeout(_startBg,1200); });
      return mapped;
    }).catch(function(){ return null; });
  }
  function load(opts){
    opts=opts||{};
    var silent=!!opts.silent, initial=!!opts.initial;
    var btn=$("refresh")||$("refreshAll");
    if(!silent){
      if(btn) btn.classList.add("loading"); var _rl0=$("refreshLabel"); if(_rl0) _rl0.textContent="بيحدّث…";
      /* تحديث يدوي: الوظايف بترجع لحالة «بيحمّل» لحد ما الداتا توصل — مش رسالة فراغ */
      state.jobsState="loading"; try{ if(state.tab==="jobs") renderJobs(); }catch(_jl){}
    }
    var emb=embedded();
    var p=(initial&&emb)?Promise.resolve(emb):(emb?fetchEmbedded():fetchJson());
    if(!emb){ p=p.then(function(d){
      /* الشقق ٢.٤ ميجا — تتجاب بس لو التاب مفتوح، وإلا بعد ما الصفحة تبقى جاهزة */
      var idle=function(f){ setTimeout(f, 300); };   /* كان ٦٠٠٠ms: تأخير ثابت على كل الداتا عشان data.json القديم (٢.٤ ميجا). الشقق اتشالت منه وبقى ٣٢ كيلو، فالتأخير بقى ٣٠٠ms */
      var needNow=((location.hash||"").indexOf("apts")>=0);
      var run=function(res){ loadAptIndex().then(function(mapped){ if(mapped){ d.apartments=mapped; } res(d); }); };
      /* الشقق (~٤٠٠ كيلو على ٢٠ صفحة) مالهاش لازمة قبل ما القسم يتفتح — __ensureApts بيحمّلها عند الكليك */
      return new Promise(function(res){ if(needNow){ run(res); } else { res(d); } });
    }); }
    return p
      .then(function(d){
        var sig=JSON.stringify([(d.apartments||[]).length,(d.jobs||[]).length,(d.stores||[]).length,d.apartments_updated,d.jobs_updated,d.offers_updated]);
        var changed = (sig!==lastSig);
        var keepStores = (silent && offersLoaded) ? (state.data.stores||[]) : null;
        lastSig=sig; state.data=applyLocal(d); mergeRemote();
        state.jobsState="ok";
        if(embedded()) offersLoaded=true;
        if(window.__SPLIT_INDEX && window.__SPLIT_STORES){ state.data.stores = window.__SPLIT_STORES; offersLoaded=true; }
        else if(keepStores && keepStores.length){ state.data.stores = keepStores; }
        else if(!silent){ offersLoaded=false; }
        var finish=function(){
          renderAll(); setChecked(true, changed);
          if(!silent){
            var now=new Date();
            var tstr=toastClock(now);
            toast(changed? ("اتحدّث "+tstr+" · فيه جديد") : ("اتحدّث "+tstr+" · مفيش جديد"));
          }
        };
        if(embedded()){ offersLoaded=true; finish(); }
        else { splitStarted=false; offersPromise=null; window.__SPLIT_INDEX=false; window.__SPLIT_STORES=null;
               return ensureOffers().then(finish).catch(function(e){ console.error(e); finish(); }); }
      })
      .catch(function(e){
        setChecked(false, false);
        /* فشل التحديث = err، حتى لو فيه كروت قديمة معروضة (القديم مش دليل إن التحديث نجح) */
        if(!silent || !(state.data&&state.data.jobs&&state.data.jobs.length)){
          state.jobsState="err";
          try{ renderJobs(); }catch(_je2){}
        }
        if(!silent) toast("فشل التحديث — حاول تاني");
        console.error(e);
      })
      .then(function(){
        if(btn) btn.classList.remove("loading");
        var _rl=$("refreshLabel"); if(_rl) _rl.textContent="تحديث";
      });
  }

  var I18N=null, LANG="ar";
  /* طبقة عدّادات واحدة: قالب واحد + أرقام بلغة الواجهة. أي عدّاد جديد يمرّ من هنا. */
  try{
    window.__num=function(n){
      try{
        var x=Number(n); if(!isFinite(x)) return String(n);
        if(window.__isEn&&window.__isEn()) return x.toLocaleString('en-US');
        var s=String(Math.round(x)), out='', c=0;
        for(var i=s.length-1;i>=0;i--){ out=s[i]+out; c++; if(c%3===0&&i>0) out='\u066C'+out; }
        return out;
      }catch(e){ return String(n); }
    };
    window.__C=function(n,total,arTpl,enTpl){
      var t=(window.__isEn&&window.__isEn())?(enTpl||arTpl):arTpl;
      var out=String(t||'');
      if(out.indexOf('{n}')>=0) out=out.replace('{n}',window.__num(n));
      if(out.indexOf('{total}')>=0) out=out.replace('{total}',window.__num(total));
      return out;
    };
    window.__L=function(ar,en){ return (window.__isEn&&window.__isEn())?(en||ar):ar; };
  }catch(e){}
  function applyLangStrings(){
    if(!I18N) return;
    var d=I18N[LANG]||I18N.ar;
    document.querySelectorAll(".tab").forEach(function(t){
      var k="tab."+t.getAttribute("data-tab"); var v=d[k]; if(!v) return;
      var cnt=t.querySelector(".cnt");
      t.textContent=v; if(cnt){ t.appendChild(document.createTextNode(" ")); t.appendChild(cnt); }
    });
    function set(id,key,attr){
      var e=document.getElementById(id); if(!e||!d[key]) return;
      if(attr) e.setAttribute(attr,d[key]); else e.textContent=d[key];
    }
    set("goSearchG","btn.search"); set("refreshLabel","btn.refresh");
    var _rl=$("refreshLabel"); if(_rl && LANG==="ar") _rl.textContent="تحديث البيانات"; /* keep single-refresh label */
    set("qg","ph.stores","placeholder"); set("qj","ph.jobs","placeholder"); set("qused","ph.used","placeholder"); set("qcmp","ph.cmp","placeholder");
    set("qo","ph.offers","placeholder");
    set("medQ","ph.med","placeholder"); set("newsQ","ph.news","placeholder");
    set("goalBtn","btn.goal");
    /* زرا «الأقسام» في الهيدر و«الأقسام ▴» في الشريط: نصوص HTML ثابتة، بنبدّل النص بس */
    try{
      var _enS=(LANG==="en");
      document.querySelectorAll("#hdrBackCardsTop,#hdrBackCards").forEach(function(b){
        [].forEach.call(b.childNodes,function(nd){
          if(nd.nodeType===3 && nd.textContent.trim()==="الأقسام") nd.textContent=_enS?" Sections ":" الأقسام ";
        });
      });
      var _sb=document.getElementById("secback");
      if(_sb) _sb.textContent=_enS?"Sections ▴":"الأقسام ▴";
    }catch(e){}
    var lb=$("langBtn");
    if(lb){ lb.textContent=(LANG==="en")?(d["btn.langToAr"]||"عربي"):(d["btn.langToEn"]||"English"); lb.title=(LANG==="en"?"العربية":"English"); }
    var ln=$("langNote"); if(ln){ ln.hidden=(LANG!=="en"); }
    var gt=document.querySelector(".goaltitle");
    if(gt){ var b=gt.querySelector("#goalBtn"); gt.textContent=d["hdr.goal"]; if(b){ gt.appendChild(document.createTextNode(" ")); gt.appendChild(b); } }
    var cb=(document.getElementById("cartBtn")||document.getElementById("cartBtn2"));
    if(cb){ var n=cb.textContent.match(/[٠-٩\d]+/); cb.textContent=(d["btn.cart"]||"")+" ("+(n?n[0]:"٠")+")"; }
    document.documentElement.lang=(LANG==="en"?"en":"ar");
    document.documentElement.dir=(LANG==="en"?"ltr":"rtl");
    try{ if(!AR2EN) buildLit(); translateDom(LANG); }catch(e){ console.error("i18n dom",e); }
    try{ if(LANG==="en"){ translateUiBits(); toLatinDigits(); enStaticFix(); } }catch(e){}
    try{ window.__fxFreshRun&&window.__fxFreshRun(); window.__fxCalcRun&&window.__fxCalcRun(); window.__fxCalcLabels&&window.__fxCalcLabels(); }catch(e){}
    /* التحميل البارد: المحتوى بيترسم بعد الترجمة — نعيد التطبيق مرتين بعد الرسم */
    if(LANG==="en"){
      [1200,3500].forEach(function(ms){ setTimeout(function(){ try{ translateDom("en"); translateUiBits(); toLatinDigits(); enStaticFix(); }catch(e){} }, ms); });
      /* الساعة والتواريخ بتتعاد كتابتها كل ثانية — نعيد تحويل الأرقام دوريًا */
      /* ترجمة نصوص الأقسام بعد رسمها — مراقب على المحتوى بدل لفّ دوري على الصفحة */
      if(!window.__enMO && window.MutationObserver){
        try{
          var _t2=null;
          window.__enMO=new MutationObserver(function(){
            clearTimeout(_t2);
            _t2=setTimeout(function(){
              try{ if((localStorage.getItem("aq_lang")||"ar")==="en"){ translateDom("en"); toLatinDigits(); enStaticFix(); } }catch(e){}
            },250);
          });
          window.__enMO.observe(document.body,{childList:true,subtree:true});
        }catch(e){}
      }
      if(!window.__digTimer){
        window.__digTimer=setInterval(function(){
          try{ if((localStorage.getItem("aq_lang")||"ar")==="en" && !document.hidden){ toLatinDigits(); enStaticFix(); } }catch(e){}
        },600);
      }
    }
    try{
      if(state.tab==="shoes"){ renderShoes(state.gender||"all"); }
      if(state.tab==="offers"){ try{ renderStores(); renderCatChips(); renderOffers(); }catch(e){} }
      if(state.tab==="fashion"||state.tab==="clothes"){
        /* نداء صريح + حارس: التاب ممكن يفتح قبل ما السكربت يجهز، والمستمع مش مضمون */
        try{ if(window.__ccEnsure) window.__ccEnsure(); else if(window.__ccLoad) window.__ccLoad(); }catch(e){}
        setTimeout(function(){ try{ var h=document.getElementById('ccBody'); if(h && !h.children.length && window.__ccEnsure) window.__ccEnsure(); }catch(e){} },1000);
        renderClothes(state.gender||"all");
      }
    }catch(e){}
    try{ var _ni=document.getElementById("nafsiIntro"); if(_ni){ var _t2=(LANG==="en")?_ni.getAttribute("data-en"):_ni.getAttribute("data-ar"); if(_t2) _ni.textContent=_t2; } }catch(e){}
    try{ window.dispatchEvent(new Event("aq-lang")); }catch(e){}
    try{ if(window.__wallRelabel) window.__wallRelabel(); }catch(e){}
  }
  /* تبديل اللغة فورًا من أي مكان (درج الإعدادات مثلًا) — من غير reload */
  /* ارتفاع الهيدر الحقيقي: كان --hdr-h ثابت (١٣٥/١٣٦/١٤١/٧٥) ومحدش بيقيسه،
     فأي اختلاف (لغة، سطر زيادة، شاشة) بيسيب فراغ أو يغطّي محتوى. بنقيسه ونكتبه. */
  (function(){
    function measureHdr(){
      try{
        var h=document.getElementById("hdr");
        if(!h) return;
        var r=h.getBoundingClientRect();
        var hh=Math.round(r.height);
        if(!hh) return;
        var cur=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--hdr-h"))||0;
        if(Math.abs(cur-hh)>1) document.documentElement.style.setProperty("--hdr-h", hh+"px");
        document.documentElement.style.setProperty("--hdr-h-measured", hh+"px");
      }catch(e){}
    }
    window.__measureHdr=measureHdr;
    try{
      var h=document.getElementById("hdr");
      if(h && window.ResizeObserver){ new ResizeObserver(measureHdr).observe(h); }
    }catch(e){}
    measureHdr();
    /* الشريط السفلي: مسافة أسفل الصفحة = ارتفاعه + safe-area + 12 عشان آخر سطر مايتغطاش */
    function measureBB(){
      try{
        var b=document.getElementById("bottombar");
        var h=b?Math.round(b.getBoundingClientRect().height):0;
        if(h>0) document.documentElement.style.setProperty("--bb-h", h+"px");
      }catch(e){}
    }
    window.__measureBB=measureBB;
    measureBB();
    setTimeout(measureBB,300); setTimeout(measureBB,1500); setTimeout(measureBB,3500);
    try{ var b2=document.getElementById("bottombar"); if(b2 && window.ResizeObserver){ new ResizeObserver(measureBB).observe(b2); } }catch(e){}
    setTimeout(measureHdr,300); setTimeout(measureHdr,1200); setTimeout(measureHdr,3000);
    try{ window.addEventListener("resize",measureHdr); window.addEventListener("orientationchange",measureHdr); }catch(e){}
    try{ window.addEventListener("aq-lang",function(){ setTimeout(measureHdr,60); }); }catch(e){}
  })();

  /* مقدمة «نفسي»: عنصر ثابت في HTML — بنعيد تطبيق اللغة عليه بعد أي رسم (كان بيفضل عربي في EN) */
  function __applyNafsiIntro(){
    try{
      /* كل عنصر في تاب «نفسي» عنده data-ar/data-en — المقدمة والكروت والأزرار */
      var host=document.getElementById("panel-nafsi")||document;
      var nodes=host.querySelectorAll("[data-ar][data-en]");
      [].forEach.call(nodes,function(el){
        var t=(LANG==="en")?el.getAttribute("data-en"):el.getAttribute("data-ar");
        if(t && el.textContent!==t) el.textContent=t;
      });
    }catch(e){}
  }
  window.__applyNafsiIntro=__applyNafsiIntro;
  try{ document.addEventListener("aq-lang",__applyNafsiIntro); }catch(e){}
  try{ setTimeout(__applyNafsiIntro,1200); setTimeout(__applyNafsiIntro,3000); }catch(e){}

  window.__setLang=function(to){
    LANG=(to==="en"?"en":"ar");
    try{ if(LANG==="en" && window.__arabMO){ window.__arabMO.disconnect(); window.__arabMO=null; } }catch(e){}
    try{ localStorage.setItem("aq_lang",LANG); }catch(e){}
    /* لو قاموس الترجمة ماتحمّلش (الصفحة فتحت عربي) — نحمّله ونطبّق بعدين */
    if(!I18N && window.__loadI18n){ try{ window.__loadI18n(); }catch(e){} }
    try{ applyLangStrings(); }catch(e){}
    try{ document.documentElement.setAttribute("data-lang",LANG); }catch(e){}
    /* البانل المفتوح بيتعاد رسمه بعد تحويل اللغة — النصوص والأرقام اللي بناها JS */
    try{
      setTimeout(function(){
        try{
          var map=(typeof RF_TAB!=="undefined"&&RF_TAB)?RF_TAB:{};
          Object.keys(map).forEach(function(t){
            var p=document.getElementById("panel-"+t); if(!p) return;
            if(p.hidden || getComputedStyle(p).display==="none") return;
            try{ map[t].render(); }catch(e){}
          });
          ["renderOffers","renderClothes","renderShoes","renderApts","renderRadio","renderJewel"].forEach(function(fn){
            try{ if(typeof window[fn]==="function") window[fn](); }catch(e){}
          });
          try{ translateDom(LANG==="en"?"en":"ar"); translateUiBits(); if(LANG==="en"){ toLatinDigits(); enStaticFix(); } }catch(e){}
          /* الشرايح والأعداد مش بتعدي على translateDom — بنرجّعها بالقاموس العكسي */
          if(LANG==="ar"){
            try{
              var _a2e=window.__AR2EN||{}, _e2a={};
              Object.keys(_a2e).forEach(function(k){ var v=_a2e[k]; if(v && !_e2a[v]) _e2a[v]=k; });
              Array.prototype.forEach.call(document.querySelectorAll(".chip,.cnt,.filters button"),function(e2){
                var t=(e2.textContent||"").trim(); if(!t) return;
                var _m=t.match(/^([^0-9٠-٩]+)([\s\S]*)$/);
                if(_m){
                  var _lab=_m[1].trim();
                  if(_e2a[_lab]){ e2.textContent=_e2a[_lab]+(_m[2]||""); return; }
                }
                var ps=t.split(/(\s+)/), ch=false;
                for(var i=0;i<ps.length;i++){ if(_e2a[ps[i]]){ ps[i]=_e2a[ps[i]]; ch=true; } }
                if(ch) e2.textContent=ps.join("");
              });
            }catch(e){}
          }
        }catch(e){}
      },60);
      /* الرسم بيحصل بعدنا في بعض البانلات — نعيد الكنس على ٣٥٠ و١٢٠٠ مللي */
      [350,1200].forEach(function(ms){
        setTimeout(function(){
          try{
            var _a2e=window.__AR2EN||{}, _e2a={};
            Object.keys(_a2e).forEach(function(k){ var v=_a2e[k]; if(v && !_e2a[v]) _e2a[v]=k; });
            /* الشرايح: نصها في عقدة نص واحدة جنب العدد — بنترجمها لوحدها */
            Array.prototype.forEach.call(document.querySelectorAll(".chip"),function(ch){
              for(var i=0;i<ch.childNodes.length;i++){
                var nd=ch.childNodes[i];
                if(nd.nodeType===3){
                  var v0=(nd.nodeValue||"").trim();
                  if(v0 && _e2a[v0]){ nd.nodeValue=(nd.nodeValue||"").replace(v0,_e2a[v0]); }
                  break;
                }
              }
            });
            var _w=document.createTreeWalker(document.body,4,null), _n;
            while((_n=_w.nextNode())){
              var _p=_n.parentNode; if(!_p||_p.nodeType!==1) continue;
              if(/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/.test(_p.nodeName)) continue;
              if(_p.closest && _p.closest('[dir="auto"],[dir="ltr"],#lq-sheet')) continue;
              var _t=(_n.nodeValue||"").trim(); if(!_t) continue;
              var _m2=_t.match(/^([^0-9٠-٩]+)([\s\S]*)$/);
              if(_m2 && _e2a[_m2[1].trim()]){ _n.nodeValue=(_n.nodeValue||"").replace(_t,_e2a[_m2[1].trim()]+(_m2[2]||"")); continue; }
              if(_e2a[_t]) _n.nodeValue=(_n.nodeValue||"").replace(_t,_e2a[_t]);
            }
            if(LANG==="ar"){ try{ arabizeBody(); }catch(e){} }
          }catch(e){}
        }, ms);
      });
    }catch(e){}
  };
  /* نصوص الواجهة جوه الكروت (translateDom بيتخطى .card عشان محتوى البيانات) */
  function translateUiBits(root){
    if(!AR2EN) return;
    var els=(root||document).querySelectorAll(".phnear,.phmsg,.flabel,.phsrc,.phno,.phloc,.phn,.go,.chip,summary,.ititle,.ap-lbl,.settab,.fnav-b,.tab,.goaltitle,.dr .nm,.scnt,.empty,.sub,.setk,.setnote,.hd-g,.hd-btn,.hd-noaudio,.hd-r span,.hd-sub,.hd-tot");
    for(var i=0;i<els.length;i++){
      var e=els[i];
      if(e.children.length===0){
        var t=(e.textContent||"").trim();
        if(!t) continue;
        var v=AR2EN[t];
        if(v && v!==t) e.textContent=v;
        continue;
      }
      /* عنصر فيه أيقونة + نص: بنترجم عقد النص اللي جواه (الأيقونة SVG بتفضل) */
      var w2=document.createTreeWalker(e,NodeFilter.SHOW_TEXT,null), n2;
      while((n2=w2.nextNode())){
        var raw2=n2.nodeValue||"", tr2=raw2.trim();
        if(!tr2||tr2.length>90) continue;
        var v2=AR2EN[tr2];
        if(v2 && v2!==tr2){ n2.nodeValue=raw2.replace(tr2,v2); }
      }
    }
    /* placeholders وaria-label برضه */
    try{
      var ph=document.querySelectorAll("[placeholder],[aria-label],[title]");
      for(var j=0;j<ph.length;j++){
        var el2=ph[j];
        ["placeholder","aria-label","title"].forEach(function(attr){
          var cur=el2.getAttribute(attr); if(!cur) return;
          var tr=AR2EN[cur.trim()]; if(tr && tr!==cur.trim()) el2.setAttribute(attr,tr);
        });
      }
    }catch(e){}
  }
  window.__translateUiBits=translateUiBits;
  /* قاعدة واحدة: أي نص فيه رقم بيتحوّل بنفس الدالة — مفتاح القاموس، وبعده المفتاح بأرقام لاتينية، وبعده أنماط العدّادات */
  window.__enPatterns=function(t){
    try{
      if(!window.__isEn()) return t;
      var v=String(t); if(!v || v.length>70) return t;
      if(!/[\u0660-\u0669]|\d/.test(v)) return t;
      if(!/[\u0600-\u06FF]/.test(v)) return t;
      var s=v;
      s=s.replace(/([\d\u0660-\u0669][\d.,\u0660-\u0669]*)\s*ثانية/g,"$1 s");
      s=s.replace(/([\d\u0660-\u0669][\d.,\u0660-\u0669]*)\s*ث\b/g,"$1 s");
      s=s.replace(/([\d\u0660-\u0669][\d.,\u0660-\u0669]*)\s*حديث/g,"$1 hadiths");
      s=s.replace(/بالبحث/g,"by search");
      s=s.replace(/صحيح فقط/g,"Sahih only");
      s=s.replace(/صحيح وحسن/g,"Sahih & Hasan");
      s=s.replace(/محمّل/g,"loaded");
      s=s.replace(/([\d\u0660-\u0669]+)\/([\d\u0660-\u0669]+)\s*جزء/g,"$1/$2 parts");
      s=s.replace(/معروض/g,"shown");
      s=s.replace(/حديث\s*([\d\u0660-\u0669]+)/g,"Hadith $1");
      s=s.replace(/جزء/g,"part");
      s=s.replace(/بتحمّل/g,"Loading");
      s=s.replace(/بتشوف/g,"Showing");
      s=s.replace(/الكتالوج/g,"catalogue");
      s=s.replace(/مطابق للفلتر/g,"matching the filter");
      s=s.replace(/عرض محمّل/g,"offers loaded");
      s=s.replace(/خصم\s*([\d\u0660-\u0669]+)\s*٪\+/g,"$1%+ off");
      s=s.replace(/أرخص من\s*([\d\u0660-\u0669]+)/g,"Under $1");
      s=s.replace(/محمّل/g,"loaded");
      s=s.replace(/مفيش نتايج/g,"No results");
      s=s.replace(/قطعة متاحة/g,"items available");
      s=s.replace(/نتيجة/g,"results");
      s=s.replace(/\s*من\s*/g," of ");
      s=s.replace(/الكل/g,"All");
      s=s.replace(/[\u0660-\u0669]/g,function(c){ return String(c.charCodeAt(0)-0x0660); });
      /* لو فضل أي حرف عربي بعد الأنماط نرجّع الأصل — ممنوع نص مخلوط */
      if(/[\u0600-\u06FF]/.test(s)) return t;
      return s;
    }catch(e){ return t; }
  };

  try{ window.__tr=function(t){ try{ if(!window.__isEn()) return t; var m=window.__AR2EN; if(!m) return t; var k=String(t).trim(); return m[k]||m[k.replace(/[\u0660-\u0669]/g,function(c){return String(c.charCodeAt(0)-0x0660);})]||t; }catch(e){ return t; } }; }catch(e){}
  /* خيارات القوايم (<option>) بتتبني من مصفوفات — نترجمها وقت البناء بنفس دالة القاموس والأنماط */
  window.__optLabel=function(txt){
    try{
      var t=String(txt==null?"":txt);
      if(!window.__isEn()) return t;
      var v=window.__tr(t); if(v&&v!==t) return v;
      var p=window.__enPatterns(t); if(p&&p!==t) return p;
      var CUR={"الجنيه المصري":"Egyptian Pound","الدولار الأمريكي":"US Dollar","الريال السعودي":"Saudi Riyal","الدرهم الإماراتي":"UAE Dirham","اليورو":"Euro","الجنيه الإسترليني":"British Pound","الدينار الكويتي":"Kuwaiti Dinar","الريال القطري":"Qatari Riyal","الدينار البحريني":"Bahraini Dinar","الريال العماني":"Omani Rial","الدينار الأردني":"Jordanian Dinar","الجنيه السوداني":"Sudanese Pound","الدرهم المغربي":"Moroccan Dirham","الدينار التونسي":"Tunisian Dinar","الدينار الجزائري":"Algerian Dinar","الريال اليمني":"Yemeni Rial","الليرة اللبنانية":"Lebanese Pound","الليرة السورية":"Syrian Pound","الليرة التركية":"Turkish Lira","الروبية الهندية":"Indian Rupee","الدرهم":"Dirham","الجنيه":"Pound"};
      var mc=t.match(/^(.+?)\s*\(([A-Z]{3})\)$/);
      if(mc&&CUR[mc[1].trim()]) return CUR[mc[1].trim()]+" ("+mc[2]+")";
      var m=t.match(/^كل الروايات\s*\(([\d\u0660-\u0669]+)\s*تلاوة\s*·\s*([\d\u0660-\u0669]+)\s*شيخ\)$/);
      if(m){ return "All recitations ("+m[1]+" recitations · "+m[2]+" shaykhs)"; }
      return t;
    }catch(e){ return String(txt==null?"":txt); }
  };
  window.__translateOptions=function(root){
    try{
      if(!window.__isEn()) return 0;
      var sc=(root&&root.querySelectorAll)?root:document, n=0;
      var opts=sc.querySelectorAll("option");
      for(var i=0;i<opts.length;i++){
        var o=opts[i]; var raw=o.getAttribute("data-ar")||o.textContent; if(!raw) continue;
        if(!o.getAttribute("data-ar")) o.setAttribute("data-ar",raw);
        var v=window.__optLabel(raw); if(v&&v!==o.textContent){ o.textContent=v; n++; }
      }
      return n;
    }catch(e){ return 0; }
  };

  /* القوايم والشيتات بتترسم بعد مرور الترجمة — نعيد الترجمة عليها لما تتفتح */
  /* أي إعادة رسم بعد الترجمة كانت بترجّع العربي — نراقب الـDOM ونعيد الترجمة على الجزء اللي اتغيّر بس */
  try{
    if(window.__isEn()){
      var _rtSet=[], _rtT=null;
      var _rtFlush=function(){
        var nodes=_rtSet.slice(); _rtSet.length=0;
        var keep=[];
        for(var i=0;i<nodes.length;i++){
          var n=nodes[i];
          if(!n||!n.isConnected) continue;
          var dup=false;
          for(var j=0;j<keep.length;j++){ if(keep[j]===n||keep[j].contains(n)){ dup=true; break; } }
          if(dup) continue;
          var k2=[];
          for(var j2=0;j2<keep.length;j2++){ if(!n.contains(keep[j2])) k2.push(keep[j2]); }
          keep=k2; keep.push(n);
        }
        for(var k=0;k<keep.length;k++) _rtEnqueue(keep[k]);
        _rtKick();
      };
      var _rtQ=[], _rtBusy=false;
      function _rtEnqueue(n){
        if(!n||!n.isConnected) return;
        var size=0;
        try{ size=n.querySelectorAll?n.querySelectorAll("*").length:0; }catch(e){}
        if(size>400 && n.children && n.children.length){
          for(var c=0;c<n.children.length;c++){ _rtQ.push(n.children[c]); }
          return;
        }
        _rtQ.push(n);
      }
      function _rtKick(){ if(_rtBusy) return; _rtBusy=true; setTimeout(_rtStep,0); }
      function _rtStep(){
        var t0=performance.now();
        while(_rtQ.length && (performance.now()-t0)<25){
          var n=_rtQ.shift();
          if(!n||!n.isConnected) continue;
          try{ translateDom("en",n); translateUiBits(n); }catch(e){}
          try{ toLatinDigits(n); }catch(e){}
        }
        if(_rtQ.length){ setTimeout(_rtStep,16); } else { _rtBusy=false; }
      }
      var _rtMO=new MutationObserver(function(recs){
        if(!window.__isEn()) return;
        for(var i=0;i<recs.length;i++){
          var r=recs[i];
          if(r.type==="childList"){ for(var j=0;j<r.addedNodes.length;j++){ var an=r.addedNodes[j];
            if(an.nodeType===1){ if(_rtSet.indexOf(an)<0) _rtSet.push(an); }
            else if(an.nodeType===3 && an.parentElement && _rtSet.indexOf(an.parentElement)<0){ _rtSet.push(an.parentElement); } } }
          else if(r.type==="characterData"){ var pe=r.target&&r.target.parentElement; if(pe && _rtSet.indexOf(pe)<0) _rtSet.push(pe); }
        }
        if(!_rtSet.length) return;
        clearTimeout(_rtT); _rtT=setTimeout(_rtFlush,350);
      });
      _rtMO.observe(document.body,{childList:true,subtree:true,characterData:true});
      window.__retranslate=_rtFlush;
    }
  }catch(e){}
  try{
    if(window.__isEn()){
      var _relT=null;
      var _rel=function(){ clearTimeout(_relT); _relT=setTimeout(function(){ try{ translateUiBits(); toLatinDigits(); }catch(e){} }, 250); };
      ["duaMenu","duaDrop","dmTasbih","tasbihPanel","lq-sheet"].forEach(function(id){
        var el=document.getElementById(id);
        if(el){ new MutationObserver(_rel).observe(el,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden","class"]}); }
      });
      document.addEventListener("click",function(e){ var t=e.target&&e.target.closest?e.target.closest("#icoDua,#dmTasbih,#dmAudio,#dmAdhan,#dmRuqya"):null; if(t) _rel(); },true);
    }
  }catch(e){}
  /* نصوص عربية ثابتة جوه كروت الذهب وصف القرآن */
  function enStaticFix(){
    try{
      if(!(window.__isEn&&window.__isEn())) return;
      var map=window.__AR2EN||AR2EN; if(!map) return;
      ["panel-gold","goldCalc","islQuranRow"].forEach(function(id){
        var r=document.getElementById(id); if(!r) return;
        var w=document.createTreeWalker(r,4,null), n;
        while((n=w.nextNode())){
          var v=n.nodeValue||""; var k=v.trim(); if(!k) continue;
          var out=null;
          if(/^عيار\s*[0-9٠-٩]+$/.test(k)){
            out=k.replace(/^عيار\s*/,"").replace(/[٠-٩]/g,function(c){ return String("٠١٢٣٤٥٦٧٨٩".indexOf(c)); })+"K";
          }
          else if(/^مثال:/.test(k)){
            out="e.g. "+k.replace(/^مثال:\s*/,"").replace(/[٠-٩]/g,function(c){ return String("٠١٢٣٤٥٦٧٨٩".indexOf(c)); }).replace(/\u066B/g,".");
          }
          else if(map[k]) out=map[k];
          else { var k2=k.replace(/[0-9]/g,function(d){ return "٠١٢٣٤٥٦٧٨٩"[+d]; }); if(map[k2]) out=map[k2]; }
          if(out!==null && out!==k) n.nodeValue=v.replace(k,out);
        }
      });
    }catch(e){}
  }
  /* في الإنجليزية: أرقام لاتينية بدل الهندية */
  function toLatinDigits(root){
    try{
      var w=document.createTreeWalker((root&&root.nodeType===1)?root:document.body,NodeFilter.SHOW_TEXT,null), n, list=[];
      while(n=w.nextNode()){ if(n.nodeValue && /[\u0660-\u0669]/.test(n.nodeValue)) list.push(n); }
      list.forEach(function(t){ t.nodeValue=t.nodeValue.replace(/[\u0660-\u0669]/g,function(ch){ return String(ch.charCodeAt(0)-0x0660); }).replace(/\u066C/g,",").replace(/\u066B/g,"."); });
    }catch(e){}
  }
  var AR2EN=null, EN2AR=null;
  function buildLit(){
    if(!I18N) return;
    AR2EN=I18N.en&&I18N.en.__lit__||{}; EN2AR={};
    try{ window.__AR2EN=AR2EN; }catch(e){}
    Object.keys(AR2EN).forEach(function(k){ var v=AR2EN[k]; if(v&&!EN2AR[v]) EN2AR[v]=k; });
  }
  function skipNode(el){
    var _isChip=false;
    while(el){ if(el.nodeType===1){ var t=el.tagName; if(t==="SCRIPT"||t==="STYLE"||t==="NOSCRIPT") return true;
        if(el.classList&&(el.classList.contains("chip")||el.classList.contains("cnt")||el.classList.contains("filters"))) _isChip=true;
        if(!_isChip && el.classList&&(el.classList.contains("card")||el.classList.contains("refcard"))) return true;
        if(el.id==="prayerBar"||el.id==="pbPop") return true; }
      el=el.parentElement; }
    return false;
  }
  function translateDom(to,root){
    var map=(to==="en")?AR2EN:EN2AR; if(!map) return 0;
    var changed=0;
    var w=document.createTreeWalker(root||document.body,NodeFilter.SHOW_TEXT,null);
    while(w.nextNode()){
      var n=w.currentNode; var raw=n.nodeValue; if(!raw) continue;
      var t=raw.trim(); if(!t||t.length>120) continue;
      var tKey=t.replace(/[\u0660-\u0669]/g,function(c){ return String(c.charCodeAt(0)-0x0660); });
      if(skipNode(n.parentElement)) continue;
      var v=map[t]||map[tKey]||window.__enPatterns(t); if(!v) continue;
      n.nodeValue=raw.replace(t,v); changed++;
    }
    var _scope=(root&&root.nodeType===1)?root:document;
    _scope.querySelectorAll("[placeholder],[title],[aria-label]").forEach(function(e){
      ["placeholder","title","aria-label"].forEach(function(at){
        var v=e.getAttribute(at); if(!v) return; var tr=map[v.trim()]; if(tr){ e.setAttribute(at,tr); changed++; }
      });
    });
    return changed;
  }
  window.__translateDom=translateDom;
  function setLang(l){
    LANG=(l==="en")?"en":"ar";
    try{ localStorage.setItem("aq_lang",LANG); }catch(e){}
    applyLangStrings();
    if(window.__translateOptions) window.__translateOptions(document);
    updateTabCounts();
    /* إعادة رسم التاب الحالي باللغة الجديدة — العدادات والنصوص المبنية بالجافاسكريبت */
    /* 2026-12-28: الحيط هو الرئيسية — متفتحش تاب لوحده وقت تغيير اللغة/التحميل */
    if(!document.body.classList.contains("wallmode")){ try{ var _at=document.querySelector(".tab.active"); if(_at) _at.click(); }catch(e){} }
  }
  var TABTOTAL={};
  var TOTAL={}; /* dataset totals read from the data files themselves */
  var APTF={deal:"all",ptype:"all",kind:"all",finish:"all",floor:"all",payment:"all",rooms:"all",status:"all",down:"all"};
  var APT_FGET={deal:function(r){return r.deal;},ptype:function(r){return r.property_type;},kind:function(r){return r.apartment_kind;},
    finish:function(r){return r.finish;},floor:function(r){return r.floor;},payment:function(r){return r.payment;},
    rooms:function(r){return r.rooms;},status:function(r){return r.status;},down:function(r){return (r.down===null||r.down===undefined||r.down==="")?null:"has";}};
  var APT_FKEYS=["deal","ptype","kind","finish","floor","payment","rooms","status","down"];
  function aptNorm(v){ return (v===null||v===undefined||v==="")?"__null":String(v); }
  var STATUS_L={active:"نشط",active_older_check:"متأكد قبل كده",unverified:"مصدره محظور",gone:"مش موجود",removed:"متشال"};
  var FLOOR_L={};
  var PAYM_L={installment:"تقسيط",cash:"كاش"};
  var DEAL_L={sale:"تمليك",rent:"إيجار"};
  var PTYPE_L={apartment:"شقة",shop:"محل",house:"منزل",land:"أرض",building:"عمارة",office:"مكتب",warehouse:"مخزن",clinic:"عيادة",factory:"مصنع",other:"أخرى"};
  var KIND_L={standard:"عادي",duplex:"دوبليكس"};
  var FINISH_L={finished:"متشطب",semi_finished:"نص تشطيب",red_brick:"طوب أحمر"};
  var PAY_L={cash:"كاش",installment:"تقسيط"};
  var COUNTS={"offers": 30653, "offers_rows": 38876, "cmp": 108, "clothes": 23650, "apts": 1905, "jobs": 12, "stores": 54, "govjobs": 5, "housing": 5, "courses": 10, "shoes": 88, "news": 60, "initiatives": 99, "health": 40, "govsvc": 40, "jewel": 384, "fx": 10, "gold": 24, "tv": 30703, "tv_countries": 231, "tv_live": 6046, "med": 29534, "med_sa": 8844, "world": 22, "used": 27, "islamic": 3, "radio": 69290, "hajj": 170, "fav": 0, "quran": 114, "hadith": 69095, "adhan": 5}; /* COUNT_HINT */
  window.COUNTS=COUNTS;
  /* الأرقام المشتقة بتيجي من counts.json وقت التشغيل — الباندل ممكن يكون أقدم */
  try{
    if(!window.__countsP) window.__countsP=fetch("counts.json?v="+encodeURIComponent(BUILD),{cache:"no-store"}).then(function(r){ return r.ok?r.json():null; });
    window.__countsP.then(function(j){
      if(!j||typeof j!=="object") return;
      Object.keys(j).forEach(function(k){ COUNTS[k]=j[k]; });
      try{ if(typeof syncWallCounts==="function") syncWallCounts(); }catch(e){}
      try{ if(state && state.tab==="apts") renderApts(); }catch(e){}
      try{ if(window.__syncWall) window.__syncWall(); }catch(e){}
    }).catch(function(){});
  }catch(e){}
  try{ window.COUNTS=COUNTS; }catch(e){}

  function syncWallCounts(){
    var host=document.getElementById("swall"); if(!host) return;
    [].slice.call(host.querySelectorAll(".stile[data-skey]")).forEach(function(a){
      var k=a.getAttribute("data-skey");
      /* كارت الرئيسية بياخد رقمه من counts.json (المولّد من الداتا في البيلد) — مش من عدّاد التاب اللي بيتحرك وهو بيحمّل */
      var n;
      if(k==="fav"){ n=(typeof TOTAL[k]==="number")?TOTAL[k]:0; }
      else if(typeof COUNTS[k]==="number"&&COUNTS[k]>0){ n=COUNTS[k]; }
      else { n=(typeof TOTAL[k]==="number"&&TOTAL[k]>0)?TOTAL[k]:TABTOTAL[k]; }
      var cn=a.querySelector(".scnt"); if(!cn) return;
      /* الرقم المفرد (٥) بيتقري صفر على البلاطة الصغيرة — بنضيف وحدة صغيرة جنبه */
      var UNIT={housing:["إعلان","listings"],govjobs:["وظيفة","jobs"],courses:["كورس","courses"],initiatives:["مبادرة","initiatives"],health:["خدمة","services"],jewel:["قطعة","pieces"],shoes:["موديل","styles"]};
      var UNIT_PL={housing:"إعلانات",govjobs:"وظايف",courses:"كورسات",initiatives:"مبادرات",health:"خدمات",jewel:"قطع",shoes:"موديلات"};
      var setCnt=function(txt,unit){
        cn.textContent=String(txt);
        cn.style.whiteSpace="nowrap";
        if(unit){ var u=document.createElement("span"); u.className="scntu"; u.textContent=" "+unit;
          u.style.cssText="font-size:.62em;font-weight:700;opacity:.85"; cn.appendChild(u); }
        /* نص بالكلمة أطول من رقم — بنصغّره شوية عشان البلاطة تفضل سطرين زي جيرانها */
        if(String(txt).length>5){ cn.style.fontSize=".72em"; }
      };
      if(typeof n==="number"&&n===0){ cn.textContent=(window.__isEn())?"Empty":"فاضي"; return; }
      if(typeof n!=="number"||(n<=0&&k!=="fav")){
        /* آخر حل: رقم عدّاد التاب نفسه لو موجود */
        var ce=document.querySelector('.tab[data-tab="'+k+'"] .cnt');
        if(ce && (ce.textContent||"").trim()){ cn.textContent=ce.textContent.trim(); return; }
        /* آخر حل: عدد الكروت اللي في التاب نفسه — صفر رقم حقيقي، مش شرطة */
        var pn=document.getElementById('panel-'+k);
        if(pn){ var nc=pn.querySelectorAll('article.card').length; if(!nc) nc=pn.querySelectorAll('a.go').length; cn.textContent=fmt(nc); return; }
        cn.textContent=(k==="fav")?((window.__isEn())?"Empty":"فاضي"):(k==="used")?((window.__isEn())?"Search":"بحث"):"\u2014"; return;
      }
      var _un=UNIT[k]?((window.__isEn&&window.__isEn())?UNIT[k][1]:UNIT[k][0]):null;
      var _u2=_un;
      if(!(window.__isEn&&window.__isEn()) && typeof n==="number" && n>=3 && n<=10 && UNIT_PL[k]) _u2=UNIT_PL[k];
      /* الرقم المفرد بيتقري صفر على البلاطة — بنكتبه بالكلمة في العربي */
      var WORD={1:"واحدة",2:"اتنين",3:"تلاتة",4:"أربعة",5:"خمسة",6:"ستة",7:"سبعة",8:"تمانية",9:"تسعة"};
      if(!(window.__isEn&&window.__isEn()) && typeof n==="number" && n>=1 && n<=9 && UNIT_PL[k]){
        var _w=(n===1)?("واحدة "+UNIT_PL[k].replace(/ات$/,"ة")):(WORD[n]+" "+UNIT_PL[k]);
        setCnt(_w,null); return;
      }
      setCnt((window.__isEn()&&typeof n==="number")?n.toLocaleString("en-US"):fmt(n), (typeof n==="number"&&n<10)?_u2:null);
    });
  }
  window.__syncWall=syncWallCounts;
  function updateTabCounts(){
    ["apts","jobs","govjobs","offers","cmp","fx","world","gold","jewel","clothes","shoes","housing","courses","news","used","islamic","quran","hadith","adhan"].forEach(function(t){
      var e=document.getElementById("n-"+t); if(!e) return;
      var n=(typeof TOTAL[t]==="number")?TOTAL[t]:((TABTOTAL[t]!==undefined&&TABTOTAL[t]!==null&&TABTOTAL[t]>0)?TABTOTAL[t]:COUNTS[t]);
      if(n===undefined||n===null){ var p=document.getElementById("panel-"+t); n=p?p.querySelectorAll("article.card").length:0; }
      e.textContent=fmt(n);
    });
    if(typeof writeHash==="function") writeHash();
    if(typeof refreshClearButtons==="function") refreshClearButtons();
    try{ if(window.__syncWall) window.__syncWall(); }catch(e){}
  }
  function loadOffersMeta(){
    /* الأرقام بتيجي من counts.json — ممنوع نحمّل offers.json (٢٧ م.ب) عشان رقمين */
    try{ if(typeof COUNTS==="object"&&COUNTS&&COUNTS.offers_verified){
      window.__OFFERS_VERIFIED={rows:COUNTS.offers_verified, stores:COUNTS.offers_stores||0};
      if(typeof renderOffers==="function") renderOffers(); } }catch(e){}
  }
  function loadAptGal(){
    fetch("apt-gal.json?v="+encodeURIComponent(BUILD),{cache:"no-store"}).then(function(r){ return r.ok?r.json():null; })
      .then(function(j){ if(!j) return; APT_GAL=j; if(state.data&&(state.data.apartments||[]).length) renderApts(); }).catch(function(){});
  }
  function primeCounts(){
    (window.__countsP=window.__countsP||fetch("counts.json?v="+encodeURIComponent(BUILD),{cache:"no-store"}).then(function(r){ return r.ok?r.json():null; }))
      .then(function(j){ if(j){ Object.keys(j).forEach(function(k){ COUNTS[k]=j[k]; });
        if(typeof COUNTS.apts==="number" && COUNTS.apts>0){ TOTAL.apts=TABTOTAL.apts=COUNTS.apts; }
        if(typeof COUNTS.jewel==="number" && COUNTS.jewel>0){ TOTAL.jewel=COUNTS.jewel; }
        if(typeof COUNTS.cmp==="number" && COUNTS.cmp>0){ TOTAL.cmp=TABTOTAL.cmp=COUNTS.cmp; }
        if(typeof COUNTS.clothes==="number" && COUNTS.clothes>0){ TOTAL.clothes=COUNTS.clothes; }
        if(typeof COUNTS.shoes==="number" && COUNTS.shoes>0){ TOTAL.shoes=TABTOTAL.shoes=COUNTS.shoes; }
        if(typeof COUNTS.health==="number" && COUNTS.health>0){ var hn=$("n-health"); if(hn) hn.textContent="("+fmt(COUNTS.health)+")"; }
        if(typeof COUNTS.initiatives==="number" && COUNTS.initiatives>0){ var nn2=$("n-init"); if(nn2) nn2.textContent="("+fmt(COUNTS.initiatives)+")"; }
        updateTabCounts(); } }).catch(function(){});
    function c(url, pick){
      fetch(url+"?v="+encodeURIComponent(BUILD),{cache:"no-store"}).then(function(r){ return r.ok?r.json():null; })
        .then(function(j){ if(!j) return; var n=pick(j); if(typeof n==="number"){ TABTOTAL[url.split("/").pop().split(".")[0]]=n; } updateTabCounts(); }).catch(function(){});
    }
    fetch("offers/index.json?v="+encodeURIComponent((document.documentElement.getAttribute("data-build")||"").trim())+"&t="+Date.now(),{cache:"no-store"}).then(function(r){return r.json();})
      .then(function(j){ var n=(j.stores||[]).reduce(function(a,x){return a+(x.count||0);},0); if(n>0){TOTAL.offers=TABTOTAL.offers=(typeof COUNTS.offers==="number"?COUNTS.offers:n);} updateTabCounts(); }).catch(function(){});
    /* (اتشال من أول تحميل — بيتحمّل لما التاب يتفتح) */
    fetch("currencies.json?v="+encodeURIComponent(BUILD),{cache:"no-store"}).then(function(r){return r.json();})
      .then(function(j){ var n=Object.keys(j.rates||{}).length; if(n>0){TOTAL.fx=TABTOTAL.fx=n;} updateTabCounts(); }).catch(function(){});
    fetch("gold.json?v="+encodeURIComponent(BUILD),{cache:"no-store"}).then(function(r){return r.json();})
      .then(function(j){ var nt=(j&&j.types&&typeof j.types==="object")?Object.keys(j.types).length:0; var n=nt>0?nt:((j.karat&&typeof j.karat==="object")?Object.keys(j.karat).length:((j.karats||[]).length||0)); if(n>0){TOTAL.gold=TABTOTAL.gold=n;} updateTabCounts(); }).catch(function(){});
    /* (اتشال من أول تحميل — بيتحمّل لما التاب يتفتح) */
    /* (اتشال من أول تحميل — بيتحمّل لما التاب يتفتح) */
    /* (اتشال من أول تحميل — بيتحمّل لما التاب يتفتح) */
    /* (اتشال من أول تحميل — بيتحمّل لما التاب يتفتح) */
    fetch("gov-housing.json?v="+encodeURIComponent(BUILD),{cache:"no-store"}).then(function(r){return r.json();})
      .then(function(j){ var n=(j.items||[]).length; if(n>0){TOTAL.housing=TABTOTAL.housing=n;} updateTabCounts(); }).catch(function(){});
    loadJson("courses.json")
      .then(function(j){ var n=(Array.isArray(j)?j:(j.items||[])).length; if(n>0){TOTAL.courses=TABTOTAL.courses=n;} updateTabCounts(); }).catch(function(){});
  }
  function filterState(){
    return {deal:APTF.deal,ptype:APTF.ptype,kind:APTF.kind,finish:APTF.finish,
            jmode:JOBF.mode,jcountry:JOBF.country,jaccepts:JOBF.accepts,
            shop:CLOTHF.shop,cost:COURSEF.cost,cmode:COURSEF.mode,cstatus:COURSEF.status,
            gauth:GOVF.auth,disc:state.discMin||0,
            area:(state.selectedAreas||[]).length?"on":"all",
            roles:(state.roles||[]).length?"on":"all",
            cat:state.cat||"all", store:state.store||"all",
            pmin:(state.pmin===null||state.pmin===undefined||state.pmin==="")?"all":state.pmin,
            pmax:(state.pmax===null||state.pmax===undefined||state.pmax==="")?"all":state.pmax,
            days:(state.sinceDays||0)>0?"on":"all"};
  }
  /* كل تباب فيه فلاتر — الدالة دي بتشوف أي فلتر شغال في أي تباب عشان زر «مسح الفلاتر» يظهر ويشتغل */
  function anyFilterActive(){
    var fs=filterState(), on=false;
    Object.keys(fs).forEach(function(k){ if(k==="disc"){ if(fs[k]) on=true; } else if(fs[k]&&fs[k]!=="all") on=true; });
    if(on) return true;
    if((state.roles||[]).length) return true;
    if((state.gender||"all")!=="all") return true;
    if((state.govMode||"all")!=="all") return true;
    if(state.housingUser) return true;
    if((state.cmpMode||"all")!=="all") return true;
    if((state.cmpStore||"all")!=="all") return true;
    if(state.cmpQ) return true;
    var extra=[GSVF,HLTHF,INITF,JWF,NF,GOLDF,FXF];
    for(var i=0;i<extra.length;i++){
      var o=extra[i]||{};
      for(var k in o){
        if(k==="shown"||k==="sort") continue;
        var v=o[k]; if(v&&v!=="all"&&v!=="default") return true;
      }
    }
    return false;
  }
  function writeHash(){
    try{ if(!window.__routeDone && (location.hash||"").length>1) return; }catch(e){}
    var APTONLY=["area","sub","rooms2","finish2","deal2","price","ppm","q","sort","ptype","kind","floor","payment","status","down"];
    var f=filterState(), p=new URLSearchParams();
    if(state.tab!=="apts"){ APTONLY.forEach(function(k){ delete f[k]; }); }
    Object.keys(f).forEach(function(k){
      var v=f[k];
      if(v===undefined||v===null) return;
      if(k==="disc"){ if(v) p.set(k,String(v)); return; }
      if(v!=="all") p.set(k,v);
    });
    var t=(state.tab||"");
    /* 2026-12-28: مفيش تاب = إحنا على الحيط — ممنوع نكتب #apts في العنوان (كان بيفتح الشقق ويلغي الحيط) */
    if(!t){ try{ if(location.hash) history.replaceState(null,"",location.pathname+location.search); }catch(e){} return; }
    var q=p.toString();
    var h=t+(q?("?"+q):"");
    /* فتح تاب = خطوة في الهيستوري (pushState) · تغيير فلتر جوه نفس التاب = replaceState
       قبل كده كان كله replaceState فالرجوع بيقفز برّه الموقع */
    if(location.hash.replace("#","")!==h){
      try{
        if(window.__lastPushedTab!==t){ window.__lastPushedTab=t; history.pushState(null,"","#"+h); }
        else history.replaceState(null,"","#"+h);
      }catch(e){ try{ history.replaceState(null,"","#"+h); }catch(e2){} }
    }
  }
  function applyHash(){
    var h=location.hash.replace("#","");
    if(!h) return false;
    var parts=h.split("?"), tab=parts[0], qs=parts[1]||"";
    var p=new URLSearchParams(qs), any=false;
    function g(k){ var v=p.get(k); if(v!==null){any=true;} return v; }
    var v;
    if((v=g("deal"))) APTF.deal=v;
    if((v=g("ptype"))) APTF.ptype=v;
    if((v=g("kind"))) APTF.kind=v;
    if((v=g("finish"))) APTF.finish=v;
    if((v=g("jmode"))) JOBF.mode=v;
    if((v=g("jcountry"))) JOBF.country=v;
    if((v=g("jaccepts"))) JOBF.accepts=v;
    if((v=g("shop"))) CLOTHF.shop=v;
    if((v=g("cost"))) COURSEF.cost=v;
    if((v=g("cmode"))) COURSEF.mode=v;
    if((v=g("cstatus"))) COURSEF.status=v;
    if((v=g("gauth"))) GOVF.auth=v;
    if((v=g("disc"))) state.discMin=parseInt(v,10)||0;
    return any;
  }
  function resetFilters(){
    APTF={deal:"all",ptype:"all",kind:"all",finish:"all",floor:"all",payment:"all",rooms:"all",status:"all",down:"all"};
    try{ APT_FKEYS.forEach(function(k){ APTF[k]="all"; }); }catch(e){}
    state.subAreas=[]; state.fRooms=[]; state.fFinish=[]; state.fDeal=[]; state.aptShown=24; state.sort="new";
    JOBF={mode:"all",country:"all",accepts:"all"};
    CLOTHF={shop:"all"};
    COURSEF={cost:"all",mode:"all",status:"all",field:"all",dur:"all"}; CF_ALL=false;
    GOVF={auth:"all"};
    state.discMin=0; state.cat="all"; state.store="all"; state.qo=""; state.qj=""; state.q="";
    state.pmin=null; state.pmax=null; state.sinceDays=0; state.priceBand="all"; state.ppmBand="all";
    /* «مسح الفلاتر» كان بيسيب شيبس FXOFF وpchOnly شغالين → العروض تفضل مفلترة بعد المسح */
    state.offSmart={}; state.pchOnly=false;
    state.selectedAreas=[]; state.roles=[]; state.offShow=24; state.refPage=0;
    try{ var qe=$("qo"); if(qe) qe.value=""; }catch(e){}
    try{ var qj=$("qj"); if(qj) qj.value=""; }catch(e){}
    try{ var qg=$("qg"); if(qg) qg.value=""; }catch(e){}
    /* باقي تباب الفلاتر */
    GSVF={cat:"all",online:"all",ent:"all"};
    HLTHF={kind:"all",org:"all",status:"all",cov:"all",aud:"all",cost:"all"};
    INITF={entity:"all",kind:"all",status:"all",dl:"all"};
    JWF={kind:"all",karat:"all",shop:"all",wt:"all",disc:"all",sort:"default",shown:60};
    NF={date:"all",scope:"all",cat:"all",src:"all",q:"",shown:30};
    GOLDF={kind:"all",karat:"all",sort:"default",wt:"all",coin:"all",price:"all"};
    FXF={src:"all",sort:"default"};
    state.type="all"; state.roles=[]; state.gender="all"; state.shoeGender="all";
    state.govMode="all"; state.housingMode="auto"; state.housingUser=false; state.jewelCat="all"; state.clothesShown=60;
    state.cmpMode="all"; state.cmpStore="all"; state.cmpQ=""; state.cmpShown=12;
    try{ var qc2=$("qcmp"); if(qc2) qc2.value=""; }catch(e){}
    try{ history.replaceState(null,"","#"+state.tab); }catch(e){}
    renderAptFieldChips(); renderApts(); renderJobFieldChips(); renderJobs();
    renderChips(); renderTypeChips(); renderRoleChips(); renderStores(); renderCatChips(); renderDiscChips(); renderRangeChips();
    try{ CLOTHF={shop:"all"}; state.gender="all"; state.shoeGender="all"; }catch(e){}
    try{ JWF={kind:"all",karat:"all",shop:"all",wt:"all",disc:"all",sort:"default",shown:60}; }catch(e){}
    try{ NF={date:"all",scope:"all",cat:"all",src:"all",q:"",shown:30}; }catch(e){}
    try{ GOVF={auth:"all"}; COURSEF={cost:"all",mode:"all",status:"all",field:"all",dur:"all"}; CF_ALL=false; JOBF={mode:"all",country:"all",accepts:"all"}; }catch(e){}
    renderClothes("all"); renderCourses("all"); renderGovJobs("all"); renderOffers();
    try{ renderJewel("all"); }catch(e){}
    try{ renderNews(); }catch(e){}
    try{ renderShoes("all"); }catch(e){}
    try{ renderCmp(); }catch(e){}
    try{ renderGovSvc(); }catch(e){}
    try{ renderHousing("auto"); }catch(e){}
    try{ renderHealth(); }catch(e){}
    try{ renderInitiatives(); }catch(e){}
    try{ renderGold(); }catch(e){}
    try{ renderFx(); }catch(e){}
    refreshClearButtons();
  }
  function refreshClearButtons(){
    var active=anyFilterActive();
    document.querySelectorAll(".clearf").forEach(function(b){ b.hidden=!active; });
  }
  /* ===== زرار الريفريش ↻ لكل تاب — بنسبة تقدّم حقيقية من طول الملف ===== */
  var RF_TAB={
    initiatives:{url:"initiatives.json", clear:function(){ state.init=null; }, render:function(){ renderInitiatives(); }},
    health:{url:"health.json", clear:function(){ state.health=null; }, render:function(){ renderHealth(); }},
    govjobs:{url:"gov-jobs.json", clear:function(){ try{ GOVJOBS=null; }catch(e){} }, render:function(){ renderGovJobs(state.govMode||"all"); }},
    govsvc:{url:"gov-services.json", clear:function(){ state.govsvc=null; }, render:function(){ renderGovSvc(); }},
    housing:{url:"gov-housing.json", clear:function(){}, render:function(){ renderHousing(state.housingMode||"auto"); }},
    med:{url:"med/eg/medicines-top.json", clear:function(){ MED_TOP=null; MED_IDX=null; MED_ERR=""; MEDF={q:"",group:"all",sort:"default",shown:60}; }, render:function(){ if(MED_ERR && !(MED_TOP_BY&&MED_TOP_BY[(MED_CC||"EG").toLowerCase()])){ MED_ERR=""; } renderMed(); }},
    world:{url:"countries/index.json", clear:function(){ WD=null; WD_ERR=""; WD_DET={}; }, render:function(){ renderWorld(); }},
    courses:{url:"courses.json", clear:function(){}, render:function(){ renderCourses("all"); }},
    gold:{url:"gold.json", clear:function(){}, render:function(){ renderGold(); }},
    fx:{url:"fx.json", clear:function(){}, render:function(){ renderFx(); }}
  };
  function rfProgress(btn,label,note){
    btn.disabled=false;
    btn.textContent="↻ "+label+(note?(" "+note):"");
  }
  function rfKB(n){ return ar(Math.max(1,Math.round(n/1024)))+" ك.ب"; }
  function refreshTab(t,btn){
    var m=RF_TAB[t]; if(!m){ if(btn){ btn.disabled=false; btn.setAttribute("aria-busy","false"); } return; }
    var url=m.url+"?v="+encodeURIComponent(BUILD)+"&t="+Date.now();
    rfProgress(btn,"بينزّل…","…");
    fetch(url,{cache:"no-store"}).then(function(r){
      if(!r.ok) throw new Error("HTTP "+r.status);
      var total=+(r.headers.get("content-length")||0);
      if(!r.body||!r.body.getReader){ return r.text(); }
      var rd=r.body.getReader(), chunks=[], got=0;
      function pump(){ return rd.read().then(function(res){
        if(res.done){ var b=new Uint8Array(got),o=0; chunks.forEach(function(c){ b.set(c,o); o+=c.length; }); return new TextDecoder("utf-8").decode(b); }
        chunks.push(res.value); got+=res.value.length;
        rfProgress(btn,"بينزّل…",rfKB(got));
        return pump();
      }); }
      return pump();
    }).then(function(txt){
      JSON.parse(txt);                       /* نتأكد إن الملف سليم قبل ما نستخدمه */
      rfProgress(btn,"بيرسم…","");
      try{ m.clear(); }catch(e){}
      m.render();
      rfProgress(btn,"اتحدّث","");
      btn.title="آخر تحديث: "+clockNow();
      setTimeout(function(){ btn.disabled=false; btn.setAttribute("aria-busy","false"); },1600);
    }).catch(function(e){
      btn.disabled=false; btn.textContent="↻ فشل — جرّب تاني"; btn.title=String(e&&e.message||e);
      setTimeout(function(){ btn.setAttribute("aria-busy","false"); },2200);
    });
  }
  var RF_GLOBAL=["apts","jobs","news","offers","clothes","jewel","shoes","cmp"];
  function addRefreshButtons(){
    document.querySelectorAll('section[id^="panel-"]').forEach(function(pn){
      var t=(pn.id||"").replace("panel-","");
      if(!RF_TAB[t] && RF_GLOBAL.indexOf(t)>=0){
        var host0=pn.querySelector(".filters")||pn;
        if(host0.querySelector(".rftab")) return;
        var b0=el("button","chip rftab",""); b0.type="button";
        b0.setAttribute("aria-label","تحديث"); b0.title="تحديث";
        b0.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 5v6h-6"/></svg>';
        b0.style.cssText="background:transparent;border:0;color:inherit;font-weight:800;width:44px;min-width:44px;height:44px;min-height:44px;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto";
        b0.onclick=function(){ if(b0.disabled) return; b0.disabled=true; b0.setAttribute("aria-busy","true"); var _t0=Date.now(); Promise.resolve(doRefresh(false)).then(function(){ b0.textContent="↻ اتحدّث ("+Math.round((Date.now()-_t0)/1000)+"ث)"; setTimeout(function(){ b0.disabled=false; b0.textContent="↻ ريفريش"; },2200); }).catch(function(){ b0.textContent="↻ فشل"; setTimeout(function(){ b0.disabled=false; b0.textContent="↻ ريفريش"; },2500); }); };
        host0.insertBefore(b0,host0.firstChild);
        return;
      }
      if(!RF_TAB[t]) return;
      var host=pn.querySelector(".filters")||pn;
      if(host.querySelector(".rftab")) return;
      var b=el("button","chip rftab",""); b.type="button";
      b.setAttribute("aria-label","تحديث"); b.title="تحديث";
      b.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 5v6h-6"/></svg>';
      b.style.cssText="background:transparent;border:0;color:inherit;font-weight:800;width:44px;min-width:44px;height:44px;min-height:44px;display:inline-flex;align-items:center;justify-content:center;flex:0 0 auto";
      b.onclick=function(){ refreshTab(t,b); };
      host.insertBefore(b,host.firstChild);
    });
  }
  function addClearButtons(){
    document.querySelectorAll('section[id^="panel-"] .filters').forEach(function(f){
      if(f.querySelector(".clearf")) return;
      var b=el("button","chip clearf","مسح الفلاتر"); b.type="button";
      b.style.cssText="background:#fff;border-color:#cbd5e1;color:#334155;font-weight:800";
      b.onclick=resetFilters;
      b.hidden=!anyFilterActive();
      f.insertBefore(b,f.firstChild);
    });
  }
  /* ================= أدوية ================= */
  var MED_META=null, MED_TOP=null, MED_IDX=null, MED_IDX_P=null, MED_ERR="", MED_LINKS=null, MED_LINKS_P=null;
  var MED_IDX_BY={}, MED_TOP_BY={}, MED_META_BY={}, MED_CC=null, MED_COUNTRIES=null;
  function medNum(v,d){ var n=Number(v); if(!isFinite(n)) return "—"; return n.toFixed(d==null?2:d); }
  function medCur(){ return (MED_META&&MED_META.currency)||(MED_CC==="SA"?"SAR":"EGP"); }
  var MEDF={q:"",group:"all",sort:"default",shown:60};
  function medU(p){ return p+"?v="+encodeURIComponent(BUILD); }
  function medRows(ix){
    if(ix._rows) return ix._rows;
    var c=ix.columns||{}, d=ix.dict||{}, out=[];
    var n=(c.id||[]).length;
    for(var i=0;i<n;i++){
      out.push({id:c.id[i],name_ar:c.name_ar[i]||"",name_en:c.name_en[i]||"",
        active:(d.actives||[])[c.active_i[i]]||"",company:(d.companies||[])[c.company_i[i]]||"",
        form:(d.forms||[])[c.form_i[i]]||"",group:(d.groups||[])[c.group_i[i]]||"",
        price:c.price[i],price_prev:c.price_prev[i],
        /* change في الداتا رقم؛ الكارت بيقارن نصوص — بنحوّله هنا */
        change:(function(cur,prev){ if(typeof cur!=="number"||typeof prev!=="number"||!prev) return ""; if(cur>prev) return "up"; if(cur<prev) return "down"; return ""; })(c.price[i],c.price_prev[i]),
        change_pct:(function(cur,prev){ if(typeof cur!=="number"||typeof prev!=="number"||!prev) return null; return Math.round(((cur-prev)/prev)*1000)/10; })(c.price[i],c.price_prev[i]),
        /* التاريخ الحقيقي: price_date_i → dict.price_dates */
        price_date:((d.price_dates||[])[c.price_date_i?c.price_date_i[i]:-1])||"",
        price_prev_date:c.price_prev_date?c.price_prev_date[i]:undefined,
        img:(c.img[i]>=0)?((ix.image_base||"")+((d.images||[])[c.img[i]]||"")):"",
        popularity:c.popularity[i]||0,in_stock:c.in_stock[i],rx:c.rx[i],
        change_date:c.change_date[i]||"",dup_of:(c.dup_of?c.dup_of[i]:null)});
    }
    /* صفوف dup_of غير الفاضية مكررة بالاسم والشركة والعبوة — منعرضهاش مرتين في الجريد */
    out=out.filter(function(r){ var d=r.dup_of; return !(d && d.length); });
    ix._rows=out; return out;
  }
  var MED_EXTRA={}, MED_EXTRA_P=null;
  function medExtraLoad(){
    if(MED_EXTRA_P||Object.keys(MED_EXTRA).length) return;
    MED_EXTRA_P=fetch(medU("med/eg/card-extras.json"),{cache:"no-store"}).then(function(r){ return r.ok?r.json():null; })
      .then(function(j){ MED_EXTRA=(j&&j.rows)||{}; MED_EXTRA_P=null; try{ renderMed(); }catch(e){} }).catch(function(){ MED_EXTRA_P=null; });
  }
  function medCard(it){
    var c=el("div","card medcard");
    var _ex=(MED_EXTRA&&MED_EXTRA[it.id])||null;
    if(_ex&&_ex.price_label_ar&&!it.price_label_ar) it.price_label_ar=_ex.price_label_ar;
    var im=el("div","medimg");
    var _src=it.img||it.image||"";
    var isSA=(MED_CC==="SA");
    if(!_src && isSA){
      im.className="medimg meddraw";
      im.textContent=String(it.name_ar||it.name_en||"?").trim().charAt(0);
      im.setAttribute("data-form",it.form||"");
    } else if(_src){
      var i=document.createElement("img"); i.loading="lazy"; i.alt="";
      i.src=(/[^\x00-\x7F]/.test(_src)?encodeURI(_src):_src);
      i.onerror=function(){ this.style.display="none"; if(im && !im.textContent) im.textContent="💊"; };
      im.appendChild(i);
    } else { im.textContent="💊"; im.title="مفيش صورة متاحة من المصدر"; im.setAttribute("aria-label","مفيش صورة متاحة من المصدر"); }
    c.appendChild(im);
    var info=el("div","medinfo");
    var nm=el("div","medname",it.name_ar||it.name_en||"");
    info.appendChild(nm);
    if(!_src){
      var _ni=el("div","mednoimg",(window.__isEn&&window.__isEn())?"No image available from the source":"مفيش صورة متاحة من المصدر");
      _ni.style.cssText="font-size:.58rem;opacity:.55;margin:1px 0 0";
      info.appendChild(_ni);
    }
    var sub=[];
    var _enF=(window.__isEn&&window.__isEn())?true:false;
    var _FORM_EN={"قطرة":"drops","نقط فم":"oral drops","كبسولة":"capsule","كبسولات":"capsules","قرص":"tablet","اقراص":"tablets","أقراص":"tablets","امبول":"ampoule","امبولات":"ampoules","أمبول":"ampoule","شراب":"syrup","لبوس":"suppository","لبوس اطفال":"pediatric suppository","مرهم":"ointment","كريم":"cream","بخاخ":"spray","فوار":"effervescent","اكياس":"sachets","أكياس":"sachets","محلول":"solution","حقن":"injection","نقط":"drops"};
    var _formTxt=function(v){ var t=String(v||"").trim(); if(!_enF) return t; return _FORM_EN[t]||_FORM_EN[t.replace(/^ال/,"")]||t; };
    if(it.company) sub.push(it.company);
    if(it.form) sub.push(_formTxt(it.form));
    if(it.strength) sub.push(it.strength);
    if(it.pack) sub.push(it.pack);
    if(sub.length) info.appendChild(el("div","medsub",sub.join(" · ")));
    var row=el("div","medrow");
    var _enC=(window.__isEn&&window.__isEn())?true:false;
    var curLabel=_enC ? ((MED_META&&MED_META.currency)||(MED_CC==="SA"?"SAR":"EGP"))
                      : ((MED_CC==="SA")?"ر.س":"ج.م");
    var _pnum=Number(it.price);
    if(it.price!=null && isFinite(_pnum) && _pnum>0){ var _pe=el("span","medprice",medNum(it.price)+" "+curLabel); _pe.setAttribute("data-raw",medNum(it.price)+" "+curLabel); row.appendChild(_pe); }
    else { var _na=el("span","medprice",(window.__isEn()?"Price not available":"السعر مش متاح")); _na.style.cssText="opacity:.7;font-weight:800"; _na.title="السعر في الفهرس صفر أو مش رقم صحيح"; row.appendChild(_na); }
    try{
      var _pd=it.price_date?Date.parse(it.price_date):NaN;
      var _age=_pd?((Date.now()-_pd)/86400000):0;
      if(_pd && _age>7 && it.price_is_current!==true){
        var _st=el("span","medstale",(window.__isEn()?"Last read: ":"آخر قراءة: ")+seenLabel(it.price_date));
        _st.setAttribute("data-age",String(Math.round(_age)));
        _st.style.cssText="font-size:.6rem;font-weight:800;background:#fef3c7;color:#92400e;border:1px solid #fcd34d;border-radius:6px;padding:1px 5px;white-space:nowrap";
        row.appendChild(_st);
      }
    }catch(e){}
    /* السعر القديم بالرقم مش بالنسبة بس */
    var _ppnum=Number(it.price_prev);
    if(it.price_prev!=null && isFinite(_ppnum) && _ppnum>0 && (!isFinite(_pnum)||Math.abs(_ppnum-_pnum)>0.001)){
      var _was=el("span","medwas",(window.__isEn()?"was ":"كان ")+medNum(_ppnum)+" "+curLabel);
      _was.style.cssText="font-size:.78rem;font-weight:800;opacity:.65;text-decoration:line-through";
      row.appendChild(_was);
    }
    var _showArrow=!(isSA && String(it.change_precision||"")!=="2");
    if(_showArrow && it.change==="up"&&it.change_pct!=null){ var _c1=el("span","medchg","▲ "+medNum(Math.round(it.change_pct),0)+"٪"); _c1.setAttribute("data-raw","▲ "+medNum(Math.round(it.change_pct),0)+"٪"); row.appendChild(_c1); }
    else if(_showArrow && it.change==="down"&&it.change_pct!=null){ var _c2=el("span","medchg down","▼ "+medNum(Math.round(it.change_pct),0)+"٪"); _c2.setAttribute("data-raw","▼ "+medNum(Math.round(it.change_pct),0)+"٪"); row.appendChild(_c2); }
    if(it.rx) row.appendChild(el("span","medrx",(window.__isEn()?"Prescription":"روشتة")));
    info.appendChild(row);
    /* مصدر السعر وتاريخه: «سعر سوق (Chefaa) · ٢٦ ديسمبر ٢٠٢٦» بدل ما نفترض إن كل سعر النهاردة */
    if(it.price_label_ar && String(it.price_label_ar).indexOf("خفض معلن")===-1){
      var _plTxt=it.price_label_ar;
      if(window.__isEn&&window.__isEn()){
        _plTxt=String(_plTxt)
          .replace(/^\s*سعر\s*(ال)?سوق/,"Market price")
          .replace(/^\s*السعر\s*الرسمي/,"Official price")
          .replace(/\b(\u0660|\u0661|\u0662|\u0663|\u0664|\u0665|\u0666|\u0667|\u0668|\u0669)/g,function(d){ return String(d.charCodeAt(0)-0x0660); })
          .replace(/يناير/g,"Jan").replace(/فبراير/g,"Feb").replace(/مارس/g,"Mar").replace(/أبريل/g,"Apr").replace(/مايو/g,"May").replace(/يونيو/g,"Jun").replace(/يوليو/g,"Jul").replace(/أغسطس/g,"Aug").replace(/سبتمبر/g,"Sep").replace(/أكتوبر/g,"Oct").replace(/نوفمبر/g,"Nov").replace(/ديسمبر/g,"Dec");
      }
      var _pl=el("div","medplabel",_plTxt);
      _pl.style.cssText="font-size:.62rem;opacity:.72;margin:3px 0 0;line-height:1.5"+(it.price_is_current===false?";color:#b45309":"");
      info.appendChild(_pl);
    }
    var dt=(it.price_date||it.change_date||"");
    var _enM=(window.__isEn&&window.__isEn())?true:false;
    var _lab=(isSA? (_enM?"Official price — SFDA · ":"السعر الرسمي — هيئة الغذاء والدواء · ") : (_enM?"Price date: ":"تاريخ السعر: "));
    var line=el("div","meddate",_lab+(dt?seenLabel(dt):(isSA?"":(_enM?"date not stated":"التاريخ غير معلن"))));
    if(it.name_en) line.title=it.name_en+(it.reg_no?(" · reg "+it.reg_no):"");
    var su=it.url||((MED_LINKS&&MED_LINKS[it.id])||"");
    if(su){
      var al=document.createElement("a");
      al.href=su; al.target="_blank"; al.rel="noopener nofollow";
      al.className="medsrc"; al.textContent=(window.__isEn&&window.__isEn())?"Source ↗":"المصدر ↗";
      line.appendChild(document.createTextNode(" · "));
      line.appendChild(al);
    }
    info.appendChild(line);
    try{
      var _pl2=(_ex&&_ex.price_label_ar)||it.price_label_ar||"";
      if(_pl2.indexOf("خفض معلن")>-1){
        var _pb=el("div","medpress",(window.__isEn()?"Announced cut · press report":"خفض معلن — تقرير صحفي"));
        _pb.style.cssText="display:inline-block;font-size:.6rem;font-weight:800;background:#dcfce7;color:#166534;border:1px solid #86efac;border-radius:6px;padding:1px 6px;margin:3px 0 0";
        info.appendChild(_pb);
      }
    }catch(e){}
    try{
      var _cev=(_ex&&_ex.change_events)||[];
      _cev.forEach(function(ev){
        var _row=el("div","medadwya");
        var _txt=(window.__isEn()
          ? ("Change logged at the Egyptian drug encyclopedia: from "+ev.old+" to "+ev.new+" on "+seenLabel(ev.date))
          : (ev.text_ar||("تغيّر مسجَّل عند موسوعة الدواء المصرية: من "+ev.old+" لـ "+ev.new+" بتاريخ "+seenLabel(ev.date))));
        _row.style.cssText="font-size:.6rem;opacity:.85;margin:2px 0 0;line-height:1.5;color:#475569";
        if(ev.url){ var _a=document.createElement("a"); _a.href=ev.url; _a.target="_blank"; _a.rel="noopener nofollow"; _a.style.cssText="color:#475569;text-decoration:underline"; _a.textContent=_txt; _row.appendChild(_a); }
        else _row.textContent=_txt;
        info.appendChild(_row);
      });
    }catch(e){}
    c.appendChild(info);
    c.setAttribute("data-mid",it.id||"");
    c.style.cursor="pointer";
    c.onclick=function(ev){ if(ev&&ev.target&&ev.target.closest&&ev.target.closest("a")) return; openMedDetail(it.id||""); };
    return c;
  }

  /* شاشة تفاصيل الصنف: الشاردات med/<cc>/medicines-detail/part-NN.json حيث NN = crc32(id) % 32 */
  var MEDD_CACHE={};
  function medCrc32(str){ var c,t=[],n=0; str=String(str||""); for(var k=0;k<256;k++){ c=k; for(var j=0;j<8;j++) c=(c&1)?(0xEDB88320^(c>>>1)):(c>>>1); t[k]=c>>>0; }
    n=0xFFFFFFFF; for(var i=0;i<str.length;i++) n=(n>>>8)^t[(n^str.charCodeAt(i))&0xFF]; return ((n^0xFFFFFFFF)>>>0); }
  function medShardName(id){ var n=medCrc32(id)%32; return ("0"+n).slice(-2); }
  function medEl(tag,cls,txt){ var e=document.createElement(tag); if(cls)e.className=cls; if(txt!=null)e.textContent=txt; return e; }
  function medSheet(){
    var sh=document.getElementById("medSheet");
    if(sh) return sh;
    sh=document.createElement("div"); sh.id="medSheet"; sh.className="medsheet"; sh.hidden=true;
    sh.innerHTML='<div class="medsh-panel" role="dialog" aria-label="تفاصيل الصنف"><div class="medsh-h"><b id="medShTitle">تفاصيل الصنف</b><button type="button" class="medsh-x" aria-label="اقفل">✕</button></div><div class="medsh-b" id="medShBody"></div></div>';
    document.body.appendChild(sh);
    sh.querySelector(".medsh-x").onclick=function(){ sh.hidden=true; };
    sh.addEventListener("click",function(e){ if(e.target===sh) sh.hidden=true; });
    document.addEventListener("keydown",function(e){ if(e.key==="Escape") sh.hidden=true; });
    return sh;
  }
  function openMedDetail(id){
    if(!id) return;
    var sh=medSheet(), body=sh.querySelector("#medShBody"), title=sh.querySelector("#medShTitle");
    body.innerHTML='<div class="medsh-load">بنجيب التفاصيل…</div>'; sh.hidden=false;
    var cc=(MED_CC||"EG").toLowerCase(), part=medShardName(id), key=cc+part;
    var pr=MEDD_CACHE[key]||(MEDD_CACHE[key]=fetch(medU("med/"+cc+"/medicines-detail/part-"+part+".json"),{cache:"no-store"}).then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); }));
    pr.then(function(all){ var d=all[id]; if(!d){ body.innerHTML='<div class="medsh-load">مفيش تفاصيل للصنف ده.</div>'; return; }
      title.textContent=d.name_ar||d.name_en||"تفاصيل الصنف";
      var cur=(MED_META&&MED_META.currency)||(MED_CC==="SA"?"SAR":"EGP");
      var rows=[];
      function row(k,v){ if(v==null||v==="") return; rows.push('<div class="medsh-r"><span class="medsh-k">'+k+'</span><span class="medsh-v">'+String(v)+'</span></div>'); }
      if(d.image){ rows.push('<div class="medsh-img"><img src="'+(/[^\x00-\x7F]/.test(d.image)?encodeURI(d.image):d.image)+'&v=2026-12-27-0209-1e6922" alt="" loading="lazy"></div>'); }
      row("الاسم بالإنجليزي", d.name_en);
      row("المادة الفعّالة", d.active);
      row("الشركة", d.company);
      row("الشكل", d.form);
      row("التركيز", d.strength);
      row("العبوة", d.pack);
      row("الفئة", d.class_ar||d.group);
      row("الباركود", d.barcode);
      if(d.price!=null){
        var lab=d.price_label_ar||((d.price_source_ar||d.price_source||"")+(d.price_date?(" · "+d.price_date):""));
        row("السعر", medNum(d.price)+" "+cur+(lab?(" — "+lab):""));
      }
      if(d.price_prev!=null) row("السعر قبل", medNum(d.price_prev)+" "+cur+(d.price_prev_date?(" · "+d.price_prev_date):""));
      if(d.change&&d.change_pct!=null) row("التغيير", (d.change==="up"?"▲ ":"▼ ")+medNum(Math.round(d.change_pct),0)+"٪"+(d.change_date?(" · "+d.change_date):""));
      row("متوفر", d.in_stock===true?"متوفر":(d.in_stock===false?"مش متوفر":""));
      row("روشتة", d.rx===true?"مطلوبة":"");
      if(d.uses) rows.push('<div class="medsh-uses"><b>الاستخدام</b><p>'+String(d.uses).slice(0,900)+'</p></div>');
      var src=d.source_url||d.url||((window.MED_LINKS&&MED_LINKS[id])||"");
      if(src) rows.push('<div class="medsh-src"><a href="'+src+'" target="_blank" rel="noopener nofollow">المصدر ↗</a></div>');
      body.innerHTML=rows.join("")||'<div class="medsh-load">مفيش تفاصيل.</div>';
    }).catch(function(){ body.innerHTML='<div class="medsh-load">مش قادرين نحمّل التفاصيل دلوقتي.</div>'; });
  }
  function renderMedChips(){
    var host=$("medChips"); if(!host) return;
    host.innerHTML="";
    var groups=(MED_META&&MED_META.groups)||[];
    var all=document.createElement("button"); all.type="button";
    all.className="chip"+(MEDF.group==="all"?" active":""); all.textContent="كل الفئات";
    all.onclick=function(){ MEDF.group="all"; MEDF.shown=60; renderMed(); };
    host.appendChild(all);
    groups.slice(0,14).forEach(function(g){
      var b=document.createElement("button"); b.type="button";
      b.className="chip"+(MEDF.group===g.key?" active":""); b.textContent=g.key;
      b.onclick=function(){ MEDF.group=g.key; MEDF.shown=60; renderMed(); };
      host.appendChild(b);
    });
  }
  function renderMed(){
    var box=$("medBody"); if(!box) return;
    if(MED_ERR){ box.innerHTML='<div class="empty">'+MED_ERR+'</div>'; return; }
    if(!MED_COUNTRIES){
      fetch(medU("med/index.json"),{cache:"no-store"}).then(function(r){ return r.ok?r.json():null; })
        .then(function(j){ MED_COUNTRIES=(j&&j.countries)||[]; renderMedCountry(); })
        .catch(function(){ MED_COUNTRIES=[]; });
    }
    var ccKey=(MED_CC||"EG").toLowerCase();
    if(!MED_TOP_BY[ccKey] && !MEDF.q){
      box.innerHTML='<div class="empty">بنجهّب كتالوج الأدوية…</div>';
      /* محاولتين قبل ما نعلن الفشل — ونجاح بيمسح أي خطأ قديم (كان بيفضل لازق للأبد) */
      var _attempt=function(n){
        return fetch(medU("med/"+ccKey+"/medicines-meta.json"),{cache:"no-store"}).then(function(r){ return r.ok?r.json():null; })
          .then(function(m){ MED_META_BY[ccKey]=m; return fetch(medU("med/"+ccKey+"/medicines-top.json"),{cache:"no-store"}); })
          .then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); })
          .then(function(j){ MED_ERR=""; MED_TOP_BY[ccKey]=(j&&j.items)||[]; MED_META=MED_META_BY[ccKey]; MED_TOP=MED_TOP_BY[ccKey]; renderMedChips(); renderMed(); })
          .catch(function(){
            if(n<2){ return new Promise(function(res){ setTimeout(res,700); }).then(function(){ return _attempt(n+1); }); }
            MED_ERR="مش قادرين نحمّل الأدوية دلوقتي — جرّب تحديث."; renderMed();
          });
      };
      _attempt(1);
      return;
    }
    MED_META=MED_META_BY[ccKey]||MED_META; MED_TOP=MED_TOP_BY[ccKey]||MED_TOP;
    var q=(MEDF.q||"").trim(), rows, total;
    var _ck=(MED_CC||"EG").toLowerCase();
    if(MED_IDX_BY[_ck] && !MED_IDX) MED_IDX=MED_IDX_BY[_ck];
    if(q){
      if(!MED_IDX){
        box.innerHTML='<div class="empty">بندوّر في '+fmt((MED_META&&MED_META.count)||0)+' صنف… (أول مرة بس)</div>';
        if(!MED_IDX_P){
          var _cck=(MED_CC||"EG").toLowerCase();
          MED_IDX_P=fetch(medU("med/"+_cck+"/medicines-index.json"),{cache:"no-store"}).then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); })
            .then(function(j){ MED_IDX=j; MED_IDX_BY[_cck]=j; MED_IDX_P=null; return j; }).catch(function(e){ MED_IDX_P=null; throw e; });
        }
        MED_IDX_P.then(function(){ renderMed(); }).catch(function(){ MED_ERR="مش قادرين نحمّل فهرس الأدوية."; renderMed(); });
        return;
      }
      var nq=norm(q).replace(/[\u0660-\u0669]/g,function(d){ return String(d.charCodeAt(0)-0x0660); }).replace(/[\u06F0-\u06F9]/g,function(d){ return String(d.charCodeAt(0)-0x06F0); });
      rows=medRows(MED_IDX).filter(function(it){
        return norm(it.name_ar).indexOf(nq)>=0 || norm(it.name_en).indexOf(nq)>=0 || norm(it.active).indexOf(nq)>=0 || norm(it.company).indexOf(nq)>=0;
      });
      total=MED_IDX.count||rows.length;
    } else {
      rows=(MED_TOP||[]).slice();
      total=rows.length;
    }
    if(MEDF.group!=="all") rows=rows.filter(function(it){ return it.group===MEDF.group; });
    if(MEDF.sort==="price-asc") rows.sort(function(a,b){ return (a.price||0)-(b.price||0); });
    else if(MEDF.sort==="price-desc") rows.sort(function(a,b){ return (b.price||0)-(a.price||0); });
    else if(MEDF.sort==="change") rows.sort(function(a,b){ return (b.change_pct||0)-(a.change_pct||0); });
    else if(!q) rows.sort(function(a,b){ return (b.popularity||0)-(a.popularity||0); });
    /* تلميح بحث فوق القايمة (القسم مش فاضي — بيعرض الأكثر شيوعًا) */
    try{
      var _hint=$("medHint");
      if(!_hint && box && box.parentNode){
        _hint=document.createElement("div"); _hint.id="medHint";
        _hint.style.cssText="font-size:.8rem;opacity:.8;margin:2px 0 8px;font-weight:700";
        box.parentNode.insertBefore(_hint, box);
      }
      if(_hint) _hint.textContent=(window.__isEn&&window.__isEn())
        ? "Type a medicine name or part of it — or pick one of the most common below."
        : "اكتب اسم الدواء أو جزء منه — أو اختار من الأكثر شيوعًا تحت.";
    }catch(e){}
    var cnt=$("medCount"), meta=$("medMeta");
    var _enMed=(window.__isEn&&window.__isEn())?true:false;
    if(cnt) cnt.textContent=_enMed
      ? ((q? fmt(rows.length)+" results" : "Showing "+fmt(Math.min(MEDF.shown,rows.length))+" of "+fmt(rows.length))+" · Catalogue "+fmt((MED_META&&MED_META.count)||total)+" items")
      : ((q? fmt(rows.length)+" نتيجة" : "بتشوف "+fmt(Math.min(MEDF.shown,rows.length))+" من "+fmt(rows.length))+" · الكتالوج "+fmt((MED_META&&MED_META.count)||total)+" صنف");
    /* الهيدر كله من داتا الدولة المختارة: الدولة · المصادر بنسبها · تاريخ الفهرس · أقدم سعر */
    var _COEN={EG:"Egypt",SA:"Saudi Arabia"};
    var _ccName=(window.__isEn&&window.__isEn())?(_COEN[MED_CC||"EG"]||(MED_META&&MED_META.country)||"Egypt"):((MED_META&&MED_META.country_ar)||((MED_CC==="SA")?"السعودية":"مصر"));
    if(meta){
      var _srcs=(MED_META&&MED_META.price_sources)||[];
      var _ENSRC={"eg-drugs":"Community catalogue on GitHub (eg-drugs)","chefaa":"Market price (Chefaa)","press":"Announced cut in a press report, not directly verified by EDA"};
      var _seenS={}, _srcTxt=_srcs.map(function(x){ var _lb=((window.__isEn&&window.__isEn())&&_ENSRC[x.key])||x.label; return _lb+(x.pct<100?(" ("+fmt(x.pct)+((window.__isEn&&window.__isEn())?"%":"٪")+")"):""); }).filter(function(t){ if(_seenS[t]) return false; _seenS[t]=1; return true; }).join(" · ");
      /* ٣ سطور قصيرة بدل سطر متكوّم: الدولة · المصادر (+الفهرس) · أقدم سعر + نسبة التحديث */
      var _l1=(window.__isEn&&window.__isEn()?"Country: ":"الدولة: ")+_ccName;
      var _l2="";
      if(_srcTxt) _l2=(window.__isEn&&window.__isEn()?"Sources: ":"المصادر: ")+_srcTxt;
      if(MED_META&&MED_META.generated_at) _l2+=(_l2?" · ":"")+((window.__isEn&&window.__isEn())?"Index: ":"الفهرس: ")+seenLabel(MED_META.generated_at);
      var _l3="";
      if(MED_META&&MED_META.price_date_min) _l3=(window.__isEn&&window.__isEn())
        ? ("Oldest price: "+seenLabel(MED_META.price_date_min)+" · "+fmt(MED_META.price_date_recent_pct||0)+"% updated within a week")
        : ("أقدم سعر: "+seenLabel(MED_META.price_date_min)+" · "+fmt(MED_META.price_date_recent_pct||0)+"٪ محدّثة خلال أسبوع");
      else _l3=(window.__isEn()?"Price date: not available":"تاريخ السعر: غير متاح");
      meta.innerHTML=[_l1,_l2,_l3].filter(Boolean).map(function(x){
        return '<span style="display:block;line-height:1.55">'+x.replace(/&/g,"&amp;").replace(/</g,"&lt;")+'</span>';
      }).join("");
    }
    box.innerHTML="";
    if(!rows.length){ box.innerHTML='<div class="empty">مفيش نتايج'+(q?' لـ«'+q+'»':"")+' — جرّب كلمة تانية.</div>'; return; }
    if(q && !MED_LINKS && !MED_LINKS_P){
      MED_LINKS_P=fetch(medU("med/eg/medicines-links.json"),{cache:"no-store"}).then(function(r){ return r.ok?r.json():null; })
        .then(function(j){ MED_LINKS=j||{}; MED_LINKS_P=null; renderMed(); }).catch(function(){ MED_LINKS_P=null; });
    }
    try{ medExtraLoad(); }catch(e){}
    var slice=rows.slice(0,MEDF.shown);
    slice.forEach(function(it){ try{ box.appendChild(medCard(it)); }catch(e){} });
    try{
      var _cnt2=$("medCount")||cnt;
      if(_cnt2) _cnt2.textContent=_enMed
        ? ((q? fmt(rows.length)+" results" : "Showing "+fmt(Math.min(MEDF.shown,rows.length))+" of "+fmt(rows.length))+" · Catalogue "+fmt((MED_META&&MED_META.count)||total)+" items")
        : ((q? fmt(rows.length)+" نتيجة" : "بتشوف "+fmt(Math.min(MEDF.shown,rows.length))+" من "+fmt(rows.length))+" · الكتالوج "+fmt((MED_META&&MED_META.count)||total)+" صنف");
    }catch(e){}
    if(rows.length>MEDF.shown){
      var mb=document.createElement("button"); mb.type="button"; mb.className="chip";
      mb.style.cssText="grid-column:1/-1;justify-self:center;margin:8px auto";
      mb.textContent="زوّد ٦٠ ("+fmt(rows.length-MEDF.shown)+" فاضل)";
      mb.onclick=function(){ MEDF.shown+=60; renderMed(); };
      box.appendChild(mb);
    }
    try{ arabizeBody(); }catch(e){}
    /* الأرقام في كروت الأدوية تفضل لاتينية زي ما هي */
    try{ [].forEach.call(box.querySelectorAll(".medprice,.medchg"),function(e){ var rw=e.getAttribute("data-raw"); if(rw) e.textContent=rw; }); }catch(e){}
  }
  function renderMedCountry(){
    var sel=$("medCountry"); if(!sel) return;
    sel._w=false;
    var list=MED_COUNTRIES||[];
    sel.innerHTML="";
    list.forEach(function(c){
      var o=document.createElement("option");
      o.value=c.code;
      var _CO_EN={EG:"Egypt",SA:"Saudi Arabia",AE:"UAE",KW:"Kuwait",QA:"Qatar",BH:"Bahrain",OM:"Oman",JO:"Jordan",IQ:"Iraq",LY:"Libya",SD:"Sudan",YE:"Yemen",SY:"Syria",PS:"Palestine",MA:"Morocco",DZ:"Algeria",TN:"Tunisia",LB:"Lebanon"};
      o.textContent=(((window.__isEn&&window.__isEn())?(_CO_EN[c.code]||c.name_en||c.name_ar||c.code):(c.name_ar||c.code)))+" ("+fmt(c.count)+")";
      if((MED_CC||"EG")===c.code) o.selected=true;
      sel.appendChild(o);
    });
    sel.hidden=list.length<2;
  }
  function medWire(){
    var q=$("medQ"); if(!q||q._wired) return; q._wired=true;
    var t=null;
    var cs=$("medCountry");
    if(cs && !cs._w){ cs._w=true; cs.onchange=function(){ MED_CC=this.value; MED_IDX=null; MED_IDX_P=null; MED_ERR=""; MEDF.shown=60; renderMedChips(); renderMed(); }; }
    q.oninput=function(){
      var v=this.value||"";
      clearTimeout(t); t=setTimeout(function(){ MEDF.q=v; MEDF.shown=60; renderMed(); },350);
    };
  }
  /* ================= شريط «عاجل» ================= */
  var BRK_ITEMS=[], BRK_I=0, BRK_T=null;
  function brkAgeH(iso){ var t=Date.parse(iso||""); if(isNaN(t)) return null; return (Date.now()-t)/3600000; }
  function brkPaint(){
    var bar=$("brkBar"), a=$("brkLink"), tx=$("brkTxt"), tm=$("brkTime");
    if(!bar) return;
    if(!BRK_ITEMS.length){ bar.hidden=true; return; }
    var it=BRK_ITEMS[BRK_I%BRK_ITEMS.length];
    bar.hidden=false;
    if(tx) tx.textContent=it.title||"";
    if(a){ a.href=it.url||"#"; a.target="_blank"; }
    if(tm){ var h=brkAgeH(it.published_at); tm.textContent=(h==null)?"":(h<1?"دلوقتي":("من "+fmt(Math.round(h))+" ساعة")); }
  }
  function loadBreaking(){
    var b=encodeURIComponent(document.documentElement.getAttribute("data-build")||"");
    fetch("breaking.json?v="+b,{cache:"no-store"}).then(function(r){ return r.ok?r.json():null; }).then(function(j){
      var arr=(j&&(j.items||j.breaking))||[];
      var seen={}, out=[];
      arr.forEach(function(x){
        if(!x||!x.title||!x.url) return;
        var h=brkAgeH(x.published_at); if(h==null||h>6||h< -0.5) return;
        var k=norm(x.title).slice(0,80); if(seen[k]) return; seen[k]=1;
        out.push(x);
      });
      out.sort(function(a,b){ return String(b.published_at||"").localeCompare(String(a.published_at||"")); });
      BRK_ITEMS=out.slice(0,6); BRK_I=0; brkPaint();
      if(BRK_ITEMS.length>1 && !BRK_T){ BRK_T=setInterval(function(){ BRK_I=(BRK_I+1)%BRK_ITEMS.length; brkPaint(); },7000); }
    }).catch(function(){ var bar=$("brkBar"); if(bar) bar.hidden=true; });
  }
  loadBreaking();

  /* ================= دول ================= */
  var WD=null, WD_ERR="", WD_DET={}, WDF={only:"all"};
  function wdU(p){ return p+"?v="+encodeURIComponent(BUILD); }
  function wdStatusChip(st){
    var ok=st==="ok", pa=st==="partial";
    var sp=el("span","wdst"+(ok?"":(pa?" partial":" unavailable")));
    sp.textContent=ok?"مكتمل":(pa?"جزئي":"غير متاح");
    return sp;
  }
  function wdNum(v,cur){ return (v==null?"—":fmt(v)+" "+cur); }
  function wdCard(c){
    var card=el("div","card wdcard");
    var top=el("div","wdtop");
    var nm=el("div"); nm.appendChild(el("div","wdname",c.name)); nm.appendChild(el("div","wdcur",c.currency||""));
    top.appendChild(nm);
    var st=c.status||{}; var worst=(st.gold==="unavailable"&&st.fuel==="unavailable")?"unavailable":((st.gold!=="ok"||st.fuel!=="ok")?"partial":"ok");
    top.appendChild(wdStatusChip(worst));
    card.appendChild(top);
    function row(k,v){
      var r=el("div","wdrow"); r.appendChild(el("span","k",k)); r.appendChild(el("span","v",v)); card.appendChild(r);
    }
    row("ذهب عيار ٢١", wdNum(c.gold21,c.currency)+" /جرام"+(c.gold_as_of?(" · "+seenLabel(c.gold_as_of)):""));
    row("بنزين ٩٥", wdNum(c.fuel95,c.currency)+" /لتر"+(c.fuel_date?(" · "+seenLabel(c.fuel_date)):""));
    row("إجازات ٢٠٢٦", c.holidays? (fmt(c.holidays)+" يوم") : "غير متاح");
    var btn=document.createElement("button"); btn.type="button"; btn.className="wdmore"; btn.textContent="التفاصيل والمصادر ↓";
    card.appendChild(btn);
    var det=el("div","wddet"); det.hidden=true; card.appendChild(det);
    btn.onclick=function(){
      if(!det.hidden){ det.hidden=true; btn.textContent="التفاصيل والمصادر ↓"; return; }
      if(WD_DET[c.cc]){ det.innerHTML=WD_DET[c.cc]; det.hidden=false; btn.textContent="اقفل ↑"; return; }
      det.textContent="بيتحمّل…"; det.hidden=false;
      fetch(wdU("countries/"+c.cc+".json"),{cache:"no-store"}).then(function(r){ return r.ok?r.json():null; }).then(function(j){
        var parts=[];
        var g=(j&&j.gold)||{}, fu=(j&&j.fuel)||{}, ho=(j&&j.holidays)||{};
        if(g.karats){ parts.push("<b>الذهب:</b> "+Object.keys(g.karats).map(function(k){return "عيار "+ar(k)+": "+fmt(g.karats[k])+" "+c.currency;}).join(" · ")+(g.source_name?("<br>المصدر: "+g.source_name):"")+(g.note?("<br>"+g.note):"")); }
        if(fu.prices){ parts.push("<b>الوقود:</b> "+Object.keys(fu.prices).map(function(k){return k+": "+fmt(fu.prices[k])+" "+c.currency;}).join(" · ")+(fu.source_name?("<br>المصدر: "+fu.source_name):"")+(fu.note?("<br>"+fu.note):"")); }
        var yrs=(ho.years||{}); var keys=Object.keys(yrs).sort();
        if(keys.length){ var list=[]; keys.forEach(function(y){ (yrs[y]||[]).forEach(function(x){ list.push({y:y,n:x.name,d:x.date||"",s:x.status||""}); }); });
          var up=list.filter(function(x){return x.d && x.d>=new Date().toISOString().slice(0,10);}).slice(0,5);
          parts.push("<b>أقرب إجازات:</b><br>"+ (up.length?up.map(function(x){return x.n+" — "+(x.d?seenLabel(x.d.split("/")[0]):"التاريخ لسه ما اتعنش رسميًا")+(x.s==="pending"?" (مبدئي)":"");}).join("<br>"):"مفيش تواريخ جاية معلنة")+(ho.source_name?("<br>المصدر: "+ho.source_name):""));
        }
        WD_DET[c.cc]=parts.join("<br><br>");
        det.innerHTML=WD_DET[c.cc]||"مفيش تفاصيل.";
        btn.textContent="اقفل ↑";
      }).catch(function(){ det.textContent="مش قادرين نحمّل تفاصيل الدولة دلوقتي."; });
    };
    return card;
  }
  function renderWorld(){
    var box=$("wdBody"); if(!box) return;
    if(WD_ERR){ box.innerHTML='<div class="empty">'+WD_ERR+'</div>'; return; }
    if(!WD){
      box.innerHTML='<div class="empty">بنجهّب بيانات الدول…</div>';
      fetch(wdU("countries/index.json"),{cache:"no-store"}).then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); })
        .then(function(j){ WD=j; renderWorld(); })
        .catch(function(){ WD_ERR="مش قادرين نحمّل بيانات الدول دلوقتي — جرّب تحديث."; renderWorld(); });
      return;
    }
    var list=(WD.countries||[]).slice();
    if(WDF.only==="ok") list=list.filter(function(c){ return c.status&&c.status.gold==="ok"&&c.status.fuel==="ok"; });
    if(WDF.only==="partial") list=list.filter(function(c){ return c.status&&(c.status.gold==="partial"||c.status.fuel!=="ok"||c.status.gold!=="ok"); });
    var cnt=$("wdCount"), meta=$("wdMeta");
    var withGold=(WD.countries||[]).filter(function(c){return c.gold21!=null;}).length;
    var withFuel=(WD.countries||[]).filter(function(c){return c.fuel95!=null;}).length;
    var withHol=(WD.countries||[]).filter(function(c){return c.holidays>0;}).length;
    if(cnt) cnt.textContent=fmt(list.length)+" من "+fmt(WD.total||(WD.countries||[]).length)+" دولة";
    if(meta) meta.textContent="ذهب "+fmt(withGold)+"/"+fmt(WD.total)+" · بنزين "+fmt(withFuel)+"/"+fmt(WD.total)+" · إجازات "+fmt(withHol)+"/"+fmt(WD.total);
    box.innerHTML="";
    list.forEach(function(c){ try{ box.appendChild(wdCard(c)); }catch(e){} });
    try{ arabizeBody(); }catch(e){}
  }
  function worldChips(){
    var host=$("wdChips"); if(!host) return; host.innerHTML="";
    [["all","كل الدول"],["ok","مكتمل"],["partial","فيه نقص"]].forEach(function(o){
      var b=document.createElement("button"); b.type="button";
      b.className="chip"+(WDF.only===o[0]?" active":""); b.textContent=o[1];
      b.onclick=function(){ WDF.only=o[0]; renderWorld(); worldChips(); };
      host.appendChild(b);
    });
  }
  function goTab(name){
    if(name==='fashion') name='clothes';   /* تاب واحد للملابس (data-tab=clothes) — __tabGo بيوجّه للبانل */
    var btn=document.querySelector('.tab[data-tab="'+name+'"]');
    if(btn) btn.click();
  }
  window.goTab=goTab;
  function hashRoute(tries){
    try{ if((location.hash||"")!=="#adhkar") window.__adhkarWant=false; }catch(e){}
    /* كتم قصير: منع الباس التاني اللي بيجي من كتابة التاب للهاش */
    if(window.__routeMute && Date.now()<window.__routeMute) return;
    var h=(location.hash||"").replace("#","");
    /* #islamic المباشر: كارت «القرآن — اختار اللي عايزه» (#islQuranRow) لازم يظهر —
       كان بيفضل مخفي في المسار المباشر (الكليك بس هو اللي كان بيظهره) */
    if(h==="islamic"){
      try{
        var _ib=document.querySelector('.tab[data-tab="islamic"]');
        if(_ib){ _ib.click(); }
        window.__islSel="quran";
        /* كله متزامن — مفيش حلقة مؤقتات (TBT) */
        try{
          var _ms=document.querySelectorAll('#islSecMounts > div');
          for(var _i=0;_i<_ms.length;_i++){ _ms[_i].hidden=true; }
          var row=document.getElementById("islQuranRow"); if(row) row.hidden=false;
          var sr=document.getElementById("islSectionsRow"); if(sr) sr.style.removeProperty("display");
        }catch(e){}
        return;
      }catch(e){}
    }
    if(h==="adhkar"){
      /* مفيش تاب adhkar: القسم جوه panel-islamic — بنفتحه بـopenAdhkar() من adhkar.js
         (هي اللي بتعمل ad-on + __islSel + __islMark) والهاش يفضل #adhkar بـreplaceState
         عشان مايتطلقش hashchange يعيد الرسم ويخفي القسم تاني. */
      var ib=document.querySelector('.tab[data-tab="islamic"]');
      if(ib){
        window.__routeDone=true;
        window.__routeMute=Date.now()+2500;
        window.__adhkarWant=true;
        ib.click();
        try{ history.replaceState(null,"","#adhkar"); }catch(e){}
        /* البانل الإسلامي بيتعاد رسمه بعد التاب (وبيحط __islSel=quran وبيخفي الأذكار).
           فبنعيد الكشف والاختيار لحد ما يثبت — ١٢ محاولة × ٤٠٠ms وبعدها بنسيب. */
        var _tries=0, _iv=setInterval(function(){
          _tries++;
          try{
            if(!window.__adhkarWant || _tries>12){ clearInterval(_iv); return; }
            var m=document.getElementById("islSec-adhkar");
            if(window.AQ_ADH_OPEN) window.AQ_ADH_OPEN();
            if(m){ m.hidden=false; var ms=document.getElementById("islSecMounts");
              if(ms) [].forEach.call(ms.children,function(x){ if(x!==m) x.hidden=true; }); }
            if(window.__islSel!=="adhkar"){ window.__islSel="adhkar"; try{ if(window.__islMark) window.__islMark("adhkar"); }catch(e){} }
            /* #adhkar المباشر لازم يفتح panel-islamic — مش panel-quran (كان بيوصل بارتفاع صفر) */
            /* #adhkar = مسار أول-class: panel-islamic بس ظاهر، وأي بانل تاني يتخفي */
            try{
              var _all=document.querySelectorAll('section[id^="panel-"]');
              for(var _i=0;_i<_all.length;_i++){ if(_all[_i].id!=="panel-islamic") _all[_i].hidden=true; }
              var _pi=document.getElementById("panel-islamic"); if(_pi){ _pi.hidden=false; }
              var _lib=document.getElementById("adhkarLib");
              if(_lib && _lib.getBoundingClientRect().height===0 && window.AQ_ADH_OPEN) window.AQ_ADH_OPEN();
              if(window.__islSel!=="adhkar"){ window.__islSel="adhkar"; if(window.__islMark) window.__islMark("adhkar"); }
            }catch(e){}
            if(location.hash!=="#adhkar") history.replaceState(null,"","#adhkar");
          }catch(e){}
          if(_tries>=12) clearInterval(_iv);
        },400);
        return;
      }
    }
    if(!h) return;
    /* لينك مباشر للملابس: #clothes أو #fashion لازم يفعّل panel-fashion (كان بيسيب panel-apts ظاهر) */
    if(h==="clothes"||h==="fashion"){
      var pf=document.getElementById("panel-fashion");
      if(pf){
        window.__routeDone=true;
        var tb=document.querySelector('.tab[data-tab="clothes"]')||document.querySelector('.tab[data-tab="fashion"]');
        if(tb){ tb.click(); }
        setTimeout(function(){
          try{
            var p2=document.getElementById("panel-fashion");
            if(p2) p2.hidden=false;
            ["apts","offers","jobs"].forEach(function(k){ var o=document.getElementById("panel-"+k); if(o) o.hidden=true; });
            document.documentElement.removeAttribute("data-home"); document.body.classList.remove("wallmode");
            try{ if(window.__ccEnsure) window.__ccEnsure(); }catch(e){}
            if(location.hash!=="#clothes") history.replaceState(null,"","#clothes");
          }catch(e){}
        },120);
        return;
      }
    }
    tries=tries||0;
    if(document.querySelector('.tab[data-tab="'+h+'"]')){ window.__routeDone=true; goTab(h); return; }
    /* تاب بيتبني من سكربت خارجي (tv/quran/adhkar): نستنى لحد ١٢ ثانية قبل ما نستسلم */
    if(tries<24) setTimeout(function(){ hashRoute(tries+1); },500);
    else window.__routeDone=true;
  }
  if(location.hash) setTimeout(function(){ hashRoute(0); },300);
  window.addEventListener("hashchange",function(){
    var h=location.hash.replace("#","").split("?")[0];
    if(!h) return;
    /* #adhkar مفيش له تاب — لازم يعدي على hashRoute وإلا بيفضل على البانل القديم */
    /* المفاتيح اللي مالهاش تاب مباشر أو ليها اسم بديل: كلها تعدي على hashRoute */
    if(h==="adhkar"||h==="clothes"||h==="fashion"){ try{ window.__routeMute=0; hashRoute(0); }catch(e){} return; }
    goTab(h);
  });
  window.__tabGo=function(t){
    if(!t) return;
    {
      state.tab=t.getAttribute("data-tab");
      if(state.tab==="clothes") state.tab="fashion";   /* توحيد بانل الملابس */
      try{ document.body.classList.remove("wallmode"); document.documentElement.removeAttribute("data-home"); var _sw=document.getElementById("swall"); if(_sw){ _sw.hidden=true; _sw.style.display="none"; } }catch(e){}
      document.querySelectorAll(".tab").forEach(function(x){x.classList.toggle("active",x===t);});
      document.querySelectorAll('section[id^="panel-"]').forEach(function(pn){ pn.hidden = (pn.id !== "panel-"+state.tab); });
      try{ window.scrollTo(0,0); }catch(e){}
      if(state.tab==="jobs"){ renderTypeChips(); renderRoleChips(); renderJobs(); }
      if(state.tab==="offers"){ renderBranches(); renderCmpBox(); var stb=$("storesToggle"); if(stb&&!stb._wired){ stb._wired=true; stb.onclick=toggleStoresPage; } ensureOffers().then(function(){ renderStores(); renderCatChips(); renderOffers(); }); }
      if(state.tab==="news"){ renderNews(); }
      if(state.tab==="cmp"){ try{ (window.skelInto||function(){})(document.getElementById("cmpBody")); }catch(e){} loadCross().then(function(){ renderCmp(); }); }
      if(state.tab==="apts"){ renderApts(); }
      if(state.tab==="fx"){ renderFx(); }
      if(state.tab==="world"){ worldChips(); renderWorld(); }
      if(state.tab==="med"){ medWire(); renderMedCountry(); renderMed(); }
      try{ document.body.classList.toggle("aq-isl-open", state.tab==="islamic"); }catch(e){}
      try{ document.body.classList.toggle("aq-quran-open", state.tab==="quran"); }catch(e){}
      if(state.tab==="gold"){ renderGold(); }
      if(state.tab==="jewel"){ renderJewel(state.jewelCat||"all"); }
      if(state.tab==="clothes"||state.tab==="fashion"){
        try{ if(window.__lazyLoad) window.__lazyLoad("clothes"); }catch(e){}   /* clothes-catalog.js (فيد الـ32 ملف) */
        renderClothes(state.gender||"all");
        /* السكربت بيتحمّل defer: الفيد مش جاهز في أول لحظة — نعيد المحاولة لحد ما يرسم */
        [400,1200,2600,4500].forEach(function(ms){
          setTimeout(function(){
            try{
              if(state.tab!=="fashion"&&state.tab!=="clothes") return;
              var cc=document.getElementById("ccBody");
              if(cc && cc.children.length) return;           /* الفيد رسم خلاص */
              if(window.__lazyLoad) window.__lazyLoad("clothes");
              if(typeof window.__ccEnsure==="function"){ window.__ccEnsure(); return; }
              if(typeof window.__ccLoad==="function"){ window.__ccLoad(); return; }   /* فيد الكتالوج */
              renderClothes(state.gender||"all");
            }catch(e){}
          }, ms);
        });
      }
      if(state.tab==="shoes"){ try{ (window.skelInto||function(){})(document.getElementById("shoesBody")); }catch(e){} renderShoes(state.gender||"all"); }
      if(state.tab==="housing"){ renderHousing(state.housingMode||"auto"); }
      if(state.tab==="govjobs"){ renderGovJobs(state.govMode||"all"); }
      if(state.tab==="initiatives"){ renderInitiatives(); }
      if(state.tab==="health"){ renderHealth(); }
      if(state.tab==="govsvc"){ renderGovSvc(); }
      if(state.tab==="courses"){ renderCourses("free"); }
      if(state.tab==="used"){ var uq0=($("qused")||{}).value||""; if(uq0.trim()) searchUsed(); else loadUsedStatic(); }
      addClearButtons();
      addRefreshButtons();
      updateTabCounts(); setTimeout(updateTabCounts,1200);
    };
  };
  /* ربط التابات الموجودة، وأي تاب بيتعمل بعد كده (زي التلفزيون) يشتغل بالتفويض */
  document.querySelectorAll(".tab").forEach(function(t){ t.__wired=1; t.onclick=function(){ window.__tabGo(t); }; });
  document.addEventListener("click",function(ev){
    var t=ev.target&&ev.target.closest?ev.target.closest(".tab[data-tab]"):null;
    if(!t||t.__wired) return;
    t.__wired=1; window.__tabGo(t);
  },true);
  if($("goalBtn")) $("goalBtn").onclick=function(){ var g=document.querySelector(".goalbox"); var open=g.classList.toggle("open"); this.textContent=open?"اقفل":"إيه ده؟"; };
  $("sort").onchange=function(){state.sort=this.value; renderApts();};
  $("pf").onchange=function(){state.priceBand=this.value; renderApts();};
  try{ fetch("gov-services.json?v="+encodeURIComponent(BUILD),{cache:"no-store"}).then(function(r){return r.json();}).then(function(j){ state.govsvc=(j&&j.items)?j.items:(j||[]); var gn=$("n-govsvc"); if(gn) gn.textContent="("+fmt(state.govsvc.length)+")"; }).catch(function(){}); }catch(e){}
    /* (اتشال من أول تحميل — بيتحمّل لما التاب يتفتح) */
    /* (اتشال من أول تحميل — بيتحمّل لما التاب يتفتح) */
  loadCart(); renderCartBtn();
  loadHist().then(function(){ if(isCartOpen()) renderCartPanel(); });
  loadFx().then(function(){ renderStores(); renderCatChips(); renderOffers(); if(CROSS) renderCmp(); });
  loadPriceChanges();
  window.__loadI18n=function(){
    if(window.__i18nP) return window.__i18nP;
    window.__i18nP=fetch("i18n.json?v="+encodeURIComponent(BUILD),{cache:"no-store"}).then(function(r){return r.ok?r.json():null;})
      .then(function(j){ if(j){ I18N=j; try{ buildLit(); }catch(e){} try{ LANG=localStorage.getItem("aq_lang")||"ar"; }catch(e){} applyLangStrings(); } return j; }).catch(function(){ return null; });
    return window.__i18nP;
  };
  try{ window.__loadI18n(); }catch(e){}
  /* تحميل بارد: طبّق اللغة المحفوظة فورًا وبعد أول رسم كمان */
  try{
    if((localStorage.getItem("aq_lang")||"ar")==="en"){
      var _applyEn=function(){ try{ LANG="en"; applyLangStrings(); translateUiBits(); toLatinDigits(); if(window.__translateOptions) window.__translateOptions(document); }catch(e){} };
      if(document.readyState==="loading"){ document.addEventListener("DOMContentLoaded",_applyEn); }
      setTimeout(_applyEn,150); setTimeout(_applyEn,900); setTimeout(_applyEn,2200);
    }
  }catch(e){}
  var lb=document.getElementById("langBtn");
  if(lb) lb.onclick=function(){ var me=this; window.__loadI18n().then(function(){ setLang(LANG==="en"?"ar":"en"); setTimeout(function(){ try{ if(window.__setLang) window.__setLang(LANG); }catch(e){} },40); }); };
  renderResults();
  primeCounts();
  loadLinkAudit();
  addClearButtons();
  if(applyHash()){ var ht=location.hash.replace("#","").split("?")[0]; if(ht) setTimeout(function(){ goTab(ht); },300); }
  ($("cartBtn")||$("cartBtn2")).onclick=openCart;
  (function(){
    var c2=$("cartBtn2"); if(c2) c2.onclick=openCart;
    var ra=$("refreshAll"); if(ra) ra.onclick=function(){ LAST_LOAD_AT=Date.now(); doRefresh(false); };
    (function(){ var cc=$("cartCount2"), c1=$("cartCount");
      function sync(){ if(c1&&cc) cc.textContent=c1.textContent; }
      setInterval(sync,800); sync(); })();
  })();
  $("cartClose").onclick=closeCart;
  $("cartScrim").onclick=closeCart;
  document.addEventListener("keydown",function(e){ if(e.key==="Escape" && isCartOpen()) closeCart(); });
  $("goSearch").onclick=function(){ state.qo=$("qo").value; renderOffers(); };
  function goOffersSearch(v){
    $("qg").value=v; $("qo").value=v; state.qo=v; state.store="all"; state.cat="all";
    var tabBtn=document.querySelector('.tab[data-tab="offers"]');
    if(tabBtn) tabBtn.click();
    ensureOffers().then(function(){ renderStores(); renderCatChips(); renderOffers(); });
  }
  if($("goSearchG")) $("goSearchG").onclick=function(){ goOffersSearch($("qg").value); };
  if($("qg")) $("qg").addEventListener("keydown",function(e){ if(e.key==="Enter"){ e.preventDefault(); goOffersSearch(this.value); } });
  if($("qo")) $("qo").addEventListener("keydown",function(e){ if(e.key==="Enter"){ e.preventDefault(); state.qo=this.value; renderOffers(); } });
  $("pmf").onchange=function(){state.ppmBand=this.value; renderApts();};
  var qi=$("q");
  var qt=null;
  qi.oninput=function(){clearTimeout(qt); var v=this.value; qt=setTimeout(function(){state.q=v; renderApts();},180);};
  var qo=$("qo");
  var qot=null, lastLoggedQ="";
  qo.oninput=function(){clearTimeout(qot); var v=this.value; qot=setTimeout(function(){
    state.qo=v;
    try{ state.offAll = norm(v).length ? true : false; }catch(e){}
    var nv=norm(v);
    if(nv.length>=2 && nv!==lastLoggedQ){ lastLoggedQ=nv; fileRequest("search", v.trim(), "offers"); }

    renderOffers();
  },160);};
  var os=$("osort"); if(os){ os.onchange=function(){state.osort=this.value; renderOffers();}; }
  ["initiatives","health","govjobs","courses","housing","govsvc","used"].forEach(function(t){
    var sel2=document.getElementById(t+"Sort"); if(!sel2) return;
    try{ var v2=localStorage.getItem("aq_sort_"+t); if(v2){ sel2.value=v2; } }catch(e){}
    sel2.onchange=function(){
      try{ localStorage.setItem("aq_sort_"+t,this.value); }catch(e){}
      if(t==="initiatives") renderInitiatives();
      else if(t==="health") renderHealth();
      else if(t==="govjobs") renderGovJobs();
      else if(t==="courses") renderCourses();
      else if(t==="housing") renderHousing();
      else if(t==="govsvc") renderGovSvc();
      else if(t==="used"){ var uq=($("qused")||{}).value||""; if(uq.trim()) searchUsed(); else loadUsedStatic(); }
    };
  });
  var ssort=$("shoesSort");
  if(ssort){
    try{ var ssv=localStorage.getItem("aq_sort_shoes"); if(ssv){ ssort.value=ssv; } }catch(e){}
    ssort.onchange=function(){ try{ localStorage.setItem("aq_sort_shoes",this.value); }catch(e){} renderShoes(state.gender||"all"); };
  }
  var ifb=$("initFiltersBtn"), ichipsEl=$("initChips");
  if(ifb && ichipsEl && !ifb.onclick){ ifb.onclick=function(){ var open=getComputedStyle(ichipsEl).display!=="none"; ichipsEl.style.display=open?"none":"flex"; ifb.setAttribute("aria-expanded",open?"false":"true"); ifb.textContent=open?"الفلاتر ▾":"الفلاتر ▴"; }; }
  var hfb=$("healthFiltersBtn"), hchipsEl=$("healthChips");
  if(hfb && hchipsEl && !hfb.onclick){ hfb.onclick=function(){ var open=getComputedStyle(hchipsEl).display!=="none"; hchipsEl.style.display=open?"none":"flex"; hfb.setAttribute("aria-expanded",open?"false":"true"); hfb.textContent=open?"الفلاتر ▾":"الفلاتر ▴"; }; }
  var nfb=$("newsFiltersBtn"), nchipsEl=$("newsChips");
  if(nfb && nchipsEl && !nfb.onclick){ nfb.onclick=function(){ var open=getComputedStyle(nchipsEl).display!=="none"; nchipsEl.style.display=open?"none":"flex"; nfb.setAttribute("aria-expanded",open?"false":"true"); nfb.textContent=open?"الفلاتر ▾":"الفلاتر ▴"; }; }
  var nq=$("newsQ");
  if(nq){ var nqt=null; nq.addEventListener("input",function(){ var v=this.value; clearTimeout(nqt); nqt=setTimeout(function(){ NF.q=v; NF.shown=30; renderNews(); },180); }); }
  var nsort=$("newsSort");
  if(nsort){
    try{ var nsv=localStorage.getItem("aq_sort_news"); if(nsv){ nsort.value=nsv; } }catch(e){}
    nsort.onchange=function(){ try{ localStorage.setItem("aq_sort_news",this.value); }catch(e){} renderNews(); };
  }
  var csort=$("clothesSort");
  if(csort){
    try{ var csv=localStorage.getItem("aq_sort_clothes"); if(csv){ csort.value=csv; state.clothSort=csv; } }catch(e){}
    csort.onchange=function(){ state.clothSort=this.value; try{ localStorage.setItem("aq_sort_clothes",this.value); }catch(e){} state.clothesShown=60; renderClothes(state.gender||"all"); };
  }
  var gj=$("goJobs"); if(gj){ gj.onclick=function(){ state.qj=$("qj").value; renderJobs(); }; }
  var qjEl=$("qj"); if(qjEl){ qjEl.onkeydown=function(e){ if(e.key==="Enter"){ state.qj=this.value; renderJobs(); } }; qjEl.oninput=function(){ state.qj=this.value; renderJobs(); }; }
  function applyTheme(t){
    try{ localStorage.setItem("aq_theme",t); }catch(e){}
    var d=t==="dark"||(t==="auto"&&window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches);
    if(d) document.documentElement.setAttribute("data-theme","dark"); else document.documentElement.removeAttribute("data-theme");
    var b=$("themeBtn"); if(b){ var isDark=(document.documentElement.getAttribute("data-theme")==="dark"); b.textContent = isDark ? "☀ نهاري" : "☾ ليلي"; }
  }
  (function(){ var b=$("themeBtn"); if(!b) return;
    b.onclick=function(){ var cur=localStorage.getItem("aq_theme")||"auto";
      var next=cur==="auto"?"dark":(cur==="dark"?"light":"auto");
      applyTheme(next); toast(next==="auto"?"تلقائي":(next==="dark"?"الوضع الليلي":"الوضع النهاري")); };
    applyTheme(localStorage.getItem("aq_theme")||"auto");
  })();
  var gu=$("goUsed"); if(gu){ gu.onclick=searchUsed; }
  try{ var _qu=$("qused"); if(_qu){ _qu.addEventListener("keydown",function(e){ if(e.key==="Enter"){ e.preventDefault(); searchUsed(); } }); } }catch(e){}
  var lr=$("liveRefresh"); if(lr){ lr.onclick=doLiveRefresh; }
  var gc=$("goCmp"); if(gc){ gc.onclick=function(){ state.cmpQ=$("qcmp").value; state.cmpShown=12; renderCmp(); }; }
  var qc=$("qcmp"); if(qc){ qc.onkeydown=function(e){ if(e.key==="Enter"){ state.cmpQ=this.value; renderCmp(); } }; qc.oninput=function(){ state.cmpQ=this.value; renderCmp(); }; }
  function doRefresh(all){
    var sc=currentScope();
    var ks=all ? "all" : sc.scope;
    var p=load({});
    var q=state.tab==="offers"? state.qo : (state.tab==="apts"? state.q : "");
    var req=fileRequest(all?"all":sc.kind, q, ks);
    Promise.all([p,req,sbFresh(),sbOffersMeta()]).then(function(res){
      var filed=res[1]&&res[1].ok, fresh=res[2];
      showReq(res[1], (state.tab==="jobs"?"وظايف":(state.tab==="offers"?"عروض التسوق":"شقق")), all?"كل الأقسام":sc.scope);
      localStorage.setItem(LS_LASTCHECK, new Date().toISOString());
      var el2=$("checked");
      if(el2){
        var t=clockNow();
        el2.textContent = filed
          ? ("طلبك اتسجل ("+(res[1]&&res[1].id?("#"+res[1].id):ks)+") — آخر تحديث: "+"\u2066"+t+"\u2069")
          : ((window.__isEn()?"Updated · ":"تم التحديث · ")+"\u2066"+t+"\u2069");
        if(fresh>0) el2.textContent += " · جديد: "+fmt(fresh);
      }
      toast(filed ? "طلبك اتسجل — النتايج بتيجي خلال دقايق" : "الطلب فشل — شوف الرسالة فوق");
    });
  }
  // --- auto refresh: 10 min while open, and on focus/visibility after 60s ---
  var LAST_LOAD_AT=Date.now(), REFRESHING=false;
  function busy(){
    var a=document.activeElement;
    if(a && (a.tagName==="INPUT"||a.tagName==="SELECT"||a.tagName==="TEXTAREA")) return true;
    var lb=document.getElementById("lightbox")||document.querySelector(".lb");
    if(lb && lb.offsetParent!==null) return true;
    return false;
  }
  function softRefresh(reason){
    if(REFRESHING||busy()) return;
    if(Date.now()-LAST_LOAD_AT < 60000 && reason!=="timer") return;
    REFRESHING=true;
    var y=window.scrollY;
    load({silent:true}).then(function(){ window.scrollTo(0,y); LAST_LOAD_AT=Date.now(); REFRESHING=false; })
      .catch(function(){ REFRESHING=false; });
  }
  setInterval(function(){ softRefresh("timer"); }, 600000);
  document.addEventListener("visibilitychange",function(){ if(!document.hidden) softRefresh("visible"); });
  window.addEventListener("focus",function(){ softRefresh("focus"); });
  var __rf=$("refresh")||$("refreshAll");
  if(__rf) __rf.onclick=function(){ LAST_LOAD_AT=Date.now(); doRefresh(false); };
  var __old_refresh=function(){
    var p=load({});
    var req=sbFileRequest();
    Promise.all([p,req,sbFresh(),sbOffersMeta()]).then(function(res){
      var filed=res[1], fresh=res[2], meta=res[3];
      localStorage.setItem(LS_LASTCHECK, new Date().toISOString());
      var el2=$("checked");
      if(el2){
        var t=clockNow();
        el2.textContent=(window.__isEn()?"Updated · ":"تم التحديث · ")+"⁦"+t+"⁩"+(filed?(window.__isEn()?" · search request logged":" · طلب بحث اتسجل"):"")+(fresh>0?((window.__isEn()?" · new: ":" · جديد: ")+fmt(fresh)):"");
      }
    });
  };
  if($("copyList")) $("copyList").onclick=function(){
    var txt="المناطق المضافة: "+(lsGet(LS_AREAS).join(" · ")||"مفيش")+"\n"+"الوظايف المضافة: "+(lsGet(LS_ROLES).join(" · ")||"مفيش");
    if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(txt).then(function(){toast("اتنسخت — ابعتها لإنستنكت");},function(){window.prompt("انسخ النص ده:",txt);}); }
    else { window.prompt("انسخ النص ده:",txt); }
  };

  try{ document.documentElement.setAttribute("data-build",BUILD); }catch(e){}
  { var _bd=$("build"); if(_bd){ _bd.setAttribute("dir","ltr"); _bd.style.direction="ltr"; _bd.style.unicodeBidi="isolate"; _bd.textContent="build "+BUILD; _bd.title="رقم البناء"; } }
  state.data={apartments:[],jobs:[],stores:[]};
  state.jobsState="loading";   /* loading | ok | err — عشان نفرّق «لسه بيحمّل» عن «مفيش وظايف» */
  renderChips(); renderAptFieldChips(); renderApts(); renderTypeChips(); renderRoleChips(); renderJobs(); renderStores(); renderCatChips(); renderOffers();
  load({initial:true,silent:true});
  (function(){
    var b=document.getElementById("introBtn"), a=document.getElementById("introAudio");
    if(!b||!a) return;
    a.style.display="block";
    var _aerr=0;
    a.onerror=function(){ b.disabled=false; b.style.opacity="1"; b.textContent="استمع للتعريف"; a.style.display="none"; if(_aerr++<2){ setTimeout(function(){ try{ a.style.display="block"; a.load(); }catch(e){} },900); } };
    b.onclick=function(){
      a.style.display="block";
      try{ if(!a.currentSrc || a.networkState===3 || a.readyState===0){ a.load(); } }catch(e){}
      if(a.paused){
        Array.prototype.forEach.call(document.querySelectorAll("audio,video"),function(m){ if(m!==a){ try{m.pause();}catch(e){} } });
        if(window.AQ_AUDIO_STOP_ALL) window.AQ_AUDIO_STOP_ALL(a);
        var pr = a.play();
        if(pr&&pr.catch) pr.catch(function(){ a.setAttribute("controls","controls"); a.style.display="block"; });
        b.textContent="إيقاف التعريف";
      } else { a.pause(); b.textContent="استمع للتعريف"; }
    };
    a.onplay=function(){ b.textContent="إيقاف التعريف"; };
    a.onended=function(){ b.textContent="استمع للتعريف"; };
    a.onpause=function(){ b.textContent="استمع للتعريف"; };
  })();
  (function(){
    var btn=document.getElementById("allFiltersBtn"), back=document.getElementById("fsheetBack"), host=document.getElementById("aptFields");
    if(!btn||!host) return;
    var bar=document.createElement("div"); bar.id="fsheetBar";
    var clr=document.createElement("button"); clr.type="button"; clr.textContent="مسح الكل";
    clr.style.cssText="flex:1;border:1px solid var(--line);background:var(--card);color:var(--ink);font-family:inherit;font-weight:800;padding:11px;border-radius:12px";
    clr.onclick=function(){ APTF.deal="all";APTF.ptype="all";APTF.kind="all";APTF.finish="all";APTF.floor="all";APTF.payment="all";APTF.rooms="all";APTF.status="all";APTF.down="all"; state.selectedAreas=[]; document.body.classList.remove("fsheet"); renderApts(); };
    var ok=document.createElement("button"); ok.type="button"; ok.textContent="تطبيق";
    ok.style.cssText="flex:1;border:0;background:var(--brand);color:#fff;font-family:inherit;font-weight:900;padding:11px;border-radius:12px";
    ok.onclick=function(){ document.body.classList.remove("fsheet"); renderApts(); };
    bar.appendChild(clr); bar.appendChild(ok); document.body.appendChild(bar);
    btn.onclick=function(){ var n=host.querySelectorAll(".fgroup").length; btn.textContent="كل الفلاتر ("+fmt(n)+")"; document.body.classList.add("fsheet"); };
    if(back) back.onclick=function(){ document.body.classList.remove("fsheet"); };
  })();
  function wireUsedSort(){
    var sel=$("usedSort"); if(!sel||sel._wired) return; sel._wired=1;
    try{ sel.value=localStorage.getItem("aq_sort_used")||"default"; }catch(e){}
    sel.onchange=function(){
      try{ localStorage.setItem("aq_sort_used",this.value); }catch(e){}
      try{ if(typeof loadUsedStatic==="function") loadUsedStatic(); }catch(e){}
    };
  }
  wireUsedSort();
  loadRemote(); loadAptGal(); loadOffersMeta();
  setInterval(function(){load({silent:true});}, 12*60*60*1000);
  setInterval(tickRel, 60*1000); /* تحديث تلقائي مرتين في اليوم */
  setInterval(function(){ try{ addRefreshButtons(); }catch(e){} }, 2000);
(function(){
  var imgs=[], idx=0, box=null, big=null, cnt=null, pv=null, nx=null, lastFocus=null;
  function build(){
    if(box) return;
    box=document.createElement("div"); box.className="lb"; box.setAttribute("role","dialog"); box.setAttribute("aria-modal","true"); box.setAttribute("aria-label","عرض الصورة");
    big=document.createElement("img"); big.alt=""; big.decoding="async";
    var x=document.createElement("button"); x.className="lbx"; x.type="button"; x.setAttribute("aria-label","قفل الصورة"); x.textContent="✕";
    pv=document.createElement("button"); pv.className="lbnav prev"; pv.type="button"; pv.setAttribute("aria-label","الصورة اللي قبل"); pv.textContent="›";
    nx=document.createElement("button"); nx.className="lbnav next"; nx.type="button"; nx.setAttribute("aria-label","الصورة اللي بعد"); nx.textContent="‹";
    cnt=document.createElement("div"); cnt.className="lbcnt";
    box.appendChild(big); box.appendChild(x); box.appendChild(pv); box.appendChild(nx); box.appendChild(cnt);
    document.body.appendChild(box);
    x.onclick=function(e){ e.stopPropagation(); close(); };
    box.addEventListener("click",function(e){ if(e.target===box||e.target===big&&false) close(); });
    box.addEventListener("click",function(e){ if(e.target===box) close(); });
    pv.onclick=function(e){ e.stopPropagation(); go(-1); };
    nx.onclick=function(e){ e.stopPropagation(); go(1); };
    document.addEventListener("keydown",function(e){
      if(!box.classList.contains("open")) return;
      if(e.key==="Escape"){ e.preventDefault(); close(); }
      else if(e.key==="ArrowRight"){ go(-1); }
      else if(e.key==="ArrowLeft"){ go(1); }
    });
    var sx=0;
    box.addEventListener("touchstart",function(e){ sx=e.touches[0].clientX; },{passive:true});
    box.addEventListener("touchend",function(e){ var dx=e.changedTouches[0].clientX-sx; if(Math.abs(dx)>45){ go(dx>0?-1:1); } },{passive:true});
  }
  function paint(){
    var im=imgs[idx]; if(!im) return;
    big.src=im.getAttribute("data-full")||im.currentSrc||im.src; big.alt=im.alt||"";
    var many=imgs.length>1;
    pv.hidden=!many; nx.hidden=!many; cnt.hidden=!many;
    cnt.textContent=fmt(idx+1)+" من "+fmt(imgs.length);
  }
  function go(d){
    if(imgs.length<2) return;
    idx=(idx+d+imgs.length)%imgs.length; paint();
  }
  function open(im){
    build(); lastFocus=document.activeElement;
    var gal=im.closest(".gal");
    if(gal){ Array.prototype.forEach.call(gal.querySelectorAll("img[data-src]"),function(x){ if(!x.getAttribute("src")) x.setAttribute("src",x.getAttribute("data-src")); }); }
    imgs=gal?Array.from(gal.querySelectorAll("img")):[im];
    idx=Math.max(0,imgs.indexOf(im));
    paint();
    document.body.classList.add("lblock");
    box.classList.add("open");
    if(document.activeElement&&document.activeElement.blur) document.activeElement.blur();
  }
  function close(){
    if(!box) return;
    box.classList.remove("open");
    document.body.classList.remove("lblock");
    big.removeAttribute("src");
    if(lastFocus&&lastFocus.focus) try{ lastFocus.focus(); }catch(e){}
  }
  document.addEventListener("click",function(e){
    var t=e.target;
    if(!t||t.tagName!=="IMG") return;
    if(t.closest(".lb")||t.closest(".savatar")) return;
    if(t.closest(".othumb") && !t.closest(".gal") && !t.closest(".resgal")) return;
    if(t.naturalWidth && t.naturalWidth<120 && !t.closest(".gal") && !t.closest(".othumb") && !t.closest("article.card")) return;
    e.preventDefault(); e.stopPropagation();
    open(t);
  },true);
  window.__lb={open:open,close:close,count:function(){return imgs.length;}};
})();

/* ===================== FXAPT — new filter experience (real estate tab) ===================== */
var FXAPT=(function(){
  var STORE="aq_apt_flt_v1";
  var built=false, price=null, size=null, D={pMin:0,pMax:0,sMin:0,sMax:0,ppmMed:null}, lastSave="", dragging=false, userTouched=false, savedSnap=null;

  function rows(){ return (state.data&&state.data.apartments)||[]; }
  function nz(v){ return (v===null||v===undefined||v===""||isNaN(v))?null:Number(v); }
  function money(v){
    if(v===null||v===undefined) return "—";
    var n=Number(v);
    if(n>=1000000) return fmt(Math.round(n/100000)/10)+" مليون";
    if(n>=1000) return fmt(Math.round(n/1000))+" ألف";
    return fmt(Math.round(n));
  }
  function moneyExact(v){ return fmt(Math.round(v))+" ج.م"; }
  function areaTxt(v){ return fmt(Math.round(v))+" م²"; }

  /* ---------- smart chips (data-driven) ---------- */
  var SMART=[
    {k:"photos", label:"بالصور", test:function(r){ var n=r.image_count; if(n===null||n===undefined) n=(r.imgs&&r.imgs.length)||0; return n>=1; }},   /* «بالصور» = ليها صورة واحدة على الأقل */
    {k:"lowppm", label:"أقل من سعر المتر", test:function(r){ var v=nz(r.ppm); return v!==null && D.ppmMed!==null && v<=D.ppmMed; }},
    {k:"furn",   label:"مفروش", test:function(r){ return /مفروش/.test(norm(r.desc||"")); }},
    {k:"ground", label:"دور أرضي", test:function(r){ var f=norm(r.floor); return !!f && (f.indexOf("ارضي")>=0 || f==="0" || f==="صفر"); }},
    {k:"ready",  label:"جاهز للسكن", test:function(r){ var f=norm(r.finish); return f==="جاهز"||f==="تشطيب كامل"||f==="finished"; }},
    {k:"cash",   label:"كاش", test:function(r){ return norm(r.payment)==="كاش"; }},
    {k:"new7",   label:"آخر ٧ أيام", test:function(r){ var t=r.posted_at?Date.parse(r.posted_at):NaN; return !isNaN(t) && (Date.now()-t)<=7*864e5; }}
  ];
  function smartOn(k){ return !!(state.smart&&state.smart[k]); }
  function anySmart(){ return !!(state.smart&&Object.keys(state.smart).some(function(k){ return state.smart[k]; })); }
  function passSmart(r){
    for(var i=0;i<SMART.length;i++){ var s=SMART[i]; if(smartOn(s.k) && !s.test(r)) return false; }
    return true;
  }
  function smartCount(k){ var n=0, t=null; SMART.forEach(function(s){ if(s.k===k) t=s; }); if(!t) return 0; rows().forEach(function(r){ if(t.test(r)) n++; }); return n; }

  /* ---------- filter state helpers ---------- */
  function anyPrice(){ return state.prMin!=null||state.prMax!=null; }
  function anySize(){ return state.szMin!=null||state.szMax!=null; }
  function aptActive(){
    var any=APT_FKEYS.some(function(k){ return APTF[k]!=="all"; });
    return !!(state.selectedAreas.length||state.subAreas.length||anyPrice()||anySize()||anySmart()||any||(state.q&&state.q.trim()));
  }
  function snap(){
    return {a:(state.selectedAreas||[]).slice(), sb:(state.subAreas||[]).slice(),
            f:JSON.parse(JSON.stringify(APTF)), pr:[state.prMin==null?null:state.prMin, state.prMax==null?null:state.prMax],
            sz:[state.szMin==null?null:state.szMin, state.szMax==null?null:state.szMax],
            sm:JSON.parse(JSON.stringify(state.smart||{})), q:state.q||"", s:state.sort||"price-asc"};
  }
  function applySnap(o){
    if(!o) return;
    state.selectedAreas=(o.a||[]).slice(); state.subAreas=(o.sb||[]).slice();
    APT_FKEYS.forEach(function(k){ APTF[k]=(o.f&&o.f[k])||"all"; });
    state.prMin=(o.pr&&o.pr[0]!=null)?Number(o.pr[0]):null; state.prMax=(o.pr&&o.pr[1]!=null)?Number(o.pr[1]):null;
    state.szMin=(o.sz&&o.sz[0]!=null)?Number(o.sz[0]):null; state.szMax=(o.sz&&o.sz[1]!=null)?Number(o.sz[1]):null;
    state.smart={}; SMART.forEach(function(s){ if(o.sm&&o.sm[s.k]) state.smart[s.k]=true; });
    state.q=o.q||""; var qq=$("q"); if(qq) qq.value=state.q;
    if(o.s){ state.sort=o.s; var s1=$("aptSort"); if(s1) s1.value=o.s; var s2=$("sort"); if(s2) s2.value=o.s; }
  }
  function clearAll(){
    state.selectedAreas=[]; state.subAreas=[]; state.fRooms=[]; state.fFinish=[]; state.fDeal=[];
    APT_FKEYS.forEach(function(k){ APTF[k]="all"; });
    state.prMin=null; state.prMax=null; state.szMin=null; state.szMax=null;
    state.smart={}; state.q=""; state.priceBand="all"; state.ppmBand="all";
    state.cat="all"; state.store="all"; state.discMin=0; state.sinceDays=0; state.aptShown=24;
    try{ if(typeof renderCatChips==="function") renderCatChips(); }catch(e){}
    var qq=$("q"); if(qq) qq.value=""; var pm=$("pmf"); if(pm) pm.value="all"; var pf=$("pf"); if(pf) pf.value="all";
    paintSliders(); renderApts();
  }

  /* ---------- dual range widget ---------- */
  function mkDual(cfg){
    var root=el("div","fxdual");
    var track=el("div","fxtrack"), fill=el("div","fxfill"); track.appendChild(fill);
    var i1=document.createElement("input"), i2=document.createElement("input");
    i1.type="range"; i2.type="range"; i1.min=0; i2.min=0; i1.max=1000; i2.max=1000; i1.step=1; i2.step=1;
    i1.className="fxr1"; i2.className="fxr2";
    i1.setAttribute("aria-label",(cfg.label||"")+" من"); i2.setAttribute("aria-label",(cfg.label||"")+" إلى");
    root.appendChild(track); root.appendChild(i1); root.appendChild(i2);
    function posVal(p){ return cfg.fromPos(p); }
    function valPos(v){ return cfg.toPos(v); }
    function paint(){ var a=+i1.value, b=+i2.value; if(a>b){ var t=a; a=b; b=t; }
      fill.style.left=(a/10)+"%"; fill.style.width=((b-a)/10)+"%"; }
    function fire(){ paint(); cfg.onInput(posVal(+i1.value), posVal(+i2.value)); }
    i1.addEventListener("input",function(){ if(+i1.value>+i2.value-6) i1.value=String(Math.max(0,+i2.value-6)); fire(); });
    i2.addEventListener("input",function(){ if(+i2.value<+i1.value+6) i2.value=String(Math.min(1000,+i1.value+6)); fire(); });
    var o={root:root};
    o.set=function(lo,hi){ i1.value=(lo==null)?"0":String(Math.max(0,Math.min(1000,Math.round(valPos(lo))))); i2.value=(hi==null)?"1000":String(Math.max(0,Math.min(1000,Math.round(valPos(hi))))); paint(); };
    return o;
  }

  function calcDomain(){
    var ps=[], ss=[], ppms=[];
    rows().forEach(function(r){ var p=nz(r.price), s=nz(r.size_m2); if(p!==null&&p>0) ps.push(p); if(s!==null&&s>0) ss.push(s); var m=nz(r.ppm); if(m!==null&&m>0) ppms.push(m); });
    ps.sort(function(a,b){return a-b;}); ss.sort(function(a,b){return a-b;}); ppms.sort(function(a,b){return a-b;});
    function q(a,f){ if(!a.length) return 0; return a[Math.min(a.length-1,Math.max(0,Math.floor(a.length*f)))]; }
    D.pMax=Math.max(1000000,Math.ceil(q(ps,0.95)/500000)*500000);
    D.sMax=Math.max(50,Math.ceil(q(ss,0.95)/50)*50);
    D.ppmMed=ppms.length?ppms[Math.floor(ppms.length/2)]:null;
    D.n=rows().length;
  }

  var P_LOG_MIN=10000;
  function priceFromPos(p){ if(p<=0) return 0; if(p>=1000) return D.pMax; var lo=Math.log(P_LOG_MIN), hi=Math.log(D.pMax); return Math.round(Math.exp(lo+(hi-lo)*p/1000)/5000)*5000; }
  function priceToPos(v){ if(!(v>0)) return 0; var lo=Math.log(P_LOG_MIN), hi=Math.log(D.pMax); if(hi<=lo) return 0; return Math.max(0,Math.min(1000,(Math.log(Math.max(P_LOG_MIN,v))-lo)/(hi-lo)*1000)); }
  function sizeFromPos(p){ if(p<=0) return 0; if(p>=1000) return D.sMax; return Math.round((D.sMax*p/1000)/5)*5; }
  function sizeToPos(v){ if(!(v>0)) return 0; return Math.max(0,Math.min(1000,v/D.sMax*1000)); }

  function buildSliders(){
    if(built) return; built=true;
    var host=$("fxBudget"); if(!host) return;
    host.innerHTML="";
    var head=el("div","fxhead");
    var lab=el("span","fxlab","الميزانية"); var val=el("span","fxval",""); head.appendChild(lab); head.appendChild(val);
    host.appendChild(head);
    price=mkDual({label:"الميزانية", min:0, max:1000, fromPos:priceFromPos, toPos:priceToPos, onInput:function(lo,hi){
      state.prMin=(lo>0)?lo:null; state.prMax=(hi<D.pMax)?hi:null;
      val.textContent=priceLabel(); paintSoon();
    }});
    host.appendChild(price.root);
    host._val=val;
    host._label=function(){ val.textContent=priceLabel(); };
    function priceLabel(){ 
      var lo=state.prMin, hi=state.prMax;
      if(lo==null&&hi==null) return "أي سعر · اسحب";
      if(lo!=null&&hi!=null) return money(lo)+" – "+money(hi);
      if(hi!=null) return "حتى "+money(hi);
      return "من "+money(lo);
    }
    host._priceLabel=priceLabel;
    paintSliders();
  }
  var paintT=null;
  function paintSoon(){ if(paintT) return; paintT=setTimeout(function(){ paintT=null; renderApts(); },150); }
  function paintSliders(){
    if(dragging) return;
    if(price) price.set(state.prMin, state.prMax);
    var b=$("fxBudget"); if(b&&b._label) b._label();
    if(size) size.set(state.szMin, state.szMax);
    var sh=$("fxSizeVal"); if(sh) sh.textContent=sizeLabel();
  }
  function sizeLabel(){
    var lo=state.szMin, hi=state.szMax;
    if(lo==null&&hi==null) return "أي مساحة";
    if(lo!=null&&hi!=null) return areaTxt(lo)+" – "+areaTxt(hi);
    if(hi!=null) return "حتى "+areaTxt(hi);
    return "من "+areaTxt(lo);
  }

  /* ---------- summary bar ---------- */
  function filterChips(){
    var out=[];
    state.selectedAreas.forEach(function(a){ out.push({t:a, off:function(){ var i=state.selectedAreas.indexOf(a); if(i>=0) state.selectedAreas.splice(i,1); state.subAreas=[]; }}); });
    state.subAreas.forEach(function(a){ out.push({t:a, off:function(){ var i=state.subAreas.indexOf(a); if(i>=0) state.subAreas.splice(i,1); }}); });
    if(anyPrice()) out.push({t:(state.prMin!=null&&state.prMax!=null)?(money(state.prMin)+" – "+money(state.prMax)):(state.prMax!=null?("حتى "+money(state.prMax)):("من "+money(state.prMin))), off:function(){ state.prMin=null; state.prMax=null; }});
    if(anySize()) out.push({t:(state.szMin!=null&&state.szMax!=null)?(areaTxt(state.szMin)+" – "+areaTxt(state.szMax)):(state.szMax!=null?("حتى "+areaTxt(state.szMax)):("من "+areaTxt(state.szMin))), off:function(){ state.szMin=null; state.szMax=null; }});
    SMART.forEach(function(s){ if(smartOn(s.k)) out.push({t:s.label, off:function(){ if(state.smart) state.smart[s.k]=false; }}); });
    APT_FKEYS.forEach(function(k){
      if(APTF[k]==="all") return;
      var lbl=aptValLabel(k, APTF[k]);
      out.push({t:lbl, off:function(){ APTF[k]="all"; }});
    });
    if(state.q&&state.q.trim()) out.push({t:"«"+state.q.trim()+"»", off:function(){ state.q=""; var qq=$("q"); if(qq) qq.value=""; }});
    return out;
  }
  function aptValLabel(k,v){
    if(k==="deal") return DEAL_L[v]||v;
    if(k==="ptype") return PTYPE_L[v]||v;
    if(k==="finish") return FINISH_L[norm(v)]||FINISH_L[v]||v;
    if(k==="payment") return PAYM_L[v]||v;
    if(k==="rooms") return fmt(v)+" غرف";
    if(k==="status") return STATUS_L[v]||v;
    return v;
  }

  function renderSummary(){
    var host=$("fxSum"); if(!host) return;
    var items=filterChips();
    host.innerHTML="";
    if(!items.length){ host.hidden=true; return; }
    host.hidden=false;
    var clr=el("button","fxc clr",(window.__isEn()?"Clear all":"مسح الكل")); clr.type="button";
    clr.setAttribute("aria-label",(window.__isEn()?"Clear all filters":"مسح كل الفلاتر")); clr.title=clr.getAttribute("aria-label");
    clr.onclick=clearAll;
    host.appendChild(clr);
    var list=el("div","fxsumlist");
    var MAX=3, extra=0, shown=items;
    if(items.length>MAX){ shown=items.slice(0,2); extra=items.length-2; }
    shown.forEach(function(it){
      var b=el("button","fxc on"); b.type="button";
      b.setAttribute("aria-label","شيل الفلتر: "+it.t);
      var lb=el("span","lbl",it.t); b.appendChild(lb);
      var x=el("span","x","\u00D7"); x.setAttribute("aria-hidden","true"); b.appendChild(x);
      b.onclick=function(){ it.off(); paintSliders(); renderApts(); };
      list.appendChild(b);
    });
    if(extra>0){
      var more=el("button","fxc on","+"+fmt(extra)+" فلتر \u25BE"); more.type="button";
      more.setAttribute("aria-label","فيه "+fmt(extra)+" فلتر كمان — افتح كل الفلاتر");
      more.onclick=openSheet;
      list.appendChild(more);
    }
    host.appendChild(list);
  }

  /* ---------- quick chips ---------- */
  function liveNum(panelId, n, en){
    if(n>0) return en?Number(n).toLocaleString("en-US"):fmtN(n);
    var busy=false;
    try{ busy=!!document.querySelector("#"+panelId+" .card.skel, #"+panelId+" .clothesSkel, #"+panelId+" .skel"); }catch(e){}
    if(busy) return "\u2026";
    return en?"0":fmtN(0);
  }
  function renderQuick(){
    var host=$("fxQuick"); if(!host) return;
    host.innerHTML="";
    var pool=aptFiltered(["smart"]);
    var shown=0;
    SMART.forEach(function(s){
      if(smartOn(s.k)) return;
      var n=0; pool.forEach(function(r){ if(s.test(r)) n++; });
      if(!n) return;
      shown++;
      var b=el("button","fxc"); b.type="button";
      b.appendChild(document.createTextNode(s.label));
      b.appendChild(el("span","n",fmt(n)));
      b.onclick=function(){ state.smart=state.smart||{}; state.smart[s.k]=true; renderApts(); };
      host.appendChild(b);
    });
    var saved=savedSnap||loadSaved();
    if(saved && JSON.stringify(saved)!==JSON.stringify(snap())){
      var r=el("button","fxc ghost","زي آخر مرة"); r.type="button";
      r.appendChild(el("span","n","↺"));
      r.onclick=function(){ applySnap(saved); paintSliders(); renderApts(); toast("رجّعنا آخر فلتر"); };
      host.insertBefore(r, host.firstChild);
      shown++;
    }
    host.hidden=!shown;
  }

  /* ---------- open button ---------- */
  function renderOpenBtn(){
    var b=$("fxOpen"); if(!b) return;
    var n=filterChips().length;
    b.innerHTML="";
    b.appendChild(document.createTextNode("كل الفلاتر"));
    if(n){ var s=el("span","badge2",fmt(n)); b.appendChild(s); }
  }

  /* ---------- sheet ---------- */
  function sheetGroup(host,title,items,render){
    if(!items||!items.length) return;
    var g=el("div","fxg");
    var h=el("h4",null,title); g.appendChild(h);
    var box=el("div","fxgchips"); g.appendChild(box);
    render(box);
    host.appendChild(g);
  }
  function topVals(key,getter,limit){
    var pool=aptFiltered([key]), map={};
    pool.forEach(function(r){ var v=getter(r); if(v===null||v===undefined||v==="") return; var k=norm(v); if(!map[k]) map[k]={v:v,n:0}; map[k].n++; });
    var arr=Object.keys(map).map(function(k){ return {v:map[k].v,n:map[k].n}; }).sort(function(a,b){ return b.n-a.n; });
    return limit?arr.slice(0,limit):arr;
  }
  function buildSheet(){
    var list=$("fxSheetList"); if(!list) return;
    list.innerHTML="";
    var all=rows();
    /* search */
    var gq=el("div","fxg");
    gq.appendChild(el("h4",null,"بحث"));
    var inp=document.createElement("input"); inp.type="search"; inp.value=state.q||"";
    inp.placeholder="شارع، حي، وصف…"; inp.setAttribute("aria-label","بحث في العقارات");
    inp.style.cssText="width:100%;box-sizing:border-box";
    var t=null;
    inp.addEventListener("input",function(){ var v=this.value; clearTimeout(t); t=setTimeout(function(){ state.q=v; renderApts(); },150); });
    gq.appendChild(inp); list.appendChild(gq);

    /* size slider */
    var gs=el("div","fxg");
    var hsr=el("div","fxhead"); hsr.appendChild(el("h4",null,"المساحة"));
    var sv=el("span","fxval",sizeLabel()); sv.id="fxSizeVal"; hsr.appendChild(sv);
    gs.appendChild(hsr);
    size=mkDual({label:"المساحة", min:0, max:1000, fromPos:sizeFromPos, toPos:sizeToPos, onInput:function(lo,hi){
      state.szMin=(lo>0)?lo:null; state.szMax=(hi<D.sMax)?hi:null;
      sv.textContent=sizeLabel(); paintSoon();
    }});
    size.set(state.szMin, state.szMax);
    gs.appendChild(size.root);
    list.appendChild(gs);

    /* areas */
    var areas=topVals("area",function(r){ return r.area; },14);
    sheetGroup(list,"المنطقة",areas,function(box){
      areas.forEach(function(it){
        var on=state.selectedAreas.map(norm).indexOf(norm(it.v))>=0;
        var b=el("button","fxc"+(on?" on":"")); b.type="button";
        b.appendChild(document.createTextNode(it.v)); b.appendChild(el("span","n",fmt(it.n)));
        b.onclick=function(){
          var i=state.selectedAreas.map(norm).indexOf(norm(it.v));
          if(i>=0) state.selectedAreas.splice(i,1); else state.selectedAreas.push(it.v);
          state.subAreas=[]; renderApts(); buildSheet();
        };
        box.appendChild(b);
      });
    });

    /* deal */
    var deals=topVals("deal",APT_FGET.deal,6);
    sheetGroup(list,"تمليك / إيجار",deals,function(box){
      deals.forEach(function(it){
        var on=APTF.deal===it.v;
        var b=el("button","fxc"+(on?" on":"")); b.type="button";
        b.appendChild(document.createTextNode(DEAL_L[it.v]||it.v)); b.appendChild(el("span","n",fmt(it.n)));
        b.onclick=function(){ APTF.deal=on?"all":it.v; renderApts(); buildSheet(); };
        box.appendChild(b);
      });
    });

    /* property type */
    var types=topVals("ptype",APT_FGET.ptype,8);
    sheetGroup(list,"النوع",types,function(box){
      types.forEach(function(it){
        var on=APTF.ptype===it.v;
        var b=el("button","fxc"+(on?" on":"")); b.type="button";
        b.appendChild(document.createTextNode(PTYPE_L[it.v]||it.v)); b.appendChild(el("span","n",fmt(it.n)));
        b.onclick=function(){ APTF.ptype=on?"all":it.v; renderApts(); buildSheet(); };
        box.appendChild(b);
      });
    });

    /* rooms */
    var rooms=topVals("rooms",APT_FGET.rooms,8);
    rooms.sort(function(a,b){ return parseFloat(a.v)-parseFloat(b.v); });
    sheetGroup(list,"الغرف",rooms,function(box){
      rooms.forEach(function(it){
        var on=APTF.rooms===it.v;
        var b=el("button","fxc"+(on?" on":"")); b.type="button";
        b.appendChild(document.createTextNode(fmt(it.v)+" غرف")); b.appendChild(el("span","n",fmt(it.n)));
        b.onclick=function(){ APTF.rooms=on?"all":it.v; renderApts(); buildSheet(); };
        box.appendChild(b);
      });
    });

    /* finish */
    var fins=topVals("finish",APT_FGET.finish,8);
    sheetGroup(list,"التشطيب",fins,function(box){
      fins.forEach(function(it){
        var on=APTF.finish===it.v;
        var b=el("button","fxc"+(on?" on":"")); b.type="button";
        b.appendChild(document.createTextNode(FINISH_L[norm(it.v)]||FINISH_L[it.v]||it.v)); b.appendChild(el("span","n",fmt(it.n)));
        b.onclick=function(){ APTF.finish=on?"all":it.v; renderApts(); buildSheet(); };
        box.appendChild(b);
      });
    });

    /* floor */
    var fls=topVals("floor",APT_FGET.floor,10);
    sheetGroup(list,"الدور",fls,function(box){
      fls.forEach(function(it){
        var on=APTF.floor===it.v;
        var b=el("button","fxc"+(on?" on":"")); b.type="button";
        b.appendChild(document.createTextNode(it.v)); b.appendChild(el("span","n",fmt(it.n)));
        b.onclick=function(){ APTF.floor=on?"all":it.v; renderApts(); buildSheet(); };
        box.appendChild(b);
      });
    });

    /* payment */
    var pays=topVals("payment",APT_FGET.payment,6);
    sheetGroup(list,"السداد",pays,function(box){
      pays.forEach(function(it){
        var on=APTF.payment===it.v;
        var b=el("button","fxc"+(on?" on":"")); b.type="button";
        b.appendChild(document.createTextNode(PAYM_L[it.v]||it.v)); b.appendChild(el("span","n",fmt(it.n)));
        b.onclick=function(){ APTF.payment=on?"all":it.v; renderApts(); buildSheet(); };
        box.appendChild(b);
      });
    });

    /* sort */
    var gso=el("div","fxg"); gso.appendChild(el("h4",null,"الترتيب"));
    var sel=document.createElement("select"); sel.id="fxSort"; sel.setAttribute("aria-label","ترتيب العقارات");
    [["price-asc","الأرخص"],["price-desc","الأغلى"],["size-desc","الأكبر مساحة"],["size-asc","الأصغر مساحة"],["ppm-asc","أقل سعر للمتر"],["new","الأحدث"],["complete","الأكمل"]].forEach(function(o){
      var op=document.createElement("option"); op.value=o[0]; op.textContent=window.__optLabel(o[1]); if(state.sort===o[0]) op.selected=true; sel.appendChild(op);
    });
    sel.onchange=function(){ state.sort=this.value; var a=$("aptSort"); if(a) a.value=this.value; renderApts(); };
    gso.appendChild(sel); list.appendChild(gso);

    var res=aptFiltered().length;
    var fb=$("fxSheetDone"); if(fb) fb.textContent="وريني "+fmt(res)+" نتيجة";
  }
  function openSheet(){
    var sh=$("fxSheet"); if(!sh) return;
    buildSheet(); sh.classList.add("on"); document.body.classList.add("fxlock");
  }
  function closeSheet(){
    var sh=$("fxSheet"); if(!sh) return;
    sh.classList.remove("on"); document.body.classList.remove("fxlock");
  }

  /* ---------- empty state with smart recovery ---------- */
  function countWithout(fn){
    var s=snap(); fn(); var n=aptFiltered().length; applySnap(s); return n;
  }
  function renderEmpty(host){
    host.innerHTML="";
    var wrap=el("div",null,""); wrap.id="fxEmpty";
    wrap.appendChild(el("div",null,"مفيش نتايج بالفلاتر دي."));
    var tips=[];
    if(state.prMax!=null){
      var cand=Math.round(state.prMax*1.1/5000)*5000;
      var n1=countWithout(function(){ state.prMax=cand; });
      if(n1>0) tips.push({t:"أوسّع الميزانية ١٠٪ → حتى "+money(cand), n:n1, act:function(){ state.prMax=cand; }});
    }
    if(state.szMax!=null){
      var c2=Math.round(state.szMax*1.25/5)*5;
      var n2=countWithout(function(){ state.szMax=c2; });
      if(n2>0) tips.push({t:"أوسّع المساحة → حتى "+areaTxt(c2), n:n2, act:function(){ state.szMax=c2; }});
    }
    /* drop the most expensive filter */
    var best=null;
    var chips=filterChips();
    chips.forEach(function(c){
      var n=countWithout(c.off);
      if(!best||n>best.n) best={n:n,t:c.t,act:c.off};
    });
    if(best&&best.n>0) tips.push({t:"شيل «"+best.t+"» → "+fmt(best.n)+" نتيجة", n:best.n, act:best.act});
    tips.slice(0,3).forEach(function(tp){
      var b=el("button","fxbtn",tp.t); b.type="button";
      b.onclick=function(){ tp.act(); paintSliders(); renderApts(); };
      wrap.appendChild(b);
    });
    var clr=el("button","fxbtn pri","مسح كل الفلاتر"); clr.type="button"; clr.onclick=clearAll;
    wrap.appendChild(clr);
    host.appendChild(wrap);
  }

  /* ---------- counter that matches what is drawn ---------- */
  function renderCounter(drawn, filtered, total){
    var ac=$("aptCounts"); if(!ac) return;
    try{ var _p=document.getElementById("panel-apts"); if(_p){ var _n=_p.querySelectorAll("article.card.aptc").length; if(_n!==drawn) drawn=_n; } }catch(e){}   /* العدّاد = اللي مرسوم فعلًا */
    ac.textContent="";
    if(!filtered && !total && window.__FETCHN>0){ ac.appendChild(document.createTextNode(window.__loadingText(""))); return; }
    var EN=window.__isEn();
    function num(n){ return EN?Number(n).toLocaleString("en-US"):fmt(n); }
    if(filtered===0){ ac.appendChild(document.createTextNode(EN?("No results — 0 of "+num(total)):("مفيش نتايج — ٠ من "+fmt(total)))); return; }
    var line;
    if(EN){ line=(drawn<filtered)?("Showing "+num(drawn)+" of "+num(filtered)+" results"):(num(filtered)+" results"); if(filtered<total) line+=" · of "+num(total); }
    else {
    if(drawn<filtered) line=(window.__isEn&&window.__isEn())?("Showing "+fmt(drawn)+" of "+fmt(filtered)+" results"):("بتشوف "+fmt(drawn)+" من "+fmt(filtered)+" نتيجة");
    else line=fmt(filtered)+" نتيجة";
    if(filtered<total) line+=" · من أصل "+fmt(total);
    }
    ac.appendChild(document.createTextNode(line));
  }

  /* ---------- persistence ---------- */
  function hasAny(sn){ if(!sn) return false;
    if((sn.a&&sn.a.length)||(sn.sb&&sn.sb.length)) return true;
    if(sn.pr&&(sn.pr[0]!=null||sn.pr[1]!=null)) return true;
    if(sn.sz&&(sn.sz[0]!=null||sn.sz[1]!=null)) return true;
    if(sn.sm&&Object.keys(sn.sm).some(function(k){ return sn.sm[k]; })) return true;
    if(sn.q&&sn.q.trim()) return true;
    if(sn.f&&Object.keys(sn.f).some(function(k){ return sn.f[k]!=="all"; })) return true;
    return false;
  }
  function save(){
    if(!userTouched) return;
    try{ var sn=snap(); if(!hasAny(sn)) return; var s=JSON.stringify(sn); savedSnap=sn; if(s===lastSave) return; lastSave=s; localStorage.setItem(STORE,s); }catch(e){}
  }
  function loadSaved(){ try{ var v=localStorage.getItem(STORE); if(!v) return null; var o=JSON.parse(v); return (o&&typeof o==="object")?o:null; }catch(e){ return null; } }

  /* ---------- public ---------- */
  function afterRender(drawn, filtered, total){
    if(!built){ calcDomain(); buildSliders(); }
    var rs=$("aptResults"); if(rs && !rs.children.length) rs.hidden=true;
    renderSummary(); renderQuick(); renderOpenBtn();
    renderCounter(drawn, filtered, total);
    save();
  }
  function init(){
    savedSnap=loadSaved();
    var mark=function(e){ try{ if(e.target&&e.target.closest&&e.target.closest("#panel-apts .filters,#fxSheet")) userTouched=true; }catch(err){} };
    document.addEventListener("click",mark,true);
    document.addEventListener("input",mark,true);
    var op=$("fxOpen"); if(op) op.onclick=openSheet;
    var d=$("fxSheetDone"); if(d) d.onclick=closeSheet;
    var bk=$("fxSheetBack"); if(bk) bk.onclick=closeSheet;
    var x=$("fxSheetX"); if(x) x.onclick=closeSheet;
    document.addEventListener("keydown",function(e){ if(e.key==="Escape") closeSheet(); });
    document.addEventListener("pointerdown",function(e){ if(e.target&&e.target.type==="range") dragging=true; },true);
    document.addEventListener("pointerup",function(){ if(dragging){ dragging=false; paintSliders(); } },true);
    document.addEventListener("pointercancel",function(){ dragging=false; },true);
    /* small debug/measurement api (used by QA) */
    try{ window.__FXAPT={ state:function(){ return snap(); }, count:function(){ return aptFiltered().length; },
      setPrice:function(lo,hi){ state.prMin=(lo==null?null:Number(lo)); state.prMax=(hi==null?null:Number(hi)); paintSliders(); renderApts(); },
      setSize:function(lo,hi){ state.szMin=(lo==null?null:Number(lo)); state.szMax=(hi==null?null:Number(hi)); paintSliders(); renderApts(); },
      smart:function(k,on){ state.smart=state.smart||{}; state.smart[k]=!!on; renderApts(); },
      reset:function(){ clearAll(); }, domain:function(){ return D; } }; }catch(e){}
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",init); else init();

  return {afterRender:afterRender, anySmart:anySmart, passSmart:passSmart, clearAll:clearAll,
          isActive:aptActive, renderEmpty:renderEmpty, calcDomain:function(){ calcDomain(); },
          paint:function(){ paintSliders(); }, openSheet:openSheet, save:save};
})();

/* ===================== FXCL — new filter experience (clothes tab) ===================== */
var FXCL=(function(){
  var STORE="aq_cl_flt_v1";
  var built=false, price=null, dragging=false, userTouched=false, savedSnap=null, D={pMax:3000};
  function nz(v){ return (v===null||v===undefined||v===""||isNaN(v))?null:Number(v); }
  function eg(v){ if(v===null||v===undefined) return "—"; return fmt(Math.round(Number(v)))+" ج.م"; }
  function shops(){ try{ return (state.clothesMeta&&state.clothesMeta.shops)||[]; }catch(e){ return []; } }
  function shopTotal(){ var t=0; shops().forEach(function(s){ t+=(s.count||0); }); return t; }
  function gTotals(){ var t={all:0,men:0,women:0,kids:0}; shops().forEach(function(s){ var g=s.g||{}; t.men+=(g.men||0); t.women+=(g.women||0); t.kids+=(g.kids||0); t.all+=(s.count||0); }); return t; }
  function loaded(){ try{ return clothFeed("all")||[]; }catch(e){ return []; } }
  function poolNow(){ try{ var g=state.gender||"all"; return clothFeed(g)||[]; }catch(e){ return []; } }
  function shopName(key){ var s=shops().filter(function(x){ return x.key===key; })[0]; return s?(s.label||s.key):key; }
  function priceLbl(){
    var lo=nz(state.clPrMin), hi=nz(state.clPrMax);
    if(lo==null&&hi==null) return "أي سعر · اسحب";
    if(lo!=null&&hi!=null) return eg(lo)+" – "+eg(hi);
    if(hi!=null) return "حتى "+eg(hi);
    return "من "+eg(lo);
  }
  var SMART=[
    {k:"photos", label:"بالصور", test:function(o){ return !!(o.images&&o.images.length); }},
    {k:"disc",   label:"عليه خصم", test:function(o){ return !!(o.was&&o.price&&o.was>o.price); }},
    {k:"disc30", label:"خصم ٣٠٪+", test:function(o){ return (o.disc||0)>=30 || (o.was&&o.price&&(1-o.price/o.was)>=0.3); }},
    {k:"link",   label:"فيه لينك", test:function(o){ return !!o.url; }},
    {k:"size",   label:"بمقاسات", test:function(o){ return !!(o.size&&String(o.size).trim()); }}
  ];
  function smartOn(k){ return !!(state.clSmart&&state.clSmart[k]); }
  function anySmart(){ return !!(state.clSmart&&Object.keys(state.clSmart).some(function(k){ return state.clSmart[k]; })); }
  function passOne(o){
    for(var i=0;i<SMART.length;i++){ var s=SMART[i]; if(smartOn(s.k)&&!s.test(o)) return false; }
    var p=nz(o.price);
    if(nz(state.clPrMin)!=null && (p===null||p<Number(state.clPrMin))) return false;
    if(nz(state.clPrMax)!=null && (p===null||p>Number(state.clPrMax))) return false;
    if((state.clDisc||0)>0){
      var d=(o.disc||0)||((o.was&&o.price&&o.was>o.price)?((1-o.price/o.was)*100):0);
      if(d<state.clDisc) return false;
    }
    return true;
  }
  function anyPrice(){ return nz(state.clPrMin)!=null||nz(state.clPrMax)!=null; }
  function snap(){ return {g:state.gender||"all", sh:(CLOTHF&&CLOTHF.shop)||"all", pr:[nz(state.clPrMin),nz(state.clPrMax)], d:(state.clDisc||0), sm:JSON.parse(JSON.stringify(state.clSmart||{}))}; }
  function hasAny(sn){ if(!sn) return false; return (sn.g!=="all")||(sn.sh!=="all")||sn.pr[0]!=null||sn.pr[1]!=null||(sn.d>0)||Object.keys(sn.sm||{}).some(function(k){ return sn.sm[k]; }); }
  function applySnap(o){
    if(!o) return;
    state.gender=o.g||"all"; if(CLOTHF) CLOTHF.shop=o.sh||"all";
    state.clPrMin=(o.pr&&o.pr[0]!=null)?Number(o.pr[0]):null; state.clPrMax=(o.pr&&o.pr[1]!=null)?Number(o.pr[1]):null;
    state.clDisc=Number(o.d||0);
    state.clSmart={}; SMART.forEach(function(s){ if(o.sm&&o.sm[s.k]) state.clSmart[s.k]=true; });
  }
  function clearAll(){
    state.gender="all"; if(CLOTHF) CLOTHF.shop="all";
    state.clPrMin=null; state.clPrMax=null; state.clDisc=0; state.clSmart={}; state.clothesShown=60;
    paint(); renderClothes(state.gender||"all");
  }
  function save(){ if(!userTouched) return; try{ var sn=snap(); if(!hasAny(sn)) return; savedSnap=sn; localStorage.setItem(STORE,JSON.stringify(sn)); }catch(e){} }
  function loadSaved(){ try{ var v=localStorage.getItem(STORE); if(!v) return null; var o=JSON.parse(v); return (o&&typeof o==="object")?o:null; }catch(e){ return null; } }
  var LOGMIN=10;
  function calc(){ var ps=loaded().map(function(o){ return nz(o.price); }).filter(function(p){ return p!==null&&p>0; }).sort(function(a,b){return a-b;}); D.pMax=ps.length?Math.max(100,Math.ceil(ps[Math.floor(ps.length*0.95)]/50)*50):3000; }
  function fromPos(p){ if(p<=0) return 0; if(p>=1000) return D.pMax; var lo=Math.log(LOGMIN), hi=Math.log(D.pMax); if(hi<=lo) return D.pMax*p/1000; return Math.round(Math.exp(lo+(hi-lo)*p/1000)); }
  function toPos(v){ if(!(v>0)) return 0; var lo=Math.log(LOGMIN), hi=Math.log(D.pMax); if(hi<=lo) return 0; return Math.max(0,Math.min(1000,(Math.log(Math.max(LOGMIN,v))-lo)/(hi-lo)*1000)); }
  function mkDual(cfg){
    var root=el("div","fxdual"), track=el("div","fxtrack"), fill=el("div","fxfill"); track.appendChild(fill);
    var i1=document.createElement("input"), i2=document.createElement("input");
    i1.type="range"; i2.type="range"; i1.min=0;i2.min=0;i1.max=1000;i2.max=1000;i1.step=1;i2.step=1;
    i1.setAttribute("aria-label",cfg.label+" من"); i2.setAttribute("aria-label",cfg.label+" إلى");
    root.appendChild(track); root.appendChild(i1); root.appendChild(i2);
    function pf(){ var a=+i1.value,b=+i2.value; if(a>b){var t=a;a=b;b=t;} fill.style.left=(a/10)+"%"; fill.style.width=((b-a)/10)+"%"; }
    function fire(){ pf(); cfg.onInput(cfg.fromPos(+i1.value), cfg.fromPos(+i2.value)); }
    i1.addEventListener("input",function(){ if(+i1.value>+i2.value-6) i1.value=String(Math.max(0,+i2.value-6)); fire(); });
    i2.addEventListener("input",function(){ if(+i2.value<+i1.value+6) i2.value=String(Math.min(1000,+i1.value+6)); fire(); });
    var o={root:root};
    o.set=function(lo,hi){ i1.value=(lo==null)?"0":String(Math.max(0,Math.min(1000,Math.round(cfg.toPos(lo))))); i2.value=(hi==null)?"1000":String(Math.max(0,Math.min(1000,Math.round(cfg.toPos(hi))))); pf(); };
    return o;
  }
  var pt=null;
  function paintSoon(){ if(pt) return; pt=setTimeout(function(){ pt=null; renderClothes(state.gender||"all"); },150); }
  function build(){
    if(built) return; built=true;
    var host=$("clPrice"); if(!host) return;
    host.innerHTML="";
    var head=el("div","fxhead"); head.appendChild(el("span","fxlab","السعر"));
    var val=el("span","fxval",priceLbl()); head.appendChild(val); host.appendChild(head);
    price=mkDual({label:"السعر", fromPos:fromPos, toPos:toPos, onInput:function(lo,hi){
      state.clPrMin=(lo>0)?lo:null; state.clPrMax=(hi<D.pMax)?hi:null; val.textContent=priceLbl(); paintSoon();
    }});
    host.appendChild(price.root); host._val=val; paint();
  }
  function paint(){
    if(dragging) return;
    if(price) price.set(nz(state.clPrMin), nz(state.clPrMax));
    var b=$("clPrice"); if(b&&b._val) b._val.textContent=priceLbl();
  }
  function chips(){
    var out=[];
    if((state.gender||"all")!=="all") out.push({t:({men:"رجالي",women:"حريمي",kids:"أطفالي"})[state.gender]||state.gender, off:function(){ state.gender="all"; }});
    if(CLOTHF&&CLOTHF.shop&&CLOTHF.shop!=="all") out.push({t:"متجر: "+shopName(CLOTHF.shop), off:function(){ CLOTHF.shop="all"; }});
    if(anyPrice()) out.push({t:priceLbl().replace(" · اسحب",""), off:function(){ state.clPrMin=null; state.clPrMax=null; }});
    if((state.clDisc||0)>0) out.push({t:"خصم "+fmt(state.clDisc)+"٪+", off:function(){ state.clDisc=0; }});
    SMART.forEach(function(s){ if(smartOn(s.k)) out.push({t:s.label, off:function(){ state.clSmart[s.k]=false; }}); });
    return out;
  }
  function renderSummary(){
    var host=$("clSum"); if(!host) return;
    var items=chips(); host.innerHTML="";
    if(!items.length){ host.hidden=true; return; }
    host.hidden=false;
    var clr=el("button","fxc clr","مسح"); clr.type="button"; clr.setAttribute("aria-label","مسح كل الفلاتر"); clr.onclick=clearAll;
    host.appendChild(clr);
    var list=el("div","fxsumlist");
    var shown=items, extra=0;
    if(items.length>3){ shown=items.slice(0,2); extra=items.length-2; }
    shown.forEach(function(it){
      var b=el("button","fxc on"); b.type="button"; b.setAttribute("aria-label","شيل الفلتر: "+it.t);
      b.appendChild(el("span","lbl",it.t)); b.appendChild(el("span","x","\u00D7"));
      b.onclick=function(){ it.off(); paint(); renderClothes(state.gender||"all"); };
      list.appendChild(b);
    });
    if(extra>0){ var m=el("button","fxc on","+"+fmt(extra)+" فلتر \u25BE"); m.type="button"; m.onclick=openSheet; list.appendChild(m); }
    host.appendChild(list);
  }
  function renderQuick(){
    var host=$("clQuick"); if(!host) return;
    host.innerHTML="";
    var g=gTotals();
    [["all","الكل",g.all],["men","رجالي",g.men],["women","حريمي",g.women],["kids","أطفالي",g.kids]].forEach(function(x){
      if(!x[2]) return;
      var b=el("button","fxc"+((state.gender||"all")===x[0]?" on":"")); b.type="button";
      b.appendChild(document.createTextNode(x[1])); b.appendChild(el("span","n",fmtN(x[2])));
      b.onclick=function(){ state.gender=x[0]; state.clothesShown=60; renderClothes(x[0]); };
      host.appendChild(b);
    });
    var pool=poolNow();
    SMART.forEach(function(s){
      if(smartOn(s.k)) return;
      var n=0; pool.forEach(function(o){ if(s.test(o)) n++; });
      if(!n) return;
      var b=el("button","fxc"); b.type="button";
      b.appendChild(document.createTextNode(s.label)); b.appendChild(el("span","n",fmtN(n)));
      b.onclick=function(){ state.clSmart=state.clSmart||{}; state.clSmart[s.k]=true; renderClothes(state.gender||"all"); };
      host.appendChild(b);
    });
    var saved=savedSnap||loadSaved();
    if(saved && JSON.stringify(saved)!==JSON.stringify(snap())){
      var r=el("button","fxc ghost","زي آخر مرة"); r.type="button"; r.appendChild(el("span","n","\u21BA"));
      r.onclick=function(){ applySnap(saved); paint(); renderClothes(state.gender||"all"); toast("رجّعنا آخر فلتر"); };
      host.insertBefore(r,host.firstChild);
    }
    var note=el("span","fxc ghost"); note.style.pointerEvents="none"; note.style.opacity=".75";
    note.textContent=(window.__isEn()?"Available now: ":"متاح دلوقتي: ")+window.liveNum("panel-clothes",loaded().length,window.__isEn())+(window.__isEn()?" · Catalogue: ":" · الكتالوج: ")+fmtN(shopTotal());
    host.appendChild(note);
  }
  function renderOpen(){ var b=$("clOpen"); if(!b) return; b.innerHTML=""; b.appendChild(document.createTextNode("كل الفلاتر")); var k=chips().length; if(k){ var s=el("span","badge2",fmt(k)); b.appendChild(s); } }
  function group(host,title,items,render){
    if(!items||!items.length) return;
    var g=el("div","fxg"); g.appendChild(el("h4",null,title));
    var box=el("div","fxgchips"); g.appendChild(box); render(box); host.appendChild(g);
  }
  function buildSheet(){
    var list=$("clSheetList"); if(!list) return;
    list.innerHTML="";
    var g=gTotals();
    group(list,"النوع",[{v:"all",l:"الكل",n:g.all},{v:"men",l:"رجالي",n:g.men},{v:"women",l:"حريمي",n:g.women},{v:"kids",l:"أطفالي",n:g.kids}],function(box){
      [{v:"all",l:"الكل",n:g.all},{v:"men",l:"رجالي",n:g.men},{v:"women",l:"حريمي",n:g.women},{v:"kids",l:"أطفالي",n:g.kids}].forEach(function(it){
        if(!it.n) return;
        var on=(state.gender||"all")===it.v;
        var b=el("button","fxc"+(on?" on":"")); b.type="button";
        b.appendChild(document.createTextNode(it.l)); b.appendChild(el("span","n",fmtN(it.n)));
        b.onclick=function(){ state.gender=it.v; state.clothesShown=60; renderClothes(it.v); buildSheet(); };
        box.appendChild(b);
      });
    });
    var shs=shops().slice().sort(function(a,b){ return (b.count||0)-(a.count||0); }).slice(0,18);
    group(list,"المتجر — إجمالي قطعه",shs,function(box){
      var all=el("button","fxc"+((!CLOTHF.shop||CLOTHF.shop==="all")?" on":"")); all.type="button";
      all.appendChild(document.createTextNode("كل المتاجر")); all.appendChild(el("span","n",fmt(shopTotal())));
      all.onclick=function(){ if(CLOTHF) CLOTHF.shop="all"; state.clothesShown=60; renderClothes(state.gender||"all"); buildSheet(); };
      box.appendChild(all);
      shs.forEach(function(it){
        var on=(CLOTHF.shop===it.key);
        var b=el("button","fxc"+(on?" on":"")); b.type="button";
        b.appendChild(document.createTextNode(it.label||it.key)); b.appendChild(el("span","n",fmt(it.count||0)));
        b.onclick=function(){ if(CLOTHF) CLOTHF.shop=on?"all":it.key; state.clothesShown=60;
          try{ ensureClothesShop(it.key).then(function(){ renderClothes(state.gender||"all"); buildSheet(); }); }catch(e){ renderClothes(state.gender||"all"); }
        };
        box.appendChild(b);
      });
    });
    var discs=[10,20,30,50];
    group(list,"الخصم",discs,function(box){
      discs.forEach(function(d){
        var on=(state.clDisc||0)===d;
        var n=poolNow().filter(function(o){ var dd=(o.disc||0)||((o.was&&o.price&&o.was>o.price)?((1-o.price/o.was)*100):0); return dd>=d; }).length;
        var b=el("button","fxc"+(on?" on":"")); b.type="button";
        b.appendChild(document.createTextNode(fmt(d)+"٪+")); b.appendChild(el("span","n",fmt(n)));
        b.onclick=function(){ state.clDisc=on?0:d; renderClothes(state.gender||"all"); buildSheet(); };
        box.appendChild(b);
      });
    });
    var gso=el("div","fxg"); gso.appendChild(el("h4",null,"الترتيب"));
    var sel=document.createElement("select"); sel.setAttribute("aria-label","ترتيب الملابس");
    [["default","الافتراضي"],["price-asc","الأرخص"],["price-desc","الأغلى"],["disc","أكبر خصم"],["complete","الأكمل"]].forEach(function(o){
      var op=document.createElement("option"); op.value=o[0]; op.textContent=window.__optLabel(o[1]);
      try{ if((localStorage.getItem("aq_sort_clothes")||"default")===o[0]) op.selected=true; }catch(e){}
      sel.appendChild(op);
    });
    sel.onchange=function(){ try{ localStorage.setItem("aq_sort_clothes",this.value); }catch(e){} var s1=$("clothesSort"); if(s1){ s1.value=this.value; } renderClothes(state.gender||"all"); };
    gso.appendChild(sel); list.appendChild(gso);
    var done=$("clSheetDone");
    if(done){
      var _n=poolNow().filter(passOne).length;
      var _ready=(typeof CLOTH_READY!=="undefined")?CLOTH_READY:(poolNow().length>0);
      /* سباق تحميل: قبل ما الكتالوج يوصل منعرضش «٠ من ٠» */
      done.textContent = _ready ? ("وريني "+fmt(_n)+" قطعة") : (window.__isEn()?"Loading catalogue…":"بيحمّل الكتالوج…");
    }
  }
  function openSheet(){ var s=$("clSheet"); if(!s) return; buildSheet(); s.classList.add("on"); document.body.classList.add("fxlock"); }
  function closeSheet(){ var s=$("clSheet"); if(!s) return; s.classList.remove("on"); document.body.classList.remove("fxlock"); }
  function renderEmpty(host){
    host.innerHTML="";
    var wrap=el("div",null,""); wrap.className="fxempty";
    wrap.appendChild(el("div",null,"مفيش قطع بالفلاتر دي."));
    var tips=[];
    if(nz(state.clPrMax)!=null){ var cand=Math.round(Number(state.clPrMax)*1.2); tips.push({t:"أوسّع السعر لحد "+eg(cand), act:function(){ state.clPrMax=cand; }}); }
    var best=null;
    chips().forEach(function(c){ var s=snap(); c.off(); var n=poolNow().filter(passOne).length; applySnap(s); if(!best||n>best.n) best={n:n,t:c.t,act:c.off}; });
    if(best&&best.n>0) tips.push({t:"شيل «"+best.t+"» → "+fmt(best.n)+" قطعة", act:best.act});
    tips.slice(0,3).forEach(function(tp){ var b=el("button","fxbtn",tp.t); b.type="button"; b.onclick=function(){ tp.act(); paint(); renderClothes(state.gender||"all"); }; wrap.appendChild(b); });
    var clr=el("button","fxbtn pri","مسح كل الفلاتر"); clr.type="button"; clr.onclick=clearAll; wrap.appendChild(clr);
    host.appendChild(wrap);
  }
  var retry=0;
  function afterRender(){
    if(!built){ calc(); build(); }
    if(!shops().length && retry<10){ retry++; setTimeout(function(){ try{ afterRender(); }catch(e){} }, 400); return; }
    try{
      var qs=document.getElementById("qs-clothes");
      if(qs && qs.parentNode && qs.parentNode.classList && qs.parentNode.classList.contains("filters")){
        var panel=document.getElementById("panel-clothes");
        if(panel){ var _cb=document.getElementById("clothesBody"); if(_cb) panel.insertBefore(qs,_cb); else panel.appendChild(qs); }
      }
    }catch(e){}
    var meta=$("clothesMeta");
    var total=shopTotal();
    var drawn=document.querySelectorAll("#clothesBody .card").length;
    var filtered=poolNow().filter(passOne).length;
    if(meta){
      meta.textContent="";
      var _en=window.__isEn();
      if(!total) meta.textContent=_en?"Clothes are still loading…":"الملابس لسه بتحمّل…";
      else if(!poolNow().length) meta.textContent=((Date.now()-(window.__CLOADT||(window.__CLOADT=Date.now())))<6000)?(_en?"Loading…":"بيحمّل…"):(_en?"Couldn't load — try refreshing":"تعذر التحميل — جرّب تحديث");
      else if(!filtered) meta.textContent=_en?("No results — 0 of "+poolNow().length+" loaded"):("مفيش نتايج — ٠ من "+fmt(poolNow().length)+" محمّل");
      else { var line=_en?("Showing "+Math.min(drawn||filtered,filtered)+" of "+filtered+" items available"):("بتشوف "+fmt(Math.min(drawn||filtered,filtered))+" من "+plNum(filtered,"قطعة","قطعتين","قطع","قطعة")+" متاحة دلوقتي"); if(filtered<total) line+=_en?(" — full catalogue "+fmtN(total)):(" — الكتالوج الكامل "+fmtN(total)+" قطعة"); meta.textContent=line; }
    }
    var body=$("clothesBody");
    if(body && !document.querySelectorAll("#clothesBody .card").length && filtered===0 && total && poolNow().length) renderEmpty(body);
    else if(body && !poolNow().length && !document.querySelectorAll("#clothesBody .card").length){
      var _cl=(Date.now()-(window.__CLOADT||(window.__CLOADT=Date.now())))<6000;
      var _cm=_cl?(window.__isEn()?"Loading…":"بيحمّل…"):(window.__isEn()?"Couldn't load — try refreshing":"تعذر التحميل — جرّب تحديث");
      body.innerHTML='<div class="empty">'+_cm+( _cl?'':' <button type="button" class="chip" onclick="location.reload()">'+(window.__isEn()?"Refresh":"تحديث")+'</button>' )+'</div>';
    }
    renderSummary(); renderQuick(); renderOpen(); save();
  }
  function init(){
    savedSnap=loadSaved();
    var mark=function(e){ try{ if(e.target&&e.target.closest&&e.target.closest("#panel-clothes .filters,#clSheet")) userTouched=true; }catch(err){} };
    document.addEventListener("click",mark,true);
    document.addEventListener("input",mark,true);
    var op=$("clOpen"); if(op) op.onclick=openSheet;
    var d=$("clSheetDone"); if(d) d.onclick=closeSheet;
    var b=$("clSheetBack"); if(b) b.onclick=closeSheet;
    var x=$("clSheetX"); if(x) x.onclick=closeSheet;
    document.addEventListener("keydown",function(e){ if(e.key==="Escape") closeSheet(); });
    document.addEventListener("pointerdown",function(e){ if(e.target&&e.target.type==="range") dragging=true; },true);
    document.addEventListener("pointerup",function(){ if(dragging){ dragging=false; paint(); } },true);
    try{ window.__FXCL={ state:function(){ return snap(); }, count:function(){ return poolNow().filter(passOne).length; }, reset:function(){ clearAll(); }, domain:function(){ return D; } }; }catch(e){}
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",init); else init();
  return {afterRender:afterRender, passOne:passOne, clearAll:clearAll, openSheet:openSheet};
})();


/* ===================== FXSH — new filter experience (shoes tab) ===================== */
var FXSH=(function(){
  var STORE="aq_sh_flt_v1";
  var built=false, price=null, dragging=false, userTouched=false, savedSnap=null, D={pMax:3000};
  function nz(v){ return (v===null||v===undefined||v===""||isNaN(v))?null:Number(v); }
  function eg(v){ if(v===null||v===undefined) return "—"; return fmt(Math.round(Number(v)))+" ج.م"; }
  function allItems(){ try{ return (SHOES&&SHOES.items)||[]; }catch(e){ return []; } }
  function shops(){ return []; }
  function shopTotal(){ return allItems().length; }
  function gTotals(){ var t={all:0,men:0,women:0,kids:0}; allItems().forEach(function(x){ if(t[x.gender]!=null) t[x.gender]++; t.all++; }); return t; }
  function loaded(){ return allItems(); }
  function poolNow(){ var g=state.gender||"all"; return allItems().filter(function(x){ return g==="all"||x.gender===g; }); }
  function priceLbl(){
    var lo=nz(state.clPrMin), hi=nz(state.clPrMax);
    if(lo==null&&hi==null) return "أي سعر · اسحب";
    if(lo!=null&&hi!=null) return eg(lo)+" – "+eg(hi);
    if(hi!=null) return "حتى "+eg(hi);
    return "من "+eg(lo);
  }
  var SMART=[
    {k:"disc",   label:"عليه خصم", test:function(o){ return (o.discount||0)>0 || !!(o.price_before&&o.price&&o.price_before>o.price); }},
    {k:"disc30", label:"خصم ٣٠٪+", test:function(o){ return (o.discount||0)>=30; }},
    {k:"stock",  label:"متاح دلوقتي", test:function(o){ return o.in_stock!==false; }},
    {k:"big",    label:"مقاس ٤٢ وطالع", test:function(o){ var m=String(o.size_range||"").match(/(\d+)\s*[-–]\s*(\d+)/); if(!m) return false; return parseInt(m[1],10)>=42; }}
  ];
  function smartOn(k){ return !!(state.clSmart&&state.clSmart[k]); }
  function anySmart(){ return !!(state.clSmart&&Object.keys(state.clSmart).some(function(k){ return state.clSmart[k]; })); }
  function passOne(o){
    for(var i=0;i<SMART.length;i++){ var s=SMART[i]; if(smartOn(s.k)&&!s.test(o)) return false; }
    var p=nz(o.price);
    if(nz(state.clPrMin)!=null && (p===null||p<Number(state.clPrMin))) return false;
    if(nz(state.clPrMax)!=null && (p===null||p>Number(state.clPrMax))) return false;
    if((state.clDisc||0)>0){ if((o.discount||0)<state.clDisc) return false; }
    if(state.shSize!=null){ var m=String(o.size_range||"").match(/(\d+)\s*[-–]\s*(\d+)/); if(!m) return false; var a=parseInt(m[1],10), b2=parseInt(m[2],10); if(state.shSize<a||state.shSize>b2) return false; }
    return true;
  }
  function anyPrice(){ return nz(state.clPrMin)!=null||nz(state.clPrMax)!=null; }
  function snap(){ return {g:state.gender||"all", sh:(false)||"all", pr:[nz(state.clPrMin),nz(state.clPrMax)], d:(state.clDisc||0), sm:JSON.parse(JSON.stringify(state.clSmart||{}))}; }
  function hasAny(sn){ if(!sn) return false; return (sn.g!=="all")||sn.sz!=null||sn.pr[0]!=null||sn.pr[1]!=null||(sn.d>0)||Object.keys(sn.sm||{}).some(function(k){ return sn.sm[k]; }); }
  function applySnap(o){
    if(!o) return;
    state.gender=o.g||"all"; 
    state.clPrMin=(o.pr&&o.pr[0]!=null)?Number(o.pr[0]):null; state.clPrMax=(o.pr&&o.pr[1]!=null)?Number(o.pr[1]):null;
    state.clDisc=Number(o.d||0);
    state.clSmart={}; SMART.forEach(function(s){ if(o.sm&&o.sm[s.k]) state.clSmart[s.k]=true; });
  }
  function clearAll(){
    state.gender="all"; 
    state.clPrMin=null; state.clPrMax=null; state.clDisc=0; state.clSmart={}; state.shoesShown=60;
    paint(); renderShoes(state.gender||"all");
  }
  function save(){ if(!userTouched) return; try{ var sn=snap(); if(!hasAny(sn)) return; savedSnap=sn; localStorage.setItem(STORE,JSON.stringify(sn)); }catch(e){} }
  function loadSaved(){ try{ var v=localStorage.getItem(STORE); if(!v) return null; var o=JSON.parse(v); return (o&&typeof o==="object")?o:null; }catch(e){ return null; } }
  var LOGMIN=10;
  function calc(){ var ps=loaded().map(function(o){ return nz(o.price); }).filter(function(p){ return p!==null&&p>0; }).sort(function(a,b){return a-b;}); D.pMax=ps.length?Math.max(100,Math.ceil(ps[Math.floor(ps.length*0.95)]/50)*50):3000; }
  function fromPos(p){ if(p<=0) return 0; if(p>=1000) return D.pMax; var lo=Math.log(LOGMIN), hi=Math.log(D.pMax); if(hi<=lo) return D.pMax*p/1000; return Math.round(Math.exp(lo+(hi-lo)*p/1000)); }
  function toPos(v){ if(!(v>0)) return 0; var lo=Math.log(LOGMIN), hi=Math.log(D.pMax); if(hi<=lo) return 0; return Math.max(0,Math.min(1000,(Math.log(Math.max(LOGMIN,v))-lo)/(hi-lo)*1000)); }
  function mkDual(cfg){
    var root=el("div","fxdual"), track=el("div","fxtrack"), fill=el("div","fxfill"); track.appendChild(fill);
    var i1=document.createElement("input"), i2=document.createElement("input");
    i1.type="range"; i2.type="range"; i1.min=0;i2.min=0;i1.max=1000;i2.max=1000;i1.step=1;i2.step=1;
    i1.setAttribute("aria-label",cfg.label+" من"); i2.setAttribute("aria-label",cfg.label+" إلى");
    root.appendChild(track); root.appendChild(i1); root.appendChild(i2);
    function pf(){ var a=+i1.value,b=+i2.value; if(a>b){var t=a;a=b;b=t;} fill.style.left=(a/10)+"%"; fill.style.width=((b-a)/10)+"%"; }
    function fire(){ pf(); cfg.onInput(cfg.fromPos(+i1.value), cfg.fromPos(+i2.value)); }
    i1.addEventListener("input",function(){ if(+i1.value>+i2.value-6) i1.value=String(Math.max(0,+i2.value-6)); fire(); });
    i2.addEventListener("input",function(){ if(+i2.value<+i1.value+6) i2.value=String(Math.min(1000,+i1.value+6)); fire(); });
    var o={root:root};
    o.set=function(lo,hi){ i1.value=(lo==null)?"0":String(Math.max(0,Math.min(1000,Math.round(cfg.toPos(lo))))); i2.value=(hi==null)?"1000":String(Math.max(0,Math.min(1000,Math.round(cfg.toPos(hi))))); pf(); };
    return o;
  }
  var pt=null;
  function paintSoon(){ if(pt) return; pt=setTimeout(function(){ pt=null; renderShoes(state.gender||"all"); },150); }
  function build(){
    if(built) return; built=true;
    var host=$("shPrice"); if(!host) return;
    host.innerHTML="";
    var head=el("div","fxhead"); head.appendChild(el("span","fxlab","السعر"));
    var val=el("span","fxval",priceLbl()); head.appendChild(val); host.appendChild(head);
    price=mkDual({label:"السعر", fromPos:fromPos, toPos:toPos, onInput:function(lo,hi){
      state.clPrMin=(lo>0)?lo:null; state.clPrMax=(hi<D.pMax)?hi:null; val.textContent=priceLbl(); paintSoon();
    }});
    host.appendChild(price.root); host._val=val; paint();
  }
  function paint(){
    if(dragging) return;
    if(price) price.set(nz(state.clPrMin), nz(state.clPrMax));
    var b=$("shPrice"); if(b&&b._val) b._val.textContent=priceLbl();
  }
  function chips(){
    var out=[];
    if((state.gender||"all")!=="all") out.push({t:({men:"رجالي",women:"حريمي",kids:"أطفالي"})[state.gender]||state.gender, off:function(){ state.gender="all"; }});
    if(anyPrice()) out.push({t:priceLbl().replace(" · اسحب",""), off:function(){ state.clPrMin=null; state.clPrMax=null; }});
    if((state.clDisc||0)>0) out.push({t:"خصم "+fmt(state.clDisc)+"٪+", off:function(){ state.clDisc=0; }});
    if(state.shSize!=null) out.push({t:"مقاس "+fmt(state.shSize), off:function(){ state.shSize=null; }});
    SMART.forEach(function(s){ if(smartOn(s.k)) out.push({t:s.label, off:function(){ state.clSmart[s.k]=false; }}); });
    return out;
  }
  function renderSummary(){
    var host=$("shSum"); if(!host) return;
    var items=chips(); host.innerHTML="";
    if(!items.length){ host.hidden=true; return; }
    host.hidden=false;
    var clr=el("button","fxc clr","مسح"); clr.type="button"; clr.setAttribute("aria-label","مسح كل الفلاتر"); clr.onclick=clearAll;
    host.appendChild(clr);
    var list=el("div","fxsumlist");
    var shown=items, extra=0;
    if(items.length>3){ shown=items.slice(0,2); extra=items.length-2; }
    shown.forEach(function(it){
      var b=el("button","fxc on"); b.type="button"; b.setAttribute("aria-label","شيل الفلتر: "+it.t);
      b.appendChild(el("span","lbl",it.t)); b.appendChild(el("span","x","\u00D7"));
      b.onclick=function(){ it.off(); paint(); renderShoes(state.gender||"all"); };
      list.appendChild(b);
    });
    if(extra>0){ var m=el("button","fxc on","+"+fmt(extra)+" فلتر \u25BE"); m.type="button"; m.onclick=openSheet; list.appendChild(m); }
    host.appendChild(list);
  }
  function renderQuick(){
    var host=$("shQuick"); if(!host) return;
    host.innerHTML="";
    var g=gTotals();
    [["all","الكل",g.all],["men","رجالي",g.men],["women","حريمي",g.women],["kids","أطفالي",g.kids]].forEach(function(x){
      if(!x[2]) return;
      var b=el("button","fxc"+((state.gender||"all")===x[0]?" on":"")); b.type="button";
      b.appendChild(document.createTextNode(x[1])); b.appendChild(el("span","n",fmtN(x[2])));
      b.onclick=function(){ state.gender=x[0]; state.shoesShown=60; renderShoes(x[0]); };
      host.appendChild(b);
    });
    var pool=poolNow();
    SMART.forEach(function(s){
      if(smartOn(s.k)) return;
      var n=0; pool.forEach(function(o){ if(s.test(o)) n++; });
      if(!n) return;
      var b=el("button","fxc"); b.type="button";
      b.appendChild(document.createTextNode(s.label)); b.appendChild(el("span","n",fmtN(n)));
      b.onclick=function(){ state.clSmart=state.clSmart||{}; state.clSmart[s.k]=true; renderShoes(state.gender||"all"); };
      host.appendChild(b);
    });
    var saved=savedSnap||loadSaved();
    if(saved && JSON.stringify(saved)!==JSON.stringify(snap())){
      var r=el("button","fxc ghost","زي آخر مرة"); r.type="button"; r.appendChild(el("span","n","\u21BA"));
      r.onclick=function(){ applySnap(saved); paint(); renderShoes(state.gender||"all"); toast("رجّعنا آخر فلتر"); };
      host.insertBefore(r,host.firstChild);
    }
    var note=el("span","fxc ghost"); note.style.pointerEvents="none"; note.style.opacity=".75";
    note.textContent=(window.__isEn()?"Available now: ":"متاح دلوقتي: ")+window.liveNum("panel-shoes",loaded().length,window.__isEn())+(window.__isEn()?" · Catalogue: ":" · الكتالوج: ")+fmtN(shopTotal());
    host.appendChild(note);
  }
  function renderOpen(){ var b=$("shOpen"); if(!b) return; b.innerHTML=""; b.appendChild(document.createTextNode("كل الفلاتر")); var k=chips().length; if(k){ var s=el("span","badge2",fmt(k)); b.appendChild(s); } }
  function group(host,title,items,render){
    if(!items||!items.length) return;
    var g=el("div","fxg"); g.appendChild(el("h4",null,title));
    var box=el("div","fxgchips"); g.appendChild(box); render(box); host.appendChild(g);
  }
  function buildSheet(){
    var list=$("shSheetList"); if(!list) return;
    list.innerHTML="";
    var g=gTotals();
    group(list,"النوع",[{v:"all",l:"الكل",n:g.all},{v:"men",l:"رجالي",n:g.men},{v:"women",l:"حريمي",n:g.women},{v:"kids",l:"أطفالي",n:g.kids}],function(box){
      [{v:"all",l:"الكل",n:g.all},{v:"men",l:"رجالي",n:g.men},{v:"women",l:"حريمي",n:g.women},{v:"kids",l:"أطفالي",n:g.kids}].forEach(function(it){
        if(!it.n) return;
        var on=(state.gender||"all")===it.v;
        var b=el("button","fxc"+(on?" on":"")); b.type="button";
        b.appendChild(document.createTextNode(it.l)); b.appendChild(el("span","n",fmtN(it.n)));
        b.onclick=function(){ state.gender=it.v; state.shoesShown=60; renderShoes(it.v); buildSheet(); };
        box.appendChild(b);
      });
    });
    var sizes={};
    allItems().forEach(function(o){ var m=String(o.size_range||"").match(/(\d+)\s*[-–]\s*(\d+)/); if(!m) return; var a=parseInt(m[1],10), b=parseInt(m[2],10); for(var i=a;i<=b;i++) sizes[i]=(sizes[i]||0)+1; });
    var sizeKeys=Object.keys(sizes).map(Number).sort(function(a,b){return a-b;});
    group(list,"المقاس — بيظهر في مقاسات القطعة",sizeKeys.slice(0,16).map(function(k){ return {v:k,n:sizes[k]}; }),function(box){
      sizeKeys.slice(0,16).forEach(function(k){
        var on=(state.shSize===k);
        var b=el("button","fxc"+(on?" on":"")); b.type="button";
        b.appendChild(document.createTextNode(fmt(k))); b.appendChild(el("span","n",fmt(sizes[k])));
        b.onclick=function(){ state.shSize=on?null:k; renderShoes(state.gender||"all"); buildSheet(); };
        box.appendChild(b);
      });
    });
    var discs=[10,20,30,50];
    group(list,"الخصم",discs,function(box){
      discs.forEach(function(d){
        var on=(state.clDisc||0)===d;
        var n=poolNow().filter(function(o){ var dd=(o.disc||0)||((o.was&&o.price&&o.was>o.price)?((1-o.price/o.was)*100):0); return dd>=d; }).length;
        var b=el("button","fxc"+(on?" on":"")); b.type="button";
        b.appendChild(document.createTextNode(fmt(d)+"٪+")); b.appendChild(el("span","n",fmt(n)));
        b.onclick=function(){ state.clDisc=on?0:d; renderShoes(state.gender||"all"); buildSheet(); };
        box.appendChild(b);
      });
    });
    var gso=el("div","fxg"); gso.appendChild(el("h4",null,"الترتيب"));
    var sel=document.createElement("select"); sel.setAttribute("aria-label","ترتيب الملابس");
    [["default","الافتراضي"],["price-asc","الأرخص"],["price-desc","الأغلى"],["disc","أكبر خصم"],["complete","الأكمل"]].forEach(function(o){
      var op=document.createElement("option"); op.value=o[0]; op.textContent=window.__optLabel(o[1]);
      try{ if((localStorage.getItem("aq_sort_shoes")||"default")===o[0]) op.selected=true; }catch(e){}
      sel.appendChild(op);
    });
    sel.onchange=function(){ try{ localStorage.setItem("aq_sort_shoes",this.value); }catch(e){} var s1=$("shoesSort"); if(s1){ s1.value=this.value; } renderShoes(state.gender||"all"); };
    gso.appendChild(sel); list.appendChild(gso);
    var done=$("shSheetDone"); if(done) done.textContent="وريني "+fmt(poolNow().filter(passOne).length)+" حذاء";
  }
  function openSheet(){ var s=$("shSheet"); if(!s) return; buildSheet(); s.classList.add("on"); document.body.classList.add("fxlock"); }
  function closeSheet(){ var s=$("shSheet"); if(!s) return; s.classList.remove("on"); document.body.classList.remove("fxlock"); }
  function renderEmpty(host){
    host.innerHTML="";
    var wrap=el("div",null,""); wrap.className="fxempty";
    wrap.appendChild(el("div",null,"مفيش أحذية بالفلاتر دي."));
    var tips=[];
    if(nz(state.clPrMax)!=null){ var cand=Math.round(Number(state.clPrMax)*1.2); tips.push({t:"أوسّع السعر لحد "+eg(cand), act:function(){ state.clPrMax=cand; }}); }
    var best=null;
    chips().forEach(function(c){ var s=snap(); c.off(); var n=poolNow().filter(passOne).length; applySnap(s); if(!best||n>best.n) best={n:n,t:c.t,act:c.off}; });
    if(best&&best.n>0) tips.push({t:"شيل «"+best.t+"» → "+fmt(best.n)+" حذاء", act:best.act});
    tips.slice(0,3).forEach(function(tp){ var b=el("button","fxbtn",tp.t); b.type="button"; b.onclick=function(){ tp.act(); paint(); renderShoes(state.gender||"all"); }; wrap.appendChild(b); });
    var clr=el("button","fxbtn pri","مسح كل الفلاتر"); clr.type="button"; clr.onclick=clearAll; wrap.appendChild(clr);
    host.appendChild(wrap);
  }
  var retry=0;
  function afterRender(){
    if(!built){ calc(); build(); }
    try{
      var qs=document.getElementById("qs-shoes");
      if(qs && qs.parentNode && qs.parentNode.classList && qs.parentNode.classList.contains("filters")){
        var panel=document.getElementById("panel-shoes");
        if(panel) panel.insertBefore(qs, document.getElementById("shoesBody"));
      }
    }catch(e){}
    if(!shops().length && retry<10){ retry++; setTimeout(function(){ try{ afterRender(); }catch(e){} }, 400); return; }
    var meta=$("shoesMeta");
    var total=shopTotal();
    var drawn=document.querySelectorAll("#shoesBody .card").length;
    var filtered=poolNow().filter(passOne).length;
    if(meta){
      meta.textContent="";
      if(!total) meta.textContent="الأحذية لسه بتحمّل…";
      else if(!filtered) meta.textContent="مفيش نتايج — ٠ من "+fmt(allItems().length)+" حذاء";
      else { var _en2=(window.__isEn&&window.__isEn()); var line=_en2?((drawn<filtered)?("Showing "+fmt(drawn)+" of "+fmt(filtered)+" shoes"):(fmt(filtered)+" shoes available")):((drawn<filtered)?("بتشوف "+fmt(drawn)+" من "+fmt(filtered)+" حذاء متاح"):(fmt(filtered)+" حذاء متاح")); if(filtered<total) line+=(_en2?" · Catalogue ":" · الكتالوج ")+fmt(total); meta.textContent=line; }
    }
    var body=$("shoesBody");
    if(body && !document.querySelectorAll("#shoesBody .card").length && filtered===0 && total) renderEmpty(body);
    renderSummary(); renderQuick(); renderOpen(); save();
  }
  function init(){
    savedSnap=loadSaved();
    var mark=function(e){ try{ if(e.target&&e.target.closest&&e.target.closest("#panel-shoes .filters,#shSheet")) userTouched=true; }catch(err){} };
    document.addEventListener("click",mark,true);
    document.addEventListener("input",mark,true);
    var op=$("shOpen"); if(op) op.onclick=openSheet;
    var d=$("shSheetDone"); if(d) d.onclick=closeSheet;
    var b=$("shSheetBack"); if(b) b.onclick=closeSheet;
    var x=$("shSheetX"); if(x) x.onclick=closeSheet;
    document.addEventListener("keydown",function(e){ if(e.key==="Escape") closeSheet(); });
    document.addEventListener("pointerdown",function(e){ if(e.target&&e.target.type==="range") dragging=true; },true);
    document.addEventListener("pointerup",function(){ if(dragging){ dragging=false; paint(); } },true);
    try{ window.__FXSH={ state:function(){ return snap(); }, count:function(){ return poolNow().filter(passOne).length; }, reset:function(){ clearAll(); }, domain:function(){ return D; } }; }catch(e){}
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",init); else init();
  return {afterRender:afterRender, passOne:passOne, clearAll:clearAll, openSheet:openSheet};
})();


/* ===================== FXOFF — new filter experience (offers tab) ===================== */
var FXOFF=(function(){
  var STORE="aq_off_flt_v1";
  var built=false, price=null, dragging=false, userTouched=false, savedSnap=null, D={pMax:500};
  function rows(){ try{ return allOffers(false); }catch(e){ return []; } }
  function nz(v){ return (v===null||v===undefined||v===""||isNaN(v))?null:Number(v); }
  function eg(v){ if(v===null||v===undefined) return "—"; var n=Number(v); return fmt(Math.round(n))+" ج.م"; }
  function priceLbl(){
    var lo=nz(state.pmin), hi=nz(state.pmax);
    if(lo==null&&hi==null) return "أي سعر · اسحب";
    if(lo!=null&&hi!=null) return eg(lo)+" – "+eg(hi);
    if(hi!=null) return "حتى "+eg(hi);
    return "من "+eg(lo);
  }
  var SMART=[
    {k:"photos", label:"بالصور", test:function(o){ return !!o.img; }},
    {k:"link",   label:"فيه لينك مباشر", en:"Has direct link", test:function(o){ return !!o.url && !o.urlNote; }},
    {k:"nolink", label:"مفيش لينك", test:function(o){ return !o.url; }},
    {k:"disc50", label:"خصم ٥٠٪+", en:"50%+ off", test:function(o){ return (o.disc||0)>=50; }},
    {k:"cheap25",label:"أرخص من ٢٥", en:"Under 25", test:function(o){ var p=nz(o.price); return p!==null && p>0 && p<=25; }},
    {k:"fresh",  label:"آخر ٢٤ ساعة", test:function(o){ var t=o.seen?Date.parse(o.seen):NaN; return !isNaN(t) && (Date.now()-t)<=864e5; }}
  ];
  function smartOn(k){ return !!(state.offSmart&&state.offSmart[k]); }
  function anySmart(){ return !!(state.offSmart&&Object.keys(state.offSmart).some(function(k){ return state.offSmart[k]; })); }
  function passOne(o){ for(var i=0;i<SMART.length;i++){ var s=SMART[i]; if(smartOn(s.k)&&!s.test(o)) return false; } return true; }
  function passSmart(o){ return passOne(o); }
  function anyPrice(){ return nz(state.pmin)!=null||nz(state.pmax)!=null; }
  function act(){ return !!(anyPrice()||anySmart()||(state.store&&state.store!=="all")||(state.cat&&state.cat!=="all")||(state.discMin||0)>0||(state.sinceDays||0)>0||(state.qo&&norm(state.qo))); }
  function snap(){ return {st:state.store||"all", cat:state.cat||"all", pr:[nz(state.pmin),nz(state.pmax)], d:(state.discMin||0), t:(state.sinceDays||0), sm:JSON.parse(JSON.stringify(state.offSmart||{})), q:state.qo||"", s:state.osort||"disc"}; }
  function hasAny(sn){ if(!sn) return false; return (sn.st!=="all")||(sn.cat!=="all")||sn.pr[0]!=null||sn.pr[1]!=null||(sn.d>0)||(sn.t>0)||Object.keys(sn.sm||{}).some(function(k){return sn.sm[k];})||!!(sn.q&&sn.q.trim()); }
  function applySnap(o){
    if(!o) return;
    state.store=o.st||"all"; state.cat=o.cat||"all";
    state.pmin=(o.pr&&o.pr[0]!=null)?Number(o.pr[0]):null; state.pmax=(o.pr&&o.pr[1]!=null)?Number(o.pr[1]):null;
    state.discMin=Number(o.d||0); state.sinceDays=Number(o.t||0);
    state.offSmart={}; SMART.forEach(function(s){ if(o.sm&&o.sm[s.k]) state.offSmart[s.k]=true; });
    state.qo=o.q||""; var q=$("qo"); if(q) q.value=state.qo;
    if(o.s){ state.osort=o.s; var s1=$("osort"); if(s1) s1.value=o.s; }
  }
  function clearAll(){
    state.store="all"; state.cat="all"; state.pmin=null; state.pmax=null; state.discMin=0; state.sinceDays=0;
    state.offSmart={}; state.qo=""; var q=$("qo"); if(q) q.value="";
    state.pchOnly=false; state.offShow=24;
    paint(); renderOffers();
  }
  function save(){
    if(!userTouched) return;
    try{ var sn=snap(); if(!hasAny(sn)) return; savedSnap=sn; localStorage.setItem(STORE,JSON.stringify(sn)); }catch(e){}
  }
  function loadSaved(){ try{ var v=localStorage.getItem(STORE); if(!v) return null; var o=JSON.parse(v); return (o&&typeof o==="object")?o:null; }catch(e){ return null; } }

  /* price slider */
  var LOGMIN=1;
  function calc(){
    var ps=rows().map(function(o){ return nz(o.price); }).filter(function(p){ return p!==null&&p>0; }).sort(function(a,b){return a-b;});
    D.pMax=ps.length?Math.max(50,Math.ceil(ps[Math.floor(ps.length*0.95)]/10)*10):500;
  }
  function fromPos(p){ if(p<=0) return 0; if(p>=1000) return D.pMax; var lo=Math.log(LOGMIN), hi=Math.log(D.pMax); if(hi<=lo) return D.pMax*p/1000; return Math.round(Math.exp(lo+(hi-lo)*p/1000)); }
  function toPos(v){ if(!(v>0)) return 0; var lo=Math.log(LOGMIN), hi=Math.log(D.pMax); if(hi<=lo) return 0; return Math.max(0,Math.min(1000,(Math.log(Math.max(LOGMIN,v))-lo)/(hi-lo)*1000)); }
  function mkDual(cfg){
    var root=el("div","fxdual"), track=el("div","fxtrack"), fill=el("div","fxfill"); track.appendChild(fill);
    var i1=document.createElement("input"), i2=document.createElement("input");
    i1.type="range"; i2.type="range"; i1.min=0;i2.min=0;i1.max=1000;i2.max=1000;i1.step=1;i2.step=1;
    i1.setAttribute("aria-label",cfg.label+" من"); i2.setAttribute("aria-label",cfg.label+" إلى");
    root.appendChild(track); root.appendChild(i1); root.appendChild(i2);
    function paintFill(){ var a=+i1.value,b=+i2.value; if(a>b){var t=a;a=b;b=t;} fill.style.left=(a/10)+"%"; fill.style.width=((b-a)/10)+"%"; }
    function fire(){ paintFill(); cfg.onInput(cfg.fromPos(+i1.value), cfg.fromPos(+i2.value)); }
    i1.addEventListener("input",function(){ if(+i1.value>+i2.value-6) i1.value=String(Math.max(0,+i2.value-6)); fire(); });
    i2.addEventListener("input",function(){ if(+i2.value<+i1.value+6) i2.value=String(Math.min(1000,+i1.value+6)); fire(); });
    var o={root:root};
    o.set=function(lo,hi){ i1.value=(lo==null)?"0":String(Math.max(0,Math.min(1000,Math.round(cfg.toPos(lo))))); i2.value=(hi==null)?"1000":String(Math.max(0,Math.min(1000,Math.round(cfg.toPos(hi))))); paintFill(); };
    return o;
  }
  var pt=null;
  function paintSoon(){ if(pt) return; pt=setTimeout(function(){ pt=null; renderOffers(); },150); }
  function build(){
    if(built) return; built=true;
    var host=$("ofPrice"); if(!host) return;
    host.innerHTML="";
    var head=el("div","fxhead"); head.appendChild(el("span","fxlab","السعر"));
    var val=el("span","fxval",priceLbl()); head.appendChild(val); host.appendChild(head);
    price=mkDual({label:"السعر", fromPos:fromPos, toPos:toPos, onInput:function(lo,hi){
      state.pmin=(lo>0)?lo:null; state.pmax=(hi<D.pMax)?hi:null; val.textContent=priceLbl(); paintSoon();
    }});
    host.appendChild(price.root);
    host._val=val;
    paint();
  }
  function paint(){
    if(dragging) return;
    if(price) price.set(nz(state.pmin), nz(state.pmax));
    var b=$("ofPrice"); if(b&&b._val) b._val.textContent=priceLbl();
  }

  /* summary */
  function chips(){
    var out=[];
    if(state.store&&state.store!=="all") out.push({t:"متجر: "+state.store, off:function(){ state.store="all"; }});
    if(state.cat&&state.cat!=="all") out.push({t:"قسم: "+state.cat, off:function(){ state.cat="all"; }});
    if(anyPrice()) out.push({t:priceLbl().replace(" · اسحب",""), off:function(){ state.pmin=null; state.pmax=null; }});
    if((state.discMin||0)>0) out.push({t:"خصم "+fmt(state.discMin)+"٪+", off:function(){ state.discMin=0; }});
    if((state.sinceDays||0)>0) out.push({t:(state.sinceDays===1?"آخر ٢٤ ساعة":("آخر "+fmt(state.sinceDays)+" أيام")), off:function(){ state.sinceDays=0; }});
    SMART.forEach(function(s){ if(smartOn(s.k)) out.push({t:s.label, off:function(){ state.offSmart[s.k]=false; }}); });
    if(state.qo&&norm(state.qo)) out.push({t:"«"+String(state.qo).trim()+"»", off:function(){ state.qo=""; var q=$("qo"); if(q) q.value=""; }});
    return out;
  }
  function renderSummary(){
    var host=$("ofSum"); if(!host) return;
    var items=chips();
    host.innerHTML="";
    if(!items.length){ host.hidden=true; return; }
    host.hidden=false;
    var clr=el("button","fxc clr","مسح"); clr.type="button"; clr.setAttribute("aria-label","مسح كل الفلاتر"); clr.onclick=clearAll;
    host.appendChild(clr);
    var list=el("div","fxsumlist");
    var shown=items, extra=0;
    if(items.length>3){ shown=items.slice(0,2); extra=items.length-2; }
    shown.forEach(function(it){
      var b=el("button","fxc on"); b.type="button"; b.setAttribute("aria-label","شيل الفلتر: "+it.t);
      b.appendChild(el("span","lbl",it.t)); b.appendChild(el("span","x","\u00D7"));
      b.onclick=function(){ it.off(); paint(); renderOffers(); };
      list.appendChild(b);
    });
    if(extra>0){
      var more=el("button","fxc on","+"+fmt(extra)+" فلتر \u25BE"); more.type="button";
      more.setAttribute("aria-label","فيه "+fmt(extra)+" فلتر كمان"); more.onclick=openSheet;
      list.appendChild(more);
    }
    host.appendChild(list);
  }
  function renderQuick(){
    var host=$("ofQuick"); if(!host) return;
    host.innerHTML="";
    /* زرار «الكل» صريح أول الشريط لما يكون فيه أي فلتر شغال */
    try{ if(act()){ var ra=el("button","fxc","الكل"); ra.type="button"; ra.setAttribute("aria-label","مسح كل الفلاتر وإظهار الكل"); ra.onclick=clearAll; host.appendChild(ra); } }catch(e){}
    /* العدّاد لازم يتولد من نفس مصدر الفلتر بالظبط (filterOffers بيقرا allOffers(true)
       ويستبعد ref لما المتجر "all"). قبل كده كان من rows()، فالشيب كان بيعلن ٥٠ والنتيجة صفر. */
    var pool=allOffers(true).filter(function(o){ return (state.store==="all"?!o.ref:o.store===state.store) && (state.cat==="all"||catHit(o.category,state.cat)) && passOne(o); });
    var n=0;
    var allN=0; try{ stores().forEach(function(st){ allN+=(st._count!=null?st._count:((st.offers||[]).length)); }); }catch(e){}
    var note=el("span","fxc ghost"); note.style.pointerEvents="none"; note.style.opacity=".75";
    /* رقم واحد للكتالوج من counts.json — مجموع عدّادات المتاجر كان بيطلع رقم تاني (٣٦٢٣٦ مقابل ٣٠٦٥٣) */
    var _catN=(typeof COUNTS==="object"&&COUNTS&&typeof COUNTS.offers==="number")?COUNTS.offers:allN;
    note.textContent=(window.__isEn()?"Available now: ":"متاح دلوقتي: ")+window.liveNum("panel-offers",pool.length,window.__isEn())+(window.__isEn()?" · Catalogue: ":" · الكتالوج: ")+fmt(_catN);
    host.appendChild(note); n++;
    SMART.forEach(function(s){
      if(smartOn(s.k)) return;
      var c=0; pool.forEach(function(o){ if(s.test(o)) c++; });
      if(!c) return; n++;
      var b=el("button","fxc"); b.type="button";
      b.appendChild(document.createTextNode(s.label)); b.appendChild(el("span","n",fmt(c)));
      b.onclick=function(){ state.offSmart=state.offSmart||{}; state.offSmart[s.k]=true; renderOffers(); };
      host.appendChild(b);
    });
    var saved=savedSnap||loadSaved();
    if(saved && JSON.stringify(saved)!==JSON.stringify(snap())){
      var r=el("button","fxc ghost","زي آخر مرة"); r.type="button"; r.appendChild(el("span","n","\u21BA"));
      r.onclick=function(){ applySnap(saved); paint(); renderOffers(); toast("رجّعنا آخر فلتر"); };
      host.insertBefore(r,host.firstChild); n++;
    }
    host.hidden=!n;
  }
  function renderOpen(){
    var b=$("ofOpen"); if(!b) return;
    b.innerHTML=""; b.appendChild(document.createTextNode("كل الفلاتر"));
    var k=chips().length; if(k){ var s=el("span","badge2",fmt(k)); b.appendChild(s); }
  }
  /* sheet */
  function group(host,title,items,render){
    if(!items||!items.length) return;
    var g=el("div","fxg"); g.appendChild(el("h4",null,title));
    var box=el("div","fxgchips"); g.appendChild(box); render(box); host.appendChild(g);
  }
  function poolSkip(skip){
    var q=norm(state.qo);
    return rows().filter(function(o){
      if(skip!=="store" && state.store!=="all" && o.store!==state.store) return false;
      if(skip!=="cat" && state.cat!=="all" && !catHit(o.category,state.cat)) return false;
      if(skip!=="q" && q && !(hit(o.item,q)||hit(o.store,q))) return false;
      if(skip!=="price"){ var p=(o.price===null||o.price===undefined)?0:Number(o.price); if(nz(state.pmin)!=null&&p<Number(state.pmin)) return false; if(nz(state.pmax)!=null&&p>Number(state.pmax)) return false; }
      if(skip!=="disc" && (state.discMin||0)>0 && (o.disc||0)<state.discMin) return false;
      if(skip!=="time" && (state.sinceDays||0)>0){ var cut=Date.now()-state.sinceDays*864e5; if(!(o.seen&&Date.parse(o.seen)>=cut)) return false; }
      if(skip!=="smart"){ for(var i=0;i<SMART.length;i++){ var s=SMART[i]; if(smartOn(s.k)&&!s.test(o)) return false; } }
      return true;
    });
  }
  function catNames(){
    var seen={}, out=[];
    rows().forEach(function(o){ var c=o.category; if(!c||seen[c]) return; seen[c]=1; out.push({v:c,n:null}); });
    return out;
  }
  function counts(skip,getter){
    var map={}, list=poolSkip(skip);
    list.forEach(function(o){ var v=getter(o); if(v===null||v===undefined||v==="") return; map[v]=(map[v]||0)+1; });
    return Object.keys(map).map(function(k){ return {v:k,n:map[k]}; }).sort(function(a,b){ return b.n-a.n; });
  }
  function buildSheet(){
    var list=$("ofSheetList"); if(!list) return;
    list.innerHTML="";
    var gq=el("div","fxg"); gq.appendChild(el("h4",null,"بحث"));
    var inp=document.createElement("input"); inp.type="search"; inp.value=state.qo||"";
    inp.placeholder="اسم صنف أو متجر…"; inp.setAttribute("aria-label","بحث في العروض");
    inp.style.cssText="width:100%;box-sizing:border-box";
    var t=null;
    inp.addEventListener("input",function(){ var v=this.value; clearTimeout(t); t=setTimeout(function(){ state.qo=v; renderOffers(); },150); });
    gq.appendChild(inp); list.appendChild(gq);

    var stMap={};
    try{ stores().forEach(function(st){ if(st&&st.name) stMap[st.name]=(st._count!=null?st._count:((st.offers||[]).length)); }); }catch(e){}
    var sts=Object.keys(stMap).map(function(k){ return {v:k,n:stMap[k]}; }).sort(function(a,b){ return b.n-a.n; }).slice(0,16);
    var stTotal=0; Object.keys(stMap).forEach(function(k){ stTotal+=stMap[k]; });
    group(list,"المتجر — إجمالي عروضه",sts,function(box){
      var all=el("button","fxc"+(state.store==="all"?" on":"")); all.type="button";
      all.appendChild(document.createTextNode("كل المتاجر")); all.appendChild(el("span","n",fmt(stTotal)));
      all.onclick=function(){ state.store="all"; renderOffers(); buildSheet(); };
      box.appendChild(all);
      sts.forEach(function(it){
        var on=state.store===it.v;
        var b=el("button","fxc"+(on?" on":"")); b.type="button";
        b.appendChild(document.createTextNode(it.v)); b.appendChild(el("span","n",fmt(it.n)));
        b.onclick=function(){ state.store=on?"all":it.v; renderOffers(); buildSheet(); };
        box.appendChild(b);
      });
    });

    var oneStore=(state.store&&state.store!=="all");
    var cats=oneStore?counts("cat",function(o){ return o.category; }).slice(0,14):catNames();
    group(list,oneStore?("القسم — داخل "+state.store):"القسم — اختار متجر تشوف عدده",cats,function(box){
      var all=el("button","fxc"+(state.cat==="all"?" on":"")); all.type="button";
      all.appendChild(document.createTextNode("كل الأقسام"));
      if(oneStore) all.appendChild(el("span","n",fmt(poolSkip("cat").length)));
      all.onclick=function(){ state.cat="all"; renderOffers(); buildSheet(); };
      box.appendChild(all);
      cats.forEach(function(it){
        var on=state.cat===it.v;
        var b=el("button","fxc"+(on?" on":"")); b.type="button";
        b.appendChild(document.createTextNode(it.v));
        if(it.n!==null&&it.n!==undefined) b.appendChild(el("span","n",fmt(it.n)));
        b.onclick=function(){ state.cat=on?"all":it.v; renderOffers(); buildSheet(); };
        box.appendChild(b);
      });
    });

    var discs=[10,20,30,40,50].map(function(d){ return {v:d,n:poolSkip("disc").filter(function(o){ return (o.disc||0)>=d; }).length}; });
    group(list,"الخصم",discs,function(box){
      discs.forEach(function(it){
        var on=(state.discMin||0)===it.v;
        var b=el("button","fxc"+(on?" on":"")); b.type="button";
        b.appendChild(document.createTextNode(fmt(it.v)+"٪+")); b.appendChild(el("span","n",fmt(it.n)));
        b.onclick=function(){ state.discMin=on?0:it.v; renderOffers(); buildSheet(); };
        box.appendChild(b);
      });
    });

    var times=[1,3,7,30].map(function(d){ var cut=Date.now()-d*864e5; return {v:d,n:poolSkip("time").filter(function(o){ return o.seen&&Date.parse(o.seen)>=cut; }).length}; });
    group(list,"الوقت",times,function(box){
      times.forEach(function(it){
        var on=(state.sinceDays||0)===it.v;
        var b=el("button","fxc"+(on?" on":"")); b.type="button";
        b.appendChild(document.createTextNode(it.v===1?"آخر ٢٤ ساعة":("آخر "+fmt(it.v)+" أيام"))); b.appendChild(el("span","n",fmt(it.n)));
        b.onclick=function(){ state.sinceDays=on?0:it.v; renderOffers(); buildSheet(); };
        box.appendChild(b);
      });
    });

    var gso=el("div","fxg"); gso.appendChild(el("h4",null,"الترتيب"));
    var sel=document.createElement("select"); sel.setAttribute("aria-label","ترتيب العروض");
    [["disc","أعلى خصم"],["price-asc","السعر: من الأرخص"],["price-desc","السعر: من الأغلى"],["new","الأحدث"],["old","الأقدم"]].forEach(function(o){
      var op=document.createElement("option"); op.value=o[0]; op.textContent=window.__optLabel(o[1]); if((state.osort||"disc")===o[0]) op.selected=true; sel.appendChild(op);
    });
    sel.onchange=function(){ state.osort=this.value; var o=$("osort"); if(o) o.value=this.value; renderOffers(); };
    gso.appendChild(sel); list.appendChild(gso);

    var done=$("ofSheetDone"); if(done) done.textContent="وريني "+fmt(poolSkip(null).length)+" عرض من المحمّل";
  }
  function openSheet(){ var s=$("ofSheet"); if(!s) return; buildSheet(); s.classList.add("on"); document.body.classList.add("fxlock"); }
  function closeSheet(){ var s=$("ofSheet"); if(!s) return; s.classList.remove("on"); document.body.classList.remove("fxlock"); }

  /* empty state */
  function countWithout(fn){ var s=snap(); fn(); var n=poolSkip(null).length; applySnap(s); return n; }
  function renderEmpty(host){
    host.innerHTML="";
    var wrap=el("div",null,""); wrap.className="fxempty";
    wrap.appendChild(el("div",null,"مفيش عروض بالفلاتر دي."));
    var tips=[];
    if(nz(state.pmax)!=null){
      var cand=Math.round(Number(state.pmax)*1.2);
      var n1=countWithout(function(){ state.pmax=cand; });
      if(n1>0) tips.push({t:"أوسّع السعر لحد "+eg(cand)+" → "+fmt(n1)+" عرض", act:function(){ state.pmax=cand; }});
    }
    var best=null;
    chips().forEach(function(c){ var n=countWithout(c.off); if(!best||n>best.n) best={n:n,t:c.t,act:c.off}; });
    if(best&&best.n>0) tips.push({t:"شيل «"+best.t+"» → "+fmt(best.n)+" عرض", act:best.act});
    tips.slice(0,3).forEach(function(tp){
      var b=el("button","fxbtn",tp.t); b.type="button";
      b.onclick=function(){ tp.act(); paint(); renderOffers(); };
      wrap.appendChild(b);
    });
    var clr=el("button","fxbtn pri","مسح كل الفلاتر"); clr.type="button"; clr.onclick=clearAll;
    wrap.appendChild(clr);
    host.appendChild(wrap);
  }
  function renderCounter(){
    var oc=$("offersCount"); if(!oc) return;
    /* 2026-12-28: في «شوف كل العروض» العدّاد بيتكتب من paintAll بالفهرس الكامل —
       renderCounter كان بيعدّي بعده ويكتب أرقام الـ٦٠٧ المحمّلين («١٢٠ من ١٥» بدل «١٢٠ من ١٥٦٠») */
    try{ if(state.offAll) return; }catch(e){}
    /* 2026-12-28: كان بيعدّ الصفوف اللي جوه .scard بس — في العرض الكامل الصفوف مش جوه .scard فكان يطلع ٠ */
    var drawn=document.querySelectorAll("#offers .offerrow, #offers .orow").length;
    var total=rows().length;
    var filtered=poolSkip(null).length;
    oc.hidden=false;
    oc.textContent="";
    var _oen=(window.__isEn&&window.__isEn());
    if(!total){ oc.textContent=_oen?(offersLoaded?"No offers in this filter":"Offers are still loading…"):(offersLoaded?"مفيش عروض في الفلتر ده":"العروض لسه بتحمّل…"); return; }
    if(!filtered){ oc.textContent=_oen?("No results — 0 of "+fmt(total)+" results"):("مفيش نتايج — ٠ من "+fmt(total)+" نتيجة"); return; }
    /* رقم واحد للحقيقة (الكتالوج من counts.json)، والباقي مسمّى: بتشوف / محمّل */
    var _cat=(typeof COUNTS.offers==="number")?COUNTS.offers:total;
    var _den=(filtered||total);
    var line=(window.__isEn&&window.__isEn())?("Showing "+fmt(drawn)+" of "+fmt(_den)+" results"):("بتشوف "+fmt(drawn)+" من "+fmt(_den)+" نتيجة");
    oc.appendChild(document.createTextNode(line));
    try{ var _vr=window.__OFFERS_VERIFIED; if(_vr){ var _sp=document.createElement("span");
      _sp.style.cssText="display:block;font-weight:700;font-size:.8rem;color:var(--muted);margin-top:2px";
      _sp.textContent=fmt(_vr.rows)+" عرض سعر من "+fmt(_vr.stores)+" متجر";
      oc.appendChild(_sp); } }catch(e){}
  }
  var sheetT=null;
  function afterRender(){
    if(!built){ calc(); build(); }
    var sh=$("ofSheet");
    if(sh && sh.classList.contains("on")){ if(sheetT) clearTimeout(sheetT); sheetT=setTimeout(function(){ try{ buildSheet(); }catch(e){} },150); }
    var emp=$("offersEmpty");
    if(emp && !emp.hidden && !poolSkip(null).length && rows().length) renderEmpty(emp);
    renderSummary(); renderQuick(); renderOpen(); renderCounter(); save();
  }
  function init(){
    savedSnap=loadSaved();
    var mark=function(e){ try{ if(e.target&&e.target.closest&&e.target.closest("#panel-offers .filters,.fxsheet")) userTouched=true; }catch(err){} };
    document.addEventListener("click",mark,true);
    document.addEventListener("input",mark,true);
    var op=$("ofOpen"); if(op) op.onclick=openSheet;
    var d=$("ofSheetDone"); if(d) d.onclick=closeSheet;
    var b=$("ofSheetBack"); if(b) b.onclick=closeSheet;
    var x=$("ofSheetX"); if(x) x.onclick=closeSheet;
    document.addEventListener("keydown",function(e){ if(e.key==="Escape") closeSheet(); });
    document.addEventListener("pointerdown",function(e){ if(e.target&&e.target.type==="range") dragging=true; },true);
    document.addEventListener("pointerup",function(){ if(dragging){ dragging=false; paint(); } },true);
    try{ window.__FXOFF={ state:function(){ return snap(); }, count:function(){ return poolSkip(null).length; }, reset:function(){ clearAll(); }, domain:function(){ return D; } }; }catch(e){}
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",init); else init();
  return {afterRender:afterRender, anySmart:anySmart, passSmart:passSmart, passOne:passOne, clearAll:clearAll, openSheet:openSheet};
})();


})();

try{window.__APPEND=Math.round(performance.now());}catch(e){}

/* aqar-fix inlined — كان طلب منفصل ووصل ١٠٨٠٠ مللي مرة */
/* =====================================================================
   aqar-fix.js — باتش عيوب الموبايل، موقع «لاقيهالي»
   مراجعة ٢٥ ديسمبر ٢٠٢٦ على البيلد 2026-12-25-0922-6b944e

   كل بلوك معلَّم برقم العيب (D#). الملف مش بيعمل أي طلب شبكة
   ومش بيغيّر داتا — بس تعديلات عرض على DOM.

   التحميل: <script src="aqar-fix.js" defer></script> قبل </body>
   ===================================================================== */
(function () {
  'use strict';
  var mq = window.matchMedia('(max-width: 700px)');

  /* -------------------------------------------------------------------
     D21 — placeholder البحث «دوّر في الموقع… أو روح لقسم» مقطوع
     (١٦١px نص في ١٣٨px صندوق). لو مش داخل، بنقصّره لنص كامل.
     ------------------------------------------------------------------- */
  function fixPlaceholder() {
    var el = document.getElementById('hdrFieldPh');
    if (!el || el.dataset.aqShort) return;
    if (el.scrollWidth > el.clientWidth + 2) {
      el.textContent = 'دوّر في الموقع…';
      el.dataset.aqShort = '1';
    }
  }

  /* -------------------------------------------------------------------
     D3 — الأزرار العائمة: تختفي وهي نازلة بالسكرول، ترجع لما تقف
     أو تطلع. الـCSS بيحطها فوق الشريط السفلي؛ ده بس بيشيل التغطية
     وهي بتقرا.
     ------------------------------------------------------------------- */
  function scrollHide() {
    var last = window.pageYOffset, t = null, down = false;
    function set(v) {
      if (v === down) return;
      down = v;
      document.body.classList.toggle('aq-scroll-down', v);
    }
    window.addEventListener('scroll', function () {
      var y = window.pageYOffset;
      var dy = y - last;
      if (Math.abs(dy) > 6) {
        set(dy > 0 && y > 240);
        last = y;
      }
      clearTimeout(t);
      t = setTimeout(function () { set(false); }, 400); /* وقف السكرول → ترجع */
    }, { passive: true });
  }

  /* -------------------------------------------------------------------
     D26 — صفحة العقارات بتكبر لـ٤٥٨٬٦٢٤px و١١٨٨ كارت مع التمرير
     (infinite scroll بـ٢٤ كارت كل مرة). الحد هنا ١٢٠ كارت، وبعد كده
     زرار «شوف المزيد» هو اللي بيزوّد — الترقيم مش بيتلمس، الداتا
     كلها لسه موجودة، بس مش بتترسم كلها مرة واحدة.
     الإصلاح الأساسي في index.html (سطر aptShown)؛ ده شبكة أمان
     لو الصفحة اتحدّثت والسطر رجع.
     ------------------------------------------------------------------- */
  function capApts() {
    var n = 0;
    var iv = setInterval(function () {
      n++;
      if (n > 14) return clearInterval(iv);
      var box = document.getElementById('aptsList') || document.querySelector('#apts .grid, #apts');
      if (!box) return;
      var cards = box.getElementsByClassName('card');
      if (cards.length > 130) {
        for (var i = 130; i < cards.length; i++) cards[i].style.display = 'none';
      }
    }, 500);
  }


  /* -------------------------------------------------------------------
     D3 — شريحة «أذكار الصباح» كانت عائمة فوق نص الكروت. بقت بانر في
     التدفق تحت الشريط الإخباري: مش فوق أي كارت ولا زرار، وبتظهر
     مرة واحدة في الجلسة، وليها زر قفل.
     ------------------------------------------------------------------- */
  var adhShown = false;
  function dockAdhkar() {
    var el = document.getElementById('adRem');
    if (!el) return;
    var tk = document.getElementById('tickerBar');
    if (tk && el.previousElementSibling !== tk) {
      tk.insertAdjacentElement('afterend', el);
    }
    el.classList.add('aq-inflow');
    /* «مش بيظهر» ≠ «اتقفل»: الشيب يظهر طول ما adhkar.js شايفه مستحق (كلاس on)
       والقفل بس بإيد المستخدم (dataset.aqdismiss) — الـinline display:none القديم
       كان بيخفي الشيب نهائي في تاني زيارة للجلسة حتى لو on موجود. */
    var dismissed = false;
    try { dismissed = sessionStorage.getItem('aq_adrem_dismissed') === '1'; } catch (e) {}
    if (dismissed || el.dataset.aqdismiss === '1') { el.style.display = 'none'; return; }
    /* مستطيل فاضي بعلامة × = عنصر ميت. مايتعرضش غير لما يبقى فيه نص فعلًا */
    var _hasText = (el.textContent||'').trim().length > 0;
    el.style.display = (el.classList.contains('on') && _hasText) ? 'inline-flex' : 'none';
    /* في LTR الشيب بيلزق في x0 — بنحط الهامش inline (قواعد css/app.css مش موثوقة بعد أكتر من <style>) */
    try{
      var _ltr=(getComputedStyle(document.documentElement).direction!=="rtl");
      if(_ltr){ el.style.marginLeft=Math.max(14,Math.round((window.innerWidth-1180)/2))+"px"; el.style.marginRight="0"; }
      else { el.style.marginLeft="0"; }
    }catch(e){}
    if (!adhShown) {
      adhShown = true;
      el.addEventListener('click', function () {
        el.style.display = 'none'; el.dataset.aqdismiss = '1';
        try { sessionStorage.setItem('aq_adrem_dismissed', '1'); } catch (e) {}
      });
    }
  }
  /* adhkar.js بيتحمّل بعد window.load فبيخلق #adRem متأخر — بنعيد الـdock
     لحد ما يظهر (محدود ٣٠ ثانية) وإلا بيفضل position:fixed فوق الكروت. */
  (function(){
    var n=0, iv=setInterval(function(){
      n++;
      try{ dockAdhkar(); }catch(e){}
      var el=document.getElementById('adRem');
      if((el && el.classList.contains('aq-inflow')) || n>60) clearInterval(iv);
    }, 500);
  })();

  /* -------------------------------------------------------------------
     D1 — سطر الصلاة في شريط الصلاة بادئ بـ«الصلاة الجاية:» وبيتقصّ
     عند «دقيقة». بنشيل البادئة على الموبايل (نفس صياغة أحمد:
     «الظهر · فاضل ٢:٢٩ · القاهرة · ٠٩:٣٣»).
     ------------------------------------------------------------------- */
  function tidyNext() {
    var n = document.getElementById('pbNext');
    if (!n) return;
    var t = n.textContent || '';
    var p = 'الصلاة الجاية:';
    if (t.indexOf(p) === 0) n.textContent = t.slice(p.length).trim();
  }
  function watchNext() {
    tidyNext();
    var n = document.getElementById('pbNext');
    if (!n || n.__aqWatch) return;
    n.__aqWatch = 1;
    try {
      new MutationObserver(tidyNext).observe(n, { childList: true, characterData: true, subtree: true });
    } catch (e) {}
  }

  function init() {
    fixPlaceholder();
    if (mq.matches) { scrollHide(); capApts(); }
    dockAdhkar();
    watchNext();
    setTimeout(dockAdhkar, 900);
    setTimeout(dockAdhkar, 2600);
    setTimeout(watchNext, 900);
    setTimeout(watchNext, 2600);
    window.addEventListener('resize', fixPlaceholder);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

/* على الديسكتوب: شريط الموبايل السفلي يتحول فوتر عادي في آخر المحتوى */
document.addEventListener("DOMContentLoaded",function(){
  try{
    if(!window.matchMedia||!window.matchMedia("(min-width:1024px)").matches) return;
    var bb=document.getElementById("bottombar"); if(!bb) return;
    bb.classList.add("bbar-foot");
    var host=document.querySelector("main.wrap")||document.body;
    host.appendChild(bb);
  }catch(e){}
});

;
/* ==== adhan/adhan.js ==== */
/* الأذان — تشغيل تلقائي بمواقيت الصلاة المحفوظة في aq_prayer */
(function(){
  "use strict";
  if (window.__adhanReady) return;
  window.__adhanReady = true;

  var VOICES = [
    { id:"harak", fajr:false,
      ar:"عبد الناصر حرك", en:"Abdulnasser Harak",
      place_ar:"مصر", place_en:"Egypt",
      file:"adhan/harak.mp3",
      fb:["https://archive.org/download/adhan-from-egypt-abdulnasser-harak/Adhan%20from%20Egypt%20Abdulnasser%20Harak.mp3"],
      dur:213, bytes:2556387,
      lic:"Public Domain Mark 1.0",
      src:"https://archive.org/details/adhan-from-egypt-abdulnasser-harak" },
    { id:"suraihi", fajr:false,
      ar:"عبدالمجيد السريحي", en:"Abdulmajid al-Suraihi",
      place_ar:"مسجد قباء — المدينة المنورة", place_en:"Quba Mosque, Madinah",
      file:"adhan/suraihi.mp3",
      fb:["https://archive.org/download/zied_hadj_hassen1/%D8%A7%D9%84%D8%A3%D8%B0%D8%A7%D9%86%20%D8%A7%D9%84%D8%B9%D8%B0%D8%A8%20%D8%B9%D8%A8%D8%AF%D8%A7%D9%84%D9%85%D8%AC%D9%8A%D8%AF%20%D8%A7%D9%84%D8%B3%D8%B1%D9%8A%D8%AD%D9%8A%20%20%D9%85%D8%A4%D8%B0%D9%86%20%D9%85%D8%B3%D8%AC%D8%AF%20%D9%82%D8%A8%D8%A7%D8%A1.mp3"],
      dur:206, bytes:2478334,
      lic:"Public Domain Mark 1.0",
      src:"https://archive.org/details/zied_hadj_hassen1" },
    { id:"makkah", fajr:false,
      ar:"أذان مكة المكرمة", en:"Makkah Adhan",
      place_ar:"مكة المكرمة", place_en:"Makkah",
      file:"adhan/makkah.mp3",
      fb:["https://archive.org/download/MakkahAzan-ramadan/MakkahAzan-ramadan.mp3"],
      dur:280, bytes:3358869,
      lic:"CC0 1.0",
      src:"https://archive.org/details/MakkahAzan-ramadan" },
    { id:"doha", fajr:false,
      ar:"أذان الدوحة", en:"Doha Adhan",
      place_ar:"الدوحة — قطر", place_en:"Doha, Qatar",
      file:"adhan/doha.mp3",
      fb:["https://archive.org/download/adhan.recordings.from.doha.qatar/Adhan_Doha_Qatar_02_Dhuhr_Adhan.mp3"],
      dur:178, bytes:2390241,
      lic:"Public Domain Mark 1.0",
      src:"https://archive.org/details/adhan.recordings.from.doha.qatar" },
    { id:"adlan", fajr:false,
      ar:"عدلان فرقاني", en:"Adlan Fergani",
      place_ar:"قسنطينة — الجزائر", place_en:"Constantine, Algeria",
      file:"adhan/adlan.mp3",
      fb:["https://archive.org/download/20200117_20200117_0734/%D8%A3%D8%B0%D8%A7%D9%86_%D8%B9%D8%AF%D9%84%D8%A7%D9%86.mp3"],
      dur:193, bytes:2318778,
      lic:"Public Domain Mark 1.0",
      src:"https://archive.org/details/20200117_20200117_0734" },
    { id:"fajr_makkah", fajr:true,
      ar:"أذان الفجر — مكة المكرمة", en:"Makkah Fajr Adhan",
      place_ar:"مكة المكرمة", place_en:"Makkah",
      file:"adhan/fajr_makkah.mp3",
      fb:["https://archive.org/download/28MayFajrAdhanMakkah/28MayFajrAdhanMakkah.mp3"],
      dur:288, bytes:3521839,
      lic:"CC0 1.0",
      src:"https://archive.org/details/28MayFajrAdhanMakkah" },
    { id:"fajr_fouad", fajr:true,
      ar:"أذان الفجر — فؤاد عدنان", en:"Fouad Adan Fajr Adhan",
      place_ar:"أذان الفجر", place_en:"Fajr",
      file:"adhan/fajr_fouad.mp3",
      fb:["https://archive.org/download/AdanAlfajrFouadAdan/Mp32.mp3"],
      dur:138, bytes:1661746,
      lic:"Public Domain Mark 1.0",
      src:"https://archive.org/details/AdanAlfajrFouadAdan" }
  ];

  var PRAYERS = [["Fajr","الفجر","Fajr"],["Dhuhr","الظهر","Dhuhr"],["Asr","العصر","Asr"],["Maghrib","المغرب","Maghrib"],["Isha","العشاء","Isha"]];
  var LS_ON="aq_adhan_on", LS_VOICE="aq_adhan_voice", LS_LAST="aq_adhan_last";
  var LS_VOL="aq_adhan_vol", LS_PRE="aq_adhan_pre", LS_PRE_LAST="aq_adhan_pre_last";
  function voiceFor(p){ return read("aq_adhan_voice_"+p) || ""; }
  function enabledFor(p){ return read("aq_adhan_on_"+p)!=="0"; }
  function volPct(){ var v=parseInt(read(LS_VOL)||"100",10); return isFinite(v)?Math.max(0,Math.min(100,v)):100; }
  function preMin(){ var v=parseInt(read(LS_PRE)||"0",10); return (v===5||v===10)?v:0; }
  var SILENT="data:audio/wav;base64,UklGRiQFAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAFAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==";

  function L(){ try{ return localStorage.getItem("aq_lang")==="en"?"en":"ar"; }catch(e){ return "ar"; } }
  function T(ar,en){ return L()==="en"?en:ar; }
  function read(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function write(k,v){ try{ if(v==null) localStorage.removeItem(k); else localStorage.setItem(k,v); }catch(e){} }
  function num(n){ var s=String(n); return L()==="en"?s:s.replace(/[0-9]/g,function(d){ return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }
  function pad2(n){ return (n<10?"0":"")+n; }
  function byId(id){ for(var i=0;i<VOICES.length;i++){ if(VOICES[i].id===id) return VOICES[i]; } return null; }
  function voiceName(v){ return v?(L()==="en"?(v.en||v.ar):(v.ar||v.en)):""; }
  function voicePlace(v){ return v?(L()==="en"?(v.place_en||""):(v.place_ar||"")):""; }
  function mins(s){ var p=String(s||"").split(":"); return (parseInt(p[0],10)||0)*60+(parseInt(p[1],10)||0); }

  function tzNow(tz){
    try{
      var f=new Intl.DateTimeFormat("en-CA",{timeZone:tz,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hour12:false});
      var o={}; f.formatToParts(new Date()).forEach(function(p){ o[p.type]=p.value; });
      var h=parseInt(o.hour,10)%24;
      return { date:o.year+"-"+o.month+"-"+o.day, mins:h*60+parseInt(o.minute,10) };
    }catch(e){ var d=new Date(); return { date:d.toISOString().slice(0,10), mins:d.getHours()*60+d.getMinutes() }; }
  }
  function cache(){
    try{
      var c=JSON.parse(localStorage.getItem("aq_prayer")||"null");
      if(!c||!c.timings) return null;
      for(var i=0;i<PRAYERS.length;i++){ if(!/^\d{1,2}:\d{2}/.test(String(c.timings[PRAYERS[i][0]]||""))) return null; }
      return { timings:c.timings, tz:c.timezone||"Africa/Cairo", date:c.date||"" };
    }catch(e){ return null; }
  }
  function dayNo(dateStr){
    var p=String(dateStr||"").split("-"); if(p.length!==3) return 0;
    return Math.floor(Date.UTC(+p[0],+p[1]-1,+p[2])/86400000);
  }
  function pickVoice(prayer, dateStr){
    var per=voiceFor(prayer); if(per){ var pv=byId(per); if(pv) return pv; }
    var chosen=read(LS_VOICE);
    if(chosen && chosen!=="auto"){ var v=byId(chosen); if(v) return v; }
    var list=VOICES.filter(function(v){ return prayer==="Fajr"?v.fajr:!v.fajr; });
    if(!list.length) list=VOICES;
    var n=dayNo(dateStr);
    return list[((n%list.length)+list.length)%list.length];
  }
  function nextPrayer(c){
    if(!c) return null;
    var now=tzNow(c.tz), best=null;
    for(var i=0;i<PRAYERS.length;i++){
      var m=mins(c.timings[PRAYERS[i][0]]);
      if(m>now.mins && (!best || m<best.mins)) best={ key:PRAYERS[i][0], ar:PRAYERS[i][1], en:PRAYERS[i][2], mins:m };
    }
    return best?{ p:best, now:now }:{ p:{ key:"Fajr", ar:"الفجر", en:"Fajr", mins:mins(c.timings.Fajr)+1440 }, now:now, tomorrow:true };
  }

  /* ---------- مشغل واحد للصوت ---------- */
  var A=null, playing=null, token=0, hardTimer=null, fbQueue=[], pending=null, barMode="";
  function ensureAudio(){
    if(A) return A;
    A=document.createElement("audio");
    A.id="adhanAudio"; A.preload="auto"; A.setAttribute("playsinline","");
    A.style.cssText="position:absolute;width:0;height:0;opacity:0;pointer-events:none";
    A.volume=Math.max(0,Math.min(1,volPct()/100));
    document.body.appendChild(A);
    A.addEventListener("ended",function(){ finish(); });
    A.addEventListener("error",function(){ nextFallback(); });
    A.addEventListener("timeupdate",paintBar);
    A.addEventListener("loadedmetadata",paintBar);
    return A;
  }
  function stopOthers(){
    try{ if(window.__aqStop) window.__aqStop(); }catch(e){}
    try{ if(window.__islStop) window.__islStop(); }catch(e){}
    try{ var ia=document.getElementById("introAudio"); if(ia&&!ia.paused) ia.pause(); }catch(e){}
  }
  function nextFallback(){
    if(!playing) return;
    if(fbQueue.length){ var nx=fbQueue.shift(); try{ A.src=nx; A.play(); }catch(e){} return; }
    failPlay();
  }
  function failPlay(){
    var p=playing; stop();
    if(p){ pending={ voice:p.voice, prayer:p.prayer }; barMode="error"; showBar(); }
  }
  function playVoice(v, prayer){
    if(!v) return;
    var a=ensureAudio();
    stopOthers();
    token++;
    playing={ voice:v, prayer:prayer||"" };
    fbQueue=(v.fb||[]).slice();
    pending=null;
    try{ a.pause(); }catch(e){}
    a.src=v.file; a.currentTime=0;
    barMode="play"; showBar();
    var my=token;
    if(window.AQ_AUDIO_STOP_ALL) window.AQ_AUDIO_STOP_ALL(a);
    var pr = a.play();
    if(pr&&pr.catch) pr.catch(function(err){
      if(my!==token) return;
      if(err && (err.name==="NotAllowedError"||err.name==="SecurityError")){ blocked(v,prayer); }
      else if(err && err.name!=="AbortError"){ nextFallback(); }
    });
    clearTimeout(hardTimer);
    hardTimer=setTimeout(function(){ if(playing) stop(); },((v.dur||300)+25)*1000);
    armGestures();
    paintCard();
  }
  function blocked(v,prayer){
    playing=null;
    pending={ voice:v, prayer:prayer };
    barMode="blocked"; showBar(); paintCard();
  }
  function finish(){
    playing=null; pending=null; clearTimeout(hardTimer);
    disarmGestures(); hideBar(); paintCard();
  }
  function stop(){
    token++;
    clearTimeout(hardTimer);
    if(A){ try{ A.pause(); A.removeAttribute("src"); A.load(); }catch(e){} }
    playing=null; pending=null;
    disarmGestures(); hideBar(); paintCard();
  }
  function isPlaying(){ return !!playing; }

  /* ---------- الإيقاف بأي مفتاح / أي لمسة ---------- */
  var armed=false;
  function onKey(e){
    if(!playing) return;
    if(e && (e.ctrlKey||e.metaKey||e.altKey)) return;
    stop();
  }
  function onTap(e){
    if(!playing) return;
    var t=e.target;
    if(t && t.closest && t.closest("#adhanBar")) return;
    stop();
  }
  function armGestures(){
    if(armed) return; armed=true;
    document.addEventListener("keydown",onKey,true);
    document.addEventListener("pointerdown",onTap,true);
    document.addEventListener("touchstart",onTap,true);
  }
  function disarmGestures(){
    if(!armed) return; armed=false;
    document.removeEventListener("keydown",onKey,true);
    document.removeEventListener("pointerdown",onTap,true);
    document.removeEventListener("touchstart",onTap,true);
  }
  function unlock(){
    if(playing) return;
    try{
      var a=ensureAudio();
      a.src=SILENT;
      if(window.AQ_AUDIO_STOP_ALL) window.AQ_AUDIO_STOP_ALL(a);
      var p = a.play();
      /* مش بنقفل المشغّل غير لو لسه على الصوت الصامت — لو الأذان بدأ في الوقت ده منقفلوش */
      if(p&&p.then) p.then(function(){
        if(playing) return;
        if(a.src!==SILENT) return;
        try{ a.pause(); a.removeAttribute("src"); a.load(); }catch(e){}
      }).catch(function(){});
    }catch(e){}
  }
  var unlockedOnce=false;
  function firstGesture(e){
    if(unlockedOnce) return;
    /* لو الضغطة على زرار الأذان نفسه، سيبها للزرار — عشان الـplay بتاعه ياخد الـgesture (سفاري بيلغيها بعد play تاني) */
    var t=e&&e.target;
    if(t&&t.closest&&t.closest("#adhanGo")) return;
    unlockedOnce=true;
    unlock();
    document.removeEventListener("pointerdown",firstGesture,true);
    document.removeEventListener("keydown",firstGesture,true);
    document.removeEventListener("touchstart",firstGesture,true);
  }
  document.addEventListener("pointerdown",firstGesture,true);
  document.addEventListener("keydown",firstGesture,true);
  document.addEventListener("touchstart",firstGesture,true);

  /* ---------- الشكل ---------- */
  var CSS = ""
  + "#adhanCard{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:11px 12px;margin:10px 0 12px;box-shadow:var(--shadow);font-family:inherit}"
  + "#adhanCard .ah{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 8px}"
  + "#adhanCard .ah b{font-size:.95rem;color:var(--ink)}"
  + "#adhanCard .ah svg{width:20px;height:20px;color:var(--brand);flex:0 0 auto}"
  + "#adhanCard .tag{font-size:.7rem;font-weight:800;padding:2px 9px;border-radius:999px;background:var(--chip);color:var(--brand);border:1px solid var(--line)}"
  + "#adhanCard .tag.off{color:var(--muted)}"
  + "#adhanCard .r{display:flex;align-items:center;gap:8px;flex-wrap:wrap}"
  + "#adhanCard select{flex:1 1 130px;min-width:0;min-height:44px;font-family:inherit;font-weight:700;font-size:.84rem;padding:0 10px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink)}"
  + "#adhanCard .sw{flex:0 0 auto;display:flex;align-items:center;gap:7px;font-size:.78rem;font-weight:800;color:var(--ink);min-height:44px;padding:0 10px;cursor:pointer;white-space:nowrap;border:1px solid var(--line);border-radius:12px;background:var(--chip)}"
  + "#adhanCard .sw input{width:20px;height:20px;accent-color:var(--brand);margin:0}"
  + "#adhanCard .go{flex:0 0 auto;border:0;background:var(--brand);color:#fff;font-family:inherit;font-weight:900;font-size:.84rem;padding:0 16px;min-height:44px;border-radius:12px;cursor:pointer;white-space:nowrap}"
  + "#adhanCard .go.off{background:var(--accent)}"
  + "#adhanCard .nx{flex:1 1 100%;font-size:.78rem;color:var(--muted);line-height:1.7;margin-top:6px}"
  + "#adhanCard .nx b{color:var(--ink)}"
  + "#adhanCard .nx .l2{display:block;margin-top:3px}"
  + "#adhanCard .hint{font-size:.72rem;color:var(--muted);line-height:1.7;margin-top:5px;border-top:1px dashed var(--line);padding-top:6px}"
  + "#adhanBar{position:fixed;left:8px;right:8px;bottom:calc(72px + env(safe-area-inset-bottom));z-index:200;max-width:520px;margin:0 auto;display:none;align-items:center;gap:9px;box-sizing:border-box;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:8px 10px;box-shadow:0 14px 34px -18px rgba(8,38,36,.55)}"
  + "#adhanBar.on{display:flex}"
  + "#adhanBar .x{flex:0 0 auto;width:44px;height:44px;border:1px solid var(--line);border-radius:12px;background:var(--chip);color:var(--ink);font-family:inherit;font-size:1.1rem;font-weight:900;line-height:1;cursor:pointer;display:flex;align-items:center;justify-content:center}"
  + "#adhanBar .m{flex:1 1 auto;min-width:0}"
  + "#adhanBar .nm{font-size:.82rem;font-weight:900;color:var(--ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"
  + "#adhanBar .sb{font-size:.72rem;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:2px}"
  + "#adhanBar .tr{height:6px;border-radius:999px;background:var(--line);overflow:hidden;margin-top:6px}"
  + "#adhanBar .fl{height:100%;width:0;background:var(--brand);border-radius:999px;transition:width .25s linear}"
  + "#adhanBar .pb{flex:0 0 auto;border:0;background:var(--brand);color:#fff;font-family:inherit;font-weight:900;font-size:.8rem;padding:0 14px;min-height:44px;border-radius:12px;cursor:pointer;white-space:nowrap}"
  + "#adhanBar .pb.hide{display:none}"
  + "@media(max-width:560px){#adhanCard{padding:10px}#adhanCard .go{flex:1 1 auto}#adhanBar{bottom:calc(68px + env(safe-area-inset-bottom))}}"
  + "#adhanCard.adhan-hdr{display:inline-flex;flex-wrap:nowrap;align-items:center;gap:6px;margin:0;padding:0;background:none;border:0;box-shadow:none;opacity:1;filter:none;color:#0b3d38}"
  + "#adhanCard.adhan-hdr .go{min-height:44px;padding:0 12px;border-radius:999px;border:1px solid #b9d3ce;background:#fff;color:#0b3d38 !important;opacity:1 !important;font-family:inherit;font-weight:900;font-size:12px;line-height:1;cursor:pointer;flex:0 0 auto;white-space:nowrap}"
  + "#adhanCard.adhan-hdr .go.on{background:var(--brand);color:#fff}"
  + "#adhanCard.adhan-hdr .sw{display:inline-flex;align-items:center;gap:5px;min-height:44px;color:#0b3d38 !important;opacity:1 !important;font-family:inherit;font-weight:900;font-size:12px;line-height:1;flex:0 0 auto;white-space:nowrap;cursor:pointer}"
  + "#adhanCard.adhan-hdr .sw input{width:20px;height:20px;margin:0;flex:0 0 auto}"
  + "#adhanCard.adhan-hdr #adhanNext,#adhanCard.adhan-hdr #adhanHint,#adhanCard.adhan-hdr #adhanTitle,#adhanCard.adhan-hdr #adhanTag,#adhanCard.adhan-hdr #adhanVoice{display:none}";

  var card=null, bar=null, els={};
  function injectCss(){
    if(document.getElementById("adhanCss")) return;
    var s=document.createElement("style"); s.id="adhanCss"; s.textContent=CSS;
    (document.head||document.documentElement).appendChild(s);
  }
  function buildCard(){
    var pb=document.getElementById("pbPlay");
    var host=pb&&pb.parentNode?pb.parentNode:null;
    if(!host || document.getElementById("adhanCard")) return;
    card=document.createElement("div");
    card.id="adhanCard"; card.className="adhan-hdr";
    card.innerHTML='<button type="button" class="go" id="adhanGo" aria-label="اسمع الأذان">▶ الأذان</button>'
      + '<span id="adhanTitle" hidden>الأذان</span><span class="tag" id="adhanTag" hidden>تلقائي</span>'
      + '<div class="nx" id="adhanNext" hidden></div><div class="hint" id="adhanHint" hidden></div>';
    if(pb.nextSibling) host.insertBefore(card, pb.nextSibling); else host.appendChild(card);
    els.auto=null;
    els.go=card.querySelector("#adhanGo");
    els.next=card.querySelector("#adhanNext");
    els.tag=card.querySelector("#adhanTag");
    els.hint=card.querySelector("#adhanHint");
    els.title=card.querySelector("#adhanTitle");
    els.sw=card.querySelector("#adhanSwText");
    els.go.addEventListener("click",function(){
      if(isPlaying()){ stop(); return; }
      var c=cache(), nx=nextPrayer(c);
      var prayer=nx&&nx.p?nx.p.key:"Dhuhr";
      playVoice(pickVoice(prayer,(c&&c.date)||tzNow("Africa/Cairo").date), prayer);
    });
  }
  function voiceOptions(sel){
    var html='<option value="auto">'+T("تلقائي — يتغير كل يوم","Auto — changes daily")+'</option>';
    VOICES.forEach(function(v){
      html+='<option value="'+v.id+'"'+(sel===v.id?" selected":"")+'>'+voiceName(v)+(voicePlace(v)?(" — "+voicePlace(v)):"")+'</option>';
    });
    return html;
  }
  function fillVoices(){
    var rows=document.querySelectorAll("#adhanSet select[data-prayer]");
    for(var i=0;i<rows.length;i++){
      var k=rows[i].getAttribute("data-prayer");
      rows[i].innerHTML=voiceOptions(voiceFor(k)||"");
    }
  }
  function buildBar(){
    if(document.getElementById("adhanBar")){ bar=document.getElementById("adhanBar"); return; }
    bar=document.createElement("div");
    bar.id="adhanBar"; bar.setAttribute("role","region"); bar.setAttribute("aria-label","الأذان");
    bar.className="aqp";
    var RATES=[0.75,1,1.25,1.5,2];
    function rateLbl(v){ return String(v).replace(".", "٫")+"×"; }
    bar.innerHTML=
      '<div class="lqp-t" id="adhanBarName"></div>'
      +'<div class="lqp-seek"><span class="lqp-time" id="adhanBarCur">٠:٠٠</span>'
      +'<input type="range" id="adhanBarSeek" min="0" max="1000" value="0" aria-label="شريط التقدم">'
      +'<span class="lqp-time" id="adhanBarDur">٠:٠٠</span></div>'
      +'<div class="lqp-ctl">'
      +'<button type="button" id="adhanBarX" aria-label="إيقاف الأذان">✕</button>'
      +'<button type="button" id="adhanBarBack" aria-label="رجوع ١٥ ثانية">⏮</button>'
      +'<button type="button" id="adhanBarPlay" aria-label="تشغيل أو إيقاف">⏸</button>'
      +'<button type="button" id="adhanBarFwd" aria-label="تقديم ١٥ ثانية">⏭</button>'
      +'<div class="lqp-rate" role="group" aria-label="سرعة التشغيل">'
      +RATES.map(function(v){ return '<button type="button" data-rate="'+v+'" aria-label="سرعة '+rateLbl(v)+'">'+rateLbl(v)+'</button>'; }).join('')
      +'</div>'
      +'<span class="lqp-vol"><input type="range" id="adhanBarVol" min="0" max="100" value="'+volPct()+'" aria-label="مستوى الصوت"></span>'
      +'<a id="adhanBarDl" download aria-label="تحميل الأذان" href="#">⬇</a>'
      +'</div>';
    document.body.appendChild(bar);
    document.getElementById("adhanBarX").addEventListener("click",function(ev){ ev.stopPropagation(); stop(); });
    document.getElementById("adhanBarPlay").addEventListener("click",function(ev){
      ev.stopPropagation();
      if(barMode==="blocked"||barMode==="error"){ if(pending){ var p=pending; pending=null; playVoice(p.voice,p.prayer); } return; }
      var a=ensureAudio();
      if(a.paused){ var pr=a.play(); if(pr&&pr.catch) pr.catch(function(){}); } else { try{ a.pause(); }catch(e){} }
    });
    document.getElementById("adhanBarBack").addEventListener("click",function(ev){ ev.stopPropagation(); seekStep(-15); });
    document.getElementById("adhanBarFwd").addEventListener("click",function(ev){ ev.stopPropagation(); seekStep(15); });
    var seekEl=document.getElementById("adhanBarSeek");
    seekEl.addEventListener("input",function(){
      var a=ensureAudio(); var d=a.duration;
      if(isFinite(d)&&d>0){ try{ a.currentTime=(+seekEl.value/1000)*d; }catch(e){} }
    });
    var volEl=document.getElementById("adhanBarVol");
    volEl.addEventListener("input",function(){ setVolPct(+volEl.value); });
    Array.prototype.forEach.call(bar.querySelectorAll(".lqp-rate button"),function(b){
      b.addEventListener("click",function(){
        var v=parseFloat(b.getAttribute("data-rate"))||1;
        var a=ensureAudio(); a.playbackRate=v;
        Array.prototype.forEach.call(bar.querySelectorAll(".lqp-rate button"),function(x){ x.classList.toggle("on",x===b); });
      });
    });
    var first=bar.querySelector('.lqp-rate button[data-rate="1"]'); if(first) first.classList.add("on");
  }

  /* ---------- قسم «إعدادات الأذان» تحت إسلامي ---------- */
  var SETCSS=""
  + "#adhanSet{background:var(--card);border:1px solid var(--line);border-radius:16px;box-shadow:var(--shadow);padding:12px;margin:0 0 12px;font-family:inherit}"
  + "#adhanSet h3{margin:0 0 4px;font-size:.95rem;color:var(--ink);font-weight:900}"
  + "#adhanSet .sub{font-size:.74rem;color:var(--muted);line-height:1.7;margin:0 0 8px}"
  + "#adhanSet .prow{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:6px 0;border-top:1px dashed var(--line)}"
  + "#adhanSet .prow:first-of-type{border-top:0}"
  + "#adhanSet .prow .pn{flex:0 0 auto;min-width:62px;font-size:.84rem;font-weight:900;color:var(--ink)}"
  + "#adhanSet .prow label{flex:0 0 auto;display:inline-flex;align-items:center;gap:6px;min-height:44px;font-size:.76rem;font-weight:800;color:var(--ink)}"
  + "#adhanSet .prow input[type=checkbox]{width:20px;height:20px;accent-color:var(--brand);margin:0}"
  + "#adhanSet select{flex:1 1 140px;min-width:0;min-height:44px;font-family:inherit;font-weight:700;font-size:.8rem;padding:0 8px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink)}"
  + "#adhanSet .row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 0;border-top:1px dashed var(--line)}"
  + "#adhanSet .row .lb{flex:0 0 auto;font-size:.8rem;font-weight:900;color:var(--ink)}"
  + "#adhanSet .row input[type=range]{flex:1 1 120px;min-width:0;height:44px;margin:0;accent-color:var(--brand)}"
  + "#adhanSet .seg{display:flex;gap:6px;flex:0 0 auto}"
  + "#adhanSet .seg button{min-width:48px;min-height:44px;border:1px solid var(--line);border-radius:12px;background:var(--chip);color:var(--ink);font-family:inherit;font-weight:900;font-size:.8rem;cursor:pointer}"
  + "#adhanSet .seg button.on{background:var(--brand);color:#fff;border-color:var(--brand)}"
  + "#adhanSet .try{min-height:44px;border:0;border-radius:12px;background:var(--brand);color:#fff;font-family:inherit;font-weight:900;font-size:.84rem;padding:0 18px;cursor:pointer;margin-top:8px}"
  + "#adhanSet .note{font-size:.72rem;color:var(--muted);line-height:1.7;margin:8px 0 0;border-top:1px dashed var(--line);padding-top:8px}"
  + "#adhanSet{display:none} #panel-islamic:not([hidden]) #adhanSet,#panel-adhan:not([hidden]) #adhanSet{display:block}"
  + "#adhanSet .swwrap{display:flex;align-items:center;gap:8px;min-height:44px;font-size:.84rem;font-weight:900;color:var(--ink);cursor:pointer}";
  function buildSettings(){
    if(document.getElementById("adhanSet")) return;
    var panel=document.getElementById("panel-islamic");
    if(!panel) return;
    if(!document.getElementById("adhanSetCss")){
      var st=document.createElement("style"); st.id="adhanSetCss"; st.textContent=SETCSS;
      (document.head||document.documentElement).appendChild(st);
    }
    var sec=document.createElement("section");
    sec.id="adhanSet"; sec.setAttribute("aria-label",T("إعدادات الأذان","Adhan settings"));
    var html='<h3>'+T("إعدادات الأذان","Adhan settings")+'</h3>'
      +'<p class="sub">'+T("الأذان بيشتغل والموقع مفتوح — سيب التاب مفتوح عشان تسمعه. لو المتصفح منع التشغيل، بيظهر زرار «شغّل الأذان».","The adhan plays while the site is open — keep this tab open to hear it.")+'</p>'
      +'<label class="swwrap"><input type="checkbox" id="asOn"> '+T("أذان تلقائي","Auto adhan")+'</label>';
    PRAYERS.forEach(function(p){
      html+='<div class="prow"><span class="pn">'+(L()==="en"?p[2]:p[1])+'</span>'
        +'<label><input type="checkbox" class="asOn" data-prayer="'+p[0]+'"> '+T("مفعّل","On")+'</label>'
        +'<select data-prayer="'+p[0]+'" aria-label="'+T("مؤذن ","Voice for ")+(L()==="en"?p[2]:p[1])+'"></select></div>';
    });
    html+='<div class="row"><span class="lb">'+T("مستوى الصوت","Volume")+'</span>'
      +'<input type="range" id="asVol" min="0" max="100" step="1" aria-label="'+T("مستوى الصوت","Volume")+'">'
      +'<span class="lb" id="asVolLbl"></span></div>'
      +'<div class="row"><span class="lb">'+T("تنبيه قبل الأذان","Alert before")+'</span>'
      +'<div class="seg" id="asPre" role="group" aria-label="'+T("تنبيه قبل الأذان","Alert before")+'">'
      +'<button type="button" data-pre="0">'+T("مفيش","Off")+'</button>'
      +'<button type="button" data-pre="5">'+num(5)+T(" د"," min")+'</button>'
      +'<button type="button" data-pre="10">'+num(10)+T(" د"," min")+'</button></div></div>'
      +'<button type="button" class="try" id="asTry">'+T("جرّب","Try")+'</button>'
      +'<p class="note" id="asIqama"></p>';
    sec.innerHTML=html;
    panel.insertBefore(sec,panel.firstChild.nextSibling||panel.firstChild);
    fillVoices();

    var on=sec.querySelector("#asOn");
    on.checked=read(LS_ON)!=="0";
    on.addEventListener("change",function(){ write(LS_ON,this.checked?"1":"0"); paintCard(); });

    Array.prototype.forEach.call(sec.querySelectorAll(".asOn"),function(cb){
      var k=cb.getAttribute("data-prayer");
      cb.checked=enabledFor(k);
      cb.addEventListener("change",function(){ write("aq_adhan_on_"+k,this.checked?"1":"0"); paintCard(); });
    });
    Array.prototype.forEach.call(sec.querySelectorAll("select[data-prayer]"),function(sl){
      var k=sl.getAttribute("data-prayer");
      sl.addEventListener("change",function(){
        if(this.value==="auto") write("aq_adhan_voice_"+k,null); else write("aq_adhan_voice_"+k,this.value);
        paintCard();
      });
    });
    var vol=sec.querySelector("#asVol");
    vol.value=String(volPct());
    sec.querySelector("#asVolLbl").textContent=num(volPct())+"٪";
    vol.addEventListener("input",function(){ setVolPct(+this.value); });

    function paintPre(){
      var cur=preMin();
      Array.prototype.forEach.call(sec.querySelectorAll("#asPre button"),function(b){
        b.classList.toggle("on",parseInt(b.getAttribute("data-pre"),10)===cur);
      });
    }
    Array.prototype.forEach.call(sec.querySelectorAll("#asPre button"),function(b){
      b.addEventListener("click",function(){ write(LS_PRE,b.getAttribute("data-pre")); paintPre(); });
    });
    paintPre();

    sec.querySelector("#asTry").addEventListener("click",function(){
      if(isPlaying()){ stop(); return; }
      var c=cache(), nx=nextPrayer(c);
      var k=nx&&nx.p?nx.p.key:"Dhuhr";
      playVoice(pickVoice(k,(c&&c.date)||tzNow("Africa/Cairo").date),k);
    });
    var iq=sec.querySelector("#asIqama");
    if(iq) iq.textContent=T("الإقامة: مفيش ملف صوت للإقامة في المصدر، فمفيش إعداد ليها هنا.","Iqama: the source has no iqama audio file, so there is no setting for it.");
  }
  function prayerName(key){
    for(var i=0;i<PRAYERS.length;i++){ if(PRAYERS[i][0]===key) return L()==="en"?PRAYERS[i][2]:PRAYERS[i][1]; }
    return key||"";
  }
  function hhmm(m){
    var h=Math.floor(m/60)%24, x=m%60;
    var h12=h%12; if(h12===0) h12=12;
    return num(h12)+":"+pad2num(x)+" "+(h<12?T("ص","AM"):T("م","PM"));
  }
  function pad2num(x){ return L()==="en"?pad2(x):num(pad2(x)); }
  function showBar(){ if(!bar) buildBar(); if(bar){ bar.classList.add("on"); paintBar(); } }
  function hideBar(){ if(bar){ bar.classList.remove("on"); barMode=""; } }
  function mmss(t){ t=Math.max(0,Math.floor(t||0)); return num(Math.floor(t/60))+":"+pad2num(t%60); }
  function paintBar(){
    if(!bar) return;
    var nm=bar.querySelector("#adhanBarName"), cur=bar.querySelector("#adhanBarCur"),
        dur=bar.querySelector("#adhanBarDur"), sk=bar.querySelector("#adhanBarSeek"),
        pb=bar.querySelector("#adhanBarPlay"), dl=bar.querySelector("#adhanBarDl");
    if(!nm) return;
    if(barMode==="blocked"||barMode==="error"){
      nm.textContent=barMode==="error"?T("الأذان مش راضي يشتغل","Adhan could not start"):T("دوس لتشغيل الأذان","Tap to play the adhan");
      if(cur) cur.textContent="٠:٠٠";
      if(dur) dur.textContent=(pending?(prayerName(pending.prayer)+" · "+voiceName(pending.voice)):"");
      if(sk) sk.value="0";
      if(pb) pb.textContent="▶";
      return;
    }
    if(barMode==="pre"){ return; }
    if(!playing){ nm.textContent=T("الأذان","Adhan"); if(cur) cur.textContent="٠:٠٠"; if(dur) dur.textContent=""; return; }
    var a=ensureAudio();
    nm.textContent=voiceName(playing.voice)+(playing.prayer?(" · "+prayerName(playing.prayer)):"");
    var d=(a&&isFinite(a.duration)&&a.duration>0)?a.duration:(playing.voice.dur||0);
    var t=a?a.currentTime:0;
    if(cur) cur.textContent=mmss(t);
    if(dur) dur.textContent=d?mmss(d):"";
    if(sk&&d>0) sk.value=String(Math.round(t/d*1000));
    if(pb) pb.textContent=(a&&a.paused)?"▶":"⏸";
    if(dl) dl.href=a&&(a.currentSrc||a.src)||"#";
  }
  function seekStep(d){
    var a=ensureAudio(); var t=(a.currentTime||0)+d;
    var max=(isFinite(a.duration)&&a.duration>0)?a.duration:t;
    try{ a.currentTime=Math.max(0,Math.min(max,t)); }catch(e){}
    paintBar();
  }
  function setVolPct(v){
    v=Math.max(0,Math.min(100,Math.round(v||0)));
    write(LS_VOL,String(v));
    var a=ensureAudio(); a.volume=v/100;
    var vb=document.getElementById("adhanBarVol"); if(vb) vb.value=String(v);
    var sv=document.getElementById("asVol"); if(sv) sv.value=String(v);
    var sl=document.getElementById("asVolLbl"); if(sl) sl.textContent=num(v)+"٪";
  }
  /* تنبيه قبل الأذان: نغمة قصيرة + رسالة، من غير أي ملف صوت */
  function preAlert(k,minsBefore){
    barMode="pre"; showBar();
    var nm=bar.querySelector("#adhanBarName"), cur=bar.querySelector("#adhanBarCur"), dur=bar.querySelector("#adhanBarDur");
    if(nm) nm.textContent=T("فاضل ","In ")+num(minsBefore)+T(" دقيقة على أذان "," min: ")+prayerName(k);
    if(cur) cur.textContent=""; if(dur) dur.textContent="";
    try{
      var AC=window.AudioContext||window.webkitAudioContext;
      if(AC){ var ac=new AC(); var t0=ac.currentTime;
        for(var i=0;i<3;i++){
          var o=ac.createOscillator(), g=ac.createGain();
          o.type="sine"; o.frequency.value=660;
          g.gain.setValueAtTime(0.0001,t0+i*0.45);
          g.gain.exponentialRampToValueAtTime(0.25*(volPct()/100||0.25),t0+i*0.45+0.05);
          g.gain.exponentialRampToValueAtTime(0.0001,t0+i*0.45+0.35);
          o.connect(g); g.connect(ac.destination); o.start(t0+i*0.45); o.stop(t0+i*0.45+0.4);
        }
        setTimeout(function(){ try{ ac.close(); }catch(e){} },1800);
      }
    }catch(e){}
    clearTimeout(preTimer);
    preTimer=setTimeout(function(){ barMode=""; hideBar(); },45000);
  }
  var preTimer=null;
  function paintCard(){
    if(!els.next) return;
    if(els.title) els.title.textContent=T("الأذان","Adhan");
    if(els.sw) els.sw.textContent=T("أذان تلقائي","Auto adhan");
    var on=read(LS_ON)!=="0";
    if(els.auto) els.auto.checked=on;
    if(els.tag){ els.tag.textContent=on?T("تلقائي","Auto"):T("مقفول","Off"); els.tag.className="tag"+(on?"":" off"); }
    if(els.go) els.go.textContent=isPlaying()?T("■ وقّف الأذان","■ Stop"):T("▶ اسمع الأذان","▶ Play adhan");
    var c=cache(), nx=nextPrayer(c);
    if(!c){ els.next.textContent=T("مواقيت الصلاة مش متاحة دلوقتي — استنى الشريط فوق يحدّثها.","Prayer times are not available yet."); }
    else if(nx&&nx.p){
      var diff=nx.p.mins-nx.now.mins; if(diff<0) diff+=1440;
      var h=Math.floor(diff/60), m=diff%60;
      var when=(h?num(h)+T(" س "," h "):"")+num(m)+T(" دقيقة"," min");
      var v=pickVoice(nx.p.key,c.date);
      els.next.innerHTML='<span class="l1">'+T("الأذان الجاي: ","Next adhan: ")+"<b>"+prayerName(nx.p.key)+" "+hhmm(nx.p.mins%1440)+"</b> · "+T("بعد ","in ")+when+'</span><span class="l2">'+T("هيشتغل بصوت: ","Voice: ")+"<b>"+voiceName(v)+"</b>"+(voicePlace(v)?(" · "+voicePlace(v)):"")+'</span>';
    }
    if(els.hint) els.hint.textContent=T("الأذان بيشتغل والموقع مفتوح — سيب التاب مفتوح عشان تسمعه. لو المتصفح منع التشغيل، هيظهر زرار «شغّل الأذان». الإيقاف بأي زرار في الكيبورد أو أي لمسة على الشاشة، أو بعلامة ✕.","The adhan plays while the site is open — keep this tab open to hear it. If the browser blocks it, a «Play adhan» button appears. Stop with any key, any tap, or ✕.");
  }

  /* ---------- الجدولة ---------- */
  var lastTry="", lastPre="";
  function tick(){
    var c=cache(); if(!c) return;
    var now=tzNow(c.tz);
    var key=now.date;
    var pre=preMin();
    if(pre>0){
      for(var j=0;j<PRAYERS.length;j++){
        var pk=PRAYERS[j][0], pm=mins(c.timings[pk])-pre, dp=now.mins-pm;
        if(dp<0||dp>2) continue;
        var pstamp=key+"|"+pk+"|"+pre;
        if(read(LS_PRE_LAST)===pstamp || lastPre===pstamp) continue;
        lastPre=pstamp; write(LS_PRE_LAST,pstamp);
        if(read(LS_ON)!=="0" && enabledFor(pk)) preAlert(pk,pre);
        break;
      }
    }
    for(var i=0;i<PRAYERS.length;i++){
      var k=PRAYERS[i][0], m=mins(c.timings[k]);
      var delta=now.mins-m;
      if(delta<0 || delta>2) continue;
      var stamp=key+"|"+k;
      if(read(LS_LAST)===stamp || lastTry===stamp) continue;
      lastTry=stamp; write(LS_LAST,stamp);
      if(read(LS_ON)==="0") return;
      if(!enabledFor(k)) continue;
      playVoice(pickVoice(k,key),k);
      return;
    }
  }
  var timer=null;
  function start(){
    injectCss(); buildCard(); buildBar(); buildSettings(); paintCard();
    if(timer) clearInterval(timer);
    timer=setInterval(function(){ tick(); paintCard(); if(playing) paintBar(); },4000);
    tick();
  }
  window.addEventListener("aq-lang",function(){
    fillVoices(); paintCard();
    if(bar) paintBar();
  });
  document.addEventListener("visibilitychange",function(){ if(!document.hidden){ tick(); paintCard(); } });
  window.addEventListener("storage",function(e){ if(e && (e.key==="aq_prayer"||e.key==="aq_lang")){ tick(); paintCard(); } });

  /* لا تشغيل متزامن: أي مشغل تاني يوقف الأذان */
  function wrap(name){
    var orig=window[name];
    if(typeof orig!=="function") return;
    window[name]=function(){
      if(playing||barMode==="blocked"){ try{ stop(); }catch(e){} }
      return orig.apply(this,arguments);
    };
  }
  wrap("__aqPlay"); wrap("__aqStop"); wrap("__islStop");

  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",start);
  else start();
})();

;
/* ==== med-pharm.js ==== */
/* ===== دليل الصيدليات — قسم جوه تاب الأدوية ===== */
(function(){
  var IDX=null, CUR=null, CC='EG', CACHE={}, SHOWN=60, Q='', A1='all', H24=false, NEAR=null;
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
  function has(v){return v!==null&&v!==undefined&&String(v).trim()!=='';}
  function isEn(){ return !!(window.__isEn&&window.__isEn()); }
  function T(a,e){ return isEn()?e:a; }
  function num(n){try{return Number(n).toLocaleString('ar-EG');}catch(e){return String(n);}}
  function recs(){ return (CUR&&CUR.records)||[]; }
  function filtered(){
    var out=recs().filter(function(r){
      if(A1!=='all' && (r.admin1||'')!==A1) return false;
      if(H24 && r.open_24h!==true) return false;
      if(Q){ var q=Q.toLowerCase(); var n=((r.name||'')+' '+(r.name_en||'')).toLowerCase(); if(n.indexOf(q)<0) return false; }
      return true;
    });
    if(NEAR){ out=out.filter(function(r){return has(r.lat)&&has(r.lng);}); out.sort(function(a,b){return dist(a)-dist(b);}); }
    else { out.sort(function(a,b){ return String(a.name||a.name_en||'').localeCompare(String(b.name||b.name_en||''),'ar'); }); }
    return out;
  }
  function dist(r){ if(!NEAR) return 0; var dLat=(r.lat-NEAR.lat)*111, dLng=(r.lng-NEAR.lng)*111*Math.cos(NEAR.lat*Math.PI/180); return Math.sqrt(dLat*dLat+dLng*dLng); }
  function card(r){
    var c=el('div','phc');
    c.appendChild(el('div','phn',r.name||'—'));
    var loc=[r.admin1,r.city].filter(has).join(' · ');
    if(loc) c.appendChild(el('div','phloc',loc));
    if(has(r.address)) c.appendChild(el('div','phaddr',r.address));
    var b=el('div','phb');
    if(has(r.phone)){ var a=document.createElement('a'); a.className='phbtn'; a.href='tel:'+String(r.phone).replace(/[^\d+]/g,''); a.textContent='☎ '+r.phone; b.appendChild(a); }
    else b.appendChild(el('span','phno',T('مفيش رقم متاح','No phone available')));
    if(r.open_24h===true) b.appendChild(el('span','phb2 ph24',T('٢٤ ساعة','24h')));
    else if(r.open_24h===false) b.appendChild(el('span','phb2',T('مواعيد معروفة','Hours known')));
    else b.appendChild(el('span','phb2',T('مواعيد مش معروفة','Hours unknown')));
    if(NEAR && has(r.lat)) b.appendChild(el('span','phb2','~'+dist(r).toFixed(1)+' كم'));
    c.appendChild(b);
    if(has(r.source_url)){ var s=document.createElement('a'); s.className='phsrc'; s.href=r.source_url; s.target='_blank'; s.rel='noopener nofollow';
      var _h=''; try{ _h=new URL(r.source_url).hostname.replace(/^www\./,''); }catch(e){ _h=''; }
      s.textContent=(window.__isEn&&window.__isEn()?'Source: ':'المصدر: ')+(_h||'OpenStreetMap'); c.appendChild(s); }
    return c;
  }
  function render(){
    var box=document.getElementById('phBody'); if(!box) return;
    box.innerHTML='';
    var note=document.getElementById('phNote');
    if(CUR && CUR.meta && note) note.textContent=CUR.meta.coverage_note||'';
    if(!CUR){ box.appendChild(el('div','phempty',T('بيتحمّل…','Loading…'))); return; }
    var rows=filtered();
    var cnt=document.getElementById('phCount');
    if(cnt){ var _ph=rows.filter(function(r){ return has(r.phone); }).length;
      cnt.textContent=isEn()?(num(rows.length)+' pharmacies · phone for '+num(_ph)):(num(rows.length)+' صيدلية · تليفون متاح لـ '+num(_ph)); }
    if(!rows.length){ box.appendChild(el('div','phempty',T('مفيش صيدليات مطابقة للفلاتر.','No pharmacies match these filters.'))); return; }
    var g=el('div','phlist');
    rows.slice(0,SHOWN).forEach(function(r){ g.appendChild(card(r)); });
    box.appendChild(g);
    if(rows.length>SHOWN){
      var m=el('button','phmore',isEn()?('Show '+num(Math.min(60,rows.length-SHOWN))+' more'):('شوف '+num(Math.min(60,rows.length-SHOWN))+' كمان'));
      m.type='button'; m.onclick=function(){ SHOWN+=60; render(); };
      box.appendChild(m);
    }
  }
  function buildFilters(){
    var sel=document.getElementById('phA1');
    if(sel){
      sel.innerHTML='';
      var o0=document.createElement('option'); o0.value='all'; o0.textContent=T('كل المحافظات','All governorates'); sel.appendChild(o0);
      var c=(IDX&&IDX.countries||[]).filter(function(x){return x.cc===CC;})[0]||{};
      var names=(c.admin1_names)||(CUR&&CUR.meta&&CUR.meta.admin1_names)||[];
      names.forEach(function(n){ var o=document.createElement('option'); o.value=n; o.textContent=n; sel.appendChild(o); });
      sel.value='all'; A1='all';
    }
  }
  function loadCountry(cc){
    CC=cc; SHOWN=60; NEAR=null;
    var box=document.getElementById('phBody');
    if(CACHE[cc]){ CUR=CACHE[cc]; buildFilters(); render(); return; }
    CUR=null; if(box){ box.innerHTML=''; box.appendChild(el('div','phempty',T('بيتحمّل…','Loading…'))); }
    var c=(IDX.countries||[]).filter(function(x){return x.cc===cc;})[0];
    var file=(c&&c.file)||('pharmacies_'+cc.toLowerCase()+'.json');
    fetch('pharm/'+file+'?v='+(window.BUILD||'')).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
      .then(function(j){ CACHE[cc]=j; CUR=j; buildFilters(); render(); })
      .catch(function(){ if(box){ box.innerHTML=''; box.appendChild(el('div','phempty',T('البيانات مش راضية تنزل. جرّب تاني.','Data did not load. Try again.'))); } });
  }
  function msg(t){ var m=document.getElementById('phNearMsg'); if(m){ m.textContent=t||''; m.hidden=!t; } }
  function near(){
    if(!navigator.geolocation){ msg(T('المتصفح مش بيدعم تحديد الموقع — اختار المحافظة من الفلتر.','This browser has no location support — pick a governorate from the filter.')); return; }
    msg(T('بنجيب موقعك…','Getting your location…'));
    navigator.geolocation.getCurrentPosition(function(p){
      NEAR={lat:p.coords.latitude,lng:p.coords.longitude}; SHOWN=60;
      msg(T('مرتب بالأقرب لموقعك — '+num(recs().filter(function(r){return has(r.lat)&&has(r.lng);}).length)+' صيدلية عندها إحداثيات في الدولة دي.','Sorted by distance from you — '+num(recs().filter(function(r){return has(r.lat)&&has(r.lng);}).length)+' pharmacies with coordinates in this country.'));
      render();
    },function(err){
      NEAR=null;
      msg(err&&err.code===1 ? T('مرفوض الوصول لموقعك — اختار المحافظة من الفلتر بدل كده.','Location access denied — pick a governorate from the filter instead.') : T('مش قادر أحدد موقعك دلوقتي — اختار المحافظة من الفلتر.','Could not get your location right now — pick a governorate from the filter.'));
    },{maximumAge:60000,timeout:8000});
  }
  function show(on){
    var sec=document.getElementById('phSec'); if(!sec) return;
    sec.hidden=!on;
    ['medBody','whSec','ofSec'].forEach(function(id){ var e=document.getElementById(id); if(e) e.hidden=on; });
    var fil=document.querySelector('#panel-med .filters'); if(fil) fil.hidden=on;
    var btns=document.querySelectorAll('#medSubnav button');
    Array.prototype.forEach.call(btns,function(b){ b.classList.toggle('on',(b.getAttribute('data-med')==='ph')===on); });
    if(on) init();
  }
  var started=false;
  function init(){
    if(started) return; started=true;
    fetch('pharm/index.json?v='+(window.BUILD||'')).then(function(r){ if(!r.ok) throw new Error('x'); return r.json(); })
      .then(function(j){
        IDX=j;
        var sel=document.getElementById('phCC');
        if(sel){ sel.innerHTML='';
          (j.countries||[]).forEach(function(c){ var o=document.createElement('option'); o.value=c.cc; o.textContent=((window.__isEn&&window.__isEn())?(c.country_en||c.cc):(c.country_ar||c.cc))+' ('+num(c.records)+')'; sel.appendChild(o); });
          sel.value='EG';
          sel.addEventListener('change',function(){ loadCountry(sel.value); });
        }
        loadCountry('EG');
      }).catch(function(){ var b=document.getElementById('phBody'); if(b){ b.innerHTML=''; b.appendChild(el('div','phempty',T('البيانات مش راضية تنزل. جرّب تاني.','Data did not load. Try again.'))); } });
    var q=document.getElementById('phQ');
    if(q) q.addEventListener('input',function(){ Q=q.value.trim(); SHOWN=60; render(); });
    var a=document.getElementById('phA1'); if(a) a.addEventListener('change',function(){ A1=a.value; SHOWN=60; render(); });
    var h=document.getElementById('ph24'); if(h) h.addEventListener('change',function(){ H24=h.checked; SHOWN=60; render(); });
    var nb=document.getElementById('phNear'); if(nb){ nb.textContent=T('📍 أقرب صيدلية','📍 Nearest pharmacy'); nb.addEventListener('click',near); }
    try{ window.addEventListener('aq-lang',function(){ var b2=document.getElementById('phNear'); if(b2) b2.textContent=T('📍 أقرب صيدلية','📍 Nearest pharmacy'); }); }catch(e){}
  }
  window.__phShow=show;
  function boot(){
    var nav=document.getElementById('medSubnav'); if(!nav||nav.__pb) return; nav.__pb=1;
    nav.addEventListener('click',function(e){
      var b=e.target.closest?e.target.closest('button'):null; if(!b) return;
      var k=b.getAttribute('data-med');
      if(k==='ph') show(true);
      else { var s=document.getElementById('phSec'); if(s) s.hidden=true; }
    });
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',boot); else boot();
})();

;
/* ==== med-offers.js ==== */
/* ===== أهم العروض — قسم جوه تاب الأدوية ===== */
(function(){
  var D=null, META=null, ERR='', F={cat:'all',chain:'all',band:'all',cur:'all'};
  var CUR_AR={EGP:'ج.م',SAR:'ر.س',AED:'د.إ'};
  var CUR_EN={EGP:'EGP',SAR:'SAR',AED:'AED'};
  function CUR_(c){ return (isEn()?CUR_EN:CUR_AR)[c]||c||''; }
  var BANDS=[['b1','٥–١٥٪',5,15],['b2','١٥–٢٥٪',15,25],['b3','٢٥–٤٠٪',25,40],['b4','أكثر من ٤٠٪',40,1000]];
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
  function has(v){return v!==null&&v!==undefined&&String(v).trim()!=='';}
  function num(n){try{var x=Number(n);if(!isFinite(x))return '—';return x.toLocaleString('ar-EG',{maximumFractionDigits:2});}catch(e){return String(n);}}
  function fmtDate(iso){
    try{ var d=new Date(iso); if(isNaN(d.getTime())) return '';
      var loc=isEn()?'en-GB':'ar-EG';
      var f=new Intl.DateTimeFormat(loc,{day:'numeric',month:'short',hour:'numeric',minute:'2-digit',timeZone:'Africa/Cairo'});
      return f.format(d);
    }catch(e){ return String(iso||'').slice(0,10); }
  }
  function fresh(){ /* as_of أقدم من ١٢ ساعة؟ */
    try{ var t=new Date(D.as_of).getTime(); return (Date.now()-t) < 12*3600*1000; }catch(e){ return true; }
  }
  function list(){
    var arr=(D&&D.offers)||[];
    return arr.filter(function(o){
      if(o.verified!==true) return false;
      if(o.expires_at && new Date(o.expires_at).getTime()<Date.now()) return false;
      if(F.cat!=='all' && o.category!==F.cat) return false;
      if(F.chain!=='all' && o.chain!==F.chain) return false;
      if(F.cur!=='all' && o.currency!==F.cur) return false;
      if(F.band!=='all'){
        var b=BANDS.filter(function(x){return x[0]===F.band;})[0];
        var p=Number(o.discount_percent)||0;
        if(!b||p<b[2]||p>=b[3]) return false;
      }
      return true;
    });
  }
  function isEn(){ return !!(window.__isEn&&window.__isEn()); }
  function card(o){
    var c=el('div','ofc');
    var im=el('div','ofimg');
    if(has(o.image_url)){
      var i=document.createElement('img'); i.src=o.image_url; i.alt=''; i.loading='lazy'; i.decoding='async';
      i.onerror=function(){ im.textContent=(o.product_name||'?').trim().charAt(0); i.remove(); };
      im.appendChild(i);
    } else { im.textContent=(o.product_name||'?').trim().charAt(0); }
    if(has(o.discount_percent)) im.appendChild(el('span','ofdisc','−'+num(o.discount_percent)+'٪'));
    c.appendChild(im);

    var nm=el('div','ofname',o.product_name||''); nm.setAttribute('dir','auto'); c.appendChild(nm);
    var meta=el('div','ofmeta',(o.chain||'')+(o.country?' · '+o.country:''));
    c.appendChild(meta);

    var pr=el('div','ofprice');
    if(has(o.price_after)){
      pr.appendChild(el('b','ofnow',num(o.price_after)+' '+CUR_(o.currency)));
    }
    if(has(o.price_before)) pr.appendChild(el('s','ofwas',num(o.price_before)+' '+CUR_(o.currency)));
    c.appendChild(pr);
    var _ch=PCHG[o.id];
    if(_ch && has(_ch.old) && has(_ch.now) && Number(_ch.old)!==Number(_ch.now)){
      var up=(Number(_ch.now)>Number(_ch.old));
      var cur2=CUR_(_ch.cur||o.currency);
      var bd=el('div','ofchg',(isEn()?('was '+num(_ch.old)+' → now '+num(_ch.now)+' '+cur2):('كان '+num(_ch.old)+' → بقى '+num(_ch.now)+' '+cur2)));
      bd.style.cssText='margin:2px 0 0;font-size:.78rem;font-weight:900;padding:2px 8px;border-radius:999px;display:inline-block;'+
        (up?'background:#fee2e2;color:#991b1b':'background:#dcfce7;color:#166534');
      c.appendChild(bd);
    }

    var st=el('div','ofstat');
    st.textContent = o.expires_at
      ? (isEn()?('Offer valid until '+fmtDate(o.expires_at)):('العرض ساري لحد '+fmtDate(o.expires_at)))
      : (isEn()?('Offer valid at last check: '+fmtDate(D.as_of)):('العرض ساري وقت آخر فحص: '+fmtDate(D.as_of)));
    c.appendChild(st);

    if(has(o.url)){
      var a=document.createElement('a'); a.className='ofbtn'; a.href=o.url; a.target='_blank'; a.rel='noopener nofollow';
      a.textContent = isEn() ? (o.link_type==='offers_page' ? 'See the offers page' : 'See the offer') : (o.link_type==='offers_page' ? 'شوف في صفحة العروض' : 'شوف العرض');
      c.appendChild(a);
    }
    return c;
  }
  function render(){
    var box=document.getElementById('ofBody'); if(!box) return;
    box.innerHTML='';
    var head=document.getElementById('ofHead');
    if(ERR){ if(head) head.textContent=''; box.appendChild(el('div','ofempty',isEn()?"Couldn't load the offers right now.":'مش قادر أحمّل العروض دلوقتي.')); return; }
    if(!D){ box.appendChild(el('div','ofempty',isEn()?'Loading…':'بيتحمّل…')); return; }
    if(head){
      var chains={}; (D.offers||[]).forEach(function(o){ chains[o.chain]=1; });
      head.textContent=isEn()
        ? ((D.count||0)+' offers from '+Object.keys(chains).length+' chains — last check '+fmtDate(D.as_of))
        : ((D.count||0)+' عرض من '+Object.keys(chains).length+' سلاسل — آخر فحص '+fmtDate(D.as_of));
      if(!fresh()){ head.textContent += ' ⚠ آخر تحديث متأخر'; head.classList.add('ofstale'); }
    }
    var rows=list();
    var cnt=document.getElementById('ofCount');
    if(cnt) cnt.textContent=rows.length+' عرض';
    if(!rows.length){ box.appendChild(el('div','ofempty','مفيش عروض مطابقة للفلاتر.')); return; }

    var feat=rows.filter(function(o){return o.featured===true;});
    var rest=rows.filter(function(o){return o.featured!==true;});
    if(F.cat==='all'&&F.chain==='all'&&F.band==='all'&&F.cur==='all'&&feat.length){
      box.appendChild(el('div','ofsect','مميز'));
      var fr=el('div','ofgrid'); feat.forEach(function(o){ fr.appendChild(card(o)); }); box.appendChild(fr);
      box.appendChild(el('div','ofsect','كل العروض'));
    }
    var g=el('div','ofgrid'); rest.forEach(function(o){ g.appendChild(card(o)); }); box.appendChild(g);
  }
  function build(){
    var arr=(D&&D.offers)||[];
    function opts(key,label,sel){
      var m={},n={};
      arr.forEach(function(o){ var v=o[key]; if(has(v)){ m[v]=v; n[v]=(n[v]||0)+1; } });
      sel.innerHTML='';
      var o0=document.createElement('option'); o0.value='all'; o0.textContent=label; sel.appendChild(o0);
      Object.keys(m).forEach(function(k){ var o=document.createElement('option'); o.value=k; o.textContent=m[k]+' ('+n[k]+')'; sel.appendChild(o); });
      sel.value='all';
    }
    var sc=document.getElementById('ofCat'), sch=document.getElementById('ofChain'), sb=document.getElementById('ofBand'), su=document.getElementById('ofCur');
    var _EN=!!(window.__isEn&&window.__isEn());
    if(sc) opts('category',_EN?'All categories':'كل الأقسام',sc);
    if(sch) opts('chain',_EN?'All chains':'كل السلاسل',sch);
    if(su) opts('currency',_EN?'All currencies':'كل العملات',su);
    if(sb){ sb.innerHTML=''; var a0=document.createElement('option'); a0.value='all'; a0.textContent=_EN?'All discount bands':'كل نسب الخصم'; sb.appendChild(a0);
      BANDS.forEach(function(b){ var o=document.createElement('option'); o.value=b[0]; o.textContent=b[1]; sb.appendChild(o); }); sb.value='all'; }
    [['ofCat','cat'],['ofChain','chain'],['ofBand','band'],['ofCur','cur']].forEach(function(p){
      var s=document.getElementById(p[0]); if(!s||s.__b) return; s.__b=1;
      s.addEventListener('change',function(){ F[p[1]]=s.value; render(); });
    });
    var clr=document.getElementById('ofClear');
    if(clr&&!clr.__b){ clr.__b=1; clr.addEventListener('click',function(){ F={cat:'all',chain:'all',band:'all',cur:'all'};
      ['ofCat','ofChain','ofBand','ofCur'].forEach(function(id){ var s=document.getElementById(id); if(s) s.value='all'; }); render(); }); }
  }
  var PCHG={};
  function loadChanges(){
    return fetch('offers-pharma-changes.json?v='+(window.BUILD||''),{cache:'no-store'})
      .then(function(r){ return r.ok?r.json():null; })
      .then(function(j){
        PCHG={};
        ((j&&j.price_changed)||[]).forEach(function(x){
          if(!x||!x.id) return;
          PCHG[x.id]={old:x.old_price_after,now:x.new_price_after,cur:x.currency};
        });
      }).catch(function(){});
  }
  function load(){
    if(D) return;
    fetch('offers-pharma.json?v='+(window.BUILD||'')).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
      .then(function(j){ D=j; build(); render();
        /* تغييرات الأسعار بتتجاب بعد الرسم — ممنوع تأخّر العرض نفسه */
        loadChanges().then(function(){ try{ render(); }catch(e){} });
      }).catch(function(){ ERR='1'; render(); });
  }
  function show(on){
    var sec=document.getElementById('ofSec'); if(!sec) return;
    sec.hidden=!on;
    var med=document.getElementById('medBody'), fil=document.querySelector('#panel-med .filters'), wh=document.getElementById('whSec');
    if(med) med.hidden=on;
    if(fil) fil.hidden=on;
    if(on&&wh) wh.hidden=true;
    var btns=document.querySelectorAll('#medSubnav button');
    Array.prototype.forEach.call(btns,function(b){ b.classList.toggle('on',(b.getAttribute('data-med')==='of')===on); });
    if(on) load();
  }
  window.__ofShow=show;
  function init(){
    var nav=document.getElementById('medSubnav'); if(!nav||nav.__ob) return; nav.__ob=1;
    nav.addEventListener('click',function(e){
      var b=e.target.closest?e.target.closest('button'):null; if(!b) return;
      if(b.getAttribute('data-med')==='of') show(true);
      else if(b.getAttribute('data-med')==='med'){ show(false); var w=document.getElementById('whSec'); if(w) w.hidden=true; }
    });
    render();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();

;
/* ==== med-extra.js ==== */
/* ===== مخازن الأدوية — قسم جوه تاب الأدوية ===== */
(function(){
  var DATA=null, ERR='', F={c:'all',g:'all',t:'all',s:'all'};
  var TYPE_AR={
    national_distributor:'موزع وطني', distributor:'موزع', regional_distributor:'موزع إقليمي',
    wholesaler_repartiteur:'موزع جملة', licensed_warehouse:'مخزن مرخّص',
    importer_agent:'مستورد / وكيل', hospital_supplier:'مورد مستشفيات',
    retail_chain:'سلسلة صيدليات', state_owned_distributor:'موزع مملوك للدولة'
  };
  var PUB_AR={yes:'بيتعامل مع الجمهور', no:'بالفاتورة — للصيدليات'};
  var CONF_AR={official_regulator:'مصدر رسمي — هيئة', official_association:'مصدر رسمي — جمعية', official_site:'مصدر رسمي', third_party_directory:'دليل تجاري'};

  function el(t,c,x){ var e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e; }
  function has(v){ return v!==null && v!==undefined && String(v).trim()!==''; }

  function card(w){
    var c=el('div','whcard');
    var head=el('div','whhead');
    head.appendChild(el('div','whname',w.name_ar||w.name_en||'—'));
    if(has(w.name_en)) head.appendChild(el('div','when',w.name_en));
    c.appendChild(head);

    var loc=[w.country_ar, w.governorate, w.area, w.city_ar||w.city].filter(has).join(' · ');
    if(loc) c.appendChild(el('div','whloc',loc));

    var badges=el('div','whbadges');
    var p=w.deals_with_public||'unknown';
    if(p==='yes'||p==='no') badges.appendChild(el('span','whb whb-'+p, PUB_AR[p]));
    if(has(w.type)) badges.appendChild(el('span','whb whb-t', TYPE_AR[w.type]||w.type));
    if(has(w.license_serial)) badges.appendChild(el('span','whb whb-l','ترخيص '+w.license_serial));
    if(has(w.confidence)) badges.appendChild(el('span','whb whb-c'+(w.confidence==='third_party_directory'?' whb-dir':''), CONF_AR[w.confidence]||w.confidence));
    c.appendChild(badges);

    if(has(w.address)) c.appendChild(el('div','whaddr',w.address));

    var row=el('div','whrow');
    if(Array.isArray(w.phone)&&w.phone.length){
      w.phone.slice(0,2).forEach(function(pn){
        var a=document.createElement('a'); a.className='whbtn'; a.href='tel:'+String(pn).replace(/[^\d+]/g,'');
        a.textContent='☎ '+pn; row.appendChild(a);
      });
    } else if(has(w.phone)){
      var a2=document.createElement('a'); a2.className='whbtn'; a2.href='tel:'+String(w.phone).replace(/[^\d+]/g,'');
      a2.textContent='☎ '+w.phone; row.appendChild(a2);
    }
    if(has(w.whatsapp)){ var wa=document.createElement('a'); wa.className='whbtn'; wa.href='https://wa.me/'+String(w.whatsapp).replace(/[^\d]/g,''); wa.target='_blank'; wa.rel='noopener'; wa.textContent='واتساب'; row.appendChild(wa); }
    if(has(w.website)){ var ws=document.createElement('a'); ws.className='whbtn'; ws.href=w.website; ws.target='_blank'; ws.rel='noopener nofollow'; ws.textContent='الموقع'; row.appendChild(ws); }
    if(has(w.email)){ var em=document.createElement('a'); em.className='whbtn'; em.href='mailto:'+w.email; em.textContent='إيميل'; row.appendChild(em); }
    /* الحقول الناقصة تتكتب «غير متاح» — مش تختفي، ومش تتلبس على «مش متحقق» */
    var missing=[];
    if(!has(w.whatsapp)) missing.push('واتساب');
    if(!has(w.email)) missing.push('إيميل');
    if(!has(w.website)) missing.push('موقع');
    if(has(w.phone)||(Array.isArray(w.phone)&&w.phone.length)){ } else missing.push('تليفون');
    if(missing.length) c.appendChild(el('div','whmiss','غير متاح: '+missing.join(' · ')));
    if(row.children.length){
      c.appendChild(row);
      if(w.phone_verified===true) c.appendChild(el('div','whpv whpv-ok','من موقع الشركة'));
      else if(w.phone_corroborated===true) c.appendChild(el('div','whpv whpv-ok','متأكد من مصدرين'));
      else c.appendChild(el('div','whpv','من دليل — مش متحقق'));
    }

    if(Array.isArray(w.unverified)&&w.unverified.length){
      c.appendChild(el('div','whwarn','⚠ مش متحقق: '+w.unverified.slice(0,3).join(' · ')));
    }
    if(has(w.as_of)) c.appendChild(el('div','whdate','آخر مراجعة: '+w.as_of));
    return c;
  }

  function fillSel(sel,label,map,cur){
    sel.innerHTML='';
    var o0=document.createElement('option'); o0.value='all'; o0.textContent=label; sel.appendChild(o0);
    Object.keys(map).forEach(function(k){
      if(k==='__n') return;
      var o=document.createElement('option'); o.value=k; o.textContent=map[k]+' ('+(map.__n[k]||0)+')'; sel.appendChild(o);
    });
    sel.value=cur||'all';
  }

  var SHOWN=20, STEP=20;
  function render(){
    var box=document.getElementById('whBody'); if(!box) return;
    box.innerHTML='';
    if(ERR){ box.appendChild(el('div','whempty','مش قادر أحمّل بيانات المخازن دلوقتي.')); return; }
    if(!DATA){ box.appendChild(el('div','whempty','بيتحمّل…')); return; }
    var rows=DATA.filter(function(w){
      if(F.c!=='all' && w.country!==F.c) return false;
      if(F.g!=='all' && (w.governorate||'')!==F.g) return false;
      if(F.t!=='all' && w.type!==F.t) return false;
      if(F.s!=='all' && (w.confidence||'')!==F.s) return false;
      return true;
    });
    var gaps=document.getElementById('whGaps');
    if(gaps && !gaps.__set && window.__WH_META && window.__WH_META.coverage_gaps){
      gaps.textContent='مفيش دليل منشور في: '+window.__WH_META.coverage_gaps.join(' · ');
      gaps.__set=1;
    }
    var cnt=document.getElementById('whCount');
    if(!rows.length){ box.appendChild(el('div','whempty','مفيش مخازن بالفلاتر دي.')); if(cnt) cnt.textContent='٠ مخزن'; return; }
    /* تدريجي زي باقي الأقسام: ٢٠ الأول والباقي مع السكرول — مش ٧٧٤ كارت مرة واحدة */
    var show=Math.min(SHOWN,rows.length);
    if(cnt) cnt.textContent=(show<rows.length)
      ? ('بتشوف '+show+' من '+rows.length+' مخزن')
      : (rows.length+' مخزن من '+DATA.length);
    for(var i=0;i<show;i++){ box.appendChild(card(rows[i])); }
    if(show<rows.length){
      var mb=el('button','go whmore','شوف '+Math.min(STEP,rows.length-show)+' زيادة ('+(rows.length-show)+' فاضل)');
      mb.type='button';
      mb.onclick=function(){ more(); };
      box.appendChild(mb);
    }
    ROWS=rows;
    attachScroll(rows.length);
  }
  /* إضافة بس — ممنوع إعادة بناء القايمة كلها مع كل سكرول (كان O(n²) وبيوقّع التاب) */
  var ROWS=null, __whScrollBound=false, __whBusy=false, __whLast=0;
  function more(){
    if(!ROWS || __whBusy) return;
    if(SHOWN>=ROWS.length) return;
    __whBusy=true;
    var box=document.getElementById('whBody'); if(!box) return void(__whBusy=false);
    var old=box.querySelector('.whmore'); if(old) old.remove();
    var next=Math.min(SHOWN+STEP, ROWS.length);
    var frag=document.createDocumentFragment();
    for(var i=SHOWN;i<next;i++){ frag.appendChild(card(ROWS[i])); }
    box.appendChild(frag);
    SHOWN=next;
    var cnt=document.getElementById('whCount');
    if(cnt) cnt.textContent=(SHOWN<ROWS.length)?('بتشوف '+SHOWN+' من '+ROWS.length+' مخزن'):(ROWS.length+' مخزن من '+DATA.length);
    if(SHOWN<ROWS.length){
      var mb=el('button','go whmore','شوف '+Math.min(STEP,ROWS.length-SHOWN)+' زيادة ('+(ROWS.length-SHOWN)+' فاضل)');
      mb.type='button'; mb.onclick=function(){ more(); };
      box.appendChild(mb);
    }
    __whBusy=false;
  }
  function attachScroll(total){
    if(__whScrollBound) return; __whScrollBound=true;
    window.addEventListener('scroll',function(){
      if(!ROWS || __whBusy || SHOWN>=ROWS.length) return;
      var now=Date.now(); if(now-__whLast<400) return;
      var b=document.getElementById('whBody'); if(!b) return;
      var r=b.getBoundingClientRect();
      if(r.bottom-window.innerHeight<400){ __whLast=now; more(); }
    },{passive:true});
  }

  function build(){
    var host=document.querySelector('#whSec .whfilters'); if(!host) return;
    var _ENg=(window.__isEn&&window.__isEn())?{EG:"Egypt",SA:"Saudi Arabia",AE:"UAE",KW:"Kuwait",QA:"Qatar",BH:"Bahrain",OM:"Oman",JO:"Jordan",LB:"Lebanon",IQ:"Iraq",LY:"Libya",SD:"Sudan",YE:"Yemen",SY:"Syria",PS:"Palestine",MA:"Morocco",DZ:"Algeria",TN:"Tunisia",
             egypt:"Egypt",saudi:"Saudi Arabia",uae:"UAE",kuwait:"Kuwait",qatar:"Qatar",bahrain:"Bahrain",oman:"Oman",jordan:"Jordan",lebanon:"Lebanon"}:null;
    var cs={}, gs={}, ts={}, ss={};
    cs.__n={}; gs.__n={}; ts.__n={}; ss.__n={};
    DATA.forEach(function(w){
      if(has(w.country)){ var k=w.country; cs[k]=(_ENg&&_ENg[k])?(_ENg[k]):(w.country_ar||k); cs.__n[k]=(cs.__n[k]||0)+1; }
      if(has(w.governorate)){ gs[w.governorate]=w.governorate; gs.__n[w.governorate]=(gs.__n[w.governorate]||0)+1; }
      if(has(w.type)){ ts[w.type]=TYPE_AR[w.type]||w.type; ts.__n[w.type]=(ts.__n[w.type]||0)+1; }
      if(has(w.confidence)){ ss[w.confidence]=CONF_AR[w.confidence]||w.confidence; ss.__n[w.confidence]=(ss.__n[w.confidence]||0)+1; }
    });
    var sc=document.getElementById('whCountry'), sg=document.getElementById('whGov'), st=document.getElementById('whType'), sp=document.getElementById('whPub');
    var _EN=!!(window.__isEn&&window.__isEn());
    if(sc) fillSel(sc,_EN?'All countries':'كل الدول',cs,F.c);
    if(sg) fillSel(sg,_EN?'All governorates':'كل المحافظات',gs,F.g);
    if(st) fillSel(st,_EN?'All types':'كل الأنواع',ts,F.t);
    if(sp) fillSel(sp,_EN?'All sources':'كل المصادر',ss,F.s);
    [['whCountry','c'],['whGov','g'],['whType','t'],['whPub','s']].forEach(function(pair){
      var s=document.getElementById(pair[0]); if(!s||s.__bound) return; s.__bound=1;
      s.addEventListener('change',function(){ F[pair[1]]=s.value; SHOWN=20; render(); });
    });
  }

  function load(){
    if(DATA) return;
    fetch('warehouses-meta.json?v='+(window.BUILD||'')).then(function(r){ return r.ok?r.json():null; }).then(function(m){ window.__WH_META=m; }).catch(function(){});
    fetch('warehouses.json?v='+(window.BUILD||'')).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
      .then(function(j){ DATA=Array.isArray(j)?j:(j.items||[]); build(); render(); })
      .catch(function(){ ERR='1'; render(); });
  }

  function show(on){
    var sec=document.getElementById('whSec'); if(!sec) return;
    sec.hidden=!on;
    var med=document.getElementById('medBody'), fil=document.querySelector('#panel-med .filters');
    if(med) med.hidden=on;
    if(fil) fil.hidden=on;
    var ofs=document.getElementById('ofSec'); if(on&&ofs) ofs.hidden=true;
    var btns=document.querySelectorAll('#medSubnav button');
    Array.prototype.forEach.call(btns,function(b){ b.classList.toggle('on',(b.getAttribute('data-med')==='wh')===on); });
    if(on) load();
  }

  function init(){
    var nav=document.getElementById('medSubnav'); if(!nav||nav.__bound) return; nav.__bound=1;
    nav.addEventListener('click',function(e){
      var b=e.target.closest?e.target.closest('button'):null; if(!b) return;
      show(b.getAttribute('data-med')==='wh');
    });
    render();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
  window.__whInit=init;
})();

;
/* ==== med-press.js ==== */
/* ===== خفض معلن (خبر صحفي) — بلوك منفصل جوه تاب الأدوية ===== */
(function(){
  var box=document.getElementById('medPress'); if(!box) return;
  var LOADED=false;
  function el(t,c,x){ var e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e; }
  function num(n){ try{ return Number(n).toLocaleString('ar-EG'); }catch(e){ return String(n); } }
  function money(n){ if(n==null) return '—'; try{ return Number(n).toLocaleString('ar-EG',{maximumFractionDigits:2}); }catch(e){ return String(n); } }
  function load(){
    if(LOADED) return; LOADED=true;
    var host=document.getElementById('medPressBody'); if(!host) return;
    host.innerHTML=''; host.appendChild(el('div','phempty','بيتحمّل…'));
    fetch('med/eg/medicine-price-announcements-2026-12-25.json?v='+(window.BUILD||''),{cache:'no-store'})
      .then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
      .then(function(j){ render(j); })
      .catch(function(){ host.innerHTML=''; host.appendChild(el('div','phempty','الملف مش راضية ينزل.')); });
  }
  function render(j){
    var host=document.getElementById('medPressBody'); if(!host) return;
    var rows=(j&&j.announced_reductions)||[];
    var c=document.getElementById('medPressCount'); if(c) c.textContent=num(rows.length);
    host.innerHTML='';
    if(!rows.length){ host.appendChild(el('div','phempty','مفيش صفوف معلنة.')); return; }
    var wrap=el('div','phlist');
    rows.forEach(function(r){
      var card=el('div','phc');
      card.appendChild(el('div','phn',r.name_ar||r.name_en||r.id));
      var line=[r.strength,r.form,r.pack].filter(function(x){return x;}).join(' · ');
      if(line) card.appendChild(el('div','phloc',line));
      var b=el('div','phb');
      b.appendChild(el('span','phb2','كان '+money(r.reported_previous_price)+' ج.م'));
      b.appendChild(el('span','phb2 ph24','بقى '+money(r.reported_new_price)+' ج.م'));
      card.appendChild(b);
      var s=el('a','phsrc','المصدر: '+(r.source_name||'خبر صحفي')+' ↗');
      s.href=r.source_url||'#'; s.target='_blank'; s.rel='noopener nofollow';
      card.appendChild(s);
      wrap.appendChild(card);
    });
    host.appendChild(wrap);
  }
  box.addEventListener('toggle',function(){ if(box.open) load(); });
  window.addEventListener('aq-lang',function(){ if(box.open && LOADED){ LOADED=false; load(); } });
})();

;
