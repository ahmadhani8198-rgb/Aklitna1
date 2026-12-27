/* أكلتنا v47 — التصميم البسيط: 4 تابات ومايك بالنص، صفحة اليوم بسؤال واحد، البيت فيه كل الإعدادات،
   تسجيل دخول جديد (ترحيب بالصورة، مين إنت، البيت)، رابط دعوة واتساب، "جهّز جوالك"، وصلاحيات لكل شخص */
(function () {
'use strict';
const A = window.App, el = A.el, I = (n, c) => window.ICON(n, c);
const S = () => A.S, T = () => window.Together, X = () => (window.Together && Together.X) || {};
const $ = id => document.getElementById(id);
const toast = t => { try { X().toast(t); } catch (e) {} };
const linked = () => !!(S().link && S().link.house_id);
const day = () => A.keyOf(A.mealDate());
const entry = t => (S().plan[day()] || {})[t];
const secret = e => e && e.cooked === false && e.how === 'random';
const special = e => e && ['closed', 'invite', 'treat'].includes(e.how);
const WD = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const SITE = 'https://ahmadhani8198-rgb.github.io/Aklitna1/index.html';
/* the olive bubble: the app's mark and the assistant */
const OLV = '<svg class="olv" viewBox="20 8 68 80" aria-hidden="true"><path d="M54 26 C74 26 84 40 84 54 C84 70 70 80 54 80 C49 80 45 79 41 77 L28 84 L32 71 C26 66 24 60 24 54 C24 38 36 26 54 26Z" fill="#3B5A20"/><ellipse cx="46" cy="44" rx="9" ry="5" fill="#fff" opacity=".22" transform="rotate(-25 46 44)"/><path d="M58 27 C60 16 72 10 82 12 C78 22 68 28 58 27Z" fill="#6F9A35"/><path d="M58 27 C66 20 74 15 82 12" stroke="#2B4416" stroke-width="1.3" fill="none"/><path d="M44 50 v8 M50 46 v16 M56 42 v24 M62 46 v16 M68 50 v8" stroke="#F3CE7A" stroke-width="3.4" stroke-linecap="round"/></svg>';
const olv = () => { const t = document.createElement('template'); t.innerHTML = OLV; return t.content.firstChild; };
function btn(cls, kids, fn, label) {
  const b = el('button', cls); b.type = 'button';
  (Array.isArray(kids) ? kids : [kids]).forEach(k => { if (k != null) b.append(typeof k === 'string' ? document.createTextNode(k) : k); });
  if (fn) b.onclick = fn; if (label) b.setAttribute('aria-label', label); return b;
}
document.body.classList.add('simple');

/* ================= صلاحيات لكل شخص ================= */
const PERMS = [['pick', 'يختار الأكل'], ['order', 'يطلب أغراض'], ['buy', 'يعلّم اللي انجاب'], ['wallet_view', 'يشوف الدفتر'], ['wallet_add', 'يسجّل بالدفتر'], ['foods', 'يعدّل أكلاتنا'], ['invite', 'يدعي حدا للبيت']];
function defPerm(role, k) {
  if (role === 'wife' || role === 'husband') return true;
  if (k === 'buy' || k === 'order') return true;
  if (['pick', 'foods'].includes(k)) return role === 'daughter';
  return false;
}
/* v77: with the new fields (admin / money / tags) the defaults follow them — the same rule as the database (my_perm) */
function defPermM(m, k) {
  if (!m || !('admin' in m)) return defPerm(m && m.role, k);
  if (m.admin) return true;
  if (k === 'wallet_view') return m.money === 'all';
  if (k === 'wallet_add') return m.money === 'all' || m.money === 'own';
  if (k === 'buy' || k === 'order') return true;
  if (k === 'pick' || k === 'foods') return (m.tags || []).includes('cook');
  return false;
}
function permsOf(m) { const p = (m && m.perms) || {}, o = {}; PERMS.forEach(([k]) => { o[k] = k in p ? !!p[k] : defPermM(m, k); }); return o; }
const meRow = () => (S().mem || []).find(m => m.me);
const parent = () => { const m = meRow(); return m && 'admin' in m ? !!m.admin : ['wife', 'husband'].includes(S().role); };   /* v77: the admin */
window.Perms = {can: k => permsOf(Object.assign({role: S().role}, meRow() || {}, {role: S().role}))[k], PERMS, permsOf, defPerm, admin: () => parent(), money: () => { const m = meRow(); return m && m.money ? (m.admin ? 'all' : m.money) : (parent() ? 'all' : 'none'); }};
const ROLE_N = {wife: 'بطبخ', husband: 'بتسوّق', son: 'باكل بس', daughter: 'بنت'};
const roleName = r => S().both && r === S().role && r === 'wife' ? 'بطبخ وبتسوّق' : ROLE_N[r] || '';
const avatar = r => ({wife: '👩‍🍳', husband: '🛒', son: '😋', daughter: '👧'})[r] || '🙂';

/* ================= الشريط تحت: 4 تابات والمايك بالنص ================= */
const TABS = [['home', 'fork-spoon', 'اليوم'], ['shop', 'paper-bag', 'الطلبية'], ['mic'], ['wallet', 'ledger', 'الدفتر'], ['house', 'home', 'البيت']];
function buildNav() {
  const nav = document.querySelector('nav.bar'); if (!nav || nav.dataset.simple) return;
  nav.dataset.simple = '1';
  const badge = $('navShopN');
  nav.replaceChildren();
  TABS.forEach(([v, ic, t]) => {
    if (v === 'mic') { const w = el('div', 'nmic'); const f = $('vFab'); if (f) { f.replaceChildren(olv()); w.append(f); } else w.append(btn('vfab2', I('microphone'), () => window.Voice && Voice.open({listen: true}), 'المساعد')); nav.append(w); return; }
    const sp = el('span'); sp.append(I(ic)); if (v === 'shop' && badge) sp.append(badge);
    const b = btn('', [sp, el('b', null, t)], () => A.showView(v)); b.dataset.v = v; nav.append(b);
  });
}
const SUBS = {days: 'house', foods: 'house'};
const TITLES = {shop: 'الطلبية 🛒', wallet: 'الدفتر 📒', house: 'البيت 🏡', days: 'شو طبخنا 📅', foods: 'أكلاتنا 🍲'};
/* the houses live on top, as tabs, with the olive next to them */
function houseTabs() {
  let row = $('sHouses');
  if (!row) { row = el('div', 'shouses'); row.id = 'sHouses'; const h = document.querySelector('header.top'); h.parentNode.insertBefore(row, h); }
  const P = X().prof ? X().prof() : {map: {}}, ids = Object.keys(P.map || {}), cur = S().link && S().link.house_id;
  const kids = [el('span', 'slogo')]; kids[0].append(olv());
  if (linked()) {
    (ids.length ? ids : [cur]).forEach(id => { const b = btn('htab' + (id === cur ? ' on' : ''), (X().houseLabel && X().houseLabel(id)) || 'بيتنا', id === cur ? null : () => T() && Together.switchTo(id, location.hash || '#home')); kids.push(b); });
    kids.push(btn('htab add', '+', () => { const c = $('hsChip'); if (c) c.click(); }, 'زيد بيت أو بدّل'));
  }
  row.replaceChildren(...kids);
}
function head(v) {
  buildNav();
  const t = $('vTitle'), sub = $('sub');
  if (v === 'home') {
    const h = new Date().getHours(), nm = (X().myName && S().link && S().link.name) || S().myName || '';
    t.textContent = (h < 12 ? 'صباح الخير' : 'مسا الخير') + (nm ? ' يا ' + nm : '');
    t.textContent += ' 👋';
  } else t.textContent = v === 'foods' && S().role === 'husband' ? 'ذوقي 😋' : v === 'house' && hsub === 'set' ? 'الإعدادات ⚙️' : v === 'house' && hsub === 'fam' ? 'العيلة 👨‍👩‍👧' : v === 'house' && hsub === 'me' ? 'أنا' : v === 'house' && hsub === 'mem' ? 'شو بيعرف عني 🧠' : TITLES[v] || 'زيتونة';
  houseTabs();
  sub.textContent = ''; sub.hidden = true;
  document.querySelectorAll('nav.bar button[data-v]').forEach(b => { const on = b.dataset.v === (SUBS[v] || v); b.setAttribute('aria-current', on ? 'page' : 'false'); });
  const wb = document.querySelector('nav.bar button[data-v="wallet"]'); if (wb) wb.hidden = !(Perms.can('wallet_view') || Perms.can('wallet_add'));
  /* the house chip is always there once the phone is linked: ● بيتي ▾ */
  const c = $('hsChip'); if (c && false) { c.hidden = false; c.textContent = (X().houseLabel ? X().houseLabel(S().link.house_id) : 'بيتي') + ' ▾'; c.classList.add('hsdot'); }
  /* back from a page that lives inside البيت */
  let bk = $('sBack');
  if (!bk) { bk = btn('sback', ['‹ ', 'رجوع'], () => { if (hsub === 'adv' || hsub === 'phone' || hsub === 'mem') { hsub = 'set'; A.showView('house'); } else if (hsub) { hsub = ''; A.showView('house'); } else A.showView('house'); }); bk.id = 'sBack'; document.querySelector('#top .hbtns').prepend(bk); }
  bk.hidden = !(SUBS[v] || (v === 'house' && hsub));
  if (SUBS[v] || (v === 'house' && hsub)) { if (c) c.hidden = true; }
  if (v === 'house') { drawHouse(); }
  if (v === 'days') drawDays();
  document.body.dataset.sub = v === 'house' ? hsub : '';
}

/* ================= اليوم ================= */
let sel = null;
const focus = t => { sel = t; };
function dishImg(name) {
  const f = A.findFood(name), src = f && A.imgOf ? A.imgOf(f) : null;
  if (src) { const i = el('img', 'sdish'); i.src = src; i.alt = ''; i.loading = 'lazy'; return i; }
  const w = el('div', 'sdish emo'); w.append(A.visual(f)); return w;
}
const big = (e) => el('div', 'sbigemo', e);
function mealLine(t) {
  const e = entry(t);
  if (!e) return '';
  if (secret(e)) return 'مفاجأة 🎁';
  if (e.how === 'closed') return 'ما في طبخ · ' + ((e.meta && e.meta.reason) || '').replace(/^\S+\s/, '');
  if (e.how === 'invite') return 'معزومين عند ' + ((e.meta && e.meta.host) || 'الأهل');
  if (e.how === 'treat') return e.food + ' · عزومة';
  return e.food + (e.sides && e.sides.length ? ' + ' + e.sides.join(' و') : '');
}
const TEMO = {lunch: '🍲', dinner: '🍳', sweet: '🍮'};
function otherRows(box, main, eater) {
  const g = el('div', 'stiles');
  A.TYPE_KEYS.filter(t => t !== main).forEach(t => {
    const e = entry(t), tn = A.TYPES[t].n;
    const sub = e ? (eater && !e.hRevealed && !special(e) ? 'مفاجأة 🎁' : mealLine(t)) : eater ? 'لسّا ما تحدّد' : 'لسّا ما اخترتي';
    const r = btn('stile t-' + t + (e || eater ? '' : ' tnone'), [el('span', 'tem', TEMO[t]), el('b', null, tn), el('small', null, sub)], () => { sel = t; A.render(); window.scrollTo(0, 0); });
    r.dataset.t = t; g.append(r);
  });
  box.append(g); return g;
}
function shopCard(box, eater, into) {
  const items = (S().shop && S().shop.items) || [], left = items.filter(i => !i.done);
  const tk = T() && Together.ticks && linked() && left.length && !eater ? Together.ticks(null) : null;
  const sub = el('small');
  if (!left.length) sub.textContent = items.length ? 'كله انجاب ✓' : 'ما في طلبية';
  else if (eater) sub.textContent = left.length + (left.length === 1 ? ' غرض: ' : ' أغراض: ') + left.slice(0, 3).map(i => i.t).join('، ') + (left.length > 3 ? '…' : '');
  else {
    sub.append(document.createTextNode(left.length + (left.length === 1 ? ' غرض' : ' أغراض')));
    if (tk && tk.c !== 'sent') sub.append(document.createTextNode(' · '), el('b', 'tk ' + tk.c, tk.t), document.createTextNode(' ' + (tk.c === 'seen' ? 'شافها ' : 'وصلت لـ') + (tk.who.map(r => r.n).filter(Boolean).join(' و') || '')));
    else if (tk) sub.append(document.createTextNode(' · ✓ وصلت'));
  }
  const c = btn('stile wide t-shop' + (eater && left.length ? ' hot' : ''), [el('span', 'tem', '🛍️'), el('b', null, eater && left.length ? 'الطلبية بستناك' : 'الطلبية'), sub], () => A.showView('shop'));
  c.classList.add('sshop');
  (into || box).append(c);
}
/* v70 home: the three meals as small tiles (the one open now is olive), then one white card with the rest as rows */
function mealRow(box, main) {
  const g = el('div', 'zmeals');
  A.TYPE_KEYS.forEach(t => {
    const e = entry(t), b = btn('zmeal t-' + t + (t === main ? ' on' : '') + (e ? ' has' : ''), [el('span', 'tem', TEMO[t]), el('b', null, A.TYPES[t].n)], () => { sel = t; A.render(); window.scrollTo(0, 0); });
    b.dataset.t = t; b.setAttribute('aria-pressed', t === main);
    if (e) b.append(el('i', 'zdot', '✓'));
    g.append(b);
  });
  box.append(g); return g;
}
function shopSub(eater) {
  const items = (S().shop && S().shop.items) || [], left = items.filter(i => !i.done);
  const tk = T() && Together.ticks && linked() && left.length && !eater ? Together.ticks(null) : null;
  const sub = el('small');
  if (!left.length) sub.textContent = items.length ? 'كله انجاب ✓' : 'ما في طلبية';
  else if (eater) sub.textContent = left.length + (left.length === 1 ? ' غرض: ' : ' أغراض: ') + left.slice(0, 3).map(i => i.t).join('، ') + (left.length > 3 ? '…' : '');
  else {
    sub.append(document.createTextNode(left.length + (left.length === 1 ? ' غرض' : ' أغراض')));
    if (tk && tk.c !== 'sent') sub.append(document.createTextNode(' · '), el('b', 'tk ' + tk.c, tk.t), document.createTextNode(' ' + (tk.c === 'seen' ? 'شافها ' : 'وصلت لـ') + (tk.who.map(r => r.n).filter(Boolean).join(' و') || '')));
    else if (tk) sub.append(document.createTextNode(' · ✓ وصلت'));
  }
  return {sub, left};
}
function homeList(box, eater) {
  const L = el('div', 'zlist');
  const row = (ic, title, sub, fn, cls) => { const r = btn('zrow' + (cls ? ' ' + cls : ''), [el('span', 'zic', ic), el('b', null, title), typeof sub === 'string' ? el('small', null, sub) : sub, el('i', 'zch', '‹')], fn); L.append(r); return r; };
  const sh = shopSub(eater);
  row('🛍️', eater && sh.left.length ? 'الطلبية بستناك' : 'الطلبية', sh.sub, () => A.showView('shop'), 'sshop' + (eater && sh.left.length ? ' hot' : ''));
  if (eater) {
    const cook = (X().cookName && X().cookName()) || '';
    if (T() && Together.openWish) row('😋', 'نفسي بأكلة', cook ? 'بتوصل لـ' + cook : 'بتوصل للبيت', () => Together.openWish(), 'zwish');
    if (S().role === 'husband' && T() && Together.openTreat) row('🎁', 'إجازة من المطبخ', 'عليّ الأكل اليوم', () => Together.openTreat(), 'ztreat');
  } else {
    if (S().role === 'daughter' && T() && Together.openWish) row('😋', 'نفسي بأكلة', 'ماما بتوصلها', () => Together.openWish(), 'zwish');
    if (window.Perms && (Perms.can('wallet_view') || Perms.can('wallet_add'))) row('📒', 'الدفتر', 'مصروف البيت', () => A.showView('wallet'), 'zwallet');
    const tk = A.keyOf(A.today()), keys = Object.keys(S().plan).filter(k => k < tk).sort().reverse(), names = [];
    keys.forEach(k => A.TYPE_KEYS.forEach(t => { const e = S().plan[k][t]; if (e && !special(e) && !secret(e) && e.food && !names.includes(e.food) && names.length < 3) names.push(e.food); }));
    row('📅', 'آخر أيام', names.length ? names.join(' · ') : 'شو طبخنا', () => A.showView('days'), 'zdays');
  }
  box.append(L); return L;
}
function recentRow(box) {
  const tk = A.keyOf(A.today()), keys = Object.keys(S().plan).filter(k => k < tk).sort().reverse(), names = [];
  keys.forEach(k => A.TYPE_KEYS.forEach(t => { const e = S().plan[k][t]; if (e && !special(e) && !secret(e) && e.food && !names.includes(e.food) && names.length < 3) names.push(e.food); }));
  if (!names.length) return;
  const r = btn('scard srecent', [el('small', null, 'آخر أيام'), el('span', null, names.join(' · '))], () => A.showView('days'));
  box.append(r);
}
function cookHome(box) {
  const now = window.Home ? Home.nowType() : 'lunch'; if (!sel || !A.TYPE_KEYS.includes(sel)) sel = now;
  const t = sel, e = entry(t), tn = A.TYPES[t].n, has = S().foods.some(f => f.type === t), can = Perms.can('pick');
  const c = el('article', 'scard smain'); c.dataset.t = t;
  const kick = el('div', 'skick'); kick.append(el('span', null, tn + ' اليوم · ' + WD[A.today().getDay()]));
  c.append(kick);
  if (!e) {
    c.classList.add('ask');
    if (has && can) { const wa = el('div', 'swheel'); const mid = el('span'); mid.append(olv()); wa.append(mid); c.append(wa); }
    c.append(el('h2', 'sq', has ? 'شو نطبخ اليوم؟' : 'لسا ما في أكلات ' + tn));
    if (!can) c.append(el('p', 'snote', 'اختيار الأكل مش من صلاحياتك بهالبيت.'));
    else if (!has) c.append(btn('sbtn pri', ['زيدي أكلات'], () => A.showView('foods')));
    else {
      /* v70: a tap on the wheel (or the button) spins it straight away; the family wheel and the surprise stay under "خيارات العجلة" */
      const spin = () => (window.Wheel ? A.randomPick(t) : openWheel(t));
      const bw = btn('sbtn pri', [I('wheel'), 'لفّي العجلة'], spin), bh = btn('sbtn sec', [I('hand-finger'), 'أنا بختار'], () => A.openChoose(t)), bn = btn('slink', 'ما في طبخ اليوم؟', () => openNoCook(t));
      const bo = btn('slink', 'خيارات العجلة', () => openWheel(t));
      bw.id = 'sWheel'; bh.id = 'sHand'; bn.id = 'sNoCook'; bo.id = 'sWheelOpts';
      const links = el('div', 'slinks'); links.append(bn, bo);
      c.append(bw, bh, links);
      const wa = c.querySelector('.swheel'); if (wa) { wa.style.cursor = 'pointer'; wa.setAttribute('role', 'button'); wa.setAttribute('aria-label', 'لفّي العجلة'); wa.onclick = spin; }
    }
  } else if (secret(e)) {
    c.append(big('🎁'), el('h2', 'sq', 'مفاجأة!'), el('p', 'snote', 'العجلة اختارت، بس لسا ما شفتيها'), btn('sbtn pri', [I('player-play'), 'اكشفيها'], () => A.cook(t)));
    if (can) c.append(btn('slink', 'غيّري', () => A.openPick(t)));
  } else if (special(e)) {
    const m = e.meta || {};
    c.append(big(e.how === 'closed' ? '😴' : e.how === 'invite' ? '🏠' : '🛍️'),
      el('h2', 'sq', e.how === 'closed' ? 'ما في طبخ اليوم' : e.how === 'invite' ? 'معزومين' : e.food),
      el('p', 'snote', e.how === 'closed' ? (m.reason || 'راحة') : e.how === 'invite' ? 'عند ' + (m.host || 'الأهل') + (m.food ? ' · ' + m.food : '') : 'جايبه ' + (m.from || 'حدا') + ' · إجازة من المطبخ'));
    if (can) c.append(btn('slink', 'غيّري', () => A.openPick(t)));
  } else {
    c.classList.add('done');
    c.append(dishImg(e.food));
    const nm = el('div', 'snm'); nm.append(el('h2', 'sdishn', e.food)); if (can) nm.append(btn('slink', 'غيّري', () => A.openPick(t)));
    c.append(nm);
    if (e.sides && e.sides.length) c.append(el('p', 'snote', 'ومعه: ' + e.sides.join(' و')));
    const sc = (S().ratings || {})[e.food]; if (sc && T()) c.append(el('p', 'snote', 'رأيهم: ' + Together.FACES[sc].e + ' ' + Together.FACES[sc].n));
    if (Perms.can('order')) c.append(btn('sbtn sec', ['🛒 ', 'اطلبي المكونات الناقصة'], () => A.openShop()));
    if (linked()) c.append(btn('slink', '🔔 ذكّريهم', () => Together.nudge(t)));
  }
  c.classList.add('cookc');
  box.append(c);
  mealRow(box, t);
  homeList(box, false);
}
function eaterHome(box) {
  const ts = A.TYPE_KEYS, gift = t => { const e = entry(t); return !!(e && !e.hRevealed && !special(e)); };
  const order = new Date().getHours() < 15 ? ['lunch', 'dinner', 'sweet'] : ['dinner', 'lunch', 'sweet'];
  if (!sel || !ts.includes(sel)) sel = ts.find(gift) || order.find(t => entry(t)) || order[0];
  const t = sel, e = entry(t), tn = A.TYPES[t].n, by = (e && e.meta && e.meta.by) || (X().cookName && X().cookName()) || 'البيت';
  const c = el('article', 'scard smain'); c.dataset.t = t;
  c.append(el('div', 'skick', tn + ' اليوم'));
  if (!e) { c.classList.add('ask'); c.append(big('🍽️'), el('h2', 'sq', ((X().cookName && X().cookName()) || 'الطبّاخة') + ' لسّا ما اختارت'), el('p', 'snote', linked() ? 'أول ما تختار بيوصلك إشعار 🔔' : 'اربط جوالك مع البيت من صفحة البيت')); }
  else if (gift(t)) { c.append(big('🎁'), el('h2', 'sq', 'مفاجأة من ' + by), btn('sbtn pri', [I('player-play'), 'اكشف شو هو'], () => A.cook(t))); }
  else if (special(e)) {
    const m = e.meta || {};
    c.append(big(e.how === 'closed' ? '😴' : e.how === 'invite' ? '🏠' : '🛍️'), el('h2', 'sq', e.how === 'closed' ? 'ما في طبخ اليوم' : e.how === 'invite' ? 'معزومين' : e.food),
      el('p', 'snote', e.how === 'closed' ? (m.reason || '') + ' · دبّر حالك 😄' : e.how === 'invite' ? 'عند ' + (m.host || 'الأهل') : 'إجازة من المطبخ 👑'));
  } else {
    c.classList.add('done'); c.append(dishImg(e.food), el('h2', 'sdishn', e.food));
    if (T() && Together.FACES) {
      const F = Together.FACES, sc = (S().ratings || {})[e.food], w = el('div', 'sfaces');
      [3, 2, 1].forEach(k => w.append(btn('face' + (sc == k ? ' on' : ''), F[k].e, () => Together.openReact(t, true), F[k].n)));
      c.append(w);
    }
  }
  box.append(c);
  mealRow(box, t);
  homeList(box, true);
}
function home(box) { box.classList.add('simplehome'); if (A.eater()) eaterHome(box); else cookHome(box); return true; }

/* ---------- sheets ---------- */
function sheet(id, title) {
  let s = $(id);
  if (!s) {
    s = el('div', 'ssheet'); s.id = id; s.hidden = true; s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true');
    const back = el('div', 'sback2'); back.onclick = () => close(s);
    s.append(back, el('div', 'scardsh')); document.body.append(s);
  }
  const card = s.querySelector('.scardsh'); card.replaceChildren(el('i', 'sgrab'));
  if (title) card.append(el('h3', 'sht', title));
  return {s, card, open() { s.hidden = false; document.body.style.overflow = 'hidden'; }, close: () => close(s)};
}
function close(s) { s.hidden = true; if (!document.querySelector('.ssheet:not([hidden])')) document.body.style.overflow = ''; }
let surprise = false; try { surprise = localStorage.getItem('aklatna-surprise') === '1'; } catch (e) {}
function openWheel(t) {
  const sh = sheet('sWheelSh', 'لفّي العجلة');
  const opt = (ic, title, sub, fn, id) => { const b = btn('sopt', [el('span', 'soe', ic), el('div'), I('chevron-left', 'sch')], () => { sh.close(); fn(); }); b.children[1].append(el('b', null, title), el('small', null, sub)); b.id = id; return b; };
  sh.card.append(opt('🎲', 'من كل أكلاتنا', 'العجلة بتختار من أكلاتكم', () => A.randomPick(t, surprise), 'sAll'),
    opt('👨‍👩‍👧', 'عجلة العيلة', 'كل واحد بيحط أكلة، وبعدين بتلفّ', () => window.Extras && Extras.openWheel(t), 'sFam'));
  const tg = el('label', 'stoggle'), cb = el('input'); cb.type = 'checkbox'; cb.checked = surprise; cb.id = 'sSurprise';
  cb.onchange = () => { surprise = cb.checked; try { localStorage.setItem('aklatna-surprise', surprise ? '1' : ''); } catch (e) {} };
  tg.append(el('span', null, 'خليها مفاجأة إلي كمان'), cb, el('i'));
  sh.card.append(tg, el('p', 'snote', 'لو شغّالة: ما بتشوفي شو طلع لحد ما تكشفيها مع العيلة.'));
  sh.open();
}
const NOCOOK = [['😴', 'راحة'], ['👥', 'ضيوف'], ['🍕', 'أكل برّا'], ['🏠', 'معزومين'], ['🛍️', 'حدا جايب أكل']];
function openNoCook(t) {
  const sh = sheet('sNoSh', 'ما في طبخ اليوم؟'), g = el('div', 'schips');
  NOCOOK.forEach(([e, n]) => g.append(btn('schip', [e + ' ', n], () => { sh.close(); if (window.Extras) Extras.closeKitchen(t, e + ' ' + n); })));
  sh.card.append(el('p', 'snote', 'شو السبب؟ ضغطة وحدة وبيوصل للبيت.'), g, btn('slink', 'إلغاء', () => sh.close()));
  sh.open();
}

/* ================= الطلبية ================= */
const STAPLES = ['رز مصري', 'زيت زيتون', 'بصل', 'خبز', 'بندورة', 'سكر', 'حليب', 'بيض', 'خيار', 'لبن'];
let addT = null, added = [];
function quickAdd(name) {
  name = String(name || '').trim(); if (!name) return;
  const s = S(); s.shop = s.shop && s.shop.items ? s.shop : {items: [], note: ''};
  if (s.shop.items.some(i => !i.done && i.t === name)) { toast('موجود بالطلبية'); return; }
  s.shop.items.push({t: name, done: false, at: Date.now(), n: 1}); A.save();
  added.push(name);
  if (linked() && X().pushShop) {
    X().pushShop(null); clearTimeout(addT);
    addT = setTimeout(() => {
      const left = s.shop.items.filter(i => !i.done).length, nm = added.splice(0);
      if (nm.length) X().pushShop({roles: X().MEN, title: '🛒 طلبية من ' + X().myName(), body: nm.slice(0, 4).join('، ') + (nm.length > 4 ? '…' : ''), url: '#shop', tag: 'shop', persist: true, badge: left});
    }, 12000);
  }
  A.render();
}
function shop() {
  if (A.view() !== 'shop') return;
  if (A.eater()) return;
  const wife = $('shopWife'); if (!wife) return;
  const can = Perms.can('order');
  /* one place to add: a box on top */
  let bar = $('sAdd');
  if (!bar) {
    bar = el('form', 'scard sadd'); bar.id = 'sAdd';
    const inp = el('input'); inp.type = 'text'; inp.placeholder = 'زيد غرض…'; inp.id = 'sAddIn'; inp.maxLength = 40; inp.autocomplete = 'off'; inp.enterKeyHint = 'done';
    const go = btn('sadd-go', I('plus'), null, 'زيد'); go.type = 'submit';
    bar.append(inp, go);
    bar.onsubmit = ev => { ev.preventDefault(); quickAdd(inp.value); inp.value = ''; inp.focus(); };
    wife.prepend(bar);
  }
  bar.hidden = !can;
  const empty = $('shopEmpty'); if (empty) empty.textContent = 'ما في طلبية. زيد غرض فوق أو اختار من تحت.';
  /* the bought ones fold away */
  const ul = $('shopList');
  if (ul && !ul.dataset.folded) {
    const got = [...ul.querySelectorAll(':scope > li')].filter(li => { const cb = li.querySelector('input[type=checkbox]'); return cb && cb.checked; });
    if (got.length) {
      const d = el('details', 'sgot'); d.append(el('summary', null, 'اشتريناهم (' + got.length + ')'));
      const u2 = el('ul', 'shop'); got.forEach(li => u2.append(li)); d.append(u2);
      const tl = ul.querySelector('li.ticks'); (tl || null) ? ul.insertBefore(d, tl) : ul.append(d);
    }
    ul.dataset.folded = '1';
  }
  /* خلص من البيت؟ */
  let pan = $('sPan');
  if (!pan) { pan = el('div', 'span'); pan.id = 'sPan'; wife.append(pan); }
  pan.hidden = !can;
  const inList = new Set(((S().shop && S().shop.items) || []).filter(i => !i.done).map(i => i.t));
  const outs = Object.keys(S().pantry || {}).filter(n => !inList.has(n));
  const pick = outs.concat(STAPLES.filter(n => !inList.has(n) && !outs.includes(n))).slice(0, 4);
  const g = el('div', 'schips');
  const cats = window.Extras && Extras.items ? Extras.items() : [];
  pick.forEach(n => { const emo = window.Extras && Extras.itemEmo ? Extras.itemEmo(n) : ''; g.append(btn('schip', [(emo ? emo + ' ' : ''), n.replace(/ مصري$/, '')], () => { const c = cats.find(x => x.n === n); if (window.Extras) Extras.setStatus(n, 'out', c && c.c); else quickAdd(n); })); });
  g.append(btn('schip more', '+ غيرهم', () => window.Extras && Extras.openPantry()));
  pan.replaceChildren(el('h4', null, 'خلص من البيت؟'), g);
}
/* app.js rebuilds the list each time: let the fold run again */
const origShop = () => { const ul = $('shopList'); if (ul) delete ul.dataset.folded; };

/* ================= البيت ================= */
let hsub = '';
function hrow(ic, title, sub, fn, id) {
  const i = el('span', 'sico'); i.append(I(ic));
  const b = btn('hrow', [i, el('div', 'stx'), I('chevron-left', 'sch')], fn); b.children[1].append(el('b', null, title), el('small', null, sub)); if (id) b.id = id; return b;
}
function menuBox() { let m = $('houseMenu'); if (!m) { m = el('div', 'hmenu'); m.id = 'houseMenu'; $('house').prepend(m); } return m; }
function drawHouse() {
  const m = menuBox(), body = $('houseBody');
  if (hsub === 'adv') { m.hidden = true; body.hidden = false; return; }
  body.hidden = true; m.hidden = false; m.replaceChildren();
  if (hsub === 'fam') { famPage(m); return; }
  if (hsub === 'me') { mePage(m); return; }
  if (hsub === 'phone') { phonePage(m, false); return; }
  if (hsub === 'set') { setPage(m); return; }
  if (hsub === 'mem') { memPage(m); return; }
  const s = S(), nm = (s.link && s.link.name) || s.myName || '';
  if (!linked() && window.Cloud && Cloud.ready()) {
    const c = el('div', 'scard slinkcard');
    c.append(el('b', null, 'البيت لسا مش مربوط'), el('p', 'snote', 'اربطوا الجوالات عشان الطلبية والأكل يوصلوا لكل العيلة.'), btn('sbtn pri', 'اربط البيت', () => onboard('house')));
    m.append(c);
  }
  const me = btn('scard hme', [el('span', 'sav big', avatar(s.role)), el('div', 'stx'), el('span', 'hedit', 'تعديل')], () => { hsub = 'me'; A.showView('house'); });
  me.id = 'hMe'; me.children[1].append(el('b', null, nm || 'أنا'), el('small', null, [roleName(s.role), (X().houseLabel && s.link && X().houseLabel(s.link.house_id)) || ''].filter(Boolean).join(' · ')));
  const mem = (s.mem || []).filter(x => !x.me).map(x => x.name).filter(Boolean);
  const tile = (cls, e, t, sub, fn, id) => { const b = btn('htile ' + cls, [el('span', 'tem', e), el('b', null, t), el('small', null, sub)], fn); if (id) b.id = id; return b; };
  const g = el('div', 'htiles');
  if (linked()) g.append(tile('t-fam', '👨‍👩‍👧', 'العيلة', mem.length ? mem.slice(0, 2).join('، ') + ' · ادعي' : 'ادعي حدا', () => { hsub = 'fam'; A.showView('house'); }, 'hFam'));
  g.append(tile('t-houses', '🏠', 'بيوتي', (X().houseCount && X().houseCount() > 1) ? X().houseCount() + ' بيوت' : 'زيد بيت الأهل', () => { const c = $('hsChip'); if (c) c.click(); }, 'hHouses'));
  if (S().role !== 'son') g.append(tile('t-foods', '🍲', S().role === 'husband' ? 'ذوقي' : 'أكلاتنا', (S().foods || []).length + ' أكلة', () => A.showView('foods'), 'hFoods'));
  g.append(tile('t-days', '📅', 'شو طبخنا', 'آخر 30 يوم', () => A.showView('days'), 'hDays'));
  /* v70: recipes & chefs, timers & reminders, prices */
  if (window.More) {
    const nT = More.timers().filter(t => t.end > Date.now()).length;
    g.append(tile('t-recipes', '📖', 'الوصفات', 'شيفات وروابط', () => More.chefsPage(), 'hRecipes'),
      tile('t-timers', '⏱️', 'المؤقتات', nT ? nT + ' شغّال' : 'وتذكيرات البيت', () => More.timersPage(), 'hTimers'));
    if (S().role !== 'son' && S().role !== 'daughter') g.append(tile('t-prices', '🏷️', 'الأسعار', 'قديش طلبيتك؟', () => More.pricesPage(), 'hPrices'));
  }
  const set = btn('scard hrow2', [el('span', 'tem', '⚙️'), el('div', 'stx'), I('chevron-left', 'sch')], () => { hsub = 'set'; A.showView('house'); });
  set.id = 'hSet'; set.children[1].append(el('b', null, 'الإعدادات'), el('small', null, 'الإشعارات، المايك، الأصوات'));
  m.append(me, g, set);
}
/* the settings, simple: four switches and "if something's wrong" */
function setPage(m) {
  const row = (e, t, sub, on, fn, id) => {
    const l = el('label', 'scard tgc'), cb = el('input'); cb.type = 'checkbox'; cb.checked = !!on; cb.id = id; cb.onchange = () => fn(cb);
    const tx = el('div', 'stx'); tx.append(el('b', null, t), el('small', null, sub));
    l.append(el('span', 'tem', e), tx, cb, el('i', 'sw')); return l;
  };
  const box = el('div', 'tgs'); m.append(box);
  const tapOn = (() => { try { return localStorage.getItem('aklatna-tapsound') !== 'off'; } catch (e) { return true; } })();
  const cardOn = (() => { try { return localStorage.getItem('aklatna-vcard') !== 'off'; } catch (e) { return true; } })();
  const perm = k => async cb => { if (cb.checked) { await ask(k); setTimeout(draw, 900); setTimeout(draw, 3000); } else { cb.checked = true; toast('بتطفيها من إعدادات الجوال نفسه'); } };
  const draw = async () => {
    const p = await permState().catch(() => ({}));
    const L = [row('🔔', 'الإشعارات', 'لما حدا يطلب أو يختار', p.notif, perm('notif'), 'sNotif'), row('🎤', 'المايك', 'عشان المساعد', p.mic, perm('mic'), 'sMic')];
    if (p.native) L.push(row('🪟', 'فوق التطبيقات', 'المساعد من أي مكان', p.overlay, perm('overlay'), 'sOver'));
    L.push(row('🔊', 'الأصوات', 'ضغطات خفيفة ونغمة المايك', tapOn, cb => { try { localStorage.setItem('aklatna-tapsound', cb.checked ? 'on' : 'off'); } catch (e) {} }, 'sSound'));
    L.push(row('💬', 'كرت النتيجة', 'بعد ما تحكي: كرت صغير فوق 5 ثواني', cardOn, cb => { try { localStorage.setItem('aklatna-vcard', cb.checked ? 'on' : 'off'); } catch (e) {} if (window.NativeBase) try { NativeBase(); } catch (e) {} }, 'sCard'));
    box.replaceChildren(...L);
  };
  draw();
  if (window.Voice && Voice.NATIVE) { const ph = btn('scard hrow2', [el('span', 'tem', '📱'), el('div', 'stx'), I('chevron-left', 'sch')], () => { hsub = 'phone'; A.showView('house'); });
    ph.id = 'hPhone'; ph.children[1].append(el('b', null, 'جهّز جوالك'), el('small', null, 'الزر العايم، البطارية، الويدجت')); m.append(ph); }
  if (window.More) {
    const vv = More.voice(), vo = btn('scard hrow2', [el('span', 'tem', '🎙️'), el('div', 'stx'), I('chevron-left', 'sch')], () => More.voicePage());
    vo.id = 'hVoice'; vo.children[1].append(el('b', null, 'صوت زيتونة'), el('small', null, vv ? 'الصوت: ' + vv : 'الصوت العادي · اختار غيره')); m.append(vo);
    const ai = btn('scard hrow2', [el('span', 'tem', '🤖'), el('div', 'stx'), I('chevron-left', 'sch')], () => More.aiPage());
    ai.id = 'hAi'; ai.children[1].append(el('b', null, 'الذكاء'), el('small', null, 'مجاني · ومفتاح خاص للبيت إذا بدك')); m.append(ai);
  }
  if (linked() && window.Cloud) { const mm = btn('scard hrow2', [el('span', 'tem', '🧠'), el('div', 'stx'), I('chevron-left', 'sch')], () => { hsub = 'mem'; A.showView('house'); });
    mm.id = 'hMem'; mm.children[1].append(el('b', null, 'شو بيعرف عني'), el('small', null, 'اللي حفظه المساعد عنك وعن البيت · بتمسح اللي بدك')); m.append(mm); }
  const help = btn('scard hhelp', [el('span', 'tem', '🩺'), el('div', 'stx'), I('chevron-left', 'sch')], () => { hsub = 'adv'; A.showView('house'); if (T()) Together.renderHouse(); });
  help.id = 'hAdv'; help.children[1].append(el('b', null, 'إذا في مشكلة'), el('small', null, 'افحص الربط · زامن · النسخة ' + ((T() && Together.APP_VER) || '')));
  m.append(help);
  document.addEventListener('visibilitychange', function f() { if (!box.isConnected) { document.removeEventListener('visibilitychange', f); return; } if (document.visibilityState === 'visible') draw(); });
}
/* «شو بيعرف عني 🧠»: what the assistant remembers. «دايماً» stays, «اليوم» goes after a day; «البيت» = everyone in the house knows it */
function memPage(m) {
  const box = el('div', 'memlist'); m.append(el('p', 'memhint', 'المساعد بيحفظ اللي بتقله «تذكّر» وتصحيحاتك، ومعلومات اليوم بتنمسح لحالها بعد يوم. بتقله «انسى إنه…» أو بتمسح من هون.'), box);
  box.append(el('p', 'memhint', 'ثانية… 🧠'));
  const req = b => Cloud.req('POST', '/functions/v1/notify', b);
  const draw = r => {
    const items = (r && r.items) || [];
    if (!r || !r.ok) { box.replaceChildren(el('p', 'memhint', 'ما قدرت أجيب الذاكرة هلأ 📶')); return; }
    if (!items.length) { box.replaceChildren(el('p', 'memhint', 'لسا ما حفظ إشي. احكيله مثلاً: «تذكّر إنه أبوي ما بياكل حار» 🫒')); return; }
    box.replaceChildren(...items.map(it => {
      const c = el('div', 'scard memrow'), tx = el('div', 'stx');
      tx.append(el('b', null, it.fact), el('small', null, (it.keep ? 'دايماً' : 'لليوم') + ' · ' + (it.scope === 'house' ? 'البيت كله' : 'إلك') + (it.mine ? '' : ' · حفظها حدا من البيت')));
      const x = btn('memdel', '✕', async () => { x.disabled = true; try { const d = await req({mem: 'del', id: it.id}); if (d && d.deleted) { c.remove(); toast('انمسحت ✅'); } else { x.disabled = false; toast('ما انمسحت'); } } catch (e) { x.disabled = false; toast('بدّه نت 📶'); } });
      c.append(tx, x); return c;
    }));
  };
  req({mem: 'list'}).then(draw).catch(() => draw(null));
}
function stateBits(p) {
  const L = [['الإشعارات', p.notif], ['المايك', p.mic]]; if (p.native) L.push(['الظهور فوق التطبيقات', p.overlay]);
  const out = []; L.forEach(([n, ok], i) => { if (i) out.push(document.createTextNode(' · ')); out.push(el('span', ok ? 'okc' : 'noc', (ok ? '✓ ' : '✕ ') + n)); });
  return out;
}
function mePage(m) {
  const s = S(), c = el('div', 'scard sform');
  const inp = el('input'); inp.type = 'text'; inp.maxLength = 30; inp.value = (s.link && s.link.name) || s.myName || ''; inp.placeholder = 'اسمك'; inp.id = 'meName';
  c.append(el('label', null, 'اسمك'), inp, el('label', null, 'دورك بالبيت'), el('p', 'snote', roleName(s.role) + (linked() && !parent() ? ' · بيغيّره الكبار بالبيت' : '')));
  const save = btn('sbtn pri', 'احفظ', async () => {
    const v = inp.value.trim(); s.myName = v;
    if (s.link) { s.link.name = v; try { await Cloud.rpc('set_my_name', {p_house: s.link.house_id, p_name: v}); } catch (e) {} }
    A.save(); toast('تم الحفظ ✅'); hsub = ''; A.showView('house');
  });
  c.append(save);
  if (!linked()) c.append(btn('slink', 'غيّر دوري', () => onboard('role')));
  const snd = el('label', 'stoggle'), cb = el('input'); cb.type = 'checkbox'; let on = true; try { on = localStorage.getItem('aklatna-tapsound') !== 'off'; } catch (e) {}
  cb.checked = on; cb.onchange = () => { try { localStorage.setItem('aklatna-tapsound', cb.checked ? 'on' : 'off'); } catch (e) {} };
  snd.append(el('span', null, 'صوت خفيف مع كل ضغطة'), cb, el('i'));
  const c2 = el('div', 'scard'); c2.append(snd);
  m.append(c, c2);
}

/* ---------- العيلة والصلاحيات ---------- */
function inviteLink() {
  const s = S(); if (!s.link) return '';
  const hn = (X().houseLabel && X().houseLabel(s.link.house_id)) || '', by = (s.link && s.link.name) || '';
  return SITE + '?j=' + encodeURIComponent(s.link.code || '') + (hn ? '&hn=' + encodeURIComponent(hn) : '') + (by ? '&by=' + encodeURIComponent(by) : '');
}
async function sendInvite() {
  const link = inviteLink(); if (!link) return;
  const hn = (X().houseLabel && X().houseLabel(S().link.house_id)) || 'بيتنا';
  const text = 'تعال انضم لـ' + hn + ' على زيتونة 🫒\nمن هون بنختار الأكل وبنبعت الطلبيات:\n' + link;
  if (window.NativeShareText) { try { await NativeShareText(text); return; } catch (e) {} }
  if (navigator.share) { try { await navigator.share({text}); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  location.href = 'https://wa.me/?text=' + encodeURIComponent(text);
}
function famPage(m) {
  const s = S(), list = el('div', 'scard hgroup'); list.append(el('p', 'snote', 'عم نجيب العيلة…'));
  const inv = btn('sbtn pri', [I('brand-whatsapp'), 'ادعي حدا على الواتساب'], sendInvite); inv.id = 'sInvite';
  inv.hidden = !Perms.can('invite');
  const code = el('p', 'snote center', s.link && s.link.code ? 'أو اعطيهم كود البيت: ' + s.link.code : '');
  m.append(list, inv, code);
  const draw = ms => {
    list.replaceChildren();
    const seen = new Set();
    (ms || []).filter(x => { const k = x.uid || (x.role + '|' + x.name); if (seen.has(k)) return false; seen.add(k); return true; }).forEach(x => {
      const p = permsOf(x), nOn = Object.values(p).filter(Boolean).length;
      const r = btn('hrow fam', [el('span', 'sav', avatar(x.role)), el('div', 'stx'), parent() && !x.me && x.uid ? I('chevron-left', 'sch') : el('i')], parent() && !x.me && x.uid ? () => editMember(x) : null);
      r.children[1].append(el('b', null, (x.name || 'بدون اسم') + (x.me ? ' (إنت)' : '')), el('small', null, (x.perms && x.perms.both ? 'بطبخ وبتسوّق' : ROLE_N[x.role] || '') + ' · ' + nOn + ' من ' + PERMS.length + ' صلاحيات'));
      list.append(r);
    });
    if (!list.children.length) list.append(el('p', 'snote', 'لسا ما في حدا غيرك. ادعيهم من تحت 👇'));
  };
  draw(s.mem);
  if (window.Cloud && linked() && Date.now() - (famPage.t || 0) > 20000) famPage.t = Date.now(), Cloud.info(s.link.house_id).then(i => { if (!i) return; s.mem = i.members || []; A.save(); if (hsub === 'fam') draw(s.mem); }).catch(() => {});
}
function editMember(x) {
  const sh = sheet('sPermSh', (x.name || 'بدون اسم')), p = permsOf(x), roles = [['wife', 'بطبخ'], ['husband', 'بتسوّق'], ['both', 'الاتنين'], ['son', 'باكل بس'], ['daughter', 'بنت']];
  let role = x.perms && x.perms.both ? 'both' : x.role;
  const rg = el('div', 'schips');
  roles.forEach(([k, n]) => { const b = btn('schip' + (k === role ? ' on' : ''), n, () => { role = k; [...rg.children].forEach(c => c.classList.toggle('on', c === b)); }); rg.append(b); });
  sh.card.append(el('label', null, 'دوره'), rg);
  /* v77: علامات (بيطبخ / بيتسوّق) + مدير + المصاري */
  const tags = new Set(x.tags || []), tg2 = el('div', 'schips');
  [['cook', '🥘 بيطبخ'], ['shop', '🛒 بيتسوّق']].forEach(([k, n]) => { const b = btn('schip' + (tags.has(k) ? ' on' : ''), n, () => { tags.has(k) ? tags.delete(k) : tags.add(k); b.classList.toggle('on', tags.has(k)); }); tg2.append(b); });
  let money = x.admin ? 'all' : (x.money || 'own'); const mg = el('div', 'schips');
  [['all', 'كل الدفتر'], ['own', 'مصاريفه بس'], ['none', 'ولا إشي']].forEach(([k, n]) => { const b = btn('schip' + (k === money ? ' on' : ''), n, () => { money = k; [...mg.children].forEach(c => c.classList.toggle('on', c === b)); }); mg.append(b); });
  const adm = el('label', 'stoggle'), acb = el('input'); acb.type = 'checkbox'; acb.checked = !!x.admin; adm.append(el('span', null, '👑 مدير البيت (بيغيّر الأدوار والصلاحيات)'), acb, el('i'));
  if ('admin' in x) sh.card.append(el('label', null, 'شغله'), tg2, el('label', null, 'المصاري'), mg, adm);
  sh.card.append(el('label', null, 'شو بيقدر يعمل'));
  const box = el('div', 'sperms');
  PERMS.filter(([k]) => !('admin' in x) || !/^wallet_/.test(k)).forEach(([k, n]) => { const tg = el('label', 'stoggle'), cb = el('input'); cb.type = 'checkbox'; cb.checked = p[k]; cb.dataset.k = k; tg.append(el('span', null, n), cb, el('i')); box.append(tg); });
  sh.card.append(box);
  const save = btn('sbtn pri', 'احفظ', async () => {
    const np = {}; box.querySelectorAll('input').forEach(cb => { np[cb.dataset.k] = cb.checked; });
    if (role === 'both') np.both = true;
    const rr = role === 'both' ? 'wife' : role;
    try {
      if ('admin' in x) {
        /* the money choice decides the wallet: drop old per-person wallet switches so they don't fight it */
        delete np.wallet_view; delete np.wallet_add;
        await Cloud.rpc('set_member', {p_house: S().link.house_id, p_user: x.uid, p_perms: np, p_role: rr !== x.role ? rr : null, p_remove: false, p_tags: [...tags], p_admin: acb.checked, p_money: acb.checked ? 'all' : money});
        x.tags = [...tags]; x.admin = acb.checked; x.money = acb.checked ? 'all' : money;
      } else await Cloud.rpc('set_member', {p_house: S().link.house_id, p_user: x.uid, p_perms: np, p_role: rr !== x.role ? rr : null, p_remove: false});
      x.perms = np; x.role = rr; A.save(); sh.close(); toast('تم الحفظ ✅'); drawHouse();
    } catch (e) { toast(/function|does not exist|schema/i.test(String(e && e.message)) ? 'لازم يتشغّل ملف SQL v47 بـ Supabase أول' : 'ما قدرت أحفظ، جرّب كمان شوي'); }
  });
  const rm = btn('slink danger', 'طلّعه من البيت', async () => {
    if (!rm.dataset.sure) { rm.dataset.sure = '1'; rm.textContent = 'متأكد؟ اضغط كمان مرة'; return; }
    try { await Cloud.rpc('set_member', {p_house: S().link.house_id, p_user: x.uid, p_perms: null, p_role: null, p_remove: true}); S().mem = (S().mem || []).filter(m => m.uid !== x.uid); A.save(); sh.close(); toast('طلع من البيت'); drawHouse(); }
    catch (e) { toast('ما زبط'); }
  });
  sh.card.append(save, rm); sh.open();
}

/* ---------- جهّز جوالك ---------- */
const NAK = () => window.Voice && Voice.NP ? Voice.NP('Aklatna') : null;
async function permState() {
  const out = {native: !!(window.Voice && Voice.NATIVE), notif: false, mic: false, overlay: false};
  const P = NAK();
  if (P && P.permState) { try { const r = await P.permState(); return Object.assign(out, {notif: !!r.notif, mic: !!r.mic, overlay: !!r.overlay, float: !!r.float, battery: r.battery !== false, pin: !!r.pin, w_mic: !!r.w_mic, w_shop: !!r.w_shop, v2: 'battery' in r}); } catch (e) {} }
  out.notif = 'Notification' in window && Notification.permission === 'granted';
  try { const q = await navigator.permissions.query({name: 'microphone'}); out.mic = q.state === 'granted'; } catch (e) {}
  if (P && P.floatState) { try { out.overlay = !!(await P.floatState()).allowed; } catch (e) {} }
  return out;
}
async function ask(k) {
  const P = NAK();
  if (k === 'float') { if (P && P.setFloat) try { await P.setFloat({on: true}); } catch (e) {} return; }
  if (P && P.askPerm) { try { await P.askPerm({kind: k}); } catch (e) {} if (k === 'notif') try { await X().askPush(false); } catch (e) {} return; }
  if (k === 'notif') { try { await X().askPush(true); } catch (e) {} return; }
  if (k === 'mic') { try { const st = await navigator.mediaDevices.getUserMedia({audio: true}); st.getTracks().forEach(t => t.stop()); } catch (e) { toast('المايك مش مسموح. فعّله من إعدادات المتصفح'); } return; }
  if (k === 'overlay' && P && P.setFloat) { try { await P.setFloat({on: true}); } catch (e) {} }
}
function phonePage(m, first, done) {
  const c = el('div', 'phone');
  c.append(el('h1', first ? 'otitle' : 'sq', 'جهّز جوالك 📱'), el('p', 'snote', 'كبسة على كل وحدة وبتخلص. بتقدر تغيّرها بعدين من البيت ← الإعدادات.'));
  const rows = el('div', 'oprms'); c.append(rows);
  const items = [['notif', '🔔', 'الإشعارات', 'يوصلك لما حدا يطلب أو يختار الأكل'], ['mic', '🎤', 'المايك', 'عشان تحكي مع المساعد بدل ما تكتب']];
  const draw = async () => {
    const p = await permState();
    /* on the Android app: the screen permission, the floating list, the battery, the widgets (the last three need the new app) */
    const L = items.concat(p.native ? [['overlay', '🪟', 'الظهور فوق التطبيقات', 'المساعد وكرت النتيجة بيطلعوا وإنت بأي تطبيق']] : [])
      .concat(p.native && p.v2 ? [['float', '🛒', 'الزر العايم', 'الطلبية على طرف الشاشة وإنت بالسوق', 'شغّل'], ['battery', '🔋', 'البطارية', 'عشان الإشعارات والزر العايم ما يوقفوا بالخلفية']] : []);
    const again = () => { setTimeout(draw, 900); setTimeout(draw, 3000); };
    const out = L.map(([k, e, n, sub, label]) => {
      const r = el('div', 'prow p-' + k + (p[k] ? ' ok' : '')), tx = el('div', 'stx'); tx.append(el('b', null, n), el('small', null, sub));
      r.append(el('span', 'soe', e), tx, p[k] ? el('span', 'pok', '✓ تمام') : btn('sbtn mini', label || 'اسمح', async () => { await ask(k); again(); }));
      r.dataset.k = k; return r;
    });
    if (p.native && p.v2 && p.pin) {
      const r = el('div', 'prow p-widget' + (p.w_mic && p.w_shop ? ' ok' : '')), tx = el('div', 'stx'); tx.append(el('b', null, 'ويدجت عالشاشة'), el('small', null, 'المايك أو الطلبية عالشاشة الرئيسية بكبسة'));
      const bs = el('div', 'pwbtns');
      bs.append(p.w_mic ? el('span', 'pok', '✓ 🎤') : btn('sbtn mini', '🎤 المايك', async () => { await ask('w_mic'); again(); }),
        p.w_shop ? el('span', 'pok', '✓ 🛒') : btn('sbtn mini', '🛒 الطلبية', async () => { await ask('w_shop'); again(); }));
      r.append(el('span', 'soe', '🧩'), tx, bs); r.dataset.k = 'widget'; out.push(r);
    }
    rows.replaceChildren(...out);
  };
  draw();
  document.addEventListener('visibilitychange', function f() { if (!c.isConnected) { document.removeEventListener('visibilitychange', f); return; } if (document.visibilityState === 'visible') draw(); });
  if (first) c.append(el('div', 'ogrow'), btn('sbtn pri big', 'كمّل ←', done), btn('slink', 'بعدين', done));
  m.append(c);
}

/* ================= شو طبخنا ================= */
function drawDays() {
  const sec = $('days'); if (!sec) return;
  let box = $('sDays'); if (!box) { box = el('div', 'sdays'); box.id = 'sDays'; sec.prepend(box); }
  const tk = A.keyOf(A.today()), keys = Object.keys(S().plan).filter(k => k <= tk).sort().reverse();
  let cooked = 0, rest = 0; const cnt = {}, list = [];
  keys.forEach(k => A.TYPE_KEYS.forEach(t => {
    const e = S().plan[k][t]; if (!e || secret(e)) return;
    if (e.how === 'closed' || e.how === 'invite' || e.how === 'treat') rest++; else { cooked++; cnt[e.food] = (cnt[e.food] || 0) + 1; }
    if (list.length < 30) list.push([k, t, e]);
  }));
  const fav = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0], liked = Object.keys(S().ratings || {}).find(n => S().ratings[n] === 3);
  const st = el('div', 'scard sstats');
  [[String(cooked), 'طبخة'], [String(rest), 'راحة'], [liked ? '😍' : fav ? '⭐' : '—', liked || fav || 'لسا']].forEach(([b, s]) => { const d = el('div'); d.append(el('b', null, b), el('small', null, s)); st.append(d); });
  const ls = el('div', 'scard hgroup');
  if (!list.length) ls.append(el('p', 'snote', 'لسا فاضي. أول ما تختاروا أكلة بتظهر هون.'));
  list.forEach(([k, t, e], i) => {
    const r = el('div', 'drow'), tx = el('div', 'stx');
    const nm = e.how === 'closed' ? 'راحة — ' + ((e.meta && e.meta.reason) || '').replace(/^\S+\s/, '') : e.how === 'invite' ? 'معزومين عند ' + ((e.meta && e.meta.host) || 'الأهل') : e.food;
    const d = new Date(k + 'T12:00:00');
    tx.append(el('b', null, nm), el('small', null, (k === tk ? 'اليوم' : WD[d.getDay()]) + ' · ' + A.TYPES[t].n));
    r.append(el('span', 'dnum', String(list.length - i)), tx); ls.append(r);
  });
  box.replaceChildren(st, ls);
}

/* ================= أول مرة: ترحيب، مين إنت، البيت ================= */
let ob = null;
let INV = null;
try { const q = new URLSearchParams(location.search), j = q.get('j');
  /* an invite link opened in Chrome on Android: hand it to the app if it's installed (falls back to this page with &web=1) */
  const native = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());
  if (j && !native && /Android/i.test(navigator.userAgent) && !q.get('web')) {
    const back = location.origin + location.pathname + location.search + '&web=1' + (location.hash || '');
    location.replace('intent://join?' + location.search.slice(1) + '#Intent;scheme=aklatna;package=com.aklatna.app;S.browser_fallback_url=' + encodeURIComponent(back) + ';end');
  }
  if (j) { INV = {code: j.replace(/\D/g, ''), hn: q.get('hn') || '', by: q.get('by') || ''}; history.replaceState(null, '', location.pathname + (location.hash || '#home')); } } catch (e) {}
let INV_KEEP = INV;   /* v77: نسخة للواجهة الجديدة لو الترحيب القديم سبقها */
function onboard(start) {
  if (ob && $('sOnb') && !$('sOnb').hidden) return;   /* already open */
  ob = {step: start === 'house' ? 'house' : start === 'role' ? 'role' : 'hello', role: S().role || '', both: !!S().both, name: (S().link && S().link.name) || S().myName || '',
    join: INV};
  INV = null;
  if (start === 'house' && !ob.role) ob.step = 'role';
  let w = $('sOnb'); if (!w) { w = el('div', 'sonb'); w.id = 'sOnb'; document.body.append(w); }
  w.hidden = false; document.body.style.overflow = 'hidden';
  const rs = $('roleSheet'); if (rs) rs.hidden = true;
  drawOb();
}
/* v77 «سجّل دخول بـ Google»: before anything else. An account that already has houses comes straight back to them */
let obG = false;
async function obGoogle(next) {
  if (obG || !(window.Cloud && Cloud.canGoogle && Cloud.canGoogle())) { next(); return; }
  try {
    const r = await Cloud.googleLogin(); obG = true;
    if (r.sess && r.sess.gname && ob && !ob.name) ob.name = String(r.sess.gname).split(' ')[0];
    if (r.houses && r.houses.length) { const me = Object.assign({}, r.houses[0], {back: true}); setRole(me.role, false, me.name || (ob && ob.name) || ''); obFinish(me); return; }
    next();
  } catch (e) {
    const c = e && e.code;
    toast(c === 'cancel' ? 'لازم تختار حساب Google عشان نكمّل' : c === 'none' ? 'ما في حساب Google على الجوال: ضيفه من الإعدادات' : navigator.onLine === false ? 'ما في نت. هالخطوة بدها نت.' : 'ما زبط تسجيل الدخول، جرّب كمان مرة');
  }
}
function obDone() {
  const w = $('sOnb'); if (w) w.hidden = true; document.body.style.overflow = '';
  ob = null; A.render(); A.showView('home');
}
function dots(i) { const d = el('div', 'odots'); [0, 1, 2, 3].forEach(k => d.append(el('i', k === i ? 'on' : ''))); return d; }
function drawOb() {
  const w = $('sOnb'); if (!w || !ob) return;
  const pane = el('div', 'opane ' + ob.step);
  if (ob.step === 'hello') {
    const pic = el('div', 'ohero'), f = A.findFood('مقلوبة'), src = f && A.imgOf ? A.imgOf(f) : null;
    if (src) { const i = el('img'); i.src = src; i.alt = ''; pic.append(i); }
    const brand = el('div', 'obrand'); brand.append(olv(), el('h1', 'ologo', 'زيتونة'));
    const card = el('div', 'ohcard'); card.append(el('div', 'opill', '🎡 العجلة اختارت: مقلوبة'), pic);
    pane.append(brand, el('p', 'oline', 'ولا مرة "شو نطبخ؟" بعد اليوم'), card);
    if (ob.join) pane.append(el('p', 'oinv', (ob.join.by ? ob.join.by + ' دعاك' : 'إجاك دعوة') + ' لـ' + (ob.join.hn || 'بيت على زيتونة')));
    if (OBP() && !ob.join) {   /* v75: the design's welcome (white, the olive says hello) */
      pane.className = 'opane z75 zhello'; pane.replaceChildren();
      const f = el('div', 'zface'); f.innerHTML = oliveFace('happy', 130);
      pane.append(f, el('div', 'zlogo', 'زيتونة'), el('p', 'zhi', 'أهلا! أنا زيتونة 🫒'), el('p', 'zhi2', 'يلا نتعرّف على بعض لمدة دقيقة'),
        el('p', 'znote', '🔒 من حكينا رح أتعرّف على صوتك وأزبّط الإعدادات على جوالك. صوتك بيضل على جوالك بس.'), el('div', 'ogrow'),
        btn('zbtn', '🎤 يلا نحكي', () => obGoogle(obTalk)), btn('zlnk', 'بدي أكتب بدل الحكي', () => obGoogle(() => { ob.step = 'role'; drawOb(); })));
      pane.querySelector('.zbtn').id = 'oStart';
    } else {
      pane.append(el('div', 'ogrow'), btn('sbtn pri big', 'يلا نبلّش 🍲', () => obGoogle(() => { ob.step = 'role'; drawOb(); })), el('p', 'osmall', 'أقل من دقيقة · ببلاش'));
      pane.lastElementChild.previousElementSibling.id = 'oStart';
    }
  } else if (ob.step === 'role') {
    pane.append(dots(0), el('h1', 'otitle', 'مين إنت بالبيت؟'));
    const g = el('div', 'oroles');
    const f = A.findFood('مجدّرة') || A.findFood('مقلوبة'), src = f && A.imgOf ? A.imgOf(f) : null;
    const card = (k, both, e, n, sub, id) => {
      const b = btn('orole r-' + id + (ob.role === k && !!ob.both === !!both ? ' on' : ''), [el('div', 'opic'), el('b', null, n), sub ? el('small', null, sub) : null], () => { ob.role = k; ob.both = both; drawOb(); });
      if (e === 'img' && src) { const i = el('img'); i.src = src; i.alt = ''; b.firstChild.append(i); } else b.firstChild.append(el('span', null, e));
      b.id = id; return b;
    };
    g.append(card('wife', false, src ? 'img' : '🥘', '🥘 بطبخ', 'بختار الأكل', 'oCook'), card('husband', false, '🛍️', '🛒 بتسوّق', 'بجيب الطلبيات', 'oShop'),
      card('wife', true, '🛍️🥘', 'الاتنين', 'بطبخ وبتسوّق', 'oBoth'), card('son', false, '😋', 'باكل بس 😄', '', 'oEat'));
    const nm = el('input'); nm.type = 'text'; nm.maxLength = 30; nm.placeholder = 'اسمك'; nm.value = ob.name; nm.id = 'oName'; nm.oninput = () => { ob.name = nm.value; };
    const err = el('p', 'oerr');
    pane.append(g, el('label', 'olbl', 'وشو اسمك؟'), nm, err, el('div', 'ogrow'), btn('sbtn acc big', 'كمّل ←', () => {
      if (!ob.role) { err.textContent = 'اختار مين إنت أول'; return; }
      if (!ob.name.trim()) { err.textContent = 'اكتب اسمك'; nm.focus(); return; }
      setRole(ob.role, ob.both, ob.name.trim());
      ob.step = window.Cloud && Cloud.ready() ? 'house' : 'phone'; drawOb();
    }));
    pane.lastElementChild.id = 'oNext';
  } else if (ob.step === 'house') {
    pane.append(dots(1));
    const err = el('p', 'oerr'), busy = b => pane.querySelectorAll('button,input').forEach(x => { x.disabled = b; });
    const finish = obFinish;
    const fail = e => { busy(false); const m = String(e && e.message || e); err.textContent = /wrong code/.test(m) ? 'الكود غلط أو البيت محذوف' : navigator.onLine === false ? 'ما في نت. هالخطوة بدها نت.' : 'ما زبط: ' + m; };
    if (ob.join && ob.join.code) {
      pane.append(el('h1', 'otitle', 'انضم للبيت'));
      const c = el('div', 'scard ojoin'); c.append(el('span', 'soe', '🏠'), el('div', 'stx')); c.lastChild.append(el('b', null, ob.join.hn || 'بيت على زيتونة'), el('small', null, (ob.join.by ? 'دعاك ' + ob.join.by + ' · ' : '') + 'كود ' + ob.join.code));
      pane.append(c, err, el('div', 'ogrow'), btn('sbtn pri big', 'ادخل على البيت ←', async () => {
        busy(true);
        try {
          if (linked() && X().addHouse) { const me = await X().addHouse('join', ob.join.code, S().role, ob.name); obDone(); if (T() && Together.switchTo) Together.switchTo(me.house_id, '#home'); return; }
          finish(await Cloud.joinHouse(ob.join.code, S().role, ob.name, true));
        } catch (e) { fail(e); }
      }), btn('slink', 'مش هلأ', () => { ob.join = null; drawOb(); }));
      pane.children[pane.children.length - 2].id = 'oJoin';
    } else {
      pane.append(el('h1', 'otitle', 'بيتكم'));
      const hn = el('input'); hn.type = 'text'; hn.maxLength = 30; hn.placeholder = 'مثلاً: بيت ' + (ob.name || 'أحمد'); hn.id = 'oHouse'; if (ob.houseName) hn.value = ob.houseName;
      const code = el('input'); code.type = 'text'; code.inputMode = 'numeric'; code.maxLength = 6; code.placeholder = 'الكود من ٦ أرقام'; code.id = 'oCode';
      const joinBox = el('div', 'ojoinbox'); joinBox.hidden = true;
      joinBox.append(code, btn('sbtn sec', 'انضم', async () => {
        const v = code.value.replace(/\D/g, ''); if (v.length !== 6) { err.textContent = 'الكود لازم يكون ٦ أرقام'; return; }
        busy(true); try { ob.join = {code: v, hn: '', by: ''}; finish(await Cloud.joinHouse(v, S().role, ob.name, true)); } catch (e) { ob.join = null; fail(e); }
      }));
      pane.append(el('label', 'olbl', 'شو اسم بيتكم؟'), hn, btn('sbtn pri big', 'اعمل البيت', async () => {
        busy(true); try { finish(await Cloud.createHouse(S().role, ob.name, hn.value.trim(), true)); } catch (e) { fail(e); }
      }), btn('sbtn sec ocodeb', '🔑 عندي كود من حدا بالبيت', () => { joinBox.hidden = !joinBox.hidden; if (!joinBox.hidden) code.focus(); }), joinBox, err, el('div', 'ogrow'),
      btn('slink', 'بعدين، بدي أجرّب لحالي', () => { ob.step = 'phone'; drawOb(); }));
      pane.children[4].id = 'oCreate';
    }
  } else if (ob.step === 'talk' || ob.step === 'confirm') {   /* v75: the talk as a chat, what's gathered so far on top, the card inside the chat */
    pane.className = 'opane z75 ztalk';
    if (ob.talkErr) {
      const f = el('div', 'zface'); f.innerHTML = oliveFace('confused', 110);
      pane.append(f, el('h1', 'otitle', ob.talkErr), el('div', 'ogrow'), btn('zbtn', '🎤 جرّب كمان مرة', obTalk), btn('zlnk', 'بدي أكتب بدل الحكي', () => { ob.step = 'role'; drawOb(); }));
    } else {
      const chips = el('div', 'zchips'); chips.id = 'zChips';
      const chat = el('div', 'zchat'); chat.id = 'zChat';
      const foot = el('div', 'zfoot'); foot.id = 'zFoot';
      pane.append(chips, chat, foot, btn('zlnk', 'وقّف · بدي أكتب بدل الحكي', () => { ob.step = 'role'; drawOb(); try { const P = OBP(); if (P) P.stopOnboard(); } catch (e) {} }));
      setTimeout(obPaint, 0);
    }
  } else if (ob.step === 'thanks') {   /* v75: the green «خلصنا» */
    pane.className = 'opane z75 zdone';
    const f = el('div', 'zface'); f.innerHTML = oliveFace('happy', 120); f.append(el('span', 'zwave', '👋'));
    const sum = el('div', 'zsum'), r = obEchoLine();
    sum.append(el('div', null, '🔊 جوالك: ' + r), el('div', null, '🎙️ بصمة صوتك: ' + (ob.vpOk ? 'محفوظة على جوالك ✓' : 'بتنحفظ من الحكي الجاي')),
      el('div', null, '🏠 ' + (ob.houses > 1 ? 'بيتين جاهزين ✓' : 'بيتك جاهز ✓')));
    pane.append(f, el('h1', 'zdt', 'خلصنا 🎉'), el('p', 'zdp', 'شكراً على وقتك، وإن شاء الله تنبسط معنا بزيتونة 🫒'), sum, el('div', 'ogrow'),
      btn('zbtn light', 'يلا نبلّش', () => { ob.step = 'phone'; drawOb(); }));
  } else if (ob.step === 'invite') {
    pane.append(dots(3), el('div', 'obig', '🎉'), el('h1', 'otitle', 'البيت جاهز'), el('p', 'snote', 'ابعت الرابط للعيلة على الواتساب، وكل واحد بيفتحه بيدخل عالبيت.'),
      el('div', 'ogrow'), btn('sbtn pri big', [I('brand-whatsapp'), 'ادعي العيلة'], async () => { await sendInvite(); }), btn('slink', 'بعدين', obDone));
    pane.lastElementChild.id = 'oInvLater';
  } else if (ob.step === 'phone') {
    pane.append(dots(2));
    phonePage(pane, true, () => { if (ob.made) { ob.step = 'invite'; drawOb(); } else obDone(); });
  }
  w.replaceChildren(pane);
}
function obFinish(me) { const s = S(); if (me && me.back) { toast('أهلين رجعة 👋 رجعناك على حسابك'); delete me.back; } s.link = me; if (X().firstProfile) X().firstProfile(me); A.save(); if (s.both && window.Cloud) setTimeout(async () => { try { await Cloud.rpc('set_member', {p_house: me.house_id, p_user: await Cloud.uid(), p_perms: {both: true}, p_role: null, p_remove: false}); } catch (e) {} }, 600); try { X().goLive(); X().loadInfo(); } catch (e) {} if (T()) Together.sync(true); ob.made = !ob.join;
  if (ob.foodsLater) { try { obAddFoods(ob.foodsLater); } catch (e) {} ob.foodsLater = null; }
  if (ob.after) { const f = ob.after; ob.after = null; setTimeout(f, 800); }
  ob.step = ob.thanks ? 'thanks' : 'phone'; ob.thanks = false; drawOb(); }

/* ================= v75 «يلا نتعرّف على بعض لمدة دقيقة»: the first setup by voice ================= */
const OBP = () => { try { const C = window.Capacitor; return C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.Aklatna && C.Plugins.Aklatna.startOnboard ? C.Plugins.Aklatna : null; } catch (e) { return null; } };
let obL = null;
function oliveFace(expr, size, tilt){
  size=size||40; tilt=tilt||0;
  const id='g'+Math.random().toString(36).slice(2,7);
  let eyes='', mouth='', extra='';
  const E=(x,y,rx,ry)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#1E2B14"/><circle cx="${x+0.35}" cy="${y-0.45}" r="${Math.min(rx,ry)*0.42}" fill="#fff" opacity=".9"/>`;
  switch(expr){
    case 'listen': eyes=E(9.4,11.2,1.25,1.55)+E(14.4,11.2,1.25,1.55); mouth='<path d="M10.6 15.1 Q11.9 15.9 13.2 15.1" stroke="#1E2B14" stroke-width=".8" fill="none" stroke-linecap="round"/>'; break;
    case 'blink': eyes='<path d="M8.3 11.3 Q9.4 12.1 10.5 11.3M13.3 11.3 Q14.4 12.1 15.5 11.3" stroke="#1E2B14" stroke-width=".85" fill="none" stroke-linecap="round"/>'; mouth='<path d="M10.6 15.1 Q11.9 15.9 13.2 15.1" stroke="#1E2B14" stroke-width=".8" fill="none" stroke-linecap="round"/>'; break;
    case 'think': eyes=E(10.2,10.4,1.15,1.45)+E(15.1,10.4,1.15,1.45); mouth='<path d="M10.8 15.3 L13 15" stroke="#1E2B14" stroke-width=".8" stroke-linecap="round"/>'; extra='<circle cx="19.6" cy="5.8" r=".7" fill="#F2D27A"/><circle cx="21" cy="4.2" r=".5" fill="#F2D27A" opacity=".7"/>'; break;
    case 'talk': eyes=E(9.4,11,1.2,1.5)+E(14.4,11,1.2,1.5); mouth='<ellipse cx="11.9" cy="15.4" rx="1.35" ry="1" fill="#1E2B14"/><ellipse cx="11.9" cy="15.75" rx=".8" ry=".42" fill="#C8564A"/>'; break;
    case 'happy': eyes='<path d="M8.3 11.6 Q9.4 10.2 10.5 11.6M13.3 11.6 Q14.4 10.2 15.5 11.6" stroke="#1E2B14" stroke-width=".9" fill="none" stroke-linecap="round"/>'; mouth='<path d="M10 14.6 Q11.9 17 13.8 14.6 Z" fill="#1E2B14"/><path d="M10.9 15.6 Q11.9 16.4 12.9 15.6" fill="#C8564A"/>'; extra='<ellipse cx="7.6" cy="13.6" rx="1" ry=".55" fill="#E58C76" opacity=".55"/><ellipse cx="16.3" cy="13.6" rx="1" ry=".55" fill="#E58C76" opacity=".55"/>'; break;
    case 'confused': eyes=E(9.4,11.2,1.1,1.2)+E(14.4,10.9,1.3,1.6); mouth='<path d="M10.4 15.4 Q11.2 14.8 11.9 15.4 Q12.6 16 13.4 15.3" stroke="#1E2B14" stroke-width=".8" fill="none" stroke-linecap="round"/>'; extra='<path d="M8.2 8.9 L10.4 9.5M13.4 9.1 L15.6 8.4" stroke="#1E2B14" stroke-width=".6" stroke-linecap="round"/>'; break;
    case 'sleep': eyes='<path d="M8.3 11.6 Q9.4 12.3 10.5 11.6M13.3 11.6 Q14.4 12.3 15.5 11.6" stroke="#1E2B14" stroke-width=".85" fill="none" stroke-linecap="round"/>'; mouth='<circle cx="11.9" cy="15.3" r=".55" fill="#1E2B14"/>'; extra='<text x="17.6" y="7.6" font-size="3.4" fill="#F2D27A" font-family="sans-serif" font-weight="700">z</text><text x="19.6" y="5.2" font-size="2.4" fill="#F2D27A" font-family="sans-serif" font-weight="700" opacity=".7">z</text>'; break;
    case 'laugh': eyes='<path d="M8.2 10.6 L10.3 11.4 L8.2 12.2M15.6 10.6 L13.5 11.4 L15.6 12.2" stroke="#1E2B14" stroke-width=".85" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'; mouth='<path d="M9.8 14.3 Q11.9 17.6 14 14.3 Z" fill="#1E2B14"/><path d="M10.8 15.7 Q11.9 16.8 13 15.7" fill="#C8564A"/>'; extra='<ellipse cx="7.5" cy="13.6" rx="1" ry=".55" fill="#E58C76" opacity=".55"/><ellipse cx="16.3" cy="13.6" rx="1" ry=".55" fill="#E58C76" opacity=".55"/>'; break;
    case 'hungry': eyes='<path d="M8.4 10.4 L10.6 11.6 M10.6 10.4 L8.4 11.6" stroke="#1E2B14" stroke-width="0" />'+E(9.4,11,1.35,1.55)+E(14.4,11,1.35,1.55)+'<circle cx="9.9" cy="10.4" r=".35" fill="#fff"/><circle cx="14.9" cy="10.4" r=".35" fill="#fff"/>'; mouth='<path d="M10.4 14.7 Q11.9 16.6 13.4 14.7" stroke="#1E2B14" stroke-width=".8" fill="none" stroke-linecap="round"/><path d="M13.1 15.3 Q13.5 17 13.1 17.6 Q12.6 17 13.1 15.3" fill="#8FC8E8"/>'; break;
  }
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" style="transform:rotate(${tilt}deg);overflow:visible">
  <defs><radialGradient id="${id}" cx="38%" cy="36%" r="70%"><stop offset="0" stop-color="#C6E08A"/><stop offset=".5" stop-color="#78A443"/><stop offset="1" stop-color="#3F6A22"/></radialGradient>
  <linearGradient id="${id}l" x1="0" x2="1"><stop offset="0" stop-color="#9AC65A"/><stop offset="1" stop-color="#4E7F2A"/></linearGradient></defs>
  <path d="M12 4C17.2 4 21 7.6 21 12.2C21 16.8 17.2 20.4 12 20.4C10.6 20.4 9.4 20.1 8.3 19.7L4 21.6L5.2 17.6C3.8 16.2 3 14.3 3 12.2C3 7.6 6.8 4 12 4Z" fill="url(#${id})"/>
  <path d="M14 4.2C15.2 2.2 17.6 1.2 20.6 1.6C19.6 4.2 17 5.4 14 4.2Z" fill="url(#${id}l)"/>
  <ellipse cx="8.6" cy="7.6" rx="2.2" ry="1.1" fill="#fff" opacity=".28" transform="rotate(-25 8.6 7.6)"/>
  ${eyes}${mouth}${extra}</svg>`;
}
function obListen() {
  const P = OBP(); if (!P || obL) return;
  obL = P.addListener('onb', e => {
    if (!ob || !e) return; const k = e.k, t = e.t || '', ch = ob.chat || (ob.chat = []), last = ch[ch.length - 1];
    if (k === 'heard' && t) { if (last && last.w === 'me' && !last.done) last.t = t; else { if (last) last.done = true; ch.push({w: 'me', t}); ob.meFrom = ob.meFrom || Date.now(); } ob.meAt = Date.now(); obPaint(); }
    else if (k === 'said') {
      if (t) { if (last && last.w === 'ai' && !last.done) last.t = t; else { if (last) last.done = true; if (last && last.w === 'me' && ob.meFrom) { ob.meSec += (ob.meAt - ob.meFrom) / 1000 + 1; ob.meFrom = 0; } ch.push({w: 'ai', t}); } ob.talkingAi = true; }
      else { if (last && last.w === 'ai') last.done = true; ob.talkingAi = false; ob.aiTurns = (ob.aiTurns || 0) + 1; }
      obPaint(); }
    else if (k === 'setup') { try { ob.setup = JSON.parse(t); } catch (x) { ob.setup = null; } if (ob.setup) { ob.step = 'confirm'; obPaint(); } }
    else if (k === 'end' || k === 'fail') { ob.talking = false; if (k === 'end') ob.echo = parseFloat(t);
      if (ob.step === 'thanks') { drawOb(); return; }
      if (ob.step !== 'talk' && ob.step !== 'confirm') return;
      if (!(ob.setup && ob.setup.name)) { ob.talkErr = k === 'fail' ? (/net/.test(t) ? 'النت وقف' : 'ما زبط الاتصال') : 'ما كمّلنا الحكي'; drawOb(); }
      else obPaint(); }
  });
}
function obEchoLine() { const e = ob.echo; return isNaN(e) || e == null ? 'بيتعلّم من أول كم مكالمة' : e < 0.03 ? 'صداه ضعيف · المقاطعة بالصوت ✓' : 'فيه صدى · بتقاطعها بكبسة على الزيتونة'; }
function obPaint() {
  if (!ob) return; const chips = $('zChips'), chat = $('zChat'), foot = $('zFoot'); if (!chips || !chat) return;
  const st = ob.setup, sec = Math.min(20, Math.round((ob.meSec || 0) + (ob.meFrom ? (Date.now() - ob.meFrom) / 1000 : 0)));
  const chip = (txt, bar) => { const c = el('span', 'zchip', txt); if (bar != null) { const b = el('div', 'zbar'), i = el('i'); i.style.width = bar + '%'; b.append(i); c.append(b); } return c; };
  chips.replaceChildren(chip('🔊 جوالك ' + ((ob.aiTurns || 0) >= 2 ? '✓' : '…')), chip('🎙️ صوتك ' + (sec >= 20 ? '✓' : sec ? toAr(sec) + 'ث' : '…'), sec * 5), chip('🏠 بيتك ' + (st ? '✓' : '…')));
  chat.replaceChildren(...(ob.chat || []).map(m => el('div', 'zbub ' + m.w, m.t)));
  if (!(ob.chat || []).length) chat.append(el('div', 'zbub ai', ob.said || 'ثانية… عم بوصل 🫒'));
  if (st) {
    const c = el('div', 'zcard'), line = (b, rest) => { const d = el('div'); if (b) d.append(el('b', null, b)); if (rest) d.append(document.createTextNode((b ? ' · ' : '') + rest)); c.append(d); };
    obHouses(st).forEach(h => line('🏠 ' + h.name, (OB_RN[h.role] ? OB_RN[h.role].replace(/^\S+\s/, '') : '❓ دورك مش واضح') + (h.members ? ' · ' + h.members : '')));
    const L = obList(st.lunch), D = obList(st.dinner);
    if (L.length) line('', '🍽️ غدا: ' + L.join('، ')); if (D.length) line('', '🌙 عشا: ' + D.join('، '));
    const err = el('p', 'oerr'), row = el('div', 'zrow');
    row.append(btn('zok', '✓ تمام', () => { try { const P = OBP(); if (P && ob.talking) P.stopOnboard(); } catch (e) {} obApply(c); }), btn('zedit', '✏️ عدّل', () => { try { const P = OBP(); if (P && ob.talking) P.stopOnboard(); } catch (e) {} obEdit(); }));
    c.append(row, err); chat.append(c);
  }
  chat.scrollTop = chat.scrollHeight;
  if (foot) { const f = el('div', 'zface sm'); f.innerHTML = oliveFace(st ? 'happy' : ob.talkingAi ? 'talk' : 'listen', 64);
    foot.replaceChildren(f, el('small', null, !ob.talking ? '' : ob.talkingAi ? 'عم تحكي… 🫒' : 'بتسمعك… 🎤')); }
}
const toAr = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
async function obTalk() {
  const P = OBP(); if (!P) { ob.step = 'role'; drawOb(); return; }
  obListen(); ob.step = 'talk'; ob.setup = null; ob.said = ''; ob.heard = ''; ob.talkErr = ''; ob.talking = true; ob.chat = []; ob.meSec = 0; ob.meFrom = 0; ob.aiTurns = 0; ob.talkingAi = false; drawOb();
  try { if (window.Cloud && Cloud.uid) await Cloud.uid(); } catch (e) {}
  for (let k = 0; k < 20 && ob && ob.step === 'talk'; k++) {
    let r = {}; try { r = await P.startOnboard(); } catch (e) { r = {ok: false, need: 'err'}; }
    if (r.ok) return;
    if (r.need === 'mic') { ob.said = 'اسمحلي بالمايك 🎤 عشان أسمعك'; obPaint(); await new Promise(z => setTimeout(z, 1500)); continue; }
    if (r.need === 'login') { try { if (window.Cloud && Cloud.uid) await Cloud.uid(); } catch (e) {} await new Promise(z => setTimeout(z, 1000)); continue; }
    ob.talking = false; ob.talkErr = r.need === 'net' ? 'ما في نت. هالخطوة بدها نت.' : 'ما زبط الاتصال'; drawOb(); return;
  }
  if (ob && ob.step === 'talk' && ob.talking) { ob.talking = false; ob.talkErr = 'ما وصلني إذن المايك'; drawOb(); }
}
const OB_ROLE = {cook: ['wife', false], shop: ['husband', false], both: ['wife', true], eat: ['son', false]};
const OB_RN = {cook: '🥘 بتطبخ', shop: '🛒 بتتسوّق', both: '🛍️🥘 بتطبخ وبتتسوّق', eat: '😋 بتاكل بس'};
/* v75: each house with its own role, exactly as said (the old one-role answer still reads) */
function obHouses(st) {
  const name = String(st.name || '').trim(), out = [];
  (Array.isArray(st.houses) ? st.houses : []).forEach(h => { if (h && String(h.name || '').trim()) out.push({name: String(h.name).trim().slice(0, 30), role: String(h.role || '').trim(), members: String(h.members || '').trim()}); });
  if (!out.length) { out.push({name: String(st.house || '').trim() || ('بيت ' + name), role: st.role || '', members: st.members || ''}); if (st.other_house) out.push({name: String(st.other_house).trim(), role: 'shop', members: ''}); }
  return out;
}
const obList = v => String(v || '').split(/[،,\n]|\sو(?=\S)/).map(x => x.trim()).filter(Boolean).slice(0, 12);
function obAddFoods(st) {
  const add = (list, type) => obList(list).forEach(n => { const c0 = (A.BY_NAME && A.BY_NAME[n]) || (A.findFood && A.findFood(n)); const name = c0 ? c0.name : n;
    if (!S().foods.some(f => f.name === name)) S().foods.push({name, type: c0 && c0.type ? c0.type : type}); });
  add(st.lunch, 'lunch'); add(st.dinner, 'dinner'); A.save();
}
async function obApply(pane) {
  const st = ob.setup || {}, hs = obHouses(st), name = String(st.name || '').trim().slice(0, 30);
  const err = pane.querySelector('.oerr');
  if (hs.some(h => !OB_ROLE[h.role])) { if (err) err.textContent = 'دورك ببيت مش واضح: اكبس «✏️ عدّل» واختاره'; return; }
  pane.querySelectorAll('button').forEach(x => { x.disabled = true; }); ob.talking = false;
  try {
    const [role, both] = OB_ROLE[hs[0].role];
    ob.name = name; setRole(role, both, name);
    const me = await Cloud.createHouse(S().role, name, hs[0].name, true);
    obAddFoods(st);
    const rest = hs.slice(1);
    ob.houses = hs.length; ob.vpOk = (ob.meSec || 0) >= 8;
    ob.after = () => rest.forEach(async h => {
      if (!X().addHouse) return; const [r2, b2] = OB_ROLE[h.role];
      try { const m2 = await X().addHouse('create', null, r2, name, h.name);
        if (b2 && m2 && m2.house_id) Cloud.rpc('set_member', {p_house: m2.house_id, p_user: await Cloud.uid(), p_perms: {both: true}, p_role: null, p_remove: false}).catch(() => {});
        toast('🏠 عملتلك كمان «' + h.name + '» · ' + OB_RN[h.role]); } catch (e) {}
    });
    ob.thanks = true; obFinish(me);
  } catch (e) { pane.querySelectorAll('button').forEach(x => { x.disabled = false; }); if (err) err.textContent = navigator.onLine === false ? 'ما في نت. هالخطوة بدها نت.' : 'ما زبط: ' + String(e && e.message || e); }
}
function obEdit() {
  const st = ob.setup || {}, h0 = obHouses(st)[0] || {}, rk = OB_ROLE[h0.role] ? h0.role : '';
  if (rk) { ob.role = OB_ROLE[rk][0]; ob.both = OB_ROLE[rk][1]; }
  if (st.name) ob.name = String(st.name).trim(); ob.houseName = h0.name || '';
  ob.foodsLater = st; ob.step = 'role'; drawOb();
}
function setRole(role, both, name) {
  const s = S(); s.role = role; s.both = !!both; s.myName = name; if (s.link) s.link.name = name;
  if (X().seedFoods) X().seedFoods();
  A.save(); A.render();
}

/* ================= بيوتي: switch houses, join one with a code, or make a new one (v70: in the new look) ================= */
function openHouses(addFirst) {
  const sh = sheet('sHousesSh', '🏠 بيوتي');
  const P = X().prof ? X().prof() : {map: {}, roles: {}}, ids = Object.keys(P.map || {}), cur = S().link && S().link.house_id;
  const R = X().ROLE || {};
  const list = el('div', 'shlist');
  ids.forEach(hid => {
    const on = hid === cur, r = R[(P.roles || {})[hid]] || R.wife || {e: '🏠', n: ''};
    const row = btn('shrow' + (on ? ' on' : ''), [el('span', 'soe', r.e), el('div', 'stx')], () => { if (on) { sh.close(); return; } sh.close(); if (T() && Together.switchTo) Together.switchTo(hid, '#home'); });
    row.children[1].append(el('b', null, (X().houseLabel && X().houseLabel(hid)) || 'بيتنا'), el('small', null, r.n + (on ? ' · مفتوح هلّق' : '')));
    if (on) row.append(el('span', 'shok', '✓'));
    list.append(row);
  });
  if (ids.length) sh.card.append(el('p', 'snote', 'كل بيت أكله وطلبيته إلُه. كبسة على البيت بتفتحه.'), list);
  const form = el('div', 'shadd'); form.hidden = !(addFirst || !ids.length);
  const open = btn('sbtn sec', '➕ زيد بيت', () => { form.hidden = false; open.hidden = true; setTimeout(() => nm.focus(), 50); });
  open.hidden = !form.hidden; open.id = 'shAddOpen';
  /* your role in that house */
  let role = linked() ? (['wife', 'husband'].includes(S().role) ? 'son' : 'wife') : S().role || 'wife';
  const chips = el('div', 'schips');
  const drawChips = () => { chips.replaceChildren(); ['wife', 'husband', 'son', 'daughter'].forEach(k => { const b = btn('schip' + (role === k ? ' on' : ''), (R[k] ? R[k].e + ' ' + R[k].n : k), () => { role = k; drawChips(); }); b.dataset.role = k; chips.append(b); }); };
  drawChips();
  const nm = el('input', 'sinput'); nm.type = 'text'; nm.maxLength = 30; nm.placeholder = 'اسمك بهالبيت'; nm.id = 'shName'; nm.value = (S().link && S().link.name) || S().myName || '';
  /* two ways in: a code from someone in that house, or a brand-new house */
  let mode = 'join';
  const seg = el('div', 'sseg'), jb = btn('on', '🔑 عندي كود', () => setMode('join')), cb = btn('', '🏠 بيت جديد', () => setMode('new'));
  jb.id = 'shModeJoin'; cb.id = 'shModeNew'; seg.append(jb, cb);
  const code = el('input', 'sinput'); code.type = 'text'; code.inputMode = 'numeric'; code.maxLength = 6; code.placeholder = 'الكود من ٦ أرقام'; code.id = 'shCode';
  const hn = el('input', 'sinput'); hn.type = 'text'; hn.maxLength = 30; hn.placeholder = 'اسم البيت (مثلاً: بيت أهلي)'; hn.id = 'shHName'; hn.hidden = true;
  const err = el('p', 'oerr'); err.id = 'shErr';
  const go = btn('sbtn pri big', 'ادخل على البيت', async () => {
    err.textContent = '';
    const name = nm.value.trim();
    if (!name) { err.textContent = 'اكتب اسمك'; nm.focus(); return; }
    if (!window.Cloud || !Cloud.ready()) { err.textContent = 'المزامنة مش جاهزة على هالجوال'; return; }
    if (navigator.onLine === false) { err.textContent = 'هالخطوة بدها نت 📶'; return; }
    let cd = '';
    if (mode === 'join') {
      cd = code.value.replace(/\D/g, '');
      if (cd.length !== 6) { err.textContent = 'الكود لازم يكون ٦ أرقام'; code.focus(); return; }
      if (ids.some(h => { const l = S().link; return l && l.house_id === h && l.code === cd; })) { err.textContent = 'هاد كود البيت اللي إنت فيه هلّق'; return; }
    } else if (!hn.value.trim()) { err.textContent = 'اكتب اسم للبيت الجديد'; hn.focus(); return; }
    go.disabled = true; go.textContent = 'ثانية…';
    try {
      let me;
      if (linked() && X().addHouse) me = await X().addHouse(mode === 'join' ? 'join' : 'create', cd, role, name, hn.value.trim());
      else {
        /* this phone isn't in any house yet: this becomes its house */
        me = mode === 'join' ? await Cloud.joinHouse(cd, role, name, true) : await Cloud.createHouse(role, name, hn.value.trim(), true);
        const st = S(); st.role = role; st.link = me; if (X().firstProfile) X().firstProfile(me); A.save();
        try { X().goLive(); X().loadInfo(); } catch (e) {}
      }
      sh.close();
      toast(mode === 'join' ? (me.back ? 'أهلين رجعة 👋 رجعناك على حسابك' : 'صرت من أهل ' + (me.hname || 'البيت') + ' ✓') : 'انعمل ' + (me.hname || 'البيت') + ' ✓ الكود ' + me.code);
      if (linked() && T() && Together.switchTo && me.house_id !== cur) Together.switchTo(me.house_id, '#home'); else { if (T()) Together.sync(true); A.render(); }
    } catch (e) {
      const m = String(e && e.message || e);
      err.textContent = /wrong code/.test(m) ? 'الكود غلط أو البيت محذوف' : navigator.onLine === false ? 'ما في نت. هالخطوة بدها نت.' : /anonymous|signups/i.test(m) ? 'لازم تفعيل الدخول بدون حساب بـ Supabase' : 'ما زبط: ' + m;
      go.disabled = false; go.textContent = mode === 'join' ? 'ادخل على البيت' : 'اعمل البيت';
    }
  });
  go.id = 'shGo';
  function setMode(m) {
    mode = m; jb.classList.toggle('on', m === 'join'); cb.classList.toggle('on', m === 'new');
    code.hidden = m !== 'join'; hn.hidden = m === 'join'; err.textContent = '';
    go.textContent = m === 'join' ? 'ادخل على البيت' : 'اعمل البيت';
  }
  form.append(el('label', 'olbl', 'دورك بهالبيت'), chips, el('label', 'olbl', 'اسمك'), nm, seg, code, hn, err, go);
  sh.card.append(open, form);
  sh.open();
}
window.SimpleHouses = {open: openHouses};
{ const hc = $('hsChip'); if (hc) hc.onclick = () => openHouses(false); }
{ const ha = $('hsAdd'); if (ha) ha.onclick = () => { const s0 = $('hsSheet'); if (s0) s0.hidden = true; openHouses(true); }; }

/* ================= start ================= */
/* the phone's back button (Android calls this): closes what's open on top, then goes back a page; 'exit' only on the home page */
window.aklatnaBack = () => {
  const vis = e => e && !e.hidden && getComputedStyle(e).display !== 'none' && e.getClientRects().length;
  const v = $('voiceUI'); if (vis(v)) { try { Voice.close(); } catch (e) { v.hidden = true; } return 'ok'; }
  const onb = $('sOnb');
  if (vis(onb) && ob) { const prev = {role: 'hello', house: 'role', talk: 'hello', confirm: 'hello'}[ob.step]; if (ob.step === 'talk' || ob.step === 'confirm') { try { const P = OBP(); if (P) P.stopOnboard(); } catch (e) {} } if (prev) { ob.step = prev; drawOb(); return 'ok'; } return ob.step === 'hello' ? 'exit' : 'ok'; }
  const dlg = [...document.querySelectorAll('dialog[open]')].pop(); if (dlg) { try { dlg.close(); } catch (e) { dlg.removeAttribute('open'); } return 'ok'; }
  const tops = [...document.querySelectorAll('.ssheet, .wsh, .fsheet, [aria-modal="true"]')].filter(vis);
  const top = tops.sort((x, y) => (+getComputedStyle(y).zIndex || 0) - (+getComputedStyle(x).zIndex || 0))[0];
  if (top) {
    const closer = top.querySelector('.sback2, .wback') || [...top.querySelectorAll('button')].find(b => /إغلاق|سكّر|رجوع|close/i.test(b.getAttribute('aria-label') || '') || /^\s*[✕×]\s*$/.test(b.textContent));
    if (closer) closer.click(); else top.hidden = true;
    if (!document.querySelector('.ssheet:not([hidden]), .wsh:not([hidden]), .fsheet:not([hidden])')) document.body.style.overflow = '';
    return 'ok';
  }
  if (A.view() === 'house' && hsub) { const b = $('sBack'); if (b) b.click(); else { hsub = ''; A.showView('house'); } return 'ok'; }
  if (A.view() !== 'home') { A.showView('home'); window.scrollTo(0, 0); return 'ok'; }
  return 'exit';
};
/* v77 الواجهة الجديدة لتسجيل الدخول (z77) بتستعمل هدول */
function obFinishLite(me) {
  const s = S(), back = !!(me && me.back); if (me) delete me.back;
  s.link = me; if (X().firstProfile) X().firstProfile(me); A.save();
  if (s.both && window.Cloud) setTimeout(async () => { try { await Cloud.rpc('set_member', {p_house: me.house_id, p_user: await Cloud.uid(), p_perms: {both: true}, p_role: null, p_remove: false}); } catch (e) {} }, 600);
  try { X().goLive(); X().loadInfo(); } catch (e) {} if (T()) Together.sync(true);
  return back;
}
window.Simple = {askPerm: k => ask(k), openSub: k => { hsub = k; A.showView('house'); if (T() && Together.renderHouse) Together.renderHouse(); }, editMember: x => editMember(x), parent: () => parent(), olv, OLV, head, home, shop: () => { origShop(); shop(); }, onboard, focus, openWheel, openNoCook, sendInvite, inviteLink, permState, drawHouse, PERMS, obApi: {finish: obFinishLite, setRole, takeInv: () => { const v = INV || INV_KEEP; INV = null; INV_KEEP = null; return v; }, peekInv: () => INV || INV_KEEP}};
if (window.Home) { Home.render = home; const f0 = Home.focus; Home.focus = t => { sel = t; if (f0) f0(t); }; }
/* someone opened an invite link */
if (INV) setTimeout(() => onboard(S().role ? 'house' : 'hello'), 50);
/* members (for names and permissions): fetch once in a while */
if (window.Cloud && linked() && (!S().mem || Date.now() - (S().infoAt || 0) > 36e5)) try { X().loadInfo(); } catch (e) {}
buildNav(); A.showView(A.view()); try { A.render(); } catch (e) {}
setTimeout(() => window.scrollTo(0, 0), 60);   /* #wallet / #house in the address would jump to that section */
})();
