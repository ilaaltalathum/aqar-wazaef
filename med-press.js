/* ===== خفض معلن (خبر صحفي) — بلوك منفصل جوه تاب الأدوية ===== */
(function(){
  var box=document.getElementById('medPress'); if(!box) return;
  var LOADED=false;
  function el(t,c,x){ var e=document.createElement(t); if(c) e.className=c; if(x!=null) e.textContent=x; return e; }
  function num(n){ try{ return Number(n).toLocaleString('ar-EG'); }catch(e){ return String(n); } }
  function money(n){ if(n==null) return '—'; try{ return Number(n).toLocaleString('ar-EG',{maximumFractionDigits:2}); }catch(e){ return String(n); } }
  function load(){
    if(LOADED) return; LOADED=true;
    var host=document.getElementById('medPressBody'); if(!host) return;
    host.innerHTML=''; host.appendChild(el('div','phempty','بيتحمّل…'));
    fetch('med/eg/medicine-price-announcements-2026-12-25.json?v='+(window.BUILD||''),{cache:'no-store'})
      .then(function(r){ if(!r.ok) throw new Error('HTTP '+r.status); return r.json(); })
      .then(function(j){ render(j); })
      .catch(function(){ host.innerHTML=''; host.appendChild(el('div','phempty','الملف مش راضية ينزل.')); });
  }
  function render(j){
    var host=document.getElementById('medPressBody'); if(!host) return;
    var rows=(j&&j.announced_reductions)||[];
    var c=document.getElementById('medPressCount'); if(c) c.textContent=num(rows.length);
    host.innerHTML='';
    if(!rows.length){ host.appendChild(el('div','phempty','مفيش صفوف معلنة.')); return; }
    var wrap=el('div','phlist');
    rows.forEach(function(r){
      var card=el('div','phc');
      card.appendChild(el('div','phn',r.name_ar||r.name_en||r.id));
      var line=[r.strength,r.form,r.pack].filter(function(x){return x;}).join(' · ');
      if(line) card.appendChild(el('div','phloc',line));
      var b=el('div','phb');
      b.appendChild(el('span','phb2','كان '+money(r.reported_previous_price)+' ج.م'));
      b.appendChild(el('span','phb2 ph24','بقى '+money(r.reported_new_price)+' ج.م'));
      card.appendChild(b);
      var s=el('a','phsrc','المصدر: '+(r.source_name||'خبر صحفي')+' ↗');
      s.href=r.source_url||'#'; s.target='_blank'; s.rel='noopener nofollow';
      card.appendChild(s);
      wrap.appendChild(card);
    });
    host.appendChild(wrap);
  }
  box.addEventListener('toggle',function(){ if(box.open) load(); });
  window.addEventListener('aq-lang',function(){ if(box.open && LOADED){ LOADED=false; load(); } });
})();
