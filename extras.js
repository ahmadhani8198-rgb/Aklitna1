/* أكلتنا v22 — 🚫 المطبخ مسكّر · 🧺 مخزن المطبخ · 🎡 عجلة العيلة */
(function () {
'use strict';
const A = window.App, T = window.Together, X = T.X, el = A.el, $ = id => document.getElementById(id);
const S = () => A.S;
const day = () => A.keyOf(A.today());
const tone = (f, w, d, v) => { try { playPopTone(f, w, d, v); } catch (e) {} };
const vib = p => { try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} };
const isCook = () => !A.eater();
const TN = t => A.TYPES[t].n;
const upsert = (key, table, conflict, body, notify) => Cloud.queue({key, method: 'POST', path: '/rest/v1/' + table + '?on_conflict=' + conflict,
  prefer: 'resolution=merge-duplicates,return=minimal', body, notify});
const hid = async () => { const h = await X.house(); return h && h.house_id; };

/* ---------- styles ---------- */
const st = document.createElement('style');
st.textContent = `
.qty{display:inline-block;margin-inline-start:7px;background:#FDEBD5;color:#9A4E0C;border-radius:10px;padding:1px 8px;font-size:12.5px;font-weight:800;vertical-align:middle;border:0;font-family:inherit}
button.qty.add{background:#F4EFE8;color:var(--soft)}
#qtySheet{position:fixed;inset:0;z-index:95;display:flex;flex-direction:column;justify-content:flex-end;direction:rtl}
#qtySheet[hidden]{display:none!important}
#qtySheet .qback{flex:1;background:rgba(60,30,10,.35)}
#qtySheet .qcard{background:#FFF8F0;border-radius:26px 26px 0 0;padding:18px max(18px,env(safe-area-inset-right,0px)) calc(18px + env(safe-area-inset-bottom,0px)) max(18px,env(safe-area-inset-left,0px));box-shadow:0 -8px 30px rgba(120,60,20,.2)}
#qtySheet h3{margin:0 0 12px;font-size:19px;font-weight:900}
#qtySheet .qrow{display:flex;align-items:center;justify-content:center;gap:18px;margin-bottom:14px}
#qtySheet .qrow button{width:52px;height:52px;border-radius:50%;border:0;background:#FDEBD5;color:#9A4E0C;font-size:28px;font-weight:900}
#qtySheet .qrow b{min-width:120px;text-align:center;font-size:22px;font-weight:900}
#qtySheet .qbtns{display:flex;justify-content:space-between;align-items:center;margin-top:14px}
#qtySheet .pbtn{border:0;border-radius:16px;background:var(--g,#4C8A2B);color:#fff;font-weight:800;padding:10px 26px;font-size:16px}
.vflash{animation:vflash 1.6s ease-out 2}
@keyframes vflash{0%{background:#FFE7A8;box-shadow:0 0 0 4px #FFE7A8}100%{background:transparent;box-shadow:0 0 0 0 transparent}}
.xsheet .xchips{display:flex;flex-wrap:wrap;gap:8px}
.xchip{border:1.5px solid var(--line);background:#fff;border-radius:999px;padding:8px 14px;font-weight:800;font-size:15px;color:var(--ink)}
.xchip[aria-pressed="true"]{background:var(--ink);color:var(--card);border-color:var(--ink)}
.pcat{background:var(--card);border:1.5px solid var(--line);border-radius:18px;padding:4px 12px}
.pcat>summary{font-weight:900;font-size:16px;padding:10px 0;cursor:pointer;list-style:none;display:flex;justify-content:space-between}
.pcat>summary small{color:var(--soft);font-weight:700}
.prow{display:flex;align-items:center;gap:8px;padding:7px 0;border-top:1px dashed var(--line)}
.prow .pn{flex:1;min-width:0;font-weight:700}
.prow .pn small{display:block;color:var(--soft);font-weight:600;font-size:12px}
.pseg{display:flex;border:1.5px solid var(--line);border-radius:12px;overflow:hidden;background:#fff}
.pseg button{border:0;background:none;padding:5px 9px;font-size:16px;opacity:.45}
.pseg button[aria-pressed="true"]{opacity:1;background:#F3E8D2}
.prow[data-s="low"] .pn{color:#A9741A}.prow[data-s="out"] .pn{color:#B3382B}
.pbar{position:sticky;bottom:0;background:var(--card);border-radius:16px;padding:10px 12px;border:1.5px solid var(--line);font-weight:800;text-align:center}
.xwheelbox{display:flex;flex-direction:column;align-items:center;gap:10px}
.xwheelbox canvas{max-width:100%;height:auto;filter:drop-shadow(0 6px 10px rgba(74,52,38,.25))}
.xwheelbox .ptr{font-size:30px;margin-bottom:-26px;z-index:2;line-height:1}
.xwho{display:flex;flex-direction:column;gap:6px;width:100%}
.xwho div{display:flex;justify-content:space-between;background:var(--card);border:1.5px solid var(--line);border-radius:14px;padding:8px 12px;font-weight:800}
.xwho small{color:var(--soft);font-weight:700}
.xnew{background:#E8F3DC;color:#3F6A1E;border-radius:8px;padding:1px 7px;font-size:12px;font-weight:900;margin-inline-start:6px}
.xst{border:0;background:#F3E8D2;border-radius:10px;font-size:13px;font-weight:800;padding:3px 8px}
.rlist li{display:flex;align-items:center;gap:6px}.rlist li label{flex:1;min-width:0}
.wcard{--c:#B04F74}.wcard .go{--c:#B04F74}
`;
document.head.append(st);

function sheet(id, title) {
  const s = el('div', 'fsheet xsheet'); s.id = id; s.hidden = true; s.setAttribute('role', 'dialog'); s.setAttribute('aria-modal', 'true');
  const w = el('div', 'wrap'), top = el('div', 'shtop'), x = el('button', 'round', '✕'); x.type = 'button'; x.setAttribute('aria-label', 'إغلاق');
  const t = el('div', 'ttl'), b = el('b', null, title), sm = el('small'); t.append(b, sm); top.append(x, t); w.append(top); s.append(w); document.body.append(s);
  const body = el('div'); body.style.cssText = 'display:flex;flex-direction:column;gap:12px'; w.append(body);
  x.onclick = () => { s.hidden = true; document.body.style.overflow = ''; s.dispatchEvent(new Event('xclose')); };
  return {s, body, title: b, sub: sm, open() { s.hidden = false; document.body.style.overflow = 'hidden'; }, close() { x.click(); }};
}

/* ============ 🚫 المطبخ مسكّر ============ */
const REASONS = [['😴', 'راحة'], ['👥', 'ضيوف عندنا'], ['🍕', 'طلبنا من برّا'], ['🥪', 'سندويش خفيف']];
let closedDlg = null;
function openClosed(type) {
  if (window.Home) Home.focus(type);
  /* v72: a light sheet from the bottom in the app's olive colours: white tiles, one tap and it reaches the house */
  if (!closedDlg) { closedDlg = document.createElement('dialog'); closedDlg.className = 'xclosed x72'; document.body.append(closedDlg);
    closedDlg.addEventListener('click', e => { if (e.target === closedDlg) closedDlg.close(); }); }
  const head = el('div', 'x72h'), ic = el('span', 'x72i', '😴'), tt = el('div');
  tt.append(el('b', null, 'المطبخ مسكّر اليوم؟'), el('small', null, TN(type) + ' اليوم · بيوصل للبيت كله'));
  head.append(ic, tt);
  const box = el('div', 'x72tiles');
  REASONS.forEach(([e, t]) => { const b = el('button', 'x72t'); b.type = 'button'; b.append(el('b', null, e), el('span', null, t)); b.onclick = () => { closedDlg.close(); closeKitchen(type, e + ' ' + t); }; box.append(b); });
  const c = el('button', 'x72no', 'مش هلأ'); c.type = 'button'; c.autofocus = true; c.onclick = () => closedDlg.close();
  closedDlg.replaceChildren(el('i', 'x72grab'), head, box, c); closedDlg.showModal();
}
function closeKitchen(type, reason) {
  const s = S(), gk = day(); s.plan[gk] = s.plan[gk] || {};
  s.plan[gk][type] = {food: 'المطبخ مسكّر', sides: [], changes: [], cooked: true, cooked_at: new Date().toISOString(), how: 'closed', meta: {reason}};
  A.save(); T.mealCooked(type); A.render();
}

/* ============ 🧺 مخزن المطبخ ============ */
const CAT_TXT = `🌶️ بهارات وتوابل: ملح، فلفل أسود، كمون، كزبرة ناشفة، قرفة، هيل، زنجبيل، كركم، بابريكا، فلفل أحمر حار، سبع بهارات، بهارات مقلوبة، بهارات كبسة، بهارات دجاج، جوزة الطيب، قرنفل، يانسون، زعتر، سماق، ورق غار، ريحان ناشف، نعنع ناشف، ثوم بودرة، بصل بودرة، زعفران، مستكة، دقة، ورق ليمون، شطة ناشفة، بهارات لحمة، بهارات سمك، بهارات منسف، كراوية، شمرة، حبة البركة، بهارات مشكلة، مرقة دجاج، مرقة لحمة، ملح ليمون، كاري
🌾 حبوب وبقوليات: رز مصري، رز بسمتي، برغل ناعم، برغل خشن، فريكة، عدس أصفر، عدس بني، حمص حب، فول ناشف، فاصولياء بيضا، فاصولياء حمرا، لوبية، شعيرية، معكرونة، سباغيتي، مفتول، كسكس، جريش، شوفان، طحين أبيض، طحين أسمر، نشا، سميد خشن، سميد ناعم، خميرة، رز أمريكي، رز للسوشي، برغل أحمر، حمص مقشر، عدس مجروش، ماش، ذرة بوشار، شعير، طحين ذرة، فتات خبز
🫒 زيوت ودهون: زيت زيتون، زيت نباتي، زيت قلي، سمنة بلدية، سمنة نباتية، زبدة، خل، دبس رمان، دبس بندورة، دبس عنب، زيت سمسم، زيت ذرة، سمنة زبدة، خل تفاح
🥫 معلبات وصلصات: معجون بندورة، صلصة بندورة، بندورة معلبة، حمص معلب، فول معلب، فطر معلب، ذرة معلبة، تونة، زيتون أخضر، زيتون أسود، مخلل خيار، مخلل لفت، طحينة، مايونيز، كاتشب، خردل، صويا صوص، مربى، حلاوة، شطة، سلطة جاهزة، مكدوس، فول مدمس، حمص بطحينة جاهز، صلصة باربكيو، صلصة ثوم، صلصة حارة، عسل أسود، شوكولاتة دهن، مرتديلا، لانشون، ذرة حلوة
🥛 ألبان وبيض: حليب، لبن، لبنة، جبنة بيضاء، جبنة صفراء، جبنة حلوم، جبنة نابلسية، قشطة، كريمة طبخ، زبادي، بيض، جبنة مثلثات، كريمة خفق، جبنة شيدر، جبنة موزاريلا، جبنة كريمية، لبنة مكعبات، حليب بودرة، حليب أطفال، لبن عيران، جميد
🥬 خضار وفواكه: بصل، ثوم، بندورة، خيار، بطاطا، جزر، باذنجان، كوسا، فلفل أخضر، فلفل حلو، فلفل حار، زهرة، ملفوف، خس، بقدونس، نعنع، كزبرة خضراء، سلق، سبانخ، بامية، فاصولياء خضراء، بازيلاء، ليمون، بصل أخضر، يقطين، ورق عنب، فجل، شمندر، تفاح، موز، برتقال، عنب، فراولة، بطيخ، شمام، رمان، مانجا، إجاص، خوخ، مشمش، كيوي، أفوكادو، بلح، تين، كلمنتينا، جريبفروت، فطر، زنجبيل طازة، ملوخية، خبيزة، فقوس، فلفل ألوان، بطاطا حلوة، قرع، بروكلي، شبت، زعتر أخضر، جرجير، ذرة
🍗 لحوم ودجاج وسمك: دجاج كامل، صدور دجاج، أوراك دجاج، لحمة مفرومة، لحمة قطع، لحمة عجل، كبدة، سجق، سمك، جمبري، أجنحة دجاج، دجاج مقطع، فيليه دجاج، ستيك، لحمة خروف، كفتة، شاورما، نقانق، برغر، كبة مجمدة، سمك فيليه، سردين
🥜 مكسرات وحلويات: لوز، صنوبر، جوز، فستق حلبي، كاجو، فول سوداني، سكر، سكر ناعم، عسل، بيكنج باودر، فانيلا، جوز هند، سمسم، قطايف، عجينة كنافة، شعر كنافة، ماء ورد، ماء زهر، شوكولاتة، كاكاو، زبيب، تمر، قمر الدين، جيلي، بودنغ، كعك، بسكويت، شيبس، بزر، مكسرات مشكلة، علكة، سكاكر، كيك جاهز، حلاوة طحينية
☕ مشروبات: شاي، قهوة، نسكافيه، سحلب، ميرمية، يانسون شاي، عصير، مي معدنية، كولا، مشروب غازي، عصير برتقال، شاي أخضر، بابونج، قهوة عربية، قهوة سادة، كابتشينو، زهورات، مشروب طاقة
🧼 منظفات وأدوات: سائل جلي، صابون إيدين، مناديل، ورق مطبخ، أكياس زبالة، مسحوق غسيل، منعم، كلور، منظف أرضيات، منظف زجاج، اسفنج جلي، قفازات، قصدير، ورق زبدة، أكياس فريزر، معطر جو، مبيض، مزيل دهون، منظف حمام، منظف مطبخ، ملمع، كاسات بلاستيك، صحون بلاستيك، معالق بلاستيك، نايلون تغليف، ولاعة، كبريت، شمع، بطاريات، لمبة، مبيد حشرات، فحم، أكياس تسوق، اسفنج حمام
🧴 عناية شخصية: شامبو، بلسم، صابون، شاور جل، معجون أسنان، فرشاة أسنان، مزيل عرق، كريم، قطن، أعواد أذن، ماكينة حلاقة، رغوة حلاقة، فوط صحية، مناديل مبللة، معقم، لاصق جروح، بنادول، فيتامينات
👶 الأطفال: حفاضات، مناديل أطفال، سيريلاك، شامبو أطفال، كريم حفاض، رضاعة، لهاية، أكل أطفال
🍞 مخبوزات وفطور: خبز، خبز كماج، خبز طابون، خبز توست، كعك بسمسم، معجنات، كورن فليكس، زعتر مطحون، جبنة بالخبز، فلافل جاهزة
🧊 مجمدات: خضار مشكلة مجمدة، بازيلاء مجمدة، بامية مجمدة، ملوخية مجمدة، ورق عنب مجمد، بطاطا مقلية مجمدة، بيتزا مجمدة، آيس كريم، ثلج`;
const CATS = CAT_TXT.split('\n').map(l => { const i = l.indexOf(': '); return {c: l.slice(0, i), items: l.slice(i + 2).split('، ')}; });
let PAN = null, panQ = '', notifyT = null, lastChange = 0;
const pstat = n => (S().pantry && S().pantry[n] && S().pantry[n].s) || 'ok';
const allCats = () => { const cu = S().pcustom || []; return cu.length ? CATS.concat([{c: '➕ أصنافنا', items: cu.map(x => x.t)}]) : CATS; };

async function pushRow(item, status, cat, custom) {
  const h = await hid(); if (!h) return;
  const n = (S().pantry || {})[item];
  upsert('pan:' + h + ':' + item, 'pantry', 'house_id,item', {house_id: h, item, cat: cat || null, status, note: (n && n.note) || null, custom: !!custom, updated_at: new Date().toISOString()});
}
function setStatus(item, status, cat, custom) {
  const s = S(); s.pantry = s.pantry || {};
  if (status === 'ok') delete s.pantry[item]; else s.pantry[item] = {s: status, note: (s.pantry[item] && s.pantry[item].note) || ''};
  lastChange = Date.now();
  s.shop = s.shop && s.shop.items ? s.shop : {items: [], note: ''};
  const items = s.shop.items, ix = items.findIndex(i => i.t === item && !i.done);
  let added = false;
  if (status === 'ok') { if (ix >= 0 && items[ix].pan) items.splice(ix, 1); }
  else if (ix < 0) {
    const late = s.shop.notifiedAt && Date.now() - s.shop.notifiedAt < 12 * 3600e3 && items.some(i => !i.done);
    items.push({t: item, done: false, pan: 1, at: Date.now(), n: late ? 1 : 0}); added = true;
  }
  if (added) { s.pnotify = (s.pnotify || []).concat(item); }
  else if (status === 'ok') s.pnotify = (s.pnotify || []).filter(x => x !== item);
  A.save(); pushRow(item, status, cat, custom);
  if (X.linked()) { X.pushShop(null); clearTimeout(notifyT); notifyT = setTimeout(flushNotify, 20000); }
  A.render();
}
function flushNotify() {
  const s = S(), names = (s.pnotify || []).filter(n => (s.shop.items || []).some(i => i.t === n && !i.done)); s.pnotify = [];
  if (!names.length || !X.linked()) { A.save(); return; }
  const late = names.every(n => (s.shop.items.find(i => i.t === n) || {}).n);
  s.shop.notifiedAt = Date.now(); A.save();
  const left = s.shop.items.filter(i => !i.done).length;
  X.pushShop({roles: X.MEN, title: late ? '➕ إضافة على الطلبية' : '🛒 ناقص بالمطبخ', body: names.slice(0, 4).join('، ') + (names.length > 4 ? '…' : ''), url: '#shop', tag: 'shop', persist: true, badge: left});
  X.toast(navigator.onLine ? 'وصل للي بيجيب الطلبات 🛒' : 'رح يوصل أول ما يرجع النت 🛒');
}
const ITEM_EMO = {'ملح': '🧂', 'فلفل أسود': '⚫', 'كمون': '🌰', 'كزبرة ناشفة': '🌿', 'قرفة': '🪵', 'هيل': '🫛', 'زنجبيل': '🫚', 'كركم': '🟡', 'بابريكا': '🌶️', 'فلفل أحمر حار': '🌶️', 'سبع بهارات': '🫙', 'بهارات مقلوبة': '🍛', 'بهارات كبسة': '🍛', 'بهارات دجاج': '🍗', 'جوزة الطيب': '🌰', 'قرنفل': '🌸', 'يانسون': '⭐', 'زعتر': '🌿', 'سماق': '🍂', 'ورق غار': '🍃', 'ريحان ناشف': '🌿', 'نعنع ناشف': '🍃', 'ثوم بودرة': '🧄', 'بصل بودرة': '🧅', 'زعفران': '🌼', 'مستكة': '💎', 'دقة': '🥣', 'ورق ليمون': '🍋', 'رز مصري': '🍚', 'رز بسمتي': '🍚', 'برغل ناعم': '🌾', 'برغل خشن': '🌾', 'فريكة': '🌾', 'عدس أصفر': '🫘', 'عدس بني': '🫘', 'حمص حب': '🫘', 'فول ناشف': '🫘', 'فاصولياء بيضا': '🫘', 'فاصولياء حمرا': '🫘', 'لوبية': '🫘', 'شعيرية': '🍜', 'معكرونة': '🍝', 'سباغيتي': '🍝', 'مفتول': '🥣', 'كسكس': '🥣', 'جريش': '🌾', 'شوفان': '🥣', 'طحين أبيض': '🌾', 'طحين أسمر': '🌾', 'نشا': '🥄', 'سميد خشن': '🌾', 'سميد ناعم': '🌾', 'خميرة': '🍞', 'زيت زيتون': '🫒', 'زيت نباتي': '🌻', 'زيت قلي': '🍳', 'سمنة بلدية': '🧈', 'سمنة نباتية': '🧈', 'زبدة': '🧈', 'خل': '🍶', 'دبس رمان': '🍷', 'دبس بندورة': '🍅', 'دبس عنب': '🍇', 'معجون بندورة': '🍅', 'صلصة بندورة': '🥫', 'بندورة معلبة': '🥫', 'حمص معلب': '🥫', 'فول معلب': '🥫', 'فطر معلب': '🍄', 'ذرة معلبة': '🌽', 'تونة': '🐟', 'زيتون أخضر': '🫒', 'زيتون أسود': '🫒', 'مخلل خيار': '🥒', 'مخلل لفت': '🫙', 'طحينة': '🫙', 'مايونيز': '🥚', 'كاتشب': '🍅', 'خردل': '🌭', 'صويا صوص': '🍶', 'مربى': '🍓', 'حلاوة': '🍬', 'شطة': '🌶️', 'سلطة جاهزة': '🥗', 'حليب': '🥛', 'لبن': '🥛', 'لبنة': '🥣', 'جبنة بيضاء': '🧀', 'جبنة صفراء': '🧀', 'جبنة حلوم': '🧀', 'جبنة نابلسية': '🧀', 'قشطة': '🍦', 'كريمة طبخ': '🥛', 'زبادي': '🍶', 'بيض': '🥚', 'جبنة مثلثات': '🧀', 'كريمة خفق': '🍦', 'بصل': '🧅', 'ثوم': '🧄', 'بندورة': '🍅', 'خيار': '🥒', 'بطاطا': '🥔', 'جزر': '🥕', 'باذنجان': '🍆', 'كوسا': '🥒', 'فلفل أخضر': '🫑', 'فلفل حلو': '🫑', 'فلفل حار': '🌶️', 'زهرة': '🥦', 'ملفوف': '🥬', 'خس': '🥬', 'بقدونس': '🌿', 'نعنع': '🌱', 'كزبرة خضراء': '🌿', 'سلق': '🥬', 'سبانخ': '🥬', 'بامية': '🫛', 'فاصولياء خضراء': '🫛', 'بازيلاء': '🫛', 'ليمون': '🍋', 'بصل أخضر': '🧅', 'يقطين': '🎃', 'ورق عنب': '🍇', 'فجل': '🥕', 'شمندر': '🍠', 'تفاح': '🍎', 'موز': '🍌', 'برتقال': '🍊', 'دجاج كامل': '🍗', 'صدور دجاج': '🍗', 'أوراك دجاج': '🍗', 'لحمة مفرومة': '🥩', 'لحمة قطع': '🥩', 'لحمة عجل': '🥩', 'كبدة': '🥩', 'سجق': '🌭', 'سمك': '🐟', 'جمبري': '🦐', 'لوز': '🌰', 'صنوبر': '🌲', 'جوز': '🌰', 'فستق حلبي': '🥜', 'كاجو': '🥜', 'فول سوداني': '🥜', 'سكر': '🧊', 'سكر ناعم': '❄️', 'عسل': '🍯', 'بيكنج باودر': '🧁', 'فانيلا': '🌼', 'جوز هند': '🥥', 'سمسم': '🥯', 'قطايف': '🥞', 'عجينة كنافة': '🥧', 'شعر كنافة': '🧶', 'ماء ورد': '🌹', 'ماء زهر': '🌼', 'شوكولاتة': '🍫', 'كاكاو': '🍫', 'شاي': '🍵', 'قهوة': '☕', 'نسكافيه': '☕', 'سحلب': '🥛', 'ميرمية': '🌿', 'يانسون شاي': '🍵', 'عصير': '🧃', 'مي معدنية': '💧', 'سائل جلي': '🧴', 'صابون إيدين': '🧼', 'مناديل': '🧻', 'ورق مطبخ': '🧻', 'أكياس زبالة': '🗑️', 'مسحوق غسيل': '🧺', 'منعم': '🧴', 'كلور': '🧪', 'منظف أرضيات': '🧹', 'منظف زجاج': '🪟', 'اسفنج جلي': '🧽', 'قفازات': '🧤', 'قصدير': '🥡', 'ورق زبدة': '📄', 'أكياس فريزر': '🧊'};
const KEY_EMO = [[/حفاض|رضاعة|لهاية|أطفال/, '👶'], [/أسنان/, '🪥'], [/مجمد|آيس|ثلج/, '🧊'], [/بطاري|لمبة/, '🔋'], [/فحم|ولاعة|كبريت|شمع/, '🔥'], [/فطر/, '🍄'], [/عنب|زبيب/, '🍇'], [/فراولة/, '🍓'], [/بطيخ|شمام/, '🍉'], [/رمان/, '🍎'], [/مانجا/, '🥭'], [/خوخ|مشمش|إجاص/, '🍑'], [/كيوي/, '🥝'], [/أفوكادو/, '🥑'], [/تمر|بلح|تين/, '🌴'], [/بسكويت|كيك|كعك/, '🍪'], [/شيبس|بزر|مكسرات|بوشار/, '🥜'], [/كولا|غازي|طاقة/, '🥤'], [/دواء|بنادول|فيتامين|لاصق|معقم/, '💊'], [/كريم|قطن|مزيل|حلاقة|فوط/, '🧴'], [/مبيد/, '🪲'], [/بيتزا/, '🍕'], [/برغر|نقانق|شاورما/, '🍔'], [/دجاج|جاج/, '🍗'], [/لحم|كفتة|كباب/, '🥩'], [/سمك/, '🐟'], [/جبن/, '🧀'], [/حليب|لبن/, '🥛'], [/بيض/, '🥚'], [/رز/, '🍚'], [/خبز|كعك|توست/, '🍞'], [/زيت/, '🫒'], [/بندور/, '🍅'], [/بطاط/, '🥔'], [/بصل/, '🧅'], [/ثوم/, '🧄'], [/فلفل|شطة/, '🌶️'], [/ليمون/, '🍋'], [/سكر|حلو/, '🍬'], [/شاي/, '🍵'], [/قهوة/, '☕'], [/عصير/, '🧃'], [/مي|ماء/, '💧'], [/صابون|شامبو/, '🧼'], [/منظف|كلور|جلي/, '🧴'], [/ورق|مناديل|محارم/, '🧻'], [/كيس|أكياس/, '🛍️'], [/بهار|كمون|قرفة/, '🫙'], [/عدس|حمص|فول|فاصوليا/, '🫘'], [/معكرونة|شعيرية/, '🍝'], [/طحين|سميد|برغل/, '🌾']];
const CAT_EMO = c => (c.match(/^\S+/) || ['🛒'])[0];
const itemEmo = (n, c) => { if (ITEM_EMO[n]) return ITEM_EMO[n]; for (const [re, e] of KEY_EMO) if (re.test(n)) return e; return c && c !== '➕ أصنافنا' ? CAT_EMO(c) : '🛒'; };
/* v25: a wooden shelf of jars. Tap a jar: full → half → empty → full */
const JAR = [[/كمون|قرفة|سبع|بهار|قهوة|نسكافيه|كبدة|لحم|سجق|عدس بني|فاصولياء حمرا/, '#9C5A33'], [/كركم|زعفران|عدس أصفر|ذرة|زبدة|سمنة|جبنة صفراء|عسل|ليمون/, '#E2A81B'],
  [/فلفل أسود|زيتون أسود|سمسم أسود|شاي/, '#3A3027'], [/سماق|دبس رمان|فراولة|شمندر/, '#8E2F3A'], [/زعتر|نعنع|بقدونس|ملوخية|كزبرة خضراء|سبانخ|سلق|خس|زيتون أخضر|فلفل أخضر|بامية|كوسا|خيار|ميرمية|هيل/, '#7E8F43'],
  [/بابريكا|شطة|فلفل أحمر|بندورة|معجون|صلصة|فلفل حار|جزر|جمبري/, '#C8402A'], [/زيت/, '#C9A23A'], [/ملح|سكر|طحين|حليب|لبن|لبنة|رز|برغل|شعيرية|معكرونة|سباغيتي|نشا|بيكنج|جبنة|قشطة|كريمة|زبادي|بيض|ثوم|بصل|بطاطا|زهرة|ملفوف|فول|حمص|طحينة|مايونيز|جوز هند|شعر/, '#E9E1D2']];
const CAT_COL = ['#9C5A33', '#D9B77A', '#C9A23A', '#C8402A', '#EDE6D8', '#7E8F43', '#A0463C', '#B98A52', '#6B4A33', '#8FB3C7', '#A8A094'];
const jarCol = (n, ci) => { for (const [re, c] of JAR) if (re.test(n)) return c; return CAT_COL[ci % CAT_COL.length]; };
const LV = {ok: 82, low: 34, out: 0}, NEXT = {ok: 'low', low: 'out', out: 'ok'}, SN = {ok: 'موجود', low: 'قرّب', out: 'خلص'};
let panCat = null;
function renderPantry() {
  if (!PAN) return;
  const q = panQ.trim(), box = PAN.body; box.replaceChildren();
  const cats = allCats(), lows = []; cats.forEach(c => c.items.forEach(n => { if (pstat(n) !== 'ok') lows.push({n, c: c.c}); }));
  PAN.title.textContent = 'رفّ المطبخ'; PAN.sub.textContent = 'اضغطي عالصنف: موجود ← قرّب يخلص ← خلص';
  const search = el('input'); search.type = 'search'; search.placeholder = 'دوّري: كمون، رز، سائل جلي…'; search.value = panQ; search.autocomplete = 'off'; search.className = 'psearch';
  search.oninput = () => { panQ = search.value; renderPantry(); const i = PAN.body.querySelector('input[type=search]'); if (i) { i.focus(); i.setSelectionRange(99, 99); } };
  box.append(search);
  if (panCat == null) panCat = lows.length ? -1 : 0;
  if (panCat === -1 && !lows.length) panCat = 0;
  if (!q) {
    const tabs = el('div', 'ptabs');
    const tab = (i, label) => { const b = el('button', 'ptab' + (panCat === i ? ' on' : ''), label); b.type = 'button'; b.onclick = () => { panCat = i; renderPantry(); }; tabs.append(b); };
    if (lows.length) tab(-1, '🛒 ناقص ' + lows.length);
    cats.forEach((c, i) => tab(i, c.c));
    box.append(tabs);
    setTimeout(() => { const on = tabs.querySelector('.on'); if (on) on.scrollIntoView({block: 'nearest', inline: 'center'}); }, 0);
  }
  const jar = (n, cat, ci, custom) => {
    const st0 = pstat(n), b = el('button', 'jar'); b.type = 'button'; b.dataset.s = st0; b.dataset.n = n; b.setAttribute('aria-label', n + ': ' + SN[st0]);
    /* v26: each item gets its own icon; the state shows as the tile's colour and a 3-step level bar */
    const j = el('span', 'j'), lvl = el('span', 'lvl'); j.append(el('span', 'ie', itemEmo(n, cat)));
    [0, 1, 2].forEach(k => lvl.append(el('i', k < {ok: 3, low: 1, out: 0}[st0] ? 'on' : '')));
    b.append(j, lvl, el('b', null, n), el('small', null, SN[st0]));
    b.onclick = () => { const nx = NEXT[pstat(n)]; tone(nx === 'ok' ? 700 : nx === 'low' ? 560 : 420, 'triangle', .08, .1); vib(10); setStatus(n, nx, cat, custom); renderPantry(); };
    return b;
  };
  const shelf = el('div', 'shelf'), grid = el('div', 'jars');
  let list = [];
  if (q) cats.forEach((c, ci) => c.items.filter(n => n.includes(q)).forEach(n => list.push([n, c.c, ci, c.c === '➕ أصنافنا'])));
  else if (panCat === -1) lows.forEach(x => { const ci = cats.findIndex(c => c.c === x.c); list.push([x.n, x.c, ci, x.c === '➕ أصنافنا']); });
  else { const c = cats[panCat] || cats[0]; c.items.forEach(n => list.push([n, c.c, panCat, c.c === '➕ أصنافنا'])); }
  if (!list.length) grid.append(el('div', 'empty', q ? 'ما لقيت "' + q + '"، ضيفيه تحت.' : 'كله موجود 👌'));
  list.forEach(([n, c, ci, cu]) => grid.append(jar(n, c, ci, cu)));
  shelf.append(grid); box.append(shelf);
  if (panCat === -1 && !q && lows.length) {
    const notes = el('div', 'pnotes'); notes.append(el('small', null, '📝 ملاحظة لغرض (الحجم أو الماركة):'));
    lows.forEach(x => { const nt = (S().pantry[x.n] || {}).note || ''; const b = el('button', 'xchip', x.n + (nt ? ' · ' + nt : '')); b.type = 'button';
      b.onclick = () => { const v = prompt('ملاحظة على ' + x.n, nt); if (v === null) return; S().pantry[x.n].note = v.trim(); A.save(); pushRow(x.n, pstat(x.n), x.c, x.c === '➕ أصنافنا'); renderPantry(); }; notes.append(b); });
    box.append(notes);
  }
  const add = el('div', 'padd');
  const inp = el('input'); inp.type = 'text'; inp.placeholder = '➕ صنف مش بالرف';
  const ab = el('button', 'go', 'ضيفيه'); ab.type = 'button';
  ab.onclick = () => {
    const v = inp.value.trim(); if (!v) return;
    const s = S(); s.pcustom = s.pcustom || [];
    if (!s.pcustom.some(x => x.t === v) && !CATS.some(c => c.items.includes(v))) s.pcustom.push({t: v, c: '➕ أصنافنا'});
    inp.value = ''; panQ = ''; setStatus(v, 'low', '➕ أصنافنا', true); renderPantry();
  };
  add.append(inp, ab); box.append(add);
  const pend = (S().pnotify || []).length;
  if (pend && X.linked()) {
    const bar = el('div', 'pbar2'); bar.append(el('span', null, pend + (pend === 1 ? ' غرض راح' : ' أغراض راحوا') + ' عالطلبية'), el('small', null, 'بتوصل لحالها بعد شوي'));
    const now = el('button', null, 'ابعتي هلأ'); now.type = 'button'; now.onclick = () => { clearTimeout(notifyT); flushNotify(); renderPantry(); }; bar.append(now); box.append(bar);
  }
}
function openPantry() {
  if (!PAN) { PAN = sheet('xPantry', '🧺 مخزن المطبخ'); }
  renderPantry(); PAN.open();
}

/* ============ 🎡 عجلة العيلة ============ */
let WH = null, wType = 'lunch', spinning = false;
const wkey = t => day() + ':' + t;
const wheelOf = t => (S().wheels || {})[wkey(t)];
const picksOf = t => (S().wpicks || {})[wkey(t)] || [];
const COLORS = ['#C2632A', '#5E7A36', '#B04F74', '#C9962E', '#3E7C8C', '#8A5A9E', '#D1823B', '#4F8A5B'];
function slices(t) {
  const m = new Map();
  picksOf(t).forEach(p => { const x = m.get(p.food) || {food: p.food, who: []}; x.who.push(p.who || 'حدا'); m.set(p.food, x); });
  return [...m.values()];
}
function drawWheel(cv, sl, rot) {
  const c = cv.getContext('2d'), W = cv.width, R = W / 2 - 6; c.clearRect(0, 0, W, W);
  c.save(); c.translate(W / 2, W / 2); c.rotate(rot);
  if (!sl.length) { c.beginPath(); c.arc(0, 0, R, 0, 7); c.fillStyle = '#E6D8C2'; c.fill(); }
  const tot = sl.reduce((a, x) => a + x.who.length, 0); let a0 = -Math.PI / 2;
  sl.forEach((x, i) => {
    const a1 = a0 + x.who.length / tot * Math.PI * 2;
    c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, R, a0, a1); c.closePath(); c.fillStyle = COLORS[i % COLORS.length]; c.fill(); c.lineWidth = 3; c.strokeStyle = '#FBF7EF'; c.stroke();
    const mid = (a0 + a1) / 2, flip = Math.cos(mid) < 0;      /* slices on the left read upside down: turn them */
    c.save(); c.rotate(flip ? mid + Math.PI : mid); c.fillStyle = '#fff'; c.font = '800 ' + (sl.length > 6 ? 15 : 19) + 'px Cairo,Tahoma,sans-serif'; c.textAlign = flip ? 'left' : 'right'; c.textBaseline = 'middle';
    c.fillText(x.food.length > 12 ? x.food.slice(0, 11) + '…' : x.food, flip ? -(R - 14) : R - 14, 0); c.restore(); a0 = a1;
  });
  c.beginPath(); c.arc(0, 0, 22, 0, 7); c.fillStyle = '#FBF7EF'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#4A3426'; c.stroke(); c.restore();
}
async function startWheel(type, mins) {
  const s = S(); s.wheels = s.wheels || {};
  const names = s.foods.filter(f => f.type === type).map(f => f.name).slice(0, 80);
  const h = await hid(); if (!h) { X.toast('لازم تربطوا التطبيق أول'); return; }
  const dl = new Date(Date.now() + mins * 60000).toISOString(), row = {house_id: h, day: day(), type, status: 'open', deadline: dl, started_by: X.myName(), options: names, result: null, updated_at: new Date().toISOString()};
  s.wheels[wkey(type)] = row; A.save();
  const t = new Date(dl).toLocaleTimeString('ar', {hour: 'numeric', minute: '2-digit'});
  await upsert('wheel:' + wkey(type), 'wheels', 'house_id,day,type', row, {title: '🎡 عجلة ' + TN(type) + ' اليوم', body: X.myName() + ' فتحت العجلة، اختار أكلتك قبل ' + t, url: '#home', tag: 'wheel-' + type, persist: true});
  X.toast('وصلت لكل البيت 🎡'); A.render(); renderWheel();
}
function openWheel(type) {
  if (window.Home) Home.focus(type);
  wType = type; if (!WH) { WH = sheet('xWheel', ''); WH.s.addEventListener('xclose', () => { A.render(); }); }
  renderWheel(); WH.open();
  Cloud.info((S().link || {}).house_id).then(i => { WH.members = (i && i.members) || []; if (!WH.s.hidden) renderWheel(); }).catch(() => {});
}
async function myPick(type, food) {
  const h = await hid(), uid = await Cloud.uid(), s = S(); s.wpicks = s.wpicks || {};
  const k = wkey(type), list = (s.wpicks[k] || []).filter(p => p.user_id !== uid);
  list.push({house_id: h, day: day(), type, user_id: uid, who: X.myName(), role: s.role, food}); s.wpicks[k] = list; A.save();
  await upsert('wpick:' + k + ':' + uid, 'wheel_picks', 'house_id,day,type,user_id', {house_id: h, day: day(), type, user_id: uid, who: X.myName(), role: s.role, food, updated_at: new Date().toISOString()});
  X.toast('اختيارك وصل 🎡'); renderWheel();
}
let myUid = null; Cloud.uid && Cloud.uid().then(u => { myUid = u; }).catch(() => {});
function renderWheel() {
  if (!WH) return; const type = wType, w = wheelOf(type), box = WH.body; box.replaceChildren();
  WH.title.textContent = '🎡 عجلة ' + TN(type) + ' اليوم'; WH.s.classList.remove('x72w');
  if (!w || w.status !== 'open') {
    WH.sub.textContent = w && w.status === 'done' ? 'العجلة دارت ✓' : '';
    if (w && w.status === 'done') { box.append(el('div', 'empty', '🎉 ' + ((w.result && w.result.food) || '') + ' · العجلة دارت واتحددت الأكلة')); return; }
    if (!isCook()) { box.append(el('div', 'empty', 'ما في عجلة مفتوحة. أول ما تنفتح بيوصلك إشعار 🔔')); return; }
    /* v72: «عجلة العشا للبيت» in the app's olive colours */
    WH.s.classList.add('x72w'); WH.title.textContent = ''; WH.sub.textContent = '';
    const hd = el('div', 'x72h'), dial = el('span', 'x72dial'), tt = el('div');
    tt.append(el('b', null, 'عجلة ال' + TN(type) + ' للبيت'), el('small', null, 'كل واحد بيختار، وبعدها بتلف لحالها'));
    hd.append(dial, tt); box.append(hd, el('p', 'x72q', 'كم وقت بدهم؟'));
    let mins = 60; const chips = el('div', 'xchips');
    [[30, '٣٠ دقيقة'], [60, 'ساعة'], [120, 'ساعتين'], [180, '٣ ساعات']].forEach(([m, t]) => { const b = el('button', 'xchip x72c', t); b.type = 'button'; b.setAttribute('aria-pressed', m === mins); b.onclick = () => { mins = m; chips.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); }; chips.append(b); });
    const go = el('button', 'go x72go', '🎡 ابدئي العجلة'); go.type = 'button'; go.style.cssText = 'width:100%';
    go.disabled = !S().foods.some(f => f.type === type); go.onclick = () => startWheel(type, mins);
    box.append(chips, go); if (go.disabled) box.append(el('p', 'mnote', 'ضيفي أكلات من هالنوع أول من صفحة أكلاتنا.')); return;
  }
  const dl = new Date(w.deadline), late = Date.now() > +dl;
  WH.sub.textContent = (late ? 'انتهى الوقت، بس لسا بتقدروا تختاروا' : 'اختاروا قبل ' + dl.toLocaleTimeString('ar', {hour: 'numeric', minute: '2-digit'})) + ' · فتحتها ' + (w.started_by || '');
  const sl = slices(type), picks = picksOf(type);
  const wb = el('div', 'xwheelbox'); wb.append(el('div', 'ptr', '🔻'));
  const cv = el('canvas'); cv.width = cv.height = 300; wb.append(cv); drawWheel(cv, sl, 0);
  if (!sl.length) wb.append(el('p', 'mnote', 'لسا ما حدا اختار. اختاروا وبتنعبّي العجلة 👇'));
  box.append(wb);
  const mine = picks.find(p => p.user_id === myUid);
  const grid = el('div', 'xchips');
  const pb = el('button', 'go', mine ? '✏️ بدّلي اختيارك (' + mine.food + ')' : '👉 اختاري أكلتك'); pb.type = 'button'; pb.style.cssText = '--c:#C2632A;width:100%';
  pb.onclick = () => { grid.hidden = !grid.hidden; };
  grid.hidden = true;
  (w.options || []).forEach(n => { const b = el('button', 'xchip', n); b.type = 'button'; b.setAttribute('aria-pressed', !!mine && mine.food === n); b.onclick = () => { grid.hidden = true; myPick(type, n); }; grid.append(b); });
  box.append(pb, grid);
  const who = el('div', 'xwho'), ms = (WH.members || []);
  const rows = ms.length ? ms : picks.map(p => ({name: p.who, role: p.role}));
  rows.forEach(m => {
    const nm = m.name || (X.ROLE[m.role] || {}).n || 'حدا', p = picks.find(x => (x.who || '') === nm || (x.role === m.role && ms.filter(y => y.role === m.role).length === 1));
    const d = el('div'); d.append(el('span', null, ((X.ROLE[m.role] || {}).e || '🙂') + ' ' + nm), el('small', null, p ? '✅ ' + p.food : '⏳ لسا'));
    who.append(d);
  });
  box.append(who);
  if (isCook()) {
    const sp = el('button', 'go', sl.length ? '🎡 لفّي العجلة' : '🎲 ما حدا اختار، لفّي من كل الأكلات'); sp.type = 'button'; sp.style.cssText = '--c:#B04F74;width:100%'; sp.disabled = spinning;
    sp.onclick = () => spin(type, cv);
    const cn = el('button', 'lnk', 'إلغاء العجلة'); cn.type = 'button'; cn.onclick = async () => {
      const ww = wheelOf(type); ww.status = 'cancel'; A.save(); const h = await hid();
      upsert('wheel:' + wkey(type), 'wheels', 'house_id,day,type', {house_id: h, day: day(), type, status: 'cancel', updated_at: new Date().toISOString()}); WH.close(); A.render();
    };
    box.append(sp, cn);
  } else box.append(el('p', 'mnote', 'أول ما تلفّ العجلة، النتيجة بتوصلك إشعار 🔔'));
}
async function spin(type, cv) {
  if (spinning) return; spinning = true;
  const w = wheelOf(type); let sl = slices(type), from = 'picks';
  if (!sl.length) { sl = (w.options || []).map(n => ({food: n, who: ['الحظ']})); from = 'all'; }
  if (!sl.length) { spinning = false; return; }
  const tot = sl.reduce((a, x) => a + x.who.length, 0); let r = Math.random() * tot, wi = 0;
  for (let i = 0; i < sl.length; i++) { r -= sl[i].who.length; if (r <= 0) { wi = i; break; } }
  let before = 0; for (let i = 0; i < wi; i++) before += sl[i].who.length;
  const mid = (before + sl[wi].who.length / 2) / tot * Math.PI * 2, target = Math.PI * 2 * 6 - mid, dur = 4600, t0 = performance.now();
  if (from === 'all') drawWheel(cv, sl.slice(0, 12), 0);
  let lastIdx = -1;
  await new Promise(done => {
    const f = now => {
      const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3.4), rot = target * e;
      drawWheel(cv, from === 'all' ? sl.slice(0, 12) : sl, rot);
      const idx = Math.floor(((rot % (Math.PI * 2)) / (Math.PI * 2)) * 24); if (idx !== lastIdx) { lastIdx = idx; tone(500 + (idx % 6) * 40, 'square', .02, .04); }
      if (p < 1) requestAnimationFrame(f); else done();
    }; requestAnimationFrame(f);
  });
  try { [784, 988, 1175, 1568].forEach((f, i) => setTimeout(() => tone(f, 'triangle', .3, .13), i * 90)); vib([30, 40, 30]); } catch (e) {}
  const win = sl[wi]; X.toast('🎉 العجلة اختارت ' + win.food);
  await new Promise(r2 => setTimeout(r2, 1300)); spinning = false;
  finishWheel(type, win, picksOf(type));
}
async function finishWheel(type, win, picks) {
  const s = S(), gk = day(); s.plan[gk] = s.plan[gk] || {};
  s.plan[gk][type] = {food: win.food, sides: [], changes: [], cooked: true, cooked_at: new Date().toISOString(), how: 'wheel', meta: {winner: win.who.join(' و'), picks: picks.map(p => ({who: p.who, food: p.food}))}};
  const w = wheelOf(type); if (w) { w.status = 'done'; w.result = {food: win.food, winner: win.who.join(' و')}; }
  A.save(); T.mealCooked(type);
  const h = await hid();
  upsert('wheel:' + wkey(type), 'wheels', 'house_id,day,type', {house_id: h, day: day(), type, status: 'done', result: {food: win.food, winner: win.who.join(' و')}, updated_at: new Date().toISOString()});
  if (WH) WH.close(); A.render();
}

/* the open wheel, as a card on today's home screen (everyone) */
function homeCards(box) {
  A.TYPE_KEYS.forEach(type => {
    const w = wheelOf(type); if (!w || w.status !== 'open') return;
    const n = picksOf(type).length, mine = picksOf(type).find(p => p.user_id === myUid);
    const c = el('div', 'invcard wcard'); c.append(el('div', 'ie', '🎡'));
    const t = el('div', 'mtxt'); t.append(el('b', null, 'عجلة ' + TN(type) + ' اليوم'),
      el('p', null, n + ' اختاروا' + (mine ? ' · اخترت: ' + mine.food : isCook() ? '' : ' · دورك!')));
    const b = el('button', 'go', isCook() ? '🎡 افتحي العجلة' : mine ? 'بدّل اختيارك' : '👉 اختار أكلتك'); b.type = 'button'; b.onclick = () => openWheel(type);
    c.append(t, b); box.append(c);
  });
}

/* ---------- called from Together.sync with the server's rows ---------- */
function onPull(d) {
  const s = S();
  if (d.extra === false) return;
  if (Date.now() - lastChange > 8000) {
    s.pantry = {}; s.pcustom = [];
    (d.pantry || []).forEach(r => { if (r.custom) s.pcustom.push({t: r.item, c: r.cat || '➕ أصنافنا'}); if (r.status !== 'ok') s.pantry[r.item] = {s: r.status, note: r.note || ''}; });
  }
  s.wheels = {}; (d.wheels || []).forEach(r => { s.wheels[r.day + ':' + r.type] = r; });
  s.wpicks = {}; (d.wpicks || []).forEach(r => { (s.wpicks[r.day + ':' + r.type] = s.wpicks[r.day + ':' + r.type] || []).push(r); });
  if (WH && !WH.s.hidden) renderWheel();
  if (PAN && !PAN.s.hidden) renderPantry();
}
/* the shop-view button (cooks only) */
function mountButtons() {
  const sw = $('shopWife'); if (!sw || $('pantryOpen')) return;
  const b = el('button', 'add-cat', '🧺 مخزن المطبخ'); b.id = 'pantryOpen'; b.type = 'button'; b.onclick = openPantry;
  sw.prepend(b);
}
mountButtons();

/* ---------- quantities: every item has its own natural unit (kilo, bundle, box…) or just money ---------- */
const UNITS = ['كيلو', 'غرام', 'حبة', 'ربطة', 'علبة', 'كيس', 'كرتونة', 'قنينة', 'لتر', 'باكيت', 'شيكل'];
const UDUAL = {'كيلو': 'كيلوين', 'حبة': 'حبتين', 'ربطة': 'ربطتين', 'علبة': 'علبتين', 'كيس': 'كيسين', 'كرتونة': 'كرتونتين', 'قنينة': 'قنينتين', 'لتر': 'لترين', 'باكيت': 'باكيتين', 'شيكل': 'شيكل', 'غرام': 'غرام'};
const UPL = {'حبة': 'حبات', 'ربطة': 'ربطات', 'علبة': 'علب', 'كيس': 'أكياس', 'كرتونة': 'كراتين', 'قنينة': 'قناني', 'باكيت': 'باكيتات'};
function defUnit(n) {
  n = String(n || '');
  if (/خبز|كعك|خبزة/.test(n)) return 'ربطة';
  if (/بيض/.test(n)) return 'كرتونة';
  if (/بقدونس|نعنع اخضر|نعنع$|كزبرة خضراء|كزبره خضرا|سلق|بصل اخضر|بصل أخضر|جرجير|شبت/.test(n)) return 'ربطة';
  if (/^خس|ملفوف|زهرة|بطيخ|شمام|اناناس|أناناس/.test(n)) return 'حبة';
  if (/مي معدنية|عصير|زيت|خل|ماء ورد|ماء زهر|دبس|كلور|سائل/.test(n)) return 'قنينة';
  if (/فانيلا|بيكنج|خميرة|نشا|جيلاتين/.test(n)) return 'باكيت';
  const c = (CATS.find(x => x.items.includes(n)) || {}).c || '';
  if (/بهارات/.test(c)) return 'كيس';
  if (/حبوب|خضار|لحوم|مكسرات/.test(c)) return 'كيلو';
  if (/زيوت/.test(c)) return 'علبة';
  if (/معلبات|ألبان|مشروبات/.test(c)) return 'علبة';
  if (/منظفات/.test(c)) return 'حبة';
  return 'حبة';
}
const fmtN = q => String(Math.round(q * 100) / 100).replace('.', '٫');
function qtyLabel(it) {
  if (!it) return '';
  const q = Number(it.q), u = it.u || '';
  if (!u && !(q > 0)) return '';
  if (!(q > 0)) return u;
  if (u === 'شيكل') return 'بـ' + fmtN(q) + ' شيكل';
  if (u === 'كيلو' && q === 0.5) return 'نص كيلو';
  if (u === 'كيلو' && q === 0.25) return 'ربع كيلو';
  if (u === 'كيلو' && q === 1.5) return 'كيلو ونص';
  if (u === 'غرام') return fmtN(q) + ' غرام';
  if (!u) return '×' + fmtN(q);
  if (q === 1) return u;
  if (q === 2) return UDUAL[u] || ('2 ' + u);
  if (q >= 3 && q <= 10 && Number.isInteger(q)) return q + ' ' + (UPL[u] || u);
  return fmtN(q) + ' ' + u;
}
const stepOf = u => u === 'كيلو' ? 0.5 : u === 'شيكل' ? 5 : u === 'غرام' ? 250 : u === 'لتر' ? 0.5 : 1;
/* small sheet to set how much: − / + and the unit */
function openQty(it, done) {
  let sh = $('qtySheet');
  if (!sh) {
    sh = el('div', 'qsheet'); sh.id = 'qtySheet'; sh.hidden = true; sh.setAttribute('role', 'dialog');
    sh.innerHTML = '<div class="qback"></div><div class="qcard"><h3 id="qtyName"></h3><div class="qrow"><button type="button" id="qMinus" aria-label="أقل">−</button><b id="qVal"></b><button type="button" id="qPlus" aria-label="أكثر">+</button></div><div class="xchips" id="qUnits"></div><div class="qbtns"><button type="button" class="lnk" id="qNone">بدون كمية</button><button type="button" class="pbtn" id="qOk">تمام</button></div></div>';
    document.body.append(sh);
    sh.querySelector('.qback').onclick = () => { sh.hidden = true; document.body.style.overflow = ''; };
  }
  let q = Number(it.q) > 0 ? Number(it.q) : 1, u = it.u || defUnit(it.t);
  const draw = () => {
    $('qtyName').textContent = (itemEmo(it.t) || '') + ' ' + it.t;
    $('qVal').textContent = qtyLabel({q, u});
    const box = $('qUnits'); box.replaceChildren();
    UNITS.forEach(x => { const b = el('button', 'xchip', x); b.type = 'button'; b.setAttribute('aria-pressed', x === u ? 'true' : 'false'); b.onclick = () => { if (x !== u) { u = x; q = x === 'شيكل' ? 5 : x === 'غرام' ? 500 : 1; } draw(); }; box.append(b); });
  };
  $('qMinus').onclick = () => { const s = stepOf(u); q = Math.max(s, Math.round((q - s) * 100) / 100); draw(); };
  $('qPlus').onclick = () => { q = Math.round((q + stepOf(u)) * 100) / 100; draw(); };
  const fin = v => { sh.hidden = true; document.body.style.overflow = ''; if (v) { it.q = q; it.u = u; } else { delete it.q; delete it.u; } done && done(); };
  $('qOk').onclick = () => fin(true); $('qNone').onclick = () => fin(false);
  draw(); sh.hidden = false; document.body.style.overflow = 'hidden';
}

window.Extras = {UNITS, defUnit, qtyLabel, openQty, openClosed, openWheel, openPantry, homeCards, onPull, closeKitchen, setStatus, itemEmo, items: () => allCats().flatMap(c => c.items.map(n => ({n, c: c.c})))};
})();
