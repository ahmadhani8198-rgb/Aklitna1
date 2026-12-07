/* أكلتنا v31 — inside the real Android app: notifications from the house arrive through Google (Firebase) */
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
  try { await P.createChannel({id: 'aklatna_news', name: 'أخبار البيت', description: 'طلبيات، شو انطبخ، عزايم', importance: 5, visibility: 1, vibration: true, lights: true, lightColor: '#4C8A2B'}); } catch (e) {}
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
