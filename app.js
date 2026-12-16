/* أكلتنا v5 — app logic. The reveal engine (engine.js) owns the stage; this file owns dishes, days and rules. */
(function () {
'use strict';

/* ---------- dish catalog: slug, name, type, reveal method, ingredients, emoji, appetite, dinner role ---------- */
const ROWS = [
 ['maqluba','مقلوبة','lunch','flip','🍆 🍚 🍗 🥜','🍲','heavy'],
 ['maqluba-cauliflower','مقلوبة زهرة','lunch','flip','🥦 🍚 🍗 🥜','🍲','heavy'],
 ['mansaf','منسف','lunch','flame','🍖 🍚 🥛 🥜','🍖','heavy'],
 ['musakhan','مسخّن','lunch','taboon','🍗 🧅 🫓 🫒','🍗','heavy'],
 ['mulukhiyah','ملوخية','lunch','rising','🥬 🧄 🍋 🍚','🥣','medium'],
 ['bamia','بامية','lunch','rising','🫛 🍅 🧄 🍚','🍲','medium'],
 ['green-beans','فاصوليا بالزيت','lunch','rising','🫛 🍅 🧅 🫒','🥗','light'],
 ['peas-rice','بازيلاء بالرز','lunch','rising','🫛 🥕 🍚 🥩','🍛','medium'],
 ['sumagiyya','سماقية','lunch','spice','🍖 🫘 🥬 🧄','🍲','heavy'],
 ['sayadieh','صيادية سمك','lunch','iris','🐟 🍚 🧅 🍋','🐟','medium'],
 ['fried-fish','سمك مقلي بالدقة','lunch','mortar','🐟 🍅 🌶️ 🍋','🐟','medium'],
 ['shrimp-zibdiyeh','زبدية جمبري','lunch','mortar','🦐 🍅 🧄 🌶️','🦐','medium'],
 ['stuffed-eggplant','باذنجان محشي','lunch','knife','🍆 🍚 🥩 🍅','🍆','heavy'],
 ['stuffed-zucchini','كوسا محشي','lunch','knife','🥒 🍚 🥩 🍅','🥒','heavy'],
 ['warak-enab','ورق عنب','lunch','foil','🍃 🍚 🍋 🍅','🍃','medium'],
 ['stuffed-cabbage','محشي ملفوف','lunch','foil','🥬 🍚 🥩 🧄','🥬','medium'],
 ['kibbeh','كبة','lunch','knife','🥩 🌾 🧅 🥜','🧆','heavy'],
 ['maftoul','مفتول','lunch','fog','🌾 🍗 🧅 🫘','🍲','heavy'],
 ['freekeh','فريكة بالدجاج','lunch','flame','🌾 🍗 🥜 🧅','🍗','heavy'],
 ['rice-chicken','رز بالدجاج','lunch','flame','🍚 🍗 🥜 🧅','🍗','heavy'],
 ['rice-meat','رز ولحمة','lunch','flame','🍚 🥩 🥜 🧅','🍖','heavy'],
 ['shish-barak','شيش برك','lunch','fog','🥟 🥛 🧄 🌿','🥟','medium'],
 ['oven-chicken','دجاج بالفرن','lunch','foil','🍗 🥔 🧅 🍋','🍗','heavy'],
 ['potato-meat-tray','صينية بطاطا باللحمة','lunch','foil','🥔 🥩 🍅 🧅','🥔','heavy'],
 ['eggplant-tray','صينية باذنجان','lunch','foil','🍆 🥩 🍅 🧅','🍆','heavy'],
 ['mujaddara','مجدّرة','lunch','spice','🫘 🍚 🧅 🥛','🍛','medium'],
 ['lentil-soup','شوربة عدس','lunch','rising','🫘 🥕 🧅 🍋','🥣','light'],
 ['vegetable-soup','شوربة خضار','lunch','rising','🥕 🥔 🫛 🌿','🥣','light'],
 ['kawareh','كوارع','lunch','gauge','🍖 🧄 🍋 🫘','🍲','heavy'],
 ['qidra','قدرة خليلي','lunch','cloth','🍚 🥩 🧄 🫘','🍲','heavy'],
 ['kabsa','كبسة','lunch','spice','🍚 🍗 🌶️ 🧅','🍛','heavy'],
 ['mandi','مندي','lunch','spice','🍗 🍚 🔥 🧅','🍗','heavy'],
 ['zarb','زرب','lunch','fog','🍖 🥔 🧅 🔥','🍖','heavy'],
 ['falafel','فلافل','dinner','mortar','🧆 🌿 🧅 🫓','🧆','medium','main'],
 ['hummus','حمص','dinner','mortar','🫘 🍋 🫒 🧄','🥣','light','side'],
 ['ful','فول غزاوي','dinner','mortar','🫘 🍋 🌶️ 🫒','🥣','medium','main'],
 ['fattet-hummus','فتة حمص','dinner','snap','🫘 🫓 🥛 🥜','🥣','medium','main'],
 ['gaza-fatteh','فتة غزاوية','dinner','spice','🫓 🍚 🥩 🥜','🍛','heavy','main'],
 ['shawarma','شاورما','dinner','knife','🍗 🫓 🥒 🧄','🌯','heavy','main'],
 ['qalayet-bandora','قلاية بندورة','dinner','snap','🍅 🌶️ 🧄 🫒','🍳','medium','main'],
 ['shakshuka','شكشوكة','dinner','snap','🍅 🥚 🌶️ 🧅','🍳','medium','main'],
 ['ijjeh','عجّة','dinner','iris','🥚 🌿 🧅 🧀','🍳','medium','main'],
 ['chard-tahini','سلق بالطحينة','dinner','cloth','🥬 🥜 🧅 🍋','🥗','light','side'],
 ['gaza-liver','كبدة غزاوية','dinner','gauge','🍖 🌶️ 🍅 🧄','🍖','heavy','main'],
 ['harrak-osbao','حراق إصبعه','dinner','spice','🫘 🍝 🍋 🧅','🥣','medium','main'],
 ['manakeesh-zaatar','مناقيش زعتر','dinner','taboon','🫓 🌿 🫒 🍅','🫓','medium','main'],
 ['manakeesh-cheese','مناقيش جبنة','dinner','taboon','🫓 🧀 🌿 🫒','🫓','medium','main'],
 ['msabbaha','مسبّحة','dinner','mortar','🫘 🍋 🫒 🧄','🥣','medium','side'],
 ['eggs-sumac','بيض بالسماق','dinner','iris','🥚 🌿 🫒 🧅','🍳','light','side'],
 ['zaatar-bread','خبز بالزعتر والزيت','dinner','taboon','🫓 🌿 🫒 🍅','🫓','light','side'],
 ['fries','بطاطا مقلية','dinner','capsule','🍟 🍅 🧂 🥔','🍟','light','side'],
 ['labneh-sandwich','سندويش لبنة','dinner','capsule','🫓 🥛 🥒 🌿','🥙','light','side'],
 ['spinach-fatayer','فطاير سبانخ','dinner','taboon','🥬 🫓 🧅 🍋','🥟','medium','main'],
 ['sfiha','صفيحة','dinner','taboon','🥩 🫓 🍅 🥜','🥧','medium','main'],
 ['pickles-grills','مخلل ومشاوي','dinner','magnet','🥒 🫒 🌶️ 🍅','🥒','light','side'],
 ['shish-tawook','شيش طاووق','dinner','magnet','🍗 🧄 🍅 🧅','🍢','heavy','main'],
 ['knafeh','كنافة نابلسية','sweet','flip','🧀 🍯 🥜 🌾','🍮','heavy'],
 ['qatayef','قطايف','sweet','lantern','🥞 🥜 🍯 🧀','🥞','medium'],
 ['maamoul','معمول','sweet','ribbon','🌴 🥜 🌾 🧈','🍪','medium'],
 ['baklava','بقلاوة','sweet','ribbon','🥜 🍯 🧈 🌾','🍯','medium'],
 ['basbousa','بسبوسة','sweet','flip','🌾 🍯 🥥 🥜','🍰','medium'],
 ['harissa','هريسة','sweet','flip','🌾 🍯 🥜 🥥','🍰','medium'],
 ['rice-pudding','أرز بالحليب','sweet','bubble','🍚 🥛 🥜 🌸','🍚','light'],
 ['muhallabia','مهلبية','sweet','bubble','🥛 🌸 🥜 🍯','🍮','light'],
 ['awwameh','عوّامة','sweet','lantern','🍩 🍯 🌾 🥥','🍩','medium'],
 ['mushabbak','مشبّك','sweet','lantern','🍯 🌾 🍩 🥜','🍩','medium'],
 ['ghraybeh','غريبة','sweet','basket','🌾 🧈 🥜 🍬','🍪','light'],
 ['sliha','سليحة','sweet','card3d','🌾 🥜 🍬 🍇','🥣','light'],
 ['halva','حلاوة طحينية','sweet','capsule','🥜 🍯 🌾 🍬','🍬','light'],
 ['sweet-pumpkin','قرع حلو','sweet','card3d','🎃 🍯 🥜 🌰','🎃','light'],
 ['haytaliyeh','هيطلية','sweet','bubble','🥛 🌸 🍯 🥜','🍮','light'],
 ['date-kaak','كعك بالتمر','sweet','basket','🌴 🌾 🧈 🥜','🍪','medium'],
 ['dates-coffee','تمر وقهوة','sweet','coffee','🌴 ☕ 🫖 🥜','☕','light'],
 ['sahlab','سحلب','sweet','coffee','🥛 🥥 🥜 🍯','☕','light'],
 ['creme-caramel','كريم كراميل','sweet','flip','🥛 🥚 🍯 🍮','🍮','light']
];
const INGR_TXT = `مقلوبة: رز، دجاج، باذنجان، زهرة، بطاطا، بصل، بهارات مقلوبة، لوز وصنوبر، زيت قلي
مقلوبة زهرة: رز، دجاج، زهرة، بصل، بهارات مقلوبة، لوز وصنوبر، زيت قلي
منسف: لحمة خروف، جميد، رز، خبز شراك، سمنة بلدية، لوز وصنوبر
مسخّن: دجاج، بصل، سماق، زيت زيتون، خبز طابون، صنوبر
ملوخية: ملوخية، دجاج، ثوم، كزبرة، ليمون، فلفل حار، رز
بامية: بامية، لحمة، رب بندورة، ثوم، كزبرة، ليمون، رز
فاصوليا بالزيت: فاصوليا خضرا، بندورة، بصل، ثوم، زيت زيتون
بازيلاء بالرز: بازيلاء، جزر، لحمة مفرومة، بصل، رب بندورة، رز
سماقية: سماق، سلق، لحمة، حمص حب، طحينة، ثوم، شبت، فلفل حار، زيت زيتون
صيادية سمك: سمك، رز، بصل، بهارات صيادية، صنوبر، ليمون
سمك مقلي بالدقة: سمك، طحين، بندورة، فلفل حار، ثوم، شبت، ليمون، زيت قلي
زبدية جمبري: جمبري، بندورة، فلفل حار، ثوم، شبت، زيت زيتون
باذنجان محشي: باذنجان صغير، رز، لحمة مفرومة، بندورة، ثوم، بهارات
كوسا محشي: كوسا، رز، لحمة مفرومة، رب بندورة، ثوم، نعنع ناشف
ورق عنب: ورق عنب، رز، لحمة مفرومة، بندورة، ليمون، زيت زيتون
محشي ملفوف: ملفوف، رز، لحمة مفرومة، ثوم، ليمون
كبة: برغل ناعم، لحمة مفرومة، بصل، صنوبر، زيت قلي
مفتول: مفتول، دجاج، بصل، حمص حب، قرع، كراوية
فريكة بالدجاج: فريكة، دجاج، بصل، سمنة، لوز وصنوبر
رز بالدجاج: رز، دجاج، بصل، لوز وصنوبر، بهارات
رز ولحمة: رز، لحمة، بصل، لوز وصنوبر، سمنة
شيش برك: طحين، لحمة مفرومة، بصل، لبن، نشا، ثوم، كزبرة
دجاج بالفرن: دجاج، بطاطا، بصل، ليمون، ثوم
صينية بطاطا باللحمة: بطاطا، لحمة مفرومة، بصل، بندورة، رب بندورة
صينية باذنجان: باذنجان، لحمة مفرومة، بندورة، بصل، فلفل أخضر
مجدّرة: عدس، رز، بصل، زيت زيتون، لبن
شوربة عدس: عدس مجروش، بصل، جزر، كمون، ليمون، خبز
شوربة خضار: جزر، بطاطا، كوسا، بازيلاء، بصل، شعرية
كوارع: كوارع، حمص حب، ثوم، ليمون، رز
قدرة خليلي: رز، لحمة، حمص حب، ثوم، سمنة، بهارات قدرة
كبسة: رز، دجاج، بصل، بندورة، بهارات كبسة، زبيب، لوز
مندي: دجاج أو لحمة، رز بسمتي، بهارات مندي، بصل، سمنة، لوز وصنوبر، فحم
زرب: لحمة، دجاج، بطاطا، بصل، جزر، بهارات زرب، حطب أو فحم
فلافل: فلافل، خبز، طحينة، بندورة، خيار، مخلل، بقدونس
حمص: حمص حب، طحينة، ليمون، ثوم، زيت زيتون
فول غزاوي: فول، ليمون، ثوم، فلفل حار، زيت زيتون، بندورة
فتة حمص: حمص حب، خبز، لبن، طحينة، ثوم، صنوبر، سمنة
فتة غزاوية: خبز، رز، لحمة، ثوم، ليمون، فلفل حار، صنوبر
شاورما: دجاج، خبز صاج، ثوم، مخلل، بطاطا، بهارات شاورما
قلاية بندورة: بندورة، فلفل حار، ثوم، زيت زيتون، خبز
شكشوكة: بيض، بندورة، بصل، فلفل، ثوم، زيت زيتون، خبز
عجّة: بيض، بقدونس، بصل، طحين، زيت
سلق بالطحينة: سلق، طحينة، بصل، ليمون، ثوم، زيت زيتون
كبدة غزاوية: كبدة، فلفل حار، ثوم، بندورة، ليمون، كمون
حراق إصبعه: عدس، طحين، دبس رمان، بصل، ثوم، كزبرة، ليمون
مناقيش زعتر: طحين، خميرة، زعتر، زيت زيتون
مناقيش جبنة: طحين، خميرة، جبنة عكاوي، حبة البركة
مسبّحة: حمص حب، طحينة، ليمون، ثوم، زيت زيتون
بيض بالسماق: بيض، سماق، بصل، زيت زيتون
خبز بالزعتر والزيت: خبز، زعتر، زيت زيتون
بطاطا مقلية: بطاطا، زيت قلي، كاتشب
سندويش لبنة: لبنة، خبز، خيار، نعنع، زيت زيتون
فطاير سبانخ: طحين، خميرة، سبانخ، بصل، سماق، ليمون، زيت زيتون
صفيحة: طحين، خميرة، لحمة مفرومة، بصل، بندورة، دبس رمان، صنوبر
مخلل ومشاوي: مخلل، زيتون، فلفل، بندورة، لحمة للشوي، فحم
شيش طاووق: صدور دجاج، لبن، ثوم، ليمون، رب بندورة، أسياخ
كنافة نابلسية: عجينة كنافة، جبنة نابلسية، سمنة، قطر، فستق حلبي
قطايف: عجينة قطايف، جوز، جبنة، قطر، قرفة
معمول: سميد، سمنة، تمر، جوز، ماء ورد، سكر بودرة
بقلاوة: عجينة فيلو، فستق حلبي، جوز، سمنة، قطر
بسبوسة: سميد، لبن، سكر، زبدة، جوز هند، لوز، قطر
هريسة: سميد، لبن، سكر، سمنة، لوز، قطر
أرز بالحليب: رز، حليب، سكر، نشا، ماء ورد، فستق حلبي
مهلبية: حليب، نشا، سكر، ماء زهر، فستق حلبي
عوّامة: طحين، خميرة، نشا، زيت قلي، قطر، سمسم
مشبّك: طحين، نشا، خميرة، زيت قلي، قطر
غريبة: طحين، سمنة، سكر بودرة، فستق حلبي
سليحة: قمح، سكر، جوز، لوز، زبيب، يانسون، قرفة
حلاوة طحينية: حلاوة طحينية، خبز
قرع حلو: قرع، سكر، جوز، قرفة
هيطلية: حليب، نشا، سكر، ماء زهر، قطر، فستق حلبي
كعك بالتمر: طحين، سميد، سمنة، تمر، سمسم، يانسون، خميرة
تمر وقهوة: تمر، قهوة عربية، هيل
سحلب: حليب، سحلب، سكر، قرفة، جوز هند، فستق حلبي
كريم كراميل: حليب، بيض، سكر، فانيلا`;

const INGR = Object.fromEntries(INGR_TXT.split('\n').map(l => { const [n, r] = l.split(': '); return [n, r.split('، ')]; }));
const CATALOG = ROWS.map(r => ({slug:r[0], name:r[1], type:r[2], mode:r[3], ing:r[4].split(' '), emoji:r[5], appetite:r[6], role:r[7] || null}));
const BY_NAME = Object.fromEntries(CATALOG.map(c => [c.name, c]));

const TYPES = {
  lunch: {n:'غدا', badge:'غدا اليوم 🍛', emoji:'🍲', ing:['🍚','🍗','🧅','🧄'], app:'heavy', pool:['flame','rising','foil','flip','fog','gauge','cloth','iris']},
  dinner:{n:'عشا', badge:'عشا اليوم 🫓', emoji:'🫓', ing:['🫓','🧀','🫒','🍅'], app:'medium', pool:['snap','taboon','mortar','magnet','capsule','iris','knife','card3d']},
  sweet: {n:'حلو', badge:'حلو اليوم 🍯', emoji:'🍰', ing:['🍯','🥜','🌾','🥛'], app:'light', pool:['ribbon','bubble','lantern','card3d','basket','flip','coffee']}
};
const TYPE_KEYS = ['lunch','dinner','sweet'];
const MODE_NAMES = {foil:'كشط القصدير', flame:'شعلة الموقد', flip:'القالب المقلوب', mortar:'الهاون والمدقة', taboon:'رغيف الطابون', basket:'السلة التراثية',
  capsule:'كبسولة الحظ', fog:'مسح البخار', bubble:'الفقاعة السحرية', ribbon:'رباط الهدية', snap:'تجميع المكونات', magnet:'المغناطيس',
  iris:'عدسة الضوء', rising:'فقاعات الغليان', card3d:'البطاقة المقلوبة', gauge:'عدّاد الشهية', coffee:'فنجان القهوة', knife:'ضربة السكين',
  spice:'موجة التوابل', cloth:'السفرة المطرّزة', lantern:'ضوء الفانوس'};
const KEYWORD_MODES = [
  [/مقلوب|كنافة|كنافه|بسبوس|هريسة|كراميل|قالب|كيك/, 'flip'],
  [/صينية|صينيه|فرن|محشي|ورق عنب|ملفوف/, 'foil'],
  [/شوربة|شوربه|ملوخية|ملوخيه|بامية|باميه|يخنة|مرقة|فاصوليا|بازيلاء|بازلاء/, 'rising'],
  [/منقوش|مناقيش|فطاير|فطائر|فطيرة|خبز|صفيحة|صفيحه|مسخن|بيتزا|معجنات|كعك/, 'taboon'],
  [/قهوة|قهوه|شاي|سحلب|عصير|كاكاو/, 'coffee'],
  [/قطايف|عوامة|عوامه|مشبك|لقيمات|زلابية/, 'lantern'],
  [/مهلبية|مهلبيه|بالحليب|بحليب|بودينغ|كاسترد|هيطلية|جيلي/, 'bubble'],
  [/بقلاو|معمول|غريبة|غريبه|بسكويت|شوكولا|برازق/, 'ribbon'],
  [/سمك|جمبري|حمص|فول|فلافل|متبل|بابا غنوج/, 'mortar'],
  [/مشاوي|شيش|كباب|مخلل|كفتة|كفته/, 'magnet'],
  [/شاورما|كبة|كبه|كبدة|كبده|ستيك|شرائح/, 'knife'],
  [/شكشوك|بيض|عجة|عجه|سلطة|سلطه|قلاية|قلايه/, 'snap'],
  [/سماق|بهار|مجدر|فتة|فته|برياني|مندي/, 'spice'],
  [/رز|أرز|ارز|كبسة|كبسه|منسف|فريكة|فريكه|دجاج|لحمة|لحمه/, 'flame'],
  [/بطاطا|بطاطس|سندويش|ساندويش|برجر|حلاوة|حلاوه|شيبس/, 'capsule'],
  [/بخار|مفتول|كسكس|دمبلنغ|مانتي/, 'fog']
];
const clean = s => (s || '').replace(/[ً-ْـ]/g, '').trim();
const hash = s => { let h = 7; for (const ch of s) h = (h * 31 + ch.codePointAt(0)) >>> 0; return h; };
function autoMode(name, type) {
  const n = clean(name);
  for (const [re, m] of KEYWORD_MODES) if (re.test(n)) return m;
  const pool = TYPES[type].pool; return pool[hash(n) % pool.length];
}


/* ---------- words for the queen of the kitchen ---------- */
const PRAISE = ['يسلم إيديكِ ❤️', 'أطيب شيف بالدنيا 👩‍🍳', 'المطبخ بنوّر فيكِ ✨', 'إيدك فيها بركة 🌿', 'ملكة المطبخ وصلت 👑',
  'ريحة طبيخك بتجمّع الحبايب 😍', 'شاطرة وحلوة وطبيخك ولا أطيب 💛', 'حتى المطاعم بتغار منك 😎', 'نَفَسك بالأكل ما في منه 👌', 'إنتِ أحلى إشي بهالبيت 🌸',
  'إيدك تتلف بحرير 🤍', 'اللي بياكل من إيدك بيتمنى يرجع 😋'];
const praise = () => PRAISE[Math.floor(Math.random() * PRAISE.length)];
window.praise = praise;

/* ---------- cooking vessels ---------- */
const VESSEL_N = {oven: 'الفرن', gas: 'الغاز', pot: 'الطنجرة', barrel: 'برميل الزرب', taboon: 'الطابون', grill: 'المنقل', fridge: 'الثلاجة', rakweh: 'الركوة'};
const VESSEL_OF = {};
Object.entries({
  pot: 'مقلوبة|مقلوبة زهرة|منسف|ملوخية|بامية|فاصوليا بالزيت|بازيلاء بالرز|سماقية|صيادية سمك|باذنجان محشي|كوسا محشي|ورق عنب|محشي ملفوف|مفتول|فريكة بالدجاج|رز بالدجاج|رز ولحمة|شيش برك|مجدّرة|شوربة عدس|شوربة خضار|كوارع|كبسة|حمص|فول غزاوي|فتة حمص|فتة غزاوية|سلق بالطحينة|حراق إصبعه|مسبّحة|سليحة|قرع حلو',
  oven: 'دجاج بالفرن|صينية بطاطا باللحمة|صينية باذنجان|قدرة خليلي|زبدية جمبري|كنافة نابلسية|معمول|بقلاوة|بسبوسة|هريسة|غريبة|كعك بالتمر',
  taboon: 'مسخّن|مناقيش زعتر|مناقيش جبنة|خبز بالزعتر والزيت|فطاير سبانخ|صفيحة',
  gas: 'سمك مقلي بالدقة|كبة|فلافل|قلاية بندورة|شكشوكة|عجّة|كبدة غزاوية|بيض بالسماق|بطاطا مقلية|قطايف|عوّامة|مشبّك',
  grill: 'شاورما|مخلل ومشاوي|شيش طاووق',
  fridge: 'سندويش لبنة|أرز بالحليب|مهلبية|هيطلية|كريم كراميل|حلاوة طحينية',
  rakweh: 'تمر وقهوة|سحلب',
  barrel: 'مندي|زرب'
}).forEach(([v, s]) => s.split('|').forEach(n => { VESSEL_OF[n] = v; }));
const KW_VESSEL = [
  [/مندي|زرب|برميل|مدفون/, 'barrel'],
  [/مسخن|منقوش|مناقيش|طابون|فطاير|فطائر|صفيح|خبز/, 'taboon'],
  [/مشاوي|شيش|كباب|كفت|ريش|منقل|شوا|شاورما/, 'grill'],
  [/قهوة|قهوه|سحلب|شاي|كاكاو/, 'rakweh'],
  [/مهلبي|بالحليب|بحليب|جيلي|كاسترد|كراميل|لبنة|بارد|سلطة|سلطه|حلاوة|حلاوه|آيس|ايس/, 'fridge'],
  [/صينية|صينيه|فرن|محمر|كنافة|كنافه|بسبوس|هريسة|بقلاو|معمول|غريبة|كعك|كيك|قدرة|زبدية|بيتزا/, 'oven'],
  [/شكشوك|قلاية|قلايه|بيض|عجة|عجه|مقلي|مقلية|فلافل|كبدة|كبده|بطاطا|قطايف|عوامة|مشبك|كبة|كبه/, 'gas']
];
function vesselOf(f) {
  if (f.vessel) return f.vessel;
  if (VESSEL_OF[f.name]) return VESSEL_OF[f.name];
  const n = clean(f.name);
  for (const [re, v] of KW_VESSEL) if (re.test(n)) return v;
  return f.type === 'sweet' ? 'oven' : f.type === 'dinner' ? 'gas' : 'pot';
}

/* ---------- state ---------- */
/* one phone can be in several houses: each house keeps its own state under its own key */
let PROF = null;
try { PROF = JSON.parse(localStorage.getItem('aklatna-profiles')); } catch (e) {}
let K = (PROF && PROF.active && PROF.map && PROF.map[PROF.active]) || 'aklatna-v1';
let S = null;
try { S = JSON.parse(localStorage.getItem(K)); } catch (e) {}
S = S || {};
const AR_TYPE = {'غدا':'lunch','عشا':'dinner','حلو':'sweet'};
function migrate() {
  S.foods = (S.foods || []).map(f => {
    if (typeof f === 'string') f = {name: f, type: 'lunch'};
    const g = {name: f.name, type: AR_TYPE[f.type] || f.type || 'lunch'};
    if (!TYPES[g.type]) g.type = 'lunch';
    if (f.img) g.img = f.img;
    if (f.role) g.role = f.role;
    if (f.mode) g.mode = f.mode;
    return g;
  });
  if (!S.pressed) {
    S.pressed = {lunch: '', dinner: '', sweet: ''};
    if (typeof S.lastPress === 'string') S.pressed.lunch = S.lastPress;
  }
  delete S.lastPress;
  const plan = S.plan || {};
  for (const k of Object.keys(plan)) {
    const e = plan[k];
    if (e && typeof e.food === 'string') plan[k] = {lunch: {food: e.food, changes: e.changes || []}};
  }
  S.plan = plan; S.v = 8;
  if (!S.tries) S.tries = {date: '', lunch: [], dinner: [], sweet: []};
}
migrate();
const save = () => { try { localStorage.setItem(K, JSON.stringify(S)); return true; } catch (e) { return false; } };
save();
/* switching house without reloading the page: the other house's state comes in, in place */
function swapHouse(key) {
  save();
  let n = null; try { n = JSON.parse(localStorage.getItem(key)); } catch (e) {}
  K = key; S = n || {}; migrate(); save();
}

/* ---------- dish helpers ---------- */
const cat = f => BY_NAME[f.name] || null;
const NOIMG = new Set(['mandi', 'zarb']);
const imgOf = f => f.img || (cat(f) && !NOIMG.has(cat(f).slug) ? `img/${cat(f).slug}.webp` : '');
const modeOf = f => f.mode || (cat(f) ? cat(f).mode : autoMode(f.name, f.type));
const roleOf = f => f.role || (cat(f) && cat(f).role) || 'main';
const emojiOf = f => (cat(f) ? cat(f).emoji : TYPES[f.type].emoji);
const ingOf = f => (cat(f) ? cat(f).ing : TYPES[f.type].ing);
const ingrOf = f => (f.ingr && f.ingr.length ? f.ingr : INGR[f.name] || []);
const appOf = f => (cat(f) ? cat(f).appetite : TYPES[f.type].app);
const findFood = name => S.foods.find(f => f.name === name) || BY_NAME[name] && {name, type: BY_NAME[name].type} || {name, type: 'lunch'};

/* ---------- dates ---------- */
const keyOf = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const today = () => { const t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); };
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const longDay = d => d.toLocaleDateString('ar', {weekday: 'long', day: 'numeric', month: 'long'});
const fromKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };

/* ---------- picking ---------- */
const rnd = a => a[Math.floor(Math.random() * a.length)];
function recentOf(type, n) {
  return Object.keys(S.plan).sort().reverse().map(k => S.plan[k][type]).filter(Boolean).slice(0, n).map(e => e.food);
}
function pickFrom(list, avoid, recentN) {
  if (!list.length) return null;
  let pool = list.filter(f => !avoid.includes(f.name));
  if (!pool.length) pool = list;
  const recent = recentOf(pickFrom.type, Math.min(recentN, pool.length - 1));
  const fresh = pool.filter(f => !recent.includes(f.name));
  return rnd(fresh.length ? fresh : pool);
}
function pickMeal(type, exclude) {
  const ex = Array.isArray(exclude) ? exclude : exclude ? [exclude] : [];
  let all = S.foods.filter(f => f.type === type);
  const liked = all.filter(f => (S.ratings || {})[f.name] !== 1);   /* سي السيد ما بيحبها: never random */
  if (liked.length) all = liked;
  pickFrom.type = type;
  if (type !== 'dinner') { const f = pickFrom(all, ex, 5); return f ? {food: f.name, changes: []} : null; }
  const mains = all.filter(f => roleOf(f) === 'main');
  const main = pickFrom(mains.length ? mains : all, ex, 4);
  if (!main) return null;
  let sides = all.filter(f => roleOf(f) === 'side' && f.name !== main.name);
  if (!sides.length) sides = all.filter(f => f.name !== main.name && f !== main);
  const chosen = [];
  const pool = sides.slice();
  while (chosen.length < 2 && pool.length) chosen.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0].name);
  return {food: main.name, sides: chosen, changes: []};
}

/* ---------- rendering ---------- */
const $ = id => document.getElementById(id);
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function visual(f, cls) {
  const src = imgOf(f);
  if (src) { const i = el('img', cls || ''); i.src = src; i.alt = ''; i.loading = 'lazy'; return i; }
  return el('span', 'emo', emojiOf(f));
}
const PLATE = '<svg viewBox="0 0 100 100" width="78" height="78" aria-hidden="true"><ellipse cx="50" cy="78" rx="42" ry="9" fill="#EFE3CF" stroke="#4A3426" stroke-width="3"/><path d="M14 74a36 36 0 0 1 72 0z" fill="#E6D8C2" stroke="#4A3426" stroke-width="3"/><circle cx="50" cy="34" r="5" fill="#4A3426"/><text x="50" y="66" text-anchor="middle" font-size="24" font-weight="900" fill="#7E6553" font-family="Cairo,sans-serif">؟</text></svg>';

const mealDate = () => today();
function render() {
  const t = today(), tk = keyOf(t), tom = mealDate(), gk = keyOf(tom);
  setHead();

  const tp = S.plan[tk];
  const tr = $('todayRow'); tr.replaceChildren();
  if (tp && TYPE_KEYS.some(k => tp[k])) {
    tr.append(el('b', null, 'اليوم:'));
    TYPE_KEYS.forEach(k => { if (tp[k]) tr.append(el('span', null, TYPES[k].n + ' ' + tp[k].food + (tp[k].sides && tp[k].sides.length ? ' + ' + tp[k].sides.join(' و') : ''))); });
    tr.hidden = false;
  } else tr.hidden = true;
  tr.hidden = true;   /* today IS the meal day now, the cards below already show it */

  const box = $('meals'); box.replaceChildren();
  if (window.Together) Together.inbox($('inbox'));
  if (window.Extras) Extras.homeCards($('inbox'));
  if (window.Home && window.ICON) { box.classList.add('v25'); Home.render(box); }
  else if (eater() && window.Together) Together.husbandHome(box);
  else TYPE_KEYS.forEach(type => {
    const e = (S.plan[gk] || {})[type], has = S.foods.some(f => f.type === type);
    const card = el('article', 'meal'); card.dataset.t = type;
    const pic = el('div', 'mpic');
    if (e) pic.append(visual(findFood(e.food))); else pic.innerHTML = PLATE;
    const body = el('div', 'mbody');
    const kick = el('div', 'kick'); kick.append(el('i'), document.createTextNode(TYPES[type].n + ' اليوم'));
    body.append(kick);
    const link = (t, fn) => { const b = el('button', 'lnk', t); b.type = 'button'; b.onclick = fn; return b; };
    const secret = e && e.cooked === false && e.how === 'random';
    if (secret) { pic.replaceChildren(); pic.innerHTML = PLATE; }
    const mine = el('button', 'lnk', '🍽️ أكلتنا'); mine.type = 'button'; mine.onclick = () => openPick(type);
    if (e && e.how === 'invite') {
      pic.replaceChildren(el('span', 'emo', '🍽️')); card.classList.add('treat');
      body.append(el('h3', 'mname', 'معزومين عند ' + ((e.meta && e.meta.host) || 'الأهل')), el('div', 'mnote', (e.meta && e.meta.food ? 'على ' + e.meta.food + ' · ' : '') + 'إجازة من المطبخ 🎉 صحتين'));
      const row = el('div', 'mrow'); row.append(mine); body.append(row);
    } else if (e && e.how === 'closed') {
      pic.replaceChildren(el('span', 'emo', '🚫')); card.classList.add('treat');
      body.append(el('h3', 'mname', 'المطبخ مسكّر ' + TYPES[type].n + ' اليوم'), el('div', 'mnote', (e.meta && e.meta.reason) || 'ارتاحي 👑'));
      const row = el('div', 'mrow'); row.append(mine); body.append(row);
    } else if (e && e.how === 'treat') {
      pic.replaceChildren(el('span', 'emo', '🎁')); card.classList.add('treat');
      body.append(el('h3', 'mname', ((e.meta && e.meta.from) || 'حدا') + ' جايب: ' + e.food), el('div', 'mnote', 'إجازة من المطبخ، ارتاحوا 👑' + (e.meta && e.meta.note ? ' · “' + e.meta.note + '”' : '')));
      const row = el('div', 'mrow'); row.append(mine); body.append(row);
    } else if (e) {
      body.append(el('h3', 'mname' + (secret ? ' wait' : ''), secret ? 'مفاجأة 🎁 اكشفيها لتعرفي شو هي' : e.food));
      if (!secret && e.sides && e.sides.length) {
        const sd = el('div', 'sides');
        e.sides.forEach(n => { const s = el('span', 'side'); s.append(visual(findFood(n)), document.createTextNode(n)); sd.append(s); });
        body.append(sd);
      }
      if (!secret && e.how === 'wheel') body.append(el('div', 'mnote', '🎡 العجلة اختارت' + (e.meta && e.meta.winner ? ' · أكلة ' + e.meta.winner : '')));
      const row = el('div', 'mrow');
      if (e.cooked === false) {
        const go = el('button', 'go', '🎁 اكشفيها'); go.type = 'button'; go.onclick = () => cook(type);
        body.append(go);
      } else {
        row.append(link('🛒 المكونات', () => openShop()), linkedNow() ? link('🔔 ذكّريه', () => Together.nudge(type)) : link('📤 ابعتيها', () => sendMeals()));
        const sc = (S.ratings || {})[e.food];
        if (sc && window.Together) body.append(el('div', 'mnote', 'رأيهم: ' + Together.FACES[sc].e + ' ' + Together.FACES[sc].n));
      }
      row.append(mine); body.append(row);
    } else {
      body.append(el('h3', 'mname wait', has ? 'شو نطبخ اليوم؟' : 'ما في أكلات ' + TYPES[type].n + ' بالقائمة'));
      const go = el('button', 'go', '🍽️ أكلتنا'); go.type = 'button'; go.disabled = !has; go.onclick = () => openPick(type);
      body.append(go);
      body.append(el('div', 'mnote', !has ? 'ضيفوا أكلات من صفحة أكلاتنا أول.' : 'عشوائي، أو بإيدك، أو عجلة العيلة 🎡'));
    }
    card.append(pic, body); box.append(card);
  });

  const wk = $('week'); wk.replaceChildren();
  for (let i = 0; i < 7; i++) {
    const d = addDays(t, -i), p = S.plan[keyOf(d)] || {};
    const c = el('div', 'day' + (i === 0 ? ' tom' : ''));
    c.append(el('b', null, i === 0 ? 'اليوم' : i === 1 ? 'امبارح' : d.toLocaleDateString('ar', {weekday: 'short'})), el('span', null, d.getDate()));
    const th = el('div', 'th');
    TYPE_KEYS.forEach(k => { if (p[k] && !(p[k].cooked === false && p[k].how === 'random')) th.append(visual(findFood(p[k].food))); });
    c.append(th); wk.append(c);
  }
  const lg = $('log'); lg.replaceChildren();
  const keys = Object.keys(S.plan).filter(k => k <= tk && TYPE_KEYS.some(x => S.plan[k][x] && !(S.plan[k][x].cooked === false && S.plan[k][x].how === 'random'))).sort().reverse().slice(0, 21);
  if (!keys.length) lg.append(el('li', 'dempty', 'الدفتر لسا فاضي. أول ما تختاروا أكلة بتظهر هون.'));
  const HOWN = {random: 'عشوائي', hand: 'بإيدها', wheel: 'العجلة', treat: 'عزومة', invite: 'عزومة', closed: 'مسكّر'};
  keys.forEach(k => {
    const p = S.plan[k], li = el('li');
    li.append(el('b', 'dd', k === tk ? 'اليوم · ' + longDay(fromKey(k)) : longDay(fromKey(k))));
    TYPE_KEYS.forEach(x => {
      const e = p[x]; if (!e || (e.cooked === false && e.how === 'random')) return;
      const r = el('div', 'dl'); r.dataset.t = x;
      const name = e.how === 'closed' ? 'مسكّر' + (e.meta && e.meta.reason ? ' · ' + e.meta.reason : '') : e.how === 'invite' ? 'عند ' + ((e.meta && e.meta.host) || 'الأهل') + (e.meta && e.meta.food ? ' · ' + e.meta.food : '') : e.food + (e.sides && e.sides.length ? ' + ' + e.sides.join(' و') : '');
      const sc = (S.ratings || {})[e.food];
      const pic = ['closed', 'invite', 'treat'].includes(e.how) ? el('span', 'emo', e.how === 'closed' ? '🚫' : '🎁') : visual(findFood(e.food));
      r.append(pic, el('small', null, TYPES[x].n), el('span', 'rs' + (['closed', 'invite'].includes(e.how) ? ' plain' : ' dish'), name), el('i', null, HOWN[e.how] || ''), el('em', null, sc && window.Together ? Together.FACES[sc].e : ''));
      li.append(r);
    });
    lg.append(li);
  });
  if (window.Together && $('stats')) Together.stats($('stats'));
  renderShop();
  renderFoods();
}

let filter = 'all';
function cookStats() {
  const last = {}, cnt = {}, tk = keyOf(today());
  Object.keys(S.plan).sort().forEach(k => { if (k > tk) return; const p = S.plan[k]; TYPE_KEYS.forEach(t => { const e = p[t]; if (!e || !e.food || e.cooked === false || ['closed', 'invite', 'treat'].includes(e.how)) return; last[e.food] = k; cnt[e.food] = (cnt[e.food] || 0) + 1; }); });
  return {last, cnt};
}
function agoText(k) {
  if (!k) return 'ولا مرة';
  const d = Math.round((fromKey(keyOf(today())) - fromKey(k)) / 864e5);
  return d <= 0 ? 'اليوم' : d === 1 ? 'امبارح' : d === 2 ? 'قبل يومين' : d < 11 ? 'قبل ' + d + ' أيام' : d < 14 ? 'قبل ' + d + ' يوم' : d < 30 ? 'قبل ' + Math.round(d / 7) + ' أسابيع' : 'قبل شهر وأكتر';
}
function renderFoods() {
  if (S.role === 'husband') { if (window.Together) Together.tasteGrid(); return; }
  $('catBtn').hidden = false;
  $('count').textContent = S.foods.length + ' أكلة';
  const ch = $('chips'); ch.replaceChildren();
  [['all', 'الكل'], ['lunch', 'غدا'], ['dinner', 'عشا'], ['sweet', 'حلو']].forEach(([k, n]) => {
    const b = el('button', 'chip', n); b.type = 'button'; b.setAttribute('aria-pressed', k === filter); b.onclick = () => { filter = k; renderFoods(); }; ch.append(b);
  });
  const g = $('grid'); g.replaceChildren();
  const CS = cookStats();
  const list = S.foods.filter(f => filter === 'all' || f.type === filter).sort((a, b) => (CS.cnt[b.name] || 0) - (CS.cnt[a.name] || 0));
  if (!list.length) g.append(el('div', 'empty', S.foods.length ? 'ما في أكلات بهالنوع.' : 'ابدؤوا من "أضف من أكلات المنطقة" أو من زر +.'));
  list.forEach(f => {
    const b = el('button', 'tile'); b.type = 'button';
    const tp = el('div', 'tp'); tp.append(visual(f)); b.append(tp, el('b', null, f.name));
    const sc = (S.ratings || {})[f.name];
    const n = CS.cnt[f.name] || 0;
    b.append(el('small', null, (n ? (n === 1 ? 'مرة' : n === 2 ? 'مرتين' : n + ' مرات') : TYPES[f.type].n) + (f.type === 'dinner' && roleOf(f) === 'side' ? ' · جانبي' : '') + (sc && window.Together ? ' · ' + Together.FACES[sc].e : '')));
    if (!n) b.classList.add('never');
    if (sc === 1) b.classList.add('no');
    b.onclick = () => openFood(f); g.append(b);
  });
}

/* ---------- reveal sheet (bridges to engine.js) ---------- */
let revealDone = false;
function dishForEngine(type) {
  const e = (S.plan[keyOf(mealDate())] || {})[type];
  const f = findFood(e.food), m = e.meta || {};
  return {
    name: e.food, category: type, catLabel: TYPES[type].badge, emoji: m.emoji || emojiOf(f), ingredients: m.ing || ingOf(f), appetite: m.appetite || appOf(f),
    img: m.img || imgOf(f), desc: type === 'dinner' ? '' : 'صحة وعافية',
    sides: m.sides || (e.sides || []).map(n => { const s = findFood(n); return {name: n, img: imgOf(s), emoji: emojiOf(s)}; }),
    mode: m.mode || modeOf(f)
  };
}
window.putDishVisual = (box, dish, size) => {
  box.replaceChildren();
  if (dish.img) { const i = el('img', 'dv-img'); i.src = dish.img; i.alt = ''; i.style.width = i.style.height = size + 'px'; box.append(i); }
  else box.textContent = dish.emoji;
};
window.fillRevealCard = dish => {
  $('resCategoryBadge').textContent = dish.catLabel;
  $('resIngredientsMini').textContent = dish.ingredients.join('');
  const v = $('resDishSvg'); v.replaceChildren();
  if (dish.img) { const i = el('img', 'res-img'); i.src = dish.img; i.alt = ''; v.append(i); } else v.append(el('span', 'res-emo', dish.emoji));
  $('resDishTitle').textContent = dish.name;
  const d = $('resDishDesc'); d.replaceChildren();
  if (dish.sides && dish.sides.length) {
    d.append(document.createTextNode('ومعه:'));
    const row = el('div', 'res-sides');
    dish.sides.forEach(s => { const c = el('span'); if (s.img) { const i = el('img'); i.src = s.img; i.alt = ''; c.append(i); } else c.append(document.createTextNode(s.emoji)); c.append(document.createTextNode(s.name)); row.append(c); });
    d.append(row);
  } else d.textContent = dish.desc;
};
window.onRevealDone = () => {
  stopAuto();
  try { const st = $('stage'); st.classList.remove('lit'); void st.offsetWidth; st.classList.add('lit'); } catch (e) {}
  revealDone = true; Gestures.disarm(); $('revealBtn').hidden = false; $('revealBtn').disabled = false; $('shopFromReveal').hidden = false; $('sendFromReveal').hidden = false;
  const e = (S.plan[keyOf(mealDate())] || {})[revealType];
  if (eater()) { if (window.Together) Together.revealedByHusband(revealType); }
  else if (e && e.cooked === false) { e.cooked = true; save(); }
  $('sendFromReveal').textContent = linkedNow() ? '🔔 ذكّريهم' : '📤 ابعتيها';
  $('sendFromReveal').hidden = eater(); $('shopFromReveal').hidden = eater();
  $('autoHelp').hidden = true; $('stageHint').textContent = praise();
  render();
};
let autoT = [];
const stopAuto = () => { autoT.forEach(clearTimeout); autoT = []; const st = $('stage'); if (st) st.classList.remove('auto-glow'); };
/* the reveal plays by itself: a short count-in with light and sound, then one of the engine's 21 animations runs on its own */
function autoReveal(mode) {
  stopAuto();
  try { ensureAudio(); } catch (e) {}
  const st = $('stage'), hint = $('stageHint'), sk = $('autoHelp');
  sk.textContent = '⏭ تخطّي'; sk.hidden = false;
  st.classList.add('auto-glow');
  ['جاهزين؟ ٣', '٢', '١'].forEach((t, i) => autoT.push(setTimeout(() => {
    hint.textContent = t; try { playPopTone(523 + i * 131, 'triangle', .14, .16); } catch (e) {}
    try { navigator.vibrate && navigator.vibrate(18); } catch (e) {}
  }, i * 520)));
  autoT.push(setTimeout(() => {
    st.classList.remove('auto-glow'); hint.textContent = '✨';
    isBusy = false; activeMode = mode;
    try { handlePrimaryAction(); } catch (e) { quickFinish(); }
  }, 3 * 520 + 150));
}
function quickFinish() {
  stopAuto();
  try { ensureAudio(); } catch (e) {}
  Gestures.disarm(); clearTimers(); isBusy = false;
  showFinalCard(praise(), ['💛', '✨', '👑']);
}

let revealType = null;
/* the reveal is ALWAYS random: the engine's reveals + the eight kitchen vessels (a vessel is just another reveal now) */
const VESSEL_POOL = {lunch: ['pot', 'oven', 'barrel', 'grill', 'gas'], dinner: ['taboon', 'gas', 'grill', 'oven', 'fridge'], sweet: ['fridge', 'rakweh', 'oven', 'gas']};
function pickStyle(type) {
  /* v24: every reveal plays by itself, so any of the engine's 21 animations can come up (no repeat of the last one) */
  const all = (typeof ALL_MODES !== 'undefined' ? ALL_MODES : TYPES[type].pool).filter(m => m !== S.lastMode);
  const m = all[Math.floor(Math.random() * all.length)];
  S.lastMode = m; return {m};
}
function openReveal(type, quick, mode, label) {
  revealType = type;
  const dish = dishForEngine(type);
  if (mode) dish.mode = mode;
  window.__revealDish = dish;
  revealDone = false;
  $('sheetTitle').textContent = TYPES[type].n + ' اليوم';
  $('sheetMode').textContent = quick ? (label || '') : 'طريقة الكشف: ' + (MODE_NAMES[dish.mode] || '');
  const sh = $('revealSheet'); sh.hidden = false; document.body.style.overflow = 'hidden';
  activeMode = dish.mode;            /* engine global */
  $('revealBtn').hidden = true;      /* no reveal button: you uncover it with your hands */
  $('shopFromReveal').hidden = true; $('sendFromReveal').hidden = true;
  requestAnimationFrame(() => {
    setupStage();
    if (quick) quickFinish(); else autoReveal(dish.mode);
    $('sheetClose').focus({preventScroll: true});
  });
}
function closeReveal() {
  stopAuto(); Gestures.disarm(); clearTimers(); isBusy = false;     /* engine globals */
  $('revealSheet').hidden = true; document.body.style.overflow = '';
  render();
  if (eater() && window.Together) Together.afterClose();
}
$('revealBtn').onclick = () => { if (revealDone) closeReveal(); };
$('autoHelp').onclick = () => quickFinish();
$('stage').addEventListener('pointerdown', () => { try { ensureAudio(); } catch (e) {} }, true);
$('sheetClose').onclick = closeReveal;
$('soundToggleBtn').onclick = () => toggleSound();
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('revealSheet').hidden) closeReveal(); });

/* ---------- choose: 🎲 random (reveals at once) · ✋ by hand (no reveal) · 🎡 family wheel · 🚫 kitchen closed ---------- */
function triesOf(type) {       /* today's random results, only so the same dish doesn't come twice in a day */
  const tk = keyOf(today());
  if (!S.tries || S.tries.date !== tk) S.tries = {date: tk, lunch: [], dinner: [], sweet: []};
  return S.tries[type];
}
let cType = 'lunch', cTab = 'hand', cMain = null, cSides = new Set();
let pType = 'lunch';
function openPick(type) {
  pType = type; if (window.Home) Home.focus(type);
  $('pickTitle').textContent = TYPES[type].n + ' اليوم';
  $('pickPraise').textContent = praise();
  $('pRandSub').textContent = 'ضغطة وحدة والكشف بيبدأ فورًا';
  $('pRand').disabled = !S.foods.some(f => f.type === type);
  $('pickDlg').showModal();
}
$('pRand').onclick = () => { $('pickDlg').close(); randomPick(pType); };
$('pHand').onclick = () => { $('pickDlg').close(); openChoose(pType); };
$('pClose').onclick = () => $('pickDlg').close();
if ($('pWheel')) $('pWheel').onclick = () => { $('pickDlg').close(); if (window.Extras) Extras.openWheel(pType); };
if ($('pClosed')) $('pClosed').onclick = () => { $('pickDlg').close(); if (window.Extras) Extras.openClosed(pType); };

function randomPick(type, keep, opts) {
  if (window.Home) Home.focus(type);
  if (!S.foods.some(f => f.type === type)) { openChoose(type); return; }
  /* v70: the wheel pops up over the app and lands on the dish (the hidden surprise keeps the old way) */
  if (window.Wheel && !keep) { Wheel.spin(type, opts || {}); return; }
  const list = triesOf(type);
  const m = pickMeal(type, list.map(x => x.food)) || pickMeal(type, []);
  if (!m) return;
  list.push({food: m.food, sides: m.sides || []});
  commitMeal(type, Object.assign({}, m, {how: 'random'}), keep);
}
function openChoose(type) {
  if (window.Home) Home.focus(type);
  cType = type; cTab = 'hand'; cMain = null; cSides = new Set();
  $('cSearch').value = ''; $('cErr').textContent = '';
  $('chooseSheet').dataset.t = type; $('chooseSheet').hidden = false; document.body.style.overflow = 'hidden';
  renderChoose();
}
function closeChoose() { $('chooseSheet').hidden = true; document.body.style.overflow = ''; render(); }
$('cClose').onclick = closeChoose;
function renderChoose() {
  $('cTitle').textContent = 'اختاري ' + TYPES[cType].n + ' اليوم';
  $('paneRand').hidden = true; $('paneHand').hidden = false;
  if (!S.foods.some(f => f.type === cType)) { $('paneHand').hidden = true; $('cEmpty').hidden = false; return; }
  $('cEmpty').hidden = true;
  renderHand();
}
function renderHand() {
  const q = clean($('cSearch').value);
  const all = S.foods.filter(f => f.type === cType && (!q || clean(f.name).includes(q)));
  const tile = (f, on, fn) => { const b = el('button', 'ctile'); b.type = 'button'; b.setAttribute('aria-pressed', on); const t = el('div', 'tp'); t.append(visual(f)); b.append(t, el('b', null, f.name), el('small', 'ago', agoText(cookStats().last[f.name]))); const sc = (S.ratings || {})[f.name]; if (sc && window.Together) b.append(el('i', 'face', Together.FACES[sc].e)); b.onclick = fn; return b; };
  $('cMainLbl').textContent = cType === 'dinner' ? 'الطبق الرئيسي' : 'اختاري الأكلة';
  const g = $('cMain'); g.replaceChildren();
  const CS = cookStats(), lk = f => CS.last[f.name] || '';
  const mains = all.slice().sort((x, y) => (cType === 'dinner' ? (roleOf(x) === 'side') - (roleOf(y) === 'side') : 0) || (lk(x) < lk(y) ? -1 : lk(x) > lk(y) ? 1 : 0));
  if (!mains.length) g.append(el('div', 'empty', 'ما لقيت أكلة بهالاسم.'));
  mains.forEach(f => g.append(tile(f, cMain === f.name, () => { cMain = f.name; cSides.delete(f.name); $('cErr').textContent = ''; renderHand(); })));
  const sw = $('cSidesWrap'); sw.hidden = !(cType === 'dinner' && cMain);
  if (!sw.hidden) {
    const s = $('cSides'); s.replaceChildren();
    S.foods.filter(f => f.type === 'dinner' && f.name !== cMain).sort((x, y) => (roleOf(y) === 'side') - (roleOf(x) === 'side')).forEach(f =>
      s.append(tile(f, cSides.has(f.name), () => {
        if (cSides.has(f.name)) cSides.delete(f.name);
        else if (cSides.size >= 2) { $('cErr').textContent = 'بتقدري تختاري لحد شغلتين جنب الرئيسي.'; return; }
        else cSides.add(f.name);
        $('cErr').textContent = ''; renderHand();
      })));
  }
  $('hCook').disabled = !cMain;
  $('hCook').textContent = cMain ? '✅ ثبّتي ' + cMain + (cSides.size ? ' + ' + [...cSides].join(' و') : '') : '✅ اختاري أكلة أول';
}
$('hCook').onclick = () => { if (cMain) commitMeal(cType, {food: cMain, sides: [...cSides], how: 'hand'}); };
$('cCat').onclick = () => { closeChoose(); showView('foods'); openCat(); };

/* ---------- commit: the choice IS the meal. random → reveal at once; by hand → plain card, no reveal ---------- */
function commitMeal(type, m, keep) {
  const gk = keyOf(mealDate()), random = m.how === 'random';
  S.plan[gk] = S.plan[gk] || {};
  S.plan[gk][type] = {food: m.food, sides: type === 'dinner' ? (m.sides || []) : [], changes: [], cooked: !random, cooked_at: new Date().toISOString(), how: m.how || 'hand'};
  save();
  $('chooseSheet').hidden = true; document.body.style.overflow = '';
  if (window.Together) Together.mealCooked(type);
  if (random && !keep) cook(type); else render();
}
/* the reveal (random style). The old name `cook` stays because together.js calls it */
function cook(type) {
  const e = (S.plan[keyOf(mealDate())] || {})[type]; if (!e) return;
  const st = pickStyle(type);
  if (st.v && window.Kitchen) {
    document.body.style.overflow = 'hidden';
    const done = () => openReveal(type, true, null, VESSEL_N[st.v]);
    Kitchen.open(st.v, {title: 'اكشف ' + TYPES[type].n + ' اليوم 🎁', sub: VESSEL_N[st.v], onDone: done, onSkip: done, onClose: () => { document.body.style.overflow = ''; render(); }});
  } else openReveal(type, false, st.m);
}

/* ---------- send to husband (phase 1: share) ---------- */
function mealsText() {
  const gk = keyOf(mealDate()), p = S.plan[gk] || {};
  const lines = TYPE_KEYS.filter(k => p[k] && p[k].cooked !== false).map(k => TYPES[k].n + ': ' + p[k].food + (p[k].sides && p[k].sides.length ? ' + ' + p[k].sides.join(' و') : ''));
  return '🍽️ طبختلك أكلات اليوم (' + longDay(mealDate()) + ')\n\n' + lines.join('\n') + '\n\nصحتين وعافية ❤️\nمن تطبيق زيتونة 🫒';
}
async function sendMeals() {
  const text = mealsText();
  if (navigator.share) { try { await navigator.share({text}); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  $('sendMsg').value = text; $('sendWa').href = 'https://wa.me/?text=' + encodeURIComponent(text); $('sendDlg').showModal();
}
$('sendCopy').onclick = async () => {
  const ta = $('sendMsg');
  try { await navigator.clipboard.writeText(ta.value); $('sendCopy').textContent = 'تم النسخ ✓'; } catch (e) { ta.focus(); ta.select(); $('sendCopy').textContent = 'حدد النص وانسخه'; }
  setTimeout(() => { $('sendCopy').textContent = 'انسخ'; }, 2000);
};
$('sendClose').onclick = () => $('sendDlg').close();
$('sendFromReveal').onclick = () => { if (linkedNow() && window.Together) Together.nudge(revealType); else sendMeals(); };

/* ---------- add / edit dish ---------- */
let editing = null, tmpImg = '';
const modeSel = $('fMode');
modeSel.append(new Option('تلقائي (حسب الأكلة)', ''));
Object.entries(MODE_NAMES).forEach(([k, n]) => modeSel.append(new Option(n, k)));
const vesSel = $('fVessel');
vesSel.append(new Option('تلقائي', ''));
Object.entries(VESSEL_N).forEach(([k, n]) => vesSel.append(new Option(n, k)));
function setPhoto(src) {
  tmpImg = src || ''; const b = $('photoBox'); b.replaceChildren();
  if (tmpImg) { const i = el('img'); i.src = tmpImg; i.alt = ''; b.append(i); } else b.textContent = '📷 اختار صورة من الألبوم';
}
function syncRole() { $('roleWrap').hidden = $('fType').value !== 'dinner'; }
function updateAutoLabel() {
  const name = $('fName').value.trim(), type = $('fType').value;
  const c = BY_NAME[name], m = c ? c.mode : autoMode(name || 'x', type);
  modeSel.options[0].text = 'تلقائي: ' + MODE_NAMES[m];
  vesSel.options[0].text = 'تلقائي: ' + VESSEL_N[vesselOf({name: name || 'x', type})];
}
function openFood(f) {
  editing = f || null;
  $('foodTitle').textContent = f ? 'تعديل الأكلة' : 'أكلة جديدة';
  $('fName').value = f ? f.name : '';
  $('fType').value = f ? f.type : 'lunch';
  $('fRole').value = f ? roleOf(f) : 'main';
  modeSel.value = f && f.mode ? f.mode : '';
  vesSel.value = f && f.vessel ? f.vessel : '';
  $('fIngr').value = f ? ingrOf(f).join('، ') : '';
  setPhoto(f ? f.img : ''); if (f && !f.img && imgOf(f)) { const b = $('photoBox'); b.replaceChildren(visual(f)); }
  $('delBtn').hidden = !f; $('fErr').textContent = '';
  syncRole(); updateAutoLabel(); $('foodDlg').showModal();
}
$('fType').onchange = () => { syncRole(); updateAutoLabel(); };
$('fName').oninput = () => { $('fErr').textContent = ''; updateAutoLabel(); };
$('addBtn').onclick = () => openFood(null);
$('photoBox').onclick = () => $('fFile').click();
$('photoBox').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('fFile').click(); } };
$('fFile').onchange = async e => { const f = e.target.files[0]; if (f) setPhoto(await shrink(f)); e.target.value = ''; };
$('foodCancel').onclick = () => $('foodDlg').close();
function shrink(file) {
  return new Promise(res => {
    const r = new FileReader();
    r.onload = () => { const i = new Image(); i.onload = () => { const s = Math.min(1, 480 / Math.max(i.width, i.height)), c = document.createElement('canvas');
      c.width = Math.round(i.width * s); c.height = Math.round(i.height * s); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', .78)); };
      i.onerror = () => res(''); i.src = r.result; };
    r.onerror = () => res(''); r.readAsDataURL(file);
  });
}
$('saveBtn').onclick = () => {
  const name = $('fName').value.trim();
  if (!name) { $('fErr').textContent = 'اكتب اسم الأكلة.'; $('fName').focus(); return; }
  if (S.foods.some(x => x.name === name && x !== editing)) { $('fErr').textContent = 'هاي الأكلة موجودة.'; return; }
  const before = JSON.stringify(S);
  const target = editing || {};
  const oldName = editing && editing.name;
  target.name = name; target.type = $('fType').value;
  if (target.type === 'dinner') target.role = $('fRole').value; else delete target.role;
  if (modeSel.value) target.mode = modeSel.value; else delete target.mode;
  if (vesSel.value) target.vessel = vesSel.value; else delete target.vessel;
  if (tmpImg) target.img = tmpImg; else delete target.img;
  const ing = $('fIngr').value.split(/[،,\n]+/).map(s => s.trim()).filter(Boolean);
  if (ing.length && ing.join('|') !== (INGR[name] || []).join('|')) target.ingr = ing; else delete target.ingr;
  if (!editing) S.foods.push(target);
  if (oldName && oldName !== name) Object.values(S.plan).forEach(p => TYPE_KEYS.forEach(k => { const e = p[k]; if (!e) return; if (e.food === oldName) e.food = name; if (e.sides) e.sides = e.sides.map(s => s === oldName ? name : s); }));
  if (!save()) { S = JSON.parse(before); $('fErr').textContent = 'الذاكرة ممتلئة. جرّب صورة أصغر.'; return; }
  $('foodDlg').close(); render();
};
let confirmDel = false;
$('delBtn').onclick = () => {
  if (!editing) return;
  if (!confirmDel) { confirmDel = true; $('delBtn').textContent = 'أكيد؟'; setTimeout(() => { confirmDel = false; $('delBtn').textContent = 'حذف'; }, 2500); return; }
  confirmDel = false; $('delBtn').textContent = 'حذف';
  S.foods = S.foods.filter(x => x !== editing); save(); $('foodDlg').close(); render();
};


/* ---------- ingredients request + shopping list ---------- */
let picked = new Set(), extras = [];
function tomorrowMeals() {
  const gk = keyOf(mealDate()), p = S.plan[gk] || {};
  return TYPE_KEYS.filter(k => p[k]).map(k => ({type: k, food: p[k].food, sides: p[k].sides || []}));
}
function chip(t) {
  const b = el('button', 'ichip', t); b.type = 'button'; b.dataset.t = t; b.setAttribute('aria-pressed', picked.has(t));
  b.onclick = () => { if (picked.has(t)) picked.delete(t); else picked.add(t); $('shopErr').textContent = '';
    document.querySelectorAll('#shopPick .ichip').forEach(c => { if (c.dataset.t === t) c.setAttribute('aria-pressed', picked.has(t)); }); };
  return b;
}
function openShop() {
  picked = new Set(); extras = [];
  const box = $('shopPick'); box.replaceChildren();
  const meals = tomorrowMeals();
  if (!meals.length) box.append(el('p', 'mnote', 'اكشفوا أكلة اليوم أول، وبعدين اطلبوا مكوناتها.'));
  meals.forEach(m => {
    [m.food].concat(m.sides).forEach((name, i) => {
      const g = el('div', 'sgrp');
      g.append(el('h4', null, (i === 0 ? TYPES[m.type].n + ' · ' : 'ومعه · ') + name));
      const row = el('div', 'ichips'); const list = ingrOf(findFood(name));
      if (!list.length) row.append(el('span', 'mnote', 'ما في مكونات محفوظة لهالأكلة. ضيفها من تعديل الأكلة، أو اكتبها تحت.'));
      list.forEach(t => row.append(chip(t)));
      g.append(row); box.append(g);
    });
  });
  const ex = el('div', 'ichips'); ex.id = 'shopExtras'; box.append(ex);
  $('shopExtra').value = ''; $('shopNote').value = ''; $('shopErr').textContent = ''; $('shopFallback').hidden = true; $('shopSend').hidden = false;
  $('shopDlg').showModal();
}
$('shopAdd').onclick = () => {
  const v = $('shopExtra').value.trim(); if (!v) { $('shopExtra').focus(); return; }
  if (!extras.includes(v)) { extras.push(v); picked.add(v); $('shopExtras').append(chip(v)); }
  $('shopExtra').value = ''; $('shopErr').textContent = ''; $('shopExtra').focus();
};
$('shopExtra').onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); $('shopAdd').click(); } };
$('shopCancel').onclick = () => $('shopDlg').close();
function shopText(items, note) {
  const meals = tomorrowMeals(), day = longDay(mealDate());
  let t = '🛒 طلبية أكلات اليوم (' + day + ')\n';
  meals.forEach(m => { t += '\n' + TYPES[m.type].n + ': ' + m.food + (m.sides.length ? ' + ' + m.sides.join(' و') : ''); });
  t += '\n\nالمطلوب:\n' + items.map(x => '• ' + x).join('\n');
  if (note) t += '\n\n📝 ' + note;
  return t + '\n\nمن تطبيق زيتونة 🫒';
}
async function shareText(text) {
  if (navigator.share) { try { await navigator.share({text}); return true; } catch (e) { if (e && e.name === 'AbortError') return false; } }
  $('shopMsg').value = text; $('shopWa').href = 'https://wa.me/?text=' + encodeURIComponent(text);
  $('shopFallback').hidden = false; $('shopSend').hidden = true; return false;
}
$('shopSend').onclick = async () => {
  const items = [...picked];
  if (!items.length) { $('shopErr').textContent = 'علّم شي واحد على الأقل من اللي ناقص.'; return; }
  const note = $('shopNote').value.trim();
  const old = (S.shop && S.shop.items) || [];
  const merged = old.filter(o => !o.done && !items.includes(o.t)).concat(items.map(t => ({t, done: false})));
  S.shop = {items: merged, note, for: keyOf(mealDate()), updated: Date.now()}; save(); render();
  if (linkedNow() && window.Together) { Together.shopSent(); $('shopDlg').close(); return; }
  const ok = await shareText(shopText(items, note));
  if (ok) $('shopDlg').close();
};
$('shopCopy').onclick = async () => {
  const ta = $('shopMsg');
  try { await navigator.clipboard.writeText(ta.value); $('shopCopy').textContent = 'تم النسخ ✓'; }
  catch (e) { ta.focus(); ta.select(); $('shopCopy').textContent = 'حدد النص وانسخه'; }
  setTimeout(() => { $('shopCopy').textContent = 'انسخ'; }, 2000);
};
$('shopFromReveal').onclick = () => { closeReveal(); openShop(); };
function renderShop() {
  if (eater() && window.Together) { $('shopWife').hidden = true; const l = Together.receipt($('receiptBox')) || 0, nb = $('navShopN'); nb.textContent = l; nb.hidden = !l; if (window.Simple) Simple.shop(); return; }
  $('shopWife').hidden = false; $('receiptBox').replaceChildren();
  const sec = $('shopSec'), items = (S.shop && S.shop.items) || [];
  $('shopEmpty').hidden = !!items.length; $('shopBody').hidden = !items.length;
  const nb = $('navShopN'), left = items.filter(i => !i.done).length; nb.textContent = left; nb.hidden = !left;
  if (window.Wallet) try { Wallet.shopHook(); } catch (e) {}
  if (!items.length) { if (window.Simple) Simple.shop(); return; }
  const done = items.filter(i => i.done).length;
  $('shopCount').textContent = done + ' من ' + items.length;
  const ul = $('shopList'); ul.replaceChildren();
  items.forEach((it, i) => {
    const li = el('li'), lb = el('label'), cb = el('input'); cb.type = 'checkbox'; cb.checked = it.done; cb.id = 'sh' + i;
    cb.onchange = () => { it.done = cb.checked; save(); renderShop(); if (window.Together) Together.shopChanged();
      if (cb.checked && S.shop.items.every(x => x.done) && window.Wallet) setTimeout(() => Wallet.askPrice(true), 450); };
    const nmS = el('span', it.done ? 'got' : '', it.t);
    if (window.Extras && Extras.qtyLabel && !it.done) { const ql = Extras.qtyLabel(it), qb = el('button', 'qty' + (ql ? '' : ' add'), ql || '+ كمية'); qb.type = 'button'; qb.onclick = ev => { ev.preventDefault(); ev.stopPropagation(); Extras.openQty(it, () => { save(); renderShop(); if (window.Together) Together.shopChanged(); }); }; nmS.append(qb); }
    else if (window.Extras && Extras.qtyLabel && Extras.qtyLabel(it)) nmS.append(el('small', 'qty', Extras.qtyLabel(it)));
    lb.append(cb, nmS); li.append(lb);
    const tk = !it.done && !it.st && window.Together && Together.linked() && Together.ticks ? Together.ticks(it) : null;
    if (tk) { const t = el('em', 'stag tk ' + tk.c, tk.t); t.title = tk.word; li.append(t); }
    else li.append(el('em', 'stag ' + (it.done ? 'ok' : it.st || 'wait'), it.done ? '✓ انجاب' : it.st === 'nf' ? '✕ ما لقاه' : it.st === 'tm' ? '⏰ بكرا' : 'لسا'));
    ul.append(li);
  });
  if (S.shop.note) ul.append(el('li', 'mnote', '📝 ' + S.shop.note));
  if (window.Simple) setTimeout(() => Simple.shop(), 0);
  const tl = window.Together && Together.ticksLine ? Together.ticksLine() : null; if (tl) ul.append(tl);
}
$('shopClear').onclick = () => { if (!S.shop) return; S.shop.items = S.shop.items.filter(i => !i.done); if (!S.shop.items.length) S.shop = {items: [], note: ''}; save(); render(); if (window.Together) Together.shopChanged(); };
$('shopResend').onclick = async () => {
  if (!S.shop) return;
  const text = shopText(S.shop.items.filter(i => !i.done).map(i => { const q = window.Extras && Extras.qtyLabel ? Extras.qtyLabel(i) : ''; return q ? i.t + ' — ' + q : i.t; }), S.shop.note);
  if (navigator.share) { try { await navigator.share({text}); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  openShop(); shareText(text);
};

/* ---------- regional catalog ---------- */
function openCat() {
  const L = $('catList'); L.replaceChildren();
  TYPE_KEYS.forEach(type => {
    L.append(el('h4', null, TYPES[type].n));
    CATALOG.filter(c => c.type === type).forEach(c => {
      const has = S.foods.some(f => f.name === c.name);
      const row = el('label', 'crow' + (has ? ' has' : ''));
      const cb = el('input'); cb.type = 'checkbox'; cb.checked = has; cb.disabled = has; cb.dataset.n = c.name; cb.onchange = updCat;
      const im = visual({name: c.name, type: c.type});
      row.append(cb, im, el('span', null, c.name), el('small', null, (c.role === 'side' ? 'جانبي · ' : '') + VESSEL_N[vesselOf({name: c.name, type: c.type})] + ' · ' + MODE_NAMES[c.mode]));
      L.append(row);
    });
  });
  updCat(); $('catDlg').showModal();
}
const boxes = () => [...$('catList').querySelectorAll('input:not(:disabled)')];
function updCat() { const n = boxes().filter(b => b.checked).length; $('catAdd').textContent = n ? 'إضافة (' + n + ')' : 'إضافة'; $('catAdd').disabled = !n; }
$('catBtn').onclick = openCat;
$('catClose').onclick = () => $('catDlg').close();
$('catAll').onclick = () => { const bs = boxes(), all = bs.every(b => b.checked); bs.forEach(b => b.checked = !all); updCat(); };
$('catAdd').onclick = () => {
  boxes().filter(b => b.checked).forEach(b => { const c = BY_NAME[b.dataset.n]; if (!S.foods.some(f => f.name === c.name)) S.foods.push({name: c.name, type: c.type}); });
  save(); $('catDlg').close(); render();
};

/* ---------- separate screens ---------- */
const VIEWS = {home: 'زيتونة', shop: 'المشتريات', wallet: 'دفتر البيت', days: 'الأيام', foods: 'أكلاتنا', house: 'البيت'};
const couple = () => S.role === 'wife' || S.role === 'husband';
const walletOk = () => window.Perms ? Perms.can('wallet_view') || Perms.can('wallet_add') : couple();
const vName = v => v === 'foods' && S.role === 'husband' ? 'ذوقي' : VIEWS[v];
let view = 'home';
function setHead() {
  $('vTitle').textContent = vName(view);
  document.body.dataset.v = view; document.body.dataset.role = S.role || '';
  if (view === 'home' && window.Home) { const h = Home.head(); $('vTitle').textContent = h.t; $('sub').textContent = h.s; }
  else $('sub').textContent = view === 'home' ? (window.Together && Together.hLabel ? Together.hLabel() + ' · ' : '') + 'أكلات اليوم · ' + longDay(mealDate()) : view === 'foods' ? (S.role === 'husband' ? 'شو بتحب وشو ما بتحب' : 'كل الأكلات اللي بتحبوها') : view === 'days' ? 'دفتر المطبخ' : view === 'house' ? 'البيت والعيلة والربط' : view === 'wallet' ? 'مصاري البيت: شو دخل وشو طلع' : 'اللي لازم نشتريه';
  const fb = document.querySelector('nav.bar button[data-v="foods"]');
  if (window.Simple) { /* the new 4-tab bar draws itself */ }
  else if (window.ICON) {
    const NI = {home: 'tools-kitchen-2', shop: 'paper-bag', wallet: 'wallet', days: 'notebook', foods: S.role === 'husband' ? 'mood-tongue' : 'book-2'};
    document.querySelectorAll('nav.bar button').forEach(b => { const sp = b.querySelector('span'), keep = sp && sp.querySelector('b'); const ns = el('span'); ns.append(ICON(NI[b.dataset.v])); if (keep) ns.append(keep); b.replaceChildren(ns, document.createTextNode(b.dataset.v === 'home' ? 'اليوم' : b.dataset.v === 'wallet' ? 'الدفتر' : vName(b.dataset.v))); });
  } else fb.replaceChildren(el('span', null, S.role === 'husband' ? '😋' : '🍲'), document.createTextNode(vName('foods')));
  if (fb) fb.hidden = S.role === 'son';
  const wb = document.querySelector('nav.bar button[data-v="wallet"]'); if (wb) wb.hidden = !walletOk();
  $('praise').hidden = eater();
  $('shopNew').hidden = eater();
  $('addBtn').hidden = view !== 'foods' || eater();
  if (window.Together && Together.headChip) Together.headChip();
  if (window.Simple) Simple.head(view);
}
function showView(v) {
  if (!VIEWS[v]) v = 'home';
  if (v === 'foods' && S.role === 'son') v = 'home';
  if (v === 'wallet' && (!walletOk() || !window.Wallet)) v = 'home';
  view = v;
  document.querySelectorAll('[data-view]').forEach(s => { s.hidden = s.dataset.view !== v; });
  document.querySelectorAll('nav.bar button').forEach(b => b.setAttribute('aria-current', b.dataset.v === v ? 'page' : 'false'));
  setHead(); window.scrollTo(0, 0);
  if (v === 'house' && window.Together) Together.renderHouse();
  if (v === 'shop') renderShop();
  if (v === 'wallet') Wallet.render();
  if (v === 'home' && typeof S !== 'undefined' && S && S.plan) try { render(); } catch (e) {}
  if (location.hash !== '#' + v) history.replaceState(null, '', '#' + v);
}
document.querySelectorAll('nav.bar button').forEach(b => { b.onclick = () => showView(b.dataset.v); });
window.addEventListener('hashchange', () => showView(location.hash.slice(1)));
$('shopNew').onclick = () => openShop();
$('houseBtn').onclick = () => showView(view === 'house' ? 'home' : 'house');
$('praise').textContent = PRAISE[(new Date().getDate()) % PRAISE.length];
function linkedNow() { return !!(S.link && S.link.house_id); }
/* who eats (and shops) vs who cooks: سي السيد and the sons eat; ست الكل and the daughters cook */
function eater() { return S.role === 'husband' || S.role === 'son'; }
window.App = {get S() { return S; }, save, render, showView, view: () => view, TYPES, TYPE_KEYS, findFood, visual, imgOf, emojiOf, modeOf, vesselOf, ingOf, ingrOf, appOf,
  keyOf, today, addDays, longDay, praise, PLATE, el, openReveal, cook, openShop, VESSEL_N, MODE_NAMES, CATALOG, BY_NAME, commitMeal, pickMeal, mealDate, openPick, eater, randomPick, openChoose, sendMeals, swapHouse, get KEY() { return K; }};
window.__firstView = location.hash.slice(1);   /* a view added by a later script (the book) opens once that script is loaded */
showView(location.hash.slice(1) || 'home');
render();
/* the clock moves the day/meal on: redraw only when that actually changes, not every minute */
let clockKey = '';
const clockNow = () => keyOf(mealDate()) + ':' + new Date().getHours();
clockKey = clockNow();
setInterval(() => { const k = clockNow(); if (k === clockKey) return; clockKey = k; if ($('revealSheet').hidden && !document.querySelector('dialog[open]')) render(); }, 60000);
/* v73: inside the phone app the screens are part of the app and update themselves (WebUpdate), so no service worker there:
   any one left from the old web version is removed so it can never serve old files */
const IN_APP = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
if (IN_APP && navigator.serviceWorker) { try { navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(r => r.unregister())).catch(() => {}); } catch (e) {} }
if ('serviceWorker' in navigator && !IN_APP) {
  /* updates: the browser never trusts its own copy of sw.js (updateViaCache none), checks again every time the app comes back,
     and when a newer version is on the site the page reloads once, quietly, at a safe moment */
  navigator.serviceWorker.register('sw.js', {updateViaCache: 'none'}).then(reg => {
    const check = async () => {
      try { reg.update().catch(() => {}); } catch (e) {}
      try {
        const t = await (await fetch('sw.js?v=' + Date.now(), {cache: 'no-store'})).text();
        const m = /aklatna-(v\d+)/.exec(t), mine = window.Together && Together.APP_VER;
        if (!m || !mine || m[1] === mine) return;
        const key = 'aklatna-reloaded-' + m[1];
        if (sessionStorage.getItem(key)) return;                  /* once per version, never a loop */
        const busy = () => document.querySelector('dialog[open], .fsheet:not([hidden]), #voiceUI:not([hidden]), #sOnb:not([hidden])') || /INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || '');
        const go = () => { if (busy()) { setTimeout(go, 4000); return; } sessionStorage.setItem(key, '1'); location.reload(); };
        go();
      } catch (e) {}
    };
    setTimeout(check, 1500);
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') check(); });
  }).catch(() => {});
}
})();
