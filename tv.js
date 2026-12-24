/* تلفزيون — تاب مستقل بيضيف نفسه للصفحة. مفيش أي تعديل على index.html غير سطر الـscript. */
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

  function getJSON(u) {
    return fetch(u, { credentials: 'same-origin' }).then(function (r) {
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
    var anchor = nav.querySelector('.tab[data-tab="islamic"]') || nav.querySelector('.tab[data-tab="radio"]');
    if (anchor && anchor.nextSibling) nav.insertBefore(btn, anchor.nextSibling); else nav.appendChild(btn);

    var sec = el('section');
    sec.id = 'panel-tv';
    sec.hidden = true;
    main.appendChild(sec);

    btn.onclick = function (ev) { if (ev) ev.preventDefault(); activate(); };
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
          '<button type="button" data-v="sp">الرياضة</button>' +
        '</div>' +
        '<div class="tvstat" id="tvStat"></div>' +
      '</div>' +
      '<div id="tvBody"></div>' +
      '<div class="tvplay" id="tvPlay"><div class="bar"><span class="t" id="tvPlayT"></span>' +
        '<button type="button" id="tvNewTab">تاب جديد</button><button type="button" id="tvClose">إغلاق</button></div>' +
        '<video id="tvVideo" playsinline controls></video><div class="msg" id="tvMsg"></div></div>' +
      '<div class="tvsheet" id="tvSheet"><div class="box"><h4>الفلاتر</h4>' +
        '<label style="font-size:.74rem;font-weight:800;color:var(--muted)">اللغة</label><select id="shLang"></select>' +
        '<label style="font-size:.74rem;font-weight:800;color:var(--muted)">الجودة</label><select id="shQual"></select>' +
        '<button type="button" class="go" id="shGo">تم</button></div></div>';
    sec.querySelectorAll('.tvsub button').forEach(function (b) {
      b.onclick = function () { ST.view = b.getAttribute('data-v'); render(); };
    });
    $('#tvClose').onclick = stopPlay;
    $('#tvNewTab').onclick = function () { if (CURURL) window.open(CURURL, '_blank', 'noopener'); };
    $('#tvSheet').onclick = function (e) { if (e.target === this) this.classList.remove('on'); };
    $('#shGo').onclick = function () { $('#tvSheet').classList.remove('on'); renderList(); };
    $('#shLang').onchange = function () { ST.lang = this.value; renderList(); };
    $('#shQual').onchange = function () { ST.qual = this.value; renderList(); };
  }

  /* ---------- التشغيل ---------- */
  var hls = null, CURURL = null;
  function stopPlay() {
    var v = document.getElementById('tvVideo');
    if (hls) { try { hls.destroy(); } catch (e) {} hls = null; }
    if (v) { try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) {} }
    var p = document.getElementById('tvPlay'); if (p) p.classList.remove('on');
    var pnl2 = document.getElementById('panel-tv'); if (pnl2) pnl2.classList.remove('playing');
    CURURL = null;
  }
  function msg(t) { var m = document.getElementById('tvMsg'); if (m) { m.textContent = t || ''; m.classList.toggle('on', !!t); } }
  function play(name, url) {
    stopPlay();
    var box = document.getElementById('tvPlay'), v = document.getElementById('tvVideo');
    $('#tvPlayT').textContent = name || '';
    box.classList.add('on'); msg('');
    var pnl = document.getElementById('panel-tv'); if (pnl) pnl.classList.add('playing');
    CURURL = url;
    if (location.protocol === 'https:' && url.indexOf('http://') === 0) {
      msg('اللينك ده http ومش هيشتغل جوه صفحة https — جرّب «تاب جديد» أو افتح الموقع على http.');
      return;
    }
    var isHls = /\.m3u8(\?|$)/i.test(url);
    if (isHls && !v.canPlayType('application/vnd.apple.mpegurl')) {
      loadHls(function (ok) {
        if (!ok) { msg('المشغّل مش اتحمّل.'); return; }
        hls = new window.Hls({ enableWorker: false, lowLatencyMode: false });
        hls.on(window.Hls.Events.ERROR, function (e, d) { if (d && d.fatal) msg('القناة مش بترد دلوقتي — جرّب قناة تانية.'); });
        hls.loadSource(url); hls.attachMedia(v);
        hls.on(window.Hls.Events.MANIFEST_PARSED, function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); });
      });
    } else {
      v.src = url;
      var p = v.play(); if (p && p.catch) p.catch(function () {});
      v.onerror = function () { msg('القناة مش بترد دلوقتي — جرّب قناة تانية.'); };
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
      IDX = d; render();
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
    if (st) st.textContent = IDX.total + ' قناة · ' + IDX.countries + ' بلد · ' + IDX.working + ' شغالة';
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
        c.title = r.on + ' شغالة من ' + r.t + ' قناة';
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
    getJSON(BASE + 'data/' + cc + '.json').then(function (rows) { ROWS = rows; renderChannels($('#tvBody')); })
      .catch(function () { ROWS = null; var b2 = $('#tvBody'); if (b2) b2.innerHTML = '<div class="tvempty">قنوات البلد مش متاحة دلوقتي.</div>'; });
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
      '<div class="tvrow"><button type="button" class="tvback" id="tvBack">‹ كل البلاد</button>' +
      '<b style="font-size:.92rem">' + esc(cr.f + ' ' + cr.n) + '</b>' +
      '<button type="button" class="tvtoggle' + (ST.onlyOn ? ' on' : '') + '" id="tvOn">متاح دلوقتي</button>' +
      '<button type="button" class="tvtoggle tvfbtn" id="tvFBtn">الفلاتر</button></div>' +
      '<div class="tvchips" id="tvCats"></div>' +
      '<div class="tvrow desk"><input class="tvin" id="tvQ" type="search" placeholder="دوّر على قناة…" value="' + esc(ST.q) + '" aria-label="بحث قناة">' +
        '<select id="tvLang" aria-label="اللغة"><option value="all">كل اللغات</option>' +
        Object.keys(langs).sort(function (a, b) { return langs[b] - langs[a]; }).map(function (l) { return '<option value="' + esc(l) + '"' + (ST.lang === l ? ' selected' : '') + '>' + esc(l) + ' (' + ARNUM(langs[l]) + ')</option>'; }).join('') +
        '</select><select id="tvQual" aria-label="الجودة"><option value="all">كل الجودات</option>' +
        qualList.map(function (q) { return '<option value="' + esc(q) + '"' + (ST.qual === q ? ' selected' : '') + '>' + esc(q) + '</option>'; }).join('') +
        '</select></div></div>' +
      '<div id="tvList"></div>';
    b.innerHTML = h;

    var cc = $('#tvCats');
    var all = el('button', 'tvchip' + (ST.cat === 'all' ? ' on' : ''), 'الكل <b>' + (ST.onlyOn ? onCount : ROWS.length) + '</b>');
    all.type = 'button'; all.onclick = function () { ST.cat = 'all'; ST.page = 1; renderChannels(b); };
    cc.appendChild(all);
    catList.forEach(function (k) {
      var c = el('button', 'tvchip' + (ST.cat === k ? ' on' : ''), esc(k) + ' <b>' + cats[k] + '</b>');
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

  function ytChannelId(u){ var m = String(u || '').match(/channel\/(UC[\w-]{20,})/); return m ? m[1] : null; }
  function openYt(cc, i){
    var r = ROWS && ROWS[i]; if (!r) return;
    var uid = ytChannelId(r.y); if (!uid) return;
    var ov = document.getElementById('tvYt');
    if (!ov) {
      ov = document.createElement('div'); ov.id = 'tvYt'; ov.className = 'tvytover';
      ov.innerHTML = '<div class="tvytover-in"><div class="tvytover-hd"><b id="tvYtName"></b>' +
        '<button type="button" id="tvYtX" aria-label="إغلاق">✕</button></div><div id="tvYtBody"></div>' +
        '<p class="tvytover-note">لو الشاشة فاضية، القناة مش بتبث دلوقتي — <a id="tvYtLink" target="_blank" rel="noopener noreferrer">افتحها على يوتيوب</a></p></div>';
      document.body.appendChild(ov);
      document.getElementById('tvYtX').onclick = function(){ ov.classList.remove('on'); var b = document.getElementById('tvYtBody'); if (b) b.innerHTML = ''; };
      ov.addEventListener('click', function(e){ if (e.target === ov) { ov.classList.remove('on'); document.getElementById('tvYtBody').innerHTML = ''; } });
    }
    document.getElementById('tvYtName').textContent = r.n || '';
    document.getElementById('tvYtLink').href = r.y;
    document.getElementById('tvYtBody').innerHTML = '<iframe class="tvytover-fr" src="https://www.youtube-nocookie.com/embed/live_stream?channel=' + encodeURIComponent(uid) + '&autoplay=1" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen loading="lazy" referrerpolicy="strict-origin-when-cross-origin"></iframe>';
    ov.classList.add('on');
  }
  function renderList() {
    var box = $('#tvList'); if (!box || !ROWS) return;
    var rows = filtered();
    var onAll = 0;
    ROWS.forEach(function (r) { if (chanState(r).on) onAll++; });
    var show = rows.slice(0, ST.page * PAGE);
    var h = '<div class="tvrow" style="margin:2px 0 0"><span style="font-size:.76rem;font-weight:800;color:var(--muted)">' +
      (ST.onlyOn ? (rows.length + ' شغالة من ' + ROWS.length + ' قناة') : (rows.length + ' قناة · ' + onAll + ' شغالة'))
      + (ST.cat !== 'all' ? ' · ' + esc(ST.cat) : '') + '</span></div>';
    if (!rows.length) { box.innerHTML = h + '<div class="tvempty">مفيش قناة بالفلتر ده.</div>'; return; }
    h += '<div class="tvgrid">';
    show.forEach(function (r, i) {
      var s = chanState(r);
      var logo = r.g ? '<img src="' + esc(r.g) + '" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.style.visibility=\'hidden\'">'
                     : '<span class="ph">' + esc((r.n || '?').slice(0, 1)) + '</span>';
      var badge = s.on ? '<span class="badge on">شغالة</span>' : (s.any ? '<span class="badge off">مش بترد</span>' : '<span class="badge no">مفيش لينك مباشر</span>');
      if (r.p) badge = '<span class="badge off">بث مدفوع — مش متاح</span>';
      var acts = '';
      if (r.p) {
        acts = r.w ? '<a href="' + esc(r.w) + '" target="_blank" rel="noopener noreferrer">موقع القناة</a>' : '';
      } else if (s.best) {
        acts = '<button type="button" class="p" data-play="' + (ST.cc + ':' + i) + '">شغّل</button>' +
               '<a href="' + esc(s.best[1]) + '" target="_blank" rel="noopener noreferrer">تاب جديد</a>';
      } else if (r.w) {
        acts = '<a href="' + esc(r.w) + '" target="_blank" rel="noopener noreferrer">موقع القناة</a>';
      }
      if (r.y) {
        var _uid = ytChannelId(r.y);
        acts += _uid
          ? '<button type="button" class="p" data-watch="' + (ST.cc + ':' + i) + '">شاهد</button>'
          : '<a href="' + esc(r.y) + '" target="_blank" rel="noopener noreferrer">يفتح على يوتيوب</a>';
      }
      h += '<div class="tvc"><div class="top">' + logo + '<div style="min-width:0"><div class="nm">' + esc(r.n) + '</div>' +
        '<div class="meta">' + esc(r.k.join(' · ')) + (s.best && s.best[0] ? ' · ' + esc(s.best[0]) : '') + '</div></div></div>' +
        '<div class="meta">' + badge + (s.best && s.best[3] ? ' <span class="badge on">رسمي</span>' : '') + '</div>' +
        '<div class="act">' + acts + '</div></div>';
    });
    h += '</div>';
    if (rows.length > show.length) h += '<button type="button" class="tvmore" id="tvMore">+' + ARNUM(Math.min(PAGE, rows.length - show.length)) + ' كمان (' + ARNUM(rows.length - show.length) + ' فاضل)</button>';
    box.innerHTML = h;
    if ($('#tvMore')) $('#tvMore').onclick = function () { ST.page++; renderList(); };
    box.querySelectorAll('[data-watch]').forEach(function (bt) {
      bt.onclick = function () { var p = bt.getAttribute('data-watch').split(':'); openYt(p[0], parseInt(p[1], 10)); };
    });
    box.querySelectorAll('[data-play]').forEach(function (bt) {
      bt.onclick = function () {
        var p = bt.getAttribute('data-play').split(':');
        var r = ROWS[parseInt(p[1], 10)]; if (!r) return;
        var s = chanState(r); if (!s.best) return;
        play(r.n, s.best[1]);
      };
    });
  }

  /* ---------- الرياضة ---------- */
  function renderSport(b) {
    if (!SPORT) {
      b.innerHTML = '<div class="tvempty">بيحمّل جدول المباريات…</div>';
      getJSON(BASE + 'sports.json').then(function (d) { SPORT = d; renderSport(b); })
        .catch(function () { var b2 = $('#tvBody'); if (b2) b2.innerHTML = '<div class="tvempty">جدول المباريات مش متاح دلوقتي.</div>'; });
      return;
    }
    var ms = SPORT.matches, today = new Date();
    var td = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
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
    h += '<div class="tvday">قنوات الرياضة <span>كل القنوات الرياضية بكل بلد وحالتها</span></div><div id="tvSportCh" class="tvsport"></div>';
    h += '<p class="tvnote">كل مباراة في الجدول ده جاية من ' + esc(SPORT.srcName) + ' بلينكها. مفيش مباراة مكتوبة من غير مصدر. الجدول بيغطي ' + esc(SPORT.window) + ' بس — اللي بعده مش موجود في المصدر.</p>';
    b.innerHTML = h;
    renderSportChannels(document.getElementById('tvSportCh'));
  }

  var SPCH = null, SPCHPAGE = 40;
  function renderSportChannels(box) {
    if (!box) return;
    if (!SPCH) {
      box.innerHTML = '<div class="tvempty">بيحمّل قنوات الرياضة…</div>';
      getJSON(BASE + 'sports-channels.json').then(function (d) { SPCH = d; renderSportChannels(box); })
        .catch(function () { box.innerHTML = '<div class="tvempty">قنوات الرياضة مش متاحة دلوقتي.</div>'; });
      return;
    }
    var rows = SPCH.channels, show = rows.slice(0, SPCHPAGE);
    var h = '<div class="tvrow" style="margin:2px 0 4px"><span style="font-size:.76rem;font-weight:800;color:var(--muted)">' +
      SPCH.on + ' شغالة من ' + SPCH.total + ' قناة رياضية</span></div>';
    show.forEach(function (x) {
      var bd = x.p ? '<span class="badge off">بث مدفوع — مش متاح</span>'
        : (x.st === 'on' ? '<span class="badge on">شغالة</span>' : (x.st === 'dead' ? '<span class="badge off">مش بترد</span>' : '<span class="badge no">مفيش لينك مباشر</span>'));
      var acts = '';
      if (!x.p && x.st === 'on' && x.u) acts = '<a href="' + esc(x.u) + '" target="_blank" rel="noopener noreferrer">تاب جديد</a>';
      else if (x.w) acts = '<a href="' + esc(x.w) + '" target="_blank" rel="noopener noreferrer">موقع القناة</a>';
      if (x.y) acts += '<a href="' + esc(x.y) + '" target="_blank" rel="noopener noreferrer">يوتيوب</a>';
      h += '<div class="tvm"><div class="l1"><span class="teams" style="font-size:.86rem">' + esc(x.n) + '</span>' +
        '<span class="cp">' + esc(x.cn) + '</span>' + bd + '</div>' +
        (x.q ? '<div class="ch">' + esc(x.q) + '</div>' : '') +
        (acts ? '<div class="act" style="display:flex;gap:6px">' + acts + '</div>' : '') + '</div>';
    });
    if (rows.length > show.length) h += '<button type="button" class="tvmore" id="tvSpMore">+' + Math.min(60, rows.length - show.length) + ' كمان</button>';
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
            for (var i = 0; i < ROWS.length; i++) {
              var s2 = chanState(ROWS[i]);
              if (s2.on && s2.best) { play(ROWS[i].n, s2.best[1]); break; }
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
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
