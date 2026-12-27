/* أكلتنا v70 — the new pages: the recipe card & cooking mode, chefs & links, timers & reminders, prices, the assistant's voice, the AI.
   Each page opens over the app (#recipe=…, #timers, #prices, #chefs, #voice-pick, #ai) and the phone's back button closes it. */
(function () {
'use strict';
const A = window.App, S = () => A.S, T = () => window.Together, X = () => (window.Together && Together.X) || {};
const $ = id => document.getElementById(id);
function el(tag, cls, txt) { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
function btn(cls, kids, fn, label) {
  const b = el('button', cls); b.type = 'button';
  (Array.isArray(kids) ? kids : [kids]).forEach(k => { if (k != null) b.append(typeof k === 'string' ? document.createTextNode(k) : k); });
  if (fn) b.onclick = fn; if (label) b.setAttribute('aria-label', label); return b;
}
const toast = t => { try { X().toast(t); } catch (e) {} };
const linked = () => !!(S().link && S().link.house_id);
const hid = () => S().link && S().link.house_id;
const CAP = window.Capacitor, NATIVE = !!(CAP && CAP.isNativePlatform && CAP.isNativePlatform());
const NP = () => { if (!NATIVE) return null; try { return (CAP.Plugins && CAP.Plugins.Aklatna) || (CAP.registerPlugin ? CAP.registerPlugin('Aklatna') : null); } catch (e) { return null; } };
const fnCall = (b, ms) => Promise.race([Cloud.req('POST', '/functions/v1/notify', Object.assign({house_id: hid()}, (window.Z77 && Z77.U && Z77.U.lang === 'en') ? {lang: 'en'} : {}, b)), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms || 60000))]);
const rest = (m, p, b, prefer) => Cloud.req(m, p, b, prefer);
const normItem = x => String(x || '').trim().replace(/^ال(?=..)/, '').replace(/[ًٌٍَُِّْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة$/, 'ه').slice(0, 40);
const fmtMin = m => m >= 60 ? ((Math.floor(m / 60) === 1 ? 'ساعة' : Math.floor(m / 60) + ' ساعات') + (m % 60 ? ' و' + Math.round(m % 60) + ' د' : '')) : m >= 1 ? Math.round(m) + ' دقيقة' : Math.round(m * 60) + ' ثانية';
const ROLES_COOK = ['wife', 'daughter'];

/* ================= a page over the app ================= */
const stack = [];
function page(title, sub) {
  const p = el('div', 'mpage'); p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true');
  const top = el('div', 'mtop'), x = btn('mx', '✕', () => close(p), 'إغلاق'), tt = el('div', 'mtt');
  tt.append(el('b', null, title)); if (sub) tt.append(el('small', null, sub));
  top.append(tt, x);
  const body = el('div', 'mbody');
  p.append(top, body); document.body.append(p);
  requestAnimationFrame(() => p.classList.add('on'));
  document.body.style.overflow = 'hidden';
  stack.push(p);
  return {p, body, top, close: () => close(p)};
}
function close(p) {
  const i = stack.indexOf(p); if (i < 0) return; stack.splice(i, 1);
  if (p._off) try { p._off(); } catch (e) {}
  p.classList.remove('on'); setTimeout(() => p.remove(), 220);
  if (!stack.length) { document.body.style.overflow = ''; if (/^#(recipe|recipeurl|timers|prices|chefs|voice-pick|ai)\b/.test(location.hash)) { try { history.replaceState(null, '', '#' + ((A.view && A.view()) || 'home')); } catch (e) {} } }
}
function closeTop() { const p = stack[stack.length - 1]; if (p) { close(p); return true; } return false; }
const loading = (box, t) => box.replaceChildren(el('div', 'mload', t || 'ثانية…'));

/* ================= 📖 the recipe card ================= */
function pantryMissing(n) { const p = S().pantry || {}, k = Object.keys(p).find(x => normItem(x) === normItem(n)); return k && ['out', 'low'].includes((p[k] || {}).s); }
function onList(n) { return ((S().shop && S().shop.items) || []).some(i => !i.done && normItem(i.t) === normItem(n)); }
async function recipe(arg) {
  const isUrl = typeof arg === 'object' && arg && arg.url;
  const name = isUrl ? '' : String(arg || '').trim();
  const pg = page('📖 ' + (name || 'الوصفة'), isUrl ? 'من الرابط' : '');
  pg.p.classList.add('mrecipe');
  if (!window.Cloud || !Cloud.ready() || !linked()) { pg.body.append(el('p', 'mnote', 'الوصفات بدها ربط البيت والنت 📶')); return; }
  loading(pg.body, isUrl ? 'بحضر الفيديو/الصفحة وبطلّع الوصفة… 🍲 (ممكن تاخد نص دقيقة)' : 'بجهّزلك الوصفة… 🍲');
  let r;
  try { r = await fnCall(isUrl ? {op: 'recipe_url', url: arg.url} : {op: 'recipe', name}, isUrl ? 90000 : 40000); }
  catch (e) { pg.body.replaceChildren(el('p', 'mnote', 'ما قدرت أجيب الوصفة هلّق 📶 جرّب كمان شوي')); return; }
  if (!r || !r.ok || !r.recipe) { pg.body.replaceChildren(el('p', 'mnote', r && r.err === 'no_recipe' ? 'ما لقيت وصفة واضحة بهالرابط' : 'ما قدرت أطلّع الوصفة هالمرة، جرّب كمان مرة')); return; }
  drawRecipe(pg, r.recipe);
}
function drawRecipe(pg, R) {
  pg.top.querySelector('b').textContent = '📖 ' + R.name;
  const box = pg.body; box.replaceChildren();
  const f = A.findFood(R.name);
  const head = el('div', 'rhead');
  const pic = el('div', 'rpic'); pic.append(A.visual(f || {name: R.name}));
  const ht = el('div', 'rht');
  ht.append(el('small', null, R.url ? (/youtu/.test(R.url) ? '▶️ من يوتيوب' : '🌐 من موقع') : '🫒 وصفة البيت'), el('h2', null, R.name));
  const chips = el('div', 'rchips');
  if (R.time) chips.append(el('span', 'rchip y', '⏱ ' + R.time));
  if (R.serves) chips.append(el('span', 'rchip', '👥 ' + R.serves + ' أشخاص'));
  ht.append(chips); head.append(ht, pic); box.append(head);
  /* ingredients: ✓ have / ○ missing (from the pantry; a tap changes it) */
  const have = R.ingredients.map(x => !pantryMissing(x.n));
  const ing = el('div', 'mcard'), cnt = el('small', 'rcnt');
  const ih = el('div', 'rsec'); ih.append(el('b', null, 'المكونات'), cnt); ing.append(ih);
  const rows = R.ingredients.map((x, i) => {
    const r = btn('ring', [el('i', 'rck'), el('span', null, x.n), el('small', null, [x.q, x.u].filter(Boolean).join(' '))], () => { have[i] = !have[i]; paint(); });
    ing.append(r); return r;
  });
  const addMiss = btn('mbtn y', 'زيد الناقص للطلبية', () => {
    const miss = R.ingredients.filter((x, i) => !have[i] && !onList(x.n));
    if (!miss.length) { toast('ما في إشي ناقص 👌'); return; }
    const sh = S().shop = S().shop && S().shop.items ? S().shop : {items: [], note: ''};
    miss.forEach(x => sh.items.push({t: x.n, done: false, at: Date.now(), n: 1}));
    sh.updated = Date.now(); A.save(); A.render();
    if (T()) { if (ROLES_COOK.includes(S().role)) T().shopSent(); else T().shopChanged(hid()); }
    toast('زدت ' + miss.length + ' عالطلبية 🛒'); paint();
  });
  addMiss.id = 'rAddMiss';
  ing.append(addMiss); box.append(ing);
  function paint() { let n = 0; rows.forEach((r, i) => { r.classList.toggle('miss', !have[i]); r.classList.toggle('onlist', !have[i] && onList(R.ingredients[i].n)); if (have[i]) n++; }); cnt.textContent = 'عندك ' + n + ' من ' + R.ingredients.length; addMiss.hidden = n === R.ingredients.length; }
  paint();
  /* steps */
  const st = el('div', 'mcard'); const sh2 = el('div', 'rsec'); sh2.append(el('b', null, 'طريقة التحضير'), el('small', 'rcnt', R.steps.length + ' خطوات')); st.append(sh2);
  R.steps.forEach((s, i) => {
    const row = el('div', 'rstep'); row.append(el('span', 'rn', String(i + 1)), el('p', null, s.t));
    if (s.min > 0) row.append(btn('rtm', '⏱ ' + fmtMin(s.min), () => { timerStart(s.min, R.name + ' · خطوة ' + (i + 1)); toast('⏱️ شغّلت ' + fmtMin(s.min)); }));
    st.append(row);
  });
  box.append(st);
  if (R.note) { const n = el('div', 'mcard rnote'); n.append(el('b', null, 'ملاحظة الشيف'), el('p', null, R.note)); box.append(n); }
  const acts = el('div', 'rrow');
  const save = btn('mbtn o', 'احفظها', async () => {
    try { await rest('POST', '/rest/v1/saved_recipes?on_conflict=house_id,key', {house_id: hid(), key: normItem(R.name) + (R.url ? '|' + R.url.slice(0, 120) : ''), name: R.name, data: R, saved_by: (S().link && S().link.name) || ''}, 'resolution=merge-duplicates,return=minimal'); toast('انحفظت 📖'); save.textContent = 'محفوظة ✓'; }
    catch (e) { toast('بدها نت 📶'); }
  });
  const cook = ROLES_COOK.includes(S().role);
  const send = btn('mbtn o', cook ? 'ابعتها للبيت' : 'ابعت لمرتي', async () => {
    let h = null; try { h = X().house ? await X().house() : S().link; } catch (e) { h = S().link; }
    if (!h || !window.Cloud) { toast('بدها ربط البيت'); return; }
    await Cloud.queue({method: 'POST', path: '/functions/v1/notify', body: {house_id: h.house_id, roles: cook ? [] : ROLES_COOK, title: '📖 ' + ((S().link && S().link.name) || 'حدا من البيت') + ' بعتلك وصفة', body: R.name + (R.url ? ' · من رابط' : ''), url: '#recipe=' + encodeURIComponent(R.name), tag: 'recipe'}});
    toast('وصلت 📖');
  });
  acts.append(save, send); box.append(acts);
  const go = btn('mbtn big', '👩‍🍳 طبّخني خطوة خطوة', () => cookMode(R)); go.id = 'rCook'; box.append(go);
}

/* ================= 👩‍🍳 cooking mode: big words, a timer per step, «الجاي» by voice ================= */
function cookMode(R) {
  const pg = page(R.name, ''); pg.p.classList.add('mcook');
  let i = 0, timer = null, end = 0, lock = null, rec = null;
  const step = el('div', 'ckn'), txt = el('p', 'ckt'), ring = el('div', 'ckring'), ringT = el('b'), ringS = el('small');
  ring.append(ringT, ringS);
  const prev = btn('mbtn o', 'السابق', () => go(i - 1)), next = btn('mbtn y', 'الجاي', () => go(i + 1));
  prev.id = 'ckPrev'; next.id = 'ckNext';
  const row = el('div', 'rrow'); row.append(prev, next);
  const hint = el('small', 'ckh', '');
  pg.body.append(step, txt, ring, el('div', 'mgrow'), row, hint);
  ring.onclick = () => { const s = R.steps[i]; if (s.min > 0 && !end) startT(s.min); else if (end) { stopT(); paint(); } };
  function startT(m) { end = Date.now() + m * 60e3; timerStart(m, R.name + ' · خطوة ' + (i + 1)); tick(); clearInterval(timer); timer = setInterval(tick, 500); }
  function stopT() { end = 0; clearInterval(timer); }
  function tick() {
    const left = Math.max(0, end - Date.now()), mm = Math.floor(left / 60000), ss = Math.floor(left % 60000 / 1000);
    ringT.textContent = mm + ':' + String(ss).padStart(2, '0'); ringS.textContent = left ? 'النار' : 'خلص ✓';
    const tot = (R.steps[i].min || 1) * 60e3; ring.style.setProperty('--p', Math.round((1 - left / tot) * 360) + 'deg');
    if (!left) stopT();
  }
  function paint() {
    const s = R.steps[i];
    step.textContent = 'خطوة ' + (i + 1) + ' من ' + R.steps.length; txt.textContent = s.t;
    ring.hidden = !(s.min > 0); if (s.min > 0 && !end) { ringT.textContent = fmtMin(s.min); ringS.textContent = 'كبسة = شغّل'; ring.style.setProperty('--p', '0deg'); }
    prev.disabled = i === 0; next.textContent = i === R.steps.length - 1 ? 'خلصنا 🎉' : 'الجاي';
  }
  function go(n) { if (n >= R.steps.length) { toast('صحتين وعافية 😋'); pg.close(); return; } if (n < 0) return; stopT(); i = n; paint(); }
  paint();
  try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(l => { lock = l; }).catch(() => {}); } catch (e) {}
  /* «الجاي» / «السابق» / «عيد» by voice, where the phone's recognizer is available */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SR) {
    try {
      rec = new SR(); rec.lang = 'ar'; rec.continuous = true; rec.interimResults = false;
      rec.onresult = e => { const t = Array.from(e.results).slice(e.resultIndex).map(x => x[0].transcript).join(' ');
        if (/الجاي|بعدين|كمل|التالي/.test(t)) go(i + 1); else if (/السابق|ارجع|رجع/.test(t)) go(i - 1); else if (/عيد|كرر/.test(t)) paint(); };
      rec.onend = () => { if (rec && pg.p.isConnected) try { rec.start(); } catch (e) {} };
      rec.start(); hint.textContent = 'قول «الجاي» أو «السابق» 🎤';
    } catch (e) { rec = null; }
  }
  pg.p._off = () => { stopT(); try { lock && lock.release(); } catch (e) {} if (rec) { const r = rec; rec = null; try { r.stop(); } catch (e) {} } };
}

/* ================= ⏱️ timers (this phone) & 🔔 reminders (the house) ================= */
const TK = 'aklatna-timers';
const tGet = () => { try { return (JSON.parse(localStorage.getItem(TK)) || []).filter(t => t.end > Date.now() - 60e3); } catch (e) { return []; } };
const tSet = l => { try { localStorage.setItem(TK, JSON.stringify(l)); } catch (e) {} };
let tLoop = null;
function timerStart(min, label) {
  min = Math.max(0.1, Math.min(600, +min || 0)); if (!min) return null;
  const t = {id: 't' + Date.now().toString(36), label: String(label || 'المؤقت').slice(0, 40), end: Math.round(Date.now() + min * 60e3), min};
  const l = tGet(); l.push(t); tSet(l);
  const k = NP(); if (k && k.setTimer) Promise.resolve(k.setTimer({id: t.id, at: t.end, label: t.label})).catch(() => {});
  loop(); return t;
}
function timerStop(id) {
  tSet(tGet().filter(t => t.id !== id));
  const k = NP(); if (k && k.cancelTimer) Promise.resolve(k.cancelTimer({id})).catch(() => {});
}
function timerStopAll() { tGet().forEach(t => timerStop(t.id)); }
function loop() {
  if (tLoop) return;
  tLoop = setInterval(() => {
    const l = tGet();
    l.filter(t => !t.rang && t.end <= Date.now()).forEach(t => { t.rang = true; if (!NATIVE) ringNow(t); });
    tSet(l.filter(t => t.end > Date.now() - 60e3));
    if (!l.some(t => t.end > Date.now())) { clearInterval(tLoop); tLoop = null; }
  }, 1000);
}
/* the web's own alarm (the Android app rings by itself, even locked) */
let ringing = null;
function ringNow(t) {
  if (ringing) return;
  const o = el('div', 'malarm'); o.setAttribute('role', 'alertdialog');
  const ic = el('div', 'maic'); ic.innerHTML = '<img src="icon-192.png" alt="">';
  const stop = btn('mbtn y', 'وقّف', () => end()), more = btn('mbtn o', '+5', () => { end(); timerStart(5, t.label); });
  const r = el('div', 'rrow'); r.append(stop, more);
  o.append(ic, el('h2', null, 'خلص الوقت'), el('p', null, t.label), r); document.body.append(o);
  let ac = null, iv = null;
  try { ac = new (window.AudioContext || window.webkitAudioContext)(); const beep = () => { const os = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime; os.frequency.value = 880; g.gain.setValueAtTime(0.18, n); g.gain.exponentialRampToValueAtTime(0.001, n + 0.35); os.connect(g); g.connect(ac.destination); os.start(n); os.stop(n + 0.4); }; beep(); iv = setInterval(beep, 900); } catch (e) {}
  try { if (navigator.vibrate) navigator.vibrate([400, 200, 400, 200, 400]); } catch (e) {}
  try { if (window.Notification && Notification.permission === 'granted' && document.hidden) new Notification('⏰ خلص الوقت', {body: t.label, tag: 'timer'}); } catch (e) {}
  const end = () => { clearInterval(iv); try { ac && ac.close(); } catch (e) {} o.remove(); ringing = null; };
  ringing = {end}; setTimeout(() => { if (ringing) end(); }, 120000);
}
function remindAt(a) {
  if (+a.in_min > 0) return new Date(Date.now() + Math.min(+a.in_min, 60 * 24 * 400) * 60e3);
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{1,2}):(\d{2}))?/.exec(String(a.at || '')); if (!m) return null;
  const d = new Date(+m[1], +m[2] - 1, +m[3], m[4] ? +m[4] : 9, m[5] ? +m[5] : 0);   /* the phone's own clock = the family's time */
  return d.getTime() > Date.now() - 60e3 ? d : new Date(d.getTime() + 864e5);
}
function whenAr(d) {
  const day = x => x.toDateString(), t = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  return (day(d) === day(new Date()) ? 'اليوم ' : day(d) === day(new Date(Date.now() + 864e5)) ? 'بكرا ' : d.getDate() + '/' + (d.getMonth() + 1) + ' ') + t;
}
const REP = {none: 'مرة وحدة', daily: 'كل يوم', weekly: 'كل أسبوع', monthly: 'كل شهر'};
/** from the voice or the page: {text, at|in_min, repeat, scope} → saved for the minute job (and the phone rings for "me" ones too) */
function remindAdd(a) {
  const text = String(a.text || '').trim().slice(0, 120), at = remindAt(a); if (!text || !at) return '';
  const scope = a.scope === 'house' ? 'house' : 'me', repeat = REP[a.repeat] ? a.repeat : 'none';
  if (!linked() || !window.Cloud) return '';
  (async () => {
    const uid = await Cloud.uid();
    await Cloud.queue({method: 'POST', path: '/rest/v1/reminders', prefer: 'return=minimal', body: {house_id: hid(), user_id: uid, who: (S().link && S().link.name) || '', scope, text, next_at: at.toISOString(), repeat, active: true}});
  })().catch(() => {});
  return text + ' · ' + whenAr(at) + (repeat !== 'none' ? ' · ' + REP[repeat] : '') + (scope === 'house' ? ' · للبيت' : '');
}
function timersPage() {
  const pg = page('⏱️ المؤقتات والتذكيرات', 'بالصوت: «عدّلي 20 دقيقة»، «ذكّرني بكرا الصبح…»');
  const tBox = el('div', 'mcard'), rBox = el('div', 'mcard');
  pg.body.append(el('h3', 'mh', 'المؤقتات'), tBox, el('h3', 'mh', 'التذكيرات'), rBox);
  const drawT = () => {
    const l = tGet().filter(t => t.end > Date.now());
    tBox.replaceChildren(...l.map(t => {
      const r = el('div', 'mrow'), left = t.end - Date.now(), tot = (t.min || 1) * 60e3;
      const rg = el('span', 'mring'); rg.style.setProperty('--p', Math.round((1 - left / tot) * 360) + 'deg'); rg.append(el('b', null, '⏱'));
      const tx = el('div', 'mtx'); tx.append(el('b', null, t.label), el('small', null, 'باقي ' + Math.floor(left / 60000) + ':' + String(Math.floor(left % 60000 / 1000)).padStart(2, '0')));
      r.append(rg, tx, btn('mlnk', 'وقّف', () => { timerStop(t.id); drawT(); })); return r;
    }));
    if (!l.length) tBox.append(el('p', 'mnote', 'ما في مؤقت شغّال'));
    const q = el('div', 'mchips'); [5, 10, 15, 20, 30, 45, 60].forEach(m => q.append(btn('mchip', fmtMin(m), () => { timerStart(m, 'المؤقت'); drawT(); })));
    tBox.append(q);
  };
  /* timers set from the mic outside the app live on the phone: bring them in */
  { const k = NP(); if (k && k.listTimers) Promise.resolve(k.listTimers()).then(r => {
      let a = []; try { a = JSON.parse(r && r.timers || '[]'); } catch (e) {}
      const l = tGet(); a.forEach(t => { if (!l.some(x => x.id === t.id)) l.push({id: t.id, label: t.label, end: t.at, min: Math.max(1, Math.round((t.at - (t.from || t.at - 60e3)) / 60e3))}); });
      const ids = new Set(a.map(t => t.id)); tSet(l.filter(x => ids.has(x.id) || x.end > Date.now() + 1e9)); loop(); drawT();
    }).catch(() => {}); }
  const iv = setInterval(() => { if (!pg.p.isConnected) { clearInterval(iv); return; } drawT(); }, 1000);
  drawT();
  const drawR = async () => {
    if (!linked() || !window.Cloud) { rBox.replaceChildren(el('p', 'mnote', 'التذكيرات بدها ربط البيت')); return; }
    let l = [];
    try { l = await rest('GET', '/rest/v1/reminders?house_id=eq.' + hid() + '&active=eq.true&order=next_at.asc&limit=50'); } catch (e) { rBox.replaceChildren(el('p', 'mnote', 'بدها نت 📶')); return; }
    rBox.replaceChildren(...(l || []).map(r => {
      const row = el('div', 'mrow'), tx = el('div', 'mtx');
      tx.append(el('b', null, r.text), el('small', null, whenAr(new Date(r.next_at)) + ' · ' + REP[r.repeat] + (r.scope === 'house' ? ' · للبيت' + (r.who ? ' (' + r.who + ')' : '') : ' · إلي')));
      row.append(el('span', 'mic', r.scope === 'house' ? '🏠' : '🔔'), tx, btn('mlnk', 'امسح', async () => { try { await rest('DELETE', '/rest/v1/reminders?id=eq.' + r.id); row.remove(); } catch (e) { toast('بدها نت 📶'); } }));
      return row;
    }));
    if (!(l || []).length) rBox.append(el('p', 'mnote', 'ما في تذكيرات'));
    rBox.append(btn('mbtn o', '+ تذكير جديد', () => addForm()));
  };
  function addForm() {
    const f = el('div', 'mform'), t = el('input', 'minp'), d = el('input', 'minp');
    t.placeholder = 'شو بدك أذكّرك؟'; t.id = 'rmText'; d.type = 'datetime-local'; d.id = 'rmAt';
    const n = new Date(Date.now() + 3600e3); n.setMinutes(0); d.value = new Date(n.getTime() - n.getTimezoneOffset() * 60e3).toISOString().slice(0, 16);
    let rep = 'none', scope = 'me';
    const reps = el('div', 'mchips'), scs = el('div', 'mchips');
    const drawC = () => {
      reps.replaceChildren(...Object.keys(REP).map(k => { const b = btn('mchip' + (rep === k ? ' on' : ''), REP[k], () => { rep = k; drawC(); }); return b; }));
      scs.replaceChildren(btn('mchip' + (scope === 'me' ? ' on' : ''), '🔔 إلي', () => { scope = 'me'; drawC(); }), btn('mchip' + (scope === 'house' ? ' on' : ''), '🏠 لكل البيت', () => { scope = 'house'; drawC(); }));
    };
    drawC();
    const ok = btn('mbtn y', 'احفظ', () => { const at = d.value; if (!t.value.trim()) { t.focus(); return; } const s = remindAdd({text: t.value, at, repeat: rep, scope}); if (s) { toast('🔔 ' + s); f.remove(); setTimeout(drawR, 1200); } else toast('بدها ربط البيت'); });
    ok.id = 'rmSave';
    f.append(t, d, reps, scs, ok); rBox.append(f); t.focus();
  }
  drawR();
}

/* ================= 🏷️ prices ================= */
let PRICES = null;
async function pricesLoad() {
  if (!linked() || !window.Cloud) return [];
  try { PRICES = (await rest('GET', '/rest/v1/prices?house_id=eq.' + hid() + '&order=item.asc&limit=500')) || []; } catch (e) { PRICES = PRICES || []; }
  return PRICES;
}
function priceSave(item, price, unit, src) {
  if (!linked() || !window.Cloud || !item || !(price > 0)) return;
  const key = normItem(item), old = (PRICES || []).find(p => p.key === key);
  Cloud.queue({key: 'price:' + key, method: 'POST', path: '/rest/v1/prices?on_conflict=house_id,key', prefer: 'resolution=merge-duplicates,return=minimal',
    body: {house_id: hid(), key, item: String(item).slice(0, 40), price: Math.round(price * 100) / 100, unit: String(unit || '').slice(0, 12), src: src || 'hand', prev: old ? old.price : null, at: new Date().toISOString()}}).catch(() => {});
  if (PRICES) { const i = PRICES.findIndex(p => p.key === key), row = {key, item, price, unit, src, prev: old ? old.price : null, at: new Date().toISOString()}; if (i >= 0) PRICES[i] = row; else PRICES.push(row); }
}
/* about how much the open list will cost */
function estimate(list) {
  const items = ((S().shop && S().shop.items) || []).filter(i => !i.done);
  let sum = 0, known = 0;
  items.forEach(i => {
    if (i.u === 'شيكل' && +i.q) { sum += +i.q; known++; return; }
    const p = (list || []).find(x => x.key === normItem(i.t)); if (!p) return;
    sum += p.price * (+i.q || 1); known++;
  });
  return {sum: Math.round(sum), known, total: items.length};
}
async function photoB64(file) {
  const img = await new Promise((res, rej) => { const u = URL.createObjectURL(file), i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = u; });
  const k = Math.min(1, 1400 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', 0.82).split(',')[1];
}
async function pricesPage() {
  const pg = page('🏷️ الأسعار', 'من مصادركم ومن شرايكم');
  if (!linked() || !window.Cloud) { pg.body.append(el('p', 'mnote', 'الأسعار بدها ربط البيت والنت 📶')); return; }
  loading(pg.body);
  const list = await pricesLoad();
  const box = pg.body; box.replaceChildren();
  const est = estimate(list);
  const top = el('div', 'mcard dk');
  top.append(el('small', null, 'طلبيتك تقريباً'), el('div', 'mbig', est.known ? est.sum + ' ₪' : '—'), el('small', null, est.total ? est.known + ' من ' + est.total + ' أغراض إلهم سعر' : 'الطلبية فاضية'));
  box.append(top);
  const q = el('input', 'minp'); q.placeholder = '🔍 قديش…؟'; q.id = 'prSearch';
  const L = el('div', 'mcard');
  const draw = () => {
    const nq = normItem(q.value);
    const rows = list.filter(p => !nq || p.key.includes(nq)).slice(0, 200);
    L.replaceChildren(...rows.map(p => {
      const r = el('div', 'mrow'), tx = el('div', 'mtx');
      const up = p.prev && p.prev !== p.price ? (p.price > p.prev ? ' ↑' : ' ↓') + Math.abs(Math.round((p.price - p.prev) * 100) / 100) : '';
      tx.append(el('b', null, p.item), el('small', null, ({paid: 'من شرايك', voice: 'انحكى', photo: 'من صورة', hand: 'إنت كتبته'}[p.src] || 'من موقع') + ' · ' + new Date(p.at).toLocaleDateString('ar-PS', {day: 'numeric', month: 'numeric'})));
      r.append(el('span', 'mic', (window.Extras && Extras.itemEmo && Extras.itemEmo(p.item)) || '🏷️'), tx, el('b', 'mprice', p.price + ' ₪' + (p.unit ? '/' + p.unit : '') + up));
      return r;
    }));
    if (!rows.length) L.append(el('p', 'mnote', list.length ? 'ما لقيت' : 'لسا ما في أسعار. احكي «جبت بندورة بـ5» أو زيد مصدر تحت 👇'));
  };
  q.oninput = draw; box.append(q, L); draw();
  /* add: by hand, a market website (read every day), a photo of a price board or a receipt */
  const add = el('div', 'mcard'); add.append(el('b', null, 'زيد أسعار'));
  const n = el('input', 'minp'), pr = el('input', 'minp'), u = el('input', 'minp');
  n.placeholder = 'الصنف'; pr.placeholder = 'السعر'; pr.inputMode = 'decimal'; u.placeholder = 'الوحدة (كيلو…)';
  n.id = 'prItem'; pr.id = 'prPrice';
  const row3 = el('div', 'mrow3'); row3.append(n, pr, u);
  const save = btn('mbtn o', 'احفظ السعر', () => { const v = parseFloat(String(pr.value).replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))); if (!n.value.trim() || !(v > 0)) return; priceSave(n.value.trim(), v, u.value.trim(), 'hand'); n.value = pr.value = ''; draw(); toast('انحفظ 🏷️'); });
  save.id = 'prSave';
  const url = el('input', 'minp'); url.placeholder = 'رابط موقع أسعار (بنقرأه كل يوم)'; url.type = 'url';
  const addUrl = btn('mbtn o', '🌐 زيد الموقع', async () => {
    if (!/^https?:\/\//.test(url.value.trim())) { toast('الصق رابط كامل'); return; }
    addUrl.disabled = true; addUrl.textContent = 'عم بقرأه…';
    try { const r = await fnCall({op: 'price_url', url: url.value.trim()}, 70000); toast(r && r.items && r.items.length ? 'قرأت ' + r.items.length + ' سعر ✓' : 'انحفظ الموقع، بس ما لقيت أسعار هلّق'); url.value = ''; await pricesLoad(); list.splice(0, list.length, ...(PRICES || [])); draw(); }
    catch (e) { toast('ما زبط 📶'); } finally { addUrl.disabled = false; addUrl.textContent = '🌐 زيد الموقع'; }
  });
  const file = el('input'); file.type = 'file'; file.accept = 'image/*'; file.setAttribute('capture', 'environment'); file.hidden = true; file.id = 'prFile';
  const photo = btn('mbtn y', '📷 صوّر لوح أسعار أو فاتورة', () => file.click());
  file.onchange = async () => {
    const f0 = file.files && file.files[0]; if (!f0) return;
    photo.disabled = true; photo.textContent = 'عم بقرأ الصورة…';
    try { const b64 = await photoB64(f0); const r = await fnCall({op: 'price_photo', image: b64, mime: 'image/jpeg'}, 70000); toast(r && r.items && r.items.length ? 'قرأت ' + r.items.length + ' سعر ✓' : 'ما قدرت أقرأ أسعار من الصورة'); await pricesLoad(); list.splice(0, list.length, ...(PRICES || [])); draw(); }
    catch (e) { toast('ما زبط 📶'); } finally { photo.disabled = false; photo.textContent = '📷 صوّر لوح أسعار أو فاتورة'; file.value = ''; }
  };
  add.append(row3, save, photo, file, url, addUrl); box.append(add);
}

/* ================= 👩‍🍳 chefs, links, saved recipes ================= */
async function chefsPage() {
  const pg = page('📖 الوصفات والشيفات', 'شيف، قناة يوتيوب، أو موقع وصفات');
  if (!linked() || !window.Cloud) { pg.body.append(el('p', 'mnote', 'بدها ربط البيت والنت 📶')); return; }
  const box = pg.body;
  /* paste a link → its recipe */
  const lk = el('div', 'mcard'); const u = el('input', 'minp'); u.type = 'url'; u.placeholder = 'الصق رابط فيديو أو وصفة'; u.id = 'chUrl';
  const go = btn('mbtn y', 'طلّعلي الوصفة', () => { const v = u.value.trim(); if (!/^https?:\/\//.test(v)) { toast('الصق رابط كامل'); return; } recipe({url: v}); });
  go.id = 'chGo';
  const nm = el('input', 'minp'); nm.placeholder = 'أو اكتب اسم أكلة (مثلاً: مسخّن)'; nm.id = 'chName';
  const go2 = btn('mbtn o', 'وصفة بالاسم', () => { if (nm.value.trim()) recipe(nm.value.trim()); });
  lk.append(el('b', null, 'من رابط'), u, go, nm, go2, el('small', 'mnote', 'يوتيوب والمواقع بيزبطوا. إنستغرام وتيك توك وفيسبوك غالباً مسكّرين.'));
  const saved = el('div', 'mcard'), srcs = el('div', 'mcard');
  box.append(lk, el('h3', 'mh', 'محفوظة'), saved, el('h3', 'mh', 'الشيفات والمواقع'), srcs);
  try {
    const l = await rest('GET', '/rest/v1/saved_recipes?house_id=eq.' + hid() + '&order=created_at.desc&limit=60') || [];
    saved.replaceChildren(...l.map(r => { const b = btn('mrow', [el('span', 'mic', '📖'), el('div', 'mtx'), el('i', 'mch', '‹')], () => { const p2 = page('📖 ' + r.name); p2.p.classList.add('mrecipe'); drawRecipe(p2, r.data); }); b.children[1].append(el('b', null, r.name), el('small', null, r.saved_by ? 'حفظها ' + r.saved_by : '')); return b; }));
    if (!l.length) saved.append(el('p', 'mnote', 'لسا ما في وصفات محفوظة'));
  } catch (e) { saved.replaceChildren(el('p', 'mnote', 'بدها نت 📶')); }
  const drawS = async () => {
    let l = [];
    try { l = await rest('GET', '/rest/v1/recipe_sources?house_id=eq.' + hid() + '&order=created_at.desc') || []; } catch (e) {}
    srcs.replaceChildren(...l.map(s => {
      const row = el('div', 'msrc'), b = btn('mrow', [el('span', 'mic', s.kind === 'youtube' ? '▶️' : s.kind === 'social' ? '📱' : '🌐'), el('div', 'mtx'), el('i', 'mch', '‹')], () => openSrc(s, row));
      b.children[1].append(el('b', null, s.title || s.url), el('small', null, s.kind === 'youtube' ? 'يوتيوب · كبسة = آخر الفيديوهات' : s.kind === 'social' ? 'غالباً مسكّر، الصق رابط الفيديو نفسه' : 'موقع · الصق رابط وصفة منه'));
      row.append(b); return row;
    }));
    if (!l.length) srcs.append(el('p', 'mnote', 'زيد قناة شيف بتحبه أو موقع وصفات 👇'));
    const su = el('input', 'minp'); su.type = 'url'; su.placeholder = 'رابط القناة أو الموقع'; su.id = 'srcUrl';
    const sb = btn('mbtn o', '+ زيد شيف أو رابط', async () => {
      if (!/^https?:\/\//.test(su.value.trim())) { toast('الصق رابط كامل'); return; }
      sb.disabled = true; try { const r = await fnCall({op: 'src_add', url: su.value.trim()}, 30000); toast(r && r.blocked ? 'انحفظ، بس هالموقع غالباً مسكّر' : 'انحفظ ✓'); drawS(); } catch (e) { toast('ما زبط 📶'); sb.disabled = false; }
    });
    sb.id = 'srcAdd';
    srcs.append(su, sb);
  };
  async function openSrc(s, row) {
    if (s.kind !== 'youtube') { u.value = ''; u.placeholder = 'الصق رابط وصفة من ' + (s.title || 'الموقع'); u.focus(); u.scrollIntoView({block: 'center'}); return; }
    let box2 = row.querySelector('.mvids'); if (box2) { box2.remove(); return; }
    box2 = el('div', 'mvids'); box2.append(el('p', 'mnote', 'ثانية…')); row.append(box2);
    try {
      const r = await fnCall({op: 'src_items', url: s.url}, 30000);
      box2.replaceChildren(...((r && r.items) || []).map(v => btn('mvid', v.title, () => recipe({url: v.url}))));
      if (!((r && r.items) || []).length) box2.replaceChildren(el('p', 'mnote', 'ما قدرت أجيب الفيديوهات، الصق رابط الفيديو فوق'));
    } catch (e) { box2.replaceChildren(el('p', 'mnote', 'بدها نت 📶')); }
  }
  drawS();
}

/* ================= 🎙️ the assistant's voice ================= */
const VOICES = [['Kore', '🌿', 'هادي وواضح'], ['Puck', '😄', 'مرح'], ['Aoede', '🎵', 'ناعم'], ['Leda', '🌸', 'شبابي'], ['Charon', '🎙️', 'رخيم'], ['Orus', '🪵', 'ثابت'], ['Fenrir', '⚡', 'حماسي'], ['Zephyr', '☀️', 'مشرق']];
const voiceGet = () => { try { return localStorage.getItem('aklatna-voice') || ''; } catch (e) { return ''; } };
function voicePage() {
  const pg = page('🎙️ صوت زيتونة', 'اختار الصوت اللي بيرد عليك');
  const L = el('div', 'mvlist');
  const draw = () => {
    const cur = voiceGet();
    L.replaceChildren(...[['', '🫒', 'العادي', 'زي ما هو']].concat(VOICES.map(v => [v[0], v[1], v[0], v[2]])).map(([id, e, n, d]) => {
      const b = btn('mvoice' + (cur === id ? ' on' : ''), [el('span', 'mic', e), el('div', 'mtx'), el('i', 'mck', cur === id ? '✓' : '')], () => {
        try { if (id) localStorage.setItem('aklatna-voice', id); else localStorage.removeItem('aklatna-voice'); } catch (e) {}
        try { if (window.NativeBase) NativeBase(); } catch (e) {}
        try { if (window.Voice && Voice.dropToken) Voice.dropToken(); } catch (e) {}
        toast(id ? 'صار صوته: ' + n + ' 🎙️' : 'رجع الصوت العادي'); draw();
      });
      b.dataset.voice = id; b.children[1].append(el('b', null, n), el('small', null, d)); return b;
    }));
  };
  draw();
  pg.body.append(L, el('p', 'mnote', 'بعد ما تختار، افتح المايك واحكي «مرحبا» وبتسمع صوته الجديد.'));
}

/* ================= 🤖 the AI: what does what, and an optional family key ================= */
async function aiPage() {
  const pg = page('🤖 الذكاء', 'مجاني لكل البيوت');
  const c = el('div', 'mcard');
  [['🎙️', 'الصوت', 'Gemini Live'], ['⌨️', 'الكتابة', 'Gemma'], ['🖼️', 'صور، مواقع، فيديوهات', 'Flash Lite'], ['🛟', 'احتياط', 'Groq']].forEach(([e, t, m]) => {
    const r = el('div', 'mrow'), tx = el('div', 'mtx'); tx.append(el('b', null, t)); r.append(el('span', 'mic', e), tx, el('small', 'mmodel', m)); c.append(r);
  });
  pg.body.append(c, el('p', 'mnote', 'الوصفات اللي انحللت مرة بتنحفظ للكل، والأسعار اللي بتتعلمها من شرايك ما بتصرف ذكاء.'));
  const k = el('div', 'mcard dk');
  k.append(el('b', null, 'مفتاحك الخاص (اختياري)'), el('small', null, 'إذا بدك ذكاء إلكم لحالكم: مفتاح جوجل مجاني بيصير للبيت كله. بيضل بالسيرفر وما حدا بيشوفه.'));
  pg.body.append(k);
  if (!linked() || !window.Cloud) return;
  const parent = ['wife', 'husband'].includes(S().role);
  const stat = el('small', 'mstat', 'ثانية…'); k.append(stat);
  let info = null; try { info = await fnCall({op: 'key_info'}, 15000); } catch (e) {}
  stat.textContent = info && info.has ? '✓ في مفتاح للبيت' + (info.by ? ' (حطّه ' + info.by + ')' : '') : 'ما في مفتاح: شغّالين عالمجاني المشترك';
  if (!parent) { k.append(el('small', null, 'بس الأب أو الأم بيقدروا يحطوا مفتاح.')); return; }
  const guide = el('ol', 'mguide');
  ['افتح صفحة المفاتيح بجوجل (الزر تحت)', 'اكبس «Create API key»', 'انسخ المفتاح وارجع الصقه هون'].forEach(t => guide.append(el('li', null, t)));
  const open = el('a', 'mbtn y', 'افتح صفحة المفاتيح'); open.href = 'https://aistudio.google.com/apikey'; open.target = '_blank'; open.rel = 'noopener';
  const inp = el('input', 'minp'); inp.placeholder = 'الصق المفتاح هون'; inp.autocomplete = 'off'; inp.spellcheck = false; inp.id = 'aiKey';
  const save = btn('mbtn o', 'احفظ المفتاح', async () => {
    save.disabled = true;
    try { const r = await fnCall({op: 'key_set', key: inp.value.trim()}, 20000); if (r && r.ok) { toast('انحفظ ✓ صار البيت على مفتاحه'); inp.value = ''; stat.textContent = '✓ في مفتاح للبيت'; } else toast('المفتاح مش شغّال، تأكد منه'); }
    catch (e) { toast('ما زبط 📶'); } finally { save.disabled = false; }
  });
  const del = btn('mlnk', 'شيل المفتاح', async () => { try { await fnCall({op: 'key_del'}, 15000); stat.textContent = 'ما في مفتاح: شغّالين عالمجاني المشترك'; toast('انشال'); } catch (e) { toast('بدها نت 📶'); } });
  k.append(guide, open, inp, save, del);
}

/* ================= «نفسي بـ…» straight away (from the voice) ================= */
async function wishSend(food) {
  food = String(food || '').trim(); if (!food) return false;
  if (!linked() || !window.Cloud) return false;
  const me = (S().link && S().link.name) || S().myName || 'حدا من البيت', cook = ROLES_COOK.includes(S().role);
  await Cloud.queue({method: 'POST', path: '/rest/v1/messages', prefer: 'return=minimal', body: {house_id: hid(), from_role: S().role, kind: 'wish', body: {food, note: '', from: me, dev: 'voice'}},
    notify: {roles: ROLES_COOK, title: '😋 ' + me + (cook ? ' نفسها' : ' نفسه') + ' ب' + food, body: 'نفسي بـ' + food + ' 😋', url: '#home', tag: 'wish'}});
  return true;
}

/* ================= routes ================= */
const OPEN = {timers: timersPage, prices: pricesPage, chefs: chefsPage, 'voice-pick': voicePage, ai: aiPage};
const INIT = location.hash;
function route(hash) {
  const h = decodeURIComponent(hash || location.hash || '');
  let m;
  if ((m = /^#recipe=(.+)$/.exec(h))) { recipe(m[1]); return true; }
  if ((m = /^#recipeurl=(.+)$/.exec(h))) { recipe({url: m[1]}); return true; }
  const k = h.replace(/^#/, ''); if (OPEN[k]) { OPEN[k](); return true; }
  return false;
}
/* the app turns an unknown #page back into #home at once, so the address it was asked for is read from the event */
window.addEventListener('hashchange', e => { const h = e && e.newURL ? '#' + String(e.newURL).split('#')[1] : location.hash; if (!stack.length || /^#(recipe|recipeurl)=/.test(h)) route(h); });
setTimeout(() => route(INIT), 600);
/* notification taps and the app's own links go through showView('timers') etc. */
if (A && A.showView && !A.showView._more) {
  const sv = A.showView;
  A.showView = function (v) { const k = String(v || '').replace(/^#/, ''); if (OPEN[k] || /^recipe(url)?=/.test(k)) { route('#' + k); return; } return sv.apply(this, arguments); };
  A.showView._more = true;
}
/* the phone's back button: the top page goes first */
const prevBack = window.aklatnaBack;
window.aklatnaBack = () => { if (ringing) { ringing.end(); return 'ok'; } if (closeTop()) return 'ok'; return prevBack ? prevBack() : 'exit'; };
loop();
setTimeout(() => { if (linked() && window.Cloud && Cloud.ready() && navigator.onLine) pricesLoad().catch(() => {}); }, 4000);


/* v77: نفس منطق صفحة الوصفة القديمة، مكشوف للشاشات الجديدة */
async function recipeData(arg) {
  const isUrl = typeof arg === 'object' && arg && arg.url;
  if (!window.Cloud || !Cloud.ready() || !linked()) return {err: 'link'};
  try { const r = await fnCall(isUrl ? {op: 'recipe_url', url: arg.url} : {op: 'recipe', name: String(arg || '').trim()}, isUrl ? 90000 : 40000); return r && r.ok && r.recipe ? {recipe: r.recipe} : {err: r && r.err === 'no_recipe' ? 'no_recipe' : 'fail'}; }
  catch (e) { return {err: 'net'}; }
}
async function recipeSave(R) { await rest('POST', '/rest/v1/saved_recipes?on_conflict=house_id,key', {house_id: hid(), key: normItem(R.name) + (R.url ? '|' + R.url.slice(0, 120) : ''), name: R.name, data: R, saved_by: (S().link && S().link.name) || ''}, 'resolution=merge-duplicates,return=minimal'); }
async function recipeSend(R) {
  const cook = ROLES_COOK.includes(S().role);
  let h = null; try { h = X().house ? await X().house() : S().link; } catch (e) { h = S().link; }
  if (!h || !window.Cloud) return false;
  await Cloud.queue({method: 'POST', path: '/functions/v1/notify', body: {house_id: h.house_id, roles: cook ? [] : ROLES_COOK, title: '📖 ' + ((S().link && S().link.name) || 'حدا من البيت') + ' بعتلك وصفة', body: R.name + (R.url ? ' · من رابط' : ''), url: '#recipe=' + encodeURIComponent(R.name), tag: 'recipe'}});
  return true;
}
function addMissing(names) {
  const miss = names.filter(n => !onList(n)); if (!miss.length) return 0;
  const sh = S().shop = S().shop && S().shop.items ? S().shop : {items: [], note: ''};
  miss.forEach(n => sh.items.push({t: n, done: false, at: Date.now(), n: 1}));
  sh.updated = Date.now(); A.save(); A.render();
  if (T()) { if (ROLES_COOK.includes(S().role)) T().shopSent(); else T().shopChanged(hid()); }
  return miss.length;
}
async function remList() { if (!linked() || !window.Cloud) return null; return (await rest('GET', '/rest/v1/reminders?house_id=eq.' + hid() + '&active=eq.true&order=next_at.asc&limit=50')) || []; }
async function remDel(id) { await rest('DELETE', '/rest/v1/reminders?id=eq.' + id); }
async function savedList() { if (!linked() || !window.Cloud) return null; return (await rest('GET', '/rest/v1/saved_recipes?house_id=eq.' + hid() + '&order=created_at.desc&limit=60')) || []; }
async function srcList() { if (!linked() || !window.Cloud) return null; return (await rest('GET', '/rest/v1/recipe_sources?house_id=eq.' + hid() + '&order=created_at.desc')) || []; }
window.More = {VOICES: () => VOICES, savedList, srcList, remList, remDel, REP, whenAr, recipeData, recipeSave, recipeSend, addMissing, pantryMissing, onList, photoB64, fn: fnCall, priceList: () => PRICES || [], recipe, cookMode, timersPage, pricesPage, chefsPage, voicePage, aiPage, timerStart, timerStop, timerStopAll, timers: tGet, remindAdd, priceSave, pricesLoad, estimate, wishSend, voice: voiceGet, closeTop, _ring: ringNow, normItem};
})();
