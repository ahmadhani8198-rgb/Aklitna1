/* أكلتنا v32 — مساعد صوتي ذكي: بتحكي بأي شكل، Gemini بيفهم، التطبيق بينفّذ فوراً، صوت «تِنّ» وبينقلك عالشاشة اللي تغيّرت */
(function () {
'use strict';
const A = window.App, el = A.el, S = () => A.S;
const T = () => window.Together, E = () => window.Extras, X = () => (window.Together && Together.X) || {};
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
/* inside the real Android app (Capacitor) we use the phone's own microphone + a truly pinned notification */
const CAP = window.Capacitor, NATIVE = !!(CAP && CAP.isNativePlatform && CAP.isNativePlatform());
const NPC = {};
const NP = n => { if (!NATIVE) return null; if (NPC[n]) return NPC[n]; try { NPC[n] = (CAP.Plugins && CAP.Plugins[n]) || (CAP.registerPlugin ? CAP.registerPlugin(n) : null); } catch (e) { NPC[n] = null; } return NPC[n]; };
const CAN_HEAR = () => !!(SR || NP('SpeechRecognition'));
const COOKS = ['wife', 'daughter'];
const isCook = () => !A.eater();

/* ---------- Arabic text helpers ---------- */
const norm = s => (' ' + String(s || '') + ' ').replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
  .replace(/[.,،؛;:!?؟"'()\-]/g, ' ').replace(/\s+/g, ' ');
const has = (t, re) => re.test(t);
const TYPE_WORDS = [['lunch', /(غدا|غداء|الغدا|غدانا|الظهر)/], ['dinner', /(عشا|عشاء|العشا|عشانا|الليله|المسا)/], ['sweet', /(حلو|الحلو|حلويات|تحليه|تحلايه)/]];
const typeIn = t => { for (const [k, re] of TYPE_WORDS) if (re.test(t)) return k; return null; };
const nowType = () => (window.Home && Home.nowType) ? Home.nowType() : (new Date().getHours() < 15 ? 'lunch' : 'dinner');
const TN = k => A.TYPES[k].n;
const day = () => A.keyOf(A.mealDate());
const entry = k => (S().plan[day()] || {})[k];

/* find known names inside a sentence: longest first, no overlaps */
function findNames(text, names) {
  let t = text; const out = [];
  const cands = [];
  names.forEach(n => {
    const b = norm(n).trim(); if (!b) return;
    const w = b.split(' ').map(x => x.replace(/^ال(?=..)/, '')), v = new Set([b]);
    /* every word may come with or without "ال": رز بسمتي = الرز البسمتي, زيت زيتون = زيت الزيتون */
    if (w.length <= 3) for (let m = 0; m < (1 << w.length); m++) v.add(w.map((x, i) => (m >> i) & 1 ? 'ال' + x : x).join(' '));
    v.forEach(x => cands.push([x, n]));
  });
  cands.sort((a, b) => b[0].length - a[0].length);
  for (const [v, n] of cands) {
    const re = new RegExp('(^|\\s)(و|ب|ل|عال|عل|لل)?' + v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=\\s|$)');
    const m = re.exec(t);
    if (m && !out.includes(n)) { out.push(n); t = t.slice(0, m.index) + ' ' + '#'.repeat(m[0].length) + ' ' + t.slice(m.index + m[0].length); }
  }
  return {found: out, rest: t};
}
const STOP = new Set('ناقص ناقصنا نقص ليهم الهم لهم عليهم طلب الطلب عالطلب للطلب ضيفلي ضيفيلي زيدلي حطلي خالص خالصه خلصان خلصانه مافيش مافش موجود مش ضايل فاضي فضي اعمل اعملي لي الي فش عنا طلبيه اطلب اطلبي اطلبلي زيدي ضيفي حطي اكتبي سجل سجلي جيبي بدك بدها و في ما من على عال على ع ال هو هي انا احنا اليوم كمان شوي بدي بدنا خلص خلصت خلصو خلصوا قرب يخلص بدو ما في ضل الطلبيه للطلبيه عالطلبيه زيد ضيف حط اكتب جيب جيبلنا جيبلي المخزن للمخزن عندنا عنا كله الكل كل اشي شي يا اللي هاد هدا هاي هذا هذه منه منها و كمان لازم'.split(' '));
let RAWMAP = {};
function leftovers(rest) {
  return rest.replace(/#+/g, '|').split(/\s+و\s*|\||،|\s+كمان\s+/).map(x => x.trim().split(' ').map(w => w.replace(/^و(?=..)/, '')).filter(w => w && !STOP.has(w) && !/^#/.test(w)).map(w => (RAWMAP[w] || w).replace(/^و(?=...)/, '').replace(/^ال(?=..)/, '')).join(' ')).filter(x => x.length > 1 && x.split(' ').length <= 3);
}
const pantryNames = () => (E() && E().items ? E().items().map(x => x.n) : []);
const foodNames = () => S().foods.map(f => f.name);
const emo = n => (E() && E().itemEmo ? E().itemEmo(n) : '🛒');
const listTxt = a => a.length <= 1 ? a.join('') : a.slice(0, -1).join('، ') + ' و' + a[a.length - 1];

/* ---------- UI ---------- */
const st = document.createElement('style');
st.textContent = `
#voiceUI{position:fixed;inset:0;z-index:90;display:flex;flex-direction:column;background:linear-gradient(180deg,#FFF8F0 0%,#FDEFE2 55%,#FBE6D6 100%);padding:calc(10px + env(safe-area-inset-top,0px)) max(16px,env(safe-area-inset-right,0px)) calc(14px + env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px));direction:rtl}
#voiceUI[hidden]{display:none!important}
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
#voiceUI .vkb{border:0;background:none;color:var(--soft);font-weight:700;font-size:13px}
#vFab{position:fixed;z-index:40;left:max(16px,env(safe-area-inset-left,0px));bottom:calc(104px + env(safe-area-inset-bottom,0px));width:58px;height:58px;border-radius:50%;border:0;background:linear-gradient(180deg,#5A9A36,#3E7522);color:#fff;box-shadow:0 5px 0 #2F5E18,0 10px 20px rgba(62,117,34,.35);display:grid;place-items:center}
#vFab svg{width:28px;height:28px}
body.sheet-open #vFab,body:has(dialog[open]) #vFab,body:has(.fsheet:not([hidden])) #vFab{display:none}
@keyframes vring{0%{transform:scale(.7);opacity:.9}100%{transform:scale(1.35);opacity:0}}
@keyframes vin{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
`;
document.head.append(st);
const micSvg = () => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('fill', 'none'); s.setAttribute('stroke', 'currentColor'); s.setAttribute('stroke-width', '2'); s.setAttribute('stroke-linecap', 'round'); s.setAttribute('stroke-linejoin', 'round'); s.innerHTML = '<path d="M9 2m0 3a3 3 0 0 1 3 -3h0a3 3 0 0 1 3 3v5a3 3 0 0 1 -3 3h0a3 3 0 0 1 -3 -3z"/><path d="M5 10a7 7 0 0 0 14 0"/><path d="M8 21l8 0"/><path d="M12 17l0 4"/>'; return s; };

let UI = null, rec = null, listening = false, gotFinal = false;
function build() {
  if (UI) return UI;
  const w = el('div'); w.id = 'voiceUI'; w.hidden = true; w.setAttribute('role', 'dialog'); w.setAttribute('aria-label', 'مساعد أكلتنا');
  const top = el('div', 'vtop'), h = el('h2', null, '🎤 مساعد أكلتنا'), hs = el('small'); h.append(hs);
  const tts = el('button', 'vib'); tts.type = 'button'; tts.setAttribute('aria-label', 'صوت الرد');
  const ttsOn = () => { try { return localStorage.getItem('aklatna-tts') !== 'off'; } catch (e) { return true; } };
  tts.textContent = ttsOn() ? '🔊' : '🔇';
  tts.onclick = () => { try { localStorage.setItem('aklatna-tts', ttsOn() ? 'off' : 'on'); } catch (e) {} tts.textContent = ttsOn() ? '🔊' : '🔇'; if (!ttsOn()) try { speechSynthesis.cancel(); } catch (e) {} };
  const x = el('button', 'vib', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'سكّر'); x.onclick = () => close();
  top.append(h, x);
  const log = el('div', 'vlog'); log.setAttribute('aria-live', 'polite');
  const sug = el('div', 'vsug');
  const bot = el('div', 'vbot'), stat = el('div', 'vstat', ''), ow = el('div', 'vorbw');
  const orb = el('button', 'vorb'); orb.type = 'button'; orb.setAttribute('aria-label', 'احكي'); orb.append(micSvg());
  orb.onclick = () => listening ? stopListen() : listen();
  ow.append(el('i'), el('i'), el('i'), orb);
  const kb = el('button', 'vkb', '⌨️ اكتب بدل ما تحكي'); kb.type = 'button';
  const tp = el('form', 'vtype'); tp.hidden = true;
  const inp = el('input'); inp.type = 'text'; inp.placeholder = 'مثلاً: خلص الكمون والرز'; inp.autocomplete = 'off'; inp.id = 'vText';
  const send = el('button', null, 'نفّذ'); send.type = 'submit'; tp.append(inp, send);
  tp.onsubmit = e => { e.preventDefault(); const v = inp.value.trim(); if (!v) return; inp.value = ''; handle(v); };
  kb.onclick = () => { tp.hidden = !tp.hidden; if (!tp.hidden) inp.focus(); };
  bot.append(stat, ow, kb, tp);
  w.append(top, log, sug, bot); document.body.append(w);
  UI = {w, log, sug, stat, hs, orb, tts: ttsOn};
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
  bubble(text, 'ai', opts.err ? 'err' : '');
  chime(!opts.err);
}
/* no talking: a short sound + a small buzz tell you it understood (or not) */
let actx = null;
function chime(ok) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === 'suspended') actx.resume();
    const notes = ok ? [[880, 0], [1320, .09]] : [[330, 0], [262, .16]];
    notes.forEach(([f, at]) => {
      const o = actx.createOscillator(), g = actx.createGain(), t0 = actx.currentTime + at;
      o.type = ok ? 'sine' : 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(ok ? .22 : .25, t0 + .015); g.gain.exponentialRampToValueAtTime(0.0001, t0 + (ok ? .22 : .2));
      o.connect(g).connect(actx.destination); o.start(t0); o.stop(t0 + .25);
    });
  } catch (e) {}
  try { navigator.vibrate && navigator.vibrate(ok ? 25 : [40, 60, 40]); } catch (e) {}
}
function status(t, live) { const u = build(); u.stat.textContent = t; u.stat.classList.toggle('live', !!live); }
let goT = null;
function later(fn, ms) { clearTimeout(goT); goT = setTimeout(() => { close(); fn(); }, ms || 1700); }

/* ---------- listening ---------- */
async function listenNative() {
  const u = build(), R = NP('SpeechRecognition');
  try {
    const p = await R.requestPermissions(); if (p && p.speechRecognition && p.speechRecognition !== 'granted') { status('اسمح للتطبيق يستعمل المايك 🎤'); return; }
    try { speechSynthesis.cancel(); } catch (e) {}
    listening = true; u.w.classList.add('on'); status('عم بسمعك… احكي', true); if (window.Home && Home.tick) Home.tick();
    const r = await R.start({language: 'ar-JO', maxResults: 3, partialResults: false, popup: false});
    listening = false; u.w.classList.remove('on');
    const m = (r && r.matches) || [];
    if (m.length) handle(m[0], m.slice(1)); else status('ما سمعت إشي، اضغط وجرّب كمان مرة 🎤');
  } catch (e) {
    listening = false; u.w.classList.remove('on');
    status(/permission/i.test(String(e && e.message)) ? 'اسمح للتطبيق يستعمل المايك 🎤' : 'ما سمعت منيح، اضغط وجرّب كمان مرة 🎤');
  }
}
function listen() {
  const u = build();
  if (NP('SpeechRecognition')) { listenNative(); return; }
  if (!SR) { status('الجهاز ما بيدعم الحكي هون، اكتب تحت ⌨️'); u.w.querySelector('.vtype').hidden = false; return; }
  if (!navigator.onLine) { status('بدّه نت حتى يفهم الصوت، بتقدر تكتب ⌨️'); u.w.querySelector('.vtype').hidden = false; return; }
  try { speechSynthesis.cancel(); } catch (e) {}
  try { rec && rec.abort(); } catch (e) {}
  rec = new SR(); rec.lang = 'ar-JO'; rec.interimResults = true; rec.maxAlternatives = 3; rec.continuous = false;
  gotFinal = false; let live = null;
  rec.onstart = () => { listening = true; u.w.classList.add('on'); status('عم بسمعك… احكي', true); if (window.Home && Home.tick) Home.tick(); };
  rec.onresult = ev => {
    let txt = ''; for (let i = ev.resultIndex; i < ev.results.length; i++) txt += ev.results[i][0].transcript;
    if (!live) live = bubble('…', 'me'); live.textContent = txt;
    const last = ev.results[ev.results.length - 1];
    if (last.isFinal) { gotFinal = true; const alts = [...last].map(a => a.transcript); live.remove(); live = null; handle(alts[0], alts.slice(1)); }
  };
  rec.onerror = e => {
    listening = false; u.w.classList.remove('on');
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') status('اضغط على المايك وبلّش احكي 🎤');
    else if (e.error === 'no-speech') status('ما سمعت إشي، جرّب كمان مرة 🎤');
    else if (e.error === 'network') status('في مشكلة بالنت، جرّب تكتب ⌨️');
    else if (e.error !== 'aborted') status('صار إشي غلط، اضغط وجرّب كمان مرة');
  };
  rec.onend = () => { listening = false; u.w.classList.remove('on'); if (live) { const t = live.textContent; live.remove(); if (t && t !== '…' && !gotFinal) handle(t); } if (!gotFinal && u.stat.textContent === 'عم بسمعك… احكي') status('اضغط على المايك واحكي'); };
  try { rec.start(); } catch (e) { status('اضغط على المايك وبلّش احكي 🎤'); }
}
function stopListen() { try { rec && rec.stop(); } catch (e) {} try { const R = NP('SpeechRecognition'); if (R && listening) R.stop(); } catch (e) {} }

/* ---------- understanding & doing ---------- */
const REASONS = [[/راحه|تعبان|تعبانه|مرتاح|ارتاح/, '😴 راحة'], [/ضيوف|زوار|معزومين عنا|جايين/, '👨‍👩‍👧 ضيوف عندنا'], [/طلبنا|دليفري|توصيل|من برا|مطعم/, '🛵 طلبنا من برّا'], [/سندويش|ساندويش|خفيف|سندويشات/, '🥪 سندويش خفيف']];
function handle(raw, alts) {
  bubble(raw, 'me');
  status('');
  if (aiReady()) { brain(raw, alts || []); return; }
  rules(raw, alts);
}
function rules(raw, alts) {
  const tries = [raw].concat(alts || []);
  for (const r of tries) { if (run(norm(r), r)) return true; }
  say('ما فهمت عليك 🙈 عيدها بطريقة تانية', {err: true});
  return false;
}

/* ================= the smart brain (Gemini through our Supabase function) ================= */
const aiReady = () => !!(window.Cloud && Cloud.ready && Cloud.ready() && S().link && navigator.onLine && aiOff < Date.now());
let aiOff = 0, HIST = [], UNDO = null;
const P = () => (X().prof ? X().prof() : {map: {}, roles: {}, names: {}});
const curHid = () => S().link && S().link.house_id;
function ctx() {
  const s = S(), pf = P(), p = s.pantry || {};
  const today = {};
  A.TYPE_KEYS.forEach(k => { const e = entry(k); if (!e) return; today[k] = e.how === 'closed' ? 'المطبخ مسكّر' : e.how === 'invite' ? 'معزومين' : (A.eater() ? !e.hRevealed : (e.cooked === false && e.how === 'random')) ? 'secret' : e.food + (e.sides && e.sides.length ? ' + ' + e.sides.join(' و') : ''); });
  const foods = {}; (s.foods || []).forEach(f => { (foods[f.type] = foods[f.type] || []).push(f.name); });
  const d = new Date();
  return {
    now_meal: nowType(), time: d.getHours() + ':' + String(d.getMinutes()).padStart(2, '0'),
    me: {role: s.role, name: (X().myName && X().myName()) || ''},
    houses: Object.keys(pf.map || {}).map(id => ({id, name: X().houseLabel ? X().houseLabel(id) : id, my_role: pf.roles[id], current: id === curHid()})),
    shop_list: ((s.shop && s.shop.items) || []).map(i => ({n: i.t, q: i.q || null, u: i.u || null, done: !!i.done})),
    pantry_out: Object.keys(p).filter(k => p[k].s === 'out'), pantry_low: Object.keys(p).filter(k => p[k].s === 'low'),
    catalog: pantryNames().join('،'), foods, today, can_undo: !!UNDO
  };
}
async function brain(raw, alts) {
  const u = build(); u.w.classList.add('busy'); status('ثانية… 🤔', true);
  const think = bubble('…', 'ai', 'think');
  let res = null;
  try {
    res = await Promise.race([
      Cloud.req('POST', '/functions/v1/notify', {ai: true, text: raw, alts, ctx: ctx(), hist: HIST.filter(h => Date.now() - h.at < 6 * 60e3).map(h => ({u: h.u, a: h.a}))}),
      new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 15000))]);
  } catch (e) { res = {ok: false, err: 'net'}; }
  think.remove(); u.w.classList.remove('busy'); status('');
  if (!res || res.err) {
    if (['no_key', 'bad_key', 'limit'].includes(res && res.err)) aiOff = Date.now() + 10 * 60e3;   /* brain not set up: use the simple one for a while */
    rules(raw, alts); return;
  }
  HIST.push({u: raw, a: JSON.stringify({msg: res.msg, actions: res.actions}), at: Date.now()}); HIST = HIST.slice(-4);
  const acts = Array.isArray(res.actions) ? res.actions : [];
  if (res.ok === false || (!acts.length && !res.msg)) {
    /* the brain didn't get it: maybe the simple rules do */
    for (const r of [raw].concat(alts)) if (run(norm(r), r)) return;
    say(res.msg || 'ما فهمت عليك 🙈 عيدها', {err: true}); return;
  }
  const pf = P(), ids = Object.keys(pf.map || {});
  const changes = acts.some(a => !['go', 'switch', 'undo'].includes(a.do));
  let hid = res.house && pf.map[res.house] ? res.house : null;
  if (!hid && changes && ids.length > 1 && res.ask_house) { askHouse(ids, h => doAll(acts, h, res.msg)); return; }
  doAll(acts, hid, res.msg);
}
function askHouse(ids, cb) {
  bubble('لأي بيت؟ 🏠', 'ai'); chime(true);
  const c = el('div', 'vcard vhouses');
  ids.forEach(id => { const b = el('button', 'vgo', '🏠 ' + X().houseLabel(id)); b.type = 'button'; b.style.marginInlineStart = '0'; if (id === curHid()) b.style.background = 'var(--ink)'; b.onclick = () => { c.remove(); cb(id); }; c.append(b); });
  build().log.append(c); build().log.scrollTop = 1e6;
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
function exec(acts, msg) {
  const s = S(), dk = day();
  UNDO = acts.some(a => a.do === 'undo') ? UNDO : {shop: clone(s.shop), pantry: clone(s.pantry || {}), plan: clone(s.plan[dk] || {}), dk, hid: curHid()};
  let view = null, flash = [], shopTouched = false, cards = [], after = null;
  const meal = a => (A.TYPES[a.meal] ? a.meal : null) || nowType();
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
      case 'random': { const k = meal(a); after = () => A.randomPick(k); break; }
      case 'wheel': { const k = meal(a); after = () => E().openWheel(k); break; }
      case 'reveal': { const k = meal(a); after = () => A.cook(k); break; }
      case 'close': { const k = meal(a); if (E()) E().closeKitchen(k, String(a.reason || 'راحة').slice(0, 30)); view = 'home'; break; }
      case 'nudge': { const k = meal(a); if (T()) T().nudge(k); break; }
      case 'wish': after = () => T() && T().openWish && T().openWish(); break;
      case 'treat': after = () => T() && T().openTreat && T().openTreat(); break;
      case 'go': view = ['home', 'shop', 'days', 'foods', 'house', 'pantry'].includes(a.to) ? a.to : 'home'; break;
      case 'switch': { const h = a.house || a.id; if (h && P().map[h] && h !== curHid()) after = () => T().switchTo(h, '#home'); break; }
      case 'undo': if (!undo()) { say('ما في إشي أرجّعه', {err: true}); return; } view = 'shop'; break;
    }
  }
  if (shopTouched) { A.save(); A.render(); if (T()) { if (isCook()) T().shopSent(); else T().shopChanged(curHid()); } }
  say(msg || 'تمام ✅');
  if (cards.length) card(cards.slice(0, 8));
  later(() => { if (after) { after(); return; } if (view) show(view, flash); }, cards.length ? 1400 : 1000);
}
function show(view, flash) {
  if (view === 'pantry') { if (E()) E().openPantry(); } else A.showView(view);
  if (!flash || !flash.length) return;
  setTimeout(() => {
    const nodes = [...document.querySelectorAll('#shopList li, .rlist li, .jar, .receipt li')].filter(n => n.offsetParent);
    let first = null;
    flash.forEach(f => { const n = nodes.find(x => (x.dataset.n && sameName(x.dataset.n, f)) || (x.textContent || '').includes(f)); if (n) { n.classList.remove('vflash'); void n.offsetWidth; n.classList.add('vflash'); first = first || n; } });
    if (first) first.scrollIntoView({block: 'center', behavior: 'smooth'});
  }, 450);
}
function undo() {
  const u = UNDO; if (!u || u.hid !== curHid()) return false;
  const s = S(), cur = s.pantry || {}, old = u.pantry || {};
  if (E() && E().setStatus) new Set(Object.keys(cur).concat(Object.keys(old))).forEach(k => { const a = (old[k] || {}).s || 'ok', b = (cur[k] || {}).s || 'ok'; if (a !== b) E().setStatus(k, a); });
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
function run(t, raw) {
  RAWMAP = {}; String(raw || '').replace(/[\u064B-\u0652\u0640]/g, '').split(/[\s،,.!?؟]+/).forEach(w => { if (w) { const k = norm(w).trim(); RAWMAP[k] = w; RAWMAP[k.replace(/^و/, '')] = w.replace(/^و/, ''); } });
  const type = typeIn(t);
  /* help */
  if (has(t, /(شو بتقدر|شو بتعمل|ساعدني|كيف بستعمل|مساعده)/)) {
    say(isCook() ? 'بقدر أختارلك أكلة، أسكّر المطبخ، أفتح العجلة، أزيد عالطلبية، أعلّم شو خلص بالمطبخ، وأحكيلك شو ناقص. احكي طبيعي.' : 'بقدر أحكيلك شو في أكل، أكشفلك الأكلة، أقرالك الطلبية، وأعلّم شو جبت. احكي طبيعي.');
    return true;
  }
  /* switch house */
  if (has(t, /(بيت (ال)?اهل|بيت اهلي|عند اهلي|بيت ابوي|بيتي|بيتنا)/) && has(t, /(روح|افتح|حولني|انقلني|خدني|ودّيني|وديني|بدي)/)) {
    const P = X().prof ? X().prof() : {map: {}, roles: {}}, ids = Object.keys(P.map || {});
    if (ids.length < 2) { say('في بيت واحد بس على هالجوال 🏠'); return true; }
    const fam = has(t, /اهل|ابوي/), hid = ids.find(h => fam ? ['son', 'daughter'].includes(P.roles[h]) : !['son', 'daughter'].includes(P.roles[h]));
    if (!hid) { say('ما لقيت هالبيت على الجوال'); return true; }
    say('رايحين على ' + X().houseLabel(hid) + ' 🏠'); later(() => T().switchTo(hid, '#home'), 1200); return true;
  }
  /* bought (the one who shops) */
  if (has(t, /(جبت|اشتريت|جبتهم|جبتها)/)) {
    const sh = S().shop || {items: []}, left = (sh.items || []).filter(i => !i.done);
    if (!left.length) { say('ما في طلبية مفتوحة هلأ 👌'); return true; }
    let got = [];
    if (has(t, /(كل اشي|كلهم|كلها|الكل|كل الطلبيه|كل الاغراض)/)) got = left;
    else { const f = findNames(t, left.map(i => i.t)).found; got = left.filter(i => f.includes(i.t)); }
    if (!got.length) { say('ما لقيت هالأغراض بالطلبية. الباقي: ' + listTxt(left.map(i => i.t))); return true; }
    got.forEach(i => { i.done = true; delete i.st; });
    A.save(); if (T()) T().shopChanged(S().link && S().link.house_id); A.render();
    const rest = left.length - got.length;
    say('تمام ✅ علّمت ' + listTxt(got.map(i => i.t)) + (rest ? '. ضل ' + rest : '. خلصت الطلبية كلها، يسلمو إيديك'));
    card(got.map(i => ({e: emo(i.t), t: i.t})), () => A.showView('shop'), 'الطلبية ←');
    later(() => A.showView('shop'), 2600); return true;
  }
  /* something ran out / is running low */
  const outW = /(خلص|خلصت|خلصو|خلصوا|خالص|خالصه|خلصان|خلصانه|ما ?في|مافيش|ما ?فش| فش |ما ?ضل|مش ضايل|ما ?عاد في|نفذ|نفد|فضي|فاضي|مش موجود|ناقص|ناقصنا|نقص)/, lowW = /(قرب يخلص|قربت تخلص|قرب|بدو يخلص|قليل|ضل شوي|شوي)/;
  if ((has(t, outW) || has(t, lowW)) && !has(t, / (شو|ايش|وين)( |$)/) && !has(t, /(الطبخ|خلصت الطبخ)/)) {
    const pn = pantryNames(), r = findNames(t, pn);
    const extra = leftovers(r.rest).filter(x => !foodNames().some(f => norm(f).trim() === x));
    const items = r.found.concat(extra);
    if (!items.length) return false;
    const status = has(t, lowW) && !has(t, /( خلص | خلصت | خلصو | خلصوا | ما ?في | فش | ما ?ضل | خالص )/) ? 'low' : 'out';
    if (!E() || !E().setStatus) return false;
    items.forEach(n => { const it = E().items().find(x => x.n === n); E().setStatus(n, status, it ? it.c : '➕ أصنافنا', !it); });
    const word = status === 'out' ? 'خلص' : 'قرّب يخلص';
    say('سجّلت إنه ' + word + ': ' + listTxt(items) + '، وراحوا عالطلبية 🛒' + (X().linked && X().linked() ? ' وبيوصل الخبر لحاله.' : ''));
    card(items.map(n => ({e: emo(n), t: n})), () => A.showView('shop'), 'الطلبية ←');
    return true;
  }
  /* add to the shopping list */
  if ((has(t, /(زيد|زيدي|ضيف|ضيفي|حط|حطي|اكتب|اكتبي|سجل|سجلي|جيبلنا|جيبلي|جيب|بدنا|اعمل|اعملي|اعملي لي|اعمل لي)/) && has(t, /(طلبيه|مشتريات|لستة|ليسته|السوق|الدكانه| الطلب | عالطلب | للطلب )/)) || has(t, /^ (جيب|جيبلنا|جيبلي|بدنا|اطلب|اطلبي|اطلبلي|اطلبيلي)/) || (has(t, /^ (بدي|ناقصنا|ناقص)/) && findNames(t, pantryNames()).found.length && !findNames(t, foodNames()).found.length)) {
    const pn = pantryNames(), r = findNames(t, pn), items = r.found.concat(leftovers(r.rest).filter(x => !/(طلبيه|مشتريات|ليسته|لستة|السوق|الدكانه)/.test(x)));
    if (!items.length) return false;
    const s = S(); s.shop = s.shop && s.shop.items ? s.shop : {items: [], note: ''};
    items.forEach(n => { if (!s.shop.items.some(i => i.t === n && !i.done)) s.shop.items.push({t: n, done: false, at: Date.now(), n: s.shop.notifiedAt ? 1 : 0}); });
    s.shop.updated = Date.now(); A.save(); A.render();
    if (T() && isCook()) T().shopSent();
    say('زدت عالطلبية: ' + listTxt(items) + ' 🛒');
    card(items.map(n => ({e: emo(n), t: n})), () => A.showView('shop'), 'الطلبية ←');
    later(() => A.showView('shop'), 2600); return true;
  }
  /* send the list */
  if (has(t, /(ابعت|ابعتي|ارسل|ارسلي|بعتها|ابعتها)/) && has(t, /(طلبيه|مشتريات|ليسته)/)) {
    if (!isCook()) { say('الطلبية بتبعتها ست الكل 😉'); return true; }
    if (T()) T().shopSent(); say('بعتت الطلبية 🛒'); later(() => A.showView('shop'), 1800); return true;
  }
  /* questions */
  if (has(t, / (شو|ايش|ايه|وش|قديش|شوه|شو في|في اشي)( |$)/) || has(t, /[؟?]/.test(raw) ? /./ : /^$/)) {
    if (has(t, /(ناقص|خالص|خلص|بدنا من|مش موجود)/)) {
      const p = S().pantry || {}, out = Object.keys(p).filter(k => p[k].s === 'out'), low = Object.keys(p).filter(k => p[k].s === 'low');
      if (!out.length && !low.length) { say('كل إشي موجود بالمطبخ 👌'); return true; }
      say((out.length ? 'خلص: ' + listTxt(out) + '. ' : '') + (low.length ? 'قرّب يخلص: ' + listTxt(low) + '.' : ''));
      card(out.concat(low).map(n => ({e: emo(n), t: n})), () => E() && E().openPantry(), 'رفّ المطبخ ←');
      return true;
    }
    if (has(t, /(طلبيه|بالطلبيه|مشتريات|اجيب|بدي اجيب|من السوق|الدكانه)/)) {
      const left = ((S().shop && S().shop.items) || []).filter(i => !i.done);
      if (!left.length) { say('ما في طلبية هلأ 👌'); return true; }
      say('بالطلبية ' + left.length + ': ' + listTxt(left.map(i => i.t)));
      card(left.map(i => ({e: emo(i.t), t: i.t})), () => A.showView('shop'), 'الطلبية ←');
      return true;
    }
    if (has(t, /(اكل|غدا|عشا|حلو|طابخ|طابخين|طبخ|طبختي|نوكل|ناكل|السفره)/)) {
      const ks = type ? [type] : A.TYPE_KEYS, parts = [], cards = [];
      ks.forEach(k => {
        const e = entry(k);
        if (!e) { parts.push(TN(k) + ': لسا ما انختار'); return; }
        if (e.how === 'closed') { parts.push(TN(k) + ': المطبخ مسكّر' + (e.meta && e.meta.reason ? ' (' + e.meta.reason + ')' : '')); return; }
        if (e.how === 'invite') { parts.push(TN(k) + ': معزومين عند ' + ((e.meta && e.meta.host) || 'الأهل')); return; }
        const secret = A.eater() ? !e.hRevealed : (e.cooked === false && e.how === 'random');
        if (secret) { parts.push(TN(k) + ': مفاجأة 🤫'); return; }
        parts.push(TN(k) + ': ' + e.food); const f = A.findFood(e.food), src = f && A.imgOf(f); if (src) cards.push({img: src});
      });
      say(parts.join('. '));
      const gift = ks.find(k => { const e = entry(k); return e && A.eater() && !e.hRevealed && !['closed', 'invite', 'treat'].includes(e.how); });
      if (gift) card([{e: '🎁', t: 'في مفاجأة بال' + TN(gift)}], () => A.cook(gift), 'اكشفها ←');
      else if (cards.length) card(cards, () => A.showView('home'), 'اليوم ←');
      return true;
    }
  }
  /* reveal */
  if (has(t, /(اكشف|اكشفها|اكشفلي|فرجيني الاكله|شو طبختلي)/)) {
    const ks = type ? [type] : A.TYPE_KEYS;
    const k = ks.find(x => { const e = entry(x); return e && (A.eater() ? !e.hRevealed : e.cooked === false && e.how === 'random') && !['closed', 'invite', 'treat'].includes(e.how); });
    if (!k) { say('ما في إشي مخبّى هلأ 👀'); return true; }
    say('يلا نكشف ال' + TN(k) + ' 🎉'); later(() => A.cook(k), 900); return true;
  }
  if (isCook()) {
    /* kitchen closed */
    if (has(t, /(مسكر|مسكره|سكري المطبخ|سكر المطبخ|مش طابخه|مش طابخ|ما رح اطبخ|مش رح اطبخ|ما بدي اطبخ|بلا طبخ|ما في طبخ)/)) {
      const k = type || nowType(); if (entry(k) && !['closed'].includes(entry(k).how) && !has(t, /(غير|بدل)/)) { /* still allowed: overwrite */ }
      const rs = REASONS.find(([re]) => re.test(t));
      if (!rs) { say('ليش المطبخ مسكّر؟ اختار السبب 👇'); later(() => E().openClosed(k), 1400); return true; }
      E().closeKitchen(k, rs[1]); say('سكّرت المطبخ لل' + TN(k) + ' (' + rs[1] + ') وبلّغت البيت 🚫'); later(() => A.showView('home'), 2000); return true;
    }
    /* family wheel */
    if (has(t, /(عجله|العجله|الدولاب)/)) {
      const k = type || nowType(); say('فاتحين عجلة ال' + TN(k) + ' 🎡'); later(() => E().openWheel(k), 1100); return true;
    }
    /* nudge */
    if (has(t, /(ذكر|ذكري|ذكّريه|نبهه|نبهيه)/)) {
      const k = type || A.TYPE_KEYS.find(x => entry(x)) || nowType();
      if (T()) T().nudge(k); say('ذكّرته 🔔'); return true;
    }
    /* random pick */
    if (has(t, /(عشوائي|عشوائيه|فاجئيني|فاجئني|اي اشي|اختاري انتي|اختاري لحالك|اختار انت|اختر|اختاري|اختار|نختار|سحب)/) && !findNames(t, foodNames()).found.length) {
      const k = type || nowType();
      if (!S().foods.some(f => f.type === k)) { say('ما في أكلات ' + TN(k) + ' بالقائمة لسا. زيدي من أكلاتنا.'); return true; }
      say('يلا نختار ' + TN(k) + ' عشوائي 🎲'); later(() => A.randomPick(k), 900); return true;
    }
    /* a specific dish */
    const fd = findNames(t, foodNames()).found;
    if (fd.length) {
      const name = fd[0], f = A.findFood(name), k = type || (f && f.type) || nowType();
      const sides = k === 'dinner' ? fd.slice(1) : [];
      A.commitMeal(k, {food: name, sides, how: 'hand'});
      say(TN(k) + ' اليوم ' + name + (sides.length ? ' ومعه ' + listTxt(sides) : '') + ' 😋' + (X().linked && X().linked() ? ' وبيوصل الخبر.' : ''));
      const src = f && A.imgOf(f); if (src) card([{img: src}, {e: '✅', t: name}]);
      later(() => A.showView('home'), 2200); return true;
    }
  } else if (findNames(t, foodNames()).found.length && has(t, /(بدي|نفسي|بشتهي|اشتهيت)/)) {
    if (T() && T().openWish) { say('بعتلها إنه نفسك ب' + findNames(t, foodNames()).found[0] + ' 😋'); later(() => T().openWish(), 1200); return true; }
  }
  /* treat */
  if (has(t, /(عزومه|اعزم|اعزمها|نطلع ناكل)/) && !isCook()) { say('يلا عزومة 🎁'); later(() => T().openTreat(), 1100); return true; }
  /* navigation */
  if (has(t, /(افتح|افتحي|روح|روحي|خدني|خديني|فرجيني|ورجيني|وديني|اعرض|اعرضي|بدي اشوف|شوفني)/) || t.trim().split(' ').length <= 2) {
    const nav = [[/(مخزن|رف|المطبخ|البهارات)/, () => E().openPantry(), 'رفّ المطبخ'], [/(طلبيه|مشتريات|ليسته)/, () => A.showView('shop'), 'الطلبية'],
      [/(ايام|دفتر|امبارح|الاسبوع)/, () => A.showView('days'), 'الأيام'], [/(اكلات|اكلاتنا|منيو|القائمه)/, () => A.showView('foods'), 'أكلاتنا'],
      [/(اعدادات|الاعدادات|البيت|العيله)/, () => A.showView('house'), 'الإعدادات'], [/(الرئيسيه|اليوم|البدايه)/, () => A.showView('home'), 'اليوم']];
    for (const [re, fn, n] of nav) if (re.test(t)) { say('فاتحين ' + n + ' 👇'); later(fn, 900); return true; }
  }
  return false;
}

/* ---------- open / close ---------- */
function open(o) {
  o = o || {}; const u = build();
  u.hs.textContent = (S().link && X().houseLabel) ? X().houseLabel(S().link.house_id) : '';
  if (u.w.hidden) hello();
  u.w.hidden = false; document.body.classList.add('voice-open');
  status(CAN_HEAR() ? 'اضغط على المايك واحكي' : 'اكتب طلبك تحت ⌨️');
  if (!CAN_HEAR()) u.w.querySelector('.vtype').hidden = false;
  if (o.listen !== false && CAN_HEAR()) listen();
}
function close() { if (!UI) return; clearTimeout(goT); stopListen(); try { speechSynthesis.cancel(); } catch (e) {} UI.w.hidden = true; document.body.classList.remove('voice-open'); }

/* floating mic on every screen */
const fab = el('button'); fab.id = 'vFab'; fab.type = 'button'; fab.setAttribute('aria-label', 'مساعد أكلتنا'); fab.append(micSvg()); fab.onclick = () => open({listen: true});
document.body.append(fab);

/* the always-there notification: one tap → app opens and starts listening */
const noteOn = () => { try { return localStorage.getItem('aklatna-micnote') !== 'off'; } catch (e) { return true; } };
const PIN = NP('Pinned');
async function pinNote() {
  if (PIN) { try { if (noteOn()) await PIN.show(); } catch (e) {} return; }
  try {
    if (!noteOn() || !('Notification' in window) || Notification.permission !== 'granted' || !navigator.serviceWorker) return;
    const reg = await navigator.serviceWorker.ready, ex = await reg.getNotifications({tag: 'mic'});
    if (ex.length) return;
    await reg.showNotification('🎤 مساعد أكلتنا', {body: 'اضغط واحكي: «خلص الكمون» · «شو الغدا اليوم؟»', tag: 'mic', requireInteraction: true, silent: true, renotify: false, icon: 'icon-192.png', badge: 'icon-192.png', dir: 'rtl', lang: 'ar', data: {url: '#voice', mic: 1}});
  } catch (e) {}
}
async function unpinNote() { if (PIN) { try { await PIN.hide(); } catch (e) {} return; } try { const reg = await navigator.serviceWorker.ready; (await reg.getNotifications({tag: 'mic'})).forEach(n => n.close()); } catch (e) {} }
if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', e => { const d = e.data || {}; if (d.type === 'voice') open({listen: true}); });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') pinNote(); });
setTimeout(pinNote, 1500);
let go = ''; try { go = sessionStorage.getItem('aklatna-go') || ''; } catch (e) {}
if (go === 'voice' || location.hash === '#voice') { try { sessionStorage.removeItem('aklatna-go'); } catch (e) {} if (location.hash === '#voice') try { history.replaceState(null, '', location.pathname + '#home'); } catch (e) {} setTimeout(() => open({listen: true}), 300); }

/* opened from the pinned notification's buttons (native app) */
const goTo = g => { if (g === 'voice') open({listen: true}); else if (g === 'shop') { close(); A.showView('shop'); } else if (g === 'home') { close(); A.showView('home'); } };
if (PIN) { try { PIN.addListener('open', d => goTo(d && d.go)); PIN.pending().then(d => { if (d && d.go) setTimeout(() => goTo(d.go), 400); }); } catch (e) {} }
setTimeout(pendingJob, 900);
window.Voice = {NATIVE, NP, open, close, handle, run: t => run(norm(t), t), norm, findNames, pinNote, unpinNote, noteOn, exec, ctx, chime};
})();
