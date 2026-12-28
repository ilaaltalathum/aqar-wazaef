/* تلفزيون — تاب مستقل بيضيف نفسه للصفحة. مفيش أي تعديل على index.html غير سطر الـscript. */

  function __t(ar,en){ return (window.__isEn&&window.__isEn())?en:ar; }
(function () {
  'use strict';
  var BASE = 'tv/';
  var IDX = null, ROWS = null, CURCC = null, SPORT = null;
  var ST = { view: 'ch', cc: null, cat: 'all', lang: 'all', q: '', qual: 'all', onlyOn: false, page: 1, sportDay: null };
  var PAGE = 60;
  var HASH0 = (typeof location !== 'undefined' && location.hash) || '';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var el = function (t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[m]; }); };
  var ARNUM = function (n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); };
  var DAYS = ['الأحد', 'الاتنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  var MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

  function ver(u) {
    if (!window.BUILD || /^https?:/i.test(u)) return u;
    return u + (u.indexOf('?') > -1 ? '&' : '?') + 'v=' + encodeURIComponent(window.BUILD);
  }
  function getJSON(u) {
    return fetch(ver(u), { credentials: 'same-origin', cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    });
  }

  /* ---------- بناء التاب ---------- */
  function build() {
    if (document.getElementById('panel-tv')) return true;
    var nav = document.querySelector('.tabs.wrap') || document.querySelector('.tabs');
    var main = document.querySelector('main.wrap') || document.querySelector('main');
    if (!nav || !main) return false;

    var btn = el('button', 'tab');
    btn.type = 'button';
    btn.setAttribute('data-tab', 'tv');
    btn.innerHTML = 'القنوات <span class="cnt" id="n-tv"></span>';
    var anchor = nav.querySelector('.tab[data-tab="radio"]');
    if (anchor && anchor.nextSibling) nav.insertBefore(btn, anchor.nextSibling); else nav.appendChild(btn);

    var sec = el('section');
    sec.id = 'panel-tv';
    sec.hidden = true;
    main.appendChild(sec);

    btn.onclick = function (ev) { if (ev) ev.preventDefault(); try{ if(window.__tabGo) window.__tabGo(btn); }catch(e){} activate(); };
    return true;
  }

  /* ---------- الهيكل ---------- */
  function shell() {
        var sec = document.getElementById('panel-tv');
    if (sec.dataset.ready) return;
    sec.dataset.ready = '1';
    sec.innerHTML =
      '<div class="tvhead">' +
        '<div class="tvsub" role="tablist">' +
          '<button type="button" data-v="ch" class="on">القنوات</button>' +
          '<button type="button" data-v="sp">'+__t('الرياضة','Sports')+'</button>' +
        '</div>' +
        '<div class="tvstat" id="tvStat"></div>' +
      '</div>' +
      '<div id="tvBody"></div>' +
      '<div class="tvplay" id="tvPlay"><div class="bar"><span class="t" id="tvPlayT"></span>' +
        '<button type="button" id="tvNewTab">تاب جديد</button><button type="button" id="tvClose">إغلاق</button></div>' +
        '<div class="tvnav" style="display:flex;gap:6px;margin:0 0 6px">' +
          '<button type="button" id="tvPrev" style="flex:1;min-height:34px;border-radius:10px;border:1px solid #2c4040;background:#1c2b2b;color:#fff;font:inherit;font-size:.74rem;font-weight:800;cursor:pointer">› السابقة</button>' +
          '<button type="button" id="tvNext" style="flex:1;min-height:34px;border-radius:10px;border:1px solid #2c4040;background:#1c2b2b;color:#fff;font:inherit;font-size:.74rem;font-weight:800;cursor:pointer">‹ التالية</button>' +
        '</div>' +
        '<div class="msg" id="tvMsg"></div>' +
        '<video id="tvVideo" playsinline controls></video></div>' +
      '<div class="tvsheet" id="tvSheet"><div class="box"><h4>الفلاتر</h4>' +
        '<label style="font-size:.74rem;font-weight:800;color:var(--muted)">اللغة</label><select id="shLang"></select>' +
        '<label style="font-size:.74rem;font-weight:800;color:var(--muted)">الجودة</label><select id="shQual"></select>' +
        '<button type="button" class="go" id="shGo">تم</button></div></div>';
    sec.querySelectorAll('.tvsub button').forEach(function (b) {
      b.onclick = function () { ST.view = b.getAttribute('data-v'); render(); };
    });
    $('#tvClose').onclick = stopPlay;
    $('#tvPrev').onclick = function () { step(-1); };
    $('#tvNext').onclick = function () { step(1); };
    (function () {
      var v = $('#tvVideo'), sx = 0, sy = 0, tracking = false;
      v.addEventListener('touchstart', function (e) {
        if (!e.touches || !e.touches.length) return;
        sx = e.touches[0].clientX; sy = e.touches[0].clientY; tracking = true;
      }, { passive: true });
      v.addEventListener('touchend', function (e) {
        if (!tracking) return;
        tracking = false;
        var t = (e.changedTouches && e.changedTouches[0]) || null;
        if (!t) return;
        var dx = t.clientX - sx, dy = t.clientY - sy;
        if (Math.abs(dx) < 55 || Math.abs(dy) > Math.abs(dx)) return;
        step(dx > 0 ? -1 : 1);
      }, { passive: true });
    })();
    $('#tvNewTab').onclick = function () { if (CURURL) window.open(CURURL, '_blank', 'noopener'); };
    $('#tvSheet').onclick = function (e) { if (e.target === this) this.classList.remove('on'); };
    $('#shGo').onclick = function () { $('#tvSheet').classList.remove('on'); renderList(); };
    $('#shLang').onchange = function () { ST.lang = this.value; renderList(); };
    $('#shQual').onchange = function () { ST.qual = this.value; renderList(); };
  }

  /* ---------- التشغيل ---------- */
  var hls = null, CURURL = null, CURNAME = '', WATCH = null;
  var VIEW = null, VIEWCC = null, CURIDX = -1;
  function playAt(idx) {
    if (!VIEW || !VIEW.length) return;
    if (idx < 0) idx = VIEW.length - 1;
    if (idx >= VIEW.length) idx = 0;
    var r = VIEW[idx];
    if (!r) return;
    var st = chanState(r);
    if (!st.best) return;
    CURIDX = idx;
    play(r.n, st.best[1]);
  }
  function step(dir) {
    if (!VIEW || !VIEW.length) return;
    var i = CURIDX, tries = 0;
    do {
      i = i + dir;
      if (i < 0) i = VIEW.length - 1;
      if (i >= VIEW.length) i = 0;
      tries++;
      var st = chanState(VIEW[i]);
      if (st.best) break;
    } while (tries < VIEW.length);
    playAt(i);
  }
  var FAILS = {};
  function stopPlay() {
    if (WATCH) { clearTimeout(WATCH); WATCH = null; }
    var v = document.getElementById('tvVideo');
    if (hls) { try { hls.destroy(); } catch (e) {} hls = null; }
    if (v) { try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) {} }
    var p = document.getElementById('tvPlay'); if (p) p.classList.remove('on');
    var pnl2 = document.getElementById('panel-tv'); if (pnl2) pnl2.classList.remove('playing');
    CURURL = null; CURNAME = '';
  }
  function msg(t) {
    var m = document.getElementById('tvMsg');
    if (m) { m.textContent = t || ''; m.classList.toggle('on', !!t); }
    var b = document.getElementById('tvNewTab');
    if (b) b.style.display = t ? '' : '';
  }
  function fail(name, text) {
    msg(text);
    if (!name) return;
    FAILS[name] = (FAILS[name] || 0) + 1;
    if (FAILS[name] >= 2) markDead(name);
  }
  function markDead(name) {
    var cards = document.querySelectorAll('#panel-tv .tvc[data-nm]');
    for (var i = 0; i < cards.length; i++) {
      if (cards[i].getAttribute('data-nm') !== name) continue;
      var b = cards[i].querySelector('.stbadge');
      if (b) { b.className = 'badge off stbadge'; b.textContent = 'مش بترد'; }
    }
  }
  function hlsErrText(data) {
    var d = (data && data.details) || '';
    var code = (data && data.response && data.response.code) || 0;
    if (code === 403 || code === 404) return 'اللينك مش شغال.';
    if (code === 401) return 'القناة محتاجة تسجيل دخول — مش متاحة.';
    if (code >= 500) return 'سيرفر القناة مش بيرد دلوقتي.';
    if (d.indexOf('TimeOut') >= 0) return 'مفيش اتصال بالقناة.';
    if (d.indexOf('manifest') >= 0 && d.indexOf('LoadError') >= 0) return 'القناة مش بتفتح دلوقتي — جرّب «تاب جديد».';
    if (d.indexOf('Parsing') >= 0) return 'صيغة البث مش مفهومة للمتصفح — جرّب «تاب جديد».';
    if (d.indexOf('frag') >= 0) return 'البث بيتقطع — جرّب «تاب جديد».';
    if (d.indexOf('bufferAppendError') >= 0 || d.indexOf('bufferAddCodecError') >= 0) return 'المتصفح مش عارف يشغّل الصيغة دي — جرّب «تاب جديد».';
    if (d.indexOf('mediaError') >= 0) return 'المتصفح رفض تشغيل القناة — جرّب «تاب جديد».';
    return 'القناة مش بتفتح دلوقتي.';
  }
  function armWatchdog(name) {
    if (WATCH) clearTimeout(WATCH);
    WATCH = setTimeout(function () {
      var v = document.getElementById('tvVideo');
      if (!v) return;
      if (v.currentTime > 0 || v.readyState >= 3) return;
      if (location.protocol === 'https:' && CURURL && CURURL.indexOf('http://') === 0) return;
      var mm = document.getElementById('tvMsg');
      if (mm && mm.classList.contains('on')) return;
      fail(name, 'القناة مش بتفتح دلوقتي — مفيش صورة بعد ٨ ثواني. جرّب «تاب جديد».');
    }, 8000);
  }
  function play(name, url) {
    stopPlay();
    var box = document.getElementById('tvPlay'), v = document.getElementById('tvVideo');
    document.getElementById('tvPlayT').textContent = name || '';
    box.classList.add('on'); msg('');
    var pnl = document.getElementById('panel-tv'); if (pnl) pnl.classList.add('playing');
    CURURL = url; CURNAME = name || '';
    var nb = document.getElementById('tvPlayT'); if (nb) nb.textContent = name || '';
    var btn = document.getElementById('tvNewTab');
    if (btn) { btn.onclick = function () { if (CURURL) window.open(CURURL, '_blank', 'noopener'); }; }
    if (location.protocol === 'https:' && url.indexOf('http://') === 0) {
      fail(name, 'اللينك ده http ومش هيشتغل جوه صفحة https — جرّب «تاب جديد».');
      return;
    }
    armWatchdog(name);
    var isHls = /\.m3u8(\?|$)/i.test(url);
    if (isHls) {
      loadHls(function (ok) {
        if (!ok || !window.Hls || !window.Hls.isSupported()) {
          v.src = url;
          var pn = v.play(); if (pn && pn.catch) pn.catch(function () {});
          v.onerror = function () {
            var c = v.error ? v.error.code : 0;
            if (c === 4) fail(name, 'المتصفح مش مسموح له يشغّل القناة دي — جرّب «تاب جديد».');
            else if (c === 2) fail(name, 'مفيش اتصال بالقناة.');
            else fail(name, 'القناة مش بتفتح دلوقتي.');
          };
          v.onplaying = function () { if (WATCH) { clearTimeout(WATCH); WATCH = null; } };
          return;
        }
        hls = new window.Hls({ enableWorker: false, lowLatencyMode: false, manifestLoadingTimeOut: 12000, manifestLoadingMaxRetry: 1, levelLoadingMaxRetry: 1, fragLoadingMaxRetry: 1 });
        hls.on(window.Hls.Events.ERROR, function (e, d) {
          try { console.log('TVHLS ' + JSON.stringify({ name: CURNAME, type: d.type, details: d.details, code: d.response && d.response.code, url: (d.url || '').slice(0, 90) })); } catch (x) {}
          if (d && d.fatal) { fail(CURNAME, hlsErrText(d)); }
        });
        hls.loadSource(url); hls.attachMedia(v);
        hls.on(window.Hls.Events.MANIFEST_PARSED, function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); });
        hls.on(window.Hls.Events.FRAG_LOADED, function () { if (WATCH) { clearTimeout(WATCH); WATCH = null; } });
      });
    } else {
      v.src = url;
      var p = v.play(); if (p && p.catch) p.catch(function () {});
      v.onerror = function () {
        var c = v.error ? v.error.code : 0;
        if (c === 4) fail(name, 'المتصفح مش مسموح له يشغّل القناة دي — جرّب «تاب جديد».');
        else if (c === 2) fail(name, 'مفيش اتصال بالقناة.');
        else fail(name, 'القناة مش بتفتح دلوقتي.');
      };
      v.onplaying = function () { if (WATCH) { clearTimeout(WATCH); WATCH = null; } };
    }
  }
  var hlsLoading = false, hlsCbs = [];
  function loadHls(cb) {
    if (window.Hls) return cb(true);
    hlsCbs.push(cb);
    if (hlsLoading) return;
    hlsLoading = true;
    var s = document.createElement('script');
    s.src = BASE + 'hls.min.js';
    s.onload = function () { hlsLoading = false; hlsCbs.splice(0).forEach(function (f) { f(true); }); };
    s.onerror = function () { hlsLoading = false; hlsCbs.splice(0).forEach(function (f) { f(false); }); };
    document.head.appendChild(s);
  }

  /* ---------- البيانات ---------- */
  function boot() {
    shell();
    if (IDX) { render(); return; }
    var st = $('#tvStat'); if (st) st.textContent = 'بيحمّل…';
    getJSON(BASE + 'data/index.json').then(function (d) {
      IDX = d;
      /* البانل ميفتحش فاضي: لو مفيش بلد مختار، افتح على مصر وقنواتها فورًا (وفي «‹ كل البلاد» للرجوع) */
      if (!ST.cc) { try { pickCountry('EG'); return; } catch (e) {} }
      render();
    }).catch(function () {
      var st2 = $('#tvStat'); if (st2) st2.textContent = 'مش قادر يحمّل البيانات';
      var b = $('#tvBody'); if (b) b.innerHTML = '<div class="tvempty">البيانات مش متاحة دلوقتي.</div>';
    });
  }

  function countryRow(cc) {
    if (!IDX) return null;
    for (var i = 0; i < IDX.list.length; i++) if (IDX.list[i].c === cc) return IDX.list[i];
    return null;
  }

  function render() {
    var b = $('#tvBody'); if (!b || !IDX) return;
    var st = $('#tvStat');
    var sub = document.querySelectorAll('#panel-tv .tvsub button');
    for (var i = 0; i < sub.length; i++) sub[i].classList.toggle('on', sub[i].getAttribute('data-v') === ST.view);
    if (st) st.textContent = (window.__isEn&&window.__isEn()) ? (window.__num(IDX.total)+' stations · '+window.__num(IDX.countries)+' countries · '+window.__num(IDX.working)+' live') : (IDX.total + ' قناة · ' + IDX.countries + ' بلد · ' + IDX.working + ' شغالة');
    if (ST.view === 'sp') return renderSport(b);
    if (!ST.cc) return renderCountries(b);
    return renderChannels(b);
  }

  /* ---------- اختيار البلد ---------- */
  function renderCountries(b) {
    var hot = ['EG', 'SA', 'AE', 'QA', 'KW', 'JO', 'MA', 'DZ', 'TN', 'IQ', 'TR', 'UK', 'US'];
    var h = '<div class="tvfilters"><div class="tvrow"><input class="tvin" id="tvCQ" type="search" placeholder="دوّر على بلد…" aria-label="بحث بلد"></div>' +
      '<div class="tvchips" id="tvHot"></div></div><div class="tvcountry" id="tvCo"></div>' +
      '<p class="tvnote">كل قناة في فهرس iptv-org المفتوح لكل بلد. الحالة من فحص مباشر لكل لينك بث وقت بناء الصفحة. القنوات اللي ملهاش لينك عام بتظهر بـ«مفيش لينك عام» ومش بتتشال.</p>';
    b.innerHTML = h;
    var hotBox = $('#tvHot');
    hot.forEach(function (cc) {
      var r = countryRow(cc); if (!r) return;
      var c = el('button', 'tvchip', esc(r.n));
      c.type = 'button'; c.onclick = function () { pickCountry(cc); };
      hotBox.appendChild(c);
    });
    function paint(q) {
      var box = $('#tvCo'); box.innerHTML = '';
      var ql = (q || '').trim().toLowerCase();
      IDX.list.forEach(function (r) {
        if (ql && r.n.toLowerCase().indexOf(ql) < 0 && r.c.toLowerCase().indexOf(ql) < 0) return;
        var c = el('button', 'tvco' + (r.c === ST.cc ? ' sel' : ''),
          '<span class="fl">' + esc(r.c) + '</span><span class="nm">' + esc(r.n) + '</span><span class="ct">' + r.on + ' \u0634\u063a\u0627\u0644\u0629</span>');
        c.type = 'button';
        c.title = __t(r.on + ' شغالة من ' + r.t + ' قناة', r.on + ' live of ' + r.t + ' stations');
        c.onclick = function () { pickCountry(r.c); };
        box.appendChild(c);
      });
      if (!box.children.length) box.innerHTML = '<div class="tvempty">مفيش بلد بالاسم ده.</div>';
    }
    paint('');
    $('#tvCQ').oninput = function () { paint(this.value); };
  }

  function pickCountry(cc) {
    ST.cc = cc; ST.cat = 'all'; ST.lang = 'all'; ST.q = ''; ST.qual = 'all'; ST.page = 1;
    var b = $('#tvBody');
    b.innerHTML = '<div class="tvempty">بيحمّل قنوات ' + esc((countryRow(cc) || {}).n || '') + '…</div>';
    getJSON(BASE + 'data/' + cc + '.json').then(function (rows) {
      ROWS = rows;
      render();   /* render بيحدّث سطر الحالة كمان — عشان «بيحمّل…» تختفي أول ما القنوات توصل */
    })
      .catch(function () {
        ROWS = null;
        var b2 = $('#tvBody'); if (b2) b2.innerHTML = '<div class="tvempty">قنوات البلد مش متاحة دلوقتي.</div>';
        var st2 = $('#tvStat'); if (st2) st2.textContent = 'تعذر التحميل — جرّب تحديث';
      });
  }

  /* ---------- القنوات ---------- */
  function chanState(r) {
    var on = false, best = null, hasHttp = false;
    for (var i = 0; i < r.s.length; i++) {
      var s = r.s[i];
      if (s[2] === 'on') { on = true; if (!best) best = s; }
      if (s[2] === 'on' && s[1].indexOf('http://') === 0) hasHttp = true;
    }
    if (!on) { for (var j = 0; j < r.s.length; j++) if (!best) best = r.s[j]; }
    return { on: on, best: best, any: r.s.length > 0, http: hasHttp };
  }
  function filtered() {
    var out = [];
    var q = ST.q.trim().toLowerCase();
    for (var i = 0; i < ROWS.length; i++) {
      var r = ROWS[i], stt = chanState(r);
      if (ST.onlyOn && !stt.on) continue;
      if (ST.cat !== 'all' && r.k.indexOf(ST.cat) < 0) continue;
      if (ST.lang !== 'all' && r.l.indexOf(ST.lang) < 0) continue;
      if (ST.qual !== 'all' && !(stt.best && stt.best[0] === ST.qual)) continue;
      if (q && (r.n + ' ' + r.k.join(' ') + ' ' + r.l.join(' ')).toLowerCase().indexOf(q) < 0) continue;
      out.push(r);
    }
    return out;
  }

  function renderChannels(b) {
    if (!ROWS) return;
    var cr = countryRow(ST.cc) || { n: ST.cc, f: '' };
    var cats = {}, quals = {}, langs = {}, onCount = 0;
    ROWS.forEach(function (r) {
      var s = chanState(r);
      if (s.on) onCount++;
      if (ST.onlyOn && !s.on) return;
      r.k.forEach(function (k) { cats[k] = (cats[k] || 0) + 1; });
      if (s.best && s.best[0]) quals[s.best[0]] = (quals[s.best[0]] || 0) + 1;
      r.l.forEach(function (l) { langs[l] = (langs[l] || 0) + 1; });
    });
    var catList = Object.keys(cats).sort(function (a, b) { return cats[b] - cats[a]; });
    var qualList = Object.keys(quals).sort(function (a, b) { return parseInt(b) - parseInt(a); });

    var h = '<div class="tvfilters">' +
      '<div class="tvrow"><button type="button" class="tvback" id="tvBack">'+__t('‹ كل البلاد','‹ All countries')+'</button>' +
      '<b style="font-size:.92rem">' + esc(cr.f + ' ' + cr.n) + '</b>' +
      '<button type="button" class="tvtoggle' + (ST.onlyOn ? ' on' : '') + '" id="tvOn">' + __t('متاح دلوقتي','Live now') + '</button>' +
      '<button type="button" class="tvtoggle tvfbtn" id="tvFBtn">' + __t('الفلاتر','Filters') + '</button></div>' +
      '<div class="tvchips" id="tvCats"></div>' +
      '<div class="tvrow desk"><input class="tvin" id="tvQ" type="search" placeholder="' + __t('دوّر على قناة…','Search a channel…') + '" value="' + esc(ST.q) + '" aria-label="' + __t('بحث قناة','Search channels') + '">' +
        '<select id="tvLang" aria-label="' + __t('اللغة','Language') + '"><option value="all">' + __t('كل اللغات','All languages') + '</option>' +
        Object.keys(langs).sort(function (a, b) { return langs[b] - langs[a]; }).map(function (l) { return '<option value="' + esc(l) + '"' + (ST.lang === l ? ' selected' : '') + '>' + esc(l) + ' (' + ARNUM(langs[l]) + ')</option>'; }).join('') +
        '</select><select id="tvQual" aria-label="' + __t('الجودة','Quality') + '"><option value="all">' + __t('كل الجودات','All qualities') + '</option>' +
        qualList.map(function (q) { return '<option value="' + esc(q) + '"' + (ST.qual === q ? ' selected' : '') + '>' + esc(q) + '</option>'; }).join('') +
        '</select></div></div>' +
      '<div id="tvList"></div>';
    b.innerHTML = h;

    /* تصنيفات القنوات جاية عربي من الداتا — خريطة EN للأنماط المعروفة، وغيرها يفضل زي ما هو */
    var CAT_EN = {'ديني':'Religious','أفلام':'Movies','افلام':'Movies','مسلسلات':'Series','موسيقى':'Music','ترفيه':'Entertainment',
      'لايف ستايل':'Lifestyle','وثائقي':'Documentary','كوميدي':'Comedy','ثقافة':'Culture','عائلي':'Family','طبخ':'Cooking',
      'رياضة':'Sports','أخبار':'News','أطفال':'Kids','تعليمي':'Educational','منوعات':'Variety','أغاني':'Songs','برامج':'Shows'};
    var cc = $('#tvCats');
    var all = el('button', 'tvchip' + (ST.cat === 'all' ? ' on' : ''), __t('الكل ','All ') + '<b>' + ((window.__isEn&&window.__isEn())?window.__num(ST.onlyOn ? onCount : ROWS.length):(ST.onlyOn ? onCount : ROWS.length)) + '</b>');
    all.type = 'button'; all.onclick = function () { ST.cat = 'all'; ST.page = 1; renderChannels(b); };
    cc.appendChild(all);
    catList.forEach(function (k) {
      var _kl = (window.__isEn&&window.__isEn()) ? (CAT_EN[String(k).trim()] || String(k)) : String(k);
      var c = el('button', 'tvchip' + (ST.cat === k ? ' on' : ''), esc(_kl) + ' <b>' + ((window.__isEn&&window.__isEn())?window.__num(cats[k]):cats[k]) + '</b>');
      c.type = 'button'; c.onclick = function () { ST.cat = k; ST.page = 1; renderChannels(b); };
      cc.appendChild(c);
    });
    $('#tvBack').onclick = function () { ST.cc = null; ROWS = null; render(); };
    $('#tvOn').onclick = function () { ST.onlyOn = !ST.onlyOn; ST.page = 1; renderChannels(b); };
    $('#tvQ').oninput = function () { ST.q = this.value; ST.page = 1; renderList(); };
    $('#tvLang').onchange = function () { ST.lang = this.value; ST.page = 1; renderList(); };
    $('#tvQual').onchange = function () { ST.qual = this.value; ST.page = 1; renderList(); };
    $('#tvFBtn').onclick = function () {
      var s = $('#tvSheet'); $('#shLang').innerHTML = $('#tvLang').innerHTML; $('#shLang').value = ST.lang;
      $('#shQual').innerHTML = $('#tvQual').innerHTML; $('#shQual').value = ST.qual;
      s.classList.add('on');
    };
    renderList();
  }

  function renderList() {
    var box = $('#tvList'); if (!box || !ROWS) return;
    var rows = filtered();
    var onAll = 0;
    ROWS.forEach(function (r) { if (chanState(r).on) onAll++; });
    var show = rows.slice(0, ST.page * PAGE);
    var h = '<div class="tvrow" style="margin:2px 0 0"><span style="font-size:.76rem;font-weight:800;color:var(--muted)">' +
      ((window.__isEn&&window.__isEn()) ? (ST.onlyOn ? (window.__num(rows.length)+' live of '+window.__num(ROWS.length)+' stations') : (window.__num(rows.length)+' stations · '+window.__num(onAll)+' live')) : (ST.onlyOn ? (rows.length + ' شغالة من ' + ROWS.length + ' قناة') : (rows.length + ' قناة · ' + onAll + ' شغالة'))
      ) + (ST.cat !== 'all' ? ' · ' + esc(ST.cat) : '') + '</span></div>';
    if (!rows.length) { box.innerHTML = h + '<div class="tvempty">مفيش قناة بالفلتر ده.</div>'; return; }
    h += '<div class="tvgrid">';
    show.forEach(function (r, i) {
      var s = chanState(r);
      var logo = r.g ? '<img src="' + esc(r.g) + '" alt="" loading="lazy" referrerpolicy="no-referrer"' + (r.lc ? ' class="lc"' : '') + ' onerror="this.style.visibility=\'hidden\'">'
                     : '<span class="ph">' + esc((r.n || '?').slice(0, 1)) + '</span>';
      var badge = s.on ? ('<span class="badge on">'+__t('شغالة','Live')+'</span>') : (s.any ? ('<span class="badge off">'+__t('واقف','Down')+'</span>') : ('<span class="badge no">'+__t('مفيش لينك مباشر','No direct link')+'</span>'));
      if (r.p) badge = '<span class="badge off">بث مدفوع — مش متاح</span>';
      var acts = '';
      if (r.p) {
        acts = r.w ? '<a href="' + esc(r.w) + '" target="_blank" rel="noopener noreferrer">موقع القناة</a>' : '';
      } else if (s.best) {
        acts = '<button type="button" class="p" data-play="' + i + '">' + __t('شغّل','Play') + '</button>' +
               '<a href="' + esc(s.best[1]) + '" target="_blank" rel="noopener noreferrer">تاب جديد</a>';
      } else if (r.w) {
        acts = '<a href="' + esc(r.w) + '" target="_blank" rel="noopener noreferrer">موقع القناة</a>';
      }
      if (r.y) acts += '<a href="' + esc(r.y) + '" target="_blank" rel="noopener noreferrer">يوتيوب</a>';
      h += '<div class="tvc" data-nm="' + esc(r.n) + '"><div class="top">' + logo + '<div style="min-width:0"><div class="nm">' + esc(r.n) + '</div>' +
        '<div class="meta">' + esc(r.k.join(' · ')) + (s.best && s.best[0] ? ' · ' + esc(s.best[0]) : '') + '</div></div></div>' +
        '<div class="meta">' + badge.replace('class="badge ', 'class="badge stbadge ') + (s.best && s.best[3] ? ' <span class="badge on">' + __t('رسمي','Official') + '</span>' : '') + '</div>' +
        '<div class="act">' + acts + '</div></div>';
    });
    h += '</div>';
    if (rows.length > show.length) h += '<button type="button" class="tvmore" id="tvMore">+' + ((window.__isEn&&window.__isEn()) ? window.__num(Math.min(PAGE, rows.length - show.length)) + ' more (' + window.__num(rows.length - show.length) + ' left)' : ARNUM(Math.min(PAGE, rows.length - show.length)) + ' كمان (' + ARNUM(rows.length - show.length) + ' فاضل)') + '</button>';
    box.innerHTML = h;
    if ($('#tvMore')) $('#tvMore').onclick = function () { ST.page++; renderList(); };
    VIEW = rows; VIEWCC = ST.cc;
    box.querySelectorAll('[data-play]').forEach(function (bt) {
      bt.onclick = function () {
        var idx = parseInt(bt.getAttribute('data-play'), 10);
        playAt(idx);
      };
    });
  }

  /* نسخة البناء في لينك البيانات — عشان ما تتقراش جولة قديمة من كاش المتصفح */
  function BUST() {
    var b = document.documentElement.getAttribute('data-build') || window.BUILD || '';
    return b ? ('?v=' + encodeURIComponent(b)) : ('?t=' + Date.now());
  }

  /* ---------- الرياضة ---------- */
  function renderSport(b) {
    if (!SPORT) {
      b.innerHTML = '<div class="tvempty">بيحمّل جدول المباريات…</div>';
      getJSON(BASE + 'sports.json' + BUST()).then(function (d) {
        SPORT = d;
        try { renderSport(b); }
        catch (e) {
          var b3 = $('#tvBody');
          if (b3) b3.innerHTML = '<div class="tvempty">الجدول وصل بس فيه مشكلة في العرض. جرّب تحديث الصفحة.</div>';
          if (window.console && console.error) console.error('renderSport:', e);
        }
      }, function (e) {
        var b2 = $('#tvBody');
        if (b2) b2.innerHTML = '<div class="tvempty">جدول المباريات مش متاح دلوقتي.</div>';
        if (window.console && console.error) console.error('sports.json:', e);
      });
      return;
    }
    var ms = (SPORT && SPORT.matches) || [];
    if (!ms.length) {
      b.innerHTML = '<div class="tvday">جدول المباريات <span>مفيش ماتشات في الجدول دلوقتي</span></div>' +
        '<div class="tvm"><div class="ch">الجدول بيتحدّث كل يوم. مفيش ماتشات مسجّلة دلوقتي.</div></div>' +
        '<div class="tvday">'+__t('قنوات الرياضة','Sports channels')+'</div><div id="tvSportCh" class="tvsport"></div>';
      renderSportChannels(document.getElementById('tvSportCh'));
      return;
    }
    /* «النهاردة» بتوقيت القاهرة دايمًا — مش بتوقيت جهاز الزائر */
    var td;
    try { td = new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Cairo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()); }
    catch (e) { var t0 = new Date(); td = t0.getFullYear() + '-' + String(t0.getMonth() + 1).padStart(2, '0') + '-' + String(t0.getDate()).padStart(2, '0'); }
    var byDay = {}, days = [];
    ms.forEach(function (m) { if (!byDay[m.d]) { byDay[m.d] = []; days.push(m.d); } byDay[m.d].push(m); });
    days.sort();
    var featured = ms.filter(function (m) { return m.big || m.dr; }).slice(0, 6);
    var todays = byDay[td] || [];

    var h = '<div class="tvfilters"><div class="tvrow">' +
      '<b style="font-size:.9rem">جدول المباريات</b>' +
      '<span style="font-size:.72rem;color:var(--muted);font-weight:700">بتوقيت القاهرة · المصدر: ' +
      '<a href="' + esc(SPORT.src) + '" target="_blank" rel="noopener noreferrer" style="color:var(--brand)">' + esc(SPORT.srcName) + '</a></span></div></div>';
    h += '<div class="tvsport">';

    h += '<div class="tvday">مباريات النهارده <span>' + ARNUM(todays.length) + ' ماتش</span></div>';
    if (!todays.length) h += '<div class="tvm"><div class="ch">مفيش ماتشات في الجدول النهارده.</div></div>';
    todays.forEach(function (m) { h += matchHTML(m); });

    if (featured.length) {
      h += '<div class="tvday">أحداث مميزة قادمة <span>ديربيات وبطولات كبرى في الـ15 يوم الجايين</span></div>';
      featured.forEach(function (m) { h += matchHTML(m); });
    }

    h += '<div class="tvday">كل الأيام <span>' + ARNUM(ms.length) + ' ماتش · ' + ARNUM(days.length) + ' يوم</span></div>';
    days.forEach(function (d) {
      var arr = byDay[d];
      var dt = new Date(d + 'T12:00:00');
      h += '<div class="tvday">' + DAYS[dt.getDay()] + ' ' + ARNUM(dt.getDate()) + ' ' + MONTHS[dt.getMonth()] +
           (d === td ? ' <span>النهارده</span>' : '') + ' <span>' + ARNUM(arr.length) + ' ماتش</span></div>';
      arr.forEach(function (m) { h += matchHTML(m); });
    });
    h += '</div>';
    h += '<div class="tvday">'+__t('قنوات الرياضة','Sports channels')+' <span>'+__t('كل القنوات الرياضية بكل بلد وحالتها','Every sports station by country and status')+'</span></div><div id="tvSportCh" class="tvsport"></div>';
    h += '<p class="tvnote">كل مباراة في الجدول ده جاية من ' + esc(SPORT.srcName) + ' بلينكها. مفيش مباراة مكتوبة من غير مصدر. الجدول بيغطي ' + esc(SPORT.window) + ' بس — اللي بعده مش موجود في المصدر.</p>';
    b.innerHTML = h;
    renderSportChannels(document.getElementById('tvSportCh'));
  }

  var SPCH = null, SPCHPAGE = 40;
  function renderSportChannels(box) {
    if (!box) return;
    if (!SPCH) {
      box.innerHTML = '<div class="tvempty">بيحمّل قنوات الرياضة…</div>';
      getJSON(BASE + 'sports-channels.json' + BUST()).then(function (d) { SPCH = d; renderSportChannels(box); })
        .catch(function () { box.innerHTML = '<div class="tvempty">قنوات الرياضة مش متاحة دلوقتي.</div>'; });
      return;
    }
    var rows = SPCH.channels, show = rows.slice(0, SPCHPAGE);
    var h = '<div class="tvrow" style="margin:2px 0 4px"><span style="font-size:.76rem;font-weight:800;color:var(--muted)">' +
      (__t(SPCH.on + ' شغالة من ' + SPCH.total + ' قناة رياضية', window.__num(SPCH.on)+' live of '+window.__num(SPCH.total)+' sports stations'))+'</span></div>';
    show.forEach(function (x) {
      var bd = x.p ? '<span class="badge off">بث مدفوع — مش متاح</span>'
        : (x.st === 'on' ? ('<span class="badge on">'+__t('شغالة','Live')+'</span>') : (x.st === 'dead' ? ('<span class="badge off">'+__t('واقف','Down')+'</span>') : ('<span class="badge no">'+__t('مفيش لينك مباشر','No direct link')+'</span>')));
      var acts = '';
      if (!x.p && x.st === 'on' && x.u) acts = '<a href="' + esc(x.u) + '" target="_blank" rel="noopener noreferrer">' + __t('تاب جديد','New tab') + '</a>';
      else if (x.w) acts = '<a href="' + esc(x.w) + '" target="_blank" rel="noopener noreferrer">' + __t('موقع القناة','Channel site') + '</a>';
      if (x.y) acts += '<a href="' + esc(x.y) + '" target="_blank" rel="noopener noreferrer">' + __t('يوتيوب','YouTube') + '</a>';
      h += '<div class="tvm"><div class="l1"><span class="teams" style="font-size:.86rem">' + esc(x.n) + '</span>' +
        '<span class="cp">' + esc(x.cn) + '</span>' + bd + '</div>' +
        (x.q ? '<div class="ch">' + esc(x.q) + '</div>' : '') +
        (acts ? '<div class="act" style="display:flex;gap:6px">' + acts + '</div>' : '') + '</div>';
    });
    if (rows.length > show.length) h += '<button type="button" class="tvmore" id="tvSpMore">+' + Math.min(60, rows.length - show.length) + __t(' كمان',' more') + '</button>';
    box.innerHTML = h;
    var mb = document.getElementById('tvSpMore');
    if (mb) mb.onclick = function () { SPCHPAGE += 60; renderSportChannels(box); };
  }

  function matchHTML(m) {
    var chs = (m.ch && m.ch.length)
      ? m.ch.map(function (c) { return esc(c); }).join(' · ')
      : 'القناة مش معلنة على المصدر';
    return '<div class="tvm"><div class="l1"><span class="tm">' + esc(m.t) + '</span>' +
      '<span class="cp">' + esc(m.ca) + '</span>' +
      (m.big ? '<span class="tag">بطولة كبيرة</span>' : '') + (m.dr ? '<span class="tag d">ديربي</span>' : '') + '</div>' +
      '<div class="teams">' + esc(m.h) + ' × ' + esc(m.a) + '</div>' +
      '<div class="ch">القناة الناقلة: ' + chs + (m.v ? ' · ' + esc(m.v) : '') + '</div></div>';
  }

  /* ---------- التشغيل ---------- */
  function activate() {
    document.documentElement.classList.add('tv-active');
    document.documentElement.removeAttribute('data-home');
    document.body.classList.remove('wallmode');
    var w = document.getElementById('swall'); if (w) { w.hidden = true; w.style.display = 'none'; }
    var btn = document.querySelector('.tab[data-tab="tv"]');
    var all = document.querySelectorAll('.tab');
    for (var i = 0; i < all.length; i++) all[i].classList.toggle('active', all[i] === btn);
    var ps = document.querySelectorAll('section[id^="panel-"]');
    for (var j = 0; j < ps.length; j++) ps[j].hidden = (ps[j].id !== 'panel-tv');
    try {
      var pn = document.getElementById('panel-tv');
      var hh = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--hdr-h')) || 0;
      var top = pn ? Math.max(0, pn.getBoundingClientRect().top + (window.pageYOffset || 0) - hh - 4) : 0;
      window.scrollTo(0, top);
    } catch (e) {}
    boot();
  }
  function showTab() { if (!document.querySelector('.tab[data-tab="tv"]')) build(); activate(); }
  function deepTarget() {
    var q = (location.search || '').replace(/^\?/, '');
    var m = /(?:^|&)tv=([^&]*)/.exec(q);
    if (m) {
      var rest = q.replace(/(^|&)tv=[^&]*/, '').replace(/^&/, '');
      return decodeURIComponent(m[1]) + (rest ? '&' + rest : '');
    }
    var h = (location.hash || '').replace('#', '');
    if (h.indexOf('tv') === 0) return h.slice(2).replace(/^\?/, '');
    return null;
  }
  function deepLink() {
    var t = deepTarget();
    if (t === null) return;
    var p = /^[A-Za-z]{2}(&|$)/.test(t) ? 'c=' + t : t;
    if (p === '1' || p === '') p = '';
    [0, 200, 600, 1200, 2000].forEach(function (d) { setTimeout(showTab, d); });
    if (/sport|sp\b/.test(p)) { ST.view = 'sp'; setTimeout(function () { render(); }, 500); }
    var m = /(?:^|&)c=([A-Za-z]{2})/.exec(p);
    var wantPlay = /(?:^|&)play=1/.test(p);
    var wantName = (/(?:^|&)n=([^&]+)/.exec(p) || [])[1] || '';
    if (m) {
      var cc = m[1].toUpperCase();
      var wait = setInterval(function () {
        if (!IDX) return;
        clearInterval(wait);
        pickCountry(cc);
        if (wantPlay) {
          var w2 = setInterval(function () {
            if (!ROWS) return;
            clearInterval(w2);
            var want = wantName ? decodeURIComponent(wantName) : '';
            for (var i = 0; i < ROWS.length; i++) {
              var s2 = chanState(ROWS[i]);
              if (!s2.best) continue;
              if (want ? (ROWS[i].n === want) : s2.on) { play(ROWS[i].n, s2.best[1]); break; }
            }
          }, 150);
          setTimeout(function () { clearInterval(w2); }, 9000);
        }
      }, 120);
      setTimeout(function () { clearInterval(wait); }, 8000);
    }
  }

  function start() {
        if (!build()) { setTimeout(start, 200); return; }
    document.addEventListener('click', function (e) {
      var t = e.target;
      while (t && t !== document) {
        if (t.getAttribute && t.getAttribute('data-tab')) {
          if (t.getAttribute('data-tab') === 'tv') { e.preventDefault(); e.stopPropagation(); activate(); }
          else { document.documentElement.classList.remove('tv-active'); var pv = document.getElementById('panel-tv'); if (pv) pv.classList.remove('playing'); }
          return;
        }
        t = t.parentNode;
      }
    }, true);
    window.addEventListener('hashchange', deepLink);
    deepLink();
    var nav = document.querySelector('.tabs.wrap') || document.querySelector('.tabs');
    if (nav && window.MutationObserver) {
      new MutationObserver(function () {
        if (!document.querySelector('.tab[data-tab="tv"]')) { var b2 = document.getElementById('panel-tv'); if (b2) b2.dataset.ready = ''; build(); }
      }).observe(nav, { childList: true });
    }
  }
  /* حراسة ضد الشاشة الفاضية: لو التاب فتح وبان ومفيش محتوى بعد ~٦ ثواني،
     لازم تبان رسالة + زرار إعادة محاولة — مش صفحة سودا من غير تفسير */
  function watchdog(){
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      var p = document.getElementById('panel-tv');
      if (!p) { if (tries > 40) clearInterval(t); return; }
      var vis = getComputedStyle(p).display !== 'none' && p.getBoundingClientRect().height > 0;
      if (!vis) { if (tries > 40) clearInterval(t); return; }
      if ((p.innerText || '').trim().length > 120) { clearInterval(t); return; }
      if (tries < 12) return;
      clearInterval(t);
      var body = document.getElementById('tvBody');
      if (body && (body.innerText || '').trim().length < 60) {
        body.innerHTML = '<div class="tvempty">محتوى القنوات مش راضي يتحمّل دلوقتي.' +
          ' <button type="button" id="tvRetry" class="go">جرّب تاني</button></div>';
        var r = document.getElementById('tvRetry');
        if (r) r.onclick = function () { location.reload(); };
      }
    }, 500);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
  try { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchdog); else watchdog(); } catch (e) {}
})();
