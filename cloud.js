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
async function signIn() {
  let s = await get('sess'); if (s) return s;
  const r = await fetch(CFG().url + '/auth/v1/signup', {method: 'POST', headers: {apikey: CFG().key, 'Content-Type': 'application/json'}, body: '{}'});
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const e = new Error(j.msg || j.error_description || 'signup failed'); e.status = r.status; throw e; }
  s = pack(j); await set('sess', s); return s;
}
async function token() {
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
    await set('sess', null);
    const s = await signIn(), me = await get('me');
    if (me && me.code) {
      const r = await fetch(CFG().url + '/rest/v1/rpc/join_house', {method: 'POST', headers: {apikey: CFG().key, Authorization: 'Bearer ' + s.at, 'Content-Type': 'application/json'},
        body: JSON.stringify({p_code: me.code, p_role: me.role, p_name: me.name || null})});
      if (!r.ok) { const e = new Error('rejoin failed'); e.status = r.status; throw e; }
      await set('push', false); await set('rejoined', Date.now());
    }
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
async function queue(op) {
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
      const me = await get('me'); if (!me) break;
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
      const now = ((await get('outbox')) || []).filter(o => o.id !== op.id);
      await set('outbox', now); emit(now.length);
    }
    const n = await pending(); emit(n); return n;
  })().finally(() => { flushing = null; });
  return flushing;
}

/* ---------- house ---------- */
async function createHouse(role, name) {
  await signIn();
  const j = await rpc('create_house', {p_role: role, p_name: name || null});
  const me = {house_id: j.house_id, code: j.code, role, name: name || ''}; await set('me', me); return me;
}
async function joinHouse(code, role, name) {
  await signIn();
  const j = await rpc('join_house', {p_code: String(code).trim(), p_role: role, p_name: name || null});
  const me = {house_id: j.house_id, code: j.code, role, name: name || ''}; await set('me', me); return me;
}
async function leaveHouse() { try { liveStop(); } catch (e) {} try { await rpc('leave_house'); } catch (e) {} await set('me', null); await set('outbox', []); emit(0); }
const info = () => rpc('house_info');

async function pull(fromDay) {
  const me = await get('me'); if (!me) return null;
  await flush();
  const [meals, shop, messages, ratings] = await Promise.all([
    req('GET', '/rest/v1/meals?select=*&day=gte.' + fromDay + '&order=day.asc'),
    req('GET', '/rest/v1/shop?select=*'),
    req('GET', '/rest/v1/messages?select=*&order=created_at.desc&limit=40'),
    req('GET', '/rest/v1/ratings?select=*')
  ]);
  return {meals: meals || [], shop: (shop || [])[0] || null, messages: messages || [], ratings: ratings || []};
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
  const me = await get('me'), s = await token();
  await queue({key: 'push', method: 'POST', path: '/rest/v1/push_subs?on_conflict=endpoint', prefer: 'resolution=merge-duplicates,return=minimal',
    body: {endpoint: sub.endpoint, house_id: me.house_id, user_id: s.uid, role: me.role, sub: sub.toJSON()}});
  await set('push', true); await set('pushEndpoint', sub.endpoint);
  return true;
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
    const topic = 'realtime:aklatna-' + me.house_id;
    ws.onopen = () => {
      const tables = ['meals', 'shop', 'messages', 'ratings'].map(table => ({event: '*', schema: 'public', table, filter: 'house_id=eq.' + me.house_id}));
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
function liveStop() { clearTimeout(wsTimer); try { ws && ws.close(); } catch (e) {} ws = null; liveState = 'off'; }

/* ---------- self check for the house screen ---------- */
async function check() {
  const out = {};
  out.cfg = ready();
  try { const s = await token(); out.session = !!s.at; } catch (e) { out.session = false; out.sessionErr = (e.status || '') + ' ' + e.message; }
  try { out.info = await info(); } catch (e) { out.infoErr = (e.status || '') + ' ' + e.message; }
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
async function testPush() {
  try { const r = await fn('notify', {title: '🔔 تجربة من أكلتنا', body: 'إذا وصلك هاد، الإشعارات شغّالة 👌', url: '#house', tag: 'test'}); await set('lastNotify', {at: Date.now(), ok: true, res: r}); return {ok: true, sent: (r && r.sent) || 0, targets: r && r.targets, failed: (r && r.failed) || []}; }
  catch (e) { await set('lastNotify', {at: Date.now(), ok: false, status: e.status || 0, msg: e.message}); return {ok: false, status: e.status || 0, msg: e.message}; }
}

G.Cloud = {ready, get, set, queue, flush, pending, createHouse, joinHouse, leaveHouse, info, pull, enablePush, me: () => get('me'), live, liveStop, liveState: () => liveState, check, testPush};
})(self);
