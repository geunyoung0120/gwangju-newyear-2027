import { Engine, TIMES } from './engine/engine.js';
import { makeUI, CSS } from './engine/ui.js';
import './engine/hook.js';
import scenes, { thumbs } from 'scenes';

const q = new URLSearchParams(location.hash.slice(1)), st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
const errs = []; addEventListener('error', (e) => errs.push(e.message)); addEventListener('unhandledrejection', (e) => errs.push(String(e.reason?.stack ?? e.reason)));
let ui = () => {}; const eng = new Engine(document.getElementById('v'), { onState: (k, v) => ui(k, v), quality: q.get('q') ?? undefined });
const go = async (id) => { const s = scenes.find((x) => x.meta.id === id) ?? scenes[0]; if (!q.has('shot')) history.replaceState(null, '', '#scene=' + s.meta.id); await eng.load(s); };
ui = makeUI(document.getElementById('ui'), eng, scenes, go, thumbs, () => { eng.unload(); history.replaceState(null, '', location.pathname); ui('start', true); });
if (q.has('shot')) document.body.classList.add('shot');
window.__gj = { eng, scenes, errs, go, TIMES, ready: false };
(async () => {
  try { await eng.init(); const t = q.get('time'); if (t) eng.hour = TIMES[t] ?? +t; const one = q.get('scene') ?? (scenes.length === 1 && scenes.dev ? scenes[0].meta.id : null); if (!one) { ui('start', true); window.__gj.ready = true; return; } await go(one); if (q.get('crowd')) eng.setCrowd(+q.get('crowd')); if (q.has('tour')) eng.tour(); window.__gj.ready = true; }
  catch (e) { console.error(e); errs.push(String(e.stack ?? e)); ui('error', '장면을 여는 중 문제가 생겼습니다. 최신 브라우저에서 다시 열어 주세요.'); }
})();
