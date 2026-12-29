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
    /* 2026-12-29: كان بيتبني جوه «إسلامي» وبعدين blk-06 بتنقله لتاب «الأذان» بعد 500ms —
       النقل ده كان بيطيّر ٦٥٤px من الصفحة (CLS ٠٫٦٦). بنبنيه في بيته النهائي من الأول. */
    var panel=document.getElementById("panel-adhan")||document.getElementById("panel-islamic");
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
    /* ٢٠٢٦-١٢-٢٩: panel فاضية لحظة البناء → firstChild = null → TypeError عند التحميل (bundle-d 1:491719).
       من غير افتراض إن فيه عنصر قبلها: لو فاضية، sec بتبقى أول عنصر. */
    var _fc = panel.firstChild;
    panel.insertBefore(sec, _fc ? (_fc.nextSibling || _fc) : null);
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
