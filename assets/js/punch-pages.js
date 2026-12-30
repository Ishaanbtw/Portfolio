/* The Punch study, one page at a time.
   The left menu picks the page. At the end of a page the scroll meets some
   resistance: a small pull shows what is next, a real one goes there. Scrolling
   inside a page is the browser's own and is never touched. */
(function () {
  'use strict';
  var root = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)');
  var ALIAS = { try: ['the-app', 'try'], tools: ['summary', 'tools'], flows: ['the-app', 'app', 'flows'] };
  var NEED = 280, BACK = 420, MAX = 90;            // px of push to go on, to go back, and how far a page gives
  var clamp = function (x, a, b) { return Math.min(b, Math.max(a, x)); };

  function init(first) {
    var col = first.parentNode, hero = document.querySelector('.fhero'), end = document.querySelector('.endcard'), onward = document.querySelector('.onward');
    var rail = document.getElementById('rail'), links = [].slice.call(rail.querySelectorAll('.rail__link'));
    var ids = links.map(function (a) { return a.getAttribute('href').slice(1); });
    var names = links.map(function (a) { return a.childNodes[0].textContent.trim(); });
    var pages = ids.map(function (id) { return document.getElementById(id); }), LAST = ids.length - 1;
    var cur = -1, raw = 0, side = 0, give = 0, raf = 0, last = 0, pushedAt = 0, busy = false;

    /* the strip at the foot of each page, and the Punch who peeks over the edge */
    var strip = document.createElement('a');
    strip.className = 'pp-next';
    strip.innerHTML = '<span class="pp-k">Next</span><span class="pp-t"></span><i class="pp-line"><b></b></i>';
    col.appendChild(strip);
    var peek = document.createElement('div'); peek.className = 'pp-peek'; peek.setAttribute('aria-hidden', 'true');
    peek.innerHTML = '<div class="pp-face">' + PunchEnd.still('alert') + '</div><div class="pp-face pp-joy">' + PunchEnd.still('joy') + '</div>';
    var prev = document.createElement('div'); prev.className = 'pp-prev'; prev.setAttribute('aria-hidden', 'true');
    document.body.appendChild(peek); document.body.appendChild(prev);
    var line = strip.querySelector('b'), title = strip.querySelector('.pp-t'), joy = peek.querySelector('.pp-joy');

    var max = function () { return Math.max(0, root.scrollHeight - innerHeight); };
    var atEnd = function () { return cur < LAST && scrollY >= max() - 2; };
    var atTop = function () { return cur > 0 && scrollY <= 1; };
    var covered = function () { return document.body.classList.contains('is-locked') || root.classList.contains('is-locked'); };
    var movers = function () { return [pages[cur], strip]; };

    /* ---- the give ---- */
    function paint() {
      var p = clamp(raw / (side < 0 ? BACK : NEED), 0, 1);
      movers().forEach(function (e) { e.style.transform = give ? 'translate3d(0,' + (-give).toFixed(2) + 'px,0)' : ''; });
      line.style.transform = 'scaleX(' + (side > 0 ? p : 0) + ')';
      var up = side > 0 ? clamp(give / MAX, 0, 1) : 0;
      peek.style.transform = 'translate3d(0,' + (100 - up * 78).toFixed(2) + '%,0)';
      peek.style.visibility = up > .01 ? 'visible' : 'hidden';
      joy.style.opacity = p > .92 ? 1 : 0;
      prev.style.opacity = side < 0 ? clamp(p * 2.2, 0, 1) : 0;
      prev.style.transform = 'translate3d(0,' + (side < 0 ? give * -.5 : 0).toFixed(1) + 'px,0)';
    }
    function tick(now) {
      var dt = Math.min((now - last) / 1000, .05); last = now;
      /* let go, and it settles back */
      if (!finger && now - pushedAt > 260) raw *= Math.exp(-dt * 7);
      if (raw < .6) raw = 0;
      var want = side * MAX * (1 - Math.exp(-raw / 170));
      give += (want - give) * (1 - Math.exp(-dt * 20));
      if (!raw && Math.abs(give) < .3) { give = 0; side = 0; paint(); raf = 0; return; }
      paint(); raf = requestAnimationFrame(tick);
    }
    function push(dir, by) {
      if (still.matches) return;
      if (side && side !== dir) { raw = Math.max(0, raw - by * 1.5); pushedAt = performance.now(); return; }
      side = dir; raw += by; pushedAt = performance.now();
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
      if (!finger && raw >= (dir > 0 ? NEED : BACK)) commit(dir);
    }
    function rest() { cancelAnimationFrame(raf); raf = 0; movers().forEach(function (e) { e.style.transform = ''; }); raw = give = side = 0; paint(); }
    function commit(dir) { show(cur + dir, { how: dir > 0 ? 'up' : 'down', at: dir > 0 ? 0 : 'end', push: true, focus: true }); }

    /* ---- changing page ---- */
    function lay(i) {
      cur = i;
      pages.forEach(function (p, k) { p.classList.toggle('pp-off', k !== i); });
      if (hero) hero.classList.toggle('pp-off', i !== 0);
      [end, onward].forEach(function (e) { if (e) e.classList.toggle('pp-off', i !== LAST); });
      strip.classList.toggle('pp-off', i === LAST);
      root.classList.toggle('pp-in', i > 0);
      if (i < LAST) { strip.href = '#' + ids[i + 1]; title.textContent = names[i + 1]; }
      prev.textContent = i ? 'Back to ' + names[i - 1] : '';
      document.dispatchEvent(new CustomEvent('punch-page', { detail: ids[i] }));
    }
    function mark() {
      /* the menu's own code re-measures on resize; the ink is set now so it is right from the first frame */
      dispatchEvent(new Event('resize'));
      links.forEach(function (a, k) {
        a.classList.toggle('is-active', k === cur);
        if (k === cur) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        a.dataset.ink = cur ? 'dark' : 'light';
      });
      var b = rail.querySelector('.rail__back'); if (b) b.dataset.ink = cur ? 'dark' : 'light';
      rail.classList.toggle('is-dark', !cur);
      /* start where it will stick, so the menu never slides as a page begins to scroll */
      rail.style.marginTop = cur && parseFloat(getComputedStyle(rail).top) ? getComputedStyle(rail).top : '';
    }
    function headingOf(i) {
      var part = pages[i].querySelector('punch-part'), h = part && part.shadowRoot ? part.shadowRoot.querySelector('h1,h2') : pages[i].querySelector('.sec__heading, h2');
      return h;
    }
    function show(i, o) {
      o = o || {};
      if (busy || i < 0 || i > LAST) return;
      if (i === cur && !o.inner) { if (o.at !== 'end') scrollTo({ top: 0, behavior: still.matches ? 'instant' : 'smooth' }); return; }
      busy = true; lockedAt = performance.now(); lastWheel = lockedAt;
      if (o.push) {
        try {
          history.replaceState(Object.assign({}, history.state, { ppY: scrollY }), '');
          history.pushState({ ppY: 0 }, '', '#' + ids[i]);
        } catch (e) { /* file:// */ }
      }
      var how = still.matches ? '' : o.how, from = -give, olds = cur === i ? [] : movers(), wait = 0, opts;
      if (how && olds.length) {
        wait = how === 'fade' ? 180 : 170;
        opts = { duration: wait, easing: 'ease-in', fill: 'forwards' };
        var off = how === 'fade' ? from - 16 : how === 'up' ? from - 110 : from + 90;
        var hs = cur === 0 && hero && scrollY < innerHeight ? olds.concat(hero) : olds;
        olds = hs; hs.forEach(function (e) { e.__a = e.animate([{ transform: 'translateY(' + from + 'px)', opacity: 1 }, { transform: 'translateY(' + off + 'px)', opacity: 0 }], opts); });
      }
      cancelAnimationFrame(raf); raf = 0;
      if (how === 'up') peek.animate([{ transform: peek.style.transform || 'translateY(22%)' }, { transform: 'translateY(-10%)', offset: .4 }, { transform: 'translateY(100%)' }], { duration: 420, easing: 'ease-in-out' });
      setTimeout(function () {
        olds.forEach(function (e) { if (e.__a) { e.__a.cancel(); e.__a = null; } });
        if (cur >= 0) rest();
        lay(i);
        var y = o.at === 'end' ? max() : (o.at || 0);
        if (o.inner) { var t = o.inner(); if (t) y = clamp(t.getBoundingClientRect().top + scrollY - 48, 0, max()); }
        scrollTo({ top: y, behavior: 'instant' });
        mark();
        /* a smooth scroll that was still under way must not nudge the new page */
        requestAnimationFrame(function () { requestAnimationFrame(function () { if (Math.abs(scrollY - y) < 40) scrollTo({ top: y, behavior: 'instant' }); }); });
        if (how) {
          var start = how === 'fade' ? 16 : how === 'up' ? innerHeight * .55 : -90;
          var ins = movers(); if (i === 0 && hero && y < innerHeight) ins = ins.concat(hero);
          ins.forEach(function (e) { e.animate([{ transform: 'translateY(' + start + 'px)', opacity: how === 'up' ? .2 : 0 }, { transform: 'none', opacity: 1 }], { duration: how === 'fade' ? 360 : 500, easing: 'cubic-bezier(.16,.84,.3,1)' }); });
        }
        if (o.focus) { var h = headingOf(i); if (h) { h.setAttribute('tabindex', '-1'); h.style.outline = 'none'; h.focus({ preventScroll: true }); } }
        busy = false;
      }, wait);
    }
    /* a name from a link or the address: a page, or a part inside one */
    function open(id, o) {
      var a = ALIAS[id], i = ids.indexOf(a ? a[0] : id);
      if (i < 0) return false;
      o = o || {};
      if (a) o.inner = function () { var p = pages[i].querySelector('punch-part[data-part="' + a[1] + '"]'); return a[2] && p.shadowRoot ? p.shadowRoot.getElementById(a[2]) || p : p; };
      show(i, o); return true;
    }

    /* ---- wheel and trackpad ----
       A flick that runs into the end stops there. The pull arms only when the
       page has been resting at its edge, or when a new push rises out of the
       old one's fading tail. */
    var armed = false, edge = 0, low = 1e9, avg = 0, rise = 0, lastWheel = -1e9, lockedAt = -1e9, restless = false;
    function wheel(e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || covered() || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      var now = performance.now(), gap = now - lastWheel, dy = e.deltaY * (e.deltaMode === 1 ? 34 : e.deltaMode === 2 ? innerHeight : 1), a = Math.abs(dy);
      if (!a) return;
      lastWheel = now;
      /* the push that turned the page has to finish before it can scroll the new one */
      if (busy || now - lockedAt < 700 || (restless && gap < 120 && now - lockedAt < 1800)) {
        restless = true; if (e.cancelable) e.preventDefault(); else hush(); return;
      }
      restless = false;
      var at = dy > 0 ? (atEnd() ? 1 : 0) : (atTop() ? -1 : 0);
      if (raw && at !== side) { push(dy > 0 ? 1 : -1, Math.min(a, 110)); if (e.cancelable) e.preventDefault(); return; }
      if (!at) { edge = 0; armed = false; return; }
      if (edge !== at) { edge = at; armed = settled(now, gap); low = 1e9; avg = a; rise = 0; }
      else if (gap > 180) armed = true;
      if (!armed) {
        avg += (a - avg) * .5; low = Math.min(low, avg);
        rise = avg > low * 2 + 14 ? rise + 1 : 0;
        if (rise > 1) armed = true;
      }
      if (e.cancelable) e.preventDefault();
      if (armed) push(at, Math.min(a, 110));
    }
    var lastScroll = -1e9;
    addEventListener('scroll', function () { lastScroll = performance.now(); if (!atEnd() && !atTop()) { edge = 0; armed = false; keys = 0; } }, { passive: true });
    function settled(now, gap) { return gap > 180 && now - lastScroll > 150; }
    function hush() { root.classList.add('pp-hush'); clearTimeout(hush.t); hush.t = setTimeout(function () { root.classList.remove('pp-hush'); }, 130); }
    addEventListener('wheel', wheel, { passive: false });
    /* the map is a frame, and a frame keeps its wheel to itself */
    document.addEventListener('punch-page', function (e) {
      if (e.detail !== 'journey') return;
      var p = document.querySelector('punch-part[data-part="journey"]'), f = p && p.shadowRoot && p.shadowRoot.querySelector('iframe');
      if (!f) return;
      var tie = function () { try { var w = f.contentWindow; if (!w.__pp && w.location.href !== 'about:blank') { w.__pp = 1; w.addEventListener('wheel', wheel, { passive: false }); } } catch (x) { /* not ours */ } };
      f.addEventListener('load', tie); tie();
    });

    /* ---- touch ---- */
    var finger = null;
    addEventListener('touchstart', function (e) {
      finger = null;
      if (e.touches.length !== 1 || covered() || busy || still.matches || e.target.closest('.pnav, .llm')) return;
      var d = atEnd() ? 1 : 0, u = atTop() ? 1 : 0;
      if ((d || u) && performance.now() - lastScroll > 120) finger = { y: e.touches[0].clientY, x: e.touches[0].clientX, d: d, u: u, on: 0 };
    }, { passive: true });
    addEventListener('touchmove', function (e) {
      if (!finger) return;
      var dy = finger.y - e.touches[0].clientY, dx = Math.abs(finger.x - e.touches[0].clientX);
      if (!finger.on) {
        if (Math.abs(dy) < 5 && dx < 5) return;
        if (dx > Math.abs(dy) || (dy > 0 ? !finger.d : !finger.u) || !e.cancelable) { finger = null; return; }
        finger.on = dy > 0 ? 1 : -1;
      }
      if (e.cancelable) e.preventDefault();
      side = finger.on; raw = Math.max(0, dy * finger.on * 1.7); pushedAt = performance.now();
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    }, { passive: false });
    var lift = function (e) {
      if (!finger) return; var on = finger.on; finger = null; pushedAt = 0;
      if (on && e.type === 'touchend' && raw >= (on > 0 ? NEED : BACK)) commit(on);
    };
    addEventListener('touchend', lift); addEventListener('touchcancel', lift);

    /* ---- keys: at an edge, the second press goes on ---- */
    var keys = 0;
    addEventListener('keydown', function (e) {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || covered() || busy) return;
      var t = e.composedPath()[0];
      if (/^(INPUT|TEXTAREA|SELECT|VIDEO)$/.test(t.tagName) || t.isContentEditable || (e.key === ' ' && /^(BUTTON|A)$/.test(t.tagName))) return;
      var d = /^(PageDown|ArrowDown)$/.test(e.key) || (e.key === ' ' && !e.shiftKey) ? 1 : /^(PageUp|ArrowUp)$/.test(e.key) || (e.key === ' ' && e.shiftKey) ? -1 : 0;
      if (!d || (d > 0 ? !atEnd() : !atTop()) || still.matches) { keys = 0; return; }
      e.preventDefault(); if (e.repeat || performance.now() - lastScroll < 150) return;
      if (keys === d) { keys = 0; commit(d); } else { keys = d; push(d, (d > 0 ? NEED : BACK) * .5); }
    });

    /* ---- menu, strip, address ---- */
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('#rail .rail__link, .pp-next');
      if (!a || !a.hash || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault(); e.stopImmediatePropagation();
      open(a.getAttribute('href').slice(1), { how: a === strip ? 'up' : 'fade', push: true, focus: a === strip || e.detail === 0 });
    }, true);
    addEventListener('popstate', function (e) {
      var id = location.hash.slice(1) || ids[0], y = e.state && e.state.ppY || 0;
      var go = function () { if (busy) { setTimeout(go, 60); return; } if (ids[cur] !== id) open(id, { how: 'fade', at: y }); };
      go();
    });
    /* kept as you go: a reload throws away anything saved while the page is closing */
    var keep = 0;
    function save() {
      if (busy) { keep = setTimeout(save, 200); return; }
      try { history.replaceState(Object.assign({}, history.state, { ppY: scrollY }), ''); } catch (e) { /* file:// */ }
    }
    addEventListener('scroll', function () { clearTimeout(keep); keep = setTimeout(save, 200); }, { passive: true });
    addEventListener('pagehide', function () { try { history.replaceState(Object.assign({}, history.state, { ppY: scrollY }), ''); } catch (e) { /* file:// */ } });
    window.PunchPages = { open: open, get now() { return ids[cur]; } };

    /* ---- first page ---- */
    history.scrollRestoration = 'manual';
    var id = location.hash.slice(1), a = ALIAS[id], i = ids.indexOf(a ? a[0] : id), y = history.state && history.state.ppY || 0;
    lay(i < 0 ? 0 : i); mark();
    var land = function () { scrollTo({ top: Math.min(y, max()), behavior: 'instant' }); mark(); };
    requestAnimationFrame(function () { requestAnimationFrame(land); });
    /* pictures still loading make the page short: follow it down until the place exists, or the reader moves */
    if (y > 0) {
      var grow = new ResizeObserver(function () { if (scrollY < y - 1 && !busy) scrollTo({ top: Math.min(y, max()), behavior: 'instant' }); if (max() >= y) done(); });
      var hands = ['wheel', 'touchstart', 'keydown', 'pointerdown'], done = function () { grow.disconnect(); hands.forEach(function (n) { removeEventListener(n, done, true); }); };
      hands.forEach(function (n) { addEventListener(n, done, { capture: true, passive: true }); });
      grow.observe(col); setTimeout(done, 5000);
    }
    if (a) { cur = i; setTimeout(function () { open(id, {}); }, 700); }
    paint();
  }

  var mo = new MutationObserver(find);
  function find() {
    var s = document.querySelector('body[data-project="punch"] #overview');
    if (!s || !document.querySelector('#rail .rail__link') || !document.querySelector('.onward') || !window.PunchEnd) return;
    mo.disconnect(); init(s);
  }
  mo.observe(root, { childList: true, subtree: true }); find();
})();
