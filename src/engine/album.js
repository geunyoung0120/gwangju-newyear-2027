// Real photos. Only openly licensed ones are embedded; news photos are linked, never copied.
import minju1 from '../assets/album/minju1.webp';
import minju2 from '../assets/album/minju2.webp';
import minju3 from '../assets/album/minju3.webp';
import minju4 from '../assets/album/minju4.webp';
import town from '../assets/album/town.webp';
import song1 from '../assets/album/song1.webp';
import song2 from '../assets/album/song2.webp';
import song3 from '../assets/album/song3.webp';
import jeung1 from '../assets/album/jeung1.webp';
import jeung2 from '../assets/album/jeung2.webp';
import jeung3 from '../assets/album/jeung3.webp';
import jeung4 from '../assets/album/jeung4.webp';
import snow from '../assets/album/snow.webp';
const PHOTOS = [{ src: minju1, at: "minju", date: "2009년 1월 11일", text: "눈 쌓인 옛 전남도청 앞", by: "Brandon Butler (kayakorea)", lic: "CC BY-SA 3.0", page: "https://commons.wikimedia.org/wiki/File:Korea-Gwangju-The_former_South_Jeolla_provincial_office_building-01.jpg" },
{ src: minju2, at: "minju", date: "2009년 1월 24일", text: "눈 오는 저녁, 옛 전남도청 앞 도로", by: "Sim1992", lic: "CC BY-SA 3.0", page: "https://commons.wikimedia.org/wiki/File:Gwangju_Jeollanam-do_office_night_view-1.jpg" },
{ src: minju3, at: "minju", date: "2009년 1월 24일", text: "눈 내린 밤의 옛 전남도청", by: "Sim1992", lic: "CC BY-SA 3.0", page: "https://commons.wikimedia.org/wiki/File:Gwangju_Jeollanam-do_office_night_view-2.jpg" },
{ src: minju4, at: "minju", date: "2016년 12월 9일", text: "겨울 낮의 옛 전남도청과 광장", by: "Neoalpha", lic: "CC0", page: "https://commons.wikimedia.org/wiki/File:Jeollanam-do_Office_(old).jpg" },
{ src: town, at: "chungjang", date: "2016년 1월 24일", text: "눈 오는 광주 시내 골목. 원본에 거리 이름은 없어요", by: "Avillageofbigheads", lic: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Downtown_Gwangju.jpg" },
{ src: song1, at: "songjeong", date: "2009년 12월 19일", text: "새로 짓기 전의 광주송정역", by: "G43", lic: "CC BY 3.0", page: "https://commons.wikimedia.org/wiki/File:Korail_GwangjuSongjeong_Station.jpg" },
{ src: song2, at: "songjeong", date: "2011년 1월 6일", text: "눈 덮인 송정역 선로", by: "이명민", lic: "CC BY 3.0", page: "https://commons.wikimedia.org/wiki/File:%EA%B4%91%EC%A3%BC%EC%86%A1%EC%A0%95%EC%97%AD_%EC%86%A1%EC%A0%95%EB%A6%AC%EC%97%AD_%EA%B2%A8%EC%9A%B8_%5E1_-_panoramio.jpg" },
{ src: song3, at: "songjeong", date: "2011년 1월 6일", text: "눈 덮인 송정역 승강장", by: "이명민", lic: "CC BY 3.0", page: "https://commons.wikimedia.org/wiki/File:%EA%B4%91%EC%A3%BC%EC%86%A1%EC%A0%95%EC%97%AD_%EC%86%A1%EC%A0%95%EB%A6%AC%EC%97%AD_%EA%B2%A8%EC%9A%B8_%5E2_-_panoramio.jpg" },
{ src: jeung1, at: "jeungsim", date: "2011년 1월 22일", text: "증심사로 올라가는 길의 문", by: "onbangladesh", lic: "CC BY-NC 2.0", page: "https://www.flickr.com/photos/18862930@N00/5394617677" },
{ src: jeung2, at: "jeungsim", date: "2011년 1월 22일", text: "눈 쌓인 증심사 석탑과 전각", by: "onbangladesh", lic: "CC BY-NC 2.0", page: "https://www.flickr.com/photos/18862930@N00/5395215884" },
{ src: jeung3, at: "jeungsim", date: "2011년 1월 22일", text: "눈 남은 증심사 대웅전", by: "onbangladesh", lic: "CC BY-NC 2.0", page: "https://www.flickr.com/photos/18862930@N00/5395213380" },
{ src: jeung4, at: "jeungsim", date: "2011년 1월 22일", text: "겨울 증심사 전각", by: "onbangladesh", lic: "CC BY-NC 2.0", page: "https://www.flickr.com/photos/18862930@N00/5394619901" },
{ src: snow, at: "etc", date: "2013년 12월 29일", text: "눈 덮인 광주의 한 동네", by: "Juniar Al", lic: "CC BY-SA 3.0", page: "https://commons.wikimedia.org/wiki/File:Musim_dingin_di_gwangju,korea_selatan_2013-12-29_12-20.jpg" }];
const LINKS = [
{
"at": "namgwangju",
"t": "오늘 아침 남광주시장 떡국 나눔",
"d": "2027년 1월 1일 · 전남일보",
"u": "https://www.jnilbo.com/news/articleView.html?idxno=90000101214"
},
{
"at": "etc",
"t": "눈 덮인 금당산에서 맞은 새해",
"d": "2027년 1월 1일 · 재경일보",
"u": "https://news.jkn.co.kr/post/1218326"
},
{
"at": "etc",
"t": "작년 새해 첫날 해맞이 영상",
"d": "2026년 1월 2일 · KBS광주",
"u": "https://v.daum.net/v/20260102095153919"
},
{
"at": "songjeong",
"t": "올겨울 송정역 트리와 빛 조형물",
"d": "2026년 12월 8일 · 프라임경제",
"u": "https://www.newsprime.co.kr/news/article/?no=758323"
},
{
"at": "yangnim",
"t": "올겨울 양림동 크리스마스 트리",
"d": "2026년 12월 8일 · THE NEWS",
"u": "http://www.the-news.co.kr/news/articleView.html?idxno=32701"
},
{
"at": "sajik",
"t": "눈 오면 갈 만한 곳, 사직전망대",
"d": "2025년 12월 4일 · 무등일보",
"u": "https://mdilbo.com/detail/k7gu9b/750734"
},
{
"at": "chilseok",
"t": "칠석동 고싸움놀이 시연",
"d": "2025년 2월 10일 · 아주경제",
"u": "https://www.ajunews.com/view/20250210102137383"
},
{
"at": "hosu",
"t": "호수생태원 사진 산책 (봄·여름·가을)",
"d": "2026년 1월 18일 · 남도일보",
"u": "https://v.daum.net/v/20260118083152683"
},
{
"at": "dongmyeong",
"t": "동명동 골목의 낮과 밤 (계절 표시 없음)",
"d": "여행 블로그",
"u": "https://www.trvlogue.com/ko/dongmyeong-dong-gwangju-guide"
}
];

export function makeAlbum(h, scenes, onClose) {
  const name = (id) => scenes.find((s) => s.meta.id === id)?.meta.name ?? '광주 다른 곳'; let at = 'all', i = -1, L = PHOTOS, last = null;
  const has = [...new Set([...scenes.map((s) => s.meta.id), 'etc'])].filter((id) => [...PHOTOS, ...LINKS].some((p) => p.at === id));
  const sel = h('select', { 'aria-label': '장소별로 보기', onchange: () => { at = sel.value; draw(); } }, h('option', { value: 'all' }, '모든 장소'), ...has.map((id) => h('option', { value: id }, name(id))));
  const grid = h('div', { class: 'agrid' }), links = h('ul', { class: 'alinks' }), none = h('p', { class: 'anone' }, '이곳은 공개해도 되는 겨울 사진을 찾지 못했어요. 아래 기사에서 볼 수 있어요.'), lh = h('h3', {}, '기사와 글에서 보기');
  const img = h('img', { alt: '' }), cap = h('p'), cred = h('a', { target: '_blank', rel: 'noreferrer' }), b = (t, f, l) => h('button', { type: 'button', onclick: f, 'aria-label': l ?? t }, t);
  const big = h('div', { class: 'big', hidden: true }, img, h('div', { class: 'bcap' }, h('div', {}, cap, cred), h('div', { class: 'row' }, b('이전', () => show(i - 1)), b('다음', () => show(i + 1)), b('닫기', () => shut(), '사진 닫기'))));
  const el = h('section', { class: 'album', hidden: true, role: 'dialog', 'aria-label': '실제 사진 앨범' }, h('div', { class: 'ain' }, h('div', { class: 'ahead' }, h('h2', {}, '실제 사진 앨범'), h('div', { class: 'row' }, sel, b('앨범 닫기', () => close()))),
    h('p', {}, '실제로 찍힌 겨울 사진이지만 1월 1일 당일 사진은 아닙니다. 공개 사용이 허용된 2009~2016년 12월과 1월 사진만 실었고, 새해 첫날 소식은 아래 기사로 연결했어요. 오래된 사진은 지금 모습과 다를 수 있으니 날짜를 봐 주세요.'), none, grid, lh, links), big);
  const show = (n) => { i = (n + L.length) % L.length; const p = L[i]; img.src = p.src; img.alt = p.text; cap.textContent = `${name(p.at)} · ${p.date} · ${p.text}`; cred.textContent = `사진 ${p.by}, ${p.lic}, 크기 조절`; cred.href = p.page; big.hidden = false; };
  const shut = () => { big.hidden = true; i = -1; };
  const draw = () => {
    L = PHOTOS.filter((p) => at === 'all' || p.at === at); const K = LINKS.filter((p) => at === 'all' || p.at === at); none.hidden = !!L.length; lh.hidden = !K.length; sel.value = at;
    grid.replaceChildren(...L.map((p, n) => h('figure', {}, h('button', { type: 'button', onclick: () => show(n), 'aria-label': `크게 보기: ${p.text}` }, h('img', { src: p.src, alt: p.text, loading: 'lazy' })), h('figcaption', {}, h('b', {}, `${name(p.at)}, ${p.date}`), h('span', {}, p.text), h('a', { href: p.page, target: '_blank', rel: 'noreferrer' }, `사진 ${p.by}, ${p.lic}`)))));
    links.replaceChildren(...K.map((k) => h('li', {}, h('a', { href: k.u, target: '_blank', rel: 'noreferrer' }, k.t), h('span', {}, `${name(k.at)} · ${k.d}`))));
  };
  const open = (id) => { at = has.includes(id) ? id : 'all'; shut(); draw(); last = document.activeElement; el.hidden = false; el.scrollTop = 0; sel.focus(); };
  const close = () => { if (el.hidden) return; el.hidden = true; shut(); last?.focus?.(); onClose(); };
  const key = (e) => { if (el.hidden) return false; if (e.code === 'Escape') { big.hidden ? close() : shut(); } else if (!big.hidden && e.code === 'ArrowRight') show(i + 1); else if (!big.hidden && e.code === 'ArrowLeft') show(i - 1); return true; };
  return { el, open, close, key };
}
export const ALBUM_CSS = `#ui .album{position:absolute;inset:0;overflow:auto;background:#14181d;color:var(--ink);pointer-events:auto;z-index:5}.home>.album{visibility:visible!important}.ain{max-width:1120px;margin:0 auto;padding:28px 20px 56px}.ahead{display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;align-items:center}.ahead h2{margin:0;font-size:28px}.ain>p{max-width:44em;color:var(--dim);margin:12px 0 22px}.agrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(300px,100%),1fr));gap:24px 20px}.agrid figure{margin:0}#ui .agrid button{display:block;width:100%;padding:0;border:0;border-radius:8px;overflow:hidden;background:#20262d}.agrid img{display:block;width:100%;aspect-ratio:4/3;object-fit:cover}.agrid figcaption{display:grid;gap:2px;margin-top:8px;font-size:14px}.agrid a,.bcap a{color:var(--dim);font-size:13px}.ain h3{margin:36px 0 8px;font-size:18px}.alinks{list-style:none;margin:0;padding:0}.alinks li{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:baseline;padding:11px 0;border-top:1px solid var(--line)}.alinks a{color:var(--ink);font-weight:600}.alinks span{color:var(--dim);font-size:13px}.big{position:fixed;inset:0;background:#0b0e11;display:flex;flex-direction:column}.big img{flex:1;min-height:0;width:100%;object-fit:contain}.bcap{display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;align-items:center;padding:12px 20px 18px}.bcap p{margin:0}`;
