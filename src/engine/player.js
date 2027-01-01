// First-person walker: keyboard, mouse drag / pointer lock, touch stick, guided walk.
import * as THREE from 'three';
const EYE = 1.7, R = .34;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export class Player {
  constructor(cam, el, hooks) {
    this.cam = cam; this.el = el; this.hooks = hooks;
    this.pos = new THREE.Vector3(); this.yaw = 0; this.pitch = 0; this.vel = new THREE.Vector2();
    this.edge = 0; this.keys = new Set(); this.stick = { x: 0, y: 0 }; this.bob = 0; this.moved = 0; this.tour = null; this.off = [];
    const on = (t, e, f, o) => { t.addEventListener(e, f, o); this.off.push(() => t.removeEventListener(e, f, o)); };
    const MOVE = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
    on(window, 'keydown', (e) => {
      if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName) && !e.code.startsWith('Key')) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      this.keys.add(e.code); if (MOVE.includes(e.code)) { this.stopTour(); e.preventDefault(); }
    });
    on(window, 'keyup', (e) => this.keys.delete(e.code));
    on(window, 'blur', () => this.keys.clear());
    let drag = null;
    on(el, 'pointerdown', (e) => {
      if (e.pointerType === 'mouse') { if (this.tour) this.stopTour(); else if (e.button === 0 && document.pointerLockElement !== el) el.requestPointerLock?.()?.catch?.(() => {}); return; }
      if (drag) return;
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; el.setPointerCapture?.(e.pointerId);
    });
    on(el, 'pointermove', (e) => {
      if (e.pointerType === 'mouse') {                          // free look: no button needed; the outer edge keeps turning
        if (this.tour || document.body.classList.contains('free')) { this.edge = 0; return; } const lock = document.pointerLockElement === el, u = e.clientX / el.clientWidth * 2 - 1, a = Math.abs(u);
        this.edge = lock || a < .8 ? 0 : Math.sign(u) * (a - .8) / .2;
        return this.look(e.movementX, e.movementY, lock ? .0021 : .0032);
      }
      if (!drag || e.pointerId !== drag.id) return;
      this.look(drag.x - e.clientX, drag.y - e.clientY, e.pointerType === 'touch' ? .0052 : .0034);
      drag.x = e.clientX; drag.y = e.clientY;
    });
    on(el, 'pointerleave', () => { this.edge = 0; }); on(window, 'blur', () => { this.edge = 0; });
    for (const n of ['pointerup', 'pointercancel']) on(el, n, (e) => { if (drag?.id === e.pointerId) drag = null; });
  }
  look(dx, dy, k) {
    if (Math.abs(dx) + Math.abs(dy) > 1) this.stopTour();
    this.yaw = wrap(this.yaw - dx * k); this.pitch = Math.max(-1.3, Math.min(1.3, this.pitch - dy * k));
  }
  place(world, x, z, look) {
    this.world = world; this.pos.set(x, world.heightAt(x, z, 99), z); this.vel.set(0, 0);
    if (look) { this.yaw = Math.atan2(-(look[0] - x), -(look[1] - z)); this.pitch = look[2] ?? 0; }
    this.apply(0);
  }
  // pts: [x, z, lookX, lookZ, lookY?]; the whole walk takes `seconds`
  startTour(pts, seconds = 36) {
    if (!pts?.length) return;
    const v = pts.map((p) => new THREE.Vector3(p[0], 0, p[1]));
    const c = new THREE.CatmullRomCurve3(v, false, 'centripetal'), L = c.getLengths(400), total = L[400];
    const at = pts.map((_, i) => L[Math.round(i / (pts.length - 1) * 400)] / (total || 1));
    this.tour = { c, at, pts, t: 0, seconds, y: this.yaw, p: this.pitch };
    this.hooks.tour?.(true);
  }
  stopTour() { if (this.tour) { this.tour = null; this.hooks.tour?.(false); } }
  tourStep(dt) {
    const T = this.tour; T.t = Math.min(1, T.t + dt / T.seconds);
    const s = T.t, e = s < .06 ? s * s / .12 : s > .94 ? .94 - (1 - s) * (1 - s) / .12 : s - .03; // ease both ends
    const u = Math.min(1, Math.max(0, e / .94));
    const p = T.c.getPointAt(u); let i = 0; while (i < T.at.length - 2 && u > T.at[i + 1]) i++;
    let k = (u - T.at[i]) / Math.max(1e-5, T.at[i + 1] - T.at[i]); k = k * k * (3 - 2 * k);
    const A = T.pts[i], B = T.pts[i + 1] ?? A, lx = A[2] + (B[2] - A[2]) * k, lz = A[3] + (B[3] - A[3]) * k, ly = (A[4] ?? 2) + ((B[4] ?? 2) - (A[4] ?? 2)) * k;
    const y = this.world.heightAt(p.x, p.z, this.pos.y + 1);
    const moved = Math.hypot(p.x - this.pos.x, p.z - this.pos.z);
    this.pos.x = p.x; this.pos.z = p.z; this.pos.y += (y - this.pos.y) * Math.min(1, dt * 9);
    const dx = lx - p.x, dz = lz - p.z, d = Math.hypot(dx, dz);
    if (d > .8) {
      const q = Math.min(1, dt * 2.2);
      this.yaw = wrap(this.yaw + wrap(Math.atan2(-dx, -dz) - this.yaw) * q);
      this.pitch += (Math.atan2(ly - EYE - this.pos.y + y, d) - this.pitch) * q;
    }
    this.stepped(moved); if (T.t >= 1) this.stopTour();
  }
  stepped(m) { this.moved += m; this.bob += m * 4.3; this.lastStep = (this.lastStep ?? 0) + m; if (this.lastStep > .72) { this.lastStep = 0; this.side = !this.side; this.hooks.step?.(this, this.side); } }
  update(dt) {
    if (!this.world) return;
    if (this.tour) { this.tourStep(dt); return this.apply(dt); }
    if (this.edge) this.yaw = wrap(this.yaw - this.edge * 1.5 * dt);
    const k = this.keys, h = (...c) => c.some((x) => k.has(x)) ? 1 : 0;
    let fx = h('KeyD', 'ArrowRight') - h('KeyA', 'ArrowLeft') + this.stick.x, fz = h('KeyS', 'ArrowDown') - h('KeyW', 'ArrowUp') + this.stick.y;
    const l = Math.hypot(fx, fz); if (l > 1) { fx /= l; fz /= l; }
    const sp = h('ShiftLeft', 'ShiftRight') ? 5.2 : 2.5, s = Math.sin(this.yaw), c = Math.cos(this.yaw);
    const a = 1 - Math.exp(-dt * 9);
    this.vel.x += ((fx * c + fz * s) * sp - this.vel.x) * a; this.vel.y += ((-fx * s + fz * c) * sp - this.vel.y) * a;
    if (this.vel.length() < .01) { this.vel.set(0, 0); } else {
      const n = Math.ceil(this.vel.length() * dt / .2) || 1, ox = this.pos.x, oz = this.pos.z;
      for (let i = 0; i < n; i++) {
        const q = this.world.collide(this.pos.x + this.vel.x * dt / n, this.pos.z + this.vel.y * dt / n, R, this.pos.y);
        const hy = this.world.heightAt(q[0], q[1], this.pos.y + .55);
        if (hy - this.pos.y < .56) { this.pos.x = q[0]; this.pos.z = q[1]; }
      }
      this.stepped(Math.hypot(this.pos.x - ox, this.pos.z - oz));
    }
    const y = this.world.heightAt(this.pos.x, this.pos.z, this.pos.y + .55);
    this.pos.y += (y - this.pos.y) * Math.min(1, dt * 11); this.apply(dt);
  }
  apply() {
    this.cam.position.set(this.pos.x, this.pos.y + EYE + Math.sin(this.bob * 2) * .014, this.pos.z);
    this.cam.rotation.set(this.pitch, this.yaw, Math.sin(this.bob) * .0016, 'YXZ');
  }
  dispose() { this.off.forEach((f) => f()); }
}
