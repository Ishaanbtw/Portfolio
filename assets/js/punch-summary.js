/* The Summary's opening: a passbook on a desk, with the project entered in it.
   The desk, the book and every movement are rendered from one 3D scene, so a
   page turn is a short clip and each resting page is a still that sits exactly
   under it. The entries print row by row. Styles: punch-summary.css */
(function () {
  'use strict';
  var IMG = 'assets/img/punch/book/', VID = 'assets/media/punch/book/', V = '?v=1', still = matchMedia('(prefers-reduced-motion: reduce)');
  /* where things are on the picture of the desk, as parts of its width and height */
  var RATIO = 3600 / 3000, CX = .627, CY = .546, BOOK = .352, REG = [.42, .20, .84, .80], STAMP = [.42, .10, .995, .80];
  /* both pages' edges, from the spine or the top edge down: left x, left y, right x, right y */
  var MAP = { low: [[0.4544,0.5408,0.7797,0.5248],[0.4553,0.5710,0.7848,0.5547],[0.4564,0.6060,0.7887,0.5895],[0.4575,0.6428,0.7924,0.6260],[0.4586,0.6794,0.7963,0.6623],[0.4598,0.7164,0.8005,0.6990],[0.4609,0.7540,0.8047,0.7363]], up: [[0.4485,0.3461,0.7580,0.3317],[0.4494,0.3772,0.7615,0.3625],[0.4504,0.4088,0.7650,0.3939],[0.4513,0.4406,0.7687,0.4254],[0.4523,0.4720,0.7727,0.4566],[0.4533,0.5050,0.7765,0.4893],[0.4544,0.5408,0.7797,0.5248]] };
  var ROWS = 6, TOP = 260 / 1392, STEP = 168 / 1392;
  var FIRST = [
    'Page one. Name: Punch. Account: money agent for India. Signed by: you, every time. Made by: Ishaan Gupta. Period: five days, December 2026. Entries: opened with one doubt, 7 boards of research, 41 everyday money problems, sorted into 9 themes, 5 gaps nobody owns.',
    'Page two. Entries: 11 flows drawn end to end, one clay character, acting alone held back, a working app on day five. Stamped: it works, made in five days.'];

  function Clock(live) {
    var jobs = [], t = 0, last = performance.now(), id = setInterval(function () {
      var now = performance.now(), d = Math.min(200, now - last); last = now; if (!live()) return;
      t += d; jobs.slice().forEach(function (j) { if (j.at <= t && jobs.indexOf(j) >= 0) { jobs.splice(jobs.indexOf(j), 1); j.f(); } });
    }, 40);
    return { in: function (ms, f) { jobs.push({ at: t + ms, f: f }); }, clear: function () { jobs = []; } };
  }

  function book(root, live) {
    var pic = function (n) { return '<img class="bk-s" data-s="' + n + '" src="' + IMG + n + '.webp' + V + '" alt="" draggable="false" decoding="async">'; };
    var clip = function (n) { return '<video class="bk-v' + (n === 'stamp' ? ' bk-w' : '') + '" data-v="' + n + '" src="' + VID + n + '.mp4' + V + '" muted playsinline preload="auto" disablepictureinpicture tabindex="-1" aria-hidden="true"></video>'; };
    root.innerHTML = '<div class="bk"><img class="bk-desk" src="' + IMG + 'desk.webp' + V + '" alt="" draggable="false">' + ['s1u', 's1p', 's2u', 's2p', 's2s'].map(pic).join('') +
      (still.matches ? '' : ['open', 'turn', 'stamp', 'turn-back', 'open-back'].map(clip).join('')) + '<button type="button" class="bk-hit" aria-label="Turn the page"></button></div><div class="bk-shade"></div>' +
      '<div class="bk-words"><span class="pv-tag">Summary</span><h2 class="pv-h">The whole project, in one passbook.</h2><p>What went into Punch, and what came out.</p>' +
      '<div class="bk-nav"><button type="button" data-d="-1" aria-label="Previous page"><svg viewBox="0 0 16 16"><path d="M10 3L5 8l5 5"/></svg></button><button type="button" data-d="1" aria-label="Next page"><svg viewBox="0 0 16 16"><path d="M6 3l5 5-5 5"/></svg></button><a class="bk-try" href="#try">Try the app</a></div></div><p class="bk-say" aria-live="polite"></p>';
    var $ = function (q) { return root.querySelector(q); }, bk = $('.bk'), nav = root.querySelectorAll('.bk-nav button'), clock = Clock(live), at = 0, busy = null, want = 0, auto = !still.matches, printed = {}, raf = 0;
    var S = {}, C = {}; [].forEach.call(root.querySelectorAll('[data-s]'), function (e) { S[e.dataset.s] = e; if (e.decode) e.decode().catch(function () { }); }); [].forEach.call(root.querySelectorAll('[data-v]'), function (e) { C[e.dataset.v] = e; });

    /* the desk always fills the screen; the book is as big as the space beside the words allows */
    function size() {
      var W = root.clientWidth, H = root.clientHeight, tall = W < 740 || W < H, w = tall ? Math.min(W * .985, H * .60) : Math.min(W * .47, H * .80), x = tall ? W / 2 : Math.max(W - Math.max(w * .72, W * .36), W * .5), y = H * (tall ? .56 : .525);
      var P = Math.max(w / BOOK, x / CX, (W - x) / (1 - CX), y / CY * RATIO, (H - y) / (1 - CY) * RATIO);
      bk.style.width = P + 'px'; bk.style.height = P / RATIO + 'px'; bk.style.left = x - P * CX + 'px'; bk.style.top = y - P / RATIO * CY + 'px';
    }
    function show(n) { for (var k in S) S[k].classList.toggle('is', k === n); }
    /* a printer's head: rows already down, and the one it is on, up to x */
    function pt(m, v, x) { var i = Math.min(m.length - 2, v * (m.length - 1) | 0), f = v * (m.length - 1) - i, a = m[i], b = m[i + 1], g = function (k) { return a[k] + (b[k] - a[k]) * f; }; var X = g(0) + (g(2) - g(0)) * x, Y = g(1) + (g(3) - g(1)) * x; return ((X - REG[0]) / (REG[2] - REG[0]) * 100).toFixed(2) + '% ' + ((Y - REG[1]) / (REG[3] - REG[1]) * 100).toFixed(2) + '%'; }
    function print(k, then) {
      var e = S[k === 1 ? 's1p' : 's2p'], m = MAP[k === 1 ? 'low' : 'up'], t0 = 0, spent = 0, last = 0, shown = -1; cancelAnimationFrame(raf);
      if (printed[k] || still.matches) { e.style.clipPath = ''; show(k === 1 ? 's1p' : 's2p'); printed[k] = 1; return then && then(); }
      e.style.clipPath = 'polygon(0 0,0 0,0 0)'; S[k === 1 ? 's1u' : 's2u'].classList.add('is'); e.classList.add('is');
      raf = requestAnimationFrame(function go(now) {
        if (last) spent += Math.min(50, now - last); last = now; var p = spent / 300, r = p | 0;
        if (r >= ROWS) { e.style.clipPath = ''; printed[k] = 1; return then && then(); }
        /* the head runs across, then drops a line */
        var x = Math.min(1, (p - r) / .82), q = Math.round((r + x) * 30);
        if (q !== shown) { shown = q; var a = TOP + r * STEP, b = Math.min(1, a + STEP); e.style.clipPath = 'polygon(' + [pt(m, 0, 0), pt(m, 0, 1), pt(m, a, 1), pt(m, a, x), pt(m, b, x), pt(m, b, 0)].join(',') + ')'; }
        raf = requestAnimationFrame(go);
      });
    }
    /* play a clip over the still it starts from, and leave the still it ends on */
    function play(n, end, then) {
      var v = C[n], done = false, fin = function () { if (done) return; done = true; show(end); busy = null; requestAnimationFrame(function () { requestAnimationFrame(function () { if (v) v.classList.remove('is'); }); }); then(); };
      if (!v || still.matches) return fin();
      busy = n; v.currentTime = 0; v.onended = fin;
      var on = function () { v.classList.add('is'); }; if (v.requestVideoFrameCallback) v.requestVideoFrameCallback(on); else v.addEventListener('playing', on, { once: true });
      var p = v.play(); if (p) p.catch(fin); setTimeout(function () { if (!v.currentTime) fin(); }, 1600); setTimeout(fin, 4000);
    }
    function mark() { nav[0].disabled = want < 1; nav[1].disabled = want > 1; root.dataset.at = want; }
    function step() {
      if (busy || want === at) return; clock.clear(); cancelAnimationFrame(raf);
      var on = want > at, from = at; at += on ? 1 : -1; if (from && !printed[from]) { printed[from] = 1; S['s' + from + 'p'].style.clipPath = ''; show('s' + from + 'p'); }
      if (from === 2) printed.seal = 0;
      var name = on ? (at === 1 ? 'open' : 'turn') : (at === 1 ? 'turn-back' : 'open-back');
      if (on) printed[at] = 0;
      play(name, at ? 's' + at + (on ? 'u' : 'p') : '', function () { if (want !== at) { step(); return; } settle(on); });
    }
    function settle(fresh) {
      $('.bk-say').textContent = at ? FIRST[at - 1] : '';
      if (!at) return; if (!fresh) { if (auto) next(4200); return; }
      print(at, function () {
        if (at === 1) { if (auto) next(3600); return; }
        clock.in(still.matches ? 0 : 260, function () { if (at === 2 && !busy) play('stamp', 's2s', function () { auto = false; root.classList.add('is-done'); if (want !== at) step(); }); });
      });
    }
    function next(ms) { clock.in(ms, function () { go(at + 1); }); }
    function go(n) { want = Math.max(0, Math.min(2, n)); mark(); step(); }
    root.querySelector('.bk-nav').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { auto = false; go(want + +b.dataset.d); } });
    $('.bk-try').addEventListener('click', function (e) { e.preventDefault(); window.PunchPages.open('try', { push: true }); });
    $('.bk-hit').addEventListener('click', function (e) { auto = false; var r = e.currentTarget.getBoundingClientRect(); go(e.clientY && at && e.clientY < r.top + r.height * .46 ? want - 1 : want < 2 ? want + 1 : 0); });
    new ResizeObserver(size).observe(root); size(); mark(); show('');
    return { start: function () { if (still.matches) go(1); else clock.in(420, function () { if (!want) go(1); }); }, pause: function (off) { if (busy && C[busy]) { if (off) C[busy].pause(); else if (!C[busy].ended) C[busy].play().catch(function () { }); } } };
  }

  function init(el) {
    var root = document.createElement('div'), run, seen = false; root.className = 'pv pv-b'; el.classList.add('has-pv'); el.dataset.ink = 'dark'; el.append(root);
    var make = function () { if (!run) run = book(root, function () { return el.classList.contains('is-on') && !document.hidden; }); };
    /* fetched once the page itself is in, so it is ready before anyone scrolls to it */
    if (document.readyState === 'complete') setTimeout(make, 300); else addEventListener('load', function () { setTimeout(make, 300); });
    var look = function () {
      var on = el.classList.contains('is-on'); if (on) make(); if (run && seen) run.pause(!on);
      if (on && !seen && (el.classList.contains('is-in') || still.matches)) { seen = true; run.start(); }
    };
    new MutationObserver(look).observe(el, { attributes: true, attributeFilter: ['class'] }); look(); dispatchEvent(new Event('scroll'));
  }
  var mo = new MutationObserver(find);
  function find() { var el = document.querySelector('body.ps-ready .ps--summary'); if (el) { mo.disconnect(); init(el); } }
  mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); find();
})();
