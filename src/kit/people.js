// Winter pedestrians: a lofted body per outfit, posed in the vertex shader, drawn instanced in two levels of detail.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { applyHook } from '../engine/hook.js';

// colour slots: 0 top, 1 bottom, 2 hair/hat, 3 skin, 4 shoes, 5 accent (scarf, bag), 6 dark detail, 7 hair always
// limb: x = kind (0 body, 1 leg, 2 arm), y = side, z = lower-joint weight, w = upper weight
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

// rings: [y, rx, rz, cx, cz]; quilted rings bulge between seams
function loft(rings, seg, sub, { slot = 0, limb = () => [0, 0, 0, 0], quilt = 0, qn = 0, pow = 1, caps = true } = {}) {
  const R = []; const n = rings.length - 1, N = Math.max(n, Math.round(n * sub));
  for (let i = 0; i <= N; i++) {
    const t = i / N * n, k = Math.min(n - 1, Math.floor(t)), f = t - k, a = rings[k], b = rings[k + 1], p = rings[k - 1] ?? a, q = rings[k + 2] ?? b;
    R.push(a.map((_, j) => .5 * (2 * a[j] + (b[j] - p[j]) * f + (2 * p[j] - 5 * a[j] + 4 * b[j] - q[j]) * f * f + (3 * a[j] - p[j] - 3 * b[j] + q[j]) * f * f * f)));
  }
  const pos = [], idx = [], sl = [], lb = [], ao = [];
  R.forEach((r, i) => {
    const bul = quilt ? quilt * (Math.pow(Math.abs(Math.sin(i / N * Math.PI * qn)), .45) - .6) : 0;
    for (let s = 0; s <= seg; s++) {
      const a = s / seg * Math.PI * 2, c = Math.cos(a), z = Math.sin(a), sgn = (v) => Math.sign(v) * Math.pow(Math.abs(v), pow);
      const x = r[3] + sgn(c) * (Math.max(0, r[1]) + bul), y = r[0], zz = r[4] + sgn(z) * (Math.max(0, r[2]) + bul);
      pos.push(x, y, zz); sl.push(slot); lb.push(...limb(x, y, zz)); ao.push(1);
    }
  });
  const w = seg + 1;
  for (let i = 0; i < R.length - 1; i++) for (let s = 0; s < seg; s++) { const a = i * w + s, b = a + w; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  if (caps) for (const [i, fl] of [[0, 0], [R.length - 1, 1]]) {
    const c = pos.length / 3, r = R[i]; pos.push(r[3], r[0], r[4]); sl.push(slot); lb.push(...limb(r[3], r[0], r[4])); ao.push(1);
    for (let s = 0; s < seg; s++) fl ? idx.push(i * w + s, c, i * w + s + 1) : idx.push(i * w + s, i * w + s + 1, c);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  // weld the normal seam
  const nn = g.attributes.normal; for (let i = 0; i < R.length; i++) { const a = i * w, b = a + seg; const v = new THREE.Vector3().fromBufferAttribute(nn, a).add(new THREE.Vector3().fromBufferAttribute(nn, b)).normalize(); nn.setXYZ(a, v.x, v.y, v.z); nn.setXYZ(b, v.x, v.y, v.z); }
  g.setAttribute('aSlot', new THREE.Float32BufferAttribute(sl, 1)); g.setAttribute('aLimb', new THREE.Float32BufferAttribute(lb, 4));
  return g;
}
const flip = (rings) => rings;   // rings run bottom to top
function tag(g, slot, limb = [0, 0, 0, 0]) {
  const n = g.attributes.position.count; if (!g.index) g.setIndex([...Array(n).keys()]); g.deleteAttribute('uv');
  g.setAttribute('aSlot', new THREE.Float32BufferAttribute(new Float32Array(n).fill(slot), 1));
  g.setAttribute('aLimb', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => limb).flat(), 4)); return g;
}
const ball = (x, y, z, rx, ry, rz, slot, d, limb) => tag(new THREE.SphereGeometry(1, Math.max(5, 10 * d | 0), Math.max(4, 8 * d | 0)).scale(rx, ry, rz).translate(x, y, z), slot, limb);

function human(o, d) {
  const g = [], S = (n) => Math.max(5, Math.round(n * d * .8)), sub = d >= 1 ? .8 : .42;
  const coat = o.coat, hem = { long: .42, mid: .62, short: .88 }[coat], b = o.bulk ?? 1;
  const skirt = (x, y) => { const s = sm(.95, hem, y); return [1, x > .015 ? 1 : x < -.015 ? -1 : (x / .015), 0, s * .55]; };
  // torso and coat, from hem to neck
  const T = [[hem, .215 * b, .165 * b, 0, 0], [hem + (.95 - hem) * .5, .208 * b, .162 * b, 0, 0], [.97, .195 * b, .152 * b, 0, 0], [1.10, .186 * b, .146 * b, 0, .004], [1.24, .192 * b, .150 * b, 0, .008], [1.35, .192 * b, .142 * b, 0, .004], [1.425, .150 * b, .112 * b, 0, -.006], [1.475, .088, .084, 0, -.008], [1.50, .066, .068, 0, -.004]];
  g.push(loft(flip(T), S(18), 1.6 * sub, { slot: 0, limb: (x, y) => y < .95 ? skirt(x, y) : [0, 0, 0, 0], quilt: 0, pow: .9 }));
  if (o.open) g.push(loft(flip([[hem + .1, .03, .01, 0, .166 * b], [1.0, .026, .012, 0, .151 * b], [1.24, .03, .012, 0, .156 * b], [1.42, .045, .012, 0, .124 * b]]), S(6), 1, { slot: 6 }));
  else g.push(loft(flip([[hem + .02, .006, .006, 0, .166 * b], [1.0, .006, .006, 0, .153 * b], [1.24, .006, .006, 0, .162 * b], [1.43, .006, .006, 0, .122 * b]]), 5, 1, { slot: 6, limb: (x, y) => y < .95 ? [1, 1, 0, sm(.95, hem, y) * .28] : [0, 0, 0, 0] }));
  // legs
  const wide = o.wide ? 1.22 : 1;
  for (const s of [-1, 1]) {
    const L = [[.075, .050 * wide, .056 * wide, s * .092, -.008], [.20, .052 * wide, .057 * wide, s * .092, -.012], [.34, .062 * wide, .066 * wide, s * .092, -.008], [.48, .063 * wide, .066 * wide, s * .092, .004], [.62, .075 * wide, .079 * wide, s * .09, .002], [.80, .088, .092, s * .086, 0], [.93, .095, .1, s * .08, 0]];
    g.push(loft(flip(L), S(11), 1.6 * sub, { slot: 1, limb: (x, y) => [1, s, 1 - sm(.41, .55, y), 1 - sm(.86, .98, y) * .6] }));
    const shoe = [[0, .047, .125, s * .094, .045], [.03, .051, .135, s * .094, .047], [.07, .046, .105, s * .094, .03], [.105, .044, .062, s * .092, .0], [o.boots ? .24 : .13, .052, .06, s * .092, -.01]];
    g.push(loft(flip(shoe), S(10), 1.6 * sub, { slot: 4, limb: () => [1, s, 1, 1], pow: .85 }));
    // arms: modelled hanging; shoulder 1.40, elbow 1.115, wrist .87
    const x0 = .186 + .018 * b, A = [[.865, .034, .036, s * (x0 + .045), .012], [.90, .045 * b, .047 * b, s * (x0 + .045), .01], [1.0, .051 * b, .053 * b, s * (x0 + .04), .002], [1.12, .056 * b, .058 * b, s * (x0 + .03), -.004], [1.26, .062 * b, .066 * b, s * (x0 + .012), -.002], [1.37, .066 * b, .072 * b, s * (x0 - .022), 0], [1.42, .045, .055, s * (x0 - .065), -.002]];
    g.push(loft(flip(A), S(11), 1.5 * sub, { slot: 0, limb: (x, y) => [2, s, 1 - sm(1.06, 1.17, y), 1 - sm(1.33, 1.44, y)] }));
    g.push(ball(s * (x0 + .046), .825, .018, .034, .055, .04, o.gloves ? 6 : 3, d, [2, s, 1, 1]));
  }
  // head
  g.push(loft(flip([[1.44, .056, .058, 0, -.006], [1.53, .054, .056, 0, .002]]), S(10), 1, { slot: 3 }));
  const H = new THREE.SphereGeometry(1, S(18), S(14)), P = H.attributes.position;
  for (let i = 0; i < P.count; i++) {
    let x = P.getX(i), y = P.getY(i), z = P.getZ(i);
    const jaw = y < 0 ? 1 + y * .34 : 1, f = Math.max(0, z);
    let X = x * .076 * jaw, Y = y * .116, Z = z * (z > 0 ? .090 : .098) * (y < -.2 ? 1 + (y + .2) * .12 : 1);
    Z += .017 * f * Math.exp(-(x * x) * 42 - Math.pow(y + .1, 2) * 22);                                     // nose
    Z -= .010 * f * (Math.exp(-Math.pow(Math.abs(x) - .4, 2) * 34 - Math.pow(y - .1, 2) * 60));             // eye sockets
    Z += .006 * f * Math.exp(-Math.pow(x, 2) * 16 - Math.pow(y + .5, 2) * 60);                              // mouth
    P.setXYZ(i, X, Y + 1.625, Z + .012);
  }
  H.computeVertexNormals(); g.push(tag(H, 3));
  for (const s of [-1, 1]) {
    if (d >= 1) {
      g.push(ball(s * .0305, 1.637, .088, .011, .0045, .006, 6, 1)); g.push(ball(s * .0315, 1.655, .092, .0165, .0032, .006, 7, 1));
      g.push(ball(s * .077, 1.62, .006, .010, .026, .016, 3, 1));
    }
  }
  if (d >= 1 && !o.mask) g.push(ball(0, 1.567, .0935, .02, .0042, .006, 5.4, 1));
  if (o.mask) g.push(ball(0, 1.582, .05, .063, .047, .062, 8, d));
  // hair and headwear
  const cap = (r, y0, slot, ex = 0) => { const c = new THREE.SphereGeometry(1, S(18), S(9), 0, Math.PI * 2, 0, y0), p = c.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); p.setXYZ(i, p.getX(i) * (.082 + r), p.getY(i) * (.121 + r) + 1.632, p.getZ(i) * (.101 + r) - .002 + (z > 0 ? -.012 : 0) - ex * (1 - p.getY(i)) * .01); } c.computeVertexNormals(); return tag(c, slot); };
  const back = (len, w, slot) => loft(flip([[1.64 - len, w * .8, .03, 0, -.088], [1.60 - len * .5, w, .05, 0, -.07], [1.60, w * 1.02, .075, 0, -.036], [1.68, .086, .082, 0, -.022]]), S(12), 2 * sub, { slot });
  if (o.head === 'beanie') { g.push(cap(.010, 1.52, 2)); g.push(loft(flip([[1.632, .094, .112, 0, -.004], [1.655, .099, .117, 0, -.004], [1.685, .095, .112, 0, -.004]]), S(18), 2, { slot: 2 })); g.push(back(.1, .083, 7)); if (o.pom) g.push(ball(0, 1.785, -.005, .032, .032, .032, 2, d)); }
  if (o.head === 'short') { g.push(cap(.005, 1.42, 7)); g.push(back(.075, .084, 7)); for (const s of [-1, 1]) g.push(ball(s * .05, 1.705, .052, .042, .028, .038, 7, d)); }
  if (o.head === 'bob') { g.push(cap(.009, 1.5, 7)); g.push(back(.17, .09, 7)); for (const s of [-1, 1]) g.push(loft(flip([[1.53, .012, .04, s * .082, .01], [1.62, .016, .052, s * .086, .014], [1.72, .014, .045, s * .07, .022]]), S(8), 1, { slot: 7 })); }
  if (o.head === 'longhair') { g.push(cap(.009, 1.5, 7)); g.push(back(.36, .098, 7)); for (const s of [-1, 1]) g.push(loft(flip([[1.40, .018, .03, s * .084, .03], [1.52, .018, .042, s * .088, .012], [1.62, .016, .05, s * .087, .014], [1.72, .014, .045, s * .07, .022]]), S(8), 1, { slot: 7 })); }
  if (o.head === 'cap') { g.push(cap(.007, 1.5, 2)); g.push(tag(new THREE.SphereGeometry(1, S(14), 4, 0, Math.PI * 2, 0, 1.2).scale(.078, .03, .085).rotateX(.18).translate(0, 1.665, .1), 2)); g.push(back(.09, .083, 7)); }
  if (o.head === 'hood') {
    const c = new THREE.SphereGeometry(1, S(20), S(14), Math.PI * .5 + .78, Math.PI * 2 - 1.56, .0, 2.5), p = c.attributes.position;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * .118, p.getY(i) * .150 + 1.625, p.getZ(i) * .135 - .006); c.computeVertexNormals(); g.push(tag(c, 0));
    g.push(tag(new THREE.TorusGeometry(.098, o.fur ? .026 : .014, 7, S(22)).scale(.93, 1.28, .9).translate(0, 1.63, .078), o.fur ? 9 : 0)); g.push(ball(0, 1.72, .045, .07, .032, .05, 7, d));
  } else if (o.hooded) g.push(loft(flip([[1.36, .11, .05, 0, -.125], [1.43, .135, .075, 0, -.10], [1.50, .125, .08, 0, -.07], [1.545, .09, .06, 0, -.07]]), S(14), 2 * sub, { slot: o.fur ? 9 : 0 }));
  if (o.scarf) g.push(loft(flip([[1.43, .11, .105, 0, .006], [1.47, .118, .112, 0, .01], [1.52, .102, .102, 0, .012], [1.55, .078, .084, 0, .008]]), S(14), 2 * sub, { slot: 5 }), loft(flip([[1.15, .04, .014, .05, .168 * b], [1.3, .042, .018, .045, .166 * b], [1.46, .035, .03, .03, .115]]), S(8), 1, { slot: 5 }));
  else g.push(loft(flip([[1.44, .098, .09, 0, -.004], [1.49, .088, .086, 0, 0], [1.535, .082, .084, 0, 0]]), S(14), 1.5 * sub, { slot: 0 }));
  if (o.pack) g.push(loft(flip([[1.02, .13, .07, 0, -.20], [1.08, .145, .085, 0, -.215], [1.3, .14, .075, 0, -.205], [1.42, .10, .05, 0, -.18]]), S(12), 2 * sub, { slot: 5, pow: .6 }));
  if (o.bag) g.push(loft(flip([[.78, .045, .12, .275 * b, .02], [.84, .05, .13, .275 * b, .02], [1.0, .04, .115, .27 * b, .02]]), S(10), 1, { slot: 5, pow: .6 }));
  const m = mergeGeometries(g); const k = o.scale ?? 1; if (k !== 1) m.scale(k, k, k); m.userData.k = k; return m;
}

// [weight, outfit]; 'm' 'f' only steer the height range
const OUTFITS = [
  [22, { coat: 'long', quilt: 13, bulk: 1.14, head: 'short', hooded: 1, h: 1.02 }],
  [14, { coat: 'long', quilt: 13, bulk: 1.14, head: 'hood', h: 1.0, mask: 1 }],
  [16, { coat: 'short', quilt: 7, bulk: 1.17, head: 'beanie', hooded: 1, h: 1.01, wide: 1 }],
  [14, { coat: 'mid', bulk: 1.0, head: 'longhair', scarf: 1, h: .95, bag: 1, open: 1, boots: 1 }],
  [10, { coat: 'mid', bulk: 1.08, head: 'hood', fur: 1, h: .96, boots: 1 }],
  [10, { coat: 'short', quilt: 7, bulk: 1.12, head: 'bob', h: .94, scarf: 1, gloves: 1, wide: 1 }],
  [10, { coat: 'mid', bulk: 1.05, head: 'cap', pack: 1, h: 1.03, gloves: 1, mask: 1 }],
  [4, { coat: 'short', quilt: 6, bulk: 1.2, head: 'beanie', pom: 1, h: .70, scarf: 1, gloves: 1 }],
];
const TOPS = ['#15171b', '#1b1d22', '#101114', '#23262d', '#2b2f38', '#e4e1da', '#cfc8ba', '#4a4f45', '#2c3a52', '#7d6a55', '#5b2b2f', '#8f9299', '#1f2f2a', '#b9a48c', '#31343a', '#93745a', '#3b5578', '#a63d36'];
const BOTS = ['#16181c', '#1d1f24', '#28303f', '#35435a', '#2a2a2c', '#4b4a48', '#5a5346', '#202634'];
const ACC = ['#8d2f2f', '#c9c2b4', '#2d3c55', '#5f6b58', '#b98b4e', '#3a3a3d', '#9a9ca3', '#d8d2c6'];
const SKIN = ['#e3b594', '#d9a583', '#e9c2a4', '#cf9876'];
const HAIR = ['#14100e', '#1c1512', '#2a1e17', '#0e0d0d', '#3a271b', '#6d6a68'];

const VERT_PARS = /* glsl */`
attribute float aSlot; attribute vec4 aLimb;
attribute vec4 iA; attribute vec4 iB; attribute vec3 iTop, iBot, iHat, iSkin, iAcc;
varying vec3 vPC; varying vec4 vQ;
void rx(inout vec3 p, inout vec3 n, vec3 o, float a){ float s = sin(a), c = cos(a); p -= o; p.yz = mat2(c, s, -s, c) * p.yz; p += o; n.yz = mat2(c, s, -s, c) * n.yz; }
void rz(inout vec3 p, inout vec3 n, vec3 o, float a){ float s = sin(a), c = cos(a); p -= o; p.xy = mat2(c, s, -s, c) * p.xy; p += o; n.xy = mat2(c, s, -s, c) * n.xy; }
void ry(inout vec3 p, inout vec3 n, vec3 o, float a){ float s = sin(a), c = cos(a); p -= o; p.xz = mat2(c, -s, s, c) * p.xz; p += o; n.xz = mat2(c, -s, s, c) * n.xz; }
uniform float uK;
void pose(inout vec3 p, inout vec3 n){
  p /= uK;
  float ph = iA.x, g = iA.y, pz = iA.z, sd = iA.w, t = iB.x;
  float sw = sin(ph), idle = (1. - g);
  if (aLimb.x > .5 && aLimb.x < 1.5) {
    float s = sign(aLimb.y) ; float q = ph + (s > 0. ? 0. : 3.14159);
    float hip = .40 * sin(q) * g - .03 * g; float knee = (.10 + .95 * pow(max(0., cos(q - .35)), 2.2)) * g + .03;
    vec3 hj = vec3(.09 * s, .90, 0.), kj = vec3(.09 * s, .48, 0.);
    float w = aLimb.w * min(1., abs(aLimb.y));
    if (aLimb.z > 0.) { rx(p, n, kj, knee * aLimb.z);
      float an = (-.35 * max(0., -sin(q + .5)) + .12) * g; rx(p, n, vec3(.09 * s, .09, 0.), an * (1. - smoothstep(.10, .2, p.y))); }
    rx(p, n, hj, -hip * w);
    rz(p, n, hj, s * .045 * idle * w * (.6 + sd));
  } else if (aLimb.x > 1.5) {
    float s = aLimb.y, q = ph + (s > 0. ? 3.14159 : 0.);
    float up = .34 * sin(q) * g + .04 * sin(t * .7 + sd * 9.) * idle, lo = .28 + .16 * max(0., sin(q)) * g, inw = 0., tw = 0.;
    if (pz > .5 && pz < 1.5) { up = -.22 + .07 * sin(q) * g; lo = .78; tw = .95; inw = .0; }              // hands in pockets
    if (pz > 1.5 && pz < 2.5 && s > 0.) { up = .55; lo = 1.55; tw = .35; }                                     // looking at a phone
    if (pz > 2.5 && pz < 3.5 && s > 0.) { up = .42; lo = 1.75; tw = .1; }                                      // umbrella
    if (pz > 3.5) { up = .5 + (s > 0. ? .05 : 0.); lo = 1.6; tw = .5; }                                        // warming hands, cup
    vec3 sj = vec3(.215 * s, 1.39, 0.), ej = vec3(.245 * s, 1.115, 0.);
    rx(p, n, ej, -lo * aLimb.z); ry(p, n, ej, -s * tw * aLimb.z);
    rx(p, n, sj, -up * aLimb.w); rz(p, n, sj, s * (.02 + inw) * aLimb.w);
  }
  if (p.y > .9 && aLimb.x != 1.) {
    float k = smoothstep(.9, 1.4, p.y); ry(p, n, vec3(0.), -.10 * sw * g * k);
    rx(p, n, vec3(0., .95, 0.), (.045 * g + .02 * sin(t * .9 + sd * 7.) * idle) * k);
  }
  if (p.y > 1.48 && aLimb.x < .5) { float k = smoothstep(1.48, 1.56, p.y); ry(p, n, vec3(0., 0., 0.), (iB.y + .10 * sw * g) * k); rx(p, n, vec3(0., 1.5, 0.), iB.z * k); }
  p.y += (-.018 + .022 * cos(ph * 2.)) * g; p.x += .016 * sin(ph) * g + .012 * sin(t * .5 + sd * 11.) * idle * smoothstep(0., 1., p.y);
  p *= uK;
}
`;
const COL = /* glsl */`
  vQ = vec4(position.y, aSlot, aLimb.x, position.x);
  vPC = aSlot < .5 ? iTop : aSlot < 1.5 ? iBot : aSlot < 2.5 ? iHat : aSlot < 3.5 ? iSkin : aSlot < 4.5 ? mix(iBot, vec3(.05), .6) : aSlot < 5.2 ? iAcc : aSlot < 5.7 ? iSkin * vec3(.72,.42,.40) : aSlot < 6.5 ? vec3(.02) : aSlot < 7.5 ? iHat * 0. + vec3(iB.w, iB.w * .78, iB.w * .66) : aSlot < 8.5 ? vec3(.82,.84,.86) : vec3(.42,.34,.27);
`;
// quilting and knit are drawn in the shader, so the body stays light
function personMat(k, o) {
  const patch = (sh) => {
    sh.uniforms.uK = { value: k };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + VERT_PARS);
    return sh;
  };
  const m = new THREE.MeshStandardMaterial({ roughness: .78 }); m.userData.snow = .62;
  m.onBeforeCompile = function (sh) {
    applyHook(this, sh); patch(sh);
    sh.vertexShader = sh.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvec3 kp = position; pose(kp, objectNormal);\n' + COL).replace('#include <begin_vertex>', 'vec3 transformed = kp;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPC; varying vec4 vQ;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = vPC;').replace('#include <normal_fragment_maps>', QUILT(o.quilt)).replace('nonPerturbedNormal, viewMatrix);\n  vec2 kUv = mapUv', 'nonPerturbedNormal, viewMatrix); kN.y -= (vQ.z == 1. || vQ.y > 2.5 && vQ.y < 6.5) ? .6 : vQ.z > 1. ? .22 : .06;\n  vec2 kUv = mapUv');
  };
  return m;
}

const QUILT = (q) => `
  { float top = 1. - step(.5, vQ.y), y = vQ.x; vec3 up = (viewMatrix * vec4(0., 1., 0., 0.)).xyz;
    ${q ? 'float f = fract(y * 11.5 + (vQ.z > 1.5 ? .35 : 0.)), b = (f - .5) * 2.; float e = b * b * b; normal = normalize(normal + up * e * .85 * top); diffuseColor.rgb *= 1. - .34 * top * smoothstep(.72, 1., abs(b)); float cr = texture2D(uNoise, vec2(vQ.w * 2.1 + vQ.x * .2, vQ.x * .9)).b - .5; normal = normalize(normal + up * cr * .5 * top);' : 'float cr = texture2D(uNoise, vec2(vQ.w * 1.1, vQ.x * .5)).g - .5; normal = normalize(normal + up * cr * .55 * top); diffuseColor.rgb *= 1. + cr * .22 * top;'}
    float leg = vQ.z == 1. && vQ.y > .5 ? 1. : 0.; float fo = texture2D(uNoise, vec2(vQ.w * 1.4, vQ.x * 1.3)).b - .5; normal = normalize(normal + up * fo * .6 * leg); diffuseColor.rgb *= 1. + fo * .3 * leg;
  }`;
const EX = [['iA', 4], ['iB', 4], ['iTop', 3], ['iBot', 3], ['iHat', 3], ['iSkin', 3], ['iAcc', 3]];
export class Crowd {
  constructor(kit, { max = 260, seed = 5 } = {}) {
    this.kit = kit; this.max = max; this.paths = []; this.spots = []; this.people = []; this.count = 0; this.rnd = kit.rng(seed); this.group = new THREE.Group(); this.group.userData.noSky = true;
  }
  // path: polyline people walk along, width = spread to both sides, weight = share of walkers
  path(pts, { width = 2, weight = 1, loop = false } = {}) {
    const P = pts.map((p) => new THREE.Vector2(p[0], p[1])); if (loop) P.push(P[0].clone());
    const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + P[i].distanceTo(P[i - 1]));
    this.paths.push({ P, L, len: L.at(-1), width, w: weight * L.at(-1), loop }); return this;
  }
  // standing group. face: [x,z] they look at; default each other
  stand(x, z, n = 3, { r = .75, face, pose } = {}) { this.spots.push({ x, z, n, r, face, pose }); return this; }
  build() {
    const r = this.rnd, pick = (a) => a[Math.floor(r() * a.length)], tw = OUTFITS.reduce((a, o) => a + o[0], 0), pw = this.paths.reduce((a, p) => a + p.w, 0);
    const mk = () => {
      let k = r() * tw, v = 0; while ((k -= OUTFITS[v][0]) > 0) v++;
      const c = (h, j = .12) => new THREE.Color(h).multiplyScalar(1 + (r() - .5) * j * 2);
      const hv = OUTFITS[v][1];
      return { v, s: hv.h * (.965 + r() * .07), top: c(pick(hv.h < .8 ? ['#a63d36', '#3b5578', '#c9a13a', '#7a4a78', '#e4e1da'] : TOPS)), bot: c(pick(BOTS)), hat: c(pick(ACC)), skin: c(pick(SKIN), .05), acc: c(pick(ACC)), hair: new THREE.Color(pick(HAIR)).r * 1.1 + .008, seed: r(), ph: r() * 6.28, look: 0, nod: 0 };
    };
    const standers = []; for (const s of this.spots) {
      const a0 = r() * 6.28; const grp = [];
      for (let i = 0; i < s.n; i++) {
        const p = mk(), a = a0 + i / s.n * 6.28 + (r() - .5) * .5, rr = s.n === 1 ? 0 : s.r * (.85 + r() * .4);
        p.x = s.x + Math.cos(a) * rr; p.z = s.z + Math.sin(a) * rr; const f = s.face ?? [s.x, s.z];
        p.yaw = s.n === 1 && !s.face ? r() * 6.28 : Math.atan2(f[0] - p.x, f[1] - p.z) + (r() - .5) * .5; p.g = 0; p.pose = s.pose ?? pick([1, 1, 1, 0, 2, 4, 1]); if (s.face) p.nod = -.08; grp.push(p);
      } standers.push(grp);
    }
    const walkers = []; while (pw && walkers.flat().length < this.max) {
      let k = r() * pw, pi = 0; while ((k -= this.paths[pi].w) > 0) pi++;
      const path = this.paths[pi], n = r() < .5 ? 1 : r() < .78 ? 2 : 3, s = r() * path.len, lat = (r() * 2 - 1) * path.width, dir = r() < .5 ? 1 : -1, sp = 1.0 + r() * .42, grp = [];
      for (let i = 0; i < n; i++) { const p = mk(); Object.assign(p, { path, u: s - i * .1 * (r() - .3), lat: lat + (i - (n - 1) / 2) * .68, dir, sp, g: 1, yaw: null, pose: pick([0, 0, 1, 1, 1, 0, 2, 1]) }); if (r() < .17 && i === 0) p.pose = 3; grp.push(p); }
      walkers.push(grp);
    }
    // interleave, so that any crowd size keeps about a third standing
    const Q = []; let a = 0, b = 0, sn = 0; for (const g of walkers) { Q.push(...g); while (b < standers.length && sn < Q.length * .36) { Q.push(...standers[b]); sn += standers[b].length; b++; } a++; }
    while (b < standers.length) Q.push(...standers[b++]);
    this.people = Q.slice(0, Math.max(this.max, 1));
    this.meshes = OUTFITS.map(([, o]) => [1, .44].map((d) => {
      const geo = human(o, d), m = personMat(1, o), M = new THREE.InstancedMesh(geo, m, this.max); M.receiveShadow = true; M.frustumCulled = false; M.count = 0;
      for (const [n, k] of EX) { const at = new THREE.InstancedBufferAttribute(new Float32Array(this.max * k), k); at.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(n, at); }
      this.group.add(M); return M;
    }));
    // umbrellas
    const U = new THREE.SphereGeometry(.56, 8, 5, 0, Math.PI * 2, 0, 1.02).toNonIndexed(); U.computeVertexNormals(); U.translate(0, -.28, 0);
    const um = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: .5 }); um.userData.snow = .85;
    this.um = new THREE.InstancedMesh(U, um, this.max); this.um.setColorAt(0, new THREE.Color()); this.um.castShadow = true;
    this.ur = new THREE.InstancedMesh(new THREE.CylinderGeometry(.009, .009, .95, 5).translate(0, -.45, 0), new THREE.MeshStandardMaterial({ color: '#222', metalness: .6, roughness: .4 }), this.max);
    for (const m of [this.um, this.ur]) { m.frustumCulled = false; m.count = 0; this.group.add(m); }
    // soft contact shade under every person
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x = cv.getContext('2d'), gr = x.createRadialGradient(32, 32, 2, 32, 32, 32); gr.addColorStop(0, 'rgba(8,10,16,.62)'); gr.addColorStop(.5, 'rgba(8,10,16,.26)'); gr.addColorStop(1, 'rgba(8,10,16,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
    this.sh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: this.kit.own(new THREE.CanvasTexture(cv)), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), this.max); this.sh.frustumCulled = false; this.sh.renderOrder = 1; this.group.add(this.sh);
  }
  at(path, u, lat, out) {
    let i = 0; while (i < path.L.length - 2 && u > path.L[i + 1]) i++;
    const A = path.P[i], B = path.P[i + 1], k = (u - path.L[i]) / (path.L[i + 1] - path.L[i] || 1), dx = B.x - A.x, dz = B.y - A.y, l = Math.hypot(dx, dz) || 1;
    out[0] = A.x + dx * k - dz / l * lat; out[1] = A.y + dz * k + dx / l * lat; out[2] = dx / l; out[3] = dz / l; return out;
  }
  setCount(n) { this.count = Math.min(this.people.length, Math.max(0, Math.round(n))); }
  update(dt, t, cam, world, lodDist = 22) {
    if (!this.meshes) return; const o = [0, 0, 0, 0], M4 = this.M4 ??= new THREE.Matrix4(), q = this.q ??= new THREE.Quaternion(), S = this.S ??= new THREE.Vector3(), V = this.V ??= new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
    for (const pr of this.meshes) pr[0].count = pr[1].count = 0; this.um.count = this.ur.count = this.sh.count = 0;
    const cx = cam.position.x, cz = cam.position.z, fw = V.clone(); cam.getWorldDirection(fw);
    for (let i = 0; i < this.count; i++) {
      const p = this.people[i];
      if (p.path) {
        p.u += p.dir * p.sp * dt; const L = p.path.len;
        if (p.path.loop) p.u = (p.u % L + L) % L; else if (p.u > L) { p.u = L; p.dir = -1; } else if (p.u < 0) { p.u = 0; p.dir = 1; }
        this.at(p.path, p.u, p.lat, o); let x = o[0], z = o[1];
        const c = world.collide(x, z, .25, 0); x = c[0]; z = c[1];
        const dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz); let av = 0; if (d < 1.3) av = 1.3 - d;           // step aside for the walker
        p.ax = (p.ax ?? 0) + ((av ? dx / (d || 1) * av : 0) - (p.ax ?? 0)) * Math.min(1, dt * 4); p.az = (p.az ?? 0) + ((av ? dz / (d || 1) * av : 0) - (p.az ?? 0)) * Math.min(1, dt * 4);
        const ty = Math.atan2(o[2] * p.dir, o[3] * p.dir); p.yaw ??= ty; p.yaw += Math.atan2(Math.sin(ty - p.yaw), Math.cos(ty - p.yaw)) * Math.min(1, dt * 3);
        p.x = x + p.ax; p.z = z + p.az; p.ph += p.sp * dt / (.70 * p.s) * Math.PI;
      }
      const dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz); if (d > 3 && (dx * fw.x + dz * fw.z) < -2 && d > 30) continue; if (d < .45) continue;
      const y = world.heightAt(p.x, p.z, world.standMax ?? 2), m = this.meshes[p.v][d < lodDist ? 0 : 1], k = m.count++;
      const kid = OUTFITS[p.v][1].h < .8; S.setScalar(p.s); if (kid) S.set(p.s * 1.12, p.s, p.s * 1.12);
      M4.compose(V.set(p.x, y + .015, p.z), q.setFromAxisAngle(Y, p.yaw), S); m.setMatrixAt(k, M4);
      const A = m.geometry.attributes, pz = p.pose;
      A.iA.setXYZW(k, p.ph % 6.28318, p.g, pz, p.seed); A.iB.setXYZW(k, t, .35 * Math.sin(t * .23 + p.seed * 40) * (p.g ? .6 : 1), pz === 2 ? .38 : p.nod + .06, p.hair);
      A.iTop.setXYZ(k, p.top.r, p.top.g, p.top.b); A.iBot.setXYZ(k, p.bot.r, p.bot.g, p.bot.b); A.iHat.setXYZ(k, p.hat.r, p.hat.g, p.hat.b); A.iSkin.setXYZ(k, p.skin.r, p.skin.g, p.skin.b); A.iAcc.setXYZ(k, p.acc.r, p.acc.g, p.acc.b);
      if (pz === 3) { const s = Math.sin(p.yaw), c = Math.cos(p.yaw), hx = .04, hz = .28, j = this.um.count++; this.ur.count++; V.set(p.x + (hx + .16) * c + hz * s, y + 2.06 * p.s, p.z - (hx + .16) * s + hz * c); q.setFromEuler(new THREE.Euler(.12, p.yaw, .08)); S.setScalar(1); M4.compose(V, q, S); this.um.setMatrixAt(j, M4); this.ur.setMatrixAt(j, M4); this.um.setColorAt(j, p.acc); }
      if (d < 45) { M4.makeScale(1.05, 1, 1.05); M4.setPosition(p.x, y + .03, p.z); this.sh.setMatrixAt(this.sh.count++, M4); }
    }
    for (const pr of this.meshes) for (const m of pr) { m.instanceMatrix.needsUpdate = true; for (const [n] of EX) m.geometry.attributes[n].needsUpdate = true; m.visible = m.count > 0; }
    for (const m of [this.um, this.ur, this.sh]) { m.instanceMatrix.needsUpdate = true; m.visible = m.count > 0; } if (this.um.instanceColor) this.um.instanceColor.needsUpdate = true;
  }
}
