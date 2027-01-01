// kit test yard, not part of the product
export default { meta: { id: '_probe', name: '시험장', vibe: '중간', bounds: [-60, -60, 60, 60], spawn: { x: 0, z: 22, look: [0, 0, 0] }, tour: [[0, 22, 0, 0], [0, 10, 10, 0]], crowd: { day: 60, dusk: 80, night: 60, max: 200, basis: '시험' }, open: { status: '시험' }, decorations: '-', tip: '-', spots: [], sources: [], lat: 0, lng: 0 },
  build(k) {
    const g = k.ground({ base: 'granite', snow: .75 }); g.road([[-120, 30], [120, 30]], { width: 9, lanes: 2 }); g.tread({ path: [[-60, 12], [60, 12]], width: 4 }, .9, { wet: .4 }); g.tread({ path: [[0, 40], [0, -20]], width: 3 }, .7);
    k.streetRow([-40, -14], [6, -14], { names: ['국밥', '커피', '분식', '옷가게', '약국'], floors: [2, 5] }); k.hanok({ x: 22, z: -10, bays: 4, open: [1], shop: '찻집' }); k.pavilion({ x: 38, z: 0, w: 6, d: 6, h: 3.6, base: 1.2, paint: 'dancheong', n: [3, 3] });
    k.xmasTree(-14, 2, { h: 12 }); k.stall(6, 6, 0, { name: '붕어빵' }); k.stall(10, 6, 0, { name: '떡볶이', kind: 'tteok', color: '#3a6ea5' }); let x = -30; for (const t of ['bare', 'street', 'pine', 'conifer', 'broad', 'shrub']) { k.tree(t, x, 8); x += 6; }
    x = -24; for (const t of ['sedan', 'suv', 'hatch', 'van', 'taxi']) { k.car(x, 27, 0, { kind: t }); x += 7; } k.car(20, 33, 0, { kind: 'bus' }); for (const s of ['park', 'street', 'plaza', 'hanji']) { k.lamp(x - 8, 18, { style: s }); x += 5; } k.string([-10, 5, 10], [10, 5, 10]); k.snowBank([[-30, 24], [30, 24]]); k.snowman(3, 15);
    k.crowd.path([[-50, 12], [50, 12]], { width: 2.2 }).path([[0, 38], [0, -10]], { width: 1.5 }).stand(5, 9, 3).stand(-10, 9, 4, { face: [-14, 2] });
  } };
