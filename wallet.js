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
  const top = el('div', 'wtabs'), seg = el('div', 'wseg');
  [['log', '🧾 السجل'], ['stats', '📊 الإحصائيات']].forEach(([k, n]) => {
    const b = btn('', n, () => { U.tab = k; try { localStorage.setItem('aklatna-wtab', k); } catch (e) {} render(); });
    b.setAttribute('aria-pressed', U.tab === k ? 'true' : 'false'); seg.append(b);
  });
  const g = btn('wgear', '🎯', openSettings); g.setAttribute('aria-label', 'رصيد المحفظة والميزانية');
  top.append(seg, g);
  const mon = el('div', 'wmonth'), s0 = startM();
  const nx = btn('', '›', () => { U.m = addM(U.m, -1); render(); }), pv = btn('', '‹', () => { U.m = addM(U.m, 1); render(); });
  nx.setAttribute('aria-label', 'الشهر اللي قبل'); pv.setAttribute('aria-label', 'الشهر اللي بعد');
  nx.disabled = U.m <= s0; pv.disabled = U.m >= curM();
  mon.append(nx, el('b', null, mName(U.m)), pv);
  const out = [top, mon];
  const w = W();
  if (w.off && linked()) out.push(el('div', 'wnote', '⚠️ الدفتر شغّال على هالجوال بس. عشان يتشارك بينك وبين زوجتك، لازم يتشغّل ملف aklatna-wallet.sql مرة وحدة بـ Supabase.'));
  if (!+w.set.open && !live().length) out.push(el('div', 'wnote', '👋 أهلا بدفتر البيت! حط رصيد المحفظة من 🎯، وبعدها سجّل اللي بتصرفه، ولما تحط فيها مصاري سجّلها إيداع. الرصيد بيكمّل من شهر لشهر.'));
  body.replaceChildren(...out, U.tab === 'stats' ? statsPage() : logPage());
}

/* ---------- 🧾 the ledger ---------- */
function logPage() {
  const P = period(U.m), wrap = el('div'); wrap.style.cssText = 'display:flex;flex-direction:column;gap:12px';
  const b3 = el('div', 'wbox3');
  const b1 = el('div', 'wbox'); b1.append(el('small', null, 'رصيد أول المدة'), el('b', null, sgn(P.open)),
    el('i', null, P.m === startM() ? 'رصيد البداية' : 'من الشهر الماضي'));
  const b2 = el('div', 'wbox'), bb = el('b'); bb.append(el('span', 'wout', '-' + fmt(P.out)), document.createTextNode(' '), el('span', 'win', '+' + fmt(P.inn)));
  b2.append(el('small', null, 'الصرف · الإيداع'), bb, el('i', null, P.rows.length + ' عمليات'));
  const b4 = el('div', 'wbox end' + (P.close < 0 ? ' neg' : '')); b4.append(el('small', null, 'رصيد آخر المدة'), el('b', null, sgn(P.close)), el('i', null, U.m === curM() ? 'لحد اليوم' : 'آخر الشهر'));
  b3.append(b1, b2, b4); wrap.append(b3);

  const add = el('div', 'wadd');
  add.append(btn('go', '➖ سجّل مصروف', () => openForm(null, 'out')), btn('go alt', '➕ إيداع', () => openForm(null, 'in')));
  wrap.append(add);
  const sh = shopDone(); if (sh.length) wrap.append(btn('add-cat', '🛒 سجّل الطلبية اللي انشرت (' + sh.length + ' أغراض)', fromShop));

  if (P.rows.length) {
    const fil = el('div', 'wfil'), present = [...new Set(P.rows.map(r => catOf(r.t).k))];
    const fb = (k, label) => { const b = btn('', label, () => { U.cat = U.cat === k ? '' : k; render(); }); b.setAttribute('aria-pressed', U.cat === k ? 'true' : 'false'); fil.append(b); };
    fb('', 'الكل');
    present.forEach(k => { const c = k === 'in' ? IN : CAT[k]; fb(k, c.e + ' ' + c.n); });
    wrap.append(fil);
    const q = el('input'); q.id = 'wSearch'; q.type = 'search'; q.placeholder = '🔍 دوّر: دجاج، سوبرماركت، كهربا…'; q.value = U.q; q.enterKeyHint = 'search';
    q.oninput = () => { U.q = q.value; drawRows(); };
    wrap.append(q);
  }
  const led = el('div', 'wled'); wrap.append(led);
  function drawRows() {
    const k = norm(U.q);
    const rows = P.rows.filter(r => (!U.cat || catOf(r.t).k === U.cat) &&
      (!k || [r.t.title, r.t.shop, r.t.who, r.t.note].concat((r.t.items || []).map(i => i.n)).some(x => norm(x).includes(k)))).reverse();
    if (!rows.length) { led.replaceChildren(el('div', 'wempty', P.rows.length ? 'ما في إشي بهالبحث' : 'ما في عمليات بهالشهر لسا. أول ما تسجّل مصروف بيطلع هون مع الرصيد.')); return; }
    const h = el('div', 'wh'); h.append(el('span'), el('span', null, 'البيان'), el('span', null, 'المبلغ'), el('span', null, 'الرصيد'));
    const kids = [h]; let day = null;
    rows.forEach(r => {
      if (r.t.day !== day) {
        day = r.t.day;
        const dsum = rows.filter(x => x.t.day === day && x.t.kind !== 'in').reduce((s, x) => s + (+x.t.amount || 0), 0);
        const d = el('div', 'wday'); d.append(el('span', null, dLong(day)), el('span', null, dsum ? '-' + fmt(dsum) : '')); kids.push(d);
      }
      const t = r.t, c = catOf(t), row = btn('wr');
      const tt = el('span', 'wt'); tt.append(el('b', null, t.title || c.n), el('small', null, [t.who, t.shop, (t.items || []).length ? t.items.length + ' أصناف' : ''].filter(Boolean).join(' · ')));
      row.append(el('span', 'we', c.e), tt, el('span', 'wa ' + (t.kind === 'in' ? 'win' : 'wout'), (t.kind === 'in' ? '+' : '-') + fmt(t.amount)), el('span', 'wb', sgn(r.after)));
      row.onclick = () => openDetail(t.id);
      kids.push(row);
    });
    led.replaceChildren(...kids);
  }
  drawRows();
  if (P.rows.length) wrap.append(btn('wlink', '📤 كشف حساب ' + mName(U.m), () => exportMonth(P)));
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
    closeSheet('wDetail'); toast('انحذفت، وضلّت بسجل التعديلات'); render();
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
    const P = period(U.m); toast((f.kind === 'in' ? 'انضاف للدفتر ✅' : 'انسجّل ✅') + ' · الرصيد ' + sgn(P.close));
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
  const h = card.querySelector('.wdh'); if (h) h.textContent = '🛒 الطلبية اللي انشرت';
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
  card.append(el('div', 'wnote', '🔒 الدفتر بيشوفه بس ست الكل وسي السيد بهالبيت. الأولاد ما بيطلعلهم.'));
  const goW = el('div', 'wform-go'), go = btn('go big', '💾 احفظ', () => {
    const o = parseFloat(oIn.value) || 0;
    w.set.open = o; w.set.budget = 0; w.set.bh = {};
    if (!w.set.start) w.set.start = startM();
    const cb = {}; Object.keys(ins).forEach(k => { const v = parseFloat(ins[k].value); if (v > 0) cb[k] = v; }); w.set.cb = cb;
    w.setAt = Date.now(); A.save(); pushSet();
    closeSheet('wSet'); toast('انحفظ ✅'); render();
  });
  goW.append(go); card.append(goW);
  sh.open();
}

/* ---------- 📤 the monthly statement ---------- */
async function exportMonth(P) {
  const q = s => '"' + String(s == null ? '' : s).replace(/"/g, '""') + '"';
  const lines = [['التاريخ', 'البيان', 'النوع', 'مين', 'المحل', 'صرف', 'إيداع', 'الرصيد', 'التفصيل'].map(q).join(',')];
  lines.push([q(P.m + '-01'), q('رصيد أول المدة'), '', '', '', '', '', q(P.open), ''].join(','));
  P.rows.forEach(r => {
    const t = r.t;
    lines.push([q(t.day), q(t.title), q(catOf(t).n), q(t.who), q(t.shop), q(t.kind === 'in' ? '' : t.amount), q(t.kind === 'in' ? t.amount : ''), q(r.after),
      q((t.items || []).map(i => i.n + ' ' + qtyText(i) + ' = ' + fmt(i.t)).join(' | '))].join(','));
  });
  lines.push(['', q('المجموع'), '', '', '', q(P.out), q(P.inn), q(P.close), ''].join(','));
  lines.push(['', q('رصيد آخر المدة'), '', '', '', '', '', q(P.close), ''].join(','));
  const name = 'دفتر البيت ' + P.m + '.csv', blob = new Blob(['﻿' + lines.join('\n')], {type: 'text/csv'});
  try {
    const file = new File([blob], name, {type: 'text/csv'});
    if (navigator.canShare && navigator.canShare({files: [file]})) { await navigator.share({files: [file], title: name}); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  try { const a = el('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); toast('نزل الكشف 📤'); }
  catch (e) { toast('ما قدرت أنزّل الكشف'); }
}

/* ---------- the shop view: a shortcut after shopping ---------- */
function shopHook() {
  const sec = $('shopSec'); if (!sec) return;
  let b = $('wShopBtn');
  const ok = ['wife', 'husband'].includes(S().role) && shopDone().length;
  if (!ok) { if (b) b.hidden = true; return; }
  if (!b) { b = btn('add-cat', '', () => { App.showView('wallet'); setTimeout(fromShop, 120); }); b.id = 'wShopBtn'; sec.prepend(b); }
  b.hidden = false; b.textContent = '📒 سجّل اللي انشرى بدفتر البيت (' + shopDone().length + ')';
}

/* ---------- 🎙️ voice: "صرفت 87 عالخضرة"، "حطيت 500 بالدفتر"، "قديش ضايل؟" ---------- */
const couple = () => ['wife', 'husband'].includes(S().role);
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
  return {month: curM(), open: P.open, spent: P.out, deposits: P.inn, left: P.close, by_kind: by};
}

window.Wallet = {render, onPull, shopHook, period, openForm, W, voiceAdd, voiceUndo, summary};
if (location.hash === '#wallet' || window.__firstView === 'wallet') setTimeout(() => A.showView('wallet'), 0);
if (A.view && A.view() !== 'wallet') { try { const nb = document.querySelector('nav.bar button[data-v="wallet"]'); if (nb) nb.hidden = !['wife', 'husband'].includes(S().role); } catch (e) {} }
})();
