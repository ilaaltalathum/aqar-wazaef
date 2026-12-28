/* ==== js/blk-01.js ==== */

/* أداء: (١) صور التابات المقفولة متتحمّلش (٢) طلب واحد لكل ملف (٣) كاش عادي للملفات الكبيرة */
(function(){
  var of=window.fetch&&window.fetch.bind(window); if(!of) return;
  var memo={};
  var BUILD_TAG=(document.documentElement.getAttribute("data-build")||"").trim();
  window.BUILD=BUILD_TAG||window.BUILD||"";   /* tv.js و quran-reader.js بيعتمدوا عليه في بستر البيانات */
  function sameOriginJson(u){
    if(!/\.json(\?|$)/.test(u)) return false;
    if(/^https?:\/\//i.test(u)){
      try{ return new URL(u,location.href).origin===location.origin; }catch(e){ return false; }
    }
    return true;
  }
  function withVer(u){
    if(!BUILD_TAG) return u;
    if(/[?&]v=/.test(u)) return u;
    return u+((u.indexOf("?")>=0)?"&":"?")+"v="+encodeURIComponent(BUILD_TAG);
  }
  window.fetch=function(input,init){
    var url=(typeof input==="string")?input:(input&&input.url);
    if(!url||(init&&init.method&&String(init.method).toUpperCase()!=="GET")) return of(input,init);
    var hasT=/[?&]t=\d+/.test(url);
    if(hasT){ /* تحديث صريح من المستخدم: سيب الـbust شغّال، بس من غير no-store */
      var i3={}; if(init){ for(var k3 in init) i3[k3]=init[k3]; }
      i3.cache="default";
      return of(url,i3);
    }
    var u=url.replace(/([?&])t=\d+/,"$1").replace(/[?&]$/,"");
    var isVer=/version\.json/.test(u);
    if(!isVer && sameOriginJson(u)) u=withVer(u);   /* كل ملف بيانات محلي بيتجاب بنسخة البناء */
    var key=u;
    /* الكاش بيخزّن **نص** الرد مش كائن Response: كل مستهلك بياخد Response جديد من نفس النص،
       فمفيش جسم مستهلك ولا clone ممكن يفشل */
    function asResp(txt){
      try{ return new Response(txt,{status:200,statusText:'OK',headers:{'Content-Type':'application/json; charset=utf-8'}}); }
      catch(e){ return txt; }
    }
    if(memo[key]) return memo[key].then(asResp);
    var i2=init;
    if(/\.json(\?|$)/.test(u)&&!isVer){
      i2={}; if(init){ for(var k in init) i2[k]=init[k]; }
      i2.cache="default";
    }
    var p=of(u,i2).then(function(r){
      if(!r || !r.ok) throw new Error('HTTP '+(r?r.status:'?'));
      return r.text();
    });
    memo[key]=p;
    p.catch(function(){ delete memo[key]; });
    return p.then(asResp);
  };
  (function(){
    var OP=XMLHttpRequest.prototype.open;
    XMLHttpRequest.prototype.open=function(m,u){
      try{
        if(String(m||"GET").toUpperCase()==="GET" && u && sameOriginJson(String(u))) u=withVer(String(u));
      }catch(e){}
      return OP.apply(this,arguments.length>2?[m,u].concat([].slice.call(arguments,2)):[m,u]);
    };
  })();
  function panelOf(n){ try{ return n.closest?n.closest('section[id^="panel-"]'):null; }catch(e){ return null; } }
  function deferImg(img){
    if(!img||img.nodeType!==1||img.tagName!=="IMG") return;
    if(img.getAttribute("data-src")) return;
    var src=img.getAttribute("src"); if(!src) return;
    var p=panelOf(img); if(!p||!p.hidden) return;
    img.setAttribute("data-src",src); img.removeAttribute("src");
  }
  function hydrate(p){
    if(!p) return;
    Array.prototype.forEach.call(p.querySelectorAll("img[data-src]"),function(i){
      var d=i.getAttribute("data-src"); if(d){ i.setAttribute("src",d); i.removeAttribute("data-src"); }
    });
  }
  function sweep(root){
    if(!root||root.nodeType!==1) return;
    if(root.tagName==="IMG") deferImg(root);
    if(root.querySelectorAll){ Array.prototype.forEach.call(root.querySelectorAll("img"),deferImg); }
  }
  try{
    var mo=new MutationObserver(function(ms){
      for(var i=0;i<ms.length;i++){
        var a=ms[i].addedNodes||[];
        for(var j=0;j<a.length;j++) sweep(a[j]);
      }
    });
    mo.observe(document.documentElement,{childList:true,subtree:true});
  }catch(e){}
  document.addEventListener("click",function(e){
    var t=e.target&&e.target.closest?e.target.closest('.tab[data-tab]'):null; if(!t) return;
    var k=t.getAttribute("data-tab");
    if(k==="apts"){ try{ if(window.__ensureApts) window.__ensureApts(); }catch(_){} }
    setTimeout(function(){ hydrate(document.getElementById("panel-"+k)); },0);
  },true);
  /* صور بايظة تختفي بدل ما تبان مكسورة */
  document.addEventListener("error",function(e){
    var t=e.target;
    if(t&&t.tagName==="IMG"){ t.style.visibility="hidden"; }
  },true);
})();

;
(function(){try{if(window.top!==window.self){window.top.location=window.self.location;}}catch(e){try{document.documentElement.style.display="none";}catch(_){}}})();
;
/* ==== js/blk-02.js ==== */

(function(){
  var sheet=document.getElementById("fpSheet"), title=document.getElementById("fpTitle"), body=document.getElementById("fpBody");
  if(!sheet||!title||!body) return;
  var T={
    privacy:["الخصوصية",
      '<p>الموقع مفتوح للكل من غير حساب ولا تسجيل. مفيش عندنا يوزر ولا باسورد ولا إيميل بتسجله.</p>'+
      '<p><b>اللي بيتخزن على جهازك بس:</b></p><ul>'+
      '<li>المدينة اللي اخترتها، والوضع الليلي/النهاري، ولغة الواجهة.</li>'+
      '<li>الذكر المختار في السبحة وعدّاده وهدفه (بيتحفظ في المتصفح).</li>'+
      '<li>آخر صفحة مصحف وأي علامات حطيتها.</li></ul>'+
      '<p>الحاجات دي في متصفحك انت، مش على سيرفر، ولو مسحت بيانات المتصفح بتتمسح.</p>'+
      '<p>مفيش بيع بيانات ولا مشاركة مع طرف تالت، ومفيش إعلانات مدفوعة بتتبعك.</p>'+
      '<p><b>الاستضافة:</b> الصفحة مستضافة على GitHub Pages، وملفات الصوت على Cloudflare، وبعض بيانات القرآن على CDN عام.</p>'],
    terms:["الشروط",
      '<p>الموقع بيجمع إعلانات ومعلومات من مصادر عامة (إعلانات عقارات ووظائف وعروض متاجر ومواعيد صلاة وأسعار).</p>'+
      '<ul><li>السعر والمواصفات مسؤولية المُعلن، مش مسؤولية الموقع.</li>'+
      '<li>الموقع مش وسيط ولا بائع ولا ضامن لأي صفقة أو وظيفة أو عرض.</li>'+
      '<li>اللينك الأصلي بتاع الإعلان هو المرجع، ولو فيه اختلاف بيننا وبينه، هو اللي بيمشي.</li>'+
      '<li>البيانات بتتحدث باستمرار، وممكن يحصل تأخير من المصدر نفسه.</li></ul>'+
      '<p>استخدم الموقع على مسؤوليتك، وراجع المصدر الأصلي قبل أي قرار مالي.</p>'],
    contact:["اتصل بنا",
      '<p>أسهل طريقة: كلّم مساعد الموقع نفسه — بياخد ملاحظتك وبيجاوبك على طول.</p>'+
      '<p>لو عندك إعلان غلط أو سعر قديم أو لينك مش شغال، ابعته من الشات واذكر اسم القسم.</p>',
      "ask"]
  };
  function open(k){
    if(k==="about"){
      close();
      var ds=document.querySelectorAll("details"), d=null;
      for(var i=0;i<ds.length;i++){ var sm=ds[i].querySelector("summary"); if(sm&&(sm.textContent||"").indexOf("عن الموقع")>-1){ d=ds[i]; break; } }
      if(d){ d.open=true; d.scrollIntoView({block:"center"}); }
      return;
    }
    var t=T[k]; if(!t) return;
    title.textContent=t[0]; body.innerHTML=t[1]+(t[2]==="ask"?'<button type="button" class="fp-go" id="fpAsk">افتح مساعد لاقيهالي</button>':"");
    sheet.hidden=false;
    var ask=document.getElementById("fpAsk");
    if(ask) ask.onclick=function(){
      close();
      var b=document.querySelector('[aria-label="اسأل مساعد لاقيهالي"]')||document.getElementById("askFab");
      if(b) b.click();
    };
  }
  function close(){ sheet.hidden=true; }
  document.addEventListener("click",function(e){
    var b=e.target&&e.target.closest?e.target.closest(".fnav-b"):null;
    if(!b) return;
    e.preventDefault(); open(b.getAttribute("data-fp"));
  });
  var x=document.getElementById("fpX"); if(x) x.onclick=close;
  sheet.addEventListener("click",function(e){ if(e.target===sheet) close(); });
  document.addEventListener("keydown",function(e){ if(e.key==="Escape"&&!sheet.hidden) close(); });
})();

;

/* أي لايت بوكس مفتوح يتقفل لما تغيّر القسم أو الـhash — كان بيفضل فوق الصفحة */
(function(){
  function shut(){
    var all=document.querySelectorAll(".lb.open");
    for(var i=0;i<all.length;i++){ all[i].classList.remove("open"); }
  }
  document.addEventListener("click",function(e){
    var t=e.target&&e.target.closest?e.target.closest(".tab,.go[data-qm],footer .fnav-b"):null;
    if(t) setTimeout(shut,30);
  },true);
  window.addEventListener("hashchange",function(){ setTimeout(shut,30); });
  document.addEventListener("keydown",function(e){ if(e.key==="Escape") shut(); });
})();

;
/* ==== js/blk-03.js ==== */

(function(){
  var CITIES=[
    {ar:"القاهرة",en:"Cairo",city:"Cairo",country:"Egypt"},
    {ar:"الإسكندرية",en:"Alexandria",city:"Alexandria",country:"Egypt"},
    {ar:"الجيزة",en:"Giza",city:"Giza",country:"Egypt"},
    {ar:"المنصورة",en:"Mansoura",city:"Mansoura",country:"Egypt"},
    {ar:"طنطا",en:"Tanta",city:"Tanta",country:"Egypt"},
    {ar:"أسيوط",en:"Asyut",city:"Asyut",country:"Egypt"},
    {ar:"الأقصر",en:"Luxor",city:"Luxor",country:"Egypt"},
    {ar:"أسوان",en:"Aswan",city:"Aswan",country:"Egypt"},
    {ar:"بورسعيد",en:"Port Said",city:"Port Said",country:"Egypt"},
    {ar:"السويس",en:"Suez",city:"Suez",country:"Egypt"},
    {ar:"مكة المكرمة",en:"Makkah",city:"Makkah",country:"Saudi Arabia"},
    {ar:"المدينة المنورة",en:"Madinah",city:"Madinah",country:"Saudi Arabia"},
    {ar:"الرياض",en:"Riyadh",city:"Riyadh",country:"Saudi Arabia"},
    {ar:"جدة",en:"Jeddah",city:"Jeddah",country:"Saudi Arabia"},
    {ar:"دبي",en:"Dubai",city:"Dubai",country:"United Arab Emirates"},
    {ar:"الدوحة",en:"Doha",city:"Doha",country:"Qatar"},
    {ar:"الكويت",en:"Kuwait City",city:"Kuwait City",country:"Kuwait"},
    {ar:"عمّان",en:"Amman",city:"Amman",country:"Jordan"},
    {ar:"بيروت",en:"Beirut",city:"Beirut",country:"Lebanon"},
    {ar:"إستانبول",en:"Istanbul",city:"Istanbul",country:"Turkey"},
    {ar:"لندن",en:"London",city:"London",country:"United Kingdom"},
    {ar:"باريس",en:"Paris",city:"Paris",country:"France"},
    {ar:"نيويورك",en:"New York",city:"New York",country:"United States"}
  ];
  try{ window.AQ_CITIES=CITIES; }catch(e){}
  var NAMES={Fajr:["الفجر","Fajr"],Sunrise:["الشروق","Sunrise"],Dhuhr:["الظهر","Dhuhr"],Asr:["العصر","Asr"],Maghrib:["المغرب","Maghrib"],Isha:["العشاء","Isha"]};
  var ORDER=["Fajr","Sunrise","Dhuhr","Asr","Maghrib","Isha"];
  var L=function(){ try{ return localStorage.getItem("aq_lang")==="en"?"en":"ar"; }catch(e){ return "ar"; } };
  var T=function(ar,en){ return window.__isEn()?en:ar; };
  var bar=document.getElementById("prayerBar"); if(!bar) return;
  var clockEl=document.getElementById("pbClock"), nextEl=document.getElementById("pbNext"), cityBtn=document.getElementById("pbCity");
  var pop=document.getElementById("pbPop"), searchEl=document.getElementById("pbSearch"), listEl=document.getElementById("pbList");
  var PRAYER_BUILD=(document.documentElement.getAttribute("data-build")||window.BUILD||"").trim();
  function cairoIdx(){ for(var i=0;i<CITIES.length;i++){ if(String(CITIES[i].city||"").toLowerCase()==="cairo") return i; } return 0; }
  function cityManual(){ try{ return localStorage.getItem("aq_city_manual")==="1"; }catch(e){ return false; } }
  function cityIdx(){
    if(!cityManual()) return cairoIdx();          /* مفيش اختيار يدوي → القاهرة مهما كانت aq_city */
    var i=parseInt(localStorage.getItem("aq_city")||"0",10); return (i>=0&&i<CITIES.length)?i:0;
  }
  function cityName(c){ return window.__isEn()?c.en:c.ar; }
  /* اسم المدينة مش بيتعرض في الهيدر — بيتخزن في #pbCityName للشيتات وبس */
  function setCityLabel(c){ var n=document.getElementById("pbCityName"); if(n) n.textContent=cityName(c); if(cityBtn){ cityBtn.setAttribute("aria-label","إعدادات الموقع — "+cityName(c)); cityBtn.setAttribute("title","إعدادات الموقع · "+cityName(c)); } }
  var cache={timings:null,timezone:null,date:null,stale:false};
  try{ var c0=JSON.parse(localStorage.getItem("aq_prayer")||"null");
    if(c0&&c0.timings&&c0.build&&c0.build===PRAYER_BUILD) cache=c0; }catch(e){}   /* كاش من build قديم = مرفوض */
  function todayKey(tz){
    try{ return new Intl.DateTimeFormat("en-CA",{timeZone:tz,year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date()); }
    catch(e){ return new Date().toISOString().slice(0,10); }
  }
  function tickClock(){
    var tz=cache.timezone||"Africa/Cairo";
    try{
      var s=new Intl.DateTimeFormat(window.__isEn()?"en-GB":"ar-EG",{timeZone:tz,hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:true}).format(new Date());
      /* على الموبايل الضيق: ساعة:دقيقة بس — الثواني كانت بتقصّ الشريط */
      var _ct=String(s).replace(/\u200f/g,"");
      if(window.__isEn()){ _ct=_ct.replace(/[\u0660-\u0669]/g,function(c){ return String(c.charCodeAt(0)-0x0660); }).replace(/\u066C/g,","); }
      clockEl.textContent=_ct;
    }catch(e){ clockEl.textContent=new Date().toTimeString().slice(0,8); }
  }
  function mins(hhmm){ var p=String(hhmm||"").split(":"); return (parseInt(p[0],10)||0)*60+(parseInt(p[1],10)||0); }
  function nowMins(tz){
    try{ var f=new Intl.DateTimeFormat("en-GB",{timeZone:tz,hour:"2-digit",minute:"2-digit",hour12:false}).format(new Date()); return mins(f); }
    catch(e){ var d=new Date(); return d.getHours()*60+d.getMinutes(); }
  }
  var healTried=false;
  function renderNext(){
    if(!cache.timings){ nextEl.textContent=T("مواقيت الصلاة مش متاحة دلوقتي","Prayer times unavailable"); return; }
    var tz=cache.timezone||"Africa/Cairo", cur=nowMins(tz), nxt=null, nxtM=null;
    for(var i=0;i<ORDER.length;i++){ var m=mins(cache.timings[ORDER[i]]); if(m>cur){ nxt=ORDER[i]; nxtM=m; break; } }
    var tomorrow=false;
    if(!nxt){ nxt="Fajr"; nxtM=mins(cache.timings.Fajr)+1440; tomorrow=true; }
    var diff=nxtM-cur;
    if(!healTried && (diff<0 || (tomorrow? diff>1440 : diff>360))){ healTried=true; setTimeout(function(){ load(true); },0); }
    var hh=Math.floor(diff/60), mm=diff%60;
    var num=function(n){ return (window.__isEn())?String(n):String(n).replace(/[0-9]/g,function(d){ return "٠١٢٣٤٥٦٧٨٩"[+d]; }); };
    hh=num(hh); mm=num(mm);
    var nm=NAMES[nxt]?(window.__isEn()?NAMES[nxt][1]:NAMES[nxt][0]):nxt;
    var rem=T(hh+"س "+mm+"د",hh+"h "+mm+"m");
    var base=nm+" · "+rem+(tomorrow?T(" (بكرة)"," (tomorrow)"):"");
    nextEl.textContent=base+(cache.stale?T(" · آخر تحديث محفوظ"," · cached"):"");
  }
  function fillList(q){
    var nq=(q||"").trim().toLowerCase(); listEl.innerHTML="";
    CITIES.forEach(function(c,i){
      var nm=cityName(c);
      if(nq && nm.toLowerCase().indexOf(nq)<0 && c.en.toLowerCase().indexOf(nq)<0) return;
      var b=document.createElement("button"); b.type="button"; b.textContent=nm;
      b.onclick=function(){ try{ localStorage.setItem("aq_city",String(i)); localStorage.setItem("aq_city_manual","1"); }catch(e){} pop.classList.remove("open"); try{ window.dispatchEvent(new CustomEvent("aq-city")); }catch(e){} };
      listEl.appendChild(b);
    });
    if(!listEl.children.length){ var d=document.createElement("div"); d.style.cssText="opacity:.7;font-size:.8rem;padding:6px 8px"; d.textContent=T("مفيش مدينة بالاسم ده","No city matches"); listEl.appendChild(d); }
  }
  function load(force){
    var c=CITIES[cityIdx()]; setCityLabel(c);
    /* مدينة تانية = مواقيت تانية: منعرضش أرقام مدينة غير اللي مختارة */
    if(cache.timings && cache.cityKey && cache.cityKey!==c.city){
      cache={timings:null,timezone:cache.timezone,date:cache.date,stale:false,cityKey:c.city,build:PRAYER_BUILD};
      try{ localStorage.removeItem("aq_prayer"); }catch(e){}
      renderNext();
    }
    var need=(!cache.timings)||cache.date!==todayKey(cache.timezone||"Africa/Cairo")||force
      ||cache.build!==PRAYER_BUILD||cache.cityKey!==c.city;
    if(!need){ renderNext(); tickClock(); return; }
    var url="https://api.aladhan.com/v1/timingsByCity?city="+encodeURIComponent(c.city)+"&country="+encodeURIComponent(c.country)+"&method=5";
    fetch(url,{cache:"no-store"}).then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); })
      .then(function(j){
        var d=j&&j.data; if(!d||!d.timings) throw new Error("bad payload");
        cache={timings:d.timings,timezone:(d.meta&&d.meta.timezone)||"Africa/Cairo",date:todayKey((d.meta&&d.meta.timezone)||"Africa/Cairo"),stale:false,city:c.en,cityKey:c.city,build:PRAYER_BUILD};
        try{ localStorage.setItem("aq_prayer",JSON.stringify(cache)); }catch(e){}
        renderNext(); tickClock();
      })
      .catch(function(){
        if(!load.retried){ load.retried=1; setTimeout(function(){ load.retried=0; load(true); },1200); return; }
        cache.stale=true;
        renderNext(); tickClock();
      });
  }
  // unified audio player: one sound at a time
  var audioEl=document.getElementById("aqAudio"), playBtn=document.getElementById("pbPlay");
  var RADIO=null, RADIOI=0, playingName=null;
  function radioLabel(){
    if(!playBtn) return;
    if(playingName){ playBtn.classList.add("on"); playBtn.textContent="■ "+playingName; }
    else { playBtn.classList.remove("on"); playBtn.textContent="▶ "+T("إذاعة القرآن","Quran Radio"); }
  }
  window.__aqStop=function(){ try{ audioEl.pause(); audioEl.removeAttribute("src"); audioEl.load(); }catch(e){} playingName=null; radioLabel(); };
  window.__aqPlay=function(name,url,fallbacks){
    if(!audioEl) return;
    if(window.__islStop){ try{ window.__islStop(); }catch(e){} }
    try{ audioEl.pause(); }catch(e){}
    try{ audioEl.preload="auto"; }catch(_e){}
    audioEl.src=url; playingName=name;
    try{ audioEl.load(); }catch(_e){}
    var fb=(fallbacks||[]).slice();
    var radioFail=function(){ if(fb.length){ var nx=fb.shift(); audioEl.src=nx; audioEl.play().catch(function(){}); return; } if(playBtn){ playBtn.textContent="القناة مش متاحة دلوقتي"; setTimeout(function(){ try{ radioLabel(); }catch(e){ playBtn.textContent="▶ إذاعة القرآن"; } },2600); } playingName=null; };
    audioEl.onerror=radioFail;
    if(window.AQ_AUDIO_STOP_ALL) window.AQ_AUDIO_STOP_ALL(audioEl);
    var pr = audioEl.play();
    if(pr&&pr.catch) pr.catch(radioFail);
    radioLabel();
  };
  function loadRadio(){
    if(RADIO) return Promise.resolve(RADIO);
    return fetch("quran-radio.json?v="+encodeURIComponent(document.documentElement.getAttribute("data-build")||""),{cache:"no-store"})
      .then(function(r){ return r.ok?r.json():null; }).then(function(j){ RADIO=j; return j; }).catch(function(){ return null; });
  }
  if(playBtn) playBtn.onclick=function(){
    if(playingName){ window.__aqStop(); return; }
    loadRadio().then(function(j){
      if(!j){ playBtn.textContent=T("الإذاعة مش متاحة دلوقتي","Radio unavailable"); return; }
      var nm=(window.__isEn()?(j.station_name_en||"Quran Radio"):(j.station_name_ar||"إذاعة القرآن"));
      window.__aqPlay(nm, j.primary, (j.fallbacks||[]).slice());
    });
  };
  window.addEventListener("aq-lang",function(){ radioLabel(); });
  cityBtn.onclick=function(ev){ ev.stopPropagation(); pop.classList.remove("open");
    try{ window.dispatchEvent(new CustomEvent("aq-set-open",{detail:{section:"place"}})); }catch(e){} };
  var _oldCityClick=function(ev){ fillList(searchEl.value); pop.classList.toggle("open");
    if(pop.classList.contains("open")){ var rc=cityBtn.getBoundingClientRect(); pop.style.top=(rc.bottom+window.scrollY+6)+"px"; pop.style.left=Math.max(8,Math.min(rc.left+window.scrollX, window.innerWidth-250))+"px"; searchEl.focus(); } };
  searchEl.addEventListener("input",function(){ fillList(this.value); });
  document.addEventListener("click",function(ev){ if(!pop.contains(ev.target)&&ev.target!==cityBtn) pop.classList.remove("open"); });
  window.addEventListener("aq-lang",function(){ setCityLabel(CITIES[cityIdx()]); renderNext(); tickClock(); });
  window.addEventListener("aq-city",function(){ setCityLabel(CITIES[cityIdx()]); load(true); });
  load(false);
  setInterval(function(){ tickClock(); renderNext(); },1000);
})();

;

(function(){
  var NS="la2ehaeli", el=document.getElementById("hits"); if(!el) return;
  var API="https://abacus.jasoncameron.dev";
  function cacheGet(k){ try{ var v=localStorage.getItem("aq_"+k); return v?JSON.parse(v):null; }catch(e){ return null; } }
  function cacheSet(k,v){ try{ localStorage.setItem("aq_"+k,JSON.stringify(v)); }catch(e){} }
  function paint(v,vis,stale){
    var f=function(n){ try{ return Number(n).toLocaleString("en-US"); }catch(e){ return String(n); } };
    el.textContent="Visits "+f(v||0)+" · Visitors "+f(vis||0)+(stale?" · cached":"");
  }
  function once(kind,key){
    try{
      if(kind==="visit" && sessionStorage.getItem("aq_seen")) return false;
      if(kind==="visitor" && localStorage.getItem("aq_me")) return false;
    }catch(e){}
    return true;
  }
  function mark(kind){
    try{ if(kind==="visit") sessionStorage.setItem("aq_seen","1"); else localStorage.setItem("aq_me","1"); }catch(e){}
  }
  function call(path){
    return fetch(API+path,{cache:"no-store"}).then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); })
      .then(function(j){ return (j&&typeof j.value==="number")?j.value:null; }).catch(function(){ return null; });
  }
  /* عدّاد الزوار: مش حرج — بنعرض الكاش فورًا ونسأل الشبكة بعد ما الصفحة تخلص */
  function start(){
  var pv = once("visit","sitevisits") ? call("/hit/"+NS+"/sitevisits") : call("/get/"+NS+"/sitevisits");
  var pu = once("visitor","sitevisitors") ? call("/hit/"+NS+"/sitevisitors") : call("/get/"+NS+"/sitevisitors");
  Promise.all([pv,pu]).then(function(a){
    var v=a[0], u=a[1], cv=cacheGet("visits"), cu=cacheGet("visitors");
    if(v===null && u===null){ if(cv!==null||cu!==null) paint(cv,cu,true); else el.textContent=""; return; }
    if(v!==null){ mark("visit"); cacheSet("visits",v); } else v=cv;
    if(u!==null){ mark("visitor"); cacheSet("visitors",u); } else u=cu;
    paint(v,u,(a[0]===null||a[1]===null));
  }).catch(function(){ var cv=cacheGet("visits"), cu=cacheGet("visitors"); if(cv!==null||cu!==null) paint(cv,cu,true); });
  }
  var cv0=cacheGet("visits"), cu0=cacheGet("visitors");
  if(cv0!==null||cu0!==null) paint(cv0,cu0,true);   /* الكاش فورًا — صفر طلبات في المسار الحرج */
  if(document.readyState==='complete') setTimeout(start,1500);
  else window.addEventListener('load',function(){ setTimeout(start,1500); },{once:true});
})();

;

(function(){
  var panel=document.getElementById("panel-radio"); if(!panel) return;
  var sel=document.getElementById("radioCountry"), q=document.getElementById("radioQ"),
      tagsBox=document.getElementById("radioTags"), meta=document.getElementById("radioMeta"), body=document.getElementById("radioBody");
  var COUNTRIES=[], TAGS=[], CUR="EG", CURTAG="", LIST=[];
  var RT_ALL=false;
  var LOADING=false, LOADT=0, LOADED_ONCE=false, EMPTYT0=0;   /* «مفيش» مش حالة تحميل */
  function L(){ try{ return localStorage.getItem("aq_lang")==="en"?"en":"ar"; }catch(e){ return "ar"; } }
  function T(ar,en){ return window.__isEn()?en:ar; }
  function esc(s){ return String(s==null?"":s).replace(/[&<>"]/g,function(c){ return ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]; }); }
  function setMeta(t){ if(meta) meta.textContent=t; }
  /* تطبيع عربي للبحث: أ/إ/آ→ا · ة→ه · ى→ي · شيل التشكيل والتطويل */
  function rnorm(v){
    return String(v==null?"":v)
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g,"")
      .replace(/\u0640/g,"")
      .replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه")
      .replace(/\s+/g," ").trim().toLowerCase();
  }
  var DEF_TAG="", DEF_DONE=false;
  function pickDefaultTag(){
    if(DEF_TAG) return DEF_TAG;
    var want=["ديني","اسلامي","إسلامي","قرآن","اسلام","إسلام"];
    var have={};
    LIST.forEach(function(x){ labelsOf(x).forEach(function(l){ have[l]=(have[l]||0)+1; }); });
    for(var i=0;i<want.length;i++){ if(have[want[i]]){ DEF_TAG=want[i]; return DEF_TAG; } }
    /* أقرب تطابق مطبّع */
    var keys=Object.keys(have);
    for(var k=0;k<keys.length;k++){ if(rnorm(keys[k]).indexOf("دين")>=0||rnorm(keys[k]).indexOf("اسلام")>=0){ DEF_TAG=keys[k]; return DEF_TAG; } }
    return "";
  }
  function applyDefaults(){
    if(DEF_DONE) return; 
    var savedTag=""; try{ savedTag=localStorage.getItem("aq_radio_tag")||""; }catch(e){}
    if(savedTag==="__all__"){ CURTAG=""; DEF_DONE=true; return; }   /* المستخدم اختار «الكل» صراحة */
    if(savedTag){ CURTAG=savedTag; DEF_DONE=true; return; }
    var t=pickDefaultTag();
    if(t){ CURTAG=t; }
    DEF_DONE=true;
    try{ var rf=document.getElementById("radioFiltersBtn"), rc=document.getElementById("radioTags");
      if(rf&&rc&&rc.style.display==="none"){ rc.style.display="flex"; rf.setAttribute("aria-expanded","true"); rf.textContent="الفلاتر ▴"; } }catch(e){}
  }
  function loadData(){
    return Promise.all([
      fetch("radio-countries.json",{cache:"no-store"}).then(function(r){ return r.ok?r.json():null; }).catch(function(){ return null; }),
      fetch("radio-tags.json",{cache:"no-store"}).then(function(r){ return r.ok?r.json():null; }).catch(function(){ return null; })
    ]).then(function(a){
      COUNTRIES=(a[0]&&a[0].countries)||[]; TAGS=(a[1]&&a[1].tags)||[];
      fillCountries(); fillTags();
    });
  }
  function fillCountries(){
    if(!sel) return;
    sel.innerHTML="";
    COUNTRIES.forEach(function(c){
      var o=document.createElement("option"); o.value=c.code; o.textContent=(window.__isEn()?c.name_en:c.name_ar)+" ("+c.stations+")";
      if(c.code===CUR) o.selected=true; sel.appendChild(o);
    });
    if(sel.querySelector('[value="'+CUR+'"]')) sel.value=CUR;
  }
  var TAG_AR={"quran":"قرآن","arabic":"عربي","islam":"إسلام","islamic":"إسلامي","religious":"ديني","egypt":"مصري","eg":"مصري","middle-east":"شرق أوسط","classics":"كلاسيك","music":"موسيقى","القرآن":"قرآن","القرآن الكريم":"قرآن","اسلامي":"إسلامي","دين":"ديني","hussary":"الحصري","hussari":"الحصري","minshawi":"المنشاوي","abdulbasit":"عبد الباسط","afasy":"العفاسي","afasi":"العفاسي","murattal":"مرتل","mojawwad":"مجوّد","tajweed":"تجويد","reciter":"قارئ","recitation":"تلاوة","hafs":"حفص","egyptian":"مصري","cairo":"القاهرة","religion":"ديني","classical":"كلاسيك","pop":"بوب","arabic pop":"بوب عربي","arabic music":"موسيقى عربية","oriental":"شرقي","romance":"رومانسي","classic hits":"كلاسيك هيتس","hits":"هيتس","mahraganat":"مهرجانات","radiodrama":"دراما","radio drama":"دراما","library":"مكتبة","uploads":"مرفوعات","jazz":"جاز","rock":"روك","pop":"بوب","ambient":"أمبينت","electronic":"إلكتروني","chillout":"تشيل أوت","easy listening":"هادئ","news":"أخبار","talk":"حوار","classical":"كلاسيك","dance":"رقص","hits":"هيتس","oldies":"قديم","country":"كانتري","blues":"بلوز","folk":"فولك","metal":"ميتال","hip hop":"هيب هوب","hip-hop":"هيب هوب","reggae":"ريجي","latin":"لاتيني","soul":"سول","funk":"فانك","disco":"ديسكو","house":"هاوس","techno":"تكنو","trance":"ترانس","soundtrack":"موسيقى تصويرية","soundtracks":"موسيقى تصويرية","top 40":"توب ٤٠","top40":"توب ٤٠","80s":"الثمانينات","90s":"التسعينات","70s":"السبعينات","60s":"الستينات","2000s":"الألفينات","2010s":"٢٠١٠s","indie":"إندي","alternative":"بديل","punk":"بانك","ska":"سكا","gospel":"إنجيلي","opera":"أوبرا","salsa":"سالسا","bossa nova":"بوسا نوفا","mashup":"ماش أب","live":"بث مباشر","culture":"ثقافة","sport":"رياضة","sports":"رياضة","comedy":"كوميدي","public":"عام","varied":"منوّع","variety":"منوّع","adult contemporary":"معاصر للكبار","easy":"هادئ","chill":"هاوس هادئ","lounge":"لاونج","world":"عالمي","international":"عالمي","community":"مجتمعي","local":"محلي","regional":"إقليمي"};
  var TAG_EN={"quran":"Quran","arabic":"Arabic","islam":"Islam","islamic":"Islamic","religious":"Religious","news":"News","talk":"Talk","music":"Music","pop":"Pop","rock":"Rock","jazz":"Jazz","classical":"Classical","ambient":"Ambient","country":"Country","sport":"Sport","sports":"Sports","culture":"Culture","variety":"Variety","comedy":"Comedy","kids":"Kids","oldies":"Oldies","folk":"Folk","blues":"Blues","dance":"Dance","electronic":"Electronic","hiphop":"Hip-hop","rap":"Rap","soul":"Soul","reggae":"Reggae","latin":"Latin","metal":"Metal","punk":"Punk","soundtrack":"Soundtrack","instrumental":"Instrumental","nasheed":"Nasheed","tafsir":"Tafsir","recitation":"Recitation","business":"Business","education":"Education","health":"Health","local":"Local","regional":"Regional","world":"World"};
  function labOf(t){ t=String(t||"").trim().toLowerCase(); if(!t) return "";
    if(window.__isEn&&window.__isEn()) return TAG_EN[t]||(t.charAt(0).toUpperCase()+t.slice(1));
    return TAG_AR[t]||t; }
  function labelsOf(x){
    var seen={}, out=[];
    String(x.tags||"").split(",").forEach(function(t){ var l=labOf(t); if(l && !seen[l]){ seen[l]=1; out.push(l); } });
    return out;
  }
  function fillTags(){
    if(!tagsBox) return; tagsBox.innerHTML="";
    var groups={}, order=[];
    LIST.forEach(function(x){ labelsOf(x).forEach(function(l){ if(!groups[l]){ groups[l]=0; order.push(l); } groups[l]++; }); });
    if(!order.length) return;
    var sorted=order.sort(function(a,b){ return groups[b]-groups[a]; });
    tagsBox.style.flexDirection="column"; tagsBox.style.gap="2px"; tagsBox.style.width="100%"; tagsBox.style.maxWidth="100%";
    var row=document.createElement("div"); row.className="fgroup";
    row.style.cssText="width:100%;max-width:100%;box-sizing:border-box;scroll-snap-type:none";
    var sp=document.createElement("span"); sp.className="flabel"; sp.textContent=T("النوع","Type");
    row.appendChild(sp); tagsBox.appendChild(row);
    var all=document.createElement("button"); all.type="button"; all.className="chip"+(CURTAG?"":" active");
    all.textContent=T("الكل","All")+" "+LIST.length;
    all.onclick=function(){ CURTAG=""; try{ localStorage.setItem("aq_radio_tag","__all__"); }catch(e){} fillTags(); render(); }; row.appendChild(all);
    var lim=RT_ALL?sorted.length:Math.min(8,sorted.length);
    sorted.slice(0,lim).forEach(function(l){
      var n=groups[l]||0;
      var b=document.createElement("button"); b.type="button"; b.className="chip"+(CURTAG===l?" active":"");
      var lsp=document.createElement("span");
      if(/^[A-Za-z0-9 ._-]+$/.test(l)) lsp.setAttribute("data-num","1");
      lsp.textContent=l; b.appendChild(lsp); b.appendChild(document.createTextNode(" "+n));
      if(!n && CURTAG!==l){ b.disabled=true; b.style.opacity=".45"; }
      else b.onclick=function(){ CURTAG=(CURTAG===l?"":l); try{ localStorage.setItem("aq_radio_tag",CURTAG); }catch(e){} fillTags(); render(); };
      row.appendChild(b);
    });
    if(sorted.length>8){
      var xb=document.createElement("button"); xb.type="button"; xb.className="chip";
      xb.textContent=RT_ALL?"أقل ▴":(T("كل الأنواع","All types")+" "+sorted.length+" ▾");
      xb.onclick=function(){ RT_ALL=!RT_ALL; fillTags(); };
      row.appendChild(xb);
    }
  }
  function fetchStations(tryN){
    tryN=tryN||0;
    /* المحطات من ملف محلي لكل دولة — الواجهة مبتندهش radio-browser.info خالص */
    var _b=document.documentElement.getAttribute("data-build")||"";
    var url="radio/"+encodeURIComponent(CUR)+".json"+(_b?("?v="+encodeURIComponent(_b)):"");
    setMeta(tryN?T("بنعيد المحاولة…","Retrying…"):T("بيحمّل…","Loading…"));
    LOADING=true; LOADT=Date.now(); EMPTYT0=0;
    setTimeout(function(){ if(LOADING && Date.now()-LOADT>=6000){ LOADING=false; setMeta(T("تعذر التحميل — جرّب تحديث","Couldn't load — try refreshing")); try{ if(body){
      body.innerHTML='';
      var _fd=document.createElement("div"); _fd.className="empty"; _fd.textContent=T("تعذر التحميل — جرّب تحديث","Couldn't load — try refreshing");
      var _fb=document.createElement("button"); _fb.type="button"; _fb.className="chip"; _fb.textContent=T("تحديث","Refresh");
      _fb.onclick=function(){ location.reload(); };
      body.appendChild(_fd); body.appendChild(_fb);
    } }catch(e){} } }, 6200);
    fetch(url,{cache:"no-store"}).then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); })
      .then(function(arr){
        var got=(arr||[]).map(function(x){ return x&&({name:x.n||x.name, url_resolved:x.u||x.url_resolved||x.url, tags:(x.t!=null?x.t:x.tags), homepage:x.h||x.homepage}); })
                        .filter(function(x){ return x && x.name && (x.url_resolved||x.url); });
        if(!got.length && tryN<2){ return fetchStations(tryN+1); }     /* self-heal: نتيجة فاضية = نعيد */
        /* إذاعة القرآن الكريم أول القايمة (الافتراضي) */
        try{
          var qi=-1;
          for(var z=0;z<got.length;z++){ if(rnorm(got[z].name).indexOf("اذاعه القران")>=0){ qi=z; break; } }
          if(qi>0){ var one=got.splice(qi,1)[0]; got.unshift(one); }
        }catch(e){}
        LOADING=false; LOADED_ONCE=true;
        LIST=got;
        try{ applyDefaults(); }catch(e){}
        /* رقم البلد في القايمة يتحدّث لعدد المحطات اللي وصلت فعلًا */
        try{ if(sel && sel.options && sel.options[sel.selectedIndex]){
          var _op=sel.options[sel.selectedIndex];
          var _nm=String(_op.textContent||"").replace(/\s*\([^)]*\)\s*$/,"").trim();
          _op.textContent=_nm+" ("+String(got.length).replace(/\d/g,function(d){return "٠١٢٣٤٥٦٧٨٩"[d];})+")";
        } }catch(e){}
        /* لو النوع المختار مش موجود في البلد الجديدة، ارجع «الكل» بدل شاشة فاضية */
        if(CURTAG){
          var _has=false;
          for(var _i=0;_i<got.length;_i++){ if(labelsOf(got[_i]).indexOf(CURTAG)>=0){ _has=true; break; } }
          if(!_has){ CURTAG=""; try{ localStorage.setItem("aq_radio_tag","__all__"); }catch(e){} }
        }
        fillTags(); render();
      })
      .catch(function(){
        LOADING=false;
        if(tryN<2){ setTimeout(function(){ fetchStations(tryN+1); }, 800*(tryN+1)); return; }   /* self-heal: فشل الشبكة */
        LIST=[]; setMeta(T("الراديو مش متاح دلوقتي","Radio unavailable right now"));
        if(body){
          body.innerHTML="";
          var d=document.createElement("div"); d.className="empty"; d.textContent=T("مفيش محطات محمّلة دلوقتي — جرّب تاني","No stations loaded — try again");
          var b2=document.createElement("button"); b2.type="button"; b2.className="chip"; b2.textContent=T("جرّب تاني","Retry");
          b2.onclick=function(){ fetchStations(0); };
          body.appendChild(d); body.appendChild(b2);
        }
      });
  }
  function render(){
    if(!body) return;
    var nq=rnorm(q&&q.value||"");
    var rows=LIST.filter(function(x){
      if(nq && rnorm(x.name).indexOf(nq)<0) return false;
      if(!CURTAG) return true;
      return labelsOf(x).indexOf(CURTAG)>=0;
    });
    body.innerHTML="";
    if(!rows.length){
      if(LOADING || !LOADED_ONCE){
        if(!EMPTYT0) EMPTYT0=Date.now();
        var _el=Date.now()-EMPTYT0;
        if(_el<6000){
          setMeta(T("بيحمّل…","Loading…"));
          var _le=document.createElement("div"); _le.className="empty"; _le.textContent=T("بيحمّل…","Loading…");
          body.appendChild(_le); return;
        }
        setMeta(T("تعذر التحميل — جرّب تحديث","Couldn't load — try refreshing"));
        var _fe=document.createElement("div"); _fe.className="empty"; _fe.textContent=T("تعذر التحميل — جرّب تحديث","Couldn't load — try refreshing");
        var _fb=document.createElement("button"); _fb.type="button"; _fb.className="chip"; _fb.textContent=T("تحديث","Refresh");
        _fb.onclick=function(){ location.reload(); };
        body.appendChild(_fe); body.appendChild(_fb); return;
      }
      setMeta(T("مفيش قنوات","No stations"));
      var e=document.createElement("div"); e.className="empty";
      e.textContent=nq?T("مفيش قناة بالاسم ده","No station with that name"):T("مفيش قنوات مطابقة","No matching stations");
      body.appendChild(e); return;
    }
    setMeta(rows.length+" "+T("قناة","stations")+(rows.length<LIST.length?(" "+T("من","of")+" "+LIST.length):"")+(CURTAG?(" \u00b7 "+labOf(CURTAG)):""));
    /* العدّاد في القايمة = عدد اللي معروض فعلًا، مش رقم من مصدر تاني */
    try{ if(sel && sel.options && sel.options[sel.selectedIndex]){
      var _o=sel.options[sel.selectedIndex];
      var _n=String(_o.textContent||"").replace(/\s*\([^)]*\)\s*$/,"").trim();
      /* رقم الدولة = كل محطات الدولة، مش عدد الصفوف بعد فلتر النوع */
      _o.textContent=_n+" ("+String(LIST.length).replace(/\d/g,function(d){return "٠١٢٣٤٥٦٧٨٩"[d];})+")";
    } }catch(e){}
    /* عدّاد التاب يقول اللي هو معروض فعلًا، والرقم الكبير يفضل جنبه مش بدله */
    try{
      var _ce=document.getElementById("n-radio");
      var _en=(document.documentElement.getAttribute("lang")||"ar").indexOf("en")===0;
      var _f=function(v){ v=String(v); return _en? v : v.replace(/\d/g,function(d){return "٠١٢٣٤٥٦٧٨٩"[d];}); };
      var _cn=(sel&&sel.options&&sel.options[sel.selectedIndex])?String(sel.options[sel.selectedIndex].textContent||"").replace(/\s*\(.*\)\s*$/,"").trim():"";
      var _tot=(window.COUNTS&&typeof COUNTS.radio==="number")?COUNTS.radio:0;
      if(_ce) _ce.textContent=_f(rows.length)+(T(" محطة"," stations"))+(_cn?(T(" في "," in ")+_cn):"")+(_tot?(T(" · "," · ")+_f(_tot)+T(" في كل البلاد"," worldwide")):"");
    }catch(e){}
    var frag=document.createDocumentFragment();
    rows.slice(0,120).forEach(function(x){
      var card=document.createElement("article"); card.className="card";
      var h=document.createElement("div"); h.className="ctitle"; h.textContent=x.name||"—"; card.appendChild(h);
      var tg=document.createElement("div"); tg.className="pnote"; tg.textContent=(x.tags||"").split(",").slice(0,3).join(" · ")||T("بدون نوع","no tags"); card.appendChild(tg);
      var row=document.createElement("div"); row.className="cfoot";
      var play=document.createElement("button"); play.type="button"; play.className="go"; play.textContent=T("تشغيل","Play");
      play.onclick=function(){
        if(!window.__aqPlay) return;
        var u=String(x.url_resolved||x.url||"").trim();
        if(!u) return;
        /* https أولًا: الصفحة https، وأي http بيتحجب كـmixed content */
        var alt=/^http:\/\//i.test(u)?u.replace(/^http:/i,"https:"):u;
        var btn=play, wasHttp=/^http:\/\//i.test(u);
        window.__aqPlay(x.name||"—", alt, alt===u?[]:[u]);
        /* لو المحطة http ومفيش منها https شغال، الزرار يقول الحقيقة بدل ما يفضل ميت */
        if(wasHttp) setTimeout(function(){
          var a=document.getElementById("aqAudio");
          if(a && a.error){ btn.textContent=T("مش متاحة على https","Not available on https"); btn.disabled=true; btn.title=T("المحطة دي بتبثّ على http بس، والمتصفح بيمنعها على صفحة آمنة","This station streams over http only, which the browser blocks on a secure page"); }
        },4200);
      };
      row.appendChild(play);
      if(x.homepage){ var a=document.createElement("a"); a.className="go"; a.href=x.homepage; a.target="_blank"; a.rel="noopener nofollow"; a.textContent=T("الموقع ↗","Site ↗"); row.appendChild(a); }
      card.appendChild(row); frag.appendChild(card);
    });
    body.appendChild(frag);
  }
  var started=false;
  function boot(){ if(started) return; started=true; loadData().then(function(){ fetchStations(); }); }
  document.querySelectorAll('.tab[data-tab="radio"]').forEach(function(t){ t.addEventListener("click",boot); });
  var rfb=document.getElementById("radioFiltersBtn"), rch=document.getElementById("radioTags");
  if(rfb&&rch){ rfb.onclick=function(){ var open=getComputedStyle(rch).display!=="none"; rch.style.display=open?"none":"flex"; rfb.setAttribute("aria-expanded",open?"false":"true"); rfb.textContent=open?"الفلاتر ▾":"الفلاتر ▴"; }; }
  if(sel) sel.onchange=function(){ CUR=this.value; fetchStations(); };
  if(q) q.addEventListener("input",function(){ clearTimeout(q._t); q._t=setTimeout(render,180); });
  window.addEventListener("aq-lang",function(){ fillCountries(); fillTags(); render(); });
})();

;

(function(){
  var panel=document.getElementById("panel-islamic"); if(!panel) return;
  var q=document.getElementById("islQ"), body=document.getElementById("islBody"), meta=document.getElementById("islMeta"),
      chips=document.getElementById("islChips"), back=document.getElementById("islBack"), sel=document.getElementById("islReciter");
  var RECITERS=[], SHEIKHS=[], SUWAR=[], QI=null, CUR=null, MODE="surahs", STARTED=false;
  var ISLF={type:"all", juz:"all", sort:"mushaf"};
  var LS_REC="aq_quran_reciter", LS_DUR="aq_quran_dur", LS_LAST="aq_last_surah";
  var DUR={}, AUD=null, ST={n:0,url:"",state:"idle"}, SW=false, DRAG=false;
  function L(){ try{ return localStorage.getItem("aq_lang")==="en"?"en":"ar"; }catch(e){ return "ar"; } }
  function T(ar,en){ return window.__isEn()?en:ar; }
  function nm(o){ return window.__isEn()?((o&&(o.name_en||o.name_ar))||""):((o&&(o.name_ar||o.name_en))||""); }
  function fmtN(n){ var s=String(n); return window.__isEn()?((typeof n==="number")?n.toLocaleString("en-US"):s):s.replace(/[0-9]/g,function(d){ return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }
  function esc(s){ return String(s==null?"":s).replace(/[&<>"]/g,function(c){ return ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]; }); }
  function setMeta(t){ if(meta) meta.textContent=t; }
  function pad3(n){ return ("00"+n).slice(-3); }
  function fmtTime(s){
    if(!isFinite(s)||s<0) return "—";
    s=Math.round(s);
    var h=Math.floor(s/3600), m=Math.floor(s%3600/60), x=s%60;
    return fmtN((h? h+":"+(m<10?"0":"")+m : String(m))+":"+(x<10?"0":"")+x);
  }
  function serverOf(r){ var s=(r&&r.server)||""; if(!/^https?:\/\/[^\s"'<>]+$/.test(s)) return ""; return s.slice(-1)==="/"?s:s+"/"; }
  function avail(r,n){ return !!(r&&(r.surah_list||[]).indexOf(n)>=0); }
  function urlFor(r,n){ var s=serverOf(r); return (s&&avail(r,n))?(s+pad3(n)+".mp3"):""; }
  function store(k,v){ try{ if(v==null) localStorage.removeItem(k); else localStorage.setItem(k,v); }catch(e){} }
  function read(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function loadDur(){ try{ var j=JSON.parse(read(LS_DUR)||"{}"); if(j&&typeof j==="object") DUR=j; }catch(e){ DUR={}; } }
  function saveDur(){ try{ var s=JSON.stringify(DUR); if(s.length<300000) localStorage.setItem(LS_DUR,s); }catch(e){} }
  function durOf(r,n){ if(!r) return 0; var m=DUR[String(r.moshaf_id)]; if(!m) return 0; var v=m[n]; return (isFinite(v)&&Number(v)>0)?Number(v):0; }
  function setDur(r,n,v){ if(!r||!(v>0)) return; var k=String(r.moshaf_id); if(!DUR[k]) DUR[k]=[]; DUR[k][n]=Math.round(v*10)/10; saveDur(); }
  function rowsOf(id){ return RECITERS.filter(function(x){ return String(x.id)===String(id); }); }
  function preferred(id){
    var rows=rowsOf(id); if(!rows.length) return null;
    var mur=rows.filter(function(x){ return /مرتل/.test(x.rewaya||"")&&/حفص/.test(x.rewaya||""); });
    return mur[0]||rows[0];
  }
  function pickDefault(){
    var saved=read(LS_REC);
    var r=saved?RECITERS.filter(function(x){ return String(x.moshaf_id)===String(saved); })[0]:null;
    return r||preferred(112)||RECITERS[0]||null;
  }
  function tagOf(r){
    var w=String((r&&r.rewaya)||"");
    if(/حفص/.test(w)&&/مرتل/.test(w)) return "";
    if(/المعلم/.test(w)) return T("معلم","Muallim");
    if(/مجود/.test(w)) return T("مجود","Mujawwad");
    if(/ورش/.test(w)) return T("ورش","Warsh");
    if(/الدوري/.test(w)) return T("دوري","Al-Duri");
    if(/قالون/.test(w)) return T("قالون","Qalun");
    return "";
  }
  function fillSelect(){
    if(!sel) return;
    var rows=RECITERS.slice().sort(function(a,b){ return String(a.name_ar||"").localeCompare(String(b.name_ar||""),"ar"); });
    var h=[];
    rows.forEach(function(r){
      var tg=tagOf(r);
      h.push('<option value="'+esc(r.moshaf_id)+'">'+esc(nm(r)+(tg?" · "+tg:""))+'</option>');
    });
    sel.innerHTML=h.join("");
    if(CUR) sel.value=String(CUR.moshaf_id);
  }
  function fillChips(){
    if(!chips) return;
    chips.innerHTML="";
    var req=SHEIKHS.filter(function(s){ return s.required_by_request; });
    req.forEach(function(s){
      var r=preferred(s.id); if(!r) return;
      var b=document.createElement("button");
      b.type="button"; b.className="chip"+(CUR&&String(CUR.id)===String(s.id)?" active":"");
      b.textContent=nm(r);
      b.onclick=function(){ setReciter(r.moshaf_id); };
      chips.appendChild(b);
    });
    if(MODE==="surahs" && SUWAR.length){
      var all=SUWAR;
      function sJuzList(x){ if(!QI||!QI.juz) return []; var a=x.start_page||1, b=x.end_page||a, out=[];
        QI.juz.forEach(function(j){ if(!(j.end_page<a||j.start_page>b)) out.push(String(j.juz)); }); return out; }
      function sType(x){ return x.type==="makki"?"makki":"madani"; }
      function sPass(x,skip){
        if(skip!=="type" && ISLF.type!=="all" && sType(x)!==ISLF.type) return false;
        if(skip!=="juz" && ISLF.juz!=="all" && sJuzList(x).indexOf(String(ISLF.juz))<0) return false;
        return true;
      }
      function rowFor(label){
        var row=document.createElement("div"); row.className="fgroup";
        row.style.cssText="width:100%;max-width:100%;box-sizing:border-box;scroll-snap-type:none";
        var sp=document.createElement("span"); sp.className="flabel"; sp.textContent=label;
        row.appendChild(sp); chips.appendChild(row); return row;
      }
      function addGroup(label,key,get,map){
        var vals={};
        all.forEach(function(x){ if(!sPass(x,key)) return; var v=get(x); vals[v]=(vals[v]||0)+1; });
        var keys=Object.keys(vals); if(keys.length<2) return;
        var row=rowFor(label);
        var n0=all.filter(function(x){ return sPass(x,key); }).length;
        var ac=document.createElement("button"); ac.type="button"; ac.className="chip"+(ISLF[key]==="all"?" active":"");
        ac.textContent=T("الكل","All")+" "+fmtN(n0);
        ac.onclick=function(){ ISLF[key]="all"; fillChips(); renderSurahs(); };
        row.appendChild(ac);
        keys.sort(function(a,b){ return vals[b]-vals[a]; }).forEach(function(v){
          var n=vals[v]||0;
          var b=document.createElement("button"); b.type="button";
          b.className="chip"+(ISLF[key]===v?" active":""); b.textContent=(map[v]||v)+" "+fmtN(n);
          if(!n && ISLF[key]!==v){ b.disabled=true; b.style.opacity=".45"; }
          else b.onclick=function(){ ISLF[key]=v; fillChips(); renderSurahs(); };
          row.appendChild(b);
        });
      }
      addGroup(T("نوع السورة","Revelation"),"type",sType,{makki:T("مكية","Makki"),madani:T("مدنية","Madani")});
      (function(){
        if(!QI||!QI.juz) return;
        var row=rowFor(T("الجزء (١–٣٠)","Juz (1–30)"));
        var allN=all.filter(function(x){ return sPass(x,"juz"); }).length;
        var ac=document.createElement("button"); ac.type="button"; ac.className="chip"+(ISLF.juz==="all"?" active":"");
        ac.textContent=T("كل الأجزاء","All juz")+" "+fmtN(allN);
        ac.onclick=function(){ ISLF.juz="all"; fillChips(); renderSurahs(); };
        row.appendChild(ac);
        QI.juz.forEach(function(j){
          var n=all.filter(function(x){ return sPass(x,"juz") && sJuzList(x).indexOf(String(j.juz))>=0; }).length;
          var b=document.createElement("button"); b.type="button";
          b.className="chip"+(String(ISLF.juz)===String(j.juz)?" active":"");
          b.textContent=fmtN(j.juz)+" "+fmtN(n);
          b.title=T("الجزء ","Juz ")+fmtN(j.juz)+" · "+T("صفحات ","pages ")+fmtN(j.start_page)+"–"+fmtN(j.end_page)+" · "+T("يبدأ من ","starts ")+fmtN(j.surah)+":"+fmtN(j.ayah);
          if(!n && String(ISLF.juz)!==String(j.juz)){ b.disabled=true; b.style.opacity=".45"; }
          else b.onclick=function(){ ISLF.juz=String(j.juz); fillChips(); renderSurahs(); };
          row.appendChild(b);
        });
      })();
    }
    try{
      var on=chips.querySelector(".chip.active");
      if(on){ var cr=chips.getBoundingClientRect(), br=on.getBoundingClientRect();
        if(br.left<cr.left+10||br.right>cr.right-10){
          chips.scrollLeft += (br.left+br.width/2)-(cr.left+cr.width/2); } }
    }catch(e){}
  }
  function renderSurahs(){
    MODE="surahs";
    if(back){ back.hidden=false; back.textContent=T("المشايخ","Reciters"); }
    if(q) q.placeholder=T("دوّر على سورة بالاسم…","Search surahs…");
    if(!body) return;
    CUR=CUR||pickDefault();
    if(!CUR){ setMeta(T("القرآن مش متاح دلوقتي","Quran unavailable right now")); return; }
    var nq=((q&&q.value)||"").trim().toLowerCase();
    var list=SUWAR.slice().sort(function(a,b){ return a.number-b.number; });
    if(ISLF.type!=="all") list=list.filter(function(x){ return (x.type==="makki"?"makki":"madani")===ISLF.type; });
    if(ISLF.juz!=="all") list=list.filter(function(x){
      var a=x.start_page||1, b=x.end_page||a, jj=+ISLF.juz;
      var row=(QI&&QI.juz||[]).filter(function(j){ return j.juz===jj; })[0];
      if(!row) return true;
      return !(row.end_page<a || row.start_page>b);
    });
    var _srt=ISLF.sort||"mushaf";
    if(_srt==="long") list.sort(function(a,b){ return (b.ayahs||0)-(a.ayahs||0)||a.number-b.number; });
    else if(_srt==="short") list.sort(function(a,b){ return (a.ayahs||0)-(b.ayahs||0)||a.number-b.number; });
    else if(_srt==="old") list.sort(function(a,b){ return ((a.rev||999)-(b.rev||999))||a.number-b.number; });
    else list.sort(function(a,b){ return a.number-b.number; });
    if(nq) list=list.filter(function(s){
      return String(s.number).indexOf(nq)>=0 ||
        String(s.name_ar||"").toLowerCase().indexOf(nq)>=0 ||
        String(s.name_en||"").toLowerCase().indexOf(nq)>=0;
    });
    setMeta(fmtN(list.length)+" "+T("سورة","surahs")+(list.length<SUWAR.length?(" "+T("من","of")+" "+fmtN(SUWAR.length)):"")+" · "+T("القارئ","Reciter")+": "+nm(CUR));
    var h=[];
    list.forEach(function(s){
      var n=s.number, url=urlFor(CUR,n), d=durOf(CUR,n);
      var tname=(s.type==="makki"?T("مكية","Makki"):T("مدنية","Madani"));
      h.push('<article class="qcard" data-n="'+n+'">');
      h.push('<div class="qhead"><span class="qnum">'+fmtN(n)+'</span><span class="qname">'+esc(nm(s))+'</span><span class="qtype">'+esc(tname)+'</span></div>');
      if(url){
        h.push('<div class="qp">'
          +'<button type="button" class="qplay" data-act="play" data-n="'+n+'" aria-label="'+esc(T("استمع","Listen")+" — "+nm(s))+'">'
          +'<span class="qic" aria-hidden="true">▶</span><span class="qtxt">'+esc(T("استمع","Listen"))+'</span></button>'
          +'<span class="qstat" data-role="stat" aria-live="polite"></span>'
          +'<span class="qdur" data-role="dur">'+(d?fmtTime(d):"—")+'</span></div>');
      } else {
        h.push('<div class="qna">'+esc(T("التلاوة مش متاحة للقارئ ده","Recitation not available for this reciter"))+'</div>');
      }
      h.push('</article>');
    });
    body.innerHTML=h.join("");
    if(ST.n&&ST.state!=="idle"){ setState(ST.state); paintTime(); }
  }
  function renderReciters(){
    MODE="reciters";
    if(back){ back.hidden=false; back.textContent=T("السور","Surahs"); }
    if(q) q.placeholder=T("دوّر على شيخ بالاسم…","Search reciters…");
    if(!body) return;
    var nq=((q&&q.value)||"").trim().toLowerCase();
    var rows=SHEIKHS.slice().sort(function(a,b){ return String(a.name_ar||"").localeCompare(String(b.name_ar||""),"ar"); });
    if(nq) rows=rows.filter(function(s){
      return String(s.name_ar||"").toLowerCase().indexOf(nq)>=0 || String(s.name_en||"").toLowerCase().indexOf(nq)>=0;
    });
    setMeta(fmtN(rows.length)+" "+T("شيخ","reciters"));
    var h=[];
    rows.forEach(function(s){
      var r=RECITERS.filter(function(x){ return String(x.moshaf_id)===String(s.default_moshaf_id); })[0]||preferred(s.id);
      var on=!!(r&&CUR&&String(CUR.id)===String(s.id));
      h.push('<article class="qcard" data-mid="'+(r?esc(r.moshaf_id):"")+'">'
        +'<div class="qhead"><span class="qname">'+esc(nm(s))+'</span>'+(on?'<span class="qtype">'+esc(T("مختار","Selected"))+'</span>':'')+'</div>'
        +'<div class="qwho">'+esc(r?String(r.rewaya||""):"")+'</div>'
        +'<div class="qp">'
        +'<button type="button" class="qplay" data-act="pick" data-mid="'+(r?esc(r.moshaf_id):"")+'"><span class="qtxt">'+esc(T("اختار","Choose"))+'</span></button>'
        +'<span class="qstat">'+esc(r?(fmtN((r.surah_list||[]).length)+" "+T("سورة","surahs")):T("مش متاح","Not available"))+'</span>'
        +'</div></article>');
    });
    body.innerHTML=h.join("");
  }
  function cardOf(n){ return body?body.querySelector('.qcard[data-n="'+n+'"]'):null; }
  function paintCard(n,kind,msg){
    var c=cardOf(n); if(!c) return;
    var st=c.querySelector('[data-role="stat"]'), btn=c.querySelector('[data-act="play"]'),
        txt=btn?btn.querySelector(".qtxt"):null, ic=btn?btn.querySelector(".qic"):null;
    if(btn) btn.classList.toggle("on",(kind==="play"||kind==="load"));
    if(txt) txt.textContent=(kind==="play"||kind==="load")?T("وقف","Stop"):(kind==="pause"?T("كمّل","Resume"):T("استمع","Listen"));
    if(ic) ic.textContent=(kind==="play"||kind==="load")?"■":"▶";
    if(st){
      st.textContent=msg||(kind==="load"?T("بيحمّل…","Loading…"):kind==="play"?T("شغال","Playing"):kind==="pause"?T("وقف","Paused"):kind==="err"?T("التلاوة مش متاحة للقارئ ده","Recitation not available for this reciter"):"");
      st.classList.toggle("err",kind==="err");
    }
  }
  function setState(kind,msg){
    ST.state=kind;
    if(kind==="load") SW=true; else if(kind==="play") SW=false;
    paintCard(ST.n,kind,msg);
  }
  function paintTime(){
    if(!ST.n) return;
    var c=cardOf(ST.n); if(!c) return;
    var el=c.querySelector('[data-role="dur"]');
    var d=AUD&&isFinite(AUD.duration)&&AUD.duration>0?AUD.duration:durOf(CUR,ST.n);
    if(el) el.textContent=(d>0?fmtTime(d):"—");
  }
  function ensureAudio(){
    if(AUD) return AUD;
    var shared=document.getElementById("aqAudio");
    if(shared && !shared.__islBound){
      shared.__islBound=true;
      AUD=shared;
      bindAudio();
      return AUD;
    }
    AUD=document.createElement("audio");
    AUD.id="islAudio";
    AUD.preload="none";
    AUD.setAttribute("playsinline","");
    AUD.style.display="none";
    bindAudio();
    document.body.appendChild(AUD);
    return AUD;
  }
  function bindAudio(){
    var a=AUD; if(!a) return;
    a.addEventListener("loadedmetadata",function(){
      if(!ST.n||!AUD) return;
      if(isFinite(AUD.duration)&&AUD.duration>0){ setDur(CUR,ST.n,AUD.duration); paintTime(); }
    });
    a.addEventListener("canplay",function(){ if(ST.n&&ST.state==="load") setState("play"); });
    a.addEventListener("playing",function(){ if(ST.n) setState("play"); });
    a.addEventListener("waiting",function(){ if(ST.n&&ST.state==="play") setState("load"); });
    a.addEventListener("timeupdate",function(){ if(ST.n) paintTime(); });
    a.addEventListener("pause",function(){ if(ST.n&&!SW&&ST.state==="play") setState("pause"); });
    a.addEventListener("ended",function(){ if(ST.n){ ST.state="idle"; paintCard(ST.n,"idle"); paintTime(); } });
    a.addEventListener("error",function(){ if(ST.n) setState("err"); });
  }
  function stop(){
    var prev=ST.n;
    ST.n=0; ST.state="idle"; SW=false;
    if(AUD){ try{ AUD.pause(); AUD.removeAttribute("src"); AUD.load(); }catch(e){} }
    if(prev){ paintCard(prev,"idle"); }
  }
  function play(n){
    if(!CUR){ try{ CUR=preferred(112)||RECITERS[0]||null; }catch(e){} }
    if(!CUR) return;
    var url=urlFor(CUR,n);
    if(!url){ setState("err"); return; }
    if(ST.n===n&&AUD){
      if(ST.state==="play"||ST.state==="load"||ST.state==="pause"){
        if(AUD.paused){
          SW=true; setState("load");
          if(window.AQ_AUDIO_STOP_ALL) window.AQ_AUDIO_STOP_ALL(AUD);
          var p2 = AUD.play(); if(p2&&p2.catch) p2.catch(function(){ setState("err"); });
        } else { try{ AUD.pause(); }catch(e){} SW=false; setState("pause"); }
        return;
      }
    }
    stop();
    if(window.__aqStop){ try{ window.__aqStop(); }catch(e){} }
    var a=ensureAudio();
    ST.n=n; ST.url=url;
    setState("load");
    var su=SUWAR.filter(function(x){ return Number(x.number)===Number(n); })[0];
    var label=nm(CUR)+" · "+(su?nm(su):(T("سورة","Surah")+" "+fmtN(n)));
    if(window.__aqPlayFile){
      try{ window.__aqQueue([],0); }catch(e){}
      window.__aqPlayFile(label,url,false);
    } else {
      a.src=url;
      if(window.AQ_AUDIO_STOP_ALL) window.AQ_AUDIO_STOP_ALL(a);
      var p = a.play();
      if(p&&p.catch) p.catch(function(){ if(ST.n===n) setState("err"); });
    }
    try{ localStorage.setItem(LS_LAST,JSON.stringify({r:CUR.name_ar,n:n,at:Date.now()})); }catch(e){}
  }
  function setReciter(mid){
    var r=RECITERS.filter(function(x){ return String(x.moshaf_id)===String(mid); })[0];
    if(!r) return;
    var wasN=ST.n||0;
    if(!wasN){ try{ var _j=JSON.parse(read(LS_LAST)||"null"); if(_j&&_j.n) wasN=Number(_j.n)||0; }catch(e){} }
    stop();
    CUR=r; store(LS_REC,String(r.moshaf_id));
    if(sel) sel.value=String(r.moshaf_id);
    fillChips();
    renderSurahs();
    /* اختيار الشيخ بيشغّل التلاوة على طول: نفس السورة المختارة، أو آخر سورة، أو الفاتحة */
    try{ play(wasN||1); }catch(e){}
  }
  function load(){
    var b=encodeURIComponent(document.documentElement.getAttribute("data-build")||"");
    function g(f){ return fetch(f+"?v="+b,{cache:"no-store"}).then(function(r){ return r.ok?r.json():null; }).catch(function(){ return null; }); }
    return Promise.all([g("quran-reciters.json"),g("quran-surahs.json"),g("quran-durations.json"),g("quran-index.json")]).then(function(a){
      var j=a[0]||{};
      RECITERS=(j.reciters||[]).slice();
      SHEIKHS=(j.sheikhs||[]).slice();
      SUWAR=((a[1]||{}).suwar||[]).slice();
      /* حدود الأجزاء والصفحات وترتيب النزول: من quran-index.json (مأخوذة من الـAPI، مش محسوبة بقسمة) */
      QI=a[3]||null;
      if(QI&&QI.surahs){
        var _m={}; QI.surahs.forEach(function(q){ _m[q.n]=q; });
        SUWAR.forEach(function(x){ var q=_m[x.number]; if(q){ x.start_page=q.start_page; x.end_page=q.end_page; x.ayahs=q.ayahs; x.rev=q.rev; } });
      }
      var dj=a[2];
      if(dj&&dj.moshafs) Object.keys(dj.moshafs).forEach(function(k){ if(!DUR[k]) DUR[k]=dj.moshafs[k]; });
      if(!RECITERS.length||!SUWAR.length){ setMeta(T("القرآن مش متاح دلوقتي","Quran unavailable right now")); return; }
      CUR=pickDefault();
      fillSelect(); fillChips(); renderSurahs();
    }).catch(function(){ setMeta(T("القرآن مش متاح دلوقتي","Quran unavailable right now")); });
  }
  var _sortEl=document.getElementById("islSort");
  if(_sortEl) _sortEl.onchange=function(){ ISLF.sort=_sortEl.value; renderSurahs(); };
  if(body){
    body.addEventListener("click",function(ev){
      var t=ev.target; if(!t||!t.closest) return;
      var b=t.closest("[data-act]"); if(!b) return;
      var act=b.getAttribute("data-act");
      if(act==="play") play(Number(b.getAttribute("data-n")));
      else if(act==="pick") setReciter(b.getAttribute("data-mid"));
    });
  }
  if(sel) sel.onchange=function(){ setReciter(this.value); };
  if(back) back.onclick=function(){
    if(MODE==="surahs"){ renderReciters(); }
    else { if(q) q.value=""; renderSurahs(); }
  };
  var ifb=document.getElementById("islFiltersBtn"), ich=document.getElementById("islChips");
  if(ifb&&ich){ ifb.onclick=function(){ var open=getComputedStyle(ich).display!=="none"; ich.style.display=open?"none":"flex"; ifb.setAttribute("aria-expanded",open?"false":"true"); ifb.textContent=open?"الفلاتر ▾":"الفلاتر ▴"; }; }
  if(q) q.addEventListener("input",function(){ clearTimeout(q._t); q._t=setTimeout(function(){ if(MODE==="surahs") renderSurahs(); else renderReciters(); },180); });
  window.__islStop=stop;
  window.addEventListener("aq-lang",function(){
    if(!RECITERS.length) return;
    fillSelect(); fillChips();
    if(MODE==="surahs") renderSurahs(); else renderReciters();
  });
  function boot(){ if(STARTED) return; STARTED=true; loadDur(); load(); }
  document.querySelectorAll('.tab[data-tab="islamic"]').forEach(function(t){ t.addEventListener("click",boot); });
  if(!panel.hidden) boot();
})();

;

(function(){
  var KEY="aq_favs";
  function L(){ try{ return localStorage.getItem("aq_lang")==="en"?"en":"ar"; }catch(e){ return "ar"; } }
  function T(ar,en){ return window.__isEn()?en:ar; }
  function read(){ try{ return JSON.parse(localStorage.getItem(KEY)||"[]"); }catch(e){ return []; } }
  function write(a){ try{ localStorage.setItem(KEY,JSON.stringify(a.slice(0,300))); }catch(e){} updateCount(); }
  function updateCount(){ var n=read().length; var e=document.getElementById("n-fav"); if(e) e.textContent=n?String(n):""; }
  function cardKey(card){
    var hs=[].slice.call(card.querySelectorAll("a[href]")).map(function(a){ return a.getAttribute("href")||""; })
             .filter(function(h){ return /^https?:\/\//i.test(h); });
    if(hs.length) return hs[0];
    return location.origin+location.pathname+"#"+encodeURIComponent(cardTitle(card));
  }
  function cardTitle(card){
    var t=card.querySelector(".ctitle,.apttitle,.jobtitle,h3,h4,h2,.name,.pname,.storename,.ocard-name");
    var txt=t?t.textContent:"";
    if(!txt){ var a2=card.querySelector("a[href]"); if(a2) txt=a2.textContent; }
    if(!txt){ txt=card.textContent.replace(/[♡♥⧉]/g,"").replace(/حفظ|محفوظ|لينك|اتنسخ/g,"").trim(); }
    return String(txt||"").replace(/\s+/g," ").trim().slice(0,90)||"—";
  }
  function addBar(card){
    if(!card || card.hidden || card.id==="aptResults" || card.id==="offers") return;
    if(card.querySelector(".favbar")) return;
    var txt=(card.textContent||"").replace(/\s+/g,"");
    if(txt.length<12 && !card.querySelector("img,a[href],h3,.ctitle,.apttitle")) return;
    var bar=document.createElement("div"); bar.className="favbar";
    var key=cardKey(card);
    var favs=read(); var isFav=favs.some(function(f){ return f.k===key; });
    var b1=document.createElement("button"); b1.type="button"; b1.textContent=isFav?("♥ "+T("محفوظ","Saved")):("♡ "+T("حفظ","Save"));
    b1.className=isFav?"on":"";
    b1.onclick=function(ev){ ev.preventDefault(); ev.stopPropagation();
      var list=read(); var i=-1; list.forEach(function(f,ix){ if(f.k===key) i=ix; });
      if(i>=0){ list.splice(i,1); b1.classList.remove("on"); b1.textContent="♡ "+T("حفظ","Save"); }
      else { list.unshift({k:key,t:cardTitle(card),u:key,at:Date.now()}); b1.classList.add("on"); b1.textContent="♥ "+T("محفوظ","Saved"); }
      write(list);
    };
    bar.appendChild(b1);
    var b2=document.createElement("button"); b2.type="button"; b2.textContent="⧉ "+T("لينك","Link");
    b2.onclick=function(ev){ ev.preventDefault(); ev.stopPropagation();
      var url=key.indexOf("http")===0?key:(location.origin+key);
      var done=function(){ b2.textContent="✓ "+T("اتنسخ","Copied"); setTimeout(function(){ b2.textContent="⧉ "+T("لينك","Link"); },1400); };
      /* التغذية الراجعة تظهر فورًا — وعد الحافظة ممكن يفضل معلّق في بعض المتصفحات */
      done();
      var fb=function(){ try{ var ta=document.createElement("textarea"); ta.value=url; ta.setAttribute("readonly","");
          ta.style.cssText="position:fixed;top:-1000px;left:-1000px;opacity:0"; document.body.appendChild(ta);
          ta.select(); ta.setSelectionRange(0,ta.value.length); document.execCommand("copy"); ta.parentNode.removeChild(ta); }catch(e){} };
      try{
        if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(url).catch(fb); }
        else fb();
      }catch(e){ fb(); }
    };
    bar.appendChild(b2);
    card.appendChild(bar);
  }
  function sweep(){ document.querySelectorAll("article.card").forEach(function(c){ try{ addBar(c); }catch(e){} }); }
  var mo=new MutationObserver(function(muts){
    var hit=false;
    muts.forEach(function(m){ m.addedNodes&&m.addedNodes.forEach(function(n){ if(n.nodeType===1&&(n.matches&&n.matches("article.card")||n.querySelector&&n.querySelector("article.card"))) hit=true; }); });
    if(hit) clearTimeout(window.__favT), window.__favT=setTimeout(sweep,220);
  });
  try{ mo.observe(document.body,{childList:true,subtree:true}); }catch(e){}
  function renderFav(){
    var body=document.getElementById("favBody"), meta=document.getElementById("favMeta"); if(!body) return;
    var list=read(); body.innerHTML="";
    if(meta) meta.textContent=list.length?(list.length+" "+T("عنصر محفوظ","saved items")):T("مفيش حاجة محفوظة لسه","Nothing saved yet");
    if(!list.length){ var e=document.createElement("div"); e.className="empty"; e.textContent=T("اضغط ♡ على أي كارت عشان يتحفظ هنا","Tap ♡ on any card to save it here"); body.appendChild(e); return; }
    var frag=document.createDocumentFragment();
    list.forEach(function(f){
      var card=document.createElement("article"); card.className="card";
      var h=document.createElement("div"); h.className="ctitle"; h.textContent=f.t||"—"; card.appendChild(h);
      var row=document.createElement("div"); row.className="cfoot";
      var a=document.createElement("a"); a.className="go"; a.href=f.u; a.target="_blank"; a.rel="noopener"; a.textContent=T("افتح ↗","Open ↗"); row.appendChild(a);
      var rm=document.createElement("button"); rm.type="button"; rm.className="go"; rm.textContent=T("شيل","Remove");
      rm.onclick=function(){ write(read().filter(function(x){ return x.k!==f.k; })); renderFav(); sweep(); };
      row.appendChild(rm); card.appendChild(row); frag.appendChild(card);
    });
    body.appendChild(frag);
  }
  document.querySelectorAll('.tab[data-tab="fav"]').forEach(function(t){ t.addEventListener("click",renderFav); });
  window.addEventListener("aq-lang",function(){ renderFav(); sweep(); });
  setTimeout(sweep,2500); setTimeout(sweep,6000); updateCount();
})();

;

(function(){
  var panel=document.getElementById("panel-hajj"); if(!panel) return;
  var body=document.getElementById("hajjBody"), meta=document.getElementById("hajjMeta"), note=document.getElementById("hajjNote"),
      q=document.getElementById("hajjQ"), sortSel=document.getElementById("hajjSort"), chips=document.getElementById("hajjChips"),
      extra=document.getElementById("hajjExtra");
  var D=null, STARTED=false, CURCO="all";
  var HAJJF={co:"all",stars:"all",nights:"all",price:"all",airline:"all"}; var HJ_ALL=false;
  function L(){ try{ return localStorage.getItem("aq_lang")==="en"?"en":"ar"; }catch(e){ return "ar"; } }
  function T(ar,en){ return window.__isEn()?en:ar; }
  function fmtN(n){ var s=String(n==null?"":n); return window.__isEn()?s:s.replace(/[0-9]/g,function(d){ return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }
  function money(n){ if(n===null||n===undefined) return T("غير متاح رسميًا","Not officially available"); return fmtN(Number(n).toLocaleString("en-US"))+" "+T("ج.م","EGP"); }
  function val(v){ return (v===null||v===undefined||v==="")?T("غير متاح رسميًا","Not officially available"):v; }
  var _hajjP=null;
  function load(){
    if(D) return Promise.resolve();      /* الداتا موجودة — مفيش داعي لطلب تاني */
    if(_hajjP) return _hajjP;            /* طلب شغال — نستناه بدل ما نعمل واحد جديد */
    var base="hajj.json?v="+encodeURIComponent(document.documentElement.getAttribute("data-build")||"");
    function grab(n){
      return fetch(base+"&r="+Math.random().toString(36).slice(2),{cache:"no-store"})
        .then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); })
        .catch(function(){ if(n>1){ return new Promise(function(res){ setTimeout(res,450); }).then(function(){ return grab(n-1); }); } return null; });
    }
    return (_hajjP=grab(3).then(function(j){
      _hajjP=null;
      if(j){ D=j; render(); return; }
      if(meta){
        meta.textContent="الباقات مش راضية تتحمّل — اضغط هنا للمحاولة تاني";
        meta.style.cursor="pointer";
        meta.onclick=function(){ meta.textContent="بيتحمّل الباقات…"; meta.onclick=null; load(); };
      }
    }));
  }
  var HSTARS_L={"5":"٥ نجوم","4":"٤ نجوم","3":"٣ نجوم","2":"٢ نجوم","none":"غير مذكور"};
  var HNIGHTS_L={short:"٧ ليالي أو أقل",mid:"٨–١٠ ليالي",long:"١١+ ليلة",none:"غير مذكور"};
  var HPRICE_L={p1:"أقل من ٦٠ ألف",p2:"٦٠–١٠٠ ألف",p3:"١٠٠ ألف وأكتر",none:"غير مذكور"};
  function hNights(x){ var t=(x.makkah_nights||0)+(x.madinah_nights||0); if(!t) return "none"; if(t<=7) return "short"; if(t<=10) return "mid"; return "long"; }
  function hPrice(x){ var v=x.price_egp; if(!v) return "none"; if(v<60000) return "p1"; if(v<100000) return "p2"; return "p3"; }
  function hStars(x){ var v=x.makkah_hotel_stars; return (v===null||v===undefined||v==="")?"none":String(v); }
  function hPass(x,skip){
    if(skip!=="co" && HAJJF.co!=="all" && x.company_name!==HAJJF.co) return false;
    if(skip!=="stars" && HAJJF.stars!=="all" && hStars(x)!==HAJJF.stars) return false;
    if(skip!=="nights" && HAJJF.nights!=="all" && hNights(x)!==HAJJF.nights) return false;
    if(skip!=="price" && HAJJF.price!=="all" && hPrice(x)!==HAJJF.price) return false;
    if(skip!=="airline" && HAJJF.airline!=="all" && (x.airline||"none")!==HAJJF.airline) return false;
    return true;
  }
  function companiesChips(){
    if(!chips||!D) return;
    var all=(D.packages||[]);
    chips.innerHTML="";
    chips.style.flexDirection="column"; chips.style.gap="2px"; chips.style.width="100%"; chips.style.maxWidth="100%";
    function rowFor(label){
      var row=document.createElement("div"); row.className="fgroup";
      row.style.cssText="width:100%;max-width:100%;box-sizing:border-box;scroll-snap-type:none";
      var sp=document.createElement("span"); sp.className="flabel"; sp.textContent=label; row.appendChild(sp);
      chips.appendChild(row); return row;
    }
    function allChip(row,key){
      var n=all.filter(function(x){ return hPass(x,key); }).length;
      var b=document.createElement("button"); b.type="button"; b.className="chip"+(HAJJF[key]==="all"?" active":"");
      b.textContent=T("الكل","All")+" "+fmtN(n);
      b.onclick=function(){ HAJJF[key]="all"; companiesChips(); render(); };
      row.appendChild(b);
    }
    function addRow(label,key,get,map,limit){
      var vals={};
      all.forEach(function(x){ if(!hPass(x,key)) return; var v=get(x); if(v===undefined||v===null||v==="") v="none"; vals[v]=(vals[v]||0)+1; });
      var keys=Object.keys(vals);
      if(keys.length<2) return;
      var row=rowFor(label);
      allChip(row,key);
      var sorted=keys.sort(function(a,b){ return vals[b]-vals[a]; });
      var lim=(key==="co"&&!HJ_ALL)?Math.min(limit||8,sorted.length):sorted.length;
      sorted.slice(0,lim).forEach(function(v){
        var n=vals[v]||0;
        var b=document.createElement("button"); b.type="button";
        b.className="chip"+(HAJJF[key]===v?" active":"");
        var _lb=(map[v]||v);
        try{ if(window.__isEn&&window.__isEn()&&window.__tr){ var _t2=window.__tr(_lb); if(_t2&&_t2!==_lb) _lb=_t2; } }catch(e){}
        b.textContent=_lb+" "+fmtN(n);
        if(!n && HAJJF[key]!==v){ b.disabled=true; b.style.opacity=".45"; }
        else b.onclick=function(){ HAJJF[key]=v; companiesChips(); render(); };
        row.appendChild(b);
      });
      if(key==="co" && sorted.length>(limit||8)){
        var xb=document.createElement("button"); xb.type="button"; xb.className="chip";
        xb.textContent=HJ_ALL?"أقل ▴":(T("كل الشركات","All companies")+" "+fmtN(sorted.length)+" ▾");
        xb.onclick=function(){ HJ_ALL=!HJ_ALL; companiesChips(); render(); };
        row.appendChild(xb);
      }
    }
    addRow(T("الشركة","Company"),"co",function(x){ return x.company_name||"none"; },{},8);
    addRow(T("نجوم الفندق","Hotel stars"),"stars",hStars,HSTARS_L,0);
    addRow(T("مدة الرحلة","Trip length"),"nights",hNights,HNIGHTS_L,0);
    addRow(T("السعر","Price"),"price",hPrice,HPRICE_L,0);
    addRow(T("الطيران","Airline"),"airline",function(x){ return x.airline||"none"; },{none:T("غير مذكور","Not stated")},6);
  }
  function render(){
    if(!D||!body) return;
    companiesChips();
    if(note) note.textContent=T("المصدر مجمّع طرف تالت (4Safar) بينشر فلايرات الشركات — الشركة هي اللي بتأكد السعر النهائي.","Prices come from a third-party aggregator (4Safar) republishing company flyers — the company confirms the final price.");
    var pk=(D.packages||[]).slice();
    var nq=(q&&q.value||"").trim().toLowerCase();
    var rows=pk.filter(function(x){
      if(!hPass(x,null)) return false;
      if(!nq) return true;
      return (String(x.company_name||"")+" "+String(x.makkah_hotel||"")).toLowerCase().indexOf(nq)>=0;
    });
    var srt=(sortSel&&sortSel.value)||"price-asc";
    try{ if(window.__FXHJ&&window.__FXHJ.setSort) window.__FXHJ.setSort(srt); }catch(e){}
    rows.sort(function(a,b){
      if(srt==="price-desc") return (b.price_egp||0)-(a.price_egp||0);
      if(srt==="nights-desc") return ((b.makkah_nights||0)+(b.madinah_nights||0))-((a.makkah_nights||0)+(a.madinah_nights||0));
      if(srt==="stars-desc") return (b.makkah_hotel_stars||0)-(a.makkah_hotel_stars||0);
      return (a.price_egp||1e12)-(b.price_egp||1e12);
    });
    try{ if(window.__FXHJ) rows=window.__FXHJ.apply(rows); }catch(e){}
    if(meta) meta.textContent=fmtN(rows.length)+" "+T("باقة من","packages of")+" "+fmtN(pk.length)+" · "+fmtN((D.companies||[]).length)+" "+T("شركة","companies")+" · "+fmtN((D.hotels||[]).length)+" "+T("فندق مكة","Makkah hotels");
    body.innerHTML="";
    if(!rows.length){ var e=document.createElement("div"); e.className="empty"; e.textContent=T("مفيش باقات مطابقة","No matching packages"); body.appendChild(e); }
    var frag=document.createDocumentFragment();
    rows.slice(0,400).forEach(function(x){
      var c=document.createElement("article"); c.className="card";
      if(x.img){ var _im=document.createElement("img"); _im.alt=""; _im.loading="lazy"; _im.decoding="async";
        _im.src=(window.absUrl?window.absUrl(x.img):x.img);
        var _h=(x.imgKind==="graphic")?120:160;
        _im.style.cssText=(x.imgKind==="graphic")?"width:100%;height:120px;object-fit:contain;background:#e2e8f0;border-radius:12px;display:block;padding:8px;box-sizing:border-box":"width:100%;height:160px;object-fit:cover;border-radius:12px;display:block;background:#e2e8f0";
        /* صورة مش موجودة أو بتفشل = مستطيل رمادي بنفس المقاس، مش مربع أبيض ومش اختفاء */
        _im.onerror=function(){ var _d=document.createElement("div"); _d.className="noph";
          _d.style.cssText="width:100%;height:"+_h+"px;border-radius:12px;background:#e2e8f0;display:block";
          if(this.parentNode) this.parentNode.replaceChild(_d,this); };
        c.appendChild(_im); }
      else { var _phb=null;
        try{ if(window.phBlock) _phb=window.phBlock({name:x.company_name||"", tab:"hajj", h:160}); }catch(e){ _phb=null; }
        if(!_phb){ _phb=document.createElement("div"); _phb.className="noph"; _phb.textContent="مفيش صورة";
          _phb.style.cssText="width:100%;height:160px;border-radius:12px;display:flex;align-items:center;justify-content:center;background:#eef2f7;color:#64748b;font-weight:700"; }
        _phb.setAttribute("data-ph-upgraded","1"); c.appendChild(_phb); }
      var h=document.createElement("h3"); h.className="ctitle"; h.textContent=(x.company_name||"—")+(x.license_conflict?" ⚠":""); c.appendChild(h);
      var pr=document.createElement("div"); pr.className="price"; pr.textContent=money(x.price_egp); c.appendChild(pr);
      var upd=document.createElement("div"); upd.className="pnote";
      upd.textContent=x.price_updated?(T("تحديث السعر: ","Price updated: ")+x.price_updated):T("السعر من غير تاريخ معلن","Price without a stated date");
      c.appendChild(upd);
      var det=document.createElement("div"); det.className="aptmeta";
      det.textContent=T("مكة: ","Makkah: ")+val(x.makkah_hotel)+" ("+fmtN(x.makkah_hotel_stars||0)+"★) · "+fmtN(x.makkah_nights||0)+" "+T("ليالي","nights")+
        " · "+T("المدينة: ","Madinah: ")+fmtN(x.madinah_nights||0)+" "+T("ليالي","nights");
      c.appendChild(det);
      var det2=document.createElement("div"); det2.className="aptmeta";
      var _trav=String(x.travel_date_text||"").trim(), _dur=String(x.duration_text||"");
      if(_trav.slice(0,5)==="السفر"){ _trav=_trav.slice(5).trim(); }
      else if(_trav.slice(0,6).toLowerCase()==="travel"){ _trav=_trav.slice(6).trim(); }
      var _durShown=_dur;
      if(_durShown && _trav && _trav.indexOf(_durShown)>=0) _durShown="";
      else if(_durShown && _trav){ var _dn=_durShown.replace(/[٠-٩]/g,function(c){return String(c.charCodeAt(0)-0x0660);}); if(new RegExp(_dn.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).test(_trav)) _durShown=""; }
      det2.textContent=T("الطيران: ","Airline: ")+val(x.airline)+" · "+T("السفر: ","Travel: ")+val(_trav)+(_durShown?(" · "+_durShown):"");
      c.appendChild(det2);
      if(x.license_conflict){ var w=document.createElement("div"); w.className="pnote licwarn"; w.style.cssText="color:#7c2d12;background:#ffedd5;border:2px solid #f59e0b;border-radius:12px;padding:10px 12px;font-weight:900;font-size:.86rem;line-height:1.7;margin:8px 0"; w.textContent=T("⚠ تنبيه مهم: رقم الترخيص مش مطابق للسجل الرسمي — راجع رقم الترخيص قبل أي حجز","⚠ Important: the licence number does not match the official register — check it before booking"); c.appendChild(w); }
      var foot=document.createElement("div"); foot.className="cfoot";
      if(x.package_url){ var a=document.createElement("a"); a.className="go"; a.href=x.package_url; a.target="_blank"; a.rel="noopener nofollow"; a.textContent=T("الباقة ↗","Package ↗"); foot.appendChild(a); }
      c.appendChild(foot); frag.appendChild(c);
    });
    body.appendChild(frag);
    if(extra){
      extra.innerHTML="";
      var vis=(D.visa&&D.visa.saudi_side&&D.visa.saudi_side.facts)||[];
      var hj=D.hajj||{};
      var expiredTxt=T("انتهت ومبقتش متاحة","Ended — no longer available");
      var noAnnounce=T("لسه مفيش إعلان رسمي","No official announcement yet");
      function row(label,val,flag){
        var d=document.createElement("div"); d.className="aptmeta"; d.style.margin="4px 0";
        var b=document.createElement("b"); b.textContent=label+": "; d.appendChild(b);
        var sp=document.createElement("span"); sp.textContent=(val===null||val===undefined||val==="")?T("غير متاح رسميًا","Not officially available"):val; d.appendChild(sp);
        if(flag){ var t=document.createElement("span"); t.textContent=" · "+flag; t.style.cssText="font-weight:900;color:#b91c1c"; d.appendChild(t); }
        return d;
      }
      var seasonBox=document.createElement("div"); seasonBox.style.cssText="margin:8px 0;padding:8px 10px;border-radius:10px;background:rgba(185,28,28,.06)";
      var s1=document.createElement("div"); s1.style.fontWeight="900"; s1.textContent=T("موسم ","Season ")+(hj.current_season||""); seasonBox.appendChild(s1);
      var l48=hj.egypt_lottery_1448||{};
      var l49=hj.egypt_lottery_1449||hj.lottery_1449||null;
      var r48=row(T("قرعة ١٤٤٨ — التقديم","1448 lottery — registration"),l48.registration_window,expiredTxt);
      r48.style.opacity=".65"; seasonBox.appendChild(r48);
      var r48b=row(T("قرعة ١٤٤٨ — القرعة","1448 lottery — draw"),l48.lottery_dates,expiredTxt);
      r48b.style.opacity=".65"; seasonBox.appendChild(r48b);
      if(l48.status){ var st=row(T("حالة ١٤٤٨","1448 status"),l48.status,T("انتهى","ended")); st.style.opacity=".65"; seasonBox.appendChild(st); }
      seasonBox.appendChild(row(T("موسم ١٤٤٩","1449 season"), l49? (l49.registration_window||"") : noAnnounce, l49?null:null));
      extra.appendChild(seasonBox);
      var box=document.createElement("details"); box.style.cssText="background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin:10px 0";
      var sum=document.createElement("summary"); sum.style.cssText="cursor:pointer;font-weight:900"; sum.textContent=T("التأشيرات والقرعة (رسمي)","Visa & lottery (official)"); box.appendChild(sum);
      var ul=document.createElement("ul"); ul.style.cssText="margin:8px 0;padding-inline-start:18px;font-size:.85rem;line-height:1.7";
      vis.forEach(function(f){ var li=document.createElement("li"); li.textContent=f; ul.appendChild(li); });
      var fee=(D.visa&&D.visa.fee_egp);
      var li2=document.createElement("li"); li2.textContent=T("رسوم التأشيرة: ","Visa fee: ")+(fee?money(fee):T("غير متاح رسميًا","Not officially available")); ul.appendChild(li2);
      box.appendChild(ul);
      if(hj.current_season){ var p2=document.createElement("div"); p2.className="pnote"; p2.textContent=T("موسم: ","Season: ")+hj.current_season; box.appendChild(p2); }
      extra.appendChild(box);
    }
    try{ if(window.__FXHJ) window.__FXHJ.afterRender(); }catch(e){}
  }
  try{ window.__fxHajj={ D:function(){ return D; }, render:render }; }catch(e){}
  function boot(){ if(STARTED) return; STARTED=true; load(); }
  document.querySelectorAll('.tab[data-tab="hajj"]').forEach(function(t){ t.addEventListener("click",boot); });
  var hfb=document.getElementById("hajjFiltersBtn"), hch=document.getElementById("hajjChips");
  if(hfb&&hch){ hfb.onclick=function(){ var _n=Date.now(); if(hfb._ts&&_n-hfb._ts<250){ return; } hfb._ts=_n; var pn=document.getElementById("panel-hajj"); var open=pn?pn.classList.contains("hjopen"):false; if(pn){ if(open){ pn.classList.remove("hjopen"); } else { pn.classList.add("hjopen"); } } hch.style.display="";
      if(!open && !hch.children.length){ hch.innerHTML='<div style="padding:10px 4px;font-weight:800;color:var(--muted);font-size:.82rem">الفلاتر بتتحمّل… استنى ثانية وهتظهر.</div>'; } hfb.setAttribute("aria-expanded",open?"false":"true"); hfb.textContent=open?"الفلاتر ▾":"الفلاتر ▴"; }; }
  if(q) q.addEventListener("input",function(){ clearTimeout(q._t); q._t=setTimeout(render,200); });
  if(sortSel) sortSel.onchange=render;
  window.addEventListener("aq-lang",render);
})();

/* ===================== FXHJ — new filter experience (hajj / umrah tab) ===================== */
var FXHJ=(function(){
  var STORE="aq_hajj_flt_v1";
  var built=false, D=null, dragging=false, userTouched=false, savedSnap=null, baseSnap=null, ready=false;
  var PMIN=33000, PMAX=135000, pc=[];
  var S={prMin:null,prMax:null,dist:{},stars:{},dur:{},air:{},co:null,sort:"price-asc"};
  function $(id){ return document.getElementById(id); }
  function el(t,c,x){ var e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e; }
  function nz(v){ return (v===null||v===undefined||v===""||isNaN(v))?null:Number(v); }
  function arDigits(v){ return String(v).replace(/[0-9]/g,function(d){ return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }
  function num(n){ var v=Math.round(Number(n)); if(isNaN(v)) return "—"; return arDigits(String(v).replace(/\B(?=(\d{3})+(?!\d))/g,"٬")); }
  function eg(v){ return num(v)+" ج.م"; }
  function pk(){ return (D&&D.packages)||[]; }
  function cos(){ return (D&&D.companies)||[]; }
  function nts(x){ return (nz(x.makkah_nights)||0)+(nz(x.madinah_nights)||0); }
  function anySet(o){ for(var k in o){ if(o[k]) return true; } return false; }
  var DIST=[
    {k:"d500", l:"أقل من ٥٠٠ م من الحرم", s:"قريب من الحرم", t:function(x){ var d=nz(x.makkah_distance_m); return d!=null&&d<=500; }},
    {k:"d1200",l:"٥٠٠ م – ١٫٢ كم", s:"٥٠٠ م – ١٫٢ كم", t:function(x){ var d=nz(x.makkah_distance_m); return d!=null&&d>500&&d<=1200; }},
    {k:"d2000",l:"١٫٢ – ٢ كم", s:"١٫٢ – ٢ كم", t:function(x){ var d=nz(x.makkah_distance_m); return d!=null&&d>1200&&d<=2000; }},
    {k:"dfar", l:"أبعد من ٢ كم", s:"أبعد من ٢ كم", t:function(x){ var d=nz(x.makkah_distance_m); return d!=null&&d>2000; }}
  ];
  var DURS=[
    {k:"n7", l:"حتى ٧ ليالي", t:function(x){ return nts(x)<=7; }},
    {k:"n12",l:"٨–١٢ ليلة", t:function(x){ var n=nts(x); return n>7&&n<=12; }},
    {k:"n13",l:"أكتر من ١٢ ليلة", t:function(x){ return nts(x)>12; }}
  ];
  var STARS=[{k:"5",l:"٥ نجوم"},{k:"4",l:"٤ نجوم"},{k:"3",l:"٣ نجوم"},{k:"2",l:"نجمتين"}];
  function starOk(x,k){
    var st=nz(x.makkah_hotel_stars);
    if(k==="unk") return st==null;
    return st!=null && st===Number(k);
  }
  function airKey(x){ return x.airline?String(x.airline):"unk"; }
  function airList(){
    var m={},order=[];
    pk().forEach(function(x){ var k=airKey(x); if(!m[k]){ m[k]={k:k,l:(k==="unk"?"مش معلن":k),n:0}; order.push(k); } m[k].n++; });
    return order.map(function(k){ return m[k]; }).sort(function(a,b){ return b.n-a.n; });
  }
  function emptyOf(key){ return (key==="dist"||key==="stars"||key==="dur"||key==="air")?{}:null; }
  function match(x){
    var p=nz(x.price_egp);
    if(S.prMin!=null && (p==null||p<S.prMin)) return false;
    if(S.prMax!=null && (p==null||p>S.prMax)) return false;
    if(anySet(S.dist)){ var okD=false; for(var i=0;i<DIST.length;i++){ if(S.dist[DIST[i].k]&&DIST[i].t(x)){ okD=true; break; } } if(!okD) return false; }
    if(anySet(S.stars)){ var okS=false; for(var j=0;j<STARS.length;j++){ if(S.stars[STARS[j].k]&&starOk(x,STARS[j].k)){ okS=true; break; } } if(!okS) return false; }
    if(anySet(S.dur)){ var okN=false; for(var q=0;q<DURS.length;q++){ if(S.dur[DURS[q].k]&&DURS[q].t(x)){ okN=true; break; } } if(!okN) return false; }
    if(anySet(S.air) && !S.air[airKey(x)]) return false;
    if(S.co && String(x.company_name||"")!==S.co) return false;
    return true;
  }
  function sorter(a,b){
    if(S.sort==="price-desc") return (nz(b.price_egp)||0)-(nz(a.price_egp)||0);
    if(S.sort==="dist"){ var da=nz(a.makkah_distance_m), db=nz(b.makkah_distance_m); return (da==null?1e9:da)-(db==null?1e9:db); }
    if(S.sort==="stars") return (nz(b.makkah_hotel_stars)||0)-(nz(a.makkah_hotel_stars)||0);
    if(S.sort==="dur") return nts(b)-nts(a);
    return (nz(a.price_egp)||1e12)-(nz(b.price_egp)||1e12);
  }
  function countOpt(key,opt){
    var bak=S[key]; S[key]=emptyOf(key);
    var n=pk().filter(function(x){ return match(x)&&(!opt||opt.t(x)); }).length;
    S[key]=bak; return n;
  }
  function countPrice(max){ var a=S.prMin,b=S.prMax; S.prMin=null; S.prMax=max; var n=pk().filter(match).length; S.prMin=a; S.prMax=b; return n; }
  function total(){ return pk().length; }
  function matched(){ return pk().filter(match).length; }
  function priceLbl(){
    var lo=nz(S.prMin), hi=nz(S.prMax);
    if(lo==null&&hi==null) return "أي سعر · اسحب";
    if(lo!=null&&hi!=null) return eg(lo)+" – "+eg(hi);
    if(hi!=null) return "لحد "+eg(hi);
    return "من "+eg(lo);
  }
  function activeCount(){ var n=0; if(S.prMin!=null||S.prMax!=null) n++; for(var i=0;i<DIST.length;i++){ if(S.dist[DIST[i].k]) n++; } for(var j=0;j<STARS.length;j++){ if(S.stars[STARS[j].k]) n++; } for(var q=0;q<DURS.length;q++){ if(S.dur[DURS[q].k]) n++; } for(var k in S.air){ if(S.air[k]) n++; } if(S.co) n++; return n; }
  function snap(){ return {prMin:S.prMin,prMax:S.prMax,dist:JSON.parse(JSON.stringify(S.dist)),stars:JSON.parse(JSON.stringify(S.stars)),dur:JSON.parse(JSON.stringify(S.dur)),air:JSON.parse(JSON.stringify(S.air)),co:S.co,sort:S.sort}; }
  function applySnap(o){
    if(!o) return;
    S.prMin=nz(o.prMin); S.prMax=nz(o.prMax);
    S.dist=(o.dist&&typeof o.dist==="object")?o.dist:{}; S.stars=(o.stars&&typeof o.stars==="object")?o.stars:{};
    S.dur=(o.dur&&typeof o.dur==="object")?o.dur:{}; S.air=(o.air&&typeof o.air==="object")?o.air:{};
    S.co=o.co||null; S.sort=o.sort||"price-asc";
  }
  function save(){ if(!userTouched) return; try{ if(!activeCount()) return; localStorage.setItem(STORE,JSON.stringify(snap())); }catch(e){} }
  function loadSaved(){ try{ var v=localStorage.getItem(STORE); if(!v) return null; var o=JSON.parse(v); return (o&&typeof o==="object")?o:null; }catch(e){ return null; } }
  function clearAll(){
    S.prMin=null; S.prMax=null; S.dist={}; S.stars={}; S.dur={}; S.air={}; S.co=null;
    paint(); rerender();
  }
  function measure(){
    var ps=pk().map(function(x){ return nz(x.price_egp); }).filter(function(p){ return p!=null&&p>0; });
    if(!ps.length) return;
    PMIN=Math.floor(Math.min.apply(null,ps)/1000)*1000;
    PMAX=Math.ceil(Math.max.apply(null,ps)/1000)*1000;
    if(PMAX<=PMIN) PMAX=PMIN+1000;
    ready=true;
  }
  function fromPos(p){ var v=PMIN+(PMAX-PMIN)*(p/1000); return Math.round(v/500)*500; }
  function toPos(v){ if(v==null) return null; return Math.max(0,Math.min(1000,Math.round((Number(v)-PMIN)/(PMAX-PMIN)*1000))); }
  function mkDual(cfg){
    var root=el("div","fxdual"), track=el("div","fxtrack"), fill=el("div","fxfill"); track.appendChild(fill);
    var i1=document.createElement("input"), i2=document.createElement("input");
    i1.type="range"; i2.type="range"; i1.min=0;i2.min=0;i1.max=1000;i2.max=1000;i1.step=1;i2.step=1;
    i1.setAttribute("aria-label","أقل سعر"); i2.setAttribute("aria-label","أعلى سعر");
    root.appendChild(track); root.appendChild(i1); root.appendChild(i2);
    function pf(){ var a=+i1.value,b=+i2.value; if(a>b){ var t=a;a=b;b=t; } fill.style.left=(a/10)+"%"; fill.style.width=((b-a)/10)+"%"; }
    function fire(){ pf(); cfg.onInput(fromPos(+i1.value), fromPos(+i2.value)); }
    i1.addEventListener("input",function(){ if(+i1.value>+i2.value-20) i1.value=String(Math.max(0,+i2.value-20)); fire(); });
    i2.addEventListener("input",function(){ if(+i2.value<+i1.value+20) i2.value=String(Math.min(1000,+i1.value+20)); fire(); });
    var o={root:root};
    o.set=function(lo,hi){ var a=toPos(lo), b=toPos(hi); i1.value=(a==null)?"0":String(a); i2.value=(b==null)?"1000":String(b); pf(); };
    return o;
  }
  var pt=null;
  function paintSoon(){ if(pt) return; pt=setTimeout(function(){ pt=null; rerender(); },160); }
  function rerender(){
    var r=(window.__fxHajj&&window.__fxHajj.render);
    if(typeof r==="function"){ try{ r(); return; }catch(e){} }
    afterRender();
  }
  function build(){
    if(built) return;
    var host=$("hjPrice"); if(!host) return;
    built=true; host.innerHTML="";
    var head=el("div","fxhead"); head.appendChild(el("span","fxlab","الميزانية للباقة"));
    var val=el("span","fxval",priceLbl()); head.appendChild(val); host.appendChild(head);
    var c=mkDual({onInput:function(lo,hi){
      S.prMin=(lo>PMIN)?lo:null; S.prMax=(hi<PMAX)?hi:null;
      val.textContent=priceLbl(); if(pc[1]) pc[1].val.textContent=priceLbl();
      paintSoon();
    }});
    pc[0]={c:c,val:val}; host.appendChild(c.root); paint();
  }
  function paint(){
    pc.forEach(function(x){ if(x&&x.c) x.c.set(nz(S.prMin),nz(S.prMax)); if(x&&x.val) x.val.textContent=priceLbl(); });
  }
  function chips(){
    var out=[];
    if(S.prMin!=null||S.prMax!=null) out.push({t:"السعر: "+priceLbl().replace(" · اسحب",""), off:function(){ S.prMin=null; S.prMax=null; }});
    DIST.forEach(function(d){ if(S.dist[d.k]) out.push({t:d.l, off:function(){ S.dist[d.k]=false; }}); });
    STARS.forEach(function(s){ if(S.stars[s.k]) out.push({t:s.l, off:function(){ S.stars[s.k]=false; }}); });
    DURS.forEach(function(d){ if(S.dur[d.k]) out.push({t:d.l, off:function(){ S.dur[d.k]=false; }}); });
    airList().forEach(function(a){ if(S.air[a.k]) out.push({t:a.l, off:function(){ S.air[a.k]=false; }}); });
    if(S.co) out.push({t:S.co, off:function(){ S.co=null; }});
    return out;
  }
  function renderSummary(){
    var host=$("hjSum"); if(!host) return;
    var items=chips(); host.innerHTML="";
    if(!items.length){ host.hidden=true; return; }
    host.hidden=false;
    var clr=el("button","fxc clr","مسح"); clr.type="button"; clr.setAttribute("aria-label","مسح كل الفلاتر");
    clr.onclick=function(){ clearAll(); toast("اتمسحت الفلاتر"); };
    host.appendChild(clr);
    var list=el("div","fxsumlist"), shown=items, extra=0;
    if(items.length>3){ shown=items.slice(0,2); extra=items.length-2; }
    shown.forEach(function(it){
      var b=el("button","fxc on"); b.type="button"; b.setAttribute("aria-label","شيل الفلتر: "+it.t);
      b.appendChild(el("span","lbl",it.t)); b.appendChild(el("span","x","\u00D7"));
      b.onclick=function(){ it.off(); paint(); rerender(); };
      list.appendChild(b);
    });
    if(extra>0){ var m=el("button","fxc on","+"+num(extra)+" فلتر \u25BE"); m.type="button"; m.setAttribute("aria-label","كل الفلاتر"); m.onclick=openSheet; list.appendChild(m); }
    host.appendChild(list);
  }
  function renderQuick(){
    var host=$("hjQuick"); if(!host) return;
    host.innerHTML="";
    if(!total()){ host.appendChild(el("span","fxc ghost","بيتحمّل…")); return; }
    var saved=baseSnap;
    if(saved && JSON.stringify(saved)!==JSON.stringify(snap())){
      var r=el("button","fxc ghost","زي آخر مرة"); r.type="button"; r.appendChild(el("span","n","\u21BA"));
      r.onclick=function(){ applySnap(saved); paint(); rerender(); toast("رجّعنا آخر فلتر"); };
      host.appendChild(r);
    }
    var sug=[];
    if(!S.dist.d500){ sug.push({t:DIST[0].s,n:countOpt("dist",DIST[0]),on:function(){ S.dist.d500=true; }}); }
    if(S.prMax==null||S.prMax>45000){ sug.push({t:"لحد ٤٥ ألف",n:countPrice(45000),on:function(){ S.prMin=null; S.prMax=45000; }}); }
    if(!S.stars["5"]){ sug.push({t:"٥ نجوم",n:countOpt("stars",{t:function(x){ return nz(x.makkah_hotel_stars)===5; }}),on:function(){ S.stars["5"]=true; }}); }
    if(!S.dur.n7){ sug.push({t:"حتى ٧ ليالي",n:countOpt("dur",DURS[0]),on:function(){ S.dur.n7=true; }}); }
    var al=airList().filter(function(a){ return a.n>=10; })[0];
    if(al && !S.air[al.k]){ sug.push({t:al.l,n:countOpt("air",{t:function(x){ return airKey(x)===al.k; }}),on:function(){ S.air[al.k]=true; }}); }
    sug.filter(function(s){ return s.n>0; }).slice(0,3).forEach(function(s){
      var b=el("button","fxc"); b.type="button";
      var _st=s.t;
      try{ if(window.__isEn&&window.__isEn()&&window.__tr){ var _tt=window.__tr(_st); if(_tt&&_tt!==_st) _st=_tt; } }catch(e){}
      b.appendChild(document.createTextNode(_st)); b.appendChild(el("span","n",num(s.n)));
      b.onclick=function(){ s.on(); paint(); rerender(); };
      host.appendChild(b);
    });
  }
  function renderOpen(){
    var b=$("hajjFiltersBtn")||$("hjOpen"); if(!b) return;
    b.innerHTML=""; b.appendChild(document.createTextNode("الفلاتر \u25BE"));
    var k=activeCount(); if(k){ b.appendChild(el("span","badge2",num(k))); }
  }
  function adoptSiteBtn(){
    try{
      var tb=$("hajjFiltersBtn"); if(!tb) return;
      /* الزرار بيفتح الشرائح (الهاندلر اللي فوق) — مش شيت hjSheet اللي مش بيظهر على الموبايل */
      tb.setAttribute("aria-expanded","false");
      var row=document.querySelector("#panel-hajj .fxrow");
      if(row && tb.parentNode!==row){ row.appendChild(tb); }
      var mine=$("hjOpen"); if(mine&&mine.parentNode) mine.parentNode.removeChild(mine);
    }catch(e){}
  }
  function group(host,title,render){
    var g=el("div","fxg"); g.appendChild(el("h4",null,title));
    var box=el("div","fxgchips"); g.appendChild(box); render(box); host.appendChild(g);
  }
  function hist(){
    var wrap=el("div","fxhist");
    var n=12, arr=[], lo=PMIN, span=(PMAX-PMIN);
    for(var i=0;i<n;i++){ arr.push(0); }
    pk().forEach(function(x){ var p=nz(x.price_egp); if(p==null) return; var idx=Math.min(n-1,Math.max(0,Math.floor((p-lo)/span*n))); arr[idx]++; });
    var mx=Math.max.apply(null,arr.concat([1]));
    for(var i=0;i<n;i++){
      var b0=lo+span*i/n, b1=lo+span*(i+1)/n;
      var inRange=(S.prMin==null||b1>=S.prMin)&&(S.prMax==null||b0<=S.prMax);
      var bar=document.createElement("i");
      bar.style.height=Math.max(2,Math.round(arr[i]/mx*100))+"%";
      if(inRange) bar.className="hot";
      wrap.appendChild(bar);
    }
    return wrap;
  }
  function buildSheet(){
    var list=$("hjSheetList"); if(!list) return;
    list.innerHTML="";
    var g1=el("div","fxg"); g1.appendChild(el("h4",null,"الميزانية — سعر الباقة بالجنيه"));
    var box=el("div","fxbox"); box.appendChild(hist());
    var head=el("div","fxhead"); head.appendChild(el("span","fxlab","من / إلى"));
    var val=el("span","fxval",priceLbl()); head.appendChild(val); box.appendChild(head);
    var c2=mkDual({onInput:function(lo,hi){
      S.prMin=(lo>PMIN)?lo:null; S.prMax=(hi<PMAX)?hi:null;
      val.textContent=priceLbl(); if(pc[0]) pc[0].val.textContent=priceLbl();
      if(pc[0]) pc[0].c.set(nz(S.prMin),nz(S.prMax));
      buildSheet(); rerender();
    }});
    c2.set(nz(S.prMin),nz(S.prMax)); pc[1]={c:c2,val:val}; box.appendChild(c2.root);
    g1.appendChild(box); list.appendChild(g1);
    group(list,"فندق مكة بعيد عن الحرم قد إيه",function(b){
      DIST.forEach(function(d){
        var n=countOpt("dist",d), on=!!S.dist[d.k];
        if(!n && !on) return;
        var btn=el("button","fxc"+(on?" on":"")); btn.type="button";
        btn.appendChild(document.createTextNode(d.l)); btn.appendChild(el("span","n",num(n)));
        btn.onclick=function(){ S.dist[d.k]=!S.dist[d.k]; buildSheet(); paint(); rerender(); };
        b.appendChild(btn);
      });
    });
    group(list,"نجوم فندق مكة",function(b){
      STARS.concat([{k:"unk",l:"مش معلن"}]).forEach(function(s){
        var n=countOpt("stars",{t:function(x){ return starOk(x,s.k); }}), on=!!S.stars[s.k];
        if(!n && !on) return;
        var btn=el("button","fxc"+(on?" on":"")); btn.type="button";
        btn.appendChild(document.createTextNode(s.l)); btn.appendChild(el("span","n",num(n)));
        btn.onclick=function(){ S.stars[s.k]=!S.stars[s.k]; buildSheet(); paint(); rerender(); };
        b.appendChild(btn);
      });
    });
    group(list,"مدة الرحلة",function(b){
      DURS.forEach(function(d){
        var n=countOpt("dur",d), on=!!S.dur[d.k];
        if(!n && !on) return;
        var btn=el("button","fxc"+(on?" on":"")); btn.type="button";
        btn.appendChild(document.createTextNode(d.l)); btn.appendChild(el("span","n",num(n)));
        btn.onclick=function(){ S.dur[d.k]=!S.dur[d.k]; buildSheet(); paint(); rerender(); };
        b.appendChild(btn);
      });
    });
    group(list,"الطيران",function(b){
      airList().forEach(function(a){
        var n=countOpt("air",{t:function(x){ return airKey(x)===a.k; }}), on=!!S.air[a.k];
        if(!n && !on) return;
        var btn=el("button","fxc"+(on?" on":"")); btn.type="button";
        btn.appendChild(document.createTextNode(a.l)); btn.appendChild(el("span","n",num(n)));
        btn.onclick=function(){ S.air[a.k]=!S.air[a.k]; buildSheet(); paint(); rerender(); };
        b.appendChild(btn);
      });
    });
    group(list,"الشركة",function(b){
      var all=el("button","fxc"+(!S.co?" on":"")); all.type="button";
      all.appendChild(document.createTextNode("كل الشركات")); all.appendChild(el("span","n",num(countOpt("co",null))));
      all.onclick=function(){ S.co=null; buildSheet(); paint(); rerender(); }; b.appendChild(all);
      cos().forEach(function(co){
        var nm=co.name_ar||"";
        var n=countOpt("co",{t:function(x){ return String(x.company_name||"")===nm; }}), on=(S.co===nm);
        if(!n && !on) return;
        var btn=el("button","fxc"+(on?" on":"")); btn.type="button";
        btn.appendChild(document.createTextNode(nm)); btn.appendChild(el("span","n",num(n)));
        btn.onclick=function(){ S.co=on?null:nm; buildSheet(); paint(); rerender(); };
        b.appendChild(btn);
      });
    });
    var gs=el("div","fxg"); gs.appendChild(el("h4",null,"الترتيب"));
    var sel=document.createElement("select"); sel.setAttribute("aria-label","ترتيب الباقات");
    [["price-asc","الأرخص أول"],["price-desc","الأغلى أول"],["dist","الأقرب للحرم"],["stars","أعلى نجوم"],["dur","الأطول مدة"]].forEach(function(o){
      var op=document.createElement("option"); op.value=o[0]; op.textContent=window.__optLabel(o[1]); if(S.sort===o[0]) op.selected=true; sel.appendChild(op);
    });
    sel.onchange=function(){ S.sort=this.value; var s1=$("hajjSort"); if(s1) s1.value=this.value; buildSheet(); paint(); rerender(); };
    gs.appendChild(sel); list.appendChild(gs);
    var done=$("hjSheetDone"); if(done) done.textContent="وريني "+num(matched())+" باقة";
  }
  function openSheet(){ var s=$("hjSheet"); if(!s) return; buildSheet(); s.classList.add("on"); document.body.classList.add("fxlock"); }
  function closeSheet(){ var s=$("hjSheet"); if(!s) return; s.classList.remove("on"); document.body.classList.remove("fxlock"); }
  function toast(msg){
    try{
      var t=document.createElement("div"); t.textContent=msg;
      t.style.cssText="position:fixed;left:50%;transform:translateX(-50%);bottom:24px;z-index:400;background:#0f172a;color:#fff;font:800 .82rem/1.4 inherit;padding:10px 16px;border-radius:999px;box-shadow:0 6px 20px rgba(0,0,0,.3);opacity:0;transition:opacity .2s";
      document.body.appendChild(t); requestAnimationFrame(function(){ t.style.opacity="1"; });
      setTimeout(function(){ t.style.opacity="0"; setTimeout(function(){ if(t.parentNode) t.parentNode.removeChild(t); },260); },1600);
    }catch(e){}
  }
  function renderEmpty(host){
    host.innerHTML="";
    var wrap=el("div",null,""); wrap.className="fxempty";
    wrap.appendChild(el("div",null,"مفيش باقات بالفلاتر دي."));
    var tips=[];
    if(S.prMax!=null){ var cand=Math.round(Number(S.prMax)*1.25/500)*500; if(cand<=PMAX+500) tips.push({t:"أوسّع الميزانية لحد "+eg(cand), act:function(){ S.prMax=cand; }}); }
    var best=null;
    chips().forEach(function(c){
      var s=snap(); c.off(); var n=matched(); applySnap(s);
      if(!best||n>best.n) best={n:n,t:c.t,act:c.off};
    });
    if(best&&best.n>0) tips.push({t:"شيل «"+best.t+"» \u2192 "+num(best.n)+" باقة", act:best.act});
    tips.slice(0,2).forEach(function(tp){
      var b=el("button","fxbtn",tp.t); b.type="button"; b.onclick=function(){ tp.act(); paint(); rerender(); }; wrap.appendChild(b);
    });
    var clr=el("button","fxbtn pri","مسح كل الفلاتر"); clr.type="button"; clr.onclick=function(){ clearAll(); }; wrap.appendChild(clr);
    host.appendChild(wrap);
  }
  function afterRender(){
    if(!built){ build(); }
    if(!D){ try{ var g=(window.__fxHajj&&window.__fxHajj.D)?window.__fxHajj.D():null; if(g){ D=g; measure(); } }catch(e){} }
    var tt=total(), m=tt?matched():0;
    var drawn=document.querySelectorAll("#hajjBody .card").length;
    var meta=$("hajjMeta");
    if(meta){
      meta.textContent="";
      if(!tt) meta.textContent="بيتحمّل الباقات…";
      else if(!m) meta.textContent="مفيش نتايج — ٠ من "+num(tt)+" باقة";
      else if(drawn<m) meta.textContent="بتشوف "+num(drawn)+" من "+num(m)+" باقة";
      else meta.textContent=num(m)+" باقة"+(m<tt?(" · من "+num(tt)):"");
    }
    var body=$("hajjBody");
    if(body && tt && !m) renderEmpty(body);
    adoptSiteBtn();
    renderSummary(); renderQuick(); renderOpen(); save();
  }
  function loadData(){
    if(D) return Promise.resolve(D);
    var base="hajj.json?v="+encodeURIComponent(document.documentElement.getAttribute("data-build")||"");
    function grab(n){
      return fetch(base+"&r="+Math.random().toString(36).slice(2),{cache:"no-store"})
        .then(function(r){ if(!r.ok) throw new Error("HTTP "+r.status); return r.json(); })
        .catch(function(){ if(n>1){ return new Promise(function(res){ setTimeout(res,450); }).then(function(){ return grab(n-1); }); } return null; });
    }
    return grab(3).then(function(j){
        if(j&&!D){ D=j; measure(); }
        if(built){ paint(); }
        if(!D && meta){
          meta.textContent="الباقات مش راضية تتحمّل — اضغط هنا للمحاولة تاني";
          meta.style.cursor="pointer";
          meta.onclick=function(){ meta.textContent="بيتحمّل الباقات…"; meta.onclick=null; loadData(); };
        }
        renderSummary(); renderQuick(); renderOpen();
        return D;
      });
  }
  function init(){
    try{ baseSnap=loadSaved(); savedSnap=baseSnap; if(baseSnap) applySnap(baseSnap); }catch(e){ baseSnap=null; savedSnap=null; }
    try{ build(); }catch(e){}
    /* 2026-12-28: hajj.json (41 كيلو) ميتحمّلش غير لما القسم يتفتح */
    try{ if(!document.getElementById('panel-hajj').hidden) loadData(); }catch(e){}
    document.querySelectorAll('.tab[data-tab="hajj"]').forEach(function(t){ t.addEventListener('click', function(){ try{ loadData(); }catch(e){} }); });
    var mark=function(e){ try{ if(e.target&&e.target.closest&&e.target.closest("#panel-hajj .filters,#hjSheet")) userTouched=true; }catch(err){} };
    document.addEventListener("click",mark,true);
    document.addEventListener("input",mark,true);
    var op=$("hjOpen"); if(op) op.onclick=openSheet;
    var d=$("hjSheetDone"); if(d) d.onclick=closeSheet;
    var b=$("hjSheetBack"); if(b) b.onclick=closeSheet;
    var x=$("hjSheetX"); if(x) x.onclick=closeSheet;
    document.addEventListener("keydown",function(e){ if(e.key==="Escape") closeSheet(); });
    document.addEventListener("pointerdown",function(e){ if(e.target&&e.target.type==="range") dragging=true; },true);
    document.addEventListener("pointerup",function(){ if(dragging){ dragging=false; paint(); } },true);
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",init); else init();
  var API={
    afterRender:afterRender,
    apply:function(rows){ try{ return (rows||[]).filter(match).sort(sorter); }catch(e){ return rows; } },
    clearAll:clearAll, openSheet:openSheet, setSort:function(v){ S.sort=v||"price-asc"; },
    count:function(){ return matched(); }, state:function(){ return snap(); },
    reset:function(){ clearAll(); }, domain:function(){ return {min:PMIN,max:PMAX}; }
  };
  try{ window.__FXHJ=API; }catch(e){}
  return API;
})();


;

(function(){
  var H=document.getElementById('hdr'), P=document.getElementById('hdrPalette'),
      SC=document.getElementById('hdrScrim'), IN=document.getElementById('hdrPalInput'),
      LIST=document.getElementById('hdrPalList'), NOW=document.getElementById('hdrCompactNow'),
      FIELD=document.getElementById('hdrCmd');
  if(!H||!P||!IN||!LIST||!FIELD) return;

  var LS_SEC='aq_hdr_sec', LS_Y='aq_hdr_y', LS_Q='aq_hdr_q';
  var rows=[], selIdx=0, isOpen=false, closeT=0, lastSave=0;
  var ICON={
    search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.6"/><path d="M15.9 15.9 21 21"/></svg>',
    back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 3-6.2"/><path d="M4 4v5h5"/></svg>'
  };

  function ls(k,d){ try{ var v=localStorage.getItem(k); return v==null?d:v; }catch(e){ return d; } }
  function lss(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }
  function fmt(n){ try{ return Number(n).toLocaleString('ar-EG'); }catch(e){ return String(n); } }
  function norm(s){
    return String(s||'').replace(/[\u064B-\u0652\u0640\u200f\u200e]/g,'').replace(/[أإآٱ]/g,'ا')
      .replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[ؤئ]/g,'ء').replace(/\s+/g,' ').trim();
  }
  function isHome(){
    return document.documentElement.hasAttribute('data-home') || document.body.classList.contains('wallmode');
  }
  function hdrH(){ var h=H.getBoundingClientRect().height; return h>0?Math.round(h):48; }

  /* ---------- أقسام الموقع: من تابات الموقع نفسها ---------- */
  function secList(){
    return [].slice.call(document.querySelectorAll('.tab[data-tab]')).map(function(t){
      var key=t.getAttribute('data-tab'), c=t.querySelector('.cnt');
      var cnt=(c&&c.textContent)?c.textContent.replace(/[()\u00a0\s]/g,''):'';
      var nm=t.textContent||'';
      if(c&&c.textContent) nm=nm.replace(c.textContent,'');
      nm=nm.replace(/[()\s]+/g,' ').trim();
      return {key:key,name:nm||key,cnt:cnt,el:t};
    });
  }
  function nameOf(key){
    var s=secList().filter(function(x){ return x.key===key; })[0];
    return s?s.name:'';
  }
  var ICON_FALLBACK={
    apts:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 6v11H4V9z"/><path d="M9 20v-6h6v6"/></svg>',
    offers:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8h12l1 12H5z"/><path d="M9 8V6a3 3 0 016 0v2"/></svg>',
    jewel:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4h12l3 6-9 10L3 10z"/><path d="M3 10h18"/></svg>',
    shoes:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 17h18v-3c-4 0-6-4-10-4H3z"/><path d="M3 17v2h18v-2"/></svg>'
  };
  function iconFor(key){
    var w=document.querySelector('#swall .stile[data-skey="'+key+'"] .sicow');
    return (w&&w.innerHTML)? w.innerHTML : (ICON_FALLBACK[key]||'');
  }
  function activeName(){
    var a=document.querySelector('.tab.active[data-tab]');
    if(!a) return '';
    return nameOf(a.getAttribute('data-tab'))||'';
  }
  function updateNow(){
    if(!NOW) return;
    NOW.textContent = isHome()? 'الرئيسية' : (activeName()||'الرئيسية');
    H.classList.toggle('is-home', isHome());
  }

  /* ---------- حالة حيّة: الدهب + جديد ---------- */
  function renderLive(){
    var L=window.__AQ_LIVE||{}, g=document.getElementById('hGold'),
        gm=document.getElementById('hGoldMini'), n=document.getElementById('hNew'),
        pl=document.getElementById('hdrPalLive');
    var gv=(L.gold==null)?null:L.gold;
    if(g){
      var b=g.querySelector('b'); if(b) b.textContent = gv==null?'—':('٢١ · '+fmt(gv));
      if(L.goldHref) g.setAttribute('href',L.goldHref);
    }
    if(gm){ var b2=gm.querySelector('b'); if(b2) b2.textContent = gv==null?'—':fmt(gv); }
    if(n){
      var d=(L.diff==null)?null:L.diff, b3=n.querySelector('b');
      if(b3) b3.textContent = d==null?'—':('+'+fmt(d));
      n.classList.toggle('on', d!=null && d>0);
      var bar=document.querySelector('#hdr .hdr-bar'); if(bar) bar.classList.toggle('has-new', d!=null && d>0);
    }
    if(pl){
      pl.innerHTML = (gv==null?'':'<span>الدهب ٢١ <b>'+fmt(gv)+'</b></span>')
        + ((L.diff!=null && L.diff>0)?'<span> · جديد <b>+'+fmt(L.diff)+'</b></span>':'');
    }
  }
  window.addEventListener('aq-live', renderLive);
  renderLive();

  /* ---------- آخر بحثين ---------- */
  function recents(){
    try{ var a=JSON.parse(localStorage.getItem(LS_Q)||'[]'); return Array.isArray(a)?a.slice(0,2):[]; }catch(e){ return []; }
  }
  function pushRecent(q){
    q=String(q||'').trim(); if(q.length<2) return;
    var a=recents().filter(function(v){ return norm(v)!==norm(q); });
    a.unshift(q); lss(LS_Q, JSON.stringify(a.slice(0,2)));
  }

  /* ---------- التنقّل ---------- */
  function goSection(key, y){
    closePalette();
    var t=document.querySelector('.tab[data-tab="'+key+'"]');
    if(!t) return;
    document.documentElement.removeAttribute('data-home');
    document.body.classList.remove('wallmode');
    var w=document.getElementById('swall'); if(w){ w.hidden=true; w.style.display='none'; }
    t.click();
    lss(LS_SEC,key);
    setTimeout(function(){
      var p=document.getElementById('panel-'+key), top;
      if(y!=null && !isNaN(y)) top=y;
      else top = p ? Math.max(0, p.getBoundingClientRect().top + (window.pageYOffset||0) - hdrH() - 6) : 0;
      try{ window.scrollTo({top:top,behavior:'smooth'}); }catch(e){ window.scrollTo(0,top); }
      lss(LS_Y, String(Math.round(top)));
      updateNow();
    }, 90);
  }
  function goHome(){
    closePalette();
    document.documentElement.setAttribute('data-home','1');
    document.body.classList.add('wallmode');
    var w=document.getElementById('swall'); if(w){ w.hidden=false; w.style.display=''; }
    [].slice.call(document.querySelectorAll('section[id^="panel-"]')).forEach(function(p){ p.hidden=true; });
    /* امسح الهاش وإلا الراوتر يفتح القسم تاني */
    try{ if(location.hash) history.replaceState(null,'',location.pathname+location.search); }catch(e){ try{ location.hash=''; }catch(e2){} }
    lss(LS_Y,'0');
    try{ window.scrollTo({top:0,behavior:'smooth'}); }catch(e){ window.scrollTo(0,0); }
    setTimeout(updateNow,60);
  }
  window.__goHome=goHome;
  function doSearch(q){
    q=String(q||'').trim(); if(!q) return;
    pushRecent(q);
    closePalette();
    var qg=document.getElementById('qg'), g=document.getElementById('goSearchG');
    if(qg&&g){ qg.value=q; g.click(); }
  }

  /* ---------- لوحة الأوامر ---------- */
  function head(txt){ var h=document.createElement('div'); h.className='hp-h'; h.textContent=txt; return h; }
  function row(o){
    var b=document.createElement('button');
    b.type='button'; b.setAttribute('role','option'); b.setAttribute('aria-selected','false');
    b.className='hp-row'+(o.wide?' wide':'')+(o.go?' go':'');
    if(o.icon){ var i=document.createElement('span'); i.className='hp-i'; i.innerHTML=o.icon; b.appendChild(i); }
    var n=document.createElement('span'); n.className='hp-n'; n.textContent=o.name; b.appendChild(n);
    if(o.hint){ var x=document.createElement('span'); x.className='hp-x'; x.textContent=o.hint; b.appendChild(x); }
    if(o.cnt){ var c=document.createElement('span'); c.className='hp-c'; c.textContent=o.cnt; b.appendChild(c); }
    var sp=document.createElement('span'); sp.className='hp-sp'; b.appendChild(sp);
    b.__run=o.run;
    b.addEventListener('click', function(){ o.run(); });
    return b;
  }
  function setSel(i){
    if(!rows.length){ selIdx=-1; return; }
    if(i<0) i=rows.length-1; if(i>=rows.length) i=0;
    selIdx=i;
    rows.forEach(function(r,j){ r.classList.toggle('sel', j===i); r.setAttribute('aria-selected', j===i?'true':'false'); });
    try{ rows[i].scrollIntoView({block:'nearest'}); }catch(e){}
  }
  function render(q){
    var nq=norm(q), secs=secList(), frag=document.createDocumentFragment(), first=null;
    var hits=secs.filter(function(s){ return !nq || norm(s.name).indexOf(nq)>=0 || norm(s.key).indexOf(nq)>=0; });
    /* مرادفات: «وظيفة» توصل لـ«وظايف»، «شقة» لـ«عقارات» … بدل «مفيش قسم بالاسم ده» */
    var HP_ALIAS=[["وظيفة","jobs"],["وظائف","jobs"],["شغل","jobs"],["شقة","apts"],["شقق","apts"],["ايجار","apts"],["تمليك","apts"],["عقار","apts"],["سكن","housing"],["اسكان","housing"],["سورة","islamic"],["قران","islamic"],["مصحف","islamic"],["اذكار","islamic"],["دعاء","islamic"],["دهب","gold"],["ذهب","gold"],["ملابس","clothes"],["هدوم","clothes"],["جزمة","shoes"],["احذية","shoes"],["عرض","offers"],["خصم","offers"],["تخفيضات","offers"],["خدمات","govsvc"],["مبادرة","initiatives"],["مبادرات","initiatives"],["صحة","health"],["دكتور","health"],["مستشفى","health"],["كورس","courses"],["كورسات","courses"],["دولار","fx"],["عملة","fx"],["عملات","fx"],["حج","hajj"],["عمرة","hajj"],["راديو","radio"],["قناة","tv"],["قنوات","tv"],["اخبار","news"],["مستعمل","used"],["مشغولات","jewel"],["وظايف حكومية","govjobs"]];
    if(nq){
      var _ak=null,_al=0;
      HP_ALIAS.forEach(function(pr){ var w=norm(pr[0]); if(!w) return;
        if((nq.indexOf(w)>=0 || w.indexOf(nq)>=0) && w.length>_al){ _al=w.length; _ak=pr[1]; } });
      if(_ak){
        var _mine=secs.filter(function(s){ return s.key===_ak; });
        if(_mine.length) hits=_mine.concat(hits.filter(function(s){ return s.key!==_ak; }));
      }
    }
    var pref=null;
    if(nq){ pref=hits.filter(function(s){ return norm(s.name).indexOf(nq)===0; })[0]||null; }
    LIST.innerHTML='';
    if(nq.length>=2){
      var sr=row({go:true,wide:true,icon:ICON.search,name:'ابحث في المتاجر عن «'+String(q).trim()+'»',hint:'عروض',
        run:function(){ doSearch(q); }});
      frag.appendChild(sr); first=sr;
    }
    if(!nq){
      var sec=ls(LS_SEC,''), y=parseInt(ls(LS_Y,''),10), nm=sec?nameOf(sec):'';
      if(sec&&nm){
        var rr=row({wide:true,icon:ICON.back,name:'كمّل اللي كنت فيه — '+nm,hint:'آخر مرة',
          run:function(){ goSection(sec, isNaN(y)?null:y); }});
        frag.appendChild(rr); if(!first) first=rr;
      }
      var rec=recents();
      if(rec.length){
        frag.appendChild(head('آخر بحثين'));
        rec.forEach(function(v){
          var r2=row({wide:true,icon:ICON.search,name:v,run:function(){ doSearch(v); }});
          frag.appendChild(r2);
        });
      }
      frag.appendChild(head('كل الأقسام ('+secs.length+')'));
    }
    var shown=0;
    hits.forEach(function(s){
      shown++;
      var r=row({name:s.name,cnt:s.cnt,icon:iconFor(s.key),run:function(){ goSection(s.key,null); }});
      frag.appendChild(r);
      if(pref && s===pref) first=r;
      else if(!first) first=r;
    });
    if(!shown && nq) frag.appendChild(head('مفيش قسم بالاسم ده'));
    LIST.appendChild(frag);
    rows=[].slice.call(LIST.querySelectorAll('.hp-row'));
    setSel(first?rows.indexOf(first):0);
  }

  function openPalette(){
    clearTimeout(closeT);
    if(isOpen) return;
    isOpen=true;
    render('');
    P.hidden=false; SC.hidden=false;
    try{ document.documentElement.style.overflow='hidden'; }catch(e){}
    FIELD.setAttribute('aria-expanded','true');
    requestAnimationFrame(function(){ P.classList.add('on'); SC.classList.add('on'); });
    setTimeout(function(){ try{ IN.focus({preventScroll:true}); }catch(e){ try{ IN.focus(); }catch(e2){} } }, 80);
  }
  function closePalette(){
    if(!isOpen) return;
    isOpen=false;
    P.classList.remove('on'); SC.classList.remove('on');
    FIELD.setAttribute('aria-expanded','false');
    try{ document.documentElement.style.overflow=''; }catch(e){}
    closeT=setTimeout(function(){ P.hidden=true; SC.hidden=true; IN.value=''; }, 190);
    try{ FIELD.focus({preventScroll:true}); }catch(e){}
  }

  FIELD.addEventListener('click', openPalette);
  var cs=document.getElementById('hdrCompactSearch'); if(cs) cs.addEventListener('click', openPalette);
  var nw=document.getElementById('hNew'); if(nw) nw.addEventListener('click', openPalette);
  var cl=document.getElementById('hdrPalClose'); if(cl) cl.addEventListener('click', closePalette);
  SC.addEventListener('click', closePalette);
  ['hdrBackCards','hdrBackCardsTop'].forEach(function(id){
    var b=document.getElementById(id); if(!b) return;
    b.addEventListener('click', function(ev){ ev.preventDefault(); ev.stopPropagation(); if(isHome()){ try{window.scrollTo({top:0,behavior:'smooth'});}catch(e){window.scrollTo(0,0);} } else goHome(); });
  });
  document.addEventListener('keydown', function(e){
    if(e.key!=='Escape') return;
    var t=e.target||{}, tag=(t.tagName||'').toLowerCase();
    if(tag==='input'||tag==='textarea'||tag==='select'||t.isContentEditable) return;
    if(document.body.classList.contains('wallmode')) return;
    if(document.querySelector('.hdr-palette:not([hidden]),#appsSheet:not([hidden])')) return;
    e.preventDefault(); goHome();
  });
  var brand=document.getElementById('hdrBrand');
  if(brand) brand.addEventListener('click', function(ev){ ev.preventDefault(); goHome(); });
  var cbrand=document.getElementById('hdrCompactBrand');
  if(cbrand) cbrand.addEventListener('click', function(ev){ ev.preventDefault(); goHome(); });

  IN.addEventListener('input', function(){ render(this.value); });
  IN.addEventListener('keydown', function(e){
    if(e.key==='ArrowDown'){ e.preventDefault(); setSel(selIdx+1); }
    else if(e.key==='ArrowUp'){ e.preventDefault(); setSel(selIdx-1); }
    else if(e.key==='Enter'){ e.preventDefault(); var r=rows[selIdx]; if(r&&r.__run) r.__run(); }
    else if(e.key==='Escape'){ e.preventDefault(); closePalette(); }
  });
  document.addEventListener('keydown', function(e){
    if(isOpen && e.key==='Escape'){ closePalette(); return; }
    if(isOpen) return;
    var t=e.target||{}, tag=(t.tagName||'').toLowerCase();
    if(tag==='input'||tag==='textarea'||tag==='select'||t.isContentEditable) return;
    if(e.key==='/' || ((e.ctrlKey||e.metaKey) && (e.key==='k'||e.key==='K'))){ e.preventDefault(); openPalette(); }
  });

  /* ---------- الهيدر المتقلّص ---------- */
  var ticking=false;
  function applyScroll(){
    ticking=false;
    var y=window.pageYOffset||document.documentElement.scrollTop||0;
    var min=y>140;
    if(H.classList.contains('is-min')!==min) H.classList.toggle('is-min',min);
    H.classList.toggle('is-home', isHome());
    if(min) updateNow();
    var t=Date.now();
    if(y>60 && t-lastSave>600){ lastSave=t; lss(LS_Y, String(Math.round(y))); }
  }
  window.addEventListener('scroll', function(){ if(!ticking){ ticking=true; requestAnimationFrame(applyScroll); } }, {passive:true});

  document.addEventListener('click', function(ev){
    var t=ev.target && ev.target.closest ? ev.target.closest('.tab[data-tab]') : null;
    if(!t) return;
    lss(LS_SEC, t.getAttribute('data-tab')); lss(LS_Y,'0');
    setTimeout(updateNow, 60);
  }, true);
  window.addEventListener('hashchange', function(){ setTimeout(updateNow,120); });

  /* كارت من كروت الأقسام: انزل على أول القسم بعد ما يفتح */
  document.addEventListener('click', function(ev){
    var a=ev.target && ev.target.closest ? ev.target.closest('#swall .stile[data-skey]') : null;
    if(!a) return;
    var key=a.getAttribute('data-skey');
    lss(LS_SEC,key); lss(LS_Y,'0');
    setTimeout(function(){
      var pn=document.getElementById('panel-'+key); if(!pn) return;
      var top=Math.max(0, pn.getBoundingClientRect().top + (window.pageYOffset||0) - hdrH() - 6);
      try{ window.scrollTo({top:top,behavior:'smooth'}); }catch(e){ window.scrollTo(0,top); }
      lss(LS_Y,String(Math.round(top)));
      updateNow();
    }, 140);
  }, true);

  /* ---------- ارتفاع الهيدر (هيدر ثابت + مساحة ثابتة في الصفحة) ---------- */
  function measure(){
    var min=H.classList.contains('is-min');
    if(min) H.classList.remove('is-min');
    var h=Math.round(H.getBoundingClientRect().height);
    if(min) H.classList.add('is-min');
    if(h>0) document.documentElement.style.setProperty('--hdr-h', h+'px');
  }
  if(window.requestAnimationFrame){ requestAnimationFrame(measure); } else { setTimeout(measure, 16); }
  if(document.fonts && document.fonts.ready){ try{ document.fonts.ready.then(measure); }catch(e){} }
  var rt=0;
  window.addEventListener('resize', function(){ clearTimeout(rt); rt=setTimeout(measure,150); });
  window.addEventListener('orientationchange', function(){ setTimeout(measure,250); });

  updateNow();
  renderLive();
})();


;

(function(){
  function wire(btnId,chipsId){
    var b=document.getElementById(btnId), c=document.getElementById(chipsId);
    if(!b||!c) return;
    b.onclick=function(){
      var open=getComputedStyle(c).display!=="none";
      c.style.display=open?"none":"flex";
      b.setAttribute("aria-expanded",open?"false":"true");
      b.textContent=open?"الفلاتر ▾":"الفلاتر ▴";
    };
  }
  wire("govFiltersBtn","govChips");
  wire("gsvcFiltersBtn","gsvcChips");
})();

;

(function(){
  var b=document.getElementById("goldFiltersBtn"), c=document.getElementById("goldChips");
  if(!b||!c) return;
  b.onclick=function(){
    window.__goldOpen=!window.__goldOpen;
    c.style.display=window.__goldOpen?"flex":"none";
    b.setAttribute("aria-expanded",window.__goldOpen?"true":"false");
    b.textContent=window.__goldOpen?"الفلاتر ▴":"الفلاتر ▾";
  };
})();

;
/* ==== js/blk-04.js ==== */

(function(){
  "use strict";
  if(window.__aqWx) return; window.__aqWx=true;
  var HDR=document.getElementById("hdr"), TOP=HDR&&HDR.querySelector(".hdr-top");
  if(!HDR||!TOP) return;
  var THEME=document.getElementById("themeBtn"), COMPACT=document.getElementById("hdrCompact"), PB=document.getElementById("prayerBar");

  /* ===== إعدادات ===== */
  var TTL=30*60*1000;        /* كاش التوقع: نص ساعة */
  var NEWS_TTL=30*60*1000;   /* كاش فحص الأخبار: نص ساعة */
  var KEEP=6*60*60*1000;     /* أقدم قراءة محفوظة نعرضها (بوقتها) */
  var NEWS_MAX_AGE=36*60*60*1000;  /* أقدم خبر يتحسب تنبيه */
  var DAYS=4;
  /* العتبات — كلها في مكان واحد ومكتوب في الواجهة إنها محسوبة من التوقع */
  var TH={
    rain:10, rainSev:20, rainProb:70,   /* مم/يوم · مم للشديد · احتمال % مع نص الكمية */
    wind:40, windSev:55, gust:60, gustSev:90,   /* كم/س */
    heat:38, heatSev:42,                /* °C */
    dust:250, dustSev:600               /* ميكروجرام/م³ */
  };
  var RAIN_CODE=[65,67,82,95,96,99];
  /* إحداثيات المدن — نفس مفاتيح CITIES بتاعة شريط الصلاة (c.city) */
  var COORDS={
    "Cairo":[30.0626,31.2497],"Alexandria":[31.2018,29.9158],"Giza":[30.0094,31.2086],
    "Mansoura":[31.0409,31.3785],"Tanta":[30.7885,31.0019],"Asyut":[27.181,31.1837],
    "Luxor":[25.6989,32.6421],"Aswan":[24.0908,32.8994],"Port Said":[31.2653,32.3019],
    "Suez":[29.9737,32.5263],"Makkah":[21.4266,39.8256],"Madinah":[24.4686,39.6142],
    "Riyadh":[24.6877,46.7219],"Jeddah":[21.4901,39.1862],"Dubai":[25.0772,55.3093],
    "Doha":[25.2855,51.531],"Kuwait City":[29.367,47.9743],"Amman":[31.9552,35.945],
    "Beirut":[33.8933,35.5016],"Istanbul":[41.0138,28.9497],"London":[51.5085,-0.1257],
    "Paris":[48.8534,2.3488],"New York":[40.7143,-74.006]
  };
  var WMO={0:["صافي","Clear","☀️"],1:["صحو غالبًا","Mostly clear","🌤️"],2:["غيوم متفرقة","Partly cloudy","⛅"],3:["غائم","Cloudy","☁️"],
    45:["شبورة","Fog","🌫️"],48:["شبورة","Rime fog","🌫️"],
    51:["رش خفيف","Light drizzle","🌦️"],53:["رش","Drizzle","🌦️"],55:["رش غزير","Heavy drizzle","🌧️"],
    56:["رش متجمد","Freezing drizzle","🌧️"],57:["رش متجمد","Freezing drizzle","🌧️"],
    61:["مطر خفيف","Light rain","🌦️"],63:["مطر","Rain","🌧️"],65:["مطر غزير","Heavy rain","🌧️"],
    66:["مطر متجمد","Freezing rain","🌧️"],67:["مطر متجمد","Freezing rain","🌧️"],
    71:["تلج خفيف","Light snow","🌨️"],73:["تلج","Snow","🌨️"],75:["تلج غزير","Heavy snow","❄️"],77:["حبيبات تلج","Snow grains","🌨️"],
    80:["رش متفرق","Showers","🌦️"],81:["رش غزير","Heavy showers","🌧️"],82:["رش عنيف","Violent showers","⛈️"],
    85:["زخات تلج","Snow showers","🌨️"],86:["زخات تلج","Snow showers","❄️"],
    95:["عاصفة رعدية","Thunderstorm","⛈️"],96:["رعدية بحبيبات","Thunderstorm, hail","⛈️"],99:["رعدية بحبيبات","Thunderstorm, hail","⛈️"]};

  /* ===== أدوات ===== */
  function L(){ try{ return localStorage.getItem("aq_lang")==="en"?"en":"ar"; }catch(e){ return "ar"; } }
  function T(ar,en){ return window.__isEn()?en:ar; }
  function num(n){ var s=String(Math.round(n)); return window.__isEn()?s:s.replace(/[0-9]/g,function(d){ return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }
  function get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
  function set(k,v){ try{ localStorage.setItem(k,v); }catch(e){} }
  function wmo(c){ return WMO[c]||["—","—","🌡️"]; }
  function el(tag,cls,txt){ var e=document.createElement(tag); if(cls) e.className=cls; if(txt!=null) e.textContent=txt; return e; }

  /* ===== المدن: نفس قائمة واختيار شريط الصلاة ===== */
  function cities(){ return (window.AQ_CITIES&&window.AQ_CITIES.length)?window.AQ_CITIES:[]; }
  function cityManual(){ return get("aq_city_manual")==="1"; }
  function cairoIdx(){ var c=cities(); for(var i=0;i<c.length;i++){ if(String(c[i].city||"").toLowerCase()==="cairo") return i; } return 0; }
  function cityIdx(){ if(!cityManual()) return cairoIdx(); var i=parseInt(get("aq_city")||"0",10); var c=cities(); return (i>=0&&i<c.length)?i:0; }
  function city(){ var c=cities(); return c.length?c[cityIdx()]:null; }
  function cityName(c){ return window.__isEn()?c.en:c.ar; }

  /* ===== الحالة والكاش ===== */
  var st={data:null,stale:false,news:[],newsAt:0,newsFail:false};
  (function(){
    try{ var d=JSON.parse(get("aq_wx")||"null"); if(d&&d.daily&&d.cityKey) st.data=d; }catch(e){}
    try{ var n=JSON.parse(get("aq_wx_news")||"null"); if(n&&n.at){ st.news=n.items||[]; st.newsAt=n.at; } }catch(e){}
  })();
  function saveWx(){ try{ localStorage.setItem("aq_wx",JSON.stringify(st.data)); }catch(e){} }
  function saveNews(){ try{ localStorage.setItem("aq_wx_news",JSON.stringify({at:st.newsAt,items:st.news})); }catch(e){} }

  /* ===== جلب التوقع ===== */
  function geocode(c){
    return fetch("https://geocoding-api.open-meteo.com/v1/search?name="+encodeURIComponent(c.city)+"&count=5&language=en")
      .then(function(r){ if(!r.ok) throw 0; return r.json(); })
      .then(function(j){ var rs=j.results||[], m=null, i;
        for(i=0;i<rs.length;i++){ if(rs[i].country===c.country){ m=rs[i]; break; } }
        if(!m) m=rs[0]; if(!m) throw 0; return [m.latitude,m.longitude]; });
  }
  function loadWx(force){
    var c=city(); if(!c) return;
    if(!force && st.data && st.data.cityKey===c.city && (Date.now()-st.data.at)<TTL){ render(); return; }
    var co=COORDS[c.city]||COORDS[c.en];
    var p=co?Promise.resolve(co):geocode(c);
    p.then(function(ll){
      var q="latitude="+ll[0]+"&longitude="+ll[1]+"&timezone=auto&forecast_days="+DAYS;
      var f1=fetch("https://api.open-meteo.com/v1/forecast?"+q+
        "&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m,is_day"+
        "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max",
        {cache:"no-store"}).then(function(r){ if(!r.ok) throw 0; return r.json(); });
      var f2=fetch("https://air-quality-api.open-meteo.com/v1/air-quality?"+q+"&hourly=dust",{cache:"no-store"})
        .then(function(r){ return r.ok?r.json():null; }).catch(function(){ return null; });
      Promise.all([f1.catch(function(){ return null; }),f2]).then(function(res){
        var w=res[0], a=res[1];
        if(w&&w.daily&&w.daily.time){
          var dust={}, h=(a&&a.hourly)?a.hourly:null;
          if(h&&h.time){ for(var i=0;i<h.time.length;i++){ var d=h.time[i].slice(0,10), v=h.dust?h.dust[i]:null;
            if(v==null) continue; if(dust[d]==null||v>dust[d]) dust[d]=v; } }
          st.data={at:Date.now(),cityKey:c.city,city:c,lat:ll[0],lon:ll[1],tz:(w.timezone||"UTC"),cur:w.current||null,daily:w.daily,dust:dust};
          st.stale=false; saveWx();
        } else if(st.data&&st.data.cityKey===c.city){ st.stale=true; }
        render();
      });
    }).catch(function(){ if(st.data&&st.data.cityKey===c.city) st.stale=true; render(); });
  }

  /* ===== فحص الأخبار: جوجل نيوز (نسخة مصر، عربي) — مفيش مفتاح ومفيش فلوس ===== */
  var NEWS_Q=[
    "(تحذير OR تحذيرات OR تنبيه OR إنذار) (أمطار OR سيول OR رياح OR عاصفة OR حرارة OR برد OR أتربة OR غبار) مصر when:2d",
    "(أمطار غزيرة OR سيول OR عاصفة ترابية OR موجة حارة OR موجة باردة OR رياح شديدة) مصر when:2d"
  ];
  function norm(s){
    s=String(s||"").replace(/[\u064B-\u0652\u0670\u0640]/g,"");
    return s.replace(/أ/g,"ا").replace(/إ/g,"ا").replace(/آ/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/ؤ/g,"و").replace(/ئ/g,"ي");
  }
  var FAM={rain:["امطار","مطر","سيول","رعد"],wind:["رياح","عاصف","هبوب"],
           temp:["حراره","موجه حار","برد","بروده","صقيع","موجه بار"],
           dust:["تراب","اتربه","غبار","انخفاض الرؤيه","الرؤيه الافقيه"]};
  var SEV=["غزير","شديد","عنيف","قوي","كثيف","موجه","سيول","ذروه","عاصف","انخفاض الرؤيه","ارتفاع كبير"];
  var CUE=["تحذير","تنبيه","انذار","يحذر","تحذر","حذرت","مخاطر"];
  var EGY=["مصر","الجمهوريه","المحافظات","القاهره","الاسكندريه","الجيزه","الدلتا","الصعيد","السواحل","سيناء","البحر الاحمر","الوجه البحري","انحاء"];
  function matchNews(title){
    var n=norm(title), k, hit=false;
    for(k in FAM){ if(FAM[k].some(function(w){ return n.indexOf(w)>=0; })){ hit=true; break; } }
    if(!hit) return false;
    if(!SEV.some(function(w){ return n.indexOf(w)>=0; })) return false;
    if(!CUE.some(function(w){ return n.indexOf(w)>=0; })) return false;
    return EGY.some(function(w){ return n.indexOf(w)>=0; });
  }
  function sourceOf(t){
    var i=t.lastIndexOf(" - ");
    return i>10?t.slice(i+3).trim():"جوجل نيوز";
  }
  function parseDate(s){
    s=String(s||"").trim();
    var t=Date.parse(s);
    if(isFinite(t)) return t;
    t=Date.parse(s.replace(" ","T")+"Z");
    return isFinite(t)?t:NaN;
  }
  function parseRSS(xml){
    var doc=new DOMParser().parseFromString(xml,"text/xml");
    if(doc.getElementsByTagName("parsererror").length) throw 0;
    var its=doc.getElementsByTagName("item"), out=[];
    for(var i=0;i<its.length;i++){
      var n=its[i], g=function(tag){ var e=n.getElementsByTagName(tag)[0]; return e?e.textContent:""; };
      out.push({title:g("title"),pubDate:g("pubDate"),link:g("link"),source:g("source")});
    }
    return out;
  }
  function fetchFeed(q){
    var inner="https://news.google.com/rss/search?q="+encodeURIComponent(q)+"&hl=ar&gl=EG&ceid=EG:ar";
    /* 1) جسر JSON سريع (بدون مفتاح) */
    return fetch("https://api.rss2json.com/v1/api.json?rss_url="+encodeURIComponent(inner)+"&count=20",{cache:"no-store"})
      .then(function(r){ if(!r.ok) throw 0; return r.json(); })
      .then(function(j){ if(!j||j.status!=="ok"||!j.items) throw 0;
        return j.items.map(function(it){ return {title:it.title,pubDate:it.pubDate,link:it.link,source:""}; }); })
      .catch(function(){
        /* 2) جسر احتياطي بيرجّع الـRSS نفسه */
        return fetch("https://api.allorigins.win/get?url="+encodeURIComponent(inner),{cache:"no-store"})
          .then(function(r){ if(!r.ok) throw 0; return r.json(); })
          .then(function(j){ return parseRSS((j&&j.contents)||""); });
      });
  }
  function loadNews(force){
    if(!force && st.newsAt && (Date.now()-st.newsAt)<NEWS_TTL){ render(); return; }
    /* المصدر بقى محلي: weather_alerts.json (تنبيهات رسمية) وإلا news.json العام — مفيش بروكسي خارجي */
    function loc(u){ return fetch(u+(u.indexOf('?')>-1?'&':'?')+'t='+Date.now(),{cache:'no-store'}).then(function(r){ if(!r.ok) throw 0; return r.json(); }); }
    loc('weather_alerts.json').catch(function(){ return {alerts:[]}; }).then(function(wa){
      var al=(wa&&wa.alerts)||[];
      if(al.length){
        var seenA={}, outA=[];
        al.forEach(function(a){
          var t=String(a.title||a.text||'').trim(); if(!t) return;
          var ts=parseDate(a.published_at||a.ts||a.date)||Date.now();
          var k=t.slice(0,50); if(seenA[k]) return; seenA[k]=1;
          outA.push({t:t,ts:ts,link:String(a.url||a.link||''),src:String(a.source||'تنبيه رسمي')});
        });
        if(outA.length){
          outA.sort(function(x,y){ return y.ts-x.ts; });
          st.news=outA.slice(0,3); st.newsAt=Date.now(); st.newsFail=false; saveNews(); render(); return;
        }
      }
      /* مفيش تنبيه: أخبار news.json العامة */
      return loc('news-latest.json').catch(function(){ return loc('news.json'); }).catch(function(){ return []; }).then(function(j){
        var arr=Array.isArray(j)?j:((j&&j.items)||[]);
        var seen={}, out=[];
        arr.forEach(function(x){
          var t=String(x.title||'').trim(); if(!t) return;
          var ts=parseDate(x.published_at||x.pubDate||x.date)||0;
          if(ts && Date.now()-ts>NEWS_MAX_AGE) return;
          var k=t.slice(0,50); if(seen[k]) return; seen[k]=1;
          out.push({t:t,ts:ts||Date.now(),link:String(x.source_url||x.link||''),src:String(x.source_name||'')});
        });
        out.sort(function(a,b){ return b.ts-a.ts; });
        st.news=out.slice(0,3); st.newsAt=Date.now(); st.newsFail=!out.length; saveNews(); render();
      });
    });
  }
  function _oldLoadNews(force){
    if(!force && st.newsAt && (Date.now()-st.newsAt)<NEWS_TTL){ render(); return; }
    Promise.all(NEWS_Q.map(function(q){ return fetchFeed(q).catch(function(){ return null; }); })).then(function(lists){
      var got=false, items=[];
      lists.forEach(function(l){ if(l){ got=true; items=items.concat(l); } });
      if(!got){ st.newsFail=true; render(); return; }   /* الشبكة فشلت: مفيش تنبيه كاذب */
      var seen={}, out=[];
      items.forEach(function(it){
        var t=String(it.title||"").trim(); if(!t) return;
        if(!matchNews(t)) return;
        var ts=parseDate(it.pubDate);
        if(!isFinite(ts)) return;
        if(Date.now()-ts>NEWS_MAX_AGE) return;
        var k=t.slice(0,50); if(seen[k]) return; seen[k]=1;
        var src=String(it.source||"").trim()||sourceOf(t);
        out.push({t:t,ts:ts,link:String(it.link||""),src:src});
      });
      out.sort(function(a,b){ return b.ts-a.ts; });
      st.news=out.slice(0,3); st.newsAt=Date.now(); st.newsFail=false;
      saveNews(); render();
    });
  }

  /* ===== تنبيه من التوقع (احتياطي: يظهر بس لو مفيش خبر) ===== */
  function fcAlerts(){
    var d=st.data; if(!d||!d.daily||!d.daily.time) return [];
    var out=[], n=Math.min(d.daily.time.length,DAYS);
    for(var i=0;i<n;i++){
      var iso=d.daily.time[i], code=d.daily.weather_code[i];
      var tmax=d.daily.temperature_2m_max[i];
      var mm=d.daily.precipitation_sum[i]||0, prob=d.daily.precipitation_probability_max[i]||0;
      var w=d.daily.wind_speed_10m_max[i]||0, g=d.daily.wind_gusts_10m_max[i]||0;
      var dust=(d.dust&&d.dust[iso]!=null)?d.dust[iso]:null;
      if(mm>=TH.rain || RAIN_CODE.indexOf(code)>=0 || (mm>=TH.rain*0.5 && prob>=TH.rainProb))
        out.push({i:i,iso:iso,k:"rain",sev:(mm>=TH.rainSev||code>=82),mm:mm,prob:prob,code:code});
      if(w>=TH.wind || g>=TH.gust)
        out.push({i:i,iso:iso,k:"wind",sev:(w>=TH.windSev||g>=TH.gustSev),w:w,g:g});
      if(tmax>=TH.heat)
        out.push({i:i,iso:iso,k:"heat",sev:(tmax>=TH.heatSev),tmax:tmax});
      if(dust!=null && dust>=TH.dust)
        out.push({i:i,iso:iso,k:"dust",sev:(dust>=TH.dustSev),dust:dust});
    }
    return out;
  }
  function alText(a){
    if(a.k==="rain") return T("مطر غزير: "+num(a.mm)+" مم متوقعة · احتمال "+num(a.prob)+"٪","Heavy rain: "+num(a.mm)+" mm · "+num(a.prob)+"% chance");
    if(a.k==="wind") return T("رياح شديدة: لحد "+num(a.w)+" كم/س"+(a.g>=TH.gust?" وهبّات "+num(a.g):""),"Strong wind: up to "+num(a.w)+" km/h"+(a.g>=TH.gust?", gusts "+num(a.g):""));
    if(a.k==="heat") return T("حرارة عالية: العظمى "+num(a.tmax)+"°","High heat: "+num(a.tmax)+"°");
    return T("عاصفة ترابية: تركيز تراب "+num(a.dust)+" · الرؤية ممكن تقل","Dust: concentration "+num(a.dust)+" · visibility may drop");
  }
  function newsAlert(){
    if(!st.news||!st.news.length) return null;
    var it=st.news[0];
    return (Date.now()-it.ts<=NEWS_MAX_AGE)?it:null;
  }
  function dayLabel(i,iso){
    if(i===0) return T("النهاردة","Today");
    if(i===1) return T("بكرة","Tomorrow");
    if(i===2) return T("بعد بكرة","In 2 days");
    var d=new Date(iso+"T12:00:00");
    if(window.__isEn()) return ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"][d.getDay()];
    return ["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"][d.getDay()];
  }
  function fmtWhen(ts){
    var d=new Date(ts), now=new Date();
    var sameDay=function(a,b){ return a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate(); };
    var y=new Date(now.getTime()-864e5);
    var hm=new Intl.DateTimeFormat(window.__isEn()?"en-GB":"ar-EG",{hour:"2-digit",minute:"2-digit",hour12:true}).format(d);
    if(sameDay(d,now)) return T("النهاردة ","Today ")+hm;
    if(sameDay(d,y)) return T("امبارح ","Yesterday ")+hm;
    var dm=new Intl.DateTimeFormat(window.__isEn()?"en-GB":"ar-EG",{day:"numeric",month:"short"}).format(d);
    if(d.getFullYear()!==now.getFullYear()) dm=dm+" "+new Intl.DateTimeFormat(window.__isEn()?"en-GB":"ar-EG",{year:"numeric"}).format(d);
    return dm+" · "+hm;
  }

  /* ===== الواجهة ===== */
  var chip=document.createElement("button");
  chip.type="button"; chip.id="wxChip"; chip.className="wx-chip";
  chip.setAttribute("aria-expanded","false"); chip.setAttribute("aria-controls","wxSheet");
  chip.innerHTML='<span class="wx-i"></span><span class="wx-t"></span><span class="wx-b" hidden></span>';
  TOP.insertBefore(chip, THEME||null);
  /* درجة الحرارة في الهيدر: نفس نص شريحة الطقس، من غير ما المستخدم يدوس حاجة */
  (function(){
    var t=document.getElementById("hdrTemp"), src=chip.querySelector(".wx-t"), isrc=chip.querySelector(".wx-i");
    if(!t||!src) return;
    var ti=t.querySelector(".hdrtemp-t"), ii=t.querySelector(".hdrtemp-i");
    var lastI="";
    var sync=function(){
      var v=(src.textContent||"").trim();
      if(v){
        if(ti) ti.textContent=v;
        t.setAttribute("data-on","1");
        var l=t.getAttribute("aria-label")||"";
        t.setAttribute("aria-label","درجة الحرارة "+v+" — افتح الطقس");
      }
      if(isrc&&ii){
        var h=(isrc.textContent||"").trim();
        if(h!==lastI){
          /* الإيموجي مش مضمون على كل الأجهزة (طلع مربع/نجمة) — شمس SVG inline */
          if(h.indexOf('\u2600')>=0){
            ii.innerHTML='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.6 5.6l1.7 1.7M16.7 16.7l1.7 1.7M18.4 5.6l-1.7 1.7M7.3 16.7l-1.7 1.7"/></svg>';
          } else { ii.textContent=h; }
          lastI=h;
        }
      }
    };
    t.onclick=function(ev){ ev.stopPropagation(); var c=document.getElementById("wxChip"); if(c) c.click(); };
    sync();
    try{ new MutationObserver(sync).observe(src,{childList:true,characterData:true,subtree:true}); }catch(e){}
    if(isrc){ try{ new MutationObserver(sync).observe(isrc,{childList:true,characterData:true,subtree:true}); }catch(e){} }
    setInterval(sync,60000);
  })();

  var mini=null;
  if(COMPACT){
    mini=document.createElement("button");
    mini.type="button"; mini.className="wx-mini";
    mini.innerHTML='<span class="wx-i"></span><span class="wx-t"></span><span class="wx-b" hidden></span>';
    COMPACT.insertBefore(mini, document.getElementById("hdrCompactSearch")||null);
  }
  var sheet=document.createElement("div");
  sheet.id="wxSheet"; sheet.setAttribute("role","dialog");
  document.body.appendChild(sheet);
  var picking=false;

  function clock(ts){
    try{ return new Intl.DateTimeFormat(window.__isEn()?"en-GB":"ar-EG",{timeZone:(st.data&&st.data.tz)||undefined,hour:"2-digit",minute:"2-digit",hour12:true}).format(new Date(ts)); }
    catch(e){ return new Date(ts).toTimeString().slice(0,5); }
  }
  function headline(t){ var i=t.lastIndexOf(" - "); return i>10?t.slice(0,i).trim():t; }

  function render(){
    var c=city(); if(!c) return;
    var d=(st.data&&st.data.cityKey===c.city)?st.data:null;
    if(!d || (Date.now()-d.at)>KEEP){ chip.hidden=true; if(mini) mini.hidden=true; return; }
    chip.hidden=false; if(mini) mini.hidden=false;
    var w0=wmo(d.cur?d.cur.weather_code:0);
    var temp=num(d.cur&&d.cur.temperature_2m!=null?d.cur.temperature_2m:0)+"°";
    var na=newsAlert(), fa=fcAlerts();
    var old=(st.stale||(Date.now()-d.at)>TTL);
    chip.querySelector(".wx-i").textContent=w0[2];
    chip.querySelector(".wx-t").textContent=temp;
    chip.style.opacity=old?".72":"";
    chip.setAttribute("aria-label",T("الطقس في ","Weather in ")+cityName(c)+" — "+temp+" "+(window.__isEn()?w0[1]:w0[0])+(na?" — "+T("فيه تنبيه من الأخبار","news alert"):""));
    var b=chip.querySelector(".wx-b"); b.hidden=!(na||fa.length); b.className="wx-b"+(na?"":" fc");
    if(mini){
      mini.querySelector(".wx-i").textContent=w0[2];
      mini.querySelector(".wx-t").textContent=temp;
      mini.style.opacity=old?".72":"";
      var mb=mini.querySelector(".wx-b"); mb.hidden=!(na||fa.length); mb.className="wx-b"+(na?"":" fc");
    }
    if(sheet.classList.contains("open")&&!picking) renderSheet();
  }

  function renderSheet(){
    var c=city(); if(!c) return;
    var d=(st.data&&st.data.cityKey===c.city)?st.data:null;
    sheet.innerHTML="";
    var h=el("div","wx-h");
    h.appendChild(el("span","wx-city",cityName(c)));
    var chg=el("button","wx-chg",T("تغيير المدينة","Change city")); chg.type="button";
    chg.onclick=function(ev){ ev.stopPropagation(); openPick(); };
    var x=el("button","wx-x","✕"); x.type="button"; x.setAttribute("aria-label",T("إغلاق","Close"));
    x.onclick=function(ev){ ev.stopPropagation(); closeSheet(); };
    h.appendChild(chg); h.appendChild(x); sheet.appendChild(h);
    if(!d){ sheet.appendChild(el("div","wx-line",T("الطقس مش متاح دلوقتي.","Weather is unavailable right now."))); return; }

    var cur=d.cur||{}, w0=wmo(cur.weather_code);
    var now=el("div","wx-now");
    now.appendChild(el("span","wx-emo",w0[2]));
    now.appendChild(el("span","wx-big",num(cur.temperature_2m||0)+"°"));
    var col=el("div");
    col.appendChild(el("div","wx-cond",T("دلوقتي · ","Now · ")+(window.__isEn()?w0[1]:w0[0])));
    col.appendChild(el("div","wx-sub",T("رياح ","Wind ")+num(cur.wind_speed_10m||0)+T(" كم/س"," km/h")+" · "+T("رطوبة ","Humidity ")+num(cur.relative_humidity_2m||0)+"%"));
    now.appendChild(col); sheet.appendChild(now);

    var D=d.daily, code0=D.weather_code[0], c0=wmo(code0), prob=D.precipitation_probability_max[0]||0;
    var line=el("div","wx-line");
    line.appendChild(el("b",null,T("متوقع النهاردة: ","Today: ")));
    line.appendChild(document.createTextNode((window.__isEn()?c0[1]:c0[0])+" · "+T("العظمى ","High ")+num(D.temperature_2m_max[0])+"° "+T("والصغرى ","/ low ")+num(D.temperature_2m_min[0])+"° · "+T("الرياح ","wind ")+num(D.wind_speed_10m_max[0])+T(" كم/س"," km/h")+(prob>=20?" · "+T("احتمال مطر ","rain ")+num(prob)+"%":"")));
    sheet.appendChild(line);

    var na=newsAlert(), fa=fcAlerts(), sec;
    if(na){
      sec=el("div","wx-sec");
      sec.appendChild(el("div","wx-tag news",T("تنبيه من الأخبار","From the news")));
      /* اللينك اتشال: روابط Google News بتفتح صفحة فاضية من غير الخبر — بنسيب المصدر والتاريخ بس */
      sec.appendChild(el("div","wx-news-t",headline(na.t)));
      sec.appendChild(el("div","wx-news-m",na.src+" · "+fmtWhen(na.ts)));
      sec.appendChild(el("div","wx-note",T("الخبر منقول من المصدر بالاسم والتاريخ (لينك الخبر مش موثوق فمش معروض).","From the source, with its name and date (the article link is unreliable, so it is not shown).")));
      sheet.appendChild(sec);
    } else if(fa.length){
      sec=el("div","wx-sec");
      sec.appendChild(el("div","wx-tag fc",T("تنبيه من التوقع","Forecast notice")));
      fa.slice(0,3).forEach(function(al){
        var row=el("div","wx-al"+(al.sev?" sev":""));
        row.appendChild(el("span","wx-d",dayLabel(al.i,al.iso)));
        row.appendChild(el("span","wx-t2",alText(al)));
        sec.appendChild(row);
      });
      sec.appendChild(el("div","wx-note",T("محسوب من التوقع بعتبات ثابتة في الموقع (مطر "+num(TH.rain)+" مم · رياح "+num(TH.wind)+" كم/س · حرارة "+num(TH.heat)+"° · تراب "+num(TH.dust)+") — مش تحذير رسمي.","Computed from the forecast with fixed thresholds — not an official warning.")));
      sheet.appendChild(sec);
    }

    var days=el("div","wx-days");
    for(var i=1;i<Math.min(D.time.length,DAYS);i++){
      var dd=el("div","wx-day");
      dd.appendChild(el("span","n",dayLabel(i,D.time[i])));
      dd.appendChild(el("span","i",wmo(D.weather_code[i])[2]));
      dd.appendChild(el("span","t",num(D.temperature_2m_max[i])+"° / "+num(D.temperature_2m_min[i])+"°"));
      days.appendChild(dd);
    }
    sheet.appendChild(days);

    var foot=el("div","wx-foot");
    foot.appendChild(el("span",null,(st.stale||(Date.now()-d.at)>TTL)?T("آخر قراءة محفوظة "+clock(d.at),"Saved reading "+clock(d.at)):T("آخر تحديث "+clock(d.at),"Updated "+clock(d.at))));
    foot.appendChild(el("span",null,st.newsFail&&!st.news.length?T("فحص الأخبار متعطل دلوقتي","News check unavailable"):"Open-Meteo"));
    sheet.appendChild(foot);
  }

  function openPick(){
    picking=true; sheet.innerHTML="";
    var h=el("div","wx-h");
    h.appendChild(el("span","wx-city",T("اختار المدينة","Choose city")));
    var x=el("button","wx-x","✕"); x.type="button"; x.setAttribute("aria-label",T("إغلاق","Close"));
    x.onclick=function(ev){ ev.stopPropagation(); closeSheet(); };
    h.appendChild(x);
    var wrap=el("div","wx-pick");
    var inp=document.createElement("input"); inp.type="search"; inp.placeholder=T("دوّر على مدينة…","Search a city…");
    var list=el("div","wx-list");
    function fill(){
      list.innerHTML="";
      var q=(inp.value||"").trim().toLowerCase(), cur=cityIdx();
      cities().forEach(function(c,i){
        var nm=cityName(c);
        if(q && nm.toLowerCase().indexOf(q)<0 && c.en.toLowerCase().indexOf(q)<0) return;
        var bt=el("button",null,nm); bt.type="button";
        if(i===cur) bt.setAttribute("aria-current","true");
        bt.onclick=function(ev){ ev.stopPropagation(); pick(i); };
        list.appendChild(bt);
      });
    }
    inp.addEventListener("input",fill);
    wrap.appendChild(inp); wrap.appendChild(list);
    sheet.appendChild(h); sheet.appendChild(wrap);
    fill(); place();
    setTimeout(function(){ try{ inp.focus(); }catch(e){} },60);
  }
  function pick(i){
    picking=false;
    set("aq_city",String(i)); set("aq_city_manual","1");
    try{ window.dispatchEvent(new CustomEvent("aq-city")); }catch(e){}
  }

  function place(){
    var r=(chip.offsetWidth?chip:mini).getBoundingClientRect();
    var W=Math.min(340,window.innerWidth-16);
    sheet.style.width=W+"px";
    var top=r.bottom+8;
    if(PB){ var pr=PB.getBoundingClientRect(); if(pr.bottom>0&&pr.bottom<window.innerHeight*0.6) top=Math.max(top,pr.bottom+8); }
    var maxH=Math.max(220,window.innerHeight-top-12);
    sheet.style.maxHeight=maxH+"px";
    sheet.style.top=Math.round(top)+"px";
    sheet.style.left=Math.round(Math.min(Math.max(8,r.left+r.width/2-W/2),window.innerWidth-W-8))+"px";
  }
  function openSheet(){ renderSheet(); sheet.classList.add("open"); chip.setAttribute("aria-expanded","true"); place(); }
  function closeSheet(){ picking=false; sheet.classList.remove("open"); chip.setAttribute("aria-expanded","false"); }
  function toggle(){ if(sheet.classList.contains("open")) closeSheet(); else openSheet(); }

  chip.onclick=function(ev){ ev.stopPropagation();
    /* لو الطقس اتفتح من جوه شيت الأدوات: اقفل الشيت الأول عشان البانل مايتغطّاش */
    var ap=document.getElementById("appsSheet");
    if(ap && !ap.hidden){ ap.hidden=true; var ab=document.getElementById("hdrApps"); if(ab) ab.setAttribute("aria-expanded","false"); }
    toggle(); };
  if(mini) mini.onclick=function(ev){ ev.stopPropagation(); toggle(); };
  document.addEventListener("click",function(ev){
    if(sheet.classList.contains("open") && !sheet.contains(ev.target) && !chip.contains(ev.target) && (!mini||!mini.contains(ev.target))) closeSheet();
  });
  document.addEventListener("keydown",function(ev){ if(ev.key==="Escape") closeSheet(); });
  window.addEventListener("resize",function(){ if(sheet.classList.contains("open")) place(); });
  window.addEventListener("aq-lang",function(){ render(); if(sheet.classList.contains("open")&&!picking) renderSheet(); });
  window.addEventListener("aq-city",function(){ picking=false; renderSheet(); loadWx(true); });

  /* ===== البداية ===== */
  var tries=0;
  function boot(){
    if(!cities().length){ if(tries++<25) return setTimeout(boot,120); return; }
    render(); loadWx(false); loadNews(false);
    setInterval(function(){ if(document.hidden) return; loadWx(false); loadNews(false); },30*60*1000);
  }
  boot();
})();

;

/* ===== أقسام تاب إسلامي: الرقية الشرعية (مشغل) — والأدعية/الأذكار حسب الحالة (خلف مفتاح لحد جدول التداخل) ===== */
(function(){
  var RQ=null, RQI=null, AUD=null, CUR="ayn";
  function norm(t){
    return String(t||"")
      .replace(/[\u064B-\u0652\u0670\u0640]/g,"")   /* تشكيل وتطويل */
      .replace(/[\u0623\u0625\u0622]/g,"\u0627")     /* أ إ آ → ا */
      .replace(/\u0649/g,"\u064A")                    /* ى → ي */
      .replace(/\u0629/g,"\u0647")                    /* ة → ه */
      .replace(/\s+/g," ").trim().toLowerCase();
  }
  window.AQNORM=norm;

  function el(tag,cls,txt){ var e=document.createElement(tag); if(cls) e.className=cls; if(txt!=null) e.textContent=txt; return e; }
  function box(id){ return document.getElementById(id); }

  function stopAudio(){ try{ if(AUD){ AUD.pause(); AUD.currentTime=0; } }catch(e){} }
  window.__rqStop=stopAudio;

  function play(file,label){
    stopAudio();
    if(!AUD){ AUD=document.createElement("audio"); AUD.setAttribute("playsinline",""); document.body.appendChild(AUD); }
    AUD.src=file;
    if(window.AQ_AUDIO_STOP_ALL) window.AQ_AUDIO_STOP_ALL(AUD);
    var pr = AUD.play();
    if(pr&&pr.catch) pr.catch(function(){});
    var st=box("rqNow"); if(st) st.textContent="بيشتغل: "+label;
  }

  function paint(){
    var tabs=box("rqTabs"), body=box("rqBody");
    if(!tabs||!body||!RQ) return;
    tabs.innerHTML="";
    (RQ.sections||[]).forEach(function(s){
      var b=el("button","go"+(CUR===s.id?"":" alt"),s.name); b.type="button";
      b.onclick=function(){ CUR=s.id; paint(); };
      tabs.appendChild(b);
    });
    var cont=el("button","go alt","تشغيل متواصل (الملف الكامل)"); cont.type="button";
    cont.onclick=function(){ var f=(RQ.continuous_playlist||{}).audio_file||"ruqyah-full.mp3"; play(f,"الملف الكامل"); };
    tabs.appendChild(cont);
    body.innerHTML="";
    var s=(RQ.sections||[]).filter(function(x){ return x.id===CUR; })[0];
    if(!s) return;
    if(s.summary_masri){ var p=el("p","desc",s.summary_masri); body.appendChild(p); }
    if(s.audio&&s.audio.file){
      var row=el("div","acts");
      var pb=el("button","go","▶ اسمع القسم ("+(s.audio.duration_hms||"")+")"); pb.type="button";
      pb.onclick=function(){ play(s.audio.file,s.name); };
      row.appendChild(pb);
      var sb=el("button","go alt","■ وقف"); sb.type="button"; sb.onclick=stopAudio;
      row.appendChild(sb);
      body.appendChild(row);
      if(s.audio.reciter){ body.appendChild(el("div","posted","القارئ: "+s.audio.reciter)); }
    }
    if(s.how_to_masri){ body.appendChild(el("div","posted",s.how_to_masri)); }
    (s.parts||[]).forEach(function(pt){
      var c=el("div","card"); c.style.margin="8px 0";
      c.appendChild(el("div","ititle",pt.title||""));
      var tx=el("div","desc",pt.text||""); tx.setAttribute("dir","auto"); c.appendChild(tx);
      if(pt.source) c.appendChild(el("div","posted","المصدر: "+pt.source));
      body.appendChild(c);
    });
    (s.links||[]).forEach(function(l){
      var a=el("a","go alt",(l.label||l.title||"لينك")+" ↗"); a.href=l.url||l.href; a.target="_blank"; a.rel="noopener";
      var w=el("div"); w.style.margin="6px 0"; w.appendChild(a); body.appendChild(w);
    });
  }

  function loadRuqyah(){
    var host=document.getElementById("rqSection");
    if(window.RQ_SECTION && host && !host.getAttribute("data-mounted")){
      host.setAttribute("data-mounted","1");
      var t0=document.getElementById("rqTabs"), b0=document.getElementById("rqBody");
      if(t0) t0.style.display="none";
      if(b0) b0.style.display="none";
      try{ window.RQ_SECTION.mount(host); return; }catch(e){}
    }
    if(RQ){ paint(); return; }
    fetch("ruqyah.json?v="+(document.documentElement.getAttribute("data-build")||""),{cache:"no-store"})
      .then(function(r){ if(!r.ok) throw 0; return r.json(); })
      .then(function(j){ RQ=j; paint(); })
      .catch(function(){ var b=box("rqBody"); if(b) b.innerHTML='<div class="empty">مش قادرين نحمّل الرقية دلوقتي.</div>'; });
  }

  /* ===== الأدعية + أذكار حسب الحالة (بتشتغل بس لما المفتاح يتفتح) ===== */
  var DUAS=null, OCC=null, Q="", OCCSEL="all", SHOWN=40, DUP={};
  /* بحث الأدعية: تشكيل + همزات + «ال» التعريف، ومطابقة على حدود الكلمة (مش جوه «اللهم») */
  function duaNorm(s){
    return String(s||"").toLowerCase()
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g,"")
      .replace(/[\u0623\u0625\u0622]/g,"\u0627")
      .replace(/\u0649/g,"\u064A").replace(/\u0629/g,"\u0647");
  }
  function duaWords(s){
    return duaNorm(s).split(/[^\u0621-\u064Aa-z0-9]+/).filter(Boolean)
      .map(function(w){ return w.replace(/^ال(?=[\u0621-\u064A]{2})/,""); });
  }
  function paintDuas(){
    var body=box("duaBody"); if(!body||!DUAS) return;
    body.innerHTML="";
    var qw=duaWords(Q);
    var list=DUAS.filter(function(x){
      if(OCCSEL!=="all" && (x.occasions||[]).indexOf(OCCSEL)<0) return false;
      if(!qw.length) return true;
      var hay=duaWords((x.text||"")+" "+(x.title||"")+" "+((x.search_terms||[]).join(" ")));
      for(var i=0;i<qw.length;i++){
        var w=qw[i], hit=false;
        for(var j=0;j<hay.length;j++){
          if(hay[j]===w){ hit=true; break; }
          /* حرفين: من بداية الكلمة بس. ٣ حروف أو أكتر: في أي مكان جوه الكلمة. */
          if(w.length>=3 ? hay[j].indexOf(w)>=0 : hay[j].indexOf(w)===0){ hit=true; break; }
        }
        if(!hit) return false;
      }
      return true;
    });
    var visReal=0, visDup=0;
    list.forEach(function(x){ if(DUP[DUAS.indexOf(x)]) visDup++; else visReal++; });
    var meta=box("duaMeta");
    var ar2=function(v){ return String(v).replace(/[0-9]/g,function(d){ return "٠١٢٣٤٥٦٧٨٩"[+d]; }); };
    var fixName=window.fixName||function(v){ return String(v==null?"":v).replace(/_+/g," ").replace(/\s+/g," ").trim(); };
    if(meta) meta.textContent=ar2(list.length)+" دعاء"+(visDup?" · و"+ar2(visDup)+" منهم في «أذكار»":"");
    var mergedCount=0, fullCount=0;
    list.forEach(function(x){ var i=DUAS.indexOf(x); if(DUP[i]) mergedCount++; else fullCount++; });
    window.AQ_DUAS_STATS={visible:list.length,total:DUAS.length,merged:mergedCount,full:fullCount};
    list.slice(0,SHOWN).forEach(function(x){
      var idx=DUAS.indexOf(x), m=DUP[idx];
      var mcard=null;
      if(m){
        /* الدعاء الموجود في «أذكار» بيتعرض كامل هنا كمان + شارة ووصلة — مش سطر فاضي */
        mcard=el("div","card"); mcard.style.margin="8px 0";
        var badge=el("div","posted","موجود كذلك في «أذكار»");
        badge.style.cssText="color:var(--brand);font-weight:900";
        mcard.appendChild(badge);
        var _dt1=duaTitle(x);
        mcard.appendChild(el("div","ititle",_dt1));
        if(!duaSameTitle(_dt1,x)){ var mt2=el("div","desc",x.text||""); mt2.setAttribute("dir","auto"); mcard.appendChild(mt2); }
        if(x.chapter && String(x.chapter).trim() && !duaSameTitle(_dt1,{text:x.chapter})) mcard.appendChild(el("div","posted","الباب: "+x.chapter));
        if(x.source) mcard.appendChild(el("div","posted","المصدر: "+x.source));
        var gb=el("button","go alt duaGo","افتح في الأذكار"); gb.type="button";
        var _aw=el("span","arw","\u2197"); _aw.setAttribute("aria-hidden","true"); gb.appendChild(_aw);
        gb.onclick=function(){
          try{
            if(window.AQ_ADH_FIND && window.AQ_ADH_FIND(x.text)) return;
            if(window.AQ_ADH_OPEN) window.AQ_ADH_OPEN();
          }catch(e){}
        };
        mcard.appendChild(gb); body.appendChild(mcard); return;
      }
      var c=el("div","card"); c.style.margin="8px 0";
      var _dt2=duaTitle(x);
      c.appendChild(el("div","ititle",_dt2));
      var t=el("div","desc",x.text||"");
      if(!duaSameTitle(_dt2,x)){ t.setAttribute("dir","auto"); c.appendChild(t); } else { t=el("div","posted",""); }
      if(x.chapter && String(x.chapter).trim() && !duaSameTitle(_dt2,{text:x.chapter})) c.appendChild(el("div","posted","الباب: "+x.chapter));
      var clamped=(x.text||"").length>120;
      if(x.source) c.appendChild(el("div","posted","المصدر: "+x.source));
      if(x.takhrij) c.appendChild(el("div","posted","التخريج — "+String(x.takhrij||"").replace(/^\s*الآيات\s*:\s*/,"الآيات — ")));
      if(x.virtue_masri) c.appendChild(el("div","posted","الفضل: "+x.virtue_masri));   /* بس لو موجود */
      if(x.meaning_masri){ var mm=el("div","posted","بالمصري: "+x.meaning_masri); c.appendChild(mm); }
      body.appendChild(c);
      if(clamped && t.scrollHeight>t.clientHeight+2){
        var more=el("button","go alt","اقرا الباقي"); more.type="button";
        more.onclick=function(){ var op=t.classList.toggle("open"); more.textContent=op?"اقفل":"اقرا الباقي"; };
        c.appendChild(more);
      }
    });
    if(list.length>SHOWN){
      var mb=el("button","go","زوّد ٤٠ ("+(list.length-SHOWN)+" فاضل)"); mb.type="button";
      mb.onclick=function(){ SHOWN+=40; paintDuas(); };
      body.appendChild(mb);
    }
  }
  /* عنوان الكارت: بعض العناوين جاية من المصدر مقطوعة بـ«…» — نبنيه من نص الدعاء وقت الرسم */
  function duaTitle(x){
    var strip=function(v){ return String(v||"").replace(/[\u064B-\u0652\u0670\u06D6-\u06ED\u0640]/g,""); };
    var t=String(x.title||"").trim();
    var full=String(x.text||"").trim();
    if(t && t.indexOf("\u2026")<0) return fixName(t);
    if(!full) return fixName(t);
    /* نص قصير: العنوان = الباب، والنص نفسه بيتعرض تحته — بدل تكرار النص مرتين */
    if(strip(full).length<=90) return fixName(full);
    var words=full.split(/\s+/), acc="", i;
    for(i=0;i<words.length;i++){
      var nxt=(acc?acc+" ":"")+words[i];
      if(strip(nxt).length>70) break;
      acc=nxt;
    }
    if(!acc) acc=words[0]||full;
    acc=acc.replace(/[\u060C,\u061B;:.\s]+$/,"");
    return fixName(acc+"\u2026");
  }
  window.__duaTitle=duaTitle;
  function duaSameTitle(t,x){
    var n=function(v){ return String(v||"").replace(/\s+/g," ").replace(/[\u064B-\u0652\u0670]/g,"").trim(); };
    return n(t)===n(x.text||"");
  }
  function loadDuas(cb){
    if(DUAS){ cb&&cb(); return; }
    Promise.all([
      fetch("duas.json",{cache:"no-store"}).then(function(r){ return r.json(); }),
      fetch("occasions.json",{cache:"no-store"}).then(function(r){ return r.json(); }).catch(function(){ return null; }),
      fetch("duas-overlap.json",{cache:"no-store"}).then(function(r){ return r.json(); }).catch(function(){ return null; })
    ]).then(function(a){
      DUAS=a[0]||[]; OCC=a[1];
      var ov=a[2]||[]; var MERGE={"same":1,"extra_in_duas":1,"spelling_or_period":1,"extra_in_adhkar":1};
      DUP={};
      ov.forEach(function(r){
        var f=String(r.flag||"");
        var mt=String(r.match||"");
        var merge=(mt==="exact"||mt==="strong") && f!=="different";   /* match لازم exact/strong، ومش different */
        if(merge) DUP[r.duas_index]=r;
      });
      var chips=box("occChips");
      if(chips&&OCC&&OCC.occasions){
        chips.innerHTML="";
        var all=el("button","chip active","الكل"); all.type="button";
        all.onclick=function(){ OCCSEL="all"; SHOWN=40; [].forEach.call(chips.children,function(c){c.classList.remove("active");}); all.classList.add("active"); paintDuas(); };
        chips.appendChild(all);
        OCC.occasions.forEach(function(o){
          var _nm=o.name||o.title||o.id;
          var _has=(DUAS||[]).some(function(x){ return (x.occasions||[]).indexOf(_nm)>=0; });
          if(!_has) return;   /* باب فاضي في البيانات: ميتعرضش كفلتر */
          var b=el("button","chip",_nm); b.type="button";
          b.onclick=function(){ OCCSEL=(o.name||o.title||o.id); SHOWN=40; [].forEach.call(chips.children,function(c){c.classList.remove("active");}); b.classList.add("active"); paintDuas(); };
          chips.appendChild(b);
        });
      }
      cb&&cb(); paintDuas();
    }).catch(function(){});
  }
  window.AQ_DUAS_LOAD=loadDuas;
  window.AQ_DUAS_PAINT=paintDuas;
  window.AQ_DUAS_SETQ=function(v){ Q=v; SHOWN=40; paintDuas(); };

  /* ربط الأزرار اللي في ISL_SECTIONS */
  /* قسم واحد ظاهر بس: أي ضغطة تقفل باقي الحاويات (كانت بتفضل مفتوحة فبيبان القسم القديم) */
  /* زر رجوع ثابت في أول كل قسم فرعي — لازم يرجّع للأقسام مهما كان القسم اللي فتحته */
  function ensureBack(m){
    if(!m || m.querySelector(":scope > .islback")) return;
    var b=document.createElement("button");
    b.className="go islback"; b.type="button"; b.textContent="↩ رجوع للأقسام";
    b.style.cssText="min-height:44px;width:100%;margin:0 0 10px;border:0;border-radius:14px;background:#0f766e;color:#fff;font-family:inherit;font-weight:900;font-size:14px;cursor:pointer";
    b.onclick=function(){ backToTree(); };
    m.insertBefore(b, m.firstChild);
  }
  function backToTree(){
    var ms=document.getElementById("islSecMounts");
    if(ms) Array.prototype.forEach.call(ms.children,function(m){ m.hidden=true; });
    var sec=document.getElementById("islSections"); if(sec) sec.hidden=false;
    window.__islSel=null;
    try{ var row=document.getElementById("islSectionsRow");
      if(row) Array.prototype.forEach.call(row.querySelectorAll("button"),function(b){ b.classList.remove("on"); }); }catch(e){}
    try{ var p=document.getElementById("panel-islamic");
      if(p && p.getBoundingClientRect().height>0) p.scrollIntoView({block:"start"}); }catch(e){}
  }
  window.AQ_ISL_BACK=backToTree;
  function showOnly(k){
    var ms=document.getElementById("islSecMounts"); if(!ms) return;
    Array.prototype.forEach.call(ms.children,function(m){
      m.hidden = (m.id !== "islSec-"+k);
      if(!m.hidden) ensureBack(m);
    });
  }
  window.AQ_ISL_SHOW_ONLY=showOnly;
  function wire(){
    var S=window.ISL_SECTIONS||[];
    S.forEach(function(x){
      if(x.k==="ruqya"){ x.ready=true; x.go=function(){ var m=box("islSec-ruqya"); if(m){ m.hidden=false; ensureBack(m); loadRuqyah(); m.scrollIntoView({block:"start"}); } }; }
      if(x.k==="doaa"){ x.ready=true; x.go=function(){ var m=box("islSec-doaa"); if(m){ m.hidden=false; ensureBack(m); loadDuas(); m.scrollIntoView({block:"start"}); } }; }
    });
    var row=box("islSectionsRow");
    if(row){ row.innerHTML=""; S.forEach(function(x){
      var b=el("button","go"+(x.ready?"":" alt"),x.label+(x.ready?"":" — قريبًا")); b.type="button";
      b.setAttribute("data-isl",x.k);
      if(!x.ready){ b.disabled=true; b.style.opacity=".55"; } else b.onclick=function(){ showOnly(x.k); selectIsl(x.k); if(x.go) x.go(); var _qp=document.getElementById("panel-quran"); var _v=_qp&&getComputedStyle(_qp).display!=="none"&&_qp.getBoundingClientRect().height>0; if(x.k==="quran"&&!_v){ var _t=document.querySelector('[data-tab="quran"]'); if(_t) _t.click(); } };
      row.appendChild(b);
    }); selectIsl(window.__islSel||"quran"); }
  }
  function selectIsl(k){
    window.__islSel=k;
    /* الإخفاء بتاع قايمة السور القديمة للقرآن بس — أي اختيار تاني بترجّع الفلاتر والشيبس والجسم */
    try{
      if(k!=="quran"){
        ["islChips","islMeta","islBody"].forEach(function(id){ var n=document.getElementById(id); if(n) n.style.display=""; });
        var _p=document.getElementById("panel-islamic");
        var _f=_p&&_p.querySelector(".filters");
        if(_f) _f.style.display="";
      }
    }catch(e){}
    var row=document.getElementById("islSectionsRow");
    if(row) Array.prototype.forEach.call(row.querySelectorAll("button"),function(e){ e.classList.toggle("on", e.getAttribute("data-isl")===k); });
    if(window.AQ_ISL_SHOW) window.AQ_ISL_SHOW(k);
  }
  window.AQ_ISL_SELECT=selectIsl;
  function bindQ(){ var q=box("duaQ"); if(q&&!q._w){ q._w=1; q.addEventListener("input",function(){ window.AQ_DUAS_SETQ(this.value); }); } }
  var _w0=wire; wire=function(){ _w0(); bindQ(); };
  window.AQ_ISL_WIRE=wire;
  /* ترتيب قسم إسلامي: الأقسام ← التعريف ← محتوى القسم ← الأذان ← سلسلة زاد */
  function orderPanel(){
    var p=document.getElementById("panel-islamic"); if(!p) return;
    try{
      var vis = getComputedStyle(p).display!=="none" && p.getBoundingClientRect().height>0;
      /* إعادة الدخول للقسم = نرجع لشجرة الأقسام، مش نلاقي القسم اللي كان مفتوح */
      if(vis && !window.__islWasVis){ backToTree(); }
      window.__islWasVis = vis;
      document.body.classList.toggle("aq-isl-open", vis);
      var qp=document.getElementById("panel-quran");
      var qvis = !!qp && getComputedStyle(qp).display!=="none" && qp.getBoundingClientRect().height>0;
      document.body.classList.toggle("aq-quran-open", qvis);
    }catch(e){}
    var sec=document.getElementById("islSections");
    var zad=document.getElementById("zadBlock");
    var chips=document.getElementById("islChips");
    var meta=document.getElementById("islMeta");
    var body=document.getElementById("islBody");
    var qr=document.getElementById("quranReader");
    var mounts=document.getElementById("islSecMounts");
    var filters=p.querySelector(":scope > .filters");
    var adwrap=document.getElementById("adWrap");
    if(!sec||!zad) return;
    var content=document.getElementById("islContent");
    if(!content){ content=document.createElement("div"); content.id="islContent"; }
    /* قارئ القرآن مش بيتنقل جوه «إسلامي» — مكانه تاب «القرآن» */
    [filters,chips,meta,body,mounts,adwrap].forEach(function(n){ if(n && n.parentElement!==content) content.appendChild(n); });
    /* القرآن في القسم = القارئ بـ٤ تبويبات (مسموع/مقروء/تحفيظ/خطط) — قايمة السور القديمة بتتشال من الشوف */
    if(qr && !document.getElementById("panel-quran") && (window.__islSel||"quran")==="quran"){
      if(content.firstChild!==qr) content.insertBefore(qr, content.firstChild);
      var oldF=filters||content.querySelector(":scope > .filters");
      [oldF,chips,meta,body].forEach(function(n){ if(n) n.style.display="none"; });
      if(window.AQ_ISL_SHOW) window.AQ_ISL_SHOW(window.__islSel||"quran");
    }
    var zm=document.getElementById("islSec-zad");
    if(zm && zad.parentElement!==zm) zm.appendChild(zad);
    var am=document.getElementById("islSec-adhkar");
    if(am && adwrap && adwrap.parentElement!==am) am.appendChild(adwrap);
    [sec,content].forEach(function(n){ if(n) p.appendChild(n); });
  }
  /* الترتيب الجديد مقفول لحد ما محتوى القرآن (٤ تبويبات) يوصل — يتفتح بـ window.AQ_ISL_ORDER_ON */
  /* الترتيب بيتشغّل عند فتح البانل وعند تغيير الاختيار بس — مش كل ٥٠٠ms لـ٢٠ ثانية */
  function islOrderOnce(){ try{ orderPanel(); }catch(e){} }
  window.AQ_ISL_ORDER_ONCE=islOrderOnce;
  (function(){
    var p=document.getElementById("panel-islamic");
    if(p && window.MutationObserver){
      try{
        var _lastVis=false;
        new MutationObserver(function(){
          var vis=getComputedStyle(p).display!=="none" && p.getBoundingClientRect().height>0;
          if(vis && !_lastVis) islOrderOnce();
          _lastVis=vis;
        }).observe(p,{attributes:true,attributeFilter:["style","class"]});
      }catch(e){}
    }
    document.addEventListener("click",function(e){
      var t=e.target;
      while(t && t!==document){
        if(t.id==="islSectionsRow" || t.id==="islChips"){ setTimeout(islOrderOnce,80); break; }
        t=t.parentElement;
      }
    },true);
    setTimeout(islOrderOnce,400);
    setTimeout(islOrderOnce,1600);
  })();
  window.AQ_ISL_ORDER=orderPanel;
  function safeWire(){ try{ wire(); }catch(e){ try{ console.warn("isl wire",e&&e.message); }catch(_){} } }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",safeWire); else safeWire();
  setTimeout(safeWire,400); setTimeout(safeWire,1500);
})();

;

/* ارتفاع الشريط الثابت كمتغير CSS — عشان مفيش حاجة تتدفن تحته */
(function(){
  function setB(){ try{ var b=document.getElementById("bottombar"); var h=b?Math.round(b.getBoundingClientRect().height):72; document.documentElement.style.setProperty("--bbh",(h||72)+"px"); }catch(e){} }
  function setH(){ try{ var h=document.querySelector("header.top"); var v=h?Math.round(h.getBoundingClientRect().height):52; document.documentElement.style.setProperty("--hdrh",(v||52)+"px"); }catch(e){} }
  function setAll(){ setB(); setH(); }
  setAll(); window.addEventListener("resize",setAll); window.addEventListener("orientationchange",setAll);
  setTimeout(setAll,600); setTimeout(setAll,1800); setTimeout(setAll,4000);
  /* تثبيت شريط الصلاة (وفيه الأذان والإذاعة) تحت الهيدر بعد السكرول — fixed مش sticky */
  var pinned=false, spacer=null;
  function pin(){
    var pb=document.getElementById("prayerBar"); if(!pb) return;
    var hd=document.querySelector("header.top"); var h=hd?Math.round(hd.getBoundingClientRect().height):52;
    var need=window.scrollY>h+4;
    if(need&&!pinned){
      var bh=pb.getBoundingClientRect().height;
      spacer=document.createElement("div"); spacer.id="pbSpacer"; spacer.style.height=bh+"px";
      pb.parentNode.insertBefore(spacer, pb);
      pb.style.position="fixed"; pb.style.top=h+"px"; pb.style.left="0"; pb.style.right="0"; pb.style.zIndex="129";
      pb.style.background="var(--bg)"; pb.style.borderBottom="1px solid var(--line)";
      pinned=true;
    } else if(need&&pinned){ pb.style.top=h+"px"; }
    else if(!need&&pinned){
      pb.style.position=""; pb.style.top=""; pb.style.left=""; pb.style.right=""; pb.style.zIndex=""; pb.style.background=""; pb.style.borderBottom="";
      if(spacer&&spacer.parentNode) spacer.parentNode.removeChild(spacer);
      spacer=null; pinned=false;
    }
  }
  window.addEventListener("scroll",function(){ try{ pin(); }catch(e){} },{passive:true});
  setTimeout(pin,900); setTimeout(pin,2200);
  setTimeout(setB,600); setTimeout(setB,1800); setTimeout(setB,4000);
})();

;

/* زرار «فيه نسخة جديدة» — بيقارن version.json بالبيلد اللي في الصفحة */
(function(){
  function cur(){ var e=document.getElementById('build'); var t=e?e.textContent.trim():''; var m=t.match(/(\d{4}-\d{2}-\d{2}-\d{4}-[0-9a-f]{6})/); return m?m[1]:''; }
  function show(nid){
    if(document.getElementById('aqUpd')) return;
    try{ if(localStorage.getItem('aqUpdHide')===nid) return; }catch(e){}
    var wrap=document.createElement('div'); wrap.id='aqUpdWrap';
    wrap.style.cssText='position:fixed;inset-inline:12px;bottom:76px;z-index:400;display:flex;gap:8px;align-items:stretch';
    var b=document.createElement('button'); b.id='aqUpd'; b.type='button';
    b.style.flex='1 1 auto';
    b.textContent='فيه نسخة جديدة — حدّث';
    b.style.cssText='position:static;flex:1 1 auto;min-height:44px;border:0;border-radius:14px;background:#0f766e;color:#fff;font-family:inherit;font-weight:900;font-size:14px;box-shadow:0 12px 28px -14px rgba(8,38,36,.65);cursor:pointer';
    b.onclick=function(){ location.href=location.pathname+'?v='+encodeURIComponent(nid)+location.hash; };
    var x=document.createElement('button'); x.type='button'; x.setAttribute('aria-label','اقفل');
    x.textContent='✕';
    x.style.cssText='flex:0 0 44px;min-height:44px;border:0;border-radius:14px;background:#0f766e;color:#fff;font-size:16px;font-weight:900';
    x.onclick=function(){ try{ localStorage.setItem('aqUpdHide',nid); }catch(e){} wrap.remove(); try{ document.body.style.paddingBottom=''; }catch(e){} };
    wrap.appendChild(b); wrap.appendChild(x);
    document.body.appendChild(wrap);
    try{ document.body.style.paddingBottom='128px'; }catch(e){}
    setTimeout(function(){ try{ wrap.remove(); document.body.style.paddingBottom=''; }catch(e){} }, 60000);
  }
  function check(){
    fetch('version.json?cb='+Date.now(),{cache:'no-store'}).then(function(r){ return r.json(); }).then(function(d){
      var c=cur();
      if(d&&d.build_id&&c&&d.build_id!==c){
        /* مفيش إعادة تحميل ذاتية — المستخدم مش لازم يخسر مكانه.
           التحديث بيظهر كإشعار، وبينفّذ بس لما يدوس عليه. */
        show(d.build_id);
      }
    }).catch(function(){});
  }
  setTimeout(check,1200); setInterval(check,120000);
  document.addEventListener('visibilitychange',function(){ if(!document.hidden) check(); });
})();

;

/* عنصر صوت واحد للموقع: أي تشغيل جديد بيوقف اللي قبله (قرآن/رقية/أذان/إذاعة/أذكار) */
/* الأزرار العائمة تختفي طول ما قسم إسلامي ظاهر (orderPanel مكانش بيشتغل على تايمر) */
(function(){
  function sync(){
    try{
      var p=document.getElementById('panel-islamic'); if(!p) return;
      var vis=getComputedStyle(p).display!=='none' && p.getBoundingClientRect().height>0;
      document.body.classList.toggle('aq-isl-open', vis);
      var qp=document.getElementById('panel-quran');
      var qvis=!!qp && getComputedStyle(qp).display!=='none' && qp.getBoundingClientRect().height>0;
      document.body.classList.toggle('aq-quran-open', qvis);
    }catch(e){}
  }
  setInterval(sync,500); document.addEventListener('visibilitychange',sync);
})();
window.AQ_AUDIO_STOP_ALL=function(keep){
  try{
    var els=document.querySelectorAll('audio');
    for(var i=0;i<els.length;i++){ var a=els[i]; if(a===keep) continue; try{ if(!a.paused) a.pause(); }catch(e){} }
  }catch(e){}
};

;
/* ==== ruqyah-section.js ==== */
/* ===== الرقية الشرعية: مسموع + مقروء لكل قسم =====
   يعتمد على ruqyah.json (schema 2). الاستخدام: RQ_SECTION.mount(document.getElementById("rqSection")) */
(function(){
  var DATA=null, CUR="ayn", MODE="sama", AUD=null;

  function ar(n){ return String(n).replace(/[0-9]/g,function(d){return "٠١٢٣٤٥٦٧٨٩"[d];}); }
  function hms(sec){ if(!sec&&sec!==0) return ""; var m=Math.floor(sec/60), s=Math.floor(sec%60);
    return ar(m)+":"+(s<10?"٠":"")+ar(s); }
  function el(t,c,x){ var e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e; }
  function esc(s){ return String(s==null?"":s); }

  function stop(){ try{ if(AUD){AUD.pause(); AUD.currentTime=0;} }catch(e){} try{ if(window.__aqStop) window.__aqStop(); }catch(e){} }
  function play(src,label,statusEl){
    stop();
    if(window.__aqPlayFile){
      window.__aqPlayFile(label, src, false);
      if(statusEl) statusEl.textContent="بيشتغل: "+label;
      return;
    }
    if(!AUD){ AUD=document.createElement("audio"); AUD.setAttribute("playsinline",""); AUD.preload="none"; document.body.appendChild(AUD); }
    AUD.src=src;
    if(window.AQ_AUDIO_STOP_ALL) window.AQ_AUDIO_STOP_ALL(AUD);
    var p = AUD.play(); if(p&&p.catch) p.catch(function(){ if(statusEl) statusEl.textContent="مش قادر يشغّل الملف — افتح صفحة المصدر."; });
    if(statusEl){
      statusEl.textContent="بيشتغل: "+label;
      AUD.ontimeupdate=function(){
        try{
          var sec=Math.floor(AUD.currentTime||0);
          var mm=String(Math.floor(sec/60)), ss=("0"+(sec%60)).slice(-2);
          var arf=function(t){ return t.replace(/[0-9]/g,function(d){ return "٠١٢٣٤٥٦٧٨٩"[+d]; }); };
          statusEl.textContent="بيشتغل: "+label+" · "+arf(mm+":"+ss);
        }catch(e){}
      };
    }
    AUD.onerror=function(){ if(statusEl) statusEl.textContent="الملف مش راجع من المصدر دلوقتي — افتح صفحة المصدر."; };
  }

  function recordingsByIds(ids){
    var pool=DATA.recordings||[], out=[];
    (ids||[]).forEach(function(id){ for(var i=0;i<pool.length;i++){ if(pool[i].id===id){ out.push(pool[i]); return; } } });
    return out;
  }

  function recCard(r, mount){
    var c=el("div","rq-card");
    var h=el("h4",null,r.reciter); c.appendChild(h);
    var m=el("div","rq-meta",r.title+" · "+hms(r.duration_sec)+" · "+r.format);
    c.appendChild(m);
    var row=el("div","rq-row"); row.style.marginTop="8px";
    var st=el("span","rq-meta");
    var b=el("button","rq-btn","▶ اسمع"); b.type="button";
    b.onclick=function(){ play(r.direct_url, r.reciter, st); };
    row.appendChild(b);
    var a=el("a","rq-btn alt","صفحة المصدر ↗"); a.href=r.source_page; a.target="_blank"; a.rel="noopener noreferrer";
    row.appendChild(a);
    var s=el("button","rq-btn alt","■ وقف"); s.type="button"; s.onclick=function(){ stop(); st.textContent=""; };
    row.appendChild(s);
    c.appendChild(row); c.appendChild(st);
    var v=el("div","rq-src","لينك مباشر متفحص: "+r.verified.http+" · "+r.verified.content_type+" · المدة المقاسة "+hms(r.verified.duration_measured)+
      (r.verified.transcript_checked?" · اتفرّغ وتأكد إنه رقية":"")+" · القارئ مكتوب على صفحة المصدر");
    c.appendChild(v);
    if(r.note_masri) c.appendChild(el("div","rq-note",r.note_masri));
    return c;
  }

  function paintSama(box, s){
    var sama=s.sama||{};
    if(sama.note_masri) box.appendChild(el("div","rq-note",sama.note_masri));
    if(sama.verse_audio){
      var va=sama.verse_audio, c=el("div","rq-card");
      c.appendChild(el("h4",null,"آيات القسم — "+va.reciter));
      var row=el("div","rq-row"); var st=el("span","rq-meta");
      var b=el("button","rq-btn","▶ اسمع آيات القسم ("+hms(va.duration_sec)+")"); b.type="button";
      b.onclick=function(){ play(va.file, "آيات القسم", st); }; row.appendChild(b);
      var s2=el("button","rq-btn alt","■ وقف"); s2.type="button"; s2.onclick=function(){ stop(); st.textContent=""; }; row.appendChild(s2);
      c.appendChild(row); c.appendChild(st);
      c.appendChild(el("div","rq-src","تلاوة بشرية · "+va.source+(va.verified&&va.verified.transcript_checked?" · الملف اتفرّغ واتطابق مع آيات القسم":"")));
      box.appendChild(c);
    } else if(!sama.note_masri){
      box.appendChild(el("div","rq-empty","ملف صوتي للقسم ده لسه — آياته مكتوبة كاملة في «مقروء»."));
    }
    var recs=recordingsByIds(sama.recordings);
    if(recs.length){
      var _all=(DATA.recordings||[]).length, _uniq={};
      recs.forEach(function(r){ _uniq[r.direct_url]=1; });
      box.appendChild(el("div","rq-note","تسجيلات كاملة بصوت قراء معروفين — كل لينك متفحص وبيشتغل:"));
      /* «مختلف» كانت مصطلح داخلي؛ ولما رقم القسم = رقم الموقع بنعرض الأول بس */
      var _t="تسجيلات القسم: "+ar(recs.length);
      if(_all>recs.length) _t+=" · تسجيلات مختلفة في الموقع: "+ar(_all);
      box.appendChild(el("div","rq-meta",_t));
      recs.forEach(function(r){ box.appendChild(recCard(r, box)); });
    }
    if(sama.generated_audio && sama.generated_audio.length){
      var g=el("div","rq-card");
      var gh=el("h4",null,"أدعية القسم"); gh.appendChild(el("span","rq-gen","صوت مولّد")); g.appendChild(gh);
      g.appendChild(el("div","rq-note","الأدعية دي مالهاش تسجيل بشري على النت، فاتسجلت بصوت مصري مولّد — مش قارئ، ومكتوب عليها «صوت مولّد»."));
      sama.generated_audio.forEach(function(x){
        var row=el("div","rq-row"); row.style.margin="6px 0";
        var st=el("span","rq-meta");
        var b=el("button","rq-btn","▶ "+(x.title||"")+(x.repeat>1?" (×"+ar(x.repeat)+")":""));
        b.onclick=function(){ play(x.file, x.title, st); };
        row.appendChild(b); row.appendChild(st);
        row.appendChild(el("span","rq-gen","صوت مولّد"));
        if(x.review&&x.review.transcript_letters_match_pct) row.appendChild(el("span","rq-pill","اتفرّغ: "+ar(x.review.transcript_letters_match_pct)+"٪"));
        g.appendChild(row);
      });
      box.appendChild(g);
    }
    if(sama.pending_tts && sama.pending_tts.length){
      var q=el("div","rq-card");
      var qh=el("h4",null,"أدعية القسم — مستنية توليد"); qh.appendChild(el("span","rq-gen","صوت مولّد")); q.appendChild(qh);
      q.appendChild(el("div","rq-note","الأدعية دي مالهاش تسجيل بشري على النت، وهتتسجل بصوت مصري مولّد — ومش بتنزل قبل ما تتفّرغ وتتطابق حرف بحرف مع النص."));
      sama.pending_tts.forEach(function(x){
        var row=el("div","rq-row"); row.style.margin="6px 0";
        row.appendChild(el("span","rq-meta",x.title+(x.repeat>1?" (×"+ar(x.repeat)+")":"")));
        row.appendChild(el("span","rq-pill",x.status||(x.review&&x.review.note)||"لسه"));
        q.appendChild(row);
      });
      box.appendChild(q);
    }
  }

  function paintMaqroo(box, s){
    if(s.summary_masri) box.appendChild(el("div","rq-note",s.summary_masri));
    if(s.how_to_masri && s.how_to_masri.length){
      var d=el("details","rq-how"); var sm=el("summary",null,"إزاي ترقي نفسك"); d.appendChild(sm);
      var ol=el("ol"); s.how_to_masri.forEach(function(x){ ol.appendChild(el("li",null,x)); }); d.appendChild(ol);
      d.open=true; box.appendChild(d);
    }
    var parts=(s.maqroo&&s.maqroo.parts)||[];
    parts.forEach(function(p){
      var c=el("div","rq-card");
      var hh=el("h4",null,p.title||""); c.appendChild(hh);
      var t=el("div", p.kind==="quran"?"rq-verse":"rq-dua", p.text||""); t.setAttribute("dir","rtl"); c.appendChild(t);
      if(p.kind==="quran" && p.source) c.appendChild(el("div","rq-src",p.source));
      if(p.kind==="dua" && p.takhrij){
        var tk=el("div","rq-tak",p.takhrij.book+" "+ar(p.takhrij.number)+" · "+p.takhrij.grade);
        c.appendChild(tk);
        var a=el("a","rq-meta","افتح نص الحديث على sunnah.com ↗"); a.href=p.takhrij.url; a.target="_blank"; a.rel="noopener noreferrer";
        c.appendChild(a);
      }
      if(p.repeat) c.appendChild(el("div","rq-src","بتتقال "+ar(p.repeat)+" مرات"));
      if(p.meaning_masri) c.appendChild(el("div","rq-mean","بالمصري: "+p.meaning_masri));
      if(p.note_masri) c.appendChild(el("div","rq-note",p.note_masri));
      box.appendChild(c);
    });
    if(s.maqroo && s.maqroo.closing_note_masri) box.appendChild(el("div","rq-note",s.maqroo.closing_note_masri));
  }

  function paint(mount){
    mount.innerHTML="";
    var cats=el("div","rq-cats");
    (DATA.sections||[]).forEach(function(s){
      var b=el("button","rq-cat"+(s.id===CUR?" on":""),s.name); b.type="button";
      b.onclick=function(){ CUR=s.id; paint(mount); };
      cats.appendChild(b);
    });
    mount.appendChild(cats);
    var seg=el("div","rq-seg");
    [["sama","مسموع"],["maqroo","مقروء"]].forEach(function(p){
      var b=el("button",MODE===p[0]?"on":"",p[1]); b.type="button";
      b.onclick=function(){ MODE=p[0]; paint(mount); };
      seg.appendChild(b);
    });
    mount.appendChild(seg);
    var body=el("div","rq-body");
    var s=(DATA.sections||[]).filter(function(x){ return x.id===CUR; })[0];
    if(s){ if(MODE==="sama") paintSama(body,s); else paintMaqroo(body,s); }
    mount.appendChild(body);
    var foot=el("div","rq-note","الآيات بالرسم العثماني مطابقة لمصحف تنزيل · الأحاديث بأرقامها من sunnah.com · كل لينك صوتي متفحص بتاريخ "+
      "٢٤ ديسمبر ٢٠٢٦ (HTTP ٢٠٠ + audio/mpeg). المولّد مكتوب عليه «صوت مولّد» ومش بيتنشر قبل ما يتفرّغ ويتطابق.");
    mount.appendChild(foot);
  }

  window.RQ_SECTION={
    mount:function(mountEl){
      if(!mountEl) return;
      mountEl.id=mountEl.id||"rqSection";
      if(DATA){ paint(mountEl); return; }
      fetch("ruqyah.json?v="+(document.documentElement.getAttribute("data-build")||""),{cache:"no-store"})
        .then(function(r){ if(!r.ok) throw 0; return r.json(); })
        .then(function(j){ DATA=j; paint(mountEl); })
        .catch(function(){ mountEl.innerHTML='<div class="rq-empty">مش قادرين نحمّل الرقية دلوقتي.</div>'; });
    },
    stop:stop
  };
})();

;
/* ==== js/blk-05.js ==== */

/* inlined ph.js */
/* ===== بديل مباشر لـ div.noph النصّي =====
   بدل:
     var ph=el("div","noph","مفيش صورة"); ph.style.cssText="width:100%;height:150px;..."; c.appendChild(ph);
   بقى:
     c.appendChild(phBlock({name:r.title, tab:"initiatives", h:150}));

   للشبكة الصغيرة (الملابس ٤ أعمدة): phBlock({name:t, tab:"clothes", h:120, small:true})
   نفس المقاس بالظبط — الشبكة مش هتتكسّر.
*/
(function(){
  var ICONS = {
    initiatives:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4"/><path d="M5 4h11l-2 4 2 4H5"/></svg>',
    health:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.5-7 10-7 10z"/><path d="M12 9.5v4M10 11.5h4"/></svg>',
    hajj:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 20V8l7-4 7 4v12"/><path d="M4 20h16"/><path d="M10 20v-5h4v5"/></svg>',
    news:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 9.5h6M7 13h10M7 16h7"/></svg>',
    clothes:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4 4 7l2 4 2-1v10h8V10l2 1 2-4-5-3"/><path d="M9 4a3 3 0 0 0 6 0"/></svg>',
    'default':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 15.5l4-4 4 4 3-3 5 5"/></svg>'
  };
  var LABELS = {initiatives:'مبادرة', health:'خدمة صحية', hajj:'باقة', news:'خبر', clothes:'منتج'};
  var SKIP = ['مبادرة','برنامج','مشروع','فندق','قناة','شركة','هيئة','وزارة','صندوق','جهاز','مركز','بنك','the','a','an','of'];
  function words(s){ s=String(s||'').replace(/\s+/g,' ').trim(); return s? s.split(' ') : []; }
  function startIndex(w){
    for (var i=0;i<w.length;i++){
      var t=w[i].replace(/[«»"'\(\)،,.:؛;!?]/g,'');
      if (t && SKIP.indexOf(t.toLowerCase())<0) return i;
    }
    return 0;
  }
  function shortName(s,max){
    max=max||44;
    var w=words(s);
    if (!w.length) return 'بلا صورة';
    var i=startIndex(w), out=[];
    for (var j=i;j<w.length && out.length<4;j++){
      var cand=out.concat([w[j]]).join(' ');
      if (out.length && cand.length>22) break;
      out.push(w[j]);
    }
    var t=out.join(' ');
    if (t.length>max){ t=t.slice(0,max).replace(/\s+\S*$/,''); }
    /* لو الاسم اتقطع جوّه قوس مفتوح، نرجّع لآخر كلمة كاملة قبل القوس */
    var op=(t.match(/[\(\[\{«]/g)||[]).length, cl=(t.match(/[\)\]\}»]/g)||[]).length;
    if (op>cl){ var cut=t.search(/[\(\[\{«][^\)\]\}»]*$/); if (cut>0) t=t.slice(0,cut); }
    t=t.replace(/[\s\-–—،,.:؛;]+$/,'').trim();
    if (!t) t=w[i]||w[0]||'';
    return t;
  }
  window.phBlock = function(opts){
    opts=opts||{};
    var name=opts.name||'', tab=opts.tab||'default';
    var d=document.createElement('div');
    d.className='ph-card'+(opts.small?' ph-card--sm':'');
    if (opts.h) d.style.setProperty('--ph-h', opts.h+'px');
    d.setAttribute('role','img');
    d.setAttribute('aria-label',(LABELS[tab]||'بطاقة')+(name?' — '+name:'')+' — بلا صورة');
    var mark=document.createElement('div'); mark.className='ph-card__mark';
    var txt=name? shortName(name) : '';
    if (txt){ var sp=document.createElement('span'); sp.textContent=txt; if (txt.length>16) d.classList.add('ph-card--long'); mark.appendChild(sp); }
    var badge=document.createElement('span'); badge.className='ph-card__badge';
    badge.innerHTML=(ICONS[tab]||ICONS['default'])+'<span>'+(LABELS[tab]||'بطاقة')+'</span>';
    d.appendChild(mark); d.appendChild(badge);
    return d;
  };
})();


;

/* inlined deadlinks.js */
/* deadlinks.js — بيشيل زرار اللينك من أي كارت رابطه اتفحص وطلع ميت (dead-links.json).
   الكارت بيفضل زي ما هو (عنوان/صورة/مصدر) — الزرار بس اللي بيختفي. */
(function () {
  'use strict';
  var DEAD = null, KEY = 'lq_dead_links_v1';
  function norm(u) {
    try { u = String(u || '').split('#')[0].replace(/\/+$/, ''); } catch (e) { return ''; }
    return u.toLowerCase();
  }
  function load() {
    if (DEAD) return Promise.resolve(DEAD);
    var b = window.BUILD || (document.getElementById('build') || {}).textContent || '';
    return fetch('dead-links.json?v=' + encodeURIComponent(String(b).replace('build ', '')), { cache: 'no-store' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        DEAD = {};
        ((j && j.dead) || []).forEach(function (x) { if (x && x.url) DEAD[norm(x.url)] = x.why || 'dead'; });
        return DEAD;
      })
      .catch(function () { DEAD = {}; return DEAD; });
  }
  function sweep() {
    if (!DEAD) return;
    var links = document.querySelectorAll('.card a[href]');
    for (var i = 0; i < links.length; i++) {
      var a = links[i];
      if (a.__deadChecked) continue;
      a.__deadChecked = 1;
      if (DEAD[norm(a.href)]) {
        try { a.parentNode.removeChild(a); } catch (e) { a.style.display = 'none'; }
      }
    }
  }
  function boot() {
    load().then(function () {
      sweep();
      try {
        new MutationObserver(function () { clearTimeout(window.__dlT); window.__dlT = setTimeout(sweep, 250); })
          .observe(document.body, { childList: true, subtree: true });
      } catch (e) {}
      setTimeout(sweep, 1500);
      setTimeout(sweep, 4000);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();


;

/* يحوّل أي «مفيش صورة» قديم لبلوك بديل بنفس المقاس — من غير ما نلمس الـ٩ مواضع */
(function(){
  var busy=false;
  function tabOf(el){ var p=el.closest?el.closest('[id^="panel-"]'):null; return p?p.id.replace('panel-',''):''; }
  function nameOf(card){
    try{
      var t=card.querySelector('.ititle,.ctitle,h3,h4');
      if(t&&t.textContent.trim()) return t.textContent.trim();
      var o=card.querySelector('.ostore');
      if(o&&o.textContent.trim()) return o.textContent.trim();
    }catch(e){}
    return '';
  }
  function pass(){
    if(busy||typeof window.phBlock!=="function") return;
    busy=true;
    try{
      var nodes=document.querySelectorAll('.noph');
      for(var i=0;i<nodes.length;i++){
        var el=nodes[i];
        if(el.__ph) continue;
        el.__ph=1;
        var card=el.closest?el.closest('.card'):el.parentNode;
        var h=Math.round(el.getBoundingClientRect().height)||150;
        var b=null;
        try{ b=window.phBlock({name:(('__phname' in el)?el.__phname:nameOf(card||el)), tab:tabOf(el), h:h, small:h<=150}); }catch(e){ b=null; }
        if(b&&el.parentNode){ b.setAttribute('data-ph-upgraded','1'); el.parentNode.replaceChild(b,el); }
      }
    }catch(e){}
    busy=false;
  }
  function debounce(){ clearTimeout(window.__phT); window.__phT=setTimeout(pass,220); }
  document.addEventListener('DOMContentLoaded',debounce);
  document.addEventListener('click',debounce,true);
  try{ new MutationObserver(debounce).observe(document.body,{childList:true,subtree:true}); }catch(e){}
  setTimeout(pass,1200); setTimeout(pass,3000);
})();

;
/* ==== js/blk-06.js ==== */

(function(){
  var panel=document.getElementById("panel-hadith"); if(!panel) return;
  var BASE=function(){ return (window.ASSETS_BASE||"")+"data/hadith/"; };
  var bookSel=document.getElementById("hdBook"), gradeSel=document.getElementById("hdGrade"),
      q=document.getElementById("hdQ"), body=document.getElementById("hdBody"),
      meta=document.getElementById("hdMeta"), more=document.getElementById("hdMore");
  var MAN=null, BOOK=null, ROWS=[], SHOWN=20, CURBOOK=null, PARTS=[], LP=0, LOADING=false;
  var AUDIOBASE="https://raw.githubusercontent.com/ilaaltalathum/aqar-assets/main/audio/hadith/";
  /* الصوت: محلي في ريبو الموقع الأول، ولو 404 نرجع لـaqar-assets — والنتيجة تتكاش لكل ملف */
  var __AUDCACHE={};
  function pickAudio(file, cb){
    var key=String(CURBOOK||"")+"/"+String(file||"");
    if(__AUDCACHE[key]){ cb(__AUDCACHE[key]); return; }
    var local="audio/hadith/bukhari/"+file;
    var remote=AUDIOBASE+key;
    try{
      fetch(local,{method:"HEAD",cache:"force-cache"}).then(function(r){
        var u=r&&r.ok?local:remote; __AUDCACHE[key]=u; cb(u);
      }).catch(function(){ __AUDCACHE[key]=remote; cb(remote); });
    }catch(e){ cb(remote); }
  }
  var HDV="read";
  var AUD={}, AUDIOEL=null, PLAYING=null;
  function ar(n){ return String(n).replace(/[0-9]/g,function(d){ return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }
  function esc(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
  function getJson(u){ return new Promise(function(res,rej){ var x=new XMLHttpRequest(); x.open("GET",u,true); x.responseType="json";
    x.onload=function(){ if(x.status>=200&&x.status<300&&x.response) res(x.response); else rej(new Error("http "+x.status)); };
    x.onerror=function(){ rej(new Error("network")); }; x.send(); }); }
  var GAR={sahih:"صحيح",hasan:"حسن",daif:"ضعيف",unknown:"غير محدَّد"};
  function gradeClass(g){ g=String(g||"").toLowerCase(); return GAR[g]?g:"unknown"; }
  function keep(){ var g=gradeSel.value; return function(x){
    var gr=String(x.grade||"").toLowerCase();
    if(g==="all") return true;
    if(g==="sahih+hasan") return gr==="sahih"||gr==="hasan";
    return gr==="sahih";
  }; }
  function renderListen(){
    var host=document.getElementById("hdListen"); if(!host) return;
    var nums=Object.keys(AUD).map(Number).sort(function(a,b){ return a-b; });
    if(!nums.length){ host.innerHTML='<div class="hd-card"><div class="hd-t">مفيش صوت للكتاب ده لحد دلوقتي.</div></div>'; return; }
    var byNum={};
    ROWS.forEach(function(x){ var n=Number(x.number); if(!isNaN(n)) byNum[n]=x; });
    host.innerHTML=nums.map(function(n){
      var a=AUD[n], t=byNum[n]?String(byNum[n].text_ar||""):"";
      return '<article class="hd-card"><div class="hd-t">'+(t?esc(t.slice(0,300))+(t.length>300?"…":""):("<span class=\"hd-noaudio\">حديث "+ar(n)+" — نصه في جزء لسه مش محمّل</span>"))+'</div>'
        +'<div class="hd-r"><span>حديث '+ar(n)+'</span><span>· '+ar(Math.round(a.dur||0))+' ث</span>'
        +'<button type="button" class="hd-btn" data-play="'+esc(n)+'">اسمع</button></div></article>';
    }).join("");
    Array.prototype.forEach.call(host.querySelectorAll("[data-play]"),function(b2){
      b2.onclick=function(){
        var num=b2.getAttribute("data-play"), a2=AUD[num]; if(!a2) return;
        var ttl="حديث "+ar(num)+((BOOK&&BOOK.name_ar)?(" — "+BOOK.name_ar):"");
        if(window.__recPlay) pickAudio(a2.file,function(u){ window.__recPlay(u,b2,ttl); });
      };
    });
  }
  function setHdV(v){
    HDV=v;
    var seg=document.getElementById("hdSeg");
    if(seg) Array.prototype.forEach.call(seg.querySelectorAll(".hd-seg-b"),function(b){ b.classList.toggle("on", b.getAttribute("data-hdv")===v); });
    var read=document.getElementById("hdBody"), lis=document.getElementById("hdListen"), more=document.getElementById("hdMore");
    if(read) read.hidden=(v!=="read");
    if(more) more.hidden=(v!=="read");
    if(lis) lis.hidden=(v!=="listen");
    if(v==="listen") renderListen();
  }
  /* تطبيع: البحث كان بيقارن نص المستخدم العادي بمتن متشكّل → صفر نتايج دايمًا */
  function hdNorm(v){
    return String(v==null?"":v)
      .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED]/g,"")
      .replace(/[\u0623\u0625\u0622\u0671]/g,"\u0627")
      .replace(/\u0649/g,"\u064A").replace(/\u0629/g,"\u0647").replace(/\u0624/g,"\u0648")
      .replace(/[\u200f\u200e]/g,"").replace(/\s+/g," ").trim();
  }
  function render(){
    var tq=hdNorm(q.value.trim());
    var list=ROWS.filter(keep()).filter(function(x){
      if(!tq) return true;
      var hay=hdNorm(String(x.text_ar||x.text||"")+" "+(x.narrator||x.rawi||"")+" "+(x.bab||""));
      return hay.indexOf(tq)>=0;
    });
    var tot=(BOOK&&BOOK.count)?BOOK.count:ROWS.length;
    var filtered=(gradeSel.value!=="all")||!!tq;
    meta.innerHTML='<span class="hd-tot">'+ar(filtered?list.length:tot)+' حديث'+(q.value.trim()?" بالبحث":"")+(gradeSel.value!=="all"?" · "+gradeSel.options[gradeSel.selectedIndex].text:"")+'</span>'
      +((BOOK&&BOOK.count&&!(BOOK.hasan||0)&&!(BOOK.daif||0)&&!(BOOK.unknown||0))?('<span class="hd-sub">'+(window.__isEn()?"All of this book is Sahih — no other grades":"الكتاب ده كله صحيح — مفيش تصنيفات تانية")+'</span>'):'')
      +'<span class="hd-sub">معروض '+ar(Math.min(SHOWN,list.length))+(q.value.trim()?(" · مطابق "+ar(list.length)):"")+(PARTS.length?(" · محمّل "+ar(LP)+"/"+ar(PARTS.length)+" جزء"):"")+'</span>';
    body.innerHTML=list.slice(0,SHOWN).map(function(x,i){
      var gk=gradeClass(x.grade), g=GAR[gk];
      var n=x.number||x.hadith_number||"";
      var sharh=x.sharh_ar||x.sharh||"";
      var link=(BOOK&&BOOK.grade_source_url_template&&x.number)?String(BOOK.grade_source_url_template).replace("{number}",x.number):"";
      return '<article class="hd-card"><div class="hd-t">'+esc(x.text_ar||"")+'</div>'
        +'<div class="hd-r"><span class="hd-g '+gk+'">'+esc(g)+'</span>'
        +'<span>حديث '+ar(n)+(link&&x.edition?(" · ترقيم "+esc(String(x.edition).replace(/^\s*ترقيم\s+/,""))):"")+'</span>'
        +(x.bab?('<span>'+esc(x.bab)+'</span>'):'')
        +(link?('<a class="hd-btn" href="'+esc(link)+'" target="_blank" rel="noopener noreferrer nofollow">افتح في sunnah</a>'):'')
        +(AUD[n]?('<button type="button" class="hd-btn" data-play="'+esc(n)+'">اسمع · '+ar(Math.round(AUD[n].dur||0))+' ث</button>'):'<span class="hd-noaudio">الصوت لسه مش متاح</span>')
        +'<button type="button" class="hd-btn" data-copy="'+i+'">انسخ</button>'
        +'<button type="button" class="hd-btn" data-mark="'+i+'">علّم</button></div>'
        +(sharh?('<div class="hd-sharh">'+esc(sharh)+'</div>'):'')
        +'</article>';
    }).join("")||('<div class="hd-card"><div class="hd-t">'+(q.value.trim()?"مفيش أحاديث فيها «"+esc(q.value.trim())+"» في الكتاب ده بالحكم المختار."+(LP<PARTS.length?" لسه فيه أجزاء مش محمّلة.":""):"مفيش أحاديث بالحكم ده في الكتاب ده.")+'</div>'
      +(q.value.trim()&&LP<PARTS.length?'<div style="text-align:center;margin-top:8px"><button type="button" class="hd-btn" id="hdAllBtn">بحث في كل الكتاب ('+ar(PARTS.length)+' جزء)</button></div>':"")+'</div>');
    var ba=document.getElementById("hdAllBtn"); if(ba) ba.onclick=function(){ loadAll(); };
    var moreHtml="";
    if(list.length>SHOWN) moreHtml='<button type="button" class="hd-btn" id="hdMoreBtn">شوف المزيد (+'+ar(Math.min(50,list.length-SHOWN))+')</button>';
    else if(LP<PARTS.length) moreHtml='<button type="button" class="hd-btn" id="hdPartBtn">نزّل الجزء ' + ar(LP+1) + ' من ' + ar(PARTS.length) + '</button>';
    more.innerHTML=moreHtml;
    var b=document.getElementById("hdMoreBtn"); if(b) b.onclick=function(){ SHOWN+=50; render(); };
    var bp=document.getElementById("hdPartBtn"); if(bp) bp.onclick=function(){ loadPart(); };
    /* نجيب الجزء اللي بعده في الخلفية بدري — بدل ما نستنى المستخدم يعدّي كل صفوف الجزء الحالي */
    if(LP<PARTS.length && !LOADING && SHOWN>=50){ setTimeout(function(){ try{ if(LP<PARTS.length && !LOADING) loadPart(); }catch(e){} }, 400); }
    /* السكرول لآخر القايمة بيجيب الجزء اللي بعده بدل ما يفضل «محمّل ١/٢» */
    try{
      if(!window.__hdScrollBound){
        window.__hdScrollBound=true;
        window.addEventListener("scroll",function(){
          try{
            if(typeof CURBOOK==="undefined"||HDV!=="read") return;
            var host=document.getElementById("hdBody"); if(!host) return;
            var r=host.getBoundingClientRect();
            if(r.bottom>window.innerHeight+320) return;
            if(LOADING) return;
            if(SHOWN<ROWS.length){ SHOWN+=50; render(); return; }
            if(LP<PARTS.length){ loadPart(); }
          }catch(e){}
        },{passive:true});
      }
    }catch(e){}
    Array.prototype.forEach.call(body.querySelectorAll("[data-copy]"),function(b2){
      b2.onclick=function(){ var it=list[+b2.getAttribute("data-copy")]; try{ navigator.clipboard.writeText(String(it.text_ar||it.text||"")); b2.textContent="اتنسخ"; }catch(e){} };
    });
    Array.prototype.forEach.call(body.querySelectorAll("[data-play]"),function(b2){
      b2.onclick=function(){
        var num=b2.getAttribute("data-play"), a2=AUD[num]; if(!a2) return;
        var ttl="حديث "+ar(num)+((BOOK&&BOOK.name_ar)?(" — "+BOOK.name_ar):"");
        if(window.__recPlay){ pickAudio(a2.file,function(u){ window.__recPlay(u, b2, ttl); }); return; }
      };
    });
    Array.prototype.forEach.call(body.querySelectorAll("[data-mark]"),function(b2){
      b2.onclick=function(){ var it=list[+b2.getAttribute("data-mark")]; try{ var k="aq_hadith_marks"; var a=JSON.parse(localStorage.getItem(k)||"[]"); a.push(CURBOOK+":"+it.number); localStorage.setItem(k,JSON.stringify(a.slice(-300))); b2.classList.add("on"); b2.textContent="معلَّم"; }catch(e){} };
    });
  }
  function loadBook(key){
    CURBOOK=key; SHOWN=20; ROWS=[]; LP=0; LOADING=false;
    body.innerHTML='<div class="hd-card"><div class="hd-t">بيحمّل…</div></div>'; more.innerHTML=""; meta.textContent="";
    var b=(MAN.books||[]).filter(function(x){ return x.book===key; })[0];
    if(!b){ body.innerHTML='<div class="hd-card"><div class="hd-t">الكتاب مش موجود في الفهرس.</div></div>'; return; }
    BOOK=b; PARTS=(b.files||[]).map(function(f){ return f.file||f; });
    AUD={};
    getJson(AUDIOBASE+key+"/index.json").then(function(j){
      (j.items||[]).forEach(function(x){ if(x&&x.number!=null&&x.file) AUD[x.number]=x; });
      /* منعملش render لو لسه مفيش أحاديث — وإلا بنكتب «مفيش أحاديث» فوق رسالة فشل التحميل */
      if(CURBOOK===key && (ROWS.length || LP)) render();
      if(CURBOOK===key && HDV==="listen") renderListen();
    }).catch(function(){});
    if(!PARTS.length){ body.innerHTML='<div class="hd-card"><div class="hd-t">مفيش ملفات للكتاب ده.</div></div>'; return; }
    loadPart();
  }
  function loadPart(){
    if(LOADING||LP>=PARTS.length) return;
    LOADING=true;
    if(LP===0) body.innerHTML='<div class="hd-card"><div class="hd-t">بيحمّل الجزء '+ar(1)+' من '+ar(PARTS.length)+'…</div></div>';
    var f=PARTS[LP];
    getJson(BASE()+f).then(function(pp){
      if(pp&&pp.hadiths) ROWS=ROWS.concat(pp.hadiths);
      LP++; LOADING=false; render();
    }).catch(function(){ LOADING=false;
      body.innerHTML='<div class="hd-card"><div class="hd-t">الجزء ' + ar(LP+1) + ' مش راضي يتحمّل — جرّب تاني.</div><div style="text-align:center;margin-top:8px"><button type="button" class="hd-btn" id="hdRetryBtn">جرّب تاني</button></div></div>';
      var r=document.getElementById("hdRetryBtn"); if(r) r.onclick=function(){ loadPart(); };
    });
  }
  function loadAll(){
    if(LOADING||LP>=PARTS.length) return;
    LOADING=true; more.innerHTML="";
    body.innerHTML='<div class="hd-card"><div class="hd-t">بيحمّل باقي الأجزاء ('+ar(PARTS.length-LP)+')…</div></div>';
    var rest=PARTS.slice(LP);
    Promise.all(rest.map(function(f){ return getJson(BASE()+f).catch(function(){ return null; }); })).then(function(parts){
      parts.forEach(function(pp){ if(pp&&pp.hadiths) ROWS=ROWS.concat(pp.hadiths); });
      LP=PARTS.length; LOADING=false; render();
    });
  }
  function boot(){
    if(MAN) return;
    getJson(BASE()+"manifest.json").then(function(j){
      MAN=j;
      bookSel.innerHTML=(j.books||[]).map(function(b){ return '<option value="'+esc(b.book)+'">'+esc(b.name_ar)+' ('+ar(b.count)+')</option>'; }).join("");
      var el=document.getElementById("n-hadith"); if(el&&j.totals) el.textContent=ar(j.totals.count);
      loadBook(bookSel.value);
    }).catch(function(){ body.innerHTML='<div class="hd-card"><div class="hd-t">فهرس الأحاديث مش متاح دلوقتي.</div></div>'; });
  }
  bookSel.addEventListener("change",function(){ loadBook(this.value); });
  gradeSel.addEventListener("change",render);
  q.addEventListener("input",function(){ SHOWN=20;
    /* البحث لازم يبقى على كل الكتاب مش على الأجزاء المحمّلة بس (كان بيرجّع صفر) */
    if(this.value.trim() && LP<PARTS.length && !LOADING){ loadAll(); return; }
    render(); });
  (function(){
    var seg=document.getElementById("hdSeg");
    if(seg) Array.prototype.forEach.call(seg.querySelectorAll(".hd-seg-b"),function(b){
      b.addEventListener("click",function(){ setHdV(b.getAttribute("data-hdv")); });
    });
  })();
  document.querySelectorAll('.tab[data-tab="hadith"]').forEach(function(t){ t.addEventListener("click",boot); });
  window.__hadithBoot=boot;
})();

;

/* نقل قارئ القرآن والتفسير والمصحف لتاب «القرآن»، وإعدادات الأذان لتاب «الأذان» */
(function(){
  function move(){
    var qp=document.getElementById("panel-quran"), ap=document.getElementById("panel-adhan");
    /* قارئ القرآن والتفسير والمصحف بقوا جوه #panel-quran في الـHTML — مفيش نقل ولا إعادة ترتيب */
    var st=document.getElementById("adhanSet");
    if(ap&&st&&st.parentNode!==ap){ ap.appendChild(st); }
  }
  var tries=0, t=setInterval(function(){ tries++; try{ move(); }catch(e){} if(tries>40) clearInterval(t); },500);
  document.querySelectorAll('.tab[data-tab="quran"],.tab[data-tab="adhan"]').forEach(function(tb){
    tb.addEventListener("click",function(){ setTimeout(move,60); setTimeout(move,600); });
  });
  window.__moveHolySections=move;
})();

;

/* أصول ثابتة: الداتا الكبيرة على raw (jsDelivr بيرفض باكدج أكبر من ٥٠ ميجا)، والصوت على ريبو منفصل */
window.ASSETS_BASE="https://raw.githubusercontent.com/ilaaltalathum/aqar-assets/main/";
window.assetUrl=function(p){ return window.ASSETS_BASE+String(p||"").replace(/^\/+/, ""); };

;

(function(){
  var pop=document.getElementById("hdrPop"); if(!pop) return;
  var btnGold=document.getElementById("icoGold"), btnFuel=document.getElementById("icoFuel"),
      btnCur=document.getElementById("icoCur"), btnMushaf=document.getElementById("icoMushaf");
  var cache={}, cur=null, state={gold:{metal:"all",karat:"all"},fuel:{metal:"all",karat:"all"},cur:{metal:"all",karat:"all"}};
  function ar(n){ return String(n).replace(/[0-9]/g,function(d){ return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }
  function num(v,dec){
    if(v==null||v==="") return "—"; var x=Number(v); if(!isFinite(x)) return "—";
    var t=x.toFixed(dec==null?2:dec).replace(/\.00$/,""); var q=t.split(".");
    q[0]=q[0].replace(/\B(?=(\d{3})+(?!\d))/g,"٬"); return ar(q.join("٫"));
  }
  function pct(v){ var x=Number(v); if(!isFinite(x)) return "—";
    return ar(Math.abs(x).toFixed(2).replace(".","٫"))+"٪"; }
  function esc(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
  function hhmm(iso){ try{ var d=new Date(iso); if(isNaN(d.getTime())) return ""; var h=d.getHours(),m=d.getMinutes(); return ar(h%12||12)+":"+ar((m<10?"0":"")+m)+" "+(h<12?"ص":"م"); }catch(e){ return ""; } }
  var MON=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
  function dAr(iso){
    if(!iso) return "—";
    var d=new Date(iso);
    if(isNaN(d.getTime())) return String(iso);
    if(d.getTime()>Date.now()+3600000) return "—";  /* تاريخ في المستقبل = عطل في الملف، ميتعرضش */
    return ar(d.getDate())+" "+MON[d.getMonth()]+" "+ar(d.getFullYear());
  }
  function getJson(url){
    return new Promise(function(res,rej){
      try{
        var x=new XMLHttpRequest();
        x.open("GET",url,true); x.responseType="json";
        x.onload=function(){ if(x.status>=200&&x.status<300&&x.response) res(x.response); else rej(new Error("http "+x.status)); };
        x.onerror=function(){ rej(new Error("network")); };
        x.send();
      }catch(e){ rej(e); }
    });
  }
  function move(ch){
    if(!ch||ch.direction==="flat"||(ch.abs==null&&ch.pct==null)) return '<span class="flat">من غير تغيير</span>';
    var d=ch.direction, at=ch.last_changed_at?(" · "+hhmm(ch.last_changed_at)):"";
    var a=Math.abs(Number(ch.abs||0));
    var word=(d==="up"?"زيادة ":"ناقص ");
    var amt=ar(a.toFixed(2).replace(".","٫"));
    return '<span class="'+(d==="up"?"up":"down")+'">'+(d==="up"?"▲ ":"▼ ")+word+amt+' ج.م · '+pct(ch.pct)+at+'</span>';
  }
  function chips(list,cur,attr){
    return '<div class="hp-seg" role="group">'+list.map(function(o){
      return '<button type="button" class="hp-chip'+(o.k===cur?" on":"")+'" data-'+attr+'="'+esc(o.k)+'">'+esc(o.l)+'</button>';
    }).join("")+'</div>';
  }
  /* ---------- gold ---------- */
  function gRows(j){
    var items=(j&&j.items)||[];
    var st=state.gold;
    return items.filter(function(x){
      if(st.metal!=="all"&&x.metal!==st.metal) return false;
      if(st.karat!=="all"&&x.key!==st.karat) return false;
      return true;
    });
  }
  function segRow(list,cur,attr){
    return '<div class="hp-seg" role="group">'+list.map(function(o){
      return '<button type="button" class="hp-chip'+(o.k===cur?" on":"")+'" data-'+attr+'="'+esc(o.k)+'">'+esc(o.l)+'<span class="cnt">'+ar(o.n==null?0:o.n)+'</span></button>';
    }).join("")+'</div>';
  }
  function renderGold(j){
    var items=(j&&j.items)||[], st=state.gold;
    var metals=[{k:"all",l:"كل الأنواع",n:items.length}];
    ["gold","silver","diamond"].forEach(function(m){
      var n=items.filter(function(x){ return x.metal===m; }).length;
      if(n) metals.push({k:m,l:(m==="gold"?"ذهب":m==="silver"?"فضة":"ماس"),n:n});
    });
    var inMetal=items.filter(function(x){ return st.metal==="all"||x.metal===st.metal; });
    var karats=[{k:"all",l:"كل العيارات",n:inMetal.length}].concat(inMetal.map(function(x){ return {k:x.key,l:x.label,n:1}; }));
    var list=gRows(j);
    var h='<div class="hp-h"><b>الذهب والفضة والماس</b><button type="button" class="hp-x" aria-label="إغلاق">✕</button></div>'
      +'<div class="hp-m">آخر تحديث: <b>'+(j&&j.as_of?(dAr(j.as_of)+" · "+hhmm(j.as_of)):"—")+'</b> · البيع = اللي المحل بيبيعهولك، والشراء = اللي بيشتريه منك</div>'
      +segRow(metals,st.metal,"metal")+segRow(karats,st.karat,"karat");
    h+=list.map(function(it){
      var unit=it.unit||"", sell=it.sell_price, buy=it.buy_price;
      var head='<div class="t"><span class="n">'+esc(it.label)+(it.estimated?'<span class="tagd">تقديري</span>':'')+(it.derived?'<span class="tagd">محسوب</span>':'')+'</span>';
      if(sell!=null) head+='<span class="s">بيع '+num(sell)+(unit==="USD_per_ounce"?" $":" ج.م")+'</span>';
      else if(it.price_range_egp) head+='<span class="s">'+num(it.price_range_egp.min,0)+' – '+num(it.price_range_egp.max,0)+' ج.م</span>';
      else if(it.price_by_weight) head+='<span class="s">حسب الوزن</span>';
      else head+='<span class="s">—</span>';
      head+='</div>';
      var b="";
      if(buy!=null) b+='<span class="b">شراء <b>'+num(buy)+(unit==="USD_per_ounce"?" $":" ج.م")+'</b></span>';
      var mc=it.making_charge;
      if(mc&&mc.min!=null) b+='<span class="b">المصنعية: <b>من '+num(mc.min,0)+' لـ '+num(mc.max,0)+' ج/جرام</b></span>';
      b+='<span class="b">'+move(it.change_24h)+'</span>';
      if(it.change_7d||it.change_30d) b+='<span class="b">٧ يوم: '+(it.change_7d?pct(it.change_7d.pct):"—")+' · ٣٠ يوم: '+(it.change_30d?pct(it.change_30d.pct):"—")+'</span>';
      if(it.note) b+='<span class="b">'+esc(it.note)+'</span>';
      return '<div class="hp-r">'+head+b+'<span class="b">المصدر: '+esc(it.source||"")+'</span></div>';
    }).join("")||'<div class="hp-r"><span class="b">مفيش صفوف بالاختيار ده.</span></div>';
    var cal=list.filter(function(x){ return x.sell_price!=null&&x.buy_price!=null; });
    var pick=(st.karat!=="all")?cal[0]:null;
    h+='<div class="hp-calc"><div class="hp-sec">حاسبة</div>'
      +'<div class="hp-crow"><input type="number" id="hpcW" inputmode="decimal" min="0" step="0.1" placeholder="الوزن (جرام)" aria-label="الوزن بالجرام">'
      +'<select id="hpcK" aria-label="العيار"><option value="">كل العيارات</option>'+cal.map(function(x){ return '<option value="'+esc(x.key)+'"'+(pick&&pick.key===x.key?" selected":"")+'>'+esc(x.label)+'</option>'; }).join("")+'</select></div>'
      +'<div class="hp-cout" id="hpcOut">اكتب الوزن</div>'
      +'<div class="hp-cnote">تقديري — السعر النهائي من المحل، والمصنعية بتختلف.</div></div>';
    h+='<button type="button" class="hp-go" data-go="gold">روح للقسم</button>';
    h+='<div class="hp-src">المصادر: '+(j&&j.sources?Object.keys(j.sources).map(function(k){ return '<a href="'+esc(j.sources[k].url)+'" target="_blank" rel="noopener nofollow">'+esc(j.sources[k].name)+'</a>'; }).join(" · "):"—")+'</div>';
    pop.innerHTML=h;
    pop.querySelector(".hp-x").onclick=closePanel;
    Array.prototype.forEach.call(pop.querySelectorAll(".hp-chip[data-metal]"),function(c){
      c.onclick=function(ev){ if(ev) ev.stopPropagation(); state.gold.metal=c.getAttribute("data-metal"); state.gold.karat="all"; syncUrl(); renderGold(j); };
    });
    Array.prototype.forEach.call(pop.querySelectorAll(".hp-chip[data-karat]"),function(c){
      c.onclick=function(ev){ if(ev) ev.stopPropagation(); state.gold.karat=c.getAttribute("data-karat"); syncUrl(); renderGold(j); };
    });
    var w=pop.querySelector("#hpcW"), k=pop.querySelector("#hpcK"), out=pop.querySelector("#hpcOut");
    function calc(){
      var it=cal.filter(function(x){ return x.key===k.value; })[0];
      if(!it){ out.textContent="اختار عيار الأول"; return; }
      var g=parseFloat(w.value||"0");
      if(!isFinite(g)||g<=0){ out.textContent="اكتب الوزن — الحساب على "+it.label; return; }
      var buyTotal=g*it.sell_price, sellTotal=g*it.buy_price;
      var mc=it.making_charge||{};
      var hasMc=(mc.min!=null&&mc.max!=null);
      var mcMin=hasMc?mc.min*g:0, mcMax=hasMc?mc.max*g:0;
      var buyLine=hasMc
        ? ('لو هتشتري: <b>'+num(buyTotal)+'</b> ج.م + مصنعية '+num(mcMin,0)+'–'+num(mcMax,0)+' = <b>'+num(buyTotal+mcMin,0)+'–'+num(buyTotal+mcMax,0)+'</b> ج.م')
        : ('لو هتشتري: <b>'+num(buyTotal)+'</b> ج.م (مفيش مصنعية منشورة للصنف ده)');
      out.innerHTML='<span class="b">على '+esc(it.label)+'</span><br>'+buyLine+'<br>لو هتبيع: <b>'+num(sellTotal)+'</b> ج.م';
    }
    if(w&&k){ w.oninput=calc; k.onchange=calc; if(k.value) calc(); }
    var go=pop.querySelector(".hp-go");
    if(go) go.onclick=function(){ closePanel(); var t=document.querySelector('.tab[data-tab="gold"]'); if(t) t.click(); };
  }
  /* ---------- fuel ---------- */
  function fuelType(it){
    var id=it.id||"";
    if(/octane/.test(id)) return "benzine";
    if(/lpg|cylinder|butane/.test(id)) return "cylinder";
    return "diesel";
  }
  function renderFuel(j){
    var items=(j&&j.items)||[], st=state.fuel;
    var types=[{k:"all",l:"كل الأنواع",n:items.length}];
    [["benzine","بنزين"],["diesel","كيروسين/سولار"],["cylinder","أنبوبة"]].forEach(function(t){
      var n=items.filter(function(x){ return fuelType(x)===t[0]; }).length;
      if(n) types.push({k:t[0],l:t[1],n:n});
    });
    var inType=items.filter(function(x){ return st.metal==="all"||fuelType(x)===st.metal; });
    var grades=[{k:"all",l:"كل الدرجات",n:inType.length}].concat(inType.map(function(x){ return {k:x.id,l:x.name,n:1}; }));
    var list=inType.filter(function(x){ return st.karat==="all"||x.id===st.karat; });
    var h='<div class="hp-h"><b>أسعار البنزين</b><button type="button" class="hp-x" aria-label="إغلاق">✕</button></div>'
      +'<div class="hp-m">آخر تحديث: <b>'+(j&&j.updated_at?(dAr(j.updated_at)+" · "+hhmm(j.updated_at)):"—")+'</b>'+(j&&j.status_now?(" · "+esc(j.status_now)):"")+'</div>'
      +segRow(types,st.metal,"metal")+segRow(grades,st.karat,"karat");
    h+=list.map(function(it){
      return '<div class="hp-r"><div class="t"><span class="n">'+esc(it.name)+'</span><span class="s">'+num(it.price)+' ج.م</span></div>'
        +'<span class="b">'+esc(it.unit||"")+'</span>'
        +'<span class="b">'+((it.direction&&it.change!=null)?(esc(it.direction)+" "+num(Math.abs(it.change))+" ج.م · "+pct(it.change_percent)):"من غير تغيير")+'</span>'
        +'<span class="b">آخر تغيير: '+dAr(it.last_change_date)+'</span>'
        +'<span class="b">الزيادة الجاية: '+esc(it.next_change||"مفيش موعد معلن")+'</span>'
        +'<span class="b">المصدر: '+esc((it.source&&it.source.name)||it.source||"")+'</span></div>';
    }).join("")||'<div class="hp-r"><span class="b">مفيش صفوف بالاختيار ده.</span></div>';
    var sel=list[0]||items[0];
    h+='<div class="hp-calc"><div class="hp-sec">حاسبة</div>'
      +'<div class="hp-crow"><input type="number" id="hpfQ" inputmode="decimal" min="0" step="1" placeholder="العدد" aria-label="العدد"><span class="b" id="hpfU">'+(sel?esc(sel.name+" · "+sel.unit):"")+'</span></div>'
      +'<div class="hp-seg">'+[10,20,30,50].map(function(n){ return '<button type="button" class="hp-chip" data-q="'+n+'">'+ar(n)+'</button>'; }).join("")+'</div>'
      +'<div class="hp-cout" id="hpfOut">اكتب العدد</div></div>';
    h+='<button type="button" class="hp-go" data-go="fx">روح للقسم</button>';
    h+='<div class="hp-src">'+(j&&j.last_change&&j.last_change.date?("آخر تحريك: "+esc(j.last_change.date)+" — "+esc(j.last_change.official_basis||"")):"")+'</div>';
    pop.innerHTML=h;
    pop.querySelector(".hp-x").onclick=closePanel;
    Array.prototype.forEach.call(pop.querySelectorAll(".hp-chip[data-metal]"),function(c){
      c.onclick=function(ev){ if(ev) ev.stopPropagation(); state.fuel.metal=c.getAttribute("data-metal"); state.fuel.karat="all"; syncUrl(); renderFuel(j); };
    });
    Array.prototype.forEach.call(pop.querySelectorAll(".hp-chip[data-karat]"),function(c){
      c.onclick=function(ev){ if(ev) ev.stopPropagation(); state.fuel.karat=c.getAttribute("data-karat"); syncUrl(); renderFuel(j); };
    });
    var q=pop.querySelector("#hpfQ"), out=pop.querySelector("#hpfOut");
    function calc(){
      var v=parseFloat(q.value||"0");
      if(!isFinite(v)||v<=0){ out.textContent="اكتب العدد"; return; }
      if(!sel){ out.textContent="السعر مش متاح"; return; }
      out.innerHTML='التكلفة: <b>'+num(v*sel.price)+'</b> ج.م ('+ar(v)+' × '+num(sel.price)+' — '+esc(sel.name)+')';
    }
    if(q){ q.oninput=calc;
      Array.prototype.forEach.call(pop.querySelectorAll(".hp-chip[data-q]"),function(b){ b.onclick=function(ev){ if(ev) ev.stopPropagation(); q.value=b.getAttribute("data-q"); calc(); }; });
    }
    var go=pop.querySelector(".hp-go");
    if(go) go.onclick=function(){ closePanel(); var t=document.querySelector('.tab[data-tab="fx"]'); if(t) t.click(); };
  }
  /* ---------- currencies ---------- */
  function curGroup(code){ return ["USD","EUR","GBP"].indexOf(code)>=0?"foreign":"arab"; }
  function renderCur(j){
    var items=(j&&j.items)||[], st=state.cur;
    var groups=[{k:"all",l:"كل العملات",n:items.length}];
    [["foreign","عملات أجنبية"],["arab","عربي"]].forEach(function(g){
      var n=items.filter(function(x){ return curGroup(x.code)===g[0]; }).length;
      if(n) groups.push({k:g[0],l:g[1],n:n});
    });
    var inG=items.filter(function(x){ return st.metal==="all"||curGroup(x.code)===st.metal; });
    var codes=[{k:"all",l:"كل العملات",n:inG.length}].concat(inG.map(function(x){ return {k:x.code,l:x.name_ar||x.code,n:1}; }));
    var list=inG.filter(function(x){ return st.karat==="all"||x.code===st.karat; });
    var h='<div class="hp-h"><b>أسعار العملات</b><button type="button" class="hp-x" aria-label="إغلاق">✕</button></div>'
      +'<div class="hp-m">آخر تحديث: <b>'+(j&&j.as_of?(dAr(j.as_of)+" · "+hhmm(j.as_of)):"—")+'</b> · الرسمي = <b>البنك المركزي</b>، وسعر السوق مكتوب باسمه</div>'
      +segRow(groups,st.metal,"metal")+segRow(codes,st.karat,"karat");
    h+=list.map(function(it){
      var mk=it.market;
      return '<div class="hp-r"><div class="t"><span class="n">'+esc(it.name_ar||it.code)+'</span><span class="s">رسمي بيع '+num(it.price_egp)+'</span></div>'
        +'<span class="b">رسمي شراء <b>'+num(it.buy_price_egp)+'</b> ج.م</span>'
        +(mk?('<span class="b">سوق ('+esc(mk.name)+'): بيع '+num(mk.sell)+' · شراء '+num(mk.buy)+'</span>'):'')
        +'<span class="b">'+((it.change_24h&&it.change_24h.pct!=null&&it.change_24h.pct!==0)?('تغيّر: '+num(Math.abs(it.change_24h.abs||0))+' ج.م · '+pct(it.change_24h.pct)+(it.change_24h.since?(" · من "+dAr(it.change_24h.since)+" "+hhmm(it.change_24h.since)):"")):'<span class="flat">من غير تغيير</span>')+'</span></div>';
    }).join("")||'<div class="hp-r"><span class="b">مفيش صفوف بالاختيار ده.</span></div>';
    var cur0=list[0]||items[0];
    h+='<div class="hp-calc"><div class="hp-sec">حاسبة تحويل</div>'
      +'<div class="hp-crow"><input type="number" id="hpcA" inputmode="decimal" min="0" step="1" placeholder="المبلغ" aria-label="المبلغ">'
      +'<select id="hpcC" aria-label="العملة">'+list.map(function(x){ return '<option value="'+esc(x.code)+'">'+esc(x.name_ar||x.code)+'</option>'; }).join("")+'</select>'
      +'<button type="button" class="hp-chip" id="hpcSwap" aria-label="عكس الاتجاه">⇄</button></div>'
      +'<div class="hp-cout" id="hpcOut">اكتب المبلغ</div>'
      +'<div class="hp-cnote">الحساب بالسعر الرسمي (البنك المركزي) — سعر البيع عند الشراء.</div></div>';
    h+='<button type="button" class="hp-go" data-go="fx">روح للقسم</button>';
    h+='<div class="hp-src">المصادر: '+(j&&j.sources?Object.keys(j.sources).map(function(k){ return '<a href="'+esc(j.sources[k].url)+'" target="_blank" rel="noopener nofollow">'+esc(j.sources[k].name)+'</a>'; }).join(" · "):"—")+'</div>';
    pop.innerHTML=h;
    pop.querySelector(".hp-x").onclick=closePanel;
    Array.prototype.forEach.call(pop.querySelectorAll(".hp-chip[data-metal]"),function(c){
      c.onclick=function(ev){ if(ev) ev.stopPropagation(); state.cur.metal=c.getAttribute("data-metal"); state.cur.karat="all"; syncUrl(); renderCur(j); };
    });
    Array.prototype.forEach.call(pop.querySelectorAll(".hp-chip[data-karat]"),function(c){
      c.onclick=function(ev){ if(ev) ev.stopPropagation(); state.cur.karat=c.getAttribute("data-karat"); syncUrl(); renderCur(j); };
    });
    var a=pop.querySelector("#hpcA"), sel=pop.querySelector("#hpcC"), out=pop.querySelector("#hpcOut"), rev=false;
    function calc(){
      var it=list.filter(function(x){ return x.code===sel.value; })[0]||items.filter(function(x){ return x.code===sel.value; })[0];
      var v=parseFloat(a.value||"0");
      if(!it){ out.textContent="السعر مش متاح"; return; }
      if(!isFinite(v)||v<=0){ out.textContent="اكتب المبلغ"; return; }
      if(!rev) out.innerHTML='<b>'+num(v*it.price_egp)+'</b> ج.م <span class="b">(رسمي بيع)</span>';
      else out.innerHTML='<b>'+num(v/(it.price_egp||1))+'</b> '+esc(it.name_ar||it.code);
    }
    if(a&&sel){ a.oninput=calc; sel.onchange=calc;
      var sw=pop.querySelector("#hpcSwap");
      if(sw) sw.onclick=function(ev){ if(ev) ev.stopPropagation(); rev=!rev; calc(); };
    }
    var go=pop.querySelector(".hp-go");
    if(go) go.onclick=function(){ closePanel(); var t=document.querySelector('.tab[data-tab="fx"]'); if(t) t.click(); };
  }
  /* filter state in the link so a shared URL opens on the same choice */
  function syncUrl(){
    try{
      var u=new URL(location.href);
      if(cur){ u.searchParams.set("hp",cur); u.searchParams.set("m",(state[cur].metal||"all")); u.searchParams.set("k",(state[cur].karat||"all")); }
      else { u.searchParams.delete("hp"); u.searchParams.delete("m"); u.searchParams.delete("k"); }
      history.replaceState(null,"",u.toString());
    }catch(e){}
  }
  function openPanel(which){
    if(cur===which){ closePanel(); return; }
    cur=which;
    [btnGold,btnFuel,btnCur].forEach(function(b){ if(b) b.setAttribute("aria-expanded","false"); });
    var b2={gold:btnGold,fuel:btnFuel,cur:btnCur}[which]; if(b2) b2.setAttribute("aria-expanded","true");
    var src={gold:"gold_screen.json",fuel:"fuel.json",cur:"currencies_screen.json"}[which];
    pop.innerHTML='<div class="hp-h"><b>'+({gold:"الذهب والفضة والماس",fuel:"أسعار البنزين",cur:"أسعار العملات"})[which]+'</b><button type="button" class="hp-x" aria-label="إغلاق">✕</button></div><div class="hp-m">بيحمّل…</div>';
    position(which); pop.classList.add("open"); syncUrl();
    pop.querySelector(".hp-x").onclick=closePanel;
    var b=encodeURIComponent(document.documentElement.getAttribute("data-build")||"");
    (cache[src]?Promise.resolve(cache[src]):getJson(src+"?v="+b).then(function(j){ cache[src]=j; return j; }))
      .then(function(j){ if(cur!==which) return; if(which==="gold") renderGold(j); else if(which==="fuel") renderFuel(j); else renderCur(j); })
      .catch(function(e){ if(cur===which){ pop.setAttribute("data-err",(e&&e.message)||"?"); pop.querySelector(".hp-m").textContent="مش متاح دلوقتي."; } });
  }
  function position(which){
    var b={gold:btnGold,fuel:btnFuel,cur:btnCur}[which]; if(!b) return;
    var r=b.getBoundingClientRect();
    var top=Math.max(8,Math.min(r.bottom+6, window.innerHeight-160));
    if(window.innerWidth<=520){ pop.style.left="8px"; pop.style.right="8px"; pop.style.width="auto"; pop.style.top=Math.round(top)+"px"; return; }
    pop.style.right=""; var w=Math.min(420, window.innerWidth*0.92);
    pop.style.width=w+"px";
    pop.style.left=Math.round(Math.max(8, Math.min(r.left, window.innerWidth-w-8)))+"px";
    pop.style.top=Math.round(top)+"px";
  }
  function closePanel(){ cur=null; pop.classList.remove("open"); try{ syncUrl(); }catch(e){} [btnGold,btnFuel,btnCur].forEach(function(b){ if(b) b.setAttribute("aria-expanded","false"); }); }
  window.__hdrPanelClose=closePanel;
  if(btnGold) btnGold.onclick=function(e){ e.stopPropagation(); openPanel("gold"); btnGold.setAttribute("aria-expanded","true"); };
  if(btnFuel) btnFuel.onclick=function(e){ e.stopPropagation(); openPanel("fuel"); btnFuel.setAttribute("aria-expanded","true"); };
  if(btnCur) btnCur.onclick=function(e){ e.stopPropagation(); openPanel("cur"); btnCur.setAttribute("aria-expanded","true"); };
  if(btnMushaf) btnMushaf.onclick=function(){ var t=document.querySelector('.tab[data-tab="islamic"]'); if(t) t.click(); setTimeout(function(){ if(window.__mushafGo) window.__mushafGo(); var m=document.getElementById("mushafSec"); if(m){ try{ m.scrollIntoView({behavior:"smooth",block:"start"}); }catch(e){ m.scrollIntoView(); } } },700); };
  document.addEventListener("click",function(e){
    if(!pop.classList.contains("open")) return;
    var t=e.target;
    if(!t||!t.isConnected) return;                        /* الدوسة على عنصر اتشال في re-render = مش «بره» */
    if(pop.contains(t)) return;
    if(t.closest&&(t.closest("#hdrIcons")||t.closest("#hdrPop"))) return;
    closePanel();
  });
  document.addEventListener("keydown",function(e){ if(e.key==="Escape") closePanel(); });
  try{
    var q0=new URLSearchParams(location.search);
    var hp=q0.get("hp");
    if(hp&&({gold:1,fuel:1,cur:1})[hp]){
      state[hp].metal=q0.get("m")||"all";
      state[hp].karat=q0.get("k")||"all";
      setTimeout(function(){ openPanel(hp); },600);
    }
  }catch(e){}
})();

;
/* ==== js/blk-07.js ==== */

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

;
/* ==== js/blk-08.js ==== */

(function(){
  function ver(u){ var b=document.documentElement.getAttribute("data-build")||""; return b? u+(u.indexOf("?")>-1?"&":"?")+"v="+encodeURIComponent(b) : u; }
  function norm(s){ return String(s==null?"":s).toLowerCase().replace(/[\u064B-\u065F\u0670]/g,"").replace(/[\u0623\u0625\u0622]/g,"\u0627").replace(/\u0649/g,"\u064A").replace(/\u0629/g,"\u0647").replace(/\s+/g," ").trim(); }
  function ar(v){ return String(v).replace(/[0-9]/g,function(d){ return "\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669"[+d]; }); }
  function money(v,cc){ var n=(v==null||isNaN(+v))?null:+v; if(n==null||n<=0) return "سعر مش متاح"; return n.toFixed(2)+" "+(cc==="SA"?"ر.س":"ج.م"); }
  function esc(x){ return String(x==null?"":x).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;"); }
  function pad3(n){ return ("00"+n).slice(-3); }
  var drops=[];
  function mkDrop(panelId, iconId){
    var P=document.getElementById(panelId), I=iconId?document.getElementById(iconId):null;
    if(!P) return null;
    var d={panel:P, icon:I, open:function(){
      drops.forEach(function(o){ if(o!==d){ o.panel.hidden=true; if(o.icon) o.icon.setAttribute("aria-expanded","false"); } });
      P.hidden=false; if(I) I.setAttribute("aria-expanded","true");
      if(d.onOpen) d.onOpen();
    }};
    if(I) I.onclick=function(e){ e.stopPropagation(); if(P.hidden) d.open(); else { P.hidden=true; I.setAttribute("aria-expanded","false"); } };
    P.addEventListener("click",function(e){ e.stopPropagation(); });
    var x=P.querySelector(".dclose"); if(x) x.onclick=function(){ P.hidden=true; I.setAttribute("aria-expanded","false"); };
    drops.push(d); return d;
  }
  document.addEventListener("click",function(e){
    var t=e.target;
    if(!t||!t.closest) return;
    /* أي كليك جوه البانل نفسه ما يقفلوش (الاختيارات · الصفوف · العدّادات) */
    if(t.closest(".hdrDrop")) return;
    drops.forEach(function(o){ o.panel.hidden=true; if(o.icon) o.icon.setAttribute("aria-expanded","false"); });
  },true);
  document.addEventListener("keydown",function(e){ if(e.key==="Escape") drops.forEach(function(o){ o.panel.hidden=true; if(o.icon) o.icon.setAttribute("aria-expanded","false"); }); });

  /* ---------- الأدوية ---------- */
  var MD=mkDrop("medDrop","icoMed");
  if(MD){
    var MQ=document.getElementById("mdQ"), MCS=document.getElementById("mdCountry"), MGR=document.getElementById("mdGroup"),
        MFM=document.getElementById("mdForm"), MSR=document.getElementById("mdSort"), MRX=document.getElementById("mdRx"),
        ML=document.getElementById("mdList");
    var MROWS={}, MMETA={}, MDICT={}, mcur="EG";
    function mpush(cc, ix, into){
      var c=ix.columns||{}, d=ix.dict||MDICT[cc]||{}, n=(c.id||[]).length;
      for(var i=0;i<n;i++){ into.push({name_ar:c.name_ar[i]||"",name_en:c.name_en[i]||"",
        active:(d.actives||[])[c.active_i[i]]||"",company:(d.companies||[])[c.company_i[i]]||"",
        form:(d.forms||[])[c.form_i[i]]||"",group:(d.groups||[])[c.group_i[i]]||"",
        price:c.price[i],rx:c.rx[i]}); }
    }
    function mload(cc){
      if(MROWS[cc]){ mfill(cc); mrender(); return; }
      ML.innerHTML='<div class="dst">بنجهّب كتالوج '+cc+'…</div>';
      fetch(ver("med/"+cc.toLowerCase()+"/medicines-meta.json"),{cache:"no-store"}).then(function(r){ return r.json(); }).then(function(m){
        MMETA[cc]=m; mfill(cc);
        /* أول صفحة ١٠٠٠ دواء (~١٫٢ ميجا بدل ٦٫١) — الباقي في الخلفية */
        return fetch(ver("med/"+cc.toLowerCase()+"/medicines-index-first.json"),{cache:"no-store"}).then(function(r){ return r.json(); }).then(function(ix){
          MDICT[cc]=ix.dict||{};
          var out=[]; mpush(cc, ix, out);
          MROWS[cc]=out; mfill(cc); mrender();
          var total=ix.pages||1, p=2;
          (function nextPage(){
            if(p>total) return;
            fetch(ver("med/"+cc.toLowerCase()+"/pages/page-"+p+".json"),{cache:"no-store"}).then(function(r){ return r.json(); }).then(function(pg){
              if(!MROWS[cc]) return;
              mpush(cc, {columns:pg.columns}, MROWS[cc]); p++; mrender(); nextPage();
            }).catch(function(){});
          })();
        });
      }).catch(function(){ ML.innerHTML='<div class="dst">مش قادرين نحمّل كتالوج '+cc+' دلوقتي.</div>'; });
    }
    function mfill(cc){
      var m=MMETA[cc]||{};
      var g=(m.groups||[]).slice().sort(function(a,b){ return (b.count||0)-(a.count||0); });
      MGR.innerHTML='<option value="all">كل المجموعات</option>'+g.map(function(x){ return '<option value="'+esc(x.key)+'">'+esc(x.key)+' ('+ar(x.count)+')</option>'; }).join("");
      var f=(m.forms||[]).slice().sort(function(a,b){ return (b.count||0)-(a.count||0); });
      MFM.innerHTML='<option value="all">كل الأشكال</option>'+f.map(function(x){ return '<option value="'+esc(x.key)+'">'+esc(x.key)+' ('+ar(x.count)+')</option>'; }).join("");
    }
    function mrender(){
      var rows=MROWS[mcur]||[]; if(!rows.length) return;
      var q=norm(MQ.value||""), g=MGR.value, f=MFM.value, rx=MRX.value, sort=MSR.value, out=rows;
      if(q) out=out.filter(function(it){ return norm(it.name_ar).indexOf(q)>=0||norm(it.name_en).indexOf(q)>=0||norm(it.active).indexOf(q)>=0||norm(it.company).indexOf(q)>=0; });
      if(g!=="all") out=out.filter(function(it){ return it.group===g; });
      if(f!=="all") out=out.filter(function(it){ return it.form===f; });
      if(rx==="otc") out=out.filter(function(it){ return !it.rx; });
      else if(rx==="rx") out=out.filter(function(it){ return !!it.rx; });
      if(sort==="asc"||sort==="desc"){
        /* الأصناف اللي سعرها صفر/فاضي متدخلش ترتيب السعر — بتتسجل في الآخر */
        var priced=out.filter(function(it){ return +it.price>0; });
        var free=out.filter(function(it){ return !(+it.price>0); });
        priced.sort(function(a,b){ return sort==="asc" ? (a.price-b.price) : (b.price-a.price); });
        out=priced.concat(free);
      }
      if(!out.length){ ML.innerHTML='<div class="dst">مفيش نتايج — جرّب كلمة تانية أو شيل فلتر.</div>'; return; }
      var shown=out.slice(0,30);
      ML.innerHTML='<div class="dst">'+ar(out.length)+' نتيجة'+(q?' لـ«'+esc(MQ.value)+'»':'')+' · بنعرض '+ar(shown.length)+'</div>'+
        shown.map(function(it,i){ return '<div class="dr" data-i="'+i+'"><div class="nm">'+esc(it.name_ar)+
          '<span class="sub">'+esc(it.form||"")+(it.group?' · '+esc(it.group):'')+(it.active?' · '+esc(String(it.active).slice(0,26)):'')+'</span></div><div class="pr">'+money(it.price,mcur)+'</div></div>'; }).join("");
      Array.prototype.forEach.call(ML.querySelectorAll(".dr"),function(el){
        el.onclick=function(){ var it=shown[+el.getAttribute("data-i")]; if(it) mpick(it); };
      });
    }
    function mpick(it){
      MD.panel.hidden=true;
      var tab=document.querySelector('.tab[data-tab="med"]'); if(tab) tab.click();
      setTimeout(function(){
        var cs=document.getElementById("medCountry");
        if(cs && cs.value!==mcur){ cs.value=mcur; cs.dispatchEvent(new Event("change",{bubbles:true})); }
        setTimeout(function(){
          var q=document.getElementById("medQ");
          if(q){ q.value=it.name_ar||it.name_en||""; q.dispatchEvent(new Event("input",{bubbles:true})); }
          try{ document.getElementById("panel-med").scrollIntoView({block:"start"}); }catch(e){}
        },700);
      },260);
    }
    MD.onOpen=function(){ mcur=MCS.value||"EG"; mload(mcur); setTimeout(function(){ try{ MQ.focus(); }catch(e){} },120); };
    MCS.onchange=function(){ mcur=this.value; MQ.value=""; MGR.value="all"; MFM.value="all"; MRX.value="all"; MSR.value="pop"; mload(mcur); };
    [MGR,MFM,MRX,MSR].forEach(function(sel){ sel.onchange=mrender; });
    var mt=null; MQ.oninput=function(){ clearTimeout(mt); mt=setTimeout(mrender,160); };
  }

  /* ---------- القرآن ---------- */
  var QR=mkDrop("qurDrop","icoMushaf");
  if(QR){
    var QQ=document.getElementById("qdQ"), QT=document.getElementById("qdType"), QK=document.getElementById("qdKind"),
        QJ=document.getElementById("qdJuz"), QW=document.getElementById("qdRew"), QRC=document.getElementById("qdRec"),
        QL=document.getElementById("qdList");
    var SUR=null, RECS=null, QIX=null, loaded=false;
    function juzOfPg(pg){ if(QIX&&QIX.juz){ var arr=QIX.juz, r=1; for(var i=0;i<arr.length;i++){ if(arr[i].start_page<=pg) r=arr[i].juz; } return r; } return Math.floor(((pg-1)/20)+1); }
    function juzRange(j){ if(QIX&&QIX.juz){ for(var i=0;i<QIX.juz.length;i++){ if(+QIX.juz[i].juz===+j) return {a:QIX.juz[i].start_page, b:QIX.juz[i].end_page}; } return null; } var a=(j-1)*20+1; return {a:a, b:a+19}; }
    function qload(){
      if(loaded) return;
      loaded=true;
      QL.innerHTML='<div class="dst">بنجهّب قايمة السور والشيوخ…</div>';
      Promise.all([ fetch(ver("quran-surahs.json"),{cache:"no-store"}).then(function(r){return r.json();}),
                    fetch(ver("quran-reciters.json"),{cache:"no-store"}).then(function(r){return r.json();}),
                    fetch(ver("quran-index.json"),{cache:"no-store"}).then(function(r){return r.json();}).catch(function(){return null;}) ]).then(function(a){
        SUR=(a[0]&&a[0].suwar)||[]; RECS=(a[1]&&a[1].reciters)||[];
        QIX=(a[2]&&a[2].juz)?a[2]:null;
        var jz='<option value="all">كل الأجزاء</option>';
        for(var j=1;j<=30;j++) jz+='<option value="'+j+'">الجزء '+ar(j)+'</option>';
        QJ.innerHTML=jz;
        var rw={}; RECS.forEach(function(r){ if(r.riwayah) rw[r.riwayah]=1; });
        QW.innerHTML='<option value="all">كل الروايات</option>'+Object.keys(rw).map(function(k){ return '<option value="'+esc(k)+'">'+esc(k)+'</option>'; }).join("");
        qfillRec(); qrender();
      }).catch(function(){ QL.innerHTML='<div class="dst">مش قادرين نحمّل بيانات القرآن دلوقتي.</div>'; });
    }
    function qfillRec(){
      var rw=QW.value;
      var list=RECS.filter(function(r){ return rw==="all"||r.riwayah===rw; }).slice(0,120);
      QRC.innerHTML=list.map(function(r,i){ return '<option value="'+r.rid+'">'+esc(r.name_ar||r.name_en)+(r.type?' — '+esc(r.type):'')+'</option>'; }).join("");
    }
    function curRec(){ var rid=+QRC.value; return RECS.filter(function(r){ return r.rid===rid; })[0]||RECS[0]; }
    function qrender(){
      if(!SUR||!SUR.length) return;
      var q=norm(QQ.value||"").replace(/[\u0660-\u0669]/g,function(d){ return String(d.charCodeAt(0)-0x0660); });
      var kind=QK.value, jz=QJ.value, out=SUR.filter(function(su){
        if(kind!=="all" && su.type!==kind) return false;
        if(jz!=="all"){
          /* السورة تظهر في الجزء لو ليها صفحات جواه (مش بس لو بتبدأ فيه) */
          var jr=juzRange(+jz), a0=su.start_page||1, b0=su.end_page||a0;
          if(!jr || b0<jr.a || a0>jr.b) return false;
        }
        if(q){ if(String(su.number)===q) return true; return norm(su.name_ar).indexOf(q)>=0||norm(su.name_en).indexOf(q)>=0; }
        return true;
      });
      if(!out.length){
        var msg=(jz!=="all") ? ('مفيش سور في الجزء '+ar(jz)+'.') : 'مفيش سورة بالاسم ده.';
        QL.innerHTML='<div class="dst">'+msg+'</div>'; return;
      }
      var mode=QT.value, rec=curRec(), shown=out.slice(0,40);
      var MODE_LBL={listen:"مسموع",read:"مقروء",memorize:"تحفيظ",tafsir:"تفسير",plans:"خطط الحفظ"};
      QL.innerHTML='<div class="dst">'+ar(out.length)+' سورة · '+(MODE_LBL[mode]||"")+(mode==="listen"&&rec?' · '+esc(rec.name_ar||""):'')+'</div>'+
        shown.map(function(su,i){
          var j=juzOfPg(su.start_page||1);
          var pgs=(su.end_page&&su.start_page)?Math.max(1,(su.end_page-su.start_page)+1):null;
          return '<div class="dr" data-i="'+i+'"><div class="nm">'+ar(su.number)+' — '+esc(su.name_ar)+
            '<span class="sub">'+(su.type==="makki"?"مكية":"مدنية")+' · الجزء '+ar(j)+' · من صفحة '+ar(su.start_page||1)+(pgs?' ('+ar(pgs)+' صفحة)':'')+'</span></div><div class="pr">'+(mode==="listen"?"▶":(mode==="read"?"📖":"✎"))+'</div></div>';
        }).join("");
      Array.prototype.forEach.call(QL.querySelectorAll(".dr"),function(el){
        el.onclick=function(){ var su=shown[+el.getAttribute("data-i")]; if(su) qpick(su, mode, rec); };
      });
      if(mode==="plans"||mode==="tafsir"){
        Array.prototype.forEach.call(QL.querySelectorAll(".dr"),function(el){ el.onclick=function(){ qmode(mode); }; });
      }
    }
    function qpick(su, mode, rec){
      QR.panel.hidden=true;
      if(mode==="listen"){
        var has=(rec.surah_list||[]).indexOf(su.number)>=0;
        if(!has){ QL.innerHTML='<div class="dst">الشيخ ده مش عنده السورة دي — اختار شيخ تاني.</div>'; QR.panel.hidden=false; return; }
        var url=rec.server+pad3(su.number)+".mp3";
        if(window.__aqPlayFile){ window.__aqPlayFile((rec.name_ar||"")+" — "+su.name_ar, url, false); }
        return;
      }
      var tab=document.querySelector('.tab[data-tab="quran"]'); if(tab) tab.click();
      setTimeout(function(){
        if(mode==="read"){
          var rd=document.querySelector('.qr-tab[data-m="read"]'); if(rd) rd.click();
          if(window.__mushafGo) window.__mushafGo(su.start_page||1);
        } else {
          var mm=document.querySelector('.qr-tab[data-m="memorize"]'); if(mm) mm.click();
          var ms=document.getElementById("qrMSurah"); if(ms){ ms.value=String(su.number); ms.dispatchEvent(new Event("change",{bubbles:true})); }
        }
      },420);
    }
    function qmode(mode){
      QR.panel.hidden=true;
      var tab=document.querySelector('.tab[data-tab="quran"]'); if(tab) tab.click();
      setTimeout(function(){
        if(mode==="tafsir"){ var t2=document.querySelector("[data-qm=tafsir]"); if(t2) t2.click(); }
        else if(mode==="plans"){ var p2=document.querySelector('.qr-tab[data-m="plans"]'); if(p2) p2.click(); }
      },420);
    }
    QR.onOpen=function(){ qload(); setTimeout(function(){ try{ QQ.focus(); }catch(e){} },120); };
    /* نحمّل قوايم القرآن بعد تحميل الصفحة — عشان تبقى مليانة من أي مدخل (كارت إسلامي أو شيت الأدوات) */
    try{ setTimeout(qload, 2500); }catch(e){}
    QQ.oninput=qrender; QT.onchange=qrender; QK.onchange=qrender; QJ.onchange=qrender;
    QW.onchange=function(){ qfillRec(); qrender(); };
    QRC.onchange=qrender;
  }

  /* ---------- الأدعية ---------- */
  /* صفوف قايمة الأدعية كانت <div> — مش بتتفتح بالكيبورد. نخليها زرار حقيقي */
  (function(){
    var wire=function(){
      var rows=document.querySelectorAll('#duaMenu .dr');
      for(var i=0;i<rows.length;i++){
        var r=rows[i];
        if(r._kb) continue; r._kb=true;
        if(!r.getAttribute('role')) r.setAttribute('role','button');
        if(!r.hasAttribute('tabindex')) r.setAttribute('tabindex','0');
        r.addEventListener('keydown',function(e){
          if(e.key==='Enter'||e.key===' '||e.key==='Spacebar'){ e.preventDefault(); r.click(); }
        });
      }
    };
    wire(); setTimeout(wire,800); setTimeout(wire,2500);
    try{ new MutationObserver(function(){ wire(); }).observe(document.getElementById('duaMenu')||document.body,{childList:true,subtree:true}); }catch(e){}
  })();
  var DM=mkDrop("duaMenu","icoDua");
  var DU=mkDrop("duaDrop",null);
  if(DU){
    var DQ=document.getElementById("ddQ"), DO=document.getElementById("ddOcc"), DD=document.getElementById("ddDup"), DL=document.getElementById("ddList");
    var DUAS=null, DUP={}, loadedD=false;
    function dload(){
      if(loadedD) return;
      loadedD=true;
      DL.innerHTML='<div class="dst">بنجهّب الأدعية…</div>';
      Promise.all([ fetch(ver("duas.json"),{cache:"no-store"}).then(function(r){return r.json();}),
                    fetch(ver("occasions.json"),{cache:"no-store"}).then(function(r){return r.json();}).catch(function(){return null;}),
                    fetch(ver("duas-overlap.json"),{cache:"no-store"}).then(function(r){return r.json();}).catch(function(){return null;}) ]).then(function(a){
        DUAS=a[0]||[]; var occ=a[1], ov=a[2]||[];
        ov.forEach(function(r){ var f=String(r.flag||""), mt=String(r.match||""); if((mt==="exact"||mt==="strong")&&f!=="different") DUP[r.duas_index]=r; });
        var counts={};
        DUAS.forEach(function(x){ (x.occasions||[]).forEach(function(o){ counts[o]=(counts[o]||0)+1; }); });
        var opts='<option value="all">كل الأبواب ('+ar(DUAS.length)+')</option>';
        ((occ&&occ.occasions)||[]).forEach(function(o){ var nm=o.name||o.title||o.id; if(!counts[nm]) return; opts+='<option value="'+esc(nm)+'">'+esc(nm)+' ('+ar(counts[nm])+')</option>'; });
        DO.innerHTML=opts;
        try{
          var na=DUAS.filter(function(x){ return !!x.audio; }).length;
          var a1=document.getElementById("dmAudio"); var sb=a1?a1.querySelector(".sub"):null;
          if(sb) sb.textContent=(window.__isEn()?(na+" duas with audio out of "+DUAS.length):(ar(na)+" دعاء بصوت من "+ar(DUAS.length)));
        }catch(e){}
        drender();
      }).catch(function(){ DL.innerHTML='<div class="dst">مش قادرين نحمّل الأدعية دلوقتي.</div>'; });
    }
    function drender(){
      if(!DUAS) return;
      var q=norm(DQ.value||""), oc=DO.value, nodup=(DD.value==="no"), out=[];
      DUAS.forEach(function(x,i){
        if(oc!=="all" && (x.occasions||[]).indexOf(oc)<0) return;
        if(nodup && DUP[i]) return;
        if(DD.value==="audio" && !x.audio_ready) return;
        if(q){ var hay=norm((x.text||"")+" "+(x.title||"")+" "+((x.search_terms||[]).join(" "))); if(hay.indexOf(q)<0) return; }
        out.push({i:i,x:x});
      });
      if(!out.length){ DL.innerHTML='<div class="dst">مفيش دعاء بالكلمة دي.</div>'; return; }
      var shown=out.slice(0,30);
      DL.innerHTML='<div class="dst">'+ar(out.length)+' دعاء'+(q?' لـ«'+esc(DQ.value)+'»':'')+' · بنعرض '+ar(shown.length)+'</div>'+
        shown.map(function(r,i){ return '<div class="dr" data-i="'+i+'"><div class="nm">'+esc((window.__duaTitle?window.__duaTitle(r.x):(r.x.title||"دعاء")))+
          '<span class="sub">'+esc(String(r.x.text||"").slice(0,60))+'…</span></div><div class="pr">'+
          (r.x.audio?'<button class="ddplay" type="button" aria-label="اسمع الدعاء">▶</button>':'<span class="dnoaudio">الصوت مش متاح</span>')+(DUP[r.i]?"↗":"")+'</div></div>'; }).join("");
      try{
        shown.slice(0,3).forEach(function(r){ if(r.x&&r.x.audio){ fetch(r.x.audio,{cache:"force-cache",mode:"cors"}).catch(function(){}); } });
      }catch(_pf){}
      Array.prototype.forEach.call(DL.querySelectorAll(".dr"),function(el){
        el.onclick=function(ev){
          var r=shown[+el.getAttribute("data-i")]; if(!r) return;
          var pb=ev.target&&ev.target.closest?ev.target.closest(".ddplay"):null;
          if(pb){
            ev.stopPropagation(); ev.preventDefault();
            if(r.x.audio && typeof window.__aqPlay==="function"){
              try{ window.__aqPlay(r.x.title||"دعاء", r.x.audio, []); }catch(e){}
              pb.textContent="⏸"; setTimeout(function(){ pb.textContent="▶"; },1200);
            }
            return;
          }
          dpick(r);
        };
      });
    }
    function dpick(r){
      DU.panel.hidden=true;
      var tab=document.querySelector('.tab[data-tab="islamic"]'); if(tab) tab.click();
      setTimeout(function(){
        var b=null, q=document.querySelectorAll("#panel-islamic button");
        for(var i=0;i<q.length;i++){ if((q[i].textContent||"").trim()==="الأدعية"){ b=q[i]; break; } }
        if(b) b.click(); else if(window.AQ_ISL_SHOW) window.AQ_ISL_SHOW("doaa");
        setTimeout(function(){
          var want=norm(r.x.title||"");
          var cards=document.querySelectorAll("#islSec-doaa .ititle");
          for(var k=0;k<cards.length;k++){ if(norm(cards[k].textContent)===want){ cards[k].scrollIntoView({block:"center"}); return; } }
          var m=document.getElementById("islSec-doaa"); if(m) m.scrollIntoView({block:"start"});
        },900);
      },420);
    }
    DU.onOpen=function(){ dload(); setTimeout(function(){ try{ DQ.focus(); }catch(e){} },120); };
    window.__openDuaAudio=function(){ DU.open(); DD.value="audio"; drender(); };
    var a1=document.getElementById("dmAudio"); if(a1) a1.onclick=function(){ DM.panel.hidden=true; window.__openDuaAudio(); };
    var a2=document.getElementById("dmRuqya"); if(a2) a2.onclick=function(){ DM.panel.hidden=true; goIsl("الرقية الشرعية"); };
    var a3=document.getElementById("dmAdhan"); if(a3) a3.onclick=function(){ DM.panel.hidden=true; goIsl("الأذان"); };
    DQ.oninput=function(){ clearTimeout(window.__ddT); window.__ddT=setTimeout(drender,160); };
    DO.onchange=drender; DD.onchange=drender;
  }

  /* كل الأيقونات في مكان واحد: زرار واحد في الهيدر يفتح شيت فيه الأدوات كلها */
  (function(){
    var btn=document.getElementById("hdrApps"), row=document.getElementById("hdrIcons");
    if(!btn||!row) return;
    var sheet=document.createElement("div");
    sheet.id="appsSheet"; sheet.hidden=true;
    sheet.innerHTML='<div class="ap-panel" role="dialog" aria-label="كل الأدوات"><div class="ap-h"><b>كل الأدوات</b><button type="button" class="ap-x" aria-label="اقفل">✕</button></div><div class="ap-grid" id="appsGrid"></div></div>';
    document.body.appendChild(sheet);
    var grid=sheet.querySelector("#appsGrid");
    grid.appendChild(row);
    row.style.cssText="display:contents";
    /* الطقس أداة تاسعة جوه الشيت (خطوة لوحدها، من غير أي تغيير تاني في الهيدر) */
    (function(){
      var wx=document.getElementById("wxChip");
      if(!wx || wx.__inSheet) return;
      wx.__inSheet=true;
      var ww=document.createElement("div");
      ww.style.cssText="display:flex;flex-direction:column;align-items:center;gap:2px";
      var wl=document.createElement("span"); wl.className="ap-lbl"; wl.textContent="الطقس";
      ww.appendChild(wx); ww.appendChild(wl); grid.appendChild(ww);
    })();
    /* الوضع الليلي اتنقل جوه الإعدادات › عام (خطوة لوحدها) */
    (function(){
      var th=document.getElementById("themeBtn");
      var gen=document.querySelector('#setDrawer .setpane[data-setp="general"]');
      if(!th || !gen || th.__inSet) return;
      th.__inSet=true;
      var r=document.createElement("div"); r.className="setrow";
      var k=document.createElement("span"); k.className="setk"; k.textContent="الوضع الليلي";
      r.appendChild(k); r.appendChild(th); gen.appendChild(r);
    })();
    var LBL={icoGold:"الذهب",icoFuel:"البنزين",icoCur:"العملة",icoRadio:"الراديو",icoMushaf:"القرآن",icoDua:"الأدعية",icoMed:"الأدوية",pbCity:"الإعدادات"};
    var rb=document.getElementById("icoRadio");
    if(rb && !rb.__wired){ rb.__wired=true; rb.addEventListener("click",function(){ var pb=document.getElementById("pbPlay"); if(pb) pb.click(); }); }
    Array.prototype.forEach.call(row.children,function(b){
      if(!b.id || !LBL[b.id]) return;
      if(b.querySelector(".ap-lbl")) return;
      var sp=document.createElement("span"); sp.className="ap-lbl"; sp.textContent=LBL[b.id];
      var wrap=document.createElement("div");
      wrap.style.cssText="display:flex;flex-direction:column;align-items:center;gap:2px";
      b.parentNode.insertBefore(wrap,b); wrap.appendChild(b); wrap.appendChild(sp);
    });
    function close(){ sheet.hidden=true; btn.setAttribute("aria-expanded","false"); }
    function open(){ sheet.hidden=false; btn.setAttribute("aria-expanded","true"); }
    btn.onclick=function(e){ e.stopPropagation(); if(sheet.hidden) open(); else close(); };
    sheet.querySelector(".ap-x").onclick=close;
    /* الإغلاق لازم يحصل قبل ما الأيقونة تشتغل — وإلا الشيت (z 9600) بيغطي القايمة (z 330) */
    sheet.addEventListener("click",function(e){
      if(e.target===sheet){ close(); return; }
      var b=e.target.closest && e.target.closest(".hico");
      if(b) close();
    },true);
    document.addEventListener("keydown",function(e){ if(e.key==="Escape"&&!sheet.hidden) close(); });
    window.__appsOpen=open; window.__appsClose=close;
    var cb2=document.getElementById("hdrCompactApps");
    if(cb2) cb2.onclick=function(e){ e.stopPropagation(); open(); };
  })();

  function goIsl(label){
    var tab=document.querySelector('.tab[data-tab="islamic"]'); if(tab) tab.click();
    setTimeout(function(){
      var q=document.querySelectorAll("#panel-islamic button, #prayerBar button");
      for(var i=0;i<q.length;i++){ if((q[i].textContent||"").trim()===label){ q[i].click(); return; } }
      if(label==="الأذان"){ var ac=document.getElementById("adhanCard"); if(ac){ ac.scrollIntoView({block:"center"}); var bb=ac.querySelector("button,a"); if(bb) bb.click(); } }
    },420);
  }
  window.__goIsl=goIsl;

  /* قسم الأدعية مكانش بيحمّل بياناته أبدًا: AQ_DUAS_LOAD معرّفة ومش مستدعاة في أي مكان */
  var duasLoaded=false;
  function ensureDuas(){
    var sec=document.getElementById("islSec-doaa");
    if(!sec || sec.hidden || duasLoaded) return;
    if(typeof window.AQ_DUAS_LOAD!=="function") return;
    duasLoaded=true; try{ window.AQ_DUAS_LOAD(); }catch(e){ duasLoaded=false; }
  }
  setInterval(ensureDuas,700);
  document.addEventListener("click",function(){ setTimeout(ensureDuas,500); },true);
  window.__ensureDuas=ensureDuas;
})();

;

(function(){
  var sheet=document.getElementById("dateSheet"); if(!sheet) return;
  var nowEl=document.getElementById("dClockNow"), apEl=document.getElementById("dClockAP"), pray=document.getElementById("dPray");
  if(!nowEl||!pray) return;
  var ORD=[["Fajr","الفجر"],["Dhuhr","الظهر"],["Asr","العصر"],["Maghrib","المغرب"],["Isha","العشاء"]];
  var t=null;
  function ar(v){ return String(v).replace(/[0-9]/g,function(d){ return "\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669"[+d]; }); }
  function mins(x){ var p=String(x||"").split(":"); return (parseInt(p[0],10)||0)*60+(parseInt(p[1],10)||0); }
  function getT(){ try{ var c=JSON.parse(localStorage.getItem("aq_prayer")||"null"); return (c&&c.timings)?c.timings:null; }catch(e){ return null; } }
  function paint(){
    var d=new Date(), hh=d.getHours(), mm=d.getMinutes(), ss=d.getSeconds(), h12=hh%12||12;
    nowEl.textContent=ar(("0"+h12).slice(-2))+":"+ar(("0"+mm).slice(-2))+":"+ar(("0"+ss).slice(-2));
    try{
      var hh2=document.getElementById("dHourHand"), mh=document.getElementById("dMinHand"), sh=document.getElementById("dSecHand");
      if(hh2&&mh&&sh){
        var hAng=((hh%12)+mm/60)*30, mAng=(mm+ss/60)*6, sAng=ss*6;
        function setHand(el,ang,len){ el.setAttribute("x2", String(50+len*Math.sin(ang*Math.PI/180)).slice(0,5)); el.setAttribute("y2", String(50-len*Math.cos(ang*Math.PI/180)).slice(0,5)); }
        setHand(hh2,hAng,23); setHand(mh,mAng,32); setHand(sh,sAng,36);
      }
    }catch(e){}
    apEl.textContent=hh<12?"صباحًا":"مساءً";
    var T=getT();
    if(!T){ pray.innerHTML='<div class="drow"><span class="dk">مواقيت الصلاة</span><span class="dv">مش متاحة دلوقتي</span></div>'; return; }
    var cur=hh*60+mm, next=null, nextM=0, html="";
    ORD.forEach(function(o){
      var v=T[o[0]]||""; var m=mins(v);
      if(m>cur && !next){ next=o; nextM=m; }
      html+='<div class="drow"><span class="dk">'+o[1]+'</span><span class="dv">'+(v?ar(v):"—")+'</span></div>';
    });
    if(!next){ next=["Fajr","الفجر"]; nextM=mins(T.Fajr)+1440; }
    var left=Math.max(0,nextM-cur), h2=Math.floor(left/60), m2=left%60;
    html+='<div class="drow"><span class="dk">الجاي: '+next[1]+'</span><span class="dv" style="color:var(--brand,#0a7c5a);font-weight:900">باقي '+ar(h2)+':'+ar(("0"+m2).slice(-2))+'</span></div>';
    pray.innerHTML=html;
  }
  function start(){ if(t) return; paint(); t=setInterval(paint,1000); }
  function stop(){ if(t){ clearInterval(t); t=null; } }
  ["pbDate","clockDate"].forEach(function(id){ var b=document.getElementById(id); if(b) b.addEventListener("click",function(){ setTimeout(start,80); }); });
  var cl=document.getElementById("dateClose"); if(cl) cl.addEventListener("click",stop);
  document.addEventListener("click",function(){ if(sheet.hidden) stop(); },true);
  document.addEventListener("keydown",function(e){ if(e.key==="Escape") stop(); });
  window.__dClockStart=start; window.__dClockStop=stop;
})();

;
/* ==== js/blk-09.js ==== */

(function(){
  var sheet=document.getElementById('clkSheet'); if(!sheet) return;
  var face=document.getElementById('clkFace'); if(!face) return;
  var NS='http://www.w3.org/2000/svg';
  function mk(t,attrs,parent){ var e=document.createElementNS(NS,t); for(var k in attrs) e.setAttribute(k,attrs[k]); if(parent) parent.appendChild(e); return e; }
  /* أرقام ١٢ ٣ ٦ ٩ للشكل ١ و٢ و٨ */
  var nums=mk('g',{id:'skNums'},face);
  [[12,100,30],[3,172,104],[6,100,180],[9,28,104]].forEach(function(p){
    var t=mk('text',{x:p[1],y:p[2],'text-anchor':'middle','font-size':'14'},nums);
    t.textContent=String(p[0]).replace(/[0-9]/g,function(d){ return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[+d]; });
  });
  nums.style.display='none';
  /* قوس الثواني (٣) — SVG مستقل حوالين الرقم الكبير */
  var dig0=document.getElementById('clkDig');
  var arcSvg=document.createElementNS(NS,'svg');
  arcSvg.setAttribute('viewBox','0 0 200 200'); arcSvg.id='skArcSvg';
  arcSvg.style.cssText='display:none;width:200px;height:200px;margin:2px auto -150px;position:relative;z-index:1';
  var arc=mk('circle',{id:'skArc',cx:'100',cy:'100',r:'92',fill:'none',stroke:'#22d3ee','stroke-width':'4','stroke-linecap':'round','stroke-dasharray':'578','stroke-dashoffset':'578',transform:'rotate(-90 100 100)'},arcSvg);
  var arcBg=mk('circle',{cx:'100',cy:'100',r:'92',fill:'none',stroke:'rgba(255,255,255,.10)','stroke-width':'4'},arcSvg);
  if(dig0&&dig0.parentNode) dig0.parentNode.insertBefore(arcSvg,dig0);
  arc.style.display='';
  /* حلقات (٦) */
  var rings=mk('g',{id:'skRings'},face);
  var R=[[86,'#f2b544',1],[70,'#22d3ee',1],[54,'#f472b6',1]];
  var ringEls=R.map(function(r){
    var c=mk('circle',{cx:'100',cy:'100',r:r[0],fill:'none',stroke:r[1],'stroke-width':'6','stroke-linecap':'round','stroke-dasharray':'1 999',opacity:'.9'},rings);
    return c;
  });
  rings.style.display='none';
  /* شرائط (١٠) */
  var page=document.querySelector('.clkpage[data-clkpage="clock"]');
  if(page){
    var bars=document.createElement('div'); bars.id='skBars';
    bars.innerHTML='<div><div class="sklab"><span>\u0633\u0627\u0639\u0629</span><span id="skVh"></span></div><div class="skb h"><i id="skBh"></i></div></div>'+
      '<div><div class="sklab"><span>\u062f\u0642\u064a\u0642\u0629</span><span id="skVm"></span></div><div class="skb m"><i id="skBm"></i></div></div>'+
      '<div><div class="sklab"><span>\u062b\u0627\u0646\u064a\u0629</span><span id="skVs"></span></div><div class="skb s"><i id="skBs"></i></div></div>';
    var digEl=document.getElementById('clkDig');
    if(digEl&&digEl.parentNode) digEl.parentNode.insertBefore(bars,digEl.nextSibling);
    var sb=document.createElement('div'); sb.id='skSecBar'; sb.innerHTML='<i></i>';
    if(digEl&&digEl.parentNode) digEl.parentNode.insertBefore(sb,digEl);
  }
  /* تحديث الشكل عند كل تغيّر في الرقم — من غير مؤقت إضافي */
  function tick(){
    var d=document.getElementById('clkDig'); var txt=(d&&d.textContent)||'';
    var p=txt.split(':'); if(p.length<3) return;
    var toN=function(s){ return parseInt(String(s).replace(/[\u0660-\u0669]/g,function(c){ return String(c.charCodeAt(0)-0x0660); }),10)||0; };
    var h=toN(p[0]), m=toN(p[1]), sec=toN(p[2]);
    if(arc) arc.setAttribute('stroke-dashoffset', String(578-578*sec/60));
    if(ringEls[0]) ringEls[0].setAttribute('stroke-dasharray', (2*Math.PI*86*sec/60).toFixed(1)+' 999');
    if(ringEls[1]) ringEls[1].setAttribute('stroke-dasharray', (2*Math.PI*70*(m+sec/60)/60).toFixed(1)+' 999');
    if(ringEls[2]) ringEls[2].setAttribute('stroke-dasharray', (2*Math.PI*54*((h%12)+m/60)/12).toFixed(1)+' 999');
    var bh=document.getElementById('skBh'), bm=document.getElementById('skBm'), bs=document.getElementById('skBs');
    if(bh){ bh.style.width=(100*(h%12)/12)+'%'; bm.style.width=(100*m/60)+'%'; bs.style.width=(100*sec/60)+'%'; }
    var vh=document.getElementById('skVh'), vm=document.getElementById('skVm'), vs=document.getElementById('skVs');
    if(vh){ vh.textContent=p[0]; vm.textContent=p[1]; vs.textContent=p[2]; }
    var sb2=document.querySelector('#skSecBar i'); if(sb2) sb2.style.width=(100*sec/60)+'%';
  }
  var dig=document.getElementById('clkDig');
  if(dig){ new MutationObserver(tick).observe(dig,{childList:true,characterData:true,subtree:true}); }
  window.addEventListener('aq-lang',function(){ setTimeout(tick,60); });
  tick();
  window.__clkSkin=function(n){ document.documentElement.setAttribute('data-clock-skin',String(n)); nums.style.display=(n===2||n===8||n===1)?'':'none'; arcSvg.style.display=(n===3)?'block':'none'; rings.style.display=(n===6)?'':'none'; tick(); };
})();

;

(function(){
  var isl=document.getElementById('panel-islamic'), qp=document.getElementById('panel-quran');
  if(!isl||!qp) return;
  var isEn=function(){ try{ return (localStorage.getItem('aq_lang')||'ar')==='en'; }catch(e){ return false; } };
  var T=function(a,e){ return isEn()?e:a; };
  function islOpen(){ return !!(isl && !isl.hidden); }
  function qOpen(){ return !!(qp && !qp.hidden); }
  function anySec(){ var n=false; ['quran','adhkar','doaa','ruqya','zad','skinah','plans'].forEach(function(k){ var m=document.getElementById('islSec-'+k); if(m&&!m.hidden) n=true; }); return n; }
  function mkBack(host,id){
    var b=document.createElement('button'); b.type='button'; b.id=id||'islNavBack'; b.className='qr-btn';
    b.style.cssText='min-height:40px;margin:0 0 8px;width:100%;font-weight:900';
    b.textContent=T('\u2039 \u0631\u062c\u0648\u0639','\u2039 Back');
    b.onclick=function(){ goBack(); };
    host.insertBefore(b, host.firstChild);
    return b;
  }
  var back1=null, back2=null;
  function ensure(){
    /* الزرار بقى واحد عايم في السكريبت الجديد */
  }
  function goBack(){
    if(qOpen()){
      if(window.__qrMode && window.__qrMode!=='__chooser'){ if(window.__qrChooser){ window.__qrChooser(); return; } }
      var t=document.querySelector('.tab[data-tab="islamic"]'); if(t){ t.click(); setTimeout(function(){ var r=document.getElementById('islSectionsRow'); if(r) r.scrollIntoView({block:'center'}); },200); }
      return;
    }
    if(islOpen()){
      /* المعيار: هل المستخدم دخل قسم فعلاً؟ (مش هل ماونت مفتوح — Quran mount بيفضل ظاهر عند الشبكة) */
      var _anyOpen=!!window.__islPicked;
      /* adWrap ممكن يفضل display:block من زيارة قديمة — المعيار هو القسم نفسه */
      var _adSec=document.getElementById('islSec-adhkar');
      if(_adSec && !_adSec.hidden) _anyOpen=true;
      if(!_anyOpen){ window.__islPicked=0; if(window.__goHome){ window.__goHome(); } return; }   /* مفيش مستوى مفتوح → ارجع للرئيسية */
      try{ var ch=document.getElementById('qrLevels'); if(ch) ch.hidden=true; }catch(e){}
      try{ var iq=document.getElementById('islQuranRow'); if(iq) iq.hidden=true; }catch(e){}
      try{ var aw3=document.getElementById('adWrap'); if(aw3) aw3.style.display='none'; }catch(e){}
      window.__islPicked=0;
      if(window.__onlyIsl) window.__onlyIsl(null);
      try{ document.querySelectorAll('#islSectionsRow button').forEach(function(b){ b.classList.remove('on'); }); }catch(e){}
      var aw=document.getElementById('adWrap'); if(aw) aw.style.display='none';
      var qr=document.getElementById('quranReader'); if(qr) qr.style.display='none';
      var r=document.getElementById('islSectionsRow'); if(r) r.scrollIntoView({block:'center'});
    }
  }
  function sync(){
    ensure();
    if(back1) back1.hidden = !islOpen();
    if(back2) back2.hidden = !qOpen();
  }
  setInterval(sync, 700);
  sync();
  document.addEventListener('keydown', function(e){
    if(e.key!=='Escape') return;
    if(!islOpen() && !qOpen()) return;
    var t=e.target||{}, tag=(t.tagName||'').toLowerCase();
    if(tag==='input'||tag==='textarea'||tag==='select'||t.isContentEditable) return;
    if(document.getElementById('clkSheet') && !document.getElementById('clkSheet').hidden) return;
    e.preventDefault(); e.stopImmediatePropagation(); goBack();
  }, true);
  window.addEventListener('aq-lang', function(){ if(back1) back1.textContent=T('\u2039 \u0631\u062c\u0648\u0639','\u2039 Back'); if(back2) back2.textContent=T('\u2039 \u0631\u062c\u0648\u0639','\u2039 Back'); });
})();

;

(function(){
  var isl=document.getElementById('panel-islamic'); if(!isl) return;
  var isEn=function(){ try{ return (localStorage.getItem('aq_lang')||'ar')==='en'; }catch(e){ return false; } };
  var T=function(a,e){ return isEn()?e:a; };
  function addClear(){
    ['adhkar','doaa'].forEach(function(k){
      var m=document.getElementById('islSec-'+k); if(!m) return;
      if(m.querySelector('.islClear')) return;
      var b=document.createElement('button'); b.type='button'; b.className='qr-btn islClear';
      b.style.cssText='min-height:40px;margin:0 0 8px;font-weight:900';
      b.textContent=T('امسح الفلاتر','Clear filters');
      b.onclick=function(){
        try{ document.querySelectorAll('#islSec-'+k+' .chip.on, #islSec-'+k+' .chip.active, #islSec-'+k+' .qr-chip[aria-pressed="true"]').forEach(function(c){ c.classList.remove('on'); c.classList.remove('active'); });
          var all=document.querySelector('#islSec-'+k+' [data-cat="all"], #islSec-'+k+' [data-a="all"], #islSec-'+k+' .chip');
          if(all) all.click();
          var first=document.querySelectorAll('#islSec-'+k+' .chip');
          if(first.length) first[0].click();
        }catch(e){}
      };
      m.insertBefore(b, m.firstChild);
    });
  }
  setInterval(addClear, 1200); addClear();
})();

;
/* ==== js/blk-10.js ==== */

(function(){
  var face=document.getElementById('clkFace'); if(!face) return;
  var NS='http://www.w3.org/2000/svg';
  function mk(t,a,par){ var e=document.createElementNS(NS,t); for(var k in a) e.setAttribute(k,a[k]); if(par) par.appendChild(e); return e; }
  var CITIES=[['القاهرة','Africa/Cairo'],['الرياض','Asia/Riyadh'],['دبي','Asia/Dubai'],['لندن','Europe/London'],['نيويورك','America/New_York'],['طوكيو','Asia/Tokyo'],['إستانبول','Europe/Istanbul'],['برلين','Europe/Berlin']];
  var ring=mk('g',{id:'skRing'},face);
  var nodes=CITIES.map(function(c,i){
    var ang=(i*(360/CITIES.length)-90)*Math.PI/180, r=95;
    var x=100+Math.cos(ang)*r, y=100+Math.sin(ang)*r;
    var g=mk('g',{},ring);
    var nm=mk('text',{x:x.toFixed(1),y:(y-2).toFixed(1),'text-anchor':'middle','font-size':'6.2',fill:'#9fb9bd'},g);
    nm.textContent=c[0];
    var tm=mk('text',{x:x.toFixed(1),y:(y+6).toFixed(1),'text-anchor':'middle','font-size':'6.6',fill:'#eaf6f7','font-weight':'900'},g);
    tm.textContent='--:--';
    return {tz:c[1], el:tm};
  });
  function toAr(n){ return String(n).replace(/[0-9]/g,function(d){ return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[+d]; }); }
  function upd(){
    var _sk=document.documentElement.getAttribute('data-clock-skin'); if(_sk!=='13') return;
    var now=new Date();
    nodes.forEach(function(n){
      try{ var f=new Intl.DateTimeFormat('en-GB',{timeZone:n.tz,hour:'2-digit',minute:'2-digit',hour12:false}).format(now).split(':');
        n.el.textContent=toAr(f[0])+':'+toAr(f[1]); }catch(e){}
    });
  }
  var dig=document.getElementById('clkDig');
  if(dig) new MutationObserver(upd).observe(dig,{childList:true,characterData:true,subtree:true});
  var prev=window.__clkSkin;
  window.__clkSkin=function(n){ if(prev) prev(n); ring.style.display=(n===13)?'':'none'; upd(); };
  upd();
})();

;

(function(){
  var sheet=document.getElementById('clkSheet'); if(!sheet) return;
  var SKINS=[1,2,3,4,5,6,7,8,9,10,11,13];
  var isEn=function(){ try{ return (localStorage.getItem('aq_lang')||'ar')==='en'; }catch(e){ return false; } };
  var T=function(a,e){ return isEn()?e:a; };
  var bar=document.createElement('div'); bar.id='clkSkinBar';
  bar.style.cssText='display:flex;align-items:center;justify-content:center;gap:10px;padding:0 12px 8px';
  var prev=document.createElement('button'); prev.type='button'; prev.className='clkbtn'; prev.style.cssText='flex:0 0 44px;min-height:36px;font-weight:900'; prev.textContent='\u2039';
  var lbl=document.createElement('span'); lbl.style.cssText='font-size:.78rem;font-weight:900;color:var(--muted)';
  var next=document.createElement('button'); next.type='button'; next.className='clkbtn'; next.style.cssText='flex:0 0 44px;min-height:36px;font-weight:900'; next.textContent='\u203a';
  bar.appendChild(prev); bar.appendChild(lbl); bar.appendChild(next);
  var tabs=sheet.querySelector('.clktabs'); if(tabs&&tabs.parentNode) tabs.parentNode.insertBefore(bar,tabs);
  function cur(){ try{ return parseInt(localStorage.getItem('clock_skin')||'0',10)||0; }catch(e){ return 0; } }
  function apply(n){
    if(window.__clkSkin) window.__clkSkin(n);
    else document.documentElement.setAttribute('data-clock-skin',String(n));
    try{ localStorage.setItem('clock_skin',String(n)); }catch(e){}
    var i=SKINS.indexOf(n);
    lbl.textContent=T('الشكل ','Skin ')+(i>=0?i+1:0)+' / '+SKINS.length;
  }
  function step(d){
    var n=cur(); var i=SKINS.indexOf(n);
    if(i<0) i=0;
    i=(i+d+SKINS.length)%SKINS.length;
    apply(SKINS[i]);
  }
  prev.onclick=function(e){ e.preventDefault(); step(-1); };
  next.onclick=function(e){ e.preventDefault(); step(1); };
  var saved=cur(); if(saved) apply(saved);
  var ob=document.getElementById('pbClock');
  if(ob) ob.addEventListener('click',function(){ var n=cur(); if(n) setTimeout(function(){ apply(n); },60); });
  window.__clkApplySkin=apply;
})();

;

(function(){
  var isEn=function(){ try{ return (localStorage.getItem('aq_lang')||'ar')==='en'; }catch(e){ return false; } };
  var T=function(a,e){ return isEn()?e:a; };
  function panels(){ return {isl:document.getElementById('panel-islamic'), qr:document.getElementById('panel-quran')}; }
  /* ---------- زرار رجوع واحد عايم (id واحد، ٤٤px) ---------- */
  var bk=document.createElement('button');
  bk.type='button'; bk.id='islNavBack'; bk.className='qr-btn';
  bk.style.cssText='position:fixed;bottom:74px;inset-inline-start:12px;z-index:940;min-height:44px;padding:0 14px;border-radius:999px;box-shadow:0 6px 18px rgba(0,0,0,.28);font-weight:900;display:none';
  bk.textContent=T('‹ رجوع','‹ Back');
  /* شال الأب الزرار العايم: fixed فوق المحتوى = بيغطي كروت وفورمات. الرجوع من الهيدر + Esc. */
  /* document.body.appendChild(bk); */
  function goBack(){
    var p=panels();
    if(p.qr && !p.qr.hidden){
      if(window.__qrMode && window.__qrChooser){ window.__qrChooser(); return; }
      var t=document.querySelector('.tab[data-tab="islamic"]'); if(t){ t.click(); return; }
    }
    if(p.isl && !p.isl.hidden){
      var any=false;
      ['quran','adhkar','doaa','ruqya','zad','skinah','plans'].forEach(function(k){ var m=document.getElementById('islSec-'+k); if(m&&!m.hidden) any=true; });
      var aw=document.getElementById('adWrap'); if(aw && aw.style.display!=='none' && aw.style.display!=='') any=true;
      if(!any){ if(window.__goHome) window.__goHome(); return; }
      var ch=document.getElementById('qrLevels'); if(ch) ch.hidden=true;
      if(window.__onlyIsl) window.__onlyIsl(null);
      var aw2=document.getElementById('adWrap'); if(aw2) aw2.style.display='none';
      var qr=document.getElementById('quranReader'); if(qr) qr.style.display='none';
      try{ document.querySelectorAll('#islSectionsRow button').forEach(function(b){ b.classList.remove('on'); }); }catch(e){}
      var r=document.getElementById('islSectionsRow'); if(r) r.scrollIntoView({block:'center'});
    }
  }
  bk.onclick=goBack;
  function sync(){
    var p=panels();
    var on=!!((p.isl&&!p.isl.hidden)||(p.qr&&!p.qr.hidden));
    bk.style.display=on?'block':'none';
  }
  setInterval(sync,600); sync();
  document.addEventListener('keydown',function(e){
    if(e.key!=='Escape') return;
    var p=panels(); if(!((p.isl&&!p.isl.hidden)||(p.qr&&!p.qr.hidden))) return;
    var cs=document.getElementById('clkSheet'); if(cs && !cs.hidden) return;
    var t=e.target||{}, tag=(t.tagName||'').toLowerCase();
    if(tag==='input'||tag==='textarea'||tag==='select'||t.isContentEditable) return;
    e.preventDefault(); e.stopImmediatePropagation(); goBack();
  },true);
  /* ---------- «امسح الفلاتر» لأذكار وأدعية ---------- */
  function addClear(){
    [['adhkar','adWrap'],['doaa','islSec-doaa']].forEach(function(pair){
      var host=document.getElementById(pair[1]); if(!host) return;
      var chips=host.querySelector('.adchips, .chips, .ccr'); if(!chips) return;
      if(host.querySelector('.islClear')) return;
      var b=document.createElement('button'); b.type='button'; b.className='chip islClear';
      b.style.cssText='min-height:40px;margin:0 0 8px;font-weight:900';
      b.textContent=T('امسح الفلاتر','Clear filters');
      b.onclick=function(){
        try{
          var all=chips.querySelector('button');
          if(all) all.click();
          chips.querySelectorAll('button.on,button.active').forEach(function(c){ c.classList.remove('on'); c.classList.remove('active'); });
        }catch(e){}
      };
      chips.parentNode.insertBefore(b, chips);
    });
  }
  setInterval(addClear, 1200); addClear();
})();

;
/* ==== js/blk-11.js ==== */

/* رجوع من مستوى القرآن للشبكة السبعة — من زرار الهيدر نفسه، من غير أي زرار عايم */
(function(){
  var btn=document.getElementById('hdrBackCardsTop'); if(!btn) return;
  function inLevel(){
    /* «جوه القرآن» = لوحة القرآن ظاهرة (أي مستوى) — مش فلاج المود */
    var q=document.getElementById('panel-quran'), i=document.getElementById('panel-islamic');
    var qv=!!(q && !q.hidden && q.offsetParent!==null);
    return qv || !!window.__qrMode;
  }
  function label(){
    var want=inLevel()?'القرآن':'الأقسام';
    var cur=(btn.textContent||'').replace(/[\u200f\s]/g,'');
    if(cur!=='‹'+want && cur!=='<'+want){ btn.innerHTML='<span aria-hidden="true">‹</span> '+want; }
  }
  setInterval(label,400); label();
  /* capture على المستند: بيشتغل قبل أي هاندلر متسجّل على الزرار نفسه */
  document.addEventListener('click',function(e){
    var t=e.target&&e.target.closest?e.target.closest('#hdrBackCardsTop'):null;
    if(!t) return;
    if(!inLevel()) return;
    e.preventDefault(); e.stopImmediatePropagation();
    try{ window.__qrMode=null; if(window.__qrChooser) window.__qrChooser(); }catch(_){}
    var t=document.querySelector('.tab[data-tab="islamic"]'); if(t){ t.click(); }
    setTimeout(function(){
      try{ if(window.__onlyIsl) window.__onlyIsl(null); }catch(_){}
      var r=document.getElementById('islSectionsRow'); if(r){ try{ r.scrollIntoView({block:'center'}); }catch(_){} }
    },220);
  },true);
})();

;

/* زرار «اسألني» العايم: يختفي وانت نازل في القايمة ويرجع لما تطلع — عشان ميغطيش شارات الكروت */
(function(){
  var last=0;
  function fab(){ return document.getElementById('lq-fab'); }
  window.addEventListener('scroll',function(){
    var f=fab(); if(!f) return;
    var y=window.scrollY||document.documentElement.scrollTop||0;
    if(y>last+36){ f.classList.add('lq-hide'); }
    else if(y<last-36){ f.classList.remove('lq-hide'); }
    last=y;
  },{passive:true});
})();

;

/* أي صورة مش محدّد لها تحميل: تتأجل لحد ما تقرب من الشاشة + فك ترميز غير حاجز */
(function(){
  function tag(root){
    var list=(root||document).querySelectorAll? (root||document).querySelectorAll('img:not([loading])') : [];
    for(var i=0;i<list.length;i++){ list[i].setAttribute('loading','lazy'); list[i].setAttribute('decoding','async'); }
  }
  tag(document);
  document.addEventListener('DOMContentLoaded',function(){ tag(document); });
  var n=0; var t=setInterval(function(){ tag(document); if(++n>20) clearInterval(t); },1500);
  try{ new MutationObserver(function(m){ m.forEach(function(x){ x.addedNodes&&x.addedNodes.forEach&&x.addedNodes.forEach(function(nd){ if(nd.nodeType===1) tag(nd); }); }); }).observe(document.documentElement,{childList:true,subtree:true}); }catch(e){}
})();

;

/* «اسألني» بقى عنصر في الشريط السفلي — مفيش زرار عايم فوق المحتوى */
(function(){
  function move(){
    var f=document.getElementById('lq-fab'), bar=document.getElementById('bottombar');
    if(!f||!bar||f.__moved||f.parentElement===bar) { if(f&&bar&&f.parentElement===bar) f.__moved=1; return; }
    f.__moved=1; f.className='bbtn'; f.removeAttribute('style');
    bar.insertBefore(f, bar.firstChild);
  }
  var n=0; var t=setInterval(function(){ move(); if(++n>40) clearInterval(t); },500);
  document.addEventListener('DOMContentLoaded',move);
  try{ new MutationObserver(move).observe(document.documentElement,{childList:true,subtree:true}); }catch(e){}
})();

;

/* التاب النشط في شريط قسم الأدوية يتزحلق لحد ما يبان */
(function(){
  function reveal(){
    var nav=document.getElementById('medSubnav'); if(!nav) return;
    var on=nav.querySelector('button.on'); if(!on) return;
    var nr=nav.getBoundingClientRect(), or_=on.getBoundingClientRect();
    if(or_.left<nr.left+4 || or_.right>nr.right-4){ try{ on.scrollIntoView({block:'nearest',inline:'center'}); }catch(e){} }
  }
  document.addEventListener('click',function(e){
    var b=e.target&&e.target.closest?e.target.closest('#medSubnav button'):null;
    if(b) setTimeout(reveal,60);
  },true);
  setTimeout(reveal,800);
})();

;
