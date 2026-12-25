/* Mr Avenir service worker. The app page (index.html) is kept in "mra-app" and only replaced when you accept an update. */
const V='mr-avenir-shell-2',APP='mra-app';
const SHELL=['./manifest.webmanifest','./icons/mra-180.png','./icons/mra-192.png','./icons/mra-512.png','./fonts/orbitron.woff2','./fonts/fraunces.woff2','./fonts/caveat.woff2','./fonts/jakarta.woff2'];
const IDX=new URL('index.html',self.registration.scope).href;
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==APP).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
async function page(){const c=await caches.open(APP);const hit=await c.match(IDX);if(hit)return hit;const res=await fetch(IDX,{cache:'no-store'});if(res.ok)await c.put(IDX,res.clone());return res}
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);if(u.origin!==location.origin)return;
  if(u.pathname.endsWith('version.json')||u.pathname.endsWith('sw.js'))return;
  if(r.mode==='navigate'||u.pathname.endsWith('/')||(u.pathname.endsWith('index.html')&&!u.search)){e.respondWith(page().catch(()=>caches.match(IDX)));return}
  if(u.pathname.endsWith('index.html'))return;
  if(u.pathname.endsWith('.webmanifest')){e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res}).catch(()=>caches.match(r)));return}
  e.respondWith(caches.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res})));
});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>cs.length?cs[0].focus():self.clients.openWindow('./')))});
