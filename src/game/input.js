import {mapTouch,nearest} from './geometry.js'

export function bindStage(picture,game,first){
 let pointer=null,last=0
 const point=ev=>{
   const canvas=picture.querySelector('canvas')
   const [x,y]=getComputedStyle(canvas).objectPosition.split(' ').map(s=>parseFloat(s)/100)
   return mapTouch(ev.clientX,ev.clientY,canvas.getBoundingClientRect(),y,x)
 }
 function move(ev){
   if(ev.pointerId!==pointer)return
   const {position}=nearest(...point(ev))
   game.scrub(position)
 }
 picture.onpointerdown=ev=>{
   if(!ev.isPrimary||!game.canScrub()||nearest(...point(ev)).distance>135)return
   pointer=ev.pointerId;picture.setPointerCapture(pointer);move(ev)
 }
 picture.onpointermove=move
 picture.onpointercancel=picture.onlostpointercapture=picture.onpointerup=ev=>{
   if(ev.pointerId!==pointer)return
   pointer=null;last=performance.now()
 }
 picture.onclick=ev=>{
   if(game.opening())return first()
   if(last&&performance.now()-last<220)return
   game.touch(...(ev.detail?point(ev):[]))
 }
 // A second tap can land on a newly revealed choice. Never debounce the rhythm pad.
 let prev=null
 document.addEventListener('click',ev=>{
   if(ev.pointerType!=='touch'||!ev.detail||!ev.target.closest('#page button')||ev.target.closest('.thread'))return
   const now=performance.now()
   if(prev&&now-prev.at<155&&Math.hypot(ev.clientX-prev.x,ev.clientY-prev.y)<22){
     ev.preventDefault();ev.stopImmediatePropagation();return
   }
   prev={x:ev.clientX,y:ev.clientY,at:now}
 },true)
}
