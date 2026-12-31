/* Three ways to open the Summary, to choose between on this machine.
   A  the month: a mess of small jobs, sorted by Punch, moved on a yes
   B  the passbook: a book to open, with the whole project printed in it
   C  the title sequence: five shots, each its own place
   The switch only shows on localhost. Styles: punch-summary.css */
(function () {
  'use strict';
  var IMG = 'assets/img/punch/', still = matchMedia('(prefers-reduced-motion: reduce)');
  var clamp = function (x, a, b) { return Math.min(b, Math.max(a, x)); };
  function img(src, cls) { return '<img src="' + IMG + src + '" alt="" draggable="false" decoding="async"' + (cls ? ' class="' + cls + '"' : '') + '>'; }
  function spot(n) { return img('spot/' + n + '.svg'); }
  /* every pose is there from the start, so a change of face is never a wait */
  function poses(list, first) { return '<div class="pv-pose">' + list.map(function (n) { return '<img src="' + IMG + 'pose/' + n + '.webp" alt="" draggable="false" data-pose="' + n + '"' + (n === first ? ' class="is"' : '') + '>'; }).join('') + '</div>'; }
  function pose(root, n) { [].forEach.call(root.querySelectorAll('[data-pose]'), function (i) { i.classList.toggle('is', i.dataset.pose === n); }); }
  function hop(el, high) {
    if (still.matches || !el) return;
    var h = high || 16;
    el.animate([{ transform: 'none', easing: 'ease-out' }, { transform: 'scale(1.07,.88)', offset: .18, easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: 'translateY(-' + h + '%) scale(.96,1.06)', offset: .48, easing: 'cubic-bezier(.6,0,.9,.5)' },
      { transform: 'scale(1.09,.86)', offset: .74, easing: 'ease-out' }, { transform: 'scale(.98,1.03)', offset: .88 }, { transform: 'none' }], { duration: 820 });
  }
  function confetti(root, x, y, k) {
    if (still.matches) return;
    for (var i = 0; i < 34; i++) {
      var e = document.createElement('i'), a = -Math.PI / 2 + (Math.random() - .5) * 2.4, v = (190 + Math.random() * 300) * k, w = 6 + Math.random() * 8, dx = Math.cos(a) * v, dy = Math.sin(a) * v, turn = (Math.random() - .5) * 900, f = [];
      e.className = 'pv-bit'; e.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + (i % 3 ? w * .55 : w) + 'px;border-radius:' + (i % 3 ? '2px' : '50%') + ';background:' + ['#62D15A', '#DDFB52', '#111', '#fff', '#FFCA5E'][i % 5];
      root.appendChild(e);
      for (var n = 0; n <= 18; n++) { var q = n / 18, py = q < .3 ? dy * (1 - Math.pow(1 - q / .3, 2)) : dy + 420 * k * Math.pow((q - .3) / .7, 2); f.push({ transform: 'translate(' + (dx * 1.25 * (1 - Math.pow(1 - q, 1.6))).toFixed(1) + 'px,' + py.toFixed(1) + 'px) rotate(' + (turn * q).toFixed(0) + 'deg)', opacity: q < .6 ? 1 : (1 - q) / .4 }); }
      e.animate(f, { duration: 1700 + Math.random() * 800, fill: 'both' }).onfinish = (function (n) { return function () { n.remove(); }; })(e);
    }
  }
  function tryIt() { window.PunchPages.open('try', { push: true }); }

  /* a clock that only runs while the scene is on screen */
  function Clock(live) {
    var jobs = [], t = 0, last = performance.now(), id = setInterval(function () {
      var now = performance.now(), d = Math.min(200, now - last); last = now; if (!live()) return;
      t += d; jobs.slice().forEach(function (j) { if (j.at <= t && jobs.indexOf(j) >= 0) { jobs.splice(jobs.indexOf(j), 1); j.f(); } });
    }, 50);
    return { in: function (ms, f) { jobs.push({ at: t + ms, f: f }); }, clear: function () { jobs = []; }, stop: function () { clearInterval(id); jobs = []; } };
  }

  /* ------------------------------------------------------------ A: the month */
  function month(root, live, ink) {
    var ITEMS = [['salary', 'Salary', '31 Dec'], ['people', 'Mom', '1 Jan'], ['sip', 'SIP', '5 Jan'], ['rent', 'Rent', '7 Jan'], ['phone', 'Phone EMI', '7 Jan'], ['bills', 'Credit card', '10 Jan'], ['streaming', 'Netflix', '12 Jan'], ['food', 'Swiggy', 'most days']];
    if (innerWidth < 740) ITEMS.splice(4, 1);
    root.innerHTML = '<div class="pa-sky pa-dusk"></div><div class="pa-sky pa-dawn"></div><div class="pa-sky pa-lime"></div><div class="pv-grain"></div>' +
      '<div class="pv-ride"><div class="pa-words"><span class="pv-tag">Summary</span><h2 class="pv-h" aria-live="polite"></h2></div>' +
      '<div class="pa-floor"></div><div class="pa-punch">' + poses(['thinking', 'coach', 'alert', 'celebrate', 'calm'], 'thinking') + '</div>' +
      ITEMS.map(function (i) { return '<div class="pa-it">' + spot(i[0]) + '<span><b>' + i[1] + '</b>' + i[2] + '</span></div>'; }).join('') +
      '<div class="pv-ask"><p></p><div><button type="button" data-a="no"></button><button type="button" data-a="yes"></button></div></div></div>';
    var $ = function (q) { return root.querySelector(q); }, h = $('.pv-h'), punch = $('.pa-punch'), body = $('.pv-pose'), ask = $('.pv-ask'), ride = $('.pv-ride'), clock = Clock(live);
    var els = [].slice.call(root.querySelectorAll('.pa-it')), W, H, cx, cy, R, small, raf = 0, last = 0, T = 0, state = 'mess', dead = false;
    var P = els.map(function (e, i) { return { e: e, a: i / els.length * 6.283, r: .72 + (i * 37 % 10) / 20, v: (.55 + (i * 53 % 10) / 18) * (i % 4 === 3 ? -1 : 1), tilt: (i % 3 - 1) * .3, x: 0, y: 0, s: 1, w: 0, vx: 0, vy: 0, eaten: 0, turn: (i * 71 % 40) - 20 }; });
    function size() {
      W = ride.clientWidth; H = ride.clientHeight; small = W < 740; cx = W / 2; cy = punch.offsetTop + punch.offsetHeight * .62; R = small ? W * .42 : Math.min(W * .3, H * .62);
    }
    function say(t) {
      h.innerHTML = t.split(' ').map(function (w, i) { return '<span style="--i:' + i + '">' + w + '</span>'; }).join(' ');
    }
    function spread(i) {
      /* sorted: one calm arc over Punch, soonest first; on a phone, two rows */
      var n = P.length;
      if (small) { var top = Math.ceil(n / 2), row = i < top ? 0 : 1, k = row ? i - top : i, m = row ? n - top : top; return [cx + (k - (m - 1) / 2) * W * .235, H * (H < 640 ? (row ? .355 : .205) : (row ? .395 : .255)), 1]; }
      /* a gap at the top, where the question comes up */
      var half = n / 2, a = i < half ? Math.PI * (1 - .37 * i / (half - 1)) : Math.PI * (.37 - .37 * (i - half) / (half - 1)), rx = Math.min(W * .37, 640), ry = Math.min(H * .46, 420); return [cx + Math.cos(a) * rx, cy - Math.sin(a) * ry + 18, 1];
    }
    function frame(now) {
      raf = 0; if (dead || !live()) return; raf = requestAnimationFrame(frame);
      var dt = clamp((now - last) / 1000, .001, .034); last = now; T += dt;
      P.forEach(function (p, i) {
        if (p.eaten) return;
        var tx, ty, ts, tr, z = 1, k, d;
        if (state === 'mess') {
          var a = p.a + T * p.v * 1.5, wob = Math.sin(T * 2.1 + i * 1.7);
          tx = cx + Math.cos(a) * (small ? W * .4 : R * p.r) * (small ? 1 : 1.55); z = Math.sin(a); ty = cy - R * .28 + z * R * .34 + Math.cos(a) * R * p.tilt + wob * 16 - (i % 3) * H * (small ? .1 : .05); ty = Math.max(ty, H * (small ? .3 : .34) + wob * 8); ts = .78 + z * .26; tr = p.turn + Math.sin(T * 1.6 + i) * 22; k = 26; d = 7;
        } else { var q = spread(i); tx = q[0]; ty = q[1] + Math.sin(T * 1.5 + i * .8) * 4; ts = 1; tr = Math.sin(T * 1.1 + i) * 2; k = 105; d = 11.5; }
        p.vx += ((tx - p.x) * k - p.vx * d) * dt; p.vy += ((ty - p.y) * k - p.vy * d) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.s += (ts - p.s) * Math.min(1, dt * 7); p.w += (tr - p.w) * Math.min(1, dt * 7);
        p.e.style.transform = 'translate3d(' + p.x.toFixed(1) + 'px,' + p.y.toFixed(1) + 'px,0) rotate(' + p.w.toFixed(1) + 'deg) scale(' + p.s.toFixed(3) + ')';
        var zi = z < 0 ? 1 : 3; if (p.zi !== zi) p.e.style.zIndex = p.zi = zi;
      });
    }
    function wake() { if (raf || still.matches) return; last = performance.now(); raf = requestAnimationFrame(frame); }
    function bubble(t, no, yes) { ask.querySelector('p').textContent = t; var b = ask.querySelectorAll('button'); b[0].textContent = no; b[1].textContent = yes; ask.classList.add('is'); ask.classList.remove('press'); }
    function mess() {
      clock.clear(); state = 'mess'; root.dataset.st = 'mess'; ink(true); ask.classList.remove('is'); pose(root, 'thinking');
      P.forEach(function (p) { p.eaten = 0; p.e.style.opacity = ''; }); say('Your money is a hundred small jobs.');
      clock.in(1500, function () { pose(root, 'alert'); }); clock.in(3400, sort);
    }
    function sort() {
      clock.clear(); pose(root, 'coach'); hop(body, 14); say('Punch lines them up before they happen.');
      clock.in(330, function () { state = 'sort'; root.dataset.st = 'sort'; ink(false); });
      clock.in(3000, function () { say('Then it waits for your yes.'); pose(root, 'alert'); bubble('The month is planned. Go ahead?', 'Not yet', 'Yes'); });
      if (!still.matches) { clock.in(8200, function () { ask.classList.add('press'); }); clock.in(8650, yes); }
    }
    function yes() {
      clock.clear(); ask.classList.remove('is'); pose(root, 'calm'); say('Now it’s a working app.');
      P.forEach(function (p, i) {
        clock.in(120 + i * 95, function () {
          p.eaten = 1; var x0 = p.x, y0 = p.y, x1 = cx, y1 = cy - punch.offsetHeight * .05, mx = (x0 + x1) / 2, my = Math.min(y0, y1) - H * .16, f = [];
          for (var n = 0; n <= 14; n++) { var q = n / 14, t = q * q * (1.6 - .6 * q), m = 1 - t; f.push({ transform: 'translate3d(' + (m * m * x0 + 2 * m * t * mx + t * t * x1).toFixed(1) + 'px,' + (m * m * y0 + 2 * m * t * my + t * t * y1).toFixed(1) + 'px,0) rotate(' + (t * 200).toFixed(0) + 'deg) scale(' + (1 - .82 * t).toFixed(2) + ')', opacity: q > .92 ? 0 : 1 }); }
          p.e.style.zIndex = 3; p.zi = 3; p.e.style.opacity = 0; if (!still.matches) p.e.animate(f, 520).onfinish = function () { body.animate([{ transform: 'none' }, { transform: 'scale(1.045,.955)' }, { transform: 'none' }], 170); };
        });
      });
      clock.in(1650, function () { root.dataset.st = 'done'; pose(root, 'celebrate'); hop(body, 20); });
      clock.in(2060, function () { confetti(ride, cx, cy - punch.offsetHeight * .3, clamp(W / 1100, .55, 1.1)); });
      clock.in(2300, function () { bubble('Made in five days. Want a go?', 'Play it again', 'Try the app'); });
    }
    ask.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return; var done = root.dataset.st === 'done';
      if (b.dataset.a === 'yes') return done ? tryIt() : yes();
      if (done) return mess();
      clock.clear(); ask.classList.remove('is'); pose(root, 'calm'); say('Then nothing moves.'); clock.in(2400, mess);
    });
    punch.addEventListener('click', function () { if (state === 'mess') sort(); else hop(body); });
    var ro = new ResizeObserver(size); ro.observe(ride); size();
    P.forEach(function (p) { p.x = cx + Math.cos(p.a) * R * p.r; p.y = cy - R * .28 + Math.sin(p.a) * R * .3; });
    if (still.matches) { sort(); state = 'sort'; root.dataset.st = 'sort'; P.forEach(function (p, i) { var q = spread(i); p.e.style.transform = 'translate(' + q[0] + 'px,' + q[1] + 'px)'; }); } else mess();
    wake();
    return { wake: wake, stop: function () { dead = true; clock.stop(); ro.disconnect(); } };
  }

  /* --------------------------------------------------------- B: the passbook */
  function passbook(root, live, ink) {
    ink(false);
    function lines(a) { return a.map(function (r, i) { return '<li style="--i:' + i + '"><span>' + r[0] + '</span><span>' + r[1] + '</span><span>' + r[2] + '</span></li>'; }).join(''); }
    var pages = [
      /* top and bottom of each opening */
      '<div class="pb-id">' + img('pose/calm.webp') + '<dl><dt>Name</dt><dd>Punch</dd><dt>Type</dt><dd>Money agent for India</dd><dt>Made by</dt><dd>Ishaan Gupta</dd><dt>Made in</dt><dd>5 days</dd></dl><i class="pb-bar"></i></div>',
      '<div class="pb-e"><small>1 of 3 · The problem</small><h3>The hard part is trust, not technology.</h3><ul>' + lines([['Most', 'let AI explain their money', 'yes'], ['1 in 5', 'trust it to move money', 'not yet']]) + '</ul></div>',
      '<div class="pb-e"><small>2 of 3 · The idea</small><h3>Punch plans ahead, shows its work and asks first.</h3><div class="pb-ic">' + ['salary', 'sip', 'emi', 'streaming'].map(spot).join('') + '</div></div>',
      '<div class="pb-e"><small>What Punch noticed</small><ul>' + lines([['31 Dec', 'Payday plan', '₹17,000'], ['5 Jan', 'SIP may bounce', '₹449'], ['12 Jan', 'Netflix goes up', '₹649'], ['Refund', 'Uber charged twice', '₹214']]) + '</ul><b class="pb-ink">Your yes</b></div>',
      '<div class="pb-shots">' + ['p1-learned', 'h1-home', 'p6-done'].map(function (n, i) { return '<figure style="--i:' + i + '"><img src="' + IMG + 'screens/' + n + '.webp" alt=""></figure>'; }).join('') + '</div>',
      '<div class="pb-e"><small>3 of 3 · The result</small><h3>A working app, made in five days.</h3><ul>' + '<li class="pb-days"><i></i><i></i><i></i><i></i><i></i></li>' + '</ul><button type="button" class="pb-go">Try the app</button><b class="pb-ink pb-ink2">It works</b></div>'
    ];
    root.innerHTML = '<div class="pb-light"></div><div class="pv-grain"></div><div class="pv-ride"><div class="pb-words"><span class="pv-tag">Summary</span><h2 class="pv-h">The whole project, in one passbook.</h2><div class="pb-nav"><button type="button" data-d="-1" aria-label="Previous page"><svg viewBox="0 0 16 16"><path d="M10 3L5 8l5 5"/></svg></button><button type="button" data-d="1" aria-label="Next page"><svg viewBox="0 0 16 16"><path d="M6 3l5 5-5 5"/></svg></button><em></em></div></div>' +
      '<div class="pb-desk"><div class="pb-punch">' + poses(['alert', 'teacher', 'celebrate'], 'alert') + '</div><div class="pb-book"><div class="pb-under"></div>' +
      '<div class="pb-leaf" data-l="0"><div class="pb-f pb-cover">' + img('punch-logo.svg') + '<b>Passbook</b><span>Project summary</span></div><div class="pb-f pb-b">' + pages[0] + '</div></div>' +
      '<div class="pb-leaf" data-l="1"><div class="pb-f">' + pages[1] + '</div><div class="pb-f pb-b">' + pages[2] + '</div></div>' +
      '<div class="pb-leaf" data-l="2"><div class="pb-f">' + pages[3] + '</div><div class="pb-f pb-b">' + pages[4] + '</div></div>' +
      '<div class="pb-leaf pb-last" data-l="3"><div class="pb-f">' + pages[5] + '</div></div></div><div class="pb-stamp"><i></i><b></b></div></div></div>';
    var $ = function (q) { return root.querySelector(q); }, book = $('.pb-book'), leaves = [].slice.call(root.querySelectorAll('.pb-leaf')), body = $('.pv-pose'), stamp = $('.pb-stamp'), em = $('.pb-nav em'), btn = root.querySelectorAll('.pb-nav button'), clock = Clock(live), at = 0, auto = !still.matches;
    function order() { leaves.forEach(function (l, i) { l.style.zIndex = i < at ? 10 + i : 9 - i; }); }
    function go(n) {
      n = clamp(n, 0, 3); clock.clear(); var was = at; at = n;
      leaves.forEach(function (l, i) { l.classList.toggle('is-over', i < n); l.style.transitionDelay = Math.abs(i - Math.min(was, n)) * 90 + 'ms'; if ((i < was) !== (i < n)) l.style.zIndex = 30 + (n > was ? -i : i); });
      setTimeout(order, still.matches ? 0 : 950 + Math.abs(n - was) * 90);
      book.dataset.at = n; root.dataset.at = n; em.textContent = n ? n + ' of 3' : ''; btn[0].disabled = n < 1; btn[1].disabled = n > 2;
      pose(root, n === 3 ? 'celebrate' : n === 2 ? 'teacher' : 'alert'); if (n) hop(body, 8);
      root.classList.remove('inked');
      if (n > 1) clock.in(n === 2 ? 1900 : 1500, thud);
      if (auto && n < 3) clock.in(n ? 5600 : 700, function () { go(n + 1); });
    }
    function thud() {
      if (still.matches) { root.classList.add('inked'); return; }
      stamp.animate([{ transform: 'translate(60%,-190%) rotate(16deg) scale(1.25)', opacity: 0 }, { transform: 'translate(8%,-60%) rotate(-4deg) scale(1.12)', opacity: 1, offset: .38, easing: 'cubic-bezier(.7,0,1,.6)' }, { transform: 'translate(0,0) rotate(-9deg)', opacity: 1, offset: .56 }, { transform: 'translate(0,0) rotate(-9deg)', opacity: 1, offset: .68, easing: 'ease-in' }, { transform: 'translate(40%,-170%) rotate(12deg) scale(1.2)', opacity: 0 }], { duration: 1050 });
      clock.in(560, function () { root.classList.add('inked'); book.animate([{ translate: '0 0' }, { translate: '0 5px' }, { translate: '0 -2px' }, { translate: '0 0' }], 260); hop(body, 7); if (at === 3) { var b = body.getBoundingClientRect(), r = root.getBoundingClientRect(); confetti(root, b.left - r.left + b.width / 2, b.top - r.top + b.height * .4, clamp(innerWidth / 1300, .5, 1)); } });
    }
    root.querySelector('.pb-nav').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { auto = false; go(at + +b.dataset.d); } });
    book.addEventListener('click', function (e) { if (e.target.closest('.pb-go')) return tryIt(); auto = false; var r = book.getBoundingClientRect(); go(at && e.clientY < r.top + r.height / 2 ? at - 1 : at + 1); });
    order(); go(still.matches ? 1 : 0);
    return { wake: function () {}, stop: function () { clock.stop(); } };
  }

  /* --------------------------------------------------- C: the title sequence */
  function titles(root, live, ink) {
    var S = [
      ['One', 'AI can explain your money.', '<div class="pc-cone"></div><div class="pc-pop"><span>Swiggy was ₹486.</span><span>Your SIP is on 5 Jan.</span><span>₹85,000 came in.</span></div><div class="pc-p">' + poses(['thinking'], 'thinking') + '</div>'],
      ['Two', 'Only one in five trust it to move it.', '<div class="pc-wal">' + img('cards/leather.webp', 'lt') + '<div class="cds">' + img('cards/hdfc.webp') + img('cards/sbi.webp') + img('cards/icici.webp') + '</div>' + img('cards/pocket.webp', 'pk') + '</div><div class="pc-p">' + poses(['alert'], 'alert') + '</div>'],
      ['Three', 'So Punch watches, and plans ahead.', '<div class="pc-belt">' + [['sip', 'SIP is ₹449 short'], ['emi', 'Uber charged twice'], ['streaming', 'Netflix goes up'], ['salary', 'Salary has landed']].map(function (x) { return '<div>' + spot(x[0]) + '<span>' + x[1] + '</span></div>'; }).join('') + '</div><div class="pc-p">' + poses(['watchdog'], 'watchdog') + '</div>'],
      ['Four', 'Nothing moves without your yes.', '<button type="button" class="pc-yes"><span>Yes</span></button><svg class="pc-hand" viewBox="0 0 20 20"><path d="M3 2l14 6.500-6.200 1.900L8.600 17z"/></svg><i class="pc-flood"></i>'],
      ['Five', 'Five days later, it’s a working app.', '<div class="pc-fan">' + ['p1-learned', 'p4-approve', 'h1-home', 'n1-review', 'p6-done'].map(function (n, i) { return '<img src="' + IMG + 'screens/' + n + '.webp" alt="" style="--n:' + (i - 2) + '">'; }).join('') + '</div><div class="pc-p">' + poses(['celebrate'], 'celebrate') + '</div><div class="pc-end"><button type="button" data-e="again">Play it again</button><button type="button" data-e="try">Try the app</button></div>']
    ], LEN = [3300, 3500, 4300, 3600, 0];
    root.innerHTML = '<div class="pv-ride">' + S.map(function (s, i) { return '<section class="pc-s pc-s' + (i + 1) + '" style="z-index:' + (i + 1) + '"><div class="pv-grain"></div>' + s[2] + '<h2 class="pv-h">' + s[1].split(' ').map(function (w, k) { return '<span style="--i:' + k + '">' + w + '</span>'; }).join(' ') + '</h2></section>'; }).join('') + '</div>' +
      '<div class="pc-bar"><span class="pv-tag">Summary</span><div>' + S.map(function (s, i) { return '<button type="button" aria-label="Part ' + (i + 1) + ' of 5"><i></i></button>'; }).join('') + '</div></div>';
    var shots = [].slice.call(root.querySelectorAll('.pc-s')), bars = [].slice.call(root.querySelectorAll('.pc-bar button')), clock = Clock(live), at = -1, yes = root.querySelector('.pc-yes'), pressed = false;
    function go(n) {
      clock.clear(); var was = at; at = n; pressed = false; root.classList.remove('is-yes', 'is-hand'); root.dataset.at = n;
      shots.forEach(function (s, i) { s.classList.toggle('is-here', i <= n); s.classList.toggle('is-gone', i < n); s.classList.toggle('on', i === n); if (i > n || n < was) { s.style.transition = n < was && i >= n ? 'none' : ''; } });
      bars.forEach(function (b, i) { b.className = i < n ? 'was' : i === n ? 'is' : ''; b.style.setProperty('--d', (LEN[i] || 1) + 'ms'); });
      clock.in(260, function () { ink(n < 2); });
      if (n === 4) { clock.in(900, function () { hop(shots[4].querySelector('.pv-pose'), 14); }); clock.in(1300, function () { var r = root.getBoundingClientRect(); confetti(shots[4], r.width / 2, r.height * .62, clamp(r.width / 1100, .55, 1.1)); }); return; }
      if (still.matches) return;
      if (n === 3) { clock.in(1300, function () { root.classList.add('is-hand'); }); clock.in(2700, press); return; }
      clock.in(LEN[n], function () { go(n + 1); });
    }
    function press() { if (pressed) return; pressed = true; clock.clear(); root.classList.add('is-yes'); clock.in(still.matches ? 0 : 760, function () { go(4); }); }
    yes.addEventListener('click', press);
    bars.forEach(function (b, i) { b.addEventListener('click', function () { go(i); }); });
    root.querySelector('.pc-end').addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.e === 'try') tryIt(); else go(0); });
    go(0);
    return { wake: function () {}, stop: function () { clock.stop(); } };
  }

  /* --------------------------------------------------------------- the switch */
  var MAKE = { a: month, b: passbook, c: titles }, NAMES = [['', 'Current'], ['a', 'A  The month'], ['b', 'B  Passbook'], ['c', 'C  Titles']];
  function init(el) {
    if (!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) return;
    var root = null, run = null, now = null, seen = false, live = function () { return el.classList.contains('is-on') && !document.hidden; };
    var ink = function (dark) { el.dataset.ink = dark ? 'dark' : ''; dispatchEvent(new Event('scroll')); };
    var sw = document.createElement('div'); sw.className = 'pv-switch'; sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', 'Summary version');
    sw.innerHTML = NAMES.map(function (n) { return '<button type="button" data-v="' + n[0] + '">' + n[1] + '</button>'; }).join(''); document.body.append(sw);
    function show(v) {
      if (run) run.stop(); if (root) root.remove(); run = root = null; now = v; ink(false); el.classList.toggle('has-pv', !!v);
      [].forEach.call(sw.children, function (b) { b.setAttribute('aria-pressed', b.dataset.v === v); });
      try { localStorage.setItem('punch-summary', v); } catch (e) { /* private window */ }
      if (!MAKE[v]) return;
      root = document.createElement('div'); root.className = 'pv pv-' + v; el.append(root); run = MAKE[v](root, live, ink);
    }
    sw.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { show(b.dataset.v); if (el.parentNode.getBoundingClientRect().top > 60 || !live()) window.PunchPages.open('summary', { now: true }); } });
    var q = new URLSearchParams(location.search).get('summary'), kept = null; try { kept = localStorage.getItem('punch-summary'); } catch (e) { /* private window */ }
    var first = q !== null ? q : kept !== null ? kept : 'a';
    new MutationObserver(function () {
      var on = el.classList.contains('is-on'); sw.classList.toggle('is', on);
      if (on && !seen && (el.classList.contains('is-in') || still.matches)) { seen = true; show(MAKE[first] ? first : ''); }
      if (on && run) run.wake();
    }).observe(el, { attributes: true, attributeFilter: ['class'] });
    /* the pictures are here before the scene is */
    ['pose/thinking', 'pose/alert', 'pose/coach', 'pose/calm', 'pose/celebrate', 'pose/watchdog', 'pose/teacher'].forEach(function (n) { new Image().src = IMG + n + '.webp'; });
    el.classList.toggle('has-pv', !!MAKE[first]);
  }
  var mo = new MutationObserver(find);
  function find() { var el = document.querySelector('body.ps-ready .ps--summary'); if (el) { mo.disconnect(); init(el); } }
  mo.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] }); find();
})();
