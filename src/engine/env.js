// Sky, sun, fog and ambient light for an hour of a heavily clouded snow day.
import * as THREE from 'three';
import { G } from './hook.js';

const C = (h) => new THREE.Color(h);
// hour, zenith, horizon, glow(city / sunset), sun colour, sun power, env power, exposure, lights, fog density
const KEYS = [
  [7.0, '#3d4a5e', '#8a93a3', '#a89c98', '#b8c4dc', .15, .55, 1.5, .75, .0050],
  [8.5, '#8e99a8', '#c3c9d1', '#c9cbd0', '#e6ebf4', 1.3, .9, 1.7, .12, .0048],
  [13.0, '#7c8a9e', '#b9c2cd', '#c9ced4', '#fff0da', 3.7, .64, 1.72, .0, .0030],
  [16.0, '#8d98a9', '#c6c8cd', '#d6ccc2', '#ffe2c4', 1.6, .88, 1.75, .12, .0040],
  [17.5, '#3c4963', '#7a8297', '#b0979a', '#ffc9a8', .08, .68, 1.6, .8, .0046],
  [18.2, '#1b2438', '#3a435c', '#6e5f66', '#9fb0d8', .12, .42, 1.6, 1, .0048],
  [20.0, '#12151f', '#2a2c37', '#4c443f', '#8ea2cc', .10, .34, 1.6, 1, .0050],
  [23.0, '#0e1119', '#22242e', '#3f3935', '#8ea2cc', .10, .30, 1.6, 1, .0064],
];
const lerp = (a, b, t) => a + (b - a) * t;

const skyMat = () => new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { zen: { value: C('#fff') }, hor: { value: C('#fff') }, glow: { value: C('#fff') }, gnd: { value: C('#fff') }, uTime: G.uTime, uNoise: G.uNoise },
  vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); gl_Position.z = gl_Position.w * .99999; }',
  fragmentShader: `varying vec3 d; uniform vec3 zen,hor,glow,gnd; uniform float uTime; uniform sampler2D uNoise;
  void main(){ vec3 n = normalize(d); float y = n.y;
    vec3 c = mix(hor, zen, smoothstep(.0, .75, y));
    c = mix(c, glow, exp(-max(y,0.) * 9.) * .75);
    vec2 p = n.xz / (abs(y) + .25);
    float f = texture2D(uNoise, p * .05 + uTime * .0006).r * .55 + texture2D(uNoise, p * .13 - uTime * .0009).g * .3 + texture2D(uNoise, p * .31).b * .15;
    c *= mix(1., .80 + .42 * f, smoothstep(.02, .3, y));
    c = mix(c, gnd, smoothstep(.0, -.06, y));
    gl_FragColor = vec4(c, 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`,
});

export class Env {
  constructor(renderer, scene) {
    this.r = renderer; this.scene = scene;
    this.pm = new THREE.PMREMGenerator(renderer);
    this.mat = skyMat();
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 20), this.mat);
    this.dome.frustumCulled = false; this.dome.userData.noSky = true; this.dome.renderOrder = -10;
    this.envScene = new THREE.Scene();
    this.envScene.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 20), this.mat));
    this.sun = new THREE.DirectionalLight('#fff', 1);
    this.sun.shadow.bias = -.0006; this.sun.shadow.normalBias = .06; this.sun.shadow.radius = 5;
    this.scene.fog = new THREE.FogExp2('#ccc', .005);
    this.fogScale = 1; this.hour = -1; this.lastEnv = -99; this.dirty = false;
    this.lights = 0; this.exposure = 1;
  }
  attach() { this.scene.add(this.dome, this.sun, this.sun.target); }
  shadow(size) {
    const s = this.sun.shadow; this.sun.castShadow = size > 0;
    if (!size) return;
    if (s.mapSize.x !== size) { s.mapSize.set(size, size); s.map?.dispose(); s.map = null; }
    const R = 42; Object.assign(s.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 220 }); s.camera.updateProjectionMatrix();
  }
  set(hour) {
    hour = Math.min(23, Math.max(7, hour)); if (hour === this.hour) return; this.hour = hour;
    let i = 0; while (i < KEYS.length - 2 && hour > KEYS[i + 1][0]) i++;
    const a = KEYS[i], b = KEYS[i + 1], t = Math.min(1, Math.max(0, (hour - a[0]) / (b[0] - a[0])));
    const u = this.mat.uniforms, mix = (k) => C(a[k]).lerp(C(b[k]), t), n = (k) => lerp(a[k], b[k], t);
    u.zen.value = mix(1); u.hor.value = mix(2); u.glow.value = mix(3);
    u.gnd.value = mix(2).multiplyScalar(.62);
    this.sun.color = mix(4); this.sun.intensity = n(5);
    this.scene.environmentIntensity = n(6); this.exposure = n(7); this.lights = n(8);
    this.scene.fog.color = mix(2).lerp(mix(3), .55); this.baseFog = n(9);
    const ang = ((Math.min(hour, 17.2) - 12.6) / 5) * 1.25;           // east to west, low winter sun in the south
    const night = hour > 17.9;
    this.dir = new THREE.Vector3(night ? .35 : -Math.sin(ang) * .8, night ? .9 : .62 * Math.cos(ang) + .12, .55).normalize();
    G.uLightK.value = this.lights;
    this.dirty = true;
  }
  update(cam, now) {
    this.dome.position.copy(cam.position);
    this.scene.fog.density = this.baseFog * this.fogScale;
    if (this.dirty && now - this.lastEnv > .12) {
      const old = this.rt; this.rt = this.pm.fromScene(this.envScene, 0, .1, 100);
      this.scene.environment = this.rt.texture; old?.dispose(); this.dirty = false; this.lastEnv = now;
    }
    // keep the shadow box on a texel grid in front of the camera, so edges do not crawl
    const f = new THREE.Vector3(); cam.getWorldDirection(f); f.y = 0; f.normalize();
    const p = cam.position.clone().addScaledVector(f, 24), g = 1.2;
    p.set(Math.round(p.x / g) * g, 0, Math.round(p.z / g) * g);
    this.sun.target.position.copy(p); this.sun.position.copy(p).addScaledVector(this.dir, 110);
  }
}
