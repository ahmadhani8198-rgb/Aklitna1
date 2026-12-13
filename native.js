/* أكلتنا v33 — inside the real Android app: notifications through Google (Firebase) + home-screen widgets */
(function () {
'use strict';
const CAP = window.Capacitor;
if (!(CAP && CAP.isNativePlatform && CAP.isNativePlatform())) { window.NativePush = null; return; }
let P = null;
try { P = (CAP.Plugins && CAP.Plugins.PushNotifications) || CAP.registerPlugin('PushNotifications'); } catch (e) {}
if (!P) { window.NativePush = null; return; }
const T = () => window.Together, A = window.App;
let lastToken = '', lastErr = '';

async function channel() {
  try { await P.createChannel({id: 'aklatna_news', name: 'أخبار البيت', description: 'طلبيات، شو طبخنا، عزايم', importance: 5, visibility: 1, vibration: true, lights: true, lightColor: '#4C8A2B'}); } catch (e) {}
}
async function enable(ask) {
  const linked = T() && T().linked && T().linked();
  if (!linked) return false;
  let st = await P.checkPermissions();
  if (st.receive !== 'granted') { if (!ask && st.receive === 'denied') return false; st = await P.requestPermissions(); }
  if (st.receive !== 'granted') throw new Error('denied');
  await channel();
  await P.register();
  return true;
}
P.addListener('registration', async t => {
  lastToken = t && t.value; lastErr = '';
  try { await Cloud.enablePushNative(lastToken); } catch (e) { lastErr = String(e && e.message || e); }
});
P.addListener('registrationError', e => { lastErr = String((e && e.error) || e); });
/* a notification arrived while the app is open: just refresh and show a short line */
P.addListener('pushNotificationReceived', n => {
  try { T().sync(true); } catch (e) {}
  if (n && n.data && n.data.refresh === '1') return;          /* silent "something changed" for the widgets */
  try { const X = T().X; if (X && X.toast) X.toast((n.title || '') + (n.body ? ' · ' + n.body : '')); } catch (e) {}
  try { navigator.vibrate && navigator.vibrate([60, 40, 60]); } catch (e) {}
});
/* tapped: open the house it belongs to, on the right screen */
P.addListener('pushNotificationActionPerformed', a => {
  const d = (a && a.notification && a.notification.data) || {};
  const go = () => { try { T().goHouse(d.house || '', d.url || '#home'); } catch (e) {} };
  if (T() && T().goHouse) go(); else setTimeout(go, 800);
});
setTimeout(() => { enable(false).catch(() => {}); }, 1800);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && !lastToken) enable(false).catch(() => {}); });
window.NativePush = {enable, state: () => ({token: lastToken, err: lastErr})};
})();

/* ---------- home-screen widgets + the little voice window ---------- */
(function () {
'use strict';
const CAP = window.Capacitor;
if (!(CAP && CAP.isNativePlatform && CAP.isNativePlatform())) return;
let N = null; try { N = (CAP.Plugins && CAP.Plugins.Aklatna) || CAP.registerPlugin('Aklatna'); } catch (e) {}
if (!N) return;
const A = window.App, X = () => (window.Together && Together.X) || {}, E = () => window.Extras;
const COLORS = ['#4C8A2B', '#F08A24', '#2B7A8A', '#8A2B6E'];
const EATERS = ['husband', 'son'];
/* the other houses' saved state is read again only when it changed (parsing it every few seconds was heavy) */
const parsed = {};
function stateOf(hid) {
  const s = A.S; if (s.link && s.link.house_id === hid) return s;
  const P = X().prof ? X().prof() : {map: {}};
  try {
    const raw = localStorage.getItem(P.map[hid]) || '';
    const c = parsed[hid]; if (c && c.raw === raw) return c.obj;
    const obj = JSON.parse(raw) || {}; parsed[hid] = {raw, obj}; return obj;
  } catch (e) { return {}; }
}
function base() {
  const P = X().prof ? X().prof() : {map: {}}, order = Object.keys(P.map || {}), day = A.keyOf(A.mealDate()), houses = {};
  order.forEach((id, i) => {
    const s = stateOf(id), foods = {}, plan = (s.plan || {})[day] || {};
    (s.foods || []).forEach(f => { (foods[f.type] = foods[f.type] || []).push(f.name); });
    houses[id] = {name: X().houseLabel ? X().houseLabel(id) : '', color: COLORS[i % COLORS.length], foods, revealed: Object.keys(plan).filter(k => plan[k] && plan[k].hRevealed).map(k => day + ':' + k)};
  });
  let mode = 'ask'; try { mode = localStorage.getItem('aklatna-housemode') === 'current' ? 'current' : 'ask'; } catch (e) {}
  return {name: (X().myName && X().myName()) || '', catalog: E() && E().items ? E().items().map(x => x.n) : [], order, houses,
    house_mode: mode, current: (A.S.link && A.S.link.house_id) || '', vcard: (() => { try { return localStorage.getItem('aklatna-vcard') !== 'off'; } catch (e) { return true; } })(), focus: (() => { try { return localStorage.getItem('aklatna-focus') !== 'off'; } catch (e) { return true; } })(), ears: (() => { try { return localStorage.getItem('aklatna-ears') === 'live' ? 'live' : 'ai'; } catch (e) { return 'ai'; } })(), voice: (() => { try { return localStorage.getItem('aklatna-voice') || ''; } catch (e) { return ''; } })()};
}
/* what the active house looks like right now (straight from the phone, before the server even knows) */
function local() {
  const s = A.S, hid = s.link && s.link.house_id; if (!hid) return null;
  const day = A.keyOf(A.mealDate()), plan = (s.plan || {})[day] || {}, eater = EATERS.includes(s.role), meals = {};
  A.TYPE_KEYS.forEach(k => {
    const e = plan[k]; if (!e) return;
    meals[k] = e.how === 'closed' ? '🚫 المطبخ مسكّر' : (eater ? (!e.hRevealed && !['invite', 'treat'].includes(e.how)) : (e.cooked === false && e.how === 'random')) ? 'secret'
      : e.food + (e.sides && e.sides.length ? ' + ' + e.sides.join(' و') : '');
  });
  const items = ((s.shop && s.shop.items) || []).map(i => ({t: i.t, done: !!i.done, q: E() && E().qtyLabel ? E().qtyLabel(i) : '', e: E() && E().itemEmo ? E().itemEmo(i.t) || '' : ''}));
  /* the pantry jars on the card: what ran out before first, then the everyday basics */
  const p = s.pantry || {}, seen = new Set(), top = [];
  Object.keys(p).sort((a, b) => (p[a].s === 'out' ? 0 : p[a].s === 'low' ? 1 : 2) - (p[b].s === 'out' ? 0 : p[b].s === 'low' ? 1 : 2))
    .concat(['خبز', 'ملح', 'زيت زيتون', 'رز', 'سكر', 'حليب', 'بيض', 'بصل', 'بندورة'])
    .forEach(n => { if (!seen.has(n) && top.length < 6) { seen.add(n); top.push({n, e: (E() && E().itemEmo && E().itemEmo(n)) || '🫙'}); } });
  /* the last 7 days, for the "our week" card */
  const DN = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'], week = [], now = A.mealDate();
  const fe = f => !f ? '·' : /مسكّر/.test(f) ? '🚫' : /دجاج|جاج/.test(f) ? '🍗' : /سمك/.test(f) ? '🐟' : /معكرونة|باستا|معكرون/.test(f) ? '🍝' : /شوربة/.test(f) ? '🥣' : /بيتزا/.test(f) ? '🍕' : /سلطة/.test(f) ? '🥗' : /فلافل|حمص|فول/.test(f) ? '🧆' : /منسف|مقلوبة|كبسة|رز|مجدرة/.test(f) ? '🍛' : /لحم|كفتة|شاورما/.test(f) ? '🥩' : '🍲';
  for (let i = 6; i >= 0; i--) {
    const d = A.addDays(now, -i), e = ((s.plan || {})[A.keyOf(d)]) || {}, m = e.lunch || e.dinner;
    const f = m ? (m.how === 'closed' ? 'المطبخ مسكّر' : (i === 0 && meals.lunch === 'secret' ? 'secret' : m.food)) : '';
    week.push({d: i === 0 ? 'اليوم' : DN[d.getDay()], e: f === 'secret' ? '🎁' : fe(f), f: f === 'secret' ? '🎁' : f});
  }
  let wish = null;
  const w = (s.inbox || []).filter(m => m.kind === 'wish' && Date.now() - Date.parse(m.created_at) < 3 * 864e5)[0];
  if (w && w.body) wish = {from: w.body.from || 'البيت', food: w.body.food || '', at: Date.parse(w.created_at)};
  return {id: hid, role: s.role, items, note: (s.shop && s.shop.note) || '', meals, top, week, wish,
    pantry_out: Object.keys(p).filter(k => p[k].s === 'out'), pantry_low: Object.keys(p).filter(k => p[k].s === 'low')};
}
let lastB = '', lastL = '';
function push(force) {
  try {
    const b = base(), bj = JSON.stringify(b); if (force || bj !== lastB) { lastB = bj; N.setBase({base: b}).catch(() => {}); }
    const l = local(); if (!l) return; const lj = JSON.stringify(l); if (force || lj !== lastL) { lastL = lj; N.setWidgets({houses: [l]}).catch(() => {}); }
  } catch (e) {}
}
setTimeout(() => { push(true); N.refreshWidgets().catch(() => {}); }, 2500);
window.NativeBase = () => push(true);
setInterval(() => { if (document.visibilityState === 'visible') push(false); }, 5000);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') push(true); });
/* the Android share sheet for a file the app made (the Excel statement) */
if (N && N.shareFile) window.NativeShare = (name, mime, b64) => N.shareFile({name, mime, b64});
if (N && N.shareText) window.NativeShareText = text => N.shareText({text});
window.NativeWidgets = {push, base, local, state: () => N.state(), floatState: () => N.floatState(), setFloat: on => N.setFloat({on}), showFloat: () => N.showFloat()};
})();
