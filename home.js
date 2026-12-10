/* أكلتنا v25 — الصفحة الرئيسية الجديدة: تبويبات الوجبات + بطاقة كبيرة + أزرار مربعة (للطباخة)، وبطاقة "مفاجأة" للي بياكل */
(function () {
'use strict';
const A = window.App, el = A.el, I = (n, c) => window.ICON(n, c);
const S = () => A.S, T = () => window.Together, X = () => (window.Together && Together.X) || {};
const day = () => A.keyOf(A.mealDate());
const entry = t => (S().plan[day()] || {})[t];
const secret = e => e && e.cooked === false && e.how === 'random';
const TYPE_ICON = {lunch: 'salad', dinner: 'bowl-chopsticks', sweet: 'cookie'};
const HOW = {random: 'عشوائي', hand: 'بإيدها', wheel: 'العجلة 🎡', treat: 'عزومة', invite: 'عزومة', closed: 'مسكّر'};
const EMO = {'dice-5': '🎲', 'hand-finger': '✋', 'chart-pie-2': '🎡', 'door-off': '🚫', refresh: '🔄', 'paper-bag': '🛒', bottle: '🫙', gift: '🎁', 'mail-heart': '💌'};
const ic = n => EMO[n] ? el('span', 'em', EMO[n]) : I(n);
let sel = null;           /* the meal tab the cook is looking at */
const focus = t => { sel = t; };

function nowType() {
  const h = new Date().getHours(), order = h < 15 ? ['lunch', 'dinner', 'sweet'] : ['dinner', 'sweet', 'lunch'];
  return order.find(t => !entry(t)) || order.find(t => secret(entry(t))) || order[0];
}
const linked = () => !!(S().link && S().link.house_id);
const otherName = () => (T() && Together.X.shopName && Together.X.shopName()) || 'العيلة';
function btn(cls, kids, fn, label) { const b = el('button', cls); b.type = 'button'; kids.forEach(k => b.append(typeof k === 'string' ? document.createTextNode(k) : k)); if (fn) b.onclick = fn; if (label) b.setAttribute('aria-label', label); return b; }
function dishPic(e) {
  const f = A.findFood(e.food), src = f && A.imgOf ? A.imgOf(f) : null;
  if (src) { const i = el('img'); i.src = src; i.alt = ''; return i; }
  const w = el('div', 'hemo'); w.append(A.visual(f)); return w;
}
function pot(lid) {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 170 118'); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = '<rect x="20" y="62" width="130" height="46" rx="12" fill="' + lid + '"/><rect x="6" y="70" width="20" height="10" rx="5" fill="' + lid + '"/><rect x="144" y="70" width="20" height="10" rx="5" fill="' + lid + '"/><path d="M14 64 Q85 4 156 64 Z" fill="#D8D0C3"/><rect x="74" y="18" width="22" height="12" rx="6" fill="#33261B"/><text x="85" y="58" font-size="30" font-weight="800" fill="#33261B" text-anchor="middle" font-family="Cairo,sans-serif">؟</text>';
  return s;
}
function hero(type, cls, pic, kick, title, sub, extra) {
  const c = el('article', 'meal hero ' + (cls || '')); c.dataset.t = type;
  const ring = el('div', 'hring'); ring.append(pic);
  const tx = el('div', 'htx');
  tx.append(el('div', 'hkick', kick), el('h3', 'mname dish', title));
  if (sub) tx.append(el('div', 'hsub', sub));
  if (extra) extra.forEach(x => tx.append(x));
  c.append(el('i', 'hblob'), ring, tx);
  return c;
}
function q(icon, title, sub, fn, cls, id) { const b = btn('q ' + (cls || ''), [ic(icon), el('b', null, title), el('small', null, sub)], fn); if (id) b.id = id; return b; }

/* ---------------- cook ---------------- */
function cook(box) {
  const now = nowType(); if (!sel) sel = now;
  const tabs = el('div', 'mtabs'); tabs.setAttribute('role', 'tablist');
  A.TYPE_KEYS.forEach(t => {
    const e = entry(t), b = btn('mtab' + (t === sel ? ' on' : ''), [], () => { sel = t; A.render(); });
    b.dataset.t = t; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', t === sel);
    if (e && !secret(e) && e.food && !['closed', 'invite', 'treat'].includes(e.how)) { const f = A.findFood(e.food), src = f && A.imgOf(f); if (src) { const i = el('img'); i.src = src; i.alt = ''; b.append(i); } }
    b.append(document.createTextNode(A.TYPES[t].n + (t === sel && t === now && !e ? ' · الآن' : '')));
    if (e && !secret(e)) b.append(I('check', 'ok'));
    tabs.append(b);
  });
  box.append(tabs);

  const type = sel, e = entry(type), has = S().foods.some(f => f.type === type), tn = A.TYPES[type].n;
  const acts = el('div', 'q4');
  if (!e) {
    const p = el('div', 'hdash'); p.append(I(TYPE_ICON[type]));
    box.append(hero(type, 'empty', p, tn + ' اليوم · لسّا ما اخترتي', 'شو بدك؟', has ? 'اختاري تحت' + (linked() ? '، و' + otherName() + ' بيوصله إشعار' : '') : 'زيدي أكلات ' + tn + ' من أكلاتنا أول'));
    acts.append(
      q('dice-5', 'عشوائي', 'وبينكشف لحاله', () => { if (!has) { A.showView('foods'); return; } A.randomPick ? A.randomPick(type) : A.openPick(type); }, 'main', 'hRand'),
      q('hand-finger', 'بإيدي', 'بتختاري لحالك', () => A.openChoose ? A.openChoose(type) : A.openPick(type), 'lu', 'hHand'),
      q('chart-pie-2', 'عجلة العيلة', 'كل واحد بيختار', () => window.Extras && Extras.openWheel(type), 'tat', 'hWheel'),
      q('door-off', 'المطبخ مسكّر', 'راحة، ضيوف…', () => window.Extras && Extras.openClosed(type), 'off', 'hClosed'));
  } else if (secret(e)) {
    const go = btn('go', [I('player-play'), 'اكشفيها'], () => A.cook(type));
    box.append(hero(type, 'dark', pot('#F6E1DC'), tn + ' اليوم · عشوائي', 'مفاجأة!', 'اخترتي، بس لسا ما شفتيها', [go]));
    acts.append(q('refresh', 'غيّريها', 'اختاري من جديد', () => A.openPick(type)));
  } else if (['closed', 'invite', 'treat'].includes(e.how)) {
    const m = e.meta || {}, icon = e.how === 'closed' ? 'door-off' : 'gift';
    const p = el('div', 'hdash solid'); p.append(I(icon));
    const title = e.how === 'closed' ? 'مسكّر' : e.how === 'invite' ? 'معزومين' : 'عزومة!';
    const sub = e.how === 'closed' ? (m.reason || 'ارتاحي 👑') : e.how === 'invite' ? 'عند ' + (m.host || 'الأهل') + (m.food ? ' · ' + m.food : '') : (m.from || otherName()) + ' جايب: ' + e.food;
    box.append(hero(type, e.how === 'closed' ? 'closed' : 'gold', p, tn + ' اليوم', title, sub));
    acts.append(q('refresh', 'غيّريها', 'رجّعي المطبخ', () => A.openPick(type)));
  } else {
    const extra = [];
    if (e.sides && e.sides.length) extra.push(el('div', 'hsides', 'ومعه: ' + e.sides.join(' و')));
    const sc = (S().ratings || {})[e.food], F = T() && Together.FACES;
    if (sc && F) extra.push(el('div', 'hsub', 'رأي ' + otherName() + ': ' + F[sc].e + ' ' + F[sc].n));
    const nudge = linked() ? btn('pill', [I('bell'), 'ذكّريه'], () => Together.nudge(type)) : btn('pill', [I('send'), 'ابعتيها'], () => A.sendMeals && A.sendMeals());
    extra.push(nudge);
    box.append(hero(type, '', dishPic(e), tn + ' اليوم · ' + (HOW[e.how] || ''), e.food, e.how === 'wheel' && e.meta && e.meta.winner ? '🎡 أكلة ' + e.meta.winner : '', extra));
    acts.append(q('refresh', 'غيّريها', 'اختاري من جديد', () => A.openPick(type)), q('paper-bag', 'المكوّنات', 'ناقص إشي؟ للطلبية', () => A.openShop()));
  }
  box.append(acts);

  const shop = (S().shop && S().shop.items) || [], left = shop.filter(i => !i.done).length;
  const pan = Object.values(S().pantry || {}), low = pan.filter(p => p.s === 'low').length, out = pan.filter(p => p.s === 'out').length;
  const tiles = el('div', 'tiles');
  tiles.append(
    btn('tile kraft', [ic('paper-bag'), el('div', null, '')], () => A.showView('shop')),
    btn('tile wood', [ic('bottle'), el('div', null, '')], () => window.Extras && Extras.openPantry()));
  tiles.children[0].lastChild.append(el('b', null, 'الطلبية'), el('small', null, left ? left + ' مع ' + otherName() : 'ما في طلبية'));
  tiles.children[1].lastChild.append(el('b', null, 'رفّ المطبخ'), el('small', null, out || low ? [out ? out + ' خلصوا' : '', low ? low + ' قرّبوا' : ''].filter(Boolean).join(' · ') : 'كله موجود'));
  box.append(tiles);
}

/* ---------------- the one who eats (husband / son) ---------------- */
function eaterHome(box) {
  const ts = A.TYPE_KEYS, isGift = e => !!(e && !e.hRevealed && !['closed', 'invite', 'treat'].includes(e.how)), gift = t => isGift(entry(t));
  const h = new Date().getHours(), order = h < 15 ? ['lunch', 'dinner', 'sweet'] : ['dinner', 'lunch', 'sweet'];
  const main = ts.find(gift) || order.find(t => entry(t)) || order[0];
  const by = e => (e && e.meta && e.meta.by) || (T() && Together.X.cookName && Together.X.cookName()) || 'البيت';
  ts.slice().sort((a, b) => (a === main ? -1 : b === main ? 1 : ts.indexOf(a) - ts.indexOf(b))).forEach(t => {
    const e = entry(t), tn = A.TYPES[t].n, big = t === main;
    if (big) {
      if (!e) { const p = el('div', 'hdash'); p.append(I(TYPE_ICON[t])); box.append(hero(t, 'empty', p, tn + ' اليوم', 'لسا…', linked() ? 'أول ما تختار بيوصلك إشعار 🔔' : 'اربط مع البيت من تاب البيت')); return; }
      if (isGift(e)) { const go = btn('go', [I('player-play'), 'اكشفها'], () => A.cook(t)); box.append(hero(t, 'dark gift', pot('#9C3D3A'), tn + ' اليوم · ' + by(e) + ' اختارت', 'مفاجأة!', 'جاهز تعرف؟', [go])); return; }
      if (['closed', 'invite', 'treat'].includes(e.how)) {
        const m = e.meta || {}, p = el('div', 'hdash solid'); p.append(I(e.how === 'closed' ? 'door-off' : 'gift'));
        const sub = e.how === 'closed' ? (m.reason || '') + ' · دبّر حالك 😄' : e.how === 'invite' ? 'عند ' + (m.host || 'الأهل') + (m.food ? ' · ' + m.food : '') : 'إجازة من المطبخ 👑';
        box.append(hero(t, e.how === 'closed' ? 'closed' : 'gold', p, tn + ' اليوم', e.how === 'closed' ? 'المطبخ مسكّر' : e.how === 'invite' ? 'معزومين' : e.food, sub)); return;
      }
      box.append(hero(t, '', dishPic(e), tn + ' اليوم · ' + (HOW[e.how] || ''), e.food, '', [faces(t, e)]));
      return;
    }
    const r = el('article', 'meal mini'); r.dataset.t = t;
    const pic = el('div', 'mpic');
    if (e && !isGift(e) && !['closed', 'invite', 'treat'].includes(e.how)) pic.append(dishPic(e)); else pic.append(I(e && e.how === 'closed' ? 'door-off' : e && isGift(e) ? 'gift' : TYPE_ICON[t]));
    const tx = el('div', 'mtx'); tx.append(el('small', null, tn));
    if (!e) tx.append(el('b', 'wait', 'لسّا ما تحدّد'));
    else if (isGift(e)) { tx.append(el('b', null, 'مفاجأة من ' + by(e))); }
    else if (e.how === 'closed') tx.append(el('b', null, 'المطبخ مسكّر'), el('span', null, (e.meta && e.meta.reason) || ''));
    else if (e.how === 'invite') tx.append(el('b', null, 'معزومين عند ' + ((e.meta && e.meta.host) || 'الأهل')));
    else if (e.how === 'treat') tx.append(el('b', null, e.food), el('span', null, 'عزومة'));
    else tx.append(el('b', 'dish', e.food));
    r.append(pic, tx);
    if (e && isGift(e)) r.append(btn('go sm', [I('player-play'), 'اكشف'], () => A.cook(t)));
    else if (e && !['closed', 'invite', 'treat'].includes(e.how)) r.append(faces(t, e));
    box.append(r);
  });
  /* the list waiting in THIS house only */
  const sh = (S().shop && S().shop.items) || [], left = sh.filter(i => !i.done).length;
  if (left) {
    const r = btn('shoprow', [I('paper-bag'), el('div', null, ''), el('span', 'pill dark', 'افتح')], () => A.showView('shop'));
    r.children[1].append(el('b', null, 'طلبية البيت'), el('small', null, left + (left === 1 ? ' غرض بستناك' : ' أغراض بستنوك')));
    box.append(r);
  }
}
function faces(t, e) {
  const F = T() && Together.FACES; const w = el('div', 'faces'); if (!F) return w;
  const sc = (S().ratings || {})[e.food];
  [3, 2, 1].forEach(k => { if (!F[k]) return; const b = btn('face' + (sc == k ? ' on' : ''), [F[k].e], () => Together.openReact(t, true), F[k].n); w.append(b); });
  return w;
}

function render(box) {
  if (A.eater()) eaterHome(box); else cook(box);
  return true;
}
function head() {
  const h = new Date().getHours(), hi = h < 12 ? 'صباح الخير' : 'مسا الخير', nm = (X().myName && X().myName()) || '';
  return {t: 'أكلتنا', s: hi + (nm ? ' يا ' + nm : '') + ' · ' + (A.eater() ? 'شو في أكل اليوم؟' : (h < 15 ? 'شو طابخين اليوم؟' : 'شو طابخين الليلة؟'))};
}

/* v26: a soft "tick" and a tiny buzz on every tap, so the app feels alive */
let actx = null;
function tick() {
  try {
    if (localStorage.getItem('aklatna-tapsound') === 'off') return;
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(1250, t); o.frequency.exponentialRampToValueAtTime(620, t + .05);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.09, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + .07);
    o.connect(g).connect(actx.destination); o.start(t); o.stop(t + .08);
  } catch (e) {}
  try { navigator.vibrate && navigator.vibrate(7); } catch (e) {}
}
document.addEventListener('pointerdown', e => {
  const t = e.target.closest && e.target.closest('button,a,label,summary,[role=tab],.chip,.tile,input[type=checkbox]');
  if (!t || t.disabled || t.closest('#stage')) return;
  tick();
}, {passive: true, capture: true});
window.Home = {render, head, focus, tick, nowType};
try { const m = document.getElementById('meals'), ib = document.getElementById('inbox'); if (m && ib) m.after(ib); A.render(); A.showView(A.view()); } catch (e) {}
})();
