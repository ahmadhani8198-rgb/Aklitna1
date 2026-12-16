/* 🎡 the wheel: pops up by itself over the app, spins, ticks, and lands on a dish — never the same spin twice in a row.
   Wheel.spin(type, {onDone, voice}) picks with the app's own pickMeal (so "not cooked lately" still counts), then commits it. */
(function () {
  'use strict';
  const A = () => window.App;
  const TAU = Math.PI * 2;
  let busy = false, ac = null, lastPat = -1;
  try { lastPat = +localStorage.getItem('aklatna-wheel-pat'); } catch (e) {}

  function tick(strong) {
    try {
      if (localStorage.getItem('aklatna-tap') === 'off') return;
    } catch (e) {}
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
      o.type = 'square'; o.frequency.value = strong ? 1400 : 2100;
      g.gain.setValueAtTime(strong ? 0.09 : 0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
      o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.035);
    } catch (e) {}
    try { if (navigator.vibrate) navigator.vibrate(strong ? 18 : 4); } catch (e) {}
  }
  const ease = {
    out: x => 1 - Math.pow(1 - x, 3),
    out5: x => 1 - Math.pow(1 - x, 5),
    inout: x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2,
    lin: x => x,
    in: x => x * x * x
  };
  /* every pattern is a list of [ms, slices to travel (or 'rest' for whatever is left), easing]. Total always lands on the target. */
  function pattern(n, idx) {
    const s = 1 / n * 360;                   /* one slice in degrees */
    const P = [
      /* 0: fast, then slows down nicely */
      [[3600, 'rest', 'out5']],
      /* 1: starts slow, speeds up, slows down */
      [[900, 0.6 * n, 'in'], [3400, 'rest', 'out']],
      /* 2: almost stops one slice early… holds… then one more step */
      [[3300, 'rest-1', 'out5'], [650, 0, 'pause'], [700, 1, 'inout']],
      /* 3: slows down, changes its mind, speeds up again */
      [[2200, 2.2 * n, 'out'], [300, 0, 'pause'], [2900, 'rest', 'inout']],
      /* 4: goes one past, then rolls back */
      [[3400, 'rest+1', 'out5'], [420, 0, 'pause'], [600, -1, 'inout']],
      /* 5: two fake stops */
      [[2400, 'rest-2', 'out'], [450, 0, 'pause'], [650, 1, 'inout'], [450, 0, 'pause'], [700, 1, 'inout']]
    ];
    return P[idx].map(([ms, d, e]) => [ms, d, e, s]);
  }
  function choosePattern() {
    let i; do { i = Math.floor(Math.random() * 6); } while (i === lastPat);
    lastPat = i; try { localStorage.setItem('aklatna-wheel-pat', String(i)); } catch (e) {}
    return i;
  }
  /* turn the pattern into absolute segments [t0, t1, a0, a1, ease] in degrees */
  function plan(n, total, idx) {
    const segs = pattern(n, idx), s = 360 / n;
    let fixed = 0; segs.forEach(([, d]) => { if (typeof d === 'number') fixed += d * s; });
    /* the 'rest' piece takes whatever brings the wheel to `total` once the other pieces are added
       ("rest-1" + a later +1 step = stops one slice early first; "rest+1" + a later -1 = one past, then back) */
    const restAmount = total - fixed;  /* lands exactly on total once the later steps are added */
    const out = []; let t = 0, a = 0;
    segs.forEach(([ms, d, e]) => {
      const delta = typeof d === 'number' ? d * s : restAmount;
      out.push([t, t + ms, a, a + delta, e]); t += ms; a += delta;
    });
    return {segs: out, ms: t};
  }
  function angleAt(p, t) {
    for (const [t0, t1, a0, a1, e] of p.segs) {
      if (t <= t1) { if (e === 'pause' || t1 === t0) return a0; const x = Math.max(0, Math.min(1, (t - t0) / (t1 - t0))); return a0 + (a1 - a0) * ease[e](x); }
    }
    const L = p.segs[p.segs.length - 1]; return L[3];
  }

  function el(tag, cls, txt) { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  const sameName = (a, b) => String(a || '').trim() === String(b || '').trim();

  function lastCooked(name) {
    const S = A().S, keys = Object.keys(S.plan || {}).sort().reverse(), tk = A().keyOf(A().today());
    for (const k of keys) { if (k >= tk) continue; const p = S.plan[k]; if (A().TYPE_KEYS.some(t => p[t] && sameName(p[t].food, name))) { const d = Math.round((Date.parse(tk) - Date.parse(k)) / 864e5); return d; } }
    return null;
  }

  function slicesFor(type, target) {
    const S = A().S, all = (S.foods || []).filter(f => f.type === type).map(f => f.name);
    const uniq = [...new Set(all)];
    let pick = uniq.filter(n => !sameName(n, target));
    for (let i = pick.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pick[i], pick[j]] = [pick[j], pick[i]]; }
    pick = pick.slice(0, 7); pick.splice(Math.floor(Math.random() * (pick.length + 1)), 0, target);
    while (pick.length < 4) pick = pick.concat(pick).slice(0, Math.max(4, pick.length * 2));   /* few dishes: repeat them so it still looks like a wheel */
    return pick.slice(0, 8);
  }

  const COLORS = ['#3F6A22', '#E4ECD8', '#7E9C5E', '#F4EFD9', '#9DB77F', '#FFFFFF', '#5E8040', '#DCE6CC'];

  function build(names) {
    const n = names.length, wrap = el('div', 'whl-wrap'), disc = el('div', 'whl-disc');
    const stops = names.map((_, i) => COLORS[i % COLORS.length] + ' ' + (i * 360 / n) + 'deg ' + ((i + 1) * 360 / n) + 'deg').join(',');
    disc.style.background = 'conic-gradient(' + stops + ')';
    names.forEach((nm, i) => {
      const f = A().findFood(nm) || {name: nm};
      const it = el('div', 'whl-it'), mid = (i + 0.5) * 360 / n;
      it.style.transform = 'rotate(' + mid + 'deg)';
      const v = A().visual(f); v.classList && v.classList.add('whl-v'); it.append(v);
      disc.append(it);
    });
    const hub = el('div', 'whl-hub'); hub.innerHTML = '<img src="icon-192.png" alt="">';
    const ptr = el('div', 'whl-ptr');
    wrap.append(ptr, disc, hub);
    return {wrap, disc, ptr};
  }

  function confetti(box) {
    const E = ['🎉', '✨', '🌿', '🫒', '💚', '⭐'];
    for (let i = 0; i < 16; i++) {
      const c = el('i', 'whl-cf', E[i % E.length]);
      const a = Math.random() * TAU, d = 90 + Math.random() * 120;
      c.style.setProperty('--x', Math.round(Math.cos(a) * d) + 'px'); c.style.setProperty('--y', Math.round(Math.sin(a) * d - 40) + 'px');
      c.style.animationDelay = (Math.random() * 120) + 'ms'; box.append(c);
    }
  }

  /** spin for a meal type. opts: {voice:true} closes by itself; {onDone(food)} */
  function spin(type, opts) {
    opts = opts || {};
    if (busy) return;
    const App = A(); if (!App) return;
    const S = App.S;
    if (!(S.foods || []).some(f => f.type === type)) { App.openChoose(type); return; }
    busy = true;
    const exclude = (opts.exclude || []).slice();
    /* v73: the voice already chose (on the server): the wheel lands on that dish and only shows it */
    const m = opts.target ? {food: opts.target, sides: []} : (App.pickMeal(type, exclude) || App.pickMeal(type, []));
    if (!m) { busy = false; return; }
    const names = slicesFor(type, m.food), n = names.length, ti = names.findIndex(x => sameName(x, m.food));
    const ov = el('div', 'whl-ov'); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'العجلة');
    const stage = el('div', 'whl-stage');
    const w = build(names);
    const label = el('div', 'whl-lbl', '…');
    stage.append(w.wrap, label); ov.append(stage); document.body.append(ov);
    requestAnimationFrame(() => ov.classList.add('on'));
    /* the pointer is on top (0deg). Slice i covers [i*s, (i+1)*s] clockwise; to put the middle of slice ti under the pointer the disc turns -mid */
    const s = 360 / n, start = Math.random() * 360;
    const mid = (ti + 0.5) * s + (Math.random() - 0.5) * s * 0.5;
    const turns = 5 + Math.floor(Math.random() * 3);
    const total = turns * 360 + ((360 - mid - start) % 360 + 360) % 360;
    const p = plan(n, total, choosePattern());
    let t0 = 0, lastIdx = -1, raf = 0, closed = false;
    const under = a => { const r = ((-(start + a)) % 360 + 360) % 360; return Math.floor(r / s) % n; };
    function frame(now) {
      if (closed) return;
      if (!t0) t0 = now;
      const t = now - t0, a = angleAt(p, t);
      w.disc.style.transform = 'rotate(' + (start + a) + 'deg)';
      const idx = under(a);
      if (idx !== lastIdx) {
        if (lastIdx !== -1) { tick(false); w.ptr.classList.remove('flick'); void w.ptr.offsetWidth; w.ptr.classList.add('flick'); }
        lastIdx = idx; label.textContent = names[idx];
      }
      if (t < p.ms) raf = requestAnimationFrame(frame); else land();
    }
    raf = requestAnimationFrame(frame);
    function close() {
      if (closed) return; closed = true; cancelAnimationFrame(raf);
      ov.classList.remove('on'); setTimeout(() => ov.remove(), 250); busy = false;
    }
    function land() {
      tick(true);
      const keep = opts.keep;
      if (!opts.target) App.commitMeal(type, {food: m.food, sides: m.sides || [], how: keep ? 'random' : 'hand'}, true);
      if (opts.onDone) try { opts.onDone(m.food); } catch (e) {}
      const f = App.findFood(m.food) || {name: m.food};
      const card = el('div', 'whl-res');
      const pic = el('div', 'whl-pic'); pic.append(App.visual(f));
      const d = lastCooked(m.food);
      const yes = el('button', 'whl-b pri', 'يلّا 👌'), again = el('button', 'whl-b', 'كمان لفّة');
      yes.type = again.type = 'button';
      yes.onclick = () => { close(); App.render(); };
      again.onclick = () => { close(); setTimeout(() => spin(type, Object.assign({}, opts, {target: '', exclude: exclude.concat(m.food)})), 260); };
      card.append(pic, el('b', 'whl-nm', m.food + '!'), el('small', null, d == null ? (App.TYPES[type].n + ' اليوم') : d === 1 ? 'آخر مرة امبارح' : 'آخر مرة قبل ' + d + ' أيام'));
      const row = el('div', 'whl-row'); row.append(yes, again); card.append(row);
      w.wrap.classList.add('done'); stage.append(card); confetti(stage);
      label.textContent = '';
      if (opts.voice) setTimeout(() => { if (!closed) { close(); App.render(); } }, 4500);
    }
    ov.addEventListener('click', e => { if (e.target === ov && w.wrap.classList.contains('done')) { close(); App.render(); } });
  }
  /* for the tests: the patterns must always land exactly on the target */
  window.Wheel = {spin, _plan: plan, _angleAt: angleAt, get busy() { return busy; }};
})();
