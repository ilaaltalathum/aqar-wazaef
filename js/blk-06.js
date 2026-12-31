
(function(){
  var panel=document.getElementById("panel-hadith"); if(!panel) return;
  var BASE=function(){ return (window.ASSETS_BASE||"")+"data/hadith/"; };
  var bookSel=document.getElementById("hdBook"), gradeSel=document.getElementById("hdGrade"),
      q=document.getElementById("hdQ"), body=document.getElementById("hdBody"),
      meta=document.getElementById("hdMeta"), more=document.getElementById("hdMore");
  var MAN=null, BOOK=null, ROWS=[], SHOWN=20, CURBOOK=null, PARTS=[], LP=0, LOADING=false;
  var SHARH={}, SHARH_META=null, SHARH_LOADED={}, SHARH_BUSY=false;
  /* ٢٠٢٦-١٢-٢٩: الشرح بقى شرائح ١٠٠ حديث — كنا بننزّل ١١ ملف = ٥٧ ميجا على أول ضغطة */
  var SHARH_CHUNKS={}, SHARH_MAN=null, SHARH_MAN_BUSY=null, SHARH_MAN_FAIL=false, SHARH_FAIL={};
  var AUDIOBASE="https://raw.githubusercontent.com/ilaaltalathum/aqar-assets/main/audio/hadith/";
  /* الصوت: aqar-assets الأول (الملفات الجديدة هناك)، ولو ٤٠٤ نرجع للمسار المحلي — والنتيجة تتكاش لكل ملف */
  var __AUDCACHE={};
  /* 2026-12-29: الصوت بقى على Hugging Face (الريبو قرب من حده). الترتيب: HF ← aqar-assets ← المحلي.
     HF مسطّح (اسم الملف بس)، والاتنين التانيين بمسار bukhari/. */
  var HFBASE="https://huggingface.co/datasets/ilaaltalathum/aqar-wazaef-hadith-audio/resolve/main/";
  /* ٢٠٢٦-١٢-٣٠: صوت القارئ الآلي (صوت الجهاز) — بديل لما مفيش ملف صوت شغّال، مش بديل عن التسجيل.
     التسجيل الحقيقي هو الأساس دايمًا، والآلي يتقال صريح. ولو المتصفح مفيش فيه صوت عربي
     الزرار يتشال خالص — عربي بلكنة إنجليزي أسوأ من مفيش زرار. */
  var __ARV=null, __ARV_T=0;
  function arVoice(){
    /* مبنكاش «مفيش صوت» للأبد: الأصوات بتوصل متأخرة (voiceschanged) — بنسأل تاني كل ١٫٥ ثانية
       طول ما مفيش صوت عربي، وبنكاش أول ما نلاقيه. */
    if(__ARV) return __ARV;
    var _now=Date.now();
    if(_now-__ARV_T<1500) return __ARV;
    __ARV_T=_now;
    try{
      var vs=(window.speechSynthesis&&window.speechSynthesis.getVoices&&window.speechSynthesis.getVoices())||[];
      for(var i=0;i<vs.length;i++){
        var l=String(vs[i].lang||"").toLowerCase().replace("_","-");
        if(l.indexOf("ar")===0){ __ARV=vs[i]; break; }
      }
    }catch(e){ __ARV=null; }
    return __ARV;
  }
  function ttsOn(){ try{ return !!window.speechSynthesis && !!arVoice(); }catch(e){ return false; } }
  function ttsSpeak(txt,btn){
    var v=arVoice(); if(!v) return false;
    try{
      window.speechSynthesis.cancel();
      var u=new SpeechSynthesisUtterance(String(txt||"").slice(0,20000));
      u.voice=v; u.lang=v.lang||"ar-EG"; u.rate=0.95;
      var lbl=(btn&&btn.getAttribute&&btn.getAttribute("data-lbl"))||"اسمع";
      if(btn&&btn.tagName==="BUTTON"){
        u.onstart=function(){ btn.textContent="⏸ صوت القارئ الآلي"; };
        u.onend=function(){ btn.textContent=lbl; };
        u.onerror=function(){ btn.textContent=lbl; };
      }
      window.speechSynthesis.speak(u); return true;
    }catch(e){ return false; }
  }
  try{
    if(window.speechSynthesis){
      window.speechSynthesis.onvoiceschanged=function(){
        __ARV=null; __ARV_T=0; arVoice();
        try{ if(CURBOOK) render(); }catch(e){}
      };
    }
  }catch(e){}
  function pickAudio(file, cb){
    var key=String(CURBOOK||"")+"/"+String(file||"");
    if(__AUDCACHE[key]){ cb(__AUDCACHE[key]); return; }
    var local="audio/hadith/bukhari/"+file;
    var hf=HFBASE+encodeURIComponent(String(file||""));
    var remote=AUDIOBASE+key;
    var head=function(u){ return fetch(u,{method:"HEAD",cache:"force-cache"}).then(function(r){ return (r&&r.ok)?u:null; }).catch(function(){ return null; }); };
    try{
      head(hf).then(function(u){ return u||head(remote); }).then(function(u){ return u||head(local); }).then(function(u){
        /* ٢٠٢٦-١٢-٣٠: زمان كنا بنرجّع المسار المحلي حتى لو ٤٠٤ — فالزرار يبقى ميت. دلوقتي null = مفيش صوت. */
        __AUDCACHE[key]=u||null; cb(u||null);
      }).catch(function(){ __AUDCACHE[key]=null; cb(null); });
    }catch(e){ cb(null); }
  }
  /* ٢٠٢٦-١٢-٣٠: تشغيل موحّد — الملف المتسجل الأول، ولو مفيش ملف شغّال يقع على صوت القارئ الآلي */
  function hdPlayAudio(a2,btn,ttl,txt){
    pickAudio(a2&&a2.file,function(u){
      if(u && window.__recPlay){ window.__recPlay(u,btn,ttl); return; }
      if(ttsOn() && txt){ if(!ttsSpeak(txt,btn) && btn && btn.tagName==="BUTTON") btn.textContent="الصوت مش متاح"; return; }
      if(btn&&btn.tagName==="BUTTON") btn.textContent="الصوت مش متاح";
    });
  }
  var HDV="read";
  /* 2026-12-30: تاب «مسموع» كان بيرسم ٣٩٥٣ كارت مرة واحدة = ٥٠٢ ألف بكسل على الديسكتوب
     و٦٥٥ ألف على الموبايل. بقى ٥٠ في المرة + «شوف المزيد» (زي تاب «مقروء»). */
  var LSHOWN=50;
  var AUD={}, AUDIOEL=null, PLAYING=null;
  function ar(n){ return String(n).replace(/[0-9]/g,function(d){ return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }
  function esc(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
  function getJson(u){ u=u+(u.indexOf("?")>-1?"&":"?")+"v="+((window.BUILD||document.documentElement.getAttribute("data-build")||"")||Date.now()); return new Promise(function(res,rej){ var x=new XMLHttpRequest(); x.open("GET",u,true); x.responseType="json";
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
    /* مفاتيح فيها حروف (زي ٣٢٠٧a) بتتحوّل NaN وتخلي AUD[n] undefined — نفلترها قبل التحويل */
    var nums=Object.keys(AUD).filter(function(k){ return /^[0-9]+$/.test(String(k)); }).map(Number).sort(function(a,b){ return a-b; });
    if(!nums.length){ host.innerHTML='<div class="hd-card"><div class="hd-t">مفيش صوت للكتاب ده لحد دلوقتي.</div></div>'; return; }
    var byNum={};
    ROWS.forEach(function(x){ var n=Number(x.number); if(!isNaN(n)) byNum[n]=x; });
    var _tot=nums.length;
    var _shown=nums.slice(0,LSHOWN);
    host.innerHTML=_shown.map(function(n){
      var a=AUD[n]; if(!a) return "";
      var t=byNum[n]?String(byNum[n].text_ar||""):"";
      return '<article class="hd-card"><div class="hd-t">'+(t?esc(t.slice(0,300))+(t.length>300?"…":""):("<span class=\"hd-noaudio\">حديث "+ar(n)+" — نصه في جزء لسه مش محمّل</span>"))+'</div>'
        +'<div class="hd-r"><span>حديث '+ar(n)+'</span><span>· '+ar(Math.round(a.dur||0))+' ث</span>'
        +'<button type="button" class="hd-btn" data-play="'+esc(n)+'">اسمع</button></div></article>';
    }).join("");
    if(_tot>_shown.length){
      var _w=document.createElement("div");
      _w.style.cssText="text-align:center;margin:12px 0";
      var _b=document.createElement("button");
      _b.type="button"; _b.className="hd-btn";
      _b.textContent="شوف المزيد (+"+ar(Math.min(50,_tot-_shown.length))+") — بيظهر "+ar(_shown.length)+" من "+ar(_tot);
      _b.onclick=function(){ LSHOWN+=50; renderListen(); };
      _w.appendChild(_b); host.appendChild(_w);
    }
    Array.prototype.forEach.call(host.querySelectorAll("[data-play]"),function(b2){
      b2.onclick=function(){
        var num=b2.getAttribute("data-play"), a2=AUD[num]; if(!a2) return;
        var ttl="حديث "+ar(num)+((BOOK&&BOOK.name_ar)?(" — "+BOOK.name_ar):"");
        var it2=byNum[num];
        hdPlayAudio(a2, b2, ttl, it2?String(it2.text_ar||it2.text||""):"");
      };
    });
  }
  function setHdV(v){
    HDV=v;
    var seg=document.getElementById("hdSeg");
    if(seg) Array.prototype.forEach.call(seg.querySelectorAll(".hd-seg-b"),function(b){ b.classList.toggle("on", b.getAttribute("data-hdv")===v); });
    var read=document.getElementById("hdBody"), lis=document.getElementById("hdListen"), more=document.getElementById("hdMore");
    if(read) read.hidden=(v==="listen");
    if(more) more.hidden=(v!=="read");
    if(lis) lis.hidden=(v!=="listen");
    if(v!=="listen") LSHOWN=50;
    if(v==="listen") renderListen();
    if(v==="sharh"){
      render();
      if(String(CURBOOK||"")==="bukhari"){
        sharhMan().then(function(){ SHARH_MAN_FAIL=false; loadSharh(); },
          function(){ SHARH_MAN_FAIL=true; render(); });
      } else loadSharh();
    }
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
    /* 2026-12-30: العدّاد كان بيقرا list.length (المحمّل في الذاكرة) لما الفلتر شغال،
       فكتاب بجزئين كان بيقول ٤٠٠٠ محمّل مقابل ٧٥٩٧ في «الكل». الأعداد بقت من المانيفست (counts لكل حكم). */
    var _gv=gradeSel.value, _bc=null;
    if(BOOK){
      if(_gv==="sahih") _bc=(typeof BOOK.sahih==="number")?BOOK.sahih:null;
      else if(_gv==="sahih+hasan") _bc=(typeof BOOK.sahih==="number")?((BOOK.sahih||0)+(BOOK.hasan||0)):null;
    }
    var _cnt=tq?list.length:(_gv==="all"?tot:(_bc!=null?_bc:list.length));
    meta.innerHTML='<span class="hd-tot">'+ar(_cnt)+' حديث'+(q.value.trim()?" بالبحث":"")+(gradeSel.value!=="all"?" · "+gradeSel.options[gradeSel.selectedIndex].text:"")+'</span>'
      +((BOOK&&BOOK.count&&!(BOOK.hasan||0)&&!(BOOK.daif||0)&&!(BOOK.unknown||0))?('<span class="hd-sub">'+(window.__isEn()?"All of this book is Sahih — no other grades":"الكتاب ده كله صحيح — مفيش تصنيفات تانية")+'</span>'):'')
      +'<span class="hd-sub">معروض '+ar(Math.min(SHOWN,list.length))+(q.value.trim()?(" · مطابق "+ar(list.length)):"")+(PARTS.length?(" · محمّل "+ar(LP)+"/"+ar(PARTS.length)+" جزء"):"")+'</span>';
    body.innerHTML=list.slice(0,SHOWN).map(function(x,i){
      var gk=gradeClass(x.grade), g=GAR[gk];
      var n=x.number||x.hadith_number||"";
      var sharh=x.sharh_ar||x.sharh||SHARH[String(n)]||"";
      if(!sharh && HDV==="sharh"){
        if(String(CURBOOK||"")==="bukhari"){
          if(SHARH_MAN_FAIL) sharh="__ERR__";
          else { var _c=chunkFor(Number(n));
            sharh=!_c?"__NONE__":(SHARH_CHUNKS[_c.file]?"__NONE__":(SHARH_FAIL[_c.file]?"__ERR__":"__LOADING__")); }
        } else sharh="__NONE__";
      }
      var link=(BOOK&&BOOK.grade_source_url_template&&x.number)?String(BOOK.grade_source_url_template).replace("{number}",x.number):"";
      return '<article class="hd-card"><div class="hd-t">'+esc(x.text_ar||"")+'</div>'
        +'<div class="hd-r"><span class="hd-g '+gk+'">'+esc(g)+'</span>'
        +'<span>حديث '+ar(n)+(link&&x.edition?(" · ترقيم "+esc(String(x.edition).replace(/^\s*ترقيم\s+/,""))):"")+'</span>'
        +(x.bab?('<span>'+esc(x.bab)+'</span>'):'')
        +(link?('<a class="hd-btn" href="'+esc(link)+'" target="_blank" rel="noopener noreferrer nofollow">افتح في sunnah</a>'):'')
        +(AUD[n]?('<button type="button" class="hd-btn" data-play="'+esc(n)+'">اسمع · '+ar(Math.round(AUD[n].dur||0))+' ث</button>'):(ttsOn()?('<button type="button" class="hd-btn" data-tts="'+i+'" data-lbl="🔊 اسمع · صوت القارئ الآلي">🔊 اسمع · صوت القارئ الآلي</button>'):'<span class="hd-noaudio">الصوت لسه مش متاح</span>'))
        +'<button type="button" class="hd-btn" data-copy="'+i+'">انسخ</button>'
        +'<button type="button" class="hd-btn" data-mark="'+i+'">علّم</button></div>'
        +(sharh==="__ERR__"?'<div class="hd-sharh hd-sharh-none" style="color:var(--muted);font-size:12px">'+((window.__isEn&&window.__isEn())?"Explanation unavailable right now":"الشرح مش متاح دلوقتي")+'</div>'
          :sharh==="__LOADING__"?'<div class="hd-sharh hd-sharh-none" style="color:var(--muted);font-size:12px">'+((window.__isEn&&window.__isEn())?"Loading explanation…":"بيحمّل الشرح…")+'</div>'
          :sharh==="__NONE__"?'<div class="hd-sharh hd-sharh-none" style="color:var(--muted);font-size:12px">'+(window.__isEn&&window.__isEn()?"Explanation not available for this hadith":"الشرح مش متاح للحديث ده")+'</div>'
          :(sharh?('<div class="hd-sharh">'+esc(sharh)+'</div>'+(ttsOn()?('<div class="hd-r" style="margin-top:6px"><button type="button" class="hd-btn" data-tts-sharh="'+i+'" data-lbl="🔊 اسمع الشرح">🔊 اسمع الشرح</button><span class="hd-noaudio">صوت القارئ الآلي — مش تسجيل الشيخ</span></div>'):'')+((SHARH_META&&(x.sharh_ar||x.sharh||SHARH[String(n)]))?('<div class="hd-sharh-src" style="color:var(--muted);font-size:11px;margin-top:4px">'+esc((SHARH_META.name||"")+" — "+(SHARH_META.author||"")+(SHARH_META.death?(" (ت "+ar(SHARH_META.death)+"هـ)"):"")+" · "+(SHARH_META.src||""))+'</div>'):'')):''))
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
            if(typeof CURBOOK==="undefined"||(HDV!=="read"&&HDV!=="sharh")) return;
            var host=document.getElementById("hdBody"); if(!host) return;
            var r=host.getBoundingClientRect();
            if(r.bottom>window.innerHeight+320) return;
            if(LOADING) return;
            if(SHOWN<ROWS.length){ SHOWN+=50; render(); if(HDV==="sharh") loadSharh(); return; }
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
        var it=null; for(var _i=0;_i<ROWS.length;_i++){ if(String(ROWS[_i].number)===String(num)){ it=ROWS[_i]; break; } }
        hdPlayAudio(a2, b2, ttl, it?String(it.text_ar||it.text||""):"");
      };
    });
    /* صوت القارئ الآلي — متن الحديث (لما مفيش ملف متسجل) */
    Array.prototype.forEach.call(body.querySelectorAll("[data-tts]"),function(b2){
      b2.onclick=function(){
        var it=list[+b2.getAttribute("data-tts")];
        ttsSpeak(String((it&&(it.text_ar||it.text))||""), b2);
      };
    });
    /* صوت القارئ الآلي — الشرح */
    Array.prototype.forEach.call(body.querySelectorAll("[data-tts-sharh]"),function(b2){
      b2.onclick=function(){
        var it=list[+b2.getAttribute("data-tts-sharh")]; if(!it) return;
        var num=it.number||it.hadith_number;
        var t=it.sharh_ar||it.sharh||SHARH[String(num)]||"";
        ttsSpeak(String(t||""), b2);
      };
    });
    Array.prototype.forEach.call(body.querySelectorAll("[data-mark]"),function(b2){
      b2.onclick=function(){ var it=list[+b2.getAttribute("data-mark")]; try{ var k="aq_hadith_marks"; var a=JSON.parse(localStorage.getItem(k)||"[]"); a.push(CURBOOK+":"+it.number); localStorage.setItem(k,JSON.stringify(a.slice(-300))); b2.classList.add("on"); b2.textContent="معلَّم"; }catch(e){} };
    });
  }
  function sharhMan(){
    if(SHARH_MAN) return Promise.resolve(SHARH_MAN);
    if(SHARH_MAN_BUSY) return SHARH_MAN_BUSY;
    SHARH_MAN_BUSY=getJson(BASE()+"sharh-bukhari-manifest.json").then(function(j){
      SHARH_MAN_BUSY=null; if(j&&j.chunks){ SHARH_MAN=j; return j; } throw new Error("no manifest");
    },function(e){ SHARH_MAN_BUSY=null; throw e; });
    return SHARH_MAN_BUSY;
  }
  function chunkFor(n){
    if(!SHARH_MAN) return null; var cs=SHARH_MAN.chunks||[];
    for(var i=0;i<cs.length;i++){ if(n>=cs[i].from&&n<=cs[i].to) return cs[i]; }
    return null;
  }
  function loadChunk(c){
    if(SHARH_CHUNKS[c.file]) return SHARH_CHUNKS[c.file];
    SHARH_CHUNKS[c.file]=getJson(BASE()+c.file).then(function(j){
      if(j&&j.entries){ for(var k in j.entries){ if(!SHARH[k]) SHARH[k]=j.entries[k]; }
        SHARH_META={name:j.sharh_name,author:j.author,death:j.author_death_hijri,src:j.source}; }
      return j;
    },function(e){ delete SHARH_CHUNKS[c.file]; SHARH_FAIL[c.file]=1; throw e; });
    return SHARH_CHUNKS[c.file];
  }
  /* القديم: ملفات كاملة — بنستخدمه لغير البخاري، ولو مانيفست الشرايط وقع */
  function loadSharhLegacy(){
    if(!BOOK||SHARH_BUSY) return;
    var files=(BOOK.sharh&&BOOK.sharh.files)||[];
    if(!files.length) return;
    SHARH_BUSY=true; var i=0;
    (function step(){
      if(i>=files.length){ SHARH_BUSY=false; try{ render(); }catch(e){} return; }
      var f=files[i++];
      if(SHARH_LOADED[f]) return step();
      SHARH_LOADED[f]=1;
      getJson(BASE()+f).then(function(j){
        if(j&&j.entries){ for(var k in j.entries){ if(!SHARH[k]) SHARH[k]=j.entries[k]; }
          SHARH_META={name:j.sharh_name,author:j.author,death:j.author_death_hijri,src:j.source}; }
        try{ if(HDV==="sharh") render(); }catch(e){}
        step();
      }).catch(function(){ SHARH_LOADED[f]=0; step(); });
    })();
  }
  /* الجديد: ننزّل شريحة اللي فيها أرقام الأحاديث المعروضة بس، والشرايح بتتكاش في الميموري */
  function loadSharh(){
    if(!BOOK) return;
    if(String(CURBOOK||"")!=="bukhari"){ loadSharhLegacy(); return; }
    var vis=ROWS.slice(0,SHOWN), need={}, i, n, c;
    for(i=0;i<vis.length;i++){
      n=String(vis[i].number||vis[i].hadith_number||""); if(!n) continue;
      if(SHARH[n]) continue;
      c=chunkFor(Number(n)); if(!c) continue;
      if(SHARH_CHUNKS[c.file]) continue;
      need[c.file]=c;
    }
    SHARH_FAIL={};
    var list=Object.keys(need).map(function(k){ return need[k]; });
    if(!list.length){ try{ render(); }catch(e){} return; }
    if(SHARH_BUSY) return;
    SHARH_BUSY=true;
    Promise.all(list.map(loadChunk)).then(function(){ SHARH_BUSY=false; try{ render(); }catch(e){} },
      function(){ SHARH_BUSY=false; try{ render(); }catch(e){} });
  }
  function loadBook(key){
    CURBOOK=key; SHOWN=20; ROWS=[]; LP=0; LOADING=false;
    body.innerHTML='<div class="hd-card"><div class="hd-t">بيحمّل…</div></div>'; more.innerHTML=""; meta.textContent="";
    var b=(MAN.books||[]).filter(function(x){ return x.book===key; })[0];
    if(!b){ body.innerHTML='<div class="hd-card"><div class="hd-t">الكتاب مش موجود في الفهرس.</div></div>'; return; }
    BOOK=b; PARTS=(b.files||[]).map(function(f){ return f.file||f; });
    AUD={};
    /* الفهرس المحلي الأول (٩٤٤ من aqar-assets + ملفاتنا المحلية)، والريموت احتياطي */
    var LOCALIDX="audio/hadith/"+key+"/index.json";
    getJson(LOCALIDX).catch(function(){ return getJson(AUDIOBASE+key+"/index.json"); }).then(function(j){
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
      /* ٢٠٢٦-١٢-٣١ (قرار الأب): السطر يقرا checked_at (التحقق الحقيقي) مش updated_at اللي بيتحرك مع كل نبضة. */
      +'<div class="hp-m">آخر تحديث: <b>'+((j&&(j.checked_at||j.updated_at))?(dAr(j.checked_at||j.updated_at)+" · "+hhmm(j.checked_at||j.updated_at)):"—")+'</b>'+(j&&j.status_now?(" · "+esc(j.status_now)):"")+'</div>'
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
