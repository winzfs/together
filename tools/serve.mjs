import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
const root=fileURLToPath(new URL('../dist/app/',import.meta.url))
const mime={css:'text/css',html:'text/html',js:'text/javascript',json:'application/json',webmanifest:'application/manifest+json',webp:'image/webp',png:'image/png',mp3:'audio/mpeg'}
const port=Number(process.env.PORT||4197)
const server=createServer(async(req,res)=>{
 try{
  let path=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html'
  if(path.includes('..')||!/^[A-Za-z0-9_./-]+$/.test(path))throw Error('path')
  const file=await readFile(root+path)
  res.writeHead(200,{'Content-Type':mime[path.split('.').pop()]||'application/octet-stream','Cache-Control':'no-cache'})
  res.end(file)
 }catch{res.writeHead(404);res.end()}
})
server.listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port))
