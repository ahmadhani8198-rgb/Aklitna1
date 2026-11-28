/* أكلتنا — the kitchen: 8 hands-on cooking vessels played before the reveal. Covered food only, no spoilers. */
(function () {
'use strict';
const $ = id => document.getElementById(id);
const INK = '#4A3426';
const R = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const vib = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
const tone = (f, w, d, v) => { try { playPopTone(f, w, d, v); } catch (e) {} };
const noise = (f, d, v, t) => { try { playNoiseBurst(f, d, v, t); } catch (e) {} };
let K = null;

const VESSELS = {
  oven:   {n: 'الفرن', done: 'استوت! 🔥'},
  gas:    {n: 'الغاز والمقلاة', done: 'استوت! 🍳'},
  pot:    {n: 'الطنجرة', done: 'استوت! 🍲'},
  barrel: {n: 'برميل الزرب', done: 'طلعت من البرميل! 🔥'},
  taboon: {n: 'الطابون', done: 'طلع من الطابون! 🫓'},
  grill:  {n: 'المنقل', done: 'انشوت! 🍢'},
  fridge: {n: 'الثلاجة', done: 'برِدت وصارت جاهزة! ❄️'},
  rakweh: {n: 'الركوة', done: 'فارت! ☕'}
};

/* ---------- drawing helpers ---------- */
const CTRAY = `<svg viewBox="0 0 180 80" width="180" height="80" style="overflow:visible">
<path d="M10 52h160l-12 22H22z" fill="#8E969D" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<path d="M16 52c6-32 40-42 74-42s68 10 74 42z" fill="url(#gFoil)" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
<path d="M42 32l14 9-6 9M98 18l10 12 14-4M130 34l10 10M70 26l-6 12 10 4" stroke="#fff" stroke-width="2.2" fill="none" opacity=".85" stroke-linecap="round"/>
<path d="M60 44l12-4M112 42l14 2" stroke="#7d868d" stroke-width="1.6" fill="none" stroke-linecap="round"/>
<path d="M4 52h172" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/></svg>`;

function node(s) { const d = document.createElement('div'); d.innerHTML = s.trim(); return d.firstElementChild; }
function add(s) { const n = node(s); $('kBox').append(n); return n; }
function pt(e) { const r = $('kBox').getBoundingClientRect(); return {x: (e.clientX - r.left) * 320 / r.width, y: (e.clientY - r.top) * 300 / r.height}; }
function flames(cx, cy, rx, ry, n, kind, size) {
  const c = node(`<div class="kp kflames" style="left:${cx}px;top:${cy}px"></div>`);
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, f = document.createElement('span');
    f.className = 'kflame ' + (kind || 'blue');
    f.style.left = (Math.cos(a) * rx) + 'px'; f.style.top = (Math.sin(a) * ry) + 'px';
    if (size) { f.style.width = size * .6 + 'px'; f.style.height = size + 'px'; f.style.margin = `${-size}px 0 0 ${-size * .3}px`; }
    f.append(document.createElement('i'));
    f.firstChild.style.animationDelay = (-Math.random()).toFixed(2) + 's';
    c.append(f);
  }
  $('kBox').append(c); return c;
}
const fire = (c, p) => c.style.setProperty('--f', p.toFixed(2));
function puff(x, y, o) {
  o = Object.assign({c: 'rgba(255,255,255,.9)', s: 46, dy: -110, dx: 0, dur: 1500, o: .8}, o || {});
  const p = document.createElement('span'); p.className = 'kpuff';
  p.style.cssText = `left:${x - o.s / 2}px;top:${y - o.s / 2}px;width:${o.s}px;height:${o.s}px;--c:${o.c}`;
  $('kFx').append(p);
  p.animate([{transform: 'translate(0,0) scale(.4)', opacity: o.o}, {transform: `translate(${o.dx}px,${o.dy}px) scale(1.9)`, opacity: 0}], {duration: o.dur, easing: 'ease-out'}).onfinish = () => p.remove();
}
function sparks(x, y, n, cols, spread) {
  for (let i = 0; i < n; i++) {
    const s = document.createElement('span'), z = R(3, 7);
    s.className = 'kspark'; s.style.cssText = `left:${x}px;top:${y}px;width:${z}px;height:${z}px;background:${cols[i % cols.length]}`;
    $('kFx').append(s);
    s.animate([{transform: 'translate(0,0)', opacity: 1}, {transform: `translate(${R(-1, 1) * (spread || 60)}px,${-R(30, 120)}px)`, opacity: 0}], {duration: R(450, 900), easing: 'ease-out'}).onfinish = () => s.remove();
  }
}

/* ---------- interaction helpers ---------- */
function hint(t, kind, x, y) {
  $('kHint').textContent = t;
  const old = $('kHand'); if (old) old.remove();
  if (!kind) return;
  const h = document.createElement('div');
  h.id = 'kHand'; h.className = 'ghand g-' + kind; h.textContent = '👆'; h.setAttribute('aria-hidden', 'true');
  h.style.left = (x - 20) + 'px'; h.style.top = (y - 10) + 'px'; h.style.marginLeft = '0';
  $('kBox').append(h);
}
function prog(p) { $('kProg').firstElementChild.style.width = Math.round(clamp(p, 0, 1) * 100) + '%'; }
function touched() {
  const h = $('kHand'); if (h) h.remove();
  try { ensureAudio(); } catch (e) {}
}
function clearH() { const L = $('kLayer'); L.onpointerdown = L.onpointermove = L.onpointerup = L.onpointercancel = null; }
function cap(L, e) { try { L.setPointerCapture(e.pointerId); } catch (_) {} }
function later(fn, ms) { const t = setTimeout(() => { if (K && !K.done) fn(); }, ms); K.stops.push(() => clearTimeout(t)); }
function every(fn, ms) { const t = setInterval(() => { if (K && !K.done) fn(); }, ms); K.stops.push(() => clearInterval(t)); return t; }

function onHold(ms, onP, onDone, onTick) {
  clearH(); const L = $('kLayer'); let p = 0, on = false, last = 0, raf = 0, tk = 0, fin = false;
  const loop = t => {
    if (!K || K.done || fin) return;
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    p = clamp(p + (on ? dt * 1000 / ms : -dt * .9), 0, 1); onP(p);
    if (on && onTick && t - tk > 170) { tk = t; onTick(p); }
    if (p >= 1) { fin = true; clearH(); onDone(); return; }
    raf = (on || p > 0) ? requestAnimationFrame(loop) : 0;
  };
  L.onpointerdown = e => { cap(L, e); on = true; touched(); last = performance.now(); if (!raf) raf = requestAnimationFrame(loop); };
  L.onpointerup = L.onpointercancel = () => { on = false; };
  K.stops.push(() => cancelAnimationFrame(raf));
}
function onDrag(onMove, onRelease) {
  clearH(); const L = $('kLayer'); let s = null;
  L.onpointerdown = e => { cap(L, e); s = pt(e); s.t = performance.now(); touched(); };
  L.onpointermove = e => { if (!s || K.done) return; const p = pt(e); onMove(p.x - s.x, p.y - s.y); };
  L.onpointerup = L.onpointercancel = e => { if (!s) return; const p = pt(e), r = [p.x - s.x, p.y - s.y, performance.now() - s.t]; s = null; onRelease(...r); };
}
function onCircle(cx, cy, need, onDeg, onDone) {
  clearH(); const L = $('kLayer'); let prev = null, total = 0, step = 0;
  const ang = e => { const p = pt(e); return Math.atan2(p.y - cy, p.x - cx) * 180 / Math.PI; };
  L.onpointerdown = e => { cap(L, e); prev = ang(e); touched(); };
  L.onpointermove = e => {
    if (prev == null || K.done) return;
    const a = ang(e); let d = a - prev; if (d > 180) d -= 360; if (d < -180) d += 360; prev = a;
    total += Math.abs(d); const s = Math.floor(total / 30), crossed = s > step; step = s;
    onDeg(Math.min(total, need), crossed);
    if (total >= need) { clearH(); onDone(); }
  };
  L.onpointerup = L.onpointercancel = () => { prev = null; };
}
function onTap(fn) { clearH(); const L = $('kLayer'); L.onpointerdown = e => { touched(); fn(pt(e)); }; }
const spring = (el, base) => { el.style.transition = 'transform .4s cubic-bezier(.3,1.6,.5,1)'; el.style.transform = base || ''; setTimeout(() => { el.style.transition = ''; }, 420); };

function finish() {
  if (!K || K.done) return;
  K.done = true; clearH(); hint(''); prog(1); $('kAuto').hidden = true;
  K.stops.forEach(f => { try { f(); } catch (e) {} }); K.stops = [];
  const b = $('kBanner'); b.textContent = VESSELS[K.v].done; b.hidden = false;
  if (window.praise) { const s = document.createElement('small'); s.textContent = window.praise(); b.append(s); }
  b.animate([{transform: 'scale(.4)', opacity: 0}, {transform: 'scale(1.12)', opacity: 1, offset: .6}, {transform: 'scale(1)', opacity: 1}], {duration: 520, easing: 'ease-out'});
  [784, 988, 1175, 1568].forEach((f, i) => setTimeout(() => tone(f, 'triangle', .3, .13), i * 85));
  vib([25, 40, 25]); sparks(160, 150, 18, ['#F3D27A', '#E8B64C', '#fff'], 140);
  const cb = K.onDone;
  setTimeout(() => { hide(); if (cb) cb(); }, 1250);
}

/* ---------- the eight vessels ---------- */
const SCENES = {
oven() {
  add(`<svg class="kfull" viewBox="0 0 320 300">
  <ellipse cx="160" cy="293" rx="128" ry="7" fill="#000" opacity=".12"/>
  <rect x="38" y="14" width="244" height="270" rx="20" fill="url(#gEn)" stroke="${INK}" stroke-width="4"/>
  <path d="M38 76V34a20 20 0 0 1 20-20h204a20 20 0 0 1 20 20v42z" fill="url(#gPn)" stroke="${INK}" stroke-width="4"/>
  <rect x="132" y="31" width="56" height="28" rx="7" fill="#2A1D16" stroke="${INK}" stroke-width="3"/>
  <text id="kTimer" x="160" y="51" text-anchor="middle" font-family="ui-monospace,monospace" font-size="16" font-weight="700" fill="#FFB347">0:00</text>
  <g transform="translate(236 45)"><circle r="16" fill="#fff" stroke="${INK}" stroke-width="3.5"/><rect x="-2.5" y="-14" width="5" height="12" rx="2" fill="${INK}"/></g>
  <g id="kKnob" transform="translate(84 45)"><circle r="17" fill="#fff" stroke="${INK}" stroke-width="3.5"/><circle r="9" fill="#F1E6D2"/><rect x="-3" y="-15" width="6" height="13" rx="2.5" fill="#A8322F"/></g>
  <rect x="54" y="88" width="212" height="176" rx="12" fill="#1E1410"/>
  <rect id="kCav" x="60" y="94" width="200" height="164" rx="9" fill="url(#gHeat)" opacity=".1"/>
  <path d="M66 236h188" stroke="#6b5444" stroke-width="3"/>
  <rect x="58" y="283" width="24" height="10" rx="3" fill="${INK}"/><rect x="238" y="283" width="24" height="10" rx="3" fill="${INK}"/></svg>`);
  const tray = add(`<div class="kp" style="left:70px;top:166px;z-index:1">${CTRAY}</div>`);
  const door = add(`<div class="kp" style="left:54px;top:88px;width:212px;height:176px;z-index:2;transform-origin:50% 100%"><svg viewBox="0 0 212 176" width="212" height="176">
  <rect x="2" y="2" width="208" height="172" rx="12" fill="url(#gEn)" stroke="${INK}" stroke-width="4"/>
  <rect x="30" y="11" width="152" height="12" rx="6" fill="#CDB892" stroke="${INK}" stroke-width="3"/>
  <rect x="22" y="36" width="168" height="120" rx="10" fill="#2A1D16" stroke="${INK}" stroke-width="3.5"/>
  <rect id="kGlass" x="26" y="40" width="160" height="112" rx="8" fill="url(#gHeat)" opacity="0"/>
  <path d="M40 56l26-10M44 72l42-17" stroke="#fff" stroke-width="3" opacity=".35" stroke-linecap="round"/></svg></div>`);
  const knob = $('kKnob'), glass = $('kGlass'), cav = $('kCav'), timer = $('kTimer');
  hint('لفّي مفتاح الفرن بإصبعك 🔥', 'circle', 160, 160);
  onCircle(160, 150, 240, (deg, crossed) => {
    knob.setAttribute('transform', `translate(84 45) rotate(${deg})`);
    glass.setAttribute('opacity', (deg / 240 * .8).toFixed(2)); cav.setAttribute('opacity', (.1 + deg / 240 * .6).toFixed(2));
    prog(deg / 240 * .35); if (crossed) { tone(280 + deg, 'triangle', .04, .08); vib(4); }
  }, () => {
    hint('الفرن عم يحمى… ⏳');
    let s = 5; timer.textContent = '0:05';
    const iv = every(() => {
      s--; timer.textContent = '0:0' + Math.max(s, 0); tone(1250, 'square', .03, .05); prog(.35 + (5 - s) / 5 * .25);
      puff(160 + R(-50, 50), 200, {c: 'rgba(255,190,90,.55)', s: 30, dy: -60, dur: 1100, o: .5});
      glass.animate([{opacity: .8}, {opacity: .55}, {opacity: .8}], {duration: 400});
      if (s <= 0) {
        clearInterval(iv); tone(1568, 'sine', .5, .2); setTimeout(() => tone(2093, 'sine', .45, .12), 120); vib([30, 40, 30]);
        hint('افتحي باب الفرن لتحت ⬇️', 'down', 160, 110);
        let a = 0;
        onDrag((dx, dy) => { a = clamp(dy, 0, 96); door.style.transition = 'none'; door.style.transform = `perspective(700px) rotateX(${-a}deg)`; prog(.6 + .4 * Math.min(1, a / 58)); },
          () => {
            if (a >= 58) {
              clearH(); door.style.transition = 'transform .45s cubic-bezier(.2,.8,.3,1)'; door.style.transform = 'perspective(700px) rotateX(-96deg)';
              noise(500, .4, .12, 'lowpass');
              for (let i = 0; i < 9; i++) puff(160 + R(-75, 75), 170 + R(-30, 30), {s: R(40, 70), dy: -R(90, 160), dur: R(1200, 1800), o: .75});
              setTimeout(() => { tray.style.zIndex = 3; tray.style.transition = 'transform .7s cubic-bezier(.2,.9,.3,1.1)'; tray.style.transform = 'translateY(48px) scale(1.22)'; tone(520, 'triangle', .2, .15); }, 380);
              later(finish, 1250);
            } else { spring(door); a = 0; prog(.6); }
          });
      }
    }, 430);
  });
},

gas() {
  add(`<svg class="kfull" viewBox="0 0 320 300">
  <ellipse cx="160" cy="293" rx="140" ry="7" fill="#000" opacity=".12"/>
  <rect x="18" y="150" width="284" height="132" rx="18" fill="url(#gIron)" stroke="${INK}" stroke-width="4"/>
  <path d="M18 238h284v26a18 18 0 0 1-18 18H36a18 18 0 0 1-18-18z" fill="#231C1A" stroke="${INK}" stroke-width="4"/>
  <g transform="translate(70 260)"><circle r="13" fill="#E9E2D4" stroke="${INK}" stroke-width="3"/><rect x="-2.5" y="-11" width="5" height="9" rx="2" fill="${INK}"/></g>
  <g id="kGK" transform="translate(250 260)"><circle r="14" fill="#E9E2D4" stroke="${INK}" stroke-width="3"/><rect x="-2.5" y="-12" width="5" height="10" rx="2" fill="#A8322F"/></g>
  <ellipse cx="160" cy="200" rx="64" ry="18" fill="#15100E"/>
  <ellipse cx="160" cy="198" rx="40" ry="10" fill="#3a302c" stroke="#5c514c" stroke-width="2"/>
  <path d="M84 198h152M160 176v44M106 186l108 24M214 186l-108 24" stroke="#120d0b" stroke-width="6" stroke-linecap="round"/>
  <path d="M34 166h60" stroke="#fff" stroke-width="4" opacity=".12" stroke-linecap="round"/></svg>`);
  const fl = flames(160, 202, 54, 13, 14, 'blue');
  const pan = add(`<div class="kp" style="left:70px;top:100px;width:260px;height:110px;z-index:2;transform-origin:90px 64px"><svg viewBox="0 0 260 110" width="260" height="110">
  <path d="M168 52h80a9 9 0 0 1 0 18h-80z" fill="#2B2321" stroke="${INK}" stroke-width="3.5"/>
  <ellipse cx="90" cy="64" rx="88" ry="36" fill="#2F2826" stroke="${INK}" stroke-width="4"/>
  <ellipse cx="90" cy="58" rx="74" ry="25" fill="#4E423D"/>
  <g id="kBits"><ellipse cx="62" cy="56" rx="13" ry="7" fill="#F7EDD3" stroke="${INK}" stroke-width="2"/><circle cx="62" cy="55" r="5" fill="#F2B632"/>
  <ellipse cx="102" cy="50" rx="10" ry="6" fill="#D9483B" stroke="${INK}" stroke-width="2"/><ellipse cx="120" cy="62" rx="11" ry="6" fill="#C8735A" stroke="${INK}" stroke-width="2"/>
  <ellipse cx="84" cy="66" rx="9" ry="5" fill="#7FA650" stroke="${INK}" stroke-width="2"/><ellipse cx="40" cy="64" rx="9" ry="5" fill="#E8B04A" stroke="${INK}" stroke-width="2"/>
  <ellipse cx="136" cy="50" rx="7" ry="4" fill="#7FA650" stroke="${INK}" stroke-width="2"/></g>
  <path d="M20 60a70 22 0 0 1 60-26" stroke="#7a6d67" stroke-width="3" fill="none" stroke-linecap="round"/></svg></div>`);
  const gk = $('kGK'), bits = $('kBits');
  hint('اضغطي مطولاً لحد ما يولّع الغاز 🔥', 'hold', 250, 245);
  onHold(1100, p => { gk.setAttribute('transform', `translate(250 260) rotate(${-p * 90})`); prog(p * .35); },
    () => {
      noise(300, .55, .25, 'lowpass'); vib(30); fire(fl, 1);
      sparks(160, 196, 10, ['#7fb2ff', '#ffd27a'], 60);
      hint('هزّي المقلاة يمين ويسار 🍳', 'swipe', 160, 120);
      let n = 0, side = '';
      const jump = () => {
        bits.animate([{transform: 'translateY(0)'}, {transform: 'translateY(-22px)'}, {transform: 'translateY(0)'}], {duration: 360, easing: 'ease-out'});
        noise(4200, .28, .12, 'highpass'); vib(10); sparks(160, 150, 5, ['#F2C14E', '#fff'], 70);
      };
      onDrag((dx) => {
        const x = clamp(dx, -62, 62); pan.style.transition = 'none'; pan.style.transform = `translateX(${x}px) rotate(${x / 14}deg)`;
        if (x > 36 && side !== 'r') { side = 'r'; n++; jump(); } else if (x < -36 && side !== 'l') { side = 'l'; n++; jump(); }
        prog(.35 + .65 * Math.min(1, n / 5));
        if (n >= 5) { clearH(); spring(pan); later(finish, 380); }
      }, () => { if (!K.done) spring(pan); });
      every(() => { if (Math.random() < .5) puff(160 + R(-60, 60), 150, {s: 26, dy: -70, dur: 1000, o: .5}); }, 300);
    },
    () => { noise(4500, .03, .18, 'highpass'); vib(3); });
},

pot() {
  add(`<svg class="kfull" viewBox="0 0 320 300">
  <ellipse cx="160" cy="293" rx="120" ry="7" fill="#000" opacity=".12"/>
  <rect x="54" y="240" width="212" height="42" rx="12" fill="#2C2523" stroke="${INK}" stroke-width="4"/>
  <ellipse cx="160" cy="240" rx="72" ry="10" fill="#15100E"/>
  <rect x="44" y="138" width="34" height="14" rx="7" fill="#8E979E" stroke="${INK}" stroke-width="3"/>
  <rect x="242" y="138" width="34" height="14" rx="7" fill="#8E979E" stroke="${INK}" stroke-width="3"/>
  <path d="M70 120h180v96a24 24 0 0 1-24 24H94a24 24 0 0 1-24-24z" fill="url(#gSteel)" stroke="${INK}" stroke-width="4"/>
  <path d="M90 138v82" stroke="#fff" stroke-width="8" opacity=".45" stroke-linecap="round"/>
  <rect x="62" y="112" width="196" height="14" rx="7" fill="#D5DBE0" stroke="${INK}" stroke-width="3.5"/></svg>`);
  const fl = flames(160, 238, 58, 9, 14, 'blue');
  const lid = add(`<div class="kp" style="left:0;top:0;width:320px;height:300px;z-index:2;transform-origin:160px 116px"><svg viewBox="0 0 320 300" width="320" height="300">
  <path d="M62 116c6-38 46-56 98-56s92 18 98 56z" fill="url(#gSteel)" stroke="${INK}" stroke-width="4"/>
  <path d="M92 100c12-18 34-26 58-28" stroke="#fff" stroke-width="5" opacity=".5" fill="none" stroke-linecap="round"/>
  <rect x="142" y="44" width="36" height="18" rx="9" fill="${INK}"/></svg></div>`);
  let rattle = 0;
  hint('اضغطي مطولاً لحد ما تغلي الطنجرة 🔥', 'hold', 160, 170);
  onHold(2300, p => {
    fire(fl, Math.min(1, p * 1.4)); prog(p * .6); rattle = p;
    lid.style.transform = p > .35 ? `translateY(${-R(0, 5 * p)}px) rotate(${R(-3, 3) * p}deg)` : '';
  }, () => {
    hint('ارفعي الغطا لفوق ⬆️', 'up', 160, 90);
    let jig = true, y = 0;
    every(() => { if (jig) lid.style.transform = `translateY(${-R(1, 5)}px) rotate(${R(-3, 3)}deg)`; if (Math.random() < .6) puff(160 + R(-90, 90), 112, {s: R(30, 48), dy: -R(70, 110), dur: 1300, o: .7}); }, 110);
    every(() => tone(R(170, 240), 'square', .025, .05), 160);
    onDrag((dx, dy) => { jig = false; y = clamp(dy, -200, 0); lid.style.transition = 'none'; lid.style.transform = `translate(${dx * .3}px,${y}px) rotate(${y / -18}deg)`; prog(.6 + .4 * Math.min(1, -y / 80)); },
      () => {
        if (y < -80) {
          clearH(); jig = false; lid.style.transition = 'transform .6s ease-in, opacity .6s';
          lid.style.transform = 'translate(150px,-330px) rotate(38deg)'; lid.style.opacity = '0';
          noise(900, .5, .2, 'lowpass');
          for (let i = 0; i < 14; i++) puff(160 + R(-90, 90), 120 + R(-10, 10), {s: R(50, 90), dy: -R(120, 200), dx: R(-30, 30), dur: R(1300, 2000), o: .85});
          later(finish, 900);
        } else { jig = true; y = 0; spring(lid); prog(.6); }
      });
  }, p => { if (p > .35) { tone(R(170, 240), 'square', .025, .05); if (Math.random() < p) puff(160 + R(-90, 90), 112, {s: 32, dy: -80, dur: 1100, o: .6}); } noise(220, .12, .05 + p * .05, 'lowpass'); });
},

barrel() {
  add(`<svg class="kfull" viewBox="0 0 320 300">
  <ellipse cx="160" cy="236" rx="162" ry="56" fill="#E1C391" stroke="${INK}" stroke-width="3"/>
  <path d="M72 170v68c0 14 39 24 88 24s88-10 88-24v-68z" fill="url(#gRust)" stroke="${INK}" stroke-width="4"/>
  <path d="M72 198c0 14 39 24 88 24s88-10 88-24M72 224c0 14 39 24 88 24s88-10 88-24" fill="none" stroke="#3A2218" stroke-width="3"/>
  <ellipse cx="160" cy="170" rx="88" ry="20" fill="#24170F" stroke="${INK}" stroke-width="4"/>
  <ellipse id="kBG" cx="160" cy="174" rx="70" ry="11" fill="#FF7A2A" opacity=".15"/>
  <path d="M0 266c44-18 94-10 160-10s116-8 160 10v34H0z" fill="#D9B680" stroke="${INK}" stroke-width="3"/>
  <g fill="#B8935C"><circle cx="34" cy="278" r="3"/><circle cx="96" cy="286" r="2.5"/><circle cx="214" cy="282" r="3"/><circle cx="276" cy="276" r="2.5"/><circle cx="40" cy="214" r="2.5"/><circle cx="284" cy="220" r="3"/></g></svg>`);
  const wrap = add(`<div class="kp" style="left:0;top:0;width:320px;height:172px;overflow:hidden;z-index:1"></div>`);
  const tray = node(`<div class="kp" style="left:70px;top:172px"><svg class="kp" viewBox="0 0 10 300" width="10" height="300" style="left:85px;top:-292px"><path d="M5 0v300" stroke="#C9A56B" stroke-width="5" stroke-dasharray="7 3"/></svg>${CTRAY}</div>`);
  wrap.append(tray);
  const lid = add(`<div class="kp" style="left:0;top:0;width:320px;height:300px;z-index:2"><svg viewBox="0 0 320 300" width="320" height="300" style="overflow:visible">
  <path d="M160 150V-60" stroke="#C9A56B" stroke-width="5" stroke-dasharray="7 3"/>
  <ellipse cx="160" cy="166" rx="94" ry="22" fill="#6B4B3A" stroke="${INK}" stroke-width="4"/>
  <ellipse cx="160" cy="162" rx="80" ry="15" fill="#7d5a46"/>
  <path d="M146 160a14 12 0 0 1 28 0" stroke="${INK}" stroke-width="4" fill="none"/></svg></div>`);
  const base = [0, -46, -100, -152];
  let lv = 0, y = 0;
  every(() => { if (lv < 3) puff(R(80, 240), 168, {c: 'rgba(150,140,132,.6)', s: R(26, 40), dy: -R(60, 100), dx: R(-20, 20), dur: 1500, o: .55}); }, 420);
  hint('اسحبي الحبل لفوق ⬆️ (٣ سحبات)', 'up', 160, 90);
  const setTray = v => { tray.style.transform = `translateY(${v}px)`; };
  onDrag((dx, dy) => {
    y = clamp(dy, -150, 0);
    if (lv === 0) { lid.style.transition = 'none'; lid.style.transform = `translateY(${y * .45}px)`; }
    else { tray.style.transition = 'none'; setTray(Math.max(base[lv + 1], base[lv] + y * .55)); }
    prog((lv + Math.min(1, -y / 60)) / 3);
  }, () => {
    if (y < -60) {
      lv++; tone(130 + lv * 40, 'sawtooth', .25, .05); vib(20); prog(lv / 3);
      if (lv === 1) {
        lid.style.transition = 'transform .7s cubic-bezier(.3,.7,.4,1), opacity .7s'; lid.style.transform = 'translate(190px,-120px) rotate(28deg)'; lid.style.opacity = '0';
        $('kBG').setAttribute('opacity', '.55'); noise(600, .5, .16, 'lowpass');
        for (let i = 0; i < 10; i++) puff(160 + R(-80, 80), 160, {c: 'rgba(140,130,122,.75)', s: R(50, 80), dy: -R(110, 180), dur: R(1400, 2000), o: .7});
        hint('كمان سحبة ⬆️', 'up', 160, 90);
      } else if (lv === 2) hint('سحبة أخيرة ⬆️', 'up', 160, 90);
      tray.style.transition = 'transform .5s cubic-bezier(.2,.9,.3,1.1)'; setTray(base[lv]);
      if (lv >= 3) {
        clearH(); for (let i = 0; i < 12; i++) puff(160 + R(-90, 90), 120, {c: 'rgba(150,140,132,.7)', s: R(50, 90), dy: -R(100, 170), dur: R(1400, 2000), o: .7});
        sparks(160, 168, 14, ['#FF7A2A', '#FFD27A'], 90); later(finish, 800);
      }
    } else if (lv === 0) spring(lid); else { tray.style.transition = 'transform .35s cubic-bezier(.3,1.5,.5,1)'; setTray(base[lv]); }
    y = 0;
  });
},

taboon() {
  add(`<svg class="kfull" viewBox="0 0 320 300">
  <ellipse cx="160" cy="268" rx="158" ry="22" fill="#D9B680" stroke="${INK}" stroke-width="3"/>
  <path d="M40 262c0-118 54-180 120-180s120 62 120 180z" fill="url(#gClay)" stroke="${INK}" stroke-width="4"/>
  <g fill="#9A5E33" opacity=".7"><ellipse cx="96" cy="160" rx="9" ry="6"/><ellipse cx="214" cy="138" rx="10" ry="6"/><ellipse cx="236" cy="206" rx="8" ry="5"/><ellipse cx="84" cy="222" rx="9" ry="5"/><ellipse cx="150" cy="118" rx="7" ry="4"/></g>
  <ellipse cx="160" cy="84" rx="16" ry="6" fill="#5a3520" stroke="${INK}" stroke-width="3"/>
  <path d="M106 262v-38a54 44 0 0 1 108 0v38z" fill="#2A1A12" stroke="${INK}" stroke-width="4"/>
  <ellipse id="kTG" cx="160" cy="252" rx="44" ry="9" fill="#FF7A2A" opacity=".55"/>
  <path d="M100 262h120" stroke="${INK}" stroke-width="4"/></svg>`);
  const peel = add(`<div class="kp" style="left:204px;top:222px;width:330px;height:44px;z-index:2"><svg viewBox="0 0 330 44" width="330" height="44">
  <rect x="90" y="17" width="240" height="10" rx="5" fill="#A87443" stroke="${INK}" stroke-width="3"/>
  <rect x="2" y="6" width="94" height="32" rx="15" fill="#C99A62" stroke="${INK}" stroke-width="3.5"/>
  <g id="kLoaf" opacity="0"><ellipse cx="48" cy="8" rx="42" ry="15" fill="#E3B877" stroke="${INK}" stroke-width="3"/><g fill="#B9813F"><circle cx="30" cy="5" r="3"/><circle cx="52" cy="2" r="2.6"/><circle cx="68" cy="9" r="3"/><circle cx="44" cy="12" r="2"/></g></g></svg></div>`);
  const glow = $('kTG'), loaf = $('kLoaf');
  every(() => glow.setAttribute('opacity', R(.45, .75).toFixed(2)), 160);
  hint('دخّلي المجرفة جوا الطابون ⬅️', 'left', 250, 215);
  let x = 0;
  onDrag(dx => { x = clamp(dx, -96, 0); peel.style.transition = 'none'; peel.style.transform = `translateX(${x}px)`; prog(.4 * -x / 72); },
    () => {
      if (x < -72) {
        clearH(); peel.style.transition = 'transform .25s ease-out'; peel.style.transform = 'translateX(-96px)';
        hint('خلّيه يستوي… 🔥'); let t = 0;
        const iv = every(() => {
          t++; noise(R(1500, 3000), .05, .12, 'bandpass'); sparks(160, 238, 3, ['#FF7A2A', '#FFD27A'], 40); prog(.4 + t / 10 * .3);
          if (t === 5) { loaf.setAttribute('opacity', '1'); loaf.animate([{transform: 'scale(.6)'}, {transform: 'scale(1)'}], {duration: 600, fill: 'forwards'}); }
          if (t >= 10) {
            clearInterval(iv); tone(880, 'sine', .2, .12);
            hint('طلّعي المجرفة لبرا ➡️', 'right', 150, 215);
            let x2 = -96;
            onDrag(dx => { x2 = clamp(-96 + dx, -96, 36); peel.style.transition = 'none'; peel.style.transform = `translateX(${x2}px)`; prog(.7 + .3 * Math.min(1, (x2 + 96) / 70)); },
              () => {
                if (x2 > -26) { clearH(); peel.style.transition = 'transform .3s ease-out'; peel.style.transform = 'translateX(36px)';
                  for (let i = 0; i < 6; i++) puff(R(200, 280), 214, {s: R(26, 40), dy: -R(60, 100), dur: 1200, o: .6}); later(finish, 700); }
                else { peel.style.transition = 'transform .3s ease'; peel.style.transform = 'translateX(-96px)'; }
              });
          }
        }, 160);
      } else spring(peel);
    });
},

grill() {
  const coals = Array.from({length: 13}, (_, i) => `<circle class="kcoal" cx="${44 + i * 19.3}" cy="${124 + (i % 2) * 5}" r="11"/>`).join('');
  add(`<svg class="kfull" viewBox="0 0 320 300">
  <ellipse cx="160" cy="292" rx="130" ry="7" fill="#000" opacity=".12"/>
  <path d="M62 200l-16 88M258 200l16 88M122 206v84M198 206v84" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>
  <g id="kCoals" fill="#3A2E2A" stroke="#1d1513" stroke-width="2">${coals}</g>
  <path d="M26 132h268l-20 72H46z" fill="url(#gIron)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M60 150v40M100 150v40M140 150v40M180 150v40M220 150v40M260 150v40" stroke="#2a221f" stroke-width="5" stroke-linecap="round"/>
  <rect x="20" y="126" width="280" height="12" rx="6" fill="#6b5a52" stroke="${INK}" stroke-width="3.5"/></svg>`);
  const cubes = (i) => [0, 1, 2, 3, 4, 5].map(k => `<rect x="${34 + k * 36}" y="3" width="26" height="24" rx="6" fill="${['#B5654A', '#EFDDBB', '#D9483B', '#6E9A45'][(k + i) % 4]}" stroke="${INK}" stroke-width="2.5"/>`).join('');
  const sk = [64, 86, 108].map((top, i) => add(`<div class="kp kskw" style="left:20px;top:${top}px;width:280px;height:30px;z-index:2"><svg viewBox="0 0 280 30" width="280" height="30">
  <path d="M4 15h262" stroke="#8a6a4a" stroke-width="4" stroke-linecap="round"/><circle cx="270" cy="15" r="6" fill="none" stroke="#8a6a4a" stroke-width="3.5"/>
  <g class="kcubes">${cubes(i)}</g><g class="kchar" opacity="0" stroke="#3b2418" stroke-width="2.5" stroke-linecap="round">${[0, 1, 2, 3, 4, 5].map(k => `<path d="M${40 + k * 36} 9l14 12M${46 + k * 36} 6l10 10"/>`).join('')}</g></svg></div>`));
  const coalEls = [...document.querySelectorAll('#kCoals circle')];
  const mix = (a, b, t) => '#' + [0, 2, 4].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - t) + parseInt(b.substr(i, 2), 16) * t).toString(16).padStart(2, '0')).join('');
  let heat = 0;
  hint('انفخي عالفحم: انقري بسرعة 💨', 'tap', 160, 170);
  onTap(() => {
    heat = Math.min(1, heat + 1 / 8);
    coalEls.forEach(c => { c.setAttribute('fill', mix('3A2E2A', R(0, 1) < .5 ? 'FF6A1A' : 'FFB347', heat * R(.75, 1))); c.setAttribute('stroke', heat > .5 ? '#c2410c' : '#1d1513'); });
    noise(700, .22, .16, 'lowpass'); vib(8); sparks(R(60, 260), 120, 6, ['#FF7A2A', '#FFD27A', '#fff'], 50); prog(heat * .5);
    if (heat >= 1) {
      every(() => coalEls.forEach(c => c.setAttribute('fill', mix('FF6A1A', 'FFD27A', R(0, .6)))), 220);
      hint('اقلبي الأسياخ: انقري على كل سيخ 🍢', 'tap', 160, 95);
      const done = new Set();
      onTap(p => {
        const i = [64, 86, 108].findIndex(t => p.y >= t - 6 && p.y <= t + 24);
        const j = i >= 0 && !done.has(i) ? i : [0, 1, 2].find(k => !done.has(k));
        if (j == null) return;
        done.add(j); const s = sk[j];
        s.animate([{transform: 'scaleY(1)'}, {transform: 'scaleY(-1) translateY(-6px)'}, {transform: 'scaleY(1)'}], {duration: 420, easing: 'ease-in-out'});
        s.querySelector('.kcubes').style.filter = 'brightness(.72) saturate(1.25)'; s.querySelector('.kchar').setAttribute('opacity', '1');
        noise(4000, .35, .14, 'highpass'); vib(12); puff(160, 80, {c: 'rgba(170,160,150,.6)', s: 50, dy: -90, dur: 1300, o: .6});
        prog(.5 + done.size / 6);
        if (done.size >= 3) { clearH(); later(finish, 450); }
      });
    }
  });
},

fridge() {
  add(`<svg class="kfull" viewBox="0 0 320 300">
  <ellipse cx="160" cy="294" rx="96" ry="6" fill="#000" opacity=".12"/>
  <rect x="76" y="6" width="168" height="286" rx="20" fill="url(#gCool)" stroke="${INK}" stroke-width="4"/>
  <rect x="84" y="14" width="152" height="70" rx="12" fill="url(#gCool)" stroke="${INK}" stroke-width="3.5"/>
  <rect x="216" y="30" width="8" height="38" rx="4" fill="#CBB892" stroke="${INK}" stroke-width="2.5"/>
  <rect x="86" y="94" width="148" height="190" rx="10" fill="#DCEEF7" stroke="${INK}" stroke-width="3"/>
  <rect id="kFL" x="138" y="98" width="44" height="7" rx="3.5" fill="#FFF6C8" opacity=".25"/>
  <path d="M90 152h140M90 214h140" stroke="#9cc3d6" stroke-width="4"/>
  <g stroke="${INK}" stroke-width="2.5"><rect x="100" y="122" width="22" height="30" rx="5" fill="#F2C94C"/><rect x="128" y="128" width="18" height="24" rx="4" fill="#D9483B"/><rect x="196" y="118" width="24" height="34" rx="6" fill="#fff"/></g>
  <path d="M122 190c0 16 16 24 38 24s38-8 38-24z" fill="#fff" stroke="${INK}" stroke-width="3"/>
  <path d="M118 190c4-16 22-22 42-22s38 6 42 22z" fill="rgba(220,240,255,.75)" stroke="${INK}" stroke-width="2.5"/>
  <path d="M134 182l10-6M168 176l12 4" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
  <rect x="98" y="232" width="124" height="44" rx="8" fill="#cfe6f1" stroke="#9cc3d6" stroke-width="3"/></svg>`);
  const door = add(`<div class="kp" style="left:84px;top:92px;width:152px;height:194px;z-index:2;transform-origin:0 50%"><svg viewBox="0 0 152 194" width="152" height="194">
  <rect x="2" y="2" width="148" height="190" rx="12" fill="url(#gCool)" stroke="${INK}" stroke-width="3.5"/>
  <rect x="132" y="18" width="8" height="62" rx="4" fill="#CBB892" stroke="${INK}" stroke-width="2.5"/>
  <circle cx="40" cy="44" r="10" fill="#F2C94C" stroke="${INK}" stroke-width="2.5"/>
  <path d="M68 40c0-6 8-8 10-2 2-6 10-4 10 2 0 6-10 12-10 12s-10-6-10-12z" fill="#D9483B" stroke="${INK}" stroke-width="2"/>
  <rect x="30" y="66" width="60" height="44" rx="3" fill="#FFFDF2" stroke="${INK}" stroke-width="2" transform="rotate(-4 60 88)"/>
  <path d="M38 78h40M38 88h34M38 98h40" stroke="#c9b48f" stroke-width="2" transform="rotate(-4 60 88)"/></svg></div>`);
  const light = $('kFL');
  hint('افتحي باب الثلاجة ↔️', 'swipe', 160, 150);
  let a = 0;
  onDrag(dx => { a = clamp(Math.abs(dx) * 1.1, 0, 112); door.style.transition = 'none'; door.style.transform = `perspective(800px) rotateY(${-a}deg)`; prog(Math.min(1, a / 60) * .8); },
    () => {
      if (a >= 60) {
        clearH(); door.style.transition = 'transform .5s cubic-bezier(.2,.8,.3,1)'; door.style.transform = 'perspective(800px) rotateY(-112deg)';
        tone(110, 'sine', .9, .08); noise(400, .7, .06, 'lowpass');
        light.animate([{opacity: .25}, {opacity: 1}, {opacity: .5}, {opacity: 1}], {duration: 500, fill: 'forwards'});
        for (let i = 0; i < 14; i++) setTimeout(() => puff(160 + R(-70, 70), 250 + R(-60, 20), {c: 'rgba(235,248,255,.95)', s: R(40, 70), dy: R(10, 50), dx: R(-90, 90), dur: R(1400, 2200), o: .8}), i * 50);
        later(finish, 1300);
      } else { spring(door); a = 0; prog(0); }
    });
},

rakweh() {
  add(`<svg class="kfull" viewBox="0 0 320 300">
  <ellipse cx="160" cy="292" rx="80" ry="6" fill="#000" opacity=".12"/>
  <path d="M112 262h96l-8 22h-80z" fill="#2C2523" stroke="${INK}" stroke-width="4"/>
  <rect x="104" y="248" width="112" height="16" rx="6" fill="#3B3330" stroke="${INK}" stroke-width="3.5"/>
  <path d="M212 152l84-34" stroke="${INK}" stroke-width="14" stroke-linecap="round"/><path d="M262 132l34-14" stroke="#A87443" stroke-width="9" stroke-linecap="round"/>
  <path d="M100 112h120l-20 28 14 82a20 20 0 0 1-20 22h-68a20 20 0 0 1-20-22l14-82z" fill="url(#gBrass)" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M118 140h84" stroke="${INK}" stroke-width="3"/>
  <path d="M124 176l8 8 8-8 8 8 8-8 8 8 8-8 8 8 8-8 8 8" stroke="#8A6420" stroke-width="2.5" fill="none"/>
  <ellipse cx="160" cy="113" rx="58" ry="9" fill="#3B2416" stroke="${INK}" stroke-width="3"/></svg>`);
  const fl = flames(160, 248, 30, 6, 9, 'blue', 18);
  const foam = add(`<div class="kp" style="left:0;top:0;width:320px;height:300px;z-index:2"><svg viewBox="0 0 320 300" width="320" height="300" style="overflow:visible">
  <g id="kFoam" style="transform-origin:160px 113px;transform:scaleY(0)"><path d="M104 113c0-30 112-30 112 0z" fill="#C69C6D" stroke="${INK}" stroke-width="3"/>
  <g fill="#E3C49E"><circle cx="134" cy="104" r="5"/><circle cx="160" cy="98" r="6"/><circle cx="186" cy="104" r="4.5"/><circle cx="148" cy="108" r="3"/></g></g>
  <g id="kDrip" opacity="0" fill="#9A6B3D" stroke="${INK}" stroke-width="2.5"><path d="M106 114c-4 14-6 24 0 28 6-4 4-14 2-28z"/><path d="M212 114c4 18 6 30 0 34-6-4-4-18-2-34z"/></g></svg></div>`);
  const f = $('kFoam');
  hint('اضغطي مطولاً لحد ما تفور القهوة ☕', 'hold', 160, 190);
  onHold(2600, p => { fire(fl, Math.min(1, p * 1.5)); f.style.transform = `scaleY(${(p * 1.15).toFixed(2)})`; prog(p); },
    () => {
      const d = $('kDrip'); d.setAttribute('opacity', '1');
      d.animate([{transform: 'translateY(-8px)', opacity: 0}, {transform: 'translateY(0)', opacity: 1}], {duration: 400});
      f.animate([{transform: 'scaleY(1.15)'}, {transform: 'scaleY(1.45)'}, {transform: 'scaleY(1.3)'}], {duration: 500, fill: 'forwards'});
      noise(1300, .6, .16, 'bandpass'); vib([20, 30, 20]);
      for (let i = 0; i < 6; i++) puff(160 + R(-40, 40), 90, {c: 'rgba(240,225,205,.8)', s: R(30, 50), dy: -R(70, 110), dur: 1400, o: .7});
      later(finish, 700);
    },
    p => { tone(R(500, 900), 'sine', .04, .05 + p * .05); });
}
};

/* ---------- open / close ---------- */
function hide() {
  if (!K) return;
  clearTimeout(K.idle); clearH();
  K.stops.forEach(f => { try { f(); } catch (e) {} });
  $('kitchenSheet').hidden = true; $('kBox').replaceChildren(); $('kFx').replaceChildren(); $('kBanner').hidden = true;
  K = null;
}
function fit() {
  const st = $('kStage'), s = Math.min(1, (st.clientWidth - 8) / 320);
  [$('kBox'), $('kFx')].forEach(b => { b.style.transform = `scale(${s})`; });
}
window.Kitchen = {
  VESSELS,
  open(v, o) {
    if (K) hide();
    if (!SCENES[v]) v = 'pot';
    K = {v, done: false, stops: [], idle: 0, onDone: o.onDone, onClose: o.onClose, onSkip: o.onSkip};
    $('kTitle').textContent = o.title || ''; $('kSub').textContent = o.sub || VESSELS[v].n;
    $('kAuto').hidden = false; $('kBanner').hidden = true; prog(0);
    $('kitchenSheet').hidden = false;
    requestAnimationFrame(() => { fit(); SCENES[v](); });
  },
  close() { if (!K) return; const cb = K.onClose; hide(); if (cb) cb(); },
  auto() { if (K && !K.done) finish(); },
  skip() { if (!K || K.done) return; const cb = K.onSkip || K.onDone; K.done = true; hide(); if (cb) cb(); }
};
$('kClose').onclick = () => Kitchen.close();
$('kAuto').onclick = () => Kitchen.skip();
window.addEventListener('resize', () => { if (K) fit(); });
})();
