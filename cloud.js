/* أكلتنا — cloud sync over Supabase REST. Shared by the page and the service worker.
   Everything goes through an IndexedDB outbox, so actions taken offline upload when the connection returns. */
(function (G) {
'use strict';
const CFG = () => G.AKLATNA_CFG || {};
const ready = () => !!(CFG().url && CFG().key);

/* ---------- tiny IndexedDB key/value ---------- */
let dbp = null;
function idb() {
  if (!dbp) dbp = new Promise((res, rej) => { const r = indexedDB.open('aklatna-cloud', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
  return dbp;
}
async function get(k) { const db = await idb(); return new Promise((res, rej) => { const q = db.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); }
async function set(k, v) { const db = await idb(); return new Promise((res, rej) => { const tx = db.transaction('kv', 'readwrite'); tx.objectStore('kv').put(v, k); tx.oncomplete = () => res(); tx.onerror = () => rej(tx.error); }); }

/* ---------- auth: anonymous session, refreshed when needed ---------- */
const pack = j => ({at: j.access_token, rt: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000, uid: j.user && j.user.id});
/* v77 «سجّل دخول بـ Google»: Android's account picker gives a Google ID token, Supabase trades it for a session.
   Same Google account on a new phone = the same person, with the same houses (no codes needed).
   Without the Google setup (no googleClientId) it stays the old anonymous way, so nothing breaks. */
const canGoogle = () => { const N = nativeAuth(); return !!(N && CFG().googleClientId); };
async function idTokenLogin(tok) {
  const r = await fetch(CFG().url + '/auth/v1/token?grant_type=id_token', {method: 'POST', headers: {apikey: CFG().key, 'Content-Type': 'application/json'}, body: JSON.stringify({provider: 'google', id_token: tok})});
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.msg || j.error_description || 'google login failed'); e.status = r.status; e.code = 'google'; throw e; }
  const s = pack(j); s.google = true; return s;
}
async function google(silent) {
  const N = nativeAuth(); if (!N || !CFG().googleClientId) return null;
  let g;
  try { g = await N.googleSignIn({clientId: CFG().googleClientId, silent: !!silent}); }
  catch (e) { const c = String((e && (e.code || e.message)) || ''); const er = new Error(/cancel/.test(c) ? 'google_cancel' : /none/.test(c) ? 'google_none' : 'google_err: ' + c); er.code = /cancel/.test(c) ? 'cancel' : /none/.test(c) ? 'none' : 'err'; throw er; }
  const s = await idTokenLogin(g.idToken); s.email = g.email || ''; s.gname = g.name || '';
  await set('sess', s);
  try { await handOver(s); } catch (e) {}
  return s;
}
/* after signing in: bring back every house this Google account is already in */
async function restore(s) {
  const r = await fetch(CFG().url + '/rest/v1/members?select=house_id,role,name,created_at&user_id=eq.' + s.uid + '&order=created_at', {headers: {apikey: CFG().key, Authorization: 'Bearer ' + s.at}});
  const rows = r.ok ? await r.json().catch(() => []) : [];
  const out = [];
  for (const m of rows) {
    let inf = null; try { inf = await rpc('house_info', {p_house: m.house_id}); } catch (e) {}
    out.push(await remember({house_id: m.house_id, code: (inf && inf.code) || '', role: m.role, name: m.name || '', hname: (inf && inf.name) || ''}, !out.length));
  }
  return out;
}
async function googleLogin() {
  const old = await get('sess'); await set('sess', null);
  try { const s = await google(false); if (!s) throw Object.assign(new Error('google_setup'), {code: 'setup'}); return {sess: s, houses: await restore(s)}; }
  catch (e) { if (old) await set('sess', old); throw e; }
}
async function signIn() {
  let s = await get('sess'); if (s) return s;
  if (canGoogle()) {                               /* v77: accounts are Google accounts — quietly if it signed in before; */
    try { s = await google(true); } catch (e) { s = null; }   /* otherwise the welcome screen asks (never a surprise popup) */
    if (s) return s;
    const e = new Error('need_google'); e.code = 'need_google'; e.status = 401; throw e;
  }
  const r = await fetch(CFG().url + '/auth/v1/signup', {method: 'POST', headers: {apikey: CFG().key, 'Content-Type': 'application/json'}, body: '{}'});
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.msg || j.error_description || 'signup failed'); e.status = r.status; throw e; }
  s = pack(j); await set('sess', s); return s;
}
/* inside the real Android app the login lives in one place (Android), so the app, the widgets and the
   home-screen mic never refresh it at the same time and knock each other out */
let NA = undefined;
function nativeAuth() {
  if (NA !== undefined) return NA;
  NA = null;
  try { const C = G.Capacitor; if (C && C.isNativePlatform && C.isNativePlatform()) NA = (C.Plugins && C.Plugins.Aklatna) || (C.registerPlugin ? C.registerPlugin('Aklatna') : null); } catch (e) {}
  return NA;
}
const handOver = s => nativeAuth().setSession({url: CFG().url, key: CFG().key, fn: CFG().notifyFn || 'notify', at: s.at, rt: s.rt, exp: s.exp, uid: s.uid || ''});
async function token() {
  const N = nativeAuth();
  if (N) {
    try {
      const h = await N.hasSession();
      if (!h || !h.has) { let s0 = await get('sess'); if (!s0) s0 = await signIn(); await handOver(s0); }
      const t = await N.token();
      const s = {at: t.at, rt: t.rt, exp: t.exp, uid: t.uid || ((await get('sess')) || {}).uid};
      await set('sess', s); return s;
    } catch (e) {
      const code = String((e && (e.code || e.message)) || '');
      if (code === 'dead') { const s = await relogin(); await handOver(s); return s; }
      if (code === 'net') { const er = new Error('session refresh (network)'); er.status = 0; throw er; }
      if (code === 'need_google' || (e && e.code === 'need_google')) throw e;   /* v77: not signed in yet — the bridge is fine */
      NA = null;                                  /* an older app without the bridge: do it the web way */
    }
  }
  let s = await get('sess'); if (!s) s = await signIn();
  if (s.exp - Date.now() < 60000) {
    const r = await fetch(CFG().url + '/auth/v1/token?grant_type=refresh_token', {method: 'POST', headers: {apikey: CFG().key, 'Content-Type': 'application/json'}, body: JSON.stringify({refresh_token: s.rt})});
    if (r.ok) { const n = pack(await r.json()); n.uid = n.uid || s.uid; s = n; await set('sess', s); }
    else if (r.status >= 400 && r.status < 500) s = await relogin();
    else { const e = new Error('session refresh ' + r.status); e.status = r.status; throw e; }
  }
  return s;
}
/* the session died (token revoked or reused): make a new anonymous user and rejoin the same house with the saved code */
let relogging = null;
function relogin() {
  if (relogging) return relogging;
  relogging = (async () => {
    const was = await get('sess');
    await set('sess', null);
    if (was && was.google && canGoogle()) {        /* v77: a Google account is the same person again: no rejoin needed */
      try { const g = await google(true); if (g) return g; } catch (e) {}
    }
    const s = await signIn(), me = await get('me'), list = (await get('houses')) || (me ? [me] : []);
    if (s.google) return s;
    for (const h of list) {
      if (!h.code) continue;
      const r = await fetch(CFG().url + '/rest/v1/rpc/join_house', {method: 'POST', headers: {apikey: CFG().key, Authorization: 'Bearer ' + s.at, 'Content-Type': 'application/json'},
        body: JSON.stringify({p_code: h.code, p_role: h.role, p_name: h.name || null})});
      if (!r.ok) { const e = new Error('rejoin failed'); e.status = r.status; throw e; }
    }
    if (list.length) { await set('push', false); await set('rejoined', Date.now()); }
    return s;
  })().finally(() => { relogging = null; });
  return relogging;
}
async function req(method, path, body, prefer, again) {
  const s = await token();
  const h = {apikey: CFG().key, Authorization: 'Bearer ' + s.at, 'Content-Type': 'application/json'};
  if (prefer) h.Prefer = prefer;
  if (path.startsWith('/functions/v1/notify')) path = '/functions/v1/' + (CFG().notifyFn || 'notify');   /* the push function's name on Supabase */
  const r = await fetch(CFG().url + path, {method, headers: h, body: body == null ? undefined : JSON.stringify(body)});
  const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {}
  if (r.status === 401 && !again) {               /* expired or revoked token: refresh (or rejoin) once and retry */
    const cur = await get('sess'); if (cur && cur.at === s.at) { cur.exp = 0; await set('sess', cur); }
    return req(method, path, body, prefer, true);
  }
  if (!r.ok) { const e = new Error((j && (j.message || j.msg || j.error)) || ('http ' + r.status)); e.status = r.status; e.path = path; throw e; }
  return j;
}
const rpc = (name, args) => req('POST', '/rest/v1/rpc/' + name, args || {});
const fn = (name, body) => req('POST', '/functions/v1/' + name, body);

/* ---------- outbox ---------- */
let flushing = null;
function emit(n) { try { if (G.dispatchEvent && typeof CustomEvent !== 'undefined' && G.document) G.dispatchEvent(new CustomEvent('cloud', {detail: {pending: n}})); } catch (e) {} }
async function pending() { return ((await get('outbox')) || []).length; }
/* every read-modify-write of the outbox goes one at a time, so two quick writes (a pantry row + the shopping list) can't overwrite each other */
let qlock = Promise.resolve();
const locked = fn => { const r = qlock.then(fn); qlock = r.catch(() => {}); return r; };
const queue = op => locked(() => queue1(op));
async function queue1(op) {
  if (op.notify && !op.notify.house_id && op.body && op.body.house_id) op.notify = Object.assign({house_id: op.body.house_id}, op.notify);
  if (op.notify && !op.notify.house_id && op.body && op.body.p_house) op.notify = Object.assign({house_id: op.body.p_house}, op.notify);
  const list = (await get('outbox')) || [];
  if (op.key) { const i = list.findIndex(o => o.key === op.key); if (i >= 0) list.splice(i, 1); }   /* newer write of the same row wins */
  list.push(Object.assign({id: Date.now() + '-' + Math.random().toString(36).slice(2, 7)}, op));
  await set('outbox', list); emit(list.length);
  try { if (G.navigator && navigator.serviceWorker && navigator.serviceWorker.ready) navigator.serviceWorker.ready.then(r => r.sync && r.sync.register('aklatna-outbox')).catch(() => {}); } catch (e) {}
  flush();
}
function flush() {
  if (!ready()) return Promise.resolve(0);
  if (flushing) return flushing;
  flushing = (async () => {
    for (;;) {
      const me = await get('me'), hs = await get('houses'); if (!me && !(hs && hs.length)) break;
      const list = (await get('outbox')) || []; if (!list.length) break;
      const op = list[0];
      try {
        const res = await req(op.method, op.path, op.body, op.prefer);
        if (op.path === '/functions/v1/notify') await set('lastNotify', {at: Date.now(), ok: true, res});
        if (op.notify) {
          try { const n = await fn('notify', op.notify); await set('lastNotify', {at: Date.now(), ok: true, res: n}); }
          catch (e) { await set('lastNotify', {at: Date.now(), ok: false, status: e.status || 0, msg: e.message}); }
        }
        await set('lastOk', Date.now());
      } catch (e) {
        await set('lastErr', {at: Date.now(), status: e.status || 0, msg: String(e.message || e), path: op.path});
        if (op.path === '/functions/v1/notify') await set('lastNotify', {at: Date.now(), ok: false, status: e.status || 0, msg: e.message});
        if (!e.status) break;                 /* offline: try later */
        if (e.status === 401) break;          /* session problem: try later */
      }                                       /* other 4xx/5xx: drop the op so the queue never jams */
      const now = await locked(async () => { const l = ((await get('outbox')) || []).filter(o => o.id !== op.id); await set('outbox', l); return l; });
      emit(now.length);
    }
    const n = await pending(); emit(n); return n;
  })().finally(() => { flushing = null; });
  return flushing;
}

/* ---------- houses: one phone can be in several (my house as سي السيد, my parents' house as ابن) ---------- */
async function houses() {
  let list = await get('houses');
  if (!list) { const me = await get('me'); list = me ? [me] : []; await set('houses', list); }
  return list;
}
async function remember(me, activate) {
  const list = (await houses()).filter(h => h.house_id !== me.house_id); list.push(me); await set('houses', list);
  if (activate || !(await get('me'))) await set('me', me);
  return me;
}
async function setActive(id) { const h = (await houses()).find(x => x.house_id === id); if (h) await set('me', h); return h; }
async function createHouse(role, name, houseName, activate) {
  await signIn();
  const j = await rpc('create_house', {p_role: role, p_name: name || null, p_house_name: houseName || null});
  return remember({house_id: j.house_id, code: j.code, role, name: name || '', hname: j.name || houseName || ''}, activate);
}
async function joinHouse(code, role, name, activate) {
  await signIn();
  const j = await rpc('join_house', {p_code: String(code).trim(), p_role: role, p_name: name || null});
  const r = await remember({house_id: j.house_id, code: j.code, role, name: name || '', hname: j.name || ''}, activate);
  return j.back ? Object.assign({}, r, {back: true}) : r;
}
async function leaveHouse(id) {
  const me = await get('me'); id = id || (me && me.house_id);
  try { if (me && me.house_id === id) liveStop(); } catch (e) {}
  try { await rpc('leave_house', {p_house: id}); } catch (e) {}
  const list = (await houses()).filter(h => h.house_id !== id); await set('houses', list);
  if (!me || me.house_id === id) await set('me', list[0] || null);
  if (!list.length) { await set('outbox', []); emit(0); }
  return list;
}
const info = id => rpc('house_info', id ? {p_house: id} : {});
const setName = (id, name) => rpc('set_house_name', {p_house: id, p_name: name});
const link = (id, code) => rpc('link_houses', {p_house: id, p_code: String(code).trim()});
const unlink = (id, other) => rpc('unlink_houses', {p_house: id, p_other: other});

async function pull(fromDay) {
  const me = await get('me'); if (!me) return null;
  await flush();
  const list = await houses(), h = me.house_id;
  const shopIds = [...new Set([h].concat(list.filter(x => x.role === 'husband' || x.role === 'son').map(x => x.house_id)))];
  let extraOk = true;
  const soft = p => p.catch(() => { extraOk = false; return []; });      /* v22 tables: a database that wasn't upgraded yet just returns nothing */
  const [meals, shop, messages, ratings, invites, pantry, wheels, wpicks] = await Promise.all([
    req('GET', '/rest/v1/meals?select=*&house_id=eq.' + h + '&day=gte.' + fromDay + '&order=day.asc'),
    req('GET', '/rest/v1/shop?select=*&house_id=in.(' + shopIds.join(',') + ')'),
    req('GET', '/rest/v1/messages?select=*&house_id=eq.' + h + '&order=created_at.desc&limit=40'),
    req('GET', '/rest/v1/ratings?select=*&house_id=eq.' + h),
    req('GET', '/rest/v1/invites?select=*&day=gte.' + fromDay + '&order=day.asc').catch(() => []),
    soft(req('GET', '/rest/v1/pantry?select=*&house_id=eq.' + h)),
    soft(req('GET', '/rest/v1/wheels?select=*&house_id=eq.' + h + '&day=gte.' + fromDay)),
    soft(req('GET', '/rest/v1/wheel_picks?select=*&house_id=eq.' + h + '&day=gte.' + fromDay))
  ]);
  /* ✓✓ (v47): who of the house got the order on their phone, and who opened it */
  const seen = await req('GET', '/rest/v1/shop_seen?select=*&house_id=eq.' + h).catch(() => null);
  const myUid = await uid().catch(() => '');
  /* 📒 دفتر البيت (v41): only the couple can read it; a database without the table, or a son's phone, just gets null */
  const [wtx, wset] = await Promise.all([
    req('GET', '/rest/v1/wallet_tx?select=*&house_id=eq.' + h + '&order=day.desc&limit=3000').catch(() => null),
    req('GET', '/rest/v1/wallet_set?select=*&house_id=eq.' + h).catch(() => null)
  ]);
  if (seen && !(await get('seenOk'))) { await set('seenOk', true); if (ws) { liveStop(); live(); } }
  if (wtx && !(await get('walletOk'))) { await set('walletOk', true); if (ws) { liveStop(); live(); } }
  if (extraOk && !(await get('extraOk'))) { await set('extraOk', true); if (ws) { liveStop(); live(); } }
  const shops = shop || [];
  return {hid: h, seen, uid: myUid, meals: meals || [], shop: shops.find(x => x.house_id === h) || null, shops, messages: messages || [], ratings: ratings || [], invites: invites || [],
    pantry: pantry || [], wheels: wheels || [], wpicks: wpicks || [], extra: extraOk,
    wallet: wtx ? {tx: wtx, set: (wset && wset[0]) || null} : null};
}

/* ---------- push ---------- */
function b64u(s) { const p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, c => c.charCodeAt(0)); }
async function enablePush(silent) {
  if (!('serviceWorker' in navigator) || !('PushManager' in G) || !('Notification' in G)) throw new Error('unsupported');
  if (silent && Notification.permission !== 'granted') return false;
  const perm = silent ? 'granted' : await Notification.requestPermission();
  if (perm !== 'granted') throw new Error('denied');
  const reg = await Promise.race([navigator.serviceWorker.ready, new Promise((_, rej) => setTimeout(() => rej(new Error('no service worker')), 6000))]);
  let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: b64u(CFG().vapid)});
  const s = await token();
  for (const h of await houses())
    await queue({key: 'push:' + h.house_id, method: 'POST', path: '/rest/v1/push_subs?on_conflict=endpoint,house_id', prefer: 'resolution=merge-duplicates,return=minimal',
      body: {endpoint: sub.endpoint, house_id: h.house_id, user_id: s.uid, role: h.role, sub: sub.toJSON()}});
  await set('push', true); await set('pushEndpoint', sub.endpoint);
  return true;
}

/* the real Android app gets its notifications through Google (Firebase): save its address for each of my houses */
async function enablePushNative(fcmToken) {
  if (!fcmToken) throw new Error('no token');
  const s = await token(), ep = 'fcm:' + fcmToken;
  for (const h of await houses())
    await queue({key: 'push:' + h.house_id, method: 'POST', path: '/rest/v1/push_subs?on_conflict=endpoint,house_id', prefer: 'resolution=merge-duplicates,return=minimal',
      body: {endpoint: ep, house_id: h.house_id, user_id: s.uid, role: h.role, sub: {fcm: fcmToken, platform: 'android'}}});
  await set('push', true); await set('pushEndpoint', ep);
  return true;
}
async function nativePushSaved() {
  const ep = await get('pushEndpoint'); if (!ep || !/^fcm:/.test(ep)) return false;
  try { const rows = await req('GET', '/rest/v1/push_subs?select=endpoint&endpoint=eq.' + encodeURIComponent(ep)); return !!(rows && rows.length); } catch (e) { return false; }
}

/* ---------- live updates (Supabase Realtime over a websocket) ---------- */
let ws = null, wsTimer = null, hb = null, liveState = 'off', liveCb = null, wsTries = 0;
function live(onChange) {
  liveCb = onChange || liveCb;
  if (typeof WebSocket === 'undefined' || !ready()) return;
  if (ws && ws.readyState <= 1) return;
  clearTimeout(wsTimer);
  (async () => {
    const me = await get('me'); if (!me) { liveState = 'off'; return; }
    let s; try { s = await token(); } catch (e) { liveState = 'error'; return retry(); }
    const url = CFG().url.replace(/^http/, 'ws') + '/realtime/v1/websocket?apikey=' + encodeURIComponent(CFG().key) + '&vsn=1.0.0';
    try { ws = new WebSocket(url); } catch (e) { liveState = 'error'; return retry(); }
    liveState = 'connecting';
    const topic = 'realtime:aklatna-' + me.house_id, list = await houses(), extra = !!(await get('extraOk')), wal = !!(await get('walletOk')), seenOk = !!(await get('seenOk'));
    const shopIds = [...new Set([me.house_id].concat(list.filter(x => x.role === 'husband' || x.role === 'son').map(x => x.house_id)))];
    ws.onopen = () => {
      const tables = ['meals', 'messages', 'ratings'].map(table => ({event: '*', schema: 'public', table, filter: 'house_id=eq.' + me.house_id}));
      tables.push({event: '*', schema: 'public', table: 'shop', filter: shopIds.length > 1 ? 'house_id=in.(' + shopIds.join(',') + ')' : 'house_id=eq.' + me.house_id});
      tables.push({event: '*', schema: 'public', table: 'invites'});
      if (seenOk) tables.push({event: '*', schema: 'public', table: 'shop_seen', filter: 'house_id=eq.' + me.house_id});
      if (wal) ['wallet_tx', 'wallet_set'].forEach(table => tables.push({event: '*', schema: 'public', table, filter: 'house_id=eq.' + me.house_id}));
      if (extra) ['pantry', 'wheels', 'wheel_picks'].forEach(table => tables.push({event: '*', schema: 'public', table, filter: 'house_id=eq.' + me.house_id}));
      ws.send(JSON.stringify({topic, event: 'phx_join', ref: '1', payload: {config: {broadcast: {self: false}, presence: {key: ''}, postgres_changes: tables}, access_token: s.at}}));
      clearInterval(hb); hb = setInterval(() => { try { ws.send(JSON.stringify({topic: 'phoenix', event: 'heartbeat', payload: {}, ref: 'hb'})); } catch (e) {} }, 25000);
    };
    ws.onmessage = ev => {
      let m; try { m = JSON.parse(ev.data); } catch (e) { return; }
      if (m.event === 'phx_reply' && m.ref === '1') { liveState = m.payload && m.payload.status === 'ok' ? 'on' : 'error'; if (liveState === 'on') wsTries = 0; else G.AKLATNA_LIVE_ERR = JSON.stringify(m.payload && m.payload.response || '').slice(0, 200); }
      if (m.event === 'system' && m.payload && m.payload.status === 'error') { liveState = 'error'; G.AKLATNA_LIVE_ERR = String(m.payload.message || '').slice(0, 200); }
      if (m.event === 'postgres_changes' && liveCb) liveCb(m.payload);
    };
    ws.onclose = () => { clearInterval(hb); if (liveState !== 'error') liveState = 'off'; ws = null; retry(); };
    ws.onerror = () => {};
  })();
  function retry() { clearTimeout(wsTimer); wsTimer = setTimeout(() => live(), Math.min(60000, 3000 * Math.pow(2, wsTries++))); }
}
function liveStop() { clearTimeout(wsTimer); try { if (ws) { ws.onclose = null; ws.close(); } } catch (e) {} ws = null; liveState = 'off'; }

/* ---------- self check for the house screen ---------- */
async function check() {
  const out = {};
  out.cfg = ready();
  try { const s = await token(); out.session = !!s.at; } catch (e) { out.session = false; out.sessionErr = (e.status || '') + ' ' + e.message; }
  const me0 = await get('me');
  try { out.info = await info(me0 && me0.house_id); } catch (e) { out.infoErr = (e.status || '') + ' ' + e.message; }
  out.pending = await pending(); out.lastErr = await get('lastErr'); out.lastOk = await get('lastOk'); out.lastNotify = await get('lastNotify');
  out.perm = ('Notification' in G) ? Notification.permission : 'unsupported';
  try {
    const reg = await Promise.race([navigator.serviceWorker.getRegistration(), new Promise(r => setTimeout(() => r(null), 3000))]);
    out.sw = !!(reg && reg.active); const sub = reg && reg.pushManager ? await reg.pushManager.getSubscription() : null; out.sub = !!sub;
    if (sub) { const rows = await req('GET', '/rest/v1/push_subs?select=endpoint&endpoint=eq.' + encodeURIComponent(sub.endpoint)); out.subSaved = !!(rows && rows.length); }
  } catch (e) { out.subErr = e.message; }
  out.live = liveState; out.liveErr = G.AKLATNA_LIVE_ERR || '';
  return out;
}
async function testPush(house_id) {
  try { const r = await fn('notify', {house_id, title: '🔔 تجربة من زيتونة', body: 'إذا وصلك هاد، الإشعارات شغّالة 👌', url: '#house', tag: 'test'}); await set('lastNotify', {at: Date.now(), ok: true, res: r}); return {ok: true, sent: (r && r.sent) || 0, targets: r && r.targets, failed: (r && r.failed) || []}; }
  catch (e) { await set('lastNotify', {at: Date.now(), ok: false, status: e.status || 0, msg: e.message}); return {ok: false, status: e.status || 0, msg: e.message}; }
}

const uid = async () => (await token()).uid;
G.Cloud = {authHeaders: async () => { const x = await token(); return {apikey: CFG().key, Authorization: 'Bearer ' + x.at}; }, url: () => CFG().url, googleLogin, canGoogle, account: async () => { const x = await get('sess'); return x && x.google ? {email: x.email || '', name: x.gname || ''} : null; }, uid, req, ready, get, set, queue, flush, pending, createHouse, joinHouse, leaveHouse, info, pull, enablePush, me: () => get('me'), live, liveStop, liveState: () => liveState, check, testPush, enablePushNative, nativePushSaved, houses, setActive, setName, link, unlink, rpc};
})(self);
