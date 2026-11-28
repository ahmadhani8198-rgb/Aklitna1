/* أكلتنا — two phones: roles, linking, sync glue, the husband's side, and the wife's inbox. */
(function () {
'use strict';
const A = window.App, $ = id => document.getElementById(id), el = A.el;
const S = () => A.S;
const tone = (f, w, d, v) => { try { playPopTone(f, w, d, v); } catch (e) {} };
const noise = (f, d, v, t) => { try { playNoiseBurst(f, d, v, t); } catch (e) {} };
const vib = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
const R = (a, b) => a + Math.random() * (b - a);
const tomorrow = () => A.keyOf(A.addDays(A.today(), 1));
const linked = () => !!(S().link && S().link.house_id);
const isHusband = () => S().role === 'husband';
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
async function house() { return (await Cloud.me()) || S().link; }
function mealMeta(type, e) {
  const f = A.findFood(e.food), img = A.imgOf(f);
  return {img: img && img.length < 150000 ? img : '', emoji: A.emojiOf(f), mode: A.modeOf(f), vessel: A.vesselOf(f), ing: A.ingOf(f), appetite: A.appOf(f), ingr: A.ingrOf(f),
    sides: (e.sides || []).map(n => { const s = A.findFood(n), si = A.imgOf(s); return {name: n, img: si && si.length < 150000 ? si : '', emoji: A.emojiOf(s)}; })};
}
async function mealCooked(type) {
  if (!linked() || isHusband()) return;
  const day = tomorrow(), e = (S().plan[day] || {})[type]; if (!e) return;
  e.cooked_at = new Date().toISOString(); A.save();
  const h = await house(); if (!h) return;
  await Cloud.queue({key: 'meal:' + day + ':' + type, method: 'POST', path: '/rest/v1/meals?on_conflict=house_id,day,type', prefer: 'resolution=merge-duplicates,return=minimal',
    body: {house_id: h.house_id, day, type, food: e.food, sides: e.sides || [], meta: mealMeta(type, e), how: e.how || 'hand', cooked_at: new Date().toISOString(), updated_at: new Date().toISOString()},
    notify: {title: 'الأكل جاهز 🍲', body: 'ست الكل طبختلك ' + A.TYPES[type].n + ' بكرا… افتح وشوف شو هو 😋', url: '#home', tag: 'meal-' + type}});
  toast(navigator.onLine ? 'انبعتت لسي السيد 🔔' : 'رح تنبعت لسي السيد أول ما يرجع النت 🔔');
}
async function nudge(type) {
  if (!linked()) return false;
  await Cloud.queue({method: 'POST', path: '/functions/v1/notify', body: {title: 'ست الكل بتذكّرك 💛', body: 'في ' + A.TYPES[type].n + ' مستنيك تكشفه 😉', url: '#home', tag: 'nudge'}});
  toast('ذكّرناه 🔔'); return true;
}
async function pushShop(notify) {
  if (!linked()) return;
  const h = await house(); if (!h) return;
  const sh = S().shop || {items: []}; sh.updated = Date.now(); A.save();
  const left = (sh.items || []).filter(i => !i.done);
  await Cloud.queue({key: 'shop', method: 'POST', path: '/rest/v1/shop?on_conflict=house_id', prefer: 'resolution=merge-duplicates,return=minimal',
    body: {house_id: h.house_id, items: sh.items || [], note: sh.note || null, for_day: sh.for || null, updated_at: new Date(sh.updated).toISOString()}, notify});
}
function shopSent() {
  if (!linked() || isHusband()) return;
  const left = ((S().shop && S().shop.items) || []).filter(i => !i.done).map(i => i.t);
  pushShop({title: '🛒 طلبية من ست الكل', body: left.length + ' أغراض بستنوك: ' + left.slice(0, 3).join('، ') + (left.length > 3 ? '…' : ''), url: '#shop', tag: 'shop', persist: true, badge: left.length});
  toast(navigator.onLine ? 'الطلبية وصلت لسي السيد 🛒' : 'رح توصل لسي السيد أول ما يرجع النت 🛒');
}
function shopChanged() {
  if (!linked()) return;
  const items = (S().shop && S().shop.items) || [], left = items.filter(i => !i.done).length;
  const all = isHusband() && items.length && !left;
  pushShop(all ? {title: '✅ سي السيد جاب كل المشتريات', body: 'يسلمو إيديه 😄', url: '#shop', tag: 'shop-done'} : null);
  badge(isHusband() ? left : 0);
  if (isHusband() && !left) closeNotifs('shop');
}
function badge(n) { try { if (navigator.setAppBadge) n ? navigator.setAppBadge(n) : navigator.clearAppBadge(); } catch (e) {} }
function closeNotifs(tag) { try { navigator.serviceWorker.ready.then(r => r.getNotifications({tag})).then(ns => ns.forEach(n => n.close())); } catch (e) {} }

/* ---------- incoming ---------- */
let pulling = false;
async function sync(quiet) {
  if (!Cloud.ready() || !linked() || pulling) return;
  pulling = true;
  try {
    const d = await Cloud.pull(A.keyOf(A.today()));
    if (!d) return;
    const s = S();
    s.ratings = {}; d.ratings.forEach(r => { s.ratings[r.food] = r.score; });
    if (d.shop) {
      const up = Date.parse(d.shop.updated_at) || 0;
      if (!s.shop || up > (s.shop.updated || 0)) s.shop = {items: d.shop.items || [], note: d.shop.note || '', for: d.shop.for_day, updated: up};
    }
    if (isHusband()) {
      const keep = {};
      Object.keys(s.plan).forEach(k => A.TYPE_KEYS.forEach(t => { const e = s.plan[k][t]; if (e && e.hRevealed) keep[k + t] = e.food + '|' + e.cooked_at; }));
      const plan = {};
      Object.keys(s.plan).filter(k => k < A.keyOf(A.today())).forEach(k => { plan[k] = s.plan[k]; });
      d.meals.forEach(m => {
        plan[m.day] = plan[m.day] || {};
        plan[m.day][m.type] = {food: m.food, sides: m.sides || [], meta: m.meta || {}, how: m.how, cooked_at: m.cooked_at, changes: [],
          hRevealed: m.how === 'treat' || keep[m.day + m.type] === m.food + '|' + m.cooked_at};
      });
      s.plan = plan;
      const left = ((s.shop && s.shop.items) || []).filter(i => !i.done).length; badge(left);
    } else {
      d.meals.filter(m => m.how === 'treat').forEach(m => {
        s.plan[m.day] = s.plan[m.day] || {};
        const cur = s.plan[m.day][m.type], curT = cur && cur.cooked_at ? Date.parse(cur.cooked_at) : 0;
        if (!cur || cur.how === 'treat' || Date.parse(m.cooked_at) > curT)
          s.plan[m.day][m.type] = {food: m.food, sides: [], how: 'treat', meta: m.meta || {}, cooked: true, cooked_at: m.cooked_at, changes: []};
      });
    }
    {
      const other = isHusband() ? 'wife' : 'husband';
      const before = new Set((s.inbox || []).map(m => m.id));
      s.inbox = d.messages.filter(m => m.from_role === other).slice(0, 30);
      const fresh = s.inbox.filter(m => !before.has(m.id) && !(s.seen || []).includes(m.id));
      if (fresh.length && !quiet && before.size) toast(isHusband() ? '💌 وصلتك رسالة من ست الكل' : '💌 وصلتك رسالة من سي السيد');
    }
    A.save(); A.render();
  } catch (e) { /* offline or not set up: stay quiet */ }
  finally { pulling = false; }
  refreshStatus();
}

/* ---------- onboarding + house screen ---------- */
function onboard() { $('roleSheet').hidden = false; document.body.style.overflow = 'hidden'; }
function pickRole(r) {
  S().role = r; A.save();
  $('roleSheet').hidden = true; document.body.style.overflow = '';
  A.render(); A.showView(Cloud.ready() && !linked() ? 'house' : 'home');
}
$('roleWife').onclick = () => pickRole('wife');
$('roleHusband').onclick = () => pickRole('husband');

async function refreshStatus() {
  const n = Cloud.ready() ? await Cloud.pending().catch(() => 0) : 0;
  const st = $('syncChip');
  if (!linked()) { st.hidden = true; return; }
  st.hidden = false;
  st.textContent = n ? '⏳ ' + n + ' بانتظار النت' : '☁️ متزامن';
  st.className = 'chip-sync' + (n ? ' wait' : '');
  if (A.view() === 'house') renderHouse();
}
window.addEventListener('cloud', refreshStatus);

async function renderHouse() {
  const box = $('houseBody'); box.replaceChildren();
  const s = S(), roleName = s.role === 'husband' ? '🧔 سي السيد' : '👩‍🍳 ست الكل';
  const card = (cls) => { const c = el('div', 'hcard' + (cls ? ' ' + cls : '')); box.append(c); return c; };
  const btn = (t, cls, fn) => { const b = el('button', cls || 'go big', t); b.type = 'button'; b.onclick = fn; return b; };

  const r = card(); r.append(el('h3', null, 'هالجوال لـ'), el('p', 'hbig', roleName));
  if (!linked()) r.append(btn('غيّر', 'lnk', () => onboard()));

  if (!Cloud.ready()) {
    const c = card('warn');
    c.append(el('h3', null, 'المزامنة لسا مش مفعّلة'), el('p', 'mnote', 'لازم إعداد Supabase مرة وحدة. لحد هداك، التطبيق شغّال على هالجوال لحاله.'));
    return;
  }
  if (!linked()) {
    const c = card();
    c.append(el('h3', null, 'اربطوا الجوالين'), el('p', 'mnote', 'واحد فيكم بيعمل بيت وبيعطي الكود للثاني. لازم نت لهالخطوة بس.'));
    c.append(btn('🏠 اعمل بيت جديد', 'go big', async () => {
      try { setBusy(true); const me = await Cloud.createHouse(s.role, ''); s.link = me; A.save(); askPush(); sync(true); goLive(); renderHouse(); }
      catch (e) { $('houseErr').textContent = errText(e); } finally { setBusy(false); }
    }));
    const j = el('div', 'joinrow');
    const inp = el('input'); inp.type = 'text'; inp.inputMode = 'numeric'; inp.maxLength = 6; inp.placeholder = 'الكود من ٦ أرقام'; inp.id = 'joinCode'; inp.autocomplete = 'off';
    inp.oninput = () => { $('houseErr').textContent = ''; };
    j.append(inp, btn('🔑 انضم', 'go', async () => {
      const code = inp.value.replace(/\D/g, '');
      if (code.length !== 6) { $('houseErr').textContent = 'الكود لازم يكون ٦ أرقام.'; return; }
      try { setBusy(true); const me = await Cloud.joinHouse(code, s.role, ''); s.link = me; A.save(); askPush(); await sync(true); goLive(); renderHouse(); }
      catch (e) { $('houseErr').textContent = errText(e); } finally { setBusy(false); }
    }));
    c.append(el('p', 'or', 'أو عندك كود؟'), j, el('div', 'err', '')); c.lastChild.id = 'houseErr';
    return;
  }
  const c = card('ok');
  c.append(el('h3', null, 'البيت مربوط ✓'), el('p', 'mnote', 'كود البيت (اعطيه للثاني إذا لسا ما انضم):'));
  const code = el('div', 'hcode', s.link.code); c.append(code);
  const mem = el('p', 'mnote', 'بنشيك مين انضم…'); c.append(mem);
  Cloud.info().then(i => {
    const ms = (i && i.members) || [];
    const has = r => ms.some(m => m.role === r);
    mem.textContent = (has('wife') ? '👩‍🍳 ست الكل ✓' : '👩‍🍳 ست الكل: لسا ما انضمت') + '   ·   ' + (has('husband') ? '🧔 سي السيد ✓' : '🧔 سي السيد: لسا ما انضم');
  }).catch(() => { mem.textContent = 'ما في نت هلأ، بس الربط محفوظ.'; });

  const n = card();
  const pushOn = await Cloud.get('push').catch(() => false), perm = ('Notification' in window) ? Notification.permission : 'unsupported';
  n.append(el('h3', null, '🔔 الإشعارات'));
  if (perm === 'unsupported') n.append(el('p', 'mnote', 'هالمتصفح ما بيدعم الإشعارات. على أندرويد افتحه من Chrome وثبّته على الشاشة.'));
  else if (pushOn && perm === 'granted') n.append(el('p', 'mnote', 'مفعّلة ✓ رح يوصلك إشعار حتى لو التطبيق مسكّر.'));
  else if (perm === 'denied') n.append(el('p', 'mnote', 'الإشعارات مسكّرة. فعّلها من إعدادات الموقع بالمتصفح، وارجع اضغط هون.'), btn('جرّب مرة ثانية', 'go', () => askPush(true)));
  else n.append(el('p', 'mnote', 'عشان يوصلك خبر أول ما يصير إشي.'), btn('🔔 فعّل الإشعارات', 'go big', () => askPush(true)));

  const q = card(); const pend = await Cloud.pending().catch(() => 0);
  q.append(el('h3', null, '☁️ المزامنة'), el('p', 'mnote', pend ? pend + ' أشياء رح تنرفع أول ما يرجع النت.' : 'كل إشي مرفوع ✓'));
  const lv0 = Cloud.liveState ? Cloud.liveState() : 'off';
  q.append(el('p', 'mnote', lv0 === 'on' ? '⚡ التحديث الفوري شغّال' : 'التحديث كل ١٥ ثانية والتطبيق مفتوح'));
  q.append(btn('🔄 زامن هلأ', 'lnk', () => { Cloud.flush(); sync(); }));

  const dg = card(); dg.append(el('h3', null, '🩺 فحص الربط'), el('p', 'mnote', 'إذا في إشي مش واصل، اضغط فحص وصوّر النتيجة.'));
  const res = el('div', 'diag'); dg.append(res);
  const r2 = el('div', 'mrow');
  r2.append(btn('🩺 افحص', 'go', () => runCheck(res)), btn('🔔 إشعار تجربة للجوال التاني', 'lnk', async () => {
    res.replaceChildren(el('p', 'mnote', 'عم نبعت…'));
    const r = await Cloud.testPush();
    if (r.ok && !r.sent && r.failed && r.failed.length) { res.replaceChildren(line(false, 'الدالة شغّالة بس جوجل رفض الإشعار (' + r.failed.join('، ') + '). ' + (r.failed.some(x => x === '403' || x === '401') ? 'مفتاح VAPID_PUBLIC_KEY بالـ Secrets مش نفس اللي بالتطبيق، أو مش زوج مع المفتاح الخاص.' : 'على الجوال التاني: ⚙️ ← فعّل الإشعارات من جديد.'))); return; }
    res.replaceChildren(line(r.ok && r.sent > 0, r.ok ? (r.sent > 0 ? 'انبعت لـ ' + r.sent + ' جوال. إذا ما وصل خلال دقيقة: شيك إعدادات إشعارات Chrome عالجوال التاني.' : 'الدالة شغّالة بس الجوال التاني مش مسجّل للإشعارات. افتح أكلتنا عنده ← ⚙️ ← فعّل الإشعارات.') : notifyHelp(r)));
  }));
  dg.append(r2);
  const ver = card(); ver.append(el('h3', null, '📦 النسخة'), el('p', 'mnote', 'هالجوال شغّال على: ' + APP_VER));
  ver.append(btn('🔄 حدّث التطبيق لآخر نسخة', 'lnk', hardUpdate));
  const out = card('danger'); let sure = false;
  const lv = btn('افصل هالجوال عن البيت', 'lnk', async () => {
    if (!sure) { sure = true; lv.textContent = 'أكيد؟ اضغط مرة ثانية'; setTimeout(() => { sure = false; lv.textContent = 'افصل هالجوال عن البيت'; }, 3000); return; }
    await Cloud.leaveHouse(); S().link = null; A.save(); renderHouse(); refreshStatus();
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
  const ms = (c.info && c.info.members) || [];
  const hasW = ms.some(m => m.role === 'wife'), hasH = ms.some(m => m.role === 'husband');
  L.push(line(hasW && hasH, c.info ? 'البيت ' + c.info.code + ': ' + (hasW ? 'ست الكل ✓' : 'ست الكل ✗') + ' · ' + (hasH ? 'سي السيد ✓' : 'سي السيد ✗') : 'ما قدرنا نجيب معلومات البيت: ' + (c.infoErr || '')));
  L.push(line(!c.pending, c.pending ? c.pending + ' أشياء عالقة ما انرفعت' : 'كل إشي مرفوع · آخر رفع ' + ago(c.lastOk), c.pending && navigator.onLine === false));
  if (c.lastErr && Date.now() - c.lastErr.at < 864e5) L.push(line(false, 'آخر خطأ رفع (' + ago(c.lastErr.at) + '): ' + c.lastErr.status + ' ' + c.lastErr.msg + ' ← ' + (c.lastErr.path || '').split('?')[0], true));
  L.push(line(c.perm === 'granted', c.perm === 'granted' ? 'إذن الإشعارات مسموح' : c.perm === 'denied' ? 'الإشعارات ممنوعة من المتصفح: Chrome ← ⋮ ← معلومات الموقع ← الإشعارات ← سماح' : c.perm === 'unsupported' ? 'هالمتصفح ما بيدعم الإشعارات، افتحه من Chrome المثبّت' : 'لسا ما سمحت بالإشعارات'));
  L.push(line(c.sw, c.sw ? 'الـ Service Worker شغّال' : 'الـ Service Worker مش شغّال: سكّر التطبيق وافتحه مرة ثانية'));
  L.push(line(c.sub && c.subSaved, !c.sub ? 'هالجوال مش مشترك بالإشعارات: اضغط 🔔 فعّل الإشعارات' : c.subSaved ? 'اشتراك الإشعارات محفوظ عالسيرفر' : 'الاشتراك موجود بس مش محفوظ عالسيرفر' + (c.subErr ? ': ' + c.subErr : '')));
  const n = c.lastNotify;
  if (n) L.push(line(n.ok && n.res && n.res.sent > 0, n.ok ? 'آخر إشعار (' + ago(n.at) + '): انبعت لـ ' + ((n.res && n.res.sent) || 0) + ' جوال' + (!(n.res && n.res.sent) ? ' ← الجوال التاني مش مسجّل للإشعارات' : '') : 'آخر إشعار فشل (' + ago(n.at) + '): ' + notifyHelp(n), n.ok));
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
  try { await Cloud.enablePush(); if (force) toast('الإشعارات مفعّلة 🔔'); }
  catch (e) { if (force) toast(e.message === 'denied' ? 'ما انسمحت الإشعارات' : 'ما قدرنا نفعّل الإشعارات هون'); }
  if (A.view() === 'house') renderHouse();
}

const APP_VER = 'v19';
/* drop every cached file and reload from GitHub; the house link and local data stay */
async function hardUpdate() {
  toast('عم نحدّث… ⏳');
  try { const regs = await navigator.serviceWorker.getRegistrations(); await Promise.all(regs.map(r => r.unregister())); } catch (e) {}
  try { const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))); } catch (e) {}
  location.replace(location.pathname + '?u=' + Date.now() + '#house');
}

/* ---------- husband: home cards ---------- */
function husbandHome(box) {
  const gk = tomorrow();
  A.TYPE_KEYS.forEach(type => {
    const e = (S().plan[gk] || {})[type];
    const card = el('article', 'meal'); card.dataset.t = type;
    const pic = el('div', 'mpic'), body = el('div', 'mbody');
    const kick = el('div', 'kick'); kick.append(el('i'), document.createTextNode(A.TYPES[type].n + ' بكرا')); body.append(kick);
    if (!e) {
      pic.innerHTML = A.PLATE;
      body.append(el('h3', 'mname wait', 'لسا ست الكل ما طبخت ' + A.TYPES[type].n), el('div', 'mnote', linked() ? 'رح يوصلك إشعار أول ما تطبخ 🔔' : 'اربط مع ست الكل من ⚙️ فوق.'));
    } else if (e.how === 'treat') {
      pic.append(el('span', 'emo', '🎁')); card.classList.add('treat');
      body.append(el('h3', 'mname', 'إنت جايب: ' + e.food), el('div', 'mnote', 'إجازة من المطبخ لست الكل 👑' + (e.meta && e.meta.note ? ' · “' + e.meta.note + '”' : '')));
    } else if (!e.hRevealed) {
      pic.innerHTML = A.PLATE; card.classList.add('gift');
      body.append(el('h3', 'mname', 'طبختلك ست الكل 🎁'));
      const go = el('button', 'go', '🔥 اطبخ واكشف'); go.type = 'button'; go.onclick = () => A.cook(type); body.append(go);
    } else {
      pic.append(metaVisual(e));
      body.append(el('h3', 'mname', e.food));
      const ms = (e.meta && e.meta.sides) || (e.sides || []).map(n => ({name: n}));
      if (ms.length) { const sd = el('div', 'sides'); ms.forEach(s => { const c = el('span', 'side'); c.append(s.img ? Object.assign(el('img'), {src: s.img, alt: ''}) : el('span', 'emo', s.emoji || '🍽️'), document.createTextNode(s.name)); sd.append(c); }); body.append(sd); }
      const row = el('div', 'mrow'), sc = (S().ratings || {})[e.food];
      const rt = el('button', 'lnk', sc ? 'رأيك: ' + FACES[sc].e : '⭐ قيّمها'); rt.type = 'button'; rt.onclick = () => openReact(type, true);
      const ex = el('button', 'lnk', '💌 عبّر لست الكل'); ex.type = 'button'; ex.onclick = () => openReact(type, false, true);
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
  2: ['يسلمو إيديكِ ❤️', 'تعبتي حالك، شكراً 🌹', 'الله يعطيكِ العافية 🙏', 'من إيدك كل إشي بينوكل 😊'],
  1: ['يسلمو إيديكِ على كل حال ❤️', 'مش من أكلاتي بس من إيدك بتنوكل 😅', 'بكرا أنا بعزمك برّا 😎', 'المهم إنتِ ما تتعبي 🌹']
};
const STICKERS = ['❤️', '😋', '👑', '🌹', '🙏', '😂', '🔥', '👏'];
function openReact(type, rateOnly, expressOnly) {
  rType = type;
  const e = (S().plan[tomorrow()] || {})[type]; if (!e) return;
  $('reactSheet').hidden = false; document.body.style.overflow = 'hidden';
  const v = $('rxDish'); v.replaceChildren(metaVisual(e)); $('rxName').textContent = e.food;
  const sc = (S().ratings || {})[e.food];
  $('rxStage').hidden = true; $('rxExpress').hidden = true; $('rxRate').hidden = true;
  if (expressOnly && sc) { showExpress(sc); return; }
  if (!sc || rateOnly) { $('rxRate').hidden = false; $('rxQ').textContent = 'شو رأيك بـ' + e.food + '؟'; }
  else playReaction(sc);
}
function closeReact() { $('reactSheet').hidden = true; document.body.style.overflow = ''; A.render(); }
async function rate(score) {
  const e = (S().plan[tomorrow()] || {})[rType]; if (!e) return;
  S().ratings = S().ratings || {}; S().ratings[e.food] = score; A.save();
  const h = await house();
  if (h) Cloud.queue({key: 'rate:' + e.food, method: 'POST', path: '/rest/v1/ratings?on_conflict=house_id,food', prefer: 'resolution=merge-duplicates,return=minimal',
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
    cap.textContent = 'أوووف… ليش هيك يا ست الكل 😤';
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
  $('rxSend').textContent = linked() ? '💌 ابعت لست الكل' : '💌 ابعت بالواتساب';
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
    body: {house_id: h.house_id, from_role: 'husband', kind: 'react', body: {sticker: rSticker, text, food: e.food || '', score: (S().ratings || {})[e.food] || null}},
    notify: {title: '💌 رسالة من سي السيد', body: msg + (e.food ? ' (على ' + e.food + ')' : ''), url: '#home', tag: 'msg'}});
  const s = $('rxSend'); s.animate([{transform: 'scale(1)'}, {transform: 'scale(.9)'}, {transform: 'scale(1.05)'}, {transform: 'scale(1)'}], {duration: 350});
  tone(988, 'triangle', .15, .14); setTimeout(() => tone(1319, 'triangle', .25, .14), 120);
  toast(navigator.onLine ? 'وصلت لست الكل 💌' : 'رح توصل أول ما يرجع النت 💌');
  setTimeout(closeReact, 700);
}
$('rxClose').onclick = closeReact;
$('rx3').onclick = () => rate(3); $('rx2').onclick = () => rate(2); $('rx1').onclick = () => rate(1);
$('rxSend').onclick = sendExpress;
$('rxText').oninput = () => { $('rxErr').textContent = ''; };

/* ---------- husband: receipt ---------- */
function receipt(box) {
  box.replaceChildren();
  const sh = S().shop, items = (sh && sh.items) || [];
  if (!items.length) { box.append(el('div', 'empty', 'ما في طلبية هلأ. أول ما ست الكل تطلب إشي رح يوصلك إشعار 🔔')); badge(0); return; }
  const left = items.filter(i => !i.done).length;
  const r = el('div', 'receipt');
  const d = new Date(sh.updated || Date.now());
  r.append(el('div', 'rhead', '🧾 دكانة البيت'), el('div', 'rsub', 'طلبية ست الكل · ' + d.toLocaleDateString('ar', {weekday: 'long', day: 'numeric', month: 'long'})));
  const ul = el('ul', 'rlist');
  items.forEach((it, i) => {
    const li = el('li'), lb = el('label'), cb = el('input'); cb.type = 'checkbox'; cb.checked = !!it.done; cb.id = 'rc' + i;
    cb.onchange = () => { it.done = cb.checked; A.save(); tone(cb.checked ? 1046 : 520, 'triangle', .08, .1); vib(10); receipt(box); shopChanged(); A.render(); };
    lb.append(cb, el('span', it.done ? 'got' : '', it.t)); li.append(lb); ul.append(li);
  });
  r.append(ul);
  if (sh.note) r.append(el('div', 'rnote', '📝 ' + sh.note));
  r.append(el('div', 'rtotal', left ? 'باقي ' + left + ' من ' + items.length : 'جبت كل إشي ✅ يسلمو إيديك'));
  box.append(r);
  const key = String(sh.updated || '');
  if (S().printed !== key) {
    S().printed = key; A.save();
    [...ul.children].forEach((li, i) => {
      li.animate([{opacity: 0, transform: 'translateY(-10px)'}, {opacity: 1, transform: 'none'}], {duration: 220, delay: 250 + i * 180, fill: 'backwards'});
      setTimeout(() => noise(2500, .05, .1, 'bandpass'), 250 + i * 180);
    });
    r.animate([{clipPath: 'inset(0 0 100% 0)'}, {clipPath: 'inset(0 0 0 0)'}], {duration: 300 + items.length * 180, easing: 'linear'});
  }
  badge(left);
}

/* ---------- inbox (both phones) ---------- */
function inbox(box) {
  box.replaceChildren();
  const seen = new Set(S().seen || []), from = isHusband() ? 'ست الكل' : 'سي السيد';
  const all = (S().inbox || []).filter(m => !seen.has(m.id));
  /* surprises from him come first, as gifts to open */
  if (!isHusband()) treatGifts(box);
  if (!isHusband()) wishCard(box, all);
  all.filter(m => m.kind === 'react' || m.kind === 'thanks').slice(0, 3).forEach(m => {
    const b = m.body || {}, c = el('div', 'mail');
    c.append(el('div', 'mstk', b.sticker || '💌'));
    const t = el('div', 'mtxt'); t.append(el('b', null, 'من ' + from + (b.food ? ' · على ' + b.food : '')), el('p', null, b.text || ''));
    if (b.score) t.append(el('small', null, 'رأيه بالأكلة: ' + FACES[b.score].e + ' ' + FACES[b.score].n));
    c.append(t);
    const ok = el('button', 'lnk', 'تمام ❤️'); ok.type = 'button'; ok.onclick = () => markSeen(m.id);
    c.append(ok); box.append(c);
  });
  if (isHusband()) husbandActions(box);
}
function markSeen(id) { S().seen = (S().seen || []).concat(id).slice(-120); A.save(); A.render(); }
const dayLabel = k => k === A.keyOf(A.today()) ? 'اليوم' : k === tomorrow() ? 'بكرا' : A.longDay(new Date(k));

/* ---------- إجازة من المطبخ: he brings the food ---------- */
const TREAT_IDEAS = {lunch: ['مشاوي', 'شاورما', 'منسف من المطعم', 'دجاج بروستد', 'برغر', 'بيتزا'], dinner: ['فلافل وحمص', 'شاورما', 'بيتزا', 'سندويشات', 'مناقيش'], sweet: ['كنافة', 'قطايف', 'بقلاوة', 'آيس كريم', 'كيك']};
let tDay = 'tomorrow', tTypes = new Set(['lunch']);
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
  const day = tDay === 'today' ? A.keyOf(A.today()) : tomorrow(), at = new Date().toISOString(), s = S();
  const types = [...tTypes], meta = {treat: true, note, emoji: '🎁'};
  s.plan[day] = s.plan[day] || {};
  types.forEach(k => { s.plan[day][k] = {food, sides: [], how: 'treat', meta, cooked_at: at, changes: [], hRevealed: true}; });
  A.save();
  const names = types.map(k => A.TYPES[k].n).join(' و');
  const msg = 'ما تطبخي ' + names + ' ' + dayLabel(day) + '، أنا جايب ' + food + ' 😍';
  if (linked()) {
    const h = await house();
    for (const k of types) await Cloud.queue({key: 'meal:' + day + ':' + k, method: 'POST', path: '/rest/v1/meals?on_conflict=house_id,day,type', prefer: 'resolution=merge-duplicates,return=minimal',
      body: {house_id: h.house_id, day, type: k, food, sides: [], meta, how: 'treat', cooked_at: at, updated_at: at}});
    await Cloud.queue({method: 'POST', path: '/functions/v1/notify', body: {title: '🎁 سي السيد عازمك', body: msg, url: '#home', tag: 'treat'}});
    toast(navigator.onLine ? 'المفاجأة وصلت لست الكل 🎁' : 'رح توصل أول ما يرجع النت 🎁');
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
  [A.keyOf(A.today()), tomorrow()].forEach(k => A.TYPE_KEYS.forEach(t => { const e = (s.plan[k] || {})[t]; if (e && e.how === 'treat' && !seen.has(k + t + e.cooked_at)) out.push({k, t, e}); }));
  return out;
}
function treatGifts(box) {
  const list = unseenTreats(); if (!list.length) return;
  const c = el('button', 'giftcard'); c.type = 'button';
  c.append(el('span', 'gbox', '🎁'), el('div', null, ''));
  c.lastChild.append(el('b', null, 'مفاجأة من سي السيد!'), el('small', null, 'افتحيها 👆'));
  c.onclick = () => openGift(list); box.append(c);
}
let giftList = [];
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
    await Cloud.queue({method: 'POST', path: '/rest/v1/messages', prefer: 'return=minimal', body: {house_id: h.house_id, from_role: 'wife', kind: 'thanks', body: {sticker: '❤️', text: 'يسلم إيديك يا سي السيد، ربنا يخليك إلي', food: giftList[0] && giftList[0].e.food}},
      notify: {title: '❤️ ست الكل بتشكرك', body: 'يسلم إيديك يا سي السيد، ربنا يخليك إلي', url: '#home', tag: 'thanks'}});
    toast('وصل شكرك لسي السيد ❤️');
  }
  $('gfBox').dataset.open = ''; $('gfBox').textContent = '📦';
  closeSheet('giftSheet');
}
$('gfBox').onclick = openBox; $('gfThanks').onclick = () => giftDone(true); $('gfClose').onclick = () => giftDone(false);

/* ---------- ذوق سي السيد: his taste, and dishes he can't stand ---------- */
let tFilter = 'all';
function tasteGrid() {
  if ($('catBtn')) $('catBtn').hidden = true;
  $('count').textContent = 'اضغط على كل أكلة وقول رأيك. اللي عليها 😤 ما رح تطلع لست الكل بالعشوائي.';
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
    await Cloud.queue({method: 'POST', path: '/rest/v1/messages', prefer: 'return=minimal', body: {house_id: h.house_id, from_role: 'husband', kind: 'wish', body: {food: wFood, note}},
      notify: {title: '😋 سي السيد نفسه بأكلة', body: text, url: '#home', tag: 'wish'}});
    toast('وصلت أمنيتك لست الكل 😋');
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
  const t = el('div', 'mtxt'); t.append(el('b', null, 'طبخة الأسبوع 😋'), el('p', null, 'سي السيد نفسه بـ' + food));
  if (w.body.note) t.append(el('small', null, w.body.note));
  const row = el('div', 'mrow');
  const go = el('button', 'go', '🔥 اطبخيها بكرا'); go.type = 'button';
  go.onclick = () => { const c0 = A.BY_NAME[food], type = c0 ? c0.type : 'lunch'; if (!S().foods.some(f => f.name === food)) { S().foods.push({name: food, type}); A.save(); } markSeen(w.id); A.startCook(type, {food, sides: [], how: 'wish'}); };
  const no = el('button', 'lnk', 'مش هالأسبوع'); no.type = 'button'; no.onclick = () => markSeen(w.id);
  row.append(go, no); t.append(row); c.append(v, t); box.append(c);
}

/* ---------- stats (both phones) ---------- */
function stats(box) {
  box.replaceChildren();
  const s = S(), from = A.keyOf(A.addDays(A.today(), -29)), to = tomorrow();
  const meals = []; Object.keys(s.plan).filter(k => k >= from && k <= to).forEach(k => A.TYPE_KEYS.forEach(t => { const e = s.plan[k][t]; if (e && e.cooked !== false) meals.push({k, t, e}); }));
  const cooked = meals.filter(m => m.e.how !== 'treat'), treats = meals.filter(m => m.e.how === 'treat');
  const count = {}; cooked.forEach(m => { count[m.e.food] = (count[m.e.food] || 0) + 1; });
  const top = Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 3);
  const r = s.ratings || {}, rated = cooked.map(m => r[m.e.food]).filter(Boolean);
  const avg = rated.length ? rated.reduce((a, b) => a + b, 0) / rated.length : 0;
  const mood = !avg ? '—' : avg >= 2.5 ? '😍' : avg >= 1.7 ? '😐' : '😤';
  box.append(el('h2', 'sec', 'آخر ٣٠ يوم'));
  const g = el('div', 'stgrid');
  [[cooked.length, 'طبخة انطبخت 🍲'], [treats.length, 'إجازة من المطبخ 🎁'], [mood, 'رأي سي السيد'], [(s.inbox || []).length, 'رسالة حلوة 💌']].forEach(([n, l]) => { const c = el('div', 'stat'); c.append(el('b', null, String(n)), el('small', null, l)); g.append(c); });
  box.append(g);
  if (top.length) {
    const tl = el('div', 'toplist'); tl.append(el('h3', null, 'الأكثر طبخاً 🏆'));
    top.forEach(([food, n], i) => { const row = el('div', 'trow'); const v = el('div', 'tp'); v.append(A.visual(A.findFood(food))); row.append(el('span', 'rank', ['🥇', '🥈', '🥉'][i]), v, el('b', null, food), el('small', null, (n === 1 ? 'مرة' : n === 2 ? 'مرتين' : n + ' مرات') + (r[food] ? ' · ' + FACES[r[food]].e : ''))); tl.append(row); });
    box.append(tl);
  } else box.append(el('div', 'empty', 'لسا ما في طبخات كفاية للإحصائيات. اطبخي وارجعي 😉'));
}

/* ---------- boot ---------- */
window.Together = {mealCooked, nudge, shopSent, shopChanged, husbandHome, revealedByHusband, afterClose, receipt, inbox, renderHouse, sync, linked, isHusband, FACES, onboard, openReact, tasteGrid, stats, openTreat, openWish};
(async () => {
  try { if (Cloud.ready()) { const me = await Cloud.me(); if (me && !S().link) { S().link = me; A.save(); } if (!me && S().link) { S().link = null; A.save(); } } } catch (e) {}
  if (!S().role) onboard();
  A.render(); refreshStatus(); sync(true); goLive(); repairPush();
})();
let liveT = null;
function goLive() { if (Cloud.ready() && linked() && Cloud.live) Cloud.live(() => { clearTimeout(liveT); liveT = setTimeout(() => sync(), 400); }); }
async function repairPush() {
  try { if (linked() && 'Notification' in window && Notification.permission === 'granted') await Cloud.enablePush(true); } catch (e) {}
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { Cloud.flush(); sync(); goLive(); } });
window.addEventListener('online', () => { Cloud.flush().then(() => sync()); goLive(); });
if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', ev => {
  const d = ev.data || {};
  if (d.type === 'refresh') sync();
  if (d.type === 'open') { sync(); A.showView((d.url || '#home').slice(1)); }
});
/* fallback when live updates are off: check every 15 seconds while the app is open */
let tick = 0;
setInterval(() => { tick++; if (document.visibilityState !== 'visible') return; const on = Cloud.liveState && Cloud.liveState() === 'on'; if (!on || tick % 4 === 0) { Cloud.flush(); sync(true); } }, 15000);
})();
