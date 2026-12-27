import {footsteps} from './film.js'
import {smooth,arc,mix,clip,S} from '../geometry.js'

function entrance(env,frame){
 const {actor,art,coverImage,c,seg,dot,rings}=env
 const {n,beat,e,t,answer}=frame
 if(n===11){
    const board=beat==='board',exiting=beat==='retreat',inside=['board','bow','hide'].includes(beat)
    const p=board||exiting?clip(e/1.07):1
    if(inside||exiting&&p<.8){
      const x=board?712-p*498:exiting?214+p*495:214
      const y=board?989-112*p:exiting?877+112*p:beat==='hide'?mix(742,990,(e-.33)/.26):742
      actor(x,y,229,{walk:board||exiting,stride:p*4*Math.PI,right:exiting,shadow:false,
        lift:board||exiting?190*arc(p):0,look:-1})
      // The sneaker rim is the occlusion edge, sampled in illustration coordinates.
      c.save();c.beginPath();c.moveTo(0,708);c.quadraticCurveTo(90,767,192,705)
      c.lineTo(311,722);c.lineTo(431,1046);c.lineTo(0,1100);c.clip();coverImage(art.door);c.restore()
    }else actor(709,989,277,{mood:beat==='reply'?'smile':'shy'})
    return
 }
 // Small brass lever. Its miniature copy can turn before the real door does.
 const brass=(x,y,p)=>{
   c.save();c.translate(x,y);c.rotate(.46*p)
   dot(0,0,39,41,'#5e422d');dot(0,-4,36,38,'#c08c47')
   seg(1,1,128,-9,'#80572e',33);seg(1,-3,128,-13,'#ecc277',27);seg(4,-10,124,-20,'#fff3b5',6)
   c.restore()
 }
 brass(888,345,0)
 const sparkle=14+10*Math.cos(t*3.5)
 seg(912-sparkle,327,912+sparkle,327,'#fffdd3',4);seg(912,327-sparkle,912,327+sparkle,'#fffdd3',4)
 if(n===13){
   const paper=['high','reply','turn','grip','close','length'].includes(beat)
   if(paper){
     const p=beat==='turn'&&answer===1?(frame.manual??0):0
     const w=238-(answer===0?46:172)*p
     c.save();c.translate(797,625);c.rotate(-.08)
     c.fillStyle='#fff2b2';c.fillRect(0,0,256,378)
     if(p>0){
       c.save();c.globalAlpha=.66*p;c.fillStyle='#fff3a1'
       c.beginPath();c.moveTo(2,3);c.lineTo(256-w,367);c.lineTo(-308,488);c.lineTo(-389,440);c.closePath();c.fill();c.restore()
     }
     c.fillStyle='#618c87';c.fillRect(256-w,8,w-8,362)
     c.strokeStyle='#e7d6ad';c.lineWidth=7;c.strokeRect(0,0,256,378)
     c.translate(281-w,198);c.scale(.56,.56);brass(0,0,p)
     if(beat==='turn'&&answer===0&&frame.manual===1){
       dot(39,-15,100,64,'#ffd76172');rings(frame.still?.5:frame.arrivalAge,38,0,150,.84,1)
     }
     c.restore()
   }
   actor(653,1011,299,{right:true,look:-1,lift:beat==='glint'?26*arc(e/1.44):0,
     wave:paper?.61:.29,turn:.12})
 }else{
   const cross=beat==='cross',past=['reply','knock','echo'].includes(beat)
   const p=cross?clip(e/1.07):past?1:0
   const turning=cross?arc((e-1.07)/.42):0
   // The same folded paper door stays in view as Moro walks around it.
   function paperDoor(){
     c.save();c.translate(672,667);c.rotate(-.08)
     c.fillStyle='#fff0b5';c.fillRect(0,0,242,333)
     c.fillStyle='#618c87';c.fillRect(12,12,218,309)
     c.scale(.48,.48);brass(67,348,0);c.restore()
   }
   if(p<.54)paperDoor()
   actor(511+p*301,1043-p*334,317-98*p,{right:!past&&(!cross||e<1.28),walk:cross&&p<1,
     stride:p*4*Math.PI,lift:turning*19,lean:turning*.14,wave:beat==='knock'?arc(e/.3):0})
   if(p>=.54)paperDoor()
   if(beat==='knock'){
     rings(frame.still?.74:e-.15,797,625,103,.78,.79)
     if(frame.manual===1)rings(frame.still?.63:frame.arrivalAge,797,625,174,.9,1)
   }
 }
}
function park(env,frame){
 const {actor,swoop,c,leaf}=env
 const {n,beat,e,t,still}=frame
 if(n===16){
   actor(641,856,311,{seat:true,t:t+arc(frame.gesture/1.4)*.36,shadow:false,mood:beat==='feet'?'curious':'smile',look:-1})
   leaf(1150-108*(t%13),340+Math.sin(t*1.7)*68+t%13*48,t*.7,.57)
   return
 }
 if(frame.answer===1&&['lower','leaf'].includes(beat)){
   env.coverImage(env.art.window)
   const progress=beat==='leaf'?1:smooth(e/1.47)
   const y=264+progress*518
   c.strokeStyle='#fff4cf';c.lineWidth=18;c.strokeRect(321,y-129,576,247)
   if(progress>.84){
     env.rings(still?.65:e-.95,614,815,231,.16,.89)
     leaf(623+41*Math.sin(.7*t),812+4*Math.cos(2*t),.23,1.29)
   }
   return
 }
 swoop((t+1)%8,1,still)
 const p=beat==='leaf'?1:beat==='lower'?smooth(e/1.5):0
 const f=beat==='frame'?smooth(e/.77):1
 const w=572,h=350,x=465-301*p,y=216+193*(1-f)+279*p
 if(p>.4)leaf(446,643,-.29,(p-.4)*3.5)
 c.fillStyle='rgba(12,33,32,'+(.12+.31*f)+')';c.beginPath();c.rect(0,0,S,S);c.rect(x,y,w,h);c.fill('evenodd')
 c.strokeStyle='#fff4cf';c.lineWidth=18;c.strokeRect(x,y,w,h)
 actor(829,1096,262,{look:-1,wave:.7})
}
export function outside(env,frame){
 const {n,t,e,still,beat}=frame
 const {actor,pearl,swoop,ticket,dot}=env
 if(n>=15)return park(env,frame)
 if(n===11||n===13||n===14)return entrance(env,frame)
 if(n===9&&['replay','freeze','missed','alone','lens'].includes(beat)){
   const {c}=env
   const u=beat==='replay'?frame.manual:1
   c.save();c.translate(628,507);c.rotate(-.046)
   c.fillStyle='#fff3d1';c.fillRect(-317,-215,634,440)
   c.beginPath();c.rect(-296,-194,592,384);c.clip()
   c.scale(.62,.62);c.translate(-691,-865)
   footsteps(env,{hits:[.64,.64+frame.interval],silent:true},2.77-2.13*u,still)
   c.restore()
 }
 if(n===9&&beat==='empty'){
   if(frame.answer!==0){env.c.fillStyle='#fff6e1e8';env.c.fillRect(0,0,S,S)}
   return
 }
 if(n===10||n===12){
   swoop((t+1)%8,1,still)
   const erase=['erase','crumbs'].includes(beat)
   ticket(406,735,.81,-.18,n===10?'바다':'')
   ticket(722,773,.84,.14,n===10&&!erase?'바다':beat==='crumbs'&&frame.answer===0?'빵집':'')
   if(beat==='erase'){
     const u=frame.manual,x=-108+136*u,{c}=env
     c.save();c.translate(722,773);c.rotate(.14);c.scale(.84,.84)
     c.save();c.beginPath();c.rect(x,-60,191,120);c.clip()
     c.font='55px serif';c.fillStyle='#46647a';c.fillText('바다',-99,20);c.restore()
     c.translate(x,7*Math.sin(26*u));c.rotate(-.4)
     c.fillStyle='#c36d52';c.fillRect(-15,-46,44,83)
     c.fillStyle='#f7bb8a';c.fillRect(-19,-50,44,81)
     c.fillStyle='#607da6';c.fillRect(-19,-50,44,32);c.restore()
   }
   if(erase)for(let i=0;i<(beat==='erase'?12*frame.manual:12);i++)dot(689+i*13,814+Math.sin(i*2)*21+31*smooth(e),5,3,'#426d8d')
 }
 if(beat==='lens')pearl(741,888,46)
 actor(571,1099,318,{right:beat!=='away',wave:beat==='erase'?.46+.31*Math.sin(t*7):0})
}
