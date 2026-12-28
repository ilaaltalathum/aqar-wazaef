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
