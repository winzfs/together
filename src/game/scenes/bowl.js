import {aboveRim} from '../water.js'
import {clip,smooth,mix,arc,tau,S} from '../geometry.js'
import {stepTimes} from '../director.js'

import {peel,pencil,tethered,prints,orangeCloseup,onLine,wipeFeet} from './line.js'

function marks({c,dot},e,pair=false){
  for(const [i,at] of stepTimes.entries()){
    const p=e-at
    if(p<0||pair&&i>1)continue
    c.save();c.globalAlpha=.67*(1-smooth((p-2)/4))
    dot(647+i*(pair?38:59),1062-i*(pair?0:14)+(i%2)*13,16,8,'#387b77',-.16);c.restore()
  }
}
export function peek(env,e){
  const {c,coverImage,art,actor}=env
  const p=clip(e/1.61),up=smooth((e-1.68)/.78)
  marks(env,e)
  // Keep the fish behind the real painted fruit along the entire path.
  actor(659+328*p,1073-129*p-166*up,268-46*p,{
    right:e<1.76,walk:p<1,stride:p*6*Math.PI,mood:up>.55?'smile':'curious',
    shadow:p<.45,lean:-.16*up
  })
  c.save();c.beginPath();c.ellipse(970,868,165,143,-.06,0,tau);c.clip();coverImage(art.orange);c.restore()
}
function layOut(env,frame){
  const {c,art,dot}=env
  const enter=frame.beat==='contents'
  const items=[['thread',473,951,164,.12],['pencil',577,1028,192,.47],['cloth',740,975,205,.12]]
  if(frame.prop)items.sort(([a],[b])=>Number(b===frame.prop)-Number(a===frame.prop))
  for(const [i,[key,x,y,w,angle]] of items.entries()){
    const p=enter?smooth((frame.e-i*.29)/.46):1
    if(p<=0||!art[key]?.naturalWidth)continue
    c.save()
    dot(x,y+w*.32,w*.41,w*.075,'rgba(73,32,17,'+.27*p+')')
    c.translate(x,y-66*(1-p));c.rotate(angle-.18*(1-p))
    c.globalAlpha=p
    c.drawImage(art[key],-w/2,-w/2,w,w)
    c.restore()
  }
}
function edge(env,frame){
  const {actor,c,rings}=env
  const {t,beat,e,n,still}=frame
  const dive=beat==='dive'?smooth(e/.48):0
  const thump=beat==='heart'?arc((e% .33)/.33)*(1-smooth((e-.78)/.21)):0
  const peek=beat==='nose'||beat==='heart'?smooth(e/.6):0
  aboveRim(c,'orange',()=>actor((n>=4?286:399)+peek*26+8*Math.sin(t),627+9*Math.sin(2*t)-peek*44+thump*13+dive*246,330,{
    right:true,shadow:false,swim:true,look:n===4?1:0,lean:n===4?-.2* smooth(e/.85):0,
    wave:beat==='pulse'?.55:0,hatTilt:beat==='shy'?.53:0
  }))
  if(n===2&&!['leaf','bag'].includes(beat))layOut(env,frame)
  if(n===3)rings((t%5),392,783,147,.46,.71)
  if(beat==='shade'){
    c.fillStyle='#8d451639';c.beginPath();c.ellipse(mix(678,310,e/2),716,235,71,-.27,0,tau);c.fill()
  }
  if(beat==='paper'||beat==='ticket')env.ticket(668,545,.74,-.19)
}
function departure(env,frame){
  const {actor,leaf}=env
  const {n,beat,e}=frame
  if(n===6&&frame.answer===0&&beat==='try'){
    orangeCloseup(env,smooth(e/.76),clip((e-.17)/.66))
    return
  }
  if(n===6&&frame.answer===0&&beat==='return'){
    edge(env,frame);peel(env);prints(env)
    if(e<.8)orangeCloseup(env,1-smooth(e/.8),1)
    return
  }
  if(beat==='try'||beat==='return'){
    peel(env,frame.manual)
    onLine(env,frame)
  }else if(n===6){
    edge(env,frame);peel(env)
    if(['look','blush'].includes(beat))prints(env)
  }else if(beat==='dots'||beat==='wait'){
    peel(env);prints(env)
    tethered(env,528,539,250,{shadow:false,right:true,lean:-.09,look:1},46)
  }else if(beat==='walk'||beat==='joke'){
    if(frame.answer===1)wipeFeet(env,1)
    peek(env,beat==='walk'?e:3)
  }else if(beat==='prints'){
    const p=clip(e/1.61)
    marks(env,1.72)
    for(let i=0;i<6;i++)if(e>stepTimes[i])env.dot(968-i*62,1048+(i%2)*13,15,8,'#366e699c',.16)
    actor(1001-354*p,1060+13*p,268,{walk:p<1,stride:6*p*Math.PI,mood:'smile'})
  }else{
    const p=beat==='hop'?clip((e-.18)/.88):1
    const crouch=beat==='hop'?arc(e/.18)*15:0,land=beat==='hop'?arc((e-1.06)/.22):0
    peel(env,p);prints(env)
    tethered(env,mix(528,677,p)+55*arc(p),539+p*525+crouch+land*8,268,{
      right:true,air:p>0&&p<1,lift:311*arc(p),turn:.19*arc(p)-.1*land,shadow:p>.5,
      mood:p<1?'wow':beat==='feet'?'curious':'smile',look:1
    },70+64*arc(p))
    if(beat==='reply'&&frame.answer===1)wipeFeet(env,clip(e/1.3))
    if(beat==='hop'){
      for(let i=0;i<5;i++){
        const q=clip((e-1.06-i*.015)/.34)
        if(q>0&&q<1)env.pearl(661+q*(i-2)*61,1073-arc(q)*(45+17*(i%3)),5,1)
      }
    }
  }
}
function theatreLights(env,frame){
 const {beat,e,n,t,still}=frame
 const {c,actor,leaf,rings,dot,art}=env
 c.fillStyle='#0c2355a3';c.fillRect(0,0,S,S)
 const glow=c.createRadialGradient(466,718,5,466,718,661)
 glow.addColorStop(0,'#ffe09199');glow.addColorStop(1,'#f9bc6a00')
 c.fillStyle=glow;c.fillRect(0,0,S,S)
 for(let i=0;i<13;i++)dot(755+(i*79)%452,265+(i*67)%185,3,5,'rgba(255,229,146,'+(.58+.33*Math.sin(t*1.3+i))+')')
 const end=['hat','chair'].includes(beat)
 aboveRim(c,'orange',()=>actor(395,612+9*Math.sin(t*1.9),325,{hat:!end,shadow:false,swim:true,look:1,wave:beat==='touch'&&frame.manual===1?.74:0}))
 if(n===17&&beat!=='night'){
   c.save();c.translate(729,303);c.rotate(-.06)
   c.shadowColor='#fff7d5';c.shadowBlur=18;c.fillStyle='#ffefc3';c.fillRect(-15,-15,375,287)
   c.shadowBlur=0
   // Freeze at the player's frame, including the choice to keep it blank.
   const project=(img,x,y,w,h)=>{
     if(!img.naturalWidth)return
     const u=img.naturalWidth/S,v=img.naturalHeight/S
     c.drawImage(img,x*u,y*v,w*u,h*v,0,0,345,257)
   }
   if(beat==='show'&&e<1.45){
     const size=570-115*Math.min(2,Math.floor(e/.46))
     project(art.orange,970-size/2,886-size*.37,size,size*.74)
   }else if(frame.cup)project(art.table,690,380,552,414)
   c.restore()
 }
 if(['tail','answer','hello','first','touch','knock'].includes(beat)){
    const a=beat==='tail'?smooth(e/.48):beat==='answer'?1-smooth(e/.15):0
    if(a>0){
      c.save();c.translate(430,779);c.rotate(-.69*a)
      c.fillStyle='#253e74';c.beginPath();c.moveTo(-12,7);c.lineTo(32,-22);c.lineTo(25,0);c.lineTo(32,17);c.fill();c.restore()
    }
    if(beat==='touch'&&frame.manual===1)rings(still?.53:frame.arrivalAge,392,783,151,.46,.95)
    if(beat==='answer'||beat==='knock')rings(still?.54:e-.15,410,780,157,.46,.98)
 }
 if(end){
   const p=beat==='chair'?1:clip(e/1.12)
   leaf(mix(362,645,p),435+625*p-162*arc(p),.5*Math.sin(p*8),1.6)
   if(beat==='chair'&&art.cloth?.naturalWidth){
     const spread=smooth(e/.76)
     c.save();c.translate(673,1048-100*(1-spread));c.rotate(-.2)
     c.globalAlpha=spread;c.drawImage(art.cloth,-144,-94,288,188);c.restore()
   }
 }
}
export function bowl(env,frame){
 const {n,beat,e,manual,still}=frame
 if(n>=17)return theatreLights(env,frame)
 if(n<=5){
    edge(env,frame)
    if(n===4&&!['trust','strap'].includes(beat))peel(env)
    if(n===5){
      const u=manual??0
      peel(env,u);pencil(env,u)
      if(beat==='dive'&&frame.answer===1&&env.art.cloth?.naturalWidth)env.c.drawImage(env.art.cloth,555+32*Math.sin(e*7),442,120,120)
    }
 }else if(n<=7)departure(env,frame)
 else{
   env.actor(599,1082,300,{right:!['mix','listen'].includes(beat),mood:beat==='mix'?'wow':'curious'})
   if(beat==='lens')env.pearl(547,1003,28,1)
   if(beat==='mix')env.rings(still?.5:e-.71,391,783,147,.46,.71)
 }
}
