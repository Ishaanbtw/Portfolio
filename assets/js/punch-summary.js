/* The Summary's opening: a passbook on a desk, with the project entered in it.
   The scene holds still while you scroll, and the scroll plays it: the cover opens,
   the entries print row by row, the page turns, Punch stamps it. Scrolling up plays
   it backwards. Desk, book and movements are rendered from one 3D scene, so every
   frame sits exactly on the resting pages. Styles: punch-summary.css */
(function () {
  'use strict';
  var IMG = 'assets/img/punch/book/', VID = 'assets/media/punch/book/', V = '?v=3', still = matchMedia('(prefers-reduced-motion: reduce)');
  /* where things are on the picture of the desk, as parts of its width and height */
  var RATIO = 3600 / 3000, CX = .627, CY = .546, BOOK = .352, REG = [.42, .20, .84, .80], STAMP = [.42, .10, .995, .80], AREA = STAMP;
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

  /* fetch a picture and unpack it, trying again if the line drops */
  function get(url, tries) {
    return fetch(url).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).catch(function (e) {
      if (!tries) throw e; return new Promise(function (r) { setTimeout(r, 700); }).then(function () { return get(url, tries - 1); });
    });
  }

  /* a movement's frames. A few come first so it can already move, the rest fill in;
     only the ones near the hand are kept unpacked. "ready" is told when one arrives */
  function Reel(s, ready) {
    var by = s.by || 1, count = Math.floor((s.n - 1) / by) + 1, files = [], live = {}, busy = 0, want = 0, dir = 1;
    function near() { var best = -1; for (var k in live) if (live[k].close && (best < 0 || Math.abs(k - want) < Math.abs(best - want))) best = +k; return best; }
    function unpack() {
      for (var d = 0; d < 13 && busy < 3; d++) [want + d * dir, want - d * dir].some(function (i) {
        if (i < 0 || i >= count || live[i] || !files[i] || (d > 5 && (i - want) * dir < 0)) return false;
        live[i] = 1; busy++;
        createImageBitmap(files[i]).then(function (b) { var was = near(); busy--; live[i] = b; if (was < 0 || Math.abs(i - want) < Math.abs(was - want)) ready(); unpack(); }, function () { busy--; files[i] = null; delete live[i]; });
        return busy >= 3;
      });
      for (var k in live) if (Math.abs(k - want) > 18 && live[k].close) { live[k].close(); delete live[k]; }
    }
    return {
      load: function () {
        var order = [], step, i; for (step = 8; step >= 1; step /= 2) for (i = 0; i < count; i += step) if (order.indexOf(i) < 0) order.push(i);
        var pull = function () { var i = order.shift(); if (i === undefined) return Promise.resolve();
          return get(VID + s.k + '/' + ('0' + i).slice(-2) + '.avif' + V, 1).then(function (b) { files[i] = b; if (Math.abs(i - want) < 9) unpack(); }).catch(function () { }).then(pull); };
        return Promise.all([pull(), pull(), pull(), pull()]);
      },
      /* the frame at q (0 to 1), or the closest one there is; null if there is none yet */
      at: function (q, d) { dir = d; want = Math.round(q * (count - 1)); unpack(); var n = near(); return n < 0 || Math.abs(n - want) > 14 ? null : { b: live[n], n: n }; },
      near: function (end) { if (!busy) { want = end ? count - 1 : 0; unpack(); } }
    };
  }

  function book(root, el) {
    root.innerHTML = '<div class="bk"><img class="bk-desk" src="' + IMG + 'desk.webp' + V + '" alt="" draggable="false"><canvas class="bk-book" aria-hidden="true"></canvas><button type="button" class="bk-hit" aria-label="Turn the page"></button></div><div class="bk-shade"></div>' +
      '<div class="bk-words"><span class="pv-tag">Summary</span><h2 class="pv-h">The whole project, in one passbook.</h2><p>What went into Punch, and what came out.</p>' +
      '<div class="bk-nav"><button type="button" data-d="-1" aria-label="Previous page"><svg viewBox="0 0 16 16"><path d="M10 3L5 8l5 5"/></svg></button><button type="button" data-d="1" aria-label="Next page"><svg viewBox="0 0 16 16"><path d="M6 3l5 5-5 5"/></svg></button><a class="bk-try" href="#try">Try the app</a></div></div><p class="bk-say" aria-live="polite"></p>';
    var $ = function (q) { return root.querySelector(q); }, bk = $('.bk'), nav = root.querySelectorAll('.bk-nav button'), say = $('.bk-say'), page = -1, goal = 0, at = -1, raf = 0, last = 0, S = {}, R = {}, cv = $('.bk-book'), x = cv.getContext('2d'), drawn = '';

    /* the desk always fills the screen; the book is as big as the space beside the words allows */
    function size() {
      var W = root.clientWidth, H = root.clientHeight, tall = W < 740 || W < H, w = tall ? Math.min(W * .985, H * .60) : Math.min(W * .47, H * .80), x = tall ? W / 2 : Math.max(W - Math.max(w * .72, W * .36), W * .5), y = H * (tall ? .56 : .525);
      var P = Math.max(w / BOOK, x / CX, (W - x) / (1 - CX), y / CY * RATIO, (H - y) / (1 - CY) * RATIO);
      bk.style.width = P + 'px'; bk.style.height = P / RATIO + 'px'; bk.style.left = x - P * CX + 'px'; bk.style.top = y - P / RATIO * CY + 'px';
      var dpr = Math.min(2, window.devicePixelRatio || 1), w2 = Math.round(Math.min(2070, P * (AREA[2] - AREA[0]) * dpr)), h2 = Math.round(w2 / (AREA[2] - AREA[0]) * (AREA[3] - AREA[1]) / RATIO);
      if (cv.width !== w2 || cv.height !== h2) { cv.width = w2; cv.height = h2; drawn = ''; if (at >= 0) draw(at); }
    }
    /* The whole book is one canvas, and a picture only replaces the last one when
       everything in it has arrived. So the book can lag on a slow line, but it can
       never show half of one moment and half of another. The empty canvas is the
       closed book, which is part of the desk. */
    function put(b, r) { x.drawImage(b, (r[0] - AREA[0]) / (AREA[2] - AREA[0]) * cv.width, (r[1] - AREA[1]) / (AREA[3] - AREA[1]) * cv.height, (r[2] - r[0]) / (AREA[2] - AREA[0]) * cv.width, (r[3] - r[1]) / (AREA[3] - AREA[1]) * cv.height); }
    function scene(key, b, r, over, path) {
      if (key === drawn) return true; if (!b && key !== 'closed') return false;
      drawn = key; x.clearRect(0, 0, cv.width, cv.height); if (!b) return true; x.imageSmoothingQuality = 'high'; put(b, r);
      if (over) { x.save(); x.beginPath(); path.forEach(function (p, i) { x[i ? 'lineTo' : 'moveTo']((p[0] - AREA[0]) / (AREA[2] - AREA[0]) * cv.width, (p[1] - AREA[1]) / (AREA[3] - AREA[1]) * cv.height); }); x.closePath(); x.clip(); put(over, REG); x.restore(); }
      return true;
    }
    function still1(n) { return n ? scene(n, S[n], REG) : scene('closed'); }
    /* a printer's head: rows already down, and the one it is on, up to x */
    function pt(m, v, u) { var i = Math.min(m.length - 2, v * (m.length - 1) | 0), f = v * (m.length - 1) - i, a = m[i], b = m[i + 1], g = function (k) { return a[k] + (b[k] - a[k]) * f; }; return [g(0) + (g(2) - g(0)) * u, g(1) + (g(3) - g(1)) * u]; }
    function print(k, q) {
      var u = S['s' + k + 'u'], p = S['s' + k + 'p']; if (q >= 1) return still1('s' + k + 'p'); if (!u || !p) return false;
      var m = MAP[k === 1 ? 'low' : 'up'], r = Math.min(ROWS - 1, q * ROWS | 0), c = Math.min(1, (q * ROWS - r) / .86), a = TOP + r * STEP, b = Math.min(1, a + STEP);
      return scene('print' + k + q.toFixed(4), u, REG, p, [pt(m, 0, 0), pt(m, 0, 1), pt(m, a, 1), pt(m, a, c), pt(m, b, c), pt(m, b, 0)]);
    }
    /* one place on the timeline, whichever way we came to it */
    function draw(p) {
      var i = 0, dir = p < at ? -1 : 1; at = p; while (i < TIME.length - 1 && p >= TIME[i + 1].at) i++;
      var s = TIME[i], q = Math.min(1, Math.max(0, (p - s.at) / s.len));
      if (s.k === 'print') print(s.page, q);
      else if (s.k === 'rest') still1(s.still || 's1p');
      else if (q === 0) still1(s.from);
      else { var f = R[s.k] && R[s.k].at(q, dir); if (f) scene(s.k + f.n, f.b, s.k === 'stamp' ? STAMP : REG); else still1(q < .5 ? s.from : s.to); }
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
    /* something new arrived: paint the moment we are at again, now that it may be complete */
    function ready() { if (at >= 0 && !raf) draw(at); }
    (still.matches ? ['s1p', 's2s', 's1u', 's2u', 's2p'] : ['s1u', 's1p', 's2u', 's2p', 's2s']).forEach(function (n) { get(IMG + n + '.webp' + V, 3).then(createImageBitmap).then(function (b) { S[n] = b; ready(); }).catch(function () { }); });
    if (still.matches) { draw(STOPS[1]); return; }
    TIME.forEach(function (s) { if (s.n) R[s.k] = Reel(s, ready); });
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
