
(function(){
  var sheet=document.getElementById("fpSheet"), title=document.getElementById("fpTitle"), body=document.getElementById("fpBody");
  if(!sheet||!title||!body) return;
  var T={
    privacy:["الخصوصية",
      '<p>الموقع مفتوح للكل من غير حساب ولا تسجيل. مفيش عندنا يوزر ولا باسورد ولا إيميل بتسجله.</p>'+
      '<p><b>اللي بيتخزن على جهازك بس:</b></p><ul>'+
      '<li>المدينة اللي اخترتها، والوضع الليلي/النهاري، ولغة الواجهة.</li>'+
      '<li>الذكر المختار في السبحة وعدّاده وهدفه (بيتحفظ في المتصفح).</li>'+
      '<li>آخر صفحة مصحف وأي علامات حطيتها.</li></ul>'+
      '<p>الحاجات دي في متصفحك انت، مش على سيرفر، ولو مسحت بيانات المتصفح بتتمسح.</p>'+
      '<p>مفيش بيع بيانات ولا مشاركة مع طرف تالت، ومفيش إعلانات مدفوعة بتتبعك.</p>'+
      '<p><b>الاستضافة:</b> الصفحة مستضافة على GitHub Pages، وملفات الصوت على Cloudflare، وبعض بيانات القرآن على CDN عام.</p>'],
    terms:["الشروط",
      '<p>الموقع بيجمع إعلانات ومعلومات من مصادر عامة (إعلانات عقارات ووظائف وعروض متاجر ومواعيد صلاة وأسعار).</p>'+
      '<ul><li>السعر والمواصفات مسؤولية المُعلن، مش مسؤولية الموقع.</li>'+
      '<li>الموقع مش وسيط ولا بائع ولا ضامن لأي صفقة أو وظيفة أو عرض.</li>'+
      '<li>اللينك الأصلي بتاع الإعلان هو المرجع، ولو فيه اختلاف بيننا وبينه، هو اللي بيمشي.</li>'+
      '<li>البيانات بتتحدث باستمرار، وممكن يحصل تأخير من المصدر نفسه.</li></ul>'+
      '<p>استخدم الموقع على مسؤوليتك، وراجع المصدر الأصلي قبل أي قرار مالي.</p>'],
    contact:["اتصل بنا",
      '<p>أسهل طريقة: كلّم مساعد الموقع نفسه — بياخد ملاحظتك وبيجاوبك على طول.</p>'+
      '<p>لو عندك إعلان غلط أو سعر قديم أو لينك مش شغال، ابعته من الشات واذكر اسم القسم.</p>',
      "ask"]
  };
  function open(k){
    if(k==="about"){
      close();
      var ds=document.querySelectorAll("details"), d=null;
      for(var i=0;i<ds.length;i++){ var sm=ds[i].querySelector("summary"); if(sm&&(sm.textContent||"").indexOf("عن الموقع")>-1){ d=ds[i]; break; } }
      if(d){ d.open=true; d.scrollIntoView({block:"center"}); }
      return;
    }
    var t=T[k]; if(!t) return;
    title.textContent=t[0]; body.innerHTML=t[1]+(t[2]==="ask"?'<button type="button" class="fp-go" id="fpAsk">افتح مساعد لاقيهالي</button>':"");
    sheet.hidden=false;
    var ask=document.getElementById("fpAsk");
    if(ask) ask.onclick=function(){
      close();
      var b=document.querySelector('[aria-label="اسأل مساعد لاقيهالي"]')||document.getElementById("askFab");
      if(b) b.click();
    };
  }
  function close(){ sheet.hidden=true; }
  document.addEventListener("click",function(e){
    var b=e.target&&e.target.closest?e.target.closest(".fnav-b"):null;
    if(!b) return;
    e.preventDefault(); open(b.getAttribute("data-fp"));
  });
  var x=document.getElementById("fpX"); if(x) x.onclick=close;
  sheet.addEventListener("click",function(e){ if(e.target===sheet) close(); });
  document.addEventListener("keydown",function(e){ if(e.key==="Escape"&&!sheet.hidden) close(); });
})();

;

/* أي لايت بوكس مفتوح يتقفل لما تغيّر القسم أو الـhash — كان بيفضل فوق الصفحة */
(function(){
  function shut(){
    var all=document.querySelectorAll(".lb.open");
    for(var i=0;i<all.length;i++){ all[i].classList.remove("open"); }
  }
  document.addEventListener("click",function(e){
    var t=e.target&&e.target.closest?e.target.closest(".tab,.go[data-qm],footer .fnav-b"):null;
    if(t) setTimeout(shut,30);
  },true);
  window.addEventListener("hashchange",function(){ setTimeout(shut,30); });
  document.addEventListener("keydown",function(e){ if(e.key==="Escape") shut(); });
})();
