import {mapTouch} from './geometry.js'

export function bindStage(picture,game,first){
 let pointer=null,last=0,drag=null
 const point=ev=>{
   const canvas=picture.querySelector('canvas')
   const [x,y]=getComputedStyle(canvas).objectPosition.split(' ').map(s=>parseFloat(s)/100)
   return mapTouch(ev.clientX,ev.clientY,canvas.getBoundingClientRect(),y,x)
 }
 function move(ev){
   if(ev.pointerId!==pointer)return
   if(!drag||drag!==game.gesture())return
   game.scrub(...point(ev))
 }
 picture.onpointerdown=ev=>{
   if(!ev.isPrimary||!game.grab(...point(ev)))return
   drag=game.gesture()
   pointer=ev.pointerId;picture.setPointerCapture(pointer);move(ev)
 }
 picture.onpointermove=move
 picture.onpointercancel=picture.onlostpointercapture=picture.onpointerup=ev=>{
   if(ev.pointerId!==pointer)return
   pointer=null;drag=null;last=performance.now()
 }
 picture.onclick=ev=>{
   if(game.opening()&&!game.isFilm())return first()
   if(ev.detail&&last&&performance.now()-last<220)return
   if(game.gesture()){if(!ev.detail)game.playGesture();return}
   if(game.isFilm()){game.toggleFilm();return}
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
