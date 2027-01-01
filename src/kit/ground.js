// Ground: one displaced grid, painted top-down. Surface types, paint and snow cover are canvases in world space.
import * as THREE from 'three';
import { applyHook } from '../engine/hook.js';
import { TEX, ctx } from './tex.js';

const PARS = /* glsl */`
uniform sampler2D gType, gCover, gPaint, tFoot;
uniform mediump sampler2DArray tC, tN;
uniform vec4 gB; uniform vec3 cGr, cPv, cSo; uniform float gLay;
uniform vec4 uPLp[8]; uniform vec3 uPLc[8];
float gWet; vec3 gN;
vec3 unp(vec4 t){ return t.xyz * 2. - 1.; }
`;
const FRAG = /* glsl */`
{
  vec2 w = vWPos.xz, u = (w - gB.xy) * gB.zw;
  vec3 ty = texture2D(gType, u).rgb, cv = texture2D(gCover, u).rgb, pt = texture2D(gPaint, u).rgb;
  float n1 = texture2D(uNoise, w * .045).r, n2 = texture2D(uNoise, w * .31).g, n3 = texture2D(uNoise, w * 1.9).b;
  float pv = clamp(1. - ty.r - ty.g - ty.b, 0., 1.);
  mat2 rot = mat2(cos(gLay), sin(gLay), -sin(gLay), cos(gLay)); vec2 wr = rot * w;
  vec3 a = texture(tC, vec3(w * .33, 0.)).rgb * ty.r * .62 + texture(tC, vec3(wr * .42, 1.)).rgb * cGr * ty.g + texture(tC, vec3(w * .4, 3.)).rgb * cSo * ty.b + texture(tC, vec3(wr * .6, 2.)).rgb * cPv * pv;
  vec3 nn = unp(texture(tN, vec3(w * .33, 0.))) * ty.r + unp(texture(tN, vec3(wr * .42, 1.))) * (ty.g + ty.b) + unp(texture(tN, vec3(wr * .6, 2.))) * pv;
  a *= .82 + .36 * n1; a = mix(a, pt * (.75 + .3 * n3), smoothstep(.1, .5, max(pt.r, pt.g)) * (.55 + .45 * n2));
  float snow = cv.r * uSnow, tr = cv.g, wet = cv.b;
  vec3 ft = texture2D(tFoot, w * .25).rgb; vec3 ft2 = texture2D(tFoot, w.yx * .31 + .37).rgb;
  float dep = mix(ft.b, ft2.b, step(.5, n2)); vec2 sl = mix(ft.rg, ft2.gr, step(.5, n2)) * 2. - 1.;
  float h = snow * 1.5 - .42 + (n2 - .5) * .55 + (n3 - .5) * .28 + (n1 - .5) * .5 * (1. - abs(snow * 2. - 1.)) - tr * (1. - dep) * .35;
  float m = smoothstep(-.10, .12, h);
  vec3 sc = texture2D(uSnowC, w * .31).rgb * vec3(.98, .99, 1.02); sc = mix(sc, vec3(.80,.82,.86), .5);
  float pack = tr * smoothstep(.0, .5, tr + n2 * .4);
  sc = mix(sc, sc * mix(vec3(.52,.54,.58), vec3(.94), smoothstep(.12, .6, dep)), pack);                // trodden snow is greyer in the prints
  sc = mix(sc, vec3(.34,.32,.30), wet * smoothstep(.35, .85, n2 + wet * .3) * .75);       // slush
  gWet = clamp(wet * 1.1 + (1. - m) * .72, 0., 1.);
  a *= mix(1., .58, gWet * (1. - m));                                                       // melt water darkens stone
  diffuseColor.rgb = mix(a, sc, m);
  float ice = smoothstep(.58, .72, n1 * .6 + n2 * .45 + wet * .15) * (1. - m * .75) * gWet;
  roughnessFactor = mix(mix(.72, .34, gWet), .86, m); roughnessFactor = mix(roughnessFactor, .10, ice);
  metalnessFactor = 0.;
  vec3 sn = unp(texture2D(uSnowN, w * .31)); vec2 un = (vec2(texture2D(uNoise, w * .31 + vec2(.012, 0.)).g, texture2D(uNoise, w * .31 + vec2(0., .012)).g) - n2) * -3.;
  vec2 g2 = mix(nn.xy * vec2(1., -1.) * (1. - ice) * .8, sn.xy * vec2(.5, -.5) + un * (1. - pack * .6) * 1.1 + sl * pack * 2.0, m);
  g2 += vec2(dFdx(m), 0.) * 0.;
  vec3 kN = inverseTransformDirection(nonPerturbedNormal, viewMatrix);
  gN = normalize(vec3(kN.x + g2.x * .8, kN.y, kN.z + g2.y * .8));
  normal = normalize((viewMatrix * vec4(gN, 0.)).xyz);
}
`;
// nearest lamps add a stretched reflection on wet or icy ground
const SPEC = /* glsl */`
{
  vec3 V = normalize(cameraPosition - vWPos); float al = material.roughness * material.roughness, a2 = al * al;
  vec3 acc = vec3(0.);
  for (int i = 0; i < 8; i++) { vec3 Ld = uPLp[i].xyz - vWPos; float r2 = dot(Ld, Ld); if (r2 > uPLp[i].w * uPLp[i].w) continue; vec3 L = Ld / sqrt(r2), H = normalize(L + V);
    float nh = max(dot(gN, H), 0.), nl = max(dot(gN, L), 0.), dd = nh * nh * (a2 - 1.) + 1.; float D = a2 / (3.1416 * dd * dd), F = .03 + .97 * pow(1. - max(dot(H, V), 0.), 5.);
    acc += uPLc[i] * min(D, 60.) * F * nl / (r2 + 1.) * .25; }
  reflectedLight.directSpecular += acc * uLightK;
}
`;
const hex = (v) => '#' + Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0').repeat(3);

export class Ground {
  // area [x0,z0,x1,z1]; base: 'granite' | 'paver' | 'asphalt' | 'soil'; snow 0..1 depth of untouched snow
  constructor(kit, { area, base = 'paver', snow = .8, height, res, px = 2048, granite = '#b9b4ac', paver = '#a79c90', soil = '#a08c6c', laying = 0 }) {
    this.kit = kit; this.area = area; const [x0, z0, x1, z1] = area; this.w = x1 - x0; this.d = z1 - z0; this.height = height;
    this.s = px / Math.max(this.w, this.d); const W = Math.round(this.w * this.s), H = Math.round(this.d * this.s);
    this.L = {}; for (const k of ['type', 'cover', 'paint']) { const [c, x] = ctx(W, H); x.setTransform(this.s, 0, 0, this.s, -x0 * this.s, -z0 * this.s); x.lineJoin = x.lineCap = 'round'; this.L[k] = { c, x }; }
    this.fill('type', this.type(base)); this.fill('cover', `rgb(${Math.round(snow * 255)},0,0)`); this.fill('paint', '#000');
    this.o = { granite, paver, soil, laying, res: res ?? (height ? 1.2 : 20) };
  }
  type(t) { const c = { asphalt: '#f00', granite: '#0f0', soil: '#00f', paver: '#000' }[t]; if (!c) throw new Error('ground type: ' + t); return c; }
  fill(l, c) { const x = this.L[l].x; x.fillStyle = c; x.fillRect(this.area[0] - 1, this.area[1] - 1, this.w + 2, this.d + 2); }
  // shape: {poly:[[x,z]..]} | {path:[[x,z]..], width} | {circle:[x,z,r]} | {ring:[x,z,r0,r1]}
  trace(x, s) { x.beginPath(); if (s.circle) x.arc(...s.circle, 0, 7); else if (s.ring) { x.arc(s.ring[0], s.ring[1], s.ring[3], 0, 7); x.arc(s.ring[0], s.ring[1], s.ring[2], 7, 0, true); } else { const p = s.poly ?? s.path; p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); if (s.poly) x.closePath(); } }
  draw(l, s, c, { blur = 0, op = 'source-over', alpha = 1, dash } = {}) {
    const x = this.L[l].x; x.save(); x.globalCompositeOperation = op; x.globalAlpha = alpha; if (blur) x.filter = `blur(${blur * this.s}px)`; if (dash) { x.setLineDash(dash); x.lineCap = 'butt'; }
    this.trace(x, s); if (s.path) { x.strokeStyle = c; x.lineWidth = s.width ?? 2; x.stroke(); } else { x.fillStyle = c; x.fill(); } x.restore(); return this;
  }
  zone(type, shape) { return this.draw('type', shape, this.type(type)); }
  paint(shape, color = '#e8e8e2', o) { return this.draw('paint', shape, color, o); }
  // set the snow depth in a shape (0 = swept bare, 1 = deep)
  snow(shape, v, blur = .5) { this.draw('cover', shape, '#f00', { blur, op: 'destination-out', alpha: 1 }); this.draw('cover', shape, `rgb(${Math.round(v * 255)},0,0)`, { blur, op: 'destination-over' }); this.draw('cover', { poly: [[this.area[0], this.area[1]], [this.area[2], this.area[1]], [this.area[2], this.area[3]], [this.area[0], this.area[3]]] }, `rgb(${Math.round(v * 255)},0,0)`, { op: 'destination-over' }); return this; }
  // trodden route: thinner snow, footprints, a little melt. amount 0..1
  tread(shape, amount = .7, { blur = .8, wet = 0 } = {}) {
    if (shape.path) shape = { width: 2.5, ...shape };
    this.draw('cover', shape, `rgba(0,0,0,${amount * .42})`, { blur });
    return this.draw('cover', shape, `rgb(0,${Math.round(amount * 255)},${Math.round(wet * 255)})`, { blur, op: 'lighten' });
  }
  slush(shape, amount = .8, blur = .4) { return this.draw('cover', shape, `rgb(0,0,${Math.round(amount * 255)})`, { blur, op: 'lighten' }).draw('cover', shape, `rgba(0,0,0,${amount * .5})`, { blur }); }
  // asphalt street with wheel tracks, slush and lane paint
  road(pts, { width = 7, lanes = 2, centre = '#d9a521', edge = true, tracks = .8, crosswalks = [] } = {}) {
    this.zone('asphalt', { path: pts, width }); const lw = width / lanes;
    this.draw('cover', { path: pts, width: width * .97 }, `rgba(0,0,0,${tracks * .5})`, { blur: .35 }); this.slush({ path: pts, width: width * .96 }, tracks * .75, .5);
    for (let i = 0; i < lanes; i++) for (const o of [-.78, .78]) this.draw('cover', { path: offset(pts, -width / 2 + lw * (i + .5) + o), width: .78 }, `rgba(8,0,190,${Math.min(1, tracks * 1.15)})`, { blur: .16 });
    if (lanes > 1 && centre) for (const o of lanes > 2 ? [-.14, .14] : [0]) this.paint({ path: offset(pts, o), width: .15 }, centre);
    for (let i = 1; i < lanes; i++) if (lanes > 2 && i !== lanes / 2) this.paint({ path: offset(pts, -width / 2 + lw * i), width: .14 }, '#dcdcd6', { dash: [3, 5] });
    if (edge) for (const o of [-1, 1]) this.paint({ path: offset(pts, o * (width / 2 - .3)), width: .13 }, centre ? '#d0c9b0' : '#dcdcd6');
    for (const c of crosswalks) this.crosswalk(...c);
    return this;
  }
  crosswalk(x, z, rot, len, depth = 3.6) { const c = Math.cos(rot), s = Math.sin(rot); for (let o = -len / 2 + .4; o < len / 2; o += .95) { const q = (a, b) => [x + a * c - b * s, z + a * s + b * c]; this.paint({ poly: [q(o, -depth / 2), q(o + .48, -depth / 2), q(o + .48, depth / 2), q(o, depth / 2)] }, '#e4e4de'); } this.tread({ path: [[x - c * len / 2, z - s * len / 2], [x + c * len / 2, z + s * len / 2]], width: depth * .8 }, .6, { wet: .6 }); return this; }
  build() {
    const { w, d, area: [x0, z0], o } = this, nx = Math.max(1, Math.min(260, Math.round(w / o.res))), nz = Math.max(1, Math.min(260, Math.round(d / o.res)));
    const g = new THREE.PlaneGeometry(w, d, nx, nz).rotateX(-Math.PI / 2).translate(x0 + w / 2, 0, z0 + d / 2);
    if (this.height) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, this.height(p.getX(i), p.getZ(i))); g.computeVertexNormals(); }
    const T = (k) => { const t = new THREE.CanvasTexture(this.L[k].c); t.flipY = false; t.anisotropy = 8; if (k === 'paint') t.colorSpace = THREE.SRGBColorSpace; this.kit.own(t); return { value: t }; };
    const u = { gType: T('type'), gCover: T('cover'), gPaint: T('paint'), gB: { value: new THREE.Vector4(x0, z0, 1 / w, 1 / d) }, gLay: { value: o.laying }, cGr: { value: new THREE.Color(o.granite) }, cPv: { value: new THREE.Color(o.paver) }, cSo: { value: new THREE.Color(o.soil) } };
    for (const [k, v] of Object.entries({ tC: 'groundC', tN: 'groundN', tFoot: 'foot' })) u[k] = { value: TEX[v] };
    const m = this.kit.own(new THREE.MeshStandardMaterial()); m.customProgramCacheKey = () => 'ground';
    m.onBeforeCompile = function (sh) { Object.assign(sh.uniforms, u); applyHook(this, sh, { pars: PARS, snow: FRAG }); sh.fragmentShader = sh.fragmentShader.replace('#include <aomap_fragment>', '#include <aomap_fragment>\n' + SPEC); };
    this.mesh = new THREE.Mesh(g, m); this.mesh.receiveShadow = true; this.mesh.name = 'ground'; this.kit.scene.add(this.mesh);
    for (const k in this.L) delete this.L[k].x; return this.mesh;
  }
}
export function offset(pts, o) {
  return pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [p[0] - dz / l * o, p[1] + dx / l * o]; });
}
