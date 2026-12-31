/* The Punch study as one story, on one ordinary scroll.
   Every chapter opens on a full screen scene that holds still while the
   reading rises over it like a sheet of paper. The scroll is the browser's own:
   nothing here moves the page, it only listens. Styles: site.css, "the scenes". */
(function () {
  'use strict';
  var IMG = 'assets/img/punch/', P = window.PunchEnd.parts, still = matchMedia('(prefers-reduced-motion: reduce)');
  var clamp = function (x, a, b) { return Math.min(b, Math.max(a, x)); };

  /* ---------------------------------------------------------------- markup */
  function punch(id, faces, extra) {
    return '<div class="ps-punch"><div class="ps-shadow"></div><div class="ps-hop"><div class="ps-breathe">' +
      P.svg('', P.body(id)) +
      P.svg('ps-face', '<g class="ps-look">' + P.cheeks(id) + faces.map(function (f, i) {
        return '<g data-f="' + f + '"' + (i ? ' style="display:none"' : '') + '><g class="ps-eyes">' + P.FACE[f][0] + '</g>' + P.FACE[f][1] + '</g>';
      }).join('') + '</g>') + '</div></div>' + (extra || '') + '</div>';
  }
  function icons(list) {
    return list.map(function (n, i) { return '<i class="ps-ic ps-ic' + (i + 1) + '" style="--d:' + (i + 1) % 3 + '"><img src="' + IMG + 'end/' + n + '.webp" alt="" loading="lazy" decoding="async"></i>'; }).join('');
  }
  function words(t) { return t.split(' ').map(function (w, i) { return '<span class="ps-w" style="--i:' + i + '">' + w + '</span>'; }).join(' '); }
  function scene(id, o) {
    return '<div class="ps ps--' + id + '" data-scene="' + id + '">' + (o.back || '') + '<div class="ps-art"' + (o.live ? '' : ' aria-hidden="true"') + '>' + o.art + '</div>' +
      '<div class="ps-words"><span class="ps-k">' + o.k + '</span><h2 class="ps-h">' + words(o.h) + '</h2>' + (o.p ? '<p class="ps-p">' + o.p + '</p>' : '') + (o.more || '') + '</div></div>';
  }
  function part(k) { return '<punch-part data-part="' + k + '"></punch-part>'; }
  function sheet(html) { return '<div class="ps-sheet">' + html + '</div>'; }

  var H = window.STUDY_HTML = window.STUDY_HTML || {};
  H['punch-ch-app'] = sheet(part('app') + part('try'));
  H['punch-ch-summary'] = scene('summary', {
    k: 'Punch', h: 'The 30 second summary.', live: true,
    /* the whole project in three lines. Punch takes them one at a time */
    more: '<ol class="ps-beats">' + [['The problem', 'The hard part is trust, not technology.'], ['The idea', 'Punch plans ahead, shows its work and waits for your yes.'], ['The result', 'A working app, made in five days.']].map(function (b, i) {
      return '<li style="--i:' + i + '"' + (i ? '' : ' class="is-now"') + '><button type="button"' + (i ? '' : ' aria-current="step"') + '><span>' + b[0] + '</span><b>' + b[1] + '</b><i></i></button></li>';
    }).join('') + '</ol>',
    back: '<div class="ps-tint ps-tint0"></div><div class="ps-tint ps-tint2"></div>',
    art: '<div class="ps-sun"></div>' + icons(['far-salary', 'far-bills', 'far-streaming', 'far-sip', 'far-food']) +
      punch('pa', ['alert', 'joy', 'calm'], '<div class="ps-tether"><div class="ps-ask"><p>AI can explain your money. Would you let it move it?</p><div class="ps-btns"><button type="button" data-say="no">Not yet</button><button type="button" data-say="yes">Maybe</button></div></div></div>')
  }) + sheet(part('summary') + part('tools'));
  H['punch-ch-research'] = scene('research', {
    k: 'Research', h: 'The pieces exist. Nobody has joined them.',
    p: 'India has the rails. What is missing is something that plans ahead and asks first.',
    back: '<div class="ps-haze" aria-hidden="true"></div><div class="ps-sky" aria-hidden="true"></div>',
    art: '<div class="ps-moon"></div>' + '<svg class="ps-hills" viewBox="0 0 1440 400" preserveAspectRatio="none"><path d="M0 150C180 60 330 70 520 140S860 210 1050 110S1330 40 1440 90V400H0Z"/><path d="M0 250C160 190 300 170 470 215S760 250 930 215S1260 130 1440 200V400H0Z"/><path d="M0 330C240 290 470 262 720 262S1200 290 1440 330V400H0Z"/></svg>' + icons(['far-bills', 'far-salary', 'far-sip', 'far-food']) + '<svg class="ps-net"></svg>' +
      '<i class="ps-beam"></i><i class="ps-beam"></i><i class="ps-beam"></i><i class="ps-beam"></i>' +
      punch('pb', ['sleep', 'alert', 'joy']) + '<div class="ps-zz"><i>z</i><i>z</i><i>z</i></div><div class="ps-bits">' +
      ['Account Aggregator', 'UPI AutoPay', 'Reserve Pay', 'AI assistants'].map(function (t, i) { return '<span style="--n:' + i + '"><u>' + t + '</u></span>'; }).join('') + '</div>' +
      '<div class="ps-note"><span>Salary landed. Plan is ready.</span></div>'
  }) + sheet(part('research'));
  H['punch-ch-journey'] = scene('journey', {
    k: 'Journey map', h: 'Every screen, every step.', p: 'Including the ones where things go wrong.',
    art: '<div class="ps-road"></div>'
  }) + sheet(part('journey'));
  H['punch-ch-figma'] = scene('figma', {
    k: 'Figma', h: 'Open the working file.', p: 'Every flow, every board and every idea I dropped, in one place.',
    art: '<div class="ps-dots"></div><div class="ps-sel">' + punch('pc', ['calm', 'joy']) + '<s></s><s></s><s></s><s></s><em>Punch</em></div>' +
      '<div class="ps-cur ps-cur1"><svg viewBox="0 0 20 20"><path d="M3 2l14 6.5-6.2 1.9L8.6 17z"/></svg><span>Ishaan</span></div>' +
      '<div class="ps-cur ps-cur2"><svg viewBox="0 0 20 20"><path d="M3 2l14 6.5-6.2 1.9L8.6 17z"/></svg><span>You</span></div>'
  }) + sheet(part('figma'));

  /* ------------------------------------------------------ the walk (journey)
     One road, drawn for a wide screen and for a tall one. */
  var ROADS = {
    wide: { box: [1440, 900], d: 'M-80 800C120 880 250 760 420 740S640 850 800 770S900 560 1050 590S1240 720 1330 560S1180 330 1290 210S1500 130 1540 80', size: 150, w: 118, end: .83,
      stops: [[.2, 'h1-home', 0], [.36, 'p1-learned', 0], [.52, 'p4-approve', 0], [.71, 'p6-done', -165]] },
    mid: { box: [768, 1024], d: 'M-60 960C90 1000 210 880 340 900S600 960 640 830S420 690 300 640S330 470 500 500S700 560 840 430', size: 120, w: 90, end: .86,
      stops: [[.19, 'h1-home', 0], [.62, 'p1-learned', -110], [.8, 'p4-approve', 30]] },
    tall: { box: [390, 844], d: 'M-40 790C60 830 130 740 190 750S330 800 330 690S120 660 90 570S260 500 320 520S430 440 440 400', size: 84, w: 68, end: .73,
      stops: [[.2, 'h1-home', 0], [.42, 'p1-learned', -62], [.62, 'p4-approve', 0], [.84, 'p6-done', 0]] }
  };
  function road(host) {
    var ar = innerWidth / innerHeight, key = ar < .62 ? 'tall' : ar < 1 ? 'mid' : 'wide', tight = key === 'wide' ? ar > 1.52 : key === 'tall' && innerHeight < 700;
    if (host.dataset.key === key + tight) return host.__road;
    /* a low window has no room for the screen that stands nearest the words */
    var r = ROADS[key]; if (tight) r = Object.assign({}, r, { w: r.w * .86, stops: r.stops.filter(function (x, i) { return i !== (key === 'wide' ? 0 : 2); }) });
    var w = r.w, h = w * 900 / 414;
    host.dataset.key = key + tight;
    /* the road is a drawing; the screens and Punch stand on it as things of their
       own, so a step moves Punch and nothing has to be drawn again */
    host.innerHTML = '<svg viewBox="0 0 ' + r.box.join(' ') + '" preserveAspectRatio="xMidYMax slice"><path class="ps-road0" d="' + r.d + '"/><path class="ps-road1 ps-road2" d="' + r.d + '" pathLength="1"/><path class="ps-road1" d="' + r.d + '" pathLength="1"/></svg>' +
      '<div class="ps-map" style="width:' + r.box[0] + 'px;height:' + r.box[1] + 'px"><div class="ps-shots"></div><div class="ps-walker"><svg style="left:' + -r.size / 2 + 'px;top:' + -r.size * .77 + 'px;width:' + r.size + 'px;height:' + r.size * 600 / 640 + 'px" viewBox="' + P.BOX + '" overflow="visible">' + P.body('pd') + P.cheeks('pd') + P.FACE.joy.join('') + '</svg></div></div>';
    var lines = [].slice.call(host.querySelectorAll('.ps-road1')), line = lines[1], walker = host.querySelector('.ps-walker'), g = host.querySelector('.ps-shots'), map = host.querySelector('.ps-map'), L = line.getTotalLength(), fw = 0, fh = 0;
    g.innerHTML = r.stops.map(function (s, i) {
      var p = line.getPointAtLength(L * s[0]);
      return '<div class="ps-shot" style="left:' + (p.x + s[2]).toFixed(1) + 'px;top:' + (p.y - (s[2] ? 0 : r.size * .32)).toFixed(1) + 'px;--r:' + (i % 2 ? 4 : -4) + 'deg"><img src="' + IMG + 'screens/' + s[1] + '.webp" alt="" style="left:' + (-w / 2 - 5) + 'px;top:' + (-h - 5) + 'px;width:' + w + 'px;height:' + h + 'px;border-radius:' + w * .17 + 'px"></div>';
    }).join('');
    var shots = [].slice.call(host.querySelectorAll('.ps-shot'));
    return host.__road = function (p) {
      if (fw !== innerWidth || fh !== innerHeight) {
        fw = innerWidth; fh = innerHeight; var W = host.clientWidth, H = host.clientHeight, k = Math.max(W / r.box[0], H / r.box[1]);
        map.style.transform = 'translate(' + ((W - r.box[0] * k) / 2).toFixed(2) + 'px,' + (H - r.box[1] * k).toFixed(2) + 'px) scale(' + k.toFixed(4) + ')';
      }
      var at = line.getPointAtLength(L * p * r.end), q = p * 10.8 + .2 * Math.sin(p * 21), u = q % 1, big = [1, .55, 1.45, .8, 1.2, .5, 1.6, .7][Math.floor(q) % 8], hop = p < 1 ? 4 * u * (1 - u) * r.size * .17 * big : 0;
      lines.forEach(function (l) { l.style.strokeDashoffset = 1 - p; });
      walker.style.transform = 'translate(' + at.x.toFixed(1) + 'px,' + (at.y - hop).toFixed(1) + 'px) rotate(' + (p < 1 ? (Math.floor(q) % 2 ? -1 : 1) * (1 - 2 * u) * 5 * big * Math.min(1, 6 * u * (1 - u)) : 0).toFixed(1) + 'deg)';
      shots.forEach(function (s, i) { s.classList.toggle('is-up', p * r.end >= r.stops[i][0] - .03 || p >= .97); });
    };
  }

  /* ----------------------------------------------------------------- the hero */
  function hero() {
    var h = document.querySelector('.fhero'), scrim = h && h.querySelector('.fhero__scrim'), v = h && h.querySelector('video');
    if (!scrim) return;
    scrim.innerHTML = (innerWidth < 760 ? [[7, 0, 44], [40, 42, 92]] : [[4, 0, 34], [16, 26, 62], [52, 52, 94]]).map(function (l) { return '<i style="--b:' + l[0] + 'px;top:' + l[1] + '%;--t:' + Math.round((l[2] - l[1]) / (100 - l[1]) * 100) + '%"></i>'; }).join('');
    if (!v) return;
    /* how light is the film behind each word of the caption, a few times a
       second: one small picture of the whole strip, then a look under each word */
    var cap = h.querySelector('.fhero__caption'), arrow = [].slice.call(document.querySelectorAll('.fhero__back')), seen = true;
    (function split(n) { [].slice.call(n.childNodes).forEach(function (k) {
      if (k.nodeType === 1 && k.tagName !== 'svg') return split(k);
      if (k.nodeType !== 3 || !k.textContent.trim()) return;
      var f = document.createDocumentFragment(); k.textContent.split(/(\s+)/).forEach(function (t) { if (!t.trim()) { f.append(t); return; } var e = document.createElement('span'); e.className = 'fw'; e.textContent = t; f.append(e); }); k.replaceWith(f);
    }); })(cap);
    /* how light the film is, ten times a second, was measured ahead of time into one
       small picture (…-light.webp): reading the film itself stops the whole page */
    var bits = [].slice.call(cap.querySelectorAll('.fw, svg')), map = null, name = '', gw, gh, n = 0;
    new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; }).observe(h);
    function load() {
      var src = v.currentSrc || v.src; if (!src || src === name) return; name = src; map = null;
      var i = new Image(), tall = /phone/.test(src); gw = tall ? 18 : 32; gh = tall ? 32 : 18;
      i.onload = function () { if (src !== name) return; var c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = i.width; c.height = i.height; x.drawImage(i, 0, 0); map = x.getImageData(0, 0, c.width, c.height); n = i.width / gw; };
      i.src = src.split('?')[0].replace(/\.mp4$/, '-light.webp');
    }
    function look(els, reach, t) {
      var b = v.getBoundingClientRect(), vw = v.videoWidth, vh = v.videoHeight, k = (getComputedStyle(v).objectFit === 'contain' ? Math.min : Math.max)(b.width / vw, b.height / vh), ox = b.left + (b.width - vw * k) / 2, oy = b.top + (b.height - vh * k) / 2;
      var f = Math.min(Math.round(t * 10), 206), fx = f % n * gw, fy = Math.floor(f / n) * gh;
      els.map(function (el) {
        var r = el.getBoundingClientRect(), X = function (a) { return (a - ox) / k / vw * gw; }, Y = function (a) { return (a - oy) / k / vh * gh; };
        var i0 = clamp(Math.floor(X(r.left - reach)), 0, gw - 1), i1 = clamp(Math.ceil(X(r.right + reach)), i0 + 1, gw), j0 = clamp(Math.floor(Y(r.top - reach)), 0, gh - 1), j1 = clamp(Math.ceil(Y(r.bottom + reach)), j0 + 1, gh), m = 0, i, j;
        for (j = j0; j < j1; j++) for (i = i0; i < i1; i++) m += map.data[((fy + j) * map.width + fx + i) * 4];
        return Math.pow(m / ((j1 - j0) * (i1 - i0)) / 255, 2.2);
      }).forEach(function (l, i) { var lit = els[i].classList.contains('is-lit'); if (lit ? l > .2 : l < .16) els[i].classList.toggle('is-lit', !lit); });
    }
    function read(t) {
      load(); if (!map || !seen || document.hidden || v.readyState < 2) return;
      look(bits, 48, t); if (arrow[0]) look(arrow, 4, t);
    }
    /* on the film's own frames where the browser offers them, so the words turn
       with the cut and not after it */
    var last = 0;
    if (v.requestVideoFrameCallback) (function next(t, m) { if (m && t - last > 110) { last = t; read(m.mediaTime); } v.requestVideoFrameCallback(next); })(0);
    else setInterval(function () { read(v.currentTime); }, 150);
  }

  /* ----------------------------------------------------------------- start */
  function init(col) {
    var root = document.documentElement, body = document.body, rail = document.getElementById('rail');
    var secs = [].slice.call(col.querySelectorAll(':scope > .sec')), scenes = [].slice.call(col.querySelectorAll('.ps'));
    var inks = [].slice.call(rail.querySelectorAll('.rail__back, .rail__link'));
    secs.forEach(function (s, i) { s.style.zIndex = secs.length - i; });

    /* the column's place in the window, so scenes and sheets can reach both edges */
    function measure() {
      var r = col.getBoundingClientRect(), w = root.clientWidth;
      col.style.setProperty('--bl', r.left + 'px'); col.style.setProperty('--bw', w + 'px'); col.style.setProperty('--br', Math.max(0, w - r.right) + 'px');
    }
    hero();
    measure(); new ResizeObserver(function () { measure(); ask(); }).observe(root);

    var list = scenes.map(function (el) {
      var s = { el: el, box: el.parentNode, sheet: el.parentNode.querySelector('.ps-sheet'), id: el.dataset.scene, on: false, seen: false, timers: [] };
      s.face = function (n) { [].forEach.call(el.querySelectorAll('[data-f]'), function (g) { g.style.display = g.dataset.f === n ? '' : 'none'; }); };
      s.hop = function () { var h = el.querySelector('.ps-hop'); if (h && !still.matches) h.animate([
        { transform: 'none', easing: 'ease-out' }, { transform: 'translateY(2%) scale(1.07,.88)', offset: .2, easing: 'cubic-bezier(.2,.7,.4,1)' }, { transform: 'translateY(-15%) scale(.96,1.07)', offset: .5, easing: 'cubic-bezier(.6,0,.9,.5)' },
        { transform: 'translateY(0) scale(1.08,.88)', offset: .74, easing: 'ease-out' }, { transform: 'scale(.98,1.03)', offset: .88 }, { transform: 'none' }], { duration: 900 }); };
      return s;
    });
    /* a blink now and then, instead of an animation that never rests */
    if (!still.matches) setInterval(function () {
      if (!document.hidden) list.forEach(function (s) { if (s.on) [].forEach.call(s.el.querySelectorAll('.ps-eyes'), function (e) { if (e.parentNode.style.display !== 'none') e.animate([{ transform: 'none' }, { transform: 'scaleY(.1)' }, { transform: 'none' }], 170); }); });
    }, 2900);
    var later = function (s, ms, fn) { s.timers.push(setTimeout(fn, ms)); };

    /* summary: the bubble rides on Punch. It hangs from a spring, so it sways,
       lags and settles, and a hop knocks it into the air */
    function tether(s) {
      var t = s.el.querySelector('.ps-tether'), hop = s.el.querySelector('.ps-hop'), x = 0, y = 0, a = 0, FLAT = { f: 0, d: 1 }, vx = 0, vy = 0, va = 0, head = 0, last = 0, on = false;
      s.kick = function (kx, ky, ka) { if (still.matches) return; vx += kx; vy += ky; va += ka; };
      function frame(now) {
        if (!s.on || document.hidden) { on = false; return; }
        var dt = clamp((now - last) / 1000, .001, .034), m = hop.getAnimations().length ? new DOMMatrix(getComputedStyle(hop).transform) : FLAT, was = head, mx = +s.el.style.getPropertyValue('--mx') || 0; last = now;
        head = m.f + (m === FLAT ? 0 : (1 - m.d) * .6 * hop.offsetHeight);
        var ty = head * .5 - (s.lift || 0) + Math.sin(now / 900) * 4 - 4, tx = mx * 12 + Math.sin(now / 1400) * 5, ta = mx * 3 + Math.sin(now / 1700) * 1.2;
        for (var k = 0; k < 2; k++) { var h = dt / 2;
          vx += ((tx - x) * 120 - vx * 9) * h; vy += ((ty - y) * 130 - vy * 8) * h; va += ((ta - a) * 110 - va * 7) * h; x += vx * h; y += vy * h; a += va * h; }
        /* never through the head: it gets hit, and flies */
        if (y > head + 4) { y = head + 4; vy = Math.min(vy, (head - was) / dt * 1.15); if (vy < -260) va += (mx >= 0 ? 1 : -1) * 26; }
        t.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + clamp(a, -16, 16).toFixed(2) + 'deg)';
        requestAnimationFrame(frame);
      }
      s.wake = function () { if (on || still.matches) return; on = true; last = performance.now(); requestAnimationFrame(frame); };
      document.addEventListener('visibilitychange', function () { if (!document.hidden && s.on) s.wake(); });
      s.wake();
    }
    var ASKS = [
      ['Salary is in. Move ₹12,000 to savings?', 'Done. Rent is still covered.', 'Okay. Nothing moved.'],
      ['SIP is ₹449 short on the 5th. Top it up?', 'Topped up. It will go through.', 'Okay. I’ll remind you later.'],
      ['Uber charged ₹214 twice. Get it back?', 'On it. Refund requested.', 'Okay. Leaving it as it is.'],
      ['Netflix goes up to ₹649. Stop it?', 'Stopped before the charge.', 'Okay. It stays.']
    ];
    /* what Punch says to each line of the summary */
    var BEATS = [
      { face: 'alert', say: function () { return ['AI can explain your money. Would you let it move it?', 'Then I should always ask first.', 'Fair. So I ask first, every time.', 'Not yet', 'Maybe']; } },
      { face: 'alert', say: function (n) { return ASKS[n % ASKS.length].concat('Not now', 'Yes'); }, pays: true },
      { face: 'joy', say: function () { return ['I’m a real app now. Want a go?', '', 'Okay. I’m just above, any time.', 'Later', 'Try the app']; }, go: 'try' }
    ], POKES = ['Hey! Still need your yes.', 'That tickles. Yes or no?', 'I don’t move money by myself.'];
    function talk(s) {
      var box = s.el.querySelector('.ps-ask'), line = box.querySelector('p'), who = s.el.querySelector('.ps-punch'), poke = 0, busy = false, back = 0, touched = 0;
      tether(s); s.el.dataset.beat = 0; s.el.querySelector('.ps-breathe').insertAdjacentHTML('beforeend', P.svg('ps-hat', P.hat('ph')));
      var move = function (el, f, o) { return still.matches ? null : el.animate(f, o); };
      /* new words: the bubble stretches to them */
      function say(text, cls) {
        var w = box.offsetWidth, h = box.offsetHeight; box.classList.toggle('is-done', cls === 'done'); line.textContent = text;
        var w2 = box.offsetWidth, h2 = box.offsetHeight;
        move(box, [{ width: w + 'px', height: h + 'px' }, { width: w2 + 'px', height: h2 + 'px' }], { duration: 420, easing: 'cubic-bezier(.3, 1.45, .5, 1)' });
        move(line, [{ opacity: 0, transform: 'translateY(.5em)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'ease-out' });
      }
      function pay(btn) {
        if (still.matches) return;
        var p = who.getBoundingClientRect(), b = btn.getBoundingClientRect(), x0 = b.left + b.width / 2 - p.left, y0 = b.top + b.height / 2 - p.top, x1 = p.width * .5, y1 = p.height * .56;
        for (var i = 0; i < 9; i++) (function (i) {
          var c = document.createElement('i'); c.className = 'ps-coin'; c.textContent = '₹'; c.setAttribute('aria-hidden', 'true'); who.append(c);
          var sx = (i - 4) * p.width * .075, up = -p.height * (.1 + (i * 7 % 5) * .03);
          /* up and over in one curve, each on its own */
          for (var f = [], cx = x0 + sx * 2.6, cy = y0 + up * 2.4, n = 0; n <= 18; n++) {
            var q = n / 18, t = q < .5 ? .5 - Math.pow(1 - 2 * q, 1.7) / 2 : .5 + Math.pow(2 * q - 1, 1.7) / 2, m = 1 - t;
            f.push({ transform: 'translate(' + (m * m * x0 + 2 * m * t * cx + t * t * x1).toFixed(1) + 'px,' + (m * m * y0 + 2 * m * t * cy + t * t * y1).toFixed(1) + 'px) scale(' + (.32 + .72 * Math.sin(Math.PI * Math.min(1, t * 1.02))).toFixed(3) + ') rotate(' + ((i - 4) * 16 * t).toFixed(1) + 'deg)' });
          }
          c.animate(f, { duration: 900, delay: i * 38, fill: 'both' }).onfinish = function () { c.remove(); };
        })(i);
      }
      var rows = [].slice.call(s.el.querySelectorAll('.ps-beats li')), list = rows[0].parentNode, k = 0, asked = 0, now = BEATS[0].say(0), btns = box.querySelectorAll('button'), turn = 0;
      function hold(on) { list.classList.toggle('is-held', on); }
      /* one line of the summary, and Punch's side of it */
      function beat(to) {
        clearTimeout(turn); clearTimeout(back); busy = false; k = to; now = BEATS[k].say(BEATS[k].pays ? asked++ : 0);
        rows.forEach(function (r, i) { r.classList.toggle('is-now', i === k); r.classList.toggle('is-past', i < k); if (i === k) r.firstChild.setAttribute('aria-current', 'step'); else r.firstChild.removeAttribute('aria-current'); });
        s.el.dataset.beat = k; s.lift = k === 2 ? s.el.querySelector('.ps-hop').offsetHeight * .135 : 0; /* room for the hat */
        if (still.matches) s.el.querySelector('.ps-tether').style.transform = 'translateY(' + -s.lift + 'px)';
        [].forEach.call(s.el.querySelectorAll('.ps-ic'), function (c, i) { move(c, [{ translate: '0 0', rotate: '0deg' }, { translate: '0 ' + (k === 2 ? -2.4 : -1.1) + 'rem', rotate: (i % 2 ? 11 : -11) + 'deg' }, { translate: '0 0', rotate: '0deg' }], { duration: 850, delay: i * 55, easing: 'cubic-bezier(.3, .7, .3, 1)' }); });
        hold(false); s.face(BEATS[k].face); if (BEATS[k].face === 'joy') s.hop();
        var out = move(box, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-1.2rem) scale(1.05)', opacity: 0 }], { duration: 160, easing: 'ease-in' });
        var show = function () { box.classList.remove('is-done'); line.textContent = now[0]; btns[0].textContent = now[3]; btns[1].textContent = now[4]; move(box, [{ transform: 'translateY(1.8rem) scale(.4)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.2, 1.5, .4, 1)' }); };
        if (out) out.onfinish = show; else show();
      }
      /* the line under each part fills while Punch is on it; full means the next one */
      list.addEventListener('animationend', function (e) { if (e.animationName === 'psBeat') beat((k + 1) % 3); });
      rows.forEach(function (r, i) { r.firstChild.addEventListener('click', function () { touched = performance.now(); beat(i); }); });
      box.addEventListener('click', function (e) {
        e.stopPropagation();
        var b = e.target.closest('button'); if (!b || busy) return;
        touched = performance.now(); clearTimeout(back);
        var yes = b.dataset.say === 'yes', B = BEATS[k];
        if (yes && B.go) { window.PunchPages.open(B.go, { push: true }); return; }
        busy = true; hold(true);
        if (yes && B.pays) {
          pay(b); say(now[1], 'done'); s.kick(0, -160, 0);
          setTimeout(function () { s.face('joy'); s.hop(); move(s.el.querySelector('.ps-sun'), [{ transform: 'none' }, { transform: 'scale(1.22)' }, { transform: 'none' }], { duration: 1100, easing: 'ease-out' });
            [].forEach.call(s.el.querySelectorAll('.ps-ic'), function (c, i) { move(c, [{ translate: '0 0', rotate: '0deg' }, { translate: '0 -2.6rem', rotate: (i % 2 ? 16 : -16) + 'deg' }, { translate: '0 0', rotate: '0deg' }], { duration: 800, delay: i * 50, easing: 'cubic-bezier(.3, .7, .3, 1)' }); }); }, still.matches ? 0 : 860);
        } else if (yes) { say(now[1], 'done'); s.face('joy'); s.hop(); }
        else { say(now[2], 'done'); s.face('calm'); s.kick(-240, 0, -70); setTimeout(function () { s.kick(300, 0, 80); }, 150); }
        turn = setTimeout(function () { beat((k + 1) % 3); }, yes && B.pays ? 3600 : 2600);
      });
      /* tapping Punch itself */
      s.poke = function () {
        touched = performance.now(); if (busy) return;
        say(POKES[poke++ % POKES.length]); clearTimeout(back); back = setTimeout(function () { if (!busy) say(now[0]); }, 2400);
      };
      later(s, still.matches ? 0 : 260, function () { box.classList.add('is-up'); s.kick(0, -120, 0); });
      /* left alone, it asks again with a nudge */
      setInterval(function () { if (s.on && !busy && !document.hidden && performance.now() - touched > 5000) { s.kick(90, -150, 40); } }, 5200);
    }
    /* research: a line from every piece into Punch, measured off the page */
    function net(s) {
      var g = s.el.querySelector('.ps-net'), q = s.el.querySelector('.ps-punch'), w = s.el.clientWidth, h = s.el.clientHeight, cx = w / 2, cy = q.offsetTop + q.offsetHeight * .56;
      g.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
      g.innerHTML = [].map.call(s.el.querySelectorAll('.ps-bits span'), function (e, i) {
        var x = e.offsetLeft, y = e.offsetTop;
        return '<path class="ps-wire" style="--n:' + i + '" pathLength="1" d="M' + x + ' ' + y + 'C' + (x + (cx - x) * .55) + ' ' + y + ' ' + (cx - (cx - x) * .3) + ' ' + cy + ' ' + cx + ' ' + cy + '"/>';
      }).join('');
      /* the light is a small thing that travels: its way along each wire is worked out here, once */
      s.ways = [].map.call(g.children, function (p) {
        var L = p.getTotalLength(), f = [];
        for (var i = 0; i <= 14; i++) {
          var q = i / 14, a = p.getPointAtLength(L * q), b = p.getPointAtLength(Math.min(L, L * q + 2)), c = p.getPointAtLength(Math.max(0, L * q - 2));
          f.push({ transform: 'translate(' + a.x.toFixed(1) + 'px,' + a.y.toFixed(1) + 'px) rotate(' + (Math.atan2(b.y - c.y, b.x - c.x) * 57.296).toFixed(1) + 'deg)', opacity: i === 0 || i === 14 ? 0 : 1 });
        }
        return f;
      });
    }
    /* research: the sky. The stars are painted once, on two sheets, and one of
       them brightens and dims. The bright ones, the fireflies and the falling
       star are small things that only ever move or fade, so the graphics chip does
       the work and scrolling has the page to itself */
    function sky(s) {
      var box = s.el.querySelector('.ps-sky'), w = 0, h = 0, R = Math.random, TINT = ['255,255,255', '223,255,196', '200,232,255', '255,240,200'], timer = 0;
      s.size = function () {
        var W = s.el.clientWidth, H = s.el.clientHeight; if (W === w && Math.abs(H - h) < 90) return;
        w = W; h = H; box.textContent = '';
        var k = Math.min(1.25, devicePixelRatio || 1), n = clamp(Math.round(w * h / 3400), 130, 420), slim = w < 740, big = '';
        var ink = [0, 1].map(function (i) { var c = document.createElement('canvas'); c.width = w * k; c.height = h * k; c.className = 'ps-st' + i; box.append(c); var x = c.getContext('2d'); x.scale(k, k); return x; });
        for (var i = 0; i < n; i++) {
          /* a third of them gather in a band across the sky */
          var u = R(), y = i % 3 === 0 ? (.62 - u * .5 + (R() + R() - 1) * .16) * h : Math.pow(R(), 1.25) * h * .86, X = u * w, c = TINT[i % 9 < 5 ? 0 : i % 9 < 7 ? 1 : i % 9 - 5];
          /* the words stay the brightest thing in the sky */
          var dx = (u - .5) / (slim ? .5 : .22), dy = (y / h - .2) / (slim ? .17 : .15), near = dx * dx + dy * dy < 1;
          if (i % 17 === 0 && !near) { big += '<i class="ps-big" style="left:' + X.toFixed(0) + 'px;top:' + y.toFixed(0) + 'px;--c:' + c + ';--z:' + (.7 + R() * .6).toFixed(2) + ';animation-duration:' + (2.2 + R() * 3).toFixed(2) + 's;animation-delay:-' + (R() * 5).toFixed(2) + 's"></i>'; continue; }
          var x = ink[i % 5 < 2 ? 1 : 0]; x.fillStyle = 'rgba(' + c + ',' + ((.4 + R() * .6) * (near ? .3 : .9)).toFixed(3) + ')'; x.beginPath(); x.arc(X, y, near ? .7 : .45 + R() * .75, 0, 6.3); x.fill();
        }
        for (i = 0; i < (slim ? 7 : 14); i++) big += '<i class="ps-fly" style="left:' + (R() * 100).toFixed(1) + '%;top:' + (58 + R() * 36).toFixed(1) + '%;--z:' + (.6 + R() * .9).toFixed(2) + ';animation-duration:' + (5 + R() * 6).toFixed(1) + 's;animation-delay:-' + (R() * 9).toFixed(1) + 's"></i>';
        box.insertAdjacentHTML('beforeend', big + '<i class="ps-fall"></i>');
      };
      function fall() {
        clearTimeout(timer); if (!s.on || still.matches) return;
        timer = setTimeout(function () {
          var f = box.querySelector('.ps-fall'), side = R() < .5, m = Math.min(420, w * .5), x = w * (side ? .04 + R() * .2 : .72 + R() * .18), y = h * (.05 + R() * .22), d = side ? 1 : -1;
          var at = function (q) { return 'translate(' + (x + d * m * q).toFixed(0) + 'px,' + (y + m * .42 * q).toFixed(0) + 'px) rotate(' + (side ? 22.8 : 157.2) + 'deg)'; };
          if (!document.hidden) f.animate([{ transform: at(0), opacity: 0 }, { transform: at(.6), opacity: 1, offset: .4 }, { transform: at(1), opacity: 0 }], { duration: 950, easing: 'ease-out' });
          fall();
        }, 2400 + R() * 3800);
      }
      s.wake = fall;
      s.size();
    }
    /* and what being joined is for: light runs in, Punch turns it into a line of help */
    var NOTES = ['Salary landed. Plan is ready.', 'SIP is short by ₹449. Top up?', 'Uber charged twice. Get it back?', 'Netflix goes up next month. Keep it?'];
    function beat(s) {
      var note = s.el.querySelector('.ps-note'), line = note.firstChild, i = -1, n = 0, D = 620;
      function pulse() {
        if (!s.on || document.hidden) return;
        [].forEach.call(s.el.querySelectorAll('.ps-beam'), function (b, k) { b.animate(s.ways[k], { duration: D, delay: k * 60, easing: 'cubic-bezier(.45, 0, .65, 1)' }); });
        setTimeout(function () {
          var p = s.el.querySelector('.ps-hop'); p.animate([{ transform: 'none' }, { transform: 'scale(1.05, .94)', offset: .3 }, { transform: 'scale(.98, 1.03)', offset: .65 }, { transform: 'none' }], { duration: 560, easing: 'ease-out' });
          /* a new line on every second pulse, so there is time to read it */
          if (n++ % 2) return;
          i = (i + 1) % NOTES.length; line.textContent = NOTES[i]; note.classList.add('is-up');
          note.animate([{ transform: 'translateY(1.6rem) scale(.7)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 480, easing: 'cubic-bezier(.2, 1.5, .4, 1)' });
        }, D + 80);
      }
      pulse(); setInterval(pulse, 1700);
    }

    /* what each scene does once, as you arrive */
    var ARRIVE = {
      summary: function (s) { talk(s); },
      research: function (s) {
        later(s, 60, function () { s.el.classList.add('is-joined'); });
        later(s, 450, function () { s.face('alert'); });
        later(s, 750, function () { beat(s); });
        later(s, 1300, function () { s.face('joy'); });
      },
      journey: function (s) {
        var t0 = performance.now(), D = 2100, host = s.el.querySelector('.ps-road');
        var f = function (now) {
          var p = clamp((now - t0) / D, 0, 1), e = 1 - Math.pow(1 - p, 1.8);
          s.p = e; road(host)(e); if (p < 1) requestAnimationFrame(f);
        };
        requestAnimationFrame(f);
        later(s, D + 900, function () { s.p = 1; road(host)(1); });
      },
      figma: function (s) { later(s, 650, function () { s.face('joy'); s.hop(); }); }
    };
    function finish(s) {
      s.el.classList.add('is-in', 'is-joined');
      if (s.id === 'research') { s.face('joy'); s.el.querySelector('.ps-note').classList.add('is-up'); }
      if (s.id === 'journey') { s.p = 1; road(s.el.querySelector('.ps-road'))(1); }
    }
    list.forEach(function (s) {
      if (s.id === 'research') { net(s); sky(s); }
      if (s.id === 'journey') { s.p = 0; road(s.el.querySelector('.ps-road'))(0); }
      if (still.matches) { finish(s); if (s.id === 'summary') { ARRIVE.summary(s); } return; }
      s.el.classList.add('is-armed');
    });
    function eyesTo(s, x, y) { var l = s.look || (s.look = s.el.querySelector('.ps-look')); l.style.transform = 'translate(' + x * 16 + 'px,' + y * 11 + 'px)'; }
    var hover = matchMedia('(hover: hover)').matches;
    list.forEach(function (s) {
      var p = s.el.querySelector('.ps-punch');
      if (p) p.addEventListener('click', function () { s.hop(); if (s.poke) s.poke(); });
      if (!hover || still.matches) return;
      var you = s.el.querySelector('.ps-cur2');
      s.el.addEventListener('pointermove', function (e) {
        var b = s.el.getBoundingClientRect();
        s.el.style.setProperty('--mx', ((e.clientX - b.left) / b.width * 2 - 1).toFixed(3)); s.el.style.setProperty('--my', ((e.clientY - b.top) / b.height * 2 - 1).toFixed(3));
        if (p) { var r = p.getBoundingClientRect();
          eyesTo(s, clamp((e.clientX - r.left - r.width / 2) / (innerWidth * .3), -1, 1).toFixed(3), clamp((e.clientY - r.top - r.height / 2) / (innerHeight * .4), -1, 1).toFixed(3)); }
        if (you) { you.classList.add('is-live'); you.style.transform = 'translate(' + (e.clientX - b.left + 14) + 'px,' + (e.clientY - b.top + 14) + 'px)'; }
      });
      
    });

    /* ---- the one scroll listener: reads first, then writes ---- */
    var raf = 0, dark = [col.querySelector('#overview'), col.querySelector('#research')];
    function draw() {
      raf = 0;
      var vh = innerHeight, tops = list.map(function (s) { return s.box.getBoundingClientRect().top; }), ends = list.map(function (s) { return s.sheet.getBoundingClientRect(); }), lids = ends.map(function (r) { return r.top; });
      var bands = dark.map(function (d) { return [d.getBoundingClientRect().top + 20, d.querySelector('.ps-sheet').getBoundingClientRect().top]; });
      if (list[0].el.dataset.ink === 'dark') bands.push([tops[0] + 20, lids[0]]);
      var mids = inks.map(function (a) { var r = a.getBoundingClientRect(); return r.top + r.height / 2; }), rr = rail.getBoundingClientRect();
      var app = col.querySelector('[data-part="app"]'), phones = app && app.shadowRoot && app.shadowRoot.querySelector('.phones'), row = phones && rr.height > 90 && rr.width < 400 ? phones.getBoundingClientRect() : null;
      var over = function (y) { return bands.some(function (b) { return y >= b[0] && y <= b[1]; }); };
      list.forEach(function (s, i) {
        var t = tops[i], on = t < vh && lids[i] > 0;
        if (on !== s.on) { s.on = on; s.el.classList.toggle('is-on', on); if (on && s.wake) s.wake(); }
        if (!on && !(t <= 0 && !s.seen)) return;
        /* a scene never reaches its sheet's bottom corners: what shows there is
           the next section. Its foot is cut while the sheet still covers it */
        var foot = Math.max(0, Math.min(vh, ends[i].bottom) - ends[i].bottom + 160); foot = ends[i].top < vh - foot ? foot : 0;
        if (foot !== s.foot) { s.foot = foot; s.el.style.clipPath = foot ? 'inset(0 0 ' + foot + 'px 0)' : ''; }
        s.el.style.setProperty('--e', clamp(1 - t / vh, 0, 1).toFixed(4)); s.el.style.setProperty('--c', clamp(1 - lids[i] / vh, 0, 1).toFixed(4)); s.el.style.setProperty('--u', clamp(vh - lids[i], 0, vh).toFixed(1) + 'px');
        if (!s.seen && t < vh * .95) { s.seen = true; if (!still.matches) { s.el.classList.add('is-in'); ARRIVE[s.id](s); } }
      });
      inks.forEach(function (a, i) { a.dataset.over = over(mids[i]) ? 'dark' : 'light'; a.dataset.hid = row && mids[i] > row.top - 2 && mids[i] < row.bottom - 62 ? '1' : '0'; });
      rail.dataset.over = over(rr.top + rr.height / 2) ? 'dark' : 'light';
    }
    function ask() { if (!raf) raf = requestAnimationFrame(draw); }
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', function () { list.forEach(function (s) { if (s.id === 'research') { net(s); s.size(); } if (s.id === 'journey') road(s.el.querySelector('.ps-road'))(s.p); }); ask(); });
    ask();

    /* ---- links by name, old ones included ---- */
    var ALIAS = { 'the-app': 'app', app: 'app', try: 'try', tools: 'tools' };
    function spot(id) {
      if (id === 'flows') { var a = col.querySelector('[data-part="app"]'); return a.shadowRoot && a.shadowRoot.getElementById('flows') || a; }
      return ALIAS[id] ? col.querySelector('[data-part="' + ALIAS[id] + '"]') : secs.filter(function (s) { return s.id === id; })[0];
    }
    function open(id, o) {
      var t = spot(id); if (!t) return false; o = o || {};
      var gap = !t.classList.contains('sec') ? 64 : t === secs[0] ? 0 : -46, aim = function () { return Math.max(0, t.getBoundingClientRect().top + scrollY - gap); };
      if (o.push) { try { history.pushState(null, '', '#' + id); } catch (e) { /* file:// */ } }
      if (o.now || still.matches) { scrollTo({ top: aim(), behavior: 'instant' }); return true; }
      scrollTo({ top: aim(), behavior: 'smooth' });
      return true;
    }
    window.PunchPages = { open: open };
    addEventListener('popstate', function () { var id = location.hash.slice(1); if (id) open(id, { now: true }); });

    /* arriving at a name: hold it in place while the page above is still filling in */
    var id = location.hash.slice(1), nav = performance.getEntriesByType('navigation')[0];
    if (id && spot(id) && !(nav && nav.type !== 'navigate')) {
      var stop = false, t1 = performance.now(), hands = ['wheel', 'touchstart', 'keydown', 'pointerdown'], quit = function () { stop = true; hands.forEach(function (n) { removeEventListener(n, quit, true); }); };
      hands.forEach(function (n) { addEventListener(n, quit, { capture: true, passive: true }); });
      (function hold() { if (stop) return; open(id, { now: true }); if (performance.now() - t1 < 2500) setTimeout(hold, 120); else quit(); })();
    }
    body.classList.add('ps-ready');
  }

  var mo = new MutationObserver(find);
  function find() {
    var c = document.querySelector('body[data-project="punch"] .proj__col');
    if (!c || !c.querySelector('.ps--figma') || !document.querySelector('#rail .rail__link')) return;
    mo.disconnect(); init(c);
  }
  mo.observe(document.documentElement, { childList: true, subtree: true }); find();
})();
