// Global material hook. Every MeshStandardMaterial (including the plain ones a
// scene makes) gets: layered snow on upward faces, sky occlusion under roofs,
// and the baked top-down light map that carries all lamps at night.
import * as THREE from 'three';

const px = (r, g, b, a = 255) => {
  const t = new THREE.DataTexture(new Uint8Array([r, g, b, a]), 1, 1);
  t.needsUpdate = true; return t;
};
const black = px(0, 0, 0, 0), open = px(0, 255, 0);

export const G = {
  uTime: { value: 0 },
  uSnow: { value: 1 },                          // global snow amount 0..1
  uLightK: { value: 0 },                        // artificial light level 0..1
  uLightMap: { value: black },                  // rgb irradiance by world xz
  uSkyMap: { value: open },                     // r = top height, g = sky visibility at the ground
  uBounds: { value: new THREE.Vector4(-100, -100, 1 / 200, 1 / 200) },
  uNoise: { value: null },
  uSnowC: { value: null }, uSnowN: { value: null },
  uPLp: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, -999, 0, 1)) },
  uPLc: { value: Array.from({ length: 8 }, () => new THREE.Vector3()) },
};
export const resetMaps = () => { G.uLightMap.value = black; G.uSkyMap.value = open; };

export const PARS = /* glsl */`
uniform float uTime, uSnow, uLightK, uSnowMat;
uniform sampler2D uLightMap, uSkyMap, uNoise, uSnowC, uSnowN;
uniform vec4 uBounds;
varying vec3 vWPos;
vec2 mapUv(vec2 p){ return (p - uBounds.xy) * uBounds.zw; }
`;
const LIGHT = /* glsl */`
{
  vec3 kWN = inverseTransformDirection(geometryNormal, viewMatrix);
  vec2 kUv = mapUv(vWPos.xz + kWN.xz * .7);
  vec2 kSky = texture2D(uSkyMap, kUv).rg;
  float kH = vWPos.y;
  float kAo = mix(kSky.g, 1., clamp(kH / 14., 0., 1.));
  kAo *= mix(1., .64, smoothstep(.25, 1.6, kSky.r - kH) * step(kUv.x, 1.) * step(0., kUv.x));
  reflectedLight.indirectDiffuse *= kAo;
  reflectedLight.indirectSpecular *= mix(1., kAo, .8);
  vec3 kL = texture2D(uLightMap, mapUv(vWPos.xz + kWN.xz * 1.6)).rgb;
  float kF = 1. / (1. + pow(max(0., kH - 2.5) / 4.5, 2.));
  reflectedLight.indirectDiffuse += kL * uLightK * kF * (.72 + .28 * kWN.y) * BRDF_Lambert(material.diffuseContribution);
}
`;
const SNOW = /* glsl */`
{
  vec3 kN = inverseTransformDirection(nonPerturbedNormal, viewMatrix);
  vec2 kUv = mapUv(vWPos.xz);
  float kTop = texture2D(uSkyMap, kUv).r;
  float kOpen = 1. - smoothstep(.3, .8, kTop - vWPos.y);
  float kn = texture2D(uNoise, vWPos.xz * .23 + vWPos.y * .11).r * .6 + texture2D(uNoise, vWPos.xz * 1.3).g * .4;
  float kS = smoothstep(.42, .62, kN.y + (kn - .5) * .7) * kOpen;
  kS *= smoothstep(1.02 - uSnowMat * uSnow, 1.12 - uSnowMat * uSnow + .2, kn * .5 + .55);
  vec3 kC = texture2D(uSnowC, vWPos.xz * .5).rgb;
  diffuseColor.rgb = mix(diffuseColor.rgb, kC * vec3(.97, .985, 1.02), kS);
  vec3 kSn = texture2D(uSnowN, vWPos.xz * .5).xyz * 2. - 1.;
  vec3 kWs = normalize(vec3(kSn.x * .6, max(kN.y, .5), -kSn.y * .6) + kN * .6);
  normal = normalize(mix(normal, (viewMatrix * vec4(kWs, 0.)).xyz, kS));
  roughnessFactor = mix(roughnessFactor, .82, kS);
  metalnessFactor *= 1. - kS;
  totalEmissiveRadiance *= 1. - kS;
}
`;

export function applyHook(mat, shader, { snow = SNOW, pars = '', light = LIGHT } = {}) {
  for (const k in G) shader.uniforms[k] = G[k];
  shader.uniforms.uSnowMat = { value: mat.userData.snow ?? 0.9 };
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vWPos;')
    .replace('#include <project_vertex>', `#include <project_vertex>
      { vec4 kw = vec4(transformed, 1.);
      #ifdef USE_INSTANCING
        kw = instanceMatrix * kw;
      #endif
      vWPos = (modelMatrix * kw).xyz; }`);
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\n' + PARS + pars)
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + snow)
    .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n' + light);
}
THREE.MeshStandardMaterial.prototype.onBeforeCompile = function (shader) { applyHook(this, shader); };
// Glow materials: emissive level follows the time of day through userData.glow.
