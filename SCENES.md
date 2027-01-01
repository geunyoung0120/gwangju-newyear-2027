# Scene contract (API v1, frozen: additions only)

You write `src/scenes/<id>.js` (helpers in `src/scenes/<id>/*.js`). Touch nothing else. Reference: `src/scenes/minju.js`; small example: `src/scenes/_probe.js`.
Missing something in the kit? Build it in your scene with `kit.add`, or ask the `core` worker. Never edit kit or engine files.

## Run it
| What | Command |
| --- | --- |
| Dev page for one scene only | `node build.mjs <id>` → open `dist/dev/<id>.html` (file://). Hash options: `#time=night&crowd=40&q=low` |
| Captures, fps, budgets, console | `node tools/capture.mjs <id>` → `captures/<id>-day.png`, `-dusk`, `-night` |
| One angle | `node tools/capture.mjs <id> --times day --cam x,z,lookX,lookZ,lookY --tag gate --no-fps` |
| What costs triangles | add `--breakdown` |
| Phone / low quality | `--phone`, `--q low`. With the on-page controls: `--ui` |
| Start-screen picture (do this last, pick your best view) | `node tools/capture.mjs <id> --thumb dusk --cam x,z,lx,lz,ly` → `src/thumbs/<id>.jpg` |
| Contact sheet | `tools/sheet.sh captures/_x.png a.png b.png ...` |
| Walk, collision, tour speed, captions, memory | `node tools/check.mjs <id>` (must print no FAIL) |
| Several angles at once | `tools/views.sh <id> day:gate:x,z,lx,lz,ly night:tree:…` → `captures/_<id>-views.png` |
| Release with finished scenes | `node build.mjs --release minju,chungjang` → `dist/gwangju-newyear.html` (written to a temp file, then renamed) |
| Every scene, memory check | `node tools/capture.mjs --all` |

The command exits 1 on a budget or console problem. Headless Chrome uses its own temp profile, so parallel runs are safe; fps is only meaningful when nothing else is capturing.

## Export shape
```js
export default {
  meta: {
    id: 'minju', name: '5·18민주광장', vibe: '번화가',           // 번화가 | 중간 | 시골
    lat: 35.147, lng: 126.919,
    bounds: [x0, z0, x1, z1],                                    // where the visitor may walk, metres
    area: [x0, z0, x1, z1],                                      // painted ground + light bake; default bounds + 60. Keep the longer side <= 260
    spawn: { x: 20, z: 37, look: [6, -20, .03] },                // look: [x, z, pitch?]
    fog: 1,                                                      // haze multiplier, .5 clear ... 1.6 thick
    crowd: { day: 70, dusk: 85, night: 60, max: 240, basis: '추정입니다. …' },   // optional level: '붐빔' | '보통' | '한산'; people IN THE SCENE; say what the estimate rests on
    open: { short: '늘 열려 있음', status: '…' },                // short <= 14 characters; never state an unknown as known
    decorations: '…', tip: '…(둘이서 가면)',
    spots: [{ x, z, r: 8, title: '분수대', text: '…' }],          // 2-3; the caption shows inside radius r
    tour: [[x, z, lookX, lookZ, lookY], …], tourSeconds: 36,     // 30-40 s, at most 1.8 m/s; the route ignores colliders, so keep it clear
    sources: [{ label: '…', url: '…' }],
  },
  build(kit, world) { …; return { update(dt, t) {}, dispose() {} } },   // return value optional
};
```
No work at module level: `build` runs when the visitor picks the place, everything is disposed on leaving. Korean for all `meta` text. Facts: FACTS.md.

## Coordinates
Metres. **x east, z south, y up.** Put the origin near the middle. `rot` is yaw in radians; `rot 0` faces **+z**, `rot = Math.atan2(dx, dz)` faces direction (dx, dz). Vehicles are the exception: their front is local +x.

## Kit
### Ground (once, first)
```js
const g = kit.ground({ base: 'granite', snow: .75, height: (x, z) => 0 });   // base: granite | paver | asphalt | soil
//   optional tints: granite, paver, soil ('#hex'), laying (radians of the slabs)
g.zone('soil', { poly: [[x,z],…] });           // shapes: {poly} | {path, width} | {circle:[x,z,r]} | {ring:[x,z,r0,r1]}
g.road([[x,z],…], { width: 7, lanes: 2 });      // asphalt, wheel tracks, slush, lane paint (centre: null = none)
g.crosswalk(x, z, rot, length);
g.tread({ path: [[x,z],…], width: 3 }, .8, { wet: .2 });   // footprints and packed snow: use on EVERY walking route
g.snow({ circle: [x,z,3] }, .2);                // 0 swept … 1 deep
g.slush(shape, .7); g.paint(shape, '#e8e8e2');
```
With `height`, people, trees, lamps and the visitor follow the slope. Other props sit at y 0 of `at()`: pass the height as its last argument.

### Placing things
```js
kit.at(x, z, rot, () => { … local coordinates … }, y);      // nestable; lights, signs and colliders follow
kit.box(w, h, d, mat, { pos: [x, y, z], rot, color, shadow: false });   // pos = bottom centre, so for cyl
kit.cyl(r0, r1, h, mat, { pos, color, seg }); kit.tube(pts3, r, mat, {…}); kit.prism([[x,z],…], h, mat, { color });
kit.add(anyBufferGeometry, mat, { pos, rot, scale, color });
```
`mat`: **textured** `plaster concrete brick redbrick tilefac stonewall wood granite paving bark brickpaint` (UVs in metres; `color` tints; `redbrick` and `stonewall` carry their own hue, so tint those near white) · **plain** `metal steel paint matte rubber carpaint glass fabric giwa` · **lit at night** `glow:#ffd9a0`. Append `!` to keep snow off (`wood!`).
All of these merge into one or two draw calls. Snow settles by itself on upward faces that are open to the sky, never under roofs. Any own `MeshStandardMaterial` gets snow and lamp light too: set `m.userData.snow` 0..1, register with `kit.own(m)`, add with `kit.add(geo, m)`.
Text and pictures: `kit.sign` (shared atlas) or `kit.canvas(w, h, (ctx, w, h) => …)` (1024 px at most, `kit.own`ed for you).

### Collision
`kit.block(x, z, w, d, rot)`, `kit.blockCircle(x, z, r)`, `world.wall([[x,z],…], thickness)`; walkable decks and stairs: `kit.floor(x, z, w, d, y, { to })` (`to` = height at the local +z end). Kit props bring their own colliders.

### Ready-made
```js
kit.building({ x, z, rot, w, d, floors, wall: 'tilefac', color: '#d8d2c6', win: 'grid',   // grid | strip | curtain | none
  shops: [{ name: '국밥', sub: '', kind: 'food', bg: '#b3261e', fg: '#fff', awning: '#7c2f2a', w: 1 }],   // cafe food clothes mart phone bar pharmacy shut
  signs: [{ text: '치과', floor: 2 }], blade: ['노래방'], lit: .4, far: true });            // far: painted windows, use beyond ~60 m
kit.streetRow([x,z], [x,z], { depth: 10, floors: [2, 5], names: ['국밥', { name: '꽃집', kind: 'clothes' }], seed, far });   // fronts face RIGHT of a→b
kit.shopfront({ x, z, w, h, kind, name, … }); kit.window_(x, y, z, w, h, { lit, bars, ry });
kit.sign('글자', { x, y, z, rot, w, h, bg, fg, style, vertical, double });   // style: box | letters | wood | banner | paint
kit.backdrop({ towers: 20, ridge: 90, r0: 200, r1: 330 });                  // far apartments and hills in the haze
kit.hanok({ x, z, rot, bays: 4, bay: 2.4, d: 4.6, type: 'paljak', open: [1], shop: '찻집' });   // type: paljak | gable | hip
kit.giwaRoof({ x, y, z, w, d, h, type }); kit.hanokWall([[x,z],…], { h: 1.7 }); kit.pavilion({ x, z, w, d, h, base, n: [2, 2], paint: 'wood' });
kit.tree(kind, x, z, { h, wrap });      // bare street pine conifer broad shrub; wrap: 'knit' or '#hex' trunk cover
kit.hedge(pts, { h, w }); kit.reeds(x, z, { r, n }); kit.snowBank(pts, { h, w, dirt }); kit.snowman(x, z, { rot });
kit.lamp(x, z, { style, h, rot });      // park | street | plaza | hanji
kit.floodMast(x, z, rot); kit.string([x,y,z], [x,y,z], { sag, color, colors, twinkle }); kit.lightWire(pts3, { color, closed });
kit.xmasTree(x, z, { h, r, led: ['#fff3d6'] });
kit.stall(x, z, rot, { name: '붕어빵', kind: 'bungeo', color });            // bungeo tteok fruit fish goods
kit.canopy(x, z, rot, { w, d, walls: ['back'] }); kit.steam(x, y, z, { size, h });
kit.car(x, z, rot, { kind, color });    // sedan suv hatch van taxi bus
kit.traffic(pts, { n: 4, speed: 7, kinds });
kit.bench kit.bin kit.cone kit.barricade (x, z, rot); kit.fence(pts, { h }); kit.bollards(pts); kit.flagpole(x, z); kit.banner('글자', { x, z, rot, w });
kit.busStop(x, z, rot, { name }); kit.metroEntrance(x, z, rot, { name, no, num });
```
### Light
`kit.light(x, y, z, color, power, range)` lights the surroundings after dark and is baked, so use as many as you like (power: bulb 8, shop 20, park lamp 36, street lamp 110). `kit.glow(x, y, z, color, size)` is the visible halo. Kit lamps, signs and shops bring both. Do not add three.js lights.

### People
```js
kit.crowd.path([[x,z],…], { width: 2, weight: 1, loop: false })   // walkers, both directions
         .stand(x, z, n, { face: [x,z], r: .75, pose });          // pose: 0 loose 1 pockets 2 phone 3 umbrella 4 hands warm
```
Define enough paths and groups for `crowd.max`; the engine shows as many as the slider asks.

### Motion
`kit.onUpdate((dt, t, camera) => …)`; `kit.rng(seed)` for repeatable randomness, never `Math.random`. `kit.THREE` is the three namespace.

## Budgets (default quality, 1440x900, worst view)
150 draw calls, 400k triangles (shadow pass included), your code 60 KB minified, whole release 8 MB. Textures 1024 px at most; one shadow light (the engine's); no image files without a clear CC0 or public-domain licence. Put quality near the eye: paths, snow edges, signs, light. Use `far: true` and `shadow: false` away from it. Each tree kind costs 2-4 calls, each vehicle in `traffic` 1-2.

## Before you report
Look at day, dusk and night, from the spawn and from two other angles. Check: real layout and proportions, treads on every route, warm windows at dusk, no floating or buried props, nobody walking through walls, three captions, tour clear of obstacles, clean console. No real brand logos or names of small shops. Say honestly what is guessed.
