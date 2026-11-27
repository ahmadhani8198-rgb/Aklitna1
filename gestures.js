/* أكلتنا — hands-on reveal gestures. Each method is driven by a gesture that fits it; the engine only plays the finale. */
(function () {
'use strict';
const $ = id => document.getElementById(id);
const vib = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
let ctl = null;

/* ---------- shared bits ---------- */
function stageRect() { return $('stage').getBoundingClientRect(); }
function overlay() {
  const L = document.createElement('div');
  L.id = 'gestureLayer';
  $('stage').append(L);
  return L;
}
function prog(p) {
  const bar = $('gProg'); if (!bar) return;
  bar.hidden = false; bar.firstElementChild.style.width = Math.round(Math.max(0, Math.min(1, p)) * 100) + '%';
}
function hand(kind) {
  const h = document.createElement('div');
  h.id = 'gHand'; h.className = 'ghand g-' + kind; h.textContent = '👆'; h.setAttribute('aria-hidden', 'true');
  $('stage').append(h);
}
function touched() {
  const h = $('gHand'); if (h) h.remove();
  if (ctl) { clearTimeout(ctl.idle); ctl.idle = setTimeout(showHelp, 12000); }
}
function showHelp() { if (ctl && !ctl.done) $('autoHelp').hidden = false; }
function finish(fn) {
  if (!ctl || ctl.done) return;
  ctl.done = true; isBusy = true;                       /* engine global */
  cleanup(false);
  prog(1);
  fn();
}
function cleanup(full) {
  if (!ctl) return;
  clearTimeout(ctl.idle);
  ctl.stops.forEach(f => { try { f(); } catch (e) {} });
  ctl.stops = [];
  const L = $('gestureLayer'); if (L) L.remove();
  const h = $('gHand'); if (h) h.remove();
  $('autoHelp').hidden = true;
  if (full) { const b = $('gProg'); if (b) b.hidden = true; ctl = null; }
}
const angleAt = (e) => { const r = stageRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI; };

/* press-and-hold: progress fills while held, drains when released */
function hold(L, ms, onP, onDone, onTick) {
  let p = 0, on = false, last = 0, raf = 0, tick = 0;
  const loop = t => {
    if (!ctl || ctl.done) return;
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    p = Math.max(0, Math.min(1, p + (on ? dt * 1000 / ms : -dt * 1.1)));
    onP(p); prog(p);
    if (on && onTick && t - tick > 180) { tick = t; onTick(p); }
    if (p >= 1) { onDone(); return; }
    raf = (on || p > 0) ? requestAnimationFrame(loop) : 0;
  };
  L.onpointerdown = e => { try { L.setPointerCapture(e.pointerId); } catch (_) {} on = true; touched(); last = performance.now(); if (!raf) raf = requestAnimationFrame(loop); };
  L.onpointerup = L.onpointercancel = () => { on = false; };
  ctl.stops.push(() => cancelAnimationFrame(raf));
}
/* circular stirring/cranking: counts degrees travelled around the stage centre */
function circle(L, need, onDeg, onDone) {
  let prev = null, total = 0, step = 0;
  L.onpointerdown = e => { try { L.setPointerCapture(e.pointerId); } catch (_) {} prev = angleAt(e); touched(); };
  L.onpointermove = e => {
    if (prev == null || ctl.done) return;
    const a = angleAt(e); let d = a - prev; if (d > 180) d -= 360; if (d < -180) d += 360; prev = a;
    total += Math.abs(d); prog(total / need);
    const s = Math.floor(total / 45); if (s > step) { step = s; onDeg(total, s); }
    if (total >= need) onDone();
  };
  L.onpointerup = L.onpointercancel = () => { prev = null; };
}
/* drag: follows the finger, releases past a threshold */
function drag(L, onMove, onRelease) {
  let s = null;
  L.onpointerdown = e => { try { L.setPointerCapture(e.pointerId); } catch (_) {} s = {x: e.clientX, y: e.clientY, t: performance.now()}; touched(); };
  L.onpointermove = e => { if (!s || ctl.done) return; onMove(e.clientX - s.x, e.clientY - s.y); };
  L.onpointerup = L.onpointercancel = e => { if (!s) return; const r = {dx: e.clientX - s.x, dy: e.clientY - s.y, ms: performance.now() - s.t}; s = null; onRelease(r); };
}
const spring = el => { el.style.transition = 'transform .4s cubic-bezier(.3,1.6,.5,1)'; el.style.transform = ''; setTimeout(() => { el.style.transition = ''; }, 420); };

/* ---------- the gestures ---------- */
const G = {
  /* methods that already take touches in the engine: only the guide changes */
  foil:   {hint: 'اكشط القصدير بإصبعك 🪙', hand: 'scratch'},
  fog:    {hint: 'امسح البخار عن الطبق بإصبعك 💨', hand: 'scratch'},
  mortar: {hint: 'دقّ بالمدقة: اضغط عالهاون ٥ دقّات 🌿', hand: 'tap'},
  flame:  {hint: 'افقع الفقاعات بإصبعك، واضغط عالنار لتقوى 🔥', hand: 'tap'},
  bubble: {hint: 'افقع الفقاعة السحرية بإصبعك 🫧', hand: 'tap'},
  ribbon: {hint: 'اضغط على العقدة وفكّ رباط الهدية 🎀', hand: 'tap'},
  card3d: {hint: 'اضغط عالبطاقة واقلبها 🃏', hand: 'tap'},

  flip: {hint: 'اسحب القالب لفوق بإصبعك 🍮', hand: 'up', layer(L) {
    const m = $('upsideDownMold'); let dy = 0, tick = 0;
    drag(L, (dx, y) => {
      dy = Math.max(-170, Math.min(0, y)); m.style.transition = 'none';
      m.style.transform = `translateY(${dy}px) rotate(${dy / 22}deg)`; prog(-dy / 95);
      if (-dy - tick > 16) { tick = -dy; playPopTone(300 + tick * 3, 'triangle', 0.05, 0.1); vib(5); }
    }, () => {
      tick = 0;
      if (dy < -95) finish(() => {
        m.style.transform = ''; m.style.setProperty('--lift', dy + 'px'); m.classList.add('mold-lifted');
        playPopTone(680, 'triangle', 0.25, 0.28); vib([20, 30, 40]);
        timers.push(setTimeout(() => {
          showFinalCard('هوب! انقلب القالب وانكشف الطبق ✨', ['🍯', '💚', '⭐']);
          const s = $('goldenSweep'); s.classList.remove('hidden'); s.classList.add('golden-shine-bar');
        }, 340));
      }); else { spring(m); prog(0); dy = 0; }
    });
  }},

  taboon: {hint: 'اضغط مطولاً عالرغيف لحد ما ينتفخ وينشق 🫓', hand: 'hold', layer(L) {
    const w = $('taboonBreadWhole'); w.style.transformOrigin = '50% 100%';
    hold(L, 1700, p => { w.style.transform = `scale(${1 + p * .18},${1 + p * .3})`; },
      () => finish(() => {
        w.style.transform = '';
        $('breadLeftHalf').classList.add('bread-half-left'); $('breadRightHalf').classList.add('bread-half-right');
        playPopTone(560, 'triangle', 0.2, 0.25); vib(40);
        timers.push(setTimeout(() => showFinalCard('انشق رغيف الطابون الساخن عن وجبتك! 🫓🔥', ['🫓', '🔥', '✨']), 340));
      }),
      p => { playNoiseBurst(260 + p * 380, 0.14, 0.09, 'lowpass'); vib(6); });
  }},

  basket: {hint: 'هزّ السلة: انقر عليها ٤ نقرات 🧺', hand: 'tap', layer(L) {
    const lid = $('heritageBasketLid'); let n = 0;
    L.onpointerdown = () => {
      if (ctl.done) return; touched(); n++; prog(n / 4);
      lid.animate([{transform: 'none'}, {transform: 'rotate(-8deg) translateY(-8px)'}, {transform: 'rotate(8deg) translateY(-8px)'}, {transform: 'none'}], {duration: 320});
      playNoiseBurst(1500 + n * 250, 0.2, 0.13); vib(15);
      if (n === 2) showerGarnish(['🌿', '🥜', '🍃']);
      if (n >= 4) finish(() => {
        lid.classList.add('basket-opened'); showerGarnish(['🌿', '🥜', '🍃', '✨']); playPopTone(1174, 'sine', 0.6, 0.25);
        timers.push(setTimeout(() => showFinalCard('انفتحت السلة التراثية عن وجبتك! 🧺✨', ['🌿', '🫒', '✨']), 360));
      });
    };
  }},

  capsule: {hint: 'لفّ مقبض الآلة بإصبعك دورتين 🔮', hand: 'circle', layer(L) {
    const cap = $('gachaponCapsule');
    circle(L, 720, (deg, s) => { cap.style.transform = `rotate(${deg}deg) translateY(${s % 2 ? -10 : 0}px)`; playPopTone(460 + s * 22, 'square', 0.05, 0.1); vib(6); },
      () => finish(() => {
        cap.style.transform = ''; cap.classList.add('capsule-tumbling');
        timers.push(setTimeout(() => {
          cap.classList.remove('capsule-tumbling'); $('capsuleBelt').style.opacity = '0';
          $('capsuleTopHalf').classList.add('cap-top-open'); $('capsuleBottomHalf').classList.add('cap-bottom-open');
          playPopTone(780); vib(30);
          timers.push(setTimeout(() => showFinalCard('مبروك! طلعت لك هاي الأكلة من الكبسولة 🔮🎉', ['🔮', '⭐', '✨']), 340));
        }, 520));
      }));
  }},

  snap: {hint: 'اسحب كل مكوّن لنص الدائرة ⚡', hand: 'drag', layer(L) {
    const ring = $('snapTargetRing'), ings = currentDish.ingredients.slice(0, 4);
    const P = [[-110, -92], [110, -92], [-110, 92], [110, 92]]; let got = 0;
    ings.forEach((em, i) => {
      const c = document.createElement('div'); c.className = 'gchip'; c.textContent = em;
      c.style.transform = `translate(${P[i][0]}px,${P[i][1]}px)`; L.append(c);
      let s = null, cur = P[i].slice();
      c.onpointerdown = e => { e.stopPropagation(); try { c.setPointerCapture(e.pointerId); } catch (_) {} s = {x: e.clientX - cur[0], y: e.clientY - cur[1]}; touched(); c.classList.add('lift'); playPopTone(520 + i * 60, 'sine', 0.06, 0.08); };
      c.onpointermove = e => { if (!s) return; cur = [e.clientX - s.x, e.clientY - s.y]; c.style.transform = `translate(${cur[0]}px,${cur[1]}px) scale(1.12)`; };
      c.onpointerup = c.onpointercancel = () => {
        if (!s) return; s = null; c.classList.remove('lift');
        if (Math.hypot(cur[0], cur[1]) < 60) {
          c.style.pointerEvents = 'none';
          c.animate([{transform: `translate(${cur[0]}px,${cur[1]}px) scale(1.1)`}, {transform: 'translate(0,0) scale(.2)', opacity: 0}], {duration: 260, fill: 'forwards'});
          ring.animate([{transform: 'scale(1)'}, {transform: 'scale(1.18)'}, {transform: 'scale(1)'}], {duration: 300});
          got++; prog(got / ings.length); playPopTone(350 + got * 120, 'sine', 0.12, 0.18); vib(12);
          if (got >= ings.length) finish(() => { ring.style.transform = 'scale(1.3)'; timers.push(setTimeout(() => showFinalCard('سناب! اندمجت المكونات وتكوّن الطبق ⚡🍽️', ['⚡', '✨', '⭐']), 200)); });
        } else { c.style.transition = 'transform .35s cubic-bezier(.3,1.5,.5,1)'; cur = P[i].slice(); c.style.transform = `translate(${cur[0]}px,${cur[1]}px)`; setTimeout(() => c.style.transition = '', 360); }
      };
    });
  }},

  magnet: {hint: 'اضغط مطولاً وخلّي المغناطيس يسحب المكونات 🧲', hand: 'hold', layer(L) {
    const core = $('magnetCore'), pool = currentDish.ingredients;
    hold(L, 1800, p => { core.style.transform = `scale(${1 + p * .3}) rotate(${p * 8 * Math.sin(performance.now() / 40)}deg)`; },
      () => finish(() => { core.style.transform = 'scale(1.35)'; vib(40); timers.push(setTimeout(() => showFinalCard('انجذبت كل المكونات بقوة المغناطيس! 🧲✨', ['🧲', '⚡', '⭐']), 220)); }),
      p => {
        const a = Math.random() * Math.PI * 2, c = document.createElement('div'); c.className = 'gchip small'; c.textContent = pool[Math.floor(Math.random() * pool.length)];
        L.append(c);
        c.animate([{transform: `translate(${Math.cos(a) * 140}px,${Math.sin(a) * 120}px) scale(1)`, opacity: 1}, {transform: 'translate(0,0) scale(.2)', opacity: 0}], {duration: 420, easing: 'ease-in', fill: 'forwards'}).onfinish = () => c.remove();
        playPopTone(380 + p * 420, 'triangle', 0.06, 0.1); vib(5);
      });
  }},

  iris: {hint: 'اسحب إصبعك من النص لبرا وافتح العدسة 📷', hand: 'out', layer(L) {
    const c = $('irisApertureCircle'); let d = 0, tick = 0;
    drag(L, (dx, dy) => {
      d = Math.min(150, Math.hypot(dx, dy)); c.style.transition = 'none'; c.style.transform = `scale(${1 + d / 45})`; prog(d / 110);
      if (d - tick > 20) { tick = d; playPopTone(420 + d * 3, 'sine', 0.06, 0.08); }
    }, () => {
      tick = 0;
      if (d >= 110) finish(() => { c.style.transition = ''; c.style.transform = 'scale(7.5)'; c.style.backgroundColor = 'rgba(254,243,199,.95)'; playPopTone(520, 'sine', 0.35, 0.2); vib(30); timers.push(setTimeout(() => showFinalCard('سطع الطبق تحت الضو! 📷✨', ['🌟', '✨', '⭐']), 520)); });
      else { c.style.transition = 'transform .4s ease'; c.style.transform = 'scale(1)'; prog(0); d = 0; }
    });
  }},

  rising: {hint: 'افقع ٨ فقاعات وهي طالعة من القدر 🫧', hand: 'tap', layer(L) {
    let n = 0; const H = stageRect().height;
    const spawn = () => {
      if (ctl.done) return;
      const b = document.createElement('div'), s = 46 + Math.random() * 22;
      b.className = 'gbub'; b.style.width = b.style.height = s + 'px'; b.style.left = (8 + Math.random() * 74) + '%';
      L.append(b);
      const a = b.animate([{transform: 'translateY(0)'}, {transform: `translateY(-${H + 80}px)`}], {duration: 2600 + Math.random() * 900, easing: 'linear'});
      a.onfinish = () => b.remove();
      b.onpointerdown = e => {
        e.stopPropagation(); if (ctl.done) return; touched(); a.pause(); b.style.pointerEvents = 'none';
        b.animate([{transform: getComputedStyle(b).transform + ' scale(1)', opacity: 1}, {transform: getComputedStyle(b).transform + ' scale(1.7)', opacity: 0}], {duration: 180, fill: 'forwards'}).onfinish = () => b.remove();
        n++; prog(n / 8); playPopTone(380 + n * 45, 'sine', 0.08, 0.16); vib(8);
        if (n >= 8) finish(() => timers.push(setTimeout(() => showFinalCard('اكتمل الغليان وتشكّلت وجبتك! 🫧🍲', ['🫧', '✨', '⭐']), 260)));
      };
    };
    spawn(); const iv = setInterval(spawn, 480); ctl.stops.push(() => clearInterval(iv));
    L.onpointerdown = () => touched();
  }},

  gauge: {hint: 'انقر بسرعة لحد ما يمتلي عدّاد الشهية 🧭', hand: 'tap', layer(L) {
    const needle = $('gaugeNeedleGroup'), label = $('gaugeStatusLabel'); let lv = 0, raf = 0, last = 0;
    const draw = () => { needle.style.transform = `rotate(${-75 + 150 * lv}deg)`; prog(lv); };
    const decay = t => { if (ctl.done) return; const dt = (t - last) / 1000; last = t; lv = Math.max(0, lv - dt * .28); draw(); raf = lv > 0 ? requestAnimationFrame(decay) : 0; };
    L.onpointerdown = () => {
      if (ctl.done) return; touched(); lv = Math.min(1, lv + .12); draw();
      label.textContent = lv < .4 ? 'كمان! 👊' : lv < .8 ? 'أسرع أسرع! 🔥' : 'قرّبت! 🤩';
      playPopTone(380 + lv * 500, 'triangle', 0.05, 0.12); vib(6);
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(decay); }
      if (lv >= 1) finish(() => {
        cancelAnimationFrame(raf);
        const angles = [-68, -22, 22, 68], names = ['خفيف ومنعش 🥗', 'دسم ومشبّع 🍖', 'حار ومبهّر 🌶️', 'حلو ولذيذ 🍯'];
        const i = ({light: 0, heavy: 1, spicy: 2, sweet: 3})[currentDish.appetite] ?? 1;
        needle.style.transform = `rotate(${angles[i]}deg)`; label.textContent = 'النتيجة: ' + names[i]; playPopTone(880, 'sine', 0.25, 0.25); vib(30);
        timers.push(setTimeout(() => showFinalCard('عدّاد الشهية اختار لك: ' + names[i], ['🧭', '✨', '⭐']), 550));
      });
    };
    ctl.stops.push(() => cancelAnimationFrame(raf));
  }},

  coffee: {hint: 'حرّك القهوة بإصبعك بدوائر لحد ما تبين الصورة ☕', hand: 'circle', layer(L) {
    const icon = $('coffeeReflectionIcon');
    circle(L, 720, (deg, s) => {
      const p = Math.min(1, deg / 720); icon.style.opacity = String(.3 + p * .6); icon.style.transform = `scale(${.75 + p * .4}) rotate(${deg / 6}deg)`;
      playNoiseBurst(600 + (s % 4) * 120, 0.12, 0.06, 'lowpass'); vib(4);
      if (s % 2 === 0) { const r = document.createElement('div'); r.className = 'gring'; L.append(r); r.animate([{transform: 'scale(.3)', opacity: .9}, {transform: 'scale(1.5)', opacity: 0}], {duration: 900}).onfinish = () => r.remove(); }
    }, () => finish(() => {
      icon.style.opacity = '1'; icon.style.transform = 'scale(1.45)'; playPopTone(587.33, 'sine', 0.4, 0.2); vib(25);
      timers.push(setTimeout(() => showFinalCard('بانت صورة الطبق بفنجان القهوة! ☕✨', ['☕', '✨', '🌟']), 520));
    }));
  }},

  knife: {hint: 'اشطب بإصبعك بسرعة عالطبق ضربتين 🔪', hand: 'swipe', layer(L) {
    let n = 0; const beam = $('knifeBeam');
    drag(L, () => {}, r => {
      if (ctl.done || Math.hypot(r.dx, r.dy) < 90 || r.ms > 700) return;
      n++; prog(n / 2); vib(20);
      if (n === 1) {
        beam.classList.remove('hidden', 'knife-slash-beam'); void beam.offsetWidth; beam.classList.add('knife-slash-beam'); playKnifeSliceSound();
        document.querySelectorAll('.knife-slice').forEach((s, i) => { s.style.transform = `rotate(${(i - 2.5) * 4}deg) translateY(6px)`; });
      } else finish(() => { beam.classList.remove('knife-slash-beam'); void beam.offsetWidth; runKnifeMode(); });
    });
  }},

  spice: {hint: 'امسح بإصبعك يمين ويسار ٣ مرات 🌊', hand: 'swipe', layer(L) {
    let n = 0; const ids = ['spiceWave1', 'spiceWave2', 'spiceWave3'];
    drag(L, () => {}, r => {
      if (ctl.done || Math.abs(r.dx) < 70 || Math.abs(r.dx) < Math.abs(r.dy)) return;
      const w = $(ids[n]); w.classList.remove('hidden'); w.classList.add('spice-wave-layer');
      playNoiseBurst(900 + n * 400, 0.35, 0.14); vib(15); n++; prog(n / 3);
      if (n >= 3) finish(() => timers.push(setTimeout(() => showFinalCard('انزاحت موجات الزعفران والسماق عن الطبق! 🌊✨', ['🟡', '🔴', '✨']), 600)));
    });
  }},

  cloth: {hint: 'اسحب السفرة عن الطبق بإصبعك 🪡', hand: 'up', layer(L) {
    const c = $('embroideredCloth'); let d = 0;
    drag(L, (dx, dy) => { d = Math.hypot(dx, dy); c.style.transition = 'none'; c.style.transform = `translate(${dx * .8}px,${dy * .8}px) rotate(${dx / 12}deg) skew(${-dx / 30}deg,${-dy / 40}deg)`; prog(d / 100); },
      () => { if (d >= 100) finish(() => { c.style.transform = ''; isBusy = false; liftEmbroideredCloth(); vib(25); }); else { spring(c); prog(0); d = 0; } });
  }},

  lantern: {hint: 'اضغط مطولاً عالفانوس لحد ما يضوي 🏮', hand: 'hold', layer(L) {
    const h = $('lanternGlowHalo');
    hold(L, 1800, p => { h.style.transform = `scale(${1 + p * 1.6})`; h.style.backgroundColor = `rgba(253,224,71,${.25 + p * .6})`; h.style.boxShadow = `0 0 ${80 * p}px ${40 * p}px rgba(251,191,36,${.9 * p})`; },
      () => finish(() => { h.style.transform = 'scale(2.6)'; playPopTone(659.25, 'sine', 0.45, 0.22); vib(30); timers.push(setTimeout(() => showFinalCard('ضوّى الفانوس وكشف نجمة السفرة! 🏮✨', ['🏮', '🌟', '✨']), 420)); }),
      p => { playPopTone(520 + p * 300 + Math.random() * 40, 'sine', 0.08, 0.06); vib(4); });
  }}
};

window.Gestures = {
  arm(mode) {
    cleanup(true);
    const g = G[mode]; if (!g) return;
    ctl = {mode, done: false, stops: [], idle: 0};
    $('stageHint').textContent = g.hint;
    if (g.layer) { g.layer(overlay()); prog(0); } else { const b = $('gProg'); if (b) b.hidden = true; }
    hand(g.hand);
    const st = $('stage');
    const onAny = () => touched();
    st.addEventListener('pointerdown', onAny, true);
    ctl.stops.push(() => st.removeEventListener('pointerdown', onAny, true));
    ctl.idle = setTimeout(showHelp, 12000);
  },
  disarm() { cleanup(true); },
  auto() {                       /* fallback if someone gets stuck */
    if (!ctl || ctl.done) return;
    const mode = ctl.mode; cleanup(true);
    ['upsideDownMold', 'taboonBreadWhole', 'gachaponCapsule', 'magnetCore', 'irisApertureCircle', 'embroideredCloth'].forEach(id => { const e = $(id); if (e) e.style.transform = ''; });
    isBusy = false; activeMode = mode; handlePrimaryAction();
  }
};
})();
