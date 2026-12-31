/* The Punch study as one story, on one ordinary scroll.
   Every chapter opens on a full screen scene that holds still while the
   reading rises over it like a sheet of paper. The scroll is the browser's own:
   nothing here moves the page, it only listens. Styles: site.css, "the scenes". */
(function () {
  'use strict';
  var IMG = 'assets/img/punch/', P = window.PunchEnd.parts, still = matchMedia('(prefers-reduced-motion: reduce)');
  var clamp = function (x, a, b) { return Math.min(b, Math.max(a, x)); };

  /* ---------------------------------------------------------------- markup */
  function punch(id, faces) {
    return '<div class="ps-punch"><div class="ps-shadow"></div><div class="ps-hop"><div class="ps-breathe">' +
      P.svg('', P.body(id)) +
      P.svg('ps-face', '<g class="ps-look">' + P.cheeks(id) + faces.map(function (f, i) {
        return '<g data-f="' + f + '"' + (i ? ' style="display:none"' : '') + '><g class="ps-eyes">' + P.FACE[f][0] + '</g>' + P.FACE[f][1] + '</g>';
      }).join('') + '</g>') + '</div></div></div>';
  }
  function icons(list) {
    return list.map(function (n, i) { return '<i class="ps-ic ps-ic' + (i + 1) + '" style="--d:' + (i + 1) % 3 + '"><img src="' + IMG + 'end/' + n + '.webp" alt="" loading="lazy" decoding="async"></i>'; }).join('');
  }
  function words(t) { return t.split(' ').map(function (w, i) { return '<span class="ps-w" style="--i:' + i + '">' + w + '</span>'; }).join(' '); }
  function scene(id, o) {
    return '<div class="ps ps--' + id + '" data-scene="' + id + '"><div class="ps-art"' + (o.live ? '' : ' aria-hidden="true"') + '>' + o.art + '</div>' +
      '<div class="ps-words"><span class="ps-k">' + o.k + '</span><h2 class="ps-h">' + words(o.h) + '</h2><p class="ps-p">' + o.p + '</p></div></div>';
  }
  function part(k) { return '<punch-part data-part="' + k + '"></punch-part>'; }
  function sheet(html) { return '<div class="ps-sheet">' + html + '</div>'; }

  var H = window.STUDY_HTML = window.STUDY_HTML || {};
  H['punch-ch-app'] = sheet(part('app') + part('try'));
  H['punch-ch-summary'] = scene('summary', {
    k: 'Summary', h: 'The hard part is trust, not technology.', live: true,
    p: 'AI already explains money in India. Nobody plans ahead for you, then acts with your approval.',
    art: '<div class="ps-sun"></div>' + icons(['far-salary', 'far-bills', 'far-streaming', 'far-sip', 'far-food']) +
      punch('pa', ['alert', 'joy', 'calm']) +
      '<div class="ps-ask"><p aria-live="polite">Salary is in. Move ₹12,000 to savings?</p><div><button type="button" data-say="no">Not now</button><button type="button" data-say="yes">Yes</button></div></div>'
  }) + sheet(part('summary') + part('tools'));
  H['punch-ch-research'] = scene('research', {
    k: 'Research', h: 'The pieces exist. Nobody has joined them.',
    p: 'India has the rails. What is missing is something that plans ahead and asks first.',
    art: '<div class="ps-stars"></div><div class="ps-moon"></div><div class="ps-pieces"><b></b>' +
      ['Account Aggregator', 'UPI AutoPay', 'Reserve Pay', 'AI assistants'].map(function (t, i) { return '<span style="--n:' + i + '"><u>' + t + '</u></span>'; }).join('') + '</div>' +
      punch('pb', ['sleep', 'alert', 'joy']) + '<div class="ps-zz"><i>z</i><i>z</i><i>z</i></div>'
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
    host.innerHTML = '<svg viewBox="0 0 ' + r.box.join(' ') + '" preserveAspectRatio="xMidYMax slice"><path class="ps-road0" d="' + r.d + '"/><path class="ps-road1" d="' + r.d + '" pathLength="1"/>' +
      '<g class="ps-shots"></g><g class="ps-walker"><svg x="' + -r.size / 2 + '" y="' + -r.size * .77 + '" width="' + r.size + '" height="' + r.size * 600 / 640 + '" viewBox="' + P.BOX + '" overflow="visible">' + P.body('pd') + P.cheeks('pd') + P.FACE.joy.join('') + '</svg></g></svg>';
    var line = host.querySelector('.ps-road1'), walker = host.querySelector('.ps-walker'), g = host.querySelector('.ps-shots'), L = line.getTotalLength();
    g.innerHTML = r.stops.map(function (s, i) {
      var p = line.getPointAtLength(L * s[0]);
      return '<g transform="translate(' + (p.x + s[2]).toFixed(1) + ' ' + (p.y - (s[2] ? 0 : r.size * .32)).toFixed(1) + ')"><g class="ps-shot" style="--r:' + (i % 2 ? 4 : -4) + 'deg"><rect x="' + (-w / 2 - 5) + '" y="' + (-h - 5) + '" width="' + (w + 10) + '" height="' + (h + 10) + '" rx="' + w * .17 + '" fill="#0c0c0e"/>' +
        '<image href="' + IMG + 'screens/' + s[1] + '.webp" x="' + -w / 2 + '" y="' + -h + '" width="' + w + '" height="' + h + '" clip-path="inset(0 round ' + w * .14 + 'px)"/></g></g>';
    }).join('');
    var shots = [].slice.call(host.querySelectorAll('.ps-shot'));
    return host.__road = function (p) {
      var at = line.getPointAtLength(L * p * r.end), hop = Math.abs(Math.sin(p * 34)) * r.size * .16 * (p < 1 ? 1 : 0);
      line.style.strokeDashoffset = 1 - p;
      walker.setAttribute('transform', 'translate(' + at.x.toFixed(1) + ' ' + (at.y - hop).toFixed(1) + ') rotate(' + (p < 1 ? Math.sin(p * 34) * 5 : 0).toFixed(1) + ')');
      shots.forEach(function (s, i) { s.classList.toggle('is-up', p * r.end >= r.stops[i][0] - .03 || p >= .97); });
    };
  }

  /* ----------------------------------------------------------------- the hero */
  function hero() {
    var h = document.querySelector('.fhero'), scrim = h && h.querySelector('.fhero__scrim'), v = h && h.querySelector('video');
    if (!scrim) return;
    scrim.innerHTML = [[1.5, 0, 22], [4, 14, 38], [9, 28, 54], [18, 42, 70], [34, 54, 84], [56, 66, 96]].map(function (l) { return '<i style="--b:' + l[0] + 'px;--f:' + l[1] + '%;--t:' + l[2] + '%"></i>'; }).join('');
    if (!v) return;
    /* how light is the film behind each word of the caption, a few times a
       second: one small picture of the whole strip, then a look under each word */
    var cap = h.querySelector('.fhero__caption'), arrow = [].slice.call(document.querySelectorAll('.fhero__back')), W = 72, T = 16, seen = true;
    (function split(n) { [].slice.call(n.childNodes).forEach(function (k) {
      if (k.nodeType === 1 && k.tagName !== 'svg') return split(k);
      if (k.nodeType !== 3 || !k.textContent.trim()) return;
      var f = document.createDocumentFragment(); k.textContent.split(/(\s+)/).forEach(function (t) { if (!t.trim()) { f.append(t); return; } var e = document.createElement('span'); e.className = 'fw'; e.textContent = t; f.append(e); }); k.replaceWith(f);
    }); })(cap);
    var bits = [].slice.call(cap.querySelectorAll('.fw, svg')), c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true });
    c.width = W; c.height = T;
    new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; }).observe(h);
    function look(top, height, els, reach) {
      var b = v.getBoundingClientRect(), k = (getComputedStyle(v).objectFit === 'contain' ? Math.min : Math.max)(b.width / v.videoWidth, b.height / v.videoHeight), ox = b.left + (b.width - v.videoWidth * k) / 2, oy = b.top + (b.height - v.videoHeight * k) / 2, d;
      x.fillStyle = '#f0f0f0'; x.fillRect(0, 0, W, T);
      try { x.drawImage(v, -ox / k, (top - oy) / k, innerWidth / k, height / k, 0, 0, W, T); d = x.getImageData(0, 0, W, T).data; } catch (e) { return; }
      els.map(function (el) {
        var r = el.getBoundingClientRect(), i0 = clamp(Math.floor((r.left - reach) / innerWidth * W), 0, W - 1), i1 = clamp(Math.ceil((r.right + reach) / innerWidth * W), i0 + 1, W), j0 = clamp(Math.floor((r.top - reach - top) / height * T), 0, T - 1), j1 = clamp(Math.ceil((r.bottom + reach - top) / height * T), j0 + 1, T), n = 0, m = [0, 0, 0], i, j, q;
        for (j = j0; j < j1; j++) for (i = i0; i < i1; i++) { q = (j * W + i) * 4; m[0] += d[q]; m[1] += d[q + 1]; m[2] += d[q + 2]; n++; }
        /* averaged the way the browser blurs, on the raw values, and only then turned into light */
        m = m.map(function (t) { return Math.pow(t / n / 255, 2.2); }); return .2126 * m[0] + .7152 * m[1] + .0722 * m[2];
      }).forEach(function (l, i) { var lit = els[i].classList.contains('is-lit'); if (lit ? l > .2 : l < .16) els[i].classList.toggle('is-lit', !lit); });
    }
    function read() {
      if (!seen || document.hidden || v.readyState < 2) return;
      var r = cap.getBoundingClientRect(); look(r.top - 48, Math.min(innerHeight, r.bottom + 48) - r.top + 48, bits, 48);
      if (arrow[0]) { var q = arrow[0].getBoundingClientRect(); look(q.top - 4, q.height + 8, arrow, 4); }
    }
    /* on the film's own frames where the browser offers them, so the words turn
       with the cut and not after it */
    var last = 0;
    if (v.requestVideoFrameCallback) (function next(t) { if (t - last > 80) { last = t; read(); } v.requestVideoFrameCallback(next); })(0);
    else setInterval(read, 120);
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
    var later = function (s, ms, fn) { s.timers.push(setTimeout(fn, ms)); };

    /* what each scene does once, as you arrive */
    var ARRIVE = {
      summary: function (s) {
        var box = s.el.querySelector('.ps-ask'), line = box.querySelector('p'), ask1 = line.textContent;
        later(s, 1500, function () { box.classList.add('is-up'); });
        box.addEventListener('click', function (e) {
          var b = e.target.closest('button'); if (!b || box.classList.contains('is-done')) return;
          var yes = b.dataset.say === 'yes';
          s.face(yes ? 'joy' : 'calm'); if (yes) s.hop();
          line.textContent = yes ? 'Done. Rent is still covered.' : 'Okay. Nothing moved.';
          box.classList.add('is-done');
          setTimeout(function () { box.classList.remove('is-done'); line.textContent = ask1; s.face('alert'); }, 4200);
        });
      },
      research: function (s) {
        later(s, 900, function () { s.el.classList.add('is-joined'); });
        later(s, 2000, function () { s.face('alert'); });
        later(s, 2700, function () { s.face('joy'); s.hop(); });
      },
      journey: function (s) {
        var t0 = performance.now() + 350, D = 4200, host = s.el.querySelector('.ps-road');
        var f = function (now) {
          var p = clamp((now - t0) / D, 0, 1), e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
          s.p = e; road(host)(e); if (p < 1) requestAnimationFrame(f);
        };
        requestAnimationFrame(f);
        later(s, D + 900, function () { s.p = 1; road(host)(1); });
      },
      figma: function (s) { later(s, 1700, function () { s.face('joy'); s.hop(); }); }
    };
    function finish(s) {
      s.el.classList.add('is-in', 'is-joined');
      if (s.id === 'research') s.face('joy');
      if (s.id === 'journey') { s.p = 1; road(s.el.querySelector('.ps-road'))(1); }
    }
    list.forEach(function (s) {
      if (s.id === 'journey') { s.p = 0; road(s.el.querySelector('.ps-road'))(0); }
      if (still.matches) { finish(s); if (s.id === 'summary') { ARRIVE.summary(s); } return; }
      s.el.classList.add('is-armed');
    });
    var hover = matchMedia('(hover: hover)').matches;
    list.forEach(function (s) {
      if (!hover || still.matches) return;
      var p = s.el.querySelector('.ps-punch'), you = s.el.querySelector('.ps-cur2');
      s.el.addEventListener('pointermove', function (e) {
        var b = s.el.getBoundingClientRect();
        s.el.style.setProperty('--mx', ((e.clientX - b.left) / b.width * 2 - 1).toFixed(3)); s.el.style.setProperty('--my', ((e.clientY - b.top) / b.height * 2 - 1).toFixed(3));
        if (p) { var r = p.getBoundingClientRect();
          s.el.style.setProperty('--lx', clamp((e.clientX - r.left - r.width / 2) / (innerWidth * .3), -1, 1).toFixed(3)); s.el.style.setProperty('--ly', clamp((e.clientY - r.top - r.height / 2) / (innerHeight * .4), -1, 1).toFixed(3)); }
        if (you) { you.classList.add('is-live'); you.style.transform = 'translate(' + (e.clientX - b.left + 14) + 'px,' + (e.clientY - b.top + 14) + 'px)'; }
      });
      if (p) p.addEventListener('click', function () { s.hop(); });
    });

    /* ---- the one scroll listener: reads first, then writes ---- */
    var raf = 0, dark = [col.querySelector('#overview'), col.querySelector('#research')];
    function draw() {
      raf = 0;
      var vh = innerHeight, tops = list.map(function (s) { return s.box.getBoundingClientRect().top; }), lids = list.map(function (s) { return s.sheet.getBoundingClientRect().top; });
      var bands = dark.map(function (d) { return [d.getBoundingClientRect().top + 20, d.querySelector('.ps-sheet').getBoundingClientRect().top]; });
      var mids = inks.map(function (a) { var r = a.getBoundingClientRect(); return r.top + r.height / 2; }), rr = rail.getBoundingClientRect();
      var over = function (y) { return bands.some(function (b) { return y >= b[0] && y <= b[1]; }); };
      list.forEach(function (s, i) {
        var t = tops[i], on = t < vh && lids[i] > 0;
        if (on !== s.on) { s.on = on; s.el.classList.toggle('is-on', on); }
        if (!on && !(t <= 0 && !s.seen)) return;
        s.el.style.setProperty('--e', clamp(1 - t / vh, 0, 1).toFixed(4)); s.el.style.setProperty('--c', clamp(1 - lids[i] / vh, 0, 1).toFixed(4));
        if (!s.seen && t < vh * .5) { s.seen = true; if (!still.matches) { s.el.classList.add('is-in'); ARRIVE[s.id](s); } }
      });
      inks.forEach(function (a, i) { a.dataset.over = over(mids[i]) ? 'dark' : 'light'; });
      rail.dataset.over = over(rr.top + rr.height / 2) ? 'dark' : 'light';
    }
    function ask() { if (!raf) raf = requestAnimationFrame(draw); }
    addEventListener('scroll', ask, { passive: true });
    addEventListener('resize', function () { list.forEach(function (s) { if (s.id === 'journey') road(s.el.querySelector('.ps-road'))(s.p); }); ask(); });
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
