/* قسم الملابس — كتالوج بفلاتر تدريجية (بيانات من clothes/catalog.json) */
(function(){
  var root=document.getElementById('panel-fashion'); if(!root) return;
  var DATA=null, LOADED=false, SHOWN=60;
  var F={g:'all',c:'all',b:'all',s:'all',sz:'all',pr:'all',d:'all'};
  var PR=[['0-500',0,500],['500-1000',500,1000],['1000-2000',1000,2000],['2000-5000',2000,5000],['5000-',5000,1e12]];
  var DS=[10,20,30,40,50];
  function isEn(){ return !!(window.__isEn&&window.__isEn()); }
  function T(a,e){ return isEn()?e:a; }
  function fmt(n){ try{ if(n==null||n==='') return '—'; var x=Number(n); if(!isFinite(x)) return '—'; return isEn()?x.toLocaleString('en-US'):x.toLocaleString('ar-EG'); }catch(e){ return String(n); } }
  function el(t,c,x){ var e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e; }
  function readURL(){
    var q={}; location.search.replace(/^\?/,'').split('&').forEach(function(p){ if(!p) return; var kv=p.split('='); q[decodeURIComponent(kv[0])]=decodeURIComponent(kv[1]||''); });
    ['g','c','b','s','sz','pr','d'].forEach(function(k){ if(q[k]) F[k]=q[k]; });
  }
  function writeURL(){
    var parts=[];
    ['g','c','b','s','sz','pr','d'].forEach(function(k){ if(F[k]&&F[k]!=='all') parts.push(k+'='+encodeURIComponent(F[k])); });
    var qs=parts.length?('?'+parts.join('&')):'';
    try{ history.replaceState(null,'',location.pathname+qs+'#fashion'); }catch(e){}
  }
  function pass(o,skip){
    if(F.g!=='all'&&o.g!==F.g) return false;
    if(F.c!=='all'&&o.c!==F.c) return false;
    if(F.b!=='all'&&String(o.b||'')!==F.b) return false;
    if(F.s!=='all'&&o.s!==F.s) return false;
    if(skip!=='pr'&&F.pr!=='all'){ var r=PR.filter(function(x){return x[0]===F.pr;})[0]; if(r){ var p=Number(o.p); if(!(p>=r[1]&&p<r[2])) return false; } }
    if(skip!=='d'&&F.d!=='all'){ var dmin=Number(F.d); if(!(Number(o.d||0)>=dmin)) return false; }
    if(skip!=='sz'&&F.sz!=='all'){ var z=o.z||[]; if(z.indexOf(F.sz)<0) return false; }
    return true;
  }
  function brandOf(id){ if(!DATA) return null; for(var i=0;i<DATA.brands.length;i++){ if(String(DATA.brands[i].id)===String(id)) return DATA.brands[i]; } return null; }
  function storeOf(k){ if(!DATA) return null; for(var i=0;i<DATA.stores.length;i++){ if(DATA.stores[i].k===k) return DATA.stores[i]; } return null; }
  function counts(){
    var out={g:{},c:{},b:{},s:{},pr:{},d:{},sz:{}};
    DATA.offers.forEach(function(o){
      if(pass(o,'g')) out.g[o.g]=(out.g[o.g]||0)+1;
      if(pass(o,'c')) out.c[o.c]=(out.c[o.c]||0)+1;
      if(pass(o,'b')) out.b[String(o.b||'')]=(out.b[String(o.b||'')]||0)+1;
      if(pass(o,'s')) out.s[o.s]=(out.s[o.s]||0)+1;
      if(pass(o,'pr')) PR.forEach(function(r){ var p=Number(o.p); if(p>=r[1]&&p<r[2]) out.pr[r[0]]=(out.pr[r[0]]||0)+1; });
      if(pass(o,'d')) DS.forEach(function(d){ if(Number(o.d||0)>=d) out.d[d]=(out.d[d]||0)+1; });
      if(pass(o,'sz')){ (o.z||[]).forEach(function(z){ out.sz[z]=(out.sz[z]||0)+1; }); }
    });
    return out;
  }
  function chip(label,n,on,cb){
    var b=el('button','chip'+(on?' active':''),label);
    b.type='button';
    if(n!=null){ var sp=el('span','cnt',fmt(n)); b.appendChild(sp); }
    if(n===0&&!on){ b.disabled=true; b.style.opacity='.45'; }
    else b.onclick=cb;
    return b;
  }
  function group(host,title,items){
    if(!items.length) return;
    var g=el('div','ccg'); g.appendChild(el('div','ccl',title));
    var row=el('div','ccr'); items.forEach(function(b){ row.appendChild(b); }); g.appendChild(row); host.appendChild(g);
  }
  function render(){
    if(!DATA) return;
    var host=document.getElementById('ccFilters'); if(!host) return;
    host.innerHTML='';
    var N=counts();
    group(host,T('النوع','Type'),[
      chip(T('الكل','All'),null,F.g==='all',function(){F.g='all';paint();}),
      chip(T('رجالي','Men'),N.g.men||0,F.g==='men',function(){F.g='men';paint();}),
      chip(T('نسائي','Women'),N.g.women||0,F.g==='women',function(){F.g='women';paint();}),
      chip(T('ولادي','Kids'),N.g.kids||0,F.g==='kids',function(){F.g='kids';paint();}),
      chip(T('يونيسكس','Unisex'),N.g.unisex||0,F.g==='unisex',function(){F.g='unisex';paint();})
    ]);
    group(host,T('الفئة','Category'),[
      chip(T('الكل','All'),null,F.c==='all',function(){F.c='all';paint();}),
      chip(T('ملابس','Clothes'),N.c.clothes||0,F.c==='clothes',function(){F.c='clothes';paint();}),
      chip(T('أحذية','Shoes'),N.c.shoes||0,F.c==='shoes',function(){F.c='shoes';paint();}),
      chip(T('شنط','Bags'),N.c.bags||0,F.c==='bags',function(){F.c='bags';paint();}),
      chip(T('إكسسوارات','Accessories'),N.c.accessories||0,F.c==='accessories',function(){F.c='accessories';paint();})
    ]);
    var bs=DATA.brands.filter(function(b){ return (N.b[String(b.id)]||0)>0 || String(F.b)===String(b.id); })
      .sort(function(a,b){ return (N.b[String(b.id)]||0)-(N.b[String(a.id)]||0); }).slice(0,60);
    var bchips=[chip(T('الكل','All'),null,F.b==='all',function(){F.b='all';paint();})];
    bs.forEach(function(b){ bchips.push(chip(isEn()?(b.en||b.ar):(b.ar||b.en),N.b[String(b.id)]||0,String(F.b)===String(b.id),function(){F.b=String(b.id);paint();})); });
    group(host,T('البراند','Brand'),bchips);
    var ss=DATA.stores.filter(function(s){ return (N.s[s.k]||0)>0 || F.s===s.k; })
      .sort(function(a,b){ return (N.s[b.k]||0)-(N.s[a.k]||0); }).slice(0,40);
    var schips=[chip(T('الكل','All'),null,F.s==='all',function(){F.s='all';paint();})];
    ss.forEach(function(s){ schips.push(chip(isEn()?(s.en||s.ar):(s.ar||s.en),N.s[s.k]||0,F.s===s.k,function(){F.s=s.k;paint();})); });
    group(host,T('المتجر','Store'),schips);
    var LET=['XXS','XS','S','M','L','XL','2XL','3XL','4XL','5XL'];
    var sizes=Object.keys(N.sz).filter(function(z){ return N.sz[z]>0; }).sort(function(a,b){
      var ia=LET.indexOf(a), ib=LET.indexOf(b);
      if(ia>=0||ib>=0){ return (ia<0?99:ia)-(ib<0?99:ib); }
      return Number(a)-Number(b);
    });
    if(sizes.length){
      var zc=[chip(T('الكل','All'),null,F.sz==='all',function(){F.sz='all';paint();})];
      sizes.slice(0,16).forEach(function(z){ zc.push(chip(z,N.sz[z],F.sz===z,function(){F.sz=z;paint();})); });
      group(host,T('المقاس','Size'),zc);
    }
    var pc=[chip(T('الكل','All'),null,F.pr==='all',function(){F.pr='all';paint();})];
    PR.forEach(function(r){ pc.push(chip(T('حتى ','Up to ').trim()+' '+fmt(r[1])+' ج.م',N.pr[r[0]]||0,F.pr===r[0],function(){F.pr=r[0];paint();})); });
    group(host,T('السعر','Price'),pc);
    var dc=[chip(T('الكل','All'),null,F.d==='all',function(){F.d='all';paint();})];
    DS.forEach(function(d){ dc.push(chip(fmt(d)+'%+',N.d[d]||0,String(F.d)===String(d),function(){F.d=String(d);paint();})); });
    group(host,T('الخصم','Discount'),dc);
  }
  function activeChips(){
    var host=document.getElementById('ccActive'); if(!host) return;
    host.innerHTML='';
    var any=false;
    var labels={g:{men:'رجالي',women:'نسائي',kids:'ولادي',unisex:'يونيسكس'},c:{clothes:'ملابس',shoes:'أحذية',bags:'شنط',accessories:'إكسسوارات'}};
    Object.keys(F).forEach(function(k){
      if(!F[k]||F[k]==='all') return;
      any=true;
      var lab=(labels[k]&&labels[k][F[k]])||(k==='b'&&(brandOf(F.b)||{}).ar)||(k==='s'&&(storeOf(F.s)||{}).ar)||F[k];
      var b=el('button','chip on',lab+' ✕'); b.type='button';
      b.onclick=function(){ F[k]='all'; paint(); };
      host.appendChild(b);
    });
    var clr=document.getElementById('ccClear');
    if(clr){ clr.hidden=!any; }
  }
  function cards(){
    var host=document.getElementById('ccBody'); if(!host) return;
    var list=DATA.offers.filter(function(o){ return pass(o); });
    list.sort(function(a,b){ return (b.d||0)-(a.d||0); });
    var meta=document.getElementById('ccMeta');
    if(meta) meta.textContent=T('بتشوف ','Showing ')+fmt(Math.min(SHOWN,list.length))+T(' من ',' of ')+fmt(list.length)+T(' عرض',' offers');
    host.innerHTML='';
    list.slice(0,SHOWN).forEach(function(o){
      var c=el('article','card ccc');
      var b=brandOf(o.b), s=storeOf(o.s);
      var h=el('div','cch',(b&&(isEn()?(b.en||b.ar):(b.ar||b.en)))||o.sn||'');
      c.appendChild(h);
      c.appendChild(el('div','cct',o.t||''));
      var pr=el('div','ccp');
      pr.appendChild(el('span','ccnow',fmt(o.p)+T(' ج.م',' EGP')));
      if(o.pb&&Number(o.pb)>Number(o.p)) pr.appendChild(el('span','ccwas',fmt(o.pb)));
      if(o.d) pr.appendChild(el('span','ccd',fmt(o.d)+'%'));
      c.appendChild(pr);
      var f=el('div','ccf');
      f.appendChild(el('span','ccs',(s&&(isEn()?(s.en||s.ar):(s.ar||s.en)))||o.sn||''));
      var dl=el('span','ccdl'+(s&&s.ok?' ok':' unk'), s&&s.ok?T('توصيل مؤكد','Delivery confirmed'):T('توصيل غير مؤكد','Delivery unconfirmed'));
      f.appendChild(dl);
      if(o.cf==='unconfirmed') f.appendChild(el('span','ccu',T('سعر غير مؤكد','Price unconfirmed')));
      c.appendChild(f);
      if(o.u){ var a=el('a','ccgo',T('شوف العرض ↗','See offer ↗')); a.href=o.u; a.target='_blank'; a.rel='noopener nofollow'; c.appendChild(a); }
      host.appendChild(c);
    });
    if(!list.length) host.appendChild(el('div','empty',T('مفيش عروض بالفلاتر دي','No offers match these filters')));
    var more=document.getElementById('ccMore');
    if(more){ more.hidden=list.length<=SHOWN; }
  }
  function paint(){ writeURL(); render(); activeChips(); cards(); }
  function load(){
    if(LOADED) return Promise.resolve();
    var b=encodeURIComponent(document.documentElement.getAttribute('data-build')||'');
    return fetch('clothes/catalog.json?v='+b,{cache:'no-store'}).then(function(r){ return r.ok?r.json():null; })
      .then(function(j){ if(!j) throw 0; DATA=j; LOADED=true; readURL(); paint(); })
      .catch(function(){ var h=document.getElementById('ccBody'); if(h) h.innerHTML='<div class="empty">'+(isEn()?'Clothes catalogue is loading…':'كتالوج الملابس بيحمّل…')+'</div>'; });
  }
  var btn=document.getElementById('ccMore');
  if(btn) btn.onclick=function(){ SHOWN+=60; cards(); };
  var clr=document.getElementById('ccClear');
  if(clr) clr.onclick=function(){ ['g','c','b','s','sz','pr','d'].forEach(function(k){ F[k]='all'; }); SHOWN=60; paint(); };
  var open=document.getElementById('ccFiltersBtn');
  if(open) open.onclick=function(){ var w=document.getElementById('ccFilters'); if(!w) return; var vis=w.style.display!=='none'; w.style.display=vis?'none':'block'; open.setAttribute('aria-expanded',vis?'false':'true'); };
  document.querySelectorAll('.tab[data-tab="fashion"]').forEach(function(t){ t.addEventListener('click',function(){ load(); }); });
  window.addEventListener('aq-lang',function(){ if(LOADED){ render(); activeChips(); cards(); } });
  if(location.hash==='#fashion') load();
  window.__ccLoad=load;
})();
