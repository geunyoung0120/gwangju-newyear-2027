// Walkable surface, colliders and bounds of one scene.
export class World {
  constructor(bounds) { this.bounds = bounds; this.ground = null; this.floors = []; this.cells = new Map(); this.flags = []; }
  key(i, j) { return i * 4096 + j; }
  put(c, x0, z0, x1, z1) {
    for (let i = Math.floor(x0 / 8); i <= Math.floor(x1 / 8); i++) for (let j = Math.floor(z0 / 8); j <= Math.floor(z1 / 8); j++) {
      const k = this.key(i, j); (this.cells.get(k) ?? this.cells.set(k, []).get(k)).push(c);
    }
  }
  // y0/y1: the heights the collider blocks (a wall on a terrace, a low rail); default everything
  box(x, z, w, d, rot = 0, y0 = -99, y1 = 99) {
    const c = Math.cos(rot), s = Math.sin(rot), r = Math.hypot(w, d) / 2 + .5;
    this.put({ t: 0, x, z, hw: w / 2, hd: d / 2, c, s, y0, y1 }, x - r, z - r, x + r, z + r);
  }
  circle(x, z, r, y0 = -99, y1 = 99) { this.put({ t: 1, x, z, r, y0, y1 }, x - r - .5, z - r - .5, x + r + .5, z + r + .5); }
  wall(pts, th = .3, y0, y1) {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[i + 1], dx = bx - ax, dz = bz - az;
      this.box((ax + bx) / 2, (az + bz) / 2, Math.hypot(dx, dz), th, -Math.atan2(dz, dx), y0, y1);
    }
  }
  // raised flat (or ramped) area to walk on. to: height at the local +z end for a ramp / stair
  floor(x, z, w, d, y, { rot = 0, to = y } = {}) { this.floors.push({ x, z, hw: w / 2, hd: d / 2, c: Math.cos(rot), s: Math.sin(rot), y, to }); }
  heightAt(x, z, max = 99) {
    let h = this.ground ? this.ground(x, z) : 0;
    for (const f of this.floors) {
      const dx = x - f.x, dz = z - f.z, lx = dx * f.c - dz * f.s, lz = dx * f.s + dz * f.c;
      if (Math.abs(lx) <= f.hw && Math.abs(lz) <= f.hd) { const y = f.y + (f.to - f.y) * (lz / f.hd * .5 + .5); if (y > h && y <= max) h = y; }
    }
    return h;
  }
  collide(x, z, R, y = 0) {
    for (let it = 0; it < 2; it++) for (const c of this.cells.get(this.key(Math.floor(x / 8), Math.floor(z / 8))) ?? []) {
      if (y > c.y1 || y + 1.7 < c.y0) continue;
      const dx = x - c.x, dz = z - c.z;
      if (c.t) { const d = Math.hypot(dx, dz), m = c.r + R; if (d < m && d > 1e-4) { x = c.x + dx / d * m; z = c.z + dz / d * m; } continue; }
      let lx = dx * c.c - dz * c.s, lz = dx * c.s + dz * c.c;
      const qx = Math.max(-c.hw, Math.min(c.hw, lx)), qz = Math.max(-c.hd, Math.min(c.hd, lz)), ex = lx - qx, ez = lz - qz, d = Math.hypot(ex, ez);
      if (d >= R) continue;
      if (d > 1e-5) { lx = qx + ex / d * R; lz = qz + ez / d * R; }
      else if (c.hw - Math.abs(lx) < c.hd - Math.abs(lz)) lx = Math.sign(lx || 1) * (c.hw + R); else lz = Math.sign(lz || 1) * (c.hd + R);
      x = c.x + lx * c.c + lz * c.s; z = c.z - lx * c.s + lz * c.c;
    }
    const b = this.bounds; return [Math.max(b[0], Math.min(b[2], x)), Math.max(b[1], Math.min(b[3], z))];
  }
}
