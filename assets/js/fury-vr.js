/* FURY · INSIDE THE HEADSET.
   The VR chapter as a place you step into. The section pins and the scroll is
   the clock: the headset comes up, you go through its lens, your head turns
   from screen to screen, the microphone comes up into your hand, the lights go
   down. The room itself is fury-room/ (three.js), held in a frame so its
   interface and this page never touch each other. It owns the timeline; this
   file tells it where the scroll is, shows the captions, and scrolls the page
   when one of its buttons is pressed. */
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);

export function mount(host) {
  const run = host.querySelector('.fvr__run'), pin = host.querySelector('.fvr__pin'), world = host.querySelector('.fvr__world');
  const intro = host.querySelector('.fvr__intro'), hint = host.querySelector('.fvr__hint'), hud = host.querySelector('.fvr__hud');
  const caps = Array.from(host.querySelectorAll('.fvr__cap')), count = host.querySelector('.fvr__count b');
  let room = null, near = false, shown = -1, gone = false;

  host.classList.add('is-3d');
  const view = document.createElement('iframe');
  view.title = 'The Fury VR auditorium'; view.tabIndex = -1;
  view.allow = 'accelerometer; gyroscope; autoplay';

  /* full bleed, whatever column the section sits in */
  function size() {
    pin.style.width = document.documentElement.clientWidth + 'px';
    pin.style.marginLeft = -run.getBoundingClientRect().left + 'px';
    if (room) tell();
  }
  const tell = () => view.contentDocument.documentElement.style.setProperty('--cap', innerHeight - hud.offsetTop - (pin.offsetHeight < innerHeight ? innerHeight - pin.offsetHeight : 0) + 'px');
  const where = () => { const r = run.getBoundingClientRect(), span = r.height - innerHeight; return { r, span, p: span > 0 ? clamp(-r.top / span) : 0 }; };
  function measure() {
    const { r, p } = where();
    const up = clamp((innerHeight * 0.85 - r.top) / (innerHeight * 0.6));
    intro.style.opacity = String(room ? up * (1 - clamp((p - 0.03) / 0.045)) : up);
    hint.style.opacity = String(up * (1 - clamp(p / 0.03)));
    pin.style.setProperty('--top', String(1 - clamp((p - 0.04) / 0.06)));
    if (room) room.scroll(p);
  }
  const pinned = () => { const r = run.getBoundingClientRect(); return r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5; };

  /* a button in the room is a place further down, or up, the page */
  const to = (p) => { const { r, span } = where(); scrollTo({ top: r.top + scrollY + span * p, behavior: 'smooth' }); };
  function frame(p, stage) {
    hud.classList.toggle('is-on', stage > 0 && p > 0.135);
    if (stage === shown || !stage) return;
    shown = stage; hud.dataset.at = stage; count.textContent = '0' + stage;
    caps.forEach((c, i) => c.classList.toggle('is-on', i === stage - 1));
  }

  /* Watched for, not waited for: the frame's own load event can be held back by
     a slow font, and the room can open itself again when a phone takes its
     graphics away. If it never comes, or gives up, the flat screens return. */
  let waited = 0;
  const watch = setInterval(() => {
    if (!host.isConnected) { clearInterval(watch); return; }
    let r = null; try { r = view.contentWindow.FURYROOM || null; } catch (e) { /* not ours yet */ }
    if (r && r.dead) { flat(); return; }
    if (r && r === room) return;
    if (!r) { if (room) { room = null; waited = 0; measure(); } if (!document.hidden && (waited += 1) > 300) flat(); return; }
    room = r; room.hook = { to, frame }; tell(); room.scroll(where().p, true); room.play(near); world.style.opacity = '1'; measure();
  }, 100);
  function flat() { clearInterval(watch); gone = true; room = null; view.remove(); host.classList.remove('is-3d'); }

  const on = (type, fn, o) => addEventListener(type, (e) => { if (!gone && host.isConnected) fn(e); }, o);
  on('scroll', measure, { passive: true });
  on('resize', () => { size(); measure(); }, { passive: true });
  /* W, A, S, D walk without having to click the room first */
  on('keydown', (e) => { if (room && pinned()) room.keyDown(e); });
  on('keyup', (e) => { if (room) room.keyUp(e); });
  on('blur', () => { if (room) room.allUp(); });

  new IntersectionObserver((es) => { near = es[es.length - 1].isIntersecting; if (room) room.play(near); measure(); }, { rootMargin: '100px 0px' }).observe(run);
  size(); measure();
  view.src = new URL('fury-room?embed=1', document.baseURI).href;
  world.appendChild(view);
}
