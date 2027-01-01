// Korean timber buildings: tiled roofs, houses, walls, pavilions.
import * as THREE from 'three';
const SZ = (t) => .62 * t + .38 * Math.pow(t, 2.1);                 // concave slope, steeper to the ridge

/* Tiled roof over an eave rectangle w x d, eaves at y, ridge h higher. type: gable | hip | paljak
   lift = corner rise, flare = corner push-out in plan */
export function giwaRoof(k, { x = 0, y = 3, z = 0, w = 9, d = 6, h = 2, type = 'paljak', lift = .35, flare = .25, color = '#4a5058', under = '#6b4b35', ridge = '#e6e2da', rafters = true, rib = .29 } = {}) {
  const hw = w / 2, hd = d / 2, g = type === 'gable' ? 0 : type === 'hip' ? hd : hd * .5, inner = hw - g, N = 9;
  // one slope: across runs along the eave (length 2*half), depth inward is hd; tmax limits it at hips
  const slope = (half, other, rot, ox, tmax, isSide) => {
    const P = (a, t) => { const e = Math.pow(Math.min(1, Math.abs(a) / half), 3), q = 1 - t; const aa = a * (1 + flare * e * q / half), b = other - t * hd + flare * e * q; return new THREE.Vector3(aa, SZ(t) * h + lift * e * q * q, b); };
    const nx = Math.max(6, Math.ceil(half * 2 / .5)), pos = [], idx = [], uv = []; for (let i = 0; i <= nx; i++) { const a = -half + 2 * half * i / nx, tm = tmax(a); for (let j = 0; j <= N; j++) { const p = P(a, tm * j / N); pos.push(p.x, p.y, p.z); uv.push(a, tm * j / N * hd); } }
    for (let i = 0; i < nx; i++) for (let j = 0; j < N; j++) { const q = i * (N + 1) + j; idx.push(q, q + N + 1, q + 1, q + N + 1, q + N + 2, q + 1); }
    const s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); s.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); s.setIndex(idx); s.computeVertexNormals();
    const M = new THREE.Matrix4().makeRotationY(rot).setPosition(x, y, z); k.add(s, 'giwa', { matrix: M, color });
    const u = s.clone().translate(0, -.13, 0); u.index.array.reverse(); u.computeVertexNormals(); k.add(u, 'matte!', { matrix: M, color: under, shadow: false });
    // round tiles running down the slope
    const rp = [], ri = [], S = 3, R = .078; const nr = Math.floor(half * 2 / rib); for (let c = 0; c <= nr; c++) { const a = -half + .06 + (2 * half - .12) * c / nr, tm = tmax(a); if (tm < .06) continue; const m = Math.max(2, Math.round(5 * tm)), b0 = rp.length / 3; for (let j = 0; j <= m; j++) { const p = P(a, tm * j / m), q = P(a, Math.min(1, tm * j / m + .02)), n = new THREE.Vector3(0, -(q.z - p.z), q.y - p.y).normalize(); if (n.y < 0) n.negate(); for (let s2 = 0; s2 <= S; s2++) { const th = Math.PI * s2 / S; rp.push(p.x + Math.cos(th) * R, p.y + n.y * Math.sin(th) * R * 1.15 + .01, p.z + n.z * Math.sin(th) * R + (j ? 0 : .05)); } } for (let j = 0; j < m; j++) for (let s2 = 0; s2 < S; s2++) { const q = b0 + j * (S + 1) + s2; ri.push(q, q + 1, q + S + 1, q + 1, q + S + 2, q + S + 1); } }
    const t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.Float32BufferAttribute(rp, 3)); t.setIndex(ri); t.computeVertexNormals(); k.add(t, 'giwa', { matrix: M, color });
    if (rafters) { const rg = []; const c2 = Math.floor(half * 2 / .36); for (let c = 0; c <= c2; c++) { const a = -half + .15 + (2 * half - .3) * c / c2, tm = Math.min(.3, tmax(a)); if (tm < .07) continue; const p = P(a, 0), q = P(a, tm), l = p.distanceTo(q), b = new THREE.CylinderGeometry(.055, .055, l, 4, 1, true).rotateX(Math.PI / 2); b.lookAt(q.clone().sub(p)); b.translate((p.x + q.x) / 2, (p.y + q.y) / 2 - .22, (p.z + q.z) / 2 - .04); k.add(b, 'wood!', { matrix: M, color: under, shadow: false }); } }
    return P;
  };
  const f = (a) => { const o = hw - Math.abs(a); return type === 'gable' || o >= g ? 1 : Math.min(1, o / hd); };
  slope(hw, hd, 0, 0, f); slope(hw, hd, Math.PI, 0, f);
  const R = (pts, r, c) => k.tube(pts.map((p) => [p[0] + x, p[1] + y, p[2] + z]), r, 'giwa', { color: c, seg: 7 });
  const top = type === 'hip' ? Math.max(0, hw - hd) : inner + (type === 'gable' ? .05 : 0);
  if (type !== 'gable') {
    const g1 = (a) => Math.min(1, (hd - Math.abs(a)) / hd, g / hd), sl = (rot) => slope(hd, hw, rot, 0, g1, true); sl(Math.PI / 2); sl(-Math.PI / 2);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const pts = []; for (let i = 0; i <= 6; i++) { const t = i / 6 * g / hd, q = 1 - t, e = Math.pow(1 - i / 6 * 0, 3) * Math.pow((hd - t * hd) / hd, 3); pts.push([sx * (hw - t * hd + flare * q * e), SZ(t) * h + lift * e * q * q + .08, sz * (hd - t * hd + flare * q * e)]); } R(pts, .13, color); R(pts.map((p) => [p[0], p[1] + .1, p[2]]), .09, color); }
    if (type === 'paljak') for (const s of [-1, 1]) { const y0 = SZ(g / hd) * h, zz = hd - g, sh = new THREE.Shape([new THREE.Vector2(-zz, y0 - .1), new THREE.Vector2(zz, y0 - .1), new THREE.Vector2(zz * .5, SZ(1 - .5 * zz / hd) * h), new THREE.Vector2(0, h), new THREE.Vector2(-zz * .5, SZ(1 - .5 * zz / hd) * h)]); k.add(new THREE.ShapeGeometry(sh), 'wood', { pos: [x + s * (inner - .12), y, z], rot: s * Math.PI / 2, color: '#8d7a66' }); for (const q of [-1, 1]) R([0, .25, .5, .75, 1].map((t) => [s * inner, SZ(g / hd + (1 - g / hd) * t) * h + .1, q * zz * (1 - t)]), .12, color); }
  } else for (const s of [-1, 1]) for (const q of [-1, 1]) R([0, .25, .5, .75, 1].map((t) => [s * hw * .995, SZ(t) * h + .08 + lift * (1 - t) * (1 - t), q * (hd * (1 - t) + flare * (1 - t))]), .11, color);
  if (top > .1) { const c = (t) => .10 * t * t; const L = [-1, -.5, 0, .5, 1].map((t) => [t * top, h + .12 + c(t), 0]); R(L, .17, ridge); R(L.map((p) => [p[0], p[1] + .2, 0]), .15, color); R(L.map((p) => [p[0], p[1] + .34, 0]), .09, color); } else { k.cyl(.28, .12, .5, 'giwa', { pos: [x, y + h, z], color }); k.add(new THREE.SphereGeometry(.2, 10, 8), 'giwa', { pos: [x, y + h + .6, z], color }); }
}
// lattice door pair with paper, lit from inside at night. facing +z
function lattice(k, x, y, z, w, h, lit, ry = 0) {
  const M = k.latM ??= [0, 1].map((on) => { const t = k.canvas(256, 256, (c) => { const g = c.createRadialGradient(128, 110, 20, 128, 128, 190); g.addColorStop(0, '#fff1d2'); g.addColorStop(1, '#dcb987'); c.fillStyle = on ? g : '#ddd6c6'; c.fillRect(0, 0, 256, 256); c.fillStyle = '#6a4a32'; for (const o of [0, 128]) { for (let i = 1; i < 8; i++) c.fillRect(o + i * 16 - 1, 10, 3, 182); for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) c.fillRect(o, [14, 86, 158][j] + i * 9, 128, 2.5); c.fillRect(o, 192, 128, 64); c.fillStyle = '#84603f'; c.fillRect(o + 14, 204, 100, 38); c.fillStyle = '#6a4a32'; for (const q of [0, 119]) c.fillRect(o + q, 0, 9, 256); c.fillRect(o, 0, 128, 10); c.fillRect(o, 246, 128, 10); } }); const m = k.own(new THREE.MeshStandardMaterial({ map: t, roughness: .9, ...(on ? { emissive: '#ffb868', emissiveMap: t, emissiveIntensity: 0 } : {}) })); m.userData = { snow: 0, glow: .8, day: .03 }; if (on) k.glowMats.push(m); return m; });
  k.add(new THREE.PlaneGeometry(w, h), M[lit ? 1 : 0], { pos: [x, y + h / 2, z + .03], rot: ry, shadow: false });
}
/* Tiled-roof house, front on local +z. bays of ~2.4 m. open: list of bay indices left as an open wooden floor (대청) */
export function hanok(k, { x = 0, z = 0, rot = 0, bays = 4, bay = 2.4, d = 4.6, h = 2.5, base = .45, type = 'paljak', open = [], lit = .6, over = 1.0, roofH, wood = '#7a5638', wall = '#e6e0d4', solid = true, shop } = {}) {
  k.at(x, z, rot, () => {
    const w = bays * bay, hw = w / 2, hd = d / 2; k.box(w + 1.4, base, d + 1.5, 'stonewall', { color: '#d8d4cc' }); if (solid) { k.block(0, 0, w + .4, d + .4); k.block(0, hd + .5, w + 1.2, .6, 0, -9, .2); }
    for (let i = 0; i <= bays; i++) for (const s of [-1, 1]) { k.cyl(.17, .17, .14, 'granite', { pos: [-hw + i * bay, base, s * hd], color: '#c7c3bb' }); k.cyl(.125, .115, h, 'wood', { pos: [-hw + i * bay, base + .1, s * hd], color: wood, seg: 10 }); }
    for (const s of [-1, 1]) { k.box(w + .3, .24, .2, 'wood', { pos: [0, base + h - .1, s * hd], color: wood }); k.box(.2, .24, d, 'wood', { pos: [s * hw, base + h - .1, 0], color: wood }); k.box(w, .14, .12, 'wood', { pos: [0, base + .12, s * hd], color: wood }); }
    k.box(w, .1, d, 'wood!', { pos: [0, base + .12, 0], color: '#9a7148' });
    for (let i = 0; i < bays; i++) {
      const cx = -hw + (i + .5) * bay; k.box(bay - .2, h, .1, 'plaster', { pos: [cx, base + .1, -hd], color: wall });
      if (open.includes(i)) { k.box(bay, h, .08, 'plaster!', { pos: [cx, base + .1, -hd + .15], color: '#cdbfa8' }); if (i === 0 || i === bays - 1) k.box(.1, h, d - .3, 'plaster', { pos: [Math.sign(cx) * hw, base + .1, 0], color: wall }); continue; }
      const L = k.random() < lit; k.box(bay - .2, h * .18, .1, 'plaster', { pos: [cx, base + .1 + h * .82, hd], color: wall }); k.box(bay - .2, h, .06, 'plaster', { pos: [cx, base + .1, hd - .12], color: wall }); lattice(k, cx, base + .24, hd + .01, bay - .32, h * .76, L); if (L) k.light(cx, 1.5, hd + .9, '#ffbf7a', 7, 9, { spec: false });
    }
    for (const s of [-1, 1]) { k.box(.1, h, d - .2, 'plaster', { pos: [s * hw, base + .1, 0], color: wall }); k.box(.12, .1, d, 'wood', { pos: [s * (hw + .02), base + h * .45, 0], color: wood }); }
    k.giwaRoof({ y: base + h + .22, w: w + over * 2, d: d + over * 2, h: roofH ?? (d + over * 2) * .30, type, under: wood });
    if (shop) k.sign(shop, { y: base + h - .62, z: hd + .22, w: Math.min(2.6, bay * 1.1), h: .5, style: 'wood', bg: '#7b5737', fg: '#f6ecd8' });
  });
}
// stone-and-clay wall capped with tiles along points
export function hanokWall(k, pts, { h = 1.7, color = '#cbbfa9', solid = true } = {}) {
  for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], L = Math.hypot(bx - ax, bz - az), rot = -Math.atan2(bz - az, bx - ax); k.at((ax + bx) / 2, (az + bz) / 2, rot, () => { k.box(L, h * .5, .5, 'stonewall', { color: '#d9d2c6' }); k.box(L, h * .5, .42, 'plaster', { pos: [0, h * .5, 0], color }); k.giwaRoof({ y: h, w: L + .1, d: 1.0, h: .32, type: 'gable', lift: 0, flare: 0, rafters: false, under: '#57504a', rib: .25 }); if (solid) k.block(0, 0, L, .6); }); }
}
// open pavilion (정자) or bell pavilion. paint: 'wood' | 'dancheong'
export function pavilion(k, { x = 0, z = 0, rot = 0, w = 4, d = 4, h = 2.8, base = .6, n = [2, 2], paint = 'wood', type = 'hip', over = 1.3, roofH, rail = true, steps = true, color = '#7a5638' } = {}) {
  const red = paint === 'dancheong', col = red ? '#8d2b22' : color;
  k.at(x, z, rot, () => {
    const hw = w / 2, hd = d / 2; k.box(w + 1.2, base, d + 1.2, 'granite', { color: '#cfcbc3' }); k.floor(0, 0, w + 1.2, d + 1.2, base); if (steps) { const m = Math.max(1, Math.ceil(base / .17)); for (let i = 0; i < m; i++) k.box(2.2, base * (m - i) / (m + 1), .32, 'granite', { pos: [0, 0, hd + .76 + i * .32], color: '#d4d0c8' }); k.floor(0, hd + .6 + m * .16, 2.2, m * .32 + .1, base, { to: 0 }); }
    for (let i = 0; i < n[0]; i++) for (let j = 0; j < n[1]; j++) if (i === 0 || j === 0 || i === n[0] - 1 || j === n[1] - 1) { const px = -hw + w * i / (n[0] - 1), pz = -hd + d * j / (n[1] - 1), r = Math.max(.12, h * .045); k.cyl(r * 1.5, r * 1.3, .3, 'granite!', { pos: [px, base, pz], color: '#c9c5bd' }); k.cyl(r * 1.08, r, h, 'paint', { pos: [px, base + .2, pz], color: col, seg: 14 }); k.blockCircle(px, pz, r * 1.3); }
    beams(k, w, d, base + h, red);
    if (rail) for (const [a, b, l, q] of [[0, -hd, w, 0], [-hw, 0, d, 1], [hw, 0, d, 1]]) { for (const yy of [.35, .7]) k.box(l, .07, .07, 'wood', { pos: [a, base + yy, b], rot: q ? Math.PI / 2 : 0, color: red ? '#7d2a22' : color }); k.block(a, b, l, .15, q ? Math.PI / 2 : 0); }
    k.giwaRoof({ y: base + h + (red ? .95 : .3), w: w + over * 2, d: d + over * 2, h: roofH ?? (d + over * 2) * .36, type, lift: red ? .9 : .4, flare: red ? .55 : .3, under: red ? '#2f6b57' : color });
  });
}
// painted bracket ring (단청) or plain beams
function beams(k, w, d, y, red) {
  if (!red) { for (const s of [-1, 1]) { k.box(w + .3, .26, .2, 'wood', { pos: [0, y, s * d / 2], color: '#7a5638' }); k.box(.2, .26, d + .3, 'wood', { pos: [s * w / 2, y, 0], color: '#7a5638' }); } return; }
  const t = k.danT ??= k.canvas(512, 128, (x, W, H) => { x.fillStyle = '#1f5c4b'; x.fillRect(0, 0, W, H); x.fillStyle = '#b3402e'; x.fillRect(0, 0, W, 12); x.fillRect(0, H - 12, W, 12); x.fillStyle = '#e8e2d0'; x.fillRect(0, 13, W, 3); x.fillRect(0, H - 16, W, 3); for (let i = 0; i < 4; i++) { const c = i * 128 + 64; for (const [r, f] of [[40, '#e8e2d0'], [36, '#2c4f86'], [27, '#c9592f'], [18, '#e6b84a'], [9, '#1f5c4b']]) { x.fillStyle = f; for (let p = 0; p < 6; p++) { const a = p * 1.047; x.beginPath(); x.ellipse(c + Math.cos(a) * r * .5, 64 + Math.sin(a) * r * .5, r * .5, r * .5, 0, 0, 7); x.fill(); } } x.fillStyle = '#c9592f'; x.fillRect(c + 52, 20, 10, 88); x.fillStyle = '#e6b84a'; x.fillRect(c + 64, 20, 4, 88); } }, { repeat: [1, 1] });
  const m = k.danM ??= (() => { const m = k.own(new THREE.MeshStandardMaterial({ map: t, roughness: .7 })); m.userData.snow = 0; return m; })();
  const B = (L, hh, dd, pos, r) => { const g = new THREE.BoxGeometry(L, hh, dd), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * L / 2.4); k.add(g, m, { pos, rot: r }); };
  for (const s of [-1, 1]) for (const [o, hh, yy] of [[0, .42, .1], [.16, .26, .46], [.42, .22, .72]]) { B(w + .4 + o * 2, hh, .24, [0, y + yy, s * (d / 2 + o)], 0); B(d + .4 + o * 2, hh, .24, [s * (w / 2 + o), y + yy, 0], Math.PI / 2); }
  const arm = (a, b, r) => { for (let i = 0; i < 3; i++) k.box(.16, .18, .5 + i * .34, 'paint', { pos: [a, y + .28 + i * .22, b], rot: r, color: ['#2f7a62', '#b3402e', '#2c4f86'][i] }); };
  const nx = Math.round(w / 1.15), nd = Math.round(d / 1.15); for (let i = 0; i <= nx; i++) for (const s of [-1, 1]) arm(-w / 2 + w * i / nx, s * (d / 2 + .2), 0); for (let i = 0; i <= nd; i++) for (const s of [-1, 1]) arm(s * (w / 2 + .2), -d / 2 + d * i / nd, Math.PI / 2);
}
