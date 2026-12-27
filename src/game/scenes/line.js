import {S,track,arc,smooth,clip,mix} from '../geometry.js'
import {aboveRim} from '../water.js'

function prop({c,art},key,x,y,w,angle=0){
  const img=art[key]
  if(!img?.naturalWidth)return
  c.save();c.translate(x,y);c.rotate(angle)
  c.drawImage(img,-w/2,-w/2,w,w);c.restore()
}
export function peel(env,u=0){
  const {c,dot}=env
  c.save()
  c.beginPath();c.moveTo(...track(0));c.bezierCurveTo(736,549,568,996,...track(1))
  const skin=c.createLinearGradient(0,535,0,1062)
  for(const [t,col] of [[0,'#ffcd63'],[.27,'#efa23a'],[.7,'#e58920'],[1,'#ffbd45']])skin.addColorStop(t,col)
  c.shadowColor='#723c177d';c.shadowBlur=12;c.shadowOffsetX=-5;c.shadowOffsetY=7
  for(const [color,width] of [['#ad541d',42],[skin,36],['#ffe7aa',17]]){
    c.strokeStyle=color;c.lineWidth=width;c.stroke();c.shadowColor='transparent'
  }
  for(let i=0;i<39;i++){
    const [x,y]=track((i+.2)/39)
    dot(x+12*Math.sin(33*i),y,1.7+i%2,2,i%3?'#bd661e91':'#fffae3')
  }
  c.restore()
  prop(env,'thread',513,503,117,u*.35)
}
function string(env,x,y,slack=0){
  const {c,dot}=env
  c.save()
  c.beginPath();c.moveTo(524,508)
  c.quadraticCurveTo(Math.min(x-45,516)-slack,(508+y)/2+slack,x,y)
  for(const [color,w] of [['#fff6d5dc',9],['#265865',5]]){
    c.strokeStyle=color;c.lineWidth=w;c.stroke()
  }
  dot(x,y,10,10,'#275667');dot(x,y,5,5,'#ffedb2')
  c.restore()
}
export function pencil(env,u){
  const [x,y]=track(u)
  env.dot(x,y,79,12,'#6b371a3a')
  prop(env,'pencil',x,y-20,183,.63+u*.35+.07*Math.sin(u*18))
  string(env,x,y-20,21*arc(u))
}
export function tethered(env,x,y,width,pose,slack){
  let anchor
  const inv=env.c.getTransform().inverse()
  env.actor(x,y,width,{...pose,tether:(px,py)=>{
    anchor=inv.transformPoint({x:px,y:py})
  }})
  if(anchor)string(env,anchor.x,anchor.y,slack)
}
export function prints({dot},alpha=1){
  for(let i=0;i<2;i++)dot(701+i*38,1062+10*i,16,8,'rgba(39,101,107,'+.72*alpha+')',-.16)
}
export function orangeCloseup(env,p,hat=1){
  const {c,coverImage,art,leaf}=env
  c.save()
  c.translate(627,643);c.scale(1+.96*p,1+.96*p);c.translate(-627-278*p,-643-156*p)
  coverImage(art.orange)
  leaf(775,406+hat*647-172*arc(hat),-.7*hat,1.3)
  c.restore()
}
export function onLine(env,frame){
  const {e,t,still,beat,manual,arrivalAge}=frame
  const back=beat==='return'
  const u=manual??(back?1-smooth(e/1.53):smooth((e-.54)/1.58))
  const age=manual==null?e-(back?1.53:2.12):arrivalAge
  const home=back&&u===0?(still?1:smooth(age/.47)):0
  const [x,y]=track(u)
  const h=back?1-home:Math.max(u,clip(e/.63))
  if(back||u>.94)prints(env,back?1:smooth((u-.94)/.06))
  const tug=age<0||still?0:arc(age/.38)
  const pos=mix(x-15,288,home),feet=mix(y,626,home)-85*arc(home)
  const paint=()=>tethered(env,pos,feet,234+84*home,{
    right:true,hat:false,shadow:u>.94,air:u>.01&&u<.98,swim:home>.6,look:u<.5?1:-1,
    lean:.15*Math.sin(5*u)-.11*tug,wave:tug,mood:u===1?'wow':'curious'
  },28*arc(u)+8*Math.sin(t*4)*arc(u)+21*(1-tug))
  if(home>.4)aboveRim(env.c,'orange',paint)
  else paint()
  env.leaf(mix(back?330:618,817,h)+57*arc(h),367+h*685-138*arc(h)+home*55,-h*.65+arc(h)*.79,1.34)
  if(!back&&u===1)env.rings(still?.45:age,521,505,88,.64,.94)
}
export function wipeFeet(env,p){
  prop(env,'cloth',775-69*arc(p),1041-39*arc(p),148,.12+.31*arc(p))
}
