// One material for nearly all static geometry. Surface values travel per vertex, tile textures sit in array textures,
// so a whole street merges into a couple of draw calls.
import * as THREE from 'three';
import { applyHook } from '../engine/hook.js';
import { TEX } from './tex.js';
export const LAYERS = ['plaster', 'concrete', 'brick', 'redbrick', 'tilefac', 'stonewall', 'wood', 'granite', 'paving', 'bark', 'barkplat'];
// tile size in metres, roughness, brightness gain of the neutral tiles
export const TILE = { plaster: [3, .88], concrete: [3.2, .88], brick: [1.5, .88], redbrick: [1.5, .88], tilefac: [1.6, .42], stonewall: [2.4, .9], wood: [1.6, .85], granite: [1.8, .78], paving: [2, .9], bark: [1, .95], barkplat: [1, .95] };
export const PLAIN = { metal: [.42, .7], steel: [.3, .85], paint: [.5, 0], matte: [.92, 0], rubber: [.95, 0, '#15161a'], carpaint: [.26, .25], glass: [.06, .55, '#2a333d', .2], fabric: [.95, 0], giwa: [.72, 0] };
const DOUBLE = new Set(['fabric', 'giwa']);
const glowK = { value: 0 }; export const setGlow = (k) => { glowK.value = .05 + 2.1 * k; };

// name -> {two-sided?, values}; null when the name is not ours
export function uberSpec(name) {
  const dry = name.endsWith('!'), n = dry ? name.slice(0, -1) : name;
  if (n.startsWith('glow')) return { two: false, col: n.split(':')[1] ?? '#ffd9a0', glow: true, m: [.5, 0, 1, dry ? 0 : .3], l: [-1, -1], s: 1 };
  if (n === 'brickpaint') return { m: [.8, 0, 0, dry ? 0 : .9], l: [0, 3], s: 1 / 3, ns: 1 / 1.5 };
  if (TILE[n]) { const i = LAYERS.indexOf(n); return { m: [TILE[n][1], 0, 0, dry ? 0 : .9], l: [i, i], s: 1 / TILE[n][0] }; }
  if (PLAIN[n]) { const p = PLAIN[n]; return { two: DOUBLE.has(n), col: p[2], m: [p[0], p[1], 0, dry ? 0 : p[3] ?? .9], l: [-1, -1], s: 1 }; }
  return null;
}
export function uberMat(two) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: two ? THREE.DoubleSide : THREE.FrontSide });
  m.onBeforeCompile = function (sh) {
    applyHook(this, sh); Object.assign(sh.uniforms, { uC: { value: TEX.wallC }, uN: { value: TEX.wallN }, uGlowK: glowK });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aM, aU; attribute vec2 aL; varying vec4 vM, vU; varying vec2 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvM = aM; vL = aL; vU = aU;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      uniform mediump sampler2DArray uC, uN; uniform float uGlowK; varying vec4 vM, vU; varying vec2 vL;
      vec3 bumpN(vec3 N, vec3 p, vec2 uv, vec3 t){ vec3 a = dFdx(p), b = dFdy(p); vec2 c = dFdx(uv), d = dFdy(uv); vec3 q1 = cross(b, N), q0 = cross(N, a); vec3 T = q1 * c.x + q0 * d.x, B = q1 * c.y + q0 * d.y; float D = max(dot(T, T), dot(B, B)); float s = D == 0. ? 0. : inversesqrt(D); return normalize(T * (t.x * s) + B * (t.y * s) + N * t.z); }`)
      .replace('#include <color_fragment>', `vec3 uCol = vec3(vColor.rgb); if (vL.x > -.5) { vec3 tx = texture(uC, vec3(vU.xy, floor(vL.x + .5))).rgb; if (vL.x < .5) tx = mix(vec3(.55), tx, .38); uCol *= tx * (vL.x > 2.5 && vL.x < 3.5 || vL.x > 8.5 ? 1. : 1.5); } diffuseColor.rgb *= mix(uCol, mix(uCol, vec3(.66), .6) * .8, vM.z);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vM.x;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vM.y;')
      .replace('#include <normal_fragment_maps>', 'if (vL.y > -.5) { vec3 tn = texture(uN, vec3(vU.zw, floor(vL.y + .5))).xyz * 2. - 1.; normal = bumpN(normal, -vViewPosition, vU.zw, tn); }')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor.rgb * vM.z * uGlowK;').replaceAll('uSnowMat * uSnow', 'vM.w * uSnow');
  }; return m;
}
