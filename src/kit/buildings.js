// City buildings, shopfronts, signs.
import * as THREE from 'three';
import { ctx, FONT, rng } from './tex.js';
const uvRect = (g, [u0, v0, u1, v1]) => { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u0 + u.getX(i) * (u1 - u0), v0 + u.getY(i) * (v1 - v0)); return g; };

// 4 x 4 window interiors: 0-5 unlit, 6-15 lit
function windowMats(k) {
  if (k.winM) return k.winM; const r = rng(21), n = 256;
  const t = k.canvas(n * 4, n * 4, (x) => {
    for (let i = 0; i < 16; i++) {
      x.save(); x.translate((i % 4) * n, (i >> 2) * n); x.beginPath(); x.rect(0, 0, n, n); x.clip(); const lit = i > 5, warm = i % 3 !== 0;
      const g = x.createLinearGradient(0, 0, 0, n); if (lit) { g.addColorStop(0, warm ? '#ffe2b0' : '#eef4ff'); g.addColorStop(.5, warm ? '#e8b878' : '#c3d0de'); g.addColorStop(1, warm ? '#8a5f38' : '#7d8894'); } else { g.addColorStop(0, '#39434f'); g.addColorStop(1, '#1a2027'); } x.fillStyle = g; x.fillRect(0, 0, n, n);
      if (i % 4 === 0) { x.fillStyle = lit ? 'rgba(120,90,60,.5)' : 'rgba(150,155,160,.45)'; for (let y = 0; y < n * (.4 + r() * .5); y += 9) x.fillRect(0, y, n, 5); }            // blinds
      if (i % 4 === 1) { x.fillStyle = lit ? 'rgba(255,240,215,.55)' : 'rgba(165,160,150,.55)'; x.fillRect(0, 0, n * .28, n); x.fillRect(n * .74, 0, n * .26, n); x.fillStyle = 'rgba(0,0,0,.12)'; for (let a = 0; a < n; a += 14) if (a < n * .28 || a > n * .74) x.fillRect(a, 0, 5, n); }
      if (i % 4 === 2) { x.fillStyle = lit ? '#fff' : '#4b5561'; for (let a = 0; a < 3; a++) x.fillRect(30 + a * 75, 22, 48, 7); x.fillStyle = 'rgba(20,18,16,.6)'; for (let a = 0; a < 4; a++) x.fillRect(r() * n, n * (.55 + r() * .2), 20 + r() * 50, n); }
      if (i % 4 === 3) { x.fillStyle = lit ? 'rgba(60,40,25,.55)' : 'rgba(10,12,15,.5)'; x.fillRect(0, n * .62, n, n * .4); x.fillStyle = lit ? 'rgba(90,60,40,.8)' : 'rgba(60,65,70,.7)'; for (let a = 0; a < 6; a++) x.fillRect(a * 44 + r() * 14, n * (.45 + r() * .1), 22, n * .2); }
      x.strokeStyle = '#4a4f55'; x.lineWidth = 12; x.strokeRect(4, 4, n - 8, n - 8); x.fillStyle = '#4a4f55'; x.fillRect(n / 2 - 4, 0, 8, n);
      x.restore();
    }
  });
  const base = { map: t, roughness: .09, metalness: .25 }; const dark = k.own(new THREE.MeshStandardMaterial(base)), lit = k.own(new THREE.MeshStandardMaterial({ ...base, emissive: '#fff', emissiveMap: t, emissiveIntensity: 0 }));
  dark.userData.snow = lit.userData.snow = .1; lit.userData.glow = .95; lit.userData.day = .10; k.glowMats.push(lit);
  return k.winM = { dark, lit, uv: (i) => [(i % 4) / 4 + .002, 1 - ((i >> 2) + 1) / 4 + .002, (i % 4 + 1) / 4 - .002, 1 - (i >> 2) / 4 - .002] };
}
const KINDS = ['cafe', 'food', 'clothes', 'mart', 'phone', 'bar', 'pharmacy', 'shut'];
function shopMats(k) {                                      // interiors seen through the shop glass, 2 x 4 cells of 512 x 256
  if (k.shopM) return k.shopM; const r = rng(33), W = 512, H = 256;
  const t = k.canvas(W * 2, H * 4, (x) => KINDS.forEach((kind, i) => {
    x.save(); x.translate((i % 2) * W, (i >> 1) * H); x.beginPath(); x.rect(0, 0, W, H); x.clip();
    const B = { cafe: ['#e6b67a', '#7a4f30'], food: ['#f2cf98', '#94643a'], clothes: ['#f4efe6', '#b5a898'], mart: ['#eef5f6', '#a9b9b4'], phone: ['#eef2f8', '#a7b3c4'], bar: ['#a9643a', '#3a1f18'], pharmacy: ['#f3f8f4', '#b9cabb'], shut: ['#7c8085', '#5e6267'] }[kind];
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, B[0]); g.addColorStop(1, B[1]); x.fillStyle = g; x.fillRect(0, 0, W, H);
    if (kind === 'shut') { for (let y = 0; y < H; y += 10) { x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(0, y, W, 2); x.fillStyle = 'rgba(255,255,255,.12)'; x.fillRect(0, y + 3, W, 2); } x.restore(); return; }
    x.fillStyle = 'rgba(0,0,0,.13)'; x.beginPath(); x.moveTo(0, H); x.lineTo(80, H * .72); x.lineTo(W - 80, H * .72); x.lineTo(W, H); x.fill(); x.fillStyle = 'rgba(0,0,0,.08)'; x.fillRect(80, 40, W - 160, H * .72 - 40);
    for (let a = 0; a < 7; a++) { const gx = 40 + a * 72, q = x.createRadialGradient(gx, 24, 1, gx, 24, 34); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.2, 'rgba(255,246,220,.8)'); q.addColorStop(1, 'rgba(255,240,210,0)'); x.fillStyle = q; x.fillRect(gx - 34, 0, 68, 60); }
    const P = { mart: ['#c94b3c', '#e2b23a', '#3b7fb0', '#4e9a5a', '#eee', '#d87b38'], clothes: ['#3a3d44', '#b9a78f', '#7b3b3b', '#48566b', '#e9e4da', '#222'], pharmacy: ['#4e9a5a', '#fff', '#8cc2d8', '#e6b95a'] }[kind];
    if (P) for (let s = 0; s < 4; s++) { const y = 62 + s * 32; if (kind === 'clothes' && s % 2) continue; x.fillStyle = 'rgba(70,60,50,.5)'; x.fillRect(84, y + 24, W - 168, 3); for (let a = 88; a < W - 96;) { const w = kind === 'clothes' ? 10 + r() * 8 : 6 + r() * 12, h = kind === 'clothes' ? 46 : 12 + r() * 12; x.fillStyle = P[r() * P.length | 0]; x.globalAlpha = .85; x.fillRect(a, kind === 'clothes' ? y : y + 24 - h, w, h); x.globalAlpha = 1; a += w + 2; } }
    else { x.fillStyle = 'rgba(50,30,20,.75)'; x.fillRect(W * .55, H * .5, W * .4, H * .3); x.fillStyle = 'rgba(255,235,190,.8)'; x.fillRect(W * .58, 56, W * .3, 34); x.fillStyle = 'rgba(60,40,30,.7)'; for (let a = 0; a < 5; a++) { const q = 30 + a * 52; x.fillRect(q, H * .7, 34, 5); x.fillRect(q + 15, H * .7, 4, 40); } }
    if (kind !== 'pharmacy') for (let a = 0; a < 4; a++) { const q = 50 + r() * (W - 100), s = .8 + r() * .5; x.fillStyle = `rgba(${30 + r() * 40 | 0},${25 + r() * 25 | 0},${25 + r() * 25 | 0},.85)`; x.beginPath(); x.ellipse(q, H * .58, 9 * s, 11 * s, 0, 0, 7); x.fill(); x.beginPath(); x.ellipse(q, H * .58 + 40 * s, 19 * s, 30 * s, 0, 0, 7); x.fill(); }
    x.restore();
  }));
  const m = k.own(new THREE.MeshStandardMaterial({ map: t, emissive: '#fff', emissiveMap: t, emissiveIntensity: 0, roughness: .1, metalness: .1 })); m.userData = { glow: 1.15, day: .30, snow: .1 }; k.glowMats.push(m);
  return k.shopM = { m, uv: (kind) => { const i = Math.max(0, KINDS.indexOf(kind)); return [(i % 2) / 2 + .003, 1 - ((i >> 1) + 1) / 4 + .004, (i % 2 + 1) / 2 - .003, 1 - (i >> 1) / 4 - .004]; } };
}

// A window with an aluminium frame, in the current frame, facing +z at height y (bottom)
export function window_(k, x, y, z, w, h, { lit = false, frame = '#3b3f44', bars = 1, rail = .0, i, ry = 0, far = false } = {}) {
  const W = windowMats(k), q = i ?? Math.floor(k.random() * (lit ? 10 : 6)) + (lit ? 6 : 0), c = Math.cos(ry), s = Math.sin(ry), P = (a, b) => [x + a * c + b * s, 0, z - a * s + b * c];
  const at = (a, yy, b) => { const p = P(a, b); return [p[0], yy, p[2]]; };
  k.add(uvRect(new THREE.PlaneGeometry(w, h), W.uv(q)), lit ? W.lit : W.dark, { pos: at(0, y + h / 2, -.055), rot: ry, shadow: false }); if (far) return;
  const f = .05, m = 'paint'; for (const o of [-1, 1]) { k.add(k.boxGeo(f, h, .12), m, { pos: at(o * (w / 2 - f / 2), y, -.05), rot: ry, color: frame, shadow: false }); k.add(k.boxGeo(w, f, .12), m, { pos: at(0, o > 0 ? y + h - f : y, -.05), rot: ry, color: frame, shadow: false }); }
  for (let b = 1; b <= bars; b++) k.add(k.boxGeo(f * .8, h, .07), m, { pos: at(-w / 2 + w * b / (bars + 1), y, -.06), rot: ry, color: frame, shadow: false });
  if (rail) k.add(k.boxGeo(w, f * .8, .07), m, { pos: at(0, y + h * rail, -.06), rot: ry, color: frame, shadow: false });
  k.add(k.boxGeo(w + .12, .05, .16), 'concrete', { pos: at(0, y - .05, .03), rot: ry, color: '#c9c6c0', shadow: false });
}

// text sign. style: 'box' light box, 'letters' lit letters on a dark panel, 'wood', 'banner' (cloth), 'paint' (unlit)
export function sign(k, text, { x = 0, y = 3, z = 0, rot = 0, w = 3, h = .8, bg = '#f4f1ea', fg = '#20242a', sub = '', style = 'box', vertical = h > w * 1.4, double = false, depth = .14, font = FONT, weight = 800, glow } = {}) {
  const ppm = Math.min(150, 620 / Math.max(w, h)), W = w * ppm, H = h * ppm;
  const a = k.atlas.add(W, H, (c) => {
    c.fillStyle = bg; c.fillRect(-2, -2, W + 6, H + 6);
    if (style === 'box') { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.14)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    if (style === 'wood') { c.strokeStyle = 'rgba(0,0,0,.13)'; for (let i = 0; i < 26; i++) { const yy = k.random() * H; c.beginPath(); c.moveTo(0, yy); c.bezierCurveTo(W * .3, yy + 4, W * .6, yy - 4, W, yy + 1); c.stroke(); } }
    c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; const pad = Math.min(W, H) * .13;
    if (vertical) { const ch = [...text], sH = sub ? H * .84 : H, s = Math.min((sH - pad * 2) / ch.length, W - pad * 1.6); c.font = `${weight} ${s * .9}px ${font}`; ch.forEach((t, i) => c.fillText(t, W / 2, sH / 2 + (i - (ch.length - 1) / 2) * s * 1.02)); if (sub) { c.font = `600 ${Math.min(W * .22, H * .07)}px ${font}`; c.fillText(sub, W / 2, H * .92, W * .9); } }
    else { const lines = text.split('\n'), sz = (sub ? H * .56 : H * .72) / lines.length; let s = sz; c.font = `${weight} ${s}px ${font}`; const m = Math.max(...lines.map((l) => c.measureText(l).width)); if (m > W - pad * 2.4) { s *= (W - pad * 2.4) / m; c.font = `${weight} ${s}px ${font}`; } lines.forEach((l, i) => c.fillText(l, W / 2, H * (sub ? .4 : .52) + (i - (lines.length - 1) / 2) * s * 1.15)); if (sub) { c.font = `600 ${H * .17}px ${font}`; c.globalAlpha = .85; c.fillText(sub, W / 2, H * .82, W - pad * 2); c.globalAlpha = 1; } }
  });
  const g = uvRect(new THREE.PlaneGeometry(w, h), a.uv), lit = glow ?? (style === 'box' || style === 'letters'), D = style === 'banner' ? .01 : depth;
  const c = Math.cos(rot), s = Math.sin(rot), P = (b) => [x + s * b, y, z + c * b];
  k.signs.push({ g: g.clone(), page: a.page, lit, pos: [P(D / 2 + .006)[0], y + h / 2, P(D / 2 + .006)[2]], rot, parent: k.parent?.clone() });
  if (double || style === 'banner') k.signs.push({ g, page: a.page, lit, pos: [P(-D / 2 - .006)[0], y + h / 2, P(-D / 2 - .006)[2]], rot: rot + Math.PI, parent: k.parent?.clone() });
  if (style !== 'banner') k.add(k.boxGeo(w + .04, h + .04, D), 'paint', { pos: [x, y - .02, z], rot, color: style === 'wood' ? '#4a3323' : '#4b4f55' });
  if (lit) { const p = P(.7); k.light(p[0], y - .2, p[2], mixHex(bg, fg, style === 'letters' ? 1 : .2), Math.min(14, 3.2 * Math.sqrt(w * h)), 9, { spec: w * h > 1.2 }); }
}
const mixHex = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString();
export function flushSigns(k) {
  const M = {}; for (const s of k.signs) {
    const key = s.page + (s.lit ? 'l' : 'u'), t = k.atlas.pages[s.page].t;
    const m = M[key] ??= (() => { const m = k.own(new THREE.MeshStandardMaterial(s.lit ? { map: t, emissive: '#fff', emissiveMap: t, emissiveIntensity: 0, roughness: .4 } : { map: t, roughness: .8 })); m.userData.snow = .1; if (s.lit) { m.userData.glow = 1.15; m.userData.day = .06; k.glowMats.push(m); } return m; })();
    const p = k.parent; k.parent = s.parent; k.add(s.g, m, { pos: s.pos, rot: s.rot, shadow: false }); k.parent = p;
  } k.signs.length = 0;
}

// shopfront bay facing +z at z, ground floor. kind: cafe food clothes mart phone bar pharmacy shut
export function shopfront(k, { x = 0, z = 0, w = 5, h = 3.1, kind = 'food', name, sub, bg = '#23272d', fg = '#fff', style = 'box', awning, frame = '#2b2e33', signH = .75 } = {}) {
  const S = shopMats(k), gh = h - signH - .2; k.add(uvRect(new THREE.PlaneGeometry(w - .1, gh), S.uv(kind)), S.m, { pos: [x, gh / 2 + .06, z - .16], shadow: false });
  const n = Math.max(2, Math.round(w / 1.15)); if (kind !== 'shut') { for (let i = 0; i <= n; i++) k.box(.055, gh, .10, 'paint', { pos: [x - w / 2 + .05 + (w - .1) * i / n, .06, z - .1], color: frame, shadow: false }); for (const y of [.06, gh * .78, gh]) k.box(w - .05, .06, .1, 'paint', { pos: [x, y, z - .1], color: frame, shadow: false }); k.box(w - .1, .32, .11, 'paint', { pos: [x, .06, z - .1], color: frame, shadow: false }); k.box(.03, .5, .07, 'steel', { pos: [x + .12, 1, z - .02], shadow: false }); }
  for (const o of [-1, 1]) k.box(.22, h, .3, 'concrete', { pos: [x + o * (w / 2 - .02), 0, z - .06], color: '#b3aea6' });
  if (name) k.sign(name, { x, y: h - signH - .05, z: z + .1, w: w - .3, h: signH, bg, fg, sub, style });
  if (awning) { const g = new THREE.BoxGeometry(w - .2, .05, 1.3).translate(0, 0, .65).rotateX(.3); k.add(g, 'fabric', { pos: [x, h - signH - .12, z + .05], color: awning }); k.box(w - .2, .2, .02, 'fabric', { pos: [x, h - signH - .72, z + 1.28], color: awning }); }
  if (kind !== 'shut') k.light(x, 2.0, z + 1.1, kind === 'mart' || kind === 'phone' || kind === 'pharmacy' ? '#e6f0ff' : kind === 'bar' ? '#ff9e5e' : '#ffd29a', 5 + w * 2.6, 13);
}

/* Street building, front on local +z, its centre at the at() origin or x,z,rot.
   wall: tilefac brick redbrick plaster concrete; win: grid | strip | curtain | none
   shops: [{name,kind,bg,fg,w?}] share the ground floor; signs: [{text,floor,bg,fg}] = upper-floor boards; blade: ['세로간판', ...] projecting signs */
export function building(k, { x = 0, z = 0, rot = 0, w = 10, d = 10, floors = 3, fh = 3.3, gh = 3.6, wall = 'plaster', color = '#cfc9bf', win = 'grid', lit = .35, shops = [], signs = [], blade = [], frame, trim = '#a9a59d', roof = true, sides = true, back = false, solid = true, far = false } = {}) {
  k.at(x, z, rot, () => {
    const H = gh + fh * (floors - 1), r = k.random, hw = w / 2, hd = d / 2; if (solid) k.block(0, 0, w, d);
    const up = shops.length ? gh : 0; if (shops.length) { k.box(w, gh, d - 1, wall, { pos: [0, 0, -.5], color }); k.box(w, gh - 3.05, 1, wall, { pos: [0, 3.05, hd - .5], color }); k.box(w, H - gh, d, wall, { pos: [0, gh, 0], color }); } else k.box(w, H, d, wall, { pos: [0, 0, 0], color });
    for (let f = 1; f < floors; f++) k.box(w + .1, .14, d + .1, 'concrete', { pos: [0, gh + fh * (f - 1) - .07, 0], color: trim });
    k.box(w + .16, .7, .22, wall, { pos: [0, H, hd - .1], color }); k.box(w + .16, .7, .22, wall, { pos: [0, H, -hd + .1], color }); for (const o of [-1, 1]) k.box(.22, .7, d, wall, { pos: [o * (hw - .03), H, 0], color });
    for (let yy = .7; yy < .75; yy += 1) k.box(w + .3, .08, .36, 'concrete', { pos: [0, H + .7, hd - .1], color: trim });
    const face = (W, tr, n0, main) => {                           // windows across one wall
      for (let f = n0; f < floors; f++) {
        const y = f ? gh + fh * (f - 1) : 0, F = f ? fh : gh; const cw = win === 'grid' ? 2.5 : win === 'strip' ? W - 1 : 1.5, n = win === 'strip' ? 1 : Math.max(1, Math.floor((W - .6) / cw)), ww = win === 'grid' ? 1.6 : win === 'strip' ? cw : cw - .03, wh = win === 'curtain' ? F - .18 : F * .52, y0 = y + (win === 'curtain' ? .12 : F * .29);
        for (let i = 0; i < n; i++) { const a = (i - (n - 1) / 2) * (win === 'grid' ? (W - .6) / n : cw); tr(a, y0, ww, wh, r() < lit, win === 'strip' ? Math.round(W / 1.2) : win === 'grid' ? 1 : 0, main); }
      }
    };
    const o = { far, frame: frame ?? (r() < .5 ? '#3b3f44' : '#8d9297') };
    if (win !== 'none') {
      face(w, (a, y, W, hh, l, bars) => win === 'strip' && far ? strip(k, a, y, hd + .11, W, hh, r, lit, 0) : k.window_(a, y, hd + .11, W, hh, { ...o, lit: l, bars: Math.min(9, bars) }), shops.length ? 1 : 0, true);
      if (sides) for (const s of [-1, 1]) if (win !== 'strip' || d > 6) face(d - 1, (a, y, W, hh, l, bars) => (r() < .7) && k.window_(s * (hw + .11), y, a, W, hh * .9, { ...o, lit: l, bars: Math.min(6, bars), ry: s * Math.PI / 2 }), 1, false);
      if (back) face(w, (a, y, W, hh, l, bars) => k.window_(a, y, -hd - .11, W, hh, { ...o, lit: l, bars: Math.min(9, bars), ry: Math.PI }), 1, false);
    }
    let sx = -hw; const tot = shops.reduce((a, s) => a + (s.w ?? 1), 0); for (const s of shops) { const W = w * (s.w ?? 1) / tot; k.shopfront({ ...s, x: sx + W / 2, z: hd, w: W, h: 3.05 }); sx += W; }
    for (const s of signs) k.sign(s.text, { x: s.x ?? 0, y: gh + fh * ((s.floor ?? 2) - 2) + fh * .84 - .08, z: hd + .16, w: s.w ?? w * .7, h: s.h ?? .62, bg: s.bg ?? '#fff', fg: s.fg ?? '#1d4f8f', style: s.style });
    blade.forEach((b, i) => { const t = b.text ?? b, hh = b.h ?? Math.min(fh * 1.05, .62 * [...t].length + .25); k.sign(t, { x: (b.side ?? 1) * (hw - .2), y: gh + .35 + i * (fh * 1.1), z: hd + .68, w: .8, h: hh, rot: Math.PI / 2, double: true, bg: b.bg ?? ['#1b4f8a', '#b3261e', '#f5f2ea', '#0f6b4a'][(i + t.length) % 4], fg: b.fg ?? ((i + t.length) % 4 === 2 ? '#222' : '#fff'), depth: .2 }); });
    if (far) return;
    if (roof) { k.box(Math.min(3, w * .4), 2.3, Math.min(3, d * .4), wall, { pos: [-w * .2, H, -d * .18], color }); k.cyl(.75, .75, 1.3, 'paint', { pos: [w * .25, H + .3, -d * .2], color: '#d6c25b' }); for (let i = 0; i < 3; i++) k.box(.8, .65, .32, 'paint', { pos: [w * (.05 + i * .1), H + .05, d * .1], color: '#d4d6d6' }); }
    for (let f = 1; f < Math.min(floors, 4); f++) if (sides && r() < .7) k.box(.34, .62, .82, 'paint', { pos: [(r() < .5 ? -1 : 1) * (hw + .2), gh + fh * (f - 1) + .3, (r() - .5) * d * .6], color: '#cfd1d0' });
  });
}
const strip = (k, a, y, z, W, hh, r, lit, ry) => { const n = Math.max(1, Math.round(W / 2)); for (let i = 0; i < n; i++) k.window_(a - W / 2 + W * (i + .5) / n, y, z, W / n, hh, { far: true, lit: r() < lit, ry }); };
// A street wall: fills from a to b with varied low-rise buildings facing left of the direction a->b
export function streetRow(k, a, b, { depth = 10, floors = [2, 5], names = [], seed = 3, gap = .15, lit = .35, shops = true, far = false } = {}) {
  const r = rng(seed), dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz), rot = Math.atan2(dz, -dx) + Math.PI; let t = 0, i = 0;
  const walls = [['tilefac', '#c9c2b6'], ['redbrick', '#ffffff'], ['plaster', '#d9d4ca'], ['brick', '#a98f78'], ['tilefac', '#8f979c'], ['concrete', '#b6b3ac'], ['plaster', '#b9c0c4'], ['brick', '#c2b5a3']];
  const kinds = ['food', 'cafe', 'clothes', 'mart', 'phone', 'bar', 'pharmacy', 'shut'], bgs = [['#f4f1ea', '#b3261e'], ['#1d3e66', '#fff'], ['#b3261e', '#fff'], ['#20242a', '#ffd88a'], ['#f2c230', '#222'], ['#0f6b4a', '#fff'], ['#fff', '#222'], ['#5a3a26', '#fff3dc']];
  while (L - t > 4) {
    let w = Math.min(L - t, 6 + r() * 8); if (L - t - w < 4) w = L - t; const c = t + w / 2, fl = Math.round(floors[0] + r() * (floors[1] - floors[0])), W = walls[r() * walls.length | 0], n = shops ? Math.max(1, Math.round(w / 5)) : 0;
    const nm = () => names.length ? names[i++ % names.length] : null, sh = Array.from({ length: n }, () => { const q = nm() ?? '상가', [bg, fg] = bgs[r() * bgs.length | 0]; return typeof q === 'object' ? { bg, fg, ...q } : { name: q, kind: kinds[r() * (kinds.length - .3) | 0], bg, fg, awning: r() < .2 ? '#7c2f2a' : undefined }; });
    const up = names.length && fl > 2 && r() < .7 ? [{ text: nmText(nm()), floor: 2, bg: bgs[i % 8][0], fg: bgs[i % 8][1], w: w * .6 }] : [], bl = names.length && fl > 1 && r() < .6 ? [{ text: nmText(nm()).slice(0, 5) }] : [];
    k.building({ x: a[0] + dx / L * c + dz / L * depth / 2, z: a[1] + dz / L * c - dx / L * depth / 2, rot, w: w - gap, d: depth, floors: fl, wall: W[0], color: W[1], win: ['grid', 'grid', 'strip', 'curtain'][r() * 4 | 0], shops: sh, signs: up, blade: bl, lit, far, sides: r() < .6 }); t += w;
  }
}
const nmText = (n) => typeof n === 'object' ? n.name : n ?? '상가';
// far apartments and ridges that dissolve in the snow haze. ridge: peak height in metres
export function backdrop(k, { x = 0, z = 0, r0 = 190, r1 = 330, towers = 26, ridge = 90, seed = 4, skip } = {}) {
  const r = rng(seed); for (let i = 0; i < towers; i++) { const a = (i + r() * .7) / towers * 6.28; if (skip?.(a)) continue; const R = r0 + r() * (r1 - r0), h = 30 + r() * 38; k.building({ x: x + Math.cos(a) * R, z: z + Math.sin(a) * R, rot: r() * 3, w: 22 + r() * 22, d: 12, floors: Math.round(h / 6), fh: 6, gh: 6, wall: 'plaster', color: ['#dcd8cf', '#cfd2d4', '#d8cfc2'][i % 3], win: 'grid', lit: .45, sides: false, solid: false, roof: false, far: true }); }
  if (!ridge) return; const n = 120, g = new THREE.PlaneGeometry(1, 1, n, 3), p = g.attributes.position, R = r1 + 120; for (let j = 0; j <= 3; j++) for (let i = 0; i <= n; i++) { const a = i / n * 6.2832, h = ridge * (.45 + .3 * Math.sin(a * 2 + seed) + .16 * Math.sin(a * 5 + 1) + .09 * Math.sin(a * 13) + .04 * Math.sin(a * 31)), q = 1 - j / 3; p.setXYZ(j * (n + 1) + i, x + Math.cos(a) * (R + q * 90), h * Math.pow(q, 1.1) - 4, z + Math.sin(a) * (R + q * 90)); } g.computeVertexNormals(); const m = k.own(new THREE.MeshStandardMaterial({ color: '#59605f', side: THREE.DoubleSide, roughness: 1 })); const M = new THREE.Mesh(g, m); M.userData.noSky = true; k.scene.add(M);
}
