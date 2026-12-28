/* لاقيهالي — الواجهة الثابتة السريعة
   تقرأ JSON ثابتاً بنفس شكل عقد ORDS v20: sections.json + <sec>-first.json + <sec>-pN.json
   عربي أولاً في الترتيب (الترتيب جاهز في الملفات). */
(function () {
  var DATA = "data/";
  var PAGE = 500;
  var state = { sec: null, rows: [], page: 0, total: 0, hasMore: false, q: "" };

  var grid = document.getElementById("grid");
  var panel = document.getElementById("panel");
  var rowsEl = document.getElementById("rows");
  var metaEl = document.getElementById("meta");
  var moreEl = document.getElementById("more");
  var emptyEl = document.getElementById("empty");
  var qBox = document.getElementById("q");
  var headTitle = document.getElementById("sec-title");

  function getJSON(url) {
    return fetch(url, { headers: { Accept: "application/json" } }).then(function (r) {
      if (!r.ok) throw new Error(url + " " + r.status);
      return r.json();
    });
  }

  function money(p) {
    if (!p) return "";
    if (p.text) return p.text;
    if (p.amount == null) return "";
    try { return new Intl.NumberFormat("ar-EG").format(p.amount) + " ج.م"; }
    catch (e) { return p.amount + " ج.م"; }
  }

  function thumb(it) {
    if (!it.image_url) return null;
    var img = document.createElement("img");
    img.loading = "lazy";
    img.decoding = "async";
    img.alt = "";
    img.src = it.image_url;
    img.addEventListener("error", function () {
      var ph = document.createElement("div");
      ph.className = "ph";
      ph.setAttribute("aria-hidden", "true");
      if (img.parentNode) img.parentNode.replaceChild(ph, img);
    });
    return img;
  }

  function rowEl(it) {
    var d = document.createElement("div");
    d.className = "row";
    var a = document.createElement("a");
    a.href = it.source_url || "#";
    a.target = "_blank";
    a.rel = "noopener";
    var box = document.createElement("div");
    box.className = "body";
    var t = document.createElement("div");
    t.className = "t";
    t.textContent = it.title || "";
    var s2 = document.createElement("div");
    s2.className = "s";
    s2.textContent = [it.area_name, it.category, it.source_name].filter(Boolean).join(" · ");
    box.appendChild(t); box.appendChild(s2);
    var p = document.createElement("div");
    p.className = "p";
    var pv = document.createElement("span");
    pv.className = (it.price && it.price.text) ? "ptext" : "price";
    pv.textContent = money(it.price);
    p.appendChild(pv);
    var im = thumb(it);
    if (im) a.appendChild(im); else { var ph = document.createElement("div"); ph.className = "ph"; ph.setAttribute("aria-hidden", "true"); a.appendChild(ph); }
    a.appendChild(box); a.appendChild(p);
    d.appendChild(a);
    return d;
  }

  var rendered = 0;
  function filtered() {
    if (!state.q) return state.rows;
    var q = state.q.toLowerCase();
    return state.rows.filter(function (it) {
      return (it.title || "").toLowerCase().indexOf(q) >= 0 ||
             (it.subtitle || "").toLowerCase().indexOf(q) >= 0;
    });
  }
  function render(reset) {
    var list = filtered();
    if (reset) { rowsEl.textContent = ""; rendered = 0; }
    var frag = document.createDocumentFragment();
    for (var i = rendered; i < list.length; i++) frag.appendChild(rowEl(list[i]));
    rendered = list.length;
    rowsEl.appendChild(frag);
    emptyEl.classList.toggle("hide", list.length > 0);
    metaEl.textContent = state.q
      ? list.length + " نتيجة داخل " + state.rows.length + " محمّلة"
      : state.rows.length + " من " + state.total;
    moreEl.classList.toggle("hide", !state.hasMore);
    moreEl.textContent = state.hasMore ? "حمّل المزيد" : "";
  }

  /* 2026-12-28: أقسام ملفها واحد كامل (gov/news/job) — مفيش لها -p2، فالصفحات بتتقص على العميل
     بدل ما الزرار يطلب ٤٠٤ ويطلع «تعذّر تحميل هذا القسم». */
  var SINGLE = { gov: 1, news: 1, job: 1 }, FULL = {}, PER = 25;
  function loadLocalPage(n, replace) {
    var all = FULL[state.sec] || [];
    var slice = all.slice(n * PER, n * PER + PER);
    state.total = all.length;
    state.page = n;
    state.rows = replace ? slice : state.rows.concat(slice);
    state.hasMore = (n + 1) * PER < all.length;
    render(replace);
    return Promise.resolve();
  }
  function loadPage(n, replace) {
    if (SINGLE[state.sec]) {
      if (FULL[state.sec]) return loadLocalPage(n, replace);
      return getJSON(DATA + state.sec + ".json").then(function (j) {
        FULL[state.sec] = j.data || [];
        return loadLocalPage(n, replace);
      }).catch(function () {
        emptyEl.classList.remove("hide");
        emptyEl.textContent = "تعذّر تحميل هذا القسم.";
      });
    }
    var url = DATA + state.sec + (n === 0 ? "-first.json" : "-p" + n + ".json");
    return getJSON(url).then(function (j) {
      state.total = j.meta.total;
      state.hasMore = !!j.meta.has_more;
      state.page = n === 0 ? 1 : n;
      state.rows = replace ? j.data : state.rows.concat(j.data);
      render(replace);
      state.hasMore = !!j.meta.has_more;
      if (state.hasMore) {
        var secAt = state.sec, nextPage = state.page + 1;
        setTimeout(function () {
          if (state.sec !== secAt) return;
          fetch(DATA + secAt + "-p" + nextPage + ".json", { headers: { Accept: "application/json" }, priority: "low" }).catch(function () {});
        }, 2500);
      }
    }).catch(function () {
      emptyEl.classList.remove("hide");
      emptyEl.textContent = "تعذّر تحميل هذا القسم.";
    });
  }

  function openSection(sec, name) {
    state.sec = sec; state.rows = []; state.page = 0; state.q = ""; state.total = 0; rendered = 0;
    if (qBox) qBox.value = "";
    if (headTitle) headTitle.textContent = name || "";
    panel.classList.remove("hide");
    Array.prototype.forEach.call(grid.children, function (c) {
      c.setAttribute("aria-current", c.dataset.sec === sec ? "true" : "false");
    });
    loadPage(0, true);
  }

  function boot() {
    getJSON(DATA + "sections.json").then(function (j) {
      j.data.forEach(function (s) {
        var d = document.createElement("div");
        d.className = "sec";
        d.dataset.sec = s.section_code;
        d.setAttribute("role", "button");
        d.tabIndex = 0;
        d.innerHTML = '<div class="n"></div><div class="c"></div>';
        d.querySelector(".n").textContent = s.name_ar || s.section_code;
        d.querySelector(".c").textContent = s.item_count.toLocaleString("ar-EG") + " عنصر";
        d.addEventListener("click", function () { openSection(s.section_code, s.name_ar); });
        d.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") openSection(s.section_code, s.name_ar); });
        grid.appendChild(d);
      });
      var first = j.data[0];
      if (first) openSection(first.section_code, first.name_ar);
    });
  }

  if (qBox) {
    qBox.addEventListener("input", function () {
      state.q = qBox.value.trim();
      render(true);
    });
  }
  if (moreEl) {
    moreEl.addEventListener("click", function () {
      if (state.hasMore) { moreEl.disabled = true; loadPage(state.page + 1, false).then(function(){ moreEl.disabled = false; }); }
    });
  }
  var scrollBusy = false;
  window.addEventListener("scroll", function () {
    if (!state.hasMore || scrollBusy) return;
    if (window.innerHeight + window.scrollY > document.body.offsetHeight - 800) {
      scrollBusy = true;
      loadPage(state.page + 1, false).then(function () { scrollBusy = false; });
    }
  }, { passive: true });

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }
  boot();
})();
