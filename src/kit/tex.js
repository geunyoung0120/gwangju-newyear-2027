// Textures: CC0 photo tiles (Poly Haven, inlined) plus canvas-made ones.
import * as THREE from 'three';
const ctx = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
export { ctx };
export function rng(seed = 1) { let s = seed * 2654435761 >>> 0 || 1; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

import { LAYERS } from './uber.js';
import snow_c from '../assets/tex/snow_c.webp'; import snow_n from '../assets/tex/snow_n.webp';
import asphalt_c from '../assets/tex/asphalt_c.webp'; import asphalt_n from '../assets/tex/asphalt_n.webp';
import granite_c from '../assets/tex/granite_c.webp'; import granite_n from '../assets/tex/granite_n.webp';
import paving_c from '../assets/tex/paving_c.webp'; import paving_n from '../assets/tex/paving_n.webp';
import brick_c from '../assets/tex/brick_c.webp'; import brick_n from '../assets/tex/brick_n.webp';
import redbrick_c from '../assets/tex/redbrick_c.webp'; import redbrick_n from '../assets/tex/redbrick_n.webp';
import plaster_c from '../assets/tex/plaster_c.webp'; import plaster_n from '../assets/tex/plaster_n.webp';
import concrete_c from '../assets/tex/concrete_c.webp'; import concrete_n from '../assets/tex/concrete_n.webp';
import bark_c from '../assets/tex/bark_c.webp'; import bark_n from '../assets/tex/bark_n.webp';
import barkplat_c from '../assets/tex/barkplat_c.webp'; import barkplat_n from '../assets/tex/barkplat_n.webp';
import wood_c from '../assets/tex/wood_c.webp'; import wood_n from '../assets/tex/wood_n.webp';
import grass_c from '../assets/tex/grass_c.webp'; import grass_n from '../assets/tex/grass_n.webp';
import soil_c from '../assets/tex/soil_c.webp'; import soil_n from '../assets/tex/soil_n.webp';
import stonewall_c from '../assets/tex/stonewall_c.webp'; import stonewall_n from '../assets/tex/stonewall_n.webp';
import tilefac_c from '../assets/tex/tilefac_c.webp'; import tilefac_n from '../assets/tex/tilefac_n.webp';
const SRC = { snow_c, snow_n, asphalt_c, asphalt_n, granite_c, granite_n, paving_c, paving_n, brick_c, brick_n, redbrick_c, redbrick_n, plaster_c, plaster_n, concrete_c, concrete_n, bark_c, bark_n, barkplat_c, barkplat_n, wood_c, wood_n, grass_c, grass_n, soil_c, soil_n, stonewall_c, stonewall_n, tilefac_c, tilefac_n };
export const TEX = {};
const finish = (t, srgb) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
export async function loadTextures() {
  await Promise.all(Object.entries(SRC).map(async ([k, u]) => {
    const im = new Image(); im.src = u; await im.decode(); TEX[k] = finish(new THREE.Texture(im), k.endsWith('_c'));
  }));
  TEX.groundC = arr(['asphalt_c', 'granite_c', 'paving_c', 'grass_c'], true); TEX.groundN = arr(['asphalt_n', 'granite_n', 'paving_n']); TEX.wallC = arr(LAYERS.map((k) => k + '_c'), true); TEX.wallN = arr(LAYERS.map((k) => k + '_n')); TEX.noise = noiseTex(); TEX.foot = footTex(); TEX.print = printTex(); TEX.glow = glowTex(); TEX.steam = steamTex();
  return TEX;
}
// several tiles in one array texture, so the ground shader stays inside 16 samplers
function arr(names, srgb, n = 512) { const d = new Uint8Array(n * n * 4 * names.length), [, x] = ctx(n); names.forEach((k, i) => { x.drawImage(TEX[k].image, 0, 0, n, n); d.set(x.getImageData(0, 0, n, n).data, i * n * n * 4); }); const t = new THREE.DataArrayTexture(d, n, n, names.length); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; return finish(t, srgb); }
// tileable value noise, 3 channels at different base frequencies
function noiseTex(n = 256) {
  const d = new Uint8Array(n * n * 4), r = rng(7);
  [4, 8, 12].forEach((base, ch) => {
    const acc = new Float32Array(n * n); let amp = .5, f = base;
    for (let o = 0; o < 5; o++, amp *= .5, f *= 2) {
      const g = Float32Array.from({ length: f * f }, r);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
        const u = x / n * f, v = y / n * f, i = Math.floor(u), j = Math.floor(v); let a = u - i, b = v - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
        const G = (p, q) => g[(q % f) * f + (p % f)]; acc[y * n + x] += amp * ((G(i, j) * (1 - a) + G(i + 1, j) * a) * (1 - b) + (G(i, j + 1) * (1 - a) + G(i + 1, j + 1) * a) * b);
      }
    }
    let lo = 9, hi = -9; for (const v of acc) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
    for (let i = 0; i < n * n; i++) d[i * 4 + ch] = (acc[i] - lo) / (hi - lo) * 255;
  });
  for (let i = 0; i < n * n; i++) d[i * 4 + 3] = 255;
  const t = new THREE.DataTexture(d, n, n); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; return finish(t);
}
const sole = (x, l, side, c) => { x.fillStyle = c; x.beginPath(); x.ellipse(side * l * .03, -l * .2, l * .19, l * .3, side * .1, 0, 7); x.fill(); x.beginPath(); x.ellipse(0, l * .3, l * .145, l * .2, 0, 0, 7); x.fill(); };
// rg = slope, b = depth of a trodden snow tile (4 m)
function footTex(n = 1024) {
  const [c, x] = ctx(n), r = rng(3); x.fillStyle = '#909090'; x.fillRect(0, 0, n, n);
  for (let i = 0; i < 210; i++) {
    const px = r() * n, py = r() * n, a = r() * 6.28, l = n * .072 * (.9 + r() * .2), v = 40 + r() * 70 | 0;
    for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) { if (px + ox < -90 || px + ox > n + 90 || py + oy < -90 || py + oy > n + 90) continue; x.save(); x.translate(px + ox, py + oy); x.rotate(a); x.globalAlpha = .55; sole(x, l * 1.16, i % 2 ? 1 : -1, '#c8c8c8'); x.globalAlpha = .8; sole(x, l, i % 2 ? 1 : -1, `rgb(${v},${v},${v})`); x.restore(); }
  }
  x.globalAlpha = 1; x.filter = 'blur(2.5px)'; x.drawImage(c, 0, 0); x.filter = 'none';
  return slope(x, n, 3.4);
}
function slope(x, n, k) {
  const im = x.getImageData(0, 0, n, n), s = im.data, o = new Uint8ClampedArray(s.length), h = (i, j) => s[(((j + n) % n) * n + (i + n) % n) * 4];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const q = (j * n + i) * 4; o[q] = 128 + (h(i - 1, j) - h(i + 1, j)) * k; o[q + 1] = 128 + (h(i, j - 1) - h(i, j + 1)) * k; o[q + 2] = h(i, j); o[q + 3] = 255; }
  const t = new THREE.DataTexture(o, n, n); t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; return finish(t);
}
function printTex() {                           // one fresh footprint, darker floor with a lit rim
  const [c, x] = ctx(64, 128); x.translate(32, 64); x.filter = 'blur(2px)'; x.translate(2, 3); sole(x, 92, 1, 'rgba(255,255,255,.5)'); x.translate(-2, -3); x.filter = 'blur(1.5px)'; sole(x, 84, 1, 'rgba(96,110,136,.62)'); return finish(new THREE.CanvasTexture(c), true);
}
function glowTex() { const [c, x] = ctx(128), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.12, 'rgba(255,255,255,.55)'); g.addColorStop(.4, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return finish(new THREE.CanvasTexture(c), true); }
function steamTex() { const [c, x] = ctx(128), r = rng(9); for (let i = 0; i < 46; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 34, R = 10 + r() * 20, px = 64 + Math.cos(a) * d, py = 64 + Math.sin(a) * d, g = x.createRadialGradient(px, py, 0, px, py, R); g.addColorStop(0, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); } return finish(new THREE.CanvasTexture(c), true); }
export const FONT = '"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR","Noto Sans CJK KR",sans-serif';
export const SERIF = '"AppleMyungjo","Nanum Myeongjo","Batang","Noto Serif KR",serif';
// Packs many small canvases into shared pages, so every sign in a scene costs one or two draw calls.
export class Atlas {
  constructor(size = 2048) { this.size = size; this.pages = []; }
  add(w, h, draw) {
    w = Math.min(this.size - 4, Math.ceil(w)); h = Math.min(this.size - 4, Math.ceil(h)); let p = this.pages.at(-1), s;
    const fit = (p) => { if (!p) return null; let s = p.shelves.find((s) => s.h >= h && s.h < h * 1.4 && s.x + w + 4 <= this.size); if (!s && p.y + h + 4 <= this.size) { s = { y: p.y, h, x: 2 }; p.y += h + 4; p.shelves.push(s); } return s; };
    for (const q of this.pages) if ((s = fit(q))) { p = q; break; }
    if (!s) { const [c, x] = ctx(this.size); const t = finish(new THREE.CanvasTexture(c), true); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; p = { c, x, t, y: 2, shelves: [], i: this.pages.length }; this.pages.push(p); s = fit(p); }
    const x = p.x; x.save(); x.beginPath(); x.rect(s.x - 1, s.y - 1, w + 2, h + 2); x.clip(); x.translate(s.x, s.y); draw(x, w, h); x.restore();
    const S = this.size, uv = [(s.x + 1) / S, 1 - (s.y + h - 1) / S, (s.x + w - 1) / S, 1 - (s.y + 1) / S]; s.x += w + 4; p.t.needsUpdate = true; return { page: p.i, uv };
  }
}
