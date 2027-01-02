/* THE HAND. A modelled hand (WebXR generic hand, MIT, see hand-LICENSE.md), closed
   round each object ahead of time by pose.mjs, joint by joint, until skin meets the
   object. hand.bin holds those poses; here they are smoothed, shaded and dressed. */
export function loop(P, I, rounds = 1, extra = []) { // Loop's smoothing: each round splits every triangle in four
  let ch = [[P, 3], ...extra];
  while (rounds--) {
    const n = ch[0][0].length / 3, E = new Map(), at = [], J = new Array(I.length * 4), K = 65536 * 16, mid = (a, b, c) => { const k = a < b ? a * K + b : b * K + a; let e = E.get(k); if (!e) { e = { a, b, o: [], i: n + at.length }; E.set(k, e); at.push(e); } e.o.push(c); return e.i; };
    for (let t = 0, j = 0; t < I.length; t += 3) { const a = I[t], b = I[t + 1], c = I[t + 2], x = mid(a, b, c), y = mid(b, c, a), z = mid(c, a, b); for (const q of [a, x, z, x, b, y, z, y, c, x, y, z]) J[j++] = q; }
    const near = Array.from({ length: n }, () => []), rim = Array.from({ length: n }, () => []); at.forEach((e) => { near[e.a].push(e.b); near[e.b].push(e.a); if (e.o.length < 2) { rim[e.a].push(e.b); rim[e.b].push(e.a); } });
    ch = ch.map(([A, s]) => { const B = new Float32Array((n + at.length) * s);
      for (let c = 0; c < s; c++) { const g = (i) => A[i * s + c];
        for (let i = 0; i < n; i++) { const r = rim[i]; if (r.length) { B[i * s + c] = r.length === 2 ? g(i) * 0.75 + (g(r[0]) + g(r[1])) / 8 : g(i); continue; } const N = near[i], m = N.length, w = m === 3 ? 3 / 16 : 3 / (8 * m); let u = 0; for (const q of N) u += g(q); B[i * s + c] = g(i) * (1 - m * w) + u * w; }
        for (const e of at) B[e.i * s + c] = e.o.length === 2 ? (g(e.a) + g(e.b)) * 0.375 + (g(e.o[0]) + g(e.o[1])) * 0.125 : (g(e.a) + g(e.b)) / 2; }
      return [B, s]; }); I = J;
  }
  return { P: ch[0][0], I, extra: ch.slice(1) };
}
export const NAIL = 9; // points along each side of a nail
let D = null;
export const handReady = typeof document === 'undefined' ? null : fetch(new URL('hand.bin', import.meta.url)).then((r) => (r.ok ? r.arrayBuffer() : null)).then((b) => { D = b; }).catch(() => {});
export function makeHand(THREE, { pose = 0, fine = 1, skin = '#b58d7c', cuff = '#f52d5d' } = {}) {
  const out = new THREE.Group(); out.userData.away = new THREE.Vector3(0.4, -0.5, 0.75); if (!D) return out;
  const [nv, nt, na, nn] = new Uint32Array(D, 0, 4), I = Array.from(new Uint16Array(D, 16, nt * 3)); let o = 16 + nt * 6; o += (4 - (o % 4)) % 4; const size = 88 + nv * 6 + nn * 6 + na, S = size + ((4 - (size % 4)) % 4); o += S * pose;
  const f = new Float32Array(D, o, 22), un = (off, n) => { const u = new Uint16Array(D, off, n * 3), p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = f[16 + (i % 3)] + (u[i] / 65535) * f[19 + (i % 3)]; return p; };
  const P = un(o + 88, nv), nail = un(o + 88 + nv * 6, nn), ao = Float32Array.from(new Uint8Array(D, o + 88 + nv * 6 + nn * 6, na), (v) => v / 255);
  let m = loop(P, I, 1); if (fine) { const q = loop(m.P, m.I, 1, [[ao, 1]]); m = { P: q.P, I: q.I, ao: q.extra[0][0] }; } else m.ao = ao;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(m.P, 3)); g.setIndex(m.I); g.computeVertexNormals();
  /* where light cannot reach, skin goes deeper and redder rather than grey */
  const c = new Float32Array(m.P.length); m.ao.forEach((v, i) => { const k = Math.min(1, Math.max(0, v)); c[i * 3] = 0.34 + 0.66 * k; c[i * 3 + 1] = 0.16 + 0.84 * k; c[i * 3 + 2] = 0.15 + 0.85 * k; }); g.setAttribute('color', new THREE.BufferAttribute(c, 3));
  const M = (x) => new THREE.MeshPhysicalMaterial({ roughness: 0.58, envMapIntensity: 0.85, fog: false, ...x });
  out.add(new THREE.Mesh(g, M({ color: skin, vertexColors: true, sheen: 0.35, sheenRoughness: 0.5, sheenColor: new THREE.Color('#ffb9a6') })));
  const ng = new THREE.BufferGeometry(), ni = []; for (let k = 0; k < nn / (NAIL * NAIL); k++) for (let i = 0; i < NAIL - 1; i++) for (let j = 0; j < NAIL - 1; j++) { const a = k * NAIL * NAIL + i * NAIL + j; ni.push(a, a + 1, a + NAIL, a + 1, a + NAIL + 1, a + NAIL); }
  ng.setAttribute('position', new THREE.BufferAttribute(nail, 3)); ng.setIndex(ni); ng.computeVertexNormals(); out.add(new THREE.Mesh(ng, M({ color: '#cf9f92', roughness: 0.3, clearcoat: 0.5, clearcoatRoughness: 0.25, side: THREE.DoubleSide })));
  /* a soft sleeve over the wrist, with the pink edge */
  const sl = new THREE.Group(); sl.matrixAutoUpdate = false; sl.matrix.fromArray(f); out.add(sl); out.userData.away.set(0, 1, 0).transformDirection(sl.matrix);
  const tube = (l, mat) => { const t = new THREE.Mesh(new THREE.LatheGeometry(l.map(([x, y]) => new THREE.Vector2(x / 1000, y / 1000)), 72), mat), p = t.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), w = 1 + 0.02 * Math.sin(y * 190 + Math.atan2(p.getZ(i), p.getX(i)) * 2) * Math.min(1, Math.max(0, (y - 0.085) / 0.03)); p.setX(i, p.getX(i) * 0.79 * w + 0.0395 + (y - 0.06) * 0.05); p.setZ(i, p.getZ(i) * 1.06 * w + 0.0085); } t.geometry.computeVertexNormals(); sl.add(t); };
  const cloth = M({ color: '#1d2029', roughness: 0.85, side: THREE.DoubleSide });
  tube([[27, 74], [29.5, 64], [31, 61.5], [32.6, 62], [33.4, 64.5], [34, 70], [34.6, 82], [35.4, 100], [37, 125], [38.5, 150], [40, 180], [42, 260], [45, 400], [47, 560], [44, 566], [0, 568]], cloth); tube([[33.6, 67], [34.7, 67.6], [35, 69.5], [35.1, 72.5], [34.9, 74.4], [33.8, 75]], M({ color: cuff, roughness: 0.5, side: THREE.DoubleSide }));
  return out;
}
