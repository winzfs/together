import {S,smooth} from '../geometry.js'
export function project(env,film,age,still){
   const {c,actor,coverImage,art}=env
   const {photo,view}=film
   const cut=age<3?0:age<5?1:2
   c.save()
   const scale=still||cut===2?1:1+age*.014
   c.translate(S/2,S/2);c.scale(scale,scale);c.translate(-S/2,-S/2)
   if(cut===0){
     coverImage(art.orange)
     env.peek(still?3:age)
   }else if(cut===1){
     coverImage(art.table)
     const first=smooth((age-3)/.35),second=film.taps===2?smooth((age-3.35)/film.interval):0
     const steps=still?1:first+second
     actor(415+steps*167,990,348,{right:true,walk:true,stride:steps*Math.PI,mood:'smile'})
   }else if(photo){
     c.fillStyle='#162f2a';c.fillRect(0,0,S,S)
     coverImage(photo,152,152,S-304)
   }
   else if(view==='blank'){c.fillStyle='#f8f2dd';c.fillRect(0,0,S,S)}
   else coverImage(art[view])
   c.restore()
   c.fillStyle='#162f2a';c.fillRect(0,0,S,152);c.fillRect(0,S-152,S,152)
   c.fillStyle='#fff9eb';c.font='36px "Noto Serif CJK KR",serif';c.textAlign='center'
   c.fillText(['귤 하나 너비','두 발이 닿던 소리','내가 보던 자리'][cut],S/2,S-64)
 }
