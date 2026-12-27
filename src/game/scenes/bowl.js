import {aboveRim} from '../water.js'
import {clip,smooth,mix,arc,track,tau,S} from '../geometry.js'
import {stepTimes} from '../director.js'

function pencil({c,seg,dot},u){
  const [x,y]=track(u)
  for(const [color,width] of [['#ab511dda',34],['#f6a327',27],['#ffd990',8]]){
    c.beginPath();c.strokeStyle=color;c.lineWidth=width;c.moveTo(615,534)
    c.bezierCurveTo(718,499,732,990,889,1030);c.stroke()
  }
  c.beginPath();c.strokeStyle='#2c655e';c.lineWidth=4;c.moveTo(497,407)
  c.quadraticCurveTo(546+u*120,507+45*u,x,y-28);c.stroke()
  c.save();c.translate(x,y-24);c.rotate(-.23+u*1.7)
  seg(-68,0,52,0,'#9c5a25',27);seg(-66,-2,55,-2,'#fbc455',20);seg(-61,0,-48,0,'#e78e83',25)
  c.fillStyle='#f9dfae';c.beginPath();c.moveTo(55,-12);c.lineTo(92,0);c.lineTo(55,12);c.fill()
  seg(82,0,92,0,'#303b42',6)
  dot(0,0,11,11,'#fcfcdd');dot(0,0,6,6,'#365c51');c.restore()
}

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
  aboveRim(c,'orange',()=>actor(399+peek*26+8*Math.sin(t),627+9*Math.sin(2*t)-peek*44+thump*13+dive*246,330,{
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
  if(beat==='try'){
    const h=clip((e-.12)/.81),p=clip((e-.64)/.68)
    leaf(mix(451,677,h*1.64)+74*arc(h),352+h*695-182*arc(h),-h*.7+arc(h)*1.4,1.25)
    const x=mix(460,617,p*1.85)+85*arc(p)
    actor(x,556+p*517,262,{right:true,hat:false,air:p>0&&p<1,lift:258*arc(p),shadow:p>.5,lean:-.28*arc(p)})
    if(e>=1.32)marks(env,e-1.06,true)
  }else if(beat==='return'){
    const p=clip(e/.75)
    if(p<1)actor(mix(460,617,(1-p)*1.85)+85*arc(p),1073-517*p,262,{air:true,hat:false,lift:265*arc(p),shadow:false})
    else edge(env,{...frame,e:e-.75})
    if(p<1)leaf(mix(677,475,p),1047-640*p-177*arc(p),-.7+p*.5,1.25)
    marks(env,e+.56,true)
  }else if(n===6){
    edge(env,frame)
    if(['look','blush'].includes(beat))marks(env,1,true)
  }else if(beat==='dots'||beat==='wait'){
    actor(447,553,264,{shadow:false,right:true,lean:-.09,look:1});marks(env,1+e,true)
  }else if(beat==='walk'||beat==='joke'){
    peek(env,beat==='walk'?e:3)
  }else if(beat==='prints'){
    const p=clip(e/1.61)
    marks(env,1.72)
    for(let i=0;i<6;i++)if(e>stepTimes[i])env.dot(968-i*62,1048+(i%2)*13,15,8,'#366e699c',.16)
    actor(1001-354*p,1060+13*p,268,{walk:p<1,stride:6*p*Math.PI,mood:'smile'})
  }else{
    const p=beat==='hop'?clip((e-.18)/.88):1
    const crouch=beat==='hop'?arc(e/.18)*15:0,land=beat==='hop'?arc((e-1.06)/.22):0
    actor(mix(447,659,p*1.72)+68*arc(p),553+p*520+crouch+land*8,268,{
      right:true,air:p>0&&p<1,lift:311*arc(p),turn:.19*arc(p)-.1*land,shadow:p>.5,
      mood:p<1?'wow':beat==='feet'?'curious':'smile',look:1
    })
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
 aboveRim(c,'orange',()=>actor(395,612+9*Math.sin(t*1.9),325,{hat:!end,shadow:false,swim:true,look:1,wave:beat==='touch'?.74:0}))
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
    if(n===5&&beat!=='dive'){
      const u=manual??(beat!=='roll'?0:still?1:e<1?e*e:1-smooth((e-1.45)/1.3))
      pencil(env,u);env.slider(u)
    }
 }else if(n<=7)departure(env,frame)
 else{
   const hits=beat==='mix'?frame.hits:beat==='tap'?[.25,.64]:[]
   const step=still?0:hits.reduce((a,h)=>a+arc((e-h+.19)/.19),0)
   env.actor(599,1082,300,{right:true,lift:step*35,air:step>.12})
   if(beat==='lens')env.pearl(547,1003,28,1)
   if(beat==='mix')env.rings(e-1.52,391,783,147,.46,.71)
 }
}
