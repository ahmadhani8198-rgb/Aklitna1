importScripts('./config.js', './cloud.js');
const C='aklatna-v17';
const CORE=["./", "./index.html", "./reveal.css", "./engine.js", "./app.js", "./gestures.js", "./kitchen.js", "./manifest.json", "./icon-192.png", "./icon-512.png", "./icon.svg", "./icon-maskable.png", "./apple-touch-icon.png", "./cloud.js", "./config.js", "./together.js"];
const IMGS=["./img/awwameh.webp", "./img/baklava.webp", "./img/bamia.webp", "./img/basbousa.webp", "./img/chard-tahini.webp", "./img/creme-caramel.webp", "./img/date-kaak.webp", "./img/dates-coffee.webp", "./img/eggplant-tray.webp", "./img/eggs-sumac.webp", "./img/falafel.webp", "./img/fattet-hummus.webp", "./img/freekeh.webp", "./img/fried-fish.webp", "./img/fries.webp", "./img/ful.webp", "./img/gaza-fatteh.webp", "./img/gaza-liver.webp", "./img/ghraybeh.webp", "./img/green-beans.webp", "./img/halva.webp", "./img/harissa.webp", "./img/harrak-osbao.webp", "./img/haytaliyeh.webp", "./img/hummus.webp", "./img/ijjeh.webp", "./img/kabsa.webp", "./img/kawareh.webp", "./img/kibbeh.webp", "./img/knafeh.webp", "./img/labneh-sandwich.webp", "./img/lentil-soup.webp", "./img/maamoul.webp", "./img/maftoul.webp", "./img/manakeesh-cheese.webp", "./img/manakeesh-zaatar.webp", "./img/mansaf.webp", "./img/maqluba-cauliflower.webp", "./img/maqluba.webp", "./img/msabbaha.webp", "./img/muhallabia.webp", "./img/mujaddara.webp", "./img/mulukhiyah.webp", "./img/musakhan.webp", "./img/mushabbak.webp", "./img/oven-chicken.webp", "./img/peas-rice.webp", "./img/pickles-grills.webp", "./img/potato-meat-tray.webp", "./img/qalayet-bandora.webp", "./img/qatayef.webp", "./img/qidra.webp", "./img/rice-chicken.webp", "./img/rice-meat.webp", "./img/rice-pudding.webp", "./img/sahlab.webp", "./img/sayadieh.webp", "./img/sfiha.webp", "./img/shakshuka.webp", "./img/shawarma.webp", "./img/shish-barak.webp", "./img/shish-tawook.webp", "./img/shrimp-zibdiyeh.webp", "./img/sliha.webp", "./img/spinach-fatayer.webp", "./img/stuffed-cabbage.webp", "./img/stuffed-eggplant.webp", "./img/stuffed-zucchini.webp", "./img/sumagiyya.webp", "./img/sweet-pumpkin.webp", "./img/vegetable-soup.webp", "./img/warak-enab.webp", "./img/zaatar-bread.webp"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'}))).then(()=>c.addAll(IMGS).catch(()=>{}))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  if(/\/(rest|auth|functions|realtime)\/v1\//.test(r.url))return;          /* live data never comes from the cache */
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{
    if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}
    return res}).catch(()=>caches.match('./index.html'))))
});
/* upload what was done offline, even when the app is closed (Android) */
self.addEventListener('sync',e=>{if(e.tag==='aklatna-outbox')e.waitUntil(Cloud.flush())});
self.addEventListener('online',()=>Cloud.flush());
/* notifications from the other phone */
self.addEventListener('push',e=>{
  let d={};try{d=e.data?e.data.json():{}}catch(_){d={title:'أكلتنا',body:e.data&&e.data.text()}}
  const jobs=[self.registration.showNotification(d.title||'أكلتنا',{body:d.body||'',tag:d.tag||'aklatna',renotify:true,requireInteraction:!!d.persist,
    icon:'icon-192.png',badge:'icon-192.png',dir:'rtl',lang:'ar',vibrate:[80,40,80],data:{url:d.url||'#home'}})];
  if(d.badge!=null&&self.navigator&&navigator.setAppBadge)jobs.push(d.badge?navigator.setAppBadge(d.badge):navigator.clearAppBadge());
  jobs.push(self.clients.matchAll({type:'window'}).then(cs=>cs.forEach(c=>c.postMessage({type:'refresh'}))));
  e.waitUntil(Promise.all(jobs).catch(()=>{}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const url=(e.notification.data&&e.notification.data.url)||'#home';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{
    for(const c of cs){c.postMessage({type:'open',url});return c.focus()}
    return self.clients.openWindow('./index.html'+url);
  }));
});
