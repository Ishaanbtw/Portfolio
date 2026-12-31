/* The Summary's opening: a passbook on a desk, with the project entered in it.
   The scene holds still while you scroll, and the scroll plays it: the cover opens,
   the entries print row by row, the page turns, Punch stamps it. Scrolling up plays
   it backwards. Desk, book and movements are rendered from one 3D scene, so every
   frame sits exactly on the resting pages. Styles: punch-summary.css */
(function () {
  'use strict';
  var IMG = 'assets/img/punch/book/', VID = 'assets/media/punch/book/', V = '?v=3', still = matchMedia('(prefers-reduced-motion: reduce)');
  /* where things are on the picture of the desk, as parts of its width and height */
  var RATIO = 3600 / 3000, CX = .627, CY = .546, BOOK = .352, REG = [.42, .20, .84, .80], STAMP = [.42, .10, .995, .80];
  /* both pages' edges, from the spine or the top edge down: left x, left y, right x, right y */
  var MAP = { low: [[0.4544,0.5408,0.7797,0.5248],[0.4553,0.5710,0.7848,0.5547],[0.4564,0.6060,0.7887,0.5895],[0.4575,0.6428,0.7924,0.6260],[0.4586,0.6794,0.7963,0.6623],[0.4598,0.7164,0.8005,0.6990],[0.4609,0.7540,0.8047,0.7363]], up: [[0.4485,0.3461,0.7580,0.3317],[0.4494,0.3772,0.7615,0.3625],[0.4504,0.4088,0.7650,0.3939],[0.4513,0.4406,0.7687,0.4254],[0.4523,0.4720,0.7727,0.4566],[0.4533,0.5050,0.7765,0.4893],[0.4544,0.5408,0.7797,0.5248]] };
  var ROWS = 6, TOP = 260 / 1392, STEP = 168 / 1392;
  var FIRST = [
    'Page one. Name: Punch. Account: money agent for India. Signed by: you, every time. Made by: Ishaan Gupta. Period: five days, January 2027. Entries: opened with one doubt, 7 boards of research, 41 everyday money problems, sorted into 9 themes, 5 gaps nobody owns.',
    'Page two. Entries: 11 flows drawn end to end, one clay character, acting alone held back, a working app on day five. Stamped: it works, made in five days.'];

  /* the scroll is the timeline: every part of the story has its stretch of it.
     Frames of a movement are pictures drawn on a canvas, because a video can not be
     dragged back and forth without stuttering. "from" and "to" are the stills it joins. */
  var TIME = [
    { k: 'open', n: 60, len: 1.05, from: '', to: 's1u' }, { k: 'print', page: 1, len: 1.2 }, { k: 'rest', len: .5 },
    { k: 'turn', n: 60, len: 1, from: 's1p', to: 's2u' }, { k: 'print', page: 2, len: 1.2 }, { k: 'rest', len: .15, still: 's2p' },
    { k: 'stamp', n: 73, by: 2, len: .85, from: 's2p', to: 's2s' }, { k: 'rest', len: .55, still: 's2s' }];
  var ALL = 0; TIME.forEach(function (s) { s.at = ALL; ALL += s.len; });
  TIME.forEach(function (s) { s.at /= ALL; s.len /= ALL; });
  /* where the arrows stop: the closed book, page one read, page two stamped */
  var STOPS = [0, TIME[2].at + TIME[2].len * .4, TIME[7].at + TIME[7].len * .35];

  /* a movement's frames. A few come first so it can already move, the rest fill in;
     only the ones near the hand are kept unpacked */
  function Reel(s, cv) {
    var by = s.by || 1, count = Math.floor((s.n - 1) / by) + 1, files = [], live = {}, busy = 0, x = cv.getContext('2d'), shown = -1, want = 0, dir = 1, self;
    function unpack() {
      for (var d = 0; d < 13 && busy < 3; d++) [want + d * dir, want - d * dir].some(function (i) {
        if (i < 0 || i >= count || live[i] || !files[i] || (d > 5 && (i - want) * dir < 0)) return false;
        live[i] = 1; busy++;
        createImageBitmap(files[i]).then(function (b) { busy--; live[i] = b; if (Math.abs(i - want) < Math.abs(shown - want) || shown < 0) paint(); unpack(); }, function () { busy--; files[i] = null; delete live[i]; });
        return busy >= 3;
      });
      for (var k in live) if (Math.abs(k - want) > 18 && live[k].close) { live[k].close(); delete live[k]; }
    }
    function paint() {
      var best = -1; for (var k in live) if (live[k].close && (best < 0 || Math.abs(k - want) < Math.abs(best - want))) best = +k;
      if (best < 0 || best === shown) return; shown = best; if (cv.width !== live[best].width) { cv.width = live[best].width; cv.height = live[best].height; } x.drawImage(live[best], 0, 0);
    }
    return self = {
      load: function () {
        var order = [], step, i; for (step = 8; step >= 1; step /= 2) for (i = 0; i < count; i += step) if (order.indexOf(i) < 0) order.push(i);
        var pull = function () { var i = order.shift(); if (i === undefined) return Promise.resolve();
          return fetch(VID + s.k + '/' + ('0' + i).slice(-2) + '.avif' + V).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { files[i] = b; if (Math.abs(i - want) < 9) unpack(); }).catch(function () { }).then(pull); };
        return Promise.all([pull(), pull(), pull(), pull()]);
      },
      /* show the frame at q (0 to 1); false if there is nothing to show yet */
      to: function (q, d) { dir = d; want = Math.round(q * (count - 1)); unpack(); paint(); return shown >= 0; },
      near: function (end) { if (shown < 0 || !busy) { want = end ? count - 1 : 0; unpack(); } },
      drop: function () { for (var k in live) if (live[k].close) live[k].close(); live = {}; shown = -1; }
    };
  }

  function book(root, el) {
    var pic = function (n) { return '<img class="bk-s" data-s="' + n + '" src="' + IMG + n + '.webp' + V + '" alt="" draggable="false" decoding="async">'; };
    root.innerHTML = '<div class="bk"><img class="bk-desk" src="' + IMG + 'desk.webp' + V + '" alt="" draggable="false">' + ['s1u', 's1p', 's2u', 's2p', 's2s'].map(pic).join('') +
      (still.matches ? '' : ['open', 'turn', 'stamp'].map(function (n) { return '<canvas class="bk-v' + (n === 'stamp' ? ' bk-w' : '') + '" data-v="' + n + '" width="2" height="2" aria-hidden="true"></canvas>'; }).join('')) + '<button type="button" class="bk-hit" aria-label="Turn the page"></button></div><div class="bk-shade"></div>' +
      '<div class="bk-words"><span class="pv-tag">Summary</span><h2 class="pv-h">The whole project, in one passbook.</h2><p>What went into Punch, and what came out.</p>' +
      '<div class="bk-nav"><button type="button" data-d="-1" aria-label="Previous page"><svg viewBox="0 0 16 16"><path d="M10 3L5 8l5 5"/></svg></button><button type="button" data-d="1" aria-label="Next page"><svg viewBox="0 0 16 16"><path d="M6 3l5 5-5 5"/></svg></button><a class="bk-try" href="#try">Try the app</a></div></div><p class="bk-say" aria-live="polite"></p>';
    var $ = function (q) { return root.querySelector(q); }, bk = $('.bk'), nav = root.querySelectorAll('.bk-nav button'), say = $('.bk-say'), page = -1, goal = 0, at = -1, raf = 0, last = 0, S = {}, C = {}, R = {};
    [].forEach.call(root.querySelectorAll('[data-s]'), function (e) { S[e.dataset.s] = e; if (e.decode) e.decode().catch(function () { }); }); [].forEach.call(root.querySelectorAll('[data-v]'), function (e) { C[e.dataset.v] = e; });

    /* the desk always fills the screen; the book is as big as the space beside the words allows */
    function size() {
      var W = root.clientWidth, H = root.clientHeight, tall = W < 740 || W < H, w = tall ? Math.min(W * .985, H * .60) : Math.min(W * .47, H * .80), x = tall ? W / 2 : Math.max(W - Math.max(w * .72, W * .36), W * .5), y = H * (tall ? .56 : .525);
      var P = Math.max(w / BOOK, x / CX, (W - x) / (1 - CX), y / CY * RATIO, (H - y) / (1 - CY) * RATIO);
      bk.style.width = P + 'px'; bk.style.height = P / RATIO + 'px'; bk.style.left = x - P * CX + 'px'; bk.style.top = y - P / RATIO * CY + 'px';
    }
    function show(a, b) { for (var k in S) S[k].classList.toggle('is', k === a || k === b); }
    function film(n) { for (var k in C) C[k].classList.toggle('is', k === n); }
    /* a printer's head: rows already down, and the one it is on, up to x */
    function pt(m, v, x) { var i = Math.min(m.length - 2, v * (m.length - 1) | 0), f = v * (m.length - 1) - i, a = m[i], b = m[i + 1], g = function (k) { return a[k] + (b[k] - a[k]) * f; }; var X = g(0) + (g(2) - g(0)) * x, Y = g(1) + (g(3) - g(1)) * x; return ((X - REG[0]) / (REG[2] - REG[0]) * 100).toFixed(2) + '% ' + ((Y - REG[1]) / (REG[3] - REG[1]) * 100).toFixed(2) + '%'; }
    function print(k, q) {
      var m = MAP[k === 1 ? 'low' : 'up'], r = Math.min(ROWS - 1, q * ROWS | 0), x = Math.min(1, (q * ROWS - r) / .86), a = TOP + r * STEP, b = Math.min(1, a + STEP);
      S['s' + k + 'p'].style.clipPath = q >= 1 ? '' : 'polygon(' + [pt(m, 0, 0), pt(m, 0, 1), pt(m, a, 1), pt(m, a, x), pt(m, b, x), pt(m, b, 0)].join(',') + ')';
      show('s' + k + 'u', 's' + k + 'p'); film('');
    }
    /* one place on the timeline, whichever way we came to it */
    function draw(p) {
      var i = 0, dir = p < at ? -1 : 1; at = p; while (i < TIME.length - 1 && p >= TIME[i + 1].at) i++;
      var s = TIME[i], q = Math.min(1, Math.max(0, (p - s.at) / s.len));
      if (s.k === 'print') print(s.page, q);
      else if (s.k === 'rest') { film(''); if (s.still) show(s.still); else print(1, 1); }
      else { var ok = R[s.k] && R[s.k].to(q, dir); if (!ok || q === 0) { film(''); show(q < .5 ? s.from : s.to); } else { film(s.k); show(q < .5 ? s.from : s.to); } }
      /* the next movement either way is unpacked before the hand gets there */
      if (R.open) { if (i === 1) R.open.near(1); if (i === 1 || i === 2) R.turn.near(0); if (i === 4) { R.turn.near(1); R.stamp.near(0); } if (i > 6) R.stamp.near(1); }
      var n = p >= STOPS[2] - .001 ? 2 : p >= TIME[1].at + TIME[1].len * .5 ? 1 : 0;
      if (n !== page) { page = n; root.dataset.at = n; nav[0].disabled = !n; nav[1].disabled = n > 1; say.textContent = n ? FIRST[n - 1] : ''; }
      root.classList.toggle('is-done', p >= TIME[7].at);
    }
    /* the book follows the scroll with a little weight, so a wheel's steps do not show */
    function tick(now) {
      var d = Math.min(64, now - last || 16); last = now; var p = at + (goal - at) * (1 - Math.exp(-d / 70));
      if (Math.abs(goal - p) < .0006) p = goal; draw(p); raf = p === goal ? 0 : requestAnimationFrame(tick);
    }
    var box = el.parentNode, sheet = box.querySelector('.ps-sheet'), room = 1;
    function read() {
      if (still.matches) return; var t = box.getBoundingClientRect().top; room = Math.max(1, sheet.getBoundingClientRect().top - t - el.offsetHeight);
      var p = Math.min(1, Math.max(0, -t / room)); if (p === goal && at >= 0) return;
      /* far away or thrown past: be there at once */
      goal = p; if (at < 0 || !el.classList.contains('is-on')) { cancelAnimationFrame(raf); raf = 0; draw(p); return; }
      if (!raf) { last = 0; raf = requestAnimationFrame(tick); }
    }
    function go(n) {
      n = Math.max(0, Math.min(2, n)); if (still.matches) { draw([0, STOPS[1], 1][n]); return; }
      scrollTo({ top: scrollY + box.getBoundingClientRect().top + STOPS[n] * room + (n ? 1 : 0), behavior: 'smooth' });
    }
    root.querySelector('.bk-nav').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) go(page + +b.dataset.d); });
    $('.bk-try').addEventListener('click', function (e) { e.preventDefault(); window.PunchPages.open('try', { push: true }); });
    $('.bk-hit').addEventListener('click', function (e) { var r = e.currentTarget.getBoundingClientRect(); go(e.clientY && page && e.clientY < r.top + r.height * .46 ? page - 1 : page < 2 ? page + 1 : 0); });
    new ResizeObserver(function () { size(); read(); }).observe(root); size();
    if (still.matches) { draw(STOPS[1]); return; }
    TIME.forEach(function (s) { if (s.n) R[s.k] = Reel(s, C[s.k]); });
    R.open.load().then(R.turn.load).then(R.stamp.load);
    addEventListener('scroll', read, { passive: true }); read();
  }

  function init(el) {
    var root = document.createElement('div'), done = false; root.className = 'pv pv-b'; el.classList.add('has-pv'); el.dataset.ink = 'dark'; el.append(root);
    /* fetched once the page itself is in, so it is ready before anyone scrolls to it */
    var make = function () { if (!done) { done = true; book(root, el); } };
    if (document.readyState === 'complete') setTimeout(make, 300); else addEventListener('load', function () { setTimeout(make, 300); });
    dispatchEvent(new Event('scroll'));
  }
  var mo = new MutationObserver(find);
  function find() { var el = document.querySelector('body.ps-ready .ps--summary'); if (el) { mo.disconnect(); init(el); } }
  mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); find();
})();
