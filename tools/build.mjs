// Emit the static PWA and a self-contained, file:// compatible edition from the same source.
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const text=f=>fs.readFileSync(f,'utf8')
const walk=p=>fs.readdirSync(p,{withFileTypes:true}).flatMap(d=>d.isDirectory()?walk(p+'/'+d.name):[p+'/'+d.name]).sort()
const assets=walk('assets'),src=walk('src')
const files=['index.html','manifest.webmanifest',...assets,...src]
const h=createHash('sha256')
for(const f of [...files,'tools/build.mjs'])h.update(f).update(fs.readFileSync(f))
const hash=h.digest('hex').slice(0,12)
const worker=`const prefix='moro-'+self.registration.scope+'-'
const cacheName=prefix+'${hash}'
const files=${JSON.stringify(['./',...files.map(f=>'./'+f)])}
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
})`
fs.writeFileSync('sw.js',worker+'\n')
fs.mkdirSync('dist/app',{recursive:true})
for(const file of [...files,'sw.js'])fs.cpSync(file,'dist/app/'+file)
const data={episodes:JSON.parse(text('src/episodes.json')),files:{}}
for(const f of assets){
 const mime=f.endsWith('.mp3')?'audio/mpeg':f.endsWith('.png')?'image/png':'image/webp'
 data.files[f]='data:'+mime+';base64,'+fs.readFileSync(f).toString('base64')
}
const scripts=['ui','model','daily','sound','stage','camera','app'].map(n=>text('src/'+n+'.js')
 .replace(/^import .*$/gm,'').replace(/^export /gm,'')).join('\n;\n')
const out=text('index.html').replace(/<link rel="(manifest|icon|apple-touch-icon)".*>/g,'')
 .replace(/<link rel="stylesheet" href="\.\/(.*?)">/g,(_,p)=>'<style>'+text(p)+'</style>')
 .replace(/<script type="module".*<\/script>/,()=>'<script>\n"use strict";window.MORO_PACKAGE='+JSON.stringify(data).replaceAll('<','\\u003c')+';\n;(()=>{'+scripts+'})();\n</script>')
fs.writeFileSync('dist/Moro.html',out)
console.log('PWA',hash,files.length,'files. Standalone',Buffer.byteLength(out),'bytes.')
