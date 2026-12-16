importScripts('./config.js', './cloud.js');
const C='aklatna-v75';
const CORE=["./", "./index.html", "./reveal.css", "./engine.js", "./app.js", "./gestures.js", "./kitchen.js", "./manifest.json", "./icon-192.png", "./icon-512.png", "./icon.svg", "./icon-maskable.png", "./apple-touch-icon.png", "./cloud.js", "./config.js", "./together.js", "./extras.js", "./houses.js", "./home.js", "./voice.js", "./wallet.js", "./capacitor.js", "./native.js", "./simple.js", "./icons.js", "./v25.css", "./warm.css", "./pot.css", "./simple.css", "./more.css", "./wheel.js", "./more.js", "./fonts/cairo-arabic-400-normal.woff2", "./fonts/cairo-arabic-600-normal.woff2", "./fonts/cairo-arabic-700-normal.woff2", "./fonts/cairo-arabic-800-normal.woff2", "./fonts/cairo-arabic-900-normal.woff2", "./fonts/cairo-latin-400-normal.woff2", "./fonts/cairo-latin-700-normal.woff2", "./fonts/cairo-latin-800-normal.woff2", "./fonts/aref-ruqaa-arabic-700-normal.woff2"];
const IMGS=["./img/awwameh.webp", "./img/baklava.webp", "./img/bamia.webp", "./img/basbousa.webp", "./img/chard-tahini.webp", "./img/creme-caramel.webp", "./img/date-kaak.webp", "./img/dates-coffee.webp", "./img/eggplant-tray.webp", "./img/eggs-sumac.webp", "./img/falafel.webp", "./img/fattet-hummus.webp", "./img/freekeh.webp", "./img/fried-fish.webp", "./img/fries.webp", "./img/ful.webp", "./img/gaza-fatteh.webp", "./img/gaza-liver.webp", "./img/ghraybeh.webp", "./img/green-beans.webp", "./img/halva.webp", "./img/harissa.webp", "./img/harrak-osbao.webp", "./img/haytaliyeh.webp", "./img/hummus.webp", "./img/ijjeh.webp", "./img/kabsa.webp", "./img/kawareh.webp", "./img/kibbeh.webp", "./img/knafeh.webp", "./img/labneh-sandwich.webp", "./img/lentil-soup.webp", "./img/maamoul.webp", "./img/maftoul.webp", "./img/manakeesh-cheese.webp", "./img/manakeesh-zaatar.webp", "./img/mansaf.webp", "./img/maqluba-cauliflower.webp", "./img/maqluba.webp", "./img/msabbaha.webp", "./img/muhallabia.webp", "./img/mujaddara.webp", "./img/mulukhiyah.webp", "./img/musakhan.webp", "./img/mushabbak.webp", "./img/oven-chicken.webp", "./img/peas-rice.webp", "./img/pickles-grills.webp", "./img/potato-meat-tray.webp", "./img/qalayet-bandora.webp", "./img/qatayef.webp", "./img/qidra.webp", "./img/rice-chicken.webp", "./img/rice-meat.webp", "./img/rice-pudding.webp", "./img/sahlab.webp", "./img/sayadieh.webp", "./img/sfiha.webp", "./img/shakshuka.webp", "./img/shawarma.webp", "./img/shish-barak.webp", "./img/shish-tawook.webp", "./img/shrimp-zibdiyeh.webp", "./img/sliha.webp", "./img/spinach-fatayer.webp", "./img/stuffed-cabbage.webp", "./img/stuffed-eggplant.webp", "./img/stuffed-zucchini.webp", "./img/sumagiyya.webp", "./img/sweet-pumpkin.webp", "./img/vegetable-soup.webp", "./img/warak-enab.webp", "./img/zaatar-bread.webp"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'}))).then(()=>c.addAll(IMGS).catch(()=>{}))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  if(/\/(rest|auth|functions|realtime)\/v1\//.test(r.url))return;          /* live data never comes from the cache */
  const u=new URL(r.url), same=u.origin===self.location.origin;
  /* the app itself (pages, code, styles) = network first, so a new version shows at once; the cache only when offline or slow.
     pictures and fonts = cache first (they never change under the same name). */
  const code=same&&(r.mode==='navigate'||/\.(html|js|css|json)$/.test(u.pathname)||/\/$/.test(u.pathname));
  if(code){
    e.respondWith(new Promise(res=>{
      let done=false;const fromCache=()=>caches.match(r,{ignoreSearch:true}).then(h=>h||caches.match('./index.html'));
      const t=setTimeout(()=>{if(!done)fromCache().then(h=>{if(h&&!done){done=true;res(h)}})},2500);   /* slow network: don't keep the family waiting */
      fetch(new Request(r,{cache:'no-cache'})).then(net=>{
        if(net&&net.ok){const cp=net.clone();caches.open(C).then(c=>c.put(r,cp))}
        if(!done){done=true;clearTimeout(t);res(net)}
      }).catch(()=>{if(!done){clearTimeout(t);fromCache().then(h=>{done=true;res(h||Response.error())})}});
    }));
    return;
  }
  e.respondWith(caches.match(r,{ignoreSearch:true}).then(hit=>hit||fetch(r).then(res=>{
    if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}
    return res}).catch(()=>caches.match('./index.html'))))
});
/* upload what was done offline, even when the app is closed (Android) */
self.addEventListener('sync',e=>{if(e.tag==='aklatna-outbox')e.waitUntil(Cloud.flush())});
self.addEventListener('online',()=>Cloud.flush());
/* notifications from the other phone: each one remembers which house it belongs to */
const bump=async h=>{if(!h)return;try{const u=(await Cloud.get('unread'))||{};u[h]=(u[h]||0)+1;await Cloud.set('unread',u)}catch(_){}};
/* "جبتها كلها" straight from the lock screen: the list on the server is marked as bought and the cooks hear about it */
async function doneAll(h){
  const rows=await Cloud.req('GET','/rest/v1/shop?select=*&house_id=eq.'+h), r=rows&&rows[0];
  if(!r)return false;
  const now=new Date().toISOString(), items=(r.items||[]).map(i=>{const n=Object.assign({},i,{done:true});delete n.st;return n});
  await Cloud.queue({key:'shop:'+h,method:'POST',path:'/rest/v1/shop?on_conflict=house_id',prefer:'resolution=merge-duplicates,return=minimal',
    body:{house_id:h,items,note:r.note||null,for_day:r.for_day||null,updated_at:now},
    notify:{house_id:h,roles:['wife','daughter'],title:'✅ جاب كل المشتريات',body:'يسلمو إيديه 😄',url:'#shop',tag:'shop-done'}});
  for(const it of items){if(it.pan)Cloud.queue({key:'pan:'+h+':'+it.t,method:'POST',path:'/rest/v1/pantry?on_conflict=house_id,item',prefer:'resolution=merge-duplicates,return=minimal',body:{house_id:h,item:it.t,status:'ok',updated_at:now}}).catch(()=>{})}
  return true;
}
self.addEventListener('push',e=>{
  let d={};try{d=e.data?e.data.json():{}}catch(_){d={title:'زيتونة',body:e.data&&e.data.text()}}
  const o={body:d.body||'',tag:d.tag||'aklatna',renotify:true,requireInteraction:!!d.persist,
    icon:'icon-192.png',badge:'icon-192.png',dir:'rtl',lang:'ar',vibrate:[80,40,80],data:{url:d.url||'#home',house:d.house||''}};
  if(d.tag==='shop'&&d.house)o.actions=[{action:'done',title:'✅ جبتها كلها'},{action:'open',title:'افتح القائمة'}];
  const jobs=[(async()=>{let t=d.title||'زيتونة';try{const hn=(await Cloud.get('hnames'))||{};if(d.house&&hn[d.house]&&Object.keys(hn).length>1){t=hn[d.house].d+' '+t;o.body=hn[d.house].n+' · '+o.body}}catch(_){}
    return self.registration.showNotification(t,o)})(),bump(d.house)];
  if(d.badge!=null&&self.navigator&&navigator.setAppBadge)jobs.push(d.badge?navigator.setAppBadge(d.badge):navigator.clearAppBadge());
  jobs.push(self.clients.matchAll({type:'window'}).then(cs=>cs.forEach(c=>c.postMessage({type:'refresh'}))));
  e.waitUntil(Promise.all(jobs).catch(()=>{}));
});
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const d=e.notification.data||{}, url=d.url||'#home', house=d.house||'';
  if(e.action==='done'&&house){
    e.waitUntil(doneAll(house).then(ok=>{
      try{if(navigator.clearAppBadge)navigator.clearAppBadge()}catch(_){}
      return self.registration.showNotification(ok?'تمام ✅':'ما قدرت أكمّل',{body:ok?'وصّلنا الخبر للبيت':'افتح التطبيق وعلّم عليها',tag:'ack',silent:true,icon:'icon-192.png',dir:'rtl',lang:'ar',data:{url:'#shop',house}})
        .then(()=>new Promise(r=>setTimeout(r,3500))).then(()=>self.registration.getNotifications({tag:'ack'})).then(ns=>ns.forEach(n=>n.close()));
    }).catch(()=>{}));
    return;
  }
  if(d.mic){
    /* the pinned mic: open the app straight into listening, and put the pin back */
    const pin=()=>self.registration.showNotification('🎤 مساعد زيتونة',{body:'اضغط واحكي: «خلص الكمون» · «شو الغدا اليوم؟»',tag:'mic',requireInteraction:true,silent:true,icon:'icon-192.png',badge:'icon-192.png',dir:'rtl',lang:'ar',data:{url:'#voice',mic:1}});
    e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{
      for(const c of cs){c.postMessage({type:'voice'});return c.focus()}
      return self.clients.openWindow('./index.html?go=voice#home');
    }).then(()=>new Promise(r=>setTimeout(r,1500))).then(pin).catch(()=>{}));
    return;
  }
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{
    for(const c of cs){c.postMessage({type:'open',url,house});return c.focus()}
    return self.clients.openWindow('./index.html'+(house?'?h='+encodeURIComponent(house):'')+url);
  }));
});
