// Dense Korean high-street frontage, shared by the city scenes.
export const PAL = [['#bdb8ab', '#17181b'], ['#15171b', '#efe6d4'], ['#c2bcae', '#a31a14'], ['#a51d17', '#f6e7d8'], ['#173764', '#e6ebf2'], ['#d19d1c', '#1a1714'], ['#0d4f3a', '#eaf0e4'], ['#1a1b1f', '#ff8d5c'], ['#3b251b', '#ffd9a0'], ['#b73d6b', '#fbe9ef'], ['#17191d', '#8fd0ff'], ['#191a1e', '#ffc766']];
const SKIN = [['paint', '#e9e9e6'], ['paint', '#2a2d32'], ['tilefac', '#d2cdc3'], ['plaster', '#dcd8cf'], ['paint', '#c9ccce'], ['brick', '#a88c76'], ['tilefac', '#9ba1a5'], ['redbrick', '#f4ece6'], ['paint', '#5f6a72'], ['concrete', '#c2beb6']];
const lum = (h) => parseInt(h.slice(1, 3), 16) + parseInt(h.slice(3, 5), 16) + parseInt(h.slice(5, 7), 16);
/* One shop building, front on local +z.
   o: floors, style 0 cladding with big letters | 1 windows + boards | 2 glass showroom | 3 older masonry; names() gives the next name; r() random */
export function shop(k, [x, z, rot, w, d], o) {
  const { floors = 3, style = 1, names, r, skin = r() * SKIN.length | 0, blades = 2, kinds = ['clothes', 'clothes', 'phone', 'cafe', 'mart', 'food'], sides = false, gh = 3.9, fh = 3.3 } = o, [wall, color] = SKIN[skin], H = gh + fh * (floors - 1), hw = w / 2, hd = d / 2, pal = () => PAL[r() * PAL.length | 0];
  k.at(x, z, rot, () => {
    k.block(0, 0, w, d); k.box(w, gh, d - 1, wall, { pos: [0, 0, -.5], color }); k.box(w, gh - 3.3, 1, wall, { pos: [0, 3.3, hd - .5], color }); k.box(w, H - gh, d, wall, { pos: [0, gh, 0], color });
    k.box(w + .12, .62, .24, wall, { pos: [0, H, hd - .1], color }); k.box(w + .24, .07, .4, 'steel', { pos: [0, H + .62, hd - .1], color: '#8b8f93' }); for (const s of [-1, 1]) k.box(.2, .62, d, wall, { pos: [s * (hw - .08), H, 0], color, shadow: false });
    // street level
    const n = Math.max(1, Math.round(w / 6.2)), W = w / n; for (let i = 0; i < n; i++) { const X = -hw + W * (i + .5), kind = kinds[r() * kinds.length | 0], [bg, fg] = pal(), shut = r() < (o.shut ?? .06); k.shopfront({ x: X, z: hd, w: W, h: 3.3, kind: shut ? 'shut' : kind, signH: .55, frame: r() < .5 ? '#1f2124' : '#a8abae', awning: !shut && r() < .22 ? ['#7c2f2a', '#26384f', '#2f4a3c', '#d8d2c4'][r() * 4 | 0] : undefined }); k.sign(names(), { x: X, y: 2.85, z: hd + .12, w: Math.min(W - .2, 5.4), h: .82, bg, fg, style: r() < .55 ? 'letters' : 'box', depth: .2 }); }
    // upper floors
    const win = (X, y, ww, hh, lit, bars = 1) => k.window_(X, y, hd + .11, ww, hh, { lit, bars, frame: skin % 2 ? '#2c2f33' : '#7b8085' });
    if (style === 0 && floors > 1) {
      const c = lum(color) > 330 ? color : '#e4e4e0', P = o.panel ?? c; k.box(w + .06, H - gh - .1, .2, 'paint', { pos: [0, gh, hd + .06], color: P }); for (let y = gh + 1.1; y < H - .3; y += 1.1) k.box(w + .1, .03, .27, 'paint', { pos: [0, y, hd + .062], color: '#7e8286', shadow: false }); for (let X = -hw + 1.5; X < hw - .5; X += 1.5) k.box(.03, H - gh - .1, .27, 'paint', { pos: [X, gh, hd + .062], color: '#8b8f93', shadow: false });
      const dark = lum(P) < 380; k.sign(names(), { y: gh + Math.min(1.5, (H - gh) * .34), z: hd + .2, w: w * .78, h: Math.min(1.5, w * .22), bg: P, fg: dark ? '#fff' : ['#16181b', '#b8231c', '#1c4f92'][r() * 3 | 0], style: 'letters', depth: .06 });
      for (let f = 2; f < floors; f++) for (let i = 0, m = Math.max(1, w / 2.6 | 0); i < m; i++) k.window_((i - (m - 1) / 2) * w / m, gh + fh * (f - 1) + .9, hd + .26, 1.5, 1.5, { lit: r() < .4, bars: 0, frame: '#55595d' });
    } else if (style === 2 && floors > 1) {
      k.at(0, 0, 0, () => k.shopfront({ z: hd + .1, w: w - .3, h: fh, signH: .1, kind: kinds[r() * kinds.length | 0], frame: '#24272b' }), gh); k.sign(names(), { x: w * .1, y: gh + .1, z: hd + .22, w: w * .5, h: .62, bg: '#15171b', fg: '#fff', style: 'letters' });
      for (let f = 2; f < floors; f++) { const m = Math.max(1, Math.round(w / 1.6)); for (let i = 0; i < m; i++) win(-hw + w * (i + .5) / m, gh + fh * (f - 1) + .25, w / m - .06, fh - .5, r() < .45, 0); }
    } else for (let f = 1; f < floors; f++) {
      const y = gh + fh * (f - 1), m = Math.max(1, Math.round(w / (style === 3 ? 2.3 : 1.9))), on = r() < .55; for (let i = 0; i < m; i++) win(-hw + w * (i + .5) / m, y + 1.05, w / m - (style === 3 ? .8 : .28), 1.5, on ? r() < .85 : r() < .12); k.box(w + .1, .12, .14, 'concrete', { pos: [0, y, hd + .04], color: '#aaa69e', shadow: false });
      if (r() < .8) { const [bg, fg] = pal(); k.sign(names(), { x: (r() - .5) * w * .12, y: y + .22, z: hd + .16, w: w * (.62 + r() * .26), h: .66, bg, fg, style: r() < .3 ? 'letters' : 'box' }); }
      if (style === 3) { k.box(.82, .62, .34, 'paint', { pos: [hw - .7, y + .35, hd + .3], color: '#d3d5d4' }); k.box(.9, .05, .42, 'steel', { pos: [hw - .7, y + .28, hd + .3], color: '#888' }); }
    }
    if (style === 3) for (const X of [-hw + .2, hw * .4]) k.cyl(.05, .05, H, 'paint', { pos: [X, 0, hd + .08], color: '#8f9396', seg: 6, shadow: false });
    // projecting vertical signs, stacked at one edge
    const side = o.side ?? (r() < .5 ? -1 : 1); let y = gh + .1; for (let i = 0; i < blades && y < H - 1; i++) { const t = names(), hh = Math.min(H + .8 - y, .56 * [...t].length + .5), [bg, fg] = pal(), bw = .74 + r() * .2; k.sign(t, { x: side * (hw - .18), y, z: hd + .3 + bw / 2, w: bw, h: hh, rot: Math.PI / 2, double: true, vertical: true, bg, fg, depth: .2 }); for (const a of [.25, hh - .25]) k.box(.05, .05, .34, 'steel', { pos: [side * (hw - .18), y + a, hd + .14], shadow: false }); y += hh + .12; }
    if (sides || o.back) for (const s of [-1, 1]) for (let f = 1; f < floors; f++) for (let a = -hd + 1.6; a < hd - 1; a += 3.2) if (r() < .75) k.window_(s * (hw + .11), gh + fh * (f - 1) + 1, a, 1.4, 1.4, { lit: r() < .4, ry: s * Math.PI / 2, far: !sides });
    if (o.roof !== false) { k.box(Math.min(2.6, w * .5), 2.2, 2.6, wall, { pos: [-w * .15, H, -d * .15], color }); if (r() < .6) k.cyl(.7, .7, 1.2, 'paint', { pos: [w * .22, H + .2, -d * .25], color: '#d4bf5a' }); }
  });
  return H;
}
// clothes rail outside a shop
export function rail(k, x, z, rot, r, n = 16) { k.at(x, z, rot, () => { for (const s of [-.75, .75]) { k.cyl(.018, .018, 1.35, 'steel', { pos: [s, 0, 0], seg: 6 }); k.box(.03, .03, .5, 'steel', { pos: [s, .03, 0] }); } k.box(1.5, .03, .03, 'steel', { pos: [0, 1.34, 0] }); const C = ['#26282d', '#b9a78f', '#7b2f33', '#3f4e66', '#e6e1d6', '#55604e', '#8b8d90'], S = new k.THREE.Shape(); [[-.04, 0], [-.24, -.1], [-.27, -.62], [-.2, -.63], [-.19, -.3], [-.19, -.78], [.19, -.78], [.19, -.3], [.2, -.63], [.27, -.62], [.24, -.1], [.04, 0]].forEach((p, i) => i ? S.lineTo(...p) : S.moveTo(...p)); const G = new k.THREE.ExtrudeGeometry(S, { depth: .035, bevelEnabled: false }).rotateY(Math.PI / 2); for (let i = 0; i < n; i++) k.add(G, 'fabric!', { pos: [-.68 + i * 1.34 / (n - 1), 1.3, 0], rot: (r() - .5) * .3, scale: [1, .82 + r() * .4, .85 + r() * .2], color: C[r() * 7 | 0], shadow: i % 3 === 0 }); k.box(1.5, .03, .4, 'wood', { pos: [0, .12, 0], color: '#8a7a68' }); k.block(0, 0, 1.6, .5); }); }
// A-frame board and standing x-banner
export function board(k, x, z, rot, text, sub, bg = '#1d1f22', fg = '#f3e7cf') { k.at(x, z, rot, () => { for (const s of [-1, 1]) k.at(0, s * .2, s > 0 ? 0 : Math.PI, () => { k.add(k.boxGeo(.62, .95, .03), 'wood', { pos: [0, .02, 0], rot: [-.19, 0, 0], color: '#4a3526' }); }); for (const a of [0, Math.PI]) k.at(0, 0, a, () => k.sign(text, { y: .16, z: .222, w: .54, h: .7, bg, fg, sub, style: 'paint', depth: .02 })); k.blockCircle(0, 0, .35); }); }
export function xbanner(k, x, z, rot, text, bg, fg) { k.at(x, z, rot, () => { k.sign(text, { y: .2, w: .6, h: 1.6, bg, fg, style: 'banner', vertical: true }); k.box(.5, .1, .4, 'rubber', {}); k.cyl(.015, .015, 1.8, 'steel', { pos: [0, 0, -.04], seg: 5 }); k.blockCircle(0, 0, .3); }); }
// sagging overhead cables
export function cables(k, a, b, n = 4, sag = .5) { for (let i = 0; i < n; i++) { const t = (i - n / 2) * .12, P = []; for (let j = 0; j <= 6; j++) { const u = j / 6; P.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - sag * (1 + i * .25) * 4 * u * (1 - u) + t, a[2] + (b[2] - a[2]) * u + t * .5]); } k.tube(P, .013, 'rubber', { seg: 3, n: 8, shadow: false }); } }
export function pole(k, x, z, h = 9) { k.cyl(.17, .11, h, 'concrete', { pos: [x, 0, z], color: '#aaa79f', seg: 10 }); for (const y of [h - .5, h - 1.3]) k.box(1.5, .09, .09, 'steel', { pos: [x, y, z], color: '#8b8f93' }); k.cyl(.24, .24, .7, 'paint', { pos: [x + .38, h - 2.4, z], color: '#9a9ea0' }); k.box(.34, .5, .2, 'paint', { pos: [x, 2.6, z + .2], color: '#c5c7c6' }); k.blockCircle(x, z, .22); }
