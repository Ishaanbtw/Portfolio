/* The end of the Punch study: Punch hops up to say goodbye.
   Punch is the vector from his launch film (measured from the Rive rig), split
   into body, face and hat so that everything that moves is a transform.
   The far and near art is blurred ahead of time (assets/img/punch/end). */
(function () {
  'use strict';
  var V = [[179.11,0.0,1.3979,16.3],[179.27,48.04,1.7935,16.41],[158.4,91.45,2.2492,16.33],[120.7,120.7,2.6387,16.01],[78.25,135.53,2.9094,14.94],[37.61,140.35,3.0655,13.73],[0.0,141.5,-3.1403,13.16],[-37.58,140.26,-3.0563,13.67],[-77.85,134.84,-2.9005,14.85],[-120.0,120.0,-2.638,15.92],[-157.52,90.95,-2.2589,16.31],[-179.18,48.01,-1.8203,16.42],[-180.7,0.0,-1.4191,16.33],[-165.08,-44.23,-1.1126,15.84],[-140.65,-81.2,-0.9098,15.07],[-112.21,-112.21,-0.7459,14.57],[-79.5,-137.7,-0.5425,14.45],[-41.49,-154.85,-0.291,14.52],[-0.0,-161.51,-0.0197,14.6],[41.93,-156.49,0.2608,14.63],[80.8,-139.95,0.5328,14.64],[113.99,-113.99,0.7737,14.69],[140.83,-81.31,0.9593,15.01],[163.25,-43.74,1.1308,15.73]];
  var INK = '#35341F', BOX = '-318.8 -352 640 600', IMG = 'assets/img/punch/end/';
  var d = (function () {
    var s = '', n = V.length, i, a, b, f = function (x, y) { return x.toFixed(2) + ' ' + y.toFixed(2); };
    for (i = 0; i <= n; i++) {
      a = V[i % n]; b = V[(i + n - 1) % n];
      s += i ? 'C' + f(b[0] + b[3] * Math.cos(b[2]), b[1] + b[3] * Math.sin(b[2])) + ' ' + f(a[0] - a[3] * Math.cos(a[2]), a[1] - a[3] * Math.sin(a[2])) + ' ' + f(a[0], a[1]) : 'M' + f(a[0], a[1]);
    }
    return s;
  })();
  var stops = [['#E2F85A', 0], ['#D6F44C', .12], ['#BEE83E', .36], ['#A6D826', .56], ['#95C914', .76], ['#86BA02', 1]]
    .map(function (s) { return '<stop offset="' + s[1] + '" stop-color="' + s[0] + '"/>'; }).join('');
  function fade(id, c, a, b) {
    return '<radialGradient id="' + id + '"><stop offset="0" stop-color="' + c + '" stop-opacity="' + a + '"/>' + (b ? '<stop offset=".45" stop-color="' + c + '" stop-opacity="' + b + '"/>' : '') + '<stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient>';
  }
  function body(p) {
    return '<defs><radialGradient id="' + p + 'g" gradientUnits="userSpaceOnUse" cx="-70" cy="-110" r="330">' + stops + '</radialGradient>' +
      fade(p + 'd', '#6E9E00', .34) + fade(p + 'k', '#F4FF7A', .32) + fade(p + 'c', '#FFCA5E', .75, .5) +
      '<filter id="' + p + 'b" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter><clipPath id="' + p + 'q"><path d="' + d + '"/></clipPath></defs>' +
      '<path d="' + d + '" fill="url(#' + p + 'g)"/><g clip-path="url(#' + p + 'q)"><ellipse cx="-70" cy="-100" rx="130" ry="90" fill="url(#' + p + 'k)"/><ellipse cy="120" rx="200" ry="80" fill="url(#' + p + 'd)"/>' +
      '<path d="' + d + '" fill="none" stroke="#6E9F00" stroke-opacity=".32" stroke-width="34" filter="url(#' + p + 'b)" transform="translate(-6 -10)"/>' +
      '<path d="' + d + '" fill="none" stroke="#DEF860" stroke-opacity=".62" stroke-width="20" filter="url(#' + p + 'b)"/></g>';
  }
  function cheeks(p) { return '<ellipse cx="-97" cy="-12" rx="46" ry="33" fill="url(#' + p + 'c)"/><ellipse cx="95" cy="-6" rx="46" ry="33" fill="url(#' + p + 'c)"/>'; }
  var L = 'fill="none" stroke="' + INK + '" stroke-linecap="round" stroke-linejoin="round" stroke-width="';
  /* each face: [eyes, mouth] */
  var FACE = {
    calm: ['<path ' + L + '13.5" d="M-81-45C-75-40-72-37-59-37S-42-46-36-50"/><path ' + L + '13.5" d="M40-50C46-46 51-37 64-37S80-41 85-45"/>', '<path ' + L + '13.5" d="M-20-17C-15-13-10-7 2-7S19-12 24-16"/>'],
    alert: ['<circle cx="-53" cy="-54" r="9.5" fill="' + INK + '"/><circle cx="36" cy="-50" r="9.5" fill="' + INK + '"/>', '<path ' + L + '7.5" d="M-24-20L4-18"/>'],
    joy: ['<path ' + L + '13.5" d="M-80-38C-76-43-70-55-59-55S-42-43-38-38"/><path ' + L + '13.5" d="M43-38C47-43 53-55 64-55S80-43 85-38"/>', '<path d="M-19-19C-7-20 11-20 23-19C24-5 15 9 2 9S-20-5-19-19Z" fill="#3A3320"/><ellipse cx="3" cy="3" rx="10" ry="5" fill="#E5866A"/>'],
    sleep: ['<path ' + L + '12" d="M-80-36C-72-39-68-41-59-41S-46-39-38-36"/><path ' + L + '12" d="M43-36C51-39 55-41 64-41S77-39 85-36"/>', '<ellipse cx="3" cy="-6" rx="8" ry="7" fill="#3A3320"/>'],
    squish: ['<path ' + L + '13.5" d="M-74-56L-46-44L-74-32"/><path ' + L + '13.5" d="M79-56L51-44L79-32"/>', '<ellipse cx="2" cy="-9" rx="11.5" ry="12.5" fill="#3A3320"/>']
  };
  function hat(p) {
    return '<defs><linearGradient id="' + p + 'h"><stop offset="0" stop-color="#84E86A"/><stop offset=".5" stop-color="#66DD4B"/><stop offset="1" stop-color="#46B830"/></linearGradient></defs>' +
      '<g transform="translate(22 -152) rotate(16)"><path d="M-36 8L0-84L36 8Z" fill="url(#' + p + 'h)" stroke="url(#' + p + 'h)" stroke-width="6" stroke-linejoin="round"/>' +
      '<g fill="#fff" opacity=".9"><circle cx="-7" cy="-40" r="4.5"/><circle cx="10" cy="-22" r="4.5"/><circle cx="2" cy="-62" r="3.5"/><circle cx="-14" cy="-12" r="4"/></g><rect x="-39" y="3" width="78" height="10" rx="5" fill="#fff"/><circle cy="-88" r="11" fill="#F4F4F4"/></g>';
  }
  function svg(c, inner) { return '<svg xmlns="http://www.w3.org/2000/svg" class="' + c + '" viewBox="' + BOX + '" width="640" height="600">' + inner + '</svg>'; }
  /* a whole Punch in one drawing: what the blurred ones were made from */
  function still(face, withHat) { return svg('', body('s') + cheeks('s') + FACE[face].join('') + (withHat ? hat('s') : '')); }

  function scene() {
    var far = ['sleep', 'salary', 'bills', 'calm', 'food', 'phone', 'streaming', 'sip'].map(function (n, i) {
      return '<img class="pe-i pe-f' + (i + 1) + '" src="' + IMG + 'far-' + n + '.webp" alt="" decoding="async">';
    }).join('');
    var near = ['calm', 'joy', 'card'].map(function (n, i) {
      return '<img class="pe-i pe-n' + (i + 1) + '" src="' + IMG + 'near-' + n + '.webp" alt="" decoding="async">';
    }).join('');
    var faces = ['calm', 'alert', 'joy', 'squish'].map(function (n) { return '<g data-f="' + n + '"><g class="pe-eyes">' + FACE[n][0] + '</g>' + FACE[n][1] + '</g>'; }).join('');
    return '<div class="pe" aria-hidden="true"><div class="pe-glow"></div><div class="pe-l pe-far">' + far + '</div>' +
      '<div class="pe-l pe-mid"><div class="pe-p"><div class="pe-sh"></div><div class="pe-hop"><div class="pe-sq">' +
      svg('pe-body', body('pe')) + svg('pe-face', '<g class="pe-look">' + cheeks('pe') + faces + '</g>') + svg('pe-hat', hat('pe')) +
      '</div></div></div></div><div class="pe-bits"></div><div class="pe-l pe-near">' + near + '</div><div class="pe-grain"></div></div>';
  }

  function start(card) {
    if (card.querySelector('.pe')) return;
    card.insertAdjacentHTML('afterbegin', scene());
    var $ = function (q) { return card.querySelector(q); };
    var hop = $('.pe-hop'), sq = $('.pe-sq'), sh = $('.pe-sh'), look = $('.pe-look'), hatEl = $('.pe-hat'), bits = $('.pe-bits'), far = $('.pe-far'), mid = $('.pe-mid'), near = $('.pe-near'), punch = $('.pe-p');
    var groups = [].slice.call(card.querySelectorAll('[data-f]')), eyes = [].slice.call(card.querySelectorAll('.pe-eyes'));
    function face(n) { groups.forEach(function (g) { g.style.display = g.dataset.f === n ? '' : 'none'; }); }
    face('joy');
    /* motion off: the finished scene, standing still */
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    card.classList.add('pe-armed');
    hatEl.style.opacity = 0; face('alert');
    var seen = false, on = false, raf = 0, last = 0, clock = 0, act = null, busy = false;
    var tx = 0, ty = 0, px = 0, py = 0, sy = 0, lx = 0, ly = 0, glanceAt = 1.5, gx = 0, gy = 0, blinkAt = 1.8, moved = -9;
    var clamp = function (x, a, b) { return Math.min(b, Math.max(a, x)); };
    var ring = function (t, amp, hz, decay) { return t <= 0 ? 0 : amp * Math.exp(-decay * t) * Math.sin(2 * Math.PI * hz * t); };
    var ease = function (p) { p = clamp(p, 0, 1); return 1 - Math.pow(1 - p, 3); };
    var back = function (p) { p = clamp(p, 0, 1); var c = 1.9; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };

    function confetti() {
      var c = ['#62D15A', '#DDFB52', '#111111', '#FFFFFF', '#FFCA5E'], r = punch.getBoundingClientRect(), b = card.getBoundingClientRect();
      var x = r.left - b.left + r.width * .52, y = r.top - b.top + r.height * .24, k = clamp(r.width / 700, .5, 1.15);
      for (var i = 0; i < 46; i++) {
        var e = document.createElement('i'), a = -Math.PI / 2 + (Math.random() - .5) * 2.3, v = (230 + Math.random() * 330) * k, w = 7 + Math.random() * 8;
        var dx = Math.cos(a) * v, dy = Math.sin(a) * v, turn = (Math.random() - .5) * 900;
        e.style.cssText = 'left:' + x + 'px;top:' + y + 'px;width:' + w + 'px;height:' + (i % 3 ? w * .55 : w) + 'px;border-radius:' + (i % 3 ? 2 : 50) + (i % 3 ? 'px' : '%') + ';background:' + c[i % 5];
        bits.appendChild(e);
        /* up fast, then a slow fall */
        e.animate([
          { transform: 'translate(0,0) scale(.3)', opacity: 1, easing: 'cubic-bezier(.12,.7,.3,1)' },
          { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + turn + 'deg)', opacity: 1, offset: .38, easing: 'cubic-bezier(.45,.05,.75,.6)' },
          { transform: 'translate(' + dx * 1.18 + 'px,' + (dy + 420 * k) + 'px) rotate(' + turn * 2 + 'deg)', opacity: 0 }
        ], { duration: 1900 + Math.random() * 900, fill: 'both' }).onfinish = (function (n) { return function () { n.remove(); }; })(e);
      }
    }
    function words() { card.classList.add('pe-in'); }
    /* whatever happened to the frames, the scene ends up finished */
    function finish() {
      if (document.hidden || (act && !act.first)) return;   // hidden: the hop picks up again when the tab is back
      if (act && !act.land) confetti();
      act = null; busy = false; face('joy'); hatEl.style.opacity = 1;
      hatEl.style.transform = hop.style.transform = sq.style.transform = '';
    }
    function begin() { if (seen) return; seen = true; jump(true); setTimeout(words, 2600); setTimeout(finish, 4200); }
    /* one hop. `first` starts with only the top of the head showing. */
    function jump(first) { if (busy) return; busy = true; act = { t: 0, first: first, hat: hatEl.style.opacity === '0', pop: false, land: false, squish: false }; }

    function frame(now) {
      raf = requestAnimationFrame(frame);
      var gone = Math.max(0, (now - last) / 1000 || 0), dt = Math.min(gone, .05); last = now; clock += dt;
      var s = 1 + .014 * Math.sin(clock * 1.75), y = 0, rot = .7 * Math.sin(clock * .62);
      if (!seen) { y = 58; }
      if (act) {
        /* the hop keeps real time, so a slow page skips frames instead of stopping halfway */
        var t = (act.t += Math.min(gone, 1)), PEEK = act.first ? .95 : 0, CR = PEEK + .2, UP = CR + .3, DN = UP + .27, from = act.first ? 58 - 27 * back(act.t / .45) : 0, top = act.first ? -21 : -17;
        if (t < PEEK) { y = from; }
        else if (t < CR) { y = from; s -= .2 * ease((t - PEEK) / .2); }
        else if (t < UP) { var u = (t - CR) / .3; y = from + (top - from) * ease(u); s += .13 * Math.sin(Math.PI * clamp(u * 1.15, 0, 1)) - .2 * (1 - ease(u * 4)); }
        else if (t < DN) { var q = (t - UP) / .27; y = top * (1 - q * q); s += .07 * q; }
        else { s -= ring(t - DN, .27, 2.5, 4.6); }
        if (!act.pop && t >= CR) { act.pop = true; face('joy'); }
        if (act.hat && t >= CR + .16) {
          var h = back((t - CR - .16) / .42); hatEl.style.opacity = 1;
          hatEl.style.transform = 'translateY(' + (-6 * (1 - h)) + '%) scale(' + Math.max(h, .01) + ')';
        }
        if (!act.land && t >= DN) { act.land = true; confetti(); if (act.first) words(); }
        if (t > DN + 1.5) { act = null; busy = false; hatEl.style.transform = ''; }
      }
      var sx = Math.pow(s, -.62);
      hop.style.transform = 'translate3d(0,' + y.toFixed(3) + '%,0)';
      sq.style.transform = 'rotate(' + rot.toFixed(3) + 'deg) scale(' + sx.toFixed(4) + ',' + s.toFixed(4) + ')';
      var air = clamp(-y / 21, 0, 1), sunk = clamp(y / 30, 0, 1);
      sh.style.transform = 'scale(' + (sx * (1 - .32 * air)).toFixed(3) + ')'; sh.style.opacity = ((1 - .5 * air) * (1 - sunk)).toFixed(3);

      /* blinks, and where the eyes go when nobody is pointing */
      if (clock > blinkAt + .16) blinkAt = clock + 2.2 + Math.random() * 3.2;
      var bl = clamp(Math.abs(clock - blinkAt - .08) / .08, .1, 1);
      eyes.forEach(function (e) { e.style.transform = 'translateY(' + (-46 * (1 - bl)).toFixed(1) + 'px) scaleY(' + bl.toFixed(3) + ')'; });
      if (clock - moved > 3 && clock > glanceAt) { glanceAt = clock + 2 + Math.random() * 2.6; gx = (Math.random() - .6) * 1.5; gy = (Math.random() - .5) * .8; }
      var k = 1 - Math.exp(-dt * 5), wx = clock - moved < 3 ? lx : gx, wy = clock - moved < 3 ? ly : gy;
      px += (tx - px) * k; py += (ty - py) * k;
      frame.x = (frame.x || 0) + (wx - (frame.x || 0)) * k; frame.y = (frame.y || 0) + (wy - (frame.y || 0)) * k;
      look.style.transform = 'translate(' + (frame.x * 17).toFixed(2) + 'px,' + (frame.y * 11).toFixed(2) + 'px)';

      /* depth: far, middle and near slide by different amounts */
      var r = card.getBoundingClientRect(), target = clamp(r.top / innerHeight, -1, 1); sy += (target - sy) * (1 - Math.exp(-dt * 8));
      far.style.transform = 'translate3d(' + (px * -7).toFixed(2) + 'px,' + (py * -5 - sy * 16).toFixed(2) + 'px,0)';
      mid.style.transform = 'translate3d(' + (px * 5).toFixed(2) + 'px,0,0)';
      near.style.transform = 'translate3d(' + (px * 24).toFixed(2) + 'px,' + (py * 14 + sy * 24).toFixed(2) + 'px,0)';
    }
    function run(go) {
      go = go && !document.hidden;
      if (go === on) return; on = go; card.classList.toggle('pe-run', go);
      if (go) { last = performance.now(); raf = requestAnimationFrame(frame); } else cancelAnimationFrame(raf);
    }
    var inView = false, wait = 0;
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        inView = e.isIntersecting; run(inView);
        /* a low window may never show more than half of it: the bottom of the page counts too */
        var foot = scrollY > 0 && scrollY >= document.documentElement.scrollHeight - innerHeight - 2;
        if (inView && (e.intersectionRect.height > innerHeight * .55 || foot)) begin();
        /* stopping partway still gets the words; Punch waits to be seen */
        clearTimeout(wait); if (!seen && e.intersectionRatio >= .2) wait = setTimeout(words, 1200);
      });
    }, { threshold: [0, .2, .4, .5, .55, .6, .7, .8, .9, 1] }).observe(card);
    document.addEventListener('visibilitychange', function () { run(inView); });
    card.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var b = card.getBoundingClientRect(), p = punch.getBoundingClientRect(); moved = clock;
      tx = clamp((e.clientX - b.left) / b.width * 2 - 1, -1, 1); ty = clamp((e.clientY - b.top) / b.height * 2 - 1, -1, 1);
      lx = clamp((e.clientX - p.left - p.width / 2) / (innerWidth * .3), -1, 1); ly = clamp((e.clientY - p.top - p.height * .5) / (innerHeight * .4), -1, 1);
    });
    card.addEventListener('pointerleave', function () { tx = ty = 0; });
    punch.addEventListener('click', function () { if (seen) jump(false); });
  }

  window.PunchEnd = { still: still, parts: { body: body, cheeks: cheeks, FACE: FACE, svg: svg, BOX: BOX } };
  function find() { var c = document.querySelector('body[data-project="punch"] .endcard'); if (c) start(c); }
  new MutationObserver(find).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-project'] });
  find();
})();
