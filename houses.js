/* أكلتنا v23 — شريط البيوت: تبويب ثابت لكل بيت، لون لكل بيت، وعدّاد لكل إشعار جديد */
(function () {
'use strict';
const A = window.App, T = window.Together, X = T.X, el = A.el;
const COLORS = [['#4C8A2B', '#E8F2DC'], ['#F08A24', '#FDEBD5'], ['#6A4FB3', '#ECE6F8'], ['#A8232B', '#F6DCDC']];
const st = document.createElement('style');
st.textContent = `
#houseBar{margin:0 0 12px;direction:rtl}
#houseBar .hbtabs{display:flex;gap:6px;background:#fff;border-radius:16px;padding:4px}
#houseBar .hbt{flex:1;min-width:0;display:flex;align-items:center;justify-content:center;gap:6px;border:0;border-radius:12px;padding:10px 6px;font:inherit;font-size:14px;color:#6b5d4a;background:transparent;cursor:pointer;position:relative}
#houseBar .hbt i{width:9px;height:9px;border-radius:50%;background:var(--c);flex:none}
#houseBar .hbt span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#houseBar .hbt.on{background:var(--c);color:#fff;font-weight:700}
#houseBar .hbt.on i{background:#fff}
#houseBar .hbt b{min-width:19px;height:19px;line-height:19px;border-radius:10px;background:#d23b3b;color:#fff;font-size:11px;text-align:center;padding:0 5px;flex:none}
#houseBar .hbnow{margin-top:6px;padding:6px 12px;border-radius:10px;background:var(--t);color:var(--c);font-size:12.5px;font-weight:600}
body[data-house] header.top{border-top:4px solid var(--hc);padding-top:8px}
body[data-house] #hsChip{display:none!important}
`;
document.head.append(st);

const unread = async () => { try { return (await Cloud.get('unread')) || {}; } catch (e) { return {}; } };
async function clear(hid) { try { const u = await unread(); if (u[hid]) { delete u[hid]; await Cloud.set('unread', u); } } catch (e) {} }

let sig = '', lastU = {}, hnSig = '';
/* drawn straight away with what's known (no waiting on storage), so the page never jumps down when it appears;
   the unread counts come in a moment later */
async function draw() {
  paint(lastU);
  const P = X.prof(), ids = Object.keys(P.map), cur = A.S.link && A.S.link.house_id;
  if (ids.length < 2 || !cur) return;
  if (document.visibilityState === 'visible') await clear(cur);
  try { const hn = {}; ids.forEach((h, i) => { hn[h] = {n: X.houseLabel(h), d: ['🟢', '🟠', '🟣', '🔴'][i % 4]}; }); const j = JSON.stringify(hn); if (j !== hnSig) { hnSig = j; await Cloud.set('hnames', hn); } } catch (e) {}
  lastU = await unread();
  paint(lastU);
}
function paint(u) {
  const P = X.prof(), ids = Object.keys(P.map), cur = A.S.link && A.S.link.house_id;
  let bar = document.getElementById('houseBar');
  if (ids.length < 2 || !cur) {
    if (bar) bar.remove();
    document.body.removeAttribute('data-house'); sig = '';
    return;
  }
  const idx = Math.max(0, ids.indexOf(cur)), col = COLORS[idx % COLORS.length];
  const key = JSON.stringify([ids, cur, u, ids.map(h => X.houseLabel(h)), P.roles]);
  document.body.dataset.house = idx; document.body.style.setProperty('--hc', col[0]);
  if (bar && key === sig) return;
  sig = key;
  if (!bar) { bar = el('nav'); bar.id = 'houseBar'; bar.setAttribute('aria-label', 'البيوت'); document.getElementById('top').after(bar); }
  bar.replaceChildren();
  const tabs = el('div', 'hbtabs'); tabs.setAttribute('role', 'tablist');
  ids.forEach((h, i) => {
    const c = COLORS[i % COLORS.length], on = h === cur;
    const b = el('button', 'hbt' + (on ? ' on' : '')); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', on);
    b.style.setProperty('--c', c[0]);
    b.append(el('i'), el('span', null, X.houseLabel(h)));
    if (!on && u[h]) b.append(el('b', null, String(u[h])));
    b.onclick = () => { if (!on) T.switchTo(h, '#' + ((A.view && A.view()) || 'home')); };   /* stay on the same tab */
    tabs.append(b);
  });
  const r = X.ROLE[P.roles[cur]] || X.ROLE.wife;
  const now = el('div', 'hbnow', 'إنت هلأ في ' + X.houseLabel(cur) + ' · ' + r.n);
  now.style.setProperty('--c', col[0]); now.style.setProperty('--t', col[1]);
  bar.append(tabs, now);
}
let chain = Promise.resolve();
const go = () => { chain = chain.then(draw).catch(() => {}); };
try { paint({}); } catch (e) {}
go(); setTimeout(go, 2500);
setInterval(() => { if (document.visibilityState === 'visible') go(); }, 5000);
document.addEventListener('visibilitychange', go);
if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', go);
window.Houses = {draw: go};
})();
