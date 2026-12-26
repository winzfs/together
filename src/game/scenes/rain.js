import {aboveRim} from '../water.js'
import {clip,smooth} from '../geometry.js'
export function windowScene(env,frame){
 const {c,dot,seg,pearl,rings,actor}=env
 const {t,beat,still,e}=frame
 const live=beat!=='wait',age=!live?-10:beat==='rain'?e:8

 const wet=age-.575
 if(beat==='rain'&&!still&&wet>0&&wet<1.18){
   c.save()
   c.globalAlpha=smooth((wet-.065)/.2)*(1-smooth((wet-.76)/.42))*.92
   fish(wet,c,dot,seg)
   c.restore()
 }
 if(!live||(age<.31&&!still)){
  let pull=live?smooth(age/.31):0,r=21-2.3*pull+1.1*Math.sin(t*2.85),s=1.065+.13*pull
  let h=29+2*Math.sin(t*2.85)+13*pull
  pearl(621,604+h,r,s,h/(r*s))
 }else if(wet<0&&!still){
  let p=clip((age-.31)/.265),y=646+154*p*p
  pearl(621+1.8*p,y,15.85,1+.19*Math.cos(p*11)*Math.exp(-p*1.5),0)
 }
 if(wet>=0&&wet<.71&&!still){
  let p=wet/.31
  if(p<1){const h=66*4*p*(1-p)
   c.fillStyle='#a3d2c2';c.beginPath();c.moveTo(593,817);c.bezierCurveTo(617,815,609,817-h,622,817-h);c.bezierCurveTo(633,817-h,630,814,650,817);c.fill()
   seg(619,817-h+5,616,816-h*.55,'#f7f6d3',4)
  }
  for(let i=0;i<5;i++){
   let p=(wet-.026*i)/(.26+.046*i)
   if(p>0&&p<1){
    const dx=[-29,53,-57,13,-3][i],dy=[49,34,69,48,98][i]
    pearl(622+p*dx,814-4*p*(1-p)*dy,3.5+i*.87,.98+Math.abs(.5-p)*.35)
   }
  }
 }

 const shy=beat==='hide'?smooth(e/.36):beat==='knock'?1-smooth(e/.55):0
 const reveal=beat==='rain'?1-smooth(age/.41)+smooth((age-1.38)/.7):1
 const x=768+11*Math.sin(.83*t),y=906+180*(1-reveal)+8*Math.sin(2*t)+31*shy
 aboveRim(c,'window',()=>actor(x,y,315,{swim:true,shadow:false,mood:beat==='rain'?'wow':beat==='reply'?'smile':'shy',
   hatTilt:shy*1.92,wave:beat==='wipe'?.57+.4*Math.sin(t*8):0}))
 if(age>1)rings(age-1.05,639,980,128,.48,.94)
 if(beat==='pair'||beat==='knock')rings((t%4)+.05,639,980,112,.45,.67)
}
function fish(t,c,dot,seg){
 let phase=1.635+.48*t+.07*Math.sin(t*1.4)
 let x=608+264*Math.cos(phase),y=816+26*Math.sin(phase)

 let dx=-118*Math.sin(phase),dy=21*Math.cos(phase)

 let sc=.92-.19*Math.cos(phase*2),theta=Math.atan2(dy,dx)+.04*Math.sin(t*4.3)
 let w=Math.sin(t*5.3),u=Math.sin(t*5.3-1.3),v=Math.cos(t*5.3+.5)
 c.save();c.translate(x,y);c.rotate(theta);c.scale(sc*(.51+.49*Math.abs(Math.sin(phase))),sc*(.80+.20*Math.abs(Math.sin(phase))))
 function body(col){
  c.fillStyle=col;c.beginPath()
  c.moveTo(44,0);c.bezierCurveTo(35,-18,10,-20,-8,-14)
  c.bezierCurveTo(-21,-11,-30,-6+w*4,-39,-5+w*6)
  c.quadraticCurveTo(-48,-11+u*7,-66,-14+u*12);c.quadraticCurveTo(-62,-4+u*11,-58,u*10)
  c.lineTo(-64,15+u*12);c.quadraticCurveTo(-48,12+u*8,-39,4+w*6)
  c.bezierCurveTo(-18,7+w*3,17,32,44,0);c.fill()
 }
 c.save();c.translate(-4,6);body('#235f644c');c.restore()
 dot(1,-13,13,6,'#225276a3',.84+v*.23);dot(4,12,11,5,'#225276a3',-.74-v*.25)
 body('#214f75')
 dot(29,-3,2.7,2.7,'#fff5c5');dot(30,-3,1.4,1.6,'#2d4258')
 c.strokeStyle='#87b8bd';c.lineWidth=1.5;c.beginPath();c.moveTo(22,-10);c.quadraticCurveTo(15,0,21,9);c.stroke()
 seg(-22,-5+w*3,2,-11,'#81b1bca6',1.8);seg(-56,u*9,-42,w*5,'#8cb1b8',1.25)
 for(let j=0;j<13;j++)dot(-17+j*2.39,6*Math.sin(j*7.4),.85,1,'#b1cbb572')
 c.restore()
}
