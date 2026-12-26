// Scene coordinates are 1254 square units. Illustration and simulation share the same camera.
export function theatre(canvas, art, sound) {
 const c=canvas.getContext('2d',{alpha:false}),tau=Math.PI*2
 const clip=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
 const smooth=v=>(v=clip(v),v*v*(3-2*v))
 const mix=(a,b,t)=>a+(b-a)*smooth(t)
 let still=false, showing=true, n=1, page=0, answer, scrub=0, last=0, loop=0
 let start=0, rain=0, trick='', emotion=false, film=null,  painting='window'
 const S=1254
 const face=(v)=>art[v===-1?'moro':'moro-'+v]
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
function swoop(time,size=1){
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
function fish(t,a,b){
 let phase=1.635+.48*t+.07*Math.sin(t*1.4)
 let x=608+264*Math.cos(phase),y=816+26*Math.sin(phase)
 if(a==='near'){let f=smooth(b/2.6);x=x*(1-f)+(673+47*Math.sin(b*.63))*f;y=y*(1-f)+846*f}
 let dx=-118*Math.sin(phase),dy=21*Math.cos(phase)
 if(a==='near'){dx+=(100-dx)*smooth(b/2);dy*=(1-smooth(b/2))}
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
 function windowScene(t,age,live){
   const wet=age-.575,state='swim',b=t
 c.save();c.beginPath();c.ellipse(605,815,391,55.4,0,0,tau);c.clip()
 if(live&&(wet>0||still)){
  let ft=still?2.7:Math.max(0,wet)
  c.globalAlpha=still?0:smooth((wet-.065)/.2)*(1-smooth((wet-.76)/.42))*.92
  if(state==='rest')c.globalAlpha*=1-.76*(still?1:smooth(b/1.5))
  fish(ft,state,still?3.2:b)
  c.globalAlpha=1
  if(!still){
    rings(wet,622,817,382,.176,.91);rings(wet-.245,625,818,215,.154,.5)
    rings(wet-.49,580,818,109,.21,.34)
  }else{rings(.68,622,817,310,.181,.64)}
 }
 if(!still)for(let i=0;i<18;i++){
  let x=304+((i*73)%612)+7*Math.cos(i+t*1.9),y=849-((i*19.6)%77)+2*Math.sin(t*1.67+i*.52)
  c.globalAlpha=.08+.50*Math.pow(.5+.5*Math.cos(i+1.73*t),3);seg(x,y,x+4+i%6*2,y-.85,'#fffad4',2.4)
 }
 c.restore()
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
   const reveal=live?(1-smooth(age/.41)+smooth((age-1.38)/.7)):1
   if(reveal>0){
     c.save();c.beginPath();c.moveTo(230,292);c.lineTo(1010,292);c.lineTo(1010,810);c.quadraticCurveTo(640,922,230,823);c.clip()
     actor(768+16*Math.sin(t*.7),1087-174*reveal+10*Math.sin(2*t),289,live&&age>1?2:0,false,0,false)
     c.restore()
     dot(765,850,96,3,'#f2ffdeac')
   }
   if(age>1)rings(age-1.05,639,980,128,.48,.94)
 }
 function actor(x,feet,w,k,flip=false,rot=0,shadow=true,lift=0){
   const img=face(k)
   if(!img?.naturalWidth)return
   c.save()
   if(shadow){
     const d=w*.44*(1-.35*clip(lift/w))
     const g=c.createRadialGradient(x,feet*6,0,x,feet*6,d)
     g.addColorStop(0,'#35171465');g.addColorStop(1,'#35171400')
     c.save();c.scale(1,1/6);dot(x,feet*6,d,d,g);c.restore()
   }
   c.translate(x,feet-lift);c.rotate(rot);c.scale(flip?-1:1,1)
   c.drawImage(img,-w/2,-w*img.naturalHeight/img.naturalWidth,w,w*img.naturalHeight/img.naturalWidth)
   c.restore()
 }
 function pencil(age){
   // Peel curls down from the lip of the bowl. The tether is slack on the way back.
   const x=669,y=543,progress=age<1?age*age:1-smooth((age-1.45)/1.3)
   const u=trick==='scrub'?scrub:clip(progress),xx=x+u*210,yy=y+u*487-35*Math.sin(Math.PI*u)
   for(let [color,width] of [['#ab511dda',34],['#f6a327',27],['#ffd990',8]]){
     c.beginPath();c.strokeStyle=color;c.lineWidth=width;c.moveTo(x-54,y-9)
     c.bezierCurveTo(x+49,y-44,x+63,990,x+220,y+487);c.stroke()
   }
   c.beginPath();c.strokeStyle='#416b64';c.lineWidth=4;c.moveTo(560,510)
   c.quadraticCurveTo(570+u*120,497+45*u,xx,yy-28);c.stroke()
   c.save();c.translate(xx,yy-23);c.rotate(-.23+u*1.7)
   seg(-68,0,52,0,'#9c5a25',27);seg(-66,-2,55,-2,'#fbc455',20);seg(-61,0,-48,0,'#e78e83',25)
   c.fillStyle='#f9dfae';c.beginPath();c.moveTo(55,-12);c.lineTo(92,0);c.lineTo(55,12);c.fill()
   seg(82,0,92,0,'#303b42',6);c.restore()
 }
 function trail(age){
   const u=clip(age/2.8),x=mix(651,1095,u)
   for(let i=0;i<6;i++){
     const p=(age-.22*i)
     if(p>0&&p<4){c.save();c.globalAlpha=.7*(1-smooth((p-1)/3));dot(665+i*65,1054-i*6+(i%2)*17,18,8,'#4f918c',-.17);c.restore()}
   }
   return x
 }
 function light(t){
   if(still)return
   for(let i=1;i<26;i++){
     let x=70+((i*435+18*t)%1125),y=1087-((i*219+t*(9+i*.5))%950)
     c.globalAlpha=.6*(.5+.5*Math.sin(i*7.4+t*1.2));dot(x,y,2+i%3,1+i%4,'#fff9c1')
   }
   c.globalAlpha=1
 }
 function orange(t,e){
   const tilt=.027*Math.sin(t*1.83)
   if(n<=5||n===6&&page<3){
     const move=trick==='nod'?Math.sin(clip(e/.64)*Math.PI)*26:0
     c.save();c.beginPath();c.rect(0,0,680,547);c.clip()
     actor(410,625+12*Math.sin(2*t)+move,313,emotion?1:n===2?2:0,true,tilt,false)
     c.restore()
     dot(391,543,164,3,'#f4f8d6bd')
     rings((t%4)+.01,398,529,206,.085,.54)
     if(n===5)pencil(trick==='roll'?e:0)
     if(n===3)rings((t%5),391,783,147,.46,.71)
   }else if(n===6||n===7){
     if(n===6&&page>=(answer===-1?4:5)){actor(449,549,242,0,true,tilt,false);trail(.57);return}
     if(n===7&&page<2){actor(454,542,265,2,true,tilt,false);return}
     const hop=trick==='hop'?clip(e/.96):1
     const x=mix(510,659,hop),y=542+hop*531,lift=4*hop*(1-hop)*214
     if(n===7&&page>=(answer===-1?4:5)&&page<(answer===-1?6:7)){
       // First cross behind the tangerine; composite the real foreground back in front.
       const q=trick==='walk'?e:4,p=clip(q/2.8),a=trail(q)
       if(q<=2.46)actor(a,1011,261,p===1?1:Math.floor(p*12)%2+3,p<.98,tilt,true,Math.abs(Math.sin(p*12*Math.PI))*16)
       c.save();c.beginPath();c.ellipse(969,867,164,139,-.06,0,tau);c.clip();coverImage(art.orange);c.restore()
       if(q>2.46)actor(1013,765,194,2,false,tilt,false,Math.sin(clip((q-2.46)/1.25)*Math.PI)*104)
       return
     }
     actor(x,y,268,hop<1?5:n===6?0:2,true,tilt+Math.sin(hop*Math.PI)*.15,true,lift)
   }else actor(596,1091,285,emotion?1:-1,true,tilt,true,trick==='tap'?24*Math.abs(Math.sin(Math.min(1,e/.43)*Math.PI)):0)
 }
 function render(t){
   const e=still?8:t-start,T=still?0:t
   c.setTransform(canvas.width/S,0,0,canvas.height/S,0,0);c.lineJoin='round';c.lineCap='round'
   c.fillStyle='#d6dfcc';c.fillRect(0,0,S,S)
   if(film){project(t-film.at);return}
   coverImage(art[painting])
   if(n===1)windowScene(T,page===0?-10:(rain&& !still?t-rain:7),page>0)
   else if(n<=8)orange(T,e)
   else if(n===18){
     // A fine echo traces the painted tail for the reply on the porcelain.
     if(page>=4){
       const q=still?.45:clip(e/.58), a=Math.sin(q*Math.PI)
       c.save();c.translate(493,662);c.rotate(-a*.42)
       c.fillStyle='#263f75';c.globalAlpha=a*.93
       c.beginPath();c.moveTo(-3,0);c.lineTo(40,-38);c.lineTo(30,-6);c.lineTo(40,24);c.fill();c.restore()
     }
     if(page>=3){
       rings((e+.12)%4,428,653,112,.55,.88)
       if(page>=5&&e>.16)rings((e-.16)%4,448,653,141,.56,.6)
     }
   } else {
     const onDoor=painting==='door',onBench=painting==='park',worried=onDoor&&n<14
     const stride=trick==='walk'?clip(e/1.6):1
     let x=onDoor?mix(844,608,stride):onBench?654:593
     if(n===11&&page>3)x=477
     const bass=trick==='tap'?Math.sin(clip(e/.48)*Math.PI)*53:0
     const pose=stride<1?(Math.floor(e*5)%2+3):emotion?1:worried?0:onBench?1:2
     actor(x,onDoor?1013:1047,onBench?254:331,pose,!onDoor,Math.sin(T*2)*.024,true,bass+Math.abs(Math.sin(stride*8*Math.PI))*14)
     if(onDoor){
       const power=n===13&&answer===1?.23:.06
       c.fillStyle='rgba(255,230,159,'+(power+.04*Math.sin(T*1.4))+')'
       c.beginPath();c.moveTo(642,726);c.lineTo(726,726);c.lineTo(1158,S);c.lineTo(819,S);c.fill()
     }
     if(n===10)swoop((T+1)%8)
     if(n===15&&trick==='frame'){
        const a=still?1:smooth(e/.58)
        const w=620,h=423,x=422,y=298-220*a
        c.fillStyle='#1a352c99';c.beginPath();c.rect(0,0,S,S);c.rect(x,y,w,h);c.fill('evenodd')
        c.strokeStyle='#fff5d8';c.lineWidth=14;c.strokeRect(x,y,w,h)
     }
   }
   light(T)
 }
 function project(age){
   const {seconds,photo,view,onEnd}=film
   const cut=age<3?0:age<5?1:2
   if(age>=(film.short?3:5+seconds)){film=null;onEnd();return}
   c.save()
   const scale=still||cut===2?1:1+age*.014
   c.translate(S/2,S/2);c.scale(scale,scale);c.translate(-S/2,-S/2)
   if(cut===0){
     coverImage(art.orange)
     actor(637,1072,275,1,true,0,true,still?0:Math.abs(Math.sin(age*Math.PI))*25)
   }else if(cut===1){
     coverImage(art.table)
     actor(still?520:405+(age-3)*168,973,343,still?-1:3+Math.floor(age*4)%2,true,0,true,still?0:Math.abs(Math.sin(age*4*Math.PI))*14)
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
 function tick(ms){
   loop=0
   if(!showing||document.hidden)return
   if(ms-last>28){last=ms;render(ms/1000);if(loop)return}
   if(!still||film)loop=requestAnimationFrame(tick)
 }
 function update(){cancelAnimationFrame(loop);loop=0;last=-50;if(showing)tick(performance.now())}
 function effect(kind){
   start=performance.now()/1000;trick=kind
   if(kind==='rain'){rain=start;sound.cue('water',still?0:.575);sound.cue('ceramic',still?.26:1.1)}
   if(kind==='hop'){sound.cue('hop');sound.cue('step',still?.05:.94)}
   if(kind==='walk')for(let j=0;j<4;j++)sound.cue('step',j*.32)
   if(kind==='tap')sound.cue('step')
   if(kind==='roll'){sound.cue('paper');sound.cue('step',still?.1:1)}
   if(kind==='frame')sound.cue('paper')
   if(kind==='answer')sound.cue('ceramic')
   update()
 }
 document.addEventListener('visibilitychange',update)
 return {
   show(chapter,i,decision,reduce,feeling){
     const changed=n!==chapter || page!==i
     n=chapter;page=i;answer=decision;emotion=feeling;still=reduce
     painting=n===1?'window':n<=8?'orange':n===18?'night':n>=11&&n<=14?'door':n===15||n===16?'park':'table'
     sound.room(painting==='park')
     if(changed){trick='';start=performance.now()/1000}
     if(page===0)rain=0
     if(n===1&&page===1&&changed)effect('rain')
     if(n===5&&page===0&&changed)effect('roll')
     if((n===6&&page===3||n===7&&page===2)&&changed)effect('hop')
     if((n===7&&page===(answer===-1?4:5)||n===11&&page===0||n===14&&page===1)&&changed)effect('walk')
     if(n===18&&[1,5].includes(page)&&changed)effect('answer')
     showing=true;update()
   },
   hide(){showing=false;film=null;update()},
   effect,update,
   scrub(v){trick='scrub';scrub=v;update()},
   movie(config){
     film={...config,at:performance.now()/1000}
     sound.cue('water',.24)
     if(!config.short){
     sound.cue('step',3.35)
     if(config.taps===2)sound.cue('step',3.35+config.interval)
     sound.cue('ceramic',4.67)}
     update()
   },
   cancel(){film=null;update()}
 }
}
