(function () {
  'use strict';
  var root = document.documentElement, KEY = 'coffee-guide-v1';
  var $ = function (q, el) { return (el || document).querySelector(q); };
  var $$ = function (q, el) { return Array.prototype.slice.call((el || document).querySelectorAll(q)); };
  function make(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }

  /* ---- saved ticks and dates ---- */
  var DATE = /^\d{4}-\d\d-\d\d$/, saved = true;
  var data = { done: {}, ticks: {} };
  function obj(v) { return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
  function keys(v) { return Array.isArray(v) ? v.filter(function (k) { return typeof k === 'string'; }) : []; }
  function load() {
    try {
      var d = obj(JSON.parse(localStorage.getItem(KEY)));
      data = { done: obj(d.done), ticks: obj(d.ticks) };
    } catch (e) { /* blocked or damaged storage: start fresh */ }
  }
  function store() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); saved = true; } catch (e) { saved = false; }
  }
  function today() {
    var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  }
  function dayNo(s) { var a = s.split('-'); return Date.UTC(+a[0], a[1] - 1, +a[2]) / 864e5; }
  function lastDone(id) { var d = obj(data.done[id]).d; return typeof d === 'string' && DATE.test(d) ? d : null; }
  function daysSince(id) { var d = lastDone(id); return d ? Math.max(0, dayNo(today()) - dayNo(d)) : null; }
  function ago(n) { return n === 0 ? 'Last done today' : n === 1 ? 'Last done yesterday' : 'Last done ' + n + ' days ago'; }
  function isDue(id) { var n = daysSince(id), every = { weekly: 7, monthly: 30 }[id]; return !!every && n !== null && n >= every; }

  function ticksOf(id) {
    var t = obj(data.ticks[id]), list = $('.check[data-list="' + id + '"]');
    // "After each drink" and "Daily" start fresh every day.
    if (list && list.hasAttribute('data-fresh') && t.d !== today()) return [];
    return keys(t.k);
  }
  function setTicks(id, k) { data.ticks[id] = { d: today(), k: k }; }

  function paint() {
    $$('.check[data-list]').forEach(function (ul) {
      var t = ticksOf(ul.dataset.list);
      $$('input', ul).forEach(function (i) { i.checked = t.indexOf(i.value) > -1; });
    });
    $$('[data-status]').forEach(function (el) {
      var id = el.dataset.status, n = daysSince(id);
      el.textContent = n === null ? '' : ago(n);
      if (isDue(id)) { el.textContent += ' · '; el.appendChild(make('span', 'due', 'Due')); }
    });
    $$('.done[data-done]').forEach(function (box) {
      var id = box.dataset.done, n = daysSince(id), p = $('p', box);
      p.textContent = n === null ? 'Not marked as done yet' : ago(n);
      if (isDue(id)) { p.textContent += ' · '; p.appendChild(make('span', 'due', 'Due')); }
      if (!saved) p.textContent += '. This phone is blocking saved dates, so it will be forgotten when you close the guide.';
      $('.undo', box).hidden = !(n === 0 && obj(data.done[id]).u);
    });
  }
  function markDone(id) {
    var t = ticksOf(id), prev = lastDone(id);
    if (prev === today() && !t.length) return; // a double tap must not wipe out the undo
    data.done[id] = { d: today(), u: { d: prev, k: t } };
    setTicks(id, []);
    store(); paint();
  }
  function undo(id) {
    var u = obj(obj(data.done[id]).u), k = keys(u.k), now = ticksOf(id);
    if (typeof u.d === 'string' && DATE.test(u.d)) data.done[id] = { d: u.d }; else delete data.done[id];
    setTicks(id, k.concat(now.filter(function (x) { return k.indexOf(x) < 0; }))); // keep anything ticked since
    store(); paint();
  }

  function buildLists() {
    $$('.check[data-list]').forEach(function (ul) {
      $$('li[data-k]', ul).forEach(function (li) {
        var label = make('label'), box = make('input');
        box.type = 'checkbox'; box.value = li.dataset.k; box.name = ul.dataset.list + '-' + li.dataset.k;
        label.appendChild(box); label.appendChild($('.t', li));
        li.insertBefore(label, li.firstChild);
      });
      ul.addEventListener('change', function () {
        setTicks(ul.dataset.list, $$('input:checked', ul).map(function (i) { return i.value; }));
        store(); paint();
      });
    });
    $$('.done[data-done]').forEach(function (box) {
      var id = box.dataset.done, name = box.dataset.name;
      var p = make('p', 'sub'), b = make('button', 'btn main', 'Done today'), u = make('button', 'btn undo', 'Undo');
      p.setAttribute('role', 'status');
      b.type = u.type = 'button';
      b.setAttribute('aria-label', 'Done today: ' + name); u.setAttribute('aria-label', 'Undo: ' + name);
      b.addEventListener('click', function () { markDone(id); });
      u.addEventListener('click', function () { undo(id); b.focus(); });
      box.appendChild(p); box.appendChild(b); box.appendChild(u);
    });
  }

  /* ---- keep the screen on ---- */
  var lock = null, wantLock = false, wakeButtons = [];
  function paintWake(msg) {
    wakeButtons.forEach(function (b) {
      b.setAttribute('aria-checked', String(wantLock));
      $('span', b).textContent = msg || 'Keep screen on';
    });
  }
  function dropLock() { var l = lock; lock = null; if (l) l.release().catch(function () {}); }
  function syncLock() {
    if (!('wakeLock' in navigator)) return;
    var need = wantLock && !document.hidden && !!$('.view.on .wake');
    if (!need) return dropLock();
    if (lock) return;
    navigator.wakeLock.request('screen').then(function (l) {
      if (lock || !wantLock || document.hidden || !$('.view.on .wake')) { l.release().catch(function () {}); return; }
      lock = l;
      l.addEventListener('release', function () { if (lock === l) lock = null; });
    }).catch(function () {
      if (document.hidden) return;
      wantLock = false; paintWake('Can’t keep the screen on right now');
    });
  }
  function buildWake() {
    if (!('wakeLock' in navigator)) return;
    // Before iOS 18.4 this did nothing inside Home Screen apps, so don't offer it there.
    var v = /OS (\d+)_(\d+)/.exec(navigator.userAgent);
    if (navigator.standalone && v && (+v[1] < 18 || (+v[1] === 18 && +v[2] < 4))) return;
    $$('.page[data-steps]').forEach(function (page) {
      var b = make('button', 'wake');
      b.type = 'button'; b.setAttribute('role', 'switch');
      b.appendChild(make('span')); b.appendChild(make('i'));
      b.addEventListener('click', function () { wantLock = !wantLock; paintWake(); syncLock(); });
      page.insertBefore(b, $('.steps-start', page));
      wakeButtons.push(b);
    });
    paintWake();
  }

  /* ---- moving between screens ---- */
  var cur = 0, pos = {};
  function target(hash) {
    var el = null;
    try { el = document.getElementById(decodeURIComponent(hash.replace(/^#/, ''))); } catch (e) { /* odd link */ }
    return el && el.classList.contains('view') ? el : $('#make');
  }
  function show(hash, y, focus) {
    var v = target(hash), tab = v.dataset.tab || v.id, h = $('h1,h2', v);
    $$('.view.on').forEach(function (e) { e.classList.remove('on'); });
    v.classList.add('on');
    $$('.tabbar a').forEach(function (a) {
      if (a.hash === '#' + tab) a.setAttribute('aria-current', v.id === tab ? 'page' : 'true'); else a.removeAttribute('aria-current');
    });
    document.title = v.id === 'make' ? 'Coffee' : h.textContent + ' · Coffee';
    paint(); syncLock();
    if (focus) h.focus({ preventScroll: true });
    window.scrollTo(0, y || 0);
  }
  function go(hash) {
    pos[cur] = window.scrollY;
    if (hash === (location.hash || '#make')) { show(hash, 0, true); return; }
    cur += 1; delete pos[cur];
    history.pushState({ i: cur }, '', hash);
    show(hash, 0, true);
  }
  function buildNav() {
    $$('.page').forEach(function (page) {
      page.open = true;
      var bar = make('div', 'bar'), b = make('button', 'back');
      b.type = 'button'; b.innerHTML = $('.chev').outerHTML; b.appendChild(make('span', '', 'Back'));
      b.addEventListener('click', function () { if (cur > 0) history.back(); else go('#' + page.dataset.tab); });
      bar.appendChild(b);
      var h = $('summary h2', page);
      page.insertBefore(bar, page.children[1] || null);
      page.insertBefore(h, bar.nextSibling);
    });
    $$('.view h1, .page > h2').forEach(function (h) { h.tabIndex = -1; });
    $$('details.q').forEach(function (d) { d.open = false; });
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href^="#"]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      e.preventDefault(); go(a.hash);
    });
    window.addEventListener('popstate', function (e) {
      cur = e.state && typeof e.state.i === 'number' ? e.state.i : 0;
      show(location.hash, pos[cur], true);
    });
    window.addEventListener('scroll', function () { pos[cur] = window.scrollY; }, { passive: true });
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    if (history.state && typeof history.state.i === 'number') cur = history.state.i;
    else history.replaceState({ i: 0 }, '');
  }

  /* ---- offline ---- */
  function offline() {
    var ok = location.protocol === 'https:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
    if (!('serviceWorker' in navigator) || !('caches' in window) || !ok) return;
    var files = /*FILES*/[];
    navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' }).catch(function () {});
    navigator.serviceWorker.ready.then(function (reg) {
      // Reopening a paused app isn't a page load, so look for a new version then too.
      document.addEventListener('visibilitychange', function () { if (!document.hidden) reg.update().catch(function () {}); });
      var tries = 0;
      (function check() {
        // Only say "saved" when an active worker has every file in one cache.
        caches.keys().then(function (names) {
          return Promise.all(names.filter(function (n) { return n.indexOf('coffee-guide-') === 0; }).map(function (n) {
            return caches.open(n).then(function (c) {
              return Promise.all(files.map(function (f) { return c.match(new URL(f, reg.scope).href); }));
            }).then(function (hits) { return hits.every(Boolean); });
          }));
        }).then(function (full) {
          if (full.some(Boolean)) $('.offline').hidden = false;
          else if (tries++ < 20) setTimeout(check, 500);
        }).catch(function () {});
      })();
    }).catch(function () {});
  }

  try {
    load(); buildLists(); buildWake(); buildNav();
    show(location.hash, 0, false);
    var refresh = function () { if (!document.hidden) { if (saved) load(); paint(); } syncLock(); };
    document.addEventListener('visibilitychange', refresh);
    window.addEventListener('pageshow', refresh);
  } catch (e) {
    root.classList.remove('js'); $$('details').forEach(function (d) { d.open = true; }); // fall back to the plain, fully readable page
    return;
  }
  try { offline(); } catch (e) { /* the guide still works online */ }
})();
