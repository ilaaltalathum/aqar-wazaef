/* ===== أهم العروض — قسم جوه تاب الأدوية ===== */
(function(){
  var D=null, META=null, UNV=null, ERR='', F={cat:'all',chain:'all',band:'all',cur:'all'};
  var CUR_AR={EGP:'ج.م',SAR:'ر.س',AED:'د.إ'};
  var CUR_EN={EGP:'EGP',SAR:'SAR',AED:'AED'};
  function CUR_(c){ return (isEn()?CUR_EN:CUR_AR)[c]||c||''; }
  var BANDS=[['b1','٥–١٥٪',5,15],['b2','١٥–٢٥٪',15,25],['b3','٢٥–٤٠٪',25,40],['b4','أكثر من ٤٠٪',40,1000]];
  function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
  function has(v){return v!==null&&v!==undefined&&String(v).trim()!=='';}
  function num(n){try{var x=Number(n);if(!isFinite(x))return '—';return x.toLocaleString('ar-EG',{maximumFractionDigits:2});}catch(e){return String(n);}}
  function dn(n){try{var x=Number(n);if(!isFinite(x))return '—';return x.toLocaleString(isEn()?'en-GB':'ar-EG',{maximumFractionDigits:0});}catch(e){return String(n);}}
  function fmtDate(iso){
    try{ var d=new Date(iso); if(isNaN(d.getTime())) return '';
      var loc=isEn()?'en-GB':'ar-EG';
      var f=new Intl.DateTimeFormat(loc,{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit',timeZone:'Africa/Cairo'});
      return f.format(d);
    }catch(e){ return String(iso||'').slice(0,10); }
  }
  function fresh(){ /* as_of أقدم من ١٢ ساعة؟ */
    try{ var t=new Date(D.as_of).getTime(); return (Date.now()-t) < 12*3600*1000; }catch(e){ return true; }
  }
  function list(){
    var arr=(D&&D.offers)||[];
    return arr.filter(function(o){
      if(o.verified!==true) return false;
      if(o.expires_at && new Date(o.expires_at).getTime()<Date.now()) return false;
      if(F.cat!=='all' && o.category!==F.cat) return false;
      if(F.chain!=='all' && o.chain!==F.chain) return false;
      if(F.cur!=='all' && o.currency!==F.cur) return false;
      if(F.band!=='all'){
        var b=BANDS.filter(function(x){return x[0]===F.band;})[0];
        var p=Number(o.discount_percent)||0;
        if(!b||p<b[2]||p>=b[3]) return false;
      }
      return true;
    });
  }
  function isEn(){ return !!(window.__isEn&&window.__isEn()); }
  function card(o){
    var c=el('div','ofc');
    var im=el('div','ofimg');
    if(has(o.image_url)){
      var i=document.createElement('img'); i.src=o.image_url; i.alt=''; i.loading='lazy'; i.decoding='async';
      i.onerror=function(){ im.textContent=(o.product_name||'?').trim().charAt(0); i.remove(); };
      im.appendChild(i);
    } else { im.textContent=(o.product_name||'?').trim().charAt(0); }
    if(has(o.discount_percent)) im.appendChild(el('span','ofdisc','−'+num(o.discount_percent)+'٪'));
    c.appendChild(im);

    var nm=el('div','ofname',o.product_name||''); nm.setAttribute('dir','auto'); c.appendChild(nm);
    var meta=el('div','ofmeta',(o.chain||'')+(o.country?' · '+o.country:''));
    c.appendChild(meta);

    var pr=el('div','ofprice');
    if(has(o.price_after)){
      pr.appendChild(el('b','ofnow',num(o.price_after)+' '+CUR_(o.currency)));
    }
    if(has(o.price_before)) pr.appendChild(el('s','ofwas',num(o.price_before)+' '+CUR_(o.currency)));
    c.appendChild(pr);
    var _ch=PCHG[o.id];
    if(_ch && has(_ch.old) && has(_ch.now) && Number(_ch.old)!==Number(_ch.now)){
      var up=(Number(_ch.now)>Number(_ch.old));
      var cur2=CUR_(_ch.cur||o.currency);
      var bd=el('div','ofchg',(isEn()?('was '+num(_ch.old)+' → now '+num(_ch.now)+' '+cur2):('كان '+num(_ch.old)+' → بقى '+num(_ch.now)+' '+cur2)));
      bd.style.cssText='margin:2px 0 0;font-size:.78rem;font-weight:900;padding:2px 8px;border-radius:999px;display:inline-block;'+
        (up?'background:#fee2e2;color:#991b1b':'background:#dcfce7;color:#166534');
      c.appendChild(bd);
    }

    var st=el('div','ofstat');
    st.textContent = o.expires_at
      ? (isEn()?('Offer valid until '+fmtDate(o.expires_at)):('العرض ساري لحد '+fmtDate(o.expires_at)))
      : (isEn()?('Offer valid at last check: '+fmtDate(D.as_of)):('العرض ساري وقت آخر فحص: '+fmtDate(D.as_of)));
    c.appendChild(st);

    if(has(o.url)){
      var a=document.createElement('a'); a.className='ofbtn'; a.href=o.url; a.target='_blank'; a.rel='noopener nofollow';
      a.textContent = isEn() ? (o.link_type==='offers_page' ? 'See the offers page' : 'See the offer') : (o.link_type==='offers_page' ? 'شوف في صفحة العروض' : 'شوف العرض');
      c.appendChild(a);
    }
    return c;
  }
  function render(){
    var box=document.getElementById('ofBody'); if(!box) return;
    box.innerHTML='';
    var head=document.getElementById('ofHead');
    if(ERR){ if(head) head.textContent=''; box.appendChild(el('div','ofempty',isEn()?"Couldn't load the offers right now.":'مش قادر أحمّل العروض دلوقتي.')); return; }
    if(!D){ box.appendChild(el('div','ofempty',isEn()?'Loading…':'بيتحمّل…')); return; }
    if(head){
      var chains={}; (D.offers||[]).forEach(function(o){ chains[o.chain]=1; });
      var nch=Object.keys(chains).length, full=fmtDate(D.as_of), tOnly=full;
      try{ tOnly=new Intl.DateTimeFormat(isEn()?'en-GB':'ar-EG',{hour:'numeric',minute:'2-digit',timeZone:'Africa/Cairo'}).format(new Date(D.as_of)); }catch(e){}
      /* سطر قصير مضمون ما يتكسرش بحرف واحد على سطر — التاريخ الكامل في title */
      head.textContent=isEn()
        ? (dn(D.count||0)+' offers · '+dn(nch)+' chains · last check '+tOnly)
        : (dn(D.count||0)+' عرض · '+dn(nch)+' سلاسل · آخر فحص '+tOnly);
      head.title=(isEn()?'Offers: ':'عروض: ')+dn(D.count||0)+(isEn()?' · chains: ':' · سلاسل: ')+dn(nch)+(isEn()?' · last check ':' · آخر فحص ')+full;
      if(!fresh()){ head.textContent += ' ⚠ آخر تحديث متأخر'; head.classList.add('ofstale'); }
    }
    var rows=list();
    var cnt=document.getElementById('ofCount');
    if(cnt) cnt.textContent=rows.length+' عرض';
    /* سطر الصدق: عدد العروض اللي سعرها لسه بيتأكد — الرقم من counts.unverified_price_count في نفس الداتا */
    var unv=document.getElementById('ofUnv');
    if(!unv && cnt && cnt.parentNode){ unv=el('div','ofunv',''); unv.id='ofUnv'; cnt.parentNode.insertBefore(unv,cnt.nextSibling); }
    if(unv){
      if(UNV>0){ unv.textContent=isEn()?(dn(UNV)+' offers with a price being verified'):(dn(UNV)+' عرض سعره بيتأكد'); unv.hidden=false; }
      else { unv.textContent=''; unv.hidden=true; }
    }
    if(!rows.length){ box.appendChild(el('div','ofempty','مفيش عروض مطابقة للفلاتر.')); return; }

    var feat=rows.filter(function(o){return o.featured===true;});
    var rest=rows.filter(function(o){return o.featured!==true;});
    if(F.cat==='all'&&F.chain==='all'&&F.band==='all'&&F.cur==='all'&&feat.length){
      box.appendChild(el('div','ofsect','مميز'));
      var fr=el('div','ofgrid'); feat.forEach(function(o){ fr.appendChild(card(o)); }); box.appendChild(fr);
      box.appendChild(el('div','ofsect','كل العروض'));
    }
    var g=el('div','ofgrid'); rest.forEach(function(o){ g.appendChild(card(o)); }); box.appendChild(g);
  }
  function build(){
    var arr=(D&&D.offers)||[];
    function opts(key,label,sel){
      var m={},n={};
      arr.forEach(function(o){ var v=o[key]; if(has(v)){ m[v]=v; n[v]=(n[v]||0)+1; } });
      sel.innerHTML='';
      var o0=document.createElement('option'); o0.value='all'; o0.textContent=label; sel.appendChild(o0);
      Object.keys(m).forEach(function(k){ var o=document.createElement('option'); o.value=k; o.textContent=m[k]+' ('+n[k]+')'; sel.appendChild(o); });
      sel.value='all';
    }
    var sc=document.getElementById('ofCat'), sch=document.getElementById('ofChain'), sb=document.getElementById('ofBand'), su=document.getElementById('ofCur');
    var _EN=!!(window.__isEn&&window.__isEn());
    if(sc) opts('category',_EN?'All categories':'كل الأقسام',sc);
    if(sch) opts('chain',_EN?'All chains':'كل السلاسل',sch);
    if(su) opts('currency',_EN?'All currencies':'كل العملات',su);
    if(sb){ sb.innerHTML=''; var a0=document.createElement('option'); a0.value='all'; a0.textContent=_EN?'All discount bands':'كل نسب الخصم'; sb.appendChild(a0);
      BANDS.forEach(function(b){ var o=document.createElement('option'); o.value=b[0]; o.textContent=b[1]; sb.appendChild(o); }); sb.value='all'; }
    [['ofCat','cat'],['ofChain','chain'],['ofBand','band'],['ofCur','cur']].forEach(function(p){
      var s=document.getElementById(p[0]); if(!s||s.__b) return; s.__b=1;
      s.addEventListener('change',function(){ F[p[1]]=s.value; render(); });
    });
    var clr=document.getElementById('ofClear');
    if(clr&&!clr.__b){ clr.__b=1; clr.addEventListener('click',function(){ F={cat:'all',chain:'all',band:'all',cur:'all'};
      ['ofCat','ofChain','ofBand','ofCur'].forEach(function(id){ var s=document.getElementById(id); if(s) s.value='all'; }); render(); }); }
  }
  var PCHG={};
  function loadChanges(){
    return fetch('offers-pharma-changes.json?v='+(window.BUILD||''),{cache:'no-store'})
      .then(function(r){ return r.ok?r.json():null; })
      .then(function(j){
        PCHG={};
        ((j&&j.price_changed)||[]).forEach(function(x){
          if(!x||!x.id) return;
          PCHG[x.id]={old:x.old_price_after,now:x.new_price_after,cur:x.currency};
        });
      }).catch(function(){});
  }
  function load(){
    if(D) return;
    fetch('offers-pharma.json?v='+(window.BUILD||'')).then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
      .then(function(j){ D=j; build(); render();
        /* عدد الأسعار اللي لسه بتتأكد — ملف صغير (٩ كيلو) وما بيأخرش رسم الشبكة */
        fetch('offers-pharma-meta.json?v='+(window.BUILD||'')).then(function(r){ return r.ok?r.json():null; })
          .then(function(m){ try{ var c=m&&m.counts; if(c&&typeof c.unverified_price_count==='number'){ UNV=c.unverified_price_count; render(); } }catch(e){} })
          .catch(function(){});
        /* تغييرات الأسعار بتتجاب بعد الرسم — ممنوع تأخّر العرض نفسه */
        loadChanges().then(function(){ try{ render(); }catch(e){} });
      }).catch(function(){ ERR='1'; render(); });
  }
  function show(on){
    var sec=document.getElementById('ofSec'); if(!sec) return;
    sec.hidden=!on;
    var med=document.getElementById('medBody'), fil=document.querySelector('#panel-med .filters'), wh=document.getElementById('whSec');
    if(med) med.hidden=on;
    if(fil) fil.hidden=on;
    if(on&&wh) wh.hidden=true;
    var btns=document.querySelectorAll('#medSubnav button');
    Array.prototype.forEach.call(btns,function(b){ b.classList.toggle('on',(b.getAttribute('data-med')==='of')===on); });
    if(on) load();
  }
  window.__ofShow=show;
  function init(){
    var nav=document.getElementById('medSubnav'); if(!nav||nav.__ob) return; nav.__ob=1;
    nav.addEventListener('click',function(e){
      var b=e.target.closest?e.target.closest('button'):null; if(!b) return;
      if(b.getAttribute('data-med')==='of') show(true);
      else if(b.getAttribute('data-med')==='med'){ show(false); var w=document.getElementById('whSec'); if(w) w.hidden=true; }
    });
    render();
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init); else init();
})();
