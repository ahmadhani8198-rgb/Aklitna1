/* أكلتنا — two phones: roles, linking, sync glue, the husband's side, and the wife's inbox. */
(function () {
'use strict';
const A = window.App, $ = id => document.getElementById(id), el = A.el;
const S = () => A.S;
const tone = (f, w, d, v) => { try { playPopTone(f, w, d, v); } catch (e) {} };
const noise = (f, d, v, t) => { try { playNoiseBurst(f, d, v, t); } catch (e) {} };
const vib = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
const R = (a, b) => a + Math.random() * (b - a);
const tomorrow = () => A.keyOf(A.today());   /* the meal day = today */
const realTomorrow = () => A.keyOf(A.addDays(A.today(), 1));
const linked = () => !!(S().link && S().link.house_id);
/* the eating side (سي السيد, the sons) vs the cooking side (ست الكل, the daughters) */
const isHusband = () => A.eater();
const ROLE = {wife: {n: 'بطبخ', e: '👩‍🍳'}, husband: {n: 'بتسوّق', e: '🛒'}, son: {n: 'ابن', e: '👦'}, daughter: {n: 'بنت', e: '👧'}};
const COOKS = ['wife', 'daughter'], MEN = ['husband', 'son'];
const myName = () => (S().link && S().link.name) || S().myName || 'حدا من البيت';
/* real names of the people in this house (no titles): the cook and the one who shops */
const nameFor = roles => { const m = (S().mem || []).find(x => roles.includes(x.role) && x.name && !x.me); return m ? m.name : ''; };
const cookName = () => nameFor(['wife']) || nameFor(['daughter']);
const shopName = () => nameFor(['husband']) || nameFor(['son']);
const DEV = (() => { try { let d = localStorage.getItem('aklatna-dev'); if (!d) { d = Math.random().toString(36).slice(2, 10); localStorage.setItem('aklatna-dev', d); } return d; } catch (e) { return 'x'; } })();
/* my own taste: سي السيد's is the house taste (it keeps dishes out of the random pick); a son keeps his to himself */
const rateMap = () => { const s = S(); if (s.role === 'husband') return s.ratings || (s.ratings = {}); return s.myRates || (s.myRates = {}); };
const FACES = {3: {e: '😍', n: 'زاكية'}, 2: {e: '😐', n: 'عادية'}, 1: {e: '😤', n: 'مش زاكية'}};

function toast(t) {
  const d = $('toast'); d.textContent = t; d.hidden = false;
  d.animate([{transform: 'translate(-50%,20px)', opacity: 0}, {transform: 'translate(-50%,0)', opacity: 1}], {duration: 250, fill: 'forwards'});
  clearTimeout(toast.t); toast.t = setTimeout(() => { d.hidden = true; }, 2600);
}
function metaVisual(e, name) {
  const m = (e && e.meta) || {};
  const f = A.findFood(name || e.food);
  const src = (name ? null : m.img) || A.imgOf(f);
  if (src) { const i = el('img'); i.src = src; i.alt = ''; i.loading = 'lazy'; return i; }
  return el('span', 'emo', m.emoji || A.emojiOf(f));
}

/* ---------- outgoing (wife) ---------- */
async function house() { const l = S().link; if (l && l.house_id) return l; return (await Cloud.me()) || S().link; }
function mealMeta(type, e) {
  const f = A.findFood(e.food), img = A.imgOf(f);
  return {by: myName(), img: img && img.length < 150000 ? img : '', emoji: A.emojiOf(f), mode: A.modeOf(f), vessel: A.vesselOf(f), ing: A.ingOf(f), appetite: A.appOf(f), ingr: A.ingrOf(f),
    sides: (e.sides || []).map(n => { const s = A.findFood(n), si = A.imgOf(s); return {name: n, img: si && si.length < 150000 ? si : '', emoji: A.emojiOf(s)}; })};
}
async function mealCooked(type) {
  if (!linked() || isHusband()) return;
  const day = tomorrow(), e = (S().plan[day] || {})[type]; if (!e) return;
  if (!e.cooked_at) e.cooked_at = new Date().toISOString();
  A.save();
  const h = await house(); if (!h) return;
  const how = e.how || 'hand', tn = A.TYPES[type].n;
  const nb = how === 'random' ? ['الأكل جاهز 🎁', myName() + ' اختارت ' + tn + ' اليوم… افتح واكشف شو هو 😋']
    : how === 'closed' ? ['🚫 المطبخ مسكّر', tn + ' اليوم: ' + ((e.meta && e.meta.reason) || 'ارتاحوا 😄')]
    : how === 'wheel' ? ['🎡 العجلة اختارت', tn + ' اليوم: ' + e.food + ' 😋']
    : ['الأكل جاهز 🍲', myName() + ' اختارت ' + tn + ' اليوم: ' + e.food + ' 😋'];
  const meta = how === 'closed' ? Object.assign({by: myName(), emoji: '🚫'}, e.meta || {}) : Object.assign(mealMeta(type, e), e.meta || {});
  await Cloud.queue({key: 'meal:' + day + ':' + type, method: 'POST', path: '/rest/v1/meals?on_conflict=house_id,day,type', prefer: 'resolution=merge-duplicates,return=minimal',
    body: {house_id: h.house_id, day, type, food: e.food, sides: e.sides || [], meta, how, cooked_at: e.cooked_at, updated_at: new Date().toISOString()},
    notify: {title: nb[0], body: nb[1], url: '#home', tag: 'meal-' + type}});
  toast(navigator.onLine ? 'وصلت لأهل البيت 🔔' : 'بتوصل أول ما يرجع النت 🔔');
}
async function nudge(type) {
  if (!linked()) return false;
  const h = await house();
  await Cloud.queue({method: 'POST', path: '/functions/v1/notify', body: {house_id: h && h.house_id, roles: MEN, title: myName() + ' بتذكّرك 💛', body: 'في ' + A.TYPES[type].n + ' مستنيك تكشفه 😉', url: '#home', tag: 'nudge'}});
  toast('ذكّرناه 🔔'); return true;
}
const shopKey = i => String((i && i.t) || '').trim().toLowerCase();
const shopSig = i => { const c = Object.assign({}, i); delete c.ut; return JSON.stringify(c); };
const shopSynced = (items, up) => { const m = {}; (items || []).forEach(i => { m[shopKey(i)] = shopSig(i); }); return {sync0: m, baseMs: up}; };
async function pushShop(notify, hid, sh) {
  if (!linked()) return;
  const h = await house(); if (!h) return;
  hid = hid || h.house_id; sh = sh || S().shop || {items: []};
  sh.updated = Date.now();
  /* v77: every item that changed since the last sync gets a stamp (u), and the server merges item by item
     from where this phone started (base_ms) — two phones ticking at the same time don't wipe each other */
  const prev = sh.sync0 || {}, now = sh.updated, sigs = {};
  (sh.items || []).forEach(i => { const k = shopKey(i), sig = shopSig(i); if (prev[k] !== sig) i.ut = now; sigs[k] = shopSig(i); });
  const base = sh.baseMs || null; sh.sync0 = sigs; sh.baseMs = now; A.save();
  await Cloud.queue({key: 'shop:' + hid, method: 'POST', path: '/rest/v1/shop?on_conflict=house_id', prefer: 'resolution=merge-duplicates,return=minimal',
    body: {house_id: hid, items: sh.items || [], note: sh.note || null, for_day: sh.for || null, updated_at: new Date(sh.updated).toISOString(), base_ms: base}, notify});
}
function shopSent() {
  if (!linked() || isHusband()) return;
  const left = ((S().shop && S().shop.items) || []).filter(i => !i.done).map(i => { const q = window.Extras && Extras.qtyLabel ? Extras.qtyLabel(i) : ''; return q ? q + ' ' + i.t : i.t; });
  pushShop({roles: MEN, title: '🛒 طلبية من ' + myName(), body: left.length + ' أغراض بستنوك: ' + left.slice(0, 3).join('، ') + (left.length > 3 ? '…' : ''), url: '#shop', tag: 'shop', persist: true, badge: left.length});
  toast(navigator.onLine ? 'الطلبية وصلت لرجال البيت 🛒' : 'رح توصل أول ما يرجع النت 🛒');
}
/* ---------- ✓✓ like WhatsApp: ✓ sent · ✓✓ grey: on the shopper's phone · ✓✓ blue: opened ---------- */
function seenWrite(hid, seenToo) {
  const s = S(), now = new Date().toISOString(), body = {house_id: hid, user_id: s.uid, name: myName(), role: s.role || '', delivered_at: now};
  if (seenToo) body.seen_at = now;
  Cloud.queue({key: 'seen:' + hid + ':' + (seenToo ? 's' : 'd'), method: 'POST', path: '/rest/v1/shop_seen?on_conflict=house_id,user_id', prefer: 'resolution=merge-duplicates,return=minimal', body});
}
/* the shopper's phone got a newer order: tell the house it arrived */
function markGot(s, d) {
  if (!isHusband() || !s.uid || !s.shop || !(s.shop.items || []).length || !s.link) return;
  const mine = (s.seenBy || []).find(r => r.u === s.uid);
  if (!mine || mine.d < (s.shop.updated || 0)) { seenWrite(s.link.house_id, false); if (mine) mine.d = Date.now(); else (s.seenBy = s.seenBy || []).push({u: s.uid, n: myName(), r: s.role, d: Date.now(), s: 0}); }
}
/* the shopper opened the order */
let seenLast = '';
function markShopSeen() {
  const s = S(); if (!isHusband() || !s.uid || !s.shop || !(s.shop.items || []).length || !s.link || !linked()) return;
  if (document.visibilityState !== 'visible' || (A.view && A.view() !== 'shop')) return;
  const k = s.link.house_id + ':' + (s.shop.updated || 0); if (k === seenLast) return; seenLast = k;
  const mine = (s.seenBy || []).find(r => r.u === s.uid);
  if (mine && mine.s >= (s.shop.updated || 0)) return;
  seenWrite(s.link.house_id, true);
  if (mine) { mine.s = mine.d = Date.now(); } else (s.seenBy = s.seenBy || []).push({u: s.uid, n: myName(), r: s.role, d: Date.now(), s: Date.now()});
}
/* for the cook's list: the ticks of one item (or of the whole order) */
function ticks(it) {
  const s = S(), sh = s.shop || {}, ref = (it && it.at) || sh.updated || 0;
  const others = (s.seenBy || []).filter(r => r.u !== s.uid && !['wife'].includes(r.r));
  const sawBy = others.filter(r => r.s >= ref), gotBy = others.filter(r => r.d >= ref);
  if (sawBy.length) return {c: 'seen', t: '✓✓', who: sawBy, at: Math.max(...sawBy.map(r => r.s)), word: 'شافها'};
  if (gotBy.length) return {c: 'got', t: '✓✓', who: gotBy, at: Math.max(...gotBy.map(r => r.d)), word: 'وصلت لجوال'};
  return {c: 'sent', t: '✓', who: [], at: 0, word: 'انبعتت'};
}
function ticksLine() {
  if (!linked() || !(S().shop && (S().shop.items || []).some(i => !i.done))) return null;
  const k = ticks(null), tm = k.at ? new Date(k.at).toLocaleTimeString('ar', {hour: 'numeric', minute: '2-digit'}) : '';
  const names = k.who.map(r => r.n).filter(Boolean).join(' و');
  const line = el('li', 'ticks ' + k.c);
  line.append(el('b', null, k.t), document.createTextNode(' ' + (k.c === 'sent' ? 'انبعتت · لسّا ما وصلت لحدا' : k.c === 'got' ? 'وصلت لجوال ' + (names || 'المشتري') + (tm ? ' · ' + tm : '') : 'شافها ' + (names || 'المشتري') + (tm ? ' · ' + tm : ''))));
  return line;
}
function shopChanged(hid) {
  if (!linked()) return;
  const own = !hid || hid === S().link.house_id, sh = own ? S().shop : (S().shops || {})[hid];
  const items = (sh && sh.items) || [], left = items.filter(i => !i.done).length;
  const all = isHusband() && items.length && !left;
  pushShop(all ? {roles: COOKS, title: '✅ ' + myName() + ' جاب كل المشتريات', body: 'يسلمو إيديه 😄', url: '#shop', tag: 'shop-done'} : null, own ? null : hid, own ? null : sh);
  const total = shopLeft(); badge(isHusband() ? total : 0);
  if (isHusband() && !total) closeNotifs('shop');
}
function shopLeft() {
  const n = sh => ((sh && sh.items) || []).filter(i => !i.done).length;
  return n(S().shop) + Object.values(S().shops || {}).reduce((a, sh) => a + n(sh), 0);
}
function badge(n) { try { if (navigator.setAppBadge) n ? navigator.setAppBadge(n) : navigator.clearAppBadge(); } catch (e) {} }
function closeNotifs(tag) { try { navigator.serviceWorker.ready.then(r => r.getNotifications({tag})).then(ns => ns.forEach(n => n.close())); } catch (e) {} }

/* ---------- incoming ---------- */
let pulling = false;
async function sync(quiet) {
  if (!Cloud.ready() || !linked() || pulling) return;
  pulling = true;
  const s0 = S();
  try {
    const d = await Cloud.pull(A.keyOf(A.today()));
    if (!d) return;
    /* the house was switched while this was loading: these rows belong to the other house — drop them */
    if (S() !== s0 || (d.hid && s0.link && d.hid !== s0.link.house_id)) return;
    const s = S();
    let before = ''; try { before = JSON.stringify(s); } catch (e) {}
    s.ratings = {}; d.ratings.forEach(r => { s.ratings[r.food] = r.score; });
    if (d.shop) {
      const up = Date.parse(d.shop.updated_at) || 0;
      if (!s.shop || up > (s.shop.updated || 0)) s.shop = Object.assign({items: d.shop.items || [], note: d.shop.note || '', for: d.shop.for_day, updated: up}, shopSynced(d.shop.items, up));
    }
    /* ✓✓ who got the order and who opened it */
    if (Array.isArray(d.seen)) { s.seenBy = d.seen.map(r => ({u: r.user_id, n: r.name || '', r: r.role || '', d: Date.parse(r.delivered_at) || 0, s: Date.parse(r.seen_at) || 0})); if (d.uid) s.uid = d.uid; markGot(s, d); }
    /* shopping lists of my other houses (my parents' house when I'm a son there) */
    const shops = {};
    (d.shops || []).filter(x => x.house_id !== s.link.house_id).forEach(x => {
      const up = Date.parse(x.updated_at) || 0, cur = (s.shops || {})[x.house_id];
      shops[x.house_id] = cur && (cur.updated || 0) >= up ? cur : Object.assign({items: x.items || [], note: x.note || '', for: x.for_day, updated: up}, shopSynced(x.items, up));
    });
    s.shops = shops;
    syncInvites(s, d.invites || [], quiet);
    if (isHusband()) {
      const keep = {};
      Object.keys(s.plan).forEach(k => A.TYPE_KEYS.forEach(t => { const e = s.plan[k][t]; if (e && e.hRevealed) keep[k + t] = e.food + '|' + e.cooked_at; }));
      const plan = {};
      Object.keys(s.plan).filter(k => k < A.keyOf(A.today())).forEach(k => { plan[k] = s.plan[k]; });
      d.meals.forEach(m => {
        plan[m.day] = plan[m.day] || {};
        plan[m.day][m.type] = {food: m.food, sides: m.sides || [], meta: m.meta || {}, how: m.how, cooked_at: m.cooked_at, changes: [],
          hRevealed: ['treat', 'invite', 'hand', 'wheel', 'closed'].includes(m.how) || keep[m.day + m.type] === m.food + '|' + m.cooked_at};
      });
      s.plan = plan;
      badge(shopLeft());
    } else {
      /* cooks: take what's newer on the server — a treat, an invitation, or what the other cook of the house (mother or daughter) cooked */
      d.meals.forEach(m => {
        if (!m.cooked_at) return;
        s.plan[m.day] = s.plan[m.day] || {};
        const cur = s.plan[m.day][m.type], curT = cur && cur.cooked_at ? Date.parse(cur.cooked_at) : 0;
        if (!cur || Date.parse(m.cooked_at) > curT || (cur.how === m.how && (m.how === 'treat' || m.how === 'invite' || m.how === 'closed' || m.how === 'wheel')))
          s.plan[m.day][m.type] = {food: m.food, sides: m.sides || [], how: m.how, meta: m.meta || {}, cooked: true, cooked_at: m.cooked_at, changes: []};
      });
    }
    {
      const kinds = isHusband() ? ['thanks'] : ['react', 'wish'];
      const before = new Set((s.inbox || []).map(m => m.id));
      s.inbox = d.messages.filter(m => kinds.includes(m.kind) && (m.body && m.body.dev ? m.body.dev !== DEV : m.from_role !== s.role)).slice(0, 30);
      const fresh = s.inbox.filter(m => !before.has(m.id) && !(s.seen || []).includes(m.id));
      if (fresh.length && !quiet && before.size) toast('💌 وصلتك رسالة من ' + ((fresh[0].body && fresh[0].body.from) || 'البيت'));
    }
    if (window.Extras) { try { Extras.onPull(d); } catch (e) {} }
    if (window.Wallet) { try { Wallet.onPull(d); } catch (e) {} }
    if (!s.infoAt || Date.now() - s.infoAt > 5 * 60000) loadInfo();
    /* old days keep the dish name and emoji, not a big photo: the saved state stays small and fast */
    const old = A.keyOf(A.addDays(A.today(), -3));
    Object.keys(s.plan || {}).forEach(k => { if (k >= old) return; A.TYPE_KEYS.forEach(t => { const e = s.plan[k][t]; if (e && e.meta && typeof e.meta.img === 'string' && e.meta.img.startsWith('data:')) delete e.meta.img; }); });
    /* nothing new from the server: no saving, no redrawing (that redraw was the flicker every 15 seconds) */
    let after = ''; try { after = JSON.stringify(s); } catch (e) {}
    if (!before || after !== before) { A.save(); A.render(); }
  } catch (e) { /* offline or not set up: stay quiet */ }
  finally { pulling = false; if (S() !== s0) setTimeout(() => sync(true), 60); }
  refreshStatus();
}

/* ---------- onboarding + house screen ---------- */
function onboard() {
  /* the new welcome (simple.js) always; the old sheet only if it truly isn't there */
  const go = () => { if (window.Simple && Simple.onboard) { Simple.onboard('role'); return; } $('roleSheet').hidden = false; document.body.style.overflow = 'hidden'; };
  if (window.Simple || document.readyState === 'complete') go(); else window.addEventListener('load', go, {once: true});
}
function pickRole(r) {
  S().role = r; A.save();
  $('roleSheet').hidden = true; document.body.style.overflow = '';
  A.render(); A.showView(Cloud.ready() && !linked() ? 'house' : 'home');
}
$('roleWife').onclick = () => pickRole('wife');
$('roleHusband').onclick = () => pickRole('husband');
$('roleSon').onclick = () => pickRole('son');
$('roleDaughter').onclick = () => pickRole('daughter');

let waitSince = 0, waitT = null;
async function refreshStatus() {
  const n = Cloud.ready() ? await Cloud.pending().catch(() => 0) : 0;
  const st = $('syncChip');
  if (!linked()) { st.hidden = true; return; }
  st.hidden = false;
  /* a write that goes out within a few seconds is normal: show "waiting" only after 4 seconds */
  if (n) { if (!waitSince) waitSince = Date.now(); clearTimeout(waitT); if (Date.now() - waitSince < 4000) { waitT = setTimeout(refreshStatus, 4100 - (Date.now() - waitSince)); } }
  else { waitSince = 0; clearTimeout(waitT); }
  const showWait = n && waitSince && Date.now() - waitSince >= 4000;
  st.textContent = showWait ? '⏳ ' + n + ' بانتظار النت' : '☁️ متزامن';
  st.className = 'chip-sync' + (showWait ? ' wait' : '');
  if (A.view() === 'house' && !houseBusy()) renderHouse();
}
window.addEventListener('cloud', refreshStatus);
/* someone is typing a code or a name on the house screen: leave it alone */
function houseBusy() { return [...document.querySelectorAll('#houseBody input')].some(i => i.value || i === document.activeElement); }

let houseRun = 0;
async function renderHouse() {
  const run = ++houseRun, box = $('houseBody'); box.replaceChildren();
  const s = S(), roleName = (ROLE[s.role] || ROLE.wife).e + ' ' + (ROLE[s.role] || ROLE.wife).n + (s.link && s.link.name ? ' · ' + s.link.name : '');
  const card = (cls) => { const c = el('div', 'hcard' + (cls ? ' ' + cls : '')); box.append(c); return c; };
  const btn = (t, cls, fn) => { const b = el('button', cls || 'go big', t); b.type = 'button'; b.onclick = fn; return b; };

  headChip();
  const r = card(); r.append(el('h3', null, 'هالجوال لـ'), el('p', 'hbig', roleName));
  if (!linked()) r.append(btn('غيّر', 'lnk', () => onboard()));

  if (!Cloud.ready()) {
    const c = card('warn');
    c.append(el('h3', null, 'المزامنة لسا مش مفعّلة'), el('p', 'mnote', 'لازم إعداد Supabase مرة وحدة. لحد هداك، التطبيق شغّال على هالجوال لحاله.'));
    return;
  }
  if (!linked()) {
    const c = card();
    c.append(el('h3', null, 'اربطوا الجوالات'), el('p', 'mnote', 'واحد بيعمل بيت وبيعطي الكود لباقي العيلة. لازم نت لهالخطوة بس.'));
    const nm = el('input'); nm.type = 'text'; nm.maxLength = 30; nm.placeholder = 'اسمك (مثلاً: أحمد)'; nm.id = 'myName'; nm.autocomplete = 'off';
    const hn = el('input'); hn.type = 'text'; hn.maxLength = 30; hn.placeholder = 'اسم البيت (مثلاً: بيت أبو أحمد)'; hn.id = 'hName'; hn.autocomplete = 'off';
    c.append(nm, hn);
    c.append(btn('🏠 اعمل بيت جديد', 'go big', async () => {
      try { setBusy(true); const me = await Cloud.createHouse(s.role, nm.value.trim(), hn.value.trim(), true); s.link = me; firstProfile(me); A.save(); askPush(); sync(true); goLive(); renderHouse(); }
      catch (e) { $('houseErr').textContent = errText(e); } finally { setBusy(false); }
    }));
    const j = el('div', 'joinrow');
    const inp = el('input'); inp.type = 'text'; inp.inputMode = 'numeric'; inp.maxLength = 6; inp.placeholder = 'الكود من ٦ أرقام'; inp.id = 'joinCode'; inp.autocomplete = 'off';
    inp.oninput = () => { $('houseErr').textContent = ''; };
    j.append(inp, btn('🔑 انضم', 'go', async () => {
      const code = inp.value.replace(/\D/g, '');
      if (code.length !== 6) { $('houseErr').textContent = 'الكود لازم يكون ٦ أرقام.'; return; }
      try { setBusy(true); const me = await Cloud.joinHouse(code, s.role, nm.value.trim(), true); s.link = me; firstProfile(me); A.save(); askPush(); await sync(true); goLive(); renderHouse(); }
      catch (e) { $('houseErr').textContent = errText(e); } finally { setBusy(false); }
    }));
    c.append(el('p', 'or', 'أو عندك كود؟'), j, el('div', 'err', '')); c.lastChild.id = 'houseErr';
    return;
  }
  const c = card('ok');
  c.append(el('h3', null, (s.hname || s.link.hname || 'البيت') + ' ✓'), el('p', 'mnote', 'كود البيت (اعطيه لباقي العيلة لينضموا):'));
  const code = el('div', 'hcode', s.link.code); c.append(code);
  const mem = el('div', 'members'); mem.append(el('p', 'mnote', 'بنشيك مين انضم…')); c.append(mem);
  const famBox = el('div');
  Cloud.info(s.link.house_id).then(i => {
    if (!i || run !== houseRun) return;
    s.hname = i.name || ''; s.links = i.links || []; s.mem = i.members || []; s.infoAt = Date.now(); A.save();
    mem.replaceChildren(...memberChips(i.members || []));
    renderFamily(famBox, i);
  }).catch(() => { mem.replaceChildren(el('p', 'mnote', 'ما في نت هلأ، بس الربط محفوظ.')); renderFamily(famBox, null); });
  housesCard(card());
  box.append(famBox);

  const pushOn = await Cloud.get('push').catch(() => false), perm = ('Notification' in window) ? Notification.permission : 'unsupported';
  const pend = await Cloud.pending().catch(() => 0);
  if (run !== houseRun) return;
  const n = card();
  n.append(el('h3', null, '🔔 الإشعارات'));
  if (perm === 'unsupported') n.append(el('p', 'mnote', 'هالمتصفح ما بيدعم الإشعارات. على أندرويد افتحه من Chrome وثبّته على الشاشة.'));
  else if (pushOn && perm === 'granted') n.append(el('p', 'mnote', 'مفعّلة ✓ رح يوصلك إشعار حتى لو التطبيق مسكّر.'));
  else if (perm === 'denied') n.append(el('p', 'mnote', 'الإشعارات مسكّرة. فعّلها من إعدادات الموقع بالمتصفح، وارجع اضغط هون.'), btn('جرّب مرة ثانية', 'go', () => askPush(true)));
  else n.append(el('p', 'mnote', 'عشان يوصلك خبر أول ما يصير إشي.'), btn('🔔 فعّل الإشعارات', 'go big', () => askPush(true)));

  const q = card();
  q.append(el('h3', null, '☁️ المزامنة'), el('p', 'mnote', pend ? pend + ' أشياء بتترفع أول ما يرجع النت.' : 'كل إشي مرفوع ✓'));
  const lv0 = Cloud.liveState ? Cloud.liveState() : 'off';
  q.append(el('p', 'mnote', lv0 === 'on' ? '⚡ التحديث الفوري شغّال' : 'التحديث كل ١٥ ثانية والتطبيق مفتوح'));
  q.append(btn('🔄 زامن هلأ', 'lnk', () => { Cloud.flush(); sync(); }));

  const dg = card(); dg.append(el('h3', null, '🩺 فحص الربط'), el('p', 'mnote', 'إذا في إشي مش واصل، اضغط فحص وصوّر النتيجة.'));
  const res = el('div', 'diag'); dg.append(res);
  const r2 = el('div', 'mrow');
  /* v73: a long press on «افحص» shares the phone's hidden log (why the mic closed, what failed) so it can be sent for checking */
  const chk = btn('🩺 افحص', 'go', () => { if (chk._long) { chk._long = false; return; } runCheck(res); });
  { let t = 0; const nak = () => window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Aklatna;
    chk.addEventListener('pointerdown', () => { clearTimeout(t); t = setTimeout(async () => { const p = nak(); if (!p || !p.shareLog) return; chk._long = true; try { navigator.vibrate && navigator.vibrate(30); } catch (e) {} try { await p.shareLog(); } catch (e) {} }, 700); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => chk.addEventListener(ev, () => clearTimeout(t)));
    chk.addEventListener('contextmenu', e => e.preventDefault()); }
  r2.append(chk, btn('🔔 إشعار تجربة للجوال التاني', 'lnk', async () => {
    res.replaceChildren(el('p', 'mnote', 'عم نبعت…'));
    const r = await Cloud.testPush(s.link.house_id);
    if (r.ok && !r.sent && r.failed && r.failed.length) { res.replaceChildren(line(false, 'الدالة شغّالة بس جوجل رفض الإشعار (' + r.failed.join('، ') + '). ' + (r.failed.some(x => x === '403' || x === '401') ? 'مفتاح VAPID_PUBLIC_KEY بالـ Secrets مش نفس اللي بالتطبيق، أو مش زوج مع المفتاح الخاص.' : 'على الجوال التاني: ⚙️ ← فعّل الإشعارات من جديد.'))); return; }
    res.replaceChildren(line(r.ok && r.sent > 0, r.ok ? (r.sent > 0 ? 'وصل لـ ' + r.sent + ' جوال. إذا ما وصل خلال دقيقة: شيك إعدادات إشعارات Chrome عالجوال التاني.' : 'الدالة شغّالة بس الجوال التاني مش مسجّل للإشعارات. افتح زيتونة عنده ← ⚙️ ← فعّل الإشعارات.') : notifyHelp(r)));
  }));
  dg.append(r2);
  const ver = card(); ver.append(el('h3', null, '📦 النسخة'), el('p', 'mnote', 'هالجوال شغّال على: ' + APP_VER));
  const sOn = () => { try { return localStorage.getItem('aklatna-tapsound') !== 'off'; } catch (e) { return true; } };
  const sb = btn(sOn() ? '🔊 صوت الضغطات: شغّال' : '🔇 صوت الضغطات: مطفي', 'lnk', () => { try { localStorage.setItem('aklatna-tapsound', sOn() ? 'off' : 'on'); } catch (e) {} sb.textContent = sOn() ? '🔊 صوت الضغطات: شغّال' : '🔇 صوت الضغطات: مطفي'; });
  sb.id = 'tapSound'; ver.append(sb);
  if (houseCount() > 1) {
    /* the assistant, when you don't say which house: ask, or just use the one that's open (with a "change" button) */
    const hm = () => { try { return localStorage.getItem('aklatna-housemode') === 'current' ? 'current' : 'ask'; } catch (e) { return 'ask'; } };
    const hl = () => hm() === 'current' ? '🏠 المساعد لما ما أحدد البيت: البيت الفاتح (وبقدر أغيّر)' : '🏠 المساعد لما ما أحدد البيت: اسألني';
    const hb = btn(hl(), 'lnk', () => { try { localStorage.setItem('aklatna-housemode', hm() === 'current' ? 'ask' : 'current'); } catch (e) {} hb.textContent = hl(); try { window.NativeWidgets && NativeWidgets.push(true); } catch (e) {} });
    hb.id = 'houseMode'; ver.append(hb);
  }
  if (window.NativeWidgets && NativeWidgets.floatState) {
    /* 🛍️ the side tab: a little tongue at the screen edge while there's shopping to do */
    const fb = btn('🛍️ الزر العايم: …', 'lnk', async () => { try { const st = await NativeWidgets.floatState(); const r = await NativeWidgets.setFloat(!st.on); paint(r); if (r.on && !r.allowed) toast('فعّل «الظهور فوق التطبيقات» لزيتونة، وارجع 👈'); } catch (e) { toast('بدها APK جديد'); } });
    /* thrown on ✕ earlier: a button to bring it back now instead of waiting for a new item */
    const back = btn('↩️ رجّع الزر العايم', 'lnk', async () => { try { paint(await NativeWidgets.showFloat()); toast('رجع 👍'); } catch (e) { toast('بدها APK جديد'); } });
    back.id = 'floatBack'; back.hidden = true;
    const paint = st => { fb.textContent = st && st.on ? (st.allowed ? '🛍️ الزر العايم: شغّال' : '🛍️ الزر العايم: بستنى الإذن ⚠️') : '🛍️ الزر العايم: مطفي'; back.hidden = !(st && st.on && st.hidden); };
    /* v73: hide only the floating button's notification (the button stays; the order, timer and house notifications stay) */
    const quiet = btn('🔕 اخفِ إشعار الزر العايم', 'lnk', async () => { const P = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Aklatna;
      try { if (P && P.floatNoteSettings) { await P.floatNoteSettings(); toast('طفّي «الزر العايم» بس 👈'); } else toast('بدها APK جديد'); } catch (e) { toast('بدها APK جديد'); } });
    const offq = btn('📥 أوامر بدون نت', 'lnk', () => window.OfflineQ && OfflineQ.open());
    const vprint = btn('🎙️ بصمة صوتي', 'lnk', () => window.VoicePrint && VoicePrint.open());
    /* v75 🧪: the room 3 s → its voice through the speaker (echo) → your voice 5 s; a report + clips go to the share sheet */
    const mt = btn('🧪 اختبار المايك', 'lnk', async () => {
      const P = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Aklatna; if (!P || !P.micTest) { toast('بدها APK جديد'); return; }
      if (mt._busy) return; mt._busy = true; const t0 = mt.textContent;
      const W = {room: '🤫 ٣ ثواني سكوت…', echo: '🔊 هلأ بيطلع صوت، خليك ساكت…', you: '🗣️ احكي أي إشي ٥ ثواني…', done: '📦 بجهّز الملف…'};
      let L = null; try { L = await P.addListener('mictest', e => { mt.textContent = (W[e.what] || '') + ' ' + (e.pct | 0) + '%'; }); } catch (e) {}
      mt.textContent = W.room;
      let r = {}; try { r = await P.micTest(); } catch (e) { r = {ok: false, err: String(e && e.message || e)}; }
      try { L && L.remove(); } catch (e) {} mt._busy = false; mt.textContent = t0;
      if (r.need === 'mic') toast('اسمحلي بالمايك وارجع جرّب'); else if (!r.ok) toast('ما زبط: ' + (r.err || ''));
      else if (r.report) { const m = /النسبة ([\d.]+)/.exec(r.report); toast('✓ خلص' + (/بيسكّر المايك/.test(r.report) ? ' · الجوال بيسكّر المايك وهي بتحكي' : m ? ' · الصدى ' + m[1] : '') + ' · ابعتلي الملف'); }
    });
    fb.id = 'floatTab'; ver.append(fb, back, quiet, offq, vprint, mt); NativeWidgets.floatState().then(paint).catch(() => { fb.remove(); back.remove(); });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && document.body.contains(fb)) NativeWidgets.floatState().then(paint).catch(() => {}); });
  }
  ver.append(btn('🔄 حدّث التطبيق لآخر نسخة', 'lnk', hardUpdate));
  const out = card('danger'); let sure = false;
  const lvT = 'اطلع من ' + (s.hname || 'هالبيت') + ' على هالجوال';
  const lv = btn(lvT, 'lnk', async () => {
    if (!sure) { sure = true; lv.textContent = 'أكيد؟ اضغط مرة ثانية'; setTimeout(() => { sure = false; lv.textContent = lvT; }, 3000); return; }
    const id = S().link.house_id, rest = await Cloud.leaveHouse(id);
    const P = prof(); delete P.map[id];
    if (rest.length) { const nx = rest[0].house_id; P.map[nx] = P.map[nx] || 'aklatna-h-' + nx; P.active = nx; saveProf(P); if (A.KEY !== 'aklatna-v1') try { localStorage.removeItem(A.KEY); } catch (e) {} location.reload(); return; }
    P.active = ''; saveProf(P); S().link = null; A.save(); renderHouse(); refreshStatus();
  });
  out.append(lv);
}
function line(ok, text, warn) { const p = el('p', 'dl ' + (ok ? 'ok' : warn ? 'warn' : 'bad')); p.append(el('b', null, ok ? '✅' : warn ? '⚠️' : '❌'), document.createTextNode(' ' + text)); return p; }
function notifyHelp(r) {
  const m = (r.status || '') + ' ' + (r.msg || '');
  if (r.status === 401 || /jwt/i.test(m)) return 'دالة notify رافضة الدخول (' + m.trim() + '). بـ Supabase: Edge Functions ← notify ← Details ← طفّي "Verify JWT" واحفظ.';
  if (r.status === 404) return 'دالة notify مش موجودة. لازم تنعمل باسم notify بالضبط (' + m.trim() + ').';
  if (r.status >= 500 || /boot|vapid/i.test(m)) return 'دالة notify فيها مشكلة إعداد (' + m.trim() + '). شيك الـ Secrets: VAPID_PUBLIC_KEY و VAPID_PRIVATE_KEY و VAPID_SUBJECT.';
  if (!r.status) return navigator.onLine ? 'السيرفر رفض الطلب قبل ما يوصل الدالة (' + m.trim() + '). بـ Supabase: Edge Functions ← notify ← طفّي Verify JWT واحفظ. إذا مطفية: تأكد إن اسم الدالة notify بالضبط وإنها Deployed.' : 'ما في نت هلأ.';
  return 'خطأ بالإشعار: ' + m.trim();
}
const ago = t => { if (!t) return 'أبداً'; const s = Math.round((Date.now() - t) / 1000); return s < 60 ? 'قبل ' + s + ' ثانية' : s < 3600 ? 'قبل ' + Math.round(s / 60) + ' دقيقة' : 'قبل ' + Math.round(s / 3600) + ' ساعة'; };
async function runCheck(res) {
  res.replaceChildren(el('p', 'mnote', 'عم نفحص…'));
  if (!Cloud.check) { res.replaceChildren(line(false, 'الجوال لسا عليه ملفات من نسخة قديمة. سكّر التطبيق من قائمة التطبيقات المفتوحة وافتحه مرتين.')); return; }
  let c; try { c = await Cloud.check(); } catch (e) { res.replaceChildren(line(false, 'الفحص ما زبط: ' + e.message)); return; }
  const L = [];
  L.push(line(c.session, c.session ? 'الدخول للسيرفر تمام' : 'ما قدرنا ندخل للسيرفر: ' + (c.sessionErr || '') + (/anonymous|signup/i.test(c.sessionErr || '') ? ' ← فعّل Allow anonymous sign-ins' : '')));
  const ms = uniqMembers(c.info && c.info.members);
  const hasCook = ms.some(m => COOKS.includes(m.role)), hasMan = ms.some(m => MEN.includes(m.role));
  L.push(line(hasCook && hasMan, c.info ? 'البيت ' + c.info.code + ': ' + ms.map(m => (ROLE[m.role] || ROLE.wife).e + ' ' + (m.name || (ROLE[m.role] || ROLE.wife).n)).join(' · ') : 'ما قدرنا نجيب معلومات البيت: ' + (c.infoErr || '')));
  L.push(line(!c.pending, c.pending ? c.pending + ' أشياء عالقة ما ترفّعت' : 'كل إشي مرفوع · آخر رفع ' + ago(c.lastOk), c.pending && navigator.onLine === false));
  if (c.lastErr && Date.now() - c.lastErr.at < 864e5) L.push(line(false, 'آخر خطأ رفع (' + ago(c.lastErr.at) + '): ' + c.lastErr.status + ' ' + c.lastErr.msg + ' ← ' + (c.lastErr.path || '').split('?')[0], true));
  const NV = window.Voice && Voice.NATIVE;
  if (NV) {
    const mic = Voice.NP('SpeechRecognition');
    let micOk = false, wg = null;
    try { micOk = !!(mic && (await mic.available()).available); } catch (e) {}
    try { wg = window.NativeWidgets ? await NativeWidgets.state() : null; } catch (e) {}
    L.push(line(true, '📱 هاد التطبيق الحقيقي (APK)'));
    L.push(line(micOk, micOk ? 'مايك الجوال جاهز 🎤' : 'مايك الجوال مش واصل'));
    if (!wg) L.push(line(false, 'الويدجتس بدها APK جديد', true));
    else L.push(line(wg.session, wg.session ? 'الويدجتس جاهزة' + ((wg.mic + wg.shop + wg.today + (wg.cards || 0)) ? ' · على الشاشة: ' + [wg.mic ? '🍲' : '', wg.cards ? '🃏' : '', wg.shop ? '🛒' : '', wg.today ? '🍽️' : ''].join('') : ' · اضغط مطوّل عالشاشة الرئيسية ← ويدجت ← زيتونة') + (wg.float ? ' · 🛍️ الزر العايم شغّال' : '') : 'الويدجتس لسا مش مربوطة، سكّر التطبيق وافتحه', true));
    const np = window.NativePush ? NativePush.state() : {}, saved = await Cloud.nativePushSaved();
    if (!window.NativePush) L.push(line(false, 'إشعارات البيت: لازم APK جديد فيه Firebase', true));
    else if (saved) L.push(line(true, 'إشعارات البيت مسجّلة عند جوجل 🔔'));
    else L.push(line(false, np.err ? 'إشعارات البيت ما تسجّلت: ' + np.err + (/google|firebase|FIS|SERVICE_NOT/i.test(np.err) ? ' ← تأكد من ملف google-services.json' : '') : 'إشعارات البيت لسا مش مسجّلة: اضغط 🔔 فعّل الإشعارات'));
  }
  if (!NV) L.push(line(c.perm === 'granted', c.perm === 'granted' ? 'إذن الإشعارات مسموح' : c.perm === 'denied' ? 'الإشعارات ممنوعة من المتصفح: Chrome ← ⋮ ← معلومات الموقع ← الإشعارات ← سماح' : c.perm === 'unsupported' ? 'هالمتصفح ما بيدعم الإشعارات، افتحه من Chrome المثبّت' : 'لسا ما سمحت بالإشعارات'));
  if (!NV) L.push(line(c.sw, c.sw ? 'الـ Service Worker شغّال' : 'الـ Service Worker مش شغّال: سكّر التطبيق وافتحه مرة ثانية'));
  if (!NV) L.push(line(c.sub && c.subSaved, !c.sub ? 'هالجوال مش مشترك بالإشعارات: اضغط 🔔 فعّل الإشعارات' : c.subSaved ? 'اشتراك الإشعارات محفوظ عالسيرفر' : 'الاشتراك موجود بس مش محفوظ عالسيرفر' + (c.subErr ? ': ' + c.subErr : '')));
  if (c.session) {
    let ai = null; try { ai = await Promise.race([Cloud.req('POST', '/functions/v1/notify', {ai: true, ping: true}), new Promise((_, r) => setTimeout(() => r(new Error('timeout')), 15000))]); } catch (e) { ai = {ok: false, err: e.status === 404 ? 'old_fn' : 'net', detail: e.message}; }
    const why = {no_key: 'المفتاح GEMINI_API_KEY مش محطوط بـ Supabase ← Edge Functions ← Secrets', bad_key: 'المفتاح GEMINI_API_KEY غلط، انسخه من جديد', busy: 'جوجل رافض: خلص المسموح المجاني (' + String((ai && ai.detail) || '').slice(0, 70) + ')', limit: 'وصلنا الحد اليومي', old_fn: 'الدالة smart-service لسا قديمة، حط notify.ts الجديد', ai_failed: 'جوجل ما ردّ: ' + ((ai && ai.detail) || ''), bad_json: 'جوجل ردّ بشكل غريب', net: 'ما وصلنا للدالة'};
    L.push(line(ai && ai.ok, ai && ai.ok ? 'المساعد الذكي جاهز 🧠' + (ai.model ? ' · ' + ai.model + (ai.ms ? ' · ' + (ai.ms / 1000).toFixed(1) + ' ثانية' : '') : '') : 'المساعد الذكي مش شغّال: ' + (why[ai && ai.err] || (ai && (ai.err || ai.error)) || 'الدالة قديمة، حط notify.ts الجديد') + ' (بيشتغل المساعد البسيط بداله)', true));
  }
  const n = c.lastNotify;
  if (n) L.push(line(n.ok && n.res && n.res.sent > 0, n.ok ? 'آخر إشعار (' + ago(n.at) + '): وصل لـ ' + ((n.res && n.res.sent) || 0) + ' جوال' + (!(n.res && n.res.sent) ? ' ← الجوال التاني مش مسجّل للإشعارات' : '') : 'آخر إشعار فشل (' + ago(n.at) + '): ' + notifyHelp(n), n.ok));
  L.push(line(c.live === 'on', c.live === 'on' ? 'التحديث الفوري شغّال ⚡' : 'التحديث الفوري مش شغّال' + (c.liveErr ? ' (' + c.liveErr + ')' : '') + ' ← شغّل ملف aklatna-realtime.sql مرة وحدة. لحد هداك بيتحدث كل ١٥ ثانية.', true));
  res.replaceChildren(...L);
}
function setBusy(b) { document.querySelectorAll('#houseBody button').forEach(x => { x.disabled = b; }); }
function errText(e) {
  const m = String(e && e.message || e);
  if (!e || !e.status) return 'ما في نت، أو الإعداد مش كامل. جرّب كمان شوي.';
  if (/wrong code/.test(m)) return 'الكود غلط. تأكد منه.';
  if (/anonymous|signups/i.test(m)) return 'لازم تفعيل Allow anonymous sign-ins بـ Supabase.';
  return 'صار خطأ: ' + m;
}
async function askPush(force) {
  if (window.NativePush) {
    try { await NativePush.enable(true); if (force) toast('الإشعارات مفعّلة 🔔'); }
    catch (e) { if (force) toast(String(e && e.message) === 'denied' ? 'الإشعارات مش مسموحة: الإعدادات ← التطبيقات ← زيتونة ← الإشعارات' : 'ما قدرنا نفعّل الإشعارات'); }
    if (A.view() === 'house') renderHouse(); return;
  }
  try { await Cloud.enablePush(); if (force) toast('الإشعارات مفعّلة 🔔'); }
  catch (e) { if (force) toast(e.message === 'denied' ? 'الإشعارات مش مسموحة' : 'ما قدرنا نفعّل الإشعارات هون'); }
  if (A.view() === 'house') renderHouse();
}

const APP_VER = 'v77';
/* drop every cached file and reload from GitHub; the house link and local data stay */
async function hardUpdate() {
  toast('عم نحدّث… ⏳');
  try { const regs = await navigator.serviceWorker.getRegistrations(); await Promise.all(regs.map(r => r.unregister())); } catch (e) {}
  try { const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))); } catch (e) {}
  /* GitHub Pages lets phones keep files for ~10 minutes: ask for every file again, past the phone's own cache */
  const files = ['index.html', 'app.js', 'together.js', 'cloud.js', 'extras.js', 'houses.js', 'home.js', 'voice.js', 'native.js', 'capacitor.js', 'icons.js', 'sw.js', 'manifest.json', 'engine.js', 'gestures.js', 'kitchen.js', 'ingr.js'];
  try { await Promise.all(files.map(f => fetch(f + '?u=' + Date.now(), {cache: 'reload'}).then(() => fetch(f, {cache: 'reload'})).catch(() => {}))); } catch (e) {}
  location.replace(location.pathname + '?u=' + Date.now() + '#house');
}

/* ---------- husband: home cards ---------- */
function husbandHome(box) {
  const gk = tomorrow();
  A.TYPE_KEYS.forEach(type => {
    const e = (S().plan[gk] || {})[type];
    const card = el('article', 'meal'); card.dataset.t = type;
    const pic = el('div', 'mpic'), body = el('div', 'mbody');
    const kick = el('div', 'kick'); kick.append(el('i'), document.createTextNode(A.TYPES[type].n + ' اليوم')); body.append(kick);
    if (!e) {
      pic.innerHTML = A.PLATE;
      body.append(el('h3', 'mname wait', (cookName() || 'الطبّاخة') + ' لسّا ما اختارت ال' + A.TYPES[type].n), el('div', 'mnote', linked() ? 'بيوصلك إشعار أول ما تختار 🔔' : 'اربط مع البيت من تاب البيت.'));
    } else if (e.how === 'invite') {
      pic.append(el('span', 'emo', '🍽️')); card.classList.add('treat');
      body.append(el('h3', 'mname', 'معزومين عند ' + ((e.meta && e.meta.host) || 'الأهل')), el('div', 'mnote', (e.meta && e.meta.food ? 'على ' + e.meta.food + ' · ' : '') + 'صحتين وعافية 🤲'));
    } else if (e.how === 'closed') {
      pic.append(el('span', 'emo', '🚫')); card.classList.add('treat');
      body.append(el('h3', 'mname', 'المطبخ مسكّر ' + A.TYPES[type].n + ' اليوم'), el('div', 'mnote', ((e.meta && e.meta.reason) || '') + ' · بدك تدبّر أكلك 😄'));
    } else if (e.how === 'treat') {
      pic.append(el('span', 'emo', '🎁')); card.classList.add('treat');
      const by = e.meta && e.meta.from && e.meta.dev !== DEV ? e.meta.from + ' جايب: ' : 'إنت جايب: ';
      body.append(el('h3', 'mname', by + e.food), el('div', 'mnote', 'إجازة من المطبخ 👑' + (e.meta && e.meta.note ? ' · “' + e.meta.note + '”' : '')));
    } else if (!e.hRevealed) {
      pic.innerHTML = A.PLATE; card.classList.add('gift');
      body.append(el('h3', 'mname', 'مفاجأة من ' + ((e.meta && e.meta.by) || cookName() || 'البيت') + ' 🎁'));
      const go = el('button', 'go', '🎁 اكشف'); go.type = 'button'; go.onclick = () => A.cook(type); body.append(go);
    } else {
      pic.append(metaVisual(e));
      body.append(el('h3', 'mname', e.food));
      if (e.how === 'wheel') body.append(el('div', 'mnote', '🎡 العجلة اختارت' + (e.meta && e.meta.winner ? ' · أكلة ' + e.meta.winner : '')));
      const ms = (e.meta && e.meta.sides) || (e.sides || []).map(n => ({name: n}));
      if (ms.length) { const sd = el('div', 'sides'); ms.forEach(s => { const c = el('span', 'side'); c.append(s.img ? Object.assign(el('img'), {src: s.img, alt: ''}) : el('span', 'emo', s.emoji || '🍽️'), document.createTextNode(s.name)); sd.append(c); }); body.append(sd); }
      const row = el('div', 'mrow'), sc = rateMap()[e.food];
      const rt = el('button', 'lnk', sc ? 'رأيك: ' + FACES[sc].e : '⭐ قيّمها'); rt.type = 'button'; rt.onclick = () => openReact(type, true);
      const ex = el('button', 'lnk', '💌 قول رأيك'); ex.type = 'button'; ex.onclick = () => openReact(type, false, true);
      row.append(ex, rt); body.append(row);
    }
    card.append(pic, body); box.append(card);
  });
}

/* ---------- husband: reaction + expressions ---------- */
let rType = null, rSticker = '❤️', rText = '';
let pendingReact = null;
function revealedByHusband(type) {
  const e = (S().plan[tomorrow()] || {})[type]; if (!e) return;
  if (!e.hRevealed) { e.hRevealed = true; A.save(); pendingReact = type; }
}
function afterClose() { if (pendingReact) { const t = pendingReact; pendingReact = null; setTimeout(() => openReact(t), 150); } }
const PHRASES = {
  3: ['يسلمو إيديكِ ❤️', 'أطيب من أكل المطاعم 😋', 'إنتِ ملكة المطبخ 👑', 'بدي زيادة بكرا 😍'],
  2: ['يسلمو إيديكِ ❤️', 'تعبتي حالك، شكراً 🌹', 'الله يعطيكِ العافية 🙏', 'من إيدك كل إشي طيب 😊'],
  1: ['يسلمو إيديكِ على كل حال ❤️', 'مش من أكلاتي، بس من إيدك بتزبط 😅', 'بكرا أنا بعزمك برّا 😎', 'المهم إنتِ ما تتعبي 🌹']
};
const STICKERS = ['❤️', '😋', '👑', '🌹', '🙏', '😂', '🔥', '👏'];
function openReact(type, rateOnly, expressOnly) {
  rType = type;
  const e = (S().plan[tomorrow()] || {})[type]; if (!e) return;
  $('reactSheet').hidden = false; document.body.style.overflow = 'hidden';
  const v = $('rxDish'); v.replaceChildren(metaVisual(e)); $('rxName').textContent = e.food;
  const sc = rateMap()[e.food];
  $('rxStage').hidden = true; $('rxExpress').hidden = true; $('rxRate').hidden = true;
  if (expressOnly && sc) { showExpress(sc); return; }
  if (!sc || rateOnly) { $('rxRate').hidden = false; $('rxQ').textContent = 'شو رأيك بـ' + e.food + '؟'; }
  else playReaction(sc);
}
function closeReact() { $('reactSheet').hidden = true; document.body.style.overflow = ''; A.render(); }
async function rate(score) {
  const e = (S().plan[tomorrow()] || {})[rType]; if (!e) return;
  rateMap()[e.food] = score; A.save();
  const h = await house();
  if (h && S().role === 'husband') Cloud.queue({key: 'rate:' + e.food, method: 'POST', path: '/rest/v1/ratings?on_conflict=house_id,food', prefer: 'resolution=merge-duplicates,return=minimal',
    body: {house_id: h.house_id, food: e.food, score, updated_at: new Date().toISOString()}});
  $('rxRate').hidden = true; playReaction(score);
}
function playReaction(score) {
  const st = $('rxStage'), face = $('rxFace'), cap = $('rxCap'), fx = $('rxFx');
  st.hidden = false; st.dataset.s = score; fx.replaceChildren();
  face.textContent = {3: '🤩', 2: '😮‍💨', 1: '😤'}[score];
  face.getAnimations().forEach(a => a.cancel());
  try { ensureAudio(); } catch (e) {}
  if (score === 3) {
    cap.textContent = 'هييييه! أكلتي المفضلة 🏆';
    face.animate([{transform: 'translateY(0) rotate(0) scale(1)'}, {transform: 'translateY(-26px) rotate(-12deg) scale(1.12)'}, {transform: 'translateY(0) rotate(0) scale(1)'}, {transform: 'translateY(-26px) rotate(12deg) scale(1.12)'}, {transform: 'translateY(0) rotate(0) scale(1)'}], {duration: 900, iterations: 3, easing: 'ease-in-out'});
    [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => tone(f, 'triangle', .3, .16), i * 110));
    setTimeout(() => [1047, 1319, 1568].forEach(f => tone(f, 'sine', .7, .08)), 650);
    vib([40, 60, 40, 60, 120]);
    for (let i = 0; i < 40; i++) {
      const c = el('span', 'conf'); c.textContent = ['🎉', '✨', '🏆', '⭐', '💛'][i % 5]; c.style.left = R(5, 95) + '%'; fx.append(c);
      c.animate([{transform: 'translateY(-40px) rotate(0)', opacity: 1}, {transform: `translateY(${R(260, 380)}px) rotate(${R(-360, 360)}deg)`, opacity: 0}], {duration: R(1400, 2400), delay: R(0, 600), easing: 'ease-in', fill: 'forwards'});
    }
  } else if (score === 2) {
    cap.textContent = 'ماشي… الحمدلله 😮‍💨';
    face.animate([{transform: 'scale(1) translateY(0)'}, {transform: 'scale(1.1,.9) translateY(6px)', offset: .35}, {transform: 'scale(.96,1.04) translateY(-4px)', offset: .7}, {transform: 'scale(1)'}], {duration: 1600, iterations: 2, easing: 'ease-in-out'});
    noise(500, 1.2, .14, 'lowpass'); tone(330, 'sine', 1.1, .1); setTimeout(() => tone(262, 'sine', .9, .08), 500);
    for (let i = 0; i < 3; i++) {
      const p = el('span', 'sigh'); p.textContent = '💨'; fx.append(p);
      p.animate([{transform: 'translate(0,0) scale(.6)', opacity: .9}, {transform: `translate(${-70 - i * 20}px,${-20 - i * 14}px) scale(1.4)`, opacity: 0}], {duration: 1500, delay: 300 + i * 400, fill: 'forwards'});
    }
  } else {
    cap.textContent = 'أوووف… ليش هيك 😤';
    face.animate([0, -8, 8, -8, 8, -6, 6, 0].map(x => ({transform: `translateX(${x}px) rotate(${x / 2}deg)`})), {duration: 600, iterations: 3});
    st.animate([{background: 'rgba(220,60,40,.0)'}, {background: 'rgba(220,60,40,.18)'}, {background: 'rgba(220,60,40,0)'}], {duration: 700, iterations: 2});
    tone(110, 'sawtooth', .5, .08); setTimeout(() => tone(92, 'sawtooth', .6, .08), 350); vib([120, 60, 120]);
    for (let i = 0; i < 4; i++) {
      const p = el('span', 'steam'); p.textContent = '💢'; p.style.left = (i % 2 ? 64 : 22) + '%'; fx.append(p);
      p.animate([{transform: 'translateY(0) scale(.6)', opacity: 1}, {transform: 'translateY(-60px) scale(1.3)', opacity: 0}], {duration: 900, delay: i * 250, fill: 'forwards'});
    }
  }
  setTimeout(() => showExpress(score), 1400);
}
function showExpress(score) {
  $('rxExpress').hidden = false;
  rSticker = '❤️'; rText = '';
  const sk = $('rxStickers'); sk.replaceChildren();
  STICKERS.forEach(s => { const b = el('button', 'stk', s); b.type = 'button'; b.setAttribute('aria-pressed', s === rSticker); b.onclick = () => { rSticker = s; sk.querySelectorAll('.stk').forEach(x => x.setAttribute('aria-pressed', x.textContent === s)); tone(880, 'sine', .06, .08); }; sk.append(b); });
  const ph = $('rxPhrases'); ph.replaceChildren();
  (PHRASES[score] || PHRASES[2]).forEach(t => { const b = el('button', 'ichip', t); b.type = 'button'; b.onclick = () => { $('rxText').value = t; rText = t; ph.querySelectorAll('.ichip').forEach(x => x.setAttribute('aria-pressed', x === b)); }; ph.append(b); });
  $('rxText').value = ''; $('rxErr').textContent = '';
  $('rxSend').textContent = linked() ? '💌 ابعت' : '💌 ابعت بالواتساب';
}
async function sendExpress() {
  const text = $('rxText').value.trim();
  if (!text && !rSticker) { $('rxErr').textContent = 'اختار ملصق أو كلمة حلوة.'; return; }
  const e = (S().plan[tomorrow()] || {})[rType] || {};
  const msg = (rSticker ? rSticker + ' ' : '') + (text || '');
  if (!linked()) {
    const full = msg + (e.food ? '\n(على ' + e.food + ')' : '');
    try { if (navigator.share) { await navigator.share({text: full}); closeReact(); return; } } catch (er) { if (er && er.name === 'AbortError') return; }
    window.open('https://wa.me/?text=' + encodeURIComponent(full), '_blank'); closeReact(); return;
  }
  const h = await house();
  await Cloud.queue({method: 'POST', path: '/rest/v1/messages', prefer: 'return=minimal',
    body: {house_id: h.house_id, from_role: S().role, kind: 'react', body: {sticker: rSticker, text, food: e.food || '', score: rateMap()[e.food] || null, from: myName(), dev: DEV}},
    notify: {roles: COOKS, title: '💌 رسالة من ' + myName(), body: msg + (e.food ? ' (على ' + e.food + ')' : ''), url: '#home', tag: 'msg'}});
  const s = $('rxSend'); s.animate([{transform: 'scale(1)'}, {transform: 'scale(.9)'}, {transform: 'scale(1.05)'}, {transform: 'scale(1)'}], {duration: 350});
  tone(988, 'triangle', .15, .14); setTimeout(() => tone(1319, 'triangle', .25, .14), 120);
  toast(navigator.onLine ? 'وصلت 💌' : 'رح توصل أول ما يرجع النت 💌');
  setTimeout(closeReact, 700);
}
$('rxClose').onclick = closeReact;
$('rx3').onclick = () => rate(3); $('rx2').onclick = () => rate(2); $('rx1').onclick = () => rate(1);
$('rxSend').onclick = sendExpress;
$('rxText').oninput = () => { $('rxErr').textContent = ''; };

/* ---------- the men: one receipt for every house they shop for ---------- */
function receipt(box) {
  /* v25: one house at a time. The house bar on top switches between houses; lists are never mixed */
  box.replaceChildren();
  const s = S(), hid = s.link ? s.link.house_id : '', sh = s.shop || {items: []}, items = sh.items || [];
  const left = items.filter(i => !i.done).length, P = prof(), mine = !['son', 'daughter'].includes(P.roles[hid] || s.role);
  const bag = el('div', 'bag' + (mine ? '' : ' fam'));
  const top = el('div', 'bagtop'), tl = el('div');
  const d = new Date(sh.updated || Date.now());
  tl.append(el('h2', null, items.length ? (left ? 'ضايل ' + left : 'جبتهم كلهم ✓') : 'ما في طلبية'),
    el('small', null, items.length ? 'من ' + items.length + ' · من ' + (mine ? (cookName() || 'البيت') : houseLabel(hid)) + ' · ' + d.toLocaleTimeString('ar', {hour: 'numeric', minute: '2-digit'}) : houseLabel(hid)));
  const cnt = el('div', 'bagn'); cnt.append(el('b', null, String(left)), el('small', null, items.length ? 'باقي من ' + items.length : ''));
  top.append(tl, cnt); bag.append(top);
  if (items.length) { const pr = el('div', 'prog'); items.forEach((_, i) => pr.append(el('i', i < items.length - left ? 'on' : ''))); bag.append(pr); }
  box.append(bag);
  if (!items.length) { box.append(el('div', 'empty', 'أول ما ' + (mine ? 'البيت يطلب' : 'أهلك يطلبوا') + ' إشي رح يوصلك إشعار 🔔')); badge(0); return 0; }
  if (sh.note) box.append(el('div', 'rnote pin', '📌 ' + sh.note));
  const r = el('div', 'receipt'), ul = el('ul', 'rlist');
  items.map((it, i) => [it, i]).sort((x, y) => (!!x[0].done - !!y[0].done)).forEach(([it, i]) => {
    const row = el('li'), lb = el('label'), cb = el('input'); cb.type = 'checkbox'; cb.checked = !!it.done; cb.id = 'rc0-' + i;
    cb.onchange = () => { it.done = cb.checked; if (cb.checked) delete it.st; A.save(); tone(cb.checked ? 1046 : 520, 'triangle', .08, .1); vib(10); if (it.pan && cb.checked) restock(it.t, hid); shopChanged(hid); A.render();
      if (cb.checked && items.every(x => x.done) && window.Wallet) setTimeout(() => Wallet.askPrice(true), 450); };   /* the last one ticked: "بكم؟" */
    const nm = el('span', it.done ? 'got' : '', it.t);
    const ql = window.Extras && Extras.qtyLabel ? Extras.qtyLabel(it) : '';
    if (ql) { const qb = el('button', 'qty', ql); qb.type = 'button'; qb.setAttribute('aria-label', 'الكمية: ' + ql); qb.onclick = ev => { ev.preventDefault(); ev.stopPropagation(); Extras.openQty(it, () => { A.save(); shopChanged(hid); A.render(); }); }; nm.append(qb); }
    if (it.n && !it.done && Date.now() - (it.at || 0) < 6 * 3600e3) nm.append(el('b', 'xnew', 'جديد'));
    if (it.st && !it.done) nm.append(el('small', null, it.st === 'nf' ? ' · ما لقيناه' : ' · بكرا'));
    lb.append(cb, nm); row.append(lb);
    if (!it.done) ['tm', 'nf'].forEach(k => {
      const b = el('button', 'xst' + (it.st === k ? ' on' : '')); b.type = 'button'; b.setAttribute('aria-label', k === 'nf' ? 'ما لقيته' : 'بكرا');
      b.append(window.ICON ? ICON(k === 'nf' ? 'x' : 'clock') : document.createTextNode(k === 'nf' ? '❌' : '⏰'));
      b.onclick = () => { it.st = it.st === k ? null : k; if (!it.st) delete it.st; A.save(); if (it.st) pushShop({roles: COOKS, title: '🛒 تحديث على الطلبية', body: it.t + (k === 'nf' ? ': ما لقيته ❌' : ': بكرا ⏰') + ' (' + myName() + ')', url: '#shop', tag: 'shop-upd', persist: false}); else shopChanged(hid); A.render(); };
      row.append(b);
    });
    ul.append(row);
  });
  r.append(ul); box.append(r);
  if (left) {
    const all = el('button', 'btn bigok'); all.type = 'button'; all.id = 'shopAll';
    if (window.ICON) all.append(ICON('checks')); all.append(document.createTextNode(left === items.length ? 'جبتهم كلهم' : 'جبت الباقي كله'));
    all.onclick = () => { items.forEach(it => { if (!it.done) { it.done = true; delete it.st; if (it.pan) restock(it.t, hid); } }); A.save(); [784, 988, 1175].forEach((f, k) => setTimeout(() => tone(f, 'triangle', .2, .12), k * 80)); vib([20, 30, 20]); shopChanged(hid); A.render(); if (window.Wallet) setTimeout(() => Wallet.askPrice(true), 600); };
    box.append(all);
  } else box.append(el('div', 'rtotal', 'جبت كل إشي ✅ يسلمو إيديك'));
  const key = hid + ':' + (sh.updated || '');
  s.printed = s.printed && typeof s.printed === 'object' ? s.printed : {};
  if (s.printed[hid] !== key) {
    s.printed[hid] = key; A.save();
    [...ul.children].forEach((row, i) => { row.animate([{opacity: 0, transform: 'translateY(-8px)'}, {opacity: 1, transform: 'none'}], {duration: 220, delay: 150 + i * 120, fill: 'backwards'}); setTimeout(() => noise(2500, .05, .1, 'bandpass'), 150 + i * 120); });
  }
  badge(shopLeft());
  if (window.Wallet) try { Wallet.shopHook(); } catch (e) {}
  setTimeout(markShopSeen, 600);
  return left;
}

/* he bought something that came from the kitchen pantry: it's back in stock */
async function restock(item, hid) {
  try {
    const h = hid || (await house() || {}).house_id; if (!h) return;
    Cloud.queue({key: 'pan:' + h + ':' + item, method: 'POST', path: '/rest/v1/pantry?on_conflict=house_id,item', prefer: 'resolution=merge-duplicates,return=minimal', body: {house_id: h, item, status: 'ok', updated_at: new Date().toISOString()}});
  } catch (e) {}
}

/* ---------- inbox (both phones) ---------- */
function inbox(box) {
  box.replaceChildren();
  const seen = new Set(S().seen || []);
  const all = (S().inbox || []).filter(m => !seen.has(m.id));
  inviteCards(box);
  /* surprises come first, as gifts to open */
  if (!isHusband()) treatGifts(box);
  if (!isHusband()) wishCard(box, all);
  if (!isHusband()) cookActions(box);
  all.filter(m => m.kind === 'react' || m.kind === 'thanks').slice(0, 3).forEach(m => {
    const b = m.body || {}, c = el('div', 'mail');
    c.append(el('div', 'mstk', b.sticker || '💌'));
    const from = b.from || (ROLE[m.from_role] || ROLE.husband).n;
    const t = el('div', 'mtxt'); t.append(el('b', null, 'من ' + from + (b.food ? ' · على ' + b.food : '')), el('p', null, b.text || ''));
    if (b.score) t.append(el('small', null, 'رأيه بالأكلة: ' + FACES[b.score].e + ' ' + FACES[b.score].n));
    c.append(t);
    const ok = el('button', 'lnk', 'تمام ❤️'); ok.type = 'button'; ok.onclick = () => markSeen(m.id);
    c.append(ok); box.append(c);
  });
  if (isHusband()) husbandActions(box);
}
function markSeen(id) { S().seen = (S().seen || []).concat(id).slice(-120); A.save(); A.render(); }
const dayLabel = k => k === A.keyOf(A.today()) ? 'اليوم' : k === realTomorrow() ? 'بكرا' : A.longDay(new Date(k));

/* ---------- إجازة من المطبخ: he brings the food ---------- */
const TREAT_IDEAS = {lunch: ['مشاوي', 'شاورما', 'منسف من المطعم', 'دجاج بروستد', 'برغر', 'بيتزا'], dinner: ['فلافل وحمص', 'شاورما', 'بيتزا', 'سندويشات', 'مناقيش'], sweet: ['كنافة', 'قطايف', 'بقلاوة', 'آيس كريم', 'كيك']};
let tDay = 'today', tTypes = new Set(['lunch']);
function husbandActions(box) {
  const row = el('div', 'hact');
  const a = el('button', 'hbtn treat'); a.type = 'button'; a.append(el('span', null, '🎁'), el('b', null, 'إجازة من المطبخ'), el('small', null, 'عليّ الأكل اليوم'));
  a.onclick = openTreat;
  const w = el('button', 'hbtn wish'); w.type = 'button'; w.append(el('span', null, '😋'), el('b', null, 'نفسي بأكلة'), el('small', null, 'طبخة الأسبوع'));
  w.onclick = openWish;
  row.append(a, w); box.append(row);
}
function openTreat() {
  tDay = 'today'; tTypes = new Set(['lunch']);
  $('trWhat').value = ''; $('trNote').value = ''; $('trErr').textContent = '';
  renderTreat(); $('treatSheet').hidden = false; document.body.style.overflow = 'hidden';
}
function renderTreat() {
  const d = $('trDays'); d.replaceChildren();
  [['today', 'اليوم'], ['tomorrow', 'بكرا']].forEach(([k, n]) => { const b = el('button', 'chip', n); b.type = 'button'; b.setAttribute('aria-pressed', tDay === k); b.onclick = () => { tDay = k; renderTreat(); }; d.append(b); });
  const ty = $('trTypes'); ty.replaceChildren();
  A.TYPE_KEYS.forEach(k => { const b = el('button', 'chip', A.TYPES[k].n); b.type = 'button'; b.setAttribute('aria-pressed', tTypes.has(k)); b.onclick = () => { tTypes.has(k) ? tTypes.delete(k) : tTypes.add(k); $('trErr').textContent = ''; renderTreat(); }; ty.append(b); });
  const ideas = $('trIdeas'); ideas.replaceChildren();
  [...new Set([...tTypes].flatMap(k => TREAT_IDEAS[k]))].forEach(x => { const b = el('button', 'ichip', x); b.type = 'button'; b.onclick = () => { const v = $('trWhat').value.trim(); $('trWhat').value = v && !v.includes(x) ? v + ' و' + x : x; $('trErr').textContent = ''; }; ideas.append(b); });
}
async function sendTreat() {
  const food = $('trWhat').value.trim(), note = $('trNote').value.trim();
  if (!tTypes.size) { $('trErr').textContent = 'اختار وجبة وحدة على الأقل.'; return; }
  if (!food) { $('trErr').textContent = 'اكتب شو جايب، أو اختار من الأفكار.'; return; }
  const day = tDay === 'today' ? A.keyOf(A.today()) : realTomorrow(), at = new Date().toISOString(), s = S();
  const types = [...tTypes], meta = {treat: true, note, emoji: '🎁', from: myName(), dev: DEV};
  s.plan[day] = s.plan[day] || {};
  types.forEach(k => { s.plan[day][k] = {food, sides: [], how: 'treat', meta, cooked_at: at, changes: [], hRevealed: true}; });
  A.save();
  const names = types.map(k => A.TYPES[k].n).join(' و');
  const msg = 'ما تطبخي ' + names + ' ' + dayLabel(day) + '، أنا جايب ' + food + ' 😍';
  if (linked()) {
    const h = await house();
    for (const k of types) await Cloud.queue({key: 'meal:' + day + ':' + k, method: 'POST', path: '/rest/v1/meals?on_conflict=house_id,day,type', prefer: 'resolution=merge-duplicates,return=minimal',
      body: {house_id: h.house_id, day, type: k, food, sides: [], meta, how: 'treat', cooked_at: at, updated_at: at}});
    await Cloud.queue({method: 'POST', path: '/functions/v1/notify', body: {house_id: h.house_id, roles: COOKS, title: '🎁 ' + myName() + ' عازمك', body: msg, url: '#home', tag: 'treat'}});
    toast(navigator.onLine ? 'المفاجأة وصلت 🎁' : 'رح توصل أول ما يرجع النت 🎁');
  } else {
    const text = '🎁 ' + msg + (note ? '\n' + note : '');
    try { if (navigator.share) await navigator.share({text}); else window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank'); } catch (e) {}
  }
  tone(784, 'triangle', .2, .14); setTimeout(() => tone(1175, 'triangle', .3, .14), 120);
  closeSheet('treatSheet');
}
function closeSheet(id) { $(id).hidden = true; document.body.style.overflow = ''; A.render(); }
$('trSend').onclick = sendTreat; $('trClose').onclick = () => closeSheet('treatSheet');
$('trWhat').oninput = () => { $('trErr').textContent = ''; };

/* the wife opens his surprise: a scooter brings a box */
function unseenTreats() {
  const s = S(), seen = new Set(s.treatSeen || []), out = [];
  [A.keyOf(A.today()), realTomorrow()].forEach(k => A.TYPE_KEYS.forEach(t => { const e = (s.plan[k] || {})[t]; if (e && e.how === 'treat' && !seen.has(k + t + e.cooked_at)) out.push({k, t, e}); }));
  return out;
}
function treatGifts(box) {
  const list = unseenTreats(); if (!list.length) return;
  const c = el('button', 'giftcard'); c.type = 'button';
  c.append(el('span', 'gbox', '🎁'), el('div', null, ''));
  c.lastChild.append(el('b', null, 'مفاجأة من ' + giftFrom(list) + '!'), el('small', null, 'افتحيها 👆'));
  c.onclick = () => openGift(list); box.append(c);
}
let giftList = [];
const giftFrom = list => ((list[0] && list[0].e.meta && list[0].e.meta.from) || shopName() || 'حدا');
function openGift(list) {
  giftList = list;
  const st = $('gfStage'); st.className = 'gfstage'; $('gfCard').hidden = true; $('gfThanks').hidden = true;
  $('giftSheet').hidden = false; document.body.style.overflow = 'hidden';
  const scooter = $('gfScooter'), boxEl = $('gfBox');
  boxEl.hidden = true; $('gfHint').textContent = 'في توصيلة جاية… 🛵';
  try { ensureAudio(); } catch (e) {}
  scooter.animate([{transform: 'translateX(-130%)'}, {transform: 'translateX(0)', offset: .75}, {transform: 'translateX(-6%)'}, {transform: 'translateX(0)'}], {duration: 1500, easing: 'ease-out', fill: 'forwards'});
  for (let i = 0; i < 8; i++) setTimeout(() => tone(95 + i * 6, 'sawtooth', .16, .05), i * 150);
  setTimeout(() => { tone(1318, 'square', .08, .06); setTimeout(() => tone(1046, 'square', .1, .06), 120); }, 1400);
  setTimeout(() => {
    boxEl.hidden = false; $('gfHint').textContent = 'اضغطي عالصندوق 👆';
    boxEl.animate([{transform: 'translateY(-160px) rotate(-10deg)'}, {transform: 'translateY(0) rotate(0)', offset: .6}, {transform: 'translateY(-24px)', offset: .8}, {transform: 'translateY(0)'}], {duration: 700, easing: 'ease-in'});
    setTimeout(() => noise(200, .2, .2, 'lowpass'), 420); vib(30);
  }, 1600);
}
function openBox() {
  const boxEl = $('gfBox'); if (boxEl.dataset.open === '1') return; boxEl.dataset.open = '1';
  boxEl.animate([0, -10, 10, -12, 12, -6, 0].map(r => ({transform: `rotate(${r}deg)`})), {duration: 500});
  noise(1800, .3, .12, 'bandpass');
  setTimeout(() => {
    boxEl.textContent = '✨'; boxEl.animate([{transform: 'scale(1)'}, {transform: 'scale(1.8)', opacity: 0}], {duration: 500, fill: 'forwards'});
    [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => tone(f, 'triangle', .3, .15), i * 90)); vib([40, 50, 80]);
    const fx = $('gfFx'); fx.replaceChildren();
    for (let i = 0; i < 36; i++) { const c = el('span', 'conf'); c.textContent = ['🎉', '💛', '✨', '🌸', '👑'][i % 5]; c.style.left = R(5, 95) + '%'; fx.append(c);
      c.animate([{transform: 'translateY(-30px) rotate(0)', opacity: 1}, {transform: `translateY(${R(240, 360)}px) rotate(${R(-300, 300)}deg)`, opacity: 0}], {duration: R(1300, 2200), delay: R(0, 500), easing: 'ease-in', fill: 'forwards'}); }
    const card = $('gfCard'), lines = $('gfLines'); lines.replaceChildren();
    giftList.forEach(g => lines.append(el('p', null, A.TYPES[g.t].n + ' ' + dayLabel(g.k) + ': ' + g.e.food)));
    const note = giftList.map(g => g.e.meta && g.e.meta.note).find(Boolean); $('gfNote').textContent = note ? '“' + note + '”' : ''; $('gfNote').hidden = !note;
    $('gfPraise').textContent = 'إنتِ بتستاهلي الدلع 👑 ارتاحي اليوم';
    card.hidden = false; $('gfThanks').hidden = false; $('gfHint').textContent = '';
    card.animate([{transform: 'scale(.6)', opacity: 0}, {transform: 'scale(1.05)', opacity: 1, offset: .7}, {transform: 'scale(1)'}], {duration: 500, easing: 'ease-out'});
  }, 520);
}
async function giftDone(thank) {
  const s = S(); s.treatSeen = (s.treatSeen || []).concat(giftList.map(g => g.k + g.t + g.e.cooked_at)).slice(-60); A.save();
  if (thank && linked()) {
    const h = await house();
    const who = giftFrom(giftList), text = 'يسلم إيديك يا ' + who + '، ربنا يخليك إلي';
    await Cloud.queue({method: 'POST', path: '/rest/v1/messages', prefer: 'return=minimal', body: {house_id: h.house_id, from_role: S().role, kind: 'thanks', body: {sticker: '❤️', text, food: giftList[0] && giftList[0].e.food, from: myName(), dev: DEV}},
      notify: {roles: MEN, title: '❤️ ' + myName() + ' بتشكرك', body: text, url: '#home', tag: 'thanks'}});
    toast('وصل شكرك لـ' + who + ' ❤️');
  }
  $('gfBox').dataset.open = ''; $('gfBox').textContent = '📦';
  closeSheet('giftSheet');
}
$('gfBox').onclick = openBox; $('gfThanks').onclick = () => giftDone(true); $('gfClose').onclick = () => giftDone(false);

/* ---------- ذوق سي السيد: his taste, and dishes he can't stand ---------- */
let tFilter = 'all';
function tasteGrid() {
  if ($('catBtn')) $('catBtn').hidden = true;
  $('count').textContent = 'اضغط على كل أكلة وقول رأيك. اللي عليها 😤 ما رح تطلع بالعشوائي.';
  const ch = $('chips'); ch.replaceChildren();
  [['all', 'الكل'], ['lunch', 'غدا'], ['dinner', 'عشا'], ['sweet', 'حلو']].forEach(([k, n]) => { const b = el('button', 'chip', n); b.type = 'button'; b.setAttribute('aria-pressed', k === tFilter); b.onclick = () => { tFilter = k; tasteGrid(); }; ch.append(b); });
  const g = $('grid'); g.replaceChildren(); const r = S().ratings || {};
  A.CATALOG.filter(c => tFilter === 'all' || c.type === tFilter).forEach(c => {
    const b = el('button', 'tile taste'); b.type = 'button'; const sc = r[c.name];
    if (sc === 1) b.classList.add('no');
    const tp = el('div', 'tp'); tp.append(A.visual({name: c.name, type: c.type})); b.append(tp, el('b', null, c.name));
    b.append(el('small', 'face', sc ? FACES[sc].e + ' ' + FACES[sc].n : 'اضغط لتقيّم'));
    b.onclick = () => { const next = {undefined: 3, 3: 2, 2: 1, 1: 0}[sc]; setRating(c.name, next); tone(next === 1 ? 180 : 600 + (next || 0) * 120, next === 1 ? 'sawtooth' : 'triangle', .08, .08); tasteGrid(); };
    g.append(b);
  });
}
async function setRating(food, score) {
  const s = S(); s.ratings = s.ratings || {};
  if (score) s.ratings[food] = score; else delete s.ratings[food];
  A.save();
  if (!linked()) return;
  const h = await house();
  if (score) Cloud.queue({key: 'rate:' + food, method: 'POST', path: '/rest/v1/ratings?on_conflict=house_id,food', prefer: 'resolution=merge-duplicates,return=minimal', body: {house_id: h.house_id, food, score, updated_at: new Date().toISOString()}});
  else Cloud.queue({key: 'rate:' + food, method: 'DELETE', path: '/rest/v1/ratings?house_id=eq.' + h.house_id + '&food=eq.' + encodeURIComponent(food), prefer: 'return=minimal'});
}

/* ---------- طبخة الأسبوع: he wishes for a dish ---------- */
let wFood = null;
function openWish() {
  wFood = null; $('wsNote').value = ''; $('wsErr').textContent = ''; $('wsSearch').value = '';
  renderWish(); $('wishSheet').hidden = false; document.body.style.overflow = 'hidden';
}
function renderWish() {
  const nz = x => x.replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه');
  const q = nz(($('wsSearch').value || '').trim()), g = $('wsGrid'); g.replaceChildren();
  A.CATALOG.filter(c => !q || nz(c.name).includes(q)).forEach(c => {
    const b = el('button', 'ctile'); b.type = 'button'; b.setAttribute('aria-pressed', wFood === c.name);
    const tp = el('div', 'tp'); tp.append(A.visual({name: c.name, type: c.type})); b.append(tp, el('b', null, c.name));
    b.onclick = () => { wFood = c.name; $('wsErr').textContent = ''; renderWish(); }; g.append(b);
  });
  $('wsSend').textContent = wFood ? '😋 ابعت: نفسي بـ' + wFood : '😋 اختار أكلة أول';
}
async function sendWish() {
  if (!wFood) { $('wsErr').textContent = 'اختار الأكلة اللي نفسك فيها.'; return; }
  const note = $('wsNote').value.trim(), text = 'نفسي بـ' + wFood + ' هالأسبوع 😋' + (note ? ' · ' + note : '');
  if (linked()) {
    const h = await house();
    await Cloud.queue({method: 'POST', path: '/rest/v1/messages', prefer: 'return=minimal', body: {house_id: h.house_id, from_role: S().role, kind: 'wish', body: {food: wFood, note, from: myName(), dev: DEV}},
      notify: {roles: COOKS, title: '😋 ' + myName() + (COOKS.includes(S().role) ? ' نفسها' : ' نفسه') + ' بأكلة', body: text, url: '#home', tag: 'wish'}});
    toast('وصلت أمنيتك 😋');
  } else { try { if (navigator.share) await navigator.share({text}); else window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank'); } catch (e) {} }
  closeSheet('wishSheet');
}
$('wsSearch').oninput = renderWish; $('wsSend').onclick = sendWish; $('wsClose').onclick = () => closeSheet('wishSheet');

function wishCard(box, unseen) {
  const w = unseen.find(m => m.kind === 'wish' && Date.now() - Date.parse(m.created_at) < 7 * 864e5);
  if (!w) return;
  const food = (w.body || {}).food; if (!food) return;
  const after = A.keyOf(new Date(Date.parse(w.created_at)));
  const done = Object.keys(S().plan).some(k => k >= after && A.TYPE_KEYS.some(t => { const e = S().plan[k][t]; return e && e.food === food && e.cooked !== false; }));
  if (done) return;
  const c = el('div', 'wishcard'), v = el('div', 'wpic'); v.append(A.visual({name: food, type: (A.BY_NAME[food] || {}).type || 'lunch'}));
  const t = el('div', 'mtxt'); t.append(el('b', null, 'طبخة الأسبوع 😋'), el('p', null, (w.body.from || (ROLE[w.from_role] || ROLE.husband).n) + (COOKS.includes(w.from_role) ? ' نفسها بـ' : ' نفسه بـ') + food));
  if (w.body.note) t.append(el('small', null, w.body.note));
  const row = el('div', 'mrow');
  const go = el('button', 'go', '🔥 اطبخيها اليوم'); go.type = 'button';
  go.onclick = () => { const c0 = A.BY_NAME[food], type = c0 ? c0.type : 'lunch'; if (!S().foods.some(f => f.name === food)) { S().foods.push({name: food, type}); A.save(); } markSeen(w.id); A.startCook(type, {food, sides: [], how: 'wish'}); };
  const no = el('button', 'lnk', 'مش هالأسبوع'); no.type = 'button'; no.onclick = () => markSeen(w.id);
  row.append(go, no); t.append(row); c.append(v, t); box.append(c);
}

/* ---------- stats (both phones) ---------- */
function stats(box) {
  box.replaceChildren();
  const s = S(), from = A.keyOf(A.addDays(A.today(), -29)), to = realTomorrow();
  const meals = []; Object.keys(s.plan).filter(k => k >= from && k <= to).forEach(k => A.TYPE_KEYS.forEach(t => { const e = s.plan[k][t]; if (e && e.cooked !== false) meals.push({k, t, e}); }));
  const off = m => m.e.how === 'treat' || m.e.how === 'invite' || m.e.how === 'closed';
  const cooked = meals.filter(m => !off(m)), treats = meals.filter(off);
  const count = {}; cooked.forEach(m => { count[m.e.food] = (count[m.e.food] || 0) + 1; });
  const top = Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const r = s.ratings || {}, rated = cooked.map(m => r[m.e.food]).filter(Boolean);
  const avg = rated.length ? rated.reduce((a, b) => a + b, 0) / rated.length : 0;
  const mood = !avg ? '—' : avg >= 2.5 ? '😍' : avg >= 1.7 ? '😐' : '😤';
  box.append(el('h2', 'sec', 'آخر ٣٠ يوم'));
  const g = el('div', 'stgrid');
  [[cooked.length, 'طبخة جديدة 🍲'], [treats.length, 'إجازة وعزومة 🎁'], [mood, 'رأيكم'], [(s.inbox || []).length, 'رسالة حلوة 💌']].forEach(([n, l]) => { const c = el('div', 'stat'); c.append(el('b', null, String(n)), el('small', null, l)); g.append(c); });
  box.append(g);
  if (top.length) {
    const tl = el('div', 'toplist'); tl.append(el('h3', null, 'الأكثر طبخاً 🏆'));
    top.forEach(([food, n], i) => { const row = el('div', 'trow'); const v = el('div', 'tp'); v.append(A.visual(A.findFood(food))); row.append(el('span', 'rank', ['🥇', '🥈', '🥉'][i]), v, el('b', null, food), el('small', null, (n === 1 ? 'مرة' : n === 2 ? 'مرتين' : n + ' مرات') + (r[food] ? ' · ' + FACES[r[food]].e : ''))); tl.append(row); });
    box.append(tl);
  } else box.append(el('div', 'empty', 'لسا ما في طبخات كفاية للإحصائيات. اطبخي وارجعي 😉'));
}

/* ---------- several houses on one phone ---------- */
function prof() {
  let P = null; try { P = JSON.parse(localStorage.getItem('aklatna-profiles')); } catch (e) {}
  P = P || {}; P.map = P.map || {}; P.names = P.names || {}; P.roles = P.roles || {}; P.active = P.active || '';
  return P;
}
function saveProf(P) { try { localStorage.setItem('aklatna-profiles', JSON.stringify(P)); } catch (e) {} }
/* a cook who starts with no dishes gets the whole area list (she can remove what she doesn't cook) */
function seedFoods() { const s = S(); if (COOKS.includes(s.role) && !(s.foods || []).length) { s.foods = A.CATALOG.map(c => ({name: c.name, type: c.type})); A.save(); } }
function firstProfile(me) {
  seedFoods();
  const P = prof(); P.active = me.house_id; P.map[me.house_id] = A.KEY; P.roles[me.house_id] = S().role; P.names[me.house_id] = me.hname || P.names[me.house_id] || ''; saveProf(P);
}
function houseLabel(hid) {
  const P = prof(), r = P.roles[hid];
  return P.names[hid] || (r === 'son' || r === 'daughter' ? 'بيت الأهل' : 'بيتي');
}
const houseCount = () => Object.keys(prof().map).length;
function hLabel() { return houseCount() > 1 && S().link ? houseLabel(S().link.house_id) : ''; }
function headChip() {
  const c = $('hsChip'); if (!c) return;
  const n = houseCount(); c.hidden = n < 2 || !S().link;
  if (!c.hidden) c.textContent = '🏠 ' + houseLabel(S().link.house_id) + ' ▾';
  if (window.Houses) Houses.draw();
}
function openSwitch() {
  const P = prof(), list = $('hsList'); list.replaceChildren();
  Object.keys(P.map).forEach(hid => {
    const on = S().link && S().link.house_id === hid, r = ROLE[P.roles[hid]] || ROLE.wife;
    const b = el('button', 'hsrow' + (on ? ' on' : '')); b.type = 'button';
    b.append(el('span', 'hse', r.e), el('div', null, ''), el('i', null, on ? '✓' : '←'));
    b.children[1].append(el('b', null, houseLabel(hid)), el('small', null, 'إنت هون: ' + r.n));
    b.onclick = () => { if (on) { closeSheet('hsSheet'); return; } switchTo(hid); };
    list.append(b);
  });
  $('hsSheet').hidden = false; document.body.style.overflow = 'hidden';
}
async function switchTo(hid, url) {
  const P = prof(); if (!P.map[hid]) return;
  const go = (url || '#home').replace(/^#/, '') || 'home';
  A.save(); P.active = hid; saveProf(P);
  try {
    /* no page reload: close what's open, bring the other house's state in, draw — the cloud side follows in the background */
    document.querySelectorAll('.fsheet:not([hidden]), .wsh:not([hidden]), #revealSheet:not([hidden])').forEach(x => { x.hidden = true; });
    document.querySelectorAll('dialog[open]').forEach(d => { try { d.close(); } catch (e) {} });
    document.body.style.overflow = '';
    if (window.Voice && Voice.close) try { Voice.close(); } catch (e) {}
    try { Cloud.liveStop(); } catch (e) {}
    A.swapHouse(P.map[hid]);
    const s = S(); s.link = s.link && s.link.house_id === hid ? s.link : Object.assign({}, s.link || {}, {house_id: hid});
    A.showView(go); A.render();
    if (window.Houses) Houses.draw();
    if (window.Wallet && go === 'wallet') Wallet.render();
    if (window.NativeWidgets) try { NativeWidgets.push(true); } catch (e) {}
    try { window.scrollTo(0, 0); } catch (e) {}
    try { window.dispatchEvent(new Event('aklatna:house')); } catch (e) {}
    Cloud.setActive(hid).then(me => { if (me && S().link && S().link.house_id === hid) { S().link = me; A.save(); } refreshStatus(); sync(true); goLive(); }).catch(() => {});
  } catch (e) {
    try { await Cloud.setActive(hid); } catch (e2) {}
    location.hash = '#' + go; location.reload();
  }
}
/* a tap on a notification (or a shortcut) lands in the house it belongs to, on the right screen */
function goHouse(hid, url) {
  url = url || '#home'; const P = prof();
  if (hid && P.map[hid] && hid !== P.active) return switchTo(hid, url);
  sync(true); A.showView(url.replace(/^#/, '') || 'home');
}
function routeFromUrl() {
  let q; try { q = new URLSearchParams(location.search); } catch (e) { return false; }
  const h = q.get('h'), w = q.get('house'), go = q.get('go');
  if (!h && !w && !go) return false;
  const P = prof(); let hid = '';
  if (h && P.map[h]) hid = h;
  else if (w) { const rs = w === 'own' ? ['wife', 'husband'] : ['son', 'daughter']; hid = Object.keys(P.map).find(k => rs.includes(P.roles[k])) || ''; }
  try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {}
  if (go) { try { sessionStorage.setItem('aklatna-go', go); } catch (e) {} }
  if (hid && hid !== P.active) { switchTo(hid, location.hash || '#home'); return true; }
  return false;
}
$('hsChip').onclick = openSwitch; $('hsClose').onclick = () => closeSheet('hsSheet');
$('hsAdd').onclick = () => { closeSheet('hsSheet'); A.showView('house'); setTimeout(() => { const f = $('addHouse'); if (f) { f.hidden = false; f.scrollIntoView({block: 'center'}); } }, 80); };

async function addHouse(mode, code, role, name, hname) {
  const me = mode === 'join' ? await Cloud.joinHouse(code, role, name, false) : await Cloud.createHouse(role, name, hname, false);
  const P = prof(), key = 'aklatna-h-' + me.house_id;
  if (!P.map[me.house_id]) P.map[me.house_id] = key;
  P.names[me.house_id] = me.hname || hname || ''; P.roles[me.house_id] = role; saveProf(P);
  if (P.map[me.house_id] === key) {
    let cur = null; try { cur = JSON.parse(localStorage.getItem(key)); } catch (e) {}
    const init = cur || {plan: {}, foods: COOKS.includes(role) ? A.CATALOG.map(c => ({name: c.name, type: c.type})) : []};
    init.role = role; init.link = me;
    try { localStorage.setItem(key, JSON.stringify(init)); } catch (e) {}
  }
  repairPush(); headChip();
  return me;
}
function housesCard(c) {
  const P = prof();
  c.append(el('h3', null, '🏠 بيوتي على هالجوال'), el('p', 'mnote', 'مثلاً: بيتك إنت ومرتك، وبيت أهلك وإنت فيه ابن. كل بيت أكله إله.'));
  Object.keys(P.map).forEach(hid => {
    const on = S().link && S().link.house_id === hid, r = ROLE[P.roles[hid]] || ROLE.wife;
    const row = el('div', 'hsrow' + (on ? ' on' : '')); row.append(el('span', 'hse', r.e), el('div', null, ''));
    row.children[1].append(el('b', null, houseLabel(hid)), el('small', null, r.n + (on ? ' · مفتوح هلأ' : '')));
    if (!on) { const go = el('button', 'lnk', 'افتح'); go.type = 'button'; go.onclick = () => switchTo(hid); row.append(go); }
    c.append(row);
  });
  const open = el('button', 'lnk', '➕ انضم لبيت تاني'); open.type = 'button'; c.append(open);
  const f = el('div', 'addhouse'); f.id = 'addHouse'; f.hidden = true; c.append(f);
  open.onclick = () => { f.hidden = !f.hidden; };
  let role = 'son';
  const chips = el('div', 'ichips');
  const drawChips = () => { chips.replaceChildren(); Object.keys(ROLE).forEach(k => { const b = el('button', 'chip', ROLE[k].e + ' ' + ROLE[k].n); b.type = 'button'; b.setAttribute('aria-pressed', role === k); b.onclick = () => { role = k; drawChips(); }; chips.append(b); }); };
  drawChips();
  const code = el('input'); code.type = 'text'; code.inputMode = 'numeric'; code.maxLength = 6; code.placeholder = 'كود البيت التاني (٦ أرقام)'; code.id = 'addCode'; code.autocomplete = 'off';
  const nm = el('input'); nm.type = 'text'; nm.maxLength = 30; nm.placeholder = 'اسمك هناك (مثلاً: أحمد)'; nm.id = 'addName'; nm.value = (S().link && S().link.name) || '';
  const err = el('div', 'err'); err.id = 'addErr';
  const join = el('button', 'go', '🔑 انضم'); join.type = 'button'; join.id = 'addJoin';
  join.onclick = async () => {
    const cd = code.value.replace(/\D/g, '');
    if (cd.length !== 6) { err.textContent = 'الكود لازم يكون ٦ أرقام.'; return; }
    if (cd === (S().link && S().link.code)) { err.textContent = 'هاد كود البيت اللي إنت فيه هلأ.'; return; }
    try { join.disabled = true; const me = await addHouse('join', cd, role, nm.value.trim()); err.textContent = ''; toast('صرت من أهل ' + (me.hname || 'البيت') + ' ✓'); renderHouse(); }
    catch (e) { err.textContent = errText(e); } finally { join.disabled = false; }
  };
  const hn = el('input'); hn.type = 'text'; hn.maxLength = 30; hn.placeholder = 'أو اسم بيت جديد'; hn.id = 'addHName';
  const mk = el('button', 'lnk', '🏠 اعمل بيت جديد'); mk.type = 'button';
  mk.onclick = async () => {
    if (!hn.value.trim()) { err.textContent = 'اكتب اسم للبيت الجديد.'; return; }
    try { mk.disabled = true; const me = await addHouse('create', '', role, nm.value.trim(), hn.value.trim()); toast('تم إنشاء ' + (me.hname || 'البيت') + ' · الكود ' + me.code); renderHouse(); }
    catch (e) { err.textContent = errText(e); } finally { mk.disabled = false; }
  };
  f.append(el('p', 'mnote', 'دورك بهالبيت:'), chips, nm, code, join, hn, mk, err);
}
/* after a phone signs in again its old membership can linger: show each person once */
function uniqMembers(ms) { const seen = new Set(); return (ms || []).filter(m => { const k = m.role + '|' + (m.name || ''); if (seen.has(k)) return false; seen.add(k); return true; }); }
function memberChips(ms) {
  ms = uniqMembers(ms);
  const out = [], wrap = el('div', 'mchips');
  ms.forEach(m => { const r = ROLE[m.role] || ROLE.wife; wrap.append(el('span', 'mchip' + (m.me ? ' me' : ''), r.e + ' ' + (m.name || r.n) + (m.me ? ' (إنت)' : ''))); });
  out.push(wrap);
  if (!ms.some(m => COOKS.includes(m.role))) out.push(el('p', 'mnote', 'لسا ما في حدا بطبخ بالبيت.'));
  if (!ms.some(m => MEN.includes(m.role))) out.push(el('p', 'mnote', 'لسا ما في حدا يجيب المشتريات.'));
  return out;
}
function loadInfo() {
  const s = S(); if (!linked()) return;
  s.infoAt = Date.now();
  Cloud.info(s.link.house_id).then(i => {
    if (!i) return;
    s.hname = i.name || ''; s.links = i.links || []; s.mem = i.members || s.mem || [];
    const P = prof(); if (i.name) { P.names[s.link.house_id] = i.name; saveProf(P); }
    A.save(); A.render(); headChip();
  }).catch(() => {});
}

/* ---------- family: two linked houses (each one private) and invitations ---------- */
function renderFamily(box, info) {
  box.replaceChildren();
  const s = S(), c = el('div', 'hcard'); box.append(c);
  const links = (info && info.links) || s.links || [];
  c.append(el('h3', null, '👨‍👩‍👧 العيلة المربوطة'), el('p', 'mnote', 'اربطوا بيتكم مع بيت الأهل عشان تعزموا بعض. أكل كل بيت بيضل إله، وبتشوفوا بس العزايم.'));
  if (links.length) {
    links.forEach(l => {
      const row = el('div', 'hsrow'); row.append(el('span', 'hse', '🏡'), el('div', null, '')); row.children[1].append(el('b', null, l.name || 'بيت مربوط'), el('small', null, 'مربوط ✓'));
      if (COOKS.includes(s.role) || s.role === 'husband') {
        let sure = false; const un = el('button', 'lnk', 'فك'); un.type = 'button';
        un.onclick = async () => { if (!sure) { sure = true; un.textContent = 'أكيد؟'; setTimeout(() => { sure = false; un.textContent = 'فك'; }, 3000); return; }
          try { await Cloud.unlink(s.link.house_id, l.id); s.links = (s.links || []).filter(x => x.id !== l.id); A.save(); renderHouse(); } catch (e) { toast(errText(e)); } };
        row.append(un);
      }
      c.append(row);
    });
    if (COOKS.includes(s.role)) { const b = el('button', 'go', '🍽️ اعزمي بيت مربوط'); b.type = 'button'; b.onclick = openInvite; c.append(b); }
  }
  if (!(COOKS.includes(s.role) || s.role === 'husband')) { if (!links.length) c.append(el('p', 'mnote', 'الكبار بالبيت بيقدروا يربطوا البيت.')); return; }
  const f = el('div', 'linkrow');
  let nmIn = null;
  if (!(info && info.name) && !s.hname) { nmIn = el('input'); nmIn.type = 'text'; nmIn.maxLength = 30; nmIn.placeholder = 'اسم بيتكم (مثلاً: بيت أحمد وسارة)'; nmIn.id = 'linkMyName'; f.append(nmIn); }
  const cd = el('input'); cd.type = 'text'; cd.inputMode = 'numeric'; cd.maxLength = 6; cd.placeholder = 'كود بيت الأهل (٦ أرقام)'; cd.id = 'linkCode'; cd.autocomplete = 'off';
  const err = el('div', 'err'); err.id = 'linkErr';
  const go = el('button', links.length ? 'lnk' : 'go', links.length ? '🔗 اربط بيت كمان' : '🔗 اربط'); go.type = 'button'; go.id = 'linkGo';
  go.onclick = async () => {
    const code = cd.value.replace(/\D/g, '');
    if (nmIn && !nmIn.value.trim()) { err.textContent = 'اكتب اسم لبيتكم أول، عشان يعرفوكم لما تعزموهم.'; return; }
    if (code.length !== 6) { err.textContent = 'الكود لازم يكون ٦ أرقام.'; return; }
    if (code === s.link.code) { err.textContent = 'هاد كود بيتكم نفسه 🙂'; return; }
    try {
      go.disabled = true;
      if (nmIn) { await Cloud.setName(s.link.house_id, nmIn.value.trim()); s.hname = nmIn.value.trim(); const P = prof(); P.names[s.link.house_id] = s.hname; saveProf(P); }
      const o = await Cloud.link(s.link.house_id, code);
      s.links = (s.links || []).filter(x => x.id !== o.id).concat({id: o.id, name: o.name}); A.save();
      toast('صرتوا مربوطين مع ' + (o.name || 'البيت') + ' 🔗'); renderHouse();
    } catch (e) { err.textContent = /same house/.test(e.message) ? 'هاد نفس البيت.' : errText(e); } finally { go.disabled = false; }
  };
  f.append(cd, go, err); c.append(f);
}

const IDAYS = () => [[A.keyOf(A.today()), 'اليوم'], [realTomorrow(), 'بكرا'], [A.keyOf(A.addDays(A.today(), 2)), 'بعد بكرا']];
let iTo = null, iDay = null, iType = 'lunch';
function openInvite() {
  const links = S().links || []; if (!links.length) { A.showView('house'); return; }
  iTo = links[0].id; iDay = A.keyOf(A.today()); iType = 'lunch';
  $('ivFood').value = ''; $('ivNote').value = ''; $('ivErr').textContent = '';
  renderInvite(); $('invSheet').hidden = false; document.body.style.overflow = 'hidden';
}
function renderInvite() {
  const chipRow = (box, list, cur, set) => { box.replaceChildren(); list.forEach(([k, n]) => { const b = el('button', 'chip', n); b.type = 'button'; b.setAttribute('aria-pressed', cur === k); b.onclick = () => { set(k); renderInvite(); }; box.append(b); }); };
  chipRow($('ivTo'), (S().links || []).map(l => [l.id, l.name || 'بيت مربوط']), iTo, k => { iTo = k; });
  chipRow($('ivDays'), IDAYS(), iDay, k => { iDay = k; });
  chipRow($('ivTypes'), A.TYPE_KEYS.map(k => [k, A.TYPES[k].n]), iType, k => { iType = k; });
  const ideas = $('ivIdeas'); ideas.replaceChildren();
  S().foods.filter(f => f.type === iType).slice(0, 10).forEach(f => { const b = el('button', 'ichip', f.name); b.type = 'button'; b.onclick = () => { $('ivFood').value = f.name; }; ideas.append(b); });
}
async function sendInvite() {
  const s = S(), to = (s.links || []).find(l => l.id === iTo);
  if (!to) { $('ivErr').textContent = 'اختاري البيت.'; return; }
  const food = $('ivFood').value.trim(), note = $('ivNote').value.trim(), dl = IDAYS().find(d => d[0] === iDay)[1];
  const me = s.hname || houseLabel(s.link.house_id);
  await Cloud.queue({method: 'POST', path: '/rest/v1/rpc/send_invite', body: {p_from: s.link.house_id, p_to: to.id, p_day: iDay, p_type: iType, p_food: food || null, p_note: note || null},
    notify: {house_id: to.id, title: '🍽️ ' + me + ' عازمينكم', body: 'على ' + A.TYPES[iType].n + ' ' + dl + (food ? ': ' + food : '') + (note ? ' · ' + note : '') + ' 😍', url: '#home', tag: 'invite'}});
  s.invites = (s.invites || []).concat({id: 'tmp-' + Date.now(), from_house: s.link.house_id, to_house: to.id, to_name: to.name, from_name: me, day: iDay, type: iType, food, note, status: 'pending', local: true});
  A.save();
  tone(784, 'triangle', .2, .14); setTimeout(() => tone(1175, 'triangle', .3, .14), 120);
  toast(navigator.onLine ? 'العزومة وصلت لـ' + (to.name || 'البيت') + ' 🍽️' : 'رح توصل أول ما يرجع النت 🍽️');
  closeSheet('invSheet');
}
$('ivSend').onclick = sendInvite; $('ivClose').onclick = () => closeSheet('invSheet');

function syncInvites(s, list, quiet) {
  const h = s.link.house_id, mine = list.filter(i => i.to_house === h || i.from_house === h);
  const old = {}; (s.invites || []).forEach(i => { old[i.id] = i.status; });
  if (!quiet && s.invites) {
    const inNew = mine.find(i => i.to_house === h && i.status === 'pending' && !(i.id in old));
    if (inNew) toast('🍽️ ' + (inNew.from_name || 'الأهل') + ' عازمينكم!');
    const ans = mine.find(i => i.from_house === h && old[i.id] === 'pending' && i.status !== 'pending');
    if (ans) toast(ans.status === 'yes' ? '✅ ' + (ans.to_name || 'الأهل') + ' جايين!' : '🙏 ' + (ans.to_name || 'الأهل') + ' اعتذروا');
  }
  /* keep my own just-sent invitation until the server has it */
  const pend = (s.invites || []).filter(i => i.local && !mine.some(m => m.from_house === i.from_house && m.to_house === i.to_house && m.day === i.day && m.type === i.type));
  s.invites = mine.concat(pend);
}
function inviteCards(box) {
  const s = S(); if (!linked()) return;
  const h = s.link.house_id, seen = new Set(s.invSeen || []), dl = k => (IDAYS().find(d => d[0] === k) || [k, A.longDay(new Date(k))])[1];
  (s.invites || []).filter(i => i.to_house === h && i.status === 'pending').forEach(i => {
    const c = el('div', 'invcard'); c.append(el('span', 'ie', '🍽️'));
    const t = el('div', 'mtxt'); t.append(el('b', null, (i.from_name || 'الأهل') + ' عازمينكم!'), el('p', null, 'على ' + A.TYPES[i.type].n + ' ' + dl(i.day) + (i.food ? ': ' + i.food : '')));
    if (i.note) t.append(el('small', null, '“' + i.note + '”'));
    if (COOKS.includes(s.role)) {
      const row = el('div', 'mrow');
      const y = el('button', 'go', '😍 جايين'); y.type = 'button'; y.onclick = () => answerInvite(i, true);
      const n = el('button', 'lnk', '🙏 مش قادرين'); n.type = 'button'; n.onclick = () => answerInvite(i, false);
      row.append(y, n); t.append(row);
    } else t.append(el('small', null, 'بانتظار ردّهم'));
    c.append(t); box.append(c);
  });
  if (!COOKS.includes(s.role)) return;
  (s.invites || []).filter(i => i.from_house === h && i.day >= A.keyOf(A.today()) && !seen.has(i.id + i.status)).forEach(i => {
    const st = {pending: '⏳ بانتظار الرد', yes: '✅ جايين', no: '🙏 اعتذروا', cancel: 'تلغّت'}[i.status] || '';
    const c = el('div', 'invcard out'); c.append(el('span', 'ie', i.status === 'yes' ? '🥳' : '📨'));
    const t = el('div', 'mtxt'); t.append(el('b', null, 'عزمتي ' + (i.to_name || 'الأهل')), el('p', null, A.TYPES[i.type].n + ' ' + dl(i.day) + ' · ' + st));
    c.append(t);
    if (i.status !== 'pending') { const ok = el('button', 'lnk', 'تمام'); ok.type = 'button'; ok.onclick = () => { s.invSeen = (s.invSeen || []).concat(i.id + i.status).slice(-60); A.save(); A.render(); }; c.append(ok); }
    box.append(c);
  });
}
async function answerInvite(i, yes) {
  const s = S(), h = s.link.house_id, at = new Date().toISOString(), host = i.from_name || 'الأهل', me = s.hname || houseLabel(h);
  await Cloud.queue({method: 'POST', path: '/rest/v1/rpc/answer_invite', body: {p_id: i.id, p_status: yes ? 'yes' : 'no'},
    notify: {house_id: i.from_house, title: yes ? '✅ ' + me + ' جايين' : '🙏 ' + me + ' اعتذروا', body: (yes ? 'قبلوا عزومتك على ' : 'ما بيقدروا ييجوا على ') + A.TYPES[i.type].n + ' ' + dayLabel(i.day) + (yes ? ' 😍' : ''), url: '#home', tag: 'invite-ans'}});
  i.status = yes ? 'yes' : 'no';
  if (yes) {
    const meta = {invite: true, host, food: i.food || '', note: i.note || '', emoji: '🍽️'};
    s.plan[i.day] = s.plan[i.day] || {};
    s.plan[i.day][i.type] = {food: 'عزومة عند ' + host, sides: [], how: 'invite', meta, cooked: true, cooked_at: at, changes: [], hRevealed: true};
    await Cloud.queue({key: 'meal:' + i.day + ':' + i.type, method: 'POST', path: '/rest/v1/meals?on_conflict=house_id,day,type', prefer: 'resolution=merge-duplicates,return=minimal',
      body: {house_id: h, day: i.day, type: i.type, food: 'عزومة عند ' + host, sides: [], meta, how: 'invite', cooked_at: at, updated_at: at},
      notify: {title: '🍽️ معزومين ' + dayLabel(i.day), body: A.TYPES[i.type].n + ' عند ' + host + (i.food ? ': ' + i.food : '') + ' 😋', url: '#home', tag: 'invite-yes'}});
    [523, 659, 784, 1047].forEach((f, k) => setTimeout(() => tone(f, 'triangle', .25, .14), k * 90)); vib([30, 40, 60]);
    toast('صحتين! ' + A.TYPES[i.type].n + ' ' + dayLabel(i.day) + ' عند ' + host + ' 🍽️');
  } else toast('وصل اعتذارك لـ' + host + ' 🙏');
  A.save(); A.render();
}
function cookActions(box) {
  const s = S(), row = el('div', 'hact');
  if ((s.links || []).length) { const b = el('button', 'hbtn invite'); b.type = 'button'; b.append(el('span', null, '🍽️'), el('b', null, 'اعزمي الأهل'), el('small', null, 'غدا أو عشا عندكم')); b.onclick = openInvite; row.append(b); }
  if (s.role === 'daughter') { const w = el('button', 'hbtn wish'); w.type = 'button'; w.append(el('span', null, '😋'), el('b', null, 'نفسي بأكلة'), el('small', null, 'ماما بتوصلها')); w.onclick = openWish; row.append(w); }
  if (row.children.length) { if (row.children.length === 1) row.classList.add('one'); box.append(row); }
}

/* ---------- boot ---------- */
async function leaveCurrent() {
  const id = S().link.house_id, rest = await Cloud.leaveHouse(id);
  const P = prof(); delete P.map[id];
  if (rest.length) { const nx = rest[0].house_id; P.map[nx] = P.map[nx] || 'aklatna-h-' + nx; P.active = nx; saveProf(P); if (A.KEY !== 'aklatna-v1') try { localStorage.removeItem(A.KEY); } catch (e) {} location.reload(); return; }
  P.active = ''; saveProf(P); S().link = null; A.save(); location.reload();
}
window.Together = {runCheck, hardUpdate, askPush, leaveCurrent, mealCooked, nudge, shopSent, shopChanged, husbandHome, revealedByHusband, afterClose, receipt, inbox, renderHouse, sync, linked, isHusband, FACES, onboard, openReact, tasteGrid, stats, openTreat, openWish,
  headChip, hLabel, switchTo, goHouse, openInvite, ROLE, setRating, ticks, ticksLine, markShopSeen, APP_VER,
  X: {house, myName, toast, linked, pushShop, MEN, COOKS, ROLE, DEV, prof, houseLabel, cookName, shopName, nameFor, addHouse, firstProfile, askPush, goLive, loadInfo, houseCount, seedFoods}};
(async () => {
  if (routeFromUrl()) return;
  try {
    if (Cloud.ready()) {
      const P = prof();
      if (P.active && P.map[P.active]) {
        /* this page shows one house: make the cloud side point at the same one */
        const me = await Cloud.setActive(P.active);
        if (me) { S().link = me; A.save(); }
      } else {
        const me = await Cloud.me();
        if (me && !S().link) { S().link = me; A.save(); }
        if (!me && S().link) { S().link = null; A.save(); }
        if (S().link) firstProfile(S().link);
      }
    }
  } catch (e) {}
  if (!S().role) { const first = () => { if (S().role) return; if (window.Simple) Simple.onboard(); else onboard(); };
    if (document.readyState === 'complete') setTimeout(first, 0); else window.addEventListener('load', first, {once: true}); }
  A.render(); refreshStatus(); sync(true); goLive(); repairPush();
  let go = ''; try { go = sessionStorage.getItem('aklatna-go') || ''; sessionStorage.removeItem('aklatna-go'); } catch (e) {}
  if (go === 'pantry') setTimeout(() => { if (!A.eater() && window.Extras) Extras.openPantry(); }, 350);
})();
let liveT = null;
function goLive() { if (Cloud.ready() && linked() && Cloud.live) Cloud.live(() => { clearTimeout(liveT); liveT = setTimeout(() => sync(), 400); }); }
async function repairPush() {
  if (window.NativePush) { try { await NativePush.enable(false); } catch (e) {} return; }
  try { if (linked() && 'Notification' in window && Notification.permission === 'granted') await Cloud.enablePush(true); } catch (e) {}
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { Cloud.flush(); sync(); goLive(); setTimeout(markShopSeen, 800); } });
window.addEventListener('online', () => { Cloud.flush().then(() => sync()); goLive(); });
if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', ev => {
  const d = ev.data || {};
  if (d.type === 'refresh') sync();
  if (d.type === 'open') goHouse(d.house, d.url);
});
/* fallback when live updates are off: check every 15 seconds while the app is open */
let tick = 0;
setInterval(() => { tick++; if (document.visibilityState !== 'visible') return; const on = Cloud.liveState && Cloud.liveState() === 'on'; if (!on || tick % 4 === 0) { Cloud.flush(); sync(true); } }, 15000);
})();

/* v73: web errors go into the phone's hidden log too (only inside the phone app; nothing is sent anywhere) */
(() => {
  const P = () => window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Aklatna;
  let n = 0; const log = m => { try { const p = P(); if (p && p.diag && n++ < 60) p.diag({ msg: String(m).slice(0, 400) }); } catch (e) {} };
  window.addEventListener('error', e => log('JS ' + (e.message || '') + ' @' + (e.filename || '').split('/').pop() + ':' + (e.lineno || '')));
  window.addEventListener('unhandledrejection', e => log('promise ' + ((e.reason && (e.reason.message || e.reason)) || '')));
})();

/* v73: the title gets the «زيتونة» letters and leaf only when it shows the app's name (other pages keep their titles as they are) */
(() => { const t = document.getElementById('vTitle'); if (!t) return;
  const f = () => t.classList.toggle('brand', t.textContent.trim() === 'زيتونة'); f();
  try { new MutationObserver(f).observe(t, { childList: true, characterData: true, subtree: true }); } catch (e) {} })();

/* v73 «📥 أوامر بدون نت»: what you said with no internet, and what happened to each one.
   ✓ done · ❓ needs your answer · ⏳ waiting for the internet · ✕ not understood (listen / delete). Phone app only. */
window.OfflineQ = (() => {
  const P = () => window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Aklatna;
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  async function data() { const p = P(); if (!p || !p.offlineList) return null; try { const r = await p.offlineList(); return { items: JSON.parse(r.json || '[]'), pending: r.pending || 0, online: !!r.online }; } catch (e) { return null; } }
  async function badge() {
    const d = await data(); const b = document.querySelector('nav [data-v="house"], [data-v="house"]'); if (!b) return;
    let dot = b.querySelector('.v73dot'); if (d && d.pending > 0) { if (!dot) { dot = mk('i', 'v73dot'); b.append(dot); } dot.textContent = d.pending; } else if (dot) dot.remove();
  }
  async function open() {
    const d = await data(); if (!d) return;
    const old = document.getElementById('v73off'); if (old) old.remove();
    const ov = mk('div', 'v73off'); ov.id = 'v73off'; const sh = mk('div', 'v73sheet');
    const head = mk('div', 'v73head'); const x = mk('button', 'v73x', '✕'); x.type = 'button'; x.onclick = () => { ov.remove(); badge(); };
    head.append(mk('b', null, '📥 أوامر بدون نت'), x);
    sh.append(head, mk('p', 'v73sub', (d.online ? 'النت شغّال' : 'ما في نت هلأ') + ' · اللي خلص بينمسح لحاله بعد يوم · التسجيل بينمسح أول ما ينعمل'));
    if (!d.items.length) sh.append(mk('p', 'v73empty', 'ما في إشي 🫒 لما تحكي وما في نت، بيطلع هون'));
    const S = { done: ['✓', '#3F6A22'], ask: ['❓', '#C9922E'], wait: ['⏳', '#8A9480'], fail: ['✕', '#C8564A'] };
    d.items.slice().reverse().forEach(it => {
      const row = mk('div', 'v73row'), ic = mk('span', 'v73ic', (S[it.status] || S.wait)[0]); ic.style.background = (S[it.status] || S.wait)[1];
      const tx = mk('div', 'v73tx'); tx.append(mk('b', null, it.heard || (it.status === 'wait' ? 'تسجيل بيستنى النت' : '(ما انفهم)')),
        mk('small', null, (it.status === 'done' ? 'انعمل · ' + (it.msg || '') : it.status === 'ask' ? 'بدها جوابك: ' + (it.msg || '') : it.status === 'wait' ? 'بيستنى النت' : (it.msg || 'ما انفهم')) + ' · ' + String(it.said || '').slice(11)));
      row.append(ic, tx);
      const acts = mk('div', 'v73acts');
      if (it.status === 'ask' && Array.isArray(it.houses)) it.houses.forEach(h => { const b = mk('button', 'v73h', '🏠 ' + h.name); b.type = 'button';
        b.onclick = async () => { b.disabled = true; try { const r = await P().offlineAnswer({ id: it.id, hid: h.id }); (window.toast || alert)(r.ok ? '✓ ' + (r.msg || 'تمام') : (r.msg || 'ما انعمل')); } catch (e) {} open(); }; acts.append(b); });
      if (it.audio) { const pl = mk('button', 'v73s', '▶︎ اسمع'); pl.type = 'button'; pl.onclick = () => P().offlinePlay({ id: it.id }); acts.append(pl); }
      if (it.status !== 'done') { const del = mk('button', 'v73s', 'امسح'); del.type = 'button'; del.onclick = async () => { await P().offlineDelete({ id: it.id }); open(); }; acts.append(del); }
      if (acts.childNodes.length) tx.append(acts);
      sh.append(row);
    });
    if (d.online && d.items.some(i => i.status === 'wait')) { const s = mk('button', 'v73send', '📤 ابعت هلأ'); s.type = 'button'; s.onclick = async () => { s.disabled = true; s.textContent = 'عم يبعت…'; try { await P().offlineSend(); } catch (e) {} open(); }; sh.append(s); }
    ov.append(sh); document.body.append(ov); ov.addEventListener('click', e => { if (e.target === ov) { ov.remove(); badge(); } });
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') badge(); });
  setTimeout(badge, 1500);
  return { open, badge, data, P };
})();

/* v73 «🎙️ بصمة صوتي»: record ~20 s once; then only your voice keeps the mic open (not the TV or people around). Phone app only. */
window.VoicePrint = (() => {
  const P = () => window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Aklatna;
  const mk = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const SAY = 'مرحبا زيتونة، أنا بحكي معك هلأ عشان تعرفي صوتي. زيدي على الطلبية بندورة وخيار وخبز، وذكّريني أشتري لبنة وزيت. شو بدنا نطبخ اليوم؟ يمكن مقلوبة أو منسف. وبكرا بدنا نعمل شوربة عدس.';
  async function open() {
    const p = P(); if (!p || !p.voiceprintState) return;
    let st = {}; try { st = await p.voiceprintState(); } catch (e) {}
    const old = document.getElementById('v73vp'); if (old) old.remove();
    const ov = mk('div', 'v73off'); ov.id = 'v73vp'; const sh = mk('div', 'v73sheet');
    const head = mk('div', 'v73head'), x = mk('button', 'v73x', '✕'); x.type = 'button'; x.onclick = () => ov.remove(); head.append(mk('b', null, '🎙️ بصمة صوتي'), x);
    sh.append(head, mk('p', 'v73sub', 'بتسجّل صوتك مرة وحدة (٢٠ ثانية). بعدها المايك بيعرف صوتك، وصوت التلفزيون أو حدا جنبك ما بيخليه يضل فاتح. صوتك بيضل على جوالك بس.'));
    if (!st.can) { sh.append(mk('p', 'v73empty', 'جوالك ما بيدعم البصمة 😕 (بدها جوال ٦٤-بت). كل إشي تاني شغّال عادي.')); ov.append(sh); document.body.append(ov); return; }
    sh.append(mk('p', 'v73sub', st.on ? '✅ البصمة شغّالة' : st.saved ? '⏸️ البصمة محفوظة بس مطفية' : 'لسا ما سجّلت بصمتك'));
    const box = mk('div', 'v73say'); box.append(mk('small', null, 'لما تكبس، اقرأ هالكلام بصوتك العادي:'), mk('p', null, SAY)); sh.append(box);
    const bar = mk('div', 'v73bar'), fill = mk('i'); bar.append(fill); bar.hidden = true; const msg = mk('p', 'v73sub', ''); sh.append(bar, msg);
    const go = mk('button', 'v73send', st.saved ? '🎙️ سجّل من جديد' : '🎙️ سجّل بصمتي'); go.type = 'button'; sh.append(go);
    let L = null;
    go.onclick = async () => {
      go.disabled = true; bar.hidden = false; msg.textContent = 'ثانية…';
      try { L = await p.addListener('vp', e => { fill.style.width = (e.pct || 0) + '%'; msg.textContent = e.what === 'download' ? 'بنزّل موديل البصمة (مرة وحدة) ' + e.pct + '%' : 'احكي… ' + Math.max(0, Math.round(20 - (e.pct || 0) / 5)) + ' ثانية'; }); } catch (e) {}
      let r = {}; try { r = await p.voiceprintEnroll(); } catch (e) { r = { ok: false, msg: 'صار خطأ' }; }
      try { L && L.remove(); } catch (e) {}
      if (r.ok) { msg.textContent = '✅ حفظت صوتك 🫒 (لسا ما بيأثّر على المايك، عم نجرّبه)'; setTimeout(open, 1600); } else { msg.textContent = r.msg || 'ما زبطت، عيدها'; go.disabled = false; }
    };
    if (st.saved) {
      const row = mk('div', 'v73acts');
      const tg = mk('button', 'v73s', st.on ? '⏸️ طفّي البصمة' : '▶︎ شغّل البصمة'); tg.type = 'button'; tg.onclick = async () => { await p.voiceprintToggle({ on: !st.on }); open(); };
      const del = mk('button', 'v73s', '🗑️ امسح البصمة'); del.type = 'button'; del.onclick = async () => { await p.voiceprintForget(); open(); };
      row.append(tg, del); sh.append(row);
    }
    ov.append(sh); document.body.append(ov); ov.addEventListener('click', e => { if (e.target === ov && !go.disabled) ov.remove(); });
  }
  return { open };
})();
