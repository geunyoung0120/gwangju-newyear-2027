// Owns the renderer, the loop and the one live scene.
import * as THREE from 'three';
import { G, resetMaps } from './hook.js';
import { Env } from './env.js';
import { Post } from './post.js';
import { Player } from './player.js';
import { World } from './world.js';
import { bake } from './bake.js';
import { Kit } from '../kit/index.js';
import { loadTextures, TEX } from '../kit/tex.js';
import { Audio } from './audio.js';

export const TIMES = { day: 13, dusk: 17.5, night: 20 };
export const QUALITY = {
  low: { pr: 1, post: false, shadow: 0, snow: 2600, lod: 9, foot: 60 },
  mid: { pr: 1.25, post: true, shadow: 1024, snow: 6000, lod: 13, foot: 120 },
  high: { pr: 1.5, post: true, shadow: 2048, snow: 9000, lod: 14, foot: 160 },
};
export class Engine {
  constructor(el, { onState = () => {}, quality } = {}) {
    this.el = el; this.onState = onState; const mobile = matchMedia('(pointer: coarse)').matches;
    this.quality = quality ?? (mobile ? 'low' : 'high'); this.q = QUALITY[this.quality]; this.scale = 1;
    const r = this.r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    r.shadowMap.type = THREE.PCFShadowMap; r.toneMapping = THREE.AgXToneMapping; r.info.autoReset = false; r.outputColorSpace = THREE.SRGBColorSpace; el.append(r.domElement);
    this.scene = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(66, 1, .16, 1400); this.cam.rotation.order = 'YXZ';
    this.env = new Env(r, this.scene); this.post = new Post(r, this.scene, this.cam); this.audio = new Audio();
    this.player = new Player(this.cam, r.domElement, { tour: (v) => { this.touring = v; this.onState('tour', v); }, step: (p, s) => { this.footprint(p, s); this.audio.step(); } });
    this.hour = 13; this.snowfall = .55; this.crowdK = null; this.t = 0; this.times = []; this.hooked = null; this.info = {};
    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(el); this.last = performance.now(); r.setAnimationLoop((n) => this.frame(n));
    r.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); this.onState('error', '그래픽 연결이 끊겼습니다. 새로고침해 주세요.'); });
  }
  async init() { await loadTextures(); G.uNoise.value = TEX.noise; G.uSnowC.value = TEX.snow_c; G.uSnowN.value = TEX.snow_n; }
  async load(mod) {
    this.unload(); const { meta } = mod; this.onState('loading', meta); await new Promise((f) => setTimeout(f, 30));
    const world = this.world = new World(meta.bounds), kit = this.kit = new Kit({ scene: this.scene, world, quality: this.quality }); const b = meta.bounds, M = meta.margin ?? 60; kit.area = meta.area ?? [b[0] - M, b[1] - M, b[2] + M, b[3] + M];
    this.env.attach(); this.env.fogScale = meta.fog ?? 1; this.mod = mod; this.live = mod.build(kit, world) ?? {}; kit.finalize(); this.unbake = bake(this.r, this.scene, kit.area, kit.lights);
    this.makeSnow(); this.makeFeet(); this.spec = kit.lights.filter((l) => l.spec && l.power > 3); this.resetCrowd(); this.setHour(this.hour, true); this.applyQuality();
    const s = meta.spawn; this.player.place(world, s.x, s.z, s.look); this.env.update(this.cam, 99 + this.t); this.r.compile(this.scene, this.cam); this.ready = true; this.onState('loaded', meta); this.times.length = 0; return meta;
  }
  unload() { if (!this.kit) return; this.ready = false; this.player.stopTour(); this.live?.dispose?.(); this.kit.dispose(); this.unbake?.(); resetMaps(); this.env.rt?.dispose(); this.env.rt = null; this.scene.environment = null; this.r.renderLists.dispose(); this.kit = this.world = this.live = this.snow = this.feet = null; this.env.hour = -1; }
  resetCrowd() { this.crowdK = null; this.updateCrowd(); }
  // expected people on screen for the hour, from meta.crowd {day,dusk,night}
  expected(h = this.hour) { const c = this.mod?.meta.crowd; if (!c) return 0; const L = (a, b, t) => a + (b - a) * Math.min(1, Math.max(0, t)); return Math.round(h < 17.5 ? L(c.day, c.dusk, (h - 14) / 3.5) : L(c.dusk, c.night, (h - 17.5) / 2.5)); }
  get crowdMax() { return this.kit?.crowd.max ?? 1; }
  setCrowd(n) { this.crowdK = n; this.updateCrowd(); }                                  // null = the scene's estimate
  updateCrowd() { const n = this.crowdK ?? this.expected(); this.kit?.crowd.setCount(Math.min(n, this.crowdMax)); this.onState('crowd', this.kit?.crowd.count ?? 0); }
  setHour(h, force) { if (force) this.env.hour = -1; this.hour = h; this.env.set(h); this.kit?.setLights(this.env.lights); this.updateCrowd(); this.onState('hour', h); }
  setSnow(v) { this.snowfall = v; if (this.snow) this.snow.material.uniforms.amt.value = v; }
  setQuality(k) { this.quality = k; this.q = QUALITY[k]; this.scale = 1; this.applyQuality(); this.onState('quality', k); }
  applyQuality() { this.r.shadowMap.enabled = this.q.shadow > 0; this.env.shadow(this.q.shadow); this.kit && this.scene.traverse((o) => { if (o.material) for (const m of [o.material].flat()) m.needsUpdate = true; }); this.snow?.geometry.setDrawRange(0, this.q.snow); this.resize(); }
  resize() { const w = this.el.clientWidth || 1, h = this.el.clientHeight || 1, pr = Math.min(devicePixelRatio, this.q.pr) * this.scale; this.r.setPixelRatio(pr); this.r.setSize(w, h); this.cam.aspect = w / h; this.cam.fov = w < h ? 78 : 66; this.cam.updateProjectionMatrix(); if (this.q.post) this.post.setSize(w, h, pr); this.pxH = h * pr; }
  makeSnow() {
    const n = QUALITY.high.snow, p = new Float32Array(n * 3), r = this.kit.rng(77); for (let i = 0; i < n * 3; i++) p[i] = r(); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setDrawRange(0, this.q.snow);
    const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...G, c: { value: new THREE.Vector3() }, amt: { value: this.snowfall }, uH: this.kit.uH ??= { value: 900 }, col: { value: new THREE.Color('#fff') } },
      vertexShader: `uniform vec3 c; uniform float uTime, amt, uH; uniform sampler2D uSkyMap, uLightMap; uniform vec4 uBounds; uniform float uLightK; varying float a; varying vec3 vL;
        void main(){ vec3 B = vec3(34., 16., 34.); float id = fract(position.x * 91.7 + position.z * 37.3); vec3 q = position * B; q.y -= uTime * (1.0 + id * .8); q.x += sin(uTime * .7 + id * 40.) * .5 + uTime * .45; q.z += cos(uTime * .55 + id * 60.) * .5; vec3 o = c - B * vec3(.5, .38, .5); q = o + mod(q - o, B);
          vec2 u = (q.xz - uBounds.xy) * uBounds.zw; float top = texture2D(uSkyMap, u).r; vec4 v = viewMatrix * vec4(q, 1.); gl_Position = projectionMatrix * v; float d = -v.z;
          a = step(fract(id * 13.), amt) * smoothstep(.35, 1.2, d) * (1. - smoothstep(13., 17., d)) * step(top - .1, q.y); gl_PointSize = a > 0. ? max(1.2, (.014 + id * .020) * uH / max(d, .3)) : 0.; vL = texture2D(uLightMap, u).rgb * uLightK * .10; }`,
      fragmentShader: 'uniform vec3 col; varying float a; varying vec3 vL; void main(){ float r = length(gl_PointCoord - .5); gl_FragColor = vec4(col + vL, a * smoothstep(.5, .18, r) * .85);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
    this.snow = new THREE.Points(g, m); this.snow.frustumCulled = false; this.snow.renderOrder = 7; this.snow.userData.noSky = true; this.scene.add(this.snow);
  }
  makeFeet() { const n = 160, M = new THREE.InstancedMesh(new THREE.PlaneGeometry(.17, .34).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: TEX.print, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }), n); M.count = 0; M.frustumCulled = false; M.renderOrder = 1; M.userData.noSky = true; this.feet = M; this.footN = 0; this.scene.add(M); }
  footprint(p, side) { const F = this.feet; if (!F) return; const d = p.tour ? p.yaw : Math.atan2(-p.vel.x, -p.vel.y), s = side ? .12 : -.12, n = this.q.foot, i = this.footN++ % n, x = p.pos.x + Math.cos(d) * s, z = p.pos.z - Math.sin(d) * s; F.setMatrixAt(i, new THREE.Matrix4().makeRotationY(d).setPosition(x, this.world.heightAt(x, z, p.pos.y + .5) + .025, z)); F.count = Math.min(n, this.footN); F.instanceMatrix.needsUpdate = true; }
  nearLights() { const c = this.cam.position, L = this.spec; if (!L?.length) return; for (const l of L) { const dx = l.x - c.x, dz = l.z - c.z; l.q = l.power / (60 + dx * dx + dz * dz); } L.sort((a, b) => b.q - a.q); for (let i = 0; i < 8; i++) { const l = L[i], p = G.uPLp.value[i], k = G.uPLc.value[i]; if (l) { p.set(l.x, l.y, l.z, l.range * 2.2); k.set(l.c.r, l.c.g, l.c.b).multiplyScalar(l.power); } else { p.set(0, -999, 0, .01); k.set(0, 0, 0); } } }
  frame(now) {
    const raw = (now - this.last) / 1000; this.last = now; const dt = Math.min(.05, raw); this.t += dt; G.uTime.value = this.t; if (!this.ready) return;
    this.player.update(dt); this.live?.update?.(dt, this.t); for (const f of this.kit.updaters) f(dt, this.t, this.cam); this.kit.crowd.update(dt, this.t, this.cam, this.world, this.q.lod);
    this.env.update(this.cam, this.t); if ((this.fc = (this.fc ?? 0) + 1) % 12 === 1) this.nearLights(); const u = this.snow.material.uniforms; u.c.value.copy(this.cam.position); u.col.value.copy(this.scene.fog.color).lerp(new THREE.Color('#fff'), .55).multiplyScalar(.55 + .5 * (1 - this.env.lights)); if (this.kit.uH) this.kit.uH.value = this.pxH / (2 * Math.tan(this.cam.fov * Math.PI / 360));
    this.spots(); this.r.info.reset(); this.r.toneMappingExposure = this.env.exposure;
    if (this.q.post) this.post.render(dt, this.env.exposure, this.env.lights); else this.r.render(this.scene, this.cam);
    const i = this.r.info; this.info = { calls: i.render.calls, triangles: i.render.triangles, geometries: i.memory.geometries, textures: i.memory.textures, programs: i.programs?.length };
    this.times.push(raw); if (this.times.length > 90) this.times.shift(); this.adapt(dt);
  }
  get fps() { const a = this.times; return a.length ? a.length / a.reduce((x, y) => x + y, 0) : 0; }
  adapt() { if (this.noAdapt || document.hidden || this.times.length < 90) return; const f = this.fps, n = this.scale; if (f < 42) this.scale = Math.max(.55, n * .88); else if (f > 57 && n < 1 && this.t > (this.holdUp ?? 0)) this.scale = Math.min(1, n * 1.06); if (this.scale !== n) { if (this.scale < n) this.holdUp = this.t + 20; this.times.length = 0; this.resize(); if (this.scale <= .56 && this.quality !== 'low') this.setQuality(this.quality === 'high' ? 'mid' : 'low'); } }
  spots() { const p = this.player.pos; let s = null; for (const a of this.mod.meta.spots ?? []) if (Math.hypot(p.x - a.x, p.z - a.z) < (a.r ?? 8)) { if (!s || Math.hypot(p.x - a.x, p.z - a.z) < Math.hypot(p.x - s.x, p.z - s.z)) s = a; } if (s !== this.spot) { this.spot = s; this.onState('spot', s); } }
  tour() { const m = this.mod.meta; this.player.startTour(m.tour, m.tourSeconds ?? 36); }
}
