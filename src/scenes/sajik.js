// 사직공원과 전망타워. Origin is the tower core, x east, z south, metres.
// Paths follow OpenStreetMap; the altar (80 m north-east in reality) is moved about 30 m closer.
import { quiet, tower, city, altar, star, ballPole, stick, RS, TH0, TURN, DY } from './sajik/parts.js';
const PATH = [[52, 47], [39, 33], [30, 20], [24, 8], [20, -3], [14, -14], [2, -22.5], [-9, -32], [-22, -46], [-36, -60]], ENTRY = [[24, 8], [15, 5.6], [6, 3.6], [0, 3.4]], DAN = [[14, -14], [21, -24], [26, -34]], ROAD = [[52, 47], [50, 30], [43, 10], [45, -3], [56, -14], [70, -20]];
const sm = (t) => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); };
const hill = (x, z) => -24 * Math.pow(Math.min(1, Math.max(0, (Math.hypot(x * .98 - 2, z * .95 + 4) - 66) / 62)), 1.25) - 2.4 * sm((Math.hypot(x + 24, z + 46) - 2) / -16 + 1) * .0 + .5 * Math.sin(x * .11) * Math.sin(z * .13) * sm((Math.hypot(x, z + 4) - 20) / 20) * sm((Math.hypot(x - 32, z + 45) - 15) / 8);
// guided walk: in from the path, up the spiral, round to the windows
const climb = []; for (let i = 0; i <= 18; i++) { const t = i / 18, a = TH0 + TURN * t, b = a + .95, y = DY * t; climb.push([Math.cos(a) * RS, Math.sin(a) * RS, Math.cos(b) * (4.6 + t * 4), Math.sin(b) * (4.6 + t * 4), i < 3 ? 2.6 : 1.5]); }
export default {
  meta: {
    id: 'sajik', name: '사직공원', vibe: '한산', lat: 35.14166, lng: 126.91137,
    bounds: [-44, -66, 58, 48], area: [-118, -118, 118, 118], spawn: { x: 27, z: 15, look: [-2, -2, .17] }, fog: .26,
    crowd: { day: 12, dusk: 16, night: 18, max: 100, basis: '추정입니다. 오늘 센 자료는 없습니다. 눈 온 공휴일의 언덕 공원이라 한산하게 잡았고, 야경을 보러 오는 사람이 있어 밤을 조금 더 많게 했습니다.' },
    open: { short: '타워 오늘 확인 필요', status: '공원은 늘 열려 있습니다. 전망타워는 연중무휴 09:00~22:00, 무료로 안내돼 있습니다. 마지막 입장은 안내마다 21:40과 21:50으로 다르니 21:40까지 가면 안전합니다. 폭설이 온 2027년 1월 1일에도 여는지는 확인 필요입니다(062-613-6475).' },
    decorations: '새해나 성탄 장식은 찾지 못해 넣지 않았습니다. 늘 있는 사직 빛의 숲 조명을 담았습니다. 겨울에는 18:30~22:30에 켜고 전망타워 조명은 21:40까지라고 안내돼 있습니다. 별과 막대 조명의 위치와 개수, 멀리 보이는 시내 건물은 실제와 다릅니다.',
    tip: '해 지기 30분 전에 올라가서 노을부터 야경까지 다 보고 내려오자. 엘리베이터도 있는데 나선 계단이 은근 재밌어. 언덕길이 얼면 진짜 미끄러우니까 운동화 말고 바닥 좋은 신발 신고 와.',
    spots: [
      { x: -4, z: -2, r: 10, title: '전망타워', text: '나선 계단을 따라 꼭대기까지 걸어 올라갈 수 있습니다. 실제로는 엘리베이터도 있습니다.' },
      { x: 33, z: -45, r: 12, title: '사직단', text: '땅과 곡식의 신에게 제사를 지내던 곳입니다. 1994년에 사직제가 다시 시작됐습니다.' },
      { x: -18, z: -44, r: 13, title: '사직 빛의 숲', text: '겨울에는 저녁 6시 30분부터 별 모양 조명이 켜집니다.' },
    ],
    tour: [[6, 3.6, 0, 1, 5], ...climb.slice(1), [-2.5, -2.4, -4, -20, 1.5], [0, -3.4, 12, -24, 1.5], [2.6, -2.2, 30, -18, 1.5], [3.6, -.6, 50, -6, 1.6], [6.6, -.9, 60, 1, 2.4]], tourSeconds: 40,
    sources: [
      { label: '사직공원 전망타워 (한국관광공사 정보)', url: 'https://www.ktriptips.com/kor/tourspot/2752383' },
      { label: '사직공원 이용 시간 (한국관광공사 정보)', url: 'https://www.ktriptips.com/kor/tourspot/126325' },
      { label: '사직 빛의 숲 점등 시간 (한국관광공사 정보)', url: 'https://www.ktriptips.com/kor/tourspot/3097770' },
      { label: '길과 건물 위치 (OpenStreetMap)', url: 'https://www.openstreetmap.org/#map=18/35.14166/126.91137' },
    ],
  },
  build(k) {
    k.world.standMax = 99; const r = k.rng(415), g = k.ground({ base: 'soil', soil: '#8d7c64', snow: .92, height: hill, res: 2.6 });
    g.zone('asphalt', { path: ROAD, width: 5.5 }).snow({ path: ROAD, width: 5 }, .66, .7).tread({ path: ROAD, width: 3.4 }, .8, { wet: .4 }); for (const [p, w] of [[PATH, 4], [ENTRY, 3.4], [DAN, 3]]) g.zone('paver', { path: p, width: w }).snow({ path: p, width: w - .3 }, .58, .6).tread({ path: p, width: w * .66 }, .86, { wet: .35 }); { const c = Math.cos(.12) * 8.4, q = Math.sin(.12) * 8.4, sq = { path: [[33 - c, -45 + q], [33 + c, -45 - q]], width: 16.8 }; g.zone('granite', sq).snow(sq, .8, .6); } g.zone('paver', { circle: [0, 0, 7] }).snow({ circle: [0, 0, 6.6] }, .35, .6); g.zone('paver', { circle: [9, 9, 7] }).snow({ circle: [9, 9, 6.6] }, .6, .6).tread({ circle: [8, 7, 4] }, .7, { blur: 1.6, wet: .3 }); g.tread({ circle: [-16, -43, 5] }, .6, { blur: 2, wet: .2 }).tread({ circle: [33, -45, 7] }, .6, { blur: 2, wet: .1 });
    tower(k); altar(k, 33, -45, .12); city(k, { base: -32, hill });
    // light forest
    const T = ['#9a5cff', '#ff4fc8', '#3fd0ff', '#52e05a', '#ff5a3c', '#eaf2ff'], off = (x, z) => PATH.every((p, i) => { if (!i) return true; const a = PATH[i - 1], dx = p[0] - a[0], dz = p[1] - a[1], t = Math.min(1, Math.max(0, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) > 3.1; });
    for (const [x, z, s, a, c] of [[-10, -40, 1.5, .2, '#ff7ad2'], [-16.5, -47.5, 1.8, .7, '#b48cff'], [-4, -36.5, 1.2, 1.1, '#9fe0ff'], [-24, -55, 1.6, .4, '#ff7ad2'], [-22, -38, 1.5, .9, '#b48cff'], [-29, -46, 1.7, .1, '#9fe0ff'], [-15, -32.5, 1.2, .5, '#ff7ad2'], [-7, -46, 1.3, .3, '#b48cff']]) { star(k, x, z, s, a, hill, c); k.blockCircle(x, z, s * .7); }
    let n = 0; for (let i = 0; i < 150 && n < 34; i++) { const x = -38 + r() * 40, z = -60 + r() * 32; if (!off(x, z) || Math.hypot(x, z) < 20) continue; const c = T[n % 6], y = hill(x, z); n++ % 2 ? ballPole(k, x, z, y, .9 + r() * .7, c) : stick(k, x, z, y, c, r() * 6); }
    for (const [x, z, c] of [[-9, -42, '#ff3fc0'], [-17, -48, '#8a4dff'], [-24, -39, '#3fb6ff'], [-29, -52, '#44d84e'], [-15, -35, '#8a4dff'], [-3, -37, '#3fb6ff'], [-35, -50, '#ff3fc0']]) k.light(x, hill(x, z) + 1.6, z, c, 26, 9);
    k.at(-3.6, -25, .6, () => { for (const o of [-1, 1]) k.cyl(.05, .05, 2.1, 'metal', { pos: [o * .9, 0, 0], color: '#4b5560' }); k.sign('사직 빛의 숲', { y: 1.35, z: .06, w: 2.1, h: .62, style: 'paint', bg: '#26304a', fg: '#eaf2ff', sub: '겨울 18:30~22:30', depth: .05 }); k.block(0, 0, 2, .2); });
    k.at(19.6, 16.4, 1.25, () => { for (const o of [-1, 1]) k.cyl(.05, .05, 2, 'metal', { pos: [o * .9, 0, 0], color: '#4b5560' }); k.sign('전망타워', { y: 1.2, z: .06, w: 2.1, h: .7, style: 'paint', bg: '#2e3f47', fg: '#fff', sub: '09:00~22:00 · 무료', depth: .05 }); k.block(0, 0, 2, .2); });
    // trees: pines round the altar, bare cherries along the paths
    for (const [x, z, t, h] of [[22, -50, 'pine', 9], [45, -52, 'pine', 9.5], [44, -36, 'pine', 9], [33, -58, 'pine', 10], [24, -58, 'conifer', 13], [52, -44, 'conifer', 13], [-20, -42, 'bare', 10], [-12.5, -44.5, 'bare', 11], [-26, -50, 'bare', 10.5], [-30, -41, 'bare', 11], [-19, -53, 'bare', 11], [-7, -41.5, 'bare', 10], [-33, -56, 'bare', 10], [-12, -51, 'bare', 11], [29, 28, 'bare', 9], [17, 24, 'bare', 9.5], [33, 6, 'bare', 9], [28, -8, 'bare', 9.5], [10, -24, 'bare', 9], [20, -12, 'bare', 8.5], [41, 24, 'pine', 9], [-26, 14, 'pine', 9], [-30, -2, 'pine', 9.5], [-24, 28, 'conifer', 13], [-10, 30, 'pine', 9], [6, 34, 'conifer', 13], [-34, -22, 'conifer', 13], [-28, -26, 'pine', 9], [54, 8, 'conifer', 12], [38, -12, 'pine', 8.5]]) k.tree(t, x, z, { h }); quiet(k, () => { for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283 + r() * .15, R = 74 + r() * 14, x = Math.cos(a) * R, z = Math.sin(a) * R - 4; k.tree(r() < .5 ? 'pine' : 'bare', x, z, { h: 8 + r() * 3 }); } });
    k.hedge([[16.6, 9.6], [21.4, 11]], { h: .7, w: .9 }); quiet(k, () => { k.snowBank([[33, 20], [27.5, 9]], { h: .35, w: .9 }); k.snowBank([[17.5, 0], [12, -9.6]], { h: .35, w: .9 }); });
    for (const [x, z] of [[31.5, 17.5], [21.5, 2.5], [15.4, -11], [-4, -29.6], [-16.4, -42.6], [24, -31], [46, 36], [-30, -57]]) k.lamp(x, z, { h: 3.8, power: 26 }); for (const [x, z, a] of [[26, 2.6, -1.7], [12.5, 13.5, 2.6], [5, -23.6, .7], [41.5, 14, -1.5]]) k.bench(x, z, a); k.bin(19.5, 8.6); k.snowman(15, 10.6, { rot: 1 }); k.snowman(24.5, -37, { rot: .6, s: .8 }); k.vending?.(8.6, 11, Math.PI / 2);
    k.crowd.path(PATH, { width: 1.3, weight: 1.4 }).path(DAN, { width: 1, weight: .5 }).stand(16, 7.6, 2, { face: [0, 4] }).stand(5.6, -4.4, 2, { face: [60, -6] }).stand(-15, -5.6, 2, { face: [-40, -40], pose: 2 }).stand(-12.6, -41.6, 2, { face: [-16, -47], pose: 2 }).stand(-9, 3.9, 2, { face: [-14, 40] }).stand(33, -37.6, 2, { face: [33, -45] });
  },
};
