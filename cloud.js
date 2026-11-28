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
    else { const e = new Error('session expired'); e.status = r.status; throw e; }
  }
  return s;
}
async function req(method, path, body, prefer) {
  const s = await token();
  const h = {apikey: CFG().key, Authorization: 'Bearer ' + s.at, 'Content-Type': 'application/json'};
  if (prefer) h.Prefer = prefer;
  const r = await fetch(CFG().url + path, {method, headers: h, body: body == null ? undefined : JSON.stringify(body)});
  const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch (e) {}
  if (!r.ok) { const e = new Error((j && (j.message || j.msg || j.error)) || ('http ' + r.status)); e.status = r.status; throw e; }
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
        await req(op.method, op.path, op.body, op.prefer);
        if (op.notify) { try { await fn('notify', op.notify); } catch (e) {} }
      } catch (e) {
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
async function leaveHouse() { try { await rpc('leave_house'); } catch (e) {} await set('me', null); await set('outbox', []); emit(0); }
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
async function enablePush() {
  if (!('serviceWorker' in navigator) || !('PushManager' in G) || !('Notification' in G)) throw new Error('unsupported');
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') throw new Error('denied');
  const reg = await Promise.race([navigator.serviceWorker.ready, new Promise((_, rej) => setTimeout(() => rej(new Error('no service worker')), 6000))]);
  let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({userVisibleOnly: true, applicationServerKey: b64u(CFG().vapid)});
  const me = await get('me'), s = await token();
  await queue({key: 'push', method: 'POST', path: '/rest/v1/push_subs?on_conflict=endpoint', prefer: 'resolution=merge-duplicates,return=minimal',
    body: {endpoint: sub.endpoint, house_id: me.house_id, user_id: s.uid, role: me.role, sub: sub.toJSON()}});
  await set('push', true);
  return true;
}

G.Cloud = {ready, get, set, queue, flush, pending, createHouse, joinHouse, leaveHouse, info, pull, enablePush, me: () => get('me')};
})(self);
