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
    var pr=a.play();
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
      var p=a.play();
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
    var bar=document.querySelector(".hdr-bar") || document.querySelector("header.top");
    var pb=document.getElementById("pbPlay");
    var host=bar||(pb&&pb.parentNode?pb.parentNode:null);
    if(!host || document.getElementById("adhanCard")) return;
    card=document.createElement("div");
    card.id="adhanCard"; card.className="adhan-hdr";
    card.innerHTML='<button type="button" class="go" id="adhanGo" aria-label="اسمع الأذان">▶ الأذان</button>'
      + '<label class="sw"><input type="checkbox" id="adhanAuto" checked> <span id="adhanSwText">أذان تلقائي</span></label>'
      + '<select id="adhanVoice" aria-label="اختار المؤذن"></select>'
      + '<span id="adhanTitle" hidden>الأذان</span><span class="tag" id="adhanTag" hidden>تلقائي</span>'
      + '<div class="nx" id="adhanNext" hidden></div><div class="hint" id="adhanHint" hidden></div>';
    var anchor=document.getElementById("hdrCmd");
    if(bar && anchor && anchor.nextSibling) host.insertBefore(card, anchor.nextSibling);
    else if(bar) host.insertBefore(card, host.firstChild);
    else if(pb && pb.nextSibling) host.insertBefore(card, pb.nextSibling);
    else host.appendChild(card);
    els.sel=card.querySelector("#adhanVoice");
    els.auto=card.querySelector("#adhanAuto");
    els.go=card.querySelector("#adhanGo");
    els.next=card.querySelector("#adhanNext");
    els.tag=card.querySelector("#adhanTag");
    els.hint=card.querySelector("#adhanHint");
    els.title=card.querySelector("#adhanTitle");
    els.sw=card.querySelector("#adhanSwText");
    fillVoices();
    els.sel.addEventListener("change",function(){
      var v=this.value;
      write(LS_VOICE, v==="auto"?null:v);
      paintCard();
    });
    els.auto.addEventListener("change",function(){
      write(LS_ON, this.checked?"1":"0");
      paintCard();
    });
    els.go.addEventListener("click",function(){
      if(isPlaying()){ stop(); return; }
      var c=cache(), nx=nextPrayer(c);
      var prayer=nx&&nx.p?nx.p.key:"Dhuhr";
      playVoice(pickVoice(prayer,(c&&c.date)||tzNow("Africa/Cairo").date), prayer);
    });
  }
  function fillVoices(){
    if(!els.sel) return;
    var cur=read(LS_VOICE)||"auto";
    var html='<option value="auto">'+T("تلقائي — يتغير كل يوم","Auto — changes daily")+'</option>';
    VOICES.forEach(function(v){
      html+='<option value="'+v.id+'">'+voiceName(v)+(voicePlace(v)?(" — "+voicePlace(v)):"")+'</option>';
    });
    els.sel.innerHTML=html;
    els.sel.value=(cur!=="auto"&&byId(cur))?cur:"auto";
  }
  function buildBar(){
    if(document.getElementById("adhanBar")){ bar=document.getElementById("adhanBar"); return; }
    bar=document.createElement("div");
    bar.id="adhanBar"; bar.setAttribute("role","region"); bar.setAttribute("aria-label","الأذان");
    bar.innerHTML='<button type="button" class="x" id="adhanBarX" aria-label="إيقاف الأذان">✕</button>'
      + '<div class="m"><div class="nm" id="adhanBarName"></div><div class="sb" id="adhanBarSub"></div>'
      + '<div class="tr"><div class="fl" id="adhanBarFill"></div></div></div>'
      + '<button type="button" class="pb hide" id="adhanBarPlay">شغّل الأذان</button>';
    document.body.appendChild(bar);
    document.getElementById("adhanBarX").addEventListener("click",function(ev){ ev.stopPropagation(); stop(); });
    document.getElementById("adhanBarPlay").addEventListener("click",function(ev){
      ev.stopPropagation();
      if(pending){ var p=pending; pending=null; playVoice(p.voice,p.prayer); }
    });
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
  function paintBar(){
    if(!bar) return;
    var nm=bar.querySelector("#adhanBarName"), sb=bar.querySelector("#adhanBarSub"),
        fl=bar.querySelector("#adhanBarFill"), pb=bar.querySelector("#adhanBarPlay");
    if(!nm) return;
    if(barMode==="blocked"||barMode==="error"){
      nm.textContent=barMode==="error"?T("الأذان مش راضي يشتغل","Adhan could not start"):T("دوس لتشغيل الأذان","Tap to play the adhan");
      sb.textContent=pending?(voiceName(pending.voice)+" · "+prayerName(pending.prayer)):T("دوس شغّل الأذان","Tap play to start");
      fl.style.width="0%";
      pb.classList.remove("hide");
      return;
    }
    pb.classList.add("hide");
    if(!playing){ nm.textContent=T("الأذان","Adhan"); sb.textContent=""; fl.style.width="0%"; return; }
    nm.textContent=voiceName(playing.voice);
    var d=(A&&isFinite(A.duration)&&A.duration>0)?A.duration:playing.voice.dur;
    var t=A?A.currentTime:0;
    var mm=Math.floor(t/60), ss=Math.floor(t%60);
    sb.textContent=(playing.prayer?prayerName(playing.prayer)+" · ":"")+num(mm)+":"+pad2num(ss)+(d?(" / "+num(Math.floor(d/60))+":"+pad2num(Math.floor(d%60))):"");
    fl.style.width=(d?Math.min(100,(t/d)*100):0)+"%";
  }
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
    if(els.hint) els.hint.textContent=T("الصوت بيشتغل لوحده وقت الصلاة لو الصفحة مفتوحة. لو المتصفح منع التشغيل، هيظهر زرار «شغّل الأذان». الإيقاف بأي زرار في الكيبورد أو أي لمسة على الشاشة، أو بعلامة ✕.","Plays automatically at prayer time while the page is open. If the browser blocks it, a «Play adhan» button appears. Stop with any key, any tap, or ✕.");
  }

  /* ---------- الجدولة ---------- */
  var lastTry="";
  function tick(){
    var c=cache(); if(!c) return;
    var now=tzNow(c.tz);
    var key=now.date;
    for(var i=0;i<PRAYERS.length;i++){
      var k=PRAYERS[i][0], m=mins(c.timings[k]);
      var delta=now.mins-m;
      if(delta<0 || delta>2) continue;
      var stamp=key+"|"+k;
      if(read(LS_LAST)===stamp || lastTry===stamp) continue;
      lastTry=stamp; write(LS_LAST,stamp);
      if(read(LS_ON)==="0") return;
      playVoice(pickVoice(k,key),k);
      return;
    }
  }
  var timer=null;
  function start(){
    injectCss(); buildCard(); buildBar(); paintCard();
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
