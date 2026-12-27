const prefix='moro-'+self.registration.scope+'-'
const cacheName=prefix+'95895b89d534'
const files=["./","./index.html","./manifest.webmanifest","./assets/art/bench.webp","./assets/art/door.webp","./assets/art/icon-192.png","./assets/art/icon-512.png","./assets/art/moro-0.webp","./assets/art/moro-1.webp","./assets/art/moro-2.webp","./assets/art/moro-3.webp","./assets/art/moro-4.webp","./assets/art/moro-5.webp","./assets/art/moro.webp","./assets/art/night.webp","./assets/art/orange.webp","./assets/art/park.webp","./assets/art/table.webp","./assets/art/window.webp","./assets/audio/drop.mp3","./assets/audio/garden.mp3","./assets/audio/two-taps.mp3","./assets/fonts/batang-LICENSE.txt","./assets/fonts/batang.woff2","./assets/fonts/dodum-LICENSE.txt","./assets/fonts/dodum.woff2","./assets/ui/blue.webp","./assets/ui/desk.webp","./assets/ui/note.webp","./assets/ui/prop-0.webp","./assets/ui/prop-1.webp","./assets/ui/prop-2.webp","./assets/ui/prop-3.webp","./assets/ui/sun.webp","./assets/ui/tile-0.webp","./assets/ui/tile-1.webp","./assets/ui/tile-2.webp","./assets/ui/tile-3.webp","./assets/ui/tile-4.webp","./assets/ui/tile-5.webp","./assets/ui/tile-6.webp","./assets/ui/tile-7.webp","./assets/ui/tile-8.webp","./src/app.css","./src/app.js","./src/camera.css","./src/camera.js","./src/daily.js","./src/episodes.json","./src/game/clock.js","./src/game/controls.js","./src/game/director.js","./src/game/fin.js","./src/game/geometry.js","./src/game/gesture.js","./src/game/illustrations.js","./src/game/input.js","./src/game/moro.js","./src/game/paint.js","./src/game/reel.js","./src/game/scenes/bowl.js","./src/game/scenes/film.js","./src/game/scenes/line.js","./src/game/scenes/outside.js","./src/game/scenes/rain.js","./src/game/water.js","./src/model.js","./src/sound.js","./src/stage.js","./src/storybook.css","./src/ui.js"]
self.addEventListener('install',e=>e.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==cacheName)await caches.delete(k)
  await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return
  const url=new URL(e.request.url)
  if(!url.href.startsWith(self.registration.scope))return
  url.search=''
  const path='./'+url.href.slice(self.registration.scope.length)
  if(!files.includes(path))return
  e.respondWith((async()=>{
    const response=await (await caches.open(cacheName)).match(path)
    if(!response)return fetch(e.request)
    const range=e.request.headers.get('range')
    if(!range||!range.startsWith('bytes='))return response
    const raw=await response.arrayBuffer()
    let [from,to]=range.slice(6).split('-')
    const start=from?Number(from):Math.max(0,raw.byteLength-Number(to))
    const end=to&&from?Math.min(+to,raw.byteLength-1):raw.byteLength-1
    if(!Number.isInteger(start)||!Number.isInteger(end)||end<start)return new Response(null,{status:416})
    return new Response(raw.slice(start,end+1),{status:206,headers:{
     'Content-Type':response.headers.get('Content-Type'),'Content-Length':String(end-start+1),
     'Accept-Ranges':'bytes','Content-Range':'bytes '+start+'-'+end+'/'+raw.byteLength
    }})
  })())
})
