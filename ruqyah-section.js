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
