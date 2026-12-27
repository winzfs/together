export const S=1254, tau=Math.PI*2
export const clip=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
export const smooth=v=>(v=clip(v),v*v*(3-2*v))
export const mix=(a,b,t)=>a+(b-a)*smooth(t)
export const arc=p=>4*clip(p)*(1-clip(p))
export function track(u){
 const v=1-u
 return [603*v**3+3*736*v*v*u+3*568*v*u*u+704*u**3,
         538*v**3+3*549*v*v*u+3*996*v*u*u+1062*u**3]
}
export function nearest(x,y){
 let best=Infinity,position=0
 for(let k=0;k<=100;k++){
   const [px,py]=track(k/100),d=(px-x)**2+(py-y)**2
   if(d<best){best=d;position=k/100}
 }
 return {position,distance:Math.sqrt(best)}
}
export function mapTouch(x,y,{left,top,width,height},anchor=.65,horizontal=.5){
 const side=Math.max(width,height)
 return [(x-left+(side-width)*horizontal)*S/side,(y-top+(side-height)*anchor)*S/side]
}
