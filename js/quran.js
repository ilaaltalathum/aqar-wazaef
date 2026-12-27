
(function(){
  var panel=document.getElementById('panel-quran'); if(!panel) return;
  if(document.getElementById('qrLevels')){ try{ panel.querySelector('.qr-tabs').style.display='none'; }catch(e){} return; }
  var tabs=panel.querySelector('.qr-tabs');
  var taf=document.getElementById('tafsirSec');
  var isEn=function(){ try{ return (localStorage.getItem('aq_lang')||'ar')==='en'; }catch(e){ return false; } };
  var T=function(a,e){ return isEn()?e:a; };
  var MODES=[['listen','مسموع','Listen'],['read','قراءة','Read'],['tafsir','تفسير','Tafsir'],['memorize','تحفيظ','Memorize']];

  var bar=document.createElement('div'); bar.id='qrLevelBar'; bar.hidden=true;
  bar.innerHTML='<button type="button" id="qrLevelBack">\u2039 '+T('رجوع','Back')+'</button><span id="qrLevelName"></span>';
  var ch=document.createElement('div'); ch.id='qrLevels';
  ch.innerHTML=MODES.map(function(m){ return '<button type="button" data-qm="'+m[0]+'">'+T(m[1],m[2])+'</button>'; }).join('');

  var host=panel.querySelector('.qr-tabs') && panel.querySelector('.qr-tabs').parentNode ? panel.querySelector('.qr-tabs').parentNode : panel;
  if(tabs && tabs.parentNode){ tabs.parentNode.insertBefore(bar,tabs); tabs.parentNode.insertBefore(ch,tabs); }
  else { panel.insertBefore(bar,panel.firstChild); panel.insertBefore(ch,panel.firstChild); }
  if(tabs) tabs.style.display='none';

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
    ch.hidden=true; bar.hidden=false; qrJumpVis(true);
    var lbl=''; MODES.forEach(function(x){ if(x[0]===m) lbl=T(x[1],x[2]); });
    var nm=document.getElementById('qrLevelName'); if(nm) nm.textContent=lbl;
    Array.prototype.slice.call(ch.children).forEach(function(b){ b.classList.toggle('on',b.getAttribute('data-qm')===m); });
    window.__qrMode=m;
    if(m==='tafsir'){
      panes().forEach(function(p){ p.hidden=true; });
      if(taf){ taf.hidden=false; try{ taf.scrollIntoView({block:'start'}); }catch(e){} }
      return;
    }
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
    if(t) setTimeout(showChooser,60);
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
  showChooser();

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
