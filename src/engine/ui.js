// Korean on-page controls. Plain DOM, no framework.
import { TIMES } from './engine.js'; import { makeAlbum, ALBUM_CSS } from './album.js';
const h = (t, a = {}, ...c) => { const e = document.createElement(t); for (const [k, v] of Object.entries(a)) k.startsWith('on') ? e.addEventListener(k.slice(2), v) : k === 'html' ? e.innerHTML = v : v === true ? e.setAttribute(k, k.startsWith('aria') ? 'true' : '') : v != null && v !== false && e.setAttribute(k, v); e.append(...c.filter((x) => x != null)); return e; };
const hh = (v) => `${Math.floor(v)}:${String(Math.round((v % 1) * 60 / 5) * 5 % 60).padStart(2, '0')}`;
const VIBE = { 번화가: '번화가', 중간: '중간', 시골: '시골' };

const LEVEL = (c) => c.level ?? (Math.max(c.day, c.dusk) >= 110 ? '붐빔' : Math.max(c.day, c.dusk) >= 45 ? '보통' : '한산');
export function makeUI(root, eng, scenes, go, thumbs = {}, leave) {
  const $ = {}; const btn = (t, f, a) => h('button', { type: 'button', onclick: f, ...a }, t);
  $.pick = btn('다른 곳 고르기', () => leave(), { class: 'back' }); let vibe = '모두';
  const card = ({ meta: m }) => h('li', {}, h('button', { type: 'button', class: 'card', onclick: () => enter(m.id) }, thumbs[m.id] ? h('img', { src: thumbs[m.id], alt: '', width: 640, height: 400 }) : h('i', { class: 'noimg' }), h('span', { class: 'cb' }, h('b', {}, m.name), h('span', {}, `${m.vibe} · 사람 ${LEVEL(m.crowd)}(추정)`), h('span', {}, m.open.short ?? m.open.status))));
  const list = h('ul', { class: 'cards' }), fil = h('div', { class: 'row fil', role: 'group', 'aria-label': '분위기로 고르기' });
  const draw = () => { const L = scenes.filter((s) => vibe === '모두' || s.meta.vibe === vibe); list.replaceChildren(...L.map(card)); fil.replaceChildren(...['모두', '번화가', '중간', '시골'].filter((v) => v === '모두' || scenes.some((s) => s.meta.vibe === v)).map((v) => btn(v, () => { vibe = v; draw(); }, { 'aria-pressed': v === vibe }))); }; draw();
  // Map: whole city on the left, the walkable centre enlarged on the right. True lat/lng, north up.
  const enter = (id) => { $.lock(); go(id); }, IN = [126.9035, 126.9325, 35.1335, 35.1545], ALL = [126.725, 127.035, 35.045, 35.25], inn = (m) => m.lng > IN[0] && m.lng < IN[1] && m.lat > IN[2] && m.lat < IN[3];
  const at = (m, B) => `left:${((m.lng - B[0]) / (B[1] - B[0]) * 100).toFixed(1)}%;top:${((B[3] - m.lat) / (B[3] - B[2]) * 100).toFixed(1)}%`;
  const pin = (B) => ({ meta: m }) => h('button', { type: 'button', class: `pin v${{ 번화가: 1, 중간: 2, 시골: 3 }[m.vibe]}${m.id === 'chungjang' || m.lng > B[0] + (B[1] - B[0]) * .68 ? ' lft' : ''}`, style: at(m, B), onclick: () => enter(m.id) }, h('i'), h('span', {}, m.name.split(/[·+] ?(?=[가-힣1])/)[0].trim().replace(/^5$/, '5·18민주광장')));
  const box = h('div', { class: 'zone', style: `left:${(IN[0] - ALL[0]) / (ALL[1] - ALL[0]) * 100}%;top:${(ALL[3] - IN[3]) / (ALL[3] - ALL[2]) * 100}%;width:${(IN[1] - IN[0]) / (ALL[1] - ALL[0]) * 100}%;height:${(IN[3] - IN[2]) / (ALL[3] - ALL[2]) * 100}%` }, h('span', {}, '도심'));
  const maps = h('div', { class: 'maps' }, h('figure', {}, h('div', { class: 'map city' }, box, ...scenes.filter((x) => !inn(x.meta)).map(pin(ALL))), h('figcaption', {}, '광주 전체, 위쪽이 북쪽')), h('figure', {}, h('div', { class: 'map' }, ...scenes.filter((x) => inn(x.meta)).map(pin(IN))), h('figcaption', {}, '도심 확대, 서로 걸어서 오갈 만한 거리')));
  const album = makeAlbum(h, scenes, () => { if (!root.classList.contains('home')) $.lock(); }); let cur = null;
  $.start = h('main', { class: 'start', hidden: true }, h('div', { class: 'sin' }, h('h1', {}, '오늘 광주, 어디로 걸을까'), h('p', {}, '2027년 1월 1일 금요일, 눈 오는 새해 첫날입니다. 장소를 골라 미리 걸어 보세요. 사람 수는 모두 추정입니다.'), h('div', { class: 'row abtn' }, btn('실제 사진 앨범 보기', () => album.open())), maps, fil, list, h('footer', {}, '실제 장소를 참고해 줄여 만든 3D 재현입니다. 가게 이름과 일부 건물, 장식의 모양은 지어낸 것이고, 영업과 통제 여부는 가기 전에 확인하세요. 건물 배치 일부 © OpenStreetMap contributors, 재질 사진 Poly Haven(CC0).')));
  $.title = h('h1'); $.status = h('p', { class: 'st' });
  $.cap = h('div', { class: 'cap', role: 'status', hidden: true }); $.load = h('div', { class: 'load' }, h('div', {}, '눈길을 준비하는 중…'));
  $.hour = h('input', { type: 'range', min: 8, max: 22, step: .25, 'aria-label': '시각', oninput: () => { eng.setHour(+$.hour.value); } }); $.hourV = h('output');
  $.crowd = h('input', { type: 'range', min: 0, step: 1, 'aria-label': '사람 수', oninput: () => eng.setCrowd(+$.crowd.value) }); $.crowdV = h('output');
  $.snow = h('input', { type: 'range', min: 0, max: 1, step: .05, value: eng.snowfall, 'aria-label': '내리는 눈', oninput: () => eng.setSnow(+$.snow.value) });
  $.times = Object.entries({ 낮: 'day', 해질녘: 'dusk', 밤: 'night' }).map(([n, k]) => btn(n, () => { eng.setHour(TIMES[k]); }, { 'data-h': TIMES[k] }));
  $.q = h('select', { 'aria-label': '화질', onchange: () => eng.setQuality($.q.value) }, ...[['low', '가볍게'], ['mid', '보통'], ['high', '선명하게']].map(([v, n]) => h('option', { value: v }, n))); $.q.value = eng.quality;
  $.tour = btn('자동 산책', () => eng.touring ? eng.player.stopTour() : eng.tour(), { class: 'main' });
  $.info = h('section', { class: 'info', hidden: true });
  const tog = (e) => { e.hidden = !e.hidden; };
  $.set = h('section', { class: 'set', hidden: matchMedia('(max-width: 760px)').matches },
    h('div', { class: 'row times', role: 'group', 'aria-label': '시간대' }, ...$.times), h('label', {}, h('span', {}, '시각'), $.hour, $.hourV), h('label', {}, h('span', {}, '사람'), $.crowd, $.crowdV),
    h('div', { class: 'row small' }, btn('1월 1일 예상으로', () => eng.resetCrowd())), h('label', {}, h('span', {}, '눈발'), $.snow, h('output')), h('label', {}, h('span', {}, '화질'), $.q, h('output')));
  $.snd = btn('소리 켜기', () => { $.snd.textContent = eng.audio.toggle() ? '소리 끄기' : '소리 켜기'; });
  $.hint = h('p', { class: 'hint' }, matchMedia('(pointer: coarse)').matches ? '왼쪽 원으로 걷고, 화면을 밀어 둘러보세요' : 'WASD 걷기 · 마우스 둘러보기 · Shift 빨리 · 1 낮 2 해질녘 3 밤 · T 자동 산책 · I 정보 · P 실제 사진 · C 조절 · Esc 다른 곳 고르기');
  const pad = h('div', { class: 'pad', 'aria-hidden': 'true' }, h('i')), nub = pad.firstChild; let pid = null;
  const mv = (e) => { if (e.pointerId !== pid) return; const r = pad.getBoundingClientRect(); let x = (e.clientX - r.x) / r.width * 2 - 1, y = (e.clientY - r.y) / r.height * 2 - 1; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } eng.player.stick = { x, y }; nub.style.transform = `translate(${x * 34}px,${y * 34}px)`; };
  pad.addEventListener('pointerdown', (e) => { pid = e.pointerId; pad.setPointerCapture(pid); eng.player.stopTour(); mv(e); }); pad.addEventListener('pointermove', mv); for (const n of ['pointerup', 'pointercancel']) pad.addEventListener(n, () => { pid = null; eng.player.stick = { x: 0, y: 0 }; nub.style.transform = ''; });
  root.append(h('header', {}, h('div', { class: 'ttl' }, $.title, $.status), $.pick), $.cap, $.info, h('div', { class: 'dock' }, $.set, h('div', { class: 'row bar' }, $.tour, btn('이곳 정보', () => tog($.info)), btn('실제 사진', () => { free(); album.open(cur); }), btn('조절', () => tog($.set)), $.snd)), pad, $.hint, h('i', { class: 'dot', 'aria-hidden': 'true' }), $.start, $.load, album.el); $.load.hidden = true;
  // Pointer: hidden and centred while walking. Esc (or losing the lock) returns to the place list; C frees the cursor for the controls.
  const cv = eng.r.domElement, mouse = matchMedia('(pointer: fine)').matches, home = () => root.classList.contains('home'); let keep = false;
  const lock = (again = true) => { if (!mouse || document.pointerLockElement === cv) return; document.activeElement?.blur?.(); const bad = () => { if (again) setTimeout(() => { if (!home() && !document.body.classList.contains('free')) lock(false); }, 1400); }; try { cv.requestPointerLock()?.catch?.(bad); } catch { bad(); } };
  const free = () => { document.body.classList.add('free'); if (document.pointerLockElement) { keep = true; document.exitPointerLock(); } };
  $.lock = () => { document.body.classList.remove('free'); lock(); };
  document.addEventListener('pointerlockchange', () => {
    const on = document.pointerLockElement === cv; root.classList.toggle('locked', on); document.body.classList.toggle('locked', on); eng.player.edge = 0;
    if (on) { document.body.classList.remove('free'); if (home()) { keep = true; document.exitPointerLock(); } return; }
    if (keep) { keep = false; return; } setTimeout(() => { if (document.hasFocus() && !document.hidden && !home()) leave(); }, 80);
  });
  cv.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') document.body.classList.remove('free'); });
  addEventListener('keydown', (e) => {
    if (album.key(e)) return; if (home() || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return; const c = e.code;
    if (c === 'Escape') { leave(); } else if (c === 'KeyC') { if (document.body.classList.contains('free')) $.lock(); else { $.set.hidden = false; free(); } }
    else if (c === 'KeyI') tog($.info); else if (c === 'KeyP') { free(); album.open(cur); } else if (c === 'KeyT') $.tour.click(); else if (/^Digit[123]$/.test(c)) $.times[c[5] - 1].click();
  });
  if (!mouse) setTimeout(() => $.hint.classList.add('off'), 9000);
  return (k, v) => {
    if (k === 'start') { if (v && document.pointerLockElement) { keep = true; document.exitPointerLock(); } document.body.classList.remove('free'); $.start.hidden = !v; root.classList.toggle('home', !!v); $.load.hidden = true; }
    if (k === 'loading') { cur = v.id; $.start.hidden = true; root.classList.remove('home'); $.load.hidden = false; $.load.firstChild.textContent = `${v.name}, 눈길을 준비하는 중…`; }
    if (k === 'loaded') {
      $.load.hidden = true; $.title.textContent = v.name; $.status.textContent = `${VIBE[v.vibe] ?? v.vibe} · ${v.open.short ?? v.open.status}`; $.crowd.max = Math.max(v.crowd.max ?? v.crowd.day * 3, v.crowd.day + 1, v.crowd.night + 1); $.crowd.max = Math.min(eng.crowdMax, $.crowd.max);
      const L = (t, b) => [h('h2', {}, t), h('p', {}, b)]; $.info.replaceChildren(...L('오늘 여나요', v.open.status), ...L('사람은 얼마나', v.crowd.basis), ...L('장식', v.decorations), ...L('둘이서 가면', v.tip), h('h2', {}, '근거'), h('ul', {}, ...v.sources.map((s) => h('li', {}, h('a', { href: s.url, target: '_blank', rel: 'noreferrer' }, s.label))))); eng.updateCrowd();
    }
    if (k === 'hour') { $.hour.value = v; $.hourV.textContent = hh(v); $.times.forEach((b) => b.setAttribute('aria-pressed', Math.abs(+b.dataset.h - v) < .2)); }
    if (k === 'crowd') { $.crowd.value = v; $.crowdV.textContent = `${v}명${eng.crowdK == null ? ' 예상' : ''}`; }
    if (k === 'quality') $.q.value = v; if (k === 'tour') $.tour.textContent = v ? '산책 멈추기' : '자동 산책';
    if (k === 'spot') { $.cap.hidden = !v; if (v) $.cap.replaceChildren(h('b', {}, v.title), h('span', {}, v.text)); }
    if (k === 'error') { $.load.hidden = false; $.load.firstChild.textContent = v; }
  };
}
export const CSS = `
:root{color-scheme:dark;--ink:#f3f0ea;--dim:#c2c5c9;--pane:rgba(22,26,32,.82);--line:rgba(255,255,255,.16);--warm:#f0b35e}
*{box-sizing:border-box}html,body{margin:0;height:100%;overflow:hidden;background:#aeb5be;font:15px/1.5 "Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",system-ui,sans-serif;color:var(--ink);word-break:keep-all}
#v,#v canvas{position:fixed;inset:0;width:100%;height:100%;display:block;touch-action:none;outline:none}
[hidden]{display:none!important}.dot{display:none;position:absolute;left:50%;top:50%;width:5px;height:5px;margin:-2.5px;border-radius:50%;background:rgba(255,255,255,.8);box-shadow:0 0 3px rgba(0,0,0,.6)}.locked .dot{display:block}#ui.locked .dock,#ui.locked .back{display:none}@media (pointer:fine){body:not(.free) #v canvas{cursor:none}}#ui{position:fixed;inset:0;pointer-events:none}#ui button,#ui select,#ui input,#ui section,#ui .pad,#ui a{pointer-events:auto}
header{position:absolute;left:max(16px,env(safe-area-inset-left));top:max(14px,env(safe-area-inset-top));right:16px;display:flex;justify-content:space-between;align-items:flex-start;gap:12px;text-shadow:0 1px 6px rgba(10,14,20,.75)}
h1{font-size:24px;line-height:1.25;margin:0;font-weight:700;text-wrap:balance}.st{margin:2px 0 0;font-size:14px}
button,select{font:inherit;font-size:14px;color:var(--ink);background:var(--pane);border:1px solid var(--line);border-radius:8px;padding:0 13px;min-height:40px;cursor:pointer;white-space:nowrap}button:hover,select:hover{border-color:rgba(255,255,255,.42)}:focus-visible{outline:2px solid var(--warm);outline-offset:2px}
button[aria-pressed=true]{background:var(--ink);color:#1b1f25}.main{background:var(--warm);color:#221604;border-color:transparent;font-weight:700}
.row{display:flex;gap:6px}.dock{position:absolute;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));display:flex;flex-direction:column;align-items:flex-end;gap:8px}
.set{background:var(--pane);border:1px solid var(--line);border-radius:12px;padding:12px 14px;width:312px}.times{margin-bottom:8px}.times button{flex:1}.set label{display:grid;grid-template-columns:38px 1fr 74px;align-items:center;gap:10px;min-height:34px;font-size:14px}.set output{text-align:right;font-variant-numeric:tabular-nums;color:var(--dim);font-size:13px}.set input{width:100%;accent-color:var(--warm);height:28px}.small{justify-content:flex-end}.small button{min-height:30px;font-size:13px;background:none;border:0;color:var(--dim);text-decoration:underline;text-underline-offset:3px;padding:0 2px}
.info{position:absolute;left:16px;top:84px;width:min(360px,calc(100vw - 32px));max-height:calc(100vh - 190px);overflow:auto;background:var(--pane);border:1px solid var(--line);border-radius:12px;padding:6px 16px 14px}.info h2{font-size:13px;color:var(--warm);margin:12px 0 2px;font-weight:600}.info p,.info ul{margin:0;font-size:14px;padding:0;list-style:none;overflow-wrap:anywhere}.info a{color:var(--ink)}
.cap{position:absolute;left:50%;bottom:104px;transform:translateX(-50%);max-width:min(440px,calc(100vw - 32px));background:var(--pane);border-radius:10px;padding:10px 16px;display:grid;gap:2px;font-size:14px}.cap b{font-size:16px}
.hint{position:absolute;left:16px;bottom:16px;margin:0;font-size:13px;text-shadow:0 1px 5px #10151c;transition:opacity .8s;max-width:44vw}.hint.off{opacity:0}
.home>:not(.start):not(.load){visibility:hidden}.start{position:absolute;inset:0;overflow:auto;background:#dfe3e8;color:#1d232b;pointer-events:auto}.sin{max-width:1120px;margin:0 auto;padding:clamp(28px,7vh,76px) 20px 48px}.start h1{font-size:clamp(28px,4.4vw,46px);line-height:1.15;letter-spacing:-.02em}.start p{margin:10px 0 24px;max-width:34em;font-size:16px;color:#47505b}.fil button{background:none;color:#1d232b;border-color:#9aa3ae}.fil button[aria-pressed=true]{background:#1d232b;color:#f3f0ea;border-color:#1d232b}.maps{display:grid;grid-template-columns:1.27fr 1fr;gap:20px;margin:0 0 26px}.maps figure{margin:0}.maps figcaption{font-size:13px;color:#47505b;margin-top:6px}.map{position:relative;height:clamp(250px,38vh,360px);border-radius:10px;background:#eef1f4;border:1px solid #c3cad2;overflow:hidden}.zone{position:absolute;border:1.5px solid #6a7480;border-radius:3px}.zone span{position:absolute;right:calc(100% + 5px);top:50%;transform:translateY(-50%);font-size:13px;color:#47505b;white-space:nowrap}#ui .pin{position:absolute;display:flex;align-items:center;gap:5px;min-height:32px;padding:0 8px;margin:-16px 0 0 -14px;background:none;border:0;color:#1d232b;font-size:13px;font-weight:600}#ui .pin.lft{transform:translateX(calc(-100% + 28px));flex-direction:row-reverse}#ui .pin:hover{text-decoration:underline;text-underline-offset:3px}.pin i{width:12px;height:12px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1px #1d232b55;background:#c2410c}.pin.v2 i{background:#b58309}.pin.v3 i{background:#2f6f5e}.start footer{margin-top:34px;font-size:13px;color:#47505b;max-width:60em}@media (max-width:760px){.maps{grid-template-columns:1fr}}.cards{list-style:none;padding:0;margin:18px 0 0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(300px,100%),1fr));gap:20px}#ui .card{display:block;width:100%;padding:0;overflow:hidden;text-align:left;white-space:normal;background:#f4f5f6;color:#1d232b;border:0;border-radius:10px}.card img,.noimg{display:block;width:100%;height:auto;aspect-ratio:16/10;object-fit:cover;background:#aeb5be}.card img{transition:transform .5s}.card:hover img{transform:scale(1.03)}.cb{display:grid;gap:1px;padding:12px 16px 14px;font-size:14px;color:#47505b}.cb b{font-size:19px;color:#1d232b}@media (prefers-reduced-motion:reduce){.card img{transition:none}}
.load{position:absolute;inset:0;display:grid;place-items:center;background:#aeb5be;color:#20262e;font-size:17px}
.pad{display:none;position:absolute;left:22px;bottom:84px;width:112px;height:112px;border-radius:50%;background:rgba(20,24,30,.34);border:1px solid rgba(255,255,255,.4);touch-action:none}.pad i{position:absolute;left:33px;top:33px;width:46px;height:46px;border-radius:50%;background:rgba(255,255,255,.72)}
@media (pointer:coarse){.pad{display:block}.hint{bottom:210px}}
@media (max-width:760px){h1{font-size:19px}.bar{flex-wrap:nowrap}.bar button{padding:0 10px}.cap{bottom:auto;top:92px;width:calc(100vw - 32px)}.set{width:min(312px,calc(100vw - 32px))}header select{max-width:42vw}}
@media (prefers-reduced-motion:reduce){.hint{transition:none}}
.abtn{margin:0 0 24px}.abtn button{background:#1d232b;color:#f3f0ea;border-color:#1d232b}
.shot #ui{display:none}` + ALBUM_CSS;
