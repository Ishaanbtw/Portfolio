/* A HAND THAT FITS WHAT IT HOLDS. The skin is one continuous surface: every
   bone is a soft capsule, the capsules melt into each other, and the surface
   is traced from that field, so there are no joints or seams to see.
   The object is described by its outline where you grip it: half sizes a (from
   the palm outwards) and b (across), n = how square it is. In the hand's own
   space the object runs along y, the palm is at +x, the fingers go round the
   far side (-z) and the thumb comes round the near side (+z). */
export function makeHand(THREE, { a = 0.016, b = a, n = 2, fine = 1, start = 0.017, cuff = '#f52d5d', skin = '#bcc2d2' } = {}) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), W = 720, sgn = Math.sign;
  /* the line a finger follows: the outline, pushed out by the finger's own radius */
  const line = (off) => { const A = Math.max(a, n > 2 ? a : 0.0095), B = Math.max(b, n > 2 ? b : 0.0095), p = []; for (let i = 0; i < W; i++) { const t = (i / W) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); p.push([A * sgn(c) * Math.abs(c) ** (2 / n), -B * sgn(s) * Math.abs(s) ** (2 / n)]); }
    return p.map(([x, z], i) => { const q = p[(i + 1) % W], r = p[(i + W - 1) % W]; let dx = q[0] - r[0], dz = q[1] - r[1]; const l = Math.hypot(dx, dz) || 1; return [x - (dz / l) * off, z + (dx / l) * off]; }); };
  /* walk along it joint by joint; dir 1 is the fingers' way round, -1 the thumb's */
  const walk = (off, start, lens, dir) => { const L = line(off), out = []; let i = 0, s = 0; while (s < start && i < W / 2) { const A = L[(i * dir + W) % W], B = L[((i + 1) * dir + W) % W]; s += Math.hypot(A[0] - B[0], A[1] - B[1]); i++; } const at = (k) => L[(((k * dir) % W) + W) % W]; out.push(at(i)); for (const len of lens) { const o = at(i); let k = i, best = i; while (k < i + W * 0.45) { k++; const q = at(k), d = Math.hypot(q[0] - o[0], q[1] - o[1]); best = k; if (d >= len) break; } i = best; out.push(at(i)); } return out; };
  const C = []; // capsules: from, to, radii, which part
  const bone = (p, q, r1, r2, part) => C.push({ p, q, r1, r2, part });
  const F = [[0.0285, 0.0083, 0.95], [0.0095, 0.0087, 1.04], [-0.0095, 0.0083, 0.98], [-0.0275, 0.0073, 0.8]], ends = [];
  F.forEach(([y, r, k], i) => {
    const w = walk(r * 0.96, start, [0.036 * k, 0.0235 * k, 0.0175 * k], 1).map(([x, z], j) => V(x, y - j * 0.0016 * (1 + i * 0.3), z));
    bone(w[0], w[1], r * 1.14, r * 1.03, i); bone(w[1], w[2], r * 1.03, r * 0.95, i); bone(w[2], w[3], r * 0.95, r * 0.86, i); ends.push(w[0]);
  });
  const o = ends[1], back = Math.max(0.012, a + 0.012), wrist = V(back + 0.013, -0.036, o.z + 0.083), palm = [V(back + 0.005, 0.012, o.z + 0.058), V(back + 0.006, -0.002, o.z + 0.061), V(back + 0.006, -0.017, o.z + 0.062), V(back + 0.004, -0.03, o.z + 0.058)];
  ends.forEach((e, i) => bone(e.clone().add(V(0.0035, 0, 0.001)), palm[i], 0.0112 - i * 0.0005, 0.0132 - i * 0.0006, 9)); palm.forEach((p) => bone(p, wrist, 0.0135, 0.0185, 9));
  /* thumb: its own fat base, then round the near side and a little up */
  const t = walk(0.0092, 0.012, [0.033, 0.0265], -1), y = [0.027, 0.0395, 0.0455]; const T = t.map(([x, z], i) => V(x, y[i], z));
  bone(palm[0].clone().add(V(-0.002, 0.002, -0.006)), T[0], 0.0158, 0.0122, 8); bone(T[0], T[1], 0.0115, 0.0098, 8); bone(T[1], T[2], 0.0098, 0.0084, 8);
  const arm = V(wrist.x + 0.006, wrist.y - 0.03, wrist.z + 0.03); bone(wrist, arm, 0.0188, 0.0195, 9);

  C.forEach((c) => { c.d = c.q.clone().sub(c.p); c.l = c.d.lengthSq() || 1e-9; });
  const dist = (x, y, z, c) => { const px = x - c.p.x, py = y - c.p.y, pz = z - c.p.z, h = Math.min(1, Math.max(0, (px * c.d.x + py * c.d.y + pz * c.d.z) / c.l)); return Math.hypot(px - c.d.x * h, py - c.d.y * h, pz - c.d.z * h) - (c.r1 + (c.r2 - c.r1) * h); };
  const melt = (d, e, k) => { const h = Math.max(k - Math.abs(d - e), 0) / k; return Math.min(d, e) - h * h * k * 0.25; };
  const part = new Float64Array(10), BLEND = [0.0022, 0.0022, 0.0022, 0.0022];
  const field = (x, y, z) => { part.fill(1); for (const c of C) { const d = dist(x, y, z, c); part[c.part] = part[c.part] === 1 ? d : melt(part[c.part], d, c.part === 9 ? 0.012 : 0.0045); } let f = part[0]; for (let i = 1; i < 4; i++) f = melt(f, part[i], BLEND[i]); f = melt(f, part[9], 0.01); return melt(f, part[8], 0.0045 + 0.007 * Math.min(1, Math.max(0, (z - o.z - 0.02) / 0.03))); };

  /* trace it: one point per cell the surface passes through, joined to its neighbours */
  const lo = V(1, 1, 1), hi = V(-1, -1, -1); C.forEach((c) => [c.p, c.q].forEach((p) => { lo.min(p.clone().subScalar(0.024)); hi.max(p.clone().addScalar(0.024)); }));
  const s = 0.0019 / fine, B = 6, nb = [0, 1, 2].map((i) => Math.ceil((hi.getComponent(i) - lo.getComponent(i)) / s / B)), N = nb.map((k) => k * B + 1), G = new Float32Array(N[0] * N[1] * N[2]).fill(1), id = (i, j, k) => i + N[0] * (j + N[1] * k), reach = s * B * 0.5 * Math.sqrt(3) + 0.004;
  for (let c = 0; c < nb[2]; c++) for (let d = 0; d < nb[1]; d++) for (let e = 0; e < nb[0]; e++) { const m = field(lo.x + (e + 0.5) * B * s, lo.y + (d + 0.5) * B * s, lo.z + (c + 0.5) * B * s); if (Math.abs(m) > reach) { if (m < 0) for (let k = 0; k <= B; k++) for (let j = 0; j <= B; j++) for (let i = 0; i <= B; i++) { const q = id(e * B + i, d * B + j, c * B + k); if (G[q] === 1) G[q] = -1; } continue; } for (let k = 0; k <= B; k++) for (let j = 0; j <= B; j++) for (let i = 0; i <= B; i++) { const q = id(e * B + i, d * B + j, c * B + k); if (G[q] === 1 || G[q] === -1) G[q] = field(lo.x + (e * B + i) * s, lo.y + (d * B + j) * s, lo.z + (c * B + k) * s); } }
  const pos = [], nor = [], idx = [], cell = new Int32Array(G.length).fill(-1), E = []; for (let p = 0; p < 8; p++) for (const bit of [1, 2, 4]) if (!(p & bit)) E.push([p, p | bit]);
  const v = new Float32Array(8), g3 = V(0, 0, 0), h = 0.0007;
  for (let k = 0; k < N[2] - 1; k++) for (let j = 0; j < N[1] - 1; j++) for (let i = 0; i < N[0] - 1; i++) {
    let neg = 0; for (let p = 0; p < 8; p++) { v[p] = G[id(i + (p & 1), j + ((p >> 1) & 1), k + (p >> 2))]; if (v[p] < 0) neg++; } if (!neg || neg === 8) continue;
    let x = 0, y = 0, z = 0, m = 0; for (const [p, q] of E) if (v[p] < 0 !== v[q] < 0) { const u = v[p] / (v[p] - v[q]); x += (p & 1) + u * ((q & 1) - (p & 1)); y += ((p >> 1) & 1) + u * (((q >> 1) & 1) - ((p >> 1) & 1)); z += (p >> 2) + u * ((q >> 2) - (p >> 2)); m++; }
    x = lo.x + (i + x / m) * s; y = lo.y + (j + y / m) * s; z = lo.z + (k + z / m) * s; g3.set(field(x + h, y, z) - field(x - h, y, z), field(x, y + h, z) - field(x, y - h, z), field(x, y, z + h) - field(x, y, z - h)).normalize();
    const f = field(x, y, z); cell[id(i, j, k)] = pos.length / 3; pos.push(x - g3.x * f, y - g3.y * f, z - g3.z * f); nor.push(g3.x, g3.y, g3.z);
  }
  const quad = (p, q, r, t, turn) => { if (p < 0 || q < 0 || r < 0 || t < 0) return; turn ? idx.push(p, q, r, p, r, t) : idx.push(p, r, q, p, t, r); };
  for (let k = 1; k < N[2] - 1; k++) for (let j = 1; j < N[1] - 1; j++) for (let i = 1; i < N[0] - 1; i++) { const a0 = G[id(i, j, k)] < 0; if (a0 !== G[id(i + 1, j, k)] < 0) quad(cell[id(i, j - 1, k - 1)], cell[id(i, j, k - 1)], cell[id(i, j, k)], cell[id(i, j - 1, k)], a0); if (a0 !== G[id(i, j + 1, k)] < 0) quad(cell[id(i - 1, j, k - 1)], cell[id(i - 1, j, k)], cell[id(i, j, k)], cell[id(i, j, k - 1)], a0); if (a0 !== G[id(i, j, k + 1)] < 0) quad(cell[id(i - 1, j - 1, k)], cell[id(i, j - 1, k)], cell[id(i, j, k)], cell[id(i - 1, j, k)], a0); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setIndex(idx);
  const M = (c, x = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.7, envMapIntensity: 0.8, fog: false, ...x });
  const out = new THREE.Group(), body = new THREE.Mesh(geo, M(skin)); out.add(body);
  /* the cuff closes the wrist: a soft sleeve with a pink edge */
  const dir = arm.clone().sub(wrist).normalize(), sleeve = new THREE.Group(); sleeve.position.copy(arm).addScaledVector(dir, -0.008); sleeve.quaternion.setFromUnitVectors(V(0, 1, 0), dir); out.add(sleeve);
  const lathe = (l) => new THREE.LatheGeometry(l.map(([x, y]) => new THREE.Vector2(x / 1000, y / 1000)).reverse(), 64); sleeve.add(new THREE.Mesh(lathe([[18, 2], [21.5, 0.5], [23.6, 1.6], [24.6, 5], [25.6, 24], [26, 40], [24.6, 42.5], [0, 43]]), M('#20222c', { side: THREE.DoubleSide })), new THREE.Mesh(lathe([[24.5, 6], [25.8, 6.6], [26.1, 9], [25.9, 11.4], [24.8, 12]]), M(cuff, { side: THREE.DoubleSide })));
  out.userData.away = dir; return out;
}
