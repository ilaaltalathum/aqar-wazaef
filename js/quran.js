
(function(){
  var panel=document.getElementById('panel-quran'); if(!panel) return;
  if(document.getElementById('qrLevels')){ try{ panel.querySelector('.qr-tabs').style.display='none'; }catch(e){} return; }
  var tabs=panel.querySelector('.qr-tabs');
  var taf=document.getElementById('tafsirSec');
  var isEn=function(){ try{ return (localStorage.getItem('aq_lang')||'ar')==='en'; }catch(e){ return false; } };
  var T=function(a,e){ return isEn()?e:a; };
  var MODES=[['listen','مسموع','Listen'],['read','المصحف','Mushaf'],['tafsir','تفسير','Tafsir'],['memorize','تحفيظ','Memorize']];

  var bar=document.createElement('div'); bar.id='qrLevelBar'; bar.hidden=true;
  bar.innerHTML='<button type="button" id="qrLevelBack">\u2039 '+T('رجوع','Back')+'</button><span id="qrLevelName"></span>';
  var ch=document.createElement('div'); ch.id='qrLevels';
  ch.innerHTML=MODES.map(function(m){ return '<button type="button" data-qm="'+m[0]+'">'+T(m[1],m[2])+'</button>'; }).join('');

  var host=panel.querySelector('.qr-tabs') && panel.querySelector('.qr-tabs').parentNode ? panel.querySelector('.qr-tabs').parentNode : panel;
  if(tabs && tabs.parentNode){ tabs.parentNode.insertBefore(bar,tabs); tabs.parentNode.insertBefore(ch,tabs); }
  else { panel.insertBefore(bar,panel.firstChild); panel.insertBefore(ch,panel.firstChild); }
  if(tabs){ tabs.hidden=true; try{ tabs.style.setProperty('display','none','important'); }catch(e){ tabs.style.display='none'; } }

  function panes(){ return Array.prototype.slice.call(panel.querySelectorAll('.qr-pane')); }
  function qrJumpVis(v){
    try{ Array.prototype.slice.call(panel.querySelectorAll('.qr-jump')).forEach(function(e){ e.style.display=v?'':'none'; }); }catch(e){}
  }
  function showChooser(){
    ch.hidden=false; bar.hidden=true; qrJumpVis(false);
    panes().forEach(function(p){ p.hidden=true; });
    if(taf) taf.hidden=true;
    Array.prototype.slice.call(ch.children).forEach(function(b){ b.classList.remove('on'); });
    window.__qrMode=null;
  }
  function showMode(m){
    ch.hidden=false; bar.hidden=true; qrJumpVis(true);
    var lbl=''; MODES.forEach(function(x){ if(x[0]===m) lbl=T(x[1],x[2]); });
    var nm=document.getElementById('qrLevelName'); if(nm) nm.textContent=lbl;
    Array.prototype.slice.call(ch.children).forEach(function(b){ b.classList.toggle('on',b.getAttribute('data-qm')===m); });
    window.__qrMode=m;
    if(m==='tafsir'){
      /* __qMode لازم يبقى tafsir — وإلا مؤقتات burst('reader') من index.html بترجّع تخفي التفسير بـ!important */
      window.__qMode='tafsir';
      panes().forEach(function(p){ p.hidden=true; });
      if(taf){ taf.hidden=false; try{ taf.style.setProperty('display','block','important'); }catch(e){} try{ taf.scrollIntoView({block:'start'}); }catch(e){} }
      return;
    }
    if(m!=='tafsir') window.__qMode='reader';
    if(taf) taf.hidden=true;
    var tb=tabs? tabs.querySelector('[data-m="'+m+'"]'):null;
    if(tb){ tb.click(); }
    else { panes().forEach(function(p){ p.hidden = (p.getAttribute('data-p')!==m); }); }
    var pane=panel.querySelector('.qr-pane[data-p="'+m+'"]');
    if(pane) try{ pane.scrollIntoView({block:'start'}); }catch(e){}
  }
  function back(){
    if(window.__qrMode){ showChooser(); return true; }
    var t=document.querySelector('.tab[data-tab="islamic"]');
    if(t){ t.click(); setTimeout(function(){ var r=document.getElementById('islSectionsRow'); if(r) r.scrollIntoView({block:'center'}); },220); return true; }
    return false;
  }
  ch.addEventListener('click',function(ev){ var b=ev.target.closest?ev.target.closest('[data-qm]'):null; if(!b) return; showMode(b.getAttribute('data-qm')); });
  bar.addEventListener('click',function(ev){ if(ev.target.closest('#qrLevelBack')) back(); });
  /* تايل «القرآن» في الأقسام الإسلامية → اختيار المستوى */
  document.addEventListener('click',function(ev){
    var t=ev.target.closest?ev.target.closest('#islSectionsRow [data-isl="quran"]'):null;
    if(t) setTimeout(function(){ showMode('listen'); },60);
  },true);
  document.addEventListener('keydown',function(e){
    if(e.key!=='Escape') return;
    if(!panel || panel.hidden) return;
    if(!window.__qrMode && ch.hidden) return;
    e.preventDefault(); e.stopImmediatePropagation(); back();
  },true);
  window.addEventListener('aq-lang',function(){ Array.prototype.slice.call(ch.children).forEach(function(b,i){ var m=MODES[i]; if(m) b.textContent=T(m[1],m[2]); }); });
  window.__qrChooser=showChooser; window.__qrShowMode=showMode;
  document.addEventListener('click',function(ev){ var t=ev.target.closest?ev.target.closest('#islSectionsRow [data-isl="plans"]'):null; if(t) setTimeout(function(){ showMode('plans'); },120); },true);
  try{ showMode('listen'); }catch(e){ showChooser(); }

  /* ---------- خطط الحفظ: شاشة حقيقية ---------- */
  var host2=document.getElementById('qrPlans'); if(!host2) return;
  var KEY='aq_hifz_plan_v1';
  function loadPlan(){ try{ return JSON.parse(localStorage.getItem(KEY)||'null'); }catch(e){ return null; } }
  function savePlan(o){ try{ localStorage.setItem(KEY,JSON.stringify(o)); }catch(e){} }
  function build(){
    host2.innerHTML='';
    var plan=loadPlan();
    var wrap=document.createElement('div'); wrap.className='qr-card';
    var title=document.createElement('div'); title.className='qr-lbl'; title.textContent=T('خطة حفظ جديدة','New memorisation plan'); wrap.appendChild(title);
    var row=document.createElement('div'); row.className='hf-row';
    row.innerHTML='<label>'+T('من صفحة','From page')+'<input type="number" id="hfFrom" min="1" max="604" value="'+(plan?plan.from:1)+'"></label>'+
      '<label>'+T('إلى صفحة','To page')+'<input type="number" id="hfTo" min="1" max="604" value="'+(plan?plan.to:20)+'"></label>'+
      '<label>'+T('صفحات في اليوم','Pages per day')+'<input type="number" id="hfPer" min="1" max="20" value="'+(plan?plan.per:2)+'"></label>';
    wrap.appendChild(row);
    var acts=document.createElement('div'); acts.className='qr-acts';
    var go=document.createElement('button'); go.type='button'; go.className='qr-btn p'; go.textContent=T('اعمل الخطة','Build plan');
    var rst=document.createElement('button'); rst.type='button'; rst.className='qr-btn'; rst.textContent=T('امسح الخطة','Clear plan');
    acts.appendChild(go); acts.appendChild(rst); wrap.appendChild(acts);
    var list=document.createElement('div'); list.className='hf-list'; list.id='hfList'; wrap.appendChild(list);
    var prog=document.createElement('div'); prog.className='hf-prog'; prog.id='hfProg'; wrap.appendChild(prog);
    host2.appendChild(wrap);

    function render(p){
      list.innerHTML=''; if(!p){ prog.textContent=''; return; }
      var n=Math.max(1,Math.ceil((p.to-p.from+1)/p.per));
      var done=(p.done||[]).length;
      prog.textContent=T('خلصت '+done+' من '+n+' يوم','Done '+done+' of '+n+' days');
      for(var i=0;i<n;i++){
        var a=p.from+i*p.per, b=Math.min(p.to,a+p.per-1);
        var d=document.createElement('label'); d.className='hf-day'+((p.done||[]).indexOf(i)>=0?' done':'');
        var cb=document.createElement('input'); cb.type='checkbox'; cb.checked=(p.done||[]).indexOf(i)>=0; cb.setAttribute('data-i',i);
        var t1=document.createElement('span'); t1.className='d'; t1.textContent=T('يوم ','Day ')+(i+1);
        var t2=document.createElement('span'); t2.className='p'; t2.textContent=T('صفحة ','pages ')+a+'–'+b;
        d.appendChild(cb); d.appendChild(t1); d.appendChild(t2); list.appendChild(d);
      }
    }
    list.addEventListener('change',function(ev){
      var cb=ev.target; if(!cb || cb.type!=='checkbox') return;
      var p=loadPlan(); if(!p) return;
      p.done=p.done||[]; var i=+cb.getAttribute('data-i'); var k=p.done.indexOf(i);
      if(cb.checked){ if(k<0) p.done.push(i); } else if(k>=0) p.done.splice(k,1);
      savePlan(p); render(p);
    });
    go.onclick=function(){
      var f=+document.getElementById('hfFrom').value||1, t=+document.getElementById('hfTo').value||f, per=+document.getElementById('hfPer').value||1;
      if(t<f){ var x=f; f=t; t=x; }
      var p={from:f,to:t,per:per,done:(loadPlan()&&loadPlan().from===f&&loadPlan().to===t)?(loadPlan().done||[]):[]};
      savePlan(p); render(p);
    };
    rst.onclick=function(){ try{ localStorage.removeItem(KEY); }catch(e){} render(null); };
    render(plan);
  }
  build();
  window.addEventListener('aq-lang',function(){ try{ build(); }catch(e){} });
})();

;

(function(){
  var sec=document.getElementById("mushafSec"); if(!sec) return;
  function BASE(){ return (window.ASSETS_BASE||"")+"mushaf/"; }
  var img=document.getElementById("mfImg"), num=document.getElementById("mfNum"),
      meta=document.getElementById("mfMeta"), marksBox=document.getElementById("mfMarksList");
  var LS_MARKS="aq_mushaf_marks", LS_LAST="aq_mushaf_last", P=1, MAX=0, TOTAL_READY=false;
  function ar(n){ return String(n).replace(/[0-9]/g,function(d){ return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }
  function pad3(n){ n=String(n); while(n.length<3) n="0"+n; return n; }
  function numAr(n){ return ar(n).split("").join("\u2009"); }
  function marks(){ try{ return JSON.parse(localStorage.getItem(LS_MARKS)||"[]").filter(function(x){ return x>=1&&x<=MAX; }); }catch(e){ return []; } }
  function saveMarks(a){ try{ localStorage.setItem(LS_MARKS,JSON.stringify(a.slice(0,60))); }catch(e){} }
  function isMarked(p){ return marks().indexOf(p)>=0; }
  function paint(){
    var m=marks();
    meta.textContent="صفحة "+numAr(P)+" من "+numAr(MAX)+(isMarked(P)?" · معلّمة":"");
    sec.classList.toggle("marked", isMarked(P));
    num.value=String(P);
    marksBox.innerHTML=m.length?m.map(function(x){ return '<button type="button" data-p="'+x+'">'+ar(x)+'</button>'; }).join(""):'';
    Array.prototype.forEach.call(marksBox.querySelectorAll("button"),function(b){
      b.onclick=function(){ go(+b.getAttribute("data-p")); };
    });
  }
  function go(p){
    p=+p||1;
    if(MAX && (p<1 || p>MAX)){ meta.textContent="الصفحة لازم تكون بين "+numAr(1)+" و "+numAr(MAX)+" — مفيش صفحة "+numAr(p)+"."; num.value=String(P); return; }
    p=Math.max(1, Math.min(MAX||604, p)); P=p;
    img.src=BASE()+"p"+pad3(p)+".jpg";
    try{ localStorage.setItem(LS_LAST,String(p)); }catch(e){}
    paint();
  }
  img.addEventListener("error",function(){ meta.innerHTML='صفحة '+ar(P)+' مش راضية تتحمّل — <button type="button" id="mfRetry" style="min-height:36px;border:1px solid var(--line);border-radius:10px;background:var(--chip);color:var(--ink);font-family:inherit;font-weight:900;padding:0 10px;cursor:pointer">إعادة المحاولة</button>'; var b=document.getElementById("mfRetry"); if(b) b.onclick=function(){ go(P); }; });
  img.addEventListener("load",function(){ paint(); });
  document.getElementById("mfPrev").onclick=function(){ go(P-1); };
  document.getElementById("mfNext").onclick=function(){ go(P+1); };
  num.addEventListener("change",function(){ go(+this.value); });
  num.addEventListener("focus",function(){ try{ this.select(); }catch(e){} });
  document.getElementById("mfMark").onclick=function(){
    var m=marks(); var i=m.indexOf(P);
    if(i>=0) m.splice(i,1); else m.push(P);
    saveMarks(m); paint();
  };
  document.getElementById("mfMarks").onclick=function(){
    marksBox.hidden=!marksBox.hidden;
    if(!marksBox.hidden && !marks().length){ marksBox.innerHTML='<span class="mf-meta">مفيش صفحات معلّمة لسه.</span>'; }
    else paint();
  };
  document.getElementById("mfLast").onclick=function(){
    var v=0; try{ v=+localStorage.getItem(LS_LAST)||0; }catch(e){}
    if(v) go(v); else meta.textContent="لسه مفتحتش ولا صفحة.";
  };
  /* سحب أفقي بين الصفحات — touch + ماوس، حد ٤٠px، وحدود أول/آخر صفحة */
  var stage=document.getElementById("mfTouch")||sec, sx=0, sy=0, dragging=false, dxNow=0, TH=40;
  function canGo(d){ return d>0 ? (P<MAX) : (P>1); }
  function slide(d){
    if(!canGo(d)){ /* عند أول/آخر صفحة: ارتداد بسيط بدون تنقّل */
      img.style.transition="transform .18s ease"; img.style.transform="translateX(0)"; return false;
    }
    var out=(d>0?-1:1)*Math.min(90, Math.max(50, Math.abs(dxNow)));
    img.style.transition="transform .18s ease"; img.style.transform="translateX("+out+"px)";
    setTimeout(function(){
      img.style.transition="none"; img.style.transform="translateX("+(d>0?-16:16)+"px)";
      go(P+d);
      requestAnimationFrame(function(){ img.style.transition="transform .18s ease"; img.style.transform="translateX(0)"; });
    },170);
    return true;
  }
  function begin(x,y){ sx=x; sy=y; dragging=true; dxNow=0; img.style.transition="none"; }
  function move(x,y){
    if(!dragging) return;
    var dx=x-sx, dy=y-sy;
    if(Math.abs(dy)>Math.abs(dx) && Math.abs(dy)>12){ dragging=false; img.style.transform="translateX(0)"; return; }
    dxNow=dx;
    if(!canGo(dx<0?1:-1)) dx=dx*0.25;
    img.style.transform="translateX("+dx+"px)";
  }
  function end(){
    if(!dragging){ return; }
    dragging=false;
    var d=(dxNow<0)?1:-1;                       /* RTL: سحب لليسار = التالي */
    if(Math.abs(dxNow)>=TH){ if(!slide(d)) img.style.transform="translateX(0)"; }
    else { img.style.transition="transform .18s ease"; img.style.transform="translateX(0)"; }
    dxNow=0;
  }
  stage.addEventListener("touchstart",function(e){ if(!e.touches||!e.touches.length) return; if(e.target.closest&&e.target.closest(".mf-arrow")) return; begin(e.touches[0].clientX,e.touches[0].clientY); },{passive:true});
  stage.addEventListener("touchmove",function(e){ if(!e.touches||!e.touches.length) return; move(e.touches[0].clientX,e.touches[0].clientY); },{passive:true});
  stage.addEventListener("touchend",end,{passive:true});
  stage.addEventListener("touchcancel",function(){ dragging=false; img.style.transform="translateX(0)"; },{passive:true});
  stage.addEventListener("mousedown",function(e){ if(e.button!==0) return; if(e.target.closest&&e.target.closest(".mf-arrow")) return; e.preventDefault(); begin(e.clientX,e.clientY); });
  window.addEventListener("mousemove",function(e){ if(dragging) move(e.clientX,e.clientY); });
  window.addEventListener("mouseup",function(){ if(dragging) end(); });
  stage.addEventListener("dragstart",function(e){ e.preventDefault(); });
  stage.addEventListener("keydown",function(e){
    if(e.key==="ArrowLeft"){ e.preventDefault(); slide(1); }
    else if(e.key==="ArrowRight"){ e.preventDefault(); slide(-1); }
  });
  var ap=document.getElementById("mfArrowPrev"), an=document.getElementById("mfArrowNext");
  if(ap) ap.onclick=function(){ slide(-1); };
  if(an) an.onclick=function(){ slide(1); };
  var started=false;
  function boot(){
    if(started) return; started=true;
    var v=0; try{ v=+localStorage.getItem(LS_LAST)||0; }catch(e){}
    var x=new XMLHttpRequest();
    x.open("GET",BASE()+"index.json",true); x.responseType="json";
    x.onload=function(){
      try{
        var j=x.response||{};
        var n=(j.pages&&typeof j.pages==="number")?j.pages:(j.pages&&typeof j.pages==="object"?Object.keys(j.pages).length:0);
        if(!n && Array.isArray(j)) n=j.length;
        if(n>0){ MAX=n; TOTAL_READY=true; }
      }catch(e){}
      if(!MAX) MAX=604;
      num.max=String(MAX);
      go(v||1);
    };
    x.onerror=function(){ if(!MAX) MAX=604; num.max=String(MAX); go(v||1); };
    x.send();
  }
  window.__mushafBoot=boot;
  window.__mushafGo=function(p){ boot(); go(p); };
  var tries=0, t=setInterval(function(){
    tries++;
    var qr=document.getElementById("quranReader"), tf=document.getElementById("tafsirSec");
    if(qr&&qr.parentNode){
      var host=tf&&tf.parentNode===qr.parentNode?tf:qr;
      if(sec.parentNode!==qr.parentNode) qr.parentNode.insertBefore(sec, host.nextSibling);
      sec.hidden=false; clearInterval(t); boot();
    }
    if(tries>40) clearInterval(t);
  },500);
})();

;

(function(){
  var sec=document.getElementById("tafsirSec"); if(!sec) return;
  function BASE(){ return (window.ASSETS_BASE||"")+"tafsir/"; }
  var sel=document.getElementById("tfSel"), sel2=document.getElementById("tfSel2"),
      su=document.getElementById("tfSurah"), ay=document.getElementById("tfAyah"),
      body=document.getElementById("tfBody"), meta=document.getElementById("tfMeta"),
      btnCmp=document.getElementById("tfCmp");
  var IDX=null, MAN={}, CACHE={}, CMP=false;
  var LS="aq_tafsir_pos";
  function ar(n){ return String(n).replace(/[0-9]/g,function(d){ return "٠١٢٣٤٥٦٧٨٩"[+d]; }); }
  function esc(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;"); }
  function getJson(u){
    return new Promise(function(res,rej){ var x=new XMLHttpRequest(); x.open("GET",u,true); x.responseType="json";
      x.onload=function(){ if(x.status>=200&&x.status<300&&x.response) res(x.response); else rej(new Error("http "+x.status)); };
      x.onerror=function(){ rej(new Error("network")); }; x.send(); });
  }
  function pad3(n){ n=String(n); while(n.length<3) n="0"+n; return n; }
  function loadMan(key){
    if(!key) return Promise.reject(new Error("no-edition"));
    if(MAN[key]) return Promise.resolve(MAN[key]);
    return getJson(BASE()+key+"/manifest.json").then(function(j){ MAN[key]=j; return j; });
  }
  var QC={};
  function loadQuran(n){
    n=+n||0; if(n<1) return Promise.reject(new Error("no-surah"));
    if(QC[n]) return Promise.resolve(QC[n]);
    return getJson("assets/quran/s"+pad3(n)+".json").then(function(j){ QC[n]=j; return j; });
  }
  function loadSurah(key,n){
    var c=key+"/"+n;
    if(CACHE[c]) return Promise.resolve(CACHE[c]);
    return getJson(BASE()+key+"/s"+pad3(n)+".json").then(function(j){ CACHE[c]=j; return j; });
  }
  function savePos(){ try{ localStorage.setItem(LS, JSON.stringify({k:sel.value,s:+su.value,a:+ay.value||1})); }catch(e){} }
  function readPos(){ try{ return JSON.parse(localStorage.getItem(LS)||"null"); }catch(e){ return null; } }
  function card(txt,title,note){
    return '<div class="tf-card"><div class="tf-t">'+esc(title)+'</div><div class="tf-x">'+txt+'</div>'+(note?('<div class="tf-s">'+note+'</div>'):'')+'</div>';
  }
  function render(){
    var key=sel.value, n=+su.value, a=+ay.value||1;
    if(!key || !n) return;   /* مفيش طلب قبل ما التفسير/السورة يتحددوا — كان بيطلب tafsir// و s000 */
    meta.textContent="";
    Promise.all([loadMan(key), loadSurah(key,n), loadQuran(n).catch(function(){ return null; })]).then(function(r){
      var man=r[0], data=r[1], qs=r[2];
      var list=(data&&data.ayahs)||[];
      var idx=Math.max(0,Math.min(list.length-1, a-1));
      var it=list[idx];
      var name=(man&&man.tafsir)||key, author=(man&&man.author)||"";
      var sn=(man.surahs||[]).filter(function(x){ return +x.surah===n; })[0];
      meta.textContent=ar(n)+" · "+esc((sn&&sn.name)||"")+" · "+ar(list.length)+" آية";
      ay.value=String(idx+1);
      function bodyFor(ttl,node){
        if(!node||!node.text) return card('<span style="color:var(--muted)">مفيش نص لهذه الآية في هذا التفسير.</span>',ttl,
          '<a href="https://quran.com/'+n+'/'+it.ayah+'" target="_blank" rel="noopener nofollow">الآية على quran.com ↗</a>');
        var txt=esc(node.text).replace(/\[\[|\]\]/g,"");
        return card(txt,ttl,'<a href="https://quran.com/'+n+'/'+it.ayah+'" target="_blank" rel="noopener nofollow">الآية على quran.com ↗</a> · '+esc(author));
      }
      var qa=(qs&&qs.ayahs||[]).filter(function(x){ return +x.number===+it.ayah; })[0];
      var verse=qa?('<div class="tf-ayah">'+esc(qa.text)+'</div>'):'';
      if(!CMP){
        body.innerHTML=verse+bodyFor(name+" — الآية "+ar(it.ayah), it);
      } else {
        var k2=sel2.value||key;
        loadSurah(k2,n).then(function(d2){
          var list2=(d2&&d2.ayahs)||[];
          var it2=list2.filter(function(x){ return +x.ayah===+it.ayah; })[0]||null;
          body.innerHTML=verse+'<div class="tf-cmp">'+bodyFor(name+" — "+ar(it.ayah), it)+bodyFor((MAN[k2]&&MAN[k2].tafsir)||k2+" — "+ar(it.ayah), it2)+'</div>';
        }).catch(function(){ body.innerHTML=verse+bodyFor(name+" — "+ar(it.ayah), it); });
      }
      savePos();
    }).catch(function(e){
      body.innerHTML='<div class="tf-empty">التفسير مش راضي يتحمّل دلوقتي ('+esc(e&&e.message||"")+').</div>';
    });
  }
  function fillSurahs(key){
    loadMan(key).then(function(m){
      su.innerHTML=(m.surahs||[]).map(function(x){ return '<option value="'+x.surah+'">'+ar(x.surah)+" · "+esc(x.name)+'</option>'; }).join("");
      var p=readPos();
      if(p&&p.k===key&&p.s) su.value=String(p.s);
      if(!su.value) su.value="1";
      if(p&&p.k===key&&p.a) ay.value=String(p.a);
      render();
    }).catch(function(){ su.innerHTML='<option value="1">1</option>'; render(); });
  }
  function boot(){
    var b=encodeURIComponent(document.documentElement.getAttribute("data-build")||"");
    getJson("tafsir/index.json?v="+b).then(function(j){
      IDX=(j&&j.items)||[];
      sel.innerHTML=IDX.map(function(x){ return '<option value="'+esc(x.key)+'">'+esc(x.name)+'</option>'; }).join("");
      sel2.innerHTML=sel.innerHTML;
      if(IDX.length>1) sel2.value=IDX[1].key;
      var p=readPos();
      if(p&&p.k) sel.value=p.k;
      if(!sel.value&&IDX.length) sel.value=IDX[0].key;
      fillSurahs(sel.value);
    }).catch(function(){ body.innerHTML='<div class="tf-empty">فهرس التفاسير مش متاح دلوقتي.</div>'; });
  }
  sel.addEventListener("change",function(){ fillSurahs(sel.value); if(CMP) render(); });
  sel2.addEventListener("change",function(){ if(CMP) render(); });
  su.addEventListener("change",function(){ ay.value="1"; render(); });
  ay.addEventListener("change",render);
  document.getElementById("tfPrev").addEventListener("click",function(){ ay.value=String(Math.max(1,(+ay.value||1)-1)); render(); });
  document.getElementById("tfNext").addEventListener("click",function(){ ay.value=String((+ay.value||1)+1); render(); });
  btnCmp.addEventListener("click",function(){
    CMP=!CMP; btnCmp.setAttribute("aria-pressed",CMP?"true":"false");
    sel2.hidden=!CMP; render();
  });
  window.__tafsirBoot=boot;
  /* يظهر جوه قسم القرآن أول ما القارئ يتركّب */
  var tries=0, t=setInterval(function(){
    tries++;
    var qr=document.getElementById("quranReader");
    if(qr&&qr.parentNode){ if(sec.parentNode!==qr.parentNode) qr.parentNode.insertBefore(sec, qr.nextSibling); sec.hidden=false; clearInterval(t); boot(); }
    if(tries>40) clearInterval(t);
  },500);
})();
