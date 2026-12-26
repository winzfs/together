import {S,tau,smooth} from './geometry.js'
export function painter(c){
 function coverImage(img,x=0,y=0,size=S){
   const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height
   if(!w||!h)return
   const d=Math.min(w,h)
   c.drawImage(img,(w-d)/2,(h-d)/2,d,d,x,y,size,size)
 }
function dot(x,y,w,h,color,r=0){c.beginPath();c.ellipse(x,y,w,h,r,0,0,tau);c.fillStyle=color;c.fill()}
function seg(x1,y1,x2,y2,color,w){c.beginPath();c.strokeStyle=color;c.lineWidth=w;c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}
function pearl(x,y,r,s=1,pin=0){
 c.save();c.translate(x,y);c.scale(r,r*s);c.beginPath()
 if(pin>0){c.moveTo(0,-pin);c.bezierCurveTo(-.1,-pin+.67,-1,-.66,-1,0);c.bezierCurveTo(-1.02,1.34,1,1.38,1,0);c.bezierCurveTo(1,-.61,.08,-pin+.66,0,-pin)}
 else c.arc(0,0,1,0,tau)
 let g=c.createLinearGradient(-.23,-1.15,.36,1);g.addColorStop(0,'#d2e6cf');g.addColorStop(.4,'#a5cfc2');g.addColorStop(.68,'#559689');g.addColorStop(1,'#e8f5cd')
 c.closePath();c.fillStyle=g;c.fill();c.strokeStyle='#337565';c.lineWidth=.055;c.stroke()
 dot(-.40,-.33,.18,.32,'#fffde5',.47);dot(.2,.64,.34,.11,'#ffface',-.32);dot(.44,-.12,.075,.08,'#f8f5cf')
 c.restore()
}
function swoop(time,size=1,still=false){
 for(let j=0;j<2;j++){
  let x=1080-123*time-68*j,y=290+40*j+16*Math.sin(time*1.07+j)+14*time
  let r=(16+j*4)*size,wing=r*(.41+.56*Math.sin(11*time+j*1.5)+.12*Math.cos(21*time))
  c.save();c.globalAlpha=(still?.61:.68*smooth(time/.65)*(1-smooth((time-3.05)/.68)));c.strokeStyle='#344d50';c.lineWidth=3.9;c.lineCap='round'
  c.beginPath();c.moveTo(x-r,y-wing);c.quadraticCurveTo(x-r*.26,y-wing*1.14,x,y);c.quadraticCurveTo(x+r*.27,y-wing*.88,x+r,y-wing*.82);c.stroke();c.restore()
 }
}
function rings(t,x,y,sz,depth,amp){
 if(t<=0||t>3.55)return
 let r=sz*(1-Math.exp(-.77*t))*(.98+.085*t)
 c.save();c.globalAlpha=amp*Math.exp(-t*.57)*(1-smooth((t-2.35)/1.2))*smooth(t/.087)
 for(let j=0;j<4;j++){
   let q=r-j*(17+6*t);if(q<4)continue
   c.strokeStyle=j%2?'#fffee0':'#387778';c.lineWidth=(j%2?6:4)*(1-t*.12)
   c.beginPath();c.ellipse(x,y,q,q*depth,0,0,tau);c.stroke()
   if(j===1){c.beginPath();c.ellipse(x,y,q+7,q*depth+4,0,.37,2.08);c.lineWidth=2;c.stroke()}
 }
 c.restore()
}
 function light(t,still){
   if(still)return
   for(let i=1;i<26;i++){
     let x=70+((i*435+18*t)%1125),y=1087-((i*219+t*(9+i*.5))%950)
     c.globalAlpha=.6*(.5+.5*Math.sin(i*7.4+t*1.2));dot(x,y,2+i%3,1+i%4,'#fff9c1')
   }
   c.globalAlpha=1
 }
 return {coverImage,dot,seg,pearl,swoop,rings,light}
}
