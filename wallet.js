/* أكلتنا v41 — 📒 دفتر البيت: لكل بيت دفتر مصاريف. السجل (رصيد أول المدة، كل عملية والرصيد بعدها، رصيد آخر المدة)
   والإحصائيات (الدائرة، المسموح باليوم، التوقّع، الأنواع، الأسعار). بيشوفه بس الزوج والزوجة. */
(function () {
'use strict';
const A = window.App, T = window.Together, X = T && T.X, el = A.el, $ = id => document.getElementById(id);
const S = () => A.S;
const toast = t => { try { X.toast(t); } catch (e) {} };

/* ---------- the chart of accounts: kinds of spending ---------- */
const CATS = [['veg', '🥬', 'خضرة وفواكه'], ['meat', '🥩', 'لحمة ودجاج'], ['groc', '🛒', 'بقالة'], ['bread', '🍞', 'خبز ومخبوزات'], ['dairy', '🥛', 'ألبان وبيض'],
  ['kids', '🍼', 'أولاد'], ['clean', '🧽', 'تنظيف'], ['bills', '💡', 'فواتير'], ['out', '🍕', 'أكل برّا'], ['other', '📦', 'غيره']];
const CAT = {}; CATS.forEach(c => { CAT[c[0]] = {k: c[0], e: c[1], n: c[2]}; });
const IN = {k: 'in', e: '➕', n: 'إيداع'};
const catOf = t => t.kind === 'in' ? IN : (CAT[t.cat] || CAT.other);
const MONTHS = ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول'];
const SHORT = ['ك٢', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'ت١', 'ت٢', 'ك١'];
const WD = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const UNITS = ['كيلو', 'غرام', 'حبة', 'ربطة', 'علبة', 'كيس', 'كرتونة', 'قنينة', 'لتر', 'باكيت', 'شيكل'];

const r2 = x => Math.round((+x || 0) * 100) / 100;
const fmt = x => r2(x).toLocaleString('en-US', {maximumFractionDigits: 2});
const sgn = x => (x < 0 ? '-' : '') + fmt(Math.abs(x));
const todayK = () => A.keyOf(A.today());
const curM = () => todayK().slice(0, 7);
const mOf = d => String(d).slice(0, 7);
const mName = m => MONTHS[+m.slice(5, 7) - 1] + ' ' + m.slice(0, 4);
const dShort = d => d.slice(8, 10) + '/' + d.slice(5, 7);
const dLong = d => { const x = new Date(d + 'T12:00:00'); return WD[x.getDay()] + ' ' + dShort(d); };
function addM(m, k) { let y = +m.slice(0, 4), mo = +m.slice(5, 7) + k; while (mo > 12) { mo -= 12; y++; } while (mo < 1) { mo += 12; y--; } return y + '-' + String(mo).padStart(2, '0'); }
const daysIn = m => new Date(+m.slice(0, 4), +m.slice(5, 7), 0).getDate();
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const me = () => { try { return X.myName(); } catch (e) { return ''; } };
const emo = n => { try { return (window.Extras && Extras.itemEmo && Extras.itemEmo(n)) || '•'; } catch (e) { return '•'; } };
const norm = n => String(n || '').trim().replace(/[ًٌٍَُِّْ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة$/, 'ه');

/* ---------- the book ---------- */
function W() {
  const s = S();
  if (!s.wallet) s.wallet = {tx: [], set: {}, setAt: 0};
  const w = s.wallet; w.set = Object.assign({budget: 0, open: 0, start: '', bh: {}, cb: {}}, w.set || {});
  return w;
}
const live = () => W().tx.filter(t => !t.del);
const cmp = (a, b) => a.day < b.day ? -1 : a.day > b.day ? 1 : (a.c || 0) - (b.c || 0);
/* one wallet: you put its balance once, then spend and top it up; nothing is added by itself each month */
function budgetOf() { return 0; }
function startM() {
  let m = W().set.start || '';
  live().forEach(t => { if (!m || mOf(t.day) < m) m = mOf(t.day); });
  return m || curM();
}
/* one accounting period (a month): opening balance = last month's closing balance (the first month: the balance you started with) */
function period(m) {
  const s0 = startM();
  if (m < s0) return {m, carry: 0, budget: 0, open: 0, out: 0, inn: 0, close: 0, rows: [], none: true};
  const byM = {}; live().forEach(t => { (byM[mOf(t.day)] = byM[mOf(t.day)] || []).push(t); });
  let bal = +W().set.open || 0, cur = s0, res = null;
  for (let guard = 0; guard < 600; guard++) {
    const carry = bal, budget = budgetOf(cur);
    let b = carry + budget, out = 0, inn = 0;
    const rows = (byM[cur] || []).slice().sort(cmp).map(t => {
      const before = b, a = +t.amount || 0;
      if (t.kind === 'in') { inn += a; b += a; } else { out += a; b -= a; }
      return {t, before: r2(before), after: r2(b)};
    });
    res = {m: cur, carry: r2(carry), budget, open: r2(carry + budget), out: r2(out), inn: r2(inn), close: r2(b), rows};
    if (cur >= m) break;
    bal = b; cur = addM(cur, 1);
  }
  return res;
}
/* the last price paid for an item before a given purchase */
function lastPrice(name, beforeTx) {
  const k = norm(name), list = live().filter(t => t.kind !== 'in' && (t.items || []).length).sort(cmp);
  let hit = null;
  for (const t of list) {
    if (beforeTx && (t.id === beforeTx.id || cmp(t, beforeTx) >= 0)) break;
    (t.items || []).forEach(i => { if (norm(i.n) === k && +i.p > 0) hit = {p: +i.p, u: i.u, day: t.day, shop: t.shop}; });
  }
  return hit;
}
const itemsSum = items => r2((items || []).reduce((s, i) => s + (+i.t || 0), 0));

/* ---------- the cloud ---------- */
async function hid() { try { const h = await X.house(); return h && h.house_id; } catch (e) { return null; } }
const linked = () => { try { return X.linked(); } catch (e) { return false; } };
async function pushTx(t) {
  if (!linked() || !window.Cloud) return;
  const h = await hid(); if (!h) return;
  Cloud.queue({key: 'wtx:' + h + ':' + t.id, method: 'POST', path: '/rest/v1/wallet_tx?on_conflict=house_id,id', prefer: 'resolution=merge-duplicates,return=minimal',
    body: {house_id: h, id: t.id, day: t.day, kind: t.kind, cat: t.cat || null, title: t.title || '', amount: +t.amount || 0, items: t.items || [], who: t.who || '',
      shop: t.shop || null, note: t.note || null, deleted: !!t.del, hist: t.hist || [],
      created_at: new Date(t.c || Date.now()).toISOString(), updated_at: new Date(t.at || Date.now()).toISOString()}});
}
async function pushSet() {
  if (!linked() || !window.Cloud) return;
  const h = await hid(); if (!h) return;
  const w = W(); w.setAt = Date.now();
  Cloud.queue({key: 'wset:' + h, method: 'POST', path: '/rest/v1/wallet_set?on_conflict=house_id', prefer: 'resolution=merge-duplicates,return=minimal',
    body: {house_id: h, data: w.set, updated_at: new Date(w.setAt).toISOString()}});
}
const fromRow = r => ({id: r.id, day: String(r.day).slice(0, 10), kind: r.kind, cat: r.cat, title: r.title || '', amount: +r.amount || 0, items: r.items || [], who: r.who || '',
  shop: r.shop || '', note: r.note || '', del: !!r.deleted, hist: r.hist || [], c: Date.parse(r.created_at) || 0, at: Date.parse(r.updated_at) || 0});
const repushed = new Set();
function onPull(d) {
  const w = W();
  if (!d || !('wallet' in d)) return;
  if (!d.wallet) { w.off = true; return; }
  w.off = false;
  const loc = new Map(w.tx.map(t => [t.id, t])), seen = new Set();
  (d.wallet.tx || []).forEach(r => {
    seen.add(r.id);
    const t = fromRow(r), l = loc.get(r.id);
    if (!l || t.at >= (l.at || 0)) loc.set(r.id, t);
  });
  w.tx = [...loc.values()];
  /* rows written on this phone before the table existed (or while a write was dropped): send them once */
  w.tx.filter(t => !seen.has(t.id) && !repushed.has(t.id) && Date.now() - (t.at || 0) > 30000).forEach(t => { repushed.add(t.id); pushTx(t); });
  const sr = d.wallet.set;
  if (sr) { const at = Date.parse(sr.updated_at) || 0; if (at >= (w.setAt || 0)) { w.set = Object.assign({}, w.set, sr.data || {}); w.setAt = at; } }
  else if ((w.setAt || 0) && !repushed.has('set')) { repushed.add('set'); pushSet(); }
  A.save();
  if (A.view && A.view() === 'wallet' && !busy()) render();
}
const busy = () => !!document.querySelector('#wForm:not([hidden]), #wDetail:not([hidden]), #wSet:not([hidden])') || (document.activeElement && document.activeElement.id === 'wSearch');

function saveTx(t, what) {
  const w = W(), now = Date.now(), old = w.tx.find(x => x.id === t.id);
  t.at = now; if (!t.c) t.c = now;
  if (old) { t.hist = (old.hist || []).concat({at: now, who: me(), w: what || 'تعديل'}).slice(-20); Object.assign(old, t); }
  else { t.hist = []; w.tx.push(t); }
  A.save(); pushTx(old || t);
}

/* ---------- styles ---------- */
const st = document.createElement('style');
st.textContent = `
#walletBody{display:flex;flex-direction:column;gap:12px}
.wtabs{display:flex;gap:6px;align-items:center}
.wseg{flex:1;display:flex;background:#EFE3D0;border-radius:16px;padding:4px;gap:4px}
.wseg button{flex:1;border:0;border-radius:12px;padding:9px 6px;font:800 15px var(--ui);color:var(--soft);background:transparent}
.wseg button[aria-pressed="true"]{background:var(--card);color:var(--ink);box-shadow:0 2px 6px rgba(80,50,20,.12)}
.wgear{width:44px;height:44px;border-radius:14px;border:1.5px solid var(--line);background:var(--card);font-size:19px;display:grid;place-items:center}
.wmonth{display:flex;align-items:center;justify-content:center;gap:10px}
.wmonth b{font-size:17px;font-weight:900;min-width:150px;text-align:center}
.wmonth button{width:38px;height:38px;border-radius:50%;border:1.5px solid var(--line);background:var(--card);font:900 18px var(--ui);color:var(--ink)}
.wmonth button:disabled{opacity:.3}
.wbox3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.wbox{background:var(--card);border:1.5px solid var(--line);border-radius:16px;padding:8px 4px;text-align:center;min-width:0}
.wbox small{display:block;font-size:11.5px;font-weight:800;color:var(--soft)}
.wbox b{display:block;font-size:17px;font-weight:900;direction:ltr;line-height:1.5}
.wbox i{display:block;font-style:normal;font-size:10.5px;font-weight:700;color:var(--soft);line-height:1.3}
.wbox.end{background:#3F5524;border-color:#3F5524;color:#fff}.wbox.end small,.wbox.end i{color:#DDE8C9}
.wbox.neg b{color:#B23B1E}.wbox.end.neg{background:#8E2F17;border-color:#8E2F17}
.wout{color:#B4501F}.win{color:#4C7A2A}
.wadd{display:flex;gap:8px}.wadd .go{margin:0;flex:1;--c:var(--dinner)}.wadd .go.alt{flex:0 0 auto;--c:var(--lunch)}
.wfil{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}
.wfil button{flex:0 0 auto;border:1.5px solid var(--line);background:var(--card);border-radius:999px;padding:5px 12px;font:800 13.5px var(--ui);color:var(--ink)}
.wfil button[aria-pressed="true"]{background:#3F5524;border-color:#3F5524;color:#fff}
#wSearch{font:inherit;width:100%;padding:9px 14px;border-radius:14px;border:1.5px solid var(--line);background:#fff;color:var(--ink)}
.wled{background:#FFFAF2;border:1.5px solid #EBDCC8;border-radius:20px;padding:6px 10px}
.wled .wh,.wled .wr{display:grid;grid-template-columns:28px minmax(0,1fr) 68px 70px;align-items:center;gap:4px}
.wled .wh{font-size:11.5px;font-weight:800;color:var(--soft);padding:4px 2px}
.wled .wh span:nth-child(n+3),.wled .wr .wa,.wled .wr .wb{text-align:left;direction:ltr}
.wday{background:#EFE3D2;color:#6B4A2E;font-size:12.5px;font-weight:800;padding:3px 10px;border-radius:9px;margin-top:6px;display:flex;justify-content:space-between}
.wday span:last-child{direction:ltr}
.wr{width:100%;border:0;background:none;font:inherit;color:var(--ink);text-align:start;padding:8px 2px;border-bottom:1px dashed #E8D9C4}
.wr:last-child{border-bottom:0}
.wr .we{font-size:19px;text-align:center}
.wr .wt{min-width:0}.wr .wt b{display:block;font-size:14.5px;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wr .wt small{display:block;font-size:11.5px;font-weight:700;color:#9A8470;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wr .wa{font-weight:900;font-size:14.5px}.wr .wb{font-size:12.5px;font-weight:700;color:#7A5A3E}
.wempty{text-align:center;color:var(--soft);font-weight:700;padding:18px 8px}
.wnote{background:#FFF3E3;border:1.5px solid #F0D7B5;border-radius:14px;padding:9px 12px;font-size:13px;font-weight:700;color:#8E3A17}
.wlink{border:0;background:none;font:800 14px var(--ui);color:var(--dinner);padding:6px;align-self:center}
/* bottom sheets */
.wsh{position:fixed;inset:0;z-index:90;display:flex;flex-direction:column;justify-content:flex-end;direction:rtl}
.wsh[hidden]{display:none!important}
.wsh .wback{flex:1;background:rgba(60,30,10,.38);min-height:60px}
.wsh .wcard{background:#FFFAF2;border-radius:28px 28px 0 0;max-height:88vh;overflow:auto;padding:10px max(18px,env(safe-area-inset-right,0px)) calc(18px + env(safe-area-inset-bottom,0px)) max(18px,env(safe-area-inset-left,0px));box-shadow:0 -8px 30px rgba(120,60,20,.22);display:flex;flex-direction:column;gap:10px}
.wgrab{width:40px;height:4px;border-radius:2px;background:#E0D2BF;margin:0 auto 4px;flex:0 0 auto}
.wdh{display:flex;align-items:center;gap:10px}.wdh .we{font-size:28px}.wdh b{display:block;font:700 22px var(--dish);color:#3F5524;line-height:1.3}
.wdh small{display:block;font-size:12.5px;font-weight:700;color:#7A5A3E}
.wit{display:grid;grid-template-columns:24px minmax(0,1fr) 72px 48px 54px;gap:4px;align-items:center;font-size:14px;padding:7px 0;border-bottom:1px dashed #E8D9C4}
.wit.h{font-size:11.5px;font-weight:800;color:#7A5A3E;border:0;padding:0}
.wit span:nth-child(n+4){text-align:left;direction:ltr}.wit .q{font-size:12.5px;color:#7A5A3E;font-weight:700}
.wtot{display:flex;justify-content:space-between;font-size:16px;font-weight:900}
.wmeta{display:flex;justify-content:space-between;font-size:12.5px;font-weight:700;color:#7A5A3E}.wmeta span:last-child{direction:ltr}
.wbtns{display:flex;gap:8px}.wbtns button{flex:1;border:0;border-radius:14px;padding:11px 6px;font:800 14.5px var(--ui);background:#F0E8DC;color:#6B4A2E}
#wPrice .wpchip{background:#fff;border:1.5px solid var(--line);border-radius:999px;padding:4px 10px;font-size:13px;font-weight:800}
#wPrice .wcard{gap:12px}
.wbtns .del{flex:0 0 auto;background:#FCE3E3;color:#B5461F;padding:11px 14px}.wbtns .del.sure{flex:1;background:#B5461F;color:#fff}
.whist{font-size:12px;color:var(--soft);font-weight:700}.whist summary{cursor:pointer}
/* the form */
.wf label{display:block;font-size:12.5px;font-weight:800;color:var(--soft);margin:2px 0 4px}
.wf input,.wf select{font:inherit;width:100%;padding:10px 12px;border-radius:13px;border:1.5px solid var(--line);background:#fff;color:var(--ink);min-width:0}
.wf .amt{font-size:26px;font-weight:900;text-align:center;direction:ltr}
.wkind{display:flex;gap:6px}.wkind button{flex:1;border:1.5px solid var(--line);background:#fff;border-radius:14px;padding:9px;font:800 15px var(--ui);color:var(--ink)}
.wkind button[aria-pressed="true"].o{background:var(--dinner);border-color:var(--dinner);color:#fff}
.wkind button[aria-pressed="true"].i{background:var(--lunch);border-color:var(--lunch);color:#fff}
.wcats{display:flex;flex-wrap:wrap;gap:6px}
.wcats button{border:1.5px solid var(--line);background:#fff;border-radius:999px;padding:5px 10px;font:800 13px var(--ui);color:var(--ink)}
.wcats button[aria-pressed="true"]{background:#3F5524;border-color:#3F5524;color:#fff}
.wrow2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}
.wirow{background:#fff;border:1.5px solid var(--line);border-radius:14px;padding:8px;display:flex;flex-direction:column;gap:6px}
.wirow .l1{display:flex;gap:6px;align-items:center}.wirow .l1 input{flex:1}
.wirow .l1 button{width:34px;height:34px;border-radius:50%;border:0;background:#FCE3E3;color:#B5461F;font-weight:900;flex:0 0 auto}
.wirow .l2{display:grid;grid-template-columns:62px minmax(0,1fr) 72px 62px;gap:6px;align-items:center}
.wirow .l2 input,.wirow .l2 select{padding:7px 6px;font-size:14px;text-align:center}
.wirow .l2 b{direction:ltr;text-align:left;font-size:14px}
.wirow .hint{font-size:11.5px;font-weight:700;color:#8E3A17}
.wsum{font-size:13px;font-weight:800;color:var(--soft);text-align:center}
.wform-go{position:sticky;bottom:0;padding-top:6px;background:linear-gradient(transparent,#FFFAF2 30%)}
.wform-go .go{width:100%;margin:0;--c:var(--dinner)}
/* stats */
.wcard2{background:var(--card);border:1.5px solid var(--line);border-radius:22px;padding:12px 14px}
.wcard2 h3{margin:0 0 8px;font-size:15.5px;font-weight:900}
.wring{display:grid;grid-template-columns:132px minmax(0,1fr);gap:12px;align-items:center}
.wring .c{position:relative;width:132px;height:132px}
.wring .c div{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}
.wring .c b{font-size:22px;font-weight:900;direction:ltr;line-height:1.2}.wring .c small{font-size:11.5px;font-weight:800;color:var(--soft)}
.wkv{display:flex;flex-direction:column;gap:6px}
.wkv p{margin:0;font-size:13.5px;font-weight:700;color:var(--soft)}.wkv p b{color:var(--ink);font-weight:900}
.wgrid2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px}
.wmini{background:var(--card);border:1.5px solid var(--line);border-radius:18px;padding:10px 12px}
.wmini small{display:block;font-size:12px;font-weight:800;color:var(--soft)}
.wmini b{display:block;font-size:19px;font-weight:900;direction:ltr;text-align:right}
.wmini i{display:block;font-style:normal;font-size:11.5px;font-weight:700;color:var(--soft)}
.wbar{margin:7px 0}.wbar .t{display:flex;justify-content:space-between;font-size:13.5px;font-weight:800}
.wbar .t span:last-child{direction:ltr;color:var(--soft);font-size:12.5px}
.wbar .k{height:9px;border-radius:6px;background:#EFE3D2;overflow:hidden;margin-top:3px}
.wbar .k i{display:block;height:100%;border-radius:6px;background:var(--lunch)}
.wbar.warn .k i{background:var(--gold)}.wbar.over .k i{background:#B23B1E}
.wli{display:flex;justify-content:space-between;align-items:center;font-size:14px;font-weight:700;padding:5px 0;border-bottom:1px dashed #E8D9C4}
.wli:last-child{border:0}.wli span:last-child{direction:ltr;font-weight:900}
.wup{color:#B23B1E}.wdn{color:#4C7A2A}
.wtrend{display:flex;align-items:flex-end;gap:6px;height:110px;padding-top:6px}
.wtrend div{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;gap:3px;min-width:0}
.wtrend i{display:block;width:100%;max-width:34px;border-radius:8px 8px 3px 3px;background:#D9C3A2}
.wtrend div.on i{background:var(--dinner)}
.wtrend small{font-size:10.5px;font-weight:800;color:var(--soft);white-space:nowrap}
.wtrend em{font-style:normal;font-size:10.5px;font-weight:800;direction:ltr}
`;
document.head.append(st);

/* ---------- sheets ---------- */
function bottom(id) {
  let s = $(id);
  if (!s) {
    s = el('div', 'wsh'); s.id = id; s.hidden = true; s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true');
    const back = el('div', 'wback'), card = el('div', 'wcard');
    back.onclick = () => closeSheet(id);
    s.append(back, card); document.body.append(s);
  }
  const card = s.querySelector('.wcard'); card.replaceChildren(el('div', 'wgrab'));
  return {s, card, open() { s.hidden = false; document.body.style.overflow = 'hidden'; card.scrollTop = 0; }};
}
function closeSheet(id) { const s = $(id); if (s) s.hidden = true; if (!document.querySelector('.wsh:not([hidden])')) document.body.style.overflow = ''; }
window.addEventListener('popstate', () => {});

/* ---------- UI state ---------- */
const U = {tab: 'log', m: '', cat: '', q: ''};
try { U.tab = localStorage.getItem('aklatna-wtab') === 'stats' ? 'stats' : 'log'; } catch (e) {}
const btn = (cls, text, fn) => { const b = el('button', cls, text); b.type = 'button'; if (fn) b.onclick = fn; return b; };

function render() {
  const body = $('walletBody'); if (!body) return;
  if (!U.m) U.m = curM();
  /* one row: السجل · الإحصائيات on one side, the month and ⋯ on the other */
  const top = el('div', 'wtop'), seg = el('div', 'wseg2');
  [['log', 'السجل'], ['stats', 'الإحصائيات']].forEach(([k, n]) => {
    const b = btn('', n, () => { U.tab = k; try { localStorage.setItem('aklatna-wtab', k); } catch (e) {} render(); });
    b.setAttribute('aria-pressed', U.tab === k ? 'true' : 'false'); seg.append(b);
  });
  const mon = el('div', 'wmonth2'), s0 = startM();
  const nx = btn('', '›', () => { U.m = addM(U.m, -1); render(); }), pv = btn('', '‹', () => { U.m = addM(U.m, 1); render(); });
  nx.setAttribute('aria-label', 'الشهر اللي قبل'); pv.setAttribute('aria-label', 'الشهر اللي بعد');
  nx.disabled = U.m <= s0; pv.disabled = U.m >= curM();
  mon.append(nx, el('b', null, MONTHS[+U.m.slice(5, 7) - 1]), pv);
  const more = btn('wmore', '⋯', openMore); more.setAttribute('aria-label', 'رصيد البداية والميزانيات والكشف');
  top.append(seg, mon, more);
  const out = [top];
  const w = W();
  if (w.off && linked()) out.push(el('div', 'wnote', '⚠️ الدفتر شغّال على هالجوال بس. عشان يتشارك، لازم يتشغّل ملف aklatna-wallet.sql مرة وحدة بـ Supabase.'));
  if (!+w.set.open && !live().length) {
    const hi = el('div', 'wnote'); hi.append(document.createTextNode('👋 أهلا بالدفتر! بلّش بـ '), btn('lnk', 'رصيد البداية', openSettings), document.createTextNode('، وبعدها سجّل اللي بتصرفه، ولما تحط مصاري بالمحفظة سجّلها إيداع.'));
    out.push(hi);
  }
  body.replaceChildren(...out, U.tab === 'stats' ? statsPage() : logPage());
}
/* ⋯ : the things you need once in a while */
function openMore() {
  const sh = bottom('wMore'), card = sh.card; card.classList.add('wf');
  card.append(el('div', 'wdh', 'الدفتر'));
  const row = (ic, t, sub, fn) => { const b = btn('wmrow', '', () => { closeSheet('wMore'); fn(); }); b.append(el('span', 'wme', ic), el('b', null, t), el('small', null, sub)); card.append(b); };
  row('💵', 'رصيد البداية', 'قديش كان بالمحفظة لما بلّشتوا', openSettings);
  row('🎯', 'الميزانيات', 'حد لكل نوع بالشهر (اختياري)', openSettings);
  row('📤', 'كشف ' + mName(U.m) + ' (Excel)', 'ملف مرتّب للطباعة أو الواتساب', () => exportMonth(period(U.m)));
  sh.open();
}
/* tap the balance: where it came from */
function openBalance(P) {
  const sh = bottom('wBal'), card = sh.card; card.classList.add('wf');
  card.append(el('div', 'wdh', 'رصيد ' + mName(P.m)));
  const li = (n, v, cls) => { const r = el('div', 'wli ' + (cls || '')); r.append(el('span', null, n), el('b', null, v)); card.append(r); };
  li('أول المدة', sgn(P.open) + ' ₪');
  li('الإيداع', '+' + fmt(P.inn) + ' ₪', 'win');
  li('الصرف', '-' + fmt(P.out) + ' ₪', 'wout');
  li(P.m === curM() ? 'آخر المدة (لحد اليوم)' : 'آخر المدة', sgn(P.close) + ' ₪', 'end');
  card.append(el('div', 'wsum', P.m === startM() ? 'أول المدة = رصيد البداية اللي حطيتوه.' : 'أول المدة = آخر مدة الشهر اللي قبل.'));
  sh.open();
}

/* ---------- 🧾 the ledger ---------- */
function logPage() {
  const P = period(U.m), wrap = el('div'); wrap.style.cssText = 'display:flex;flex-direction:column;gap:12px';
  const avail = r2(P.open + P.inn), frac = avail > 0 ? Math.min(1, Math.max(0, P.close / avail)) : 0;
  const bal = btn('wbal' + (P.close < 0 ? ' neg' : ''), '', () => openBalance(P));
  /* the ring: how much of what we had is still there */
  const ring = el('div', 'wbring'); ring.style.setProperty('--p', Math.round(frac * 360) + 'deg'); ring.append(el('span', null, '💰'));
  bal.append(ring, el('b', 'wbig', fmt(Math.abs(P.close)) + ' ₪'),
    el('small', 'wline', (P.close >= 0 ? 'ضايل معكم' : 'زايدين عن المحفظة') + ' · صرفتوا ' + fmt(P.out) + ' من ' + fmt(r2(P.open + P.inn))));
  wrap.append(bal);
  const two = el('div', 'wtwo');
  two.append(btn('wbtn out', '➖ مصروف', () => openForm(null, 'out')), btn('wbtn in', '➕ إيداع', () => openForm(null, 'in')));
  wrap.append(two);
  const sh = shopDone(); if (sh.length) wrap.append(btn('wshoprow', '🛒 سجّل الأغراض اللي اشتريناها (' + sh.length + ' أغراض)', fromShop));

  if (P.rows.length > 8) {
    const q = el('input'); q.id = 'wSearch'; q.type = 'search'; q.placeholder = '🔍 دوّر: دجاج، سوبرماركت، كهربا…'; q.value = U.q; q.enterKeyHint = 'search';
    q.oninput = () => { U.q = q.value; drawRows(); };
    wrap.append(q);
  }
  const led = el('div', 'wled2'); wrap.append(led);
  function drawRows() {
    const k = norm(U.q);
    const rows = P.rows.filter(r => !k || [r.t.title, r.t.shop, r.t.who, r.t.note, catOf(r.t).n].concat((r.t.items || []).map(i => i.n)).some(x => norm(x).includes(k))).reverse();
    if (!rows.length) { led.replaceChildren(el('div', 'wempty', P.rows.length ? 'ما في إشي بهالبحث' : 'ما في عمليات بهالشهر لسا. اضغط "+ سجّل" أول ما تصرفوا.')); return; }
    const kids = []; let day = null;
    rows.forEach(r => {
      if (r.t.day !== day) { day = r.t.day; kids.push(el('div', 'wday2', dShort(day) + ' · ' + WD[new Date(day + 'T12:00:00').getDay()])); }
      const t = r.t, c = catOf(t), row = btn('wr');
      const tt = el('span', 'wt'); tt.append(el('b', null, t.title || c.n), el('small', null, [t.who, (t.items || []).length ? t.items.length + ' أصناف' : ''].filter(Boolean).join(' · ')));
      row.append(el('span', 'we', c.e), tt, el('span', 'wa ' + (t.kind === 'in' ? 'win' : 'wout'), (t.kind === 'in' ? '+' : '-') + fmt(t.amount)));
      row.onclick = () => openDetail(t.id);
      kids.push(row);
    });
    led.replaceChildren(...kids);
  }
  drawRows();
  return wrap;
}

/* ---------- the detail sheet ---------- */
function openDetail(id) {
  const t = W().tx.find(x => x.id === id); if (!t) return;
  const P = period(mOf(t.day)), row = P.rows.find(r => r.t.id === id) || {before: 0, after: 0};
  const sh = bottom('wDetail'), c = catOf(t), card = sh.card;
  const hd = el('div', 'wdh'), tt = el('div'); tt.style.flex = '1';
  tt.append(el('b', null, t.title || c.n), el('small', null, [dLong(t.day), t.who, t.shop].filter(Boolean).join(' · ')));
  hd.append(el('span', 'we', c.e), tt); card.append(hd);
  const its = t.items || [];
  if (its.length) {
    const h = el('div', 'wit h'); h.append(el('span'), el('span', null, 'الصنف'), el('span', null, 'الكمية'), el('span', null, 'السعر'), el('span', null, 'المجموع')); card.append(h);
    const tips = [];
    its.forEach(i => {
      const r = el('div', 'wit');
      r.append(el('span', null, emo(i.n)), el('span', null, i.n), el('span', 'q', qtyText(i)), el('span', 'q', i.u === 'شيكل' || !(+i.p) ? '' : fmt(i.p)), el('span', null, fmt(i.t)));
      card.append(r);
      if (+i.p > 0 && i.u !== 'شيكل') { const lp = lastPrice(i.n, t); if (lp && lp.u === i.u && Math.abs(lp.p - i.p) >= 0.01) tips.push(i.n + (i.p > lp.p ? ' أغلى' : ' أرخص') + ' من آخر مرة بـ ' + fmt(Math.abs(i.p - lp.p))); }
    });
    const sum = itemsSum(its);
    if (Math.abs(sum - t.amount) >= 0.01) { const m = el('div', 'wmeta'); m.append(el('span', null, 'مجموع الأصناف · الفرق (خصم/تقريب)'), el('span', null, fmt(sum) + ' · ' + sgn(t.amount - sum))); card.append(m); }
    if (tips.length) card.append(el('div', 'wnote', '💡 ' + tips.slice(0, 3).join(' · ')));
  }
  const tot = el('div', 'wtot'); tot.append(el('span', null, t.kind === 'in' ? 'مبلغ الإيداع' : 'المجموع'), el('span', t.kind === 'in' ? 'win' : 'wout', (t.kind === 'in' ? '+' : '-') + fmt(t.amount) + ' ₪'));
  const ba = el('div', 'wmeta'); ba.append(el('span', null, 'الرصيد قبل ← بعد'), el('span', null, sgn(row.before) + ' → ' + sgn(row.after)));
  card.append(tot, ba);
  if (t.note) card.append(el('div', 'wmeta', '📝 ' + t.note));
  if ((t.hist || []).length) {
    const d = el('details', 'whist'); d.append(el('summary', null, '🕘 سجل التعديلات (' + t.hist.length + ')'));
    t.hist.slice().reverse().forEach(h => { const x = new Date(h.at); d.append(el('div', null, dShort(A.keyOf(x)) + ' ' + String(x.getHours()).padStart(2, '0') + ':' + String(x.getMinutes()).padStart(2, '0') + ' · ' + (h.who || '') + ' · ' + h.w)); });
    card.append(d);
  }
  const bs = el('div', 'wbtns');
  const ed = btn('', '✏️ تعديل', () => { closeSheet('wDetail'); openForm(t); });
  const dl = btn('del', '🗑', () => {
    if (!dl.classList.contains('sure')) { dl.classList.add('sure'); dl.textContent = '🗑 متأكد؟ احذفها'; return; }
    const copy = Object.assign({}, t, {del: true}); saveTx(copy, 'حذف (' + fmt(t.amount) + ')');
    closeSheet('wDetail'); toast('تم الحذف، وبتضل بسجل التعديلات'); render();
  });
  dl.setAttribute('aria-label', 'حذف');
  bs.append(ed, dl); card.append(bs);
  sh.open();
}
function qtyText(i) {
  if (i.u === 'شيكل') return 'بـ' + fmt(i.q);
  try { if (window.Extras && Extras.qtyLabel) { const l = Extras.qtyLabel(i); if (l) return l; } } catch (e) {}
  return (i.q ? fmt(i.q) + ' ' : '') + (i.u || '');
}

/* ---------- the add / edit form ---------- */
function openForm(t, kind) {
  const editing = !!t;
  const f = t ? JSON.parse(JSON.stringify(t)) : {id: uid(), day: todayK(), kind: kind || 'out', cat: kind === 'in' ? null : 'groc', title: '', amount: 0, items: [], who: me(), shop: '', note: ''};
  if (f.amount === 0) f.amount = '';
  const sh = bottom('wForm'), card = sh.card; card.classList.add('wf');
  card.append(el('div', 'wdh', editing ? '✏️ تعديل العملية' : f.kind === 'in' ? '➕ إيداع بالدفتر' : '➖ مصروف جديد'));
  card.firstChild.nextSibling.style.cssText = 'font-size:19px;font-weight:900';
  const kd = el('div', 'wkind');
  const ko = btn('o', '➖ صرف'), ki = btn('i', '➕ إيداع');
  const setK = k => { f.kind = k; ko.setAttribute('aria-pressed', k === 'out' ? 'true' : 'false'); ki.setAttribute('aria-pressed', k === 'in' ? 'true' : 'false'); catBox.hidden = k === 'in'; itemsBox.hidden = k === 'in'; draw(); };
  ko.onclick = () => setK('out'); ki.onclick = () => setK('in'); kd.append(ko, ki);
  const amt = el('input', 'amt'); amt.type = 'text'; amt.inputMode = 'decimal'; amt.placeholder = '0 ₪'; amt.value = f.amount === '' ? '' : String(f.amount);
  amt.setAttribute('aria-label', 'المبلغ');
  const title = el('input'); title.placeholder = 'شو هي؟ مثلاً: طلبية الخضرة، فاتورة الكهربا'; title.value = f.title || ''; title.maxLength = 60;
  const catBox = el('div'); catBox.append(el('label', null, 'النوع'));
  const cats = el('div', 'wcats'); catBox.append(cats);
  CATS.forEach(([k, e, n]) => { const b = btn('', e + ' ' + n, () => { f.cat = k; [...cats.children].forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); }); b.setAttribute('aria-pressed', f.cat === k ? 'true' : 'false'); cats.append(b); });
  const r2b = el('div', 'wrow2');
  const dWrap = el('div'), dIn = el('input'); dIn.type = 'date'; dIn.value = f.day; dIn.max = todayK(); dWrap.append(el('label', null, 'التاريخ'), dIn);
  const sWrap = el('div'), sIn = el('input'); sIn.placeholder = 'من وين؟'; sIn.value = f.shop || ''; sIn.setAttribute('list', 'wShops'); sWrap.append(el('label', null, 'المحل'), sIn);
  let dl = $('wShops'); if (!dl) { dl = el('datalist'); dl.id = 'wShops'; document.body.append(dl); }
  dl.replaceChildren(...[...new Set(live().map(x => x.shop).filter(Boolean))].slice(-20).map(s => { const o = el('option'); o.value = s; return o; }));
  r2b.append(dWrap, sWrap);
  const itemsBox = el('div'); itemsBox.style.cssText = 'display:flex;flex-direction:column;gap:6px';
  const iList = el('div'); iList.style.cssText = 'display:flex;flex-direction:column;gap:6px';
  const sumL = el('div', 'wsum');
  itemsBox.append(el('label', null, 'التفصيل (اختياري): كل صنف بكميته وسعره'), iList, btn('add-cat', '+ صنف', () => { f.items.push({n: '', q: 1, u: 'كيلو', p: '', t: 0}); drawItems(true); }), sumL);
  const note = el('input'); note.placeholder = 'ملاحظة (اختياري)'; note.value = f.note || ''; note.maxLength = 120;
  const err = el('div', 'wnote'); err.hidden = true;
  const goW = el('div', 'wform-go'), go = btn('go big', editing ? '💾 احفظ التعديل' : '✔️ سجّل', submit); goW.append(go);

  function drawItems(focusLast) {
    iList.replaceChildren();
    f.items.forEach((i, ix) => {
      const r = el('div', 'wirow'), l1 = el('div', 'l1'), l2 = el('div', 'l2');
      const n = el('input'); n.placeholder = 'الصنف: بندورة'; n.value = i.n || '';
      const x = btn('', '✕', () => { f.items.splice(ix, 1); drawItems(); }); x.setAttribute('aria-label', 'شيل الصنف');
      l1.append(n, x);
      const q = el('input'); q.inputMode = 'decimal'; q.value = i.q === '' || i.q == null ? '' : i.q; q.setAttribute('aria-label', 'الكمية');
      const u = el('select'); UNITS.forEach(x => { const o = el('option', null, x); o.value = x; u.append(o); }); u.value = i.u || 'كيلو';
      const p = el('input'); p.inputMode = 'decimal'; p.placeholder = 'سعر الوحدة'; p.value = i.p === '' || i.p == null ? '' : i.p; p.setAttribute('aria-label', 'السعر');
      const tot = el('b'), hint = el('div', 'hint');
      const calc = () => {
        i.n = n.value.trim(); i.q = parseFloat(q.value) || 0; i.u = u.value; i.p = parseFloat(p.value) || 0;
        p.hidden = i.u === 'شيكل'; i.t = r2(i.u === 'شيكل' ? i.q : i.q * i.p); tot.textContent = fmt(i.t);
        const lp = i.n && lastPrice(i.n, editing && !f.__new ? f : null);
        hint.textContent = lp && i.u !== 'شيكل' ? 'آخر مرة: ' + fmt(lp.p) + ' لل' + (lp.u || 'وحدة') + (lp.shop ? ' من ' + lp.shop : '') : '';
        hint.hidden = !hint.textContent; draw();
      };
      n.onchange = () => { const lp = lastPrice(n.value, editing && !f.__new ? f : null); if (lp && !p.value) { p.value = lp.p; if (lp.u) u.value = lp.u; } calc(); };
      n.oninput = calc; q.oninput = calc; p.oninput = calc; u.onchange = calc;
      l2.append(q, u, p, tot);
      r.append(l1, l2, hint); iList.append(r); calc();
      if (focusLast && ix === f.items.length - 1) setTimeout(() => n.focus(), 50);
    });
  }
  function draw() {
    const s = itemsSum(f.items), a = parseFloat(amt.value);
    amt.placeholder = f.kind !== 'in' && s > 0 ? fmt(s) + ' ₪' : '0 ₪';
    if (f.kind === 'in' || !f.items.length) { sumL.textContent = ''; return; }
    sumL.textContent = 'مجموع الأصناف: ' + fmt(s) + ' ₪' + (amt.value && !isNaN(a) && Math.abs(a - s) >= 0.01 ? ' · الفرق ' + sgn(a - s) + ' (خصم أو تقريب)' : amt.value ? '' : ' · بيصير هو المبلغ');
  }
  amt.oninput = draw;
  function submit() {
    err.hidden = true;
    let a = parseFloat(String(amt.value).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(',', '.'));
    f.items = f.kind === 'in' ? [] : f.items.filter(i => i.n);
    if ((isNaN(a) || !amt.value) && f.items.length) a = itemsSum(f.items);
    if (!(a > 0)) { err.textContent = 'اكتب المبلغ (أو فصّل الأصناف بأسعارها)'; err.hidden = false; amt.focus(); return; }
    if (!dIn.value) { err.textContent = 'اختار التاريخ'; err.hidden = false; return; }
    const what = editing ? describe(t, a, dIn.value) : '';
    const rec = {id: f.id, day: dIn.value, kind: f.kind, cat: f.kind === 'in' ? null : (f.cat || 'other'), title: title.value.trim() || (f.kind === 'in' ? 'إيداع' : CAT[f.cat || 'other'].n),
      amount: r2(a), items: f.items.map(i => ({n: i.n, q: i.q, u: i.u, p: i.u === 'شيكل' ? null : i.p || null, t: i.t})), who: f.who || me(), shop: sIn.value.trim(),
      note: note.value.trim(), del: false, c: f.c};
    if (f.fromShop) { W().shopSig = f.fromShop; }
    saveTx(rec, what);
    closeSheet('wForm'); U.m = mOf(rec.day); render();
    const P = period(U.m); toast((f.kind === 'in' ? 'تسجّل بالدفتر ✅' : 'انسجّل ✅') + ' · الرصيد ' + sgn(P.close));
  }
  card.append(kd, amt, title, catBox, r2b, itemsBox, note, err, goW);
  setK(f.kind); drawItems();
  if (f.items.length) draw();
  sh.open();
  if (!editing && !f.items.length) setTimeout(() => amt.focus(), 120);
  return f;
}
function describe(old, a, day) {
  const p = [];
  if (Math.abs((+old.amount || 0) - a) >= 0.01) p.push('المبلغ ' + fmt(old.amount) + ' ← ' + fmt(a));
  if (old.day !== day) p.push('التاريخ ' + dShort(old.day) + ' ← ' + dShort(day));
  return p.length ? 'تعديل: ' + p.join('، ') : 'تعديل';
}

/* ---------- from the shopping list: what was bought becomes one purchase with its items ---------- */
function shopDone() {
  const items = ((S().shop && S().shop.items) || []).filter(i => i.done);
  if (!items.length) return [];
  const sig = items.map(i => i.t + ':' + (i.q || '') + (i.u || '')).sort().join('|');
  return W().shopSig === sig ? [] : items;
}
function fromShop() {
  const items = shopDone(); if (!items.length) return;
  const sig = items.map(i => i.t + ':' + (i.q || '') + (i.u || '')).sort().join('|');
  const f = openForm(null, 'out');
  f.fromShop = sig; f.title = 'طلبية ' + WD[A.today().getDay()];
  f.items = items.map(i => { const lp = lastPrice(i.t); const u = i.u || (lp && lp.u) || 'حبة'; return {n: i.t, q: +i.q || (u === 'شيكل' ? 0 : 1), u, p: lp && lp.u === u ? lp.p : '', t: 0}; });
  /* redraw the open form with the items in it */
  closeSheet('wForm');
  openFormWith(f);
}
function openFormWith(f) {
  const t = Object.assign({}, f, {amount: ''});
  const g = openForm(Object.assign({}, t, {__new: true}));
  g.fromShop = f.fromShop;
  /* openForm treats a passed record as an edit: turn it back into a new one */
  const card = $('wForm').querySelector('.wcard');
  const h = card.querySelector('.wdh'); if (h) h.textContent = '🛒 الأغراض اللي اشتريناها';
  const go = card.querySelector('.wform-go .go'); if (go) go.textContent = '✔️ سجّل بالدفتر';
  g.isNew = true;
}

/* ---------- 📊 statistics ---------- */
function statsPage() {
  const m = U.m, P = period(m), prev = period(addM(m, -1)), wrap = el('div'); wrap.style.cssText = 'display:flex;flex-direction:column;gap:12px';
  const avail = r2(P.open + P.inn), spent = P.out, left = r2(avail - spent), isNow = m === curM();
  const dIn = daysIn(m), dNow = isNow ? A.today().getDate() : dIn, dLeft = isNow ? dIn - dNow + 1 : 0;
  /* the ring */
  const ring = el('div', 'wcard2'), rg = el('div', 'wring'), c = el('div', 'c');
  const frac = avail > 0 ? Math.min(1, spent / avail) : spent > 0 ? 1 : 0, R = 54, L = 2 * Math.PI * R;
  const col = frac >= 1 ? '#B23B1E' : frac > .85 ? '#C9962E' : '#5E7A36';
  c.innerHTML = '<svg width="132" height="132" viewBox="0 0 132 132" aria-hidden="true"><circle cx="66" cy="66" r="54" fill="none" stroke="#EFE3D2" stroke-width="14"/>' +
    '<circle cx="66" cy="66" r="54" fill="none" stroke="' + col + '" stroke-width="14" stroke-linecap="round" stroke-dasharray="' + (L * frac).toFixed(1) + ' ' + L.toFixed(1) + '" transform="rotate(-90 66 66)"/></svg>';
  const ctr = el('div'); ctr.append(el('small', null, left >= 0 ? 'ضايل' : 'زايد'), el('b', null, fmt(Math.abs(left))), el('small', null, 'من ' + fmt(avail))); c.append(ctr);
  const kv = el('div', 'wkv');
  const p = (lbl, val) => { const x = el('p'); x.append(document.createTextNode(lbl + ' '), el('b', null, val)); return x; };
  kv.append(p('صرفتوا', fmt(spent) + ' ₪'), p('يعني', avail > 0 ? Math.round(spent / avail * 100) + '% من المتاح' : '—'));
  if (isNow && dLeft > 0) kv.append(p('باليوم معكم', left > 0 ? fmt(Math.floor(left / dLeft)) + ' ₪' : '0'), p('ضايل', dLeft + ' يوم للشهر'));
  rg.append(c, kv); ring.append(el('h3', null, '🎯 ' + (isNow ? 'هالشهر لحد هلأ' : mName(m))), rg); wrap.append(ring);

  /* forecast + vs last month */
  const g2 = el('div', 'wgrid2');
  if (isNow && dNow > 2 && spent > 0) {
    const fc = Math.round(spent / dNow * dIn), mm = el('div', 'wmini');
    mm.append(el('small', null, '🔮 على هالمعدل'), el('b', null, fmt(fc)), el('i', null, fc <= avail ? 'بيضل معكم ' + fmt(Math.round(avail - fc)) : 'بتزيدوا ' + fmt(Math.round(fc - avail)) + ' عن المتاح'));
    g2.append(mm);
  }
  const prevSame = prev.rows.filter(r => r.t.kind !== 'in' && +r.t.day.slice(8, 10) <= dNow).reduce((s, r) => s + (+r.t.amount || 0), 0);
  if (prev.rows.length) {
    const d = r2(spent - prevSame), mm = el('div', 'wmini');
    mm.append(el('small', null, '📅 مقارنة بالشهر الماضي'), el('b', null, (d > 0 ? '+' : '') + fmt(d)), el('i', null, (isNow ? 'لنفس اليوم: ' : 'كل الشهر: ') + fmt(prevSame) + ' ← ' + fmt(spent)));
    g2.append(mm);
  }
  const outs = P.rows.filter(r => r.t.kind !== 'in');
  if (outs.length) {
    const days = new Set(outs.map(r => r.t.day)).size, mm = el('div', 'wmini');
    mm.append(el('small', null, '🧾 العمليات'), el('b', null, String(outs.length)), el('i', null, 'بـ ' + days + ' أيام · المعدل ' + fmt(Math.round(spent / outs.length))));
    g2.append(mm);
    const big = outs.slice().sort((a, b) => b.t.amount - a.t.amount)[0], mb = el('div', 'wmini');
    mb.append(el('small', null, '💸 أكبر عملية'), el('b', null, fmt(big.t.amount)), el('i', null, big.t.title + ' · ' + dShort(big.t.day)));
    mb.style.cursor = 'pointer'; mb.onclick = () => openDetail(big.t.id); g2.append(mb);
  }
  if (g2.children.length) wrap.append(g2);

  /* kinds: budget vs actual */
  if (outs.length) {
    const box = el('div', 'wcard2'); box.append(el('h3', null, '🧺 وين راحت المصاري'));
    const by = {}; outs.forEach(r => { const k = catOf(r.t).k; by[k] = (by[k] || 0) + (+r.t.amount || 0); });
    const cb = W().set.cb || {};
    const keys = [...new Set(Object.keys(by).concat(Object.keys(cb).filter(k => +cb[k] > 0)))].sort((a, b) => (by[b] || 0) - (by[a] || 0));
    keys.forEach(k => {
      const v = by[k] || 0, b = +cb[k] || 0, cc = CAT[k] || CAT.other;
      const fr = b ? v / b : spent ? v / spent : 0;
      const bar = el('div', 'wbar' + (b && fr >= 1 ? ' over' : b && fr >= .85 ? ' warn' : ''));
      const t = el('div', 't'); t.append(el('span', null, cc.e + ' ' + cc.n), el('span', null, b ? fmt(v) + ' / ' + fmt(b) : fmt(v) + ' · ' + Math.round(fr * 100) + '%'));
      const kk = el('div', 'k'), i = el('i'); i.style.width = Math.min(100, Math.round(fr * 100)) + '%'; kk.append(i);
      bar.append(t, kk); box.append(bar);
    });
    if (!Object.keys(cb).some(k => +cb[k] > 0)) { const l = btn('wlink', '🎯 حط ميزانية لكل نوع وبنبّهك لما يقرّب يخلص', openSettings); box.append(l); }
    wrap.append(box);
  }

  /* items: where most money went, and prices that moved */
  const itemTot = {}, bought = [];
  outs.forEach(r => (r.t.items || []).forEach(i => { if (!i.n) return; const k = i.n; itemTot[k] = (itemTot[k] || 0) + (+i.t || 0); bought.push({i, t: r.t}); }));
  const top = Object.entries(itemTot).sort((a, b) => b[1] - a[1]).slice(0, 5);
  if (top.length) {
    const box = el('div', 'wcard2'); box.append(el('h3', null, '🏷️ أكتر أصناف أخدت مصاري'));
    top.forEach(([n, v]) => { const li = el('div', 'wli'); li.append(el('span', null, emo(n) + ' ' + n), el('span', null, fmt(v))); box.append(li); });
    wrap.append(box);
  }
  const moves = new Map();
  bought.forEach(({i, t}) => { if (!(+i.p > 0) || i.u === 'شيكل') return; const lp = lastPrice(i.n, t); if (lp && lp.u === i.u && Math.abs(lp.p - i.p) >= 0.01) moves.set(norm(i.n), {n: i.n, from: lp.p, to: +i.p, u: i.u}); });
  if (moves.size) {
    const box = el('div', 'wcard2'); box.append(el('h3', null, '📈 أسعار تغيّرت'));
    [...moves.values()].sort((a, b) => Math.abs(b.to - b.from) - Math.abs(a.to - a.from)).slice(0, 6).forEach(x => {
      const li = el('div', 'wli'), up = x.to > x.from;
      li.append(el('span', null, emo(x.n) + ' ' + x.n + ' (لل' + x.u + ')'), el('span', up ? 'wup' : 'wdn', fmt(x.from) + ' → ' + fmt(x.to) + (up ? ' ▲' : ' ▼')));
      box.append(li);
    });
    wrap.append(box);
  }
  /* shops + who */
  const by2 = (key, title) => {
    const m2 = {}; outs.forEach(r => { const k = r.t[key]; if (k) m2[k] = (m2[k] || 0) + (+r.t.amount || 0); });
    const e = Object.entries(m2).sort((a, b) => b[1] - a[1]).slice(0, 5);
    if (e.length < (key === 'who' ? 2 : 1)) return;
    const box = el('div', 'wcard2'); box.append(el('h3', null, title));
    e.forEach(([n, v]) => { const li = el('div', 'wli'); li.append(el('span', null, n), el('span', null, fmt(v))); box.append(li); });
    wrap.append(box);
  };
  by2('shop', '🏪 المحلات'); by2('who', '👥 مين صرف');
  /* six months */
  const ms = []; for (let k = 5; k >= 0; k--) ms.push(addM(m, -k));
  const vals = ms.map(x => x < startM() ? 0 : period(x).out), mx = Math.max(1, ...vals);
  if (vals.filter(v => v > 0).length >= 2) {
    const box = el('div', 'wcard2'), tr = el('div', 'wtrend'); box.append(el('h3', null, '📆 آخر 6 شهور'));
    ms.forEach((x, k) => { const d = el('div', x === m ? 'on' : ''), i = el('i'); i.style.height = Math.max(4, Math.round(vals[k] / mx * 80)) + 'px'; d.append(el('em', null, vals[k] ? fmt(Math.round(vals[k])) : ''), i, el('small', null, SHORT[+x.slice(5, 7) - 1])); tr.append(d); });
    box.append(tr); wrap.append(box);
  }
  if (!outs.length) wrap.append(el('div', 'wempty', 'لما تسجّلوا مصاريف هالشهر، بتطلع هون الأرقام: وين راحت المصاري، والأسعار، والتوقّع لآخر الشهر.'));
  wrap.append(btn('wlink', '📤 كشف الشهر (Excel)', () => exportMonth(P)));
  return wrap;
}

/* ---------- ⚙️ settings ---------- */
function openSettings() {
  const w = W(), sh = bottom('wSet'), card = sh.card; card.classList.add('wf');
  card.append(el('div', 'wdh', '🎯 رصيد المحفظة والميزانية')); card.lastChild.style.cssText = 'font-size:19px;font-weight:900';
  const num = (lbl, val, ph) => { const d = el('div'), i = el('input'); i.inputMode = 'decimal'; i.value = val ? val : ''; i.placeholder = ph || '0'; d.append(el('label', null, lbl), i); return [d, i]; };
  const [d2, oIn] = num('💵 رصيد المحفظة لما بلّشت الدفتر', w.set.open, 'مثلاً 3000');
  card.append(d2, el('div', 'wsum', 'بعدها كل مصاري بتحطها بالمحفظة سجّلها ➕ إيداع'));
  card.append(el('label', null, '🎯 ميزانية كل نوع بالشهر (اختياري)'));
  const ins = {};
  CATS.forEach(([k, e, n]) => {
    const r = el('div'); r.style.cssText = 'display:grid;grid-template-columns:minmax(0,1fr) 110px;gap:8px;align-items:center';
    const i = el('input'); i.inputMode = 'decimal'; i.placeholder = '—'; i.value = +w.set.cb[k] > 0 ? w.set.cb[k] : ''; ins[k] = i;
    r.append(el('span', null, e + ' ' + n), i); card.append(r);
  });
  card.append(el('div', 'wnote', '🔒 الدفتر بيشوفه بس اللي إلهم صلاحية بالبيت.'));
  const goW = el('div', 'wform-go'), go = btn('go big', '💾 احفظ', () => {
    const o = parseFloat(oIn.value) || 0;
    w.set.open = o; w.set.budget = 0; w.set.bh = {};
    if (!w.set.start) w.set.start = startM();
    const cb = {}; Object.keys(ins).forEach(k => { const v = parseFloat(ins[k].value); if (v > 0) cb[k] = v; }); w.set.cb = cb;
    w.setAt = Date.now(); A.save(); pushSet();
    closeSheet('wSet'); toast('تم الحفظ ✅'); render();
  });
  goW.append(go); card.append(goW);
  sh.open();
}

/* ---------- 📤 the monthly statement: a real Excel file (.xlsx), built here with no internet ---------- */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
function zip(files) {                                   /* plain "stored" zip: enough for Excel */
  const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
  const u16 = v => [v & 255, (v >>> 8) & 255], u32 = v => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255];
  files.forEach(([name, text]) => {
    const nb = enc.encode(name), data = enc.encode(text), c = crc32(data);
    const head = [].concat(u32(0x04034b50), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(c), u32(data.length), u32(data.length), u16(nb.length), u16(0));
    parts.push(new Uint8Array(head), nb, data);
    cen.push(new Uint8Array([].concat(u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(c), u32(data.length), u32(data.length), u16(nb.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(off))), nb);
    off += head.length + nb.length + data.length;
  });
  const cl = cen.reduce((n, x) => n + x.length, 0);
  const end = new Uint8Array([].concat(u32(0x06054b50), u16(0), u16(0), u16(files.length), u16(files.length), u32(cl), u32(off), u16(0)));
  return new Blob(parts.concat(cen, [end]), {type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
}
const xe = v => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const colL = i => String.fromCharCode(65 + i);
const xdate = d => { const [y, m, dd] = d.split('-').map(Number); return Math.round((Date.UTC(y, m - 1, dd) - Date.UTC(1899, 11, 30)) / 864e5); };
/* styles: 0 normal · 1 title · 2 subtitle · 3 header · 4 date · 5 text · 6 money · 7 money red (spending) · 8 money green (deposit) · 9 balance · 10 total label · 11 total money · 12 closing label · 13 closing money · 14 qty · 15 percent · 16 opening label */
const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<numFmts count="3"><numFmt numFmtId="164" formatCode="#,##0.00;[Red]-#,##0.00;&quot;–&quot;"/><numFmt numFmtId="165" formatCode="dd/mm/yyyy"/><numFmt numFmtId="166" formatCode="0%"/></numFmts>
<fonts count="8"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="15"/><color rgb="FF2F4A1F"/><name val="Arial"/></font><font><sz val="10"/><color rgb="FF7A5A3E"/><name val="Arial"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Arial"/></font><font><b/><sz val="11"/><name val="Arial"/></font><font><b/><sz val="12"/><color rgb="FFFFFFFF"/><name val="Arial"/></font><font><sz val="11"/><color rgb="FFB23B1E"/><name val="Arial"/></font><font><sz val="11"/><color rgb="FF3E7522"/><name val="Arial"/></font></fonts>
<fills count="6"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF3F5524"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF3EADB"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFFAF2"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FF2F4A1F"/></patternFill></fill></fills>
<borders count="3"><border/><border><left style="thin"><color rgb="FFE3D6BF"/></left><right style="thin"><color rgb="FFE3D6BF"/></right><top style="thin"><color rgb="FFE3D6BF"/></top><bottom style="thin"><color rgb="FFE3D6BF"/></bottom></border><border><top style="thin"/><bottom style="double"/></border></borders>
<cellStyleXfs count="1"><xf/></cellStyleXfs>
<cellXfs count="18">
<xf/>
<xf fontId="1" applyFont="1"><alignment horizontal="right"/></xf>
<xf fontId="2" applyFont="1"><alignment horizontal="right"/></xf>
<xf fontId="3" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
<xf numFmtId="165" borderId="1" applyNumberFormat="1" applyBorder="1"><alignment horizontal="center"/></xf>
<xf borderId="1" applyBorder="1"><alignment horizontal="right" wrapText="1" vertical="top"/></xf>
<xf numFmtId="164" borderId="1" applyNumberFormat="1" applyBorder="1"/>
<xf numFmtId="164" fontId="6" borderId="1" applyNumberFormat="1" applyFont="1" applyBorder="1"/>
<xf numFmtId="164" fontId="7" borderId="1" applyNumberFormat="1" applyFont="1" applyBorder="1"/>
<xf numFmtId="164" fontId="4" fillId="4" borderId="1" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"/>
<xf fontId="4" fillId="3" borderId="2" applyFont="1" applyFill="1" applyBorder="1"><alignment horizontal="right"/></xf>
<xf numFmtId="164" fontId="4" fillId="3" borderId="2" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1"/>
<xf fontId="5" fillId="5" applyFont="1" applyFill="1"><alignment horizontal="right"/></xf>
<xf numFmtId="164" fontId="5" fillId="5" applyNumberFormat="1" applyFont="1" applyFill="1"/>
<xf numFmtId="2" borderId="1" applyNumberFormat="1" applyBorder="1"><alignment horizontal="center"/></xf>
<xf numFmtId="166" borderId="1" applyNumberFormat="1" applyBorder="1"><alignment horizontal="center"/></xf>
<xf fontId="4" fillId="3" borderId="1" applyFont="1" applyFill="1" applyBorder="1"><alignment horizontal="right"/></xf>
<xf numFmtId="1" borderId="1" applyNumberFormat="1" applyBorder="1"><alignment horizontal="center"/></xf>
</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
/* one sheet from rows of cells: {v, s, f} (f = a formula; v = its value now) */
function sheetXml(rows, widths, merges, freeze) {
  const out = rows.map((row, ri) => {
    const r = ri + 1, cells = (row || []).map((c, ci) => {
      if (c == null) return '';
      const ref = colL(ci) + r, st = c.s ? ' s="' + c.s + '"' : '';
      if (c.f) return '<c r="' + ref + '"' + st + '><f>' + xe(c.f) + '</f>' + (typeof c.v === 'number' ? '<v>' + c.v + '</v>' : '') + '</c>';
      if (typeof c.v === 'number') return '<c r="' + ref + '"' + st + '><v>' + c.v + '</v></c>';
      if (c.v == null || c.v === '') return '<c r="' + ref + '"' + st + '/>';
      return '<c r="' + ref + '"' + st + ' t="inlineStr"><is><t xml:space="preserve">' + xe(c.v) + '</t></is></c>';
    }).join('');
    return '<row r="' + r + '"' + (ri === 0 ? ' ht="26" customHeight="1"' : '') + '>' + cells + '</row>';
  }).join('');
  const pane = freeze ? '<pane ySplit="' + freeze + '" topLeftCell="A' + (freeze + 1) + '" activePane="bottomLeft" state="frozen"/>' : '';
  return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
    '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetViews><sheetView rightToLeft="1" workbookViewId="0" showGridLines="0">' + pane + '</sheetView></sheetViews>' +
    '<cols>' + widths.map((w, i) => '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>').join('') + '</cols>' +
    '<sheetData>' + out + '</sheetData>' + (merges.length ? '<mergeCells count="' + merges.length + '">' + merges.map(m => '<mergeCell ref="' + m + '"/>').join('') + '</mergeCells>' : '') +
    '<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="portrait" fitToWidth="1" fitToHeight="0"/></worksheet>';
}
function statement(P) {
  let hname = ''; try { hname = (X.houseLabel && S().link && X.houseLabel(S().link.house_id)) || ''; } catch (e) {}
  const now = new Date(), printed = dShort(A.keyOf(now)) + '/' + now.getFullYear();
  const T = (v, s) => ({v, s}), N = (v, s) => ({v: r2(v), s});
  /* 1) the statement */
  const s1 = [[T('دفتر البيت — كشف حساب ' + mName(P.m), 1)], [T((hname ? hname + ' · ' : '') + 'من 01/' + P.m.slice(5) + ' لـ ' + daysIn(P.m) + '/' + P.m.slice(5) + '/' + P.m.slice(0, 4) + ' · انطبع ' + printed, 2)], [],
    ['رقم', 'التاريخ', 'البيان', 'النوع', 'مين', 'المحل', 'الصرف', 'الإيداع', 'الرصيد'].map(h => T(h, 3)),
    [T('', 16), T('', 16), T('رصيد أول المدة', 16), T('', 16), T('', 16), T('', 16), T('', 16), T('', 16), N(P.open, 9)]];
  const first = 6;
  P.rows.forEach((r, i) => {
    const t = r.t, row = first + i, out = t.kind !== 'in';
    s1.push([{v: i + 1, s: 17}, {v: xdate(t.day), s: 4}, T(t.title + ((t.items || []).length > 2 ? ' (' + t.items.length + ' أصناف)' : (t.items || []).length === 2 ? ' (صنفين)' : ''), 5), T(catOf(t).n, 5), T(t.who || '', 5), T(t.shop || '', 5),
      out ? N(t.amount, 7) : T('', 6), out ? T('', 6) : N(t.amount, 8), {f: 'I' + (row - 1) + '-G' + row + '+H' + row, v: r.after, s: 9}]);
  });
  const last = first + P.rows.length - 1, tr = last + 1, has = P.rows.length > 0;
  s1.push([T('', 10), T('', 10), T('المجموع', 10), T('', 10), T('', 10), T('', 10), has ? {f: 'SUM(G' + first + ':G' + last + ')', v: P.out, s: 11} : N(0, 11), has ? {f: 'SUM(H' + first + ':H' + last + ')', v: P.inn, s: 11} : N(0, 11), T('', 10)]);
  s1.push([]);
  s1.push([T('', 12), T('', 12), T('رصيد آخر المدة', 12), T('', 12), T('', 12), T('', 12), T('', 12), T('', 12), {f: 'I5-G' + tr + '+H' + tr, v: P.close, s: 13}]);
  s1.push([]);
  s1.push([null, null, T('رصيد أول المدة + الإيداع − الصرف = رصيد آخر المدة', 2)]);
  /* 2) every item of every purchase */
  const s2 = [[T('تفصيل المشتريات — ' + mName(P.m), 1)], [], ['التاريخ', 'العملية', 'الصنف', 'الكمية', 'الوحدة', 'سعر الوحدة', 'المجموع'].map(h => T(h, 3))];
  let ir = 4;
  P.rows.filter(r => r.t.kind !== 'in' && (r.t.items || []).length).forEach(r => {
    r.t.items.forEach(i => {
      const money = i.u === 'شيكل';
      s2.push([{v: xdate(r.t.day), s: 4}, T(r.t.title, 5), T(i.n, 5), money ? T('', 14) : {v: +i.q || 0, s: 14}, T(money ? 'بالشيكل' : i.u || '', 5),
        money || !(+i.p) ? T('', 6) : N(i.p, 6), money || !(+i.p) ? N(i.t, 6) : {f: 'D' + ir + '*F' + ir, v: r2(i.t), s: 6}]);
      ir++;
    });
  });
  if (ir > 4) s2.push([T('المجموع', 10), T('', 10), T('', 10), T('', 10), T('', 10), T('', 10), {f: 'SUM(G4:G' + (ir - 1) + ')', v: r2(P.rows.reduce((n, r) => n + itemsSum(r.t.items), 0)), s: 11}]);
  else s2.push([T('ما في عمليات مفصّلة بالأصناف بهالشهر', 2)]);
  /* 3) summary by kind, against the budget */
  const by = {}; P.rows.forEach(r => { if (r.t.kind !== 'in') { const k = catOf(r.t).k; by[k] = (by[k] || 0) + (+r.t.amount || 0); } });
  const cb = W().set.cb || {}, keys = [...new Set(Object.keys(by).concat(Object.keys(cb).filter(k => +cb[k] > 0)))].sort((a, b) => (by[b] || 0) - (by[a] || 0));
  const s3 = [[T('ملخص ' + mName(P.m), 1)], [],
    [T('رصيد أول المدة', 16), {f: "'كشف الحساب'!I5", v: P.open, s: 9}], [T('الإيداع', 16), {f: "'كشف الحساب'!H" + tr, v: P.inn, s: 8}],
    [T('الصرف', 16), {f: "'كشف الحساب'!G" + tr, v: P.out, s: 7}], [T('رصيد آخر المدة', 12), {f: 'B3+B4-B5', v: P.close, s: 13}], [],
    ['النوع', 'الصرف', 'الميزانية', 'الفرق', 'من الصرف'].map(h => T(h, 3))];
  const k0 = 9;
  keys.forEach((k, i) => { const r = k0 + i, c = CAT[k] || CAT.other, b = +cb[k] || 0;
    s3.push([T(c.e + ' ' + c.n, 5), N(by[k] || 0, 6), b ? N(b, 6) : T('', 6), b ? {f: 'C' + r + '-B' + r, v: r2(b - (by[k] || 0)), s: 6} : T('', 6), {f: 'IF($B$' + (k0 + keys.length) + '=0,0,B' + r + '/$B$' + (k0 + keys.length) + ')', v: P.out ? (by[k] || 0) / P.out : 0, s: 15}]); });
  const kr = k0 + keys.length;
  s3.push([T('المجموع', 10), keys.length ? {f: 'SUM(B' + k0 + ':B' + (kr - 1) + ')', v: P.out, s: 11} : N(0, 11), T('', 10), T('', 10), T('', 10)]);
  const sheets = [['كشف الحساب', sheetXml(s1, [6, 12, 34, 14, 10, 18, 13, 13, 14], ['A1:I1', 'A2:I2', 'C' + (tr + 4) + ':I' + (tr + 4)], 4)],
    ['تفصيل المشتريات', sheetXml(s2, [12, 26, 18, 9, 10, 12, 13], ['A1:G1'], 3)], ['الملخص', sheetXml(s3, [22, 14, 14, 14, 12], ['A1:E1'], 0)]];
  const files = [
    ['[Content_Types].xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
      sheets.map((x, i) => '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>').join('') + '</Types>'],
    ['_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
    ['xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView/></bookViews><sheets>' +
      sheets.map((x, i) => '<sheet name="' + xe(x[0]) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>').join('') + '</sheets><calcPr calcId="0" fullCalcOnLoad="1"/></workbook>'],
    ['xl/_rels/workbook.xml.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      sheets.map((x, i) => '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>').join('') +
      '<Relationship Id="rId9" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
    ['xl/styles.xml', STYLES]].concat(sheets.map((x, i) => ['xl/worksheets/sheet' + (i + 1) + '.xml', x[1]]));
  return zip(files);
}
async function exportMonth(P) {
  const name = 'دفتر البيت ' + P.m + '.xlsx', blob = statement(P), mime = blob.type;
  /* the Android app: Android's own share sheet (WhatsApp, Drive, email, save to files) */
  if (window.NativeShare) {
    try { const b64 = await new Promise((ok, no) => { const fr = new FileReader(); fr.onload = () => ok(String(fr.result).split(',')[1]); fr.onerror = no; fr.readAsDataURL(blob); }); await NativeShare(name, mime, b64); return; }
    catch (e) { /* fall through */ }
  }
  try {
    const file = new File([blob], name, {type: mime});
    if (navigator.canShare && navigator.canShare({files: [file]})) { await navigator.share({files: [file], title: name}); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  try { const a = el('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); toast('نزل الكشف 📤'); }
  catch (e) { toast('ما قدرت أنزّل الكشف'); }
}
window.__walletXlsx = statement;

/* ---------- the shop view: a shortcut after shopping ---------- */
function shopHook() {
  const sec = $('shopSec'); if (!sec) return;
  let b = $('wShopBtn');
  const ok = canRecord() && shopDone().length;
  if (!ok) { if (b) b.hidden = true; return; }
  if (!b) { b = btn('add-cat wprice-btn', '', () => askPrice()); b.id = 'wShopBtn'; sec.prepend(b); }
  b.hidden = false; b.textContent = '📒 جبت ' + shopDone().length + ' أغراض · بكم؟';
}

/* ---------- 🛒 "بكم جبتهم؟" — right after the order is bought: one number and it's in the book ---------- */
function canRecord() { return couple() || !!(window.Perms && Perms.can('wallet_add')); }
let askedSig = '';
function askPrice(auto) {
  if (!canRecord()) return;
  const items = shopDone(); if (!items.length) return;
  const sig = items.map(i => i.t + ':' + (i.q || '') + (i.u || '')).sort().join('|');
  if (auto && askedSig === sig) return;                 /* asked once for this order: the button in the list stays */
  askedSig = sig;
  const sh = bottom('wPrice'), card = sh.card; card.classList.add('wf');
  const hd = el('div', 'wdh'); hd.append(el('span', 'we', '🛒'), el('div', null, ''));
  hd.lastChild.append(el('b', null, 'بكم جبتهم؟'), el('small', null, items.length + ' أغراض اشتريناها · بتتسجّل بدفتر البيت'));
  const chips = el('div', 'wcats'); items.slice(0, 12).forEach(i => chips.append(el('span', 'wpchip', emo(i.t) + ' ' + i.t)));
  if (items.length > 12) chips.append(el('span', 'wpchip', '+' + (items.length - 12)));
  /* a guess from the last prices, when there is one */
  let guess = 0, known = 0;
  items.forEach(i => { const lp = lastPrice(i.t); if (lp && (!i.u || lp.u === i.u)) { guess += (+i.q || 1) * lp.p; known++; } });
  const amt = el('input', 'amt'); amt.type = 'text'; amt.inputMode = 'decimal'; amt.placeholder = known ? 'تقريباً ' + fmt(guess) + ' ₪' : '0 ₪'; amt.setAttribute('aria-label', 'المبلغ');
  const shop = el('input'); shop.placeholder = 'من وين؟ (اختياري)'; shop.setAttribute('list', 'wShops');
  const err = el('div', 'wnote'); err.hidden = true;
  const row = el('div', 'wbtns');
  const save = btn('', '✔️ سجّل', () => {
    const a = parseFloat(String(amt.value).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(',', '.'));
    if (!(a > 0)) { err.textContent = 'اكتب المبلغ اللي دفعته'; err.hidden = false; amt.focus(); return; }
    const res = voiceShop({amount: a, shop: shop.value.trim() || null});
    closeSheet('wPrice');
    if (res && res.id) { toast('📒 انسجّل · ضايل ' + sgn(res.left)); shopHook(); if (A.view && A.view() === 'wallet') render(); }
    else toast((res && res.err) || 'ما قدرت أسجّلها');
  });
  save.style.cssText = 'flex:2;background:var(--dinner);color:#fff';
  const det = btn('', '🧾 فصّل الأسعار', () => { closeSheet('wPrice'); App.showView('wallet'); setTimeout(fromShop, 120); });
  const later = btn('', 'بعدين', () => { closeSheet('wPrice'); shopHook(); });
  row.append(save, det, later);
  card.append(hd, chips, amt, shop, err, row);
  sh.open();
  setTimeout(() => { try { amt.focus(); } catch (e) {} }, 150);
}

/* ---------- 🎙️ voice: "صرفت 87 عالخضرة"، "حطيت 500 بالدفتر"، "قديش ضايل؟" ---------- */
const couple = () => window.Perms ? Perms.can('wallet_add') : ['wife', 'husband'].includes(S().role);
function voiceAdd(a) {
  if (!couple()) return null;
  const num = x => { const v = parseFloat(String(x == null ? '' : x).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(',', '.')); return v > 0 ? r2(v) : 0; };
  const kind = a.do === 'deposit' ? 'in' : 'out';
  const items = kind === 'in' ? [] : (Array.isArray(a.items) ? a.items : []).map(x => {
    const u = x.u || null, q = num(x.q) || (u === 'شيكل' ? 0 : 1), p = num(x.p), t = num(x.t) || (u === 'شيكل' ? q : r2(q * p));
    return {n: String(x.n || x.name || '').trim(), q, u, p: u === 'شيكل' ? null : p || (t && q ? r2(t / q) : null), t};
  }).filter(x => x.n);
  let amount = num(a.amount); if (!amount) amount = itemsSum(items);
  if (!amount) return {err: 'ما سمعت المبلغ'};
  const cat = kind === 'in' ? null : (CAT[a.cat] ? a.cat : 'other');
  const day = typeof a.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(a.day) && a.day <= todayK() ? a.day : todayK();
  const rec = {id: uid(), day, kind, cat, title: String(a.title || (kind === 'in' ? 'إيداع' : CAT[cat].n)).slice(0, 60), amount, items, who: me(),
    shop: a.shop ? String(a.shop).slice(0, 40) : '', note: '🎙️ بالصوت', del: false};
  saveTx(rec, '');
  if (A.view && A.view() === 'wallet') render();
  return {id: rec.id, kind, amount, left: period(curM()).close};
}
function voiceUndo(ids) {
  (ids || []).forEach(id => { const t = W().tx.find(x => x.id === id); if (t && !t.del) saveTx(Object.assign({}, t, {del: true}), 'تراجع بالصوت'); });
  if (A.view && A.view() === 'wallet') render();
}
function summary() {
  if (!couple()) return 'مش إلك';
  const P = period(curM()), by = {};
  P.rows.forEach(r => { if (r.t.kind !== 'in') { const c = catOf(r.t).n; by[c] = r2((by[c] || 0) + (+r.t.amount || 0)); } });
  const items = {}; P.rows.forEach(r => (r.t.items || []).forEach(i => { if (i.n) items[i.n] = r2((items[i.n] || 0) + (+i.t || 0)); }));
  const recent = live().slice().sort((a, b) => (b.c || 0) - (a.c || 0)).slice(0, 12).map(t => ({day: t.day, title: t.title, kind: t.kind === 'in' ? 'إيداع' : 'صرف', amount: t.amount, cat: t.kind === 'in' ? '' : catOf(t).n, shop: t.shop || '', who: t.who || ''}));
  const cb = {}; Object.keys(W().set.cb || {}).forEach(k => { if (CAT[k]) cb[CAT[k].n] = W().set.cb[k]; });
  return {month: curM(), start_balance: +W().set.open || 0, open: P.open, spent: P.out, deposits: P.inn, left: P.close, by_kind: by, budgets: cb, items_this_month: items, recent,
    shop_bought_not_recorded: shopDone().map(i => i.t)};
}

/* find the operation the voice means: a word from it (title, item, shop), or simply the last one written */
function findTx(match) {
  const k = norm(match || ''), list = live().slice().sort((a, b) => (b.c || 0) - (a.c || 0));
  if (!k) return list[0] || null;
  return list.find(t => [t.title, t.shop, t.note, CAT[t.cat] && CAT[t.cat].n].concat((t.items || []).map(i => i.n)).some(x => norm(x).includes(k))) || null;
}
const numV = x => { const v = parseFloat(String(x == null ? '' : x).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(',', '.')); return isFinite(v) ? r2(v) : null; };
function after() { if (A.view && A.view() === 'wallet') render(); }
function voiceOpen(a) {
  if (!couple()) return null;
  const v = numV(a.amount); if (v == null) return {err: 'ما سمعت الرصيد'};
  const w = W(); w.set.open = v; w.set.budget = 0; w.set.bh = {}; if (!w.set.start) w.set.start = startM();
  w.setAt = Date.now(); A.save(); pushSet(); after();
  return {t: 'رصيد البداية ' + fmt(v) + ' · ضايل ' + fmt(period(curM()).close)};
}
function voiceBudget(a) {
  if (!couple()) return null;
  const k = CAT[a.cat] ? a.cat : null, v = numV(a.amount);
  if (!k || v == null) return {err: 'ما فهمت أي نوع أو قديش'};
  const w = W(); w.set.cb = Object.assign({}, w.set.cb); if (v > 0) w.set.cb[k] = v; else delete w.set.cb[k];
  w.setAt = Date.now(); A.save(); pushSet(); after();
  return {t: CAT[k].e + ' ' + CAT[k].n + ': ' + (v > 0 ? 'ميزانية ' + fmt(v) : 'بدون ميزانية')};
}
function voiceFix(a) {
  if (!couple()) return null;
  const t = findTx(a.match); if (!t) return {err: 'ما لقيت العملية'};
  const rec = JSON.parse(JSON.stringify(t)), v = numV(a.amount), p = [];
  if (v != null && v > 0 && Math.abs(v - t.amount) >= 0.01) { p.push('المبلغ ' + fmt(t.amount) + ' ← ' + fmt(v)); rec.amount = v; }
  if (a.title && String(a.title) !== t.title) { p.push('الاسم'); rec.title = String(a.title).slice(0, 60); }
  if (a.cat && CAT[a.cat] && a.cat !== t.cat && t.kind !== 'in') { p.push('النوع ' + CAT[a.cat].n); rec.cat = a.cat; }
  if (typeof a.day === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(a.day) && a.day <= todayK() && a.day !== t.day) { p.push('التاريخ ' + dShort(t.day) + ' ← ' + dShort(a.day)); rec.day = a.day; }
  if (a.shop && String(a.shop) !== t.shop) { p.push('المحل'); rec.shop = String(a.shop).slice(0, 40); }
  if (!p.length) return {err: 'ما في إشي أغيّره'};
  saveTx(rec, '🎙️ تعديل: ' + p.join('، ')); after();
  return {t: '✏️ ' + (rec.title || '') + ': ' + p.join('، ')};
}
function voiceDelete(a) {
  if (!couple()) return null;
  const t = findTx(a.match); if (!t) return {err: 'ما لقيت العملية'};
  saveTx(Object.assign({}, t, {del: true}), '🎙️ حذف (' + fmt(t.amount) + ')'); after();
  return {t: '🗑 ' + t.title + ' ' + fmt(t.amount)};
}
function voiceShop(a) {
  if (!couple()) return null;
  const items = shopDone(); if (!items.length) return a.amount ? voiceAdd({do: 'spend', amount: a.amount, title: a.title || 'مشتريات', cat: a.cat || 'groc', shop: a.shop}) : {err: 'ما في أغراض معلّم عليها ✓'};
  const sig = items.map(i => i.t + ':' + (i.q || '') + (i.u || '')).sort().join('|');
  const its = items.map(i => { const lp = lastPrice(i.t), u = i.u || (lp && lp.u) || 'حبة', q = +i.q || (u === 'شيكل' ? 0 : 1), p = lp && lp.u === u ? lp.p : 0;
    return {n: i.t, q, u, p: u === 'شيكل' ? null : p || null, t: u === 'شيكل' ? q : r2(q * p)}; });
  const res = voiceAdd({do: 'spend', amount: a.amount, title: a.title || 'طلبية ' + WD[A.today().getDay()], cat: a.cat || 'groc', shop: a.shop, items: its});
  if (res && res.id) { W().shopSig = sig; A.save(); }
  return res;
}
/* several operations at once ("everything from the last hour", "all I wrote today", "all the chicken") — only ever deleted after a yes */
function findMany(a) {
  const k = norm(a.match || ''), now = Date.now(), mins = +a.since_min || 0, mine = a.mine ? me() : '';
  const day = typeof a.day === 'string' ? a.day : '', from = typeof a.from === 'string' ? a.from : '', to = typeof a.to === 'string' ? a.to : '';
  if (!k && !mins && !day && !from && !to && !mine) return [];
  return live().filter(t => (!mins || now - (t.c || 0) <= mins * 60000) && (!day || t.day === day) && (!from || t.day >= from) && (!to || t.day <= to) &&
    (!mine || t.who === mine) && (!k || [t.title, t.shop, t.note, CAT[t.cat] && CAT[t.cat].n].concat((t.items || []).map(i => i.n)).some(x => norm(x).includes(k))))
    .sort((x, y) => (y.c || 0) - (x.c || 0));
}
function deleteIds(ids) {
  let n = 0;
  (ids || []).forEach(id => { const t = W().tx.find(x => x.id === id); if (t && !t.del) { saveTx(Object.assign({}, t, {del: true}), '🎙️ حذف جماعي (' + fmt(t.amount) + ')'); n++; } });
  after(); return n;
}
const txLine = t => (t.kind === 'in' ? '+' : '-') + fmt(t.amount) + ' ' + t.title + ' · ' + dShort(t.day);
const snap = () => JSON.parse(JSON.stringify({tx: W().tx, set: W().set}));
function restore(sn) {
  if (!sn) return;
  const w = W(), old = new Map(sn.tx.map(t => [t.id, t]));
  w.tx.forEach(t => {
    const o = old.get(t.id);
    if (!o) { if (!t.del) saveTx(Object.assign({}, t, {del: true}), 'تراجع'); }
    else if (JSON.stringify(o) !== JSON.stringify(t)) saveTx(Object.assign({}, o), 'تراجع');
  });
  if (JSON.stringify(sn.set) !== JSON.stringify(w.set)) { w.set = sn.set; w.setAt = Date.now(); A.save(); pushSet(); }
  after();
}
function showTab(tab) { U.tab = tab === 'stats' ? 'stats' : 'log'; try { localStorage.setItem('aklatna-wtab', U.tab); } catch (e) {} U.m = curM(); if (A.view && A.view() === 'wallet') render(); }
function exportNow() { exportMonth(period(U.m || curM())); }

window.Wallet = {api: {period, curM: () => curM(), startM, live, catOf, CAT, IN, MONTHS, W, addM: (m, k) => addM(m, k), canRecord, save: (t, w2) => { saveTx(t, w2); after(); }, uid, me, todayK, setBudget: (k, v) => { const w = W(); w.set.cb = Object.assign({}, w.set.cb); if (v > 0) w.set.cb[k] = v; else delete w.set.cb[k]; w.setAt = Date.now(); A.save(); pushSet(); after(); }},
  askPrice, canRecord, render, onPull, shopHook, period, openForm, W, voiceAdd, voiceUndo, summary, voiceOpen, voiceBudget, voiceFix, voiceDelete, voiceShop, snap, restore, showTab, exportNow, openSettings, findMany, deleteIds, txLine};
if (location.hash === '#wallet' || window.__firstView === 'wallet') setTimeout(() => A.showView('wallet'), 0);
/* the evening reminder opens the app on "#price" */
const priceHash = () => { if (location.hash === '#price' || window.__firstView === 'price') { window.__firstView = ''; setTimeout(() => { A.showView('shop'); askPrice(); }, 400); } };
priceHash(); window.addEventListener('hashchange', priceHash);
if (A.view && A.view() !== 'wallet') { try { const nb = document.querySelector('nav.bar button[data-v="wallet"]'); if (nb) nb.hidden = !['wife', 'husband'].includes(S().role); } catch (e) {} }
})();
