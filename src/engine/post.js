import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';

const Final = {
  uniforms: { tDiffuse: { value: null }, toneMappingExposure: { value: 1 }, uT: { value: 0 }, uNight: { value: 0 } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uT, uNight; varying vec2 vUv;
  #include <tonemapping_pars_fragment>
  void main(){
    vec3 c = texture2D(tDiffuse, vUv).rgb;
    c = AgXToneMapping(c);
    c = sRGBTransferOETF(vec4(c, 1.)).rgb;
    float l = dot(c, vec3(.3, .59, .11));
    c = mix(vec3(l), c, 1.28);                       // AgX is flat; give back some colour and contrast
    c = mix(c, c * c * (3. - 2. * c), .55);
    vec2 v = vUv - .5; c *= 1. - dot(v, v) * .38;
    c += (fract(sin(dot(gl_FragCoord.xy + uT, vec2(12.9898, 78.233))) * 43758.5453) - .5) * .014;
    gl_FragColor = vec4(c, 1.);
  }`,
};

export class Post {
  constructor(r, scene, cam) {
    this.r = r;
    this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 });
    this.c = new EffectComposer(r, this.rt);
    this.pass = new RenderPass(scene, cam);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(4, 4), .3, .55, .9);
    const ss = this.bloom.setSize.bind(this.bloom); this.bloom.setSize = (w, h) => ss(w / 2, h / 2);
    this.final = new ShaderPass(Final); this.final.material.toneMapped = false;
    this.c.addPass(this.pass); this.c.addPass(this.bloom); this.c.addPass(this.final);
  }
  camera(s, c) { this.pass.scene = s; this.pass.camera = c; }
  setSize(w, h, pr) { this.c.setPixelRatio(pr); this.c.setSize(w, h); }
  render(dt, exposure, lights) {
    this.final.uniforms.toneMappingExposure.value = exposure;
    this.final.uniforms.uT.value = (this.final.uniforms.uT.value + 1.7) % 97;
    this.bloom.strength = .05 + .30 * lights; this.bloom.threshold = 1.1;
    this.c.render(dt);
  }
}
