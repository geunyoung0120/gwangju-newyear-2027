// 5·18민주광장. Origin = centre of the fountain, x east, z south, metres.
// Footprints: OpenStreetMap (ODbL). Looks: Wikimedia Commons photos of 2019-2025.
const CITY = [[-57.2, 22.5, -.19, 22.9, 18.4, 3], [-67, -24.3, 2.46, 6.6, 12.9, 4], [-61.2, 37.2, 2.49, 15.6, 18.2, 4], [-76.9, 14.3, 2.33, 22.9, 12.9, 4], [-73.8, -37.9, 2.54, 13.2, 26.3, 6], [-85, -19, -.6, 14.4, 15.9, 5], [-76.8, 50.6, .76, 24.9, 8.3, 4], [-90.3, 23.6, -2.38, 17.8, 19.5, 5], [-101.1, 3.3, .71, 17.3, 6.3, 4], [-95, -46.6, 2.53, 29.3, 36.1, 7], [-110.2, -7.4, .63, 16.5, 18, 5], [-74.1, 94.8, -2.79, 8, 14.9, 4], [-99.9, 70.5, .88, 19.8, 13.7, 5], [-107.5, -75.8, 2.24, 20.3, 8.9, 9], [-116.5, -64, 2.26, 8, 15.8, 6], [-87.5, 101.2, -2.64, 21.3, 13.9, 4], [-76.8, 113.5, -2.78, 26.2, 15.9, 5], [-126.2, 77.3, .67, 15.3, 24.2, 8]];
const RING = [[-52, 96], [-58, 84], [-60, 73], [-55, 66], [-48, 57], [-40, 44], [-34, 32], [-31.5, 20], [-29.5, 6], [-29.5, -6], [-31, -16], [-36, -32], [-49, -52], [-79, -74], [-109, -97], [-171, -149]];
const NE = [[-49, -52], [-42, -59], [-9, -88], [44, -135]];

export default {
  meta: {
    id: 'minju', name: '5·18민주광장', vibe: '번화가', lat: 35.14745, lng: 126.91932,
    bounds: [-27, -46, 74, 48], area: [-130, -120, 130, 120],
    spawn: { x: 20, z: 19, look: [17, -24, .05] }, fog: 1,
    crowd: { day: 70, dusk: 85, night: 60, max: 240, basis: '추정입니다. 오늘 실제로 센 자료는 없습니다. 어젯밤 타종식은 1만 5천 명이 올 것으로 예고됐고(예상치), 오늘 낮은 나들이객이 오가는 중간 정도로 잡았습니다.' },
    open: { short: '광장은 늘 열려 있음', status: '광장은 언제나 걸을 수 있습니다. 전일빌딩245는 1월 1일 쉽니다. 옛 전남도청과 국립아시아문화전당 실내도 쉬는 날로 보고 바깥만 둘러보세요.' },
    decorations: '대형 성탄 트리가 1월 31일까지 켜집니다. 트리의 높이와 색은 자료가 없어 상상해서 그렸습니다. 타종식 뒤의 천막과 울타리도 상상한 모습입니다.',
    tip: '해 질 무렵 분수대에서 트리를 보고, 충장로로 걸어가 저녁을 먹는 순서가 편합니다. 충장로 입구까지 걸어서 3분쯤입니다.',
    spots: [
      { x: 9, z: 15, r: 7, title: '분수대', text: '1980년 5월 시민들이 둘러앉아 집회를 열었던 자리입니다. 겨울에는 물을 뿜지 않습니다.' },
      { x: 20, z: -38, r: 9, title: '민주의 종각', text: '어젯밤 새해 타종식이 열린 곳입니다. 종각 앞 눈이 많이 밟혀 있습니다.' },
      { x: 52, z: 27, r: 10, title: '옛 전남도청', text: '5·18 최후 항쟁지입니다. 복원을 마치고 2026년 5월 다시 문을 열었습니다.' },
    ],
    tour: [[20, 19, 2, -2, 2], [17, 7, 0, -30, 6], [21, -9, 33, -15, 7], [23, -24, 13.5, -55, 5.5], [34, -24, 34, -12, 6], [41.5, -12, 64, 42, 5]], tourSeconds: 40,
    sources: [
      { label: '광장 대형 트리 일정 (아시아경제)', url: 'https://view.asiae.co.kr/article/2026120809502185461' },
      { label: '어젯밤 타종식 예고 (파이낸셜뉴스)', url: 'https://www.fnnews.com/news/202612291541462672' },
      { label: '전일빌딩245 휴관일 안내', url: 'https://www.gwangju.go.kr/jeonil/contentsView.do?pageId=jeonil22' },
      { label: '옛 전남도청 개관 (더팩트)', url: 'https://news.tf.co.kr/read/ogmeta/2323821.htm' },
      { label: '날씨 예보', url: 'https://www.thefairnews.co.kr/news/articleView.html?idxno=99489' },
      { label: '건물 배치 (OpenStreetMap)', url: 'https://www.openstreetmap.org/#map=18/35.14745/126.91932' },
    ],
  },

  build(k) {
    const { THREE } = k, r = k.rng(518), g = k.ground({ base: 'granite', granite: '#c6c0b6', snow: .74, laying: .52 });
    // ground: dark ring that breaks up outward, roads, gardens
    g.zone('paver', { circle: [0, 0, 16.5] }); for (let i = 0; i < 620; i++) { const a = r() * 6.28, d = 16.2 + Math.pow(r(), 1.7) * 6; g.zone('paver', { circle: [Math.cos(a) * d, Math.sin(a) * d, .2 + r() * .32] }); }
    g.road(RING, { width: 14, lanes: 4 }); g.road(NE, { width: 9, lanes: 2 }); g.road([[-40, 40], [-84, 2], [-119, -34]], { width: 6, lanes: 1, centre: null, edge: false });
    g.crosswalk(-41, -47, .9, 13); g.crosswalk(-57, 74, .1, 13);
    for (const p of [[[-20, -46], [-2, -38], [8, -37], [5, -48], [-4, -62], [-30, -62]], [[21, -41], [34, -35], [44, -44], [30, -64]], [[44, -34], [56, -32], [58, -42], [47, -44]], [[22, 42], [44, 32], [88, 10], [100, 48], [46, 66]], [[-34, 50], [-6, 44], [6, 60], [-30, 110], [-52, 92]]]) g.zone('soil', { poly: p }).snow({ poly: p }, .95);
    for (const [p, w, a] of [[[[-26, -34], [-8, -26], [14, -24], [38, -22], [74, -30]], 7, .85], [[[20, 42], [14, 22], [17, 2], [20, -18], [19, -42]], 5, .9], [[[-26, 30], [-12, 24], [14, 20], [44, 14], [74, -6]], 6, .8], [[[-25, -24], [-20, 0], [-22, 30]], 4, .7], [[[20, 10], [48, 24], [56, 36]], 4, .7]]) g.tread({ path: p, width: w }, a, { blur: 1.6, wet: .18 });
    g.tread({ ring: [0, 0, 12.8, 16.5] }, .8, { blur: .8, wet: .15 }).tread({ circle: [22, -31, 9] }, 1, { blur: 2.5, wet: .42 }).tread({ circle: [30, -12, 10] }, .85, { blur: 2, wet: .25 });
    // in front of the visitor: worn lines towards the tree and the bell, and the wheel tracks of the truck that took the stage gear away
    for (const [p, w, a, m] of [[[[22, 24], [20.5, 14], [25, 3], [30, -6]], 1.5, 1, .3], [[[18, 24], [18.6, 13], [15.5, 3], [18, -14]], 1.3, 1, .25], [[[9, 15], [17, 11.5], [27, 10.5], [40, 15]], 1.4, .95, .25], [[[28, 20], [23, 12], [17.5, 6]], .9, .9, .15]]) g.tread({ path: p, width: w }, a, { blur: .45, wet: m });
    const truck = [[46, 19], [34, 12.5], [25, 7], [22, -2], [25, -14], [32, -27]]; for (const o of [-.85, .85]) g.slush({ path: k.offset(truck, o), width: .3 }, .85, .12);
    for (const [x, z, R] of [[20.5, 12, 1.5], [24.5, 7.2, 1.2], [16.6, 7.5, 1]]) g.tread({ circle: [x, z, R] }, 1, { blur: .9, wet: .5 });
    for (const [x, z, R] of [[16, -6, 2.4], [30, -28, 2.8], [-6, 24, 2], [44, 8, 2.6], [8, 31, 1.8]]) g.snow({ circle: [x, z, R] }, .22, 1.3);
    k.snowBank([[-22.4, -18], [-21.2, -6], [-21.2, 8], [-23.4, 21], [-26, 32]], { h: .5, w: 1.4 }); k.snowBank([[36, 24], [41, 21.5], [46, 19.5]], { h: .8, w: 2, dirt: .1 }); k.snowBank([[-24, -28], [-31, -42]], { h: .5, w: 1.2 });
    k.bollards([[-22, -24], [-20.6, -6], [-20.6, 8], [-23, 22], [-26.5, 34]], { gap: 2.4 });

    fountain(k); mainHall(k); annex(k); councilHall(k); sangmu(k); bell(k); jeonil(k); clock(k);

    // the big tree and the morning after
    k.xmasTree(33, -13, { h: 14, r: 4, led: ['#fff3d6', '#ffe0a0', '#fff3d6'] });
    for (let i = 0; i < 3; i++) k.canopy(44.5 + i * 4.3, -29 - i * 2.2, .47, { walls: ['back'] });
    k.at(36, -36.5, .47, () => {                                                   // half-dismantled stage
      k.box(9, .8, 4.5, 'rubber', { color: '#2b2d31' }); k.block(0, 0, 9, 4.5); k.box(9.1, .05, 4.6, 'wood', { pos: [0, .8, 0], color: '#8a7a68' });
      for (const x of [-4.4, 4.4]) for (const o of [-.15, .15]) k.cyl(.03, .03, 5, 'steel', { pos: [x + o, .8, -2], seg: 6 }); for (const y of [5.5, 5.8]) k.box(9.1, .05, .05, 'steel', { pos: [0, y, -2] }); for (let i = 0; i < 18; i++) k.box(.03, .42, .03, 'steel', { pos: [-4.3 + i * .5, 5.46, -2], rot: [0, 0, (i % 2 ? 1 : -1) * .75], shadow: false });
      k.sign('2027 새해맞이 민주의 종 타종식', { y: 3.9, z: -1.9, w: 8.6, h: 1.3, bg: '#14294a', fg: '#f6e3b0', style: 'banner' });
      for (let i = 0; i < 5; i++) k.box(.9, .55, .6, 'rubber', { pos: [5.6 + (i % 2), (i >> 1) * .56, -1 + (i % 2) * .2], rot: i * .05, color: '#1c1d20' });
    });
    [[27, -23, .5], [29.1, -22, .5], [31.1, -21, .45], [10, -33, .2], [12.1, -33.3, .1]].forEach((b) => k.barricade(...b)); for (let i = 0; i < 6; i++) k.barricade(54 + i * .14, -21 - i * .2, 1.15); [[25, -24], [33.6, -20.4], [8.6, -32.6]].forEach((c) => k.cone(...c));
    for (let i = 0; i < 6; i++) k.add(k.boxGeo(.5, .9, .09), 'paint', { pos: [56.5, .05 + i * .09, -25.5], rot: [1.57, 0, .3 + i * .03], color: '#d8dadb' });
    const C = ['#c43d3d', '#d9a441', '#3b6fa5', '#e9e4da', '#c77fa0'], conf = new THREE.PlaneGeometry(.055, .1).rotateX(-1.57); for (let i = 0; i < 420; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 9; k.add(conf, 'fabric!', { pos: [21 + Math.cos(a) * d, .035, -30 + Math.sin(a) * d * .8], rot: r() * 3, color: C[i % 5], shadow: false }); }
    // dropped near the walk: confetti, paper hand flags, cups, a cable ramp, and the snowman somebody made
    for (let i = 0; i < 170; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * 6; k.add(conf, 'fabric!', { pos: [20.5 + Math.cos(a) * d, .04, 9.5 + Math.sin(a) * d * .9], rot: r() * 3, color: C[i % 5], shadow: false }); }
    for (const [x, z, a] of [[18.1, 13.2, .4], [22.3, 11.4, 2.1], [23.4, 6.1, 1.2], [16.2, 8.8, 2.7]]) k.at(x, z, a, () => { k.box(.5, .012, .014, 'wood!', { pos: [0, .045, 0], color: '#c9ad84', shadow: false }); k.box(.24, .006, .17, 'fabric!', { pos: [.13, .05, .08], color: '#f2efe6', shadow: false }); k.box(.1, .004, .07, 'fabric!', { pos: [.13, .055, .08], color: a > 2 ? '#b8323a' : '#2f5f9e', shadow: false }); });
    for (const [x, z, a] of [[21.9, 13.6, .5], [17.2, 10.6, 2]]) k.cyl(.04, .03, .11, 'paint!', { pos: [x, .045, z], rot: [1.5, a, 0], color: '#e8e2d4', seg: 10 });
    k.snowman(25.4, 10.6, { rot: -.5 });
    k.stall(-9, 31, 2.75, { name: '어묵·호떡', kind: 'tteok', color: '#8f3a2c' }); k.stall(-13.4, 29.2, 2.75, { name: '군고구마', kind: 'bungeo', color: '#3a5a78' });

    // masts, planting, transit
    [[10, -24, .6], [31, 18, 3.6], [-15, 27, 2.4], [58, -10, 4.6]].forEach((m) => k.floodMast(...m)); for (const [x, z] of [[40, 27], [50, 21.5], [62, 15], [26, 36]]) k.lamp(x, z, { h: 4.2, color: '#ffe0b0' }); const L = k.offset(RING, -8.6); for (const i of [2, 4, 6, 8, 9, 10, 11, 13, 14]) k.lamp(L[i][0], L[i][1], { style: 'street', rot: Math.atan2(RING[i][0] - L[i][0], RING[i][1] - L[i][1]) });
    for (const [x, z, t, h] of [[-14, -44, 'pine', 8], [-6, -47, 'pine', 9], [-22, -51, 'pine', 8.5], [29, -45, 'pine', 9], [36, -45, 'pine', 8], [40, -52, 'pine', 10], [33, -58, 'pine', 9], [-2, -60, 'pine', 9], [-15, -58, 'pine', 9], [-29, 54, 'pine', 8], [-22, 62, 'pine', 9], [-38, 72, 'bare', 9], [-28, 76, 'bare', 10], [-15, 53, 'broad', 4.5], [-10, 50, 'broad', 4], [26, 50, 'broad', 4.6], [31, 47, 'broad', 4.2], [72, 20, 'conifer', 13], [108, -12, 'bare', 11], [100, -20, 'bare', 11], [90, -34, 'bare', 10], [-24, 84, 'bare', 10]]) k.tree(t, x, z, { h });
    k.tree('street', 59, 29.5, { h: 9.5 });                                                                        // pollarded ginkgo by the porch
    const S1 = k.offset(RING.slice(12), 10), S2 = k.offset(RING.slice(12), -10); for (const S of [S1, S2]) for (let s = .05; s < .95; s += .075) { const n = (S.length - 1) * s, i = n | 0, f = n - i; k.tree('street', S[i][0] + (S[i + 1][0] - S[i][0]) * f, S[i][1] + (S[i + 1][1] - S[i][1]) * f, { h: 8 }); }
    k.hedge([[36, 31], [46, 25.6], [52, 22.4]], { h: .9, w: 1.2 }); k.hedge([[64, 16], [74, 10.5]], { h: .9, w: 1.2 }); k.hedge([[-12, -38.5], [1, -36.4], [7, -36.5]], { h: .9, w: 1.3 }); k.hedge([[23, -38.5], [33, -34]], { h: .9, w: 1 });
    k.metroEntrance(-15.5, 40, 2.7, { no: '3' }); k.busStop(-23.5, -33, -1.95, { name: '문화전당역' }); for (const [x, z, a] of [[14.2, 14.2, -.78], [20, 1, -1.57], [2, -20, 0], [-14, 14, .78]]) k.bench(x, z, a); k.bin(12, 17);

    // the town around
    const names = ['국밥', '커피', '분식', '안경', '약국', '미용실', '당구장', '치과', '노래방', '옷가게', '빵집', '횟집', '학원', '복사·인쇄', '꽃집', '통신'], walls = [['tilefac', '#d8d2c6'], ['plaster', '#d9d4ca'], ['brick', '#b79a80'], ['tilefac', '#a9b0b4'], ['redbrick', '#fff'], ['plaster', '#c4cacd'], ['concrete', '#c6c2ba']], bg = [['#f4f1ea', '#b3261e'], ['#1d3e66', '#fff'], ['#b3261e', '#fff'], ['#20242a', '#ffd88a'], ['#f2c230', '#222'], ['#0f6b4a', '#fff']];
    CITY.forEach(([x, z, rot, w, d, floors], i) => { const near = Math.hypot(x, z) < 82, [wall, color] = walls[i % 7], N = (j) => names[(i * 3 + j) % 16], n = Math.max(1, Math.round(w / 6)); k.building({ x, z, rot, w: w - .3, d: d - .3, floors, wall, color, win: ['grid', 'strip', 'curtain', 'grid'][i % 4], lit: .42, far: !near, back: near && i < 4, shops: near ? Array.from({ length: n }, (_, j) => ({ name: N(j), kind: ['food', 'cafe', 'mart', 'phone', 'clothes', 'bar'][(i + j) % 6], bg: bg[(i + j) % 6][0], fg: bg[(i + j) % 6][1] })) : [], signs: near ? [{ text: N(4), floor: 2, bg: bg[(i + 2) % 6][0], fg: bg[(i + 2) % 6][1], w: w * .55 }, ...(floors > 3 ? [{ text: N(6), floor: 3, bg: bg[(i + 4) % 6][0], fg: bg[(i + 4) % 6][1], w: w * .5 }] : [])] : [], blade: near ? [N(5)] : [] }); });
    for (const [x, z, w, d, f, c] of [[-142, -136, 26, 20, 14, '#8fa3b5'], [-120, -152, 24, 24, 11, '#c9c2b6'], [-168, -120, 26, 24, 12, '#9aa5ad'], [-165, -182, 30, 22, 16, '#d5d2ca'], [-10, -126, 24, 14, 5, '#d0c6b6'], [18, -148, 26, 16, 6, '#c3c7c8'], [-36, -150, 24, 16, 7, '#b9a58f']]) k.building({ x, z, rot: -2.46 + (x > -50 ? 1.6 : 0), w, d, floors: f, wall: 'tilefac', color: c, win: 'strip', far: true, lit: .5, solid: false });
    k.backdrop({ towers: 20, ridge: 105, r0: 210, r1: 330 });
    k.prism([[62, -96], [110, -124], [140, -68], [104, -50]], 3.4, 'concrete', { color: '#b9bcbb' });

    k.traffic(k.offset(RING, -2.2).slice(1), { n: 5, speed: 7, kinds: ['sedan', 'bus', 'suv', 'taxi', 'hatch'] }); k.traffic(k.offset(RING, 2.2).slice(1).reverse(), { n: 4, speed: 7, kinds: ['taxi', 'sedan', 'van', 'suv'] });

    const c = k.crowd; c.path([[-24, -33], [-8, -26], [14, -24], [38, -21], [72, -28]], { width: 3, weight: 1.3 }).path([[20, 40], [14, 22], [17, 2], [20, -18], [19, -36]], { width: 2, weight: 1.6 }).path([[-25, 29], [-12, 24], [14, 20], [44, 14], [72, -4]], { width: 2.6 }).path([[-25, -20], [-19.5, 0], [-22, 30]], { width: 1.2 }).path([[22, 9], [46, 24], [53, 32]], { width: 1.4, weight: .7 });
    const pts = []; for (let i = 0; i < 12; i++) pts.push([Math.cos(i * .5236) * 14.8, Math.sin(i * .5236) * 14.8]); c.path(pts, { width: 1, weight: .8, loop: true });
    c.stand(25.5, -9, 2, { face: [33, -13], pose: 2 }).stand(28, -5, 4, { face: [33, -13] }).stand(-9.6, 28.9, 3, { face: [-9, 31], r: .9 }).stand(20, -34, 3, { face: [13, -54] }).stand(9, 17, 2).stand(38, -6, 3, { face: [33, -13] }).stand(-14, 27, 2, { face: [-13.4, 29.2] }).stand(50, 26, 2, { face: [60, 40], pose: 2 }).stand(3, -19, 3).stand(42, 6, 4).stand(26, -18, 2, { face: [33, -13] }).stand(16, 30, 2);
  },
};

function fountain(k) {
  const B = '#a9c6cf', { THREE } = k; k.world.circle(0, 0, 12.9); k.cyl(12.7, 12.7, .34, 'granite', { color: '#b9b3a9', seg: 56 }); k.cyl(12.1, 12.1, .36, 'matte', { color: '#3f3a2f', seg: 48 });
  for (let i = 0; i < 46; i++) { const a = i / 46 * 6.283; k.tree('shrub', Math.cos(a) * 11.2, Math.sin(a) * 11.2, { h: i % 4 ? .6 : .95, y: .3 }); }
  const ring = (r0, r1, y, h) => { const s = new THREE.Shape(); s.absarc(0, 0, r1, 0, 6.2832); const o = new THREE.Path(); o.absarc(0, 0, r0, 0, 6.2832); s.holes.push(o); k.add(new THREE.ExtrudeGeometry(s, { depth: h, bevelSize: .05, bevelThickness: .05, bevelSegments: 2, curveSegments: 44 }).rotateX(-Math.PI / 2), 'paint', { pos: [0, y, 0], color: B }); };
  ring(8.9, 9.7, 0, .62); k.cyl(9, 9, .3, 'carpaint!', { color: '#8fa9b3', seg: 48 }); ring(5.7, 6.2, .1, .95); k.cyl(2.6, 3.1, 1.75, 'paint', { color: '#8fb1bc', seg: 36 }); ring(3.0, 3.6, 1.35, .5); k.cyl(1.1, 1.5, 2.5, 'paint', { color: B, seg: 30 }); ring(1.5, 2.1, 2.15, .45); k.cyl(.3, .22, 3.1, 'steel');
  for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; k.cyl(.05, .03, .5, 'steel', { pos: [Math.cos(a) * 7.6, .3, Math.sin(a) * 7.6], seg: 6 }); } for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283; k.glow(Math.cos(a) * 6.5, .8, Math.sin(a) * 6.5, '#bfe0ff', .6); k.light(Math.cos(a) * 7, 1, Math.sin(a) * 7, '#a9d4ff', 5, 8, { spec: false }); }
}
const WHITE = '#efeee9', WARM = '#3d3029';
function mainHall(k) {                                                            // 옛 전남도청 본관, 45 x 12 m, painted brick
  k.at(66.8, 44.3, -2.63, () => {
    const W = 44.8, D = 11.7, H = 11.6, z = D / 2; k.block(0, 0, W, D); k.box(W, H, D, 'brickpaint', { color: WHITE }); k.box(W + .2, .9, D + .2, 'granite', { color: '#8d8a84' });
    const wing = (a, b, h, out) => k.box(b - a, h, 1, 'brickpaint', { pos: [(a + b) / 2, 0, z + out - .5], color: WHITE }); wing(-9.5, 9.5, 12.3, .35); wing(-5.2, 5.2, 13.4, .8);
    const cor = (a, b, y, out) => { k.box(b - a + .3, .28, .5, 'plaster', { pos: [(a + b) / 2, y, z + out - .05], color: WHITE }); for (let x = a + .2; x < b; x += .42) k.box(.2, .26, .2, 'plaster', { pos: [x, y - .28, z + out + .04], color: '#e2e0d9', shadow: false }); }; cor(-W / 2, -9.5, H - .05, 0); cor(9.5, W / 2, H - .05, 0); cor(-9.5, -5.2, 12.25, .35); cor(5.2, 9.5, 12.25, .35); cor(-5.2, 5.2, 13.35, .8);
    const win = (x, y, h, o, w = 1.0) => { k.window_(x, y, z + o + .12, w, h, { frame: WARM, bars: 0, rail: .36, lit: k.random() < .22 }); k.box(w + .5, .16, .2, 'plaster', { pos: [x, y - .2, z + o + .04], color: WHITE, shadow: false }); };
    for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) for (const o of [-.75, .75]) for (const [y, h] of [[1.1, 2.1], [4.7, 2.3], [8.2, 2.2]]) win(s * (12.3 + i * 4) + o, y, h, 0); for (const [y, h] of [[1.2, 2], [4.7, 2.3], [8.2, 2.2]]) win(s * 7.3, y, h, .35); }
    for (let i = -1; i < 2; i++) { win(i * 1.55, 8.5, 1.5, .8, .82); win(i * 1.55, 4.3, 2.5, .8, 1.02); const g = new k.THREE.TorusGeometry(.66, .1, 8, 18, Math.PI); k.add(g, 'plaster', { pos: [i * 1.55, 7.0, z + .88], color: WHITE }); k.cyl(.44, .44, .1, 'plaster', { pos: [i * 1.55, 7.08, z + .8], rot: [1.57, 0, 0], color: '#dddbd4' }); } for (const x of [-2.32, -.78, .78, 2.32]) k.cyl(.17, .15, 2.9, 'plaster', { pos: [x, 4.1, z + .95], color: WHITE });
    k.add(new k.THREE.TorusGeometry(3.5, .12, 8, 30, Math.PI), 'plaster', { pos: [0, 9.4, z + .82], color: WHITE }); k.cyl(.5, .5, .1, 'plaster', { pos: [0, 11.7, z + .8], rot: [1.57, 0, 0], color: '#dddbd4' });
    for (const s of [-1, 1]) k.box(2.1, 4.1, 4.4, 'brickpaint', { pos: [s * 3.85, 0, z + 2.6], color: WHITE }); k.box(9.8, 1.25, 4.4, 'brickpaint', { pos: [0, 2.95, z + 2.6], color: WHITE }); k.box(10, .2, 4.6, 'plaster', { pos: [0, 4.2, z + 2.6], color: WHITE }); k.block(0, z + 2.6, 9.8, 4.4); k.shopfront({ x: 0, z: z + 3.9, w: 5.6, h: 2.95, kind: 'pharmacy', signH: .05, frame: '#8d9297' }); k.box(6, .15, 1.4, 'granite', { pos: [0, 0, z + 5.2], color: '#a9a59d' });
    for (const x of [-1.6, 0, 1.6]) k.flagpole(x, z - .8, { h: 7, y: 13.6, flag: x ? (x < 0 ? '#dfe8f2' : '#e9efe6') : 'korea' });
    for (const s of [-1, 1]) k.at(s * 4.6, z + 15.5, 0, () => { k.box(1.15, 2.9, 1.15, 'granite', { color: '#d2cdc3' }); k.box(1.45, .5, 1.45, 'granite', { pos: [0, 2.9, 0], color: '#cbb896' }); k.blockCircle(0, 0, .8); if (s < 0) k.sign('전라남도청', { y: .6, z: .62, w: .46, h: 1.95, style: 'wood', bg: '#22374d', fg: '#e9d9a6', vertical: true, depth: .05 }); }); k.fence([[5.4, z + 15.5], [9, z + 15.5]], { h: 1.4 });
    for (const x of [-9, 9, -18, 18]) k.light(x, 2.5, z + 3.5, '#ffe2b6', 15, 13, { spec: false });
  });
}
function annex(k) {                                                                // 별관 with its white steel frame
  k.at(8, 75.5, -2.66, () => { k.block(0, 0, 29, 13); k.box(29, 14.5, 12, 'plaster', { color: '#e3e2de' }); for (let f = 0; f < 4; f++) for (let i = 0; i < 8; i++) k.window_(-12.2 + i * 3.5, 1.2 + f * 3.5, 6.1, 2.6, 1.6, { lit: k.random() < .25, far: f > 1 }); k.box(29.3, .5, 12.3, 'plaster', { pos: [0, 14.4, 0], color: '#eceae5' }); });
  k.at(33, 62, -2.65, () => { for (let i = 0; i < 5; i++) for (const z of [-3, 3]) k.box(.35, 12.5, .35, 'paint', { pos: [-7 + i * 3.5, 0, z], color: '#e9e9e6' }); for (const y of [4, 8, 12.3]) { for (const z of [-3, 3]) k.box(14.4, .3, .3, 'paint', { pos: [0, y, z], color: '#e9e9e6' }); for (let i = 0; i < 5; i++) k.box(.28, .28, 6, 'paint', { pos: [-7 + i * 3.5, y, 0], color: '#e9e9e6' }); } });
}
function councilHall(k) {                                                          // 도청 회의실: white, brown glass stair tower in the middle
  k.at(96.3, 17, -2.63, () => { const D = 27.5, z = D / 2; k.block(0, 0, 17, D); k.box(17, 9.2, D, 'brickpaint', { color: '#ecebe5' }); k.box(17.3, .35, D + .3, 'plaster', { pos: [0, 9.1, 0], color: '#e6e4dd' }); k.box(6.4, 11.6, 2, 'brickpaint', { pos: [0, 0, z], color: '#ecebe5' }); k.box(6.9, .3, 2.5, 'plaster', { pos: [0, 11.5, z], color: '#e6e4dd' }); for (let i = 0; i < 5; i++) for (let f = 0; f < 4; f++) k.window_(-2 + i * 1.0, 3 + f * 1.9, z + 1.12, .96, 1.85, { frame: '#4a3526', bars: 0, i: 2, far: true }); k.shopfront({ x: 0, z: z + 1.1, w: 4, h: 2.7, kind: 'pharmacy', signH: .05 }); for (const s of [-1, 1]) for (const y of [1, 4.2, 6.9]) k.window_(s * 5.7, y, z + .12, 2, 1.7, { frame: WARM, lit: k.random() < .3 }); for (let i = 0; i < 6; i++) for (const y of [1, 4.2, 6.9]) k.window_(8.62, y, -11 + i * 4.4, 1.9, 1.7, { frame: WARM, ry: Math.PI / 2, far: true }); });
}
function sangmu(k) {                                                               // 상무관, low hall with a blue roof
  k.at(64, -62.5, .52, () => { const z = 10.2; k.block(0, 0, 30, 21); k.box(30, 7.6, 20, 'plaster', { color: '#dbe3e8' }); k.box(31, .9, 21.4, 'paint', { pos: [0, 7.5, 0], color: '#e4e9ea' }); const s = new k.THREE.Shape([[-10.8, 0], [10.8, 0], [0, 2]].map((p) => new k.THREE.Vector2(...p))); k.add(new k.THREE.ExtrudeGeometry(s, { depth: 31, bevelEnabled: false }).translate(0, 0, -15.5), 'paint', { pos: [0, 8.35, 0], rot: Math.PI / 2, color: '#3f6fa3' }); for (let i = 0; i <= 6; i++) k.box(.5, 7.5, .7, 'concrete', { pos: [-14.6 + i * 4.87, 0, z], color: '#aeb9bf' }); for (let i = 0; i < 6; i++) { const x = -12.2 + i * 4.87; k.window_(x, 5.6, z, 4.2, 1.5, { bars: 3, i: 4 }); if (i === 2 || i === 3) continue; k.window_(x, 1, z, 4.2, 1.9, { bars: 3, i: 2 }); } k.shopfront({ x: .05, z: z + .2, w: 9, h: 3, kind: 'pharmacy', signH: .05 }); k.box(10, .3, 2.6, 'concrete', { pos: [0, 3, z + 1], color: '#8d9297' }); k.sign('상무관', { y: 3.5, z: z + .5, w: 2.6, h: .7, style: 'paint', bg: '#dbe3e8', fg: '#22303c', depth: .04 }); k.light(0, 2.5, z + 2.5, '#ffe2b6', 16, 12); });
}
function bell(k) {                                                                 // 민주의 종각
  k.at(13.5, -55, .5, () => {
    k.box(14.5, 1.5, 14.5, 'granite', { color: '#cfcac0' }); k.pavilion({ w: 8.6, d: 8.6, h: 4.4, base: 1.7, n: [4, 4], paint: 'dancheong', over: 3, roofH: 4.2, rail: true, steps: false });
    for (let i = 0; i < 9; i++) k.box(4, 1.7 * (9 - i) / 9.5, .36, 'granite', { pos: [0, 0, 7.35 + i * .36], color: '#d6d1c7' }); k.floor(0, 0, 14.5, 14.5, 1.55); k.floor(0, 8.8, 4, 3.3, 1.7, { to: 0 }); for (const s of [-1, 1]) { k.add(new k.THREE.ExtrudeGeometry(new k.THREE.Shape([[0, 0], [3.7, 0], [3.7, .5], [0, 2.3]].map((p) => new k.THREE.Vector2(...p))), { depth: .42, bevelEnabled: false }).translate(0, 0, -.21), 'granite', { pos: [s * 2.2, 0, 7.25], rot: -Math.PI / 2, color: '#d6d1c7' }); k.block(s * 2.2, 9, .42, 3.6); }
    const rail = (a, b, l, q) => { k.at(a, b, q, () => { for (const y of [1.55, 2.3]) k.box(l, .14, .2, 'granite', { pos: [0, y, 0], color: '#dedad1' }); for (let i = 0; i <= l / 1.4; i++) k.cyl(.12, .09, .62, 'granite', { pos: [-l / 2 + i * 1.4, 1.68, 0], seg: 8, color: '#dedad1' }); k.block(0, 0, l, .25, 0, 0, 3); }); }; rail(-4.7, 7.1, 5, 0); rail(4.7, 7.1, 5, 0); rail(0, -7.1, 14.4, 0); rail(-7.1, 0, 14.4, Math.PI / 2); rail(7.1, 0, 14.4, Math.PI / 2);
    const P = [[.02, 3.3], [.55, 3.28], [.95, 3.05], [1.12, 2.5], [1.28, 1.4], [1.34, .5], [1.3, .1], [1.34, 0], [1.2, 0]].map((p) => new k.THREE.Vector2(...p)); k.add(new k.THREE.LatheGeometry(P, 30), 'metal!', { pos: [0, 2.2, 0], color: '#4b4f4a' }); for (const [y, r] of [[2.35, 1.36], [4.9, 1.16], [5.15, 1.0]]) k.add(new k.THREE.TorusGeometry(r, .035, 6, 32).rotateX(1.57), 'metal!', { pos: [0, y, 0], color: '#6b6a5c' }); k.cyl(.12, .2, .7, 'metal!', { pos: [0, 5.45, 0], color: '#c9a33f' }); k.add(new k.THREE.CylinderGeometry(.17, .17, 2.6, 14).rotateX(1.57), 'wood!', { pos: [0, 3.1, 3], color: '#c98548' }); for (const z of [2.1, 3.9]) k.cyl(.02, .02, 3, 'fabric!', { pos: [0, 3.2, z], color: '#eee' }); k.blockCircle(0, 0, 1.6);
    k.sign('民主의 鐘閣', { y: 6.0, z: 5.0, w: 2.4, h: .72, style: 'wood', bg: '#1c1a18', fg: '#efe9da', font: '"AppleMyungjo","Nanum Myeongjo",serif' }); for (const s of [-1, 1]) for (const z of [-3, 3]) { k.light(s * 3, 5.6, z, '#ffd08a', 24, 13, { spec: z > 0 }); k.glow(s * 3.4, 2.1, z, '#ffd08a', .8); }
  });
}
function jeonil(k) {                                                               // 전일빌딩245: ten floors, white grid
  const face = (ax, az, bx, bz, n, o) => { const L = Math.hypot(bx - ax, bz - az), rot = Math.atan2(-(bz - az), bx - ax); k.at((ax + bx) / 2, (az + bz) / 2, rot, () => { for (let f = 0; f < 10; f++) { const y = f * 3.85 + 1; k.box(L + .2, .34, .5, 'plaster', { pos: [0, y - .42, .1], color: '#efefeb', shadow: false }); for (let i = 0; i < n; i++) { const x = -L / 2 + L * (i + .5) / n; if (o && Math.abs(x - o) < 4.4) continue; f ? k.window_(x, y, .14, L / n - .75, 2.15, { far: true, lit: k.random() < .12 }) : 0; } } for (let i = 0; i <= n; i++) k.box(.55, 39, .42, 'plaster', { pos: [-L / 2 + L * i / n, 0, .1], color: '#e6e6e1', shadow: false }); k.shopfront({ x: 0, z: .3, w: L - 1, h: 3.6, kind: 'shut', signH: .1 }); }); };
  k.prism([[-89, -101], [-43, -65], [-17, -88], [-63, -136]], 39, 'plaster', { color: '#e9e9e5' }); k.world.box(-53, -98, 58, 36, -.66);
  face(-89, -101, -43, -65, 15); face(-43, -65, -17, -88, 9, 3);
  k.at(-30, -76.5, .724, () => { k.box(7.5, 43, 3, 'plaster', { pos: [3, 0, .6], color: '#f0f0ec' }); k.sign('전일빌딩245', { x: 3, y: 36, z: 2.25, w: 6.6, h: 1.5, style: 'letters', bg: '#f0f0ec', fg: '#2b3138', glow: false }); for (let f = 1; f < 10; f++) k.window_(3, f * 3.85 + 1, 2.24, 1.4, 1.5, { far: true, lit: f % 4 === 1 }); });
  k.at(-85.5, -98.2, -.664, () => k.box(2.4, 39, .6, 'paint', { pos: [-1.6, 0, .4], color: '#e9cf2a' })); k.at(-60, -98, .724, () => { k.box(9, 4, 8, 'plaster', { pos: [0, 39, 0], color: '#deded9' }); });
}
function clock(k) {                                                                // 시계탑
  k.at(-20.5, -38.5, .9, () => { k.box(2.6, .5, 2.6, 'granite', { color: '#c9c4ba' }); const g = new k.THREE.CylinderGeometry(.72, 1.0, 8.6, 4).rotateY(Math.PI / 4).translate(0, 4.3, 0); k.add(g.toNonIndexed(), 'granite', { pos: [0, .5, 0], color: '#bdb8ae' }); const t = k.canvas(128, 128, (x) => { x.fillStyle = '#f4f2ea'; x.fillRect(0, 0, 128, 128); x.strokeStyle = '#222'; x.lineWidth = 5; x.beginPath(); x.arc(64, 64, 56, 0, 7); x.stroke(); for (let i = 0; i < 12; i++) { const a = i * .5236; x.beginPath(); x.moveTo(64 + Math.cos(a) * 46, 64 + Math.sin(a) * 46); x.lineTo(64 + Math.cos(a) * 52, 64 + Math.sin(a) * 52); x.stroke(); } x.lineWidth = 6; x.beginPath(); x.moveTo(64, 64); x.lineTo(80, 40); x.moveTo(64, 64); x.lineTo(64, 20); x.stroke(); }), m = k.own(new k.THREE.MeshStandardMaterial({ map: t, emissive: '#fff', emissiveMap: t, emissiveIntensity: 0 })); m.userData = { glow: .8, day: 0, snow: 0 }; k.glowMats.push(m); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; k.add(new k.THREE.CircleGeometry(.42, 24), m, { pos: [Math.sin(a) * .56, 8, Math.cos(a) * .56], rot: a, shadow: false }); } k.blockCircle(0, 0, 1.5); });
}
