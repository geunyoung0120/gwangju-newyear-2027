// One-time top-down bakes: roof heights, sky visibility (large-scale AO) and the lamp light map.
import * as THREE from 'three';
import { G } from './hook.js';
const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy,0.,1.); }';
const quad = (fs, uniforms) => { const s = new THREE.Scene(); s.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms, depthTest: false, toneMapped: false }))); return s; };
const target = (w, h) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: true });

export function bake(renderer, scene, area, lights, size = 1024) {
  const [x0, z0, x1, z1] = area, w = x1 - x0, d = z1 - z0;
  G.uBounds.value.set(x0, z0, 1 / w, 1 / d);
  // 1. heights, looking down. uv.y must grow with z, so the camera's up vector is +z (this mirrors, hence DoubleSide).
  const cam = new THREE.OrthographicCamera(-w / 2, w / 2, d / 2, -d / 2, 1, 600);
  cam.position.set((x0 + x1) / 2, 400, (z0 + z1) / 2); cam.up.set(0, 0, 1); cam.lookAt((x0 + x1) / 2, 0, (z0 + z1) / 2); cam.updateMatrixWorld();
  const hm = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, toneMapped: false,
    vertexShader: `varying float y; void main(){ vec4 p = vec4(position,1.);
      #ifdef USE_INSTANCING
        p = instanceMatrix * p;
      #endif
      p = modelMatrix * p; y = p.y; gl_Position = projectionMatrix * viewMatrix * p; }`,
    fragmentShader: 'varying float y; void main(){ gl_FragColor = vec4(y,0.,0.,1.); }',
  });
  const hidden = []; scene.traverse((o) => { if (o.visible && (o.userData.noSky || o.isPoints || o.isSprite || o.isLine || (o.material && !Array.isArray(o.material) && o.material.transparent))) { hidden.push(o); o.visible = false; } });
  const bg = scene.background, fog = scene.fog, en = scene.environment; scene.background = null; scene.fog = null; scene.environment = null; scene.overrideMaterial = hm;
  const H = target(size, size), cc = new THREE.Color(); renderer.getClearColor(cc); const ca = renderer.getClearAlpha(), ss = renderer.shadowMap.enabled;
  renderer.shadowMap.enabled = false; renderer.setClearColor(0, 1); renderer.setRenderTarget(H); renderer.clear(); renderer.render(scene, cam);
  scene.overrideMaterial = null; scene.background = bg; scene.fog = fog; scene.environment = en; hidden.forEach((o) => { o.visible = true; }); hm.dispose();
  // The camera mirrors x; the shaders below read with a flipped x and write the final layout.
  const mir = `vec2 M(vec2 u){ return vec2(1.-u.x, u.y); }`;
  const oc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const S = target(size, size), m = Math.max(w, d);
  const s2 = quad(`uniform sampler2D t; uniform vec2 sz; varying vec2 vUv; ${mir}
    void main(){ float top = texture2D(t, M(vUv)).r; float vis = 0.; float g = min(top, 0.4);
      float lo = top; for(int i=0;i<8;i++){ float a = float(i)*.7854; lo = min(lo, texture2D(t, M(vUv + vec2(cos(a),sin(a))*1.5/sz)).r); } g = min(top, lo + .4);
      for(int i=0;i<20;i++){ float a = (float(i)+.5)*.31416; vec2 q = vec2(cos(a),sin(a)); float hz = 0.;
        float r = .6; for(int j=0;j<10;j++){ float h = texture2D(t, M(vUv + q*r/sz)).r - g - .2; hz = max(hz, h / sqrt(h*h + r*r)); r *= 1.55; }
        vis += 1. - hz*hz*.5 - hz*.5; }
      gl_FragColor = vec4(top, clamp(vis/20., .12, 1.), 0., 1.); }`, { t: { value: H.texture }, sz: { value: new THREE.Vector2(w, d) } });
  renderer.setRenderTarget(S); renderer.render(s2, oc);
  // 2. lights, added up on a 384 px grid per batch of 48
  let L = null;
  const per = 48, n = Math.ceil(lights.length / per);
  if (n) {
    L = target(512, 512); renderer.setRenderTarget(L); renderer.setClearColor(0, 1); renderer.clear();
    const P = Array.from({ length: per }, () => new THREE.Vector4(0, 1, 0, 1)), Cc = Array.from({ length: per }, () => new THREE.Vector3());
    const sl = quad(`uniform vec4 P[${per}]; uniform vec3 C[${per}]; uniform vec4 B; varying vec2 vUv;
      void main(){ vec2 p = B.xy + vUv * B.zw; vec3 c = vec3(0.);
        for(int i=0;i<${per};i++){ vec2 q = P[i].xz - p; float h = max(P[i].y, .8), r2 = dot(q,q) + h*h; float f = 1. - smoothstep(P[i].w*.5, P[i].w, sqrt(r2)); c += C[i] * f * h / (r2 * sqrt(r2)) * (h*.35 + 1.); }
        gl_FragColor = vec4(c, 1.); }`, { P: { value: P }, C: { value: Cc }, B: { value: new THREE.Vector4(x0, z0, w, d) } });
    sl.children[0].material.blending = THREE.AdditiveBlending; sl.children[0].material.transparent = true;
    const ac = renderer.autoClear; renderer.autoClear = false;
    for (let k = 0; k < n; k++) {
      for (let i = 0; i < per; i++) { const l = lights[k * per + i]; if (l) { P[i].set(l.x, l.y, l.z, l.range); Cc[i].set(l.c.r, l.c.g, l.c.b).multiplyScalar(l.power * .13); } else Cc[i].set(0, 0, 0); }
      renderer.render(sl, oc);
    }
    renderer.autoClear = ac; sl.children[0].material.dispose(); sl.children[0].geometry.dispose();
  }
  renderer.setRenderTarget(null); renderer.setClearColor(cc, ca); renderer.shadowMap.enabled = ss;
  G.uSkyMap.value = S.texture; if (L) G.uLightMap.value = L.texture;
  H.dispose(); s2.children[0].material.dispose(); s2.children[0].geometry.dispose();
  return () => { S.dispose(); L?.dispose(); };
}
