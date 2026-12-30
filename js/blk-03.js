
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
  function rawTags(x){ var out=[], seen={};
    String(x.tags||"").split(",").forEach(function(t){ t=String(t||"").trim().toLowerCase(); if(t && !seen[t]){ seen[t]=1; out.push(t); } });
    return out; }
  function labelsOf(x){
    var seen={}, out=[];
    String(x.tags||"").split(",").forEach(function(t){ var l=labOf(t); if(l && !seen[l]){ seen[l]=1; out.push(l); } });
    return out;
  }
  function fillTags(){
    if(!tagsBox) return; tagsBox.innerHTML="";
    var groups={}, order=[];
    /* ٢٠٢٦-١٢-٢٩: كان بيجمّع بالاسم المترجم — «Religious» في الإنجليزي مش بيطابق تاج «ديني» فبيرجّع صفر.
       بقى التجميع والفلترة بالمفتاح الخام، والعرض بس مترجم. */
    LIST.forEach(function(x){ rawTags(x).forEach(function(k){ if(!groups[k]){ groups[k]=0; order.push(k); } groups[k]++; }); });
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
    sorted.slice(0,lim).forEach(function(k){
      var l=labOf(k), n=groups[k]||0;
      var b=document.createElement("button"); b.type="button"; b.className="chip"+(CURTAG===k?" active":"");
      var lsp=document.createElement("span");
      if(/^[A-Za-z0-9 ._-]+$/.test(l)) lsp.setAttribute("data-num","1");
      lsp.textContent=l; b.appendChild(lsp); b.appendChild(document.createTextNode(" "+n));
      if(!n && CURTAG!==k){ b.disabled=true; b.style.opacity=".45"; }
      else b.onclick=function(){ CURTAG=(CURTAG===k?"":k); try{ localStorage.setItem("aq_radio_tag",CURTAG); }catch(e){} fillTags(); render(); };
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
          for(var _i=0;_i<got.length;_i++){ if(rawTags(got[_i]).indexOf(CURTAG)>=0){ _has=true; break; } }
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
      return rawTags(x).indexOf(CURTAG)>=0;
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
    /* 2026-12-30 (السبب ٢): الفلتر المحفوظ ما بيرجعش لوحده عند التحميل — كان بيرجّع الشاشة
       مفلترة قبل ما الزائر يلمس حاجة، والأرقام واللابل بيتغيّروا معاه. بيفضل متاح كاقتراح
       («زي آخر مرة») والزائر يختار. */
    try{ baseSnap=loadSaved(); savedSnap=null; }catch(e){ baseSnap=null; savedSnap=null; }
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
  /* 2026-12-30: الكلمة تتطبّق على فلتر القسم نفسه، مش فلتر المتاجر */
  function applyQuery(key,q){
    var MAP={apts:'q',offers:'qo',jobs:'qj',cmp:'qcmp',used:'qused'};
    var id=MAP[key]; if(!id) return false;
    var inp=document.getElementById(id); if(!inp) return false;
    try{
      inp.value=q;
      inp.dispatchEvent(new Event('input',{bubbles:true}));
      inp.dispatchEvent(new Event('change',{bubbles:true}));
      var go=document.getElementById('go'+id.charAt(0).toUpperCase()+id.slice(1)) || document.getElementById('goSearchG');
      return true;
    }catch(e){ return false; }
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
      var r=row({name:s.name,cnt:s.cnt,icon:iconFor(s.key),run:function(){ goSection(s.key,null); if(q&&String(q).trim()) setTimeout(function(){ applyQuery(s.key,q); },420); }});
      frag.appendChild(r);
      if(pref && s===pref) first=r;
      else if(!first) first=r;
    });
    if(!shown && nq) frag.appendChild(head('مفيش قسم بالاسم ده'));
    if(nq.length>=2){
      frag.appendChild(row({go:true,wide:true,icon:ICON.search,name:'ابحث في المتاجر عن «'+String(q).trim()+'»',hint:'عروض',
        run:function(){ doSearch(q); }}));
    }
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
  var ms=document.getElementById('hdrMobSearch'); if(ms){
    ms.addEventListener('click', openPalette);
    /* 2026-12-30: نفس شكل صندوق الكمبيوتر (أبيض) فوق الهيدر الأخضر */
    try{ ms.style.background='#fff'; ms.style.borderColor='#fff'; ms.style.color='#0c2523'; }catch(e){}
  }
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
