/* زيتونة v77 — الواجهة الجديدة (من النموذج التفاعلي المعتمد).
   أربع تابات: أكلتنا · الطلبية · الدفتر · العيلة، الشريط «د» وزيتونة على اليمين بالعربي والإنجليزي.
   بتعرض بيانات التطبيق الحقيقية، والشغلات العميقة (النماذج، الوصفات، الإعدادات القديمة) بتفتح الشاشات الموجودة
   مع زر «رجوع» للواجهة الجديدة. «الشكل القديم» من الإعدادات بيطفّيها. */
(function () {
'use strict';
const A = () => window.App, S = () => window.App.S;
const LS = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('z77_' + k)); localStorage.setItem('z77_' + k, JSON.stringify(v)); } catch (e) { return null; } };
const U = {tab: null, mon: 0, lang: LS('lang') || 'ar', theme: LS('theme') || 'system', on: true, ocat: 'all'};
const AR = () => U.lang === 'ar';
const N = n => Number(n || 0).toLocaleString('en-US', {maximumFractionDigits: 1});   /* كل الأرقام إنجليزي */
const notr = v => `<span data-notr>${esc(v)}</span>`;
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'})[c]);
const $ = s => document.querySelector(s);

/* ---------- الترجمة: كل نصوص الواجهة الجديدة بمكان واحد ---------- */
const T = {
  food: ['أكلتنا', 'Meals'], order: ['الطلبية', 'Order'], ledger: ['الدفتر', 'Ledger'], mine: ['مصاريفي', 'My spending'], fam: ['العيلة', 'Family'], act: ['النشاط', 'Activity'],
  lunch: ['الغدا', 'Lunch'], dinner: ['العشا', 'Dinner'], sweet: ['الحلو', 'Dessert'], notYet: ['لسا ما اخترنا', 'Not picked yet'], pick: ['اختار', 'Pick'],
  wheel: ['عجلة البيت', 'House wheel'], closed: ['المطبخ مسكّر', 'Kitchen closed'], foods: ['أكلاتنا', 'Our dishes'], days: ['شو طبخنا', 'What we cooked'],
  today: ['اليوم', 'Today'], suggest: ['اقترحي', 'Suggest'], recipe: ['الوصفة', 'Recipe'], missing: ['ناقصها؟', 'Missing?'], recipes: ['الوصفات', 'Recipes'], hist: ['شو طبخنا', 'What we cooked'], outT: ['من برّا', 'Eat out'], breakfast: ['فطور', 'Breakfast'], todayQ: ['شو نطبخ اليوم؟', 'What shall we cook today?'],
  add: ['أضف', 'Add'], shopMode: ['أنا بالسوق', 'At the store'], ranout: ['خلص من البيت', 'Ran out'], prices: ['الأسعار', 'Prices'],
  items: ['أغراض', 'items'], bought: ['اشترينا', 'bought'], left: ['ضايل', 'left'], all: ['الكل', 'All'], empty: ['ما في إشي هون', 'Nothing here'],
  shared: ['مشتركة مع العيلة', 'Shared with family'], orderT: ['الطلبية', 'The order'], addQ: ['شو بدك تزيد؟', 'What to add?'], addPh: ['مثلاً: كيلو بندورة', 'e.g. 1 kg tomatoes'],
  spend: ['صرف', 'Spend'], deposit: ['إيداع', 'Deposit'], bill: ['فاتورة', 'Receipt'], reports: ['تقارير', 'Reports'], excel: ['Excel', 'Excel'],
  spent: ['صرفتوا', 'spent'], balance: ['الرصيد', 'Balance'], deposits: ['إيداعات', 'Deposits'], open: ['رصيد أول الشهر', 'Opening'], ops: ['العمليات', 'Entries'],
  mySpent: ['صرفت', 'spent'], myNote: ['بتشوف مصاريفك إنت بس · الرصيد والتقارير عند مدير البيت', 'You see only your own entries · balance & reports are with the admin'],
  members: ['أهل البيت', 'Household'], admin: ['مدير', 'Admin'], cook: ['بيطبخ', 'Cooks'], shop: ['بيتسوّق', 'Shops'], eats: ['بياكل بس', 'Just eats'],
  mAll: ['كل الدفتر', 'Whole ledger'], mOwn: ['مصاريفه بس', 'Own spending'], mNone: ['بدون دفتر', 'No ledger'], you: ['إنت', 'you'],
  invite: ['ادعي حدا', 'Invite'], houses: ['بيوتي', 'My homes'], roles: ['الأدوار والصلاحيات', 'Roles & permissions'],
  settings: ['الإعدادات', 'Settings'], lang: ['اللغة', 'Language'], theme: ['الشكل', 'Theme'], sys: ['حسب الجوال', 'System'], light: ['فاتح', 'Light'], dark: ['غامق', 'Dark'],
  oldUi: ['الشكل القديم', 'Classic look'], more: ['إعدادات أكتر', 'More settings'], back: ['رجوع', 'Back'], account: ['حسابي', 'My account'], google: ['حساب Google', 'Google account'],
  close: ['سكّر', 'Close'], save: ['سجّل', 'Save'], none: ['ولا إشي', 'Nothing'], hint: ['احكي أو اكتب لزيتونة', 'Talk or type to Zaytouna'],
};
const t = k => (T[k] || [k, k])[AR() ? 0 : 1];

/* ---------- أيقونات (Hugeicons) ---------- */
const ICON = window.Z77_ICONS || {};
const ic = (n, s = 22, c = 'currentColor') => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" style="color:${c};flex:none">${ICON[n] || ''}</svg>`;
const LOGO = (s = 42) => `<svg width="${s}" height="${s}" viewBox="18 8 72 80"><path d="M54 26 C74 26 84 40 84 54 C84 70 70 80 54 80 C49 80 45 79 41 77 L28 84 L32 71 C26 66 24 60 24 54 C24 38 36 26 54 26Z" fill="#3B5A20"/><ellipse cx="46" cy="44" rx="9" ry="5" fill="#fff" opacity=".2" transform="rotate(-25 46 44)"/><path d="M58 27 C60 16 72 10 82 12 C78 22 68 28 58 27Z" fill="#6F9A35"/><g stroke="#F3CE7A" stroke-width="3.4" stroke-linecap="round"><path d="M44 50v8M50 46v16M56 42v24M62 46v16M68 50v8"/></g></svg>`;
const ring = (p, sz = 116, r = 50, sw = 6, col = '#F4C95D') => { const c = 2 * Math.PI * r; return `<svg width="${sz}" height="${sz}" viewBox="0 0 ${sz} ${sz}"><circle cx="${sz / 2}" cy="${sz / 2}" r="${r}" stroke="rgba(255,255,255,.12)" stroke-width="${sw}" fill="none"/><circle cx="${sz / 2}" cy="${sz / 2}" r="${r}" stroke="${col}" stroke-width="${sw}" fill="none" stroke-linecap="round" stroke-dasharray="${Math.max(.01, Math.min(1, p || 0)) * c} 999" transform="rotate(-90 ${sz / 2} ${sz / 2})"/></svg>`; };
const act = (icn, lab, a, main, badge) => `<button class="act${main ? ' main' : ''}" data-a="${a}"><div class="sq">${ic(icn, 24, main ? '#22261C' : '#fff')}${badge ? `<i class="bd num">${badge}</i>` : ''}</div>${lab}</button>`;

/* ---------- مين أنا بهالبيت ---------- */
const me = () => U.as || (S().mem || []).find(m => m.me) || {};   /* v77 «شوف التطبيق كأنك فلان» (للمدير) */
const realAdmin = () => window.Perms && Perms.admin ? Perms.admin() : ['wife', 'husband'].includes(S().role);
const isAdmin = () => U.as ? !!U.as.admin : realAdmin();
const money = () => U.as ? (U.as.admin ? 'all' : (U.as.money || 'own')) : window.Perms && Perms.money ? Perms.money() : (isAdmin() ? 'all' : 'none');
const tagsOf = m => m.tags || (m.role === 'wife' ? ['cook'] : ['husband', 'son'].includes(m.role) ? ['shop'] : []);
function tabOrder() {
  const tg = tagsOf(me()), base = money() === 'all' ? ['ledger', 'order', 'food', 'fam']   /* مدير البيت أو ماسك المصاري: الدفتر أول (الطلبية بتجيه بالإشعارات والويدجت) */
     : tg.includes('cook') ? ['food', 'order', 'ledger', 'fam'] : tg.includes('shop') ? ['order', 'ledger', 'food', 'fam'] : ['food', 'order', 'ledger', 'fam'];
  return base.filter(k => k !== 'ledger' || money() !== 'none');
}
const houseName = () => { const l = S().link; return (l && (l.hname || l.name)) || (AR() ? 'بيتي' : 'My home'); };
const avTxt = () => { const n = (S().name || me().name || '').trim(); return n ? n.split(' ')[0].slice(0, 3) : '🙂'; };

/* ---------- الإطار ---------- */
function topBar(extra = '') {
  return (U.as ? `<button class="chip" data-a="asoff" style="display:block;margin:0 16px 8px;background:var(--cr);color:#22261C">👀 ${AR() ? 'بتشوف كأنك' : 'Viewing as'} ${esc(U.as.name || '')} · ${AR() ? 'رجوع' : 'back'}</button>` : '') + `<div class="top"><button class="av" data-a="me">${esc(avTxt())}</button><button class="pill" data-a="houses">${notr(houseName())} ${ic('arrow-down-01', 14, '#fff')}</button><div class="grow"></div>${extra}<button class="ibtn" data-a="settings">${ic('settings-01', 19, '#fff')}</button></div>`;
}
const DISH_EN = {}, DISH = {}; let DISHES = [];
fetch('z77/dishes.json').then(r => r.json()).then(L => { DISHES = L; L.forEach(d => { DISH_EN[d.ar] = d.en; DISH[d.id] = d; }); }).catch(() => {});
const dishName = n => AR() ? n : (DISH_EN[n] || n);


/* ================= عجلة الصينية (المرحلة 3) =================
   قبل اللف: صحن أزرق 50%. وقت اللف: بيصغر بالنص، 14 أكلة بالطول. الفايزة خضرا ثانية، وبعدين بتنزل عالصينية مع جانبياتها.
   «لفّي مرة ثانية» بترجّع الصحن، والطلعة من الشاشة بدون اعتماد بترجّعه. «اعتمدنا الأكلة» → صورتها خلفية. */
const W77 = {ph: 'idle', items: null, res: null, sides: null, angle: 0, meal: null, busy: false};
const dn = id => { const d = DISH[id]; return d ? (AR() ? d.ar : d.en) : id; };
const mealNow = () => W77.meal || (new Date().getHours() < 15 ? 'lunch' : 'dinner');   /* قبل 3 غدا، بعدها عشا — زي زيتونة */
function pickTray() {
  const s = S(), ok = mealNow() === 'dinner' ? ['dinner', 'lunch+dinner'] : ['lunch', 'lunch+dinner'];
  const recent = Object.keys(s.plan || {}).sort().reverse().slice(0, 4).flatMap(k => ['lunch', 'dinner'].map(tp => (s.plan[k][tp] || {}).food)).filter(Boolean);
  const off = LS('trayOff') || [];
  const pool = DISHES.filter(d => ok.includes(d.cat) && !off.includes(d.id) && !recent.includes(d.ar)).map(d => d.id);
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  return pool.slice(0, 14);
}
const canOK = () => isAdmin() || tagsOf(me()).includes('cook');
function wheelHTML() {
  const ph = W77.ph, isD = mealNow() === 'dinner';
  const mealBtn = `<button class="lnk2" data-a="traymeal">${isD ? t('dinner') : t('lunch')} ▾</button>`;
  if (ph === 'served') {
    const id = W77.res, sd = W77.sides || [];
    return `<div class="tray-st srv"><div class="tray"><img src="z77/a/tray.webp" alt=""></div><img class="sv mn" src="z77/w/${id}.webp" alt="">${sd.map((x, i) => `<img class="sv s${i + 1}" src="z77/w/${x}.webp" alt="">`).join('')}</div>
      <div class="tres2"><b class="fade">${isD ? t('dinner') : t('lunch')}: ${esc(dn(id))}</b><div class="mu2">${AR() ? 'معها ' : 'With '}${sd.map(x => esc(dn(x))).join(' · ')}</div></div>
      <div style="padding:0 18px"><div style="display:flex;gap:8px">${canOK() ? `<button class="okbtn" style="flex:1" data-a="trayok">${AR() ? 'اعتمدنا الأكلة' : 'Pick this dish'}</button>` : `<button class="okbtn" style="flex:1" data-a="traysug">${AR() ? 'اقترحها' : 'Suggest it'}</button>`}<button class="okbtn again" data-a="trayagain">${ic('loader-pinwheel', 18, '#fff')}${AR() ? 'لفّي مرة ثانية' : 'Spin again'}</button></div></div>`;
  }
  const items = W77.items || [], n = items.length || 14, A1 = 360 / n, wi = W77.res ? items.indexOf(W77.res) : -1;
  const grad = `conic-gradient(from ${-A1 / 2}deg,` + Array.from({length: n}, (_, i) => `${i === wi ? '#3F6A22' : (i % 2 ? '#E6D6AE' : '#F2E8CF')} ${i * A1}deg ${(i + 1) * A1}deg`).join(',') + ')';
  const lines = Array.from({length: n}, (_, i) => `<i class="tl" style="transform:rotate(${i * A1 + A1 / 2 - 90}deg)"></i>`).join('');
  const labs = items.map((id, i) => { const th = i * A1; return `<span class="rl${i === wi ? ' win' : ''}" style="transform:rotate(${th - 90}deg)"><em${th >= 180 ? ' class="fl"' : ''}>${esc(dn(id))}</em></span>`; }).join('');
  return `<div class="tray-st ${ph === 'idle' ? 'big' : ''}${ph === 'win' ? ' won' : ''}"><div class="tpin"></div><div class="tray"><img src="z77/a/tray.webp" alt=""></div>
     <button class="wheel" id="z77tray" data-a="trayspin" style="transform:rotate(${W77.angle}deg)"><div class="tin" style="background:${grad}">${lines}${labs}</div></button>
     <button class="hub" data-a="trayspin"><img src="z77/a/plate.webp" alt=""></button></div>
    <div class="tres2">${ph === 'win' ? `<b class="fade">${esc(dn(W77.res))}</b>` : ph === 'spin' ? `<b>${AR() ? 'بتلف…' : 'Spinning…'}</b>` : `<b>${AR() ? 'اكبس عالصحن وبيلف' : 'Tap the plate to spin'}</b>`}<div class="mu2">${AR() ? 'كل لفّة بتجيب أكلات جديدة' : 'Every spin brings new dishes'} · ${mealBtn}</div></div>`;
}
function traySpin() {
  if (W77.busy || W77.ph !== 'idle' || !DISHES.length) return; W77.busy = true;
  W77.items = pickTray(); W77.res = null; render(true);
  const n = W77.items.length, A1 = 360 / n, win = Math.floor(Math.random() * n);
  const target = (360 - win * A1) % 360, cur = ((W77.angle % 360) + 360) % 360;
  W77.angle += 1800 + ((target - cur + 360) % 360);
  requestAnimationFrame(() => requestAnimationFrame(() => { const st = root.querySelector('.tray-st'), w = root.querySelector('#z77tray'); W77.ph = 'spin'; if (st) st.classList.remove('big');
    const bb = root.querySelector('.tres2 b'); if (bb) bb.textContent = AR() ? 'بتلف…' : 'Spinning…';
    if (w) { w.style.transition = 'transform 4.2s cubic-bezier(.12,.64,.11,1) .35s'; w.style.transform = `rotate(${W77.angle}deg)`; } }));
  setTimeout(() => { W77.res = W77.items[win]; W77.ph = 'win'; render(true);
    setTimeout(() => { if (W77.ph !== 'win') return; W77.sides = (DISH[W77.res] || {}).sides || []; W77.ph = 'served'; W77.busy = false; render(true); }, 1100); }, 4650);
}
function trayIdle() { Object.assign(W77, {ph: 'idle', items: null, res: null, sides: null, busy: false}); }
function trayOK() {
  const d = DISH[W77.res]; if (!d) return;
  const sides = (W77.sides || []).map(x => (DISH[x] || {}).ar).filter(Boolean);
  A().commitMeal(mealNow(), {food: d.ar, sides, how: 'wheel'}, true);
  trayIdle(); W77.again = false; render(); toast('✅ ' + (AR() ? d.ar : d.en));
}


/* ================= المحلات (بتاب الطلبية) — تصميم S3c =================
   كل البيانات من عنا (جدول restaurants + تخزين rest)، ما بنفتح مواقع التوصيل أبداً. */
let REST = null, RLOAD = false;
const KINDS = [['all', 'store-01', 'الكل', 'All'], ['rest', 'restaurant-01', 'مطاعم', 'Restaurants'], ['super', 'shopping-basket-01', 'سوبرماركت', 'Supermarkets'], ['sweets', 'cupcake-01', 'حلويات', 'Sweets'], ['coffee', 'coffee-01', 'قهوة', 'Coffee'], ['pharm', 'medicine-02', 'صيدليات', 'Pharmacies'], ['shop', 'shopping-bag-01', 'محلات', 'Shops']];
async function loadRest(force) {
  if ((REST && !force) || RLOAD) return; RLOAD = true;
  let L = null;
  try { L = await Cloud.req('GET', '/rest/v1/restaurants?select=id,name,name_en,kind,area,area_en,addr,status,logo,hours,menu_at&status=neq.closed&order=name'); } catch (e) { L = null; }
  if (!L || !L.length) { try { L = (await (await fetch('z77/restaurants.json')).json()).map(r => ({id: r.n, name: r.name, kind: 'rest', area: r.area, status: r.status})); } catch (e) { L = []; } }
  REST = L; RLOAD = false; if (U.tab === 'order' && U.osub === 'shops') render(true);
}
const jerNow = () => { const p = new Intl.DateTimeFormat('en-GB', {timeZone: 'Asia/Jerusalem', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', weekday: 'short'}).formatToParts(new Date()); const g = k => (p.find(x => x.type === k) || {}).value; return {m: +g('hour') * 60 + +g('minute'), d: g('weekday')}; };
const hmin = v => { const m = /^(\d{1,2}):(\d{2})$/.exec(String(v || '')); return m ? +m[1] * 60 + +m[2] : null; };
function clock(min) {
  const h = Math.floor(min / 60) % 24, m = min % 60, h12 = h % 12 || 12, n = m ? `${h12}:${String(m).padStart(2, '0')}` : String(h12);
  if (!AR()) return n + (h < 12 ? ' AM' : ' PM');
  return n + ' ' + (h < 4 || h >= 20 ? 'بالليل' : h < 12 ? 'الصبح' : h < 14 ? 'الظهر' : h < 17 ? 'العصر' : 'المسا');
}
const DAY_AR = {Sat: 'السبت', Sun: 'الأحد', Mon: 'الاثنين', Tue: 'الثلاثاء', Wed: 'الأربعاء', Thu: 'الخميس', Fri: 'الجمعة'};
/* مفتوح ولا مسكّر هلأ، من المواعيد المحفوظة عنا */
function openState(r) {
  const h = r && r.hours; if (!h) return null;
  const o = hmin(h.open), c0 = hmin(h.close), J = jerNow(), n = J.m;
  if (h.off && String(h.off).includes(DAY_AR[J.d] || '@')) return {open: false, txt: AR() ? 'مسكّر اليوم' : 'Closed today'};
  if (o != null && c0 != null) {
    if (o === c0 || (o === 0 && c0 >= 1439)) return {open: true, txt: AR() ? '24 ساعة' : '24 hours'};
    const c = c0 <= o ? c0 + 1440 : c0, on = (n >= o && n < c) || (n + 1440 >= o && n + 1440 < c);
    return on ? {open: true, txt: (AR() ? 'لـ ' : 'till ') + clock(c0)} : {open: false, txt: (AR() ? 'بيفتح ' : 'opens ') + clock(o)};
  }
  if (c0 != null) return n < c0 && n >= 300 ? {open: true, txt: (AR() ? 'لـ ' : 'till ') + clock(c0)} : {open: false, txt: AR() ? 'مسكّر هلأ' : 'Closed now'};
  if (o != null) return n >= o ? {open: true, txt: (AR() ? 'من ' : 'from ') + clock(o)} : {open: false, txt: (AR() ? 'بيفتح ' : 'opens ') + clock(o)};
  return null;
}
const LCOL = ['#8B5A2B', '#2F7D4F', '#C8432B', '#6F86FF', '#3F6A22', '#D9A43A'];
const rLogo = (r, sz = 38) => r.logo ? `<img src="${esc(r.logo)}" alt="" loading="lazy" style="width:${sz}px;height:${sz}px;border-radius:${sz * .3}px;object-fit:cover;flex:none;background:#fff">`
  : `<span style="width:${sz}px;height:${sz}px;border-radius:${sz * .3}px;flex:none;display:grid;place-items:center;background:${LCOL[[...String(r.name)].reduce((a, c) => a + c.charCodeAt(0), 0) % LCOL.length]};color:#fff;font-weight:800;font-size:${sz * .45}px" data-notr>${esc([...String(rn(r)).replace(/^(مطعم|كافي|كافيه|سوبرماركت|صيدلية|حلويات)\s+/, '').replace(/^ال(?=..)/, '')][0] || '؟')}</span>`;
const hits = () => LS('restHits') || {};
const rn = r => !AR() && r.name_en ? r.name_en : r.name, ra = r => !AR() && r.area_en ? r.area_en : (r.area || r.addr || (AR() ? 'غزة' : 'Gaza')), en2 = (x, f = 'n') => !AR() && x.ne ? x.ne : x[f];
function shopPill(r, fav) {
  const st = openState(r);
  return `<button data-a="rest" data-x="${r.id}" style="display:flex;align-items:center;gap:8px;background:var(--card);border:0;border-radius:16px;padding:8px;min-width:0;text-align:start;color:var(--ink);font:inherit">${rLogo(r)}<div style="flex:1;min-width:0"><div style="display:flex;align-items:center;gap:4px"><b style="font-size:13.5px;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" data-notr>${esc(rn(r))}</b>${fav ? ic('heart-add', 14, 'var(--rd)') : ''}</div>
    <div style="font-size:11px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis" data-notr>${esc(ra(r))}</div>${st ? `<div style="font-size:11px;font-weight:700;color:${st.open ? '#4E9A38' : 'var(--rd)'};white-space:nowrap" class="num">${st.open ? (AR() ? 'مفتوح' : 'Open') : (AR() ? 'مسكّر' : 'Closed')} · ${st.txt}</div>` : ''}</div></button>`;
}
const two2 = a => `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">${a.join('')}</div>`;
function shopsList() {
  if (!REST) { loadRest(); return `<div class="empty">…</div>`; }
  const q = String(U.oq || '').trim(), cat = U.ocat || 'all', H = hits(), area = LS('area') || '';
  const kname = k => { const x = KINDS.find(z => z[0] === k); return x ? (AR() ? x[2] : x[3]) : ''; };
  const L = REST.filter(r => r.status !== 'upcoming' && (cat === 'all' || (r.kind || 'rest') === cat) && (!q || (r.name + ' ' + (r.name_en || '') + ' ' + (r.area || '') + ' ' + (r.area_en || '') + ' ' + (r.addr || '') + ' ' + kname(r.kind || 'rest')).toLowerCase().includes(q.toLowerCase())));
  const sc = r => { const st = openState(r); return (st && st.open ? 4 : 0) + (r.logo ? 2 : 0) + (r.menu_at ? 1 : 0) + (area && (r.area || '').includes(area) ? 3 : 0) + (H[r.id] || 0) * .01; };
  L.sort((x, y) => sc(y) - sc(x));
  let b = '';
  const fav = q ? [] : L.filter(r => H[r.id]).sort((x, y) => H[y.id] - H[x.id]).slice(0, 4);
  if (fav.length) b += `<div class="sh"><b>${AR() ? 'اللي بتطلبوا منهم' : 'Your usual places'}</b></div>` + two2(fav.map(r => shopPill(r, 1)));
  const kinds = cat === 'all' ? KINDS.slice(1).map(k => k[0]) : [cat];
  U.ogx = U.ogx || {};
  kinds.forEach(k => { const g = L.filter(r => (r.kind || 'rest') === k); if (!g.length) return; const more = g.length > 20 && !U.ogx[k];
    b += `<div class="sh" style="justify-content:space-between"><b>${kname(k)}</b><span class="num" style="font-size:13px;font-weight:700;color:var(--mu)">${N(g.length)}</span></div>` + two2((more ? g.slice(0, 20) : g).map(r => shopPill(r)));
    if (more) b += `<button class="btn g" style="margin-top:8px" data-a="omore" data-x="${k}">${AR() ? 'كمان' : 'More'} <span class="num">${N(g.length - 20)}</span></button>`; });
  if (!L.length) b += `<div class="empty">${q ? (AR() ? 'ما لقينا إشي بهالاسم' : 'Nothing found') : (AR() ? 'قريباً بنضيفهم هون' : 'Coming soon')}</div>`;
  return b;
}
function shopsHero() {
  return `<div class="zin" style="margin:12px 16px 12px;background:rgba(255,255,255,.12)">${ic('search-01', 18, '#fff')}<input id="z77oq" value="${esc(U.oq || '')}" placeholder="${AR() ? 'دوّر: شاورما، سوبرماركت، كنافة…' : 'Search: shawarma, supermarket…'}"></div>
  <div style="display:flex;gap:8px;overflow-x:auto;padding:0 16px 16px;scrollbar-width:none">${KINDS.filter(k => k[0] === 'all' || ['rest', 'super', 'sweets', 'coffee'].includes(k[0]) || (REST || []).some(r => r.kind === k[0])).map(c => { const on = (U.ocat || 'all') === c[0];
    return `<button class="cap pl${on ? ' on' : ''}" style="flex:none;display:flex;gap:6px;align-items:center" data-a="ocat" data-x="${c[0]}">${ic(c[1], 16, on ? '#22261C' : '#fff')}${AR() ? c[2] : c[3]}</button>`; }).join('')}</div>`;
}
/* الاسم القديم: أي مكان بيفتح «من برّا» بيروح لتاب الطلبية */
function outSheet() { closeSheet(); U.tab = 'order'; U.osub = 'shops'; LS('osub', 'shops'); render(); }

/* ================= v77 صور الأكلات الجديدة =================
   أي أكلة ما إلها صورة بتنطلب (مرة وحدة)، والسيرفر بيولّدها بالليل. أول جوال بيشوفها بيشيل الخلفية البيضا وبيرفع النسخة للكل.
   المدير بيشوف «انولدت صور» بأكلتنا، وبيقدر يطلب «ولّد ثاني». */
const PH = {map: {}, list: [], at: 0, cutting: false};
async function loadPhotos() {
  if (!window.Cloud || Date.now() - PH.at < 600000) return; PH.at = Date.now();
  try {
    const rows = await Cloud.req('GET', '/rest/v1/dish_photos?select=name,top_url,side_url,cut_url,done_at&status=eq.done&order=done_at.desc&limit=500') || [];
    PH.list = rows; PH.map = {}; rows.forEach(r => { PH.map[r.name] = r; }); render(true); cutNext();
  } catch (e) {}
}
function askPhotos() {
  const s = S(), A0 = A(), asked = LS('asked') || {}; let n = 0;
  (s.foods || []).forEach(f => {
    const name = f.name; if (!name || asked[name] || PH.map[name] || DISHES.some(d => d.ar === name)) return;
    if (A0.imgOf && A0.imgOf(f)) return;
    asked[name] = 1; n++; Cloud.rpc('request_dish_photo', {p_name: name, p_house: s.link && s.link.house_id, p_prio: 0}).catch(() => { delete asked[name]; });
  });
  if (n) LS('asked', asked);
}
function urgentPhoto(name) {
  if (!name || PH.map[name] || DISHES.some(d => d.ar === name) || !window.Cloud) return;
  const k = 'u:' + name, asked = LS('asked') || {}; if (asked[k]) return; asked[k] = 1; LS('asked', asked);
  Cloud.rpc('request_dish_photo', {p_name: name, p_house: S().link && S().link.house_id, p_prio: 10}).catch(() => {});
}
const photoTop = name => { const r = PH.map[name]; return r ? (r.cut_url || r.top_url) : ''; };
const photoSide = name => { const r = PH.map[name]; return r ? r.side_url : ''; };
async function cutNext() {
  if (PH.cutting || !window.Cloud || !Cloud.authHeaders) return;
  const r = PH.list.find(x => !x.cut_url && x.top_url); if (!r) return; PH.cutting = true;
  try {
    const img = new Image(); img.crossOrigin = 'anonymous';
    await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = r.top_url; });
    const W = 512, c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d'); g.drawImage(img, 0, 0, W, W);
    const d = g.getImageData(0, 0, W, W), px = d.data, seen = new Uint8Array(W * W), st = [];
    const white = i => px[i * 4] > 232 && px[i * 4 + 1] > 232 && px[i * 4 + 2] > 232;
    for (let i = 0; i < W; i++) st.push(i, (W - 1) * W + i, i * W, i * W + W - 1);
    while (st.length) { const i = st.pop(); if (seen[i] || !white(i)) continue; seen[i] = 1; px[i * 4 + 3] = 0; const x = i % W, y = (i / W) | 0;
      if (x > 0) st.push(i - 1); if (x < W - 1) st.push(i + 1); if (y > 0) st.push(i - W); if (y < W - 1) st.push(i + W); }
    g.putImageData(d, 0, 0);
    const blob = await new Promise(ok => c.toBlob(ok, 'image/png'));
    const file = 'cut/' + Array.from(new TextEncoder().encode(r.name)).map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 40) + '.png';
    const h = Object.assign(await Cloud.authHeaders(), {'Content-Type': 'image/png', 'x-upsert': 'true'});
    const up = await fetch(Cloud.url() + '/storage/v1/object/dishes/' + file, {method: 'POST', headers: h, body: blob});
    if (up.ok) { const url = Cloud.url() + '/storage/v1/object/public/dishes/' + file; await Cloud.rpc('set_dish_cut', {p_name: r.name, p_url: url}); r.cut_url = url; render(true); }
    else r.cut_url = r.top_url;          /* ما زبط الرفع: منستعمل الأصلية */
  } catch (e) { r.cut_url = r.top_url; }
  PH.cutting = false; setTimeout(cutNext, 1500);
}
function photosNew() { const seen = LS('photosSeen') || ''; return PH.list.filter(r => r.done_at && r.done_at > seen); }
function photosSheet() {
  const L = PH.list.slice(0, 60);
  sheet(head(AR() ? '🖼️ صور الأكلات الجديدة' : '🖼️ New dish photos') + (L.map(r => `<div class="row"><img class="ph" style="width:56px;height:56px;object-fit:contain" src="${esc(r.cut_url || r.top_url)}" alt=""><img class="ph" style="width:76px;height:56px;border-radius:12px" src="${esc(r.side_url)}" alt=""><div class="t"><b>${esc(dishName(r.name))}</b></div>${isAdmin() ? `<button class="chip" data-a="redo" data-x="${notr(r.name)}">${AR() ? 'ولّد ثاني' : 'Redo'}</button>` : ''}</div>`).join('') || `<div class="empty">${t('empty')}</div>`));
  if (PH.list[0]) LS('photosSeen', PH.list[0].done_at); render(true);
}

/* منيو مطعم جوّا التطبيق (متفرّغ من موقع التوصيل، بطريقتنا) */
const PICK = [['كباب', 'lamb-kebab'], ['كفتة', 'grilled-kofta'], ['عالفحم', 'bbq-chicken'], ['مشكل', 'mixed-grill'], ['مشاوي', 'mixed-grill'], ['شيش', 'chicken-skewers'], ['طاووق', 'chicken-skewers'], ['مسخن', 'musakhan'], ['فتة', 'fatteh-with-meat'],
  ['بيتزا', 'pizza'], ['برجر', 'hamburger'], ['برغر', 'hamburger'], ['زنجر', 'chicken-burger'], ['بروست', 'chicken-broast'], ['كريب', 'crepes'], ['كنافة', 'knafeh-nabulsieh'], ['فلافل', 'falafel'], ['حمص', 'hummus'], ['تبولة', 'tabbouleh'],
  ['سلطة', 'green-salad'], ['بطاطا', 'french-fries'], ['شيبس', 'french-fries'], ['شاورما', 'meat-shawarma'], ['منسف', 'lamb-mansaf'], ['كبسة', 'chicken-kabsa'], ['مندي', 'lamb-kabsa'], ['كبة', 'fried-kibbeh'], ['ورق عنب', 'stuffed-grape-leaves'],
  ['تشيز كيك', 'cheesecake'], ['كيك', 'chocolate-cake'], ['دونات', 'donuts'], ['باستا', 'pasta-with-red-sauce'], ['معكرونة', 'pasta'], ['ألفريدو', 'fettuccine-alfredo'], ['لازانيا', 'lasagna'], ['سمك', 'fried-fish'], ['جمبري', 'fried-shrimp'], ['قريدس', 'fried-shrimp'],
  ['أجنحة', 'fried-chicken-wings'], ['جوانح', 'fried-chicken-wings'], ['ناغتس', 'chicken-nuggets'], ['أصابع دجاج', 'chicken-strips'], ['رز', 'vermicelli-rice'], ['أرز', 'vermicelli-rice'], ['مقلوبة', 'maqluba-rice'], ['بوظة', 'ice-cream'], ['قهوة', 'arabic-coffee'], ['شاي', 'shai-bil-naana']];
const itemPic = n => { const d = DISHES.find(z => n === z.ar || n.includes(z.ar)); if (d) return 'z77/w/' + d.id + '.webp'; const k = PICK.find(([w]) => n.includes(w)); return k ? 'z77/w/' + k[1] + '.webp' : ''; };
async function restSheet(id) {
  const r = (REST || []).find(x => String(x.id) === String(id)); if (!r) return;
  const H = hits(); H[r.id] = (H[r.id] || 0) + 1; LS('restHits', H);
  const st = openState(r), h = r.hours || {};
  const hrs = h.open && h.close ? `<bdi>${clock(hmin(h.open))}</bdi> – <bdi>${clock(hmin(h.close))}</bdi>${h.days && (AR() || /يومي/.test(h.days)) ? ' · ' + (AR() ? esc(h.days) : 'Daily') : ''}${h.off && AR() ? ' · مسكّر ' + esc(h.off) : ''}` : '';
  const pn = sheet(`<div style="display:flex;gap:12px;align-items:center;margin-top:4px">${rLogo(r, 56)}<div style="flex:1;min-width:0"><h3 style="margin:0" data-notr>${esc(rn(r))}</h3><div class="mu" data-notr>${esc(AR() ? ([r.area, r.addr].filter(Boolean).join(' · ') || 'غزة') : ra(r))}</div>
    ${st ? `<div style="font-size:12.5px;font-weight:700;color:${st.open ? '#4E9A38' : 'var(--rd)'}" class="num">${st.open ? (AR() ? 'مفتوح' : 'Open') : (AR() ? 'مسكّر' : 'Closed')} · ${st.txt}</div>` : ''}</div><button class="x" data-a="close">${ic('cancel-01', 18)}</button></div>
    ${hrs ? `<div class="mu" style="margin-top:6px">${ic('clock-01', 14, 'var(--mu)')} ${hrs}</div>` : ''}<div id="z77menu"><div class="empty">…</div></div>`);
  if (!r.menu && !r.mfail) { try { const x = await Cloud.req('GET', '/rest/v1/restaurants?select=menu,menu_at&id=eq.' + encodeURIComponent(r.id)); if (x && x[0]) { r.menu = x[0].menu; r.menu_at = x[0].menu_at; } } catch (e) { r.mfail = 1; } }
  const box = pn.querySelector('#z77menu'); if (!box) return;
  const m = r.menu, secs = (m && m.sections) || [];
  const info = [m && m.time ? (AR() ? 'التوصيل ' : 'Delivery ') + m.time + (AR() ? ' د' : ' min') : '', m && m.fee != null ? (AR() ? 'رسوم التوصيل ' : 'Delivery fee ') + '₪' + N(m.fee) : ''].filter(Boolean).join(' · ');
  box.innerHTML = secs.length ? (info ? `<div class="mu num" style="margin-top:4px">${esc(info)}</div>` : '') + `<div style="display:flex;gap:6px;overflow-x:auto;margin:10px 0 4px">${secs.map((sx, i) => `<button class="cap pl" style="color:var(--ink);background:var(--chip);flex:none" data-a="msec" data-x="${i}" data-notr>${esc(en2(sx))}</button>`).join('')}</div>` +
    secs.map((sx, i) => `<div class="sh" id="z77sec${i}"><b data-notr>${esc(en2(sx))}</b></div>` + sx.items.map(it => { const real = it.img, pic = real || itemPic(it.n);
      return `<div class="row" style="${it.off ? 'opacity:.45' : ''}">${pic ? `<img class="ph" loading="lazy" style="width:56px;height:56px;border-radius:14px;object-fit:${real ? 'cover' : 'contain'};background:${real ? 'var(--chip)' : 'none'}" src="${esc(pic)}" alt="">` : `<span class="icn">${ic('restaurant-01', 18, 'var(--mu)')}</span>`}<div class="t"><b data-notr>${esc(en2(it))}</b>${it.d || it.off ? `<div class="mu">${it.off ? (AR() ? 'مش متوفر هلأ' : 'Not available') : (AR() || !it.ne ? esc(it.d) : '')}</div>` : ''}</div>${it.p ? `<span class="amt num" style="color:var(--ol2)">${it.from ? (AR() ? 'من ' : 'from ') : ''}₪${N(it.p)}</span>` : ''}</div>`; }).join('')).join('') +
    `<div class="mu" style="text-align:center;margin-top:10px">${AR() ? 'آخر تحديث للأسعار: ' : 'Prices updated: '}<span class="num">${esc(String(r.menu_at || '').slice(0, 10).split('-').reverse().join('/'))}</span></div>`
    : `<div class="empty">${AR() ? 'المنيو لسا بيتجهّز، وبيبين هون لحاله' : 'Menu is being prepared — it will show up here'}</div>`;
}
/* ================= أكلتنا ================= */
function rFood() {
  const s = S(), A0 = A(), k = A0.keyOf(A0.today()), plan = s.plan[k] || {}, cook = tagsOf(me()).includes('cook');
  const subs = cook ? ['today', 'foods', 'recipes', 'hist'] : ['today', 'foods', 'hist']; if (!subs.includes(U.fsub)) U.fsub = 'today';
  const cur = mealNow(), ce = plan[cur];
  const cf = ce && A0.findFood(ce.food), csrc = cf && A0.imgOf ? A0.imgOf(cf) : '';
  const dd = ce && DISHES.find(z => z.ar === ce.food), side = ce ? photoSide(ce.food) : '', real = (csrc && !/\/w\//.test(csrc) ? csrc : '') || side, bg = real || (dd ? 'z77/w/' + dd.id + '.webp' : '') || (ce ? photoTop(ce.food) : '');
  if (ce && !real && !dd) urgentPhoto(ce.food);
  const decided = ce && ce.how !== 'closed' && W77.ph === 'idle' && !W77.again;
  const acts = `<div class="acts">${cook ? act('sparkles', t('suggest'), 'suggest', 1) + act('book-open-01', t('recipe'), 'recipe') + act('shopping-cart-check-01', t('missing'), 'missing') + act('edit-02', AR() ? 'أكلات الصينية' : 'Tray dishes', 'trayedit')
    : act('shopping-cart-check-01', t('missing'), 'missing', 1) + act('sparkles', t('suggest'), 'suggest') + act('book-open-01', t('recipe'), 'recipe')}</div>`;
  const caps = `<div class="caps">${subs.map(x => `<button class="cap pl${U.fsub === x ? ' on' : ''}" data-a="fsub" data-x="${x}">${t(x)}</button>`).join('')}</div>`;
  let h;
  if (decided && bg) {
    const by = (ce.meta && ce.meta.by) || ce.by || '';
    h = `<div class="hero zdish"><div class="dbg${real ? '' : ' blur'}" style="background-image:url(${bg})"></div><div class="dsh"></div>${topBar()}<div style="height:170px"></div>
    <div class="dinfo"><div class="lab">${t(cur)}${by ? ' · ' + (AR() ? 'اعتمدها ' : 'picked by ') + notr(by) : ''}</div><div class="dname">${esc(dishName(ce.food))}</div>
    <div class="note"><span class="dot"></span>${(ce.sides || []).length ? (AR() ? 'ومعها ' : 'with ') + ce.sides.map(x => esc(dishName(x))).join(AR() ? ' و' : ' & ') : (AR() ? 'بالبيت' : 'Home-cooked')}</div>
    <div class="hbtns"><button class="hb1" data-a="cookgo">${ic('fire', 17, '#22261C')}${AR() ? 'ابدأ الطبخ' : 'Start cooking'}</button><button class="hb2" data-a="recipe">${t('recipe')}</button>${canOK() ? `<button class="hb2" data-a="change">${AR() ? 'غيّرها' : 'Change'}</button>` : ''}</div></div>${acts}${caps}</div>`;
  } else h = `<div class="hero">${topBar()}<div class="tq">${t('todayQ')}</div>${wheelHTML()}${acts}${caps}</div>`;
  const fc = d => `<button class="fcard fade" data-a="dish" data-x="${d.id}"><img src="z77/w/${d.id}.webp" alt="" loading="lazy" style="object-fit:contain;background:var(--chip)"><div class="ft"><b>${esc(AR() ? d.ar : d.en)}</b><div class="mu">${t(d.cat === 'breakfast' ? 'breakfast' : d.cat === 'dinner' ? 'dinner' : 'lunch')}</div></div></button>`;
  const hist = Object.keys(s.plan || {}).sort().reverse().flatMap(dk2 => ['lunch', 'dinner'].map(tp => ({d: dk2, tp, e: (s.plan[dk2] || {})[tp]}))).filter(x => x.e && x.e.food && x.e.how !== 'closed');
  let b = '';
  const pn = isAdmin() ? photosNew() : [];
  if (pn.length) b += `<button class="box" style="display:flex;gap:10px;align-items:center;width:100%;margin-top:0;background:#3F6A2214;border:0" data-a="photos">${ic('checkmark-circle-02', 22, 'var(--ol2)')}<div class="t" style="text-align:start"><b>${AR() ? `انولدت صور ${N(pn.length)} أكلة` : `${N(pn.length)} new dish photos`}</b></div></button>`;
  if (U.fsub === 'today') {
    b += introCard();
    const recent = hist.slice(0, 10).map(x => x.e.food);
    const sug = DISHES.filter(d => (d.cat === 'lunch' || d.cat === 'lunch+dinner') && !recent.includes(d.ar)).sort(() => Math.random() - .5).slice(0, 6);
    const bf = DISHES.filter(d => d.cat === 'breakfast').slice(0, 8);
    b += ['lunch', 'dinner'].map(tp => { const e = plan[tp], d2 = e && DISHES.find(z => z.ar === e.food); return `<button class="row" style="width:100%;text-align:start" data-a="meal" data-x="${tp}">${d2 ? `<img class="ph" style="object-fit:contain;background:none" src="z77/w/${d2.id}.webp" alt="">` : `<span class="icn">${ic('cooking-pot', 20, 'var(--mu)')}</span>`}<div class="t"><div class="mu">${t(tp)}</div><b>${e ? (e.how === 'closed' ? t('closed') : esc(dishName(e.food))) : t('notYet')}</b></div>${e ? '' : `<span class="chip">${t('pick')}</span>`}</button>`; }).join('');
    b += `<div class="sh"><b>${AR() ? 'شو رأيكم لبكرا؟' : 'Ideas for tomorrow'}</b><button class="lnk" data-a="fsub" data-x="foods">${AR() ? 'الكل' : 'All'}</button></div><div class="mu">${AR() ? 'ما طبختوهم من فترة' : 'Not cooked in a while'}</div><div class="hz">${sug.map(fc).join('')}</div>
      <div class="sh"><b>${AR() ? 'فطور' : 'Breakfast'}</b></div><div class="hz">${bf.map(fc).join('')}</div>`;
    if (decided) b += `<div class="box" style="display:flex;align-items:center;gap:12px"><div style="flex:1"><b>${AR() ? 'جاهزين للطبخ؟' : 'Ready to cook?'}</b><div class="mu">${AR() ? 'خطوة خطوة مع مؤقتات' : 'Step by step with timers'}</div></div><button class="btn y sm" data-a="cookgo">${ic('fire', 18, '#22261C')}${AR() ? 'ابدأ' : 'Start'}</button></div>`;
  } else if (U.fsub === 'foods') {
    U.ftype = U.ftype || 'all'; const TY = {all: AR() ? 'الكل' : 'All', breakfast: t('breakfast'), lunch: t('lunch'), dinner: t('dinner')};
    const list = DISHES.filter(d => U.ftype === 'all' || d.cat === U.ftype || (U.ftype !== 'breakfast' && d.cat === 'lunch+dinner'));
    b += `<div class="chips">${Object.keys(TY).map(x => `<button class="chip${U.ftype === x ? ' on' : ''}" data-a="ftype" data-x="${x}">${TY[x]}</button>`).join('')}</div><div class="grid2">${list.map(fc).join('')}</div>`;
  } else if (U.fsub === 'recipes') {
    b += `<div class="sh"><b>${AR() ? 'وصفات البيت' : 'House recipes'}</b></div><button class="row" style="width:100%;text-align:start" data-a="chefs"><span class="icn">${ic('book-open-01', 20)}</span><div class="t"><b>${AR() ? 'الوصفات والشيفات' : 'Recipes & chefs'}</b><div class="mu">${AR() ? 'روابط، شيفات، ووصفات محفوظة' : 'Links, chefs and saved recipes'}</div></div>${chev()}</button>
      <div class="box mu" style="text-align:center">${AR() ? 'قول لزيتونة «احفظي وصفة…» أو الصق رابط' : 'Tell Zaytouna “save a recipe…” or paste a link'}</div>`;
  } else if (U.fsub === 'hist') {
    const cnt = {}; hist.forEach(x => cnt[x.e.food] = (cnt[x.e.food] || 0) + 1); const top1 = Object.entries(cnt).sort((a, c) => c[1] - a[1])[0];
    if (top1) { const d3 = DISHES.find(z => z.ar === top1[0]); b += `<div class="box" style="display:flex;align-items:center;gap:12px;margin-top:4px">${d3 ? `<img class="ph" style="object-fit:contain;background:none" src="z77/w/${d3.id}.webp">` : ''}<div class="t"><b>${AR() ? 'أكتر أكلة' : 'Most cooked'}</b><div class="mu">${esc(dishName(top1[0]))} · <span class="num">${N(top1[1])}</span> ${AR() ? 'مرات' : 'times'}</div></div></div>`; }
    b += hist.slice(0, 40).map(x => { const d4 = DISHES.find(z => z.ar === x.e.food); return `<div class="row">${d4 ? `<img class="ph" style="object-fit:contain;background:none" src="z77/w/${d4.id}.webp">` : `<span class="icn">${ic('cooking-pot', 20, 'var(--mu)')}</span>`}<div class="t"><b>${esc(dishName(x.e.food))}</b><div class="mu"><span class="num">${x.d.slice(5).split('-').reverse().join('/')}</span> · ${t(x.tp)}</div></div>${canOK() ? `<button class="chip" data-a="again" data-x="${esc(x.e.food)}">${AR() ? 'كمان مرة' : 'Again'}</button>` : ''}</div>`; }).join('') || `<div class="empty">${t('empty')}</div>`;
  }
  return h + `<div class="sheet"><div class="grab"></div>${b}</div>`;
}
function trayEdit() {
  const pn = sheet('');
  const draw = () => { const off = LS('trayOff') || []; pn.innerHTML = `<div class="grab"></div>${head(AR() ? 'أكلات الصينية' : 'Tray dishes', 'edit-02')}<div class="mu">${AR() ? 'الصينية بتلف كل مرة على 14 أكلة من هدول، وما بتطلّع اللي طبختوه آخر 4 أيام' : 'Each spin uses 14 of these, skipping the last 4 days'}</div>
    ${DISHES.filter(d => d.cat !== 'breakfast' && d.cat !== 'side').map(d => `<button class="row" style="width:100%;text-align:start" data-m="${d.id}"><img class="ph" style="object-fit:contain;background:none" src="z77/w/${d.id}.webp"><div class="t"><b>${esc(AR() ? d.ar : d.en)}</b></div><span class="tg${off.includes(d.id) ? '' : ' on'}"></span></button>`).join('')}`; };
  pn.onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; const off = LS('trayOff') || [], id = b.dataset.m; LS('trayOff', off.includes(id) ? off.filter(z => z !== id) : [...off, id]); const y = pn.scrollTop; draw(); pn.scrollTop = y; };
  draw();
}
function dishSheet(id) {
  const d = DISHES.find(z => z.id === id); if (!d) return;
  const s = S(), last = Object.keys(s.plan || {}).sort().reverse().find(k2 => ['lunch', 'dinner'].some(tp => ((s.plan[k2] || {})[tp] || {}).food === d.ar));
  sheet(`<img src="${photoSide(d.ar) || 'z77/w/' + d.id + '.webp'}" style="width:100%;height:210px;object-fit:${photoSide(d.ar) ? 'cover' : 'contain'};border-radius:22px;margin-top:4px;background:var(--chip)">
  <h3 style="margin-top:12px">${esc(AR() ? d.ar : d.en)}<button class="x" data-a="close">${ic('cancel-01', 18)}</button></h3>
  <div class="mu" style="margin-top:8px">${last ? (AR() ? 'آخر مرة طبختوها: ' : 'Last cooked: ') + `<span class="num">${last.slice(5).split('-').reverse().join('/')}</span>` : (AR() ? 'لسا ما طبختوها' : 'Not cooked yet')}</div>
  <div style="display:flex;gap:8px;margin-top:14px">${canOK() ? `<button class="btn y" data-a="again" data-x="${esc(d.ar)}">${ic('checkmark-circle-02', 18, '#22261C')}${AR() ? 'اعتمدها لليوم' : 'Make it today’s'}</button>` : ''}<button class="btn g" style="${canOK() ? 'width:auto;padding:14px 18px' : ''}" data-a="recipeof" data-x="${esc(d.ar)}">${t('recipe')}</button></div>`);
}

/* ================= الطلبية ================= */
function rOrder() {
  const sh = S().shop || {items: []}, o = sh.items || [], done = o.filter(x => x.done).length, left = o.length - done;
  U.osub = U.osub || LS('osub') || 'list';
  const ocaps = `<div class="caps"><button class="cap pl${U.osub === 'list' ? ' on' : ''}" data-a="osub" data-x="list">${AR() ? 'طلبيتنا' : 'Our list'} · <span class="num">${N(left)}</span></button><button class="cap pl${U.osub === 'shops' ? ' on' : ''}" data-a="osub" data-x="shops">${AR() ? 'من المحلات' : 'From shops'}</button></div>`;
  if (U.osub === 'shops') return `<div class="hero">${topBar()}<div style="margin-top:6px">${ocaps}</div>${shopsHero()}</div><div class="sheet"><div class="grab"></div><div id="z77shops">${shopsList()}</div></div>`;
  const q = i => window.Extras && Extras.qtyLabel ? Extras.qtyLabel(i) : '';
  const PL = (window.More && More.priceList && More.priceList()) || [], est = window.More && More.estimate ? More.estimate(PL) : {sum: 0};
  const miss = Object.keys(S().pantry || {}).length, sm = !!U.shopMode;
  const h = `<div class="hero">${topBar()}<div class="sum"><div class="ring">${ring(o.length ? done / o.length : 0)}<div class="c"><div><div class="big num">${N(done)}/${N(o.length)}</div><div class="sm">${t('bought')}</div></div></div></div><div><div class="lab">${t('left')}</div><div class="val"><span class="num">${N(left)}</span> ${t('items')}</div><div class="note"><span class="dot"></span>${est.sum ? `${AR() ? 'تقريباً' : 'about'} <span class="num">₪${N(est.sum)}</span> · ` : ''}${t('shared')}</div></div></div>
    <div class="acts">${act('add-01', t('add'), 'additem', 1)}${act('store-01', sm ? (AR() ? 'وقّف السوق' : 'Stop shop') : t('shopMode'), 'shopmode')}${act('home-01', t('ranout'), 'ranout', 0, miss || '')}${act('tag-01', t('prices'), 'prices')}</div>${ocaps}</div>`;
  const tot = o.filter(x => x.done && x.pr).reduce((a, x) => a + (+x.pr || 0), 0);
  let b = introCard() + (sm ? `<div class="box" style="display:flex;gap:10px;align-items:center;background:#F4C95D2e;margin-top:0">${ic('store-01', 22, 'var(--ink)')}<div class="t"><b>${t('shopMode')}</b><div class="mu">${AR() ? 'كبسة عالصنف لما تشتريه واكتب سعره' : 'Tick items as you buy and type the price'}</div></div></div>` : '');
  b += `<div class="sh"><b>${t('orderT')}</b><span class="lnk">${t('shared')}</span></div>`;
  b += o.map((x, i) => `<div class="row${x.done ? ' done' : ''}"><button class="ck${x.done ? ' on' : ''}" data-a="tick" data-x="${i}">${x.done ? ic('checkmark-circle-01', 16, '#fff') : ''}</button><div class="t"><b>${esc(dishName(x.t))}</b><div class="tags">${q(x) ? `<span class="tag num">${esc(q(x))}</span>` : ''}${x.nf ? `<span class="nf">${AR() ? 'ما لقيته' : 'Not found'}</span>` : ''}</div></div>${sm ? (x.done ? `<input class="price num" inputmode="decimal" placeholder="₪" value="${x.pr || ''}" data-pr="${i}">` : `<button class="chip" data-a="nf" data-x="${i}">${AR() ? 'ما لقيته' : 'Not found'}</button>`) : ''}</div>`).join('');
  if (!o.length) b += `<div class="empty">${t('empty')}</div>`;
  if (sm) b += `<div style="position:sticky;bottom:92px;margin-top:16px"><button class="btn o" data-a="finish">${ic('checkmark-circle-02', 20, '#fff')}${AR() ? 'خلصت' : 'Done'} · <span class="num" id="z77tot">₪${N(tot)}</span></button><div class="mu" style="text-align:center;margin-top:6px">${AR() ? 'بينسجل بالدفتر لحاله' : 'Logged to the ledger automatically'}</div></div>`;
  else if (done) b += `<button class="btn g" style="margin-top:14px" data-a="clearbought">${AR() ? 'امسح اللي اشتريناه' : 'Clear what we bought'}</button>`;
  return h + `<div class="sheet"><div class="grab"></div>${b}</div>`;
}
function shopFinish() {
  const o = (S().shop || {}).items || [], bought = o.filter(x => x.done), tot = bought.reduce((a, x) => a + (+x.pr || 0), 0);
  if (!bought.length) { toast(AR() ? 'علّم اللي اشتريته أول' : 'Tick what you bought first'); return; }
  bought.forEach(x => { if (+x.pr > 0 && More.priceSave) More.priceSave(x.t, (+x.pr) / (+x.q || 1), x.u || '', 'shop'); });
  if (tot > 0 && Wallet.voiceShop) { const r = Wallet.voiceShop({amount: tot, shop: null}); toast(r && r.id ? (AR() ? `📒 انسجّل ₪${N(tot)} بالدفتر` : `📒 ₪${N(tot)} logged`) : ((r && r.err) || (AR() ? 'ما قدرت أسجّلها' : 'Couldn’t log it'))); }
  else toast(AR() ? 'خلصنا 🎉 (ما في أسعار تنسجّل)' : 'Done 🎉 (no prices to log)');
  U.shopMode = false; A().save(); if (window.Together) Together.shopChanged(); render(true);
}
/* ================= الدفتر / مصاريفي ================= */
function rLedger() {
  loadReq();
  const W = window.Wallet && Wallet.api; if (!W) return `<div class="hero">${topBar()}</div><div class="sheet"><div class="empty">…</div></div>`;
  const m = W.addM(W.curM(), -U.mon), P = W.period(m), MN = W.MONTHS[+m.slice(5, 7) - 1], own = money() === 'own';
  const monNav = `<span class="pill" style="padding:4px"><button class="ibtn" style="width:28px;height:28px;background:none" data-a="mon" data-x="1">${ic(AR() ? 'arrow-right-01' : 'arrow-left-01', 16, '#fff')}</button><span>${AR() ? MN : m}</span><button class="ibtn" style="width:28px;height:28px;background:none;${U.mon === 0 ? 'opacity:.3' : ''}" data-a="mon" data-x="-1">${ic(AR() ? 'arrow-left-01' : 'arrow-right-01', 16, '#fff')}</button></span>`;
  const rows = (P.rows || []).slice().reverse().filter(r => !(U.as && own) || r.t.who === U.as.name);   /* عرض «كأنك فلان»: حركاته هو بس */
  const byc = {}; rows.forEach(r => { if (r.t.kind !== 'in' && !r.t.del) { const g = grpOf(r.t); byc[g.id] = (byc[g.id] || 0) + (+r.t.amount || 0); } });
  const past = U.mon > 0, caps = GRP.map(g => { const v = byc[g.id] || 0, l = limOf(g), w = !past && l && v / l > .8; if (own && !v) return '';
    return `<button class="cap${w ? ' warn' : ''}" data-a="cat" data-x="${g.id}">${mini(l ? v / l : (v ? 1 : 0), g.c, w)}${gnm(g)} · ${l && !own ? t('left') + ` <span class="num">${N(Math.max(0, l - v))}</span>` : `<span class="num">₪${N(v)}</span>`}</button>`; }).join('');
  const big = own ? P.out : P.close, sub = own ? t('mySpent') : t('left');
  const h = `<div class="hero">${topBar(monNav)}<div class="sum"><div class="ring">${ring(own ? Math.min(1, P.out / 600) : (P.open + P.inn) ? P.out / (P.open + P.inn) : 0)}<div class="c"><div><div class="big num">${N(big)}</div><div class="sm">₪ ${sub}</div></div></div></div>
    <div><div class="lab">${own ? t('mine') : t('spent')}</div><div class="val"><span class="num">₪${N(P.out)}</span></div><div class="note"><span class="dot"></span>${own ? `<span class="num">${N(rows.length)}</span> ${t('ops')}` : `${t('deposits')} <span class="num">₪${N(P.inn)}</span> · ${t('open')} <span class="num">₪${N(P.open)}</span>`}</div></div></div>
    <div class="acts">${act('minus-sign-circle', t('spend'), 'spend', 1)}${own ? '' : act('plus-sign-circle', t('deposit'), 'deposit')}${act('invoice-03', t('bill'), 'bill')}${own ? act('money-bag-02', AR() ? 'اطلب مصاري' : 'Ask for money', 'askmoney') : act('file-chart-line', t('reports'), 'reports', 0, (REQ.list || []).filter(r => r.body && r.body.status === 'wait').length || '')}</div>
    <div class="caps">${caps}</div></div>`;
  let b = introCard();
  if (!own && U.mon === 0) b += (REQ.list || []).filter(r => r.body && r.body.status === 'wait').map(r => `<div class="box" style="display:flex;gap:10px;align-items:center;margin-top:0;background:#F4C95D2e"><span class="av">${esc(String(r.body.from || '?').slice(0, 2))}</span><div class="t"><b>${esc(r.body.from || '')} ${AR() ? 'بيطلب' : 'asks for'} <span class="num">₪${N(r.body.amount)}</span></b><div class="mu">${esc(r.body.note || (AR() ? 'لمصاريف البيت' : 'for house expenses'))}</div></div><button class="btn y sm" data-a="reqok" data-x="${r.id}">${AR() ? 'وافق' : 'Approve'}</button><button class="chip" data-a="reqno" data-x="${r.id}">${AR() ? 'لأ' : 'No'}</button></div>`).join('');
  if (own) b += (REQ.mine || []).slice(0, 3).map(r => `<div class="box" style="display:flex;gap:10px;align-items:center;margin-top:0">${ic(r.body.status === 'ok' ? 'checkmark-circle-02' : 'clock-01', 22)}<div class="t"><b>${AR() ? 'طلبت' : 'Requested'} <span class="num">₪${N(r.body.amount)}</span></b><div class="mu">${r.body.status === 'ok' ? (AR() ? 'وافق ' : 'Approved by ') + esc(r.body.by || '') : r.body.status === 'no' ? (AR() ? 'انرفض' : 'Declined') : (AR() ? 'بيستنى موافقة المدير' : 'Waiting for the admin')}</div></div></div>`).join('');
  /* v77 تقرير الشهر بثلاث أجزاء: أوله ونصّه وآخره */
  if (!own && rows.length) {
    const parts = [0, 0, 0]; rows.forEach(r => { if (r.t.kind === 'in') return; const d = +String(r.t.day).slice(8, 10); parts[d <= 10 ? 0 : d <= 20 ? 1 : 2] += +r.t.amount || 0; });
    const mx = Math.max(1, ...parts), lab = AR() ? ['أول الشهر', 'نص الشهر', 'آخر الشهر'] : ['Early', 'Mid', 'Late'];
    b += `<div class="sh"><b>${AR() ? 'الشهر بأجزاء' : 'Month in parts'}</b></div><div style="display:flex;gap:10px;align-items:flex-end;height:120px;padding:0 6px">${parts.map((v, i) => `<div style="flex:1;text-align:center"><div class="num" style="font-weight:700;margin-bottom:4px">₪${N(v)}</div><div style="height:${Math.max(4, v / mx * 70)}px;background:${i === 2 ? 'var(--cr)' : 'var(--ol2)'};border-radius:10px 10px 4px 4px"></div><div class="mu" style="margin-top:4px">${lab[i]}</div></div>`).join('')}</div>`;
  }
  b += `<div class="sh"><b>${t('ops')}</b>${own ? '' : `<button class="lnk" data-a="excel">${t('excel')}</button>`}</div>`;
  b += rows.filter(r => !r.t.del).slice(0, 60).map(r => txr(r.t)).join('');
  if (!rows.length) b += `<div class="empty">${t('empty')}</div>`;
  if (own) b += `<div class="box mu" style="text-align:center">${t('myNote')}</div>`;
  return h + `<div class="sheet"><div class="grab"></div>${b}</div>`;
}

/* v77 «اطلب مصاري»: الطلبات بتنحفظ كرسالة بالبيت، والمدير بيوافق أو بيرفض */
const REQ = {list: [], mine: [], at: 0};
async function loadReq(force) {
  const l = S().link; if (!l || !window.Cloud || (!force && Date.now() - REQ.at < 20000)) return; REQ.at = Date.now();
  try {
    const rows = await Cloud.req('GET', '/rest/v1/messages?select=id,body,created_at&kind=eq.money_req&house_id=eq.' + l.house_id + '&order=created_at.desc&limit=30') || [];
    const uid = await Cloud.uid();
    REQ.list = rows; REQ.mine = rows.filter(r => r.body && r.body.uid === uid); render(true);
  } catch (e) {}
}
function askSheet() {
  const pn = sheet(head(AR() ? 'اطلب مصاري' : 'Ask for money') + `<input id="z77amt" class="price num" inputmode="decimal" style="width:100%;height:52px;margin:12px 0 8px;text-align:center;font-size:22px;border-radius:14px;border:1px solid var(--ln);background:var(--card)" placeholder="₪"><input id="z77why" class="price" style="width:100%;height:44px;margin-bottom:12px;text-align:start;padding:0 14px;border-radius:14px;border:1px solid var(--ln);background:var(--card)" placeholder="${AR() ? 'لشو؟ (اختياري)' : 'What for? (optional)'}"><button class="btn o" data-a="askok">${AR() ? 'ابعت الطلب' : 'Send request'}</button>`);
  setTimeout(() => { const i = pn.querySelector('#z77amt'); if (i) i.focus(); }, 150);
}
async function askSend() {
  const a = +String((root.querySelector('#z77amt') || {}).value || '').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)), why = (root.querySelector('#z77why') || {}).value || '';
  if (!(a > 0)) { toast(AR() ? 'اكتب المبلغ' : 'Type the amount'); return; }
  closeSheet();
  try {
    const l = S().link; await Cloud.rpc('ask_money', {p_house: l.house_id, p_amount: a, p_note: why || null});
    Cloud.queue({method: 'POST', path: '/functions/v1/notify', body: {house_id: l.house_id, roles: ['admin'], title: '💰 ' + (S().name || me().name || '') + (AR() ? ' بيطلب ₪' : ' asks for ₪') + a, body: why || (AR() ? 'لمصاريف البيت' : 'for house expenses'), url: '#wallet', tag: 'money'}}).catch(() => {});
    toast(AR() ? 'انبعت الطلب للمدير ✓' : 'Sent to the admin ✓'); loadReq(true);
  } catch (e) { toast(AR() ? 'ما زبط، جرّب كمان شوي' : 'Failed, try again'); }
}
async function answerReq(id, ok) {
  try {
    const r = await Cloud.rpc('answer_money', {p_id: id, p_ok: ok});
    if (r && r.uid) Cloud.queue({method: 'POST', path: '/functions/v1/notify', body: {house_id: r.house_id, to_user: r.uid, title: ok ? (AR() ? '✅ وافقوا على طلبك' : '✅ Request approved') : (AR() ? 'ما وافقوا على طلبك' : 'Request declined'), body: '₪' + r.amount, url: '#wallet', tag: 'money-ans'}}).catch(() => {});
    toast(ok ? '✅' : '✓'); loadReq(true);
  } catch (e) { toast(AR() ? 'ما زبط' : 'Failed'); }
}
/* v77 الإشعارات: كل واحد بيطفّي الأنواع اللي ما بدّه إياها + هدوء الليل */
const NK = [['food', ['الأكل', 'Food']], ['order', ['الطلبية', 'Order']], ['money', ['المصاري', 'Money']], ['family', ['العيلة', 'Family']]];
function notifSheet() {
  const n = Object.assign({off: [], quiet: true}, me().notif || {});
  const row = (k, lab, on) => `<button class="row" style="width:100%" data-a="ntog" data-x="${k}"><div class="t" style="text-align:start"><b>${lab}</b></div><span class="tg${on ? ' on' : ''}"></span></button>`;
  sheet(head(AR() ? 'الإشعارات' : 'Notifications') + NK.map(([k, l]) => row(k, l[AR() ? 0 : 1], !n.off.includes(k))).join('') + row('quiet', AR() ? '🌙 بالليل (11–7) استنى للصبح' : '🌙 Night (11pm–7am): wait till morning', n.quiet !== false) + `<div class="mu" style="margin-top:8px">${AR() ? 'التذكيرات والمؤقتات بتوصل دايماً' : 'Reminders and timers always come'}</div>`);
}
async function notifToggle(k) {
  const m = (S().mem || []).find(x => x.me); if (!m) return; const n = Object.assign({off: [], quiet: true}, m.notif || {});
  if (k === 'quiet') n.quiet = n.quiet === false; else n.off = n.off.includes(k) ? n.off.filter(z => z !== k) : n.off.concat(k);
  m.notif = n; A().save(); notifSheet();
  try { await Cloud.rpc('set_my_notif', {p_house: S().link.house_id, p_notif: n}); } catch (e) { toast(AR() ? 'ما انحفظ' : 'Not saved'); }
}
function asSheet() {
  sheet(head(AR() ? 'شوف التطبيق كأنك…' : 'View the app as…') + (S().mem || []).filter(m => !m.me).map((m, i) => `<button class="row" style="width:100%;text-align:start" data-a="asset" data-x="${(S().mem || []).indexOf(m)}"><span class="av">${notr((m.name || '?').slice(0, 2))}</span><div class="t"><b>${notr(m.name || '')}</b></div></button>`).join(''));
}
/* ================= العيلة ================= */
function rFam() {
  const ms = S().mem || [], adm = isAdmin();
  const h = `<div class="hero">${topBar()}<div class="sum"><div class="ring">${ring(1)}<div class="c"><div><div class="big num">${N(ms.length || 1)}</div><div class="sm">${t('members')}</div></div></div></div><div><div class="lab">${notr(houseName())}</div><div class="val w">${t('fam')}</div></div></div>
    <div class="acts">${act('users', t('invite'), 'invite', 1)}${act('home-01', t('houses'), 'houses')}${act('shield-user', t('roles'), 'roles')}${act('settings-01', t('settings'), 'settings')}</div></div>`;
  const tagTxt = m => { const tg = tagsOf(m), a = []; if (m.admin) a.push('👑 ' + t('admin')); if (tg.includes('cook')) a.push('🥘 ' + t('cook')); if (tg.includes('shop')) a.push('🛒 ' + t('shop')); if (!tg.length && !m.admin) a.push('😋 ' + t('eats')); a.push(m.admin || m.money === 'all' ? t('mAll') : m.money === 'none' ? t('mNone') : t('mOwn')); return a.join(' · '); };
  let b = `<div class="sh"><b>${t('members')}</b></div>`;
  b += ms.map((m, i) => `<button class="row" style="width:100%;text-align:start" data-a="member" data-x="${i}"><span class="av" style="width:44px;height:44px">${notr((m.name || '?').slice(0, 2))}</span><div class="t"><b>${notr(m.name || '—')}${m.me ? ` (${t('you')})` : ''}</b><div class="mu">${tagTxt(m)}</div></div>${adm && !m.me ? ic(AR() ? 'arrow-left-01' : 'arrow-right-01', 18, 'var(--mu)') : ''}</button>`).join('');
  if (!ms.length) b += `<div class="empty">${t('empty')}</div>`;
  return h + `<div class="sheet"><div class="grab"></div>${b}</div>`;
}




/* ================= الدفتر بتصميم النموذج: 4 أنواع + كيبورد المبلغ ================= */
const GRP = [{id: 'food', ar: 'سوق وأكل', en: 'Groceries', c: '#E0644B', ic: 'shopping-basket-01', cats: ['veg', 'meat', 'groc', 'bread', 'dairy'], rep: 'groc'},
  {id: 'bills', ar: 'فواتير', en: 'Bills', c: '#6F86FF', ic: 'invoice-03', cats: ['bills'], rep: 'bills'},
  {id: 'rest', ar: 'مطاعم', en: 'Dining', c: '#D9A43A', ic: 'restaurant-01', cats: ['out'], rep: 'out'},
  {id: 'other', ar: 'غيره', en: 'Other', c: '#7FCB6A', ic: 'tag-01', cats: ['kids', 'clean', 'other'], rep: 'other'}];
const mini = (p, c, warn) => `<svg width="22" height="22" viewBox="0 0 22 22"><circle cx="11" cy="11" r="8" stroke="rgba(255,255,255,.2)" stroke-width="3" fill="none"/><circle cx="11" cy="11" r="8" stroke="${warn ? '#fff' : c}" stroke-width="3" fill="none" stroke-dasharray="${Math.min(p, 1) * 50.3} 99" transform="rotate(-90 11 11)" stroke-linecap="round"/></svg>`;
const grpOf = t => t.kind === 'in' ? null : (GRP.find(g => g.cats.includes(t.cat)) || GRP[3]);
const gnm = g => AR() ? g.ar : g.en;
const limOf = g => { const W = Wallet.api, cb = (W.W().set || {}).cb || {}; return g.cats.reduce((a, k) => a + (+cb[k] || 0), 0); };
function moneySheet(kind, pre) {
  const W = Wallet.api, st = {a: pre ? String(pre.amount) : '', g: pre ? (grpOf(pre) || GRP[0]).id : 'food', note: pre ? pre.title : ''};
  const pn = sheet('');
  const draw = () => {
    const g = GRP.find(z => z.id === st.g);
    pn.innerHTML = `<div class="grab"></div>${head(pre && pre.id ? (AR() ? 'عدّل' : 'Edit') : kind === 'out' ? (AR() ? 'صرف جديد' : 'New expense') : (AR() ? 'إيداع' : 'Deposit'), kind === 'out' ? 'minus-sign-circle' : 'plus-sign-circle')}
    <div class="amtbig num">${st.a || '0'} <small>₪</small></div>
    ${kind === 'out' ? `<div class="lbl">${AR() ? 'على شو؟' : 'For what?'}</div><div class="opt">${GRP.map(x => `<button class="${st.g === x.id ? 'on' : ''}" data-m="c" data-x="${x.id}">${ic(x.ic, 16, st.g === x.id ? 'currentColor' : x.c)}${gnm(x)}</button>`).join('')}</div>` : ''}
    <div class="zin" style="margin-top:10px"><input id="mnote" placeholder="${AR() ? 'ملاحظة (اختياري): مثلاً خضرة من السوق' : 'Note (optional)'}" value="${esc(st.note)}"></div>
    <div class="kp num">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '.', 0, '⌫'].map(k => `<button data-m="k" data-x="${k}">${k}</button>`).join('')}</div>
    <button class="btn ${kind === 'out' ? 'y' : 'o'}" style="margin-top:10px" data-m="save">${AR() ? 'احفظ' : 'Save'}</button>`;
    const i2 = pn.querySelector('#mnote'); i2.oninput = () => { st.note = i2.value; };
  };
  pn.onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; const m = b.dataset.m, x = b.dataset.x;
    if (m === 'k') { if (x === '⌫') st.a = st.a.slice(0, -1); else if (st.a.length < 7 && !(x === '.' && st.a.includes('.'))) st.a += x; }
    if (m === 'c') st.g = x;
    if (m === 'save') { const a = +st.a; if (!a) { toast(AR() ? 'اكتب المبلغ' : 'Enter an amount'); return; }
      if (U.as) { toast(AR() ? 'هاي معاينة بس' : 'Preview only'); return; }
      const g = GRP.find(z => z.id === st.g), cat = kind === 'in' ? null : (pre && g.cats.includes(pre.cat) ? pre.cat : g.rep);
      const rec = Object.assign({id: W.uid(), day: W.todayK(), items: [], who: W.me(), shop: '', note: '', del: false}, pre || {}, {kind, cat, amount: a, title: (st.note || '').trim().slice(0, 60) || (kind === 'in' ? 'إيداع' : W.CAT[cat].n)});
      W.save(rec, pre && pre.id ? 'تعديل' : ''); closeSheet(); U.tab = 'ledger'; U.mon = 0; render();
      toast(kind === 'out' ? (AR() ? `انسجل ₪${N(a)} بـ«${gnm(g)}»` : `₪${N(a)} logged to ${gnm(g)}`) : (AR() ? `انضاف ₪${N(a)} للدفتر` : `₪${N(a)} added`)); return; }
    draw(); };
  draw();
}

function receipt() {
  if (U.as) { toast(AR() ? 'هاي معاينة بس' : 'Preview only'); return; }
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.setAttribute('capture', 'environment');
  inp.onchange = async () => { const f = inp.files && inp.files[0]; if (!f) return; const url = URL.createObjectURL(f);
    const pn = sheet(`${head(AR() ? 'صوّر الفاتورة' : 'Scan a receipt', 'camera-01')}<div class="vf"><img src="${url}"><div class="fr"></div><div class="scan"></div></div><div class="mu" style="text-align:center;margin-top:10px">${AR() ? 'زيتونة بتقرأ الفاتورة…' : 'Zaytouna is reading the receipt…'}</div>`);
    try { const b64 = await More.photoB64(f), r = await More.fn({op: 'receipt_photo', image: b64, mime: 'image/jpeg'}, 70000);
      if (!pn.isConnected) return;
      if (!r || !r.ok) { closeSheet(); toast(r && r.err === 'limit' ? (AR() ? 'خلص حد زيتونة اليوم' : 'Daily limit reached') : (AR() ? 'ما قدرت أقرأها · سجّلها بإيدك' : 'Couldn’t read it · enter it by hand')); setTimeout(() => moneySheet('out'), 350); return; }
      const g = GRP.find(z => z.id === r.cat) || GRP[3];
      closeSheet(); setTimeout(() => moneySheet('out', {kind: 'out', cat: g.rep, amount: r.amount, title: r.title || r.shop || '', shop: r.shop || '', items: (r.items || []).map(i => ({n: i.n, q: 1, u: null, p: i.t || null, t: i.t || 0})), note: '📷 من صورة الفاتورة'}), 350);
    } catch (e) { closeSheet(); toast(AR() ? 'ما في نت هلأ · سجّلها بإيدك' : 'Offline · enter it by hand'); setTimeout(() => moneySheet('out'), 350); } };
  inp.click();
}

function reports() {
  const W = Wallet.api, m = W.addM(W.curM(), -U.mon), P = W.period(m), cur = U.mon === 0, MN = AR() ? W.MONTHS[+m.slice(5, 7) - 1] : m;
  const y = +m.slice(0, 4), mo = +m.slice(5, 7), len = new Date(y, mo, 0).getDate(), upto = cur ? new Date().getDate() : len;
  const out = (P.rows || []).map(r => r.t).filter(x => !x.del && x.kind !== 'in'), dayOf = x => +String(x.day).slice(8, 10);
  const total = GRP.reduce((a, g) => a + limOf(g), 0) || (P.open + P.inn) || 1;
  const cum = []; let acc = 0; for (let d = 1; d <= upto; d++) { acc += out.filter(x => dayOf(x) === d).reduce((a, b) => a + (+b.amount || 0), 0); cum.push(acc); }
  const Wd = 330, H = 140, mx = Math.max(total, acc * 1.1, 1), X = d => (AR() ? Wd - (d / len) * Wd : (d / len) * Wd), Y = v => H - v / mx * H;
  const path = cum.map((v, i) => `${i ? 'L' : 'M'}${X(i + 1).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
  const fc = cur && upto ? Math.round(acc / upto * len) : acc;
  const seg = [[1, 10], [11, 20], [21, len]].map(([a, b]) => out.filter(x => dayOf(x) >= a && dayOf(x) <= b).reduce((s2, x) => s2 + (+x.amount || 0), 0));
  const segN = AR() ? ['أول الشهر', 'نص الشهر', 'آخر الشهر'] : ['Early', 'Mid', 'End'];
  const pm = W.addM(m, -1), pp = W.period(pm), prevOut = (pp.rows || []).map(r => r.t).filter(x => !x.del && x.kind !== 'in' && dayOf(x) <= upto).reduce((a, b) => a + (+b.amount || 0), 0);
  const byg = {}; out.forEach(x => { const g = grpOf(x); byg[g.id] = (byg[g.id] || 0) + (+x.amount || 0); });
  const mxc = Math.max(1, ...GRP.map(g => Math.max(byg[g.id] || 0, limOf(g))));
  const who = {}; out.forEach(x => { who[x.who || '—'] = (who[x.who || '—'] || 0) + (+x.amount || 0); });
  const big = out.slice().sort((a, b) => b.amount - a.amount).slice(0, 3);
  sheet(`${head((AR() ? 'تقرير ' : 'Report · ') + MN, 'file-chart-line')}
  <button class="btn o" style="margin-bottom:4px" data-a="excel">${ic('share-08', 18, '#fff')}${AR() ? 'صدّر التقرير Excel' : 'Export to Excel'} · ${MN}</button>
  <div class="box"><div class="mu">${cur ? (AR() ? 'صرفتوا لهلأ' : 'Spent so far') : (AR() ? 'صرفتوا بالشهر' : 'Spent in month')}</div><div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap"><b class="num" style="font-size:34px">₪${N(acc)}</b>${prevOut ? `<span class="num" style="color:${acc < prevOut ? '#4E9A38' : 'var(--rd)'};font-weight:700;font-size:13px">${acc < prevOut ? '↓' : '↑'} ₪${N(Math.abs(Math.round(prevOut - acc)))} ${AR() ? 'عن ' + W.MONTHS[+pm.slice(5, 7) - 1] : 'vs ' + pm}</span>` : ''}</div>
  <svg width="100%" viewBox="0 -6 ${Wd} ${H + 24}" style="margin-top:10px;overflow:visible">
   <line x1="${X(0)}" y1="${Y(0)}" x2="${X(len)}" y2="${Y(total)}" stroke="var(--mu)" stroke-dasharray="4 5" stroke-width="1.5"/>
   ${[10, 20].map(d => `<line x1="${X(d)}" y1="0" x2="${X(d)}" y2="${H}" stroke="var(--ln)" stroke-width="1.5"/>`).join('')}
   <path d="${path}" fill="none" stroke="#D9A43A" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"/>
   ${cur && upto ? `<line x1="${X(upto)}" y1="${Y(acc)}" x2="${X(len)}" y2="${Y(fc)}" stroke="#D9A43A" stroke-width="2.5" stroke-dasharray="3 5" stroke-linecap="round"/><circle cx="${X(upto)}" cy="${Y(acc)}" r="5" fill="#D9A43A"/>` : ''}
   ${[[1, '1'], [10, '10'], [20, '20'], [len, String(len)]].map(([d, l]) => `<text x="${X(d)}" y="${H + 16}" font-size="11" fill="var(--mu)" text-anchor="middle" font-family="Cai">${l}</text>`).join('')}
  </svg>
  <div class="mu" style="display:flex;gap:12px;flex-wrap:wrap"><span><b style="color:#D9A43A">━</b> ${AR() ? 'صرفكم' : 'Spending'}</span><span>┅ ${AR() ? 'المسموح' : 'Budget pace'}</span>${cur ? `<span>${AR() ? 'متوقع آخر الشهر' : 'Projected'} <b class="num" style="color:var(--ink)">₪${N(fc)}</b></span>` : ''}</div></div>
  <div class="sh"><b>${AR() ? 'أول ونص وآخر الشهر' : 'Early · mid · end of month'}</b></div>
  <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:6px">${seg.map((v, i) => { const inprog = cur && ((i === 0 && upto <= 10) || (i === 1 && upto > 10 && upto <= 20) || (i === 2 && upto > 20)); const exp = Math.round(total * (i < 2 ? 10 : len - 20) / len); return `<div class="box" style="margin:0;padding:11px;${inprog ? 'outline:2px dashed var(--go)' : ''}"><div class="mu">${segN[i]}</div><div class="mu num" style="font-size:11px">${i === 0 ? '1–10' : i === 1 ? '11–20' : '21–' + len}</div><b class="num" style="font-size:21px;display:block;margin-top:4px">₪${N(v)}</b><div class="num" style="font-size:11.5px;font-weight:700;color:${v > exp ? 'var(--rd)' : '#4E9A38'}">${inprog ? (AR() ? 'لسا ماشي' : 'in progress') : (v > exp ? '↑ ' : '↓ ') + '₪' + N(Math.abs(exp - v))}</div></div>`; }).join('')}</div>
  <div class="sh"><b>${AR() ? 'حسب النوع' : 'By category'}</b></div>
  <div class="bars">${GRP.map(g => { const v = byg[g.id] || 0, l = limOf(g); return `<div><span class="num" style="color:var(--ink)">₪${N(v)}</span><i style="height:${v / mxc * 100}px;background:${g.c};${l && v > l ? 'outline:2px solid var(--rd)' : ''}"></i>${gnm(g)}${l ? `<div class="num" style="font-weight:600">/ ${N(l)}</div>` : ''}</div>`; }).join('')}</div>
  <div class="sh"><b>${AR() ? 'مين صرف' : 'Who spent'}</b></div>${Object.keys(who).sort((a, b) => who[b] - who[a]).map(k => `<div class="row"><span class="av" style="width:34px;height:34px;font-size:13px">${esc(k.slice(0, 2))}</span><div class="t"><b>${notr(k)}</b><div style="height:6px;border-radius:3px;background:var(--chip);margin-top:5px;overflow:hidden"><i style="display:block;height:100%;width:${who[k] / Math.max(1, acc) * 100}%;background:var(--ol2)"></i></div></div><span class="amt num">₪${N(who[k])}</span></div>`).join('') || `<div class="empty">${t('empty')}</div>`}
  <div class="sh"><b>${AR() ? 'أكبر 3 مصاريف' : 'Top 3 expenses'}</b></div>${big.map(txr).join('')}
  ${cur && acc ? `<div class="box" style="display:flex;gap:10px;align-items:center;background:#F4C95D2e">${LOGO(34)}<div style="font-size:13.5px;font-weight:600;line-height:1.6">${AR() ? `إذا كمّلتوا هيك بتخلصوا الشهر على <b class="num">₪${N(fc)}</b>${fc > total ? ' · يعني بتزيدوا' : ` · وبيضل معكم <b class="num">₪${N(total - fc)}</b>`}.` : `At this pace you’ll end at <b class="num">₪${N(fc)}</b>${fc > total ? ' · over budget' : ` · <b class="num">₪${N(total - fc)}</b> left`}.`}</div></div>` : ''}`);
}
function txSheet(id) {
  const W = Wallet.api, x = W.W().tx.find(z => String(z.id) === String(id)); if (!x) return;
  const g = grpOf(x), mine = x.who === W.me(), can = money() === 'all' || mine;
  sheet(`${head(esc(x.title || ''))}<div class="box" style="text-align:center"><div class="amtbig num" style="font-size:44px">${x.kind === 'in' ? '+' : '−'}₪${N(x.amount)}</div><div class="mu"><span class="num">${esc(x.day || '')}</span> · ${notr(x.who || '')}${g ? ' · ' + gnm(g) : ''}</div>${(x.items || []).length ? `<div class="tags" style="justify-content:center;margin-top:8px">${x.items.map(i => `<span class="tag">${esc(i.n)}${i.t ? ' <span class="num">₪' + N(i.t) + '</span>' : ''}</span>`).join('')}</div>` : ''}${x.shop ? `<div class="mu" style="margin-top:6px">${esc(x.shop)}</div>` : ''}</div>
  ${can ? `<div style="display:flex;gap:8px;margin-top:12px"><button class="btn g" data-a="txedit" data-x="${esc(String(x.id))}">${ic('edit-02', 18)}${AR() ? 'عدّل' : 'Edit'}</button><button class="btn r" data-a="txdel" data-x="${esc(String(x.id))}">${ic('delete-02', 18, '#fff')}${AR() ? 'احذف' : 'Delete'}</button></div>` : ''}`);
}
function catSheet(gid) {
  const W = Wallet.api, g = GRP.find(z => z.id === gid); if (!g) return;
  const draw = () => { const P = W.period(W.addM(W.curM(), -U.mon)), rows = (P.rows || []).filter(r => !r.t.del && r.t.kind !== 'in' && g.cats.includes(r.t.cat)), s = rows.reduce((a, r) => a + (+r.t.amount || 0), 0), l = limOf(g), adm = isAdmin();
    return `<div class="grab"></div>${head(gnm(g), g.ic)}<div class="box"><div style="display:flex;align-items:baseline;gap:6px"><b class="num" style="font-size:34px">₪${N(s)}</b>${l ? `<span class="mu num">/ ₪${N(l)} · ${AR() ? 'باقي' : 'left'} ₪${N(Math.max(0, l - s))}</span>` : ''}</div>${l ? `<div style="height:9px;border-radius:5px;background:var(--chip);margin-top:8px;overflow:hidden"><i style="display:block;height:100%;width:${Math.min(100, s / l * 100)}%;background:${s / l > .8 ? 'var(--rd)' : g.c}"></i></div>` : ''}
    ${adm ? `<div style="display:flex;align-items:center;gap:8px;margin-top:12px"><span class="mu" style="flex:1">${AR() ? 'حد الشهر' : 'Monthly limit'}</span><button class="chip" data-m="l" data-x="-50">−50</button><b class="num">₪${N(l)}</b><button class="chip" data-m="l" data-x="50">+50</button></div>` : ''}</div>
    ${rows.slice().reverse().map(r => txr(r.t)).join('') || `<div class="empty">${AR() ? 'ما في عمليات' : 'No transactions'}</div>`}`; };
  const pn = sheet(''); pn.innerHTML = draw();
  pn.onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; const cb = (W.W().set || {}).cb || {}, nv = Math.max(0, (+cb[g.rep] || 0) + (+b.dataset.x)); W.setBudget(g.rep, nv); pn.innerHTML = draw(); render(true); };
}
function txr(x) {
  const g = grpOf(x);
  return `<button class="row fade" style="width:100%;text-align:start" data-a="tx" data-x="${esc(String(x.id))}"><span class="icn" style="${x.kind === 'in' ? 'background:#3F6A22;' : ''}">${ic(x.kind === 'in' ? 'plus-sign-circle' : g.ic, 20, x.kind === 'in' ? '#fff' : g.c)}</span><div class="t"><b>${esc(x.title || '')}</b>${(x.items || []).length ? `<div class="tags">${x.items.slice(0, 3).map(i => `<span class="tag">${esc(i.n)}</span>`).join('')}${x.items.length > 3 ? `<span class="tag num">+${x.items.length - 3}</span>` : ''}</div>` : ''}<div class="mu"><span class="num">${esc((x.day || '').slice(5).split('-').reverse().join('/'))}</span>${x.who ? ' · ' + esc(x.who) : ''}${/🎙️/.test(x.note || '') ? ' · ' + (AR() ? 'بالصوت' : 'by voice') : ''}</div></div><span class="amt num${x.kind === 'in' ? ' in' : ''}">${x.kind === 'in' ? '+' : '−'}₪${N(x.amount)}</span></button>`;
}


/* ================= الوصفة ووضع الطبخ (زي النموذج) ================= */
const dishImg = n => { const d = DISHES.find(z => z.ar === n || n.includes(z.ar)); return photoSide(n) || (d ? 'z77/w/' + d.id + '.webp' : ''); };
async function recipePage(arg) {
  const name = typeof arg === 'string' ? arg : (arg && arg.data && arg.data.name) || '', p = page('');
  const shell = (body, R) => { const im = dishImg((R && (R.name_ar || R.name)) || name); p.innerHTML = `<div style="position:relative;height:290px;background:var(--hero)">${im ? `<img src="${im}" style="width:100%;height:100%;object-fit:${photoSide((R && (R.name_ar || R.name)) || name) ? 'cover' : 'contain'}">` : ''}<div style="position:absolute;inset:0;background:linear-gradient(0deg,rgba(0,0,0,.65),transparent 55%)"></div><button class="ibtn" style="position:absolute;top:calc(env(safe-area-inset-top,0px) + 16px);inset-inline-start:16px;background:rgba(0,0,0,.35)" data-a="back">${ic(AR() ? 'arrow-right-01' : 'arrow-left-01', 20, '#fff')}</button><div style="position:absolute;bottom:34px;inset-inline-start:18px;color:#fff"><div style="font-size:30px;font-weight:700">${esc(dishName((R && R.name) || name || (AR() ? 'الوصفة' : 'Recipe')))}</div>${R ? `<div style="opacity:.8;font-size:13px">${R.url ? (/youtu/.test(R.url) ? (AR() ? 'من يوتيوب' : 'From YouTube') : (AR() ? 'من موقع' : 'From a site')) : (AR() ? 'وصفة البيت' : 'House recipe')}${R.serves ? ` · <span class="num">${N(R.serves)}</span> ${AR() ? 'أشخاص' : 'people'}` : ''}${R.time ? ' · ' + esc(R.time) : ''}</div>` : ''}</div></div><div class="pgb">${body}</div>`; };
  shell(`<div class="empty">${AR() ? 'بجهّزلك الوصفة… 🍲' : 'Getting the recipe ready… 🍲'}</div>`);
  const r = arg && arg.data ? {recipe: arg.data} : await More.recipeData(arg); if (!p.isConnected) return;
  if (!r.recipe) { shell(`<div class="empty">${r.err === 'link' ? (AR() ? 'الوصفات بدها ربط البيت والنت 📶' : 'Recipes need the home link and internet 📶') : r.err === 'no_recipe' ? (AR() ? 'ما لقيت وصفة واضحة' : 'No clear recipe found') : (AR() ? 'ما قدرت أجيب الوصفة هلّق 📶 جرّب كمان شوي' : 'Couldn’t get the recipe now 📶 try again shortly')}</div>`); return; }
  const R = r.recipe, have = (R.ingredients || []).map(x => !More.pantryMissing(x.n));
  const draw = () => { const n = have.filter(Boolean).length;
    shell(`<div class="sh"><b>${AR() ? 'المكوّنات' : 'Ingredients'}</b><span class="lnk">${AR() ? `عندك ${N(n)} من ${N(have.length)}` : `${N(n)} of ${N(have.length)} in`}</span></div>
    ${(R.ingredients || []).map((g, i) => `<button class="row" style="width:100%;text-align:start" data-a="ing" data-x="${i}"><span class="ck${have[i] ? ' on' : ''}">${have[i] ? ic('checkmark-circle-01', 16, '#fff') : ''}</span><div class="t"><b>${esc(g.n)}</b></div><span class="mu num">${esc([g.q, g.u].filter(Boolean).join(' '))}</span>${have[i] ? '' : More.onList(g.n) ? `<span class="tag">${AR() ? 'بالطلبية' : 'In order'}</span>` : `<span class="nf">${AR() ? 'مش عنا' : 'Missing'}</span>`}</button>`).join('')}
    <button class="btn g" style="margin-top:12px" data-a="addmiss">${ic('shopping-cart-check-01', 20)}${AR() ? 'زيد الناقص عالطلبية' : 'Add missing to order'}</button>
    <div class="sh"><b>${AR() ? 'الخطوات' : 'Steps'}</b><span class="lnk num">${N((R.steps || []).length)}</span></div>${(R.steps || []).map((st, i) => `<div class="row"><span class="icn num" style="width:34px;height:34px;font-weight:700">${N(i + 1)}</span><div class="t" style="font-size:14.5px">${esc(st.t)}</div>${st.min > 0 ? `<span class="tag num">${N(st.min)} ${AR() ? 'د' : 'min'}</span>` : ''}</div>`).join('')}
    ${R.note ? `<div class="box"><b>${AR() ? 'ملاحظة الشيف' : 'Chef’s note'}</b><div class="mu" style="margin-top:4px">${esc(R.note)}</div></div>` : ''}
    <div style="display:flex;gap:8px;margin-top:14px"><button class="btn g" data-a="rsave">${ic('book-open-01', 18)}${AR() ? 'احفظها' : 'Save'}</button><button class="btn g" data-a="rsend">${ic('share-08', 18)}${AR() ? 'ابعتها للبيت' : 'Send to home'}</button></div>
    <button class="btn y" style="margin-top:10px" data-a="cookgo2">${ic('fire', 20, '#22261C')}${AR() ? 'ابدأ الطبخ' : 'Start cooking'}</button>`, R); };
  p.onclick = async e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
    if (a === 'ing') { e.stopPropagation(); have[+b.dataset.x] = !have[+b.dataset.x]; const y = p.scrollTop; draw(); p.scrollTop = y; }
    if (a === 'addmiss') { e.stopPropagation(); const k = More.addMissing((R.ingredients || []).filter((x, i) => !have[i]).map(x => x.n)); toast(k ? (AR() ? `زدت ${N(k)} عالطلبية 🛒` : `Added ${N(k)} to the order 🛒`) : (AR() ? 'ما في إشي ناقص 👌' : 'Nothing missing 👌')); const y = p.scrollTop; draw(); p.scrollTop = y; }
    if (a === 'rsave') { e.stopPropagation(); try { await More.recipeSave(R); toast(AR() ? 'انحفظت 📖' : 'Saved 📖'); } catch (e2) { toast(AR() ? 'بدها نت 📶' : 'Needs internet 📶'); } }
    if (a === 'rsend') { e.stopPropagation(); toast((await More.recipeSend(R)) ? (AR() ? 'وصلت 📖' : 'Sent 📖') : (AR() ? 'بدها ربط البيت' : 'Needs the home link')); }
    if (a === 'cookgo2') { e.stopPropagation(); cook(R); } };
  draw();
}
let cookT = null;
const fmt2 = sec => String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
function cook(R) {
  const steps = R.steps || []; if (!steps.length) { toast(AR() ? 'ما في خطوات' : 'No steps'); return; }
  let i = 0, left = 0, run = false; const im = dishImg(R.name_ar || R.name);
  const el2 = document.createElement('div'); el2.className = 'cook'; root.querySelector('.zapp').appendChild(el2);
  const end = () => { clearInterval(cookT); el2.classList.remove('show'); setTimeout(() => el2.remove(), 350); };
  const draw = () => { const st = steps[i]; left = Math.round((st.min || 0) * 60); run = false; clearInterval(cookT);
    el2.innerHTML = `<div class="media">${im ? `<img src="${im}" style="width:100%;height:100%;object-fit:${photoSide(R.name_ar || R.name) ? 'cover' : 'contain'}">` : ''}<button class="ibtn" style="position:absolute;top:calc(env(safe-area-inset-top,0px) + 16px);inset-inline-end:16px;z-index:2;background:rgba(0,0,0,.4)" data-c="x">${ic('cancel-01', 20, '#fff')}</button></div>
    <div class="bd2"><div class="prog">${steps.map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div><div class="mu" style="color:rgba(255,255,255,.6)">${AR() ? 'خطوة' : 'Step'} <span class="num">${N(i + 1)}/${N(steps.length)}</span> · ${esc(dishName(R.name))}</div><div class="stp">${esc(st.t)}</div>
    ${st.min > 0 ? `<div class="tmr"><span class="tm num" id="tm">${fmt2(left)}</span><div class="grow"></div><button class="btn y sm" data-c="t">${ic('play', 16, '#22261C')}${AR() ? 'شغّل المؤقت' : 'Start timer'}</button></div>` : ''}
    <div class="grow"></div><div style="display:flex;gap:8px;padding-bottom:calc(20px + env(safe-area-inset-bottom,0px))"><button class="btn" style="background:rgba(255,255,255,.1);color:#fff;width:auto;padding:14px 20px" data-c="p">${AR() ? 'رجوع' : 'Back'}</button><button class="btn y" data-c="n">${i === steps.length - 1 ? (AR() ? 'خلصنا · صحتين' : 'Done · Enjoy') : (AR() ? 'الخطوة الجاي' : 'Next step')}</button></div></div>`; };
  el2.onclick = e => { const b = e.target.closest('[data-c]'); if (!b) return; e.stopPropagation(); const c = b.dataset.c;
    if (c === 'x') end();
    if (c === 'n') { if (i < steps.length - 1) { i++; draw(); } else { end(); toast(AR() ? 'صحتين 🍲' : 'Enjoy 🍲'); } }
    if (c === 'p' && i > 0) { i--; draw(); }
    if (c === 't') { run = !run; b.innerHTML = run ? `${ic('pause', 16, '#22261C')}${AR() ? 'وقّف' : 'Pause'}` : `${ic('play', 16, '#22261C')}${AR() ? 'كمّل' : 'Resume'}`; clearInterval(cookT);
      if (run) { if (left === Math.round((steps[i].min || 0) * 60)) try { More.timerStart(left / 60, R.name + ' · ' + (i + 1)); } catch (e3) {}
        cookT = setInterval(() => { left = Math.max(0, left - 1); const tm = el2.querySelector('#tm'); if (tm) tm.textContent = fmt2(left); if (!left) { clearInterval(cookT); toast(AR() ? 'خلص المؤقت ⏰' : 'Timer done ⏰'); } }, 1000); } } };
  draw(); requestAnimationFrame(() => el2.classList.add('show'));
}



async function missingSheet() {
  const A0 = A(), e = (S().plan[A0.keyOf(A0.today())] || {})[mealNow()];
  if (!e || !e.food || e.how === 'closed') { toast(AR() ? 'اختاروا أكلة اليوم أول' : 'Pick today’s dish first'); return; }
  const pn = sheet(head((AR() ? 'شو ناقص لطبخة ' : 'Missing for ') + esc(dishName(e.food)), 'shopping-cart-check-01') + `<div class="empty">${AR() ? 'بجهّز المكونات… 🍲' : 'Getting the ingredients… 🍲'}</div>`);
  const r = await More.recipeData(e.food); if (!pn.isConnected) return;
  if (!r.recipe) { pn.innerHTML = `<div class="grab"></div>${head(esc(dishName(e.food)))}<div class="empty">${AR() ? 'ما قدرت أجيب المكونات هلّق 📶' : 'Couldn’t get the ingredients now 📶'}</div>`; return; }
  const I = r.recipe.ingredients || [], miss = I.map(x => More.pantryMissing(x.n));
  const draw = () => { pn.innerHTML = `<div class="grab"></div>${head((AR() ? 'شو ناقص لطبخة ' : 'Missing for ') + esc(dishName(e.food)), 'shopping-cart-check-01')}<div class="mu">${AR() ? 'علّم اللي مش عنا وبنزيده عالطلبية' : 'Mark what you don’t have and we’ll add it to the order'}</div>
    ${I.map((g, i) => `<button class="row" style="width:100%;text-align:start" data-m="${i}">${miss[i] ? `<span class="nf">${AR() ? 'مش عنا' : 'Missing'}</span>` : `<span class="ck on">${ic('checkmark-circle-01', 16, '#fff')}</span>`}<div class="t"><b>${esc(g.n)}</b></div><span class="mu num">${esc([g.q, g.u].filter(Boolean).join(' '))}</span></button>`).join('')}
    <button class="btn y" style="margin-top:12px" data-m="add">${ic('shopping-cart-check-01', 18, '#22261C')}${AR() ? `زيد ${N(miss.filter(Boolean).length)} عالطلبية` : `Add ${N(miss.filter(Boolean).length)} to the order`}</button>`; };
  pn.onclick = ev => { const b = ev.target.closest('[data-m]'); if (!b) return; if (b.dataset.m === 'add') { if (U.as) return; const k = More.addMissing(I.filter((x, i) => miss[i]).map(x => x.n)); closeSheet(); toast(k ? (AR() ? `زدت ${N(k)} عالطلبية 🛒` : `Added ${N(k)} 🛒`) : (AR() ? 'ما في إشي ناقص 👌' : 'Nothing missing 👌')); render(true); return; } miss[+b.dataset.m] = !miss[+b.dataset.m]; draw(); };
  draw();
}

/* ================= مخزن المطبخ «شو خلص» (زي النموذج: ranout) ================= */
function pantryPage() {
  const p = page(''); let q = '';
  const st = n => ((S().pantry || {})[n] || {}).s || 'ok';
  const lab = {ok: AR() ? 'موجود' : 'In stock', low: AR() ? 'قرّب يخلص' : 'Running low', out: AR() ? 'خلص' : 'Out'};
  const col = {ok: 'var(--chip)', low: '#F4C95D', out: 'var(--rd)'};
  const draw = () => {
    const all = (Extras.items ? Extras.items() : []), miss = all.filter(x => st(x.n) !== 'ok');
    const L = q ? all.filter(x => x.n.includes(q) || (dishName(x.n) || '').toLowerCase().includes(q.toLowerCase())) : null;
    const cats = {}; (L || all).forEach(x => { (cats[x.c] = cats[x.c] || []).push(x); });
    const chip = x => `<button class="chip" style="background:${col[st(x.n)]};${st(x.n) === 'out' ? 'color:#fff' : ''}" data-m="cy" data-x="${esc(x.n)}" data-c="${esc(x.c)}">${esc(dishName(x.n))}${st(x.n) !== 'ok' ? ' · ' + lab[st(x.n)] : ''}</button>`;
    p.innerHTML = `${pgHead(AR() ? 'شو خلص بالبيت' : 'What ran out', AR() ? 'كبسة على الصنف: موجود ← قرّب يخلص ← خلص · وبينضاف للطلبية لحاله' : 'Tap an item: in stock → low → out · it goes to the order by itself')}<div class="pgb">
      <div class="zin" style="margin-top:0">${ic('search-01', 18, 'var(--mu)')}<input id="pq" placeholder="${AR() ? 'دوّر: كمون، رز، سائل جلي…' : 'Search: cumin, rice, dish soap…'}" value="${esc(q)}"></div>
      ${!q ? `<div class="sh"><b>${AR() ? 'ناقص هلأ' : 'Missing now'}</b><span class="lnk num">${N(miss.length)}</span></div>${miss.length ? `<div class="opt">${miss.map(chip).join('')}</div>` : `<div class="empty">${AR() ? 'كل إشي موجود 👌' : 'Nothing ran out 👌'}</div>`}` : ''}
      ${Object.keys(cats).map(c => `<div class="sh"><b>${esc(trCat(c))}</b></div><div class="opt">${cats[c].map(chip).join('')}</div>`).join('')}
      <button class="btn g" style="margin-top:14px" data-m="custom">${ic('add-01', 18)}${AR() ? 'صنف مش بالرف' : 'Item not on the shelf'}</button></div>`;
    const i2 = p.querySelector('#pq'); i2.oninput = () => { q = i2.value.trim(); const pos = i2.selectionStart; draw(); const i3 = p.querySelector('#pq'); i3.focus(); try { i3.setSelectionRange(pos, pos); } catch (e) {} };
  };
  p.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; e.stopPropagation();
    if (U.as) { toast(AR() ? 'هاي معاينة بس' : 'Preview only'); return; }
    if (b.dataset.m === 'cy') { const n = b.dataset.x, nx = {ok: 'low', low: 'out', out: 'ok'}[st(n)]; Extras.setStatus(n, nx, b.dataset.c); const y = p.scrollTop; draw(); p.scrollTop = y; toast(nx === 'ok' ? (AR() ? `«${n}» موجود` : `“${dishName(n)}” in stock`) : (AR() ? `«${n}» ${lab[nx]} · عالطلبية 🛒` : `“${dishName(n)}” ${lab[nx]} · added to order 🛒`)); }
    if (b.dataset.m === 'custom') { const n = (prompt(AR() ? 'شو الصنف؟' : 'Which item?') || '').trim(); if (!n) return; const s0 = S(); s0.pcustom = s0.pcustom || []; if (!s0.pcustom.some(x => x.t === n)) s0.pcustom.push({t: n, c: '➕ أصنافنا'}); Extras.setStatus(n, 'out', '➕ أصنافنا', true); draw(); }
  });
  draw();
}
const trCat = c => AR() ? c : ((window.Z77_TR2 || {})[c.replace(/^[^\u0600-\u06FF]+/, '').trim()] || c);


/* ================= الأسعار (زي النموذج: pricesSheet) ================= */
async function pricesPage() {
  const p = page(''); let q = '', L = More.priceList() || [];
  const draw = () => { const est = More.estimate(L), R = L.filter(x => !q || (x.item || '').includes(q)).sort((a, b) => String(b.at || '').localeCompare(String(a.at || '')));
    p.innerHTML = `${pgHead(AR() ? 'الأسعار' : 'Prices', AR() ? 'آخر أسعار من مشترياتكم ومصادركم · ومقارنة بالمرة اللي قبل' : 'Latest prices from your purchases and sources, vs. last time')}<div class="pgb">
    <div class="box" style="margin-top:0;display:flex;align-items:center;gap:12px">${ic('shopping-cart-check-01', 26, 'var(--ol2)')}<div class="t"><div class="mu">${AR() ? 'الطلبية تقريباً' : 'Your order, roughly'}</div><b class="num" style="font-size:26px">₪${N(est.sum)}</b><div class="mu">${AR() ? `من ${N(est.known)} صنف إلهم سعر من ${N(est.total)}` : `${N(est.known)} of ${N(est.total)} items have a price`}</div></div></div>
    <div class="zin">${ic('search-01', 18, 'var(--mu)')}<input id="prq" placeholder="${AR() ? 'قديش…' : 'How much…'}" value="${esc(q)}"></div>
    ${R.map(x => `<div class="row"><div class="t"><b>${esc(dishName(x.item))}</b>${x.unit ? `<div class="mu">${AR() ? 'لكل' : 'per'} ${esc(dishName(x.unit))}</div>` : ''}</div>${x.prev && x.prev !== x.price ? `<span class="tag num" style="color:${x.price < x.prev ? '#4E9A38' : 'var(--rd)'}">${x.price < x.prev ? '↓' : '↑'} ${N(Math.abs(Math.round((x.price - x.prev) * 100) / 100))}</span>` : ''}<span class="amt num">₪${N(x.price)}</span></div>`).join('') || `<div class="empty">${AR() ? 'لسا ما في أسعار. قول لزيتونة «جبت بندورة بـ5» أو زيد مصدر تحت 👇' : 'No prices yet. Tell Zaytouna “got tomatoes for 5” or add a source below 👇'}</div>`}
    <div class="sh"><b>${AR() ? 'زيد أسعار' : 'Add prices'}</b></div>
    <div class="zin" style="margin-top:0"><input id="pn" placeholder="${AR() ? 'الصنف' : 'Item'}"></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px"><div class="zin" style="min-width:0"><input id="pp" inputmode="decimal" placeholder="${AR() ? 'السعر' : 'Price'}"></div><div class="zin" style="min-width:0"><input id="pu" placeholder="${AR() ? 'الوحدة (كيلو…)' : 'Unit (kg…)'}"></div></div>
    <button class="btn g" style="margin-top:8px" data-m="save">${AR() ? 'احفظ السعر' : 'Save price'}</button>
    <button class="btn y" style="margin-top:8px" data-m="photo">${ic('camera-01', 18, '#22261C')}${AR() ? 'صوّر لوحة أسعار أو فاتورة' : 'Photograph a price board or receipt'}</button>
    <div class="zin"><input id="purl" placeholder="${AR() ? 'رابط موقع أسعار (بنقرأه كل يوم)' : 'Price site link (we read it daily)'}"></div>
    <button class="btn g" style="margin-top:8px" data-m="url">${ic('share-08', 18)}${AR() ? 'زيد الموقع' : 'Add the site'}</button></div>`;
    const i2 = p.querySelector('#prq'); i2.oninput = () => { q = i2.value.trim(); draw(); const i3 = p.querySelector('#prq'); i3.focus(); i3.setSelectionRange(q.length, q.length); }; };
  p.addEventListener('click', async e => { const b = e.target.closest('[data-m]'); if (!b) return; e.stopPropagation(); if (U.as) { toast(AR() ? 'هاي معاينة بس' : 'Preview only'); return; }
    const m = b.dataset.m;
    if (m === 'save') { const n = p.querySelector('#pn').value.trim(), pr = parseFloat(AR_DIG(p.querySelector('#pp').value)), u = p.querySelector('#pu').value.trim(); if (!n || !(pr > 0)) { toast(AR() ? 'اكتب الصنف والسعر' : 'Enter item and price'); return; } More.priceSave(n, pr, u, 'hand'); L = More.priceList() || L; draw(); toast(AR() ? 'انحفظ 🏷️' : 'Saved 🏷️'); }
    if (m === 'photo') { const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*'; inp.onchange = async () => { const f = inp.files && inp.files[0]; if (!f) return; toast(AR() ? 'عم بقرأ الصورة…' : 'Reading the photo…'); try { const b64 = await More.photoB64(f), r = await More.fn({op: 'price_photo', image: b64, mime: 'image/jpeg'}, 70000); toast(r && r.items && r.items.length ? (AR() ? `قرأت ${N(r.items.length)} سعر ✓` : `Read ${N(r.items.length)} prices ✓`) : (AR() ? 'ما قدرت أقرأ أسعار من الصورة' : 'Couldn’t read prices from the photo')); L = await More.pricesLoad(); if (p.isConnected) draw(); } catch (e2) { toast(AR() ? 'ما في نت هلأ' : 'No internet now'); } }; inp.click(); }
    if (m === 'url') { const u = p.querySelector('#purl').value.trim(); if (!/^https?:\/\//.test(u)) { toast(AR() ? 'الصق رابط كامل' : 'Paste a full link'); return; } toast(AR() ? 'عم بقرأه…' : 'Reading it…'); try { const r = await More.fn({op: 'price_url', url: u}, 70000); toast(r && r.items && r.items.length ? (AR() ? `قرأت ${N(r.items.length)} سعر ✓` : `Read ${N(r.items.length)} prices ✓`) : (AR() ? 'انحفظ الموقع، بس ما لقيت أسعار هلّق' : 'Site saved, but no prices found now')); L = await More.pricesLoad(); if (p.isConnected) draw(); } catch (e3) { toast(AR() ? 'ما في نت هلأ' : 'No internet now'); } }
  });
  draw(); try { L = await More.pricesLoad(); if (p.isConnected) draw(); } catch (e) {}
}


/* ================= المؤقتات والتذكيرات (زي النموذج: remindSheet) ================= */
function timersPage() {
  const p = page(''); let rems = null, form = false, rep = 'none', scope = 'me';
  const REPE = {none: 'Once', daily: 'Every day', weekly: 'Every week', monthly: 'Every month'};
  const when = d => AR() ? More.whenAr(d) : d.toLocaleString('en-GB', {weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'});
  const draw = () => { const T = (More.timers() || []).filter(x => x.end > Date.now());
    p.innerHTML = `${pgHead(AR() ? 'المؤقتات والتذكيرات' : 'Timers & reminders', AR() ? 'بالصوت: «عدّلي 20 دقيقة»، «ذكّريني بكرا الصبح…»' : 'By voice: “20 minute timer”, “remind me tomorrow morning…”')}<div class="pgb">
    <div class="sg" style="margin-top:0">${AR() ? 'المؤقتات' : 'Timers'}</div><div class="set">${T.map(x => { const l = Math.max(0, x.end - Date.now()); return `<div class="row"><span class="icn">${ic('clock-01', 20)}</span><div class="t"><b>${esc(x.label)}</b><div class="mu num">${Math.floor(l / 60000)}:${String(Math.floor(l % 60000 / 1000)).padStart(2, '0')}</div></div><button class="chip" data-m="tstop" data-x="${x.id}">${AR() ? 'وقّف' : 'Stop'}</button></div>`; }).join('') || `<div class="row"><div class="t mu">${AR() ? 'ما في مؤقت شغّال' : 'No timer running'}</div></div>`}</div>
    <div class="opt num" style="margin-top:8px">${[5, 10, 15, 20, 30, 45, 60].map(m => `<button data-m="tgo" data-x="${m}">${N(m)} ${AR() ? 'د' : 'min'}</button>`).join('')}</div>
    <div class="sg">${AR() ? 'التذكيرات' : 'Reminders'}</div><div class="set">${rems === null ? `<div class="row"><div class="t mu">…</div></div>` : rems === false ? `<div class="row"><div class="t mu">${AR() ? 'التذكيرات بدها ربط البيت والنت' : 'Reminders need the home link and internet'}</div></div>` : rems.map(r => `<div class="row"><span class="icn">${ic(r.scope === 'house' ? 'home-01' : 'notification-01', 20)}</span><div class="t"><b>${esc(r.text)}</b><div class="mu">${esc(when(new Date(r.next_at)))} · ${AR() ? More.REP[r.repeat] : REPE[r.repeat] || ''}${r.scope === 'house' ? ' · ' + (AR() ? 'للبيت' : 'Home') : ''}</div></div><button class="chip" data-m="rdel" data-x="${r.id}">${AR() ? 'امسح' : 'Delete'}</button></div>`).join('') || `<div class="row"><div class="t mu">${AR() ? 'ما في تذكيرات' : 'No reminders'}</div></div>`}</div>
    ${form ? `<div class="box"><div class="zin" style="margin-top:0"><input id="rmText" placeholder="${AR() ? 'شو بدك أذكّرك؟' : 'Remind you of what?'}"></div><div class="zin"><input id="rmAt" type="datetime-local"></div>
      <div class="lbl">${AR() ? 'كل قديش' : 'Repeat'}</div><div class="opt">${Object.keys(More.REP).map(k => `<button class="${rep === k ? 'on' : ''}" data-m="rep" data-x="${k}">${AR() ? More.REP[k] : REPE[k]}</button>`).join('')}</div>
      <div class="lbl">${AR() ? 'لمين' : 'For'}</div><div class="opt"><button class="${scope === 'me' ? 'on' : ''}" data-m="sc" data-x="me">${AR() ? 'إلي' : 'Me'}</button><button class="${scope === 'house' ? 'on' : ''}" data-m="sc" data-x="house">${AR() ? 'لكل البيت' : 'Whole home'}</button></div>
      <button class="btn y" style="margin-top:12px" data-m="rsave">${AR() ? 'احفظ' : 'Save'}</button></div>` : `<button class="btn g" style="margin-top:10px" data-m="rnew">${ic('add-01', 18)}${AR() ? 'تذكير جديد' : 'New reminder'}</button>`}
    <div class="box mu" style="text-align:center">${AR() ? 'قول لزيتونة: «ذكّريني أطفي الغاز بعد عشر دقايق»' : 'Tell Zaytouna: “Remind me to turn off the gas in 10 minutes”'}</div></div>`;
    if (form) { const d = p.querySelector('#rmAt'), n = new Date(Date.now() + 3600e3); n.setMinutes(0); d.value = new Date(n.getTime() - n.getTimezoneOffset() * 60e3).toISOString().slice(0, 16); } };
  const keep = fn => { const t2 = p.querySelector('#rmText'), v = t2 ? t2.value : '', a2 = p.querySelector('#rmAt'), av = a2 ? a2.value : ''; const y = p.scrollTop; fn(); draw(); p.scrollTop = y; const t3 = p.querySelector('#rmText'); if (t3) t3.value = v; const a3 = p.querySelector('#rmAt'); if (a3 && av) a3.value = av; };
  p.addEventListener('click', async e => { const b = e.target.closest('[data-m]'); if (!b) return; e.stopPropagation(); const m = b.dataset.m, x = b.dataset.x;
    if (U.as && m !== 'rep' && m !== 'sc') { toast(AR() ? 'هاي معاينة بس' : 'Preview only'); return; }
    if (m === 'tstop') { More.timerStop(x); keep(() => {}); }
    if (m === 'tgo') { More.timerStart(+x, AR() ? 'المؤقت' : 'Timer'); keep(() => {}); toast(AR() ? `⏱️ شغّلت ${x} د` : `⏱️ ${x} min started`); }
    if (m === 'rdel') { try { await More.remDel(x); rems = rems.filter(r => String(r.id) !== x); keep(() => {}); } catch (e2) { toast(AR() ? 'بدها نت 📶' : 'Needs internet 📶'); } }
    if (m === 'rnew') keep(() => { form = true; });
    if (m === 'rep') keep(() => { rep = x; });
    if (m === 'sc') keep(() => { scope = x; });
    if (m === 'rsave') { const tx = p.querySelector('#rmText').value.trim(), at = p.querySelector('#rmAt').value; if (!tx) return; const r = More.remindAdd({text: tx, at, repeat: rep, scope}); if (r) { toast('🔔 ' + r); form = false; draw(); setTimeout(load, 1200); } else toast(AR() ? 'بدها ربط البيت' : 'Needs the home link'); } });
  const load = async () => { try { rems = await More.remList(); if (rems === null) rems = false; } catch (e) { rems = false; } if (p.isConnected) keep(() => {}); };
  const iv = setInterval(() => { if (!p.isConnected) { clearInterval(iv); return; } if (!form) { const y = p.scrollTop; draw(); p.scrollTop = y; } }, 1000);
  draw(); load();
}


/* ================= الدعوة والبيوت (زي النموذج: houseSheet + كود الدعوة) ================= */
const TX = () => (window.Together && Together.X) || {};
function inviteSheet() {
  const code = (S().link || {}).code || '';
  sheet(`${head(t('invite'), 'users')}<div class="mu">${AR() ? 'ابعت الرابط للعيلة على الواتساب، وكل واحد بيفتحه بيدخل عالبيت' : 'Send the link to the family on WhatsApp; whoever opens it joins the home'}</div>
  <button class="btn y" style="margin-top:12px" data-a="invsend">${ic('share-08', 18, '#22261C')}${AR() ? 'ابعت بالواتساب' : 'Send on WhatsApp'}</button>
  ${code ? `<div class="box" style="display:flex;align-items:center;gap:10px"><div class="t"><b>${AR() ? 'أو اعطيهم كود البيت' : 'Or give them the home code'}</b><div class="num" style="font-size:26px;font-weight:700;letter-spacing:4px">${esc(code)}</div></div><button class="btn g sm" data-a="copycode" data-x="${esc(code)}">${ic('copy-01', 16)}${AR() ? 'انسخ' : 'Copy'}</button></div>` : ''}`);
}
function housesPage(addFirst) {
  const p = page(''), X0 = TX(), R = X0.ROLE || {};
  const P = X0.prof ? X0.prof() : {map: {}, roles: {}}, ids = Object.keys(P.map || {}), cur = S().link && S().link.house_id;
  const st = {open: !!addFirst || !ids.length, mode: 'join', role: S().link ? (['wife', 'husband'].includes(S().role) ? 'son' : 'wife') : S().role || 'wife', err: '', busy: false};
  const RN = {wife: AR() ? 'زوجة / أم' : 'Wife / mom', husband: AR() ? 'زوج / أب' : 'Husband / dad', son: AR() ? 'ابن' : 'Son', daughter: AR() ? 'بنت' : 'Daughter'};
  const draw = () => { const nmv = (p.querySelector('#hsN') || {}).value, cdv = (p.querySelector('#hsC') || {}).value, hnv = (p.querySelector('#hsH') || {}).value;
    p.innerHTML = `${pgHead(AR() ? 'بيوتي' : 'My homes', AR() ? 'كل بيت أكله وطلبيته إلُه' : 'Each home has its own food and order')}<div class="pgb">
    <div class="set" style="margin-top:0">${ids.map(h => `<button class="row" style="width:100%;text-align:start" data-m="sw" data-x="${h}"><span class="icn" style="${h === cur ? 'background:var(--cr)' : ''}">${ic('home-01', 20, h === cur ? '#22261C' : 'var(--mu)')}</span><div class="t"><b>${notr((X0.houseLabel && X0.houseLabel(h)) || (AR() ? 'بيتنا' : 'Our home'))}</b><div class="mu">${h === cur ? (AR() ? 'مفتوح هلأ' : 'Open now') : (AR() ? 'كبسة بتفتحه' : 'Tap to open')}</div></div>${h === cur ? ic('checkmark-circle-02', 20, 'var(--ol2)') : ''}</button>`).join('')}</div>
    ${st.open ? `<div class="box"><div class="seg"><button class="${st.mode === 'join' ? 'on' : ''}" data-m="mode" data-x="join">${AR() ? 'عندي كود' : 'I have a code'}</button><button class="${st.mode === 'new' ? 'on' : ''}" data-m="mode" data-x="new">${AR() ? 'بيت جديد' : 'New home'}</button></div>
      <div class="zin"><input id="hsN" maxlength="30" placeholder="${AR() ? 'اسمك بهالبيت' : 'Your name in this home'}"></div>
      ${st.mode === 'join' ? `<div class="zin"><input id="hsC" inputmode="numeric" maxlength="6" placeholder="${AR() ? 'الكود من ٦ أرقام' : '6-digit code'}"></div>` : `<div class="zin"><input id="hsH" maxlength="30" placeholder="${AR() ? 'اسم البيت (مثلاً: بيت أهلي)' : 'Home name (e.g. My parents’ home)'}"></div>`}
      <div class="lbl">${AR() ? 'دورك بهالبيت' : 'Your role in this home'}</div><div class="opt">${Object.keys(RN).map(k => `<button class="${st.role === k ? 'on' : ''}" data-m="role" data-x="${k}">${RN[k]}</button>`).join('')}</div>
      ${st.err ? `<div class="mu" style="color:var(--rd);margin-top:8px">${esc(st.err)}</div>` : ''}
      <button class="btn y" style="margin-top:12px" data-m="go" ${st.busy ? 'disabled' : ''}>${st.busy ? (AR() ? 'ثانية…' : 'One sec…') : st.mode === 'join' ? (AR() ? 'ادخل على البيت' : 'Enter the home') : (AR() ? 'اعمل البيت' : 'Create the home')}</button></div>`
      : `<button class="btn g" style="margin-top:12px" data-m="open">${ic('add-01', 18)}${AR() ? 'زيد بيت' : 'Add a home'}</button>`}</div>`;
    const n2 = p.querySelector('#hsN'); if (n2) n2.value = nmv != null ? nmv : ((S().link && S().link.name) || S().myName || '');
    const c2 = p.querySelector('#hsC'); if (c2 && cdv) c2.value = cdv; const h2 = p.querySelector('#hsH'); if (h2 && hnv) h2.value = hnv; };
  p.addEventListener('click', async e => { const b = e.target.closest('[data-m]'); if (!b) return; e.stopPropagation(); const m = b.dataset.m, x = b.dataset.x;
    if (m === 'sw') { if (x === cur) { closePage(b); return; } if (window.Together && Together.switchTo) Together.switchTo(x, '#home'); closePage(b); return; }
    if (U.as) { toast(AR() ? 'هاي معاينة بس' : 'Preview only'); return; }
    if (m === 'open') { st.open = true; draw(); }
    if (m === 'mode') { st.mode = x; st.err = ''; draw(); }
    if (m === 'role') { st.role = x; draw(); }
    if (m === 'go') {
      const name = (p.querySelector('#hsN').value || '').trim(), cd = ((p.querySelector('#hsC') || {}).value || '').replace(/\D/g, ''), hn = ((p.querySelector('#hsH') || {}).value || '').trim();
      st.err = !name ? (AR() ? 'اكتب اسمك' : 'Type your name') : st.mode === 'join' && cd.length !== 6 ? (AR() ? 'الكود لازم يكون ٦ أرقام' : 'The code must be 6 digits') : st.mode === 'new' && !hn ? (AR() ? 'اكتب اسم للبيت الجديد' : 'Type a name for the new home') : navigator.onLine === false ? (AR() ? 'هالخطوة بدها نت 📶' : 'This step needs internet 📶') : '';
      if (st.err) { draw(); return; }
      st.busy = true; draw();
      try { const me2 = await X0.addHouse(st.mode === 'join' ? 'join' : 'create', cd, st.role, name, hn);
        toast(st.mode === 'join' ? (AR() ? 'صرت من أهل ' + (me2.hname || 'البيت') + ' ✓' : 'You joined ' + (me2.hname || 'the home') + ' ✓') : (AR() ? 'انعمل البيت ✓ الكود ' : 'Home created ✓ code ') + me2.code);
        closePage(b); if (window.Together && Together.switchTo && me2.house_id !== cur) Together.switchTo(me2.house_id, '#home'); else if (window.Together) Together.sync(true);
      } catch (e2) { const ms = String(e2 && e2.message || e2); st.busy = false; st.err = /wrong code/.test(ms) ? (AR() ? 'الكود غلط أو البيت محذوف' : 'Wrong code or the home was deleted') : (AR() ? 'ما زبط: ' : 'Didn’t work: ') + ms; draw(); }
    } });
  draw();
}


/* ================= اختيار أكلة لوجبة (بدل شاشة الاختيار القديمة) ================= */
function pickSheet(type) {
  if (!canOK()) { toast(AR() ? 'اختيار الأكل مش من صلاحياتك بهالبيت' : 'Choosing food isn’t one of your permissions'); return; }
  let q = ''; const pn = sheet('');
  const NOC = [['😴', 'راحة', 'Rest'], ['👥', 'ضيوف', 'Guests'], ['🍕', 'أكل برّا', 'Eating out'], ['🏠', 'معزومين', 'Invited out'], ['🛍️', 'حدا جايب أكل', 'Someone’s bringing food']];
  const house = (S().foods || []).map(f => f.name);
  const draw = () => { const ok = d => type === 'dinner' ? ['dinner', 'lunch+dinner'].includes(d.cat) : type === 'breakfast' ? d.cat === 'breakfast' : ['lunch', 'lunch+dinner'].includes(d.cat);
    const L = DISHES.filter(d => (q ? (d.ar.includes(q) || d.en.toLowerCase().includes(q.toLowerCase())) : ok(d))).slice(0, 60);
    const extra = house.filter(n => !DISHES.some(d => d.ar === n) && (!q || n.includes(q))).slice(0, 20);
    pn.innerHTML = `<div class="grab"></div>${head((AR() ? 'شو ' : 'What for ') + t(type) + (AR() ? ' اليوم؟' : ' today?'), 'cooking-pot')}
    <div class="zin" style="margin-top:4px">${ic('search-01', 18, 'var(--mu)')}<input id="pkq" placeholder="${AR() ? 'دوّر على أكلة' : 'Search for a dish'}" value="${esc(q)}"></div>
    <div class="lbl">${AR() ? 'ما في طبخ؟' : 'No cooking?'}</div><div class="opt">${NOC.map(n => `<button data-m="noc" data-x="${n[0]} ${n[1]}">${n[0]} ${AR() ? n[1] : n[2]}</button>`).join('')}</div>
    <div class="grid2" style="margin-top:12px">${L.map(d => `<button class="fcard" data-m="pk" data-x="${esc(d.ar)}"><img src="z77/w/${d.id}.webp" alt="" loading="lazy" style="object-fit:contain;background:var(--chip)"><div class="ft"><b>${esc(AR() ? d.ar : d.en)}</b></div></button>`).join('')}</div>
    ${extra.length ? `<div class="lbl">${AR() ? 'من أكلاتكم' : 'Your dishes'}</div><div class="opt">${extra.map(n => `<button data-m="pk" data-x="${esc(n)}">${esc(dishName(n))}</button>`).join('')}</div>` : ''}
    ${q && !L.length && !extra.length ? `<button class="btn y" style="margin-top:12px" data-m="pk" data-x="${esc(q)}">${AR() ? `اعتمد «${esc(q)}»` : `Use “${esc(q)}”`}</button>` : ''}`;
    const i2 = pn.querySelector('#pkq'); i2.oninput = () => { q = i2.value.trim(); draw(); const i3 = pn.querySelector('#pkq'); i3.focus(); i3.setSelectionRange(q.length, q.length); }; };
  pn.onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; if (U.as) { toast(AR() ? 'هاي معاينة بس' : 'Preview only'); return; }
    if (b.dataset.m === 'pk') { A().commitMeal(type, {food: b.dataset.x, sides: [], how: 'hand'}, true); closeSheet(); W77.again = false; render(); toast(AR() ? 'اعتمدناها ✓' : 'Set ✓'); }
    if (b.dataset.m === 'noc') { closeSheet(); if (window.Extras) Extras.closeKitchen(type, b.dataset.x); setTimeout(() => render(), 300); } };
  draw();
}


/* ================= الوصفات والشيفات ================= */
async function chefsPage() {
  const p = page(''); let saved = null, srcs = null; const vids = {};
  const draw = () => { const uv = (p.querySelector('#chU') || {}).value || '', nv = (p.querySelector('#chN') || {}).value || '', sv = (p.querySelector('#chS') || {}).value || '';
    p.innerHTML = `${pgHead(AR() ? 'الوصفات والشيفات' : 'Recipes & chefs', AR() ? 'شيف، قناة يوتيوب، أو موقع وصفات' : 'A chef, a YouTube channel, or a recipe site')}<div class="pgb">
    <div class="box" style="margin-top:0"><b>${AR() ? 'من رابط أو بالاسم' : 'From a link or by name'}</b>
      <div class="zin"><input id="chU" type="url" placeholder="${AR() ? 'الصق رابط فيديو أو وصفة' : 'Paste a video or recipe link'}"><button data-m="url">${ic('arrow-left-01', 18, '#22261C')}</button></div>
      <div class="zin"><input id="chN" placeholder="${AR() ? 'أو اكتب اسم أكلة (مثلاً: مسخّن)' : 'Or type a dish (e.g. Musakhan)'}"><button data-m="name">${ic('search-01', 18, '#22261C')}</button></div>
      <div class="mu" style="margin-top:8px">${AR() ? 'يوتيوب والمواقع بيزبطوا. إنستغرام وتيك توك وفيسبوك غالباً مسكّرين.' : 'YouTube and sites work. Instagram, TikTok and Facebook are usually closed.'}</div></div>
    <div class="sg">${AR() ? 'محفوظة' : 'Saved'}</div><div class="set">${saved === null ? `<div class="row"><div class="t mu">…</div></div>` : saved === false ? `<div class="row"><div class="t mu">${AR() ? 'بدها ربط البيت والنت 📶' : 'Needs the home link and internet 📶'}</div></div>` : saved.map((r, i) => `<button class="row" style="width:100%;text-align:start" data-m="sv" data-x="${i}">${dishImg(r.name) ? `<img class="ph" style="object-fit:contain;background:none" src="${dishImg(r.name)}">` : `<span class="icn">${ic('book-open-01', 20)}</span>`}<div class="t"><b>${esc(dishName(r.name))}</b><div class="mu">${r.saved_by ? notr(r.saved_by) : ''}</div></div>${chev()}</button>`).join('') || `<div class="row"><div class="t mu">${AR() ? 'لسا ما في وصفات محفوظة' : 'No saved recipes yet'}</div></div>`}</div>
    <div class="sg">${AR() ? 'الشيفات والمواقع' : 'Chefs & sites'}</div><div class="set">${(srcs || []).map((x, i) => `<button class="row" style="width:100%;text-align:start" data-m="src" data-x="${i}"><span class="icn">${ic(x.kind === 'youtube' ? 'play' : 'share-08', 20)}</span><div class="t"><b>${esc(x.title || x.url)}</b><div class="mu">${x.kind === 'youtube' ? (AR() ? 'يوتيوب · كبسة = آخر الفيديوهات' : 'YouTube · tap = latest videos') : (AR() ? 'موقع · الصق رابط وصفة منه' : 'Site · paste a recipe link from it')}</div></div>${chev()}</button>${vids[i] ? `<div style="padding:0 10px 10px">${vids[i] === 1 ? `<div class="mu">…</div>` : vids[i].length ? vids[i].map(v => `<button class="row" style="width:100%;text-align:start" data-m="vid" data-x="${esc(v.url)}"><span class="icn">${ic('play', 18)}</span><div class="t"><b style="font-size:13.5px">${esc(v.title)}</b></div></button>`).join('') : `<div class="mu">${AR() ? 'ما قدرت أجيب الفيديوهات' : 'Couldn’t load the videos'}</div>`}</div>` : ''}`).join('') || `<div class="row"><div class="t mu">${AR() ? 'زيد قناة شيف بتحبه أو موقع وصفات 👇' : 'Add a chef channel you love or a recipe site 👇'}</div></div>`}</div>
    <div class="zin"><input id="chS" type="url" placeholder="${AR() ? 'رابط القناة أو الموقع' : 'Channel or site link'}"><button data-m="add">${ic('add-01', 18, '#22261C')}</button></div></div>`;
    const a = p.querySelector('#chU'); a.value = uv; p.querySelector('#chN').value = nv; p.querySelector('#chS').value = sv; };
  p.addEventListener('click', async e => { const b = e.target.closest('[data-m]'); if (!b) return; e.stopPropagation(); const m = b.dataset.m, x = b.dataset.x;
    if (m === 'url') { const v = p.querySelector('#chU').value.trim(); if (!/^https?:\/\//.test(v)) { toast(AR() ? 'الصق رابط كامل' : 'Paste a full link'); return; } recipePage({url: v}); }
    if (m === 'name') { const v = p.querySelector('#chN').value.trim(); if (v) recipePage(v); }
    if (m === 'sv') recipePage({data: saved[+x].data});
    if (m === 'vid') recipePage({url: x});
    if (m === 'src') { const sx = srcs[+x]; if (sx.kind !== 'youtube') { const u = p.querySelector('#chU'); u.focus(); u.scrollIntoView({block: 'center'}); return; } if (vids[x]) { delete vids[x]; draw(); return; } vids[x] = 1; draw(); try { const r = await More.fn({op: 'src_items', url: sx.url}, 30000); vids[x] = (r && r.items) || []; } catch (e2) { vids[x] = []; } if (p.isConnected) draw(); }
    if (m === 'add') { if (U.as) return; const v = p.querySelector('#chS').value.trim(); if (!/^https?:\/\//.test(v)) { toast(AR() ? 'الصق رابط كامل' : 'Paste a full link'); return; } try { const r = await More.fn({op: 'src_add', url: v}, 30000); toast(r && r.blocked ? (AR() ? 'انحفظ، بس هالموقع غالباً مسكّر' : 'Saved, but this site is usually closed') : (AR() ? 'انحفظ ✓' : 'Saved ✓')); p.querySelector('#chS').value = ''; srcs = await More.srcList(); draw(); } catch (e3) { toast(AR() ? 'بدها نت 📶' : 'Needs internet 📶'); } }
  });
  draw();
  try { saved = await More.savedList(); if (saved === null) saved = false; } catch (e) { saved = false; }
  try { srcs = (await More.srcList()) || []; } catch (e) { srcs = []; }
  if (p.isConnected) draw();
}


/* ================= صوت زيتونة + الذكاء ================= */
function voicePage() {
  const p = page('');
  const draw = () => { const cur = (window.More && More.voice()) || '';
    const L = [['', AR() ? 'العادي' : 'Default', AR() ? 'زي ما هو' : 'As is']].concat((More.VOICES() || []).map(v => [v[0], v[0], v[2]]));
    p.innerHTML = `${pgHead(AR() ? 'صوت زيتونة' : 'Zaytouna’s voice', AR() ? 'اختار الصوت اللي بيرد عليك' : 'Pick the voice that answers you')}<div class="pgb"><div class="set" style="margin-top:0">${L.map(([id, n, d]) => `<button class="row" style="width:100%;text-align:start" data-m="${esc(id)}"><span class="icn">${ic('mic-01', 20)}</span><div class="t"><b>${esc(n)}</b><div class="mu">${esc(d)}</div></div>${cur === id ? ic('checkmark-circle-02', 20, 'var(--ol2)') : ''}</button>`).join('')}</div>
    <div class="box mu" style="text-align:center">${AR() ? 'بعد ما تختار، افتح المايك واحكي «مرحبا» وبتسمع صوته الجديد' : 'After choosing, open the mic and say “hello” to hear the new voice'}</div></div>`; };
  p.addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; e.stopPropagation(); const id = b.dataset.m;
    try { if (id) localStorage.setItem('aklatna-voice', id); else localStorage.removeItem('aklatna-voice'); } catch (e2) {}
    try { if (window.NativeBase) NativeBase(); } catch (e2) {} try { if (window.Voice && Voice.dropToken) Voice.dropToken(); } catch (e2) {}
    toast(id ? (AR() ? 'صار صوته: ' : 'Voice: ') + id + ' 🎙️' : (AR() ? 'رجع الصوت العادي' : 'Default voice is back')); draw(); });
  draw();
}
async function aiPage() {
  const p = page(''); let info = null; const parent = realAdmin();
  const draw = () => { p.innerHTML = `${pgHead(AR() ? 'الذكاء' : 'AI', AR() ? 'مجاني لكل البيوت' : 'Free for all homes')}<div class="pgb">
    <div class="set" style="margin-top:0">${[['mic-01', AR() ? 'الصوت' : 'Voice', 'Gemini Live'], ['edit-02', AR() ? 'الكتابة' : 'Typing', 'Gemma'], ['camera-01', AR() ? 'صور، مواقع، فيديوهات' : 'Photos, sites, videos', 'Flash Lite'], ['help-circle', AR() ? 'احتياط' : 'Backup', 'Groq']].map(r => `<div class="row"><span class="icn">${ic(r[0], 20)}</span><div class="t"><b>${r[1]}</b></div><span class="mu">${r[2]}</span></div>`).join('')}</div>
    <div class="mu" style="margin-top:8px">${AR() ? 'الوصفات اللي انحللت مرة بتنحفظ للكل، والأسعار اللي بتتعلمها من شرايك ما بتصرف ذكاء.' : 'Recipes solved once are saved for everyone, and prices learned from your purchases cost no AI.'}</div>
    <div class="box"><b>${AR() ? 'مفتاحك الخاص (اختياري)' : 'Your private key (optional)'}</b><div class="mu" style="margin-top:4px">${AR() ? 'مفتاح جوجل مجاني بيصير للبيت كله. بيضل بالسيرفر وما حدا بيشوفه.' : 'A free Google key for the whole home. It stays on the server and nobody sees it.'}</div>
      <div class="mu" style="margin-top:8px;font-weight:700">${info === null ? '…' : info && info.has ? (AR() ? '✓ في مفتاح للبيت' : '✓ The home has a key') : (AR() ? 'ما في مفتاح: شغّالين عالمجاني المشترك' : 'No key: running on the shared free one')}</div>
      ${parent ? `<a class="btn y" style="margin-top:10px" href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">${AR() ? 'افتح صفحة المفاتيح' : 'Open the keys page'}</a><div class="zin"><input id="aiKey" autocomplete="off" spellcheck="false" placeholder="${AR() ? 'الصق المفتاح هون' : 'Paste the key here'}"></div><button class="btn g" style="margin-top:8px" data-m="save">${AR() ? 'احفظ المفتاح' : 'Save key'}</button>${info && info.has ? `<button class="lnk2" style="margin-top:8px" data-m="del">${AR() ? 'شيل المفتاح' : 'Remove the key'}</button>` : ''}` : `<div class="mu" style="margin-top:6px">${AR() ? 'بس مدير البيت بيقدر يحط مفتاح.' : 'Only the home admin can set a key.'}</div>`}</div></div>`; };
  p.addEventListener('click', async e => { const b = e.target.closest('[data-m]'); if (!b) return; e.stopPropagation(); if (U.as) return;
    if (b.dataset.m === 'save') { const k = p.querySelector('#aiKey').value.trim(); if (!k) return; try { const r = await More.fn({op: 'key_set', key: k}, 20000); if (r && r.ok) { toast(AR() ? 'انحفظ ✓ صار البيت على مفتاحه' : 'Saved ✓ the home uses its own key'); info = {has: true}; draw(); } else toast(AR() ? 'المفتاح مش شغّال، تأكد منه' : 'The key isn’t working, check it'); } catch (e2) { toast(AR() ? 'ما زبط 📶' : 'Didn’t work 📶'); } }
    if (b.dataset.m === 'del') { try { await More.fn({op: 'key_del'}, 15000); info = {has: false}; draw(); toast(AR() ? 'انشال' : 'Removed'); } catch (e2) { toast(AR() ? 'ما زبط 📶' : 'Didn’t work 📶'); } } });
  draw(); try { info = await More.fn({op: 'key_info'}, 15000); } catch (e) { info = {has: false}; } if (p.isConnected) draw();
}


/* ================= إعدادات الجوال + «شو بيعرف عني» ================= */
async function moreSetPage() {
  const p = page(''); let P = {};
  const ls = (k, d) => { try { return localStorage.getItem(k) !== 'off'; } catch (e) { return d; } };
  const draw = () => { const row = (icn, n, sub, on, m) => `<button class="row" style="width:100%;text-align:start" data-m="${m}"><span class="icn">${ic(icn, 20)}</span><div class="t"><b>${n}</b><div class="mu">${sub}</div></div><span class="tg${on ? ' on' : ''}"></span></button>`;
    p.innerHTML = `${pgHead(t('more'))}<div class="pgb"><div class="set" style="margin-top:0">
    ${row('notification-01', AR() ? 'الإشعارات' : 'Notifications', AR() ? 'لما حدا يطلب أو يختار' : 'When someone orders or picks', P.notif, 'notif')}
    ${row('mic-01', AR() ? 'المايك' : 'Microphone', AR() ? 'عشان تحكي مع زيتونة' : 'To talk with Zaytouna', P.mic, 'mic')}
    ${P.native ? row('share-08', AR() ? 'فوق التطبيقات' : 'Over other apps', AR() ? 'زيتونة من أي مكان' : 'Zaytouna from anywhere', P.overlay, 'overlay') : ''}
    ${row('voice', AR() ? 'الأصوات' : 'Sounds', AR() ? 'ضغطات خفيفة ونغمة المايك' : 'Soft taps and the mic tone', ls('aklatna-tapsound', true), 'snd')}
    ${row('book-open-01', AR() ? 'كرت النتيجة' : 'Result card', AR() ? 'بعد ما تحكي: كرت صغير فوق 5 ثواني' : 'After you speak: a small card for 5 seconds', ls('aklatna-vcard', true), 'card')}</div>
    <div class="set" style="margin-top:12px"><button class="row" style="width:100%;text-align:start" data-m="mem"><span class="icn">${ic('book-open-01', 20)}</span><div class="t"><b>${AR() ? 'شو بيعرف عني' : 'What it knows about me'}</b><div class="mu">${AR() ? 'اللي حفظته زيتونة عنك وعن البيت' : 'What Zaytouna saved about you and the home'}</div></div>${chev()}</button>
    ${window.Voice && Voice.NATIVE ? `<button class="row" style="width:100%;text-align:start" data-m="phone"><span class="icn">${ic('settings-01', 20)}</span><div class="t"><b>${AR() ? 'جهّز جوالك' : 'Set up your phone'}</b><div class="mu">${AR() ? 'الزر العايم، البطارية، الويدجت' : 'Floating button, battery, widgets'}</div></div>${chev()}</button>` : ''}
    <button class="row" style="width:100%;text-align:start" data-m="adv"><span class="icn">${ic('help-circle', 20)}</span><div class="t"><b>${AR() ? 'إذا في مشكلة' : 'Having trouble?'}</b><div class="mu">${AR() ? 'افحص الربط · زامن · النسخة' : 'Check link · sync · version'} <span class="num">v77</span></div></div>${chev()}</button></div></div>`; };
  const refresh = async () => { try { P = await Simple.permState(); } catch (e) { P = {}; } if (p.isConnected) draw(); };
  p.addEventListener('click', async e => { const b = e.target.closest('[data-m]'); if (!b) return; e.stopPropagation(); const m = b.dataset.m;
    if (['notif', 'mic', 'overlay'].includes(m)) { if (P[m]) { toast(AR() ? 'بتطفيها من إعدادات الجوال نفسه' : 'Turn it off from the phone settings'); return; } try { await Simple.askPerm(m); } catch (e2) {} setTimeout(refresh, 900); setTimeout(refresh, 3000); }
    if (m === 'snd' || m === 'card') { const k = m === 'snd' ? 'aklatna-tapsound' : 'aklatna-vcard'; try { localStorage.setItem(k, ls(k, true) ? 'off' : 'on'); } catch (e2) {} if (m === 'card' && window.NativeBase) try { NativeBase(); } catch (e2) {} draw(); }
    if (m === 'mem') memPage();
    if (m === 'phone') phonePage();
    if (m === 'adv') diagPage();
  });
  draw(); refresh();
}
async function memPage() {
  const p = page(''); let r = null;
  const draw = () => { const items = (r && r.items) || [];
    p.innerHTML = `${pgHead(AR() ? 'شو بيعرف عني' : 'What it knows about me', AR() ? 'قول لزيتونة «تذكّري…» أو «انسي إنه…» أو امسح من هون' : 'Tell Zaytouna “remember…” or “forget that…”, or delete here')}<div class="pgb"><div class="set" style="margin-top:0">${r === null ? `<div class="row"><div class="t mu">…</div></div>` : !r.ok ? `<div class="row"><div class="t mu">${AR() ? 'ما قدرت أجيب الذاكرة هلأ 📶' : 'Couldn’t load the memory now 📶'}</div></div>` : items.map(it => `<div class="row"><div class="t"><b>${esc(it.fact)}</b><div class="mu">${it.keep ? (AR() ? 'دايماً' : 'Always') : (AR() ? 'لليوم' : 'Today')} · ${it.scope === 'house' ? (AR() ? 'البيت كله' : 'Whole home') : (AR() ? 'إلك' : 'You')}</div></div><button class="chip" data-m="${esc(String(it.id))}">${AR() ? 'امسح' : 'Delete'}</button></div>`).join('') || `<div class="row"><div class="t mu">${AR() ? 'لسا ما حفظت إشي. قول لزيتونة مثلاً: «تذكّري إنه أبوي ما بياكل حار» 🫒' : 'Nothing saved yet. Say e.g. “remember my dad doesn’t eat spicy” 🫒'}</div></div>`}</div></div>`; };
  p.addEventListener('click', async e => { const b = e.target.closest('[data-m]'); if (!b) return; e.stopPropagation(); if (U.as) return; try { const d = await Cloud.req('POST', '/functions/v1/notify', {mem: 'del', id: b.dataset.m}); if (d && d.deleted) { r.items = r.items.filter(x => String(x.id) !== b.dataset.m); draw(); toast(AR() ? 'انمسحت ✅' : 'Deleted ✅'); } else toast(AR() ? 'ما انمسحت' : 'Not deleted'); } catch (e2) { toast(AR() ? 'بدها نت 📶' : 'Needs internet 📶'); } });
  draw(); try { r = await Cloud.req('POST', '/functions/v1/notify', {mem: 'list'}); } catch (e) { r = {ok: false}; } if (p.isConnected) draw();
}


/* ================= «نفسي بـ…» + تسجيلات بدون نت ================= */
function wishSheet() {
  let q = ''; const pn = sheet('');
  const draw = () => { const L = DISHES.filter(d => !q || d.ar.includes(q) || d.en.toLowerCase().includes(q.toLowerCase())).slice(0, 40);
    pn.innerHTML = `<div class="grab"></div>${head(AR() ? 'نفسك بشو؟ 😋' : 'What are you craving? 😋', 'cooking-pot')}<div class="mu">${AR() ? 'بتوصل للي بيطبخ إشعار' : 'The cook gets a notification'}</div>
    <div class="zin">${ic('search-01', 18, 'var(--mu)')}<input id="wq" placeholder="${AR() ? 'دوّر على أكلة' : 'Search for a dish'}" value="${esc(q)}"></div>
    <div class="grid2" style="margin-top:12px">${L.map(d => `<button class="fcard" data-m="${esc(d.ar)}"><img src="z77/w/${d.id}.webp" loading="lazy" style="object-fit:contain;background:var(--chip)"><div class="ft"><b>${esc(AR() ? d.ar : d.en)}</b></div></button>`).join('')}</div>
    ${q && !L.length ? `<button class="btn y" style="margin-top:12px" data-m="${esc(q)}">${AR() ? `ابعت «${esc(q)}»` : `Send “${esc(q)}”`}</button>` : ''}`;
    const i2 = pn.querySelector('#wq'); i2.oninput = () => { q = i2.value.trim(); draw(); const i3 = pn.querySelector('#wq'); i3.focus(); i3.setSelectionRange(q.length, q.length); }; };
  pn.onclick = async e => { const b = e.target.closest('[data-m]'); if (!b || U.as) return; closeSheet(); try { const ok = await More.wishSend(b.dataset.m); toast(ok ? (AR() ? 'وصلت أمنيتك 😋' : 'Your wish was sent 😋') : (AR() ? 'بدها ربط البيت' : 'Needs the home link')); } catch (e2) { toast(AR() ? 'رح توصل أول ما يرجع النت' : 'It’ll arrive once you’re online'); } };
  draw();
}
async function recsPage() {
  const p = page(''), Q = window.OfflineQ, PL = () => Q && Q.P && Q.P();
  const ST = {done: ['checkmark-circle-02', '#3F6A22'], ask: ['help-circle', '#C9922E'], wait: ['clock-01', '#8A9480'], fail: ['cancel-01', '#C8564A']};
  const draw = d => { p.innerHTML = `${pgHead(AR() ? 'تسجيلات بدون نت' : 'Offline recordings', d ? ((d.online ? (AR() ? 'النت شغّال' : 'Online') : (AR() ? 'ما في نت هلأ' : 'Offline now')) + ' · ' + (AR() ? 'اللي خلص بينمسح لحاله بعد يوم' : 'Done items clear after a day')) : '')}<div class="pgb">
    ${!d ? `<div class="empty">${AR() ? 'التسجيلات بتشتغل بتطبيق الجوال' : 'Recordings work in the phone app'}</div>` : !d.items.length ? `<div class="empty">${AR() ? 'ما في إشي 🫒 لما تحكي وما في نت، بيطلع هون' : 'Nothing here 🫒 when you speak offline, it shows here'}</div>` :
      `<div class="set" style="margin-top:0">${d.items.slice().reverse().map(it => { const s0 = ST[it.status] || ST.wait; return `<div class="row" style="align-items:flex-start"><span class="icn" style="background:${s0[1]}">${ic(s0[0], 18, '#fff')}</span><div class="t"><b>${esc(it.heard || (it.status === 'wait' ? (AR() ? 'تسجيل بيستنى النت' : 'Recording waiting for internet') : (AR() ? '(ما انفهم)' : '(not understood)')))}</b><div class="mu">${esc(it.status === 'done' ? (AR() ? 'انعمل · ' : 'Done · ') + (it.msg || '') : it.status === 'ask' ? (AR() ? 'بدها جوابك: ' : 'Needs your answer: ') + (it.msg || '') : it.status === 'wait' ? (AR() ? 'بيستنى النت' : 'Waiting for internet') : (it.msg || ''))} · <span class="num">${esc(String(it.said || '').slice(11, 16))}</span></div>
      <div class="opt" style="margin-top:6px">${it.status === 'ask' && Array.isArray(it.houses) ? it.houses.map(h => `<button data-m="ans" data-x="${esc(it.id)}" data-h="${esc(h.id)}">${ic('home-01', 14)}${notr(h.name)}</button>`).join('') : ''}${it.audio ? `<button data-m="play" data-x="${esc(it.id)}">${ic('play', 14)}${AR() ? 'اسمع' : 'Listen'}</button>` : ''}${it.status !== 'done' ? `<button data-m="del" data-x="${esc(it.id)}">${AR() ? 'امسح' : 'Delete'}</button>` : ''}</div></div></div>`; }).join('')}</div>`}
    ${d && d.online && d.items.some(i => i.status === 'wait') ? `<button class="btn y" style="margin-top:12px" data-m="send">${ic('share-08', 18, '#22261C')}${AR() ? 'ابعت هلأ' : 'Send now'}</button>` : ''}</div>`; };
  const load = async () => { const d = Q && Q.data ? await Q.data() : null; if (p.isConnected) draw(d); };
  p.addEventListener('click', async e => { const b = e.target.closest('[data-m]'); if (!b) return; e.stopPropagation(); const m = b.dataset.m, x = b.dataset.x, P0 = PL(); if (!P0) return;
    try { if (m === 'ans') { const r = await P0.offlineAnswer({id: x, hid: b.dataset.h}); toast(r && r.ok ? '✓ ' + (r.msg || '') : (r && r.msg) || (AR() ? 'ما انعمل' : 'Not done')); }
      if (m === 'play') P0.offlinePlay({id: x}); if (m === 'del') await P0.offlineDelete({id: x}); if (m === 'send') { toast(AR() ? 'عم يبعت…' : 'Sending…'); await P0.offlineSend(); } } catch (e2) {}
    if (m !== 'play') load(); });
  draw(null); load();
}


/* ================= «جهّز جوالك» + «إذا في مشكلة» ================= */
async function phonePage() {
  const p = page(''); let P = {};
  const items = () => [['notif', 'notification-01', AR() ? 'الإشعارات' : 'Notifications', AR() ? 'يوصلك لما حدا يطلب أو يختار الأكل' : 'Know when someone orders or picks food'], ['mic', 'mic-01', AR() ? 'المايك' : 'Microphone', AR() ? 'عشان تحكي مع زيتونة' : 'To talk with Zaytouna']]
    .concat(P.native ? [['overlay', 'share-08', AR() ? 'الظهور فوق التطبيقات' : 'Display over other apps', AR() ? 'زيتونة وكرت النتيجة بيطلعوا وإنت بأي تطبيق' : 'Zaytouna and the result card show in any app']] : [])
    .concat(P.native && P.v2 ? [['float', 'shopping-cart-check-01', AR() ? 'الزر العايم' : 'Floating button', AR() ? 'الطلبية على طرف الشاشة وإنت بالسوق' : 'The order on the screen edge while shopping'], ['battery', 'settings-01', AR() ? 'البطارية' : 'Battery', AR() ? 'عشان الإشعارات والزر العايم ما يوقفوا بالخلفية' : 'So notifications and the button keep running']] : [])
    .concat(P.native && P.v2 && P.pin ? [['w_mic', 'mic-01', AR() ? 'ويدجت المايك' : 'Mic widget', AR() ? 'المايك عالشاشة الرئيسية بكبسة' : 'The mic on the home screen'], ['w_shop', 'shopping-cart-check-01', AR() ? 'ويدجت الطلبية' : 'Order widget', AR() ? 'الطلبية عالشاشة الرئيسية' : 'The order on the home screen']] : []);
  const draw = () => { p.innerHTML = `${pgHead(AR() ? 'جهّز جوالك' : 'Set up your phone', AR() ? 'كبسة على كل وحدة وبتخلص' : 'One tap each and you’re done')}<div class="pgb"><div class="set" style="margin-top:0">${items().map(([k, i2, n, sub]) => `<div class="row"><span class="icn">${ic(i2, 20)}</span><div class="t"><b>${n}</b><div class="mu">${sub}</div></div>${P[k] ? `<span class="tag" style="background:#7FCB6A44">${AR() ? '✓ تمام' : '✓ Done'}</span>` : `<button class="chip" data-m="${k}">${AR() ? 'اسمح' : 'Allow'}</button>`}</div>`).join('')}</div></div>`; };
  const refresh = async () => { try { P = await Simple.permState(); } catch (e) { P = {}; } if (p.isConnected) draw(); };
  p.addEventListener('click', async e => { const b = e.target.closest('[data-m]'); if (!b) return; e.stopPropagation(); try { await Simple.askPerm(b.dataset.m); } catch (e2) {} setTimeout(refresh, 900); setTimeout(refresh, 3000); });
  document.addEventListener('visibilitychange', function f() { if (!p.isConnected) { document.removeEventListener('visibilitychange', f); return; } if (document.visibilityState === 'visible') refresh(); });
  draw(); refresh();
}
async function diagPage() {
  const p = page(''), T0 = window.Together || {}, NW = window.NativeWidgets, PL = () => window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Aklatna;
  let pend = 0, push = false, fl = null, sure = false;
  const perm = ('Notification' in window) ? Notification.permission : 'unsupported';
  const btnR = (i2, n, m, sub) => `<button class="row" style="width:100%;text-align:start" data-m="${m}"><span class="icn">${ic(i2, 20)}</span><div class="t"><b>${n}</b>${sub ? `<div class="mu">${sub}</div>` : ''}</div>${chev()}</button>`;
  const draw = () => { p.innerHTML = `${pgHead(AR() ? 'إذا في مشكلة' : 'Having trouble?', AR() ? 'إذا في إشي مش واصل، اضغط «افحص» وصوّر النتيجة' : 'If something isn’t arriving, tap “Check” and screenshot the result')}<div class="pgb">
    <div class="sg" style="margin-top:0">${AR() ? 'الإشعارات' : 'Notifications'}</div><div class="set">${perm === 'granted' && push ? `<div class="row"><span class="icn">${ic('checkmark-circle-02', 20, 'var(--ol2)')}</span><div class="t"><b>${AR() ? 'مفعّلة' : 'Enabled'}</b><div class="mu">${AR() ? 'بيوصلك إشعار حتى لو التطبيق مسكّر' : 'You get notifications even when the app is closed'}</div></div></div>` : btnR('notification-01', AR() ? 'فعّل الإشعارات' : 'Enable notifications', 'push')}</div>
    <div class="sg">${AR() ? 'المزامنة' : 'Sync'}</div><div class="set"><div class="row"><span class="icn">${ic('clock-01', 20)}</span><div class="t"><b>${pend ? (AR() ? `${N(pend)} أشياء بتستنى النت` : `${N(pend)} items waiting for internet`) : (AR() ? 'كل إشي مرفوع ✓' : 'Everything uploaded ✓')}</b><div class="mu">${Cloud.liveState && Cloud.liveState() === 'on' ? (AR() ? 'التحديث الفوري شغّال' : 'Live updates on') : (AR() ? 'التحديث كل ١٥ ثانية' : 'Updates every 15 seconds')}</div></div></div>${btnR('share-08', AR() ? 'زامن هلأ' : 'Sync now', 'sync')}</div>
    <div class="sg">${AR() ? 'فحص الربط' : 'Link check'}</div><div class="set">${btnR('help-circle', AR() ? 'افحص' : 'Check', 'check', AR() ? 'كبسة مطوّلة: ابعت سجل الجوال' : 'Long press: share the phone log')}${btnR('notification-01', AR() ? 'إشعار تجربة للجوال التاني' : 'Test notification to the other phone', 'test')}</div><div id="dres" class="box" hidden></div>
    ${fl ? `<div class="sg">${AR() ? 'الزر العايم وأدوات الجوال' : 'Floating button & phone tools'}</div><div class="set">${btnR('shopping-cart-check-01', fl.on ? (fl.allowed ? (AR() ? 'الزر العايم: شغّال' : 'Floating button: on') : (AR() ? 'الزر العايم: بستنى الإذن' : 'Floating button: waiting for permission')) : (AR() ? 'الزر العايم: مطفي' : 'Floating button: off'), 'float')}${btnR('notification-01', AR() ? 'اخفِ إشعار الزر العايم' : 'Hide the floating button notification', 'quiet')}${btnR('voice', AR() ? 'تسجيلات بدون نت' : 'Offline recordings', 'recs')}${btnR('mic-01', AR() ? 'اختبار المايك' : 'Mic test', 'mict')}</div>` : ''}
    <div class="sg">${AR() ? 'النسخة' : 'Version'}</div><div class="set"><div class="row"><span class="icn">${ic('settings-01', 20)}</span><div class="t"><b class="num">${esc(T0.APP_VER || 'v77')}</b></div></div>${btnR('share-08', AR() ? 'حدّث التطبيق لآخر نسخة' : 'Update the app to the latest version', 'upd')}</div>
    <button class="btn r" style="margin-top:18px" data-m="leave">${sure ? (AR() ? 'أكيد؟ اضغط مرة ثانية' : 'Sure? Tap again') : (AR() ? 'اطلع من هالبيت على هالجوال' : 'Leave this home on this phone')}</button></div>`; };
  p.addEventListener('click', async e => { const b = e.target.closest('[data-m]'); if (!b) return; e.stopPropagation(); const m = b.dataset.m, res = p.querySelector('#dres');
    if (m === 'push') { try { await T0.X.askPush(true); } catch (e2) {} setTimeout(load, 1500); }
    if (m === 'sync') { try { Cloud.flush(); T0.sync(true); } catch (e2) {} toast(AR() ? 'عم نحدّث… ⏳' : 'Updating… ⏳'); setTimeout(load, 2000); }
    if (m === 'check') { if (b._long) { b._long = false; return; } res.hidden = false; res.textContent = AR() ? 'عم نفحص…' : 'Checking…'; try { await T0.runCheck(res); } catch (e2) { res.textContent = String(e2); } }
    if (m === 'test') { res.hidden = false; res.textContent = AR() ? 'عم نبعت…' : 'Sending…'; try { const r = await Cloud.testPush(S().link.house_id); res.textContent = r && r.ok ? (r.sent > 0 ? (AR() ? `وصل لـ ${N(r.sent)} جوال` : `Delivered to ${N(r.sent)} phone(s)`) : (AR() ? 'الجوال التاني مش مسجّل للإشعارات' : 'The other phone isn’t registered for notifications')) : (AR() ? 'ما زبط: ' : 'Failed: ') + ((r && r.err) || ''); } catch (e2) { res.textContent = AR() ? 'ما في نت' : 'No internet'; } }
    if (m === 'float' && NW) { try { const st = await NW.floatState(), r = await NW.setFloat(!st.on); fl = r; draw(); } catch (e2) { toast(AR() ? 'بدها APK جديد' : 'Needs a new APK'); } }
    if (m === 'quiet') { const P0 = PL(); try { if (P0 && P0.floatNoteSettings) await P0.floatNoteSettings(); else toast(AR() ? 'بدها APK جديد' : 'Needs a new APK'); } catch (e2) {} }
    if (m === 'recs') recsPage();
    if (m === 'mict') { const P0 = PL(); if (!P0 || !P0.micTest) { toast(AR() ? 'بدها APK جديد' : 'Needs a new APK'); return; } toast(AR() ? '🤫 ٣ ثواني سكوت، وبعدين احكي ٥ ثواني…' : '🤫 3 seconds of silence, then speak for 5 seconds…'); try { const r = await P0.micTest(); toast(r && r.ok ? (AR() ? '✓ خلص · ابعت الملف' : '✓ Done · share the file') : (AR() ? 'ما زبط' : 'Didn’t work')); } catch (e2) {} }
    if (m === 'upd') { try { await T0.hardUpdate(); } catch (e2) {} }
    if (m === 'leave') { if (U.as) return; if (!sure) { sure = true; draw(); setTimeout(() => { sure = false; if (p.isConnected) draw(); }, 3000); return; } try { await T0.leaveCurrent(); } catch (e2) { toast(AR() ? 'بدها نت 📶' : 'Needs internet 📶'); } }
  });
  p.addEventListener('pointerdown', e => { const b = e.target.closest('[data-m=check]'); if (!b) return; clearTimeout(p._lt); p._lt = setTimeout(async () => { const P0 = PL(); if (!P0 || !P0.shareLog) return; b._long = true; try { await P0.shareLog(); } catch (e2) {} }, 700); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => p.addEventListener(ev, () => clearTimeout(p._lt)));
  const load = async () => { try { pend = await Cloud.pending(); } catch (e) {} try { push = await Cloud.get('push'); } catch (e) {} try { if (NW && NW.floatState) fl = await NW.floatState(); } catch (e) { fl = null; } if (p.isConnected) draw(); };
  draw(); load();
}

/* ================= النشاط (زي النموذج المعتمد: rAct) ================= */
const dk = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const hm = iso => { try { const d = new Date(iso); return isNaN(d) ? '' : String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); } catch (e) { return ''; } };
function feed() {
  const out = [], tk = dk(new Date()), st = S();
  const pl = (st.plan || {})[tk] || {};
  Object.keys(pl).forEach(ty => { const e = pl[ty]; if (!e || !e.food) return; const d = DISHES.find(z => z.ar === e.food);
    out.push({k: 'food', w: e.by || (e.meta && e.meta.by) || '', ar: (e.cooked ? 'اعتمد ' : 'اختار ') + e.food, en: (e.cooked ? 'Picked ' : 'Chose ') + (d ? d.en : e.food), t: hm(e.cooked_at), ic: 'cooking-pot', img: d ? 'z77/w/' + d.id + '.webp' : ''}); });
  const W = window.Wallet && Wallet.api;
  if (W) { try { (W.period(W.curM()).rows || []).forEach(r => { const x = r.t; if (!x || x.del || x.day !== tk) return; if (money() !== 'all' && x.who !== me().name) return;
    out.push({k: 'ledger', w: x.who || '', ar: (x.kind === 'in' ? 'زاد ' : 'سجّل ') + '₪' + N(x.amount) + ' · ' + (x.title || ''), en: (x.kind === 'in' ? 'Added ' : 'Logged ') + '₪' + N(x.amount) + ' · ' + (x.title || ''), t: hm(x.at || x.ts || ''), ic: x.kind === 'in' ? 'plus-sign-circle' : 'wallet-01'}); }); } catch (e) {} }
  const o = (st.shop && st.shop.items) || [], dn = o.filter(x => x.done).length;
  if (o.length) out.push({k: 'order', w: '', ar: dn ? `انشطب ${N(dn)} من ${N(o.length)} بالطلبية` : `بالطلبية ${N(o.length)} صنف`, en: dn ? `${N(dn)} of ${N(o.length)} ticked in the order` : `${N(o.length)} items in the order`, t: '', ic: 'shopping-cart-check-01'});
  (REQ.list || []).forEach(q => out.push({k: 'ledger', w: q.from || '', ar: 'طلب ₪' + N(q.amount || 0) + (q.note ? ' · ' + q.note : ''), en: 'Asked for ₪' + N(q.amount || 0), t: hm(q.at || ''), ic: 'wallet-01'}));
  return out.sort((a, b) => (b.t || '').localeCompare(a.t || ''));
}
function rAct() {
  const ks = {all: AR() ? 'الكل' : 'All', food: t('food'), order: t('order'), ledger: t('ledger')};
  U.afil = U.afil || 'all';
  const F = feed(), ms = S().mem || [], nq = (window.OfflineQ && OfflineQ._n) || 0;
  const av = (n, sz) => `<span class="av" style="width:${sz}px;height:${sz}px;font-size:${Math.round(sz * .36)}px">${esc((n || '؟').slice(0, 2))}</span>`;
  const h = `<div class="hero">${topBar()}<div class="sum"><div class="ring">${ring(Math.min(1, F.length / 8))}<div class="c"><div><div class="big num">${N(F.length)}</div><div class="sm">${AR() ? 'اليوم' : 'today'}</div></div></div></div><div><div class="lab">${AR() ? 'اليوم بالبيت' : 'Today at home'}</div><div class="val w">${AR() ? 'شو صار' : 'What’s new'}</div><div class="note" style="margin-top:8px"><span style="display:flex">${ms.slice(0, 5).map((m, i) => `<span style="margin-inline-start:${i ? -8 : 0}px;display:inline-flex;box-shadow:0 0 0 2px #1f3312;border-radius:50%">${av(m.name, 28)}</span>`).join('')}</span></div></div></div>
    <div class="acts">${act('voice', AR() ? 'تسجيلات' : 'Recordings', 'recs', 1, nq || '')}${act('users', t('fam'), 'famsheet')}${act('clock-01', AR() ? 'تذكيرات' : 'Reminders', 'remind')}${act('notification-01', AR() ? 'الإشعارات' : 'Alerts', 'notifs')}</div>
    <div class="caps">${Object.keys(ks).map(k => `<button class="cap pl${U.afil === k ? ' on' : ''}" data-a="afil" data-x="${k}">${ks[k]}</button>`).join('')}</div></div>`;
  const L2 = F.filter(f => U.afil === 'all' || f.k === U.afil);
  let b = `<div class="sh"><b>${AR() ? 'شو صار اليوم' : 'What happened today'}</b></div>`;
  b += L2.map(f => `<div class="row fade">${av(f.w || houseName(), 44)}<div class="t"><b>${notr(f.w || houseName())}</b><div class="mu" style="font-size:13.5px;color:var(--ink);opacity:.85">${esc(AR() ? f.ar : f.en)}</div>${f.t ? `<div class="mu num">${f.t}</div>` : ''}</div>${f.img ? `<img class="ph" style="border-radius:12px;object-fit:contain;background:none" src="${f.img}" alt="">` : `<span class="icn">${ic(f.ic, 20, 'var(--mu)')}</span>`}</div>`).join('') || `<div class="empty">${AR() ? 'لسا ما صار إشي اليوم' : 'Nothing yet today'}</div>`;
  return h + `<div class="sheet"><div class="grab"></div>${b}</div>`;
}
function famSheet() { const tmp = document.createElement('div'); tmp.innerHTML = rFam(); const sh2 = tmp.querySelector('.sheet'); const hero = tmp.querySelector('.acts');
  const rowA = (i2, n2, a2) => `<button class="row" style="width:100%;text-align:start" data-a="${a2}"><span class="icn">${ic(i2, 20)}</span><div class="t"><b>${n2}</b></div>${ic(AR() ? 'arrow-left-01' : 'arrow-right-01', 18, 'var(--mu)')}</button>`;
  sheet(head(t('fam')) + (sh2 ? sh2.innerHTML.replace('<div class="grab"></div>', '') : '') + `<div class="set" style="margin-top:12px">${rowA('users', t('invite'), 'invite')}${rowA('home-01', t('houses'), 'houses')}${rowA('shield-user', t('roles'), 'roles')}</div>`); }

/* ================= الرسم ================= */
const R = {food: rFood, order: rOrder, ledger: rLedger, fam: rAct};
const TI = {food: 'cooking-pot', order: 'shopping-cart-check-01', ledger: 'wallet-01', fam: 'users'};
let root = null;
function build() {
  root = document.createElement('div'); root.id = 'z77';
  root.innerHTML = `<div class="zapp"><section class="scr" id="z-food"></section><section class="scr" id="z-order" hidden></section><section class="scr" id="z-ledger" hidden></section><section class="scr" id="z-fam" hidden></section>
    <div id="bar"><div class="pl"></div><button id="zbtn" data-a="zayt" aria-label="زيتونة">${LOGO(42)}</button></div><div id="toast"></div></div>`;
  document.body.appendChild(root);
  root.addEventListener('click', onClick);
  root.addEventListener('input', e => { if (e.target.id === 'z77oq') { U.oq = e.target.value; const L = root.querySelector('#z77shops'); if (L) L.innerHTML = shopsList(); return; } });
  root.addEventListener('input', e => { const i = e.target.closest && e.target.closest('[data-pr]'); if (!i) return; const it = ((S().shop || {}).items || [])[+i.dataset.pr]; if (!it) return; const v = parseFloat(AR_DIG(i.value)); it.pr = v > 0 ? v : ''; A().save(); const tt = root.querySelector('#z77tot'); if (tt) tt.textContent = '₪' + N(((S().shop || {}).items || []).filter(x => x.done && x.pr).reduce((a, x) => a + (+x.pr || 0), 0)); });
  const back = document.createElement('button'); back.id = 'z77back'; back.hidden = true; back.innerHTML = '← ' + t('back'); back.onclick = () => showNew(); document.body.appendChild(back);
}
function applyPrefs() {
  const dark = U.theme === 'dark' || (U.theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  root.dataset.theme = dark ? 'dark' : 'light'; document.body.classList.toggle('z77dark', dark); root.dataset.lang = U.lang; root.dir = AR() ? 'rtl' : 'ltr';
  const bk = $('#z77back'); if (bk) bk.textContent = (AR() ? '→ ' : '← ') + t('back');
}
function render(keep) {
  if (!root || root.hidden) return;
  const order = tabOrder(); if (!U.tab || !order.includes(U.tab)) U.tab = order[0];
  for (const k in R) { const el = $('#z-' + k); if (!el) continue; el.hidden = k !== U.tab; if (k === U.tab) { const sc = el.scrollTop; try { el.innerHTML = R[k](); } catch (e) { el.innerHTML = `<div class="empty">⚠️ ${esc(e.message)}</div>`; } if (keep) el.scrollTop = sc; } }
  $('#z77 #bar .pl').innerHTML = order.map(k => `<button class="tab${U.tab === k ? ' on' : ''}" data-a="tab" data-x="${k}">${ic(TI[k], 24, U.tab === k ? '#22261C' : 'rgba(255,255,255,.9)')}<span>${k === 'ledger' && money() === 'own' ? t('mine') : k === 'fam' ? t('act') : t(k)}</span></button>`).join('');
}
function toast(msg) { const el = $('#z77 #toast'); if (!el) return; el.innerHTML = `${LOGO(26)}<span>${esc(msg)}</span>`; el.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('show'), 3500); }

/* ---------- الشاشات القديمة للشغلات العميقة: بتفتح، وزر «رجوع» بيرجّع للجديدة ---------- */
function openOld(fn) {
  root.hidden = true; document.body.classList.remove('z77on'); document.body.classList.add('z77old'); $('#z77back').hidden = false; trOld();
  try { fn(); } catch (e) { console.warn(e); }
}
function showNew() { $('#z77back').hidden = true; root.hidden = false; document.body.classList.add('z77on', 'z77skin'); document.body.classList.remove('z77old'); render(); }

/* ---------- ورقة صغيرة ---------- */
let ov = null;
function sheet(html) {
  closeSheet(); ov = document.createElement('div'); ov.className = 'ov'; ov.innerHTML = `<div class="pn"><div class="grab"></div>${html}</div>`;
  ov.addEventListener('click', e => { if (e.target === ov) closeSheet(); });
  root.querySelector('.zapp').appendChild(ov); requestAnimationFrame(() => ov && ov.classList.add('show')); return ov.querySelector('.pn');
}
function closeSheet() { if (!ov) return; const o = ov; ov = null; o.classList.remove('show'); setTimeout(() => o.remove(), 250); }
const head = title => `<h3>${title}<button class="x" data-a="close">${ic('cancel-01', 18)}</button></h3>`;
const opt = (a, x, on, lab) => `<button class="cap pl${on ? ' on' : ''}" style="color:var(--ink);background:${on ? 'var(--cr)' : 'var(--chip)'}" data-a="${a}" data-x="${x}">${lab}</button>`;

/* صفحات كاملة زي النموذج (page + pgHead) */
function page(html) { const p = document.createElement('div'); p.className = 'pg'; p.innerHTML = html; root.querySelector('.zapp').appendChild(p); requestAnimationFrame(() => p.classList.add('show')); return p; }
function closePage(btn) { const p = btn.closest('.pg'); if (!p) return; p.classList.remove('show'); setTimeout(() => p.remove(), 320); }
const pgHead = (title, sub = '') => `<div class="pgh"><div class="top" style="padding:0"><button class="ibtn" data-a="back">${ic(AR() ? 'arrow-right-01' : 'arrow-left-01', 20, '#fff')}</button><div class="grow"></div></div><h2>${title}</h2>${sub ? `<div style="opacity:.7;font-size:13px">${sub}</div>` : ''}</div>`;
const chev = () => ic(AR() ? 'arrow-left-01' : 'arrow-right-01', 18, 'var(--mu)');
function settingsPage() {
  const p = page('');
  const draw = () => { const n = ((S().mem || []).find(x => x.me) || {}).notif || {}, nOn = !(n.off || []).length;
    p.innerHTML = `${pgHead(t('settings'))}<div class="pgb">
  <div class="sg" style="margin-top:0">${AR() ? 'الشكل' : 'Appearance'}</div><div class="box thm">${[['light', AR() ? 'فاتح' : 'Light', '#F7F4EC', '#3F6A22'], ['dark', AR() ? 'غامق' : 'Dark', '#12170F', '#F4C95D'], ['system', AR() ? 'حسب الجوال' : 'System', 'linear-gradient(90deg,#12170F 50%,#F7F4EC 50%)', '#8a9a6a']].map(([k, n2, bg, fg]) => `<button class="${U.theme === k ? 'on' : ''}" data-a="theme" data-x="${k}"><i style="background:${bg}"><b style="position:absolute;left:10px;right:10px;top:10px;height:20px;border-radius:6px;background:${fg};opacity:.9"></b><b style="position:absolute;left:10px;right:30px;top:38px;height:7px;border-radius:4px;background:${fg};opacity:.35"></b><b style="position:absolute;left:10px;right:16px;top:52px;height:7px;border-radius:4px;background:${fg};opacity:.35"></b></i>${n2}</button>`).join('')}</div>
  <div class="sg">${AR() ? 'اللغة · Language' : 'Language · اللغة'}</div><div class="box"><div class="seg"><button class="${AR() ? 'on' : ''}" data-a="lang" data-x="ar">العربي</button><button class="${!AR() ? 'on' : ''}" data-a="lang" data-x="en">English</button></div></div>
  <div class="sg">${AR() ? 'زيتونة' : 'Zaytouna'}</div><div class="set">
   <button class="row" style="width:100%;text-align:start" data-a="zvoice"><span class="icn">${ic('mic-01', 20)}</span><div class="t"><b>${AR() ? 'صوت زيتونة' : 'Zaytouna’s voice'}</b></div>${chev()}</button>
   <button class="row" style="width:100%;text-align:start" data-a="zai"><span class="icn">${ic('book-open-01', 20)}</span><div class="t"><b>${AR() ? 'زيتونة بتتذكر العمليات' : 'Zaytouna remembers activity'}</b><div class="mu">${AR() ? 'الطبخ والطلبية والدفتر · ومفتاح جيميناي' : 'Cooking, orders, ledger · Gemini key'}</div></div>${chev()}</button></div>
  <div class="sg">${AR() ? 'التطبيق' : 'App'}</div><div class="set">
   <button class="row" style="width:100%;text-align:start" data-a="notif"><span class="icn">${ic('notification-01', 20)}</span><div class="t"><b>${AR() ? 'الإشعارات' : 'Notifications'}</b><div class="mu">${nOn ? (AR() ? 'كلها شغالة' : 'All on') : (AR() ? 'في أنواع مسكّرة' : 'Some are off')}</div></div>${chev()}</button>
   ${realAdmin() ? `<button class="row" style="width:100%;text-align:start" data-a="viewas"><span class="icn">${ic('users', 20)}</span><div class="t"><b>${AR() ? 'شوف التطبيق كأنك…' : 'View the app as…'}</b></div>${chev()}</button>` : ''}
   <button class="row" style="width:100%;text-align:start" data-a="moreset"><span class="icn">${ic('settings-01', 20)}</span><div class="t"><b>${t('more')}</b></div>${chev()}</button></div>
  <div class="sg">${AR() ? 'إذا في مشكلة' : 'Having trouble?'}</div><div class="set">
   <button class="row" style="width:100%;text-align:start" data-a="zvoice"><span class="icn">${ic('help-circle', 20)}</span><div class="t"><b>${AR() ? 'افحص المايك والصوت' : 'Test mic & audio'}</b></div>${chev()}</button>
</div>
  <div class="mu" style="text-align:center;margin-top:18px">${LOGO(36)}<div>${AR() ? 'زيتونة' : 'Zaytouna'} <span class="num">v77</span></div></div></div>`; };
  p._draw = draw; draw();
}

/* «الأدوار والصلاحيات» زي النموذج: مدير البيت · ماسك المصاري · شو بيهمه */
const focusOf = m => { const tg = tagsOf(m); return tg.includes('cook') ? 'cook' : tg.includes('shop') ? 'shop' : 'eat'; };
const FOCUS = {cook: ['بيطبخ', 'Cooks'], shop: ['بيتسوّق', 'Shops'], eat: ['بياكل بس', 'Just eats']};
const homeTabOf = m => m.money === 'all' || m.admin ? 'ledger' : focusOf(m) === 'cook' ? 'food' : focusOf(m) === 'shop' ? 'order' : 'food';
function rolesPage() {
  const p = page(''), can = realAdmin();
  const draw = () => { const ms = S().mem || [];
    p.innerHTML = `${pgHead(AR() ? 'الأدوار والصلاحيات' : 'Roles & permissions', AR() ? 'كل واحد بيشوف اللي بيهمه' : 'Everyone sees what matters to them')}<div class="pgb">
  <div class="box" style="margin-top:0;line-height:1.8;font-size:13.5px"><b>${AR() ? 'كيف بنحدّد؟' : 'How it works'}</b><br>${AR() ? '• <b>مدير البيت</b>: اللي فتح البيت بالتطبيق. بيضيف العيلة وبيوزّع الأدوار، وبيقدر يسلّمها لغيره.<br>• <b>ماسك المصاري</b>: بيشوف الرصيد والتقارير وبيحط الحدود. ممكن يكون الأب أو الأم أو ابن كبير، وممكن أكتر من واحد.<br>• <b>الباقي</b>: بيسجّلوا مصاريفهم وبيشوفوا اللي إلهم بس.<br>• <b>شو بيهمه</b>: بيحدّد أول شاشة بتفتح والأزرار اللي قدامه.' : '• <b>Home admin</b>: whoever created the home. Adds family, assigns roles, can hand it over.<br>• <b>Money manager</b>: sees balance & reports, sets limits. Any adult, can be more than one.<br>• <b>Everyone else</b>: logs their own expenses and sees only theirs.<br>• <b>Focus</b>: decides the first screen and the main buttons.'}</div>
  ${!can ? `<div class="box mu" style="text-align:center">${AR() ? 'بس مدير البيت بيقدر يغيّر الأدوار' : 'Only the home admin can change roles'}</div>` : ''}
  ${ms.map((m, i) => `<div class="set" style="margin-top:12px"><div class="row"><span class="av">${notr((m.name || '?').slice(0, 2))}</span><div class="t"><b>${notr(m.name || '')}${m.me ? ` (${t('you')})` : ''}</b><div class="mu">${AR() ? 'بيفتح على' : 'Opens on'} «${t(homeTabOf(m))}»</div></div></div>
   <div class="row"><div class="t"><b style="font-size:14px">${AR() ? 'مدير البيت' : 'Home admin'}</b></div><button class="tg${m.admin ? ' on' : ''}" data-a="rset" data-x="${i}:admin" ${can ? '' : 'disabled'}></button></div>
   <div class="row"><div class="t"><b style="font-size:14px">${AR() ? 'ماسك المصاري' : 'Money manager'}</b><div class="mu">${AR() ? 'الرصيد · التقارير · الحدود' : 'Balance · reports · limits'}</div></div><button class="tg${m.money === 'all' ? ' on' : ''}" data-a="rset" data-x="${i}:money" ${can ? '' : 'disabled'}></button></div>
   <div class="row"><div class="t"><b style="font-size:14px">${AR() ? 'شو بيهمه' : 'Focus'}</b></div><div class="seg" style="width:200px">${Object.keys(FOCUS).map(f => `<button class="${focusOf(m) === f ? 'on' : ''}" data-a="rset" data-x="${i}:focus:${f}" ${can ? '' : 'disabled'}>${AR() ? FOCUS[f][0] : FOCUS[f][1]}</button>`).join('')}</div></div></div>`).join('')}
  ${can ? `<button class="btn g" style="margin-top:14px" data-a="moreset">${ic('users', 18)}${t('invite')}</button>` : ''}</div>`; };
  p._draw = draw; draw();
}
async function roleSet(x, pg2) {
  const [i, k, f] = x.split(':'), ms = S().mem || [], m = ms[+i]; if (!m || !realAdmin()) return;
  const nv = {admin: !!m.admin, money: m.money || 'own', tags: tagsOf(m).filter(z => z !== 'cook' && z !== 'shop')};
  if (k === 'admin') { nv.admin = !m.admin; if (!nv.admin && ms.filter(z => z.admin).length < 2) { toast(AR() ? 'لازم يضل بالبيت مدير واحد على الأقل' : 'The home needs at least one admin'); return; } }
  if (k === 'money') nv.money = m.money === 'all' ? 'own' : 'all';
  const fo = k === 'focus' ? f : focusOf(m); if (fo !== 'eat') nv.tags.push(fo);
  const old = {admin: m.admin, money: m.money, tags: m.tags};
  Object.assign(m, {admin: nv.admin, money: nv.money, tags: nv.tags}); if (pg2 && pg2._draw) pg2._draw();
  try { await Cloud.rpc('set_member', {p_house: S().link.house_id, p_user: m.uid, p_perms: null, p_role: null, p_remove: false, p_tags: nv.tags, p_admin: nv.admin, p_money: nv.money}); A().save(); render(true); }
  catch (e) { Object.assign(m, old); if (pg2 && pg2._draw) pg2._draw(); toast(AR() ? 'ما زبط · جرّب كمان مرة' : 'Didn’t work · try again'); }
}
async function meSheet() {
  let acc = null; try { acc = window.Cloud && Cloud.account ? await Cloud.account() : null; } catch (e) {}
  const m0 = (S().mem || []).find(x => x.me) || {}, ms = S().mem || [], code = (S().link || {}).code || '';
  const tagsT = m => { const a = []; if (m.admin) a.push(`<span class="tag" style="background:#F4C95D55">${AR() ? 'مدير البيت' : 'Home admin'}</span>`); if (m.money === 'all') a.push(`<span class="tag" style="background:#7FCB6A44">${AR() ? 'ماسك المصاري' : 'Money manager'}</span>`); a.push(`<span class="tag">${AR() ? FOCUS[focusOf(m)][0] : FOCUS[focusOf(m)][1]}</span>`); return a.join(''); };
  const houses = (window.X && X.houses ? X.houses() : null) || [];
  page(`${pgHead(t('account'))}<div class="pgb"><div class="box" style="display:flex;align-items:center;gap:12px;margin-top:0"><span class="av" style="width:56px;height:56px;font-size:22px">${notr(avTxt())}</span><div class="t"><b style="font-size:18px">${notr(S().name || m0.name || '')}</b><div class="mu">${acc ? esc(acc.email) + ' · ' + t('google') : ''}</div><div class="tags">${tagsT(m0)}</div></div></div>
  <div class="sg">${AR() ? 'بيوتي' : 'My homes'}</div><div class="set"><div class="row"><span class="icn">${ic('home-01', 20)}</span><div class="t"><b>${notr(houseName())}</b></div><span class="tag">${AR() ? 'هلأ' : 'Current'}</span></div><button class="row" style="width:100%;text-align:start" data-a="houses"><span class="icn">${ic('add-01', 20)}</span><div class="t"><b>${AR() ? 'زيد بيت أو بدّل' : 'Add or switch home'}</b></div>${chev()}</button></div>
  <div class="sg">${t('fam')}</div><div class="set">${ms.map(m => `<div class="row"><span class="av" style="width:38px;height:38px">${notr((m.name || '?').slice(0, 2))}</span><div class="t"><b>${notr(m.name || '')}</b><div class="tags">${tagsT(m)}</div></div></div>`).join('')}</div>
  <button class="btn y" style="margin-top:10px" data-a="roles">${ic('crown', 18, '#22261C')}${AR() ? 'الأدوار والصلاحيات' : 'Roles & permissions'}</button>
  ${code ? `<div class="box" style="display:flex;align-items:center;gap:10px"><div class="t"><b>${AR() ? 'كود الدعوة' : 'Invite code'}</b><div class="num" style="font-size:22px;font-weight:700;letter-spacing:3px">${esc(code)}</div></div><button class="btn g sm" data-a="copycode" data-x="${esc(code)}">${ic('copy-01', 16)}${AR() ? 'انسخ' : 'Copy'}</button></div>` : ''}</div>`);
}
function addSheet() {
  const st = {n: '', q: 0}, pn = sheet('');
  const QS = [[1, '', '1'], [2, '', '2'], [0.5, 'كيلو', AR() ? '½ كيلو' : '½ kg'], [1, 'كيلو', AR() ? '1 كيلو' : '1 kg'], [2, 'كيلو', AR() ? '2 كيلو' : '2 kg']];
  const FREQ = (() => { const c = {}; ((S().shop || {}).items || []).concat(((S().shopHist || []))).forEach(x => { if (x && x.t) c[x.t] = (c[x.t] || 0) + 1; }); const top = Object.keys(c).sort((a, b) => c[b] - c[a]).slice(0, 6); return top.length >= 3 ? top : ['دجاج', 'خبز', 'لبن', 'بيض', 'زيت', 'بندورة']; })();
  const draw = () => { pn.innerHTML = `<div class="grab"></div>${head(AR() ? 'صنف جديد' : 'New item', 'add-01')}
    <div class="zin" style="margin-top:4px"><input id="z77add" placeholder="${AR() ? 'شو بدك؟ مثلاً: دجاج' : 'What? e.g. chicken'}" value="${esc(st.n)}"></div>
    <div class="lbl">${AR() ? 'الكمية' : 'Quantity'}</div><div class="opt num">${QS.map((q, k) => `<button class="${st.q === k ? 'on' : ''}" data-m="q" data-x="${k}">${q[2]}</button>`).join('')}</div>
    <div class="lbl">${AR() ? 'من الأكتر طلباً' : 'Frequent'}</div><div class="opt">${FREQ.map(q => `<button data-m="n" data-x="${esc(q)}">${esc(dishName(q))}</button>`).join('')}</div>
    <button class="btn y" style="margin-top:14px" data-m="s">${AR() ? 'زيد' : 'Add'}</button>`;
    const i2 = pn.querySelector('#z77add'); i2.oninput = () => { st.n = i2.value; }; i2.onkeydown = e => { if (e.key === 'Enter') pn.querySelector('[data-m=s]').click(); }; };
  pn.onclick = e => { const b = e.target.closest('[data-m]'); if (!b) return; const m = b.dataset.m, x = b.dataset.x;
    if (m === 'q') st.q = +x; if (m === 'n') st.n = x;
    if (m === 's') { if (!st.n.trim()) return; const q = QS[st.q]; addItem(st.n.trim(), q[0], q[1]); closeSheet(); return; }
    draw(); setTimeout(() => { const i3 = pn.querySelector('#z77add'); if (i3 && m !== 'q') i3.focus(); }, 30); };
  draw(); setTimeout(() => { const i4 = pn.querySelector('#z77add'); if (i4) i4.focus(); }, 150);
}
function addItem(txt, q, u) {
  txt = String(txt || '').trim(); if (!txt) return;
  const s = S(); if (!s.shop) s.shop = {items: [], note: ''};
  if (!s.shop.items.some(i => !i.done && i.t === txt)) s.shop.items.push(Object.assign({t: txt, done: false, at: Date.now(), n: 1}, u || (q && q !== 1) ? {q, u: u || ''} : {}));
  A().save(); if (window.Together) Together.shopChanged(); render(true); toast('🛒 ' + txt);
}

/* ---------- الكبسات ---------- */
function onClick(e) {
  const b = e.target.closest('[data-a]'); if (!b || !root.contains(b)) return;
  const a = b.dataset.a, x = b.dataset.x, A0 = A();
  if (U.as && !['tab', 'asoff', 'settings', 'close', 'lang', 'theme', 'mon', 'me', 'back', 'afil', 'rest', 'out', 'msec', 'cat', 'tx', 'reports', 'famsheet', 'notifs', 'roles'].includes(a)) { toast(AR() ? '👀 هاد عرض بس — ارجع لحسابك عشان تعمل إشي' : '👀 Preview only — go back to act'); return; }
  switch (a) {
    case 'tab': if (x !== 'food' && W77.ph !== 'idle') { if (W77.busy) break; trayIdle(); } if (x !== 'food') W77.again = false; U.tab = x; LS('tab', x); render(); root.querySelector('#z-' + x).scrollTop = 0; break;
    case 'zayt': if (window.Voice) Voice.open({listen: true}); break;
    case 'intro': LS('introCard', 0); render(true); if (window.Voice) { Voice.open({listen: false}); setTimeout(() => { try { Voice.handle(AR() ? 'عرّفيني على حالك، شو بتقدري تعملي؟' : 'Introduce yourself, what can you do?'); } catch (e2) {} }, 400); } break;
    case 'introno': LS('introCard', 0); render(true); break;
    case 'settings': settingsPage(); break;
    case 'back': closePage(b); break;
    case 'zvoice': voicePage(); break;
    case 'zai': aiPage(); break;
    case 'me': meSheet(); break;
    case 'close': closeSheet(); break;
    case 'lang': U.lang = x; LS('lang', x); try { const m0 = (S().mem || []).find(z => z.me); if (m0 && S().link) { m0.notif = Object.assign({}, m0.notif || {}, {lang: x}); Cloud.rpc('set_my_notif', {p_house: S().link.house_id, p_notif: m0.notif}).catch(() => {}); } } catch (e7) {} applyPrefs(); closeSheet(); render(); trOld(); root.querySelectorAll('.pg').forEach(q => q._draw && q._draw()); break;
    case 'theme': U.theme = x; LS('theme', x); applyPrefs(); closeSheet(); root.querySelectorAll('.pg').forEach(q => q._draw && q._draw()); break;
    case 'moreset': closeSheet(); moreSetPage(); break;
    case 'houses': closeSheet(); housesPage(); break;
    case 'invsend': try { Simple.sendInvite(); } catch (e6) {} break;
    /* أكلتنا */
    case 'wheel': W77.again = true; U.tab = 'food'; render(); break;
    case 'pick': pickSheet(mealNow()); break;
    case 'meal': { const k = A0.keyOf(A0.today()), e2 = (S().plan[k] || {})[x]; if (e2 && e2.food && e2.how !== 'closed') recipePage(e2.food); else pickSheet(x); break; }
    case 'closed': pickSheet(mealNow()); break;
    case 'foods': U.tab = 'food'; U.fsub = 'foods'; render(); break;
    case 'days': U.tab = 'food'; U.fsub = 'hist'; render(); break;
    case 'out': outSheet(); break;
    case 'rest': restSheet(x); break;
    case 'osub': U.osub = x; LS('osub', x); render(true); if (x === 'shops') loadRest(); break;
    case 'ocat': U.ocat = x; render(true); break;
    case 'omore': (U.ogx = U.ogx || {})[x] = 1; render(true); break;
    case 'fsub': U.fsub = x; render(true); break;
    case 'ftype': U.ftype = x; render(true); break;
    case 'trayedit': trayEdit(); break;
    case 'dish': dishSheet(x); break;
    case 'again': { if (!canOK() || U.as) break; A0.commitMeal(mealNow(), {food: x, sides: [], how: 'hand'}, true); closeSheet(); W77.again = false; U.fsub = 'today'; render(); toast(AR() ? 'اعتمدناها ✓' : 'Set ✓'); break; }
    case 'suggest': if (window.Voice) { Voice.open({listen: false}); setTimeout(() => { try { Voice.handle(AR() ? 'شو نطبخ اليوم؟' : 'What should we cook today?'); } catch (e2) {} }, 400); } break;
    case 'recipe': { const e3 = (S().plan[A0.keyOf(A0.today())] || {})[mealNow()]; if (e3 && e3.food) recipePage(e3.food); else toast(AR() ? 'اختاروا أكلة اليوم أول' : 'Pick today’s dish first'); break; }
    case 'recipeof': closeSheet(); recipePage(x); break;
    case 'cookgo': { const e4 = (S().plan[A0.keyOf(A0.today())] || {})[mealNow()]; if (e4 && e4.food) recipePage(e4.food); break; }
    case 'missing': missingSheet(); break;
    case 'chefs': chefsPage(); break;
    case 'afil': U.afil = x; render(true); break;
    case 'famsheet': famSheet(); break;
    case 'notifs': notifSheet(); break;
    case 'recs': closeSheet(); recsPage(); break;
    case 'remind': closeSheet(); timersPage(); break;
    case 'msec': { const el2 = root.querySelector('#z77sec' + x); if (el2) el2.scrollIntoView({behavior: 'smooth', block: 'start'}); break; }
    case 'photos': photosSheet(); break;
    case 'redo': Cloud.rpc('redo_dish_photo', {p_name: x}).then(() => toast(AR() ? 'رح تتولّد من جديد' : 'Will be redone')).catch(() => toast(AR() ? 'ما زبط' : 'Failed')); break;
    case 'trayspin': traySpin(); break;
    case 'trayagain': trayIdle(); render(true); setTimeout(traySpin, 450); break;
    case 'traymeal': if (W77.ph === 'spin' || W77.ph === 'win') break; W77.meal = mealNow() === 'dinner' ? 'lunch' : 'dinner'; trayIdle(); render(true); break;
    case 'trayok': trayOK(); break;
    case 'traysug': { const d = DISH[W77.res]; try { if (window.More && More.wishSend) More.wishSend(d.ar); } catch (e2) {} toast((AR() ? 'اقترحت ' : 'Suggested ') + (d ? (AR() ? d.ar : d.en) : '')); trayIdle(); render(); break; }
    case 'change': W77.again = true; trayIdle(); render(); break;
    /* الطلبية */
    case 'tick': { const it = (S().shop || {items: []}).items[+x]; if (!it) break; it.done = !it.done; A0.save(); if (window.Together) Together.shopChanged(); render(true); break; }
    case 'additem': addSheet(); break;
    case 'addok': { const i = root.querySelector('#z77add'); addItem(i && i.value); closeSheet(); break; }
    case 'shopmode': U.shopMode = !U.shopMode; render(true); break;
    case 'nf': { const it = ((S().shop || {}).items || [])[+x]; if (it) { it.nf = !it.nf; A0.save(); if (window.Together) Together.shopChanged(); render(true); } break; }
    case 'finish': shopFinish(); break;
    case 'clearbought': { const sh2 = S().shop; if (sh2 && sh2.items) { sh2.items = sh2.items.filter(i => !i.done); A0.save(); if (window.Together) Together.shopChanged(); render(true); toast(AR() ? 'انمسحت ✅' : 'Cleared ✅'); } break; }
    case 'ranout': pantryPage(); break;
    case 'prices': pricesPage(); break;
    /* الدفتر */
    case 'mon': U.mon = Math.max(0, U.mon + (+x)); render(); break;
    case 'spend': moneySheet('out'); break;
    case 'bill': case 'receipt': receipt(); break;
    case 'deposit': moneySheet('in'); break;
    case 'cat': catSheet(x); break;
    case 'txedit': { const tx = Wallet.api.W().tx.find(z => String(z.id) === x); if (tx) { closeSheet(); setTimeout(() => moneySheet(tx.kind, tx), 320); } break; }
    case 'txdel': { const tx = Wallet.api.W().tx.find(z => String(z.id) === x); if (tx && !U.as) { Wallet.api.save(Object.assign({}, tx, {del: true}), 'حذف'); closeSheet(); render(); toast(AR() ? 'انحذفت' : 'Deleted'); } break; }
    case 'reports': reports(); break;
    case 'excel': try { Wallet.exportNow(); } catch (e2) {} break;
    case 'tx': txSheet(x); break;
    case 'askmoney': askSheet(); break;
    case 'askok': askSend(); break;
    case 'reqok': answerReq(x, true); break;
    case 'reqno': answerReq(x, false); break;
    case 'notif': notifSheet(); break;
    case 'ntog': notifToggle(x); break;
    case 'viewas': asSheet(); break;
    case 'asset': { const m = (S().mem || [])[+x]; if (m) { U.as = m; U.tab = null; closeSheet(); render(); toast((AR() ? '👀 بتشوف كأنك ' : '👀 Viewing as ') + (m.name || '')); } break; }
    case 'asoff': U.as = null; U.tab = null; render(); break;
    /* العيلة */
    case 'member': closeSheet(); rolesPage(); break;
    case 'invite': closeSheet(); inviteSheet(); break;
    case 'roles': closeSheet(); rolesPage(); break;
    case 'copycode': try { navigator.clipboard.writeText(x).then(() => toast(AR() ? 'انتسخ ✓' : 'Copied ✓')).catch(() => toast(x)); } catch (e5) { toast(x); } break;
    case 'rset': roleSet(x, b.closest('.pg')); break;
  }
}

/* v77: زيتونة والإشعارات بيفتحوا صفحات بالاسم (App.showView). مع الشكل الجديد: الصفحات الأساسية بتصير تابات،
   والباقي بيفتح بالقديم مع «رجوع» — هيك ما في أمر صوتي بيضيع ورا الشكل الجديد. (قائمة الأسماء بمكان واحد) */
const ROUTES = {home: 'food', shop: 'order', wallet: 'ledger', house: 'fam'};
/* الشاشات الداخلية اللي انبنت بالتصميم الجديد: أي حدا بينادي القديمة (زيتونة، إشعار، رابط) بيفتح الجديدة */
/* ================= v77 تسجيل الدخول الجديد =================
   1) أهلا + «المتابعة باستخدام Google»  2) شيت حسابات Google تبع الأندرويد  3) أهلاً فلان: بيت جديد / عندي دعوة
   4) شو بتعمل بالبيت؟ (أكتر من وحدة) + اسم البيت  5) التطبيق، وكرت «تعرّف على زيتونة؟» اختياري. الأذونات بتنطلب وقت ما تلزم. */
const GSVG = `<svg width="20" height="20" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.1C12.5 13.7 17.8 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.4-4.6 7l7.4 5.8c4.3-4 6.9-9.9 6.9-17.3z"/><path fill="#FBBC05" d="M10.6 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.8c-2.1 1.4-4.8 2.3-8.5 2.3-6.2 0-11.5-4.2-13.4-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z"/></svg>`;
const OLV = (sz = 64) => `<svg width="${sz}" height="${sz}" viewBox="18 8 72 80"><path d="M54 26 C74 26 84 40 84 54 C84 70 70 80 54 80 C49 80 45 79 41 77 L28 84 L32 71 C26 66 24 60 24 54 C24 38 36 26 54 26Z" fill="#F4C95D"/><path d="M58 22 C60 14 68 10 76 12 C72 18 66 22 58 22Z" fill="#7FCB6A"/><path d="M44 50 v8 M50 46 v16 M56 42 v24 M62 46 v16 M68 50 v8" stroke="#3B5A20" stroke-width="3.4" stroke-linecap="round"/></svg>`;
const OB = {st: null};
const obApi = () => (window.Simple && Simple.obApi) || null;
function obNew(start) {
  if (S() && S().link && start !== 'house') return;
  const t2 = obApi() && obApi().takeInv ? obApi().takeInv() : null; if (t2) OB.inv = t2; const inv = OB.inv || null;
  OB.st = {step: 'hi', name: '', email: '', inv, tags: [], hn: '', err: ''};
  if (start === 'house' || start === 'role') OB.st.step = 'what';
  let w = document.getElementById('sOnb');
  if (!w || w.parentNode !== root.querySelector('.zapp')) { if (w) w.remove(); w = document.createElement('div'); w.id = 'sOnb'; root.querySelector('.zapp').append(w); }
  w.hidden = false; root.hidden = false;
  (async () => { try { const a = window.Cloud && Cloud.account ? await Cloud.account() : null; if (a && OB.st) { OB.st.email = a.email || ''; OB.st.name = OB.st.name || String(a.name || '').split(' ')[0]; if (OB.st.step === 'hi') OB.st.step = OB.st.inv ? 'tags' : 'what'; obDraw(); } } catch (e) {} })();
  obDraw();
}
function obClose() { const w = document.getElementById('sOnb'); if (w) w.hidden = true; OB.st = null; const b = root.querySelector('#bar'); if (b) b.style.display = ''; render(); }
const obHead = (top, title, sub) => `<div class="hero" style="padding-bottom:50px"><div style="padding:calc(env(safe-area-inset-top,0px) + 40px) 20px 0;color:#fff">${top}<div style="font-size:24px;font-weight:700;margin-top:4px">${title}</div>${sub ? `<div style="opacity:.75;font-size:13px;margin-top:4px">${sub}</div>` : ''}</div></div>`;
function obDraw() {
  const w = document.getElementById('sOnb'), st = OB.st; if (!w || !st) return;
  const b = root.querySelector('#bar'); if (b) b.style.display = 'none';
  const err = st.err ? `<div style="color:var(--rd);font-weight:700;margin-top:12px;text-align:center">${esc(st.err)}</div>` : '';
  let h = '';
  if (st.step === 'hi') {
    const g = window.Cloud && Cloud.canGoogle && Cloud.canGoogle();
    h = `<div class="hero" style="min-height:100%;border-radius:0;display:flex;flex-direction:column;padding:calc(env(safe-area-inset-top,0px) + 60px) 24px calc(env(safe-area-inset-bottom,0px) + 30px);box-sizing:border-box;color:#fff">
      <div style="margin:auto 0 0">${OLV(72)}<div style="font:700 46px Mes,Cai,sans-serif;color:#F4C95D;margin-top:8px">${AR() ? 'زيتونة' : 'Zaytouna'}</div>
      <div style="font-size:22px;font-weight:700;margin-top:10px;line-height:1.5">${AR() ? 'أكل العيلة، الطلبية،<br>ومصاريف البيت… بمكان واحد' : 'Family meals, the shopping list<br>and home expenses… in one place'}</div>
      <div style="opacity:.75;font-size:14px;margin-top:8px">${AR() ? 'ولما تحكي مع زيتونة، بتعمل كل إشي عنك' : 'Talk to Zaytouna and she does it all for you'}</div>
      ${st.inv ? `<div style="margin-top:16px;background:rgba(255,255,255,.12);border-radius:16px;padding:12px 14px;font-size:14px">${ic('users', 18, '#F4C95D')} ${esc(st.inv.by ? st.inv.by + (AR() ? ' دعاك لـ' : ' invited you to ') : (AR() ? 'إجتك دعوة لـ' : 'You’re invited to '))}<b data-notr>${esc(st.inv.hn || (AR() ? 'بيت على زيتونة' : 'a home on Zaytouna'))}</b></div>` : ''}</div>
      <div style="margin-top:auto;padding-top:30px">${g ? `<button data-ob="google" style="width:100%;border:0;border-radius:18px;padding:15px;background:#fff;color:#1f1f1f;font:700 16px Mes,Cai,sans-serif;display:flex;align-items:center;justify-content:center;gap:10px;box-shadow:0 6px 20px rgba(0,0,0,.25)">${GSVG}${AR() ? 'المتابعة باستخدام Google' : 'Continue with Google'}</button>`
        : `<button class="btn y" data-ob="start">${AR() ? 'يلا نبلّش' : 'Let’s start'}</button>`}${err}</div></div>`;
  } else if (st.step === 'what') {
    const opt = (k, i, t1, s1, main) => `<button data-ob="${k}" style="width:100%;text-align:start;display:flex;align-items:center;gap:12px;border:0;border-radius:20px;padding:16px;margin-top:10px;background:${main ? '#F4C95D' : 'var(--card)'};color:${main ? '#22261C' : 'var(--ink)'};font-family:inherit"><span style="width:46px;height:46px;border-radius:14px;flex:none;background:${main ? 'rgba(0,0,0,.08)' : 'var(--chip)'};display:grid;place-items:center">${ic(i, 24, main ? '#22261C' : 'var(--ol2)')}</span><div><b style="font-size:16px">${t1}</b><div style="font-size:12.5px;opacity:.75;margin-top:2px">${s1}</div></div></button>`;
    const av = st.name ? `<span style="width:52px;height:52px;border-radius:50%;background:#C8432B;display:grid;place-items:center;font:700 20px Mes,Cai,sans-serif;flex:none" data-notr>${esc([...st.name][0])}</span>` : `<span style="flex:none">${OLV(52)}</span>`;
    h = `<div class="hero" style="padding-bottom:50px"><div style="padding:calc(env(safe-area-inset-top,0px) + 40px) 20px 0;color:#fff;display:flex;align-items:center;gap:12px">${av}<div>${st.email ? `<div style="opacity:.75;font-size:13px">${AR() ? 'دخلت بحساب ' : 'Signed in as '}<bdi>${esc(st.email)}</bdi></div>` : ''}<div style="font-size:24px;font-weight:700">${AR() ? 'أهلاً' : 'Hi'}${st.name ? ' <span data-notr>' + esc(st.name) + '</span>' : ''} 👋</div></div></div></div>
      <div class="sheet" style="margin-top:-24px;min-height:70vh"><div class="grab"></div><div style="font-size:20px;font-weight:700;margin-top:4px">${AR() ? 'شو بدك تعمل؟' : 'What would you like to do?'}</div>
      ${opt('new', 'home-01', AR() ? 'بيت جديد' : 'New home', AR() ? 'إنت أول واحد من العيلة على زيتونة' : 'You’re the first of the family on Zaytouna', 1)}${opt('have', 'users', AR() ? 'عندي دعوة' : 'I have an invite', AR() ? 'حدا من العيلة بعتلك رابط أو كود' : 'Someone sent you a link or a code')}
      ${st.code ? `<div style="display:flex;gap:8px;margin-top:12px"><input id="obCode" inputmode="numeric" maxlength="60" placeholder="${AR() ? 'الكود من 6 أرقام أو الرابط' : '6-digit code or the link'}" style="flex:1;min-width:0;height:50px;border-radius:16px;border:1px solid var(--ln);background:var(--card);color:var(--ink);padding:0 14px;font:inherit"><button class="btn y" style="width:auto;padding:0 20px" data-ob="code">${AR() ? 'كمّل' : 'Next'}</button></div>` : ''}
      ${err}<div class="mu" style="margin-top:18px;line-height:1.7">${AR() ? 'لو فتحت التطبيق من رابط دعوة، بتدخل على البيت لحالك وما بتشوف هالخطوة.' : 'If you opened the app from an invite link, you go straight into the home.'}</div></div>`;
  } else if (st.step === 'tags') {
    const joining = !!st.inv, T2 = [['cook', 'chef-hat', AR() ? 'بطبخ' : 'I cook'], ['shop', 'shopping-cart-check-01', AR() ? 'بتسوّق' : 'I shop'], ...(joining ? [] : [['money', 'wallet-01', AR() ? 'بمسك المصاري' : 'I manage money']]), ['eat', 'dish-01', AR() ? 'باكل بس 😄' : 'I just eat 😄']];
    const tile = ([k, i, t1]) => { const on = st.tags.includes(k); return `<button data-ob="tag" data-k="${k}" style="display:flex;flex-direction:column;align-items:center;gap:8px;border:2px solid ${on ? 'var(--ol2)' : 'transparent'};border-radius:20px;padding:18px 8px;background:${on ? '#3F6A2214' : 'var(--card)'};color:var(--ink);font:700 14.5px inherit;font-family:inherit">${ic(i, 30, on ? 'var(--ol2)' : 'var(--mu)')}${t1}${on ? `<span style="position:absolute"></span>` : ''}</button>`; };
    const hnDef = st.hn != null && st.hn !== '' ? st.hn : st.full && st.full.split(' ').length > 1 ? (AR() ? 'بيت ' : '') + st.full.split(' ').slice(-1)[0] + (AR() ? '' : ' home') : st.name ? (AR() ? 'بيت ' + st.name : st.name + ' home') : '';
    h = obHead(`<div style="opacity:.75;font-size:13px">${joining ? `<span data-notr>${esc(st.inv.hn || '')}</span>` : ''}</div>`, AR() ? 'شو بتعمل بالبيت؟' : 'What do you do at home?', AR() ? 'بنرتّبلك التطبيق على حسبه · بتقدر تختار أكتر من وحدة' : 'We set up the app around it · pick more than one')
      + `<div class="sheet" style="margin-top:-24px;min-height:70vh"><div class="grab"></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:6px">${T2.map(tile).join('')}</div>
      ${st.name ? '' : `<label style="display:block;margin-top:18px;font-weight:700">${AR() ? 'شو اسمك؟' : 'Your name'}</label><input id="obName" maxlength="30" value="${esc(st.typed || '')}" style="width:100%;box-sizing:border-box;height:50px;margin-top:6px;border-radius:16px;border:1px solid var(--ln);background:var(--card);color:var(--ink);padding:0 14px;font:inherit">`}
      ${joining ? '' : `<label style="display:flex;margin-top:18px;gap:10px;align-items:center;background:var(--card);border-radius:18px;padding:12px">${ic('home-01', 22, 'var(--ol2)')}<div style="flex:1"><b>${AR() ? 'اسم البيت' : 'Home name'}</b><input id="obHn" maxlength="30" value="${esc(hnDef)}" placeholder="${AR() ? 'بيت + اسم العيلة' : 'e.g. The Ahmads'}" style="display:block;width:100%;border:0;background:none;color:var(--mu);font:inherit;padding:2px 0;outline:none"></div><span class="lnk" style="color:var(--ol2);font-weight:700">${AR() ? 'غيّر' : 'Edit'}</span></label>`}
      ${err}<button class="btn y" style="margin-top:22px" data-ob="go">${joining ? (AR() ? 'ادخل على البيت' : 'Join the home') : (AR() ? 'يلا نبلّش' : 'Let’s start')}</button></div>`;
  }
  w.innerHTML = h;
  w.onclick = obClick;
}
async function obClick(e) {
  const bt = e.target.closest('[data-ob]'); if (!bt || bt.disabled) return; const st = OB.st; if (!st) return; const k = bt.dataset.ob;
  const keep = () => { const n = document.getElementById('obName'), hn = document.getElementById('obHn'); if (n) st.typed = n.value; if (hn) st.hn = hn.value; };
  st.err = '';
  if (k === 'start') { st.step = st.inv ? 'tags' : 'what'; obDraw(); return; }
  if (k === 'google') {
    bt.disabled = true;
    try {
      const r = await Cloud.googleLogin(), sx = (r && r.sess) || {};
      st.email = sx.email || ''; st.full = String(sx.gname || ''); st.name = st.full.split(' ')[0];
      if (r.houses && r.houses.length && !st.inv) { const me = Object.assign({}, r.houses[0], {back: true}); obApi().setRole(me.role, false, me.name || st.name); obApi().finish(me); toast(AR() ? 'أهلين رجعة 👋 رجعناك على حسابك' : 'Welcome back 👋'); obClose(); return; }
      st.step = st.inv ? 'tags' : 'what';
    } catch (x) { const c = x && x.code; st.err = c === 'cancel' ? (AR() ? 'لازم تختار حساب Google عشان نكمّل' : 'Pick a Google account to continue') : c === 'none' ? (AR() ? 'ما في حساب Google على الجوال: ضيفه من الإعدادات' : 'No Google account on this phone') : navigator.onLine === false ? (AR() ? 'ما في نت. هالخطوة بدها نت.' : 'No internet') : (AR() ? 'ما زبط تسجيل الدخول، جرّب كمان مرة' : 'Sign-in didn’t work, try again'); }
    obDraw(); return;
  }
  if (k === 'new') { st.inv = null; OB.inv = null; st.step = 'tags'; obDraw(); return; }
  if (k === 'have') { st.code = !st.code; obDraw(); setTimeout(() => { const c = document.getElementById('obCode'); if (c) c.focus(); }, 50); return; }
  if (k === 'code') {
    const raw = (document.getElementById('obCode') || {}).value || ''; let code = '';
    try { const u = new URL(raw.trim()); code = (u.searchParams.get('j') || '').replace(/\D/g, ''); } catch (x) { code = AR_DIG(raw).replace(/\D/g, ''); }
    if (code.length !== 6) { st.err = AR() ? 'الكود لازم يكون 6 أرقام' : 'The code is 6 digits'; obDraw(); return; }
    st.inv = {code, hn: '', by: ''}; st.step = 'tags'; obDraw(); return;
  }
  if (k === 'tag') { keep(); const t2 = bt.dataset.k; st.tags = t2 === 'eat' ? (st.tags.includes('eat') ? [] : ['eat']) : st.tags.includes(t2) ? st.tags.filter(z => z !== t2) : [...st.tags.filter(z => z !== 'eat'), t2]; obDraw(); return; }
  if (k === 'go') {
    keep();
    const name = (st.name || String(st.typed || '').trim()).slice(0, 30);
    if (!st.tags.length) { st.err = AR() ? 'اختار شو بتعمل بالبيت' : 'Pick what you do at home'; obDraw(); return; }
    if (!name) { st.err = AR() ? 'اكتب اسمك' : 'Type your name'; obDraw(); return; }
    const cook = st.tags.includes('cook'), shop = st.tags.includes('shop'), role = cook ? 'wife' : shop ? 'husband' : 'son', both = cook && shop;
    const api = obApi(); api.setRole(role, both, name);
    bt.disabled = true; bt.textContent = '…';
    try {
      let me;
      if (st.inv && st.inv.code) me = await Cloud.joinHouse(st.inv.code, role, name, true);
      else {
        me = await Cloud.createHouse(role, name, String(st.hn || '').trim() || (AR() ? 'بيت ' + name : name + ' home'), true);
        const tags = st.tags.filter(z => z === 'cook' || z === 'shop');
        Cloud.uid().then(uid => Cloud.rpc('set_member', {p_house: me.house_id, p_user: uid, p_perms: null, p_role: null, p_remove: false, p_tags: tags, p_admin: null, p_money: st.tags.includes('money') ? 'all' : 'own'})).catch(() => {});
      }
      OB.inv = null; const back = api.finish(me); if (back) toast(AR() ? 'أهلين رجعة 👋 رجعناك على حسابك' : 'Welcome back 👋');
      LS('introCard', 1); obClose(); U.tab = null; render();
    } catch (x) { const m = String((x && x.message) || x); st.err = /wrong code/.test(m) ? (AR() ? 'الكود غلط أو البيت محذوف' : 'Wrong code or the home was deleted') : navigator.onLine === false ? (AR() ? 'ما في نت. هالخطوة بدها نت.' : 'No internet') : (AR() ? 'ما زبط: ' : 'Didn’t work: ') + m; obDraw(); }
  }
}
/* كرت «تعرّف على زيتونة؟» بعد أول دخول: اختياري، وما بيرجع إذا كبست «بعدين» */
function introCard() {
  if (!LS('introCard') || !S() || !S().link) return '';
  return `<div class="box" style="display:flex;gap:12px;align-items:center;margin-top:0;box-shadow:0 10px 30px rgba(0,0,0,.08)"><span style="flex:none">${OLV(48)}</span><div style="flex:1"><b style="font-size:16px">${AR() ? 'تعرّف على زيتونة؟' : 'Meet Zaytouna?'}</b><div class="mu" style="margin-top:2px">${AR() ? 'دقيقة حكي بتعرّفك فيها شو بتقدر تعمل' : 'A one-minute chat about what she can do'}</div>
    <div style="display:flex;gap:8px;margin-top:10px"><button class="btn y sm" style="width:auto;padding:9px 16px" data-a="intro">${ic('mic-01', 16, '#22261C')}${AR() ? 'يلا نحكي' : 'Let’s talk'}</button><button class="chip" data-a="introno">${AR() ? 'بعدين' : 'Later'}</button></div></div></div>`;
}

function wrapNew(obj, name, fn) { if (!fn) return; if (!obj || typeof obj[name] !== 'function' || obj[name].__z77) return; const orig = obj[name]; obj[name] = function () { if (!root || !U.on) return orig.apply(this, arguments); showNew(); return fn.apply(this, arguments); }; obj[name].__z77 = true; obj[name].orig = orig; }
function wrapAll() {
  if (window.Simple && Simple.onboard && !Simple.onboard.__ob) { const o = Simple.onboard; Simple.onboard = function (st) { if (!root || !U.on) return o.apply(this, arguments); return obNew(st); }; Simple.onboard.__ob = 1; }
  wrapNew(window.More, 'recipe', a => recipePage(a));
  wrapNew(window.More, 'cookMode', R => cook(R));
  wrapNew(window.Extras, 'openPantry', () => pantryPage());
  wrapNew(window.More, 'pricesPage', () => pricesPage());
  wrapNew(window.More, 'timersPage', () => timersPage());
  wrapNew(window.More, 'chefsPage', () => chefsPage());
  wrapNew(window.More, 'voicePage', () => voicePage());
  wrapNew(window.More, 'aiPage', () => aiPage());
  wrapNew(window.SimpleHouses, 'open', a => housesPage(a));
  wrapNew(A(), 'openPick', tp => pickSheet(tp || mealNow()));
  wrapNew(A(), 'openChoose', tp => pickSheet(tp || mealNow()));
  wrapNew(A(), 'randomPick', tp => { if (tp) W77.meal = tp; W77.again = true; U.tab = 'food'; closeSheet(); render(); setTimeout(() => traySpin(), 350); });
  wrapNew(A(), 'cook', () => { U.tab = 'food'; W77.again = false; closeSheet(); render(); });
  wrapNew(A(), 'openReveal', () => { U.tab = 'food'; closeSheet(); render(); });
  wrapNew(window.Extras, 'openWheel', tp => { if (tp) W77.meal = tp; W77.again = true; U.tab = 'food'; render(); });
  wrapNew(window.Extras, 'openClosed', tp => pickSheet(tp || mealNow()));
  wrapNew(window.Together, 'openWish', () => wishSheet());
  wrapNew(window.Together, 'openReact', () => { U.tab = 'food'; render(); });
  wrapNew(window.Together, 'openTreat', () => { U.tab = 'food'; render(); });
  wrapNew(window.OfflineQ, 'open', () => recsPage());
  wrapNew(window.Simple, 'onboard', null);
  wrapNew(window.Simple, 'openNoCook', tp => pickSheet(tp || mealNow()));
  wrapNew(window.Simple, 'openWheel', () => { W77.again = true; U.tab = 'food'; render(); });
}
function hookViews() {
  setTimeout(wrapAll, 0); setTimeout(wrapAll, 2000);
  const A0 = A(); if (!A0 || A0.__z77) return; const orig = A0.showView; A0.__z77 = true;
  A0.showView = function (v) {
    if (!root || root.hidden || !U.on) return orig.apply(this, arguments);
    if (v === 'z77photos') { U.tab = 'food'; render(); photosSheet(); return; }
    const tab = ROUTES[String(v || '')];
    if (tab && tabOrder().includes(tab)) { orig.apply(this, arguments); U.tab = tab; render(); return; }
    const SUB = {foods: 'foods', days: 'hist'}; if (SUB[v]) { orig.apply(this, arguments); U.tab = 'food'; U.fsub = SUB[v]; showNew(); render(); return; }
    orig.apply(this, arguments); showNew(); render();   /* v77: ما في شاشات قديمة — أي شاشة تانية بترجع للتصميم الجديد */
  };
}
/* v77: الإنجليزي للشاشات القديمة — بيترجم النصوص اللي بتبين (z77/tr-en.js)، وبيرجّعها عربي لما ترجع للعربي */
let trObs = null;
let TRK = null;
function trKeys() {
  if (TRK) return TRK; const all = Object.assign({}, window.Z77_TR2 || {}, DISH_EN || {}, window.Z77_TR || {}); TRK = {map: all, by: new Map()};
  Object.keys(all).filter(k => k.length >= 2).sort((a, b) => b.length - a.length).forEach(k => { const c = k[0]; if (!TRK.by.has(c)) TRK.by.set(c, []); TRK.by.get(c).push(k); });
  return TRK;
}
const AR_DIG = s => s.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g, '.').replace(/،/g, ',').replace(/؟/g, '?').replace(/؛/g, ';');
function trText(k) {
  const T = trKeys(); let en = T.map[k];
  if (!en) for (const [re, to] of (window.Z77_TRX || [])) { if (re.test(k)) { en = k.replace(re, to); break; } }
  if (en && !/[\u0600-\u06FF]/.test(en)) return en;
  let out = en || k;
  if (/[\u0600-\u06FF]/.test(out)) {   /* جمل مركّبة: بنبدّل كل قطعة معروفة، الأطول أول */
    let i = 0, res = '';
    while (i < out.length) { const c = out[i], L = T.by.get(c); let hit = null;
      if (L) for (const key of L) { if (out.startsWith(key, i)) { const nx = out[i + key.length], pv = out[i - 1]; if (((!nx || !/[\u0600-\u06FF]/.test(nx)) && (!pv || !/[\u0600-\u06FF]/.test(pv))) || key.length > 6) { hit = key; break; } } }
      if (hit) { res += T.map[hit]; i += hit.length; } else { res += c; i++; } }
    out = res;
  }
  out = AR_DIG(out).replace(/(\d{1,2}:\d{2})\s*م(?![\u0600-\u06FF])/g, '$1 PM').replace(/(\d{1,2}:\d{2})\s*ص(?![\u0600-\u06FF])/g, '$1 AM').replace(/\s+\b(of|the)\s*$/i, '');
  return out === k ? null : out;
}
/* بالإنجليزي ما في ولا كلمة عربي: الأسماء (ناس، بيوت، محلات، أكلات زادوها) بتتحوّل للإنجليزي.
   أول مرة بتطلع بحروف إنجليزية تقريبية، وبنفس اللحظة بتنطلب من زيتونة الكتابة الصح وبتنحفظ عالجوال. */
const NM = (() => { try { return JSON.parse(localStorage.getItem('z77enNames') || '{}'); } catch (e) { return {}; } })();
const NMQ = new Set(); let nmT = 0;
const TL = {'ا': 'a', 'أ': 'a', 'إ': 'i', 'آ': 'aa', 'ب': 'b', 'ت': 't', 'ث': 'th', 'ج': 'j', 'ح': 'h', 'خ': 'kh', 'د': 'd', 'ذ': 'th', 'ر': 'r', 'ز': 'z', 'س': 's', 'ش': 'sh', 'ص': 's', 'ض': 'd', 'ط': 't', 'ظ': 'z', 'ع': 'a', 'غ': 'gh', 'ف': 'f', 'ق': 'q', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n', 'ه': 'h', 'ة': 'a', 'و': 'o', 'ي': 'i', 'ى': 'a', 'ئ': 'e', 'ؤ': 'o', 'ء': '', 'ـ': '', 'ڤ': 'v', 'پ': 'p', 'گ': 'g', '،': ',', '؟': '?', '٪': '%'};
function translit(w) {
  return w.split(/(\s+)/).map(x => { if (!/[\u0600-\u06FF]/.test(x)) return x; let t = x.replace(/[\u064B-\u0652]/g, '');
    const al = /^ال(?=..)/.test(t); if (al) t = t.slice(2);
    let o = ''; for (let i = 0; i < t.length; i++) { const c = t[i], m = TL[c]; if (m == null) { o += c; continue; }
      if ((c === 'و' || c === 'ي') && (i === 0 || 'اوي'.includes(t[i - 1]))) { o += c === 'و' ? 'w' : 'y'; continue; }
      o += m; const nx = t[i + 1]; if (i < t.length - 1 && !'aeiou'.includes(m.slice(-1)) && nx && TL[nx] && !'اويىةأإآ'.includes(nx) && (i + 2 >= t.length || 'اويىة'.includes(t[i + 2]))) o += 'a'; }
    o = o.replace(/aa+/g, 'aa').replace(/^./, c => c.toUpperCase()); return (al ? 'Al-' : '') + o; }).join('');
}
function nmAsk(k) {
  if (NMQ.has(k) || k.length > 60) return; NMQ.add(k); clearTimeout(nmT);
  nmT = setTimeout(async () => { const list = [...NMQ].filter(x => !NM[x]).slice(0, 60); NMQ.clear(); if (!list.length || !window.More || !More.fn) return;
    try { const r = await More.fn({op: 'names_en', list}, 30000); const m = (r && r.map) || {}; let n = 0;
      for (const [a, b] of Object.entries(m)) if (list.includes(a) && b && !/[\u0600-\u06FF]/.test(b)) { NM[a] = String(b).slice(0, 80); n++; }
      if (n) { try { localStorage.setItem('z77enNames', JSON.stringify(NM)); } catch (e) {} if (!AR()) trAll(true); } } catch (e) {} }, 700);
}
function enName(k) { if (NM[k]) return NM[k]; if ([...k].length <= 3) return translit(k).slice(0, [...k].length + 1); nmAsk(k); return translit(k); }   /* الحروف والأفاتار: بالحروف بس */
/* اللي ضل فيه عربي بعد الترجمة: كل قطعة عربي بتتحوّل اسم إنجليزي */
const enRest = out => out.replace(/[\u0600-\u06FF][\u0600-\u06FF\s]*[\u0600-\u06FF]|[\u0600-\u06FF]/g, m => enName(m.trim()));
function trNode(n) {
  if (!n || n.nodeType !== 3) return; const e = n.parentElement; if (!e || e.closest('script,style,input,textarea,[contenteditable]')) return;
  const raw = n.__ar != null ? n.__ar : n.textContent, k = raw.trim(); if (!k || !/[\u0600-\u06FF٠-٩]/.test(k)) return;
  if (e.closest('[data-notr]')) { const v0 = raw.replace(k, enRest(AR_DIG(k))); if (n.__ar == null) n.__ar = raw; if (n.textContent !== v0) n.textContent = v0; return; }
  let en = trText(k); if (en && /[\u0600-\u06FF]/.test(en)) en = enRest(en); else if (!en && /[\u0600-\u06FF]/.test(k)) en = enRest(AR_DIG(k));
  if (en) { if (n.__ar == null) n.__ar = raw; const v = raw.replace(k, en); if (n.textContent !== v) n.textContent = v; }
}
const TR_ATTR = ['placeholder', 'title', 'aria-label'];
function trAttrs(el2, on) {
  if (!el2 || el2.nodeType !== 1) return;
  for (const a of TR_ATTR) { const key = '__ar_' + a, v = el2.getAttribute(a);
    if (on) { const src = el2[key] != null ? el2[key] : v; if (src && /[\u0600-\u06FF]/.test(src)) { const en = trText(src.trim()); if (en) { el2[key] = src; if (v !== en) el2.setAttribute(a, en); } } }
    else if (el2[key] != null) { el2.setAttribute(a, el2[key]); el2[key] = null; } }
}
function trAll(on) {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) { if (on) trNode(n); else if (n.__ar != null) { n.textContent = n.__ar; n.__ar = null; } }
  document.querySelectorAll('[placeholder],[title],[aria-label]').forEach(x => trAttrs(x, on));
}
function trOld() {
  const on = !AR() && U.on, H = document.documentElement;
  H.classList.toggle('z77en', on); H.lang = on ? 'en' : 'ar'; H.dir = on ? 'ltr' : 'rtl';
  if (!on) { if (trObs) { trObs.disconnect(); trObs = null; trAll(false); } return; }
  trAll(true);
  if (!trObs) { trObs = new MutationObserver(ms => { for (const m of ms) {
      if (m.type === 'characterData') trNode(m.target);
      else if (m.type === 'attributes') trAttrs(m.target, true);
      else m.addedNodes.forEach(x => { if (x.nodeType === 3) trNode(x); else if (x.nodeType === 1) { const w = document.createTreeWalker(x, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) trNode(n); trAttrs(x, true); x.querySelectorAll && x.querySelectorAll('[placeholder],[title],[aria-label]').forEach(y => trAttrs(y, true)); } }); } });
    trObs.observe(document.body, {childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: TR_ATTR}); }
}
/* ---------- تشغيل / إطفاء ---------- */
function hideNew() { if (root) root.hidden = true; document.body.classList.remove('z77on', 'z77skin', 'z77old'); const bk = $('#z77back'); if (bk) bk.hidden = true; }
function start() {
  if (!window.App || !S()) return false;
  if (!S().link) {                                   /* قبل ما يكون في بيت: تسجيل الدخول الجديد */
    if (!root) { build(); applyPrefs(); hookViews(); }
    wrapAll(); document.body.classList.add('z77on', 'z77skin'); root.hidden = false;
    const w = document.getElementById('sOnb');
    if (U.on && !(w && !w.hidden && w.parentNode === root.querySelector('.zapp'))) obNew('hello');
    return false;
  }
  if (!root) { build(); applyPrefs(); hookViews(); }
  if (!U.on) { hideNew(); return true; }
  showNew(); trOld();
  setTimeout(() => { loadPhotos().then(askPhotos).catch(() => {}); if (location.hash === '#z77photos') { U.tab = 'food'; render(); photosSheet(); } }, 1200);
  setInterval(() => { if (!document.hidden) loadPhotos(); }, 600000);
  window.addEventListener('hashchange', () => { if (location.hash === '#z77photos' && root && !root.hidden) photosSheet(); });
  return true;
}
/* التطبيق القديم بيرسم حاله: الجديد بيتحدّث معه */
const t0 = setInterval(() => { if (start()) clearInterval(t0); }, 400);
/* the old app changes data on its own (sync, voice, widgets): refresh quietly when something happened */
let lastSig = '';
const sig = () => { try { const s = S(); return JSON.stringify([s.plan && s.plan[A().keyOf(A().today())], s.shop, (s.wallet || {}).tx && s.wallet.tx.length, (s.mem || []).length, s.link && s.link.house_id]); } catch (e) { return ''; } };
setInterval(() => { if (!root || root.hidden || document.hidden || ov || W77.busy || root.querySelector('.pg') || (document.activeElement && root.contains(document.activeElement) && /INPUT|TEXTAREA/.test(document.activeElement.tagName))) return; const g = sig(); if (g !== lastSig) { lastSig = g; render(true); } }, 1500);
window.addEventListener('cloud', () => { if (root && !root.hidden && !ov && !W77.busy) render(true); });
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => root && applyPrefs());
window.Z77 = {render: () => render(true), on: () => { U.on = true; LS('on', true); start(); }, off: () => {}, U, t};
})();
