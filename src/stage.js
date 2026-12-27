import {paintWater,onWater} from './game/water.js'
import {painter} from './game/paint.js'
import {makeMoro} from './game/moro.js'
import {timeline} from './game/clock.js'
import {score,background} from './game/director.js'
import {S,arc,clip} from './game/geometry.js'
import {windowScene} from './game/scenes/rain.js'
import {bowl,peek} from './game/scenes/bowl.js'
import {outside} from './game/scenes/outside.js'
import {project} from './game/scenes/film.js'

export function theatre(canvas,art,sound){
 const c=canvas.getContext('2d',{alpha:false})
 const brush=painter(c),moro=makeMoro(c),clock=timeline(kind=>sound.cue(kind))
 let lastFrame=0,raf=0,showing=false,film=null,scene,manual=null,touch=null,hit=null
 let time=0,elapsed=0,paused=false,away=false,link=null,current,remaining=0

 function ticket(x,y,size,angle,msg=''){
   c.save();c.translate(x,y);c.scale(size,size);c.rotate(angle)
   c.fillStyle='#ffedc1';c.fillRect(-142,-75,284,150)
   c.strokeStyle='#b66c42';c.lineWidth=4;c.strokeRect(-132,-66,264,132)
   c.setLineDash([10,7]);brush.seg(71,-63,71,63,'#ad6b45',3)
   c.fillStyle='#46647a';c.font='55px serif';c.fillText(msg,-99,20);c.restore()
 }
 function actor(x,feet,width,pose={}){
   const {t,e,voice,beat,still}=current
   const dt=touch?time-touch.at:99
   const nod=touch?.onFish&&!still?arc(dt/.64):0
   const speak=!still&&voice&&e<1.87?Math.abs(Math.sin(10*e)*Math.cos(e*4)):0
   hit={x,y:feet-width*.47-(pose.lift||0),r:width*.56}
   moro.draw(x,feet,width,{t,mood:beat==='reply'?'smile':'shy',speak,...pose,nod,
     wave:nod||pose.wave||0,look:touch&&dt<.98?clip((touch.y-hit.y)/140,-1,1):pose.look})
 }
 const env={...brush,c,art,actor,ticket,leaf:moro.leaf,peek:e=>peek(env,e),slider:u=>{
   if(link&&link.isConnected)link.value=Math.round(u*100)
 }}
 function draw(){
   const {n,beat,still}=scene
   const t=still?0:time,e=still?9:elapsed
   current={...scene,t,e,manual,gesture:touch&&!still?time-touch.at:99}
   c.setTransform(canvas.width/S,0,0,canvas.height/S,0,0);c.lineJoin='round';c.lineCap='round'
   c.fillStyle='#d6dfcc';c.fillRect(0,0,S,S);hit=null
   if(film){project(env,film,elapsed,still);return}
   brush.coverImage(art[background(n)])
   paintWater(env,current,touch?.wet?{...touch,age:time-touch.at}:null)
   if(n===1)windowScene(env,current)
   else if(n<=8||n>=17)bowl(env,current)
   else outside(env,current)
   brush.light(t,still)
   if(touch&&!still){
     const {x,y,at,wet}=touch,age=time-at
     if(!wet&&age<.56){
       const a=age/.56
       for(let i=0;i<5;i++){
         const r=23+a*57
         brush.dot(x+r*Math.cos(i*1.257),y+r*Math.sin(i*1.257),7*(1-a),11*(1-a),'#ffefaf',i)
       }
     }
     if(age>3.55)touch=null
   }
 }
 function tick(ms){
   raf=0
   if(!showing||paused)return
   const active=film||elapsed<3.7||(touch&&time-touch.at<1.25)
   if(ms-lastFrame>=(active?15:31)){
     lastFrame=ms
     const frame=clock.frame(ms);time=frame.time;elapsed=frame.age
     if(film&&elapsed>=(film.short?3:5+film.seconds)){
       const done=film.onEnd;film=null;done();return
     }
     if(!scene.still||film)draw()
   }
   if(!scene.still||film||elapsed<remaining)raf=requestAnimationFrame(tick)
 }
 function sync(){
   cancelAnimationFrame(raf);raf=0
   paused=away||document.hidden||!!document.querySelector('dialog[open]')||!showing
   clock.pause(paused)
   if(!paused){lastFrame=performance.now();raf=requestAnimationFrame(tick)}
 }
 function start(cues){
   sound.clear()
   clock.enter(cues);remaining=cues.at(-1)?.[0]||0
   elapsed=0;touch=null;manual=null;draw();sync()
 }
 function effect(beat){
   if(!showing||film)return
   scene.beat=beat;start(score(scene.n,beat,scene))
 }
 document.addEventListener('visibilitychange',sync)
 window.addEventListener('pageshow',sync)
 window.addEventListener('moro-pause',()=>{away=true;sync()})
 window.addEventListener('moro-resume',()=>{away=false;sync()})
 const watch=new MutationObserver(sync)
 for(const d of document.querySelectorAll('dialog'))watch.observe(d,{attributes:true,attributeFilter:['open']})
 return {
   show(n,page,answer,prefs,taps,interval){
     const id=[n,page.beat,page.text,answer,taps,interval].join('|')
     const same=scene?.id===id
     scene={n,id,cup:page.cup,beat:page.beat,voice:page.voice,answer,still:prefs.still,taps,interval,
       hits:taps===2?[.18,.18+interval]:[.18]}
     link=null;showing=true;film=null
     sound.room(background(n)==='park')
     canvas.dataset.beat=scene.beat
     canvas.parentElement.classList.toggle('drag',scene.beat==='roll')
     if(same){draw();sync()}
     else effect(page.beat)
   },
   bindSlider(node){link=node;draw()},
   hide(){showing=false;film=null;sound.clear();sync()},
   opening:()=>!film&&scene.n===1&&scene.beat==='wait',
   canScrub:()=>!film&&scene.beat==='roll',
   scrub(u){
     if(film||scene.beat!=='roll')return
     if(manual===null){clock.enter([]);sound.clear();sound.cue('paper')}
     manual=clip(u);draw()
   },
   effect,
   touch(x=hit?.x??650,y=hit?.y??677){
     if(film||paused)return
     if((scene.beat==='turn'&&x>724&&x<1100&&y>540&&y<1080)||
      (scene.beat==='walk'&&x>787&&y>570)||
      (scene.n===18&&scene.beat==='answer'&&Math.hypot(x-391,y-783)<172)){
      effect(scene.beat);return
   }
     const onFish=hit&&Math.hypot(x-hit.x,y-hit.y)<=hit.r
     const wet=!onFish&&onWater(background(scene.n),x,y)
     touch={x,y,at:time,onFish,wet}
     sound.cue(wet?'water':onFish?'step':'paper')
     if(scene.still)draw()
   },
   movie(config){film=config;showing=true;start(score(0,'film',config).filter(([s])=>!config.short||s<3))},
   cancel(){film=null;scene.id=null;sound.clear();sync()}
 }
}
