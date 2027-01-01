// 충장로 1-3가. Origin = the post-office crossing. Footprints: OpenStreetMap (ODbL). Looks: press photos of 2013-2026.
import { shop, rail, board, xbanner, cables, pole } from './chungjang/facade.js';
const NEAR = [[-109.2,-62.2,2.42,8,13.4],[-100.2,-54.9,2.45,4.4,13.5],[-96.2,-82.2,-.7,5.8,15.7],[-93.2,-50.9,2.49,6.2,14.2],[-90.6,-79.5,-.68,4.5,18.4],[-85.2,-44.5,2.5,6.4,14.6],[-81.6,-77.7,-.67,9.4,25],[-76.2,-37.8,2.56,12,14.4],[-74.1,-70.8,-.67,8.6,24],[-66.9,-66.9,-.67,6.8,27.2],[-62.3,-61.9,-.67,5.2,24.3],[-50.6,-52.4,-.64,18.9,22.7],[-43,-45,-.63,6.8,20.3],[-33.5,-41.6,-.61,15.5,24.5],[-29.3,-34.3,-.62,4.7,17.3],[-20.6,-33.2,-.6,11.8,26.1],[-14.1,-24.4,-.63,8,18.4],[-2.6,-18.2,-.62,11.6,20.5],[2.9,-11.2,-.64,11.1,14.6],[3.9,15.2,2.44,8.6,8.8],[11.5,28.4,2.47,8.5,16],[18.5,35.3,2.61,5.8,18.5],[28.6,41.9,2.66,9.1,15.5],[31.4,2.4,-.76,5.8,26.8],[31.6,49.1,2.37,8,21.8],[37.2,19,-.85,6.2,11.6],[37.9,7.6,-.98,6,26],[42.6,23.5,-.77,6.5,14],[50.6,26.6,-.75,6.7,14.4],[57.7,32.4,-.77,5,15.8],[50.4,55.9,2.27,10,7.3],[60.5,67.1,2.37,7.1,10.5],[61,36.7,-.75,4.2,15.5],[65.4,72.9,2.36,4.8,12],[66.6,41.5,-.73,6.7,16.1],[68.8,80.2,2.38,6.5,18],[74.8,84.7,2.39,5,16.4],[76.3,54.9,-.76,10,14.1],[82.3,94.1,2.45,13.7,19.6],[85.9,59.9,-.75,6.1,20],[93.2,64,-.78,8.1,24.2],[100.6,69.8,-.77,9.4,25.2]];
const FAR = [[-113,38,.83,6,10],[-109,-32,2.83,13,31,4],[-92,82,.84,26,38,6],[-82,30,.88,28,29,7],[-76,64,.81,11,34,4],[-65,-108,-2.31,17,45,9],[-57,100,-2.23,22,25,5],[-53,54,.84,15,16,4],[-49,-84,-.82,11,15,4],[-38,-68,-.66,19,17,6],[-35,-121,2.44,27,36,12],[-26,62,2.34,24,16,4],[-23,-102,3.11,20,14,8],[-21,96,1.84,39,31,6],[-3,-90,2.46,34,41,14],[-3,24,-2.2,9,8,3],[-6,36,-2.28,6,16,3],[-16,43,-2.43,13,14,4],[5,-52,.87,40,40,13],[8,65,-1.05,37,32,8],[15,94,-2.67,15,9,4],[20,-4,-2.29,18,6,4],[31,-68,.89,28,40,15],[34,94,-2.56,12,25,4],[37,-16,-2.31,11,17,4],[43,83,-2.68,14,14,3],[51,108,1.94,13,14,4],[54,-9,1.99,9,16,4],[56,101,2.24,24,15,5],[65,0,2.14,12,10,4],[66,-41,-.88,8,16,5],[72,16,2.2,18,16,5],[78,-24,-.71,26,21,7],[81,27,2.28,6,17,4],[88,-23,-.61,29,36,8],[92,47,2.34,16,12,4],[108,-14,-.6,13,26,6],[122,86,-.77,16,22,5],[104,112,2.45,16,18,5],[-128,-118,-.7,20,24,7],[-122,-70,2.45,10,18,4]];
const MAIN = [[105.8, 97.7], [63.2, 57.4], [33.3, 31.2], [2.4, 2.8], [-51.1, -33.4], [-69.2, -46.7], [-123, -86.5]], SIDE = [[-58, 83], [-28, 42.3], [2.4, 2.8], [16.4, -13.4], [40.3, -39.3], [73, -73]], NAMES = ['옷가게', '신발', '커피', '안경', '청바지', '화장품', '떡볶이', '사진관', '가방', '액세서리', '미용실', '모자', '치킨', '휴대폰', '운동화', '네일', '마라탕', '양말', '노래방', '피부과', '만화카페', '분식', '당구장', '빵집', '꽃집', '보드게임', '치과', '스터디카페', '호프', '잡화', '댄스학원', '향수', '국밥', 'PC방', '빈티지', '주얼리', '돈가스', '오락실', '한복', '문구'];

export default {
  meta: {
    id: 'chungjang', name: '충장로', vibe: '번화가', lat: 35.14766, lng: 126.91731,
    bounds: [-92, -66, 62, 56], area: [-132, -122, 112, 112], spawn: { x: 30, z: 28.6, look: [2, 0, .07] }, fog: 1.05,
    crowd: { day: 140, dusk: 225, night: 190, max: 260, basis: '추정이야. 오늘 거리에서 직접 센 자료는 없어. 공휴일이고 광주에서 손꼽히는 번화가라 열두 곳 가운데 가장 붐비게, 저녁에 제일 많게 잡았어. 눈이 많이 오면 이보다 한산할 수 있어.' },
    open: { short: '가게마다 다름', status: '거리는 언제나 걸을 수 있어. 가게별 1월 1일 영업시간은 확인 필요. 가려는 집이 있으면 전화부터 해 봐. 충장로우체국 창구도 공휴일 영업은 확인 필요.' },
    decorations: '오늘 충장로에 따로 걸린 새해 장식은 자료를 못 찾아서 넣지 않았어. 불빛은 전부 가게 간판과 진열창이야. 간판 이름은 지어낸 거고, 건물 층수와 겉모습도 일부는 추정이야.',
    tip: '둘이면 우체국 앞 “우다방”에서 만나는 게 국룰이야. 5·18민주광장에서 걸어서 금방이니까 해 질 때 트리 보고 넘어와서 저녁 먹자. 바닥이 질척하니까 흰 운동화는 참아.',
    spots: [
      { x: -2, z: 4, r: 8, title: '충장로우체국 (우다방)', text: '“우체국 다방”을 줄인 말이야. 휴대폰이 없던 때부터 광주 사람들이 만나기로 하던 자리야.' },
      { x: 34, z: 32, r: 9, title: '충장로1가', text: '5·18민주광장 쪽에서 들어오면 처음 만나는 구간이야. 카페와 옷가게가 다닥다닥 붙어 있어.' },
      { x: -50, z: -32, r: 11, title: '충장로2가', text: '옷과 신발 가게가 몰린 쪽이야. 더 가면 3가, 그 모퉁이가 “충파”라고 불리던 옛 파출소 자리야.' },
    ],
    tour: [[32, 30, -4, 2, 3.6], [19, 17.5, -14, 8, 4.6], [9, 8.6, -18, 6, 5.2], [0, 1, -40, -26, 3.6], [-10, -5.6, -50, -34, 3.4], [-20, -12.6, -58, -40, 3.2]], tourSeconds: 40,
    sources: [
      { label: '우다방과 충장로 청사 (주간경향)', url: 'https://weekly.khan.co.kr/article/201312101457151' },
      { label: '우다방과 충파 (더팩트)', url: 'https://news.tf.co.kr/read/ogmeta/1984235.htm' },
      { label: '충장로 간판 거리 정비 (위키트리)', url: 'https://www.wikitree.co.kr/articles/957843' },
      { label: '충장로 밤 골목 (다음뉴스)', url: 'https://v.daum.net/v/20260524000503917' },
      { label: '날씨 예보', url: 'https://www.thefairnews.co.kr/news/articleView.html?idxno=99489' },
      { label: '건물 배치 (OpenStreetMap)', url: 'https://www.openstreetmap.org/#map=19/35.14766/126.91731' },
    ],
  },
  build(k) {
    const r = k.rng(1004), g = k.ground({ base: 'paver', paver: '#b2b0ab', snow: .62, laying: .68 }); let ni = 0; const names = () => NAMES[(ni = (ni + 7 + (r() * 3 | 0)) % NAMES.length)];
    g.road(SIDE, { width: 6, lanes: 1, centre: null, edge: false }); g.zone('paver', { path: MAIN, width: 7.6 }); for (const o of [-2.9, 2.9]) g.paint({ path: k.offset(MAIN, o), width: .16 }, '#3c3d3e'); for (const o of [-3.35, 3.35]) g.paint({ path: k.offset(MAIN, o), width: .1 }, '#7b7468');
    g.tread({ path: MAIN, width: 6.6 }, .95, { blur: .5, wet: .5 }).tread({ path: SIDE, width: 4.4 }, .9, { blur: .5, wet: .55 }).tread({ circle: [1, 1.5, 8] }, 1, { blur: 1.2, wet: .6 }); g.snow({ path: MAIN, width: 3.6 }, .18, 1); for (let i = 0; i < 70; i++) { const s = r() * 5, j = s | 0, f = s - j, o = (r() - .5) * 6; g.snow({ circle: [MAIN[j][0] + (MAIN[j + 1][0] - MAIN[j][0]) * f + o * .6, MAIN[j][1] + (MAIN[j + 1][1] - MAIN[j][1]) * f - o * .7, .4 + r() * .9] }, r() < .5 ? .05 : .5, .5); } g.tread({ path: MAIN, width: 5.4 }, .9, { blur: .4, wet: .45 });
    g.tread({ path: [[-46, -16], [-36, -24], [-28, -18]], width: 6 }, .8, { blur: 1, wet: .3 });

    NEAR.forEach((b, i) => { const near = Math.hypot(b[0], b[1]) < 75, st = [1, 0, 2, 1, 3, 1, 0, 2, 3][i % 9], wide = b[3] > 9; shop(k, b, { r, names, style: st, floors: 2 + [1, 2, 1, 3, 0, 2, 1][i % 7] + (wide ? 1 : 0), blades: near ? 3 + (i % 2) : 2, side: i % 2 ? 1 : -1, skin: (i * 3 + 2) % 10, sides: Math.hypot(b[0], b[1]) < 46, back: near, shut: i === 11 || i === 4 ? 1 : .04, kinds: i % 3 ? ['clothes', 'clothes', 'phone', 'cafe'] : ['cafe', 'food', 'mart', 'clothes'] }); });
    FAR.forEach(([x, z, rot, w, d, f = 3], i) => k.building({ x, z, rot, w, d, floors: f, wall: ['tilefac', 'plaster', 'concrete', 'brick'][i % 4], color: ['#cfc9bf', '#d9d6ce', '#b4b6b6', '#a9937f'][i % 4], win: ['grid', 'strip', 'grid'][i % 3], far: true, lit: .5, sides: f > 5, shops: Math.hypot(x, z) < 48 && f < 6 ? [{ name: names(), kind: 'food', bg: '#a51d17', fg: '#f6e7d8' }, { name: names(), kind: 'bar', bg: '#15171b', fg: '#ffd88a' }] : [], blade: Math.hypot(x, z) < 48 && f < 6 ? [names()] : [] }));
    k.shopM.m.userData.glow = .62; postOffice(k, names); gallery(k, names); k.backdrop({ towers: 16, ridge: 95, r0: 200, r1: 320 });

    k.at(2.9, -11.2, -.64 + Math.PI / 2, () => { for (const [i, n, q, bg, fg] of [[0, '커피', 'cafe', '#191a1e', '#ffc766'], [1, '떡볶이·튀김', 'food', '#a51d17', '#f6e7d8']]) k.shopfront({ x: -3.2 + i * 6.3, z: 5.6, w: 6.2, h: 3.5, kind: q, name: n, bg, fg, signH: .8, style: i ? 'box' : 'letters' }); k.sign('노래방', { x: -6.3, y: 4.2, z: 6.2, w: .85, h: 2.6, rot: Math.PI / 2, double: true, bg: '#b73d6b', fg: '#fbe9ef', depth: .2 }); k.sign('만화카페', { x: -6.3, y: 7, z: 6.2, w: .85, h: 3.1, rot: Math.PI / 2, double: true, bg: '#d19d1c', fg: '#1a1714', depth: .2 }); k.sign('보드게임 · 3층', { x: 1, y: 4.1, z: 5.75, w: 8, h: .8, bg: '#173764', fg: '#e6ebf2' }); });
    // things that stand on the street
    const at = (s, o) => { let j = 0; for (; j < 5; j++) { const l = Math.hypot(MAIN[j + 1][0] - MAIN[j][0], MAIN[j + 1][1] - MAIN[j][1]); if (s < l) break; s -= l; } const a = MAIN[j], b = MAIN[j + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L; return [a[0] + dx * s - dz * o, a[1] + dz * s + dx * o, Math.atan2(dz * o, -dx * o)]; };
    const C = [['#b8231c', '#fff'], ['#f3c432', '#1d1d1d'], ['#1c3f74', '#fff'], ['#f6f5f1', '#b8231c']], T = ['겨울 세일', '신년 할인', '붕어빵', '따뜻한 커피', '최대 반값', '핫팩 증정']; T[5] = '핫팩 증정';
    for (let s = 46, i = 0; s < 250; s += 5.2, i++) for (const o of [-1, 1]) { if (s > 134 && s < 152 || r() < .25) continue; const [x, z, q] = at(s + r() * 2, o * 3.35), t = r(), face = q + Math.PI; if (o > 0 && s > 152 && s < 184) continue; if (t < .3) rail(k, x, z, q, r); else if (t < .55) board(k, x, z, q + 1.57 * (r() < .5 ? 1 : -1), T[i % 5].replace(' ', '\n'), ''); else if (t < .85) xbanner(k, x, z, q + 1.57 * (r() < .5 ? 1 : -1), T[(i + 2) % 5].replace(' ', ''), ...C[i % 4]); else k.bin(x, z); }
    for (let s = 50, i = 0; s < 250; s += 9, i++) { const o = i % 2 ? 1 : -1; if (s > 130 && s < 156) continue; if (o > 0 && s > 150 && s < 186) continue; const a = at(s, o * 3.72), b = at(s + 2.4 + r() * 2.4, o * 3.72); k.snowBank([[a[0], a[1]], [b[0], b[1]]], { h: .3 + r() * .25, w: .8, dirt: .3 }); }
    // arm lamps on the walls
    for (let s = 44, i = 0; s < 250; s += 15, i++) { const o = i % 2 ? 1 : -1; if (s > 132 && s < 154) continue; const [x, z, q] = at(s, o * 3.9); k.at(x, z, q, () => { k.cyl(.06, .05, 5.6, 'paint', { pos: [0, 0, 0], color: '#33373b' }); k.tube([[0, 5.4, 0], [0, 5.75, .3], [0, 5.8, 1.3]], .035, 'paint', { color: '#33373b' }); k.box(.26, .07, .7, 'paint', { pos: [0, 5.78, 1.4], color: '#33373b' }); k.box(.2, .03, .6, 'glow:#fff0d8', { pos: [0, 5.755, 1.4], shadow: false }); k.glow(0, 5.7, 1.4, '#ffe9cc', 1.5); k.light(0, 5.5, 1.5, '#ffe6c4', 46, 17); k.blockCircle(0, 0, .14); }); }
    // the crossing: food carts, post box, poles and cables
    k.stall(11.5, 1.2, -2.2, { name: '호떡·어묵', kind: 'tteok', color: '#b3402e' }); k.stall(8.6, -3.2, -2.25, { name: '붕어빵', kind: 'bungeo', color: '#d08a2a' });
    pole(k, 8.6, 11.5, 9.5); pole(k, -4.4, -5.9, 9.5); pole(k, 21.5, -11.5, 9); pole(k, -20.5, 41, 9); cables(k, [8.6, 9, 11.5], [-4.4, 9, -5.9], 5, .5); cables(k, [-4.4, 9, -5.9], [21.5, 8.5, -11.5], 5, .6); cables(k, [8.6, 9, 11.5], [-20.5, 8.5, 41], 4, .7);
    k.car(-15.5, 31, 2.26, { kind: 'van', color: '#e4e5e4' }); k.car(25.6, -21, 2.3, { kind: 'hatch' }); k.car(33, -35.5, 2.3, { kind: 'taxi' });
    for (const [x, z] of [[-.5, 7.5], [5.8, 8.4], [3, -5.6]]) k.cone(x, z); k.bollards([[6, 9.6], [-1.4, 13.6]], { gap: 1.5 });
    // soft limits at the ends of the walkable streets
    k.world.wall([[22, -24], [32, -15]], .4); k.world.wall([[-22, 30], [-12, 38]], .4);

    const c = k.crowd, cut = (o) => k.offset(MAIN, o).map((p, i) => i ? p : [72, 65 + o]); c.path(cut(1.5), { width: 1.1, weight: 1.3 }).path(cut(-1.5), { width: 1.1, weight: 1.3 }).path(cut(0), { width: .9, weight: .9 }).path([[-17, 27], [-4, 11], [2.4, 2.8], [14, -11], [26, -25]], { width: 1.5, weight: .9 });
    c.stand(9.3, -.4, 4, { face: [11.5, 1.2], r: .8 }).stand(6.6, -1.6, 3, { face: [8.6, -3.2], r: .8 }).stand(-1.4, 4.6, 4, { r: 1 }).stand(-.4, 9, 3, { pose: 2 }).stand(5.6, 5.8, 3).stand(-3, -.9, 2, { pose: 2 });
    for (let s = 60; s < 240; s += 9.5) { if (s > 128 && s < 156) continue; const o = r() < .5 ? 1 : -1, [x, z] = at(s, o * 2.6), q = at(s + 1, o * 5); c.stand(x, z, 2 + (r() * 2 | 0), r() < .6 ? { face: [q[0], q[1]] } : {}); }
    c.stand(-38, -18, 4).stand(-43, -24, 3);
  },
};
function postOffice(k, names) {                                                    // 1963 corner building: curved glass corner, white fins, orange base
  const { THREE } = k, P = [[-25.5, -9.3], [-35.9, 3.1], [-33.7, 4.3], [-35.7, 6.5], [-30.1, 10.5], [-39.4, 23.8], [-24.5, 33.6], [-5.2, 11.3], [-4.9, 8.9], [-5.6, 6.7], [-6.9, 4.1], [-9.7, 1.8]], W = '#e3e1da', H = 15.2;
  k.prism(P, H, 'tilefac', { color: '#dedbd2' }); k.world.wall([...P, P[0]], .5); const roof = P.map(([x, z]) => [-20 + (x + 20) * 1.035, 11 + (z - 11) * 1.035]); k.prism(roof, .55, 'paint', { pos: [0, H, 0], color: '#efeeea' });
  const wing = (ax, az, bx, bz) => { const L = Math.hypot(bx - ax, bz - az); k.at((ax + bx) / 2, (az + bz) / 2, Math.atan2(-(bz - az), bx - ax), () => {
    k.box(L, 4, .3, 'paint', { pos: [0, 0, .12], color: '#d9742c' }); k.box(L, .5, .5, 'paint', { pos: [0, 4, .2], color: W }); const n = Math.round(L / 2.3); for (let i = 0; i <= n; i++) { const x = -L / 2 + L * i / n; k.add(new THREE.BoxGeometry(.28, 11, .95), 'paint', { pos: [x, 9.7, .5], color: '#f1f0ec' }); }
    for (let i = 0; i < n; i++) { const x = -L / 2 + L * (i + .5) / n; k.window_(x, 1.1, .36, 1.5, 2, { lit: i % 3 === 0, frame: '#5b3d28' }); for (let f = 0; f < 3; f++) if ((i + f) % 3) k.window_(x, 5.5 + f * 3.3, .12, 1.2, 1.5, { lit: (i + f) % 4 === 0, frame: '#3a3d40' }); } }); };
  wing(-9.9, 1.6, -25.5, -9.3); wing(-24.5, 33.6, -5.3, 11.5);
  // curved corner toward the crossing
  const cx = -10.6, cz = 8, R = 6.1, a0 = -.52, da = 1.04; const at = (t, rad, y, f) => { const a = a0 + da * t + Math.PI / 2 + .12; k.at(cx + Math.sin(a) * rad, cz + Math.cos(a) * rad, a, f, y); };
  const arc = (rad, h, y, mat, color, tot = 2.1, th = 0) => { const g = new THREE.CylinderGeometry(rad, rad, h, 28, 1, !th, Math.PI / 2 + .12 - tot / 2, tot); k.add(g, mat, { pos: [cx, y + h / 2, cz], color }); };
  arc(R, H - .2, 0, 'tilefac', '#e6e3db', 2.3, 1); arc(R + .12, 9.6, 5, 'glass!', '#2c3944', 1.72); for (let i = 0; i <= 12; i++) at(-.33 + 1.66 * i / 12, R + .15, 5, () => k.box(.07, 9.6, .12, 'paint', { color: '#24282c', shadow: false })); for (const y of [5, 6, 7, 8.05, 9.2, 10.2, 11.2, 12.3, 13.4, 14.5]) arc(R + .2, y === 8.05 || y === 11.2 ? .5 : .08, y, 'paint', y === 8.05 || y === 11.2 ? '#dad7cf' : '#24282c', 1.74);
  for (let f = 0; f < 3; f++) for (let i = 0; i < 6; i++) if ((i * 2 + f) % 5 < 3) at(-.26 + 1.52 * i / 5, R + .05, 5.3 + f * 3.15, () => k.window_(0, 0, .22, 1.5, 2.4, { lit: f < 2 || i % 2 === 0, far: true }));
  arc(R + .15, 3.9, 0, 'paint', '#d9742c', 2.1); arc(R + .9, .95, 3.95, 'paint', '#c9241d', 2.0, 1); arc(R + .92, .2, 4.9, 'paint', '#f4f3ef', 2.0, 1);
  at(.5, R + .98, 4.0, () => k.sign('충장로우체국', { w: 4.6, h: .84, bg: '#c9241d', fg: '#fff', depth: .1 }));
  at(.5, R + .1, 0, () => { k.shopfront({ z: .25, w: 4.4, h: 3.6, kind: 'pharmacy', signH: .1, frame: '#9da1a4' }); k.sign('새해 복 많이 받으세요', { y: 2.9, z: .5, w: 3.6, h: .5, bg: '#120b0a', fg: '#ff5a36', style: 'letters' }); for (let i = 0; i < 3; i++) k.box(6.4 - i * .5, .15, 1.5 - i * .4, 'granite', { pos: [0, i * .15, .9 - i * .2], color: '#a7a39b' }); });
  k.at(-3.3, 10.6, 1.6, () => { k.box(.5, 1.05, .42, 'paint', { pos: [0, .25, 0], color: '#c9241d' }); k.cyl(.05, .05, .25, 'steel', {}); k.box(.36, .05, .03, 'matte', { pos: [0, 1.05, .22], color: '#111' }); k.sign('우편', { y: .55, z: .22, w: .34, h: .2, bg: '#c9241d', fg: '#fff', style: 'paint', depth: .01 }); k.blockCircle(0, 0, .35); });
  k.at(-3.7, .6, 1.9, () => { const g = new THREE.IcosahedronGeometry(.62, 1).scale(1, .62, .7); k.add(g, 'granite', { pos: [0, .3, 0], color: '#9b978f' }); k.sign('우다방', { y: .22, z: .44, w: .62, h: .3, bg: '#3a3936', fg: '#e9e2d0', style: 'paint', depth: .03 }); k.blockCircle(0, 0, .6); });
  k.sign('우체국', { x: -24.9, y: 5, z: -10.2, rot: 2.5, w: .9, h: 2.6, bg: '#c9241d', fg: '#fff', double: true, depth: .24 });
}
function gallery(k, names) {                                                       // large set-back store with a small forecourt
  k.at(-71.5, -12.2, 2.68, () => { k.block(0, 0, 60, 26); k.box(60, 21, 26, 'tilefac', { color: '#cfcac0' }); const z = 13; for (let f = 0; f < 5; f++) { k.box(60.3, .6, .5, 'paint', { pos: [0, 4 + f * 3.7, z], color: '#ecebe6' }); for (let i = 0; i < 20; i++) k.window_(-28.5 + i * 3, 4.9 + f * 3.7, z + .12, 2.6, 2.3, { far: true, lit: (i * 7 + f * 3) % 5 < 2 }); } for (let i = 0; i < 9; i++) k.shopfront({ x: -26 + i * 6.5, z: z + .1, w: 6.3, h: 3.8, kind: ['clothes', 'phone', 'mart', 'clothes', 'cafe'][i % 5], name: i % 2 ? names() : undefined, bg: '#15171b', fg: '#fff', signH: .7, style: 'letters' }); k.sign('패션몰', { x: 18, y: 15.6, z: z + .4, w: 9, h: 2.6, bg: '#1c3f74', fg: '#fff' }); });
  for (const [x, z] of [[-43, -19], [-36.5, -15.5]]) { k.tree('street', x, z, { h: 6.5 }); } k.bench(-40, -20.5, 2.6); k.snowBank([[-47, -21], [-44.5, -19.5]], { h: .5, w: 1.3 });
}
