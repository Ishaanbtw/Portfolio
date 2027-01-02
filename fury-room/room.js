/* FURY: INSIDE THE HEADSET, AS A REAL 3D ROOM.
   Everything is modelled here in three.js after the Unity scene: no model
   files, no flat drawings. You stand on the stage of the auditorium.

   HOW A FRAME IS DRAWN. 1) the room, into its own picture; 2) that picture to
   the screen with glow and, while the mic is held, a soft lens blur; 3) the
   things near your face (mic, controller, headset) sharp on top.

   Stages: 0 headset, 1 sessions, 2 tutorial, 3 walkthrough, 4 explore, 5 customise */
import * as THREE from '../assets/js/vendor/three.module.min.js';
import { makeHand, handReady } from './grip.js';

const $ = (s) => document.querySelector(s), $$ = (s) => Array.from(document.querySelectorAll(s));
const app = $('#app'), canvas = $('#gl'), ui = $('#ui');
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (x) => x * x * (3 - 2 * x);
const inOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const TOUCH = matchMedia('(pointer: coarse)').matches;
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* INSIDE THE CASE STUDY (fury.html, through assets/js/fury-vr.js) the page's scroll
   is the clock: see `tour`. On its own the room is walked through with its buttons */
const EMBED = new URLSearchParams(location.search).has('embed') && window.parent !== window;
if (EMBED) document.documentElement.classList.add('embed');
/* there, the page is being scrolled while this is built: in short pieces, so it never stops */
const breathe = () => new Promise((f) => setTimeout(f, 24));
const LOW = TOUCH || Math.min(innerWidth, innerHeight) < 600;
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

/* ------------------------------------------------------------- renderer */
let renderer;
/* phones sometimes take the graphics away, at the start or when memory is short:
   the page then opens itself again, twice at most, before it gives up */
function again(e) {
  let n = 9; try { n = +sessionStorage.getItem('room:again') || 0; sessionStorage.setItem('room:again', n + 1); } catch (x) { /* private mode */ }
  if (n < 2) setTimeout(() => location.reload(), 900); else { $('#fail').hidden = false; $('.intro div').hidden = true; window.FURYROOM = { dead: true }; } if (e) throw e;
}
canvas.addEventListener('webglcontextlost', () => again());
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch (e) { again(e); }
renderer.autoClear = false;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.debug.checkShaderErrors = location.hash === '#debug';
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, 1, 0.02, 420);
scene.add(camera);
/* everything a session owns hangs off `root`, so a whole world can be swapped */
let root = new THREE.Group(); scene.add(root); const hall = root;
const NEAR = 1; // the layer drawn sharp, on top

/* ------------------------------------------------------------- textures */
let made = []; // textures drawn for the world being built
function canvasTex(w, h, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (!o.data) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8; made.push(t); if (o.rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...o.rep); }
  return t;
}
const grain = (base, amp, n) => (g, w, h) => {
  const im = g.createImageData(w, h);
  for (let i = 0; i < w * h; i++) { const v = base + (rnd() - 0.5) * amp; const k = i * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = v; im.data[k + 3] = 255; }
  g.putImageData(im, 0, 0); if (n) n(g, w, h);
};

/* -------------------------------------------------------- shape helpers */
/* join geometries into one, each with its own tint, so a whole object is one draw */
function merge(list) {
  const src = list.map(([g, hex, m, ao]) => ({ g, hex, m, ao, n: g.index ? g.index.count : g.attributes.position.count })), total = src.reduce((a, b) => a + b.n, 0);
  const P = new Float32Array(total * 3), N = new Float32Array(total * 3), C = new Float32Array(total * 3), col = new THREE.Color(), nm = new THREE.Matrix3(), I = new THREE.Matrix4(); let w = 0;
  src.forEach(({ g, hex, m, ao, n }) => {
    const p = g.attributes.position, q = g.attributes.normal, ix = g.index, M = m || I, e = M.elements; col.set(hex); nm.getNormalMatrix(M); const f = nm.elements, from = w; let lo = 1e9, hi = -1e9;
    for (let i = 0; i < n; i++, w += 3) {
      const k = ix ? ix.getX(i) : i, x = p.getX(k), y = p.getY(k), z = p.getZ(k), a = q.getX(k), b = q.getY(k), c = q.getZ(k);
      P[w] = e[0] * x + e[4] * y + e[8] * z + e[12]; const yy = (P[w + 1] = e[1] * x + e[5] * y + e[9] * z + e[13]); P[w + 2] = e[2] * x + e[6] * y + e[10] * z + e[14]; if (yy < lo) lo = yy; if (yy > hi) hi = yy;
      const nx = f[0] * a + f[3] * b + f[6] * c, ny = f[1] * a + f[4] * b + f[7] * c, nz = f[2] * a + f[5] * b + f[8] * c, l = Math.hypot(nx, ny, nz) || 1; N[w] = nx / l; N[w + 1] = ny / l; N[w + 2] = nz / l;
    }
    for (let i = from; i < w; i += 3) { const k = ao ? ao + ((1 - ao) * (P[i + 1] - lo)) / (hi - lo || 1) : 1; C[i] = col.r * k; C[i + 1] = col.g * k; C[i + 2] = col.b * k; }
  });
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.BufferAttribute(N, 3)); o.setAttribute('color', new THREE.BufferAttribute(C, 3)); return o;
}
const at = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), typeof s === 'number' ? V(s, s, s) : s);
function rbox(w, h, d, r = 0.02, seg = 2) { // a box with soft edges
  const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r, q = r * 0.6;
  s.moveTo(-x, -y - r + q); s.lineTo(x, -y - r + q); s.quadraticCurveTo(x + r - q, -y - r + q, x + r - q, -y);
  s.lineTo(x + r - q, y); s.quadraticCurveTo(x + r - q, y + r - q, x, y + r - q); s.lineTo(-x, y + r - q);
  s.quadraticCurveTo(-x - r + q, y + r - q, -x - r + q, y); s.lineTo(-x - r + q, -y); s.quadraticCurveTo(-x - r + q, -y - r + q, -x, -y - r + q);
  const g = new THREE.ExtrudeGeometry(s, { depth: d - q * 2, bevelEnabled: true, bevelSize: q, bevelThickness: q, bevelSegments: seg, curveSegments: seg + 1 });
  g.translate(0, 0, -d / 2 + q); return g;
}
/* a slab bent around the room's centre: rows, clouds, rails and back wall are all this */
const CZ = 4; // the circle every row is drawn from sits behind you
const polar = (r, a, y = 0) => V(Math.sin(a) * r, y, CZ - Math.cos(a) * r);
function sector(r0, r1, y0, y1, a0, a1, seg = 48) {
  const P = [], C = [], quad = (a, b, c, d, s0 = 1, s1 = 1) => { [[a, s0], [b, s0], [c, s1], [a, s0], [c, s1], [d, s1]].forEach(([v, s]) => { P.push(v.x, v.y, v.z); C.push(s, s, s); }); };
  for (let i = 0; i < seg; i++) {
    const a = a0 + ((a1 - a0) * i) / seg, b = a0 + ((a1 - a0) * (i + 1)) / seg;
    quad(polar(r0, a, y1), polar(r0, b, y1), polar(r1, b, y1), polar(r1, a, y1), 1, 0.8); // top
    quad(polar(r0, a, y0), polar(r0, b, y0), polar(r0, b, y1), polar(r0, a, y1), 0.62, 1); // facing you
    quad(polar(r1, b, y0), polar(r1, a, y0), polar(r1, a, y1), polar(r1, b, y1)); // far side
    quad(polar(r1, a, y0), polar(r1, b, y0), polar(r0, b, y0), polar(r0, a, y0), 0.8, 0.8); // underside
  }
  quad(polar(r1, a0, y0), polar(r0, a0, y0), polar(r0, a0, y1), polar(r1, a0, y1));
  quad(polar(r0, a1, y0), polar(r1, a1, y0), polar(r1, a1, y1), polar(r0, a1, y1));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  g.computeVertexNormals(); return g;
}

/* ------------------------------------------------------------ materials */
let roomMats = [];
const clay = (color, o = {}) => { const m = new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0, vertexColors: true, ...o }); m.userData.env = o.envMapIntensity ?? 0.6; m.userData.em = m.emissiveIntensity; roomMats.push(m); return m; };
let glowMats = [];
const glow = (color, power, dimTo = 0.35) => { const m = new THREE.MeshBasicMaterial({ color, toneMapped: true }); m.userData = { c: new THREE.Color(color), power, dimTo }; glowMats.push(m); return m; };
const noiseT = canvasTex(256, 256, grain(128, 90), { data: 1, rep: [1, 1] });

/* soft studio light for reflections, drawn once */
function studio(wall, floor, lamp) {
  const s = new THREE.Scene(), b = new THREE.BoxGeometry();
  const add = (c, p, x, y, z, w, h, d, back) => { const m = new THREE.Mesh(b, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(p), side: back ? THREE.BackSide : THREE.FrontSide })); m.position.set(x, y, z); m.scale.set(w, h, d); s.add(m); };
  add(wall, 0.75, 0, 0, 0, 20, 12, 20, true);
  add(floor, 0.6, 0, -5.8, 0, 20, 0.2, 20);
  add(lamp, 9, 0, 5.6, 0, 7, 0.1, 3); add('#ffffff', 7, -9.5, 1, 0, 0.1, 7, 2.2); add('#ffffff', 5, 9.5, 1, -3, 0.1, 7, 1.4);
  add('#ffe2c2', 5, 3, 2, 9.5, 5, 1, 0.1); add('#ffffff', 5, 0, 2.5, -9.5, 9, 0.5, 0.1); add('#12182a', 1, -4, 0, 8, 3, 9, 1);
  const pm = new THREE.PMREMGenerator(renderer), t = pm.fromScene(s, 0.02).texture; pm.dispose(); return t;
}
const REFL = { cool: studio('#8d9dbd', '#3a4664', '#ffffff') }, reflect = (k) => REFL[k] || (REFL[k] = studio(...{ warm: ['#a98f78', '#4a3324', '#fff0dc'], club: ['#3a1614', '#1c0d0a', '#ffd2a0'], dusk: ['#d9a5a0', '#8c7468', '#ffd9b8'] }[k]));
scene.environment = REFL.cool;

if (EMBED) await breathe();
/* --------------------------------------------------------------- lights */
const SKY = new THREE.Color('#9dabc6'), NIGHT = new THREE.Color('#0b1022'), air = SKY.clone();
scene.fog = new THREE.Fog(air, 14, 46);
const hemi = new THREE.HemisphereLight('#e9f0ff', '#7d8aa8', 0.72);
const sun = new THREE.DirectionalLight('#fff1e0', 1.75);
sun.position.set(-9, 15, 6); sun.target.position.set(1, 0, -7); sun.castShadow = true;
sun.shadow.mapSize.setScalar(LOW ? 2048 : 4096); sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 3;
Object.assign(sun.shadow.camera, { left: -20, right: 20, top: 17, bottom: -17, near: 1, far: 45 });
const key = new THREE.SpotLight('#fff3df', 26, 14, 0.42, 0.7, 2); // above the table
key.position.set(-1.6, 5.6, 0.4); key.target.position.set(0, 0.8, -1.75); key.castShadow = true;
key.shadow.mapSize.setScalar(1024); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.004; key.shadow.radius = 5; key.shadow.camera.near = 2;
const rim = new THREE.PointLight('#ff3d6b', 0, 0.68, 2); rim.position.set(0.5, 1.55, -2.3);
const face = new THREE.PointLight('#fff6ea', 0, 0.72, 2); face.position.set(-0.3, 1.62, -1.45);
[hemi, sun, sun.target, key, key.target, rim, face].forEach((l) => { l.layers.enable(NEAR); scene.add(l); }); [rim, face].forEach((l) => l.layers.set(NEAR)); // these two travel with your hand and never touch the room
sun.shadow.autoUpdate = key.shadow.autoUpdate = false;
const reshadow = () => { sun.shadow.needsUpdate = key.shadow.needsUpdate = true; };

if (EMBED) await breathe();
/* ---------------------------------------------------------------- room */
const A = 0.86, ROWS = LOW ? 10 : 12, R0 = 9.9, DR = 1.02, RISE = 0.37, AISLES = [-0.33, 0.33];
const rowR = (r) => R0 + r * DR, rowY = (r) => -1 + r * RISE;
const RB = rowR(ROWS) + 1.6, YB = rowY(ROWS);
const mesh = (g, m, cast = true, recv = true) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = recv; root.add(o); return o; };
const plain = (list, m, cast, recv) => mesh(merge(list), m, cast, recv);
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

const mFloor = clay('#8c9dc0', { roughness: 0.62, roughnessMap: noiseT, envMapIntensity: 0.8 });
const mWall = clay('#98a6c4'), mTrim = clay('#bcc8dd', { roughness: 0.5 }), mDark = clay('#59647c', { roughness: 0.6 });
const gWhite = glow('#ffffff', 2.6, 0.5), gWarm = glow('#ffcf9f', 1.3, 0.8), gLine = glow('#dfe8ff', 0.95, 0.4);

(function house() {
  /* floor of the pit and every tier */
  mesh(sector(5, R0 + 0.1, -1.3, -1, -1.25, 1.25, 64), mFloor);
  const caps = [], lines = [];
  for (let r = 0; r < ROWS; r++) {
    mesh(sector(rowR(r) - 0.42, rowR(r) + DR - 0.42 + 0.02, -1.4, rowY(r) + RISE, -A, A), mFloor);
    caps.push([sector(rowR(r) - 0.47, rowR(r) - 0.38, rowY(r) + RISE - 0.05, rowY(r) + RISE + 0.018, -A, A), '#dde4ef']);
    /* the aisles: two lit steps a row */
    AISLES.forEach((a) => {
      const w = 0.62 / rowR(r);
      caps.push([sector(rowR(r) - 0.85, rowR(r) - 0.42, -1.2, rowY(r) + RISE / 2, a - w, a + w, 4), '#c0cadb']);
      lines.push([sector(rowR(r) - 0.49, rowR(r) - 0.455, rowY(r) + RISE - 0.005, rowY(r) + RISE + 0.03, a - w, a + w, 4), '#fff']);
      lines.push([sector(rowR(r) - 0.87, rowR(r) - 0.835, rowY(r) + RISE / 2 - 0.02, rowY(r) + RISE / 2 + 0.014, a - w, a + w, 4), '#fff']);
    });
  }
  plain(caps, mTrim); plain(lines, gWhite, false, false);
  mesh(sector(rowR(ROWS) - 0.42, RB, -1.4, YB + RISE, -A, A), mFloor);

  /* back wall: control booth, windows, doors */
  mesh(sector(RB, RB + 0.5, -1.4, 10.5, -A - 0.02, A + 0.02), mWall);
  const wins = [], frames = [], exits = [];
  [[-0.56, 0.13], [0, 0.2], [0.56, 0.13]].forEach(([a, w], i) => {
    const y = YB + 2.5;
    wins.push([sector(RB - 0.06, RB, y, y + 1.25, a - w, a + w, 16), '#222c42']);
    frames.push([sector(RB - 0.16, RB, y - 0.1, y, a - w - 0.006, a + w + 0.006, 16), '#d7deea'], [sector(RB - 0.16, RB, y + 1.25, y + 1.35, a - w - 0.006, a + w + 0.006, 16), '#d7deea']);
    for (let k = 0; k <= (i === 1 ? 6 : 4); k++) { const b = a - w + (2 * w * k) / (i === 1 ? 6 : 4); frames.push([sector(RB - 0.14, RB, y, y + 1.25, b - 0.002, b + 0.002, 1), '#d7deea']); }
  });
  AISLES.forEach((a) => {
    wins.push([sector(RB - 0.05, RB, YB + RISE, YB + RISE + 2.1, a - 0.035, a + 0.035, 4), '#39445c']);
    exits.push([sector(RB - 0.1, RB, YB + RISE + 2.22, YB + RISE + 2.4, a - 0.014, a + 0.014, 2), '#fff']);
  });
  plain(wins, clay('#ffffff', { roughness: 0.14, envMapIntensity: 1.3 }), false); plain(frames, mTrim, false); plain(exits, glow('#9dffb0', 1.4, 1), false, false);

  /* the fan-shaped side walls with their bands of light */
  const walls = [], strips = [], posts = [], trims = [];
  [-1, 1].forEach((sd) => {
    const a = sd * A, L = RB - 7.9, mid = 7.9 + L / 2, c = polar(mid, a), ry = sd * (Math.PI / 2) - a;
    const n = V(-Math.cos(a) * sd, 0, -Math.sin(a) * sd); // into the room
    const put = (list, w, h, d, along, y, off, hex) => { const q = polar(mid + along, a).addScaledVector(n, off); list.push([box(w, h, d), hex, at(q.x, y, q.z, 0, ry, 0)]); };
    walls.push([box(L, 12, 0.5), '#fff', at(c.x - n.x * 0.25, 4.5, c.z - n.z * 0.25, 0, ry, 0), 0.72]);
    const up = (YB + 1 + 1.2) / 2;
    for (let k = 0; k < 7; k++) put(strips, L * 0.9, k % 3 === 1 ? 0.11 : 0.055, 0.05, L * 0.03, 2.7 + k * 0.3, 0.07, '#fff');
    for (let k = 0; k < 5; k++) put(posts, 0.1, 2.3, 0.14, -L * 0.42 + (k * L * 0.9) / 4, 3.6, 0.05, '#77839b');
    /* acoustic slats above, a rail below */
    for (let k = 0; k < (LOW ? 26 : 46); k++) put(posts, 0.1, 2.6, 0.16, -L * 0.45 + (k * L * 0.93) / (LOW ? 25 : 45), 6.6, 0.08, '#9eabc3');
    put(trims, L, 0.05, 0.05, 0, 8.3, 0.06, '#fff'); put(posts, L, 0.1, 0.12, 0, 2.2, 0.08, '#d3dbe8');
  });
  plain(walls, mWall); plain(strips, gWhite, false, false); plain(posts, clay('#ffffff', { roughness: 0.7 }), false); plain(trims, gWarm, false, false);

  /* ceiling: warm boards, floating clouds with a lit edge, truss and lamps */
  const wood = canvasTex(512, 512, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = `hsl(28 ${16 + rnd() * 8}% ${46 + rnd() * 9}%)`; g.fillRect(0, i * 32, w, 31); g.fillStyle = 'rgba(40,26,18,.5)'; g.fillRect(0, i * 32 + 31, w, 1); for (let k = 0; k < 16; k++) { g.fillStyle = `rgba(60,40,28,${rnd() * 0.16})`; g.fillRect(0, i * 32 + rnd() * 30, w, 1); } } }, { rep: [9, 9] });
  const mCeil = new THREE.MeshStandardMaterial({ map: wood, roughness: 0.75, color: '#d8c9bb' }); mCeil.emissive.set('#8a7768'); mCeil.emissiveMap = wood; mCeil.userData = { env: 0.8, em: 0.75 }; roomMats.push(mCeil);
  const ceil = mesh(new THREE.PlaneGeometry(60, 60), mCeil, false); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 9.3, -6);
  const clouds = [], edge = [], truss = [], lamps = [];
  for (let k = 0; k < 4; k++) {
    const r = 8.6 + k * 3.5, y = 7.5 + k * 0.28;
    clouds.push([sector(r, r + 2.5, y, y + 0.16, -A * 0.8, A * 0.8, 32), k % 2 ? '#a59685' : '#b5a695']);
    edge.push([sector(r - 0.04, r + 0.02, y + 0.03, y + 0.09, -A * 0.8, A * 0.8, 32), '#fff']);
  }
  [6.6, 11.6].forEach((r, t) => {
    const y = 6.7 + t * 0.3, n = LOW ? 18 : 30, pt = (i, k) => { const a = -A * 0.92 + (i / n) * A * 1.84; return k ? polar(r + 0.32 * (k - 1.5) * 1, a, y) : polar(r, a, y + 0.34); };
    const rod = (p, q, rad) => { const d = q.clone().sub(p), g = new THREE.CylinderGeometry(rad, rad, d.length(), 6, 1, true); truss.push([g, '#e6ebf3', new THREE.Matrix4().compose(p.clone().addScaledVector(d, 0.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1))]); };
    for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { rod(pt(i, k), pt(i + 1, k), 0.028); rod(pt(i, k), pt(i + (k % 2), (k + 1) % 3), 0.014); } }
    for (let i = 2; i < n; i += 3) {
      const p = pt(i, 1), aim = V(0, 0.8, -1.5).sub(p).normalize(), q = new THREE.Quaternion().setFromUnitVectors(V(0, -1, 0), aim), o = p.clone().add(V(0, -0.28, 0));
      truss.push([new THREE.CylinderGeometry(0.1, 0.13, 0.32, 14), '#3a4357', new THREE.Matrix4().compose(o, q, V(1, 1, 1))], [box(0.03, 0.3, 0.03), '#3a4357', at(p.x, p.y - 0.14, p.z)]);
      lamps.push([new THREE.CircleGeometry(0.11, 18).rotateX(Math.PI / 2), '#fff', new THREE.Matrix4().compose(o.clone().addScaledVector(aim, 0.165), q, V(1, 1, 1))]);
    }
  });
  plain(clouds, clay('#ffffff', { roughness: 0.7, emissive: '#57493d', emissiveIntensity: 0.6 }), false); plain(edge, gWarm, false, false); plain(truss, clay('#ffffff', { roughness: 0.35, metalness: 0.5 }), false); plain(lamps, glow('#fff3dc', 5, 1.1), false, false);
  const bars = []; for (let i = 0; i < 6; i++) bars.push([box(0.09, 0.04, 20), '#fff', at(-8.5 + i * 3.4, 9.2, -8)]);
  plain(bars, gWhite, false, false);
})();

(function stage() {
  /* the stage itself: a curved front, boards, a lit lip */
  const R = 7.45, s = new THREE.Shape(); s.moveTo(-6.9, -6.2);
  const e = Math.asin(6.9 / R); s.lineTo(-6.9, -CZ + Math.cos(e) * R); for (let i = 0; i <= 48; i++) { const a = -e + (2 * e * i) / 48; s.lineTo(Math.sin(a) * R, Math.cos(a) * R - CZ); } s.lineTo(6.9, -6.2);
  const g = new THREE.ExtrudeGeometry(s, { depth: 1.05, bevelEnabled: false, curveSegments: 1 }); g.rotateX(-Math.PI / 2); g.translate(0, -1.05, 0);
  const boards = (rough) => (c, w, h) => { const n = 12; for (let i = 0; i < n; i++) { const v = rough ? 88 + rnd() * 50 : 0; c.fillStyle = rough ? `rgb(${v},${v},${v})` : `hsl(218 ${20 + rnd() * 5}% ${77 + rnd() * 5}%)`; c.fillRect((i * w) / n, 0, w / n, h); c.fillStyle = rough ? '#ddd' : 'rgba(70,86,120,.55)'; c.fillRect((i * w) / n, 0, 2, h); c.fillRect((i * w) / n, ((i * 5) % n) * (h / n), w / n, 2); for (let k = 0; k < 26; k++) { c.fillStyle = rough ? `rgba(0,0,0,${rnd() * 0.12})` : `rgba(90,106,140,${rnd() * 0.1})`; c.fillRect((i * w) / n + rnd() * (w / n), rnd() * h, 1, 60 + rnd() * 300); } } };
  const sm = new THREE.MeshStandardMaterial({ map: canvasTex(1024, 1024, boards(0), { rep: [0.5, 0.5] }), roughnessMap: canvasTex(1024, 1024, boards(1), { rep: [0.5, 0.5], data: 1 }), roughness: 0.8, metalness: 0, color: '#8797b6' }); sm.userData.env = 0.6; roomMats.push(sm);
  mesh(g, [sm, clay('#8d9ab4', { vertexColors: false })]);
  plain([[sector(R - 0.01, R + 0.05, -0.12, -0.07, -e, e), '#fff']], gWhite, false, false);
  plain([[sector(R - 0.06, R + 0.03, -0.045, 0.012, -e, e), '#e5ebf4']], mTrim);

  /* light towers at the two corners, and the stairs beside them */
  const tower = [], lit = [], steps = [];
  [-1, 1].forEach((sd) => {
    const x = sd * 6.35, z = -0.35;
    lit.push([box(0.86, 5.6, 0.86), '#fff', at(x, 2.9, z)]);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([i, k]) => tower.push([rbox(0.13, 6, 0.13, 0.02, 1), '#dbe2ed', at(x + i * 0.47, 3, z + k * 0.47)]));
    [0.06, 2.9, 5.9].forEach((y) => tower.push([rbox(1.14, 0.16, 1.14, 0.03, 1), '#dbe2ed', at(x, y, z)]));
    for (let k = 0; k < 5; k++) { const a = sd * 0.62; steps.push([sector(R + k * 0.3, R + (k + 1) * 0.3, -1.1, -0.2 - k * 0.17, a - 0.1, a + 0.1, 6), '#c3cddd']); lit.push([sector(R + (k + 1) * 0.3 - 0.03, R + (k + 1) * 0.3 + 0.006, -0.225 - k * 0.17, -0.193 - k * 0.17, a - 0.1, a + 0.1, 6), '#fff']); }
  });
  plain(tower, mTrim); plain(steps, clay('#ffffff')); plain(lit, gWhite, false, false);

  /* behind you: side walls, slatted back wall, curtains and the big screen */
  const w = [], sl = [], cur = [];
  [-1, 1].forEach((sd) => w.push([box(0.5, 12, 7.6), '#fff', at(sd * 7.1, 4.5, 3.6), 0.72]));
  /* side walls: upholstered panels, a door and two upright lights */
  const pads = [], sdoor = [], up = [];
  [-1, 1].forEach((sd) => {
    const x = sd * 6.84; for (let i = 0; i < 5; i++) for (let k = 0; k < 4; k++) { if (i === 1 && k < 2) continue; pads.push([rbox(0.09, 1.36, 0.98, 0.04, 2), (i + k) % 2 ? '#7485ab' : '#8192b6', at(x, 0.95 + k * 1.42, 0.95 + i * 1.04)]); }
    sdoor.push([box(0.06, 2.5, 0.9), '#2f3b58', at(x, 1.25, 1.99)], [box(0.1, 0.07, 1.04), '#c5cfe0', at(x, 2.56, 1.99)], [box(0.1, 2.56, 0.07), '#c5cfe0', at(x, 1.28, 1.47)], [box(0.1, 2.56, 0.07), '#c5cfe0', at(x, 1.28, 2.51)], [box(0.05, 0.04, 0.5), '#dfe5ef', at(x - sd * 0.06, 1.05, 1.99)]);
    up.push([box(0.05, 5.6, 0.04), '#fff', at(x, 3.1, 0.36)], [box(0.05, 0.04, 5.4), '#fff', at(x, 6.02, 3.1)]);
  });
  plain(pads, clay('#ffffff', { roughness: 0.95 })); plain(sdoor, clay('#ffffff', { roughness: 0.45 }), false); plain(up, gWarm, false, false);
  w.push([box(14.4, 12, 0.5), '#fff', at(0, 4.5, 6.35), 0.72]); plain(w, mWall);
  for (let i = 0; i < 74; i++) sl.push([box(0.09, 7.4, 0.12), i % 2 ? '#8d7c6c' : '#9a8877', at(-6.6 + i * 0.181, 3.7, 6.04)]);
  plain(sl, clay('#ffffff', { roughness: 0.6 }));
  [-1, 1].forEach((sd) => { // a curtain in real folds
    const n = 110, h = 14, p = new THREE.PlaneGeometry(2.3, 7.3, n, h), q = p.attributes.position;
    for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i); q.setZ(i, Math.sin(x * 21 + Math.sin(y * 0.7) * 0.5) * 0.1 + Math.sin(x * 9) * 0.05); }
    p.rotateY(Math.PI); p.computeVertexNormals(); cur.push([p, '#2b3a66', at(sd * 5.35, 3.68, 5.7)]);
  });
  plain(cur, clay('#ffffff', { roughness: 0.95, side: THREE.DoubleSide }));
  plain([[rbox(7.3, 4.3, 0.18, 0.05), '#2a3347', at(0, 3.7, 5.86)]], mDark);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(7.05, 4.05), glow('#ffffff', 1, 0.9)); scr.rotation.y = Math.PI; scr.position.set(0, 3.7, 5.755); root.add(scr);
  const draw = (img) => canvasTex(1408, 810, (c, W, H) => {
    const gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#26335c'); gr.addColorStop(1, '#141a30'); c.fillStyle = gr; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { const k = Math.exp(-Math.pow((i - 45) / 22, 2)), hh = 14 + k * 150 * (0.35 + 0.65 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.6))); c.fillStyle = i % 9 === 4 ? '#bfee61' : '#f52d5d'; c.beginPath(); c.rect(132 + i * 12.8, 560 - hh / 2, 5.5, hh); c.fill(); }
    if (img) c.drawImage(img, W / 2 - 330, 210, 660, (660 * img.height) / img.width);
  });
  scr.material.map = draw(); const im = new Image(); im.onload = () => { scr.material.map = draw(im); scr.material.needsUpdate = true; }; im.src = 'img/wordmark.webp';

  /* speakers, floor wedges, a coiled cable, tape marks */
  const k = [], cone = [];
  [-1, 1].forEach((sd) => {
    for (let i = 0; i < 2; i++) { k.push([rbox(0.72, 1.02, 0.6, 0.03), '#39435a', at(sd * 3.95, 0.52 + i * 1.04, 5.2, 0, Math.PI, 0)]); [[0.25, 0.29], [-0.27, 0.16]].forEach(([y, r]) => { cone.push([new THREE.TorusGeometry(r, 0.022, 8, 32), '#8f9bb2', at(sd * 3.95, 0.52 + i * 1.04 - y + 0.02, 4.89)], [new THREE.SphereGeometry(r * 0.94, 24, 10, 0, 6.3, 0, 0.7).rotateX(Math.PI / 2), '#252d3f', at(sd * 3.95, 0.52 + i * 1.04 - y + 0.02, 4.9 + r * 0.72)]); }); }
    const sh = new THREE.Shape([new THREE.Vector2(-0.3, 0), new THREE.Vector2(0.3, 0), new THREE.Vector2(0.3, 0.14), new THREE.Vector2(-0.12, 0.4), new THREE.Vector2(-0.3, 0.3)]);
    const wg = new THREE.ExtrudeGeometry(sh, { depth: 0.66, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 }); wg.translate(0, 0, -0.33); k.push([wg, '#434e67', at(sd * 2.75, 0.012, -2.3, 0, -Math.PI / 2 - sd * 0.5, 0, 0.72)]);
  });
  class Coil extends THREE.Curve { getPoint(t) { const a = t * Math.PI * 13, r = 0.17 + 0.035 * Math.sin(a * 0.37); return t > 0.93 ? V(1.55 + r * Math.cos(a) + (t - 0.93) * 9, 0.012, -0.45 + r * Math.sin(a) + (t - 0.93) * 12) : V(1.55 + r * Math.cos(a), 0.012 + t * 0.045, -0.45 + r * Math.sin(a)); } }
  k.push([new THREE.TubeGeometry(new Coil(), 420, 0.0075, 6), '#232a3a']);
  plain(k, clay('#ffffff', { roughness: 0.55 })); plain(cone, clay('#ffffff', { roughness: 0.4, metalness: 0.3 }), false);
  plain([[box(0.3, 0.004, 0.045), '#f52d5d', at(0, 0.003, -0.55)], [box(0.045, 0.004, 0.3), '#f52d5d', at(0, 0.0035, -0.55)]], clay('#ffffff'), false);
})();

/* seats: one soft, upholstered chair drawn a few hundred times */
const seats = [];
for (let r = 0; r < ROWS; r++) {
  const R = rowR(r), n = Math.floor((A * 2 - 0.1) * R / 0.64);
  for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * (0.64 / R); if (AISLES.some((x) => Math.abs(a - x) * R < 0.95)) continue; seats.push({ p: polar(R + 0.06, a, rowY(r) + RISE), a }); }
}
const inst = (g, m, list, f) => { const o = new THREE.InstancedMesh(g, m, list.length); list.forEach((s, i) => o.setMatrixAt(i, f(s, i))); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; root.add(o); return o; };
inst(merge([
  [rbox(0.5, 0.11, 0.46, 0.05, 1), '#c3cde0', at(0, 0.43, 0.02, -0.05)], [rbox(0.5, 0.58, 0.1, 0.05, 1), '#b7c2d8', at(0, 0.76, -0.25, -0.16), 0.75],
  [rbox(0.055, 0.05, 0.42, 0.02, 1), '#dfe5ef', at(0.29, 0.63, -0.01)], [rbox(0.055, 0.05, 0.42, 0.02, 1), '#dfe5ef', at(-0.29, 0.63, -0.01)],
  [box(0.035, 0.62, 0.3), '#8492ad', at(0.29, 0.3, -0.05), 0.5], [box(0.035, 0.62, 0.3), '#8492ad', at(-0.29, 0.3, -0.05), 0.5],
]), clay('#ffffff', { roughness: 0.9 }), seats, (s) => at(s.p.x, s.p.y, s.p.z, 0, -s.a, 0));

/* the audience: soft clay people who breathe, shift and sit down in a wave */
const crowdU = { uT: { value: 0 }, uFill: { value: 0 } };
const TINT = ['#ffffff', '#e4e9f4', '#b9c6e2', '#8a9cc6', '#5d6f9c', '#f3dfe4', '#d8d2cd'], forms = {};
function person(stand) { // one soft clay figure, seated or standing
  if (forms[stand]) return forms[stand];
  const sp = (r, w, h) => new THREE.SphereGeometry(r, w, h), cap = (r, l) => new THREE.CapsuleGeometry(r, l, 3, 8);
  const body = new THREE.LatheGeometry([[0.01, 0], [0.155, 0.01], [0.165, 0.12], [0.15, 0.26], [0.185, 0.42], [0.17, 0.5], [0.075, 0.555], [0.05, 0.6], [0.05, 0.64]].map(([x, y]) => new THREE.Vector2(x, y)), LOW ? 10 : 14);
  const SK = '#f1f3f8', CL = '#aab6cf', L = '#8f9cb8', u = stand ? 0.4 : 0;
  const top = [[body, CL, at(0, 0.47 + u, -0.08, 0.02, 0, 0, V(1.15, 1, 0.78)), 0.7], [sp(0.112, 14, 10), SK, at(0, 1.2 + u, -0.05, 0, 0, 0, V(0.88, 1.12, 0.98))], [sp(0.118, 12, 8), '#7f8ca8', at(0, 1.225 + u, -0.075, 0, 0, 0, V(0.93, 1.02, 0.95))]];
  const limbs = [-1, 1].flatMap((s) => (stand
    ? [[cap(0.075, 0.36), L, at(s * 0.09, 0.66, -0.07, 0, 0, s * 0.03)], [cap(0.056, 0.38), L, at(s * 0.105, 0.26, -0.08), 0.7], [cap(0.05, 0.1), '#e6e9f1', at(s * 0.11, 0.045, -0.03, 1.57)], [cap(0.046, 0.22), CL, at(s * 0.24, 1.2, -0.07, 0.05, 0, s * 0.14)], [cap(0.038, 0.2), SK, at(s * 0.27, 0.96, -0.03, -0.3, 0, s * 0.02)]]
    : [[cap(0.07, 0.34), L, at(s * 0.1, 0.53, 0.13, 1.5, 0, 0)], [cap(0.052, 0.36), L, at(s * 0.1, 0.27, 0.34, -0.06, 0, 0), 0.6], [cap(0.046, 0.2), CL, at(s * 0.235, 0.83, -0.05, 0.25, 0, s * 0.16)], [cap(0.038, 0.2), SK, at(s * 0.16, 0.67, 0.1, 1.35, 0, s * 0.55)]]));
  return (forms[stand] = merge([...top, ...limbs]));
}
/* list: { p, a: which way they face (0 is toward you), c: tint }. `near` is the middle of the wave they arrive in */
function people(list, { stand = false, shadow = false, spread = 22, near = [0, -4], turn = 0.32 } = {}) {
  const m = clay('#ffffff', { roughness: 0.85 }), f = (x) => x.toFixed(3);
  const bend = (sh) => {
    sh.uniforms.uT = crowdU.uT; sh.uniforms.uFill = crowdU.uFill;
    sh.vertexShader = 'uniform float uT,uFill;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 ip=instanceMatrix[3].xyz; float ph=fract(sin(dot(ip.xz,vec2(12.98,78.23)))*43758.5)*6.283;
      float k=clamp(uFill*1.9-length(ip.xz-vec2(${f(near[0])},${f(near[1])}))/${f(spread)}-ph*.03,0.,1.); k=k*k*(3.-2.*k);
      float up=smoothstep(${stand ? '.3,1.5' : '.45,1.2'},position.y), hd=smoothstep(${stand ? '1.42,1.5' : '1.02,1.1'},position.y);
      transformed.x+=sin(uT*.55+ph)*.022*up; transformed.z+=sin(uT*.8+ph*1.7)*.014*up;
      float t=sin(uT*.31+ph*2.)*${f(turn)}*hd; transformed.xz=mat2(cos(t),-sin(t),sin(t),cos(t))*transformed.xz;
      transformed*=vec3(mix(.6,1.,k),k,mix(.6,1.,k)); if(k<.01) transformed=vec3(0.,-9.,0.);`);
  };
  m.onBeforeCompile = bend; m.customProgramCacheKey = () => 'people' + stand + spread + near + turn;
  const o = inst(person(stand), m, list, (s) => at(s.p.x, s.p.y, s.p.z, 0, s.a, 0, V(0.96 + rnd() * 0.1, 0.93 + rnd() * 0.14, 1))), c = new THREE.Color();
  list.forEach((s, i) => o.setColorAt(i, c.set(s.c || TINT[Math.floor(rnd() * TINT.length)]))); o.castShadow = shadow; o.userData.people = true;
  return o;
}
people(seats.filter(() => rnd() < 0.88).map((s) => ({ p: s.p, a: -s.a })));

/* the navy table, with what a speaker leaves on it */
const TZ = -1.75, TY = 0.8;
(function table() {
  const navy = new THREE.MeshPhysicalMaterial({ color: '#0b1533', roughness: 0.34, roughnessMap: noiseT, clearcoat: 0.55, clearcoatRoughness: 0.22 }); navy.userData.env = 1; roomMats.push(navy);
  const top = mesh(rbox(2.5, 0.09, 0.86, 0.025, 4), navy); top.position.set(0, TY - 0.045, TZ);
  /* its top: dark lacquer over a fine grain, with an inlaid line */
  const gT = (rough) => canvasTex(2048, 700, (c, w, h) => { c.fillStyle = rough ? '#6a6a6a' : '#101c42'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const y = rnd() * h, x = rnd() * w, l = 200 + rnd() * 900, v = rnd(); c.strokeStyle = rough ? `rgba(${v > 0.5 ? 255 : 0},${v > 0.5 ? 255 : 0},${v > 0.5 ? 255 : 0},.045)` : `rgba(${v > 0.5 ? '70,92,150' : '2,5,18'},${0.02 + rnd() * 0.05})`; c.lineWidth = 0.6 + rnd() * 1.6; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + l * 0.3, y + rnd() * 7 - 3, x + l * 0.6, y + rnd() * 7 - 3, x + l, y + rnd() * 8 - 4); c.stroke(); } c.strokeStyle = rough ? '#222' : '#5c6fa8'; c.lineWidth = 3; c.strokeRect(44, 44, w - 88, h - 88); }, { data: rough });
  const lac = new THREE.MeshPhysicalMaterial({ map: gT(false), roughnessMap: gT(true), roughness: 0.75, clearcoat: 0.6, clearcoatRoughness: 0.16 }); lac.userData.env = 0.75; roomMats.push(lac);
  const lid = mesh(new THREE.PlaneGeometry(2.44, 0.8).rotateX(-Math.PI / 2), lac, false); lid.position.set(0, TY + 0.0004, TZ);
  plain([[rbox(2.38, 0.68, 0.74, 0.02), '#22284a', at(0, 0.37, TZ), 0.55], [box(2.3, 0.05, 0.66), '#10152a', at(0, 0.025, TZ)], [box(0.008, 0.6, 0.76), '#0c1126', at(-0.4, 0.38, TZ)], [box(0.008, 0.6, 0.76), '#0c1126', at(0.4, 0.38, TZ)]], clay('#ffffff', { roughness: 0.5 }));
  plain([[box(2.38, 0.008, 0.744), '#fff', at(0, 0.722, TZ)]], glow('#f52d5d', 1.5, 1.5), false, false);
  /* cue cards */
  const card = (title, lines) => canvasTex(512, 340, (c, w, h) => { c.fillStyle = '#f7f5f0'; c.fillRect(0, 0, w, h); c.fillStyle = '#f52d5d'; c.fillRect(34, 76, w - 68, 3); c.fillStyle = '#1b2136'; c.font = '600 34px Poppins, sans-serif'; c.fillText(title, 34, 58); c.font = '400 25px Poppins, sans-serif'; c.fillStyle = '#40485f'; lines.forEach((l, i) => c.fillText(l, 34, 126 + i * 46)); });
  const face = card('My topic', ['1. Breathe in, look up', '2. Say hello', '3. One idea at a time', '4. Thank them']);
  [[0.5, 0.05, -0.28], [0.52, 0.055, -0.16], [0.49, 0.03, -0.06]].forEach(([x, z, r], i) => { const m = new THREE.MeshStandardMaterial({ roughness: 0.9, map: i === 2 ? face : null, color: '#b9b6b0' }); const e = new THREE.MeshStandardMaterial({ color: '#a5a29c' }); const o = mesh(box(0.152, 0.0016, 0.1), [e, e, m, e, e, e]); o.position.set(x, TY + 0.001 + i * 0.0018, TZ + z); o.rotation.y = r; });
  /* a glass of water */
  const gl = new THREE.MeshPhysicalMaterial({ color: '#7f97c4', roughness: 0.04, transparent: true, opacity: 0.2, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.1 });
  const v2 = (l) => l.map(([x, y]) => new THREE.Vector2(x, y));
  const glass = mesh(new THREE.LatheGeometry(v2([[0, 0.002], [0.029, 0.002], [0.031, 0.006], [0.037, 0.125], [0.0385, 0.126], [0.0375, 0.124], [0.0315, 0.012], [0, 0.011]]), 40), gl, false, false); glass.position.set(-0.44, TY, TZ - 0.12);
  const water = mesh(new THREE.LatheGeometry(v2([[0, 0.012], [0.031, 0.013], [0.0351, 0.084], [0, 0.084]]), 40), new THREE.MeshPhysicalMaterial({ color: '#5f7fb8', roughness: 0.02, transparent: true, opacity: 0.38, depthWrite: false, envMapIntensity: 0.9 }), true, false); water.position.copy(glass.position);
  const cm = mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.006, 40), clay('#8b98b4', { vertexColors: false })); cm.position.set(-0.44, TY + 0.001, TZ - 0.12); glass.position.y += 0.004; water.position.y += 0.004;
})();

/* a beam in the air for when the house lights go down */
const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 1.7, 5.9, 48, 1, true), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { o: { value: 0 } },
  vertexShader: 'varying vec2 u;varying vec3 n,e;void main(){u=uv;vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);e=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
  fragmentShader: 'varying vec2 u;varying vec3 n,e;uniform float o;void main(){float k=pow(abs(dot(normalize(n),normalize(e))),2.2);gl_FragColor=vec4(vec3(1.,.93,.84)*k*pow(u.y,1.6)*o,1.);}' }));
shaft.position.set(-0.6, 2.95, -1.0); shaft.rotation.set(-0.3, 0, -0.27, 'XYZ'); root.add(shaft);

if (EMBED) await breathe();
/* ---------------------------------------------------------- microphone
   Real size, in metres. The grille is woven: every wire is its own tube,
   passing over and under the next. */
const BALL = 0.0262;
function weave(top, cells, seg, sides) {
  const P = [], N = [], I = [], H = Math.PI / 2, step = Math.PI / cells, wr = 0.00036, amp = 0.0003;
  const neck = 0.74, p = V(0, 0, 0), q = V(0, 0, 0), nrm = V(0, 0, 0), b = V(0, 0, 0), T = V(0, 0, 0);
  const place = (u, v, h, out) => { const r = Math.hypot(u, v) || 1e-6, s = Math.sin(r) / r, c = Math.cos(r); out.set(u * s, top ? c * 0.96 : -c, v * s); return out.multiplyScalar(BALL + h); };
  for (let f = 0; f < 2; f++) for (let w = 0; w < cells; w++) {
    const c = -H + (w + 0.5) * step, half = Math.sqrt(Math.max(0, H * H - c * c)), n = Math.ceil((half * 2) / step * seg); let prev = -1;
    for (let k = 0; k <= n; k++) {
      const d = -half + (2 * half * k) / n; if (!top && Math.hypot(c, d) < neck) { prev = -1; continue; }
      const hh = (x) => amp * Math.cos((Math.PI * (x + H)) / step + (w + f) * Math.PI);
      const go = (x, out) => (f ? place(x, c, hh(x), out) : place(c, x, hh(x), out));
      go(d, p); go(d + step * 0.12, q); T.copy(q).sub(p).normalize(); nrm.copy(p).normalize(); b.crossVectors(T, nrm).normalize(); nrm.crossVectors(b, T);
      const base = P.length / 3;
      for (let s = 0; s < sides; s++) { const a = (s / sides) * Math.PI * 2, x = Math.cos(a), y = Math.sin(a), nx = nrm.x * x + b.x * y, ny = nrm.y * x + b.y * y, nz = nrm.z * x + b.z * y; P.push(p.x + nx * wr, p.y + ny * wr, p.z + nz * wr); N.push(nx, ny, nz); }
      if (prev >= 0) for (let s = 0; s < sides; s++) { const t = (s + 1) % sides; I.push(prev + s, base + s, prev + t, prev + t, base + s, base + t); }
      prev = base;
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g;
}
const mic = new THREE.Group(), micParts = {};
(function buildMic() {
  const M = (c, o) => new THREE.MeshPhysicalMaterial({ color: c, fog: false, ...o });
  const steel = M('#d5dae3', { metalness: 1, roughness: 0.3, envMapIntensity: 1.25, side: THREE.DoubleSide });
  const fine = canvasTex(512, 512, grain(128, 60, (g, w, h) => { for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${rnd() > 0.5 ? 255 : 0},${rnd() > 0.5 ? 255 : 0},128,.05)`; g.fillRect(0, rnd() * h, w, 1); } }), { data: 1, rep: [3, 3] });
  const satin = M('#a9b0bf', { metalness: 0.88, roughness: 0.5, roughnessMap: fine, bumpMap: fine, bumpScale: 0.25, clearcoat: 0.35, clearcoatRoughness: 0.45 });
  const black = M('#14161c', { metalness: 0.3, roughness: 0.48 }), chrome = M('#eef1f6', { metalness: 1, roughness: 0.12 }), gold = M('#f0c261', { metalness: 1, roughness: 0.2 }), pink = M('#f52d5d', { metalness: 0.6, roughness: 0.3, emissive: '#f52d5d', emissiveIntensity: 0.35 });
  const add = (g, m, y = 0, par = mic) => { const o = new THREE.Mesh(g, m); o.position.y = y; o.castShadow = true; par.add(o); return o; };
  const lathe = (l, n = 72) => new THREE.LatheGeometry([...l].reverse().map(([x, y]) => new THREE.Vector2(x / 1000, y / 1000)), n);

  /* head: foam, woven steel, a flat band; and a plain textured twin for far away */
  const head = new THREE.Group(); mic.add(head);
  const foam = add(new THREE.SphereGeometry(BALL * 0.95, 48, 32), new THREE.MeshStandardMaterial({ color: '#1d1e24', roughness: 1, bumpMap: noiseT, bumpScale: 1.2, fog: false }), 0, head);
  const close = new THREE.Group(); head.add(close);
  const cells = LOW ? 46 : 54; add(weave(true, cells, LOW ? 2 : 3, LOW ? 3 : 5), steel, 0, close); add(weave(false, cells, LOW ? 2 : 3, LOW ? 3 : 5), steel, 0, close);
  const wv = (data) => canvasTex(256, 256, (g, w) => { g.fillStyle = data ? '#000' : '#15171d'; g.fillRect(0, 0, w, w); const c = 32; for (let i = 0; i < 8; i++) for (let k = 0; k < 8; k++) { const h = (i + k) % 2; for (const o of h ? [0, 1] : [1, 0]) { const gr = o ? g.createLinearGradient(0, k * c + 6, 0, k * c + 26) : g.createLinearGradient(i * c + 6, 0, i * c + 26, 0); gr.addColorStop(0, '#59606f'); gr.addColorStop(0.5, '#fff'); gr.addColorStop(1, '#59606f'); g.fillStyle = gr; o ? g.fillRect(i * c - 4, k * c + 7, c + 8, 18) : g.fillRect(i * c + 7, k * c - 4, 18, c + 8); } } }, { rep: [14, 7], data });
  const far = add(new THREE.SphereGeometry(BALL, 48, 32), M('#cfd5df', { metalness: 0.85, roughness: 0.38, map: wv(0), bumpMap: wv(1), bumpScale: 1.5 }), 0, head);
  add(lathe([[26.1, -1.9], [27.1, -1.6], [27.3, -1], [27.3, 1], [27.1, 1.6], [26.1, 1.9]], 96), chrome, 0, head);
  Object.assign(micParts, { close, far });

  /* collar with a knurled grip, then the pink ring */
  const kn = new THREE.CylinderGeometry(0.0193, 0.0191, 0.0062, 240, 1, true), kp = kn.attributes.position;
  for (let i = 0; i < kp.count; i++) { const a = Math.atan2(kp.getZ(i), kp.getX(i)), r = 1 + 0.018 * Math.sign(Math.sin(a * 60)); kp.setX(i, kp.getX(i) * r); kp.setZ(i, kp.getZ(i) * r); } kn.computeVertexNormals();
  add(lathe([[17, -17.5], [18.8, -18.1], [19.4, -18.8], [19.4, -19.6], [18.9, -20], [18.9, -26.6], [19.4, -27], [19.4, -28], [18.6, -28.8]]), chrome); add(kn, black, -0.0233);
  add(lathe([[18.4, -28.7], [18.9, -29.1], [18.9, -30.5], [18.4, -30.9]]), pink);
  /* the body: a long taper with a slight waist, and a groove near the end */
  const prof = [[18.3, -30.8], [18.5, -31.4], [18.4, -33], [17.9, -44], [17.1, -62], [16.2, -84], [15.3, -106], [14.6, -126], [14.1, -142], [13.95, -147], [13.3, -147.5], [13.3, -148.5], [13.9, -149], [13.8, -161], [13.2, -162.6], [12.2, -163.2]];
  const rAt = (y) => { for (let i = 1; i < prof.length; i++) if (y >= prof[i][1]) { const a = prof[i - 1], b = prof[i], t = (y - a[1]) / (b[1] - a[1] || 1); return a[0] + (b[0] - a[0]) * t; } return 13; };
  add(lathe(prof, 96), satin);
  /* the socket: rim, cup, three gold pins and the key */
  add(lathe([[12.3, -163.1], [11.6, -163.4], [10.9, -163], [10.7, -152], [0, -152]]), black).material.side = THREE.DoubleSide;
  add(lathe([[12.5, -162.9], [12.2, -163.7], [11.3, -163.7], [11, -162.9]]), chrome);
  for (let i = 0; i < 3; i++) { const a = (i * 2 * Math.PI) / 3 + 0.5, p = add(new THREE.CapsuleGeometry(0.0012, 0.008, 4, 12), gold, -0.1565); p.position.x = Math.cos(a) * 0.0056; p.position.z = Math.sin(a) * 0.0056; }
  add(rbox(0.0035, 0.009, 0.002, 0.0004), black, -0.157).position.z = 0.0098;

  /* lettering, printed on the curve of the body */
  const decal = (w, y0, y1, tw, th, draw) => { const r0 = (rAt(y0) + 0.06) / 1000, r1 = (rAt(y1) + 0.06) / 1000, a = w / ((r0 + r1) * 500); const g = new THREE.CylinderGeometry(r0, r1, (y0 - y1) / 1000, 24, 1, true, -a / 2, a); return add(g, M('#ffffff', { map: canvasTex(tw, th, draw), transparent: true, roughness: 0.5, metalness: 0.2, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), (y0 + y1) / 2000); };
  decal(10, -84, -132, 200, 960, (g, w, h) => { g.translate(w / 2, h / 2); g.rotate(-Math.PI / 2); g.fillStyle = '#171a24'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '700 128px Sora, Poppins, sans-serif'; g.letterSpacing = '26px'; g.fillText('FURY', 0, 0); });
  decal(6, -151.5, -158.5, 300, 300, (g, w) => { g.strokeStyle = g.fillStyle = '#20242f'; g.lineWidth = 12; g.beginPath(); for (let i = 0; i <= 60; i++) { const a = (i / 60) * Math.PI * 2, r = 62 * (1 + Math.cos(a)); g[i ? 'lineTo' : 'moveTo'](w / 2 + Math.sin(a) * r, 230 - Math.cos(a) * r); } g.stroke(); }).rotation.y = Math.PI;

  /* switch: a recessed plate, two screws, a slider you can push, a light */
  const sw = new THREE.Group(); sw.position.set(0, -0.056, rAt(-56) / 1000 - 0.0006); sw.rotation.x = 0.045; mic.add(sw);
  const pl = (g, m, x, y, z) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = true; sw.add(o); return o; };
  pl(rbox(0.0098, 0.029, 0.0022, 0.0009, 3), black, 0, 0, 0); pl(rbox(0.0052, 0.0135, 0.0006, 0.0002), M('#050608', { roughness: 0.9 }), 0, 0.001, 0.00115);
  [-1, 1].forEach((s) => { pl(new THREE.CylinderGeometry(0.0014, 0.0014, 0.0005, 20).rotateX(Math.PI / 2), chrome, 0, s * 0.0116 + 0.0004, 0.00125); pl(box(0.0021, 0.0004, 0.0003), black, 0, s * 0.0116 + 0.0004, 0.00142).rotation.z = 0.6 * s; });
  const knob = new THREE.Group(); sw.add(knob); knob.position.set(0, -0.002, 0.0019);
  for (let i = 0; i < 5; i++) { const o = new THREE.Mesh(rbox(0.0044, 0.0011, 0.0016 - Math.abs(i - 2) * 0.00025, 0.0003), satin); o.position.y = (i - 2) * 0.00115; knob.add(o); }
  const kb = new THREE.Mesh(rbox(0.0046, 0.0064, 0.001, 0.0003), black); kb.position.z = -0.0005; knob.add(kb);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.0011, 16, 12), new THREE.MeshBasicMaterial({ color: '#3a1420', fog: false })); led.position.set(0, 0.0205, 0.0003); sw.add(led);
  const swHit = new THREE.Mesh(box(0.016, 0.042, 0.012), new THREE.MeshBasicMaterial({ visible: false })); sw.add(swHit);

  /* the pink outline from the customise screen: the silhouette, slightly grown */
  const outline = new THREE.Mesh(lathe([...Array.from({ length: 24 }, (_, i) => { const a = (i / 23) * 2.36; return [Math.sin(a) * 27.9, Math.cos(a) * 27.6]; }), [20.5, -28.6], [20, -31], [19.4, -44], [17.7, -84], [16.1, -126], [15.3, -149], [15.2, -161], [13.8, -165], [0, -165]], 64), new THREE.MeshBasicMaterial({ color: '#f52d5d', side: THREE.BackSide, transparent: true, fog: false, toneMapped: false })); mic.add(outline);
  const hit = new THREE.Mesh(new THREE.CapsuleGeometry(0.034, 0.15, 4, 10), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = -0.068; mic.add(hit);
  Object.assign(micParts, { outline, hit, swHit, knob, led, on: false });
  root.add(mic);
})();
const MID0 = V(0, -0.07, 0); // the middle of the mic, which is what you circle
const REST = { p: V(0.09, TY + BALL + 0.0008, TZ + 0.06), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.16, -Math.PI / 2 + 0.082, 'YXZ')) };
const HELD = { p: V(0, 1.5, TZ), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.16, 0.1, 0.2)) };

/* the thing you can pick up. Each session has its own; the mic is the first */
const micItem = { g: mic, rest: REST, held: HELD, mid: MID0, r: 0.33, zoom: [0.13, 0.85], hit: micParts.hit, tapHit: micParts.swHit, outline: micParts.outline.material, name: 'microphone', doing: 'its switch', grip: { at: [0, -0.114, 0], pose: 0 },
  tap() { micParts.on = !micParts.on; micParts.led.material.color.set(micParts.on ? '#c8ff5a' : '#3a1420'); if (audio) audio.thump(); },
  tick(T, dt, near) { if (near !== micParts.near) { micParts.near = near; micParts.close.visible = near; micParts.far.visible = !near; } micParts.knob.position.y = damp(micParts.knob.position.y, micParts.on ? 0.0042 : -0.0022, 16, dt); } };
/* how each world is lit: by day, and with the second setting switched on */
const hallGround = (x, z) => {
  const r = Math.hypot(x, CZ - z), a = Math.atan2(x, CZ - z); if (z > 5.3) return null; if (r < 7.3 || z > 0) return Math.abs(x) < 6.45 && r < 7.3 ? 0 : Math.abs(x) < 6.45 && z > 0 ? 0 : null;
  if (r < 9.05) { if (Math.abs(Math.abs(a) - 0.62) < 0.075) return -clamp((r - 7.3) / 1.5); return r > 7.75 && Math.abs(a) < 0.8 ? -1 : null; }
  if (r < R0 - 0.55) return Math.abs(a) < 0.8 ? -1 : null; const end = rowR(ROWS) - 0.42; if (r > end + 0.1) return r < RB - 0.35 && Math.abs(a) < A - 0.04 ? rowY(ROWS) : null;
  return AISLES.some((b) => Math.abs(a - b) * r < 0.5) ? Math.min(rowY(ROWS), -1 + Math.max(0, (r - (R0 - 0.9)) / DR) * RISE) : null;
};
const hallWorld = { ground: hallGround, area: [-22, 22, -22, 6], low: -1, high: 4, root: hall, item: micItem, roomMats, glowMats, refl: 'cool', fog: [14, 46], sun: [[-9, 15, 6], [1, 0, -7], 20, 17], key: [[-1.6, 5.6, 0.4], [0, 0.8, -1.75], 0.42],
  day: { air: '#9dabc6', hemi: ['#e9f0ff', '#7d8aa8', 0.72], sun: ['#fff1e0', 1.75], key: ['#fff3df', 26], env: 1 }, night: { air: '#0b1022', hemi: ['#e9f0ff', '#7d8aa8', 0.05], sun: ['#fff1e0', 0], key: ['#fff3df', 86], env: 0.07 },
  tick(T, dt, dark) { shaft.material.uniforms.o.value = 0.3 * dark; shaft.visible = dark > 0.01; } };
let world = hallWorld, item = micItem;

if (EMBED) await breathe();
/* ---------------------------------------------------------- controller */
/* a Quest 2 controller, after the product photos on the Fury page: a dark oval
   face, a wide flat band that rises in front of it, and a grip that drops away */
const hand = new THREE.Group(), tip = new THREE.Object3D(), pad = {};
(function () {
  const M = (o) => new THREE.MeshPhysicalMaterial({ fog: false, ...o }), w = M({ color: '#c6cad6', roughness: 0.46, clearcoat: 0.25, clearcoatRoughness: 0.4, side: THREE.DoubleSide }), d = M({ color: '#1b1c21', roughness: 0.55 }), k = M({ color: '#0e0f12', roughness: 0.38, clearcoat: 0.4 }), g2 = M({ color: '#c9cdd6', roughness: 0.5 });
  const a = (g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, to = hand) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); to.add(o); return o; };
  /* a skin pulled over rings of points */
  const loft = (rows, cols, f, closed) => { const pos = [], idx = []; for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) pos.push(...f(i / rows, (j / cols) * Math.PI * 2)); for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const n = i * (cols + 1) + j, m = n + cols + 1; idx.push(n, m, n + 1, m, m + 1, n + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const q = g.attributes.normal, v = V(0, 0, 0), u = V(0, 0, 0), join = (x, y) => { v.fromBufferAttribute(q, x); u.fromBufferAttribute(q, y); v.add(u).normalize(); q.setXYZ(x, v.x, v.y, v.z); q.setXYZ(y, v.x, v.y, v.z); }; for (let i = 0; i <= rows; i++) join(i * (cols + 1), i * (cols + 1) + cols); if (closed) for (let j = 0; j <= cols; j++) join(j, rows * (cols + 1) + j); return g; };
  const key = (t, l) => { let i = 1; while (i < l.length - 1 && l[i][0] < t) i++; const A = l[i - 1], B = l[i], u = smooth(clamp((t - A[0]) / (B[0] - A[0]))); return A.slice(1).map((x, n) => x + (B[n + 1] - x) * u); };
  /* grip: y, z, half width, half depth */
  const G = [[0, 0.002, 0, 0.0325, 0.0300], [0.1, -0.007, 0.002, 0.0305, 0.0285], [0.3, -0.026, 0.011, 0.0185, 0.0215], [0.6, -0.062, 0.031, 0.0170, 0.0215], [0.88, -0.098, 0.050, 0.0155, 0.0190], [0.97, -0.107, 0.055, 0.0100, 0.0125], [1, -0.1095, 0.0565, 0.0004, 0.0004]];
  a(loft(60, 44, (t, q) => { const [y, z, rx, rz] = key(t, G); const lean = clamp(t * 2.2) * 0.45; return [Math.cos(q) * rx, y - Math.sin(q) * rz * Math.sin(lean) * 0.9, z + Math.sin(q) * rz * Math.cos(lean * 0.6)]; }), w);
  /* face plate, stick, buttons */
  const f = new THREE.Group(); f.position.y = 0.003; f.rotation.x = 0.1; hand.add(f);
  const plate = a(new THREE.LatheGeometry([[1, 0], [0.975, 0.0016], [0.9, 0.0024], [0, 0.0026]].map((p) => new THREE.Vector2(...p)), 72), d, 0, 0, 0, 0, 0, 0, f); plate.scale.set(0.0315, 1, 0.029);
  const stick = new THREE.Group(); stick.position.set(0.0095, 0.0025, -0.004); f.add(stick); a(new THREE.TorusGeometry(0.0088, 0.0011, 10, 40), k, 0.0095, 0.0027, -0.004, Math.PI / 2, 0, 0, f);
  a(new THREE.LatheGeometry([[0, 0.0005], [0.0068, 0], [0.0045, 0.0035], [0.0036, 0.006], [0.0062, 0.0074], [0.0078, 0.0088], [0.0077, 0.0101], [0.0062, 0.0106], [0.0045, 0.0099], [0, 0.0094]].map((p) => new THREE.Vector2(...p)), 40), k, 0, 0, 0, 0, 0, 0, stick);
  const cap = (t) => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#17181c'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#c9ccd4'; x.font = '600 34px Sora, Arial, sans-serif'; x.textAlign = 'center'; x.fillText(t, 32, 44); const m = new THREE.CanvasTexture(c); m.colorSpace = THREE.SRGBColorSpace; return M({ map: m, roughness: 0.4 }); };
  [['B', -0.0125, -0.0075], ['A', -0.0085, 0.0065]].forEach(([t, x, z]) => a(new THREE.CylinderGeometry(0.0046, 0.0048, 0.0028, 36), [k, cap(t), k], x, 0.0036, z, 0, 0, 0, f)); a(new THREE.CylinderGeometry(0.0027, 0.0027, 0.001, 28), k, 0.0065, 0.0029, 0.0165, 0, 0, 0, f);
  /* the band: wide and flat, widest at the front */
  const ring = new THREE.Group(); ring.position.set(0, 0.0185, -0.0125); ring.rotation.x = 0.56; hand.add(ring);
  a(loft(110, 20, (t, q) => { const A = t * Math.PI * 2, front = (1 - Math.cos(A)) / 2, h = 0.0085 + 0.0055 * front, c = Math.cos(q), n = Math.sin(q), R = 0.0475 + Math.sign(c) * Math.abs(c) ** 0.6 * 0.0024 - n * 0.0016; return [Math.sin(A) * R * 1.03, Math.sign(n) * Math.abs(n) ** 0.7 * h, Math.cos(A) * R]; }, true), w, 0, 0, 0, 0, 0, 0, ring);
  const mark = a(new THREE.TorusGeometry(0.0034, 0.0006, 8, 32), g2, 0, 0.001, -0.0454, 0, 0, 0, ring); mark.scale.set(1.5, 0.8, 0.6);
  /* trigger under the front edge, grip button on the inner side */
  const tr = new THREE.Group(); tr.position.set(0, -0.006, -0.018); hand.add(tr); a(rbox(0.017, 0.022, 0.016, 0.0065, 5), g2, 0, -0.009, -0.006, 0.35, 0, 0, tr);
  const gr = a(rbox(0.006, 0.013, 0.02, 0.0029, 4), g2, -0.0165, -0.04, 0.014, 0.5); pad.stick = stick; pad.trigger = tr; pad.grip = gr;
  tip.position.set(0, 0, -0.062); hand.add(tip); camera.add(hand);
})();

if (EMBED) await breathe();
/* -------------------------------------------- the headset, from inside it */
const quest = new THREE.Group();
const LENS = 0.0325, LR = 0.0245;
(function () {
  const line = (k, dx = 0) => { const s = new THREE.Shape(), x = 0.083 * k + dx, t = 0.046 * k + dx, b = -0.05 * k - dx; s.moveTo(-x, 0.008); s.bezierCurveTo(-x, t * 0.9, -x * 0.82, t, -x * 0.55, t); s.lineTo(x * 0.55, t); s.bezierCurveTo(x * 0.82, t, x, t * 0.9, x, 0.008); s.bezierCurveTo(x, b * 0.9, x * 0.8, b, x * 0.5, b); s.bezierCurveTo(x * 0.24, b, x * 0.2, b * 0.44, 0, b * 0.42); s.bezierCurveTo(-x * 0.2, b * 0.44, -x * 0.24, b, -x * 0.5, b); s.bezierCurveTo(-x * 0.8, b, -x, b * 0.9, -x, 0.008); return s; };
  const S = (c, r, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, fog: false, ...o });
  const add = (g, m, z = 0) => { const o = new THREE.Mesh(g, m); o.position.z = z; quest.add(o); return o; };
  const holed = (out, k) => { [-1, 1].forEach((s) => { const h = new THREE.Path(); h.absarc(s * LENS, 0, k, 0, Math.PI * 2, true); out.holes.push(h); }); return out; };
  /* darkness around it */
  const dark = new THREE.Shape([[-3, -3], [3, -3], [3, 3], [-3, 3]].map((p) => new THREE.Vector2(...p))); dark.holes.push(new THREE.Path(line(0.98).getPoints(24)));
  add(new THREE.ShapeGeometry(dark), new THREE.ShaderMaterial({ vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 p;void main(){float d=length(p*vec2(.8,1.25));vec3 c=mix(vec3(.15,.13,.24),vec3(.047,.047,.06),smoothstep(.03,.2,d));gl_FragColor=vec4(c,1.);}' }), -0.03);
  const ring = (a, b, depth) => { const s = line(a), h = new THREE.Path(line(b).getPoints(30).reverse()); s.holes.push(h); return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.0016, bevelThickness: 0.0016, bevelSegments: 4, curveSegments: 30 }); };
  add(ring(1.13, 1.0, 0.016), S('#e3e6ed', 0.45), -0.03); // white shell
  const pts = line(1.0).getPoints(40).slice(0, -1).map((p) => V(p.x, p.y, 0));
  const knit = canvasTex(64, 64, (g, w) => { g.fillStyle = '#777'; g.fillRect(0, 0, w, w); g.fillStyle = '#bbb'; for (let i = 0; i < 8; i++) for (let k = 0; k < 8; k++) if ((i + k) % 2) g.fillRect(i * 8, k * 8, 7, 7); }, { rep: [90, 9], data: 1 });
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 260, 0.0078, 18, true), S('#2c2d35', 0.95, { bumpMap: knit, bumpScale: 1.2 }), 0); // the foam you press your face to
  add(ring(0.985, 0.95, 0.034), S('#15161b', 0.8), -0.036);
  add(new THREE.ExtrudeGeometry(holed(line(0.97), LR + 0.002), { depth: 0.002, bevelEnabled: false, curveSegments: 48 }), S('#101116', 0.75, { bumpMap: noiseT, bumpScale: 0.6 }), -0.038);
  [-1, 1].forEach((s) => {
    const l = new THREE.LatheGeometry([[LR, -0.006], [LR, 0.006], [LR + 0.0012, 0.0078], [LR + 0.003, 0.0078], [LR + 0.0036, 0.006], [LR + 0.0036, 0.004], [LR + 0.005, 0.0035], [LR + 0.005, 0]].map((p) => new THREE.Vector2(...p)), 72); l.rotateX(Math.PI / 2);
    const o = add(l, S('#24262e', 0.38, { side: THREE.DoubleSide }), -0.036); o.position.x = s * LENS;
    const g = new THREE.Mesh(new THREE.CircleGeometry(LR, 64), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;void main(){float r=length(u);float a=smoothstep(.55,1.,r);float s=smoothstep(.16,.0,abs(length(u-vec2(-.25,.3))-.62))*smoothstep(.1,.9,u.y-u.x)*.22;float rg=.05*smoothstep(.02,.0,abs(fract(r*9.)-.5)-.42)*r;gl_FragColor=vec4(mix(vec3(.75,.68,1.),vec3(.1,.05,.3),a),a*.62+s+rg);}' })); g.position.set(s * LENS, 0, -0.035); quest.add(g);
  });
  add(rbox(0.012, 0.004, 0.003, 0.001), S('#2d2f38', 0.4), -0.034).position.y = 0.03;
  /* straps running off to the sides and over the top */
  [-1, 1].forEach((s) => { const o = add(rbox(0.05, 0.02, 0.005, 0.002), S('#22232a', 0.9), -0.012); o.position.x = s * 0.118; o.rotation.y = -s * 0.5; }); const t = add(rbox(0.03, 0.05, 0.004, 0.002), S('#22232a', 0.9), -0.014); t.position.y = 0.078; t.rotation.x = 0.4;
  camera.add(quest);
})();
[hand, quest].forEach((g) => g.traverse((o) => o.layers.set(NEAR)));
const itemLayer = (n) => { item.layer = n; item.g.traverse((o) => o.layers.set(n)); };

/* every item gets a hand shaped to it, made once, when its room is */
function glove(it) {
  if (it.glove) return; const { at: p = [0, 0, 0], ry = 0, rz = 0, ...shape } = it.grip || {}, h = makeHand(THREE, { ...shape, fine: LOW ? 0 : 1 }), g = new THREE.Group(), slide = new THREE.Group();
  g.position.set(...p); g.rotation.set(0, ry, rz); slide.add(h); g.add(slide); g.visible = false; it.g.add(g); it.glove = g; it.slide = slide; it.away = h.userData.away; g.traverse((o) => { o.userData.ghost = true; });
}
if (EMBED) await breathe();
/* ------------------------------------------------------- putting it on screen */
const RT = (s) => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: s, depthBuffer: s > 0 });
const rtRoom = RT(4), rtA = RT(0), rtB = RT(0);
const quad = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)).setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2))); quad.frustumCulled = false;
const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), flatScene = new THREE.Scene(); flatScene.add(quad);
const pass = (u, f) => new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'varying vec2 v;' + f });
const pBright = pass({ t: { value: null }, px: { value: new THREE.Vector2() } }, 'uniform sampler2D t;uniform vec2 px;void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec3 s=min(texture2D(t,v+px*(vec2(i%2,i/2)*2.-1.)).rgb,6.);c+=s*smoothstep(1.15,2.1,max(s.r,max(s.g,s.b)));}gl_FragColor=vec4(c*.25,1.);}');
const pBlur = pass({ t: { value: null }, d: { value: new THREE.Vector2() } }, 'uniform sampler2D t;uniform vec2 d;void main(){vec3 c=texture2D(t,v).rgb*.16;float w=.15;for(int i=1;i<8;i++){float f=float(i);float k=w*exp(-f*f*.045);c+=(texture2D(t,v+d*f*1.6).rgb+texture2D(t,v-d*f*1.6).rgb)*k;}gl_FragColor=vec4(c*.66,1.);}');
const pOut = pass({ t: { value: null }, b: { value: null }, blur: { value: 0 }, asp: { value: 1 }, glowK: { value: 0.5 } }, `uniform sampler2D t,b;uniform float blur,asp,glowK;
  void main(){vec3 c=texture2D(t,v).rgb;
  if(blur>.0004){float a=.4;float n=1.;for(int i=1;i<${LOW ? 20 : 25};i++){float f=float(i);float r=sqrt(f/${LOW ? 20 : 25}.)*blur;float th=f*2.39996+a;vec3 s=min(texture2D(t,v+vec2(cos(th)/asp,sin(th))*r).rgb,4.);float w=1.+dot(s,vec3(.25));c+=s*w;n+=w;}c/=n;}
  c+=texture2D(b,v).rgb*glowK; vec2 q=v-.5; c*=1.-dot(q,q)*.42; gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`);
const draw = (m, target) => { quad.material = m; renderer.setRenderTarget(target); renderer.render(flatScene, flat); };

/* --------------------------------------------------------------- state */
const tourAt = { p: null, yaw: 0, pitch: 0 }, spot = () => (EMBED && tourAt.p ? tourAt : POSE[S.stage]);
const S = { stage: 0, held: 0, heldTo: 0, fill: 1, fillTo: 1, dark: 0, darkTo: 0, blur: 0, blurTo: 0, intro: 0, going: false, secs: 300 };
const look = { yaw: 0, pitch: 0, tx: 0, ty: 0 }, orbit = { yaw: 0, pitch: 0.06, ty: 0, tp: 0.06, r: 0.44, tr: 0.44 };
const gyro = { on: false, yaw: 0, pitch: 0, y0: null, p0: 0, ty: 0, tp: 0 };
const POSE = [
  { p: V(0, 1.62, 0.9), yaw: 0, pitch: -0.05 }, { p: V(0, 1.62, 0.9), yaw: 0, pitch: -0.03 }, { p: V(0.7, 1.62, 0.9), yaw: -0.62, pitch: 0.02 },
  { p: V(-0.7, 1.62, 0.9), yaw: 0.55, pitch: 0.02 }, { p: V(0.05, 1.36, -1.22), yaw: 0, pitch: -0.74 }, { p: V(0.05, 1.36, -1.22), yaw: 0, pitch: -0.74 }];
const CAPS = [['Sessions', ''], ['Sessions', 'Choose from a range of enhanced therapeutic session environments.'], ['Tutorial', 'A brief, easy tutorial, so nobody is confused by the controls.'], ['Walkthrough', 'Know what you need to complete in the current session.'], ['Explore', 'Have fun exploring and interacting with objects in the environment.'], ['Customise', 'Adjust a range of settings within environments to match preferences.']];
let W = 1, H = 1, dpr = 1, quality = 1, from = null, tt = 1, tl = 1;
const hp = V(0, 0, 0), q2 = new THREE.Quaternion(), cp = V(0, 0, 0), cq = new THREE.Quaternion(), eul = new THREE.Euler(0, 0, 0, 'YXZ'), q1 = new THREE.Quaternion(), v1 = V(0, 0, 0), m1 = new THREE.Matrix4();

function size() {
  W = app.clientWidth; H = app.clientHeight; dpr = Math.min(devicePixelRatio || 1, LOW ? 2 : 1.75) * quality;
  renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); camera.aspect = W / H; camera.fov = W / H < 0.9 ? 74 : 58; camera.updateProjectionMatrix();
  const w = Math.round(W * dpr), h = Math.round(H * dpr); rtRoom.setSize(w, h); rtA.setSize(w >> 2, h >> 2); rtB.setSize(w >> 2, h >> 2); pBright.uniforms.px.value.set(1 / w, 1 / h); pOut.uniforms.asp.value = W / H;
}
addEventListener('resize', size);

/* ------------------------------------------------------- walking, desktop only
   Where you can stand comes from the world itself: `ground` gives the height of
   the floor (or null where there is none), and a map of everything between knee
   and head height, read from the real geometry, keeps you out of the furniture */
const walk = { x: 0, z: 0, vx: 0, vz: 0, ix: 0, iz: 0, y: 0, far: 0, done: 0 }, keys = new Set(), CELL = 0.1, BODY = 0.36, WALK = { KeyW: 1, KeyA: 1, KeyS: 1, KeyD: 1 };
async function survey(w) {
  const t0 = performance.now(), [x0, x1, z0, z1] = w.area, nx = Math.ceil((x1 - x0) / CELL), nz = Math.ceil((z1 - z0) / CELL), solid = [new Uint8Array(nx * nz), new Uint8Array(nx * nz)], a = V(0, 0, 0), b = V(0, 0, 0), c = V(0, 0, 0), p = V(0, 0, 0), m = new THREE.Matrix4();
  w.root.updateMatrixWorld(true);
  const all = []; w.root.traverse((o) => all.push(o)); let since = performance.now();
  for (const o of all) {
    if (EMBED && performance.now() - since > 6) { await breathe(); since = performance.now(); }
    if (!o.isMesh || !o.geometry || [].concat(o.material)[0].depthWrite === false || [].concat(o.material)[0].isShaderMaterial || o.userData.ghost) continue; let mine = false; for (let q = o; q; q = q.parent) if (q === w.item.g) mine = true; if (mine) continue;
    const g = o.geometry, P = g.attributes.position, I = g.index, n = I ? I.count : P.count, seen = new Set(), pts = [], put = (v) => { const k = `${Math.round(v.x * 12)},${Math.round(v.y * 5)},${Math.round(v.z * 12)}`; if (!seen.has(k)) { seen.add(k); pts.push(v.x, v.y, v.z); } };
    for (let i = 0; i < n; i += 3) {
      a.fromBufferAttribute(P, I ? I.getX(i) : i); b.fromBufferAttribute(P, I ? I.getX(i + 1) : i + 1); c.fromBufferAttribute(P, I ? I.getX(i + 2) : i + 2); const ab = a.distanceTo(b), bc = b.distanceTo(c), ca = c.distanceTo(a); if (ab > bc && ab > ca) { p.copy(a); a.copy(c); c.copy(p); } else if (ca > bc) { p.copy(a); a.copy(b); b.copy(p); } const ku = Math.min(160, Math.ceil(a.distanceTo(b) / 0.13)), kv = Math.min(160, Math.ceil(a.distanceTo(c) / 0.13)), k = Math.max(ku, kv);
      if (!o.isInstancedMesh && !o.rotation.x && !o.rotation.z && (Math.max(a.y, b.y, c.y) + o.position.y < w.low + 0.35 || Math.min(a.y, b.y, c.y) + o.position.y > w.high + 1.75)) continue;
      if (k < 2) { put(a); put(b); put(c); } else for (let u = 0; u <= ku; u++) for (let v = 0, e = Math.ceil(kv * (1 - u / ku)); v <= e; v++) { const f = u / ku, g1 = Math.min(1 - f, v / kv); put(p.copy(a).multiplyScalar(1 - f - g1).addScaledVector(b, f).addScaledVector(c, g1)); }
    }
    const grid = solid[o.userData.people ? 1 : 0], count = o.isInstancedMesh ? o.count : 1;
    for (let i = 0; i < count; i++) { if (o.isInstancedMesh) { o.getMatrixAt(i, m); m.premultiply(o.matrixWorld); } else m.copy(o.matrixWorld); for (let k = 0; k < pts.length; k += 3) { p.set(pts[k], pts[k + 1], pts[k + 2]).applyMatrix4(m); const ix = Math.floor((p.x - x0) / CELL), iz = Math.floor((p.z - z0) / CELL); if (ix < 0 || iz < 0 || ix >= nx || iz >= nz || grid[iz * nx + ix]) continue; const h = w.ground(p.x, p.z); if (h !== null && p.y > h + 0.35 && p.y < h + 1.75) grid[iz * nx + ix] = 1; } }
  }
  if (EMBED) await breathe();
  /* how far every spot is from the nearest thing, with and without people */
  const dist = [0, 1].map((who) => { const f = new Float32Array(nx * nz).fill(9); for (let i = 0; i < f.length; i++) if (solid[0][i] || (who && solid[1][i])) f[i] = 0; const D = CELL, E = CELL * Math.SQRT2, at = (x, z) => (x < 0 || z < 0 || x >= nx || z >= nz ? 9 : f[z * nx + x]); for (let z = 0; z < nz; z++) for (let x = 0; x < nx; x++) { const i = z * nx + x; f[i] = Math.min(f[i], at(x - 1, z) + D, at(x, z - 1) + D, at(x - 1, z - 1) + E, at(x + 1, z - 1) + E); } for (let z = nz - 1; z >= 0; z--) for (let x = nx - 1; x >= 0; x--) { const i = z * nx + x; f[i] = Math.min(f[i], at(x + 1, z) + D, at(x, z + 1) + D, at(x + 1, z + 1) + E, at(x - 1, z + 1) + E); } return f; });
  w.map = { clear: (x, z) => { const ix = Math.floor((x - x0) / CELL), iz = Math.floor((z - z0) / CELL); return ix < 0 || iz < 0 || ix >= nx || iz >= nz ? 0 : dist[S.fillTo > 0 ? 1 : 0][iz * nx + ix]; } };
  w.map.ms = performance.now() - t0;
}
const stand = () => { walk.x = walk.z = walk.vx = walk.vz = walk.y = walk.far = 0; };
function step(dt) {
  quiet();
  const free = !TOUCH && S.stage >= 1 && S.stage <= 5 && !S.going && tt >= 1 && world.map; walk.ix = free ? (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0) : 0; walk.iz = free ? (keys.has('KeyS') ? 1 : 0) - (keys.has('KeyW') ? 1 : 0) : 0;
  if (!free) { walk.vx = walk.vz = 0; return; }
  const o = spot(), yaw = o.yaw + look.yaw + gyro.yaw, l = Math.hypot(walk.ix, walk.iz) || 1, sp = (keys.has('ShiftLeft') || keys.has('ShiftRight') ? 3.4 : 1.9) / l, sn = Math.sin(yaw), cs = Math.cos(yaw);
  walk.vx = damp(walk.vx, (walk.ix * cs + walk.iz * sn) * sp, 9, dt); walk.vz = damp(walk.vz, (walk.iz * cs - walk.ix * sn) * sp, 9, dt);
  const X = o.p.x + walk.x, Z = o.p.z + walk.z, h0 = world.ground(X, Z) ?? 0, c0 = world.map.clear(X, Z), ok = (x, z) => { const h = world.ground(x, z); if (h === null || Math.abs(h - h0) > 0.3) return false; const c = world.map.clear(x, z); return c >= BODY || (c0 < BODY && c >= c0 && c > 0); };
  let dx = walk.vx * dt, dz = walk.vz * dt; if (Math.abs(dx) + Math.abs(dz) < 1e-5) return;
  if (!ok(X + dx, Z + dz)) { if (ok(X + dx, Z)) { dz = 0; walk.vz = 0; } else if (ok(X, Z + dz)) { dx = 0; walk.vx = 0; } else { dx = dz = 0; walk.vx = walk.vz = 0; } }
  walk.x += dx; walk.z += dz; walk.done += Math.hypot(dx, dz); walk.far = Math.hypot(walk.x, walk.z); if (walk.done > 1.2) app.classList.add('walked');
}
const typing = (e) => e.metaKey || e.ctrlKey || e.altKey || (e.target.closest && e.target.closest('input:not([type=range]), textarea, select, [contenteditable]'));
/* A browser is not always told that a key was let go: on a Mac, never while Cmd is
   down (so, every screenshot). Cmd stops you, and so does a held key that falls quiet */
const held = { code: '', at: 0, rep: false, known: new Set() }, allUp = () => { keys.clear(); held.code = ''; };
const keyDown = (e) => {
  if (e.metaKey || e.key === 'Meta') return allUp(); if (!S.stage || TOUCH || typing(e)) return;
  if (WALK[e.code]) { keys.add(e.code); held.code = e.code; held.at = performance.now(); held.rep = e.repeat; if (e.repeat) held.known.add(e.code); } else { held.code = ''; if (e.code.startsWith('Shift')) keys.add(e.code); } /* a second key ends the first one's repeats */
}, keyUp = (e) => { if (e.metaKey || e.key === 'Meta') return allUp(); keys.delete(e.code); if (held.code === e.code) held.code = ''; };
addEventListener('keydown', keyDown); addEventListener('keyup', keyUp); ['blur', 'pagehide', 'contextmenu'].forEach((n) => addEventListener(n, allUp)); document.addEventListener('visibilitychange', allUp);
const quiet = () => { if (held.code && performance.now() - held.at > (held.rep ? 700 : held.known.has(held.code) ? 2600 : Infinity)) { keys.delete(held.code); held.code = ''; } };

/* where the eye should be, before any move between places is mixed in */
function wantPose(p, q) {
  const o = spot(), k = S.stage === 4 || S.stage === 5 ? Math.max(smooth(clamp(walk.far / 0.7)), S.up || 0) : smooth(clamp(walk.far / 0.7)); p.set(o.p.x + walk.x, o.p.y + (1.62 - o.p.y) * k + walk.y, o.p.z + walk.z); eul.set(clamp(o.pitch * (1 - k) + look.pitch + gyro.pitch, -1.5, 1.5), o.yaw + look.yaw + gyro.yaw, 0); q.setFromEuler(eul);
}
const travel = (sec) => { from = { p: camera.position.clone(), q: camera.quaternion.clone() }; tt = 0; tl = CALM ? 0.01 : sec; };

function go(n, own) {
  const was = S.stage; if (EMBED && !own) return hook.to(was === 5 && n === 4 ? STOPS.held : STOPS[n]); if (n === was) return;
  if (was === 0 && !EMBED) { S.going = true; app.classList.add('entering'); setTimeout(() => app.classList.remove('entering'), CALM ? 50 : 1250); }
  const f0 = walk.far, same = EMBED || (was >= 4 && n >= 4); if (!same) { stand(); S.up = 0; travel(was === 0 ? 0.01 : n >= 4 && was < 4 ? 1.5 : 1.1 + Math.min(0.9, f0 * 0.08)); }
  if (!same) { look.yaw = look.pitch = look.tx = look.ty = 0; recentre(); }
  S.stage = n; app.dataset.stage = n;
  if (n === 5) { if (!S.heldTo) grab(true); orbit.tr = item.r * 1.2; orbit.ty = 0; orbit.tp = 0; }
  if (n < 4 && S.heldTo) grab(false);
  $$('.panel').forEach((p) => { const on = p.id === 'p' + n; p.classList.toggle('on', on); p.classList.remove('live'); p.inert = !on; });
  say(n);
}
const say = (n) => { $('#cap').textContent = n === 4 ? (S.heldTo ? (TOUCH ? `Drag the ${item.name} to turn it. Tap ${item.doing}.` : `Drag the ${item.name} to turn it. Click ${item.doing}.`) : `${TOUCH ? 'Tap' : 'Click'} the ${item.name} to pick it up.`) : CAPS[n][1]; };
function grab(on) {
  S.heldTo = on ? 1 : 0; app.classList.toggle('held', on); if (on) glove(item);
  if (on) { orbit.yaw = orbit.ty = 0; orbit.pitch = orbit.tp = 0; orbit.tr = orbit.r = item.r * (W / H < 0.9 ? 1.4 : 1.3); if (audio) audio.thump(); } say(S.stage);
}
const flick = () => item.tap();
/* picked up from wherever you are standing: same spot, same view, now with it in your hand */
function take() {
  if (EMBED) { if (S.stage === 4) grab(true); hook.to(STOPS.held); return; }
  if (S.stage < 4) { const o = POSE[S.stage], n = POSE[4], X = o.p.x + walk.x, Z = o.p.z + walk.z, far = walk.far, y = walk.y, yaw = o.yaw + look.yaw, pt = camera.rotation.reorder('YXZ').x - gyro.pitch; go(4); tt = 1; walk.x = X - n.p.x; walk.z = Z - n.p.z; walk.y = y; walk.far = Math.hypot(walk.x, walk.z) || far; S.up = 1; look.yaw = look.tx = yaw; look.pitch = look.ty = pt; }
  grab(true);
}

/* ------------------------------------------------- hands: drag, pinch, phone */
const ray = new THREE.Raycaster(), ptr = { x: 0, y: 0, seen: false, hot: null }, touches = new Map();
ray.layers.enableAll();
let moved = 0, pinch = 0, vx = 0, vy = 0;
function pick(x, y) {
  if (S.stage < 4 && (!S.stage || walk.far < 0.3)) return null; ray.setFromCamera({ x: (x / W) * 2 - 1, y: 1 - (y / H) * 2 }, camera);
  if (S.heldTo) return ray.intersectObject(item.tapHit).length ? 'switch' : ray.intersectObject(item.hit).length || (item.glove && ray.intersectObject(item.glove).length) ? 'held' : null;
  return ray.intersectObject(item.hit).length ? 'mic' : null;
}
canvas.addEventListener('pointerdown', (e) => { touches.set(e.pointerId, { x: e.clientX, y: e.clientY }); canvas.setPointerCapture(e.pointerId); moved = 0; pinch = 0; vx = vy = 0; if (touches.size === 1) ptr.grip = !!(S.heldTo && pick(e.clientX, e.clientY)); canvas.classList.add('is-drag'); });
canvas.addEventListener('pointermove', (e) => {
  const t = touches.get(e.pointerId); if (!t) return;
  const dx = e.clientX - t.x, dy = e.clientY - t.y; t.x = e.clientX; t.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
  if (touches.size === 2) { const [a, b] = [...touches.values()], d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) zoom(pinch / d); pinch = d; return; }
  turn(dx, dy);
});
function turn(dx, dy) {
  if (!S.stage) return;
  if (S.heldTo && ptr.grip) { const k = 6 / Math.min(W, 900); orbit.ty += dx * k; orbit.tp = clamp(orbit.tp + dy * k, -1.5, 1.5); }
  else { const k = (camera.fov * Math.PI) / 180 / H; look.tx += dx * k * 1.25; look.ty = clamp(look.ty + dy * k * 1.25, -1.45 - POSE[S.stage].pitch, 1.45 - POSE[S.stage].pitch); vx = dx * k * 1.25; vy = dy * k; }
}
const zoom = (k) => { if (S.heldTo) orbit.tr = clamp(orbit.tr * k, item.r * 0.5, item.r * 2.2); };
const lift = (e) => {
  const had = touches.delete(e.pointerId); if (!touches.size) canvas.classList.remove('is-drag'); if (!had || e.type === 'pointercancel') return;
  if (moved < 9) { const h = pick(e.clientX, e.clientY); if (h === 'mic') take(); else if (h === 'switch') flick(); } else if (!(S.heldTo && ptr.grip) && !CALM) { look.tx += vx * 9; look.ty = clamp(look.ty + vy * 5, -1.45 - POSE[S.stage].pitch, 1.45 - POSE[S.stage].pitch); }
};
canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift);
/* a drag that starts on a panel turns your head too; only a clean tap presses */
let hold = null;
ui.addEventListener('pointerdown', (e) => { if (S.stage && S.stage < 5) hold = { id: e.pointerId, x: e.clientX, y: e.clientY, go: false }; });
addEventListener('pointermove', (e) => { if (!hold || e.pointerId !== hold.id) return; const dx = e.clientX - hold.x, dy = e.clientY - hold.y; if (!hold.go && Math.hypot(dx, dy) < 9) return; hold.go = true; hold.x = e.clientX; hold.y = e.clientY; turn(dx, dy); });
const letGo = (e) => { if (hold && e.pointerId === hold.id) { const was = hold.go; hold = null; if (was) { ui.dataset.drag = 1; setTimeout(() => delete ui.dataset.drag, 60); } } };
addEventListener('pointerup', letGo); addEventListener('pointercancel', letGo);
ui.addEventListener('click', (e) => { if (ui.dataset.drag) { e.stopPropagation(); e.preventDefault(); } }, true);
app.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; ptr.x = e.clientX; ptr.y = e.clientY; ptr.seen = true; });
addEventListener('pointerdown', () => { ptr.down = true; }, true); ['pointerup', 'pointercancel', 'blur'].forEach((n) => addEventListener(n, () => { ptr.down = false; }, true));
document.addEventListener('pointerleave', () => { ptr.seen = false; });
canvas.addEventListener('wheel', (e) => { if (S.heldTo && !EMBED) { e.preventDefault(); zoom(Math.exp(clamp(e.deltaY, -80, 80) * 0.0025)); } }, { passive: false });
canvas.addEventListener('keydown', (e) => { const k = !EMBED && { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 30], ArrowDown: [0, -30] }[e.key]; if (k) { e.preventDefault(); ptr.grip = !!S.heldTo; turn(...k); } else if (e.key === '+' || e.key === '=') zoom(0.85); else if (e.key === '-') zoom(1.18); else if (e.key === 'Enter' && S.stage === 4) S.heldTo ? flick() : take(); });
document.addEventListener('gesturestart', (e) => e.preventDefault());

/* moving the phone: read where its back is pointing, as a turn from where you began */
const fwd = V(0, 0, 0), zee = V(0, 0, 1), flip = new THREE.Quaternion(-Math.SQRT1_2, 0, 0, Math.SQRT1_2);
function onTilt(e) {
  if (e.beta == null || e.alpha == null) return; const d = Math.PI / 180, o = ((screen.orientation && screen.orientation.angle) ?? window.orientation ?? 0) * d;
  eul.set(e.beta * d, e.alpha * d, -e.gamma * d, 'YXZ'); q1.setFromEuler(eul).multiply(flip).multiply(new THREE.Quaternion().setFromAxisAngle(zee, -o)); eul.order = 'YXZ';
  fwd.set(0, 0, -1).applyQuaternion(q1); const flatness = Math.hypot(fwd.x, fwd.z), pitch = Math.asin(clamp(fwd.y, -1, 1));
  if (gyro.y0 == null) { gyro.y0 = Math.atan2(-fwd.x, -fwd.z); gyro.p0 = pitch; gyro.raw = gyro.y0; gyro.ty = gyro.tp = 0; }
  if (flatness > 0.12) { const y = Math.atan2(-fwd.x, -fwd.z); gyro.ty += wrap(y - gyro.raw); gyro.raw = y; } gyro.tp = pitch - gyro.p0;
  if (!gyro.on) { gyro.on = true; motionUI(); }
}
const recentre = () => { gyro.y0 = null; gyro.yaw = gyro.pitch = gyro.ty = gyro.tp = 0; };
async function motion(on) {
  removeEventListener('deviceorientation', onTilt); gyro.on = false; look.tx += gyro.yaw; look.yaw += gyro.yaw; recentre(); motionUI();
  if (!on || typeof DeviceOrientationEvent === 'undefined') return;
  try { if (DeviceOrientationEvent.requestPermission && (await DeviceOrientationEvent.requestPermission()) !== 'granted') return motionUI('Motion is off. Drag to look around.'); } catch (e) { return motionUI('Motion is not available here. Drag to look around.'); }
  addEventListener('deviceorientation', onTilt); setTimeout(() => { if (!gyro.on) motionUI('Motion is not available here. Drag to look around.'); }, 1500);
}
const mBtn = $('#motion'); let tipT = 0;
function motionUI(msg) { mBtn.setAttribute('aria-pressed', gyro.on); app.classList.toggle('tilt', gyro.on); mBtn.querySelector('span').textContent = gyro.on ? 'Motion on' : 'Move phone to look'; if (msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(tipT); tipT = setTimeout(() => t.classList.remove('on'), 3200); } }
mBtn.addEventListener('click', () => motion(!gyro.on)); if (TOUCH) app.classList.add('touch');

if (EMBED) await breathe();
/* ------------------------------------------------------------ interface */
const TOOLS = { THREE, V, at, box, rbox, merge, mesh, plain, inst, people, clay, glow, canvasTex, rnd, clamp, damp, noiseT, LOW, CALM, TOUCH, HELD, TZ, TY, beep: (...a) => { if (!audio) startAudio(); if (audio) { audio.c.resume(); audio.beep(...a); } }, root: () => root, track: (m, env = 1) => { m.userData.env = env; roomMats.push(m); return m; } };
const SESSIONS = [
  { name: 'Interview practice', make: 'interview', lead: 'This is your opportunity to answer the panel in front of you', set: 'Lounge Settings', who: 'Panel', dim: 'Evening' },
  { name: 'Criticism', make: 'criticism', lead: 'This is your opportunity to hear feedback on your work and stay calm', set: 'Meeting Room Settings', who: 'Team', dim: 'Lights Low' },
  { name: 'Being teased', make: 'teased', lead: 'This is your opportunity to stand your ground with the group in front of you', set: 'Corridor Settings', who: 'Students', dim: 'After Hours' },
  { name: 'Music practice', make: 'music', lead: 'This is your opportunity to play for the people in front of you', set: 'Club Settings', who: 'Band', dim: 'Only Stage' },
  { name: 'Dating', make: 'dating', lead: 'This is your opportunity to talk to someone new, at your own pace', set: 'Beach Settings', who: 'People', dim: 'Night' },
  { name: 'Public Speaking', lead: 'This is your opportunity to present a topic to the class in front of you', set: 'Auditorium Settings', who: 'Audience', dim: 'Only Stage' }];
/* Public Speaking is the one you can step into; the others are shown but switched off.
   Their rooms are still in sessions.js: add a session's number to OPEN to bring it back */
const OPEN = [5];
$('#cards').innerHTML = [5, 0, 1, 2, 3, 4].map((i) => { const on = OPEN.includes(i), t = on ? 'button' : 'div'; return `<${t} class="card${i === 5 ? ' hero' : ''}${on ? '' : ' off'}" data-i="${i}"${on ? ` aria-pressed="${i === 5}"` : ''}><img src="img/${i === 5 ? 'hall' : 's' + (i + 1)}.webp" alt="" draggable="false"><span>${SESSIONS[i].name}</span>${on ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 12.500 4 4 8-9"/></svg>' : ''}</${t}>`; }).join('');
$$('button.card').forEach((c) => c.addEventListener('click', () => (+c.dataset.i === chosen ? go(2) : setWorld(+c.dataset.i))));
/* choosing a session: your eyes close, the world around you changes, they open */
let chosen = 5, turnNo = 0; const built = new Map([[5, hallWorld]]), wait = (ms) => new Promise((f) => setTimeout(f, ms)), lids = $('#lids');
function label(i) {
  const s = SESSIONS[i]; $$('button.card').forEach((c) => c.setAttribute('aria-pressed', +c.dataset.i === i)); $('#p3 h2').textContent = s.name; $('#p3').setAttribute('aria-label', s.name); $('#p3 .lead').textContent = s.lead;
  $('#p3 .talk').src = i === 5 ? 'img/talk.webp' : `img/s${i + 1}.webp`; $('#p3 .talk').alt = s.name; $('#p5 h3').textContent = s.set;  const [a, b] = $$('.sets p'); a.textContent = s.who; b.textContent = s.dim; a.parentNode.setAttribute('aria-label', s.who); b.parentNode.setAttribute('aria-label', s.dim);
}
async function setWorld(i) {
  if (i === chosen) return; chosen = i; const my = ++turnNo; label(i); lids.classList.add('shut'); await wait(CALM ? 60 : 330); if (my !== turnNo) return;
  let w = built.get(i);
  if (!w) {
    try { const lib = await import('./sessions.js'); if (my !== turnNo) return; const keep = [root, roomMats, glowMats, made]; root = new THREE.Group(); roomMats = []; glowMats = []; made = []; try { w = lib[SESSIONS[i].make](TOOLS); w.root = root; w.roomMats = roomMats; w.glowMats = glowMats; w.made = made; } finally { [root, roomMats, glowMats, made] = keep; } built.set(i, w); }
    catch (e) { console.warn('session', e); chosen = built.get(5) === world ? 5 : [...built].find(([, v]) => v === world)[0]; label(chosen); lids.classList.remove('shut'); motionUI('That room did not load. Please try again.'); return; }
  }
  world.root.visible = false; scene.add(w.root); w.root.visible = true; S.dark = S.darkTo = w.startDark ? 1 : 0; S.fill = S.fillTo = 1; S.secs = 300; sets(); wire(w); shade(); mood(); $('#tag b').textContent = `Pick up the ${item.name}`; if (!TOUCH && !w.map) survey(w);
  await warm(); itemLayer(0); if (my !== turnNo) return; shakeOff(w);
  await wait(60); lids.classList.remove('shut');
}
function shakeOff(now) { // phones keep the hall and the room you are in, nothing else
  const spare = [...built].filter(([k, v]) => k !== 5 && v !== now); if (spare.length < (LOW ? 1 : 3)) return; const [k, v] = spare[0]; built.delete(k); scene.remove(v.root);
  const shared = new Set(Object.values(forms)); v.root.traverse((o) => { if (o.geometry && !shared.has(o.geometry)) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.material) [].concat(o.material).forEach((m) => m.dispose()); }); v.made.forEach((t) => t.dispose());
}
/* a picture that is lost on the way is asked for again */
$$('#ui img').forEach((im) => { let n = 0; const again = () => { if (n++ < 3) setTimeout(() => { im.src = im.src.split('?')[0] + '?r=' + n; }, 500 * n); }; im.addEventListener('error', again); if (im.complete && !im.naturalWidth) again(); });
$$('[data-go]').forEach((b) => b.addEventListener('click', () => go(+b.dataset.go)));
const sets = () => $$('.opt').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.v === (b.dataset.set === 'fill' ? S.fillTo : S.darkTo))));
$$('.opt').forEach((b) => b.addEventListener('click', () => { S[b.dataset.set === 'fill' ? 'fillTo' : 'darkTo'] = +b.dataset.v; sets(); shade(); })); S.fillTo = 1; sets();
/* people who have left take their shadows with them */
function shade() { world.root.traverse((o) => { const u = o.userData; if (!u.people) return; if (u.casts === undefined) u.casts = o.castShadow; o.castShadow = u.casts && S.fillTo > 0; }); reshadow(); }
$('#down').addEventListener('click', () => grab(false)); $('#zin').addEventListener('click', () => zoom(0.72)); $('#zout').addEventListener('click', () => zoom(1.38));
$('#back').addEventListener('click', () => { travel(0.8 + Math.min(1, walk.far * 0.12)); stand(); look.yaw = look.pitch = look.tx = look.ty = 0; recentre(); });

/* the murmur of a full room, made here; silent until Volume is moved */
let audio = null;
function startAudio() {
  const C = window.AudioContext || window.webkitAudioContext; if (!C) return; const c = new C(), out = c.createGain(); out.gain.value = 0; out.connect(c.destination);
  const buf = c.createBuffer(1, c.sampleRate * 4, c.sampleRate), d = buf.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = l * 0.97 + (Math.random() * 2 - 1) * 0.03; d[i] = l * 6; }
  [[320, 3.1], [560, 4.3], [900, 5.7], [1500, 3.7]].forEach(([f, r], i) => { const s = c.createBufferSource(); s.buffer = buf; s.loop = true; s.playbackRate.value = 0.9 + i * 0.13; const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = 2.2; const g = c.createGain(); g.gain.value = 0.5 / (i + 1); const o = c.createOscillator(), og = c.createGain(); o.frequency.value = r; og.gain.value = 0.22 / (i + 1); o.connect(og).connect(g.gain); s.connect(b).connect(g).connect(out); s.start(0, i); o.start(); });
  const sea = c.createGain(), sn = c.createBufferSource(), sf = c.createBiquadFilter(), sl = c.createOscillator(), sg = c.createGain(), sw = c.createGain(); sea.gain.value = 0; sn.buffer = buf; sn.loop = true; sf.type = 'lowpass'; sf.frequency.value = 700; sl.frequency.value = 0.11; sg.gain.value = 0.45; sw.gain.value = 0.6; sl.connect(sg).connect(sw.gain); sn.connect(sf).connect(sw).connect(sea).connect(c.destination); sn.start(0, 2); sl.start();
  audio = { c, beep(f, len = 0.05, v = 0.12) { const o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(v, c.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + len); o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + len + 0.02); }, set(v) { const beach = world.sound === 'sea'; sea.gain.setTargetAtTime(beach ? v * 0.9 : 0, c.currentTime, 0.2); this.talk(beach ? v * 0.25 : v); }, talk: (v) => out.gain.setTargetAtTime(v * 0.9 * (0.15 + 0.85 * S.fillTo), c.currentTime, 0.15), thump() { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(150, c.currentTime); o.frequency.exponentialRampToValueAtTime(45, c.currentTime + 0.12); g.gain.setValueAtTime(0.25 * (vol.value / 100), c.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.16); o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + 0.18); } };
}
const mood = () => audio && audio.set(vol.value / 100);
const vol = $('#vol'); vol.addEventListener('input', () => { vol.style.setProperty('--v', vol.value + '%'); $('#volv').textContent = vol.value; if (!audio) startAudio(); if (audio) { audio.c.resume(); audio.set(vol.value / 100); } });
$$('.opt').forEach((b) => b.addEventListener('click', () => audio && audio.set(vol.value / 100)));
document.addEventListener('visibilitychange', () => { if (audio) document.hidden ? audio.c.suspend() : audio.c.resume(); });

/* the panel hangs in the room: turn your head and it stays where it was */
const rel = new THREE.Quaternion(), anchor = new THREE.Quaternion(), rm = new THREE.Matrix4(); let uiShown = true, lastT = '';
function placeUI() {
  const o = POSE[S.stage], n = S.stage, O = spot(), wx = walk.x + O.p.x - o.p.x, wz = walk.z + O.p.z - o.p.z, far = Math.hypot(wx, wz); let t = 'none', away = false;
  if (n >= 1 && n <= 3) {
    eul.set(o.pitch, o.yaw, 0); anchor.setFromEuler(eul); eul.set(clamp(O.pitch + look.pitch + gyro.pitch, -1.5, 1.5), O.yaw + look.yaw + gyro.yaw, 0); rel.setFromEuler(eul).invert().multiply(anchor);
    const ang = 2 * Math.acos(Math.min(1, Math.abs(rel.w))); away = Math.hypot(look.yaw + gyro.yaw, look.pitch + gyro.pitch) > 0.62 || walk.far > 0.9;
    if (ang > 0.0015 || far > 0.001) { const e = rm.makeRotationFromQuaternion(rel).elements, P = H / 2 / Math.tan((camera.fov * Math.PI) / 360), f = (x) => x.toFixed(5), DEEP = 2.1; v1.set(wx, walk.y + O.p.y - o.p.y, wz); q1.copy(anchor).invert(); const past = -v1.applyQuaternion(q1).z; v1.applyQuaternion(rel); const g = P / DEEP, mid = -e[8] * P - v1.x * g, dep = e[10] * P + v1.z * g, side = Math.atan2(Math.abs(mid), dep); t = past > DEEP - 0.45 || dep < P * 0.2 || side > 1.25 ? 'hide' : `perspective(${P.toFixed(1)}px) translateZ(${P.toFixed(1)}px) matrix3d(${f(e[0])},${f(-e[1])},${f(e[2])},0,${f(-e[4])},${f(e[5])},${f(-e[6])},0,${f(e[8])},${f(-e[9])},${f(e[10])},0,${f(-v1.x * g)},${f(v1.y * g)},${f(-v1.z * g)},1) translateZ(${(-P).toFixed(1)}px)`; }
  } else if (n === 4) away = walk.far > 0.9 || Math.hypot(look.yaw + gyro.yaw, look.pitch + gyro.pitch) > 0.75;
  const show = t !== 'hide'; if (show !== uiShown) { uiShown = show; ui.style.visibility = show ? '' : 'hidden'; ui.classList.toggle('gone', !show); }
  if (show && t !== lastT) { ui.style.transform = t; lastT = t; }
  app.classList.toggle('away', away);
}

/* ---------------------------------------------------------- laser pointer */
const beam = $('#beam'), dot = $('#dot'), laser = { x: 0, y: 0, o: 0, tx: 0, ty: 0, n: 0 };
function aim(dt) {
  const show = S.intro >= 0.9 && S.stage >= 1 && S.stage <= 4 && !S.heldTo && (ptr.seen || TOUCH || S.stage === 4); laser.o = damp(laser.o, show ? 1 : 0, 9, dt); hand.visible = laser.o > 0.02;
  $('#laser').style.opacity = laser.o.toFixed(2); if (!hand.visible) return;
  if (ptr.seen && !TOUCH) { laser.tx = ptr.x; laser.ty = ptr.y; }
  else if (laser.n++ % 12 === 0) { if (S.stage === 4) { v1.set(0, 0, 0).applyMatrix4(item.hit.matrixWorld).project(camera); laser.tx = ((v1.x + 1) / 2) * W; laser.ty = ((1 - v1.y) / 2) * H; } else { const b = $('.panel.on .main'); if (b) { const r = b.getBoundingClientRect(); laser.tx = r.left + r.width * 0.72; laser.ty = r.top + r.height * 0.6; } } }
  if (ptr.seen && !TOUCH) { laser.x = laser.tx; laser.y = laser.ty; } else { laser.x = damp(laser.x, laser.tx, 7, dt); laser.y = damp(laser.y, laser.ty, 7, dt); }
  /* the stick leans the way you walk, the trigger follows your click */
  pad.stick.rotation.x = damp(pad.stick.rotation.x, walk.iz * 0.4, 14, dt); pad.stick.rotation.z = damp(pad.stick.rotation.z, -walk.ix * 0.4, 14, dt); pad.trigger.rotation.x = damp(pad.trigger.rotation.x, ptr.down ? -0.3 : 0, 24, dt);
  const th = Math.tan((camera.fov * Math.PI) / 360), nar = W / H < 0.9, d = 0.47;
  hand.position.set(th * d * camera.aspect * (nar ? 0.6 : 0.34), -th * d * (nar ? 0.74 : 0.7) - (1 - laser.o) * 0.15, -d);
  v1.set(((laser.x / W) * 2 - 1) * th * camera.aspect, (1 - (laser.y / H) * 2) * th, -1).multiplyScalar(2.2); camera.localToWorld(v1); hand.up.set(0, 1, 0).applyQuaternion(camera.quaternion); hand.lookAt(v1); hand.rotateY(Math.PI); hand.updateWorldMatrix(true, true);
  tip.getWorldPosition(v1).project(camera); const x = ((v1.x + 1) / 2) * W, y = ((1 - v1.y) / 2) * H, L = Math.hypot(laser.x - x, laser.y - y) || 1, nx = -(laser.y - y) / L, ny = (laser.x - x) / L, a = 3.6, b = 1.1;
  beam.setAttribute('points', `${x + nx * a},${y + ny * a} ${laser.x + nx * b},${laser.y + ny * b} ${laser.x - nx * b},${laser.y - ny * b} ${x - nx * a},${y - ny * a}`); dot.setAttribute('cx', laser.x); dot.setAttribute('cy', laser.y);
}

/* what you can pick up says so: a pool of light around it, and a tag that floats above */
const canTake = () => !S.heldTo && !S.going && (S.stage === 4 || (S.stage > 0 && S.stage < 4 && walk.far > 0.9 && camera.position.distanceTo(item.rest.p) < 3.2));
const tag = $('#tag'), halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 }, t: { value: 0 }, c: { value: new THREE.Color('#ff2e62') } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;uniform float k,t;uniform vec3 c;void main(){float r=length(u);float g=smoothstep(1.,.15,r);float w=fract(t);float ring=smoothstep(.05,.0,abs(r-.45-w*.5))*(1.-w);gl_FragColor=vec4(c*(g*g*1.15+ring*1.6)*k*smoothstep(1.,.9,r),1.);}' })); halo.rotation.x = -Math.PI / 2; halo.visible = false; halo.userData.ghost = true; scene.add(halo);
const mids = V(0, 0, 0); let lured = 0;
tag.addEventListener('click', () => take());
function lure(T, dt) {
  const on = canTake() && S.held === 0 && tt > 0.7; lured = damp(lured, on ? 1 : 0, on ? 6 : 16, dt); halo.visible = lured > 0.01; halo.material.uniforms.k.value = lured * (0.8 + 0.2 * Math.sin(T * 3)); halo.material.uniforms.t.value = CALM ? 0.3 : T * 0.55;
  let show = false; if (halo.visible) { mids.copy(item.mid).applyQuaternion(item.rest.q).add(item.rest.p); const s = item.pool || 0.42; halo.scale.set(s, s, 1); halo.position.set(mids.x, TY + 0.004, mids.z); v1.copy(mids); v1.y += item.lift || 0.06; v1.project(camera); const X = ((v1.x + 1) / 2) * W, Y = ((1 - v1.y) / 2) * H, pr = S.stage < 4 && $('#p' + S.stage).getBoundingClientRect(), over = pr && X > pr.left - 110 && X < pr.right + 110 && Y > pr.top && Y - 70 < pr.bottom; if (on && !over && v1.z < 1 && Math.abs(v1.x) < 1 && Math.abs(v1.y) < 1) { show = true; tag.style.transform = `translate(${(((v1.x + 1) / 2) * W).toFixed(1)}px,${(((1 - v1.y) / 2) * H).toFixed(1)}px)`; } }
  tag.classList.toggle('on', show); tag.inert = !show;
}

/* --------------------------------------------------- the tour, by scrolling
   trip.to is how far down the chapter the page is, 0 to 1. The headset and every turn
   of the head follow it exactly, both ways; each stretch of it also has its own state,
   set once on the way in, so what you change by hand stays until you scroll on. */
const trip = { to: 0, p: 0, zone: -1, pin: 0 }, STOPS = { 1: 0.2, 2: 0.385, 3: 0.57, 4: 0.735, held: 0.815, 5: 0.905 };
const ZONES = [[0.125, 0], [0.3, 1], [0.48, 2], [0.665, 3], [0.765, 4], [0.862, 4, 1], [0.94, 5, 1], [2, 5, 1, 1]], TURNS = [[0.255, 0.345, 1, 2], [0.43, 0.53, 2, 3], [0.615, 0.705, 3, 4]];
let hook = { to() {}, frame() {} }, playing = false;
function tour(dt) {
  trip.p = Math.abs(trip.to - trip.p) < 0.00005 ? trip.to : damp(trip.p, trip.to, 9, dt); const p = trip.p; S.intro = clamp((p - 0.015) / 0.125);
  let a = p < TURNS[0][1] ? 1 : p < TURNS[1][1] ? 2 : p < TURNS[2][1] ? 3 : 4, b = a, k = 0; TURNS.forEach(([x, y, m, n]) => { if (p > x && p < y) { a = m; b = n; k = smooth((p - x) / (y - x)); } });
  const A = POSE[a], B = POSE[b]; tourAt.p = (tourAt.p || V(0, 0, 0)).lerpVectors(A.p, B.p, k); tourAt.yaw = mix(A.yaw, B.yaw, k); tourAt.pitch = mix(A.pitch, B.pitch, k);
  const z = ZONES.findIndex(([end]) => p < end);
  if (z !== trip.zone) {
    const [, n, hold = 0, dim = 0] = ZONES[z], was = trip.zone; trip.zone = z; if (n !== S.stage) go(n, true); if (hold !== S.heldTo) grab(!!hold);
    if (dim || was === 7) { S.darkTo = dim; sets(); }
  }
  /* wandered off, or looking away? scrolling on brings you back to the tour */
  if (walk.ix || walk.iz || touches.size || ptr.down) trip.pin = trip.to;
  if (Math.abs(trip.to - trip.pin) > 0.006) { if (walk.far > 0.02) { travel(0.7); stand(); } const f = Math.exp(-4 * dt); look.tx *= f; look.ty *= f; }
  hook.frame(p, S.stage, z);
}

/* ---------------------------------------------------------------- frame */
let last = 0, slow = 0, shown = -1, sunOn = -1, raf = 0;
const c2 = new THREE.Color(), mix = (a, b, k) => a + (b - a) * k;
function light(k) {
  const a = world.day, b = world.night, l = 1 - k; air.set(a.air).lerp(c2.set(b.air), k);
  hemi.color.set(a.hemi[0]).lerp(c2.set(b.hemi[0]), k); hemi.groundColor.set(a.hemi[1]).lerp(c2.set(b.hemi[1]), k); hemi.intensity = mix(a.hemi[2], b.hemi[2], k);
  sun.color.set(a.sun[0]).lerp(c2.set(b.sun[0]), k); sun.intensity = mix(a.sun[1], b.sun[1], k); key.color.set(a.key[0]).lerp(c2.set(b.key[0]), k); key.intensity = mix(a.key[1], b.key[1], k); const env = mix(a.env, b.env, k);
  world.roomMats.forEach((m) => { m.envMapIntensity = m.userData.env * env; if (m.userData.em) m.emissiveIntensity = m.userData.em * (0.05 + 0.95 * l); });
  world.glowMats.forEach((m) => { const u = m.userData; m.color.copy(u.c).multiplyScalar(u.power * (u.dimTo + (1 - u.dimTo) * l)); });
}
function wire(w) { // point the lamps and the reflections at a world
  world = w; item = w.item; item.layer = -1; scene.environment = reflect(w.refl); [scene.fog.near, scene.fog.far] = w.fog;
  sun.position.set(...w.sun[0]); sun.target.position.set(...w.sun[1]); Object.assign(sun.shadow.camera, { left: -w.sun[2], right: w.sun[2], top: w.sun[3], bottom: -w.sun[3] }); sun.shadow.camera.updateProjectionMatrix();
  key.position.set(...w.key[0]); key.target.position.set(...w.key[1]); key.angle = w.key[2]; sunOn = -1; light(S.dark); sunOn = S.dark; reshadow();
}
function frame(now) {
  raf = EMBED && !playing ? 0 : requestAnimationFrame(frame); const raw = (now - last) / 1000, dt = Math.min(0.05, raw || 0.016); last = now; const T = now / 1000;
  /* a device that cannot keep up gets a slightly softer picture, never a slower one */
  if (S.stage && raw < 0.25) { slow = slow * 0.96 + (raw > 0.0215 ? 1 : 0) * 0.04; if (slow > 0.6 && quality > 0.5) { quality *= 0.84; slow = 0; size(); } }

  look.yaw = damp(look.yaw, look.tx, 16, dt); look.pitch = damp(look.pitch, look.ty, 16, dt); orbit.yaw = damp(orbit.yaw, orbit.ty, 9, dt); orbit.pitch = damp(orbit.pitch, orbit.tp, 9, dt); orbit.r = damp(orbit.r, orbit.tr, 7, dt);
  gyro.yaw = damp(gyro.yaw, gyro.ty, 20, dt); gyro.pitch = damp(gyro.pitch, gyro.tp, 20, dt);
  S.fill = clamp(S.fill + Math.sign(S.fillTo - S.fill) * dt / 2.2, 0, 1); if (Math.abs(S.fillTo - S.fill) < 0.01) S.fill = S.fillTo; S.dark = damp(S.dark, S.darkTo, 3, dt); S.blur = damp(S.blur, S.blurTo, 3.5, dt);
  const h0 = S.held; S.held = clamp(S.held + (S.heldTo ? dt : -dt) / (CALM ? 0.05 : S.heldTo ? 0.36 : 0.45)); S.up = damp(S.up || 0, S.heldTo ? 1 : walk.far > 0.3 ? S.up || 0 : 0, 4, dt); crowdU.uT.value = CALM ? 0 : T; crowdU.uFill.value = S.fill; 

  if (EMBED) tour(dt);
  /* camera */
  step(dt); if (S.stage && world.ground && !TOUCH) { const o = spot(); walk.y = damp(walk.y, world.ground(o.p.x + walk.x, o.p.z + walk.z) ?? 0, 10, dt); }
  wantPose(cp, cq); if (tt < 1) { tt = Math.min(1, tt + dt / tl); const k = inOut(tt); camera.position.lerpVectors(from.p, cp, k); camera.quaternion.slerpQuaternions(from.q, cq, k); } else { camera.position.copy(cp); camera.quaternion.copy(cq); }
  const sh = S.stage === 5 ? 1 : 0; S.sh = damp(S.sh || 0, sh, 5, dt); const nar = W / H < 0.9, ox = nar ? 0 : -0.2 * W * S.sh, oy = nar ? 0.24 * H * S.sh : 0;
  if (S.sh > 0.001) camera.setViewOffset(W, H, ox, oy, W, H); else if (camera.view) camera.clearViewOffset();

  /* stepping through the lens: the headset is a real object and the eye moves through it */
  if (S.going && !EMBED) { S.intro = Math.min(1, S.intro + dt / (CALM ? 0.1 : 1.7)); if (S.intro >= 1) S.going = false; }
  quest.visible = S.intro < 1;
  if (quest.visible) { const k = inOut(S.intro), z0 = nar ? 0.34 : 0.3; quest.position.set(-LENS * smooth(clamp(k * 1.5)), (nar ? 0.006 : 0.004) * (1 - k), -z0 + k * (z0 + 0.075)); const mx = ptr.seen ? (ptr.x / W) * 2 - 1 : Math.sin(T * 0.7) * 0.5, my = ptr.seen ? (ptr.y / H) * 2 - 1 : Math.cos(T * 0.5) * 0.4; S.mx = damp(S.mx || 0, CALM ? 0 : mx, 5, dt); S.my = damp(S.my || 0, CALM ? 0 : my, 5, dt); quest.rotation.set(S.my * 0.16 * (1 - k), S.mx * 0.26 * (1 - k), 0); }

  /* the item: lies where it was left, or is in your hand, a little low and to
     the right, and it comes straight there */
  camera.updateMatrixWorld(); const e = inOut(S.held); item.g.position.copy(item.rest.p); item.g.quaternion.copy(item.rest.q);
  if (e > 0) {
    const d = orbit.r, c = 1 - S.sh, sway = CALM ? 0 : Math.sin(T * 1.3) * 0.0016 + Math.sin(walk.done * 7) * 0.004 * clamp(Math.hypot(walk.vx, walk.vz)), at0 = item.show || [0.24, -0.12];
    q2.setFromEuler(eul.set(orbit.pitch, orbit.yaw, 0, 'XYZ')).multiply(item.held.q); eul.order = 'YXZ'; v1.copy(item.mid).applyQuaternion(q2); hp.set((nar ? 0.05 : at0[0]) * d * c, (nar ? -0.02 : at0[1]) * d * c + sway, -d).sub(v1); camera.localToWorld(hp); q2.premultiply(camera.quaternion);
    item.g.position.lerp(hp, e); item.g.quaternion.slerp(q2, e);
    if (item.glove) { item.glove.visible = true; item.slide.position.copy(item.away).multiplyScalar(0.16 * (1 - e)); item.slide.scale.setScalar(0.6 + 0.4 * e); }
  } else if (item.glove) item.glove.visible = false;
  const lay = S.held > 0 ? NEAR : 0; if (lay !== item.layer) itemLayer(lay); item.tick(T, dt, S.held > 0 || S.stage >= 4);
  if (h0 !== S.held && S.held < 0.5) key.shadow.needsUpdate = true;
  ptr.hot = ptr.seen && !touches.size ? pick(ptr.x, ptr.y) : null; canvas.classList.toggle('is-hot', !!ptr.hot);
  item.outline.opacity = damp(item.outline.opacity, S.stage === 5 ? 1 : canTake() && S.held === 0 ? (ptr.hot ? 1 : 0.55 + 0.45 * Math.sin(T * 3)) : 0, 8, dt); item.outline.visible = item.outline.opacity > 0.01;
  rim.intensity = 0.34 * S.held; face.intensity = 0.34 * S.held; if (S.held) { camera.localToWorld(rim.position.set(0.42, 0.18, -0.62)); camera.localToWorld(face.position.set(-0.28, 0.3, 0.02)); }
  lure(T, dt);

  /* the light of this world, between its two settings */
  if (Math.abs(S.dark - sunOn) > 0.0005) { sunOn = S.dark; light(S.dark); }
  world.tick && world.tick(T, dt, S.dark);
  camera.updateMatrixWorld(); placeUI(); aim(dt);

  /* draw */
  const fov = camera.fov, wide = quest.visible ? 1 - inOut(S.intro) : 0; if (wide) { camera.fov = fov + (118 - fov) * wide; camera.updateProjectionMatrix(); }
  camera.layers.set(0); renderer.setRenderTarget(rtRoom); renderer.setClearColor(air, 1); renderer.clear(); renderer.render(scene, camera);
  if (wide) { camera.fov = fov; camera.updateProjectionMatrix(); }
  pBright.uniforms.t.value = rtRoom.texture; draw(pBright, rtA); pBlur.uniforms.t.value = rtA.texture; pBlur.uniforms.d.value.set(1 / rtA.width, 0); draw(pBlur, rtB); pBlur.uniforms.t.value = rtB.texture; pBlur.uniforms.d.value.set(0, 1 / rtA.height); draw(pBlur, rtA);
  pOut.uniforms.t.value = rtRoom.texture; pOut.uniforms.b.value = rtA.texture; pOut.uniforms.blur.value = S.blur; draw(pOut, null);
  if (quest.visible || hand.visible || S.held > 0) { camera.layers.set(NEAR); renderer.clearDepth(); renderer.render(scene, camera); }

  if (S.stage >= 4) S.secs = Math.max(0, S.secs - dt); const s = Math.ceil(S.secs); if (s !== shown) { shown = s; $('#timer').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
}

if (EMBED) await breathe();
/* ---------------------------------------------------------------- begin */
size(); wire(hallWorld); itemLayer(0); if (!TOUCH && !EMBED) survey(hallWorld); if (EMBED) await breathe(); $$('.panel').forEach((p) => { p.inert = true; });
const enter = $('#enter'), enter2 = $('#enter2'); let open = false;
function ready() { if (open) return; open = true; enter.disabled = false; enter.textContent = TOUCH ? 'Look by moving my phone' : 'Step inside'; if (TOUCH) enter2.hidden = false; if (!EMBED) { raf = requestAnimationFrame(frame); return; }
  try { sessionStorage.removeItem('room:again'); } catch (e) { /* private mode */ }
  window.FURYROOM = { stops: STOPS, keyDown, keyUp, allUp, set hook(h) { hook = h; }, scroll(p, jump) { trip.to = p; if (jump) trip.p = trip.pin = p; }, play(on) { if (on === playing) return; playing = on; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } if (!on) { allUp(); if (audio) audio.c.suspend(); } else if (audio) audio.c.resume(); } };
}
const begin = (m) => { try { sessionStorage.removeItem('room:again'); } catch (e) { /* private mode */ } if (m) motion(true); go(1); };
enter.addEventListener('click', () => begin(TOUCH)); enter2.addEventListener('click', () => begin(false));
document.fonts && document.fonts.load('600 20px Sora').catch(() => {});
/* shaders are prepared before the first picture, so nothing stalls later */
setTimeout(ready, 9000);
const b0 = performance.now();
/* the room is drawn into a picture, the thing in your hand straight to the
   screen: those are two different sets of shaders, so both are made ahead */
async function warm() {
  await handReady;
  glove(item); item.glove.visible = true; halo.visible = true; item.g.position.copy(item.held.p); item.tick(0, 0.01, true); item.outline.opacity = 0.01; item.outline.visible = true;
  itemLayer(0); camera.layers.set(0); renderer.setRenderTarget(rtRoom); const one = renderer.compileAsync(scene, camera);
  itemLayer(NEAR); camera.layers.set(NEAR); renderer.setRenderTarget(null); const two = renderer.compileAsync(scene, camera);
  await Promise.race([Promise.all([one, two]), new Promise((f) => setTimeout(f, 5000))]);
}
(async () => {
  await warm(); if (open) return; if (EMBED && !TOUCH) await survey(hallWorld); if (EMBED) await breathe();
  camera.position.set(0, 1.5, 0); renderer.render(scene, camera);
  if (EMBED) await breathe(); itemLayer(0); camera.layers.set(0); renderer.setRenderTarget(rtRoom); renderer.render(scene, camera); renderer.setRenderTarget(null); renderer.clear();
  if (renderer.debug.checkShaderErrors) console.log('built', b0 | 0, 'shaders', (performance.now() - b0) | 0); ready();
})().catch(ready);
if (location.hash === '#debug') window.ROOM = { S, go, grab, look, orbit, walk, keys, camera, renderer, mic, gyro, scene, setWorld, get item() { return item; }, get world() { return world; }, get quality() { return quality; } };
