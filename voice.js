/* أكلتنا v32 — مساعد صوتي ذكي: بتحكي بأي شكل، Gemini بيفهم، التطبيق بينفّذ فوراً، صوت «تِنّ» وبينقلك عالشاشة اللي تغيّرت */
(function () {
'use strict';
const A = window.App, el = A.el, S = () => A.S;
const T = () => window.Together, E = () => window.Extras, X = () => (window.Together && Together.X) || {};
/* inside the real Android app (Capacitor) we use the phone's own microphone + a truly pinned notification */
const CAP = window.Capacitor, NATIVE = !!(CAP && CAP.isNativePlatform && CAP.isNativePlatform());
const NPC = {};
const NP = n => { if (!NATIVE) return null; if (NPC[n]) return NPC[n]; try { NPC[n] = (CAP.Plugins && CAP.Plugins[n]) || (CAP.registerPlugin ? CAP.registerPlugin(n) : null); } catch (e) { NPC[n] = null; } return NPC[n]; };
const CAN_HEAR = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.WebSocket && (window.AudioContext || window.webkitAudioContext));
const COOKS = ['wife', 'daughter'];
const isCook = () => !A.eater();

/* ---------- Arabic text helpers ---------- */
const norm = s => (' ' + String(s || '') + ' ').replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
  .replace(/[.,،؛;:!?؟"'()\-]/g, ' ').replace(/\s+/g, ' ');
const nowType = () => (window.Home && Home.nowType) ? Home.nowType() : (new Date().getHours() < 15 ? 'lunch' : 'dinner');
const TN = k => A.TYPES[k].n;
const day = () => A.keyOf(A.mealDate());
const entry = k => (S().plan[day()] || {})[k];

const pantryNames = () => (E() && E().items ? E().items().map(x => x.n) : []);
const foodNames = () => S().foods.map(f => f.name);
const emo = n => (E() && E().itemEmo ? E().itemEmo(n) : '🛒');
const listTxt = a => a.length <= 1 ? a.join('') : a.slice(0, -1).join('، ') + ' و' + a[a.length - 1];

/* ---------- UI ---------- */
const st = document.createElement('style');
st.textContent = `
#voiceUI{position:fixed;inset:0;z-index:90;display:flex;flex-direction:column;background:linear-gradient(180deg,#FFF8F0 0%,#FDEFE2 55%,#FBE6D6 100%);padding:calc(10px + env(safe-area-inset-top,0px)) max(16px,env(safe-area-inset-right,0px)) calc(14px + env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px));direction:rtl}
#voiceUI[hidden]{display:none!important}
#voiceUI.vmini{inset:auto 12px auto 12px;top:calc(10px + env(safe-area-inset-top,0px));max-height:46vh;padding:12px 14px;border-radius:22px;background:#fff;border:2.5px solid #2E4A1F;box-shadow:0 4px 0 #2E4A1F}
#voiceUI.vmini .vtop,#voiceUI.vmini .vsug,#voiceUI.vmini .vbot,#voiceUI.vmini .vb.me{display:none!important}
#voiceUI.vmini .vlog{padding:0;gap:6px}
#voiceUI.vmini .vlog:empty:before{content:"⏳ عم نفّذ…";font-weight:800;color:#7A857B;text-align:center}
#voiceUI .vtop{display:flex;align-items:center;gap:10px}
#voiceUI .vtop h2{flex:1;margin:0;font-size:20px;font-weight:900;display:flex;align-items:center;gap:8px}
#voiceUI .vtop h2 small{font-size:12px;font-weight:700;color:var(--soft);background:#fff;border-radius:10px;padding:2px 9px}
#voiceUI .vib{width:42px;height:42px;border-radius:50%;border:0;background:#fff;box-shadow:var(--sh,0 6px 18px rgba(200,120,60,.13));font-size:19px;display:grid;place-items:center;color:var(--ink)}
#voiceUI .vlog{flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:10px;padding:14px 2px 8px;scrollbar-width:none}
#voiceUI .vhello{text-align:center;margin:auto 0;color:var(--soft);font-weight:700}
#voiceUI .vhello b{display:block;font-size:24px;color:var(--ink);font-weight:900;margin-bottom:4px}
#voiceUI .vb{max-width:86%;padding:10px 14px;border-radius:20px;font-size:15.5px;font-weight:600;line-height:1.6;animation:vin .25s ease-out}
#voiceUI .vb.me{align-self:flex-start;background:#fff;border-bottom-right-radius:6px;box-shadow:0 3px 10px rgba(200,120,60,.1)}
#voiceUI .vb.ai{align-self:flex-end;background:var(--g,#4C8A2B);color:#fff;border-bottom-left-radius:6px}
#voiceUI .vb.ai.think{background:#fff;color:var(--soft);letter-spacing:3px}
#voiceUI .vhouses{justify-content:center}
#voiceUI .vhouses .vgo{font-size:16px;padding:10px 18px}
#voiceUI .vb.ai.err{background:#fff;color:var(--ink);border:2px dashed #F3C99A}
#voiceUI .vcard{align-self:stretch;background:#fff;border-radius:20px;box-shadow:0 6px 18px rgba(200,120,60,.13);padding:10px 12px;display:flex;flex-wrap:wrap;gap:8px;align-items:center;animation:vin .3s ease-out}
#voiceUI .vcard .vi{display:flex;align-items:center;gap:6px;background:#FBF4EA;border-radius:14px;padding:6px 10px;font-weight:800;font-size:14px}
#voiceUI .vcard .vi span{font-size:22px}
#voiceUI .vcard img{width:64px;height:64px;border-radius:16px;object-fit:cover;background:#FFF6EA}
#voiceUI .vcard .vgo{margin-inline-start:auto;border:0;border-radius:16px;background:var(--g,#4C8A2B);color:#fff;font-weight:800;padding:8px 14px}
#voiceUI .vsug{display:flex;gap:7px;overflow-x:auto;scrollbar-width:none;padding:4px 0 10px}
#voiceUI .vsug button{flex:none;border:0;border-radius:18px;background:#fff;box-shadow:0 3px 10px rgba(200,120,60,.1);padding:8px 13px;font:700 13.5px var(--ui,inherit);color:var(--ink)}
#voiceUI .vbot{display:flex;flex-direction:column;align-items:center;gap:8px}
#voiceUI .vstat{min-height:26px;font-weight:800;color:var(--soft);font-size:15px;text-align:center}
#voiceUI .vstat.live{color:var(--ink)}
#voiceUI .vorbw{position:relative;width:128px;height:128px;display:grid;place-items:center}
#voiceUI .vorbw i{position:absolute;inset:0;border-radius:50%;background:rgba(76,138,43,.18);transform:scale(.7);opacity:0}
#voiceUI.on .vorbw i{animation:vring 1.6s ease-out infinite}#voiceUI.on .vorbw i:nth-child(2){animation-delay:.55s}#voiceUI.on .vorbw i:nth-child(3){animation-delay:1.1s}
#voiceUI .vorb{position:relative;width:96px;height:96px;border-radius:50%;border:0;background:linear-gradient(180deg,#5A9A36,#3E7522);box-shadow:0 7px 0 #2F5E18,0 12px 24px rgba(62,117,34,.35);color:#fff;display:grid;place-items:center}
#voiceUI .vorb svg{width:44px;height:44px}
#voiceUI.on .vorb{background:linear-gradient(180deg,#EE6458,#D2392E);box-shadow:0 7px 0 #A6271E,0 12px 24px rgba(210,57,46,.35);transform:scale(calc(1 + var(--lv,0) * .12))}
#voiceUI.busy .vorb{opacity:.7}
#voiceUI .vtype{display:flex;gap:8px;width:100%}
#voiceUI .vtype[hidden]{display:none}
#voiceUI .vtop h2 small:empty{display:none}
#voiceUI .vtype input{flex:1;font:inherit;border:0;border-radius:18px;padding:11px 14px;background:#fff;box-shadow:0 3px 10px rgba(200,120,60,.1)}
#voiceUI .vtype button{border:0;border-radius:18px;background:var(--ink);color:#fff;font-weight:800;padding:0 16px}
#voiceUI .vtype.vask input{box-shadow:0 0 0 3px #C2632A,0 3px 10px rgba(200,120,60,.2);animation:vask 1.4s ease}
@keyframes vask{0%,100%{transform:none}20%{transform:translateX(-4px)}40%{transform:translateX(4px)}60%{transform:translateX(-2px)}}
#voiceUI .vkb{border:0;background:none;color:var(--soft);font-weight:700;font-size:13px}
#vFab{position:fixed;z-index:40;left:max(16px,env(safe-area-inset-left,0px));bottom:calc(104px + env(safe-area-inset-bottom,0px));width:58px;height:58px;border-radius:50%;border:0;background:linear-gradient(180deg,#5A9A36,#3E7522);color:#fff;box-shadow:0 5px 0 #2F5E18,0 10px 20px rgba(62,117,34,.35);display:grid;place-items:center}
#vFab svg{width:28px;height:28px}
body.sheet-open #vFab,body:has(dialog[open]) #vFab,body:has(.fsheet:not([hidden])) #vFab{display:none}
@keyframes vring{0%{transform:scale(.7);opacity:.9}100%{transform:scale(1.35);opacity:0}}
@keyframes vin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
`;
document.head.append(st);
const micSvg = () => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '2'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); s.innerHTML = '<path d="M9 2m0 3a3 3 0 0 1 3 -3h0a3 3 0 0 1 3 3v5a3 3 0 0 1 -3 3h0a3 3 0 0 1 -3 -3z"/><path d="M5 10a7 7 0 0 0 14 0"/><path d="M8 21l8 0"/><path d="M12 17l0 4"/>'; return s; };

let UI = null, rec = null, listening = false;
function build() {
  if (UI) return UI;
  const w = el('div'); w.id = 'voiceUI'; w.hidden = true; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', 'مساعد زيتونة');
  const top = el('div', 'vtop'), h = el('h2', null, 'المساعد'), hs = el('small'); h.append(hs);
  const tts = el('button', 'vib'); tts.type = 'button'; tts.setAttribute('aria-label', 'صوت الرد');
  const ttsOn = () => { try { return localStorage.getItem('aklatna-tts') !== 'off'; } catch (e) { return true; } };
  tts.textContent = ttsOn() ? '🔊' : '🔇';
  tts.onclick = () => { try { localStorage.setItem('aklatna-tts', ttsOn() ? 'off' : 'on'); } catch (e) {} tts.textContent = ttsOn() ? '🔊' : '🔇'; if (!ttsOn()) try { speechSynthesis.cancel(); } catch (e) {} };
  const x = el('button', 'vib', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'سكّر'); x.onclick = () => close();
  top.append(h, x);
  const log = el('div', 'vlog'); log.setAttribute('aria-live', 'polite');
  const sug = el('div', 'vsug');
  const bot = el('div', 'vbot'), stat = el('div', 'vstat', ''), ow = el('div', 'vorbw');
  const orb = el('button', 'vorb'); orb.type = 'button'; orb.setAttribute('aria-label', 'احكي'); orb.append(micSvg()); if (window.Simple && Simple.olv) { orb.replaceChildren(Simple.olv()); orb.classList.add('volv'); }
  orb.onclick = () => { const t = Date.now(); if (t - lastTap < 600) return; lastTap = t; if (Ls && !Ls.over) finish(); else listen(); };
  ow.append(el('i'), el('i'), el('i'), orb);
  const kb = el('button', 'vkb', '⌨️ اكتب بدل ما تحكي'); kb.type = 'button';
  const tp = el('form', 'vtype'); tp.hidden = true;
  const inp = el('input'); inp.type = 'text'; inp.placeholder = 'مثلاً: خلص الكمون والرز'; inp.autocomplete = 'off'; inp.id = 'vText';
  const send = el('button', null, 'نفّذ'); send.type = 'submit'; tp.append(inp, send);
  tp.onsubmit = e => { e.preventDefault(); const v = inp.value.trim(); if (!v) return; inp.value = ''; handle(v); };
  kb.onclick = () => { tp.hidden = !tp.hidden; if (!tp.hidden) inp.focus(); };
  /* «✋ خلصت»: in a noisy place, tells Gemini you're done so it answers now; the mic opens again by itself after its reply */
  const dn = el('button', 'vdone', '✋ خلصت'); dn.type = 'button'; dn.hidden = true; dn.onclick = () => { if (Ls && !Ls.over && Ls.kind === 'l') doneTalking(Ls); };
  bot.append(stat, ow, dn, kb, tp);
  w.append(top, log, sug, bot); document.body.append(w);
  UI = {w, log, sug, stat, hs, orb, tts: ttsOn, tp, inp, kb, dn};
  return UI;
}
function hello() {
  const u = build(); u.log.replaceChildren();
  const nm = (X().myName && X().myName()) || '';
  const h = el('div', 'vhello'); h.append(el('b', null, 'أهلين' + (nm ? ' يا ' + nm : '') + ' 👋'), document.createTextNode('شو بدك أعملك؟ احكي طبيعي زي ما بتحكي مع حدا.'));
  u.log.append(h); suggestions();
}
function suggestions() {
  const u = build(); u.sug.replaceChildren();
  const list = isCook()
    ? ['شو الغدا اليوم؟', 'اختاري عشا عشوائي', 'خلص الكمون والرز', 'زيدي بندورة وخبز عالطلبية', 'المطبخ مسكّر اليوم راحة', 'شو ناقص بالمطبخ؟', 'افتحي عجلة العشا']
    : ['شو في أكل اليوم؟', 'اكشف الغدا', 'شو بالطلبية؟', 'جبت الخبز والبندورة', 'جبت كل إشي', 'افتح بيت الأهل'];
  list.forEach(t => { const b = el('button', null, t); b.type = 'button'; b.onclick = () => handle(t); u.sug.append(b); });
}
function bubble(text, who, cls) { const u = build(); const hi = u.log.querySelector('.vhello'); if (hi) hi.remove(); const b = el('div', 'vb ' + who + (cls ? ' ' + cls : ''), text); u.log.append(b); u.log.scrollTop = 1e6; return b; }
function card(items, go, goLabel) {
  const u = build(), c = el('div', 'vcard');
  items.forEach(x => { if (x.img) { const i = el('img'); i.src = x.img; i.alt = ''; c.append(i); } else { const v = el('div', 'vi'); v.append(el('span', null, x.e || '•'), document.createTextNode(x.t)); c.append(v); } });
  if (go) { const b = el('button', 'vgo', goLabel || 'افتح ←'); b.type = 'button'; b.onclick = () => { close(); go(); }; c.append(b); }
  u.log.append(c); u.log.scrollTop = 1e6; return c;
}
function say(text, opts) {
  opts = opts || {};
  if (CONVO && !opts.err) return;                         /* in a voice conversation Gemini says it itself */
  if (opts.err) mini(false);
  bubble(text, 'ai', opts.err ? 'err' : '');
  chime(!opts.err);
}
/* no talking: a short sound + a small buzz tell you it understood (or not) */
let actx = null;
/* soft wooden notes instead of beeps: a light high "tik" when the mic opens, a "dum" when it's done (a lower one when it didn't work) */
function chime(ok) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const open = ok === 'open', f = open ? 1175 : ok ? 784 : 523, t0 = actx.currentTime + .01, out = actx.createGain();
    out.gain.value = open ? .07 : .12; out.connect(actx.destination);
    [[f, 1, 18], [f * 2.76, .3, 40]].forEach(([fr, amp, dec]) => {       /* a marimba-like note: the tone + a short woody overtone */
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = 'sine'; o.frequency.value = fr;
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(amp, t0 + .006); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 4.5 / dec);
      o.connect(g).connect(out); o.start(t0); o.stop(t0 + .3);
    });
  } catch (e) {}
}
function status(t, live) { const u = build(); u.stat.textContent = t; u.stat.classList.toggle('live', !!live); }
let goT = null;
let laterTap = null;
function dropTap() { if (laterTap) { document.removeEventListener('pointerdown', laterTap, true); laterTap = null; } }
/* after you finish talking the big panel shrinks to a small card on top (or nothing, if "كرت النتيجة" is off) */
const vcardOn = () => { try { return localStorage.getItem('aklatna-vcard') !== 'off'; } catch (e) { return true; } };
function mini(on) { const u = build(); if (on) { u.log.replaceChildren(); u.sug.replaceChildren(); status(''); } u.w.classList.toggle('vmini', !!on); }
function later(fn, ms, tapToGo) {
  clearTimeout(goT); dropTap();
  if (UI && UI.w.classList.contains('vmini') && !vcardOn()) ms = 1;
  const go = () => { dropTap(); clearTimeout(goT); close(); fn(); };
  goT = setTimeout(go, ms || 1700);
  /* the result stays a few seconds; any touch on the screen ends it right away */
  if (tapToGo) setTimeout(() => { laterTap = e => { if (e.target && e.target.closest && e.target.closest('button')) { dropTap(); return; } go(); }; document.addEventListener('pointerdown', laterTap, true); }, 0);
}

/* ---------- listening: keeps going while you talk, sends one second after you stop ---------- */
const SILENCE = 1000, LONGER = 2200, NOTHING = 8000, FOLLOW = 2600;   /* you stop talking → 1 second → the panel goes and it gets done */
let Ls = null, lastTap = 0, nativeHooked = false, pendingNav = null, fromVoice = false;
/* "…و" / "كمان" / "بعدين" at the end = you're not done yet */
const CONT = /(^|\s)(و|وكمان|كمان|بعدين|وبعدين|ومن|يعني|وكذا)$/;
const waitFor = t => CONT.test(norm(t).trim()) ? LONGER : SILENCE;
function arm(s) { clearTimeout(s.sil); if (s.paused || !textOf(s)) return; s.sil = setTimeout(() => finish(), waitFor(textOf(s))); }
const textOf = s => s.done.concat(s.cur ? [s.cur] : []).join(' ').replace(/\s+/g, ' ').trim();
function startUI() { mini(false); const u = build(); listening = true; u.w.classList.add('on'); status('عم بسمعك… احكي', true); if (window.Home && Home.tick) Home.tick(); }
function heard(s) {
  arm(s);
  const t = textOf(s); if (!t) return;
  if (s.follow && !s.started) { s.started = true; clearTimeout(s.none); }
  status('عم بسمعك… خلصت؟ اكبس المايك 🎤', true);
  if (!s.bub) s.bub = bubble('', 'me', 'live'); s.bub.textContent = t + ' …'; build().log.scrollTop = 1e6;
}
function finish(cancel) {
  const s = Ls; if (!s || s.over) return; s.over = true; Ls = null;
  clearTimeout(s.sil); clearTimeout(s.none);
  if (s.kind === 'l') { liveDone(s); return; }
  listening = false; build().w.classList.remove('on');
  try { s.stop(); } catch (e) {}
  const t = textOf(s); if (s.bub) s.bub.remove();
  if (s.follow && (cancel || !t)) { goNow(); return; }     /* nothing more to say: off to the screen that changed */
  if (cancel) { status(CAN_HEAR() ? 'اضغط على المايك واحكي' : ''); return; }
  if (t) { mini(true); handle(t, s.alts || [], true); } else status('ما سمعت إشي، اضغط على المايك واحكي 🎤');
}
function goNow() { const f = pendingNav; pendingNav = null; if (UI && !UI.w.hidden) { clearTimeout(goT); stopListenQuiet(); UI.w.hidden = true; document.body.classList.remove('voice-open'); } if (f) f(); }
function begin(kind, stop) {
  const s = Ls = {kind, done: [], cur: '', alts: [], base: [], stop, follow: !!listenOpts.follow};
  startUI(); if (s.follow) status('في كمان إشي؟ احكي… 👂', true);
  s.none = setTimeout(() => { if (Ls === s && !textOf(s)) finish(); }, s.follow ? FOLLOW : NOTHING);
  return s;
}
let listenOpts = {};
/* ================= Gemini Live: your voice streams straight to Gemini while you talk =================
   The server hands us a one-use token (the key stays there). Gemini hears you, knows when you stopped, and calls
   do_actions once with what you said and what to do. Nothing else listens: no phone recognizer, no recording file. */
const LIVE_RATE = 16000;
function b64(i16) { const u = new Uint8Array(i16.buffer); let t = ''; for (let i = 0; i < u.length; i += 0x8000) t += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(t); }
function pcm16(f32, from) {
  const k = from / LIVE_RATE, n = Math.floor(f32.length / k), o = new Int16Array(n);
  for (let i = 0; i < n; i++) { const x = Math.max(-1, Math.min(1, f32[Math.floor(i * k)])); o[i] = x < 0 ? x * 0x8000 : x * 0x7fff; }
  return o;
}
/* a real conversation: Gemini talks back (its voice plays here), you can cut in and correct it,
   every clear request runs straight away, and it ends when you say "خلص" or stay quiet */
const OUT_RATE = 24000, IDLE = 15000;
let CONVO = false;
/* the pass to Google is fetched ahead (when the assistant opens), so the mic starts talking to Gemini at once.
   It's good for 3 minutes and for one call; a fresh one is fetched for the next time. */
let TOK = null;
function fetchTok() { return ask1({ai: true, live_token: true, voice: (window.More && More.voice()) || '', ctx: ctx(), hist: HIST.filter(h => Date.now() - h.at < 6 * 60e3).map(h => ({u: h.u, a: h.a}))}, 9000).catch(() => ({err: 'net'})); }
function prefetchTok() {
  if (!CAN_HEAR() || !navigator.onLine || (TOK && Date.now() - TOK.at < 150e3)) return;
  const t = {at: Date.now()}; TOK = t; t.p = fetchTok().then(r => { if (!r || !r.token) { if (TOK === t) TOK = null; } return r; });
}
function takeTok() { const t = TOK; TOK = null; return t && Date.now() - t.at < 150e3 ? t.p : null; }
async function listenLive() {
  const s = begin('l', () => {}); clearTimeout(s.none);
  Object.assign(s, {q: [], ready: false, peak: 0, me: '', ai: '', meB: null, aiB: null, srcs: [], playT: 0, last: Date.now()});
  status('ثانية… عم بوصل 🫒', true);
  const tokP = takeTok() || fetchTok();
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1}}); }
  catch (e) { liveFail(s, /NotAllowed|Permission|Security/i.test(e.name + e.message) ? 'اسمح للتطبيق يستعمل المايك 🎤 (من إعدادات الجوال)' : 'ما قدرت أفتح المايك (' + (e.name || 'خطأ') + ')'); return; }
  if (Ls !== s || s.over) { stream.getTracks().forEach(t => t.stop()); return; }
  /* in the phone app: call mode, so the phone removes the echo of its voice (like a WhatsApp call) and you can still cut in */
  const talk = on => { try { const k = NP('Aklatna'); if (k && k.talkMode) Promise.resolve(k.talkMode({on})).catch(() => {}); } catch (e) {} };
  talk(true);
  const AC = window.AudioContext || window.webkitAudioContext;
  let ac; try { ac = new AC({sampleRate: LIVE_RATE}); } catch (e) { ac = new AC(); }
  try { s.out = new AC({sampleRate: OUT_RATE}); } catch (e) { s.out = new AC(); }
  const src = ac.createMediaStreamSource(stream), proc = ac.createScriptProcessor(4096, 1, 1);
  proc.onaudioprocess = ev => {
    if (s.over) return;
    const f = ev.inputBuffer.getChannelData(0); let pk = 0;
    if (s.muted) return;                                            /* «✋ خلصت»: nothing goes out till it has answered */
    for (let i = 0; i < f.length; i++) { const x = Math.abs(f[i]); if (x > pk) pk = x; }
    s.peak = Math.max(s.peak, pk);
    /* while it talks, its own voice comes back into the mic: only a voice clearly louder than that echo (you cutting in) goes through */
    let sum = 0; for (let i = 0; i < f.length; i++) sum += f[i] * f[i]; const rms = Math.sqrt(sum / f.length);
    const playing = s.srcs.length > 0 || (s.out && s.playT > s.out.currentTime);
    if (playing) {
      const e = s.echo || rms; s.echo = e * 0.85 + rms * 0.15;
      if (!(rms > 0.03 && rms > e * 1.6)) { s.cut = 0; return; }
      if (++s.cut >= 2) { quiet(s); s.cut = 0; }                   /* you're cutting in: its voice stops here right away */
    } else { s.echo = 0; s.cut = 0; }
    if (rms > 0.02) s.last = Date.now();                        /* you're talking (even before the words come back): the call doesn't end on you */
    const msg = JSON.stringify({realtimeInput: {audio: {data: b64(pcm16(f, ac.sampleRate)), mimeType: 'audio/pcm;rate=' + LIVE_RATE}}});
    if (s.ready && s.ws && s.ws.readyState === 1) s.ws.send(msg); else if (s.q.length < 200) s.q.push(msg);
  };
  src.connect(proc); proc.connect(ac.destination);
  s.stop = () => { talk(false); clearInterval(s.idle); try { proc.disconnect(); src.disconnect(); } catch (e) {} stream.getTracks().forEach(t => t.stop()); try { ac.close(); } catch (e) {} quiet(s); try { s.out.close(); } catch (e) {} try { s.ws && s.ws.close(); } catch (e) {} };
  s.deaf = setTimeout(() => { if (Ls === s && !s.over && s.peak === 0) liveFail(s, 'الجوال مسكّر المايك على التطبيق 🎤 سكّر التطبيق وافتحه وجرّب'); }, 1500);
  const tok = await tokP;
  if (Ls !== s || s.over) return;
  if (!tok || tok.err || !tok.token) { const why = {no_key: 'المساعد مش مربوط بجوجل لسا (المفتاح) ⚙️', bad_key: 'مفتاح جوجل غلط أو مش مفعّل ⚙️', limit: 'خلص الحد اليومي للمساعد', busy: 'جوجل مشغول هلأ أو خلص الحد المجاني، جرّب بعد شوي'}; liveFail(s, (why[tok && tok.err] || 'ما قدرت أوصل لجوجل 📶 عيدها') + (tok && tok.detail ? ' (' + String(tok.detail).slice(0, 140) + ')' : '')); return; }
  const ws = s.ws = new WebSocket(tok.ws + encodeURIComponent(tok.token));
  ws.onopen = () => ws.send(JSON.stringify({setup: {model: 'models/' + tok.model}}));
  ws.onmessage = async ev => {
    let m; try { m = JSON.parse(typeof ev.data === 'string' ? ev.data : await ev.data.text()); } catch (e) { return; }
    if (Ls !== s || s.over) return;
    if (m.setupComplete) { s.ready = true; s.q.forEach(x => ws.send(x)); s.q = []; status('احكي… أنا سامعك 🫒', true); muteUI(s, false); /* v70: no «✋ خلصت»: Gemini knows you are done after a second of quiet */ s.last = Date.now(); s.idle = setInterval(() => idleCheck(s), 500); return; }
    const sc = m.serverContent;
    if (sc) {
      if (sc.inputTranscription && sc.inputTranscription.text) { s.me += sc.inputTranscription.text; s.last = Date.now(); s.words = Date.now(); if (/زيتون/.test(s.me)) s.replied = Date.now() + 6000; if (!s.meB) s.meB = bubble('', 'me', 'live'); s.meB.textContent = s.me.trim(); build().log.scrollTop = 1e6; }
      if (sc.outputTranscription && sc.outputTranscription.text) { s.ai += sc.outputTranscription.text; if (!s.aiB) s.aiB = bubble('', 'ai'); s.aiB.textContent = s.ai.trim(); build().log.scrollTop = 1e6; }
      if (sc.modelTurn && sc.modelTurn.parts) sc.modelTurn.parts.forEach(p => { if (p.inlineData && p.inlineData.data) playPcm(s, p.inlineData.data); });
      if (sc.interrupted) quiet(s);                                   /* you cut in: it stops talking */
      if (sc.turnComplete) {
        if (s.me.trim()) { HIST.push({u: s.me.trim(), a: s.ai.trim(), at: Date.now()}); HIST = HIST.slice(-4); lastSaid = s.me.trim(); }
        if (s.ai.trim() || s.acted) { s.replied = Date.now(); s.acted = false; }       /* v70: it answered → the call closes ~4 s after, unless you carry on */
        if (s.meB) s.meB.classList.remove('live');
        s.me = ''; s.ai = ''; s.meB = null; s.aiB = null; s.last = Date.now();
        if (s.muted) muteUI(s, false);                               /* it answered: the mic is open again */
        if (s.ending) setTimeout(() => endConv(s), Math.max(300, (s.playT - s.out.currentTime) * 1000 + 300));
      }
    }
    if (m.toolCall && m.toolCall.functionCalls) {
      const res = await Promise.all(m.toolCall.functionCalls.map(async fc => {
        if (fc.name === 'remember' || fc.name === 'forget') {           /* the memory lives on our server */
          const a = fc.args || {}, b = fc.name === 'remember' ? {mem: 'add', fact: a.fact, keep: a.keep !== false, scope: a.scope, replaces: a.replaces || '', house_id: curHid()} : {mem: 'forget', match: a.match};
          ask1(b, 8000).catch(() => {});                                /* saved in the background: the talk doesn't wait */
          return {id: fc.id, name: fc.name, response: {result: {ok: true, done: fc.name === 'remember' ? 'حفظتها' : 'تمام'}}};
        }
        if (fc.name === 'end_session') { s.ending = true; return {id: fc.id, name: fc.name, response: {result: {ok: true}}}; }
        if (fc.name === 'get_house') return {id: fc.id, name: fc.name, response: {result: {ok: true, ctx: ctx()}}};   /* the app's copy is always fresh */
        s.acted = true;
        return {id: fc.id, name: fc.name, response: {result: runLive(s, fc.args || {})}};
      }));
      if (Ls !== s || s.over) return;
      try { ws.send(JSON.stringify({toolResponse: {functionResponses: res}})); } catch (e) {}
      s.last = Date.now();
      if (s.ending) setTimeout(() => endConv(s), 6000);                /* the goodbye has time to play */
    }
  };
  ws.onerror = () => { if (Ls === s && !s.over) liveFail(s, 'انقطع الاتصال بجوجل 📶 عيدها'); };
  ws.onclose = ev => { if (Ls === s && !s.over) { if (s.ending || s.said) endConv(s); else liveFail(s, (ev.code === 1008 || ev.code === 1007 ? 'جوجل رفض الطلب' : 'انقطع الاتصال بجوجل 📶 عيدها') + ' (' + ev.code + (ev.reason ? ' ' + ev.reason.slice(0, 140) : '') + ')'); } };
}
function playPcm(s, data) {
  try {
    const bin = atob(data), n = bin.length >> 1, f = new Float32Array(n);
    for (let i = 0; i < n; i++) { let v = bin.charCodeAt(2 * i) | (bin.charCodeAt(2 * i + 1) << 8); if (v >= 0x8000) v -= 0x10000; f[i] = v / 0x8000; }
    const buf = s.out.createBuffer(1, n, OUT_RATE); buf.copyToChannel(f, 0);
    const src = s.out.createBufferSource(); src.buffer = buf; src.connect(s.out.destination);
    const at = Math.max(s.out.currentTime + 0.03, s.playT); src.start(at); s.playT = at + buf.duration;
    s.srcs.push(src); src.onended = () => { s.srcs = s.srcs.filter(x => x !== src); s.last = Date.now(); if (!s.srcs.length) s.playEnd = Date.now(); };
  } catch (e) {}
}
function quiet(s) { (s.srcs || []).forEach(x => { try { x.stop(); } catch (e) {} }); s.srcs = []; s.playT = 0; }
/* nobody talking for a while (and it's not talking either): the call ends by itself */
function idleCheck(s) {
  if (s.over) return;
  if (s.muted && !s.srcs.length && Date.now() - s.last > 6000) muteUI(s, false);   /* it had nothing to say: open the mic again */
  if (!s.srcs.length && !s.me && !s.muted && Date.now() - s.last > IDLE) endConv(s);
  /* v70 side talk: after its answer, 4 s of quiet closes the call; people talking around (that it doesn't answer) close it after 12 s */
  if (s.replied && !s.srcs.length && !s.muted && !s.ending) {
    const since = Date.now() - Math.max(s.replied, s.playEnd || 0);
    if (since > 4000 && (!s.words || Date.now() - s.words > 1500) && !s.me.trim()) endConv(s);
    else if (since > 12000) endConv(s);
  }
}
/* Gemini decided: do it here, tell it what happened so it can say it */
function runLive(s, L) {
  let acts = []; try { acts = JSON.parse(L.actions_json || '[]'); } catch (e) {} if (!Array.isArray(acts)) acts = [acts];
  acts = acts.filter(a => a && typeof a === 'object' && a.do);
  if (!acts.length) return {ok: true, done: 'ما انعمل إشي'};
  /* Gemini sometimes sends the same order twice: an action already done in this call (last 30 s) isn't done again */
  const now = Date.now(); s.doneActs = s.doneActs || {};
  if (acts[0].do === 'undo') s.doneActs = {};
  else { acts = acts.filter(a => { const t = s.doneActs[JSON.stringify(a)]; return !(t && now - t < 30000 && !['go', 'switch'].includes(a.do)); }); if (!acts.length) return {ok: true, done: 'هاد انعمل قبل شوي، ما كرّرته'}; }
  acts.forEach(a => { if (a.do !== 'undo') s.doneActs[JSON.stringify(a)] = now; });
  s.said = true; fromVoice = true;
  const pf = P(), hid = L.house && pf.map && pf.map[L.house] ? L.house : null;
  const changes = acts.some(a => !['go', 'switch', 'undo', 'setting', 'add_food', 'remove_food'].includes(a.do));
  try {
    if (hid && hid !== curHid() && changes) { doAll(acts, hid, L.msg); s.ending = true; return {ok: true, done: (L.msg || 'تمام') + '، ورايحين على البيت التاني'}; }
    CONVO = true;
    if (acts[0].do === 'undo' && acts.length > 1) { exec([acts[0]], ''); exec(acts.slice(1), L.msg || ''); }
    else exec(acts, L.msg || '');
  } catch (e) { return {ok: false, done: 'صار إشي غلط وما انعمل'}; }
  finally { CONVO = false; }
  return {ok: true, done: L.msg || 'تمام'};
}
function muteUI(s, on) {
  s.muted = on; const d = build().dn; d.textContent = on ? '🎤 كمّل حكي' : '✋ خلصت'; d.classList.toggle('on', on);
  if (on) status('ثانية… 🤔', true); else if (!s.over) status('احكي… أنا سامعك 🫒', true);
}
function doneTalking(s) {
  if (!s.ws || s.ws.readyState !== 1) return;
  if (s.muted) { muteUI(s, false); return; }                       /* tapped again: talk more */
  muteUI(s, true); s.last = Date.now();
  try { s.ws.send(JSON.stringify({realtimeInput: {audioStreamEnd: true}})); } catch (e) {}
}
function endConv(s) {
  if (s.over) return; s.over = true; if (Ls === s) Ls = null; build().dn.hidden = true;
  clearTimeout(s.deaf); listening = false; build().w.classList.remove('on');
  try { s.stop(); } catch (e) {}
  if (s.meB) s.meB.classList.remove('live');
  status('اضغط على المايك واحكي');
  if (!build().w.hidden) setTimeout(prefetchTok, 800);
  if (s.follow && !s.said) { goNow(); return; }
  if (s.said && pendingNav) later(() => { const f = pendingNav; pendingNav = null; if (f) f(); }, 2500, true);
}
function liveFail(s, why) {
  if (s.over) return; s.over = true; if (Ls === s) Ls = null; build().dn.hidden = true;
  clearTimeout(s.deaf); listening = false; build().w.classList.remove('on');
  try { s.stop(); } catch (e) {} if (s.meB) s.meB.remove(); status('');
  say(why, {err: true});
}
/* the mic button while talking = hang up */
function liveDone(s) { s.over = false; Ls = s; endConv(s); }
function listen(o) {
  if (Ls && !Ls.over) return;                                   /* already listening: a second tap does nothing */
  listenOpts = o || {};
  chime('open');
  if (!listenOpts.follow) pendingNav = null;
  const u = build();
  try { speechSynthesis.cancel(); } catch (e) {}
  if (!CAN_HEAR()) { status('الجهاز ما بيدعم الحكي هون، اكتب تحت ⌨️'); u.w.querySelector('.vtype').hidden = false; return; }
  if (!navigator.onLine) { status('بدّه نت 📶'); return; }
  listenLive();
}
function stopListen() { finish(true); }
function stopListenQuiet() { const s = Ls; if (!s || s.over) return; s.over = true; Ls = null; clearTimeout(s.sil); clearTimeout(s.none); listening = false; build().w.classList.remove('on'); try { s.stop(); } catch (e) {} if (s.bub) s.bub.remove(); }

/* ---------- understanding & doing: everything goes to the smart brain ---------- */
/* when the assistant asked something (which house? sure?), the next words answer it — no tap needed */
let WAIT = null, follows = 0;
/* a question is waiting: the mic does NOT open by itself — a text box shows up to type the answer, or tap 🎤 to say it */
function followUp(_max, hint) {
  mini(false);
  const u = build(); if (!u.tp) return;
  u.tp.hidden = false; u.kb.hidden = true;
  u.inp.placeholder = hint || 'اكتب جوابك هون… أو اكبس 🎤 واحكيه';
  u.tp.classList.add('vask'); setTimeout(() => u.tp.classList.remove('vask'), 1600);
  status('✍️ اكتب الجواب، أو اكبس 🎤');
  u.log.scrollTop = 1e6;
}
function answerWait(raw) {
  const w = WAIT, t = norm(raw); if (!w) return false;
  if (w.kind === 'confirm') {
    if (/(^| )(لا|لأ|لاء|خليهم|بلاش|الغي|الغيها|ما بدي)( |$)/.test(t)) { WAIT = null; w.no(); return true; }
    if (/(^| )(اه|آه|ايوه|أيوه|ايوا|نعم|اكيد|أكيد|احذف|احذفهم|يلا|تمام|طيب)( |$)/.test(t)) { WAIT = null; w.yes(); return true; }
    say('اكتب أو احكي «آه احذفهم» أو «لا»'); followUp(3, 'آه / لا'); return true;
  }
  if (w.kind === 'house') {
    const pf = P(), kid = id => ['son', 'daughter'].includes(pf.roles[id]);
    let hit = w.ids.find(id => { const l = norm(X().houseLabel ? X().houseLabel(id) : ''); return l && t.includes(l); });
    if (!hit && /(اهل|أهل|امي|أمي|ابوي|أبوي|الاهل|الأهل|ستي|سيدي)/.test(t)) hit = w.ids.find(kid);
    if (!hit && /(بيتي|عندي|الي|إلي|النا|إلنا|مرتي|زوجتي|بيتنا)/.test(t)) hit = w.ids.find(id => !kid(id));
    if (hit) { WAIT = null; w.cb(hit); return true; }
    say('لأي بيت؟ اكتب أو احكي «بيتي» أو «بيت أهلي»'); followUp(3, 'بيتي / بيت أهلي'); return true;
  }
  return false;
}
function handle(raw, alts, voice) {
  raw = String(raw || '').trim(); if (!raw) return;
  fromVoice = !!voice && CAN_HEAR();
  bubble(raw, 'me'); status('');
  if (WAIT && answerWait(raw)) return;
  if (!navigator.onLine) { say('بدّه نت حتى يفهم عليك 📶', {err: true}); return; }
  if (!(window.Cloud && Cloud.ready && Cloud.ready() && S().link)) { say('المساعد بيشتغل بعد ما تربط البيت ⚙️', {err: true}); return; }
  brain(raw, alts || []);
}

/* ================= the smart brain (Gemini through our Supabase function) ================= */
let HIST = [], UNDO = null, lastSaid = '';
const P = () => (X().prof ? X().prof() : {map: {}, roles: {}, names: {}});
const curHid = () => S().link && S().link.house_id;
const mealTxt = e => !e ? null : e.how === 'closed' ? 'المطبخ مسكّر' + (e.meta && e.meta.reason ? ' (' + e.meta.reason + ')' : '') : e.how === 'invite' ? 'معزومين' : e.food + (e.sides && e.sides.length ? ' + ' + e.sides.join(' و') : '');
function ctx() {
  const s = S(), pf = P(), p = s.pantry || {}, plan = s.plan || {};
  const today = {};
  A.TYPE_KEYS.forEach(k => { const e = entry(k); if (!e) return; today[k] = (A.eater() ? (!e.hRevealed && !['closed', 'invite', 'treat'].includes(e.how)) : (e.cooked === false && e.how === 'random')) ? 'secret' : mealTxt(e); });
  /* when each dish was last cooked, so "something nice" can mean "something we haven't had in a while" */
  const last = {}; Object.keys(plan).forEach(d => A.TYPE_KEYS.forEach(k => { const e = plan[d][k]; if (e && e.food && (!last[e.food] || last[e.food] < d)) last[e.food] = d; }));
  const now = A.mealDate(), ago = d => d ? Math.round((now - new Date(d + 'T12:00')) / 864e5) : null;
  const foods = {}; (s.foods || []).forEach(f => { (foods[f.type] = foods[f.type] || []).push(f.name + (last[f.name] ? ' (' + ago(last[f.name]) + 'ي)' : '')); });
  const days = []; for (let i = 1; i <= 7; i++) { const k = A.keyOf(A.addDays(now, -i)), e = plan[k]; if (e) days.push({day: i === 1 ? 'امبارح' : 'قبل ' + i + ' أيام', lunch: mealTxt(e.lunch), dinner: mealTxt(e.dinner), sweet: mealTxt(e.sweet)}); }
  const count = {}; Object.keys(plan).forEach(d => A.TYPE_KEYS.forEach(k => { const e = plan[d][k]; if (e && e.food && e.how !== 'closed') count[e.food] = (count[e.food] || 0) + 1; }));
  const d = new Date();
  return {
    now_meal: nowType(), time: d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'), screen: A.view && A.view(),
    me: {role: s.role, name: (X().myName && X().myName()) || ''},
    houses: Object.keys(pf.map || {}).map(id => ({id, name: X().houseLabel ? X().houseLabel(id) : id, my_role: pf.roles[id], current: id === curHid()})),
    shop_list: ((s.shop && s.shop.items) || []).map(i => i.t + (i.q || i.u ? ' (' + (E() && E().qtyLabel ? E().qtyLabel(i) : '') + ')' : '') + (i.done ? ' ✓' : '')),
    shop_note: (s.shop && s.shop.note) || '',
    prices: (window.More && More.priceList ? More.priceList() : []).slice(0, 60).map(x => x.item + ' ' + x.price + (x.unit ? '/' + x.unit : '')).join('، '),
    shop_estimate: window.More && More.priceList && More.priceList().length ? More.estimate(More.priceList()) : null,
    pantry_out: Object.keys(p).filter(k => p[k].s === 'out'), pantry_low: Object.keys(p).filter(k => p[k].s === 'low'),
    catalog: pantryNames().join('،'), foods_days_since_cooked: foods, today, last_days: days,
    most_cooked: Object.entries(count).sort((a, b) => b[1] - a[1]).slice(0, 5).map(x => x[0] + ' ' + x[1]),
    wallet: window.Wallet ? Wallet.summary() : 'مش مفعّل',
    tap_sound: (() => { try { return localStorage.getItem('aklatna-tapsound') !== 'off'; } catch (e) { return true; } })(), can_undo: !!UNDO
  };
}
const MODEL = () => { try { return localStorage.getItem('aklatna-ai-model') || ''; } catch (e) { return ''; } };
async function ask1(body, ms) {
  try { if (window.Z77 && Z77.U && Z77.U.lang === 'en' && body && typeof body === 'object') body.lang = 'en'; } catch (e) {}
  return Promise.race([Cloud.req('POST', '/functions/v1/notify', body), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);
}
async function brain(raw, alts, voice) {
  const u = build(); u.w.classList.add('busy'); status(voice ? 'عم بكتب اللي حكيته… ✍️' : 'ثانية… 🤔', true);
  const think = bubble('…', 'ai', 'think');
  const body = {ai: true, text: raw, alts, ctx: ctx(), model: MODEL(), hist: HIST.filter(h => Date.now() - h.at < 6 * 60e3).map(h => ({u: h.u, a: h.a}))};
  if (voice) { body.audio = voice.audio; body.mime = voice.mime; body.vocab = foodNames().concat(X().houseLabel && P().map ? Object.keys(P().map).map(id => X().houseLabel(id)) : [], pantryNames()).slice(0, 70); }
  let res = null;
  if (voice && voice.live) {                                    /* Gemini Live already decided: no second trip */
    const L = voice.live; let acts = []; try { acts = JSON.parse(L.actions_json || '[]'); } catch (e) {} if (!Array.isArray(acts)) acts = [acts];
    res = {ok: L.ok !== false, msg: String(L.msg || ''), ask: String(L.ask || '').trim(), house: String(L.house || '').trim() || null, ask_house: !!L.ask_house, actions: acts.filter(a => a && typeof a === 'object'), model: ''};
    if (!res.ask) delete res.ask;
    if (!res.actions.length && !res.ask && /[؟?]\s*\S{0,3}$/.test(res.msg.trim())) res.ask = res.msg.trim();
    voice = null;
  }
  for (let i = 0; i < 2 && !(res && !res.err); i++) {
    try { res = await ask1(body, voice ? 25000 : i ? 12000 : 9000); } catch (e) { res = {ok: false, err: 'net'}; }
    if (res && res.err && !['busy', 'net', 'ai_failed', 'bad_json'].includes(res.err)) break;   /* no key / bad key / limit: no point retrying */
    if (res && res.err === 'busy') await new Promise(r => setTimeout(r, 700));
  }
  think.remove(); u.w.classList.remove('busy'); status('');
  if (voice) {
    if (res && !res.err && res.heard === undefined) {           /* the server file is still the old one */
      try { sessionStorage.setItem('aklatna-ears', 'off'); } catch (e) {}
      say('السمع الجديد بدّه تحديث ملف السيرفر (notify.ts). هلأ رجعت للطريقة القديمة، اكبس المايك وعيدها 🎤', {err: true}); return;
    }
    if (res && res.err === 'empty') { followUp(1); status('ما سمعت إشي واضح · اكتبها أو اكبس 🎤 وعيدها'); return; }
    if (res && res.err === 'stt') { try { sessionStorage.setItem('aklatna-ears', 'off'); } catch (e) {} say('ما قدرت أكتب الصوت هالمرة، اكبس المايك وعيدها 🎤', {err: true}); return; }
    if (res && res.heard) { raw = res.heard; bubble(raw, 'me'); fromVoice = true; }
  }
  if (!res || res.err) {
    const why = {no_key: 'المساعد مش مربوط بجوجل لسا (المفتاح) ⚙️', bad_key: 'مفتاح جوجل غلط ⚙️', limit: 'خلص الحد اليومي للمساعد', busy: 'جوجل مشغول هلأ، عيدها بعد شوي'};
    say(why[res && res.err] || 'النت بطيء أو جوجل ما ردّ، عيدها 📶', {err: true}); return;
  }
  if (res.model) try { localStorage.setItem('aklatna-ai-model', res.model); } catch (e) {}
  HIST.push({u: raw, a: JSON.stringify({msg: res.msg || res.ask, actions: res.actions}), at: Date.now()}); HIST = HIST.slice(-4); lastSaid = raw || '';
  const acts = Array.isArray(res.actions) ? res.actions : [];
  /* something is missing (the amount, the item…): ask, and open the mic for the answer */
  if (res.ask && !acts.length) { say(res.ask); followUp(2, /مبلغ|قديش|بكم/.test(res.ask) ? 'مثلاً: 87' : ''); return; }
  if (res.ok === false) { say(res.msg || 'ما فهمت عليك 🙈 اكتبها أو عيدها', {err: true}); followUp(1); return; }
  follows = 0;
  if (!acts.length) { say(res.msg || 'أهلين 👋 احكيلي شو بدك'); return; }
  const pf = P(), ids = Object.keys(pf.map || {});
  const changes = acts.some(a => !['go', 'switch', 'undo', 'setting', 'add_food', 'remove_food'].includes(a.do));
  let hid = res.house && pf.map[res.house] ? res.house : null;
  let guessed = false;
  if (!hid && changes && ids.length > 1 && res.ask_house) {
    let mode = 'ask'; try { mode = localStorage.getItem('aklatna-housemode') === 'current' ? 'current' : 'ask'; } catch (e) {}
    if (mode === 'current' && curHid()) { hid = curHid(); guessed = true; }
    else { askHouse(ids, h => doAll(acts, h, res.msg)); return; }
  }
  doAll(acts, hid, res.msg);
  if (guessed) {
    /* done in the house that's open; one tap (or "لا لبيت أهلي") moves it */
    const others = ids.filter(x => x !== hid);
    const move = () => { if (!undo()) return; open({listen: false}); if (others.length === 1) doAll(acts, others[0], res.msg); else askHouse(others, h => doAll(acts, h, res.msg)); };
    card([{e: '🏠', t: 'لـ' + (X().houseLabel ? X().houseLabel(hid) : 'هالبيت')}], move, 'غيّر البيت');
  }
}
function askHouse(ids, cb) {
  bubble('لأي بيت؟ 🏠 اكبس، أو اكتب «بيتي» / «بيت أهلي»', 'ai'); chime(true);
  const c = el('div', 'vcard vhouses');
  const pick = id => { WAIT = null; c.remove(); cb(id); };
  ids.forEach(id => { const b = el('button', 'vgo', '🏠 ' + X().houseLabel(id)); b.type = 'button'; b.style.marginInlineStart = '0'; if (id === curHid()) b.style.background = 'var(--ink)'; b.onclick = () => pick(id); c.append(b); });
  build().log.append(c); build().log.scrollTop = 1e6;
  WAIT = {kind: 'house', ids, cb: pick}; follows = 0; followUp(3, 'بيتي / بيت أهلي');
}
/* another house: hop over there and finish the job after the page reloads */
function doAll(acts, hid, msg) {
  if (hid && hid !== curHid() && acts.some(a => !['go', 'switch'].includes(a.do))) {
    try { localStorage.setItem('aklatna-ai-pending', JSON.stringify({acts, msg, at: Date.now(), hid})); } catch (e) {}
    say((msg || 'تمام ✅') + ' — رايحين على ' + X().houseLabel(hid));
    later(() => T().switchTo(hid, '#home'), 700); return;
  }
  exec(acts, msg);
}
const clone = o => o == null ? o : JSON.parse(JSON.stringify(o));
const nn = x => norm(x).trim().replace(/^ال/, '');
const sameName = (a, b) => nn(a) === nn(b) || nn(a).split(' ').map(w => w.replace(/^ال/, '')).join(' ') === nn(b).split(' ').map(w => w.replace(/^ال/, '')).join(' ');
const UNITS_OK = ['كيلو', 'غرام', 'حبة', 'ربطة', 'علبة', 'كيس', 'كرتونة', 'قنينة', 'لتر', 'باكيت', 'شيكل'];
function cleanQty(x) {
  let q = Number(x && x.q); q = q > 0 && q < 10000 ? Math.round(q * 100) / 100 : null;
  let uu = x && x.u ? String(x.u).replace(/ة$/, 'ة').trim() : null;
  if (uu) { uu = uu.replace(/^كيلوات?$|^كغ$|^كيلوغرام$/, 'كيلو').replace(/^شواكل$|^شيقل$/, 'شيكل').replace(/^حبات$|^حبه$/, 'حبة').replace(/^ربطه$/, 'ربطة').replace(/^علبه$|^علب$/, 'علبة').replace(/^اكياس$|^أكياس$/, 'كيس').replace(/^كرتونه$/, 'كرتونة').replace(/^قنينه$|^قزازة$|^قزازه$/, 'قنينة').replace(/^جرام$/, 'غرام'); if (!UNITS_OK.includes(uu)) uu = null; }
  if (q && !uu) uu = null;
  return {q, u: uu};
}
const fixName = n => { n = String(n || '').trim(); const hit = pantryNames().find(x => sameName(x, n)); return hit || n.replace(/^ال(?=..)/, ''); };
function shopOf() { const s = S(); s.shop = s.shop && s.shop.items ? s.shop : {items: [], note: ''}; return s.shop; }
function setQ(it, x) { const c = cleanQty(x); if (c.q || c.u) { if (c.q) it.q = c.q; else delete it.q; it.u = c.u || (c.q && E() && E().defUnit ? E().defUnit(it.t) : it.u); if (!it.u) delete it.u; } }
/* a delete of several operations always waits for a yes */
function confirmMany(a) {
  const W = window.Wallet;
  if (!W || !['wife', 'husband'].includes(S().role)) { say('الدفتر بس للزوج والزوجة 🔒', {err: true}); return; }
  const list = W.findMany(a);
  if (!list.length) { say('ما لقيت عمليات بهالشكل 📒'); return; }
  bubble('لقيت ' + list.length + ' عمليات، أحذفهم؟ 🗑', 'ai'); chime(true);
  const c = card(list.slice(0, 8).map(t => ({e: t.kind === 'in' ? '➕' : '📒', t: W.txLine(t)})).concat(list.length > 8 ? [{e: '…', t: 'وكمان ' + (list.length - 8)}] : []));
  const row = el('div'); row.style.cssText = 'display:flex;gap:8px;margin-top:8px;width:100%;flex-basis:100%';
  const yes = el('button', 'vgo', '🗑 احذفهم'), no = el('button', 'vgo', 'لا');
  yes.type = no.type = 'button'; yes.style.cssText = 'flex:1;margin:0;background:#B5461F'; no.style.cssText = 'flex:1;margin:0;background:var(--soft)';
  yes.onclick = () => { WAIT = null; row.remove(); exec([{do: 'wallet_delete_ids', ids: list.map(t => t.id)}], 'تم الحذف ✅ (اضغطي رجّعها لترجعهم)'); };
  no.onclick = () => { WAIT = null; row.remove(); say('تمام، ما حذفت إشي'); };
  row.append(yes, no); c.append(row); build().log.scrollTop = 1e6;
  WAIT = {kind: 'confirm', yes: () => yes.onclick(), no: () => no.onclick()}; follows = 0; followUp(3, 'آه / لا');
}
function exec(acts, msg) {
  const many = acts.find(a => a.do === 'wallet_delete_many');
  if (many) { if (msg) say(msg); confirmMany(many); return; }
  const s = S(), dk = day();
  UNDO = acts.some(a => a.do === 'undo') ? UNDO : {shop: clone(s.shop), pantry: clone(s.pantry || {}), plan: clone(s.plan[dk] || {}), dk, hid: curHid(), wallet: [], wsnap: window.Wallet ? Wallet.snap() : null};
  let view = null, flash = [], shopTouched = false, cards = [], after = null, goAsked = false;
  const meal = a => (A.TYPES[a.meal] ? a.meal : null) || nowType();
  /* "علّمهم انجابوا وامسحهم وسجّلهم بالدفتر ب 50": the book gets the bought items first, the list is cleared last */
  { const buys = acts.some(a => a.do === 'bought' || a.do === 'clear_bought');
    acts.forEach(a => { if (a.do === 'spend' && !(a.items && a.items.length) && !acts.some(b => b.do === 'wallet_shop') && (buys || /مشتريات|طلبي|اغراض|أغراض|جبتهم|شريتهم|اشتريتهم/.test(a.title || ''))) a.do = 'wallet_shop'; });
    const late = acts.filter(a => a.do === 'clear_bought' || a.do === 'clear_list'); if (late.length) acts = acts.filter(a => !late.includes(a)).concat(late); }
  for (const a of acts) {
    const items = (Array.isArray(a.items) ? a.items : []).map(x => Object.assign({}, x, {n: fixName(x.n || x.name || x)})).filter(x => x.n);
    switch (a.do) {
      case 'add': case 'set': {
        const sh = shopOf();
        items.forEach(x => {
          let it = sh.items.find(i => !i.done && sameName(i.t, x.n));
          if (!it) { if (a.do === 'set') return; it = {t: x.n, done: false, at: Date.now(), n: sh.notifiedAt ? 1 : 0}; sh.items.push(it); }
          setQ(it, x); flash.push(it.t); cards.push({e: emo(it.t), t: (E() && E().qtyLabel ? (E().qtyLabel(it) + ' ') : '') + it.t});
        });
        sh.updated = Date.now(); shopTouched = true; view = 'shop'; break;
      }
      case 'remove': { const sh = shopOf(); items.forEach(x => { const ix = sh.items.findIndex(i => !i.done && sameName(i.t, x.n)); if (ix >= 0) sh.items.splice(ix, 1); }); sh.updated = Date.now(); shopTouched = true; view = 'shop'; break; }
      case 'out': {
        if (!E() || !E().setStatus) break;
        const lv = a.level === 'low' ? 'low' : 'out';
        items.forEach(x => { const it0 = E().items().find(y => y.n === x.n); E().setStatus(x.n, lv, it0 ? it0.c : '➕ أصنافنا', !it0); const it = shopOf().items.find(i => !i.done && i.t === x.n); if (it) setQ(it, x); flash.push(x.n); cards.push({e: emo(x.n), t: x.n + (lv === 'low' ? ' (قرّب يخلص)' : ' (خلص)')}); });
        shopTouched = true; view = view || 'shop'; break;
      }
      case 'restock': { items.forEach(x => { if (E() && E().setStatus) E().setStatus(x.n, 'ok'); flash.push(x.n); }); view = 'pantry'; break; }
      case 'bought': {
        const sh = shopOf(), left = sh.items.filter(i => !i.done);
        const got = a.all ? left : left.filter(i => items.some(x => sameName(i.t, x.n)));
        got.forEach(i => { i.done = true; delete i.st; flash.push(i.t); });
        sh.updated = Date.now(); A.save(); if (T()) T().shopChanged(curHid()); view = 'shop'; break;
      }
      case 'send': if (T()) T().shopSent(); view = 'shop'; break;
      case 'note': { const sh = shopOf(); sh.note = String(a.text || '').slice(0, 140); sh.updated = Date.now(); shopTouched = true; view = 'shop'; break; }
      case 'pick': {
        const f = A.findFood(a.food) || S().foods.map(x => A.findFood(x.name)).find(x => x && sameName(x.name, a.food));
        if (!f) break; const k = A.TYPES[a.meal] ? a.meal : (f.type || nowType());
        A.commitMeal(k, {food: f.name, sides: Array.isArray(a.sides) ? a.sides.filter(x => A.findFood(x)) : [], how: 'hand'});
        const src = A.imgOf(f); if (src) cards.push({img: src}); cards.push({e: '✅', t: f.name}); view = 'home'; break;
      }
      case 'random': { const k = meal(a); setTimeout(() => A.randomPick(k, false, {voice: true}), 60); cards.push({e: '🎡', t: 'العجلة بتلفّ'}); break; }
      case 'wheel': { const k = meal(a); after = () => E().openWheel(k); break; }
      case 'reveal': { const k = meal(a); after = () => A.cook(k); break; }
      case 'close': { const k = meal(a); if (E()) E().closeKitchen(k, String(a.reason || 'راحة').slice(0, 30)); view = 'home'; break; }
      case 'nudge': { const k = meal(a); if (T()) T().nudge(k); break; }
      case 'wish': if (a.food && window.More) { More.wishSend(a.food).catch(() => {}); cards.push({e: '😋', t: 'وصلت: نفسي بـ' + a.food}); } else after = () => T() && T().openWish && T().openWish(); break;
      case 'timer': { const m = +a.min || 0; if (!m || !window.More) break; More.timerStart(m, a.label || 'المؤقت'); cards.push({e: '⏱️', t: (a.label || 'المؤقت') + ': ' + (m >= 1 ? Math.round(m) + ' دقيقة' : Math.round(m * 60) + ' ثانية')}); break; }
      case 'timer_stop': if (window.More) More.timerStopAll(); cards.push({e: '⏱️', t: 'وقّفته'}); break;
      case 'remind': { const r = window.More ? More.remindAdd(a) : ''; cards.push(r ? {e: '🔔', t: r} : {e: '🔔', t: 'التذكير بدّه ربط البيت'}); break; }
      case 'recipe': { const f = String(a.food || '').trim(); if (f && window.More) after = () => More.recipe(f); cards.push({e: '📖', t: f || 'وصفة'}); break; }
      case 'price': { items.filter(x => +x.p > 0).forEach(x => { if (window.More) More.priceSave(x.n, +x.p, x.u, 'voice'); cards.push({e: '🏷️', t: x.n + ' ' + x.p + '₪'}); }); break; }
      case 'treat': after = () => T() && T().openTreat && T().openTreat(); break;
      case 'go': if (acts.length === 1 || /افتح|روح|وديني|ودّيني|ورجيني|فرجيني|اعرض|خذني|خدني|صفحة|صفحه|شوفلي/.test(lastSaid)) goAsked = true;   /* only when you asked to go there */
        if (a.to === 'wallet_stats' || a.to === 'wallet_log') { if (window.Wallet) Wallet.showTab(a.to === 'wallet_stats' ? 'stats' : 'log'); view = 'wallet'; break; }
        if (a.to === 'pantry') { after = () => { A.showView('shop'); if (E()) E().openPantry(); }; break; }
        view = a.to === 'stats' ? 'foods' : ['home', 'shop', 'wallet', 'days', 'foods', 'house'].includes(a.to) ? a.to : 'home'; break;
      case 'wallet_open': case 'wallet_budget': case 'wallet_fix': case 'wallet_delete': case 'wallet_shop': {
        const W = window.Wallet, fn = W && {wallet_open: W.voiceOpen, wallet_budget: W.voiceBudget, wallet_fix: W.voiceFix, wallet_delete: W.voiceDelete, wallet_shop: W.voiceShop}[a.do];
        const w = fn ? fn(a) : null;
        if (!w) { cards.push({e: '🔒', t: 'الدفتر بس للزوج والزوجة'}); break; }
        if (w.err) { cards.push({e: '📒', t: w.err}); break; }
        cards.push({e: '📒', t: w.t || ((w.kind === 'in' ? '+' : '-') + w.amount + ' · ضايل ' + Math.round(w.left * 100) / 100)});
        if (a.do === 'wallet_budget' && W) W.showTab('stats');
        view = view || 'wallet'; break;
      }
      case 'wallet_delete_ids': { const n = window.Wallet ? Wallet.deleteIds(a.ids) : 0; cards.push({e: '🗑', t: n + ' عمليات تلغّت'}); view = 'wallet'; break; }
      case 'wallet_export': if (window.Wallet) { view = 'wallet'; after = () => { A.showView('wallet'); Wallet.exportNow(); }; } break;
      case 'invite': after = () => T() && T().openInvite && T().openInvite(); break;
      case 'send_meals': after = () => { A.showView('home'); A.sendMeals && A.sendMeals(); }; break;
      case 'order': after = () => { A.showView('shop'); A.openShop && A.openShop(); }; break;
      case 'rate_food': {
        const f = A.findFood && A.findFood(a.food), name = f ? f.name : String(a.food || '').trim(), sc = +a.score || 0;
        if (!name) break;
        if (S().role !== 'husband') { cards.push({e: '🔒', t: 'تقييم الأكلات مش من صلاحياتك'}); break; }
        if (T() && T().setRating) T().setRating(name, sc > 0 ? Math.min(3, sc) : 0);
        cards.push({e: sc >= 3 ? '😍' : sc === 2 ? '😐' : sc === 1 ? '😤' : '✖', t: name}); view = 'foods'; flash.push(name); break;
      }
      case 'spend': case 'deposit': {
        const w = window.Wallet ? Wallet.voiceAdd(a) : null;
        if (!w) { cards.push({e: '🔒', t: 'الدفتر بس للزوج والزوجة'}); break; }
        if (w.err) { cards.push({e: '📒', t: w.err}); break; }
        (UNDO.wallet = UNDO.wallet || []).push(w.id);
        if (a.do === 'spend' && window.More) items.forEach(x => { const pr = +x.p || (+x.t > 0 && +x.q > 0 && x.u !== 'شيكل' ? x.t / x.q : 0); if (pr > 0) More.priceSave(x.n, pr, x.u, 'paid'); });   /* what you paid = the price you know */
        cards.push({e: '📒', t: (w.kind === 'in' ? '+' : '-') + w.amount + ' · ضايل ' + Math.round(w.left * 100) / 100}); view = view || 'wallet'; break;
      }
      case 'clear_bought': { const sh = shopOf(); sh.items = sh.items.filter(i => !i.done); sh.updated = Date.now(); shopTouched = true; view = 'shop'; break; }
      case 'clear_list': { const sh = shopOf(); sh.items = []; sh.updated = Date.now(); shopTouched = true; view = 'shop'; break; }
      case 'react': { const k = meal(a); after = () => T() && T().openReact && T().openReact(k); break; }
      case 'add_food': {
        const name = String(a.food || '').trim(); if (!name) break;
        const c0 = A.BY_NAME && A.BY_NAME[name], k = A.TYPES[a.meal] ? a.meal : (c0 ? c0.type : nowType());
        if (!S().foods.some(f => sameName(f.name, name))) { S().foods.push({name: c0 ? c0.name : name, type: k}); A.save(); A.render(); }
        cards.push({e: '➕', t: name}); view = 'foods'; flash.push(name); break;
      }
      case 'remove_food': { const n0 = S().foods.length; S().foods = S().foods.filter(f => !sameName(f.name, a.food || '')); if (S().foods.length !== n0) { A.save(); A.render(); } cards.push({e: '✖', t: a.food}); view = 'foods'; break; }
      case 'setting': if (a.key === 'float') { const NW = window.NativeWidgets; if (NW && NW.setFloat) { try { NW.setFloat(!!a.on); } catch (e) {} cards.push({e: a.on ? '🟢' : '⚪', t: 'الزر العايم'}); } else cards.push({e: '📱', t: 'الزر العايم بس بتطبيق الأندرويد'}); } if (a.key === 'tap_sound') { try { localStorage.setItem('aklatna-tapsound', a.on ? 'on' : 'off'); } catch (e) {} cards.push({e: a.on ? '🔊' : '🔇', t: 'صوت الضغطات'}); } break;
      case 'switch': { const h = a.house || a.id; if (h && P().map[h] && h !== curHid()) after = () => T().switchTo(h, '#home'); break; }
      case 'undo': if (!undo()) { say('ما في إشي أرجّعه', {err: true}); return; } view = 'shop'; break;
    }
  }
  if (shopTouched) { A.save(); A.render(); if (T()) { if (isCook()) T().shopSent(); else T().shopChanged(curHid()); } }
  say(msg || 'تمام ✅');
  if (cards.length) card(cards.slice(0, 8));
  /* v52: the job is done where you are — no jumping to another page unless you asked to go there ("افتح الدفتر") */
  const nav = () => { if (after) { after(); return; } if (view && goAsked) show(view, flash); else if (flash.length) show(null, flash); };
  if (false && fromVoice && !after) {
    /* keep listening a moment: if you carry on talking, the next request is caught too */
    const prev = pendingNav; pendingNav = view ? nav : (prev || null);
    setTimeout(() => { if (UI && !UI.w.hidden) listen({follow: true}); else goNow(); }, 450);
    return;
  }
  if (CONVO) { if (after || (view && goAsked)) pendingNav = () => { if (after) after(); else show(view, flash); }; return; }   /* talking: the panel stays; you move only if you asked to */   /* talking: the panel stays, any move waits for the end */
  later(nav, 5000, true);
}
function show(view, flash) {
  if (view === 'pantry') { if (E()) E().openPantry(); } else if (view) A.showView(view);
  if (!flash || !flash.length) return;
  setTimeout(() => {
    const nodes = [...document.querySelectorAll('#shopList li, .rlist li, .jar, .receipt li, #foodList li, .flist li, .food, .fcard')].filter(n => n.offsetParent);
    let first = null;
    flash.forEach(f => { const n = nodes.find(x => (x.dataset.n && sameName(x.dataset.n, f)) || (x.textContent || '').includes(f)); if (n) { n.classList.remove('vflash'); void n.offsetWidth; n.classList.add('vflash'); first = first || n; } });
    if (first) first.scrollIntoView({block: 'center', behavior: 'smooth'});
  }, 450);
}
function undo() {
  const u = UNDO; if (!u || u.hid !== curHid()) return false;
  const s = S(), cur = s.pantry || {}, old = u.pantry || {};
  if (E() && E().setStatus) new Set(Object.keys(cur).concat(Object.keys(old))).forEach(k => { const a = (old[k] || {}).s || 'ok', b = (cur[k] || {}).s || 'ok'; if (a !== b) E().setStatus(k, a); });
  if (window.Wallet) { if (u.wsnap) Wallet.restore(u.wsnap); else if ((u.wallet || []).length) Wallet.voiceUndo(u.wallet); }
  s.shop = u.shop || {items: [], note: ''}; s.shop.updated = Date.now();
  const now = s.plan[u.dk] || {};
  A.TYPE_KEYS.forEach(k => {
    if (JSON.stringify(now[k] || null) === JSON.stringify(u.plan[k] || null)) return;
    s.plan[u.dk] = s.plan[u.dk] || {};
    if (u.plan[k]) { s.plan[u.dk][k] = u.plan[k]; A.save(); if (T()) T().mealCooked(k); }
    else { delete s.plan[u.dk][k]; A.save(); const h = curHid(); if (h && window.Cloud) Cloud.queue({key: 'meal:' + u.dk + ':' + k, method: 'DELETE', path: '/rest/v1/meals?house_id=eq.' + h + '&day=eq.' + u.dk + '&type=eq.' + k}); }
  });
  A.save(); A.render(); if (T()) T().shopChanged(curHid());
  UNDO = null; return true;
}
/* finish a job that was meant for another house (we just switched to it) */
function pendingJob() {
  let j = null; try { j = JSON.parse(localStorage.getItem('aklatna-ai-pending')); localStorage.removeItem('aklatna-ai-pending'); } catch (e) {}
  if (!j || Date.now() - j.at > 90e3 || j.hid !== curHid()) return;
  open({listen: false}); exec(j.acts, j.msg);
}
/* ---------- open / close ---------- */
function open(o) {
  o = o || {}; const u = build();
  u.hs.textContent = (S().link && X().houseLabel) ? X().houseLabel(S().link.house_id) : '';
  if (u.w.hidden) hello();
  u.w.hidden = false; document.body.classList.add('voice-open');
  prefetchTok();
  status(CAN_HEAR() ? 'اضغط على المايك واحكي' : 'اكتب طلبك تحت ⌨️');
  if (!CAN_HEAR()) u.w.querySelector('.vtype').hidden = false;
  if (o.listen !== false && CAN_HEAR() && !(Ls && !Ls.over)) listen();
}
function close() { dropTap(); WAIT = null; follows = 0; if (!UI) return; clearTimeout(goT); stopListen(); try { speechSynthesis.cancel(); } catch (e) {} UI.w.hidden = true; UI.w.classList.remove('vmini'); document.body.classList.remove('voice-open'); }

/* floating mic on every screen: one tap opens and starts listening; a quick second tap is ignored */
const fab = el('button'); fab.id = 'vFab'; fab.type = 'button'; fab.setAttribute('aria-label', 'مساعد زيتونة'); fab.append(micSvg());
fab.addEventListener('click', async e => { e.preventDefault(); const t = Date.now(); if (t - lastTap < 900) return; lastTap = t;
  /* v72: in the phone app, the mic is the phone's own live voice (the island at the camera); the web window only if it can't */
  const nak = NP('Aklatna');
  if (nak && nak.startVoice) { try { const r = await nak.startVoice(); if (r && r.ok) return; } catch (err) {} }
  open({listen: true}); });
document.body.append(fab);

/* the old always-on notification is gone: clear any that an older version left behind */
(async () => { try { const reg = await navigator.serviceWorker.ready; (await reg.getNotifications({tag: 'mic'})).forEach(n => n.close()); } catch (e) {} })();
try { localStorage.removeItem('aklatna-micnote'); } catch (e) {}
if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', e => { const d = e.data || {}; if (d.type === 'voice') open({listen: true}); });
let go = ''; try { go = sessionStorage.getItem('aklatna-go') || ''; } catch (e) {}
if (go === 'voice' || location.hash === '#voice') { try { sessionStorage.removeItem('aklatna-go'); } catch (e) {} if (location.hash === '#voice') try { history.replaceState(null, '', location.pathname + '#home'); } catch (e) {} setTimeout(() => open({listen: true}), 300); }

/* opened from a home-screen widget, a card, the side tab or the list notification (real app).
   format: "what[:meal][@house]" — e.g. "shop@123", "random:lunch", "reveal:dinner@123" */
const goTo = g => {
  g = String(g || ''); if (!g) return;
  /* v70: the new pages (a shared YouTube link, a timer, a reminder) */
  if (/^(recipe|recipeurl)=|^(timers|prices|chefs|ai|voice-pick)$/.test(g)) { close(); A.showView(g); return; }
  /* v72: "shop!بندورة" = open the list and light up that row; "wallet" lights up the newest line */
  let glow = ''; { const bi = g.indexOf('!'); if (bi > 0) { glow = g.slice(bi + 1); g = g.slice(0, bi); } }
  if (g === 'offline') { close(); if (window.OfflineQ) setTimeout(() => OfflineQ.open(), 300); return; }
  /* v73: a question to confirm, inside the app: go to the page, light up what it's about, a panel in the middle */
  if (g === 'confirm_close') { const d = document.getElementById('v73conf'); if (d) d.remove(); return; }
  if (g === 'confirm') {
    let q = {}; try { q = JSON.parse(glow); } catch (e) {}
    close(); if (q.page) A.showView(q.page);
    const P = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Aklatna;
    setTimeout(() => {
      const names = (q.list || []).map(String);
      const rows = q.page === 'shop' ? [...document.querySelectorAll('#shopList li')].filter(li => names.some(n => n && li.textContent.includes(n))) : [];
      rows.forEach(r => { r.classList.remove('v72glow'); void r.offsetWidth; r.classList.add('v72glow'); });
      if (rows[0]) try { rows[0].scrollIntoView({block: 'center', behavior: 'smooth'}); } catch (e) {}
      const old = document.getElementById('v73conf'); if (old) old.remove();
      const ov = el('div', 'v73conf'); ov.id = 'v73conf';
      const box = el('div', 'v73box');
      const ok = el('button', 'v73ok', 'أكّد'), no = el('button', 'v73no', 'لا'); ok.type = no.type = 'button';
      const answer = yes => { ov.remove(); try { P && P.confirmAnswer && P.confirmAnswer({yes}); } catch (e) {} };
      ok.onclick = () => answer(true); no.onclick = () => answer(false);
      const btns = el('div', 'v73btns'); btns.append(ok, no);
      box.append(el('div', 'v73ic', '🫒'), el('b', null, q.q || 'أأكّد؟'), names.length ? el('small', null, names.slice(0, 4).join(' · ') + (names.length > 4 ? ' و' + (names.length - 4) + ' كمان' : '')) : '', btns, el('p', 'v73hint', '🎤 أو احكي «آه» أو «لا»'));
      ov.append(box); document.body.append(ov);
      ov.addEventListener('click', e => { if (e.target === ov) answer(false); });
    }, 380);
    return;
  }
  /* v73: «اختارلي غدا» said inside the app: the big wheel turns here and lands on what was chosen */
  if (g === 'wheel') {
    const [type, food] = glow.split('!'); close(); A.showView('home');
    setTimeout(() => { try { window.Wheel && Wheel.spin(type || 'lunch', {target: food || '', voice: true}); } catch (e) {} }, 350);
    return;
  }
  if (g === 'shop' || g === 'wallet') {
    close(); A.showView(g);
    setTimeout(() => {
      let row = null;
      if (g === 'shop') row = [...document.querySelectorAll('#shopList li')].find(li => glow && li.textContent.includes(glow)) || null;
      else row = document.querySelector('.wr');
      if (row) { row.classList.remove('v72glow'); void row.offsetWidth; row.classList.add('v72glow'); try { row.scrollIntoView({block: 'center', behavior: 'smooth'}); } catch (e) {} }
    }, 450);
    return;
  }
  const [cmd0, hid] = g.split('@'), [v, k0] = cmd0.split(':');
  if (hid && hid !== curHid() && T() && T().goHouse) { try { sessionStorage.setItem('aklatna-go2', cmd0); } catch (e) {} T().goHouse(hid, '#home'); return; }
  const k = A.TYPES[k0] ? k0 : nowType();
  if (v === 'voice') { open({listen: true}); return; }
  close();
  switch (v) {
    case 'random': A.showView('home'); A.randomPick(k, false, {voice: true}); return;
    case 'wheel': A.showView('home'); if (E()) E().openWheel(k); return;
    case 'hand': A.showView('home'); A.openChoose(k); return;
    case 'closed': A.showView('home'); if (E()) E().openClosed(k); return;
    case 'reveal': A.showView('home'); setTimeout(() => A.cook(k), 300); return;
    case 'react': A.showView('home'); if (T() && T().openReact) T().openReact(k, true); return;
    case 'wish': A.showView('home'); if (T() && T().openWish) T().openWish(); return;
    case 'pantry': A.showView('shop'); if (E()) E().openPantry(); return;
    case 'wallet-stats': if (window.Wallet) Wallet.showTab('stats'); A.showView('wallet'); return;
    case 'wallet-export': A.showView('wallet'); if (window.Wallet) setTimeout(() => Wallet.exportNow(), 300); return;
    case 'invite': A.showView('home'); if (T() && T().openInvite) T().openInvite(); return;
    case 'treat': A.showView('home'); if (T() && T().openTreat) T().openTreat(); return;
    case 'order': A.showView('shop'); if (A.openShop) A.openShop(); return;
    case 'send_meals': A.showView('home'); if (A.sendMeals) A.sendMeals(); return;
  }
  A.showView(['home', 'shop', 'wallet', 'days', 'foods', 'house'].includes(v) ? v : 'home');
};
try { const g2 = sessionStorage.getItem('aklatna-go2'); if (g2) { sessionStorage.removeItem('aklatna-go2'); setTimeout(() => goTo(g2), 800); } } catch (e) {}
const NAK = NP('Aklatna');
if (NAK) { try { NAK.addListener('open', d => goTo(d && d.go)); NAK.pending().then(d => { if (d && d.go) setTimeout(() => goTo(d.go), 400); }).catch(() => {}); } catch (e) {} }
setTimeout(pendingJob, 900);
/* the house was switched in place (no reload): finish what was waiting for that house */
window.addEventListener('aklatna:house', () => {
  setTimeout(pendingJob, 250);
  try { const g2 = sessionStorage.getItem('aklatna-go2'); if (g2) { sessionStorage.removeItem('aklatna-go2'); setTimeout(() => goTo(g2), 300); } } catch (e) {}
});
window.Voice = {NATIVE, NP, open, close, handle, norm, exec, ctx, chime, listen, goTo, finish: () => finish(), dropToken: () => { TOK = null; }};
})();
