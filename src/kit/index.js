// The scene kit. A scene only ever talks to this object; see SCENES.md.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { G } from '../engine/hook.js';
import { TEX, rng, ctx, Atlas } from './tex.js';
import { Ground, offset } from './ground.js';
import { Crowd } from './people.js';
import * as buildings from './buildings.js';
import * as hanok from './hanok.js';
import * as nature from './nature.js';
import * as street from './street.js';
import { TILE, PLAIN, uberSpec, uberMat, setGlow } from './uber.js';

const M4 = new THREE.Matrix4(), E = new THREE.Euler(), Q = new THREE.Quaternion(), V1 = new THREE.Vector3(), V2 = new THREE.Vector3();

export class Kit {
  constructor({ scene, world, quality }) {
    this.THREE = THREE; this.scene = scene; this.world = world; this.quality = quality; this.tex = TEX; this.offset = offset; this.rng = rng;
    this.random = rng(11); this.batches = new Map(); this.owned = new Set(); this.lights = []; this.glows = []; this.mats = new Map(); this.glowMats = []; this.updaters = []; this.steams = []; this.trees = new Map(); this.atlas = new Atlas(2048); this.signs = []; this.dyn = [];
    this.crowd = new Crowd(this, { max: quality === 'low' ? 110 : 260 });
  }
  // --- bookkeeping ---------------------------------------------------------
  own(x) { this.owned.add(x); return x; }
  onUpdate(f) { this.updaters.push(f); }
  canvas(w, h, draw, { srgb = true, repeat } = {}) { const [c, x] = ctx(w, h); draw(x, w, h); const t = this.own(new THREE.CanvasTexture(c)); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); } return t; }
  // named shared material, or 'glow:#ffcc88' for something lit that follows the time of day
  mat(name) {
    if (typeof name !== 'string') return name; let m = this.mats.get(name); if (m) return m;
    if (name.startsWith('glow')) { const c = name.split(':')[1] ?? '#ffd9a0'; m = new THREE.MeshStandardMaterial({ color: new THREE.Color(c).lerp(new THREE.Color('#d8d8d6'), .6).multiplyScalar(.8), emissive: c, emissiveIntensity: 0, roughness: .5 }); m.userData = { glow: 2.2, day: .06, snow: .3 }; this.glowMats.push(m); }
    else if (TILE[name]) { const s = 1 / TILE[name][0], c = TEX[name + '_c'].clone(), n = TEX[name + '_n'].clone(); for (const t of [c, n]) { t.repeat.set(s, s); t.needsUpdate = true; this.own(t); } m = new THREE.MeshStandardMaterial({ map: c, normalMap: n, roughness: TILE[name][1], vertexColors: true }); }
    else if (PLAIN[name]) { const [roughness, metalness, color, snow] = PLAIN[name]; m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness, metalness, color: color ?? '#fff', side: name === 'fabric' || name === 'giwa' ? THREE.DoubleSide : THREE.FrontSide }); if (snow != null) m.userData.snow = snow; }
    else if (name === 'brickpaint') { m = new THREE.MeshStandardMaterial({ map: this.mat('plaster').map, normalMap: this.mat('redbrick').normalMap, roughness: .82, vertexColors: true }); m.normalScale.set(.6, .6); }
    else if (name.endsWith('!')) { m = this.mat(name.slice(0, -1)).clone(); m.userData.snow = 0; }           // '!' = never snowed on
    else throw new Error('unknown material ' + name);
    this.mats.set(name, this.own(m)); return m;
  }
  // --- static geometry, merged per material ---------------------------------
  // pos = [x,y,z]; rot = yaw in radians or [x,y,z]; color tints
  add(geo, mat = 'matte', { pos = [0, 0, 0], rot = 0, scale = 1, color, shadow = true, sky = this.sky ?? true, matrix } = {}) {
    const U = typeof mat === 'string' ? uberSpec(mat) : null, m = U ? (this.ub ??= [])[U.two ? 1 : 0] ??= this.own(uberMat(U.two)) : this.mat(mat); let g = geo.index ? geo.clone() : geo.clone(); if (!g.index) g.setIndex([...Array(g.attributes.position.count).keys()]);
    if (matrix) g.applyMatrix4(matrix); else { Q.setFromEuler(Array.isArray(rot) ? E.set(...rot) : E.set(0, rot, 0)); typeof scale === 'number' ? V2.setScalar(scale) : V2.set(...scale); g.applyMatrix4(M4.compose(V1.set(...pos), Q, V2)); }
    if (this.parent) g.applyMatrix4(this.parent);
    const n = g.attributes.position.count; if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(n * 2), 2)); if (!g.attributes.normal) g.computeVertexNormals();
    if (!g.attributes.color || color) { const c = new THREE.Color((U?.glow ? U.col : color) ?? '#fff'), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
    if (U?.col && !U.glow) { const c = new THREE.Color(U.col), a = g.attributes.color; if (!color || mat.startsWith('glass')) for (let i = 0; i < n; i++) a.setXYZ(i, c.r, c.g, c.b); }
    if (U) { const u = g.attributes.uv, A = new Float32Array(n * 4), B = new Float32Array(n * 2), D = new Float32Array(n * 4), ns = U.ns ?? U.s; for (let i = 0; i < n; i++) { A.set(U.m, i * 4); B.set(U.l, i * 2); D[i * 4] = u.getX(i) * U.s; D[i * 4 + 1] = u.getY(i) * U.s; D[i * 4 + 2] = u.getX(i) * ns; D[i * 4 + 3] = u.getY(i) * ns; } g.setAttribute('aM', new THREE.BufferAttribute(A, 4)); g.setAttribute('aL', new THREE.BufferAttribute(B, 2)); g.setAttribute('aU', new THREE.BufferAttribute(D, 4)); g.deleteAttribute('uv'); }
    for (const k of Object.keys(g.attributes)) if (!(U ? ['position', 'normal', 'color', 'aM', 'aL', 'aU'] : ['position', 'normal', 'uv', 'color']).includes(k)) g.deleteAttribute(k); g.morphAttributes = {};
    g.computeBoundingSphere(); const s = g.boundingSphere.center, key = m.uuid + (shadow ? 1 : 0) + (sky ? 's' : '') + ':' + Math.floor(s.x / 110 + .5) + ':' + Math.floor(s.z / 110 + .5);
    (this.batches.get(key) ?? this.batches.set(key, { m, shadow, sky, l: [] }).get(key)).l.push(g); return this;
  }
  // run fn with everything it adds placed at x,z turned by rot (y = base height). Lights, glows, colliders and signs follow too.
  at(x, z, rot, fn, y = 0) { const p = this.parent, m = new THREE.Matrix4().makeRotationY(rot).setPosition(x, y, z); this.parent = p ? p.clone().multiply(m) : m; this.prot = (this.prot ?? 0) + rot; try { fn(this); } finally { this.parent = p; this.prot -= rot; } return this; }
  wp(x, y, z) { const v = new THREE.Vector3(x, y, z); return this.parent ? v.applyMatrix4(this.parent) : v; }
  boxGeo(w, h, d) { const g = new THREE.BoxGeometry(w, h, d), u = g.attributes.uv, S = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]]; for (let i = 0; i < 24; i++) { const s = S[i >> 2]; u.setXY(i, u.getX(i) * s[0], u.getY(i) * s[1]); } return g.translate(0, h / 2, 0); }
  box(w, h, d, mat, o) { return this.add(this.boxGeo(w, h, d), mat, o); }                                      // pos = bottom centre
  cyl(r0, r1, h, mat, o = {}) { const g = new THREE.CylinderGeometry(r1, r0, h, o.seg ?? 12, 1, !!o.open).translate(0, h / 2, 0), u = g.attributes.uv, c = (r0 + r1) * Math.PI; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * c, u.getY(i) * h); return this.add(g, mat, o); }
  tube(pts, r, mat, { seg = 6, n, ...o } = {}) { return this.add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), n ?? pts.length * 5, r, seg), mat, o); }
  // extruded flat outline [[x,z]..], walls included
  prism(pts, h, mat, o = {}) { const s = new THREE.Shape(pts.map((p) => new THREE.Vector2(p[0], -p[1]))); return this.add(new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2), mat, o); }
  // colliders in the current at() frame
  block(x, z, w, d, rot = 0, y0, y1) { const p = this.wp(x, 0, z); this.world.box(p.x, p.z, w, d, rot + (this.prot ?? 0), y0, y1); return this; }
  blockCircle(x, z, r) { const p = this.wp(x, 0, z); this.world.circle(p.x, p.z, r); return this; }
  floor(x, z, w, d, y, { rot = 0, to } = {}) { const p = this.wp(x, y, z); this.world.floor(p.x, p.z, w, d, p.y, { rot: rot + (this.prot ?? 0), to: to == null ? p.y : p.y + to - y }); return this; }
  // --- light ---------------------------------------------------------------
  // lights the surroundings after dark (baked, so hundreds are fine)
  light(x, y, z, color = '#ffcf94', power = 20, range = 16, { spec = true } = {}) { const p = this.wp(x, y, z); this.lights.push({ x: p.x, y: p.y, z: p.z, c: new THREE.Color(color), power, range, spec }); return this; }
  // additive halo around a bulb
  glow(x, y, z, color = '#ffd9a0', size = 1, { core = 1, twinkle = 0, day = 0 } = {}) { const p = this.wp(x, y, z); this.glows.push([p.x, p.y, p.z, new THREE.Color(color), size, core, twinkle, day]); return this; }
  steam(x, y, z, { size = .7, h = 1.8, n = 9, alpha = .5 } = {}) { const p = this.wp(x, y, z); for (let i = 0; i < n; i++) this.steams.push([p.x, p.y, p.z, i / n + this.random() * .1, size, h, alpha]); return this; }
  ground(o) { if (this.g) throw new Error('one ground per scene'); this.g = new Ground(this, { area: this.area, ...o }); this.g.px = this.quality === 'low' ? 1024 : 2048; if (o.height) this.world.ground = o.height; return this.g; }
  // --- end of build ---------------------------------------------------------
  finalize() {
    this.g?.build(); nature.flushTrees(this); buildings.flushSigns(this);
    for (const b of this.batches.values()) {
      const g = this.own(mergeGeometries(b.l)); b.l.forEach((x) => x.dispose()); const m = new THREE.Mesh(g, b.m); m.castShadow = b.shadow; m.receiveShadow = true; m.matrixAutoUpdate = false; m.userData.noSky = !b.sky; this.scene.add(m);
    }
    this.batches.clear(); street.flushGlows(this); street.flushSteam(this); this.crowd.build(); this.scene.add(this.crowd.group);
  }
  setLights(k) { setGlow(k); for (const m of this.glowMats) m.emissiveIntensity = (m.userData.day ?? 0) + (m.userData.glow - (m.userData.day ?? 0)) * k; }
  dispose() {
    this.scene.traverse((o) => { o.geometry?.dispose(); if (o.isInstancedMesh) o.dispose(); for (const m of [o.material, o.customDepthMaterial].flat()) m?.dispose(); });
    for (const x of this.owned) x.dispose?.(); this.owned.clear(); for (const p of this.atlas.pages) p.t.dispose(); this.updaters.length = 0; this.scene.clear();
  }
}
for (const mod of [buildings, hanok, nature, street]) for (const [k, f] of Object.entries(mod)) if (!k.startsWith('flush')) Kit.prototype[k] = function (...a) { return f(this, ...a) ?? this; };
export { G };
