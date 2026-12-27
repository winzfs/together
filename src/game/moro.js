import {drawFin} from './fin.js'
import {clip,tau} from './geometry.js'

// Local rig in 280 drawing units. Each moving part has a different pivot.
export function makeMoro(c){
  const tile=document.createElement('canvas')
  tile.width=tile.height=160
  const g=tile.getContext('2d'),grain=g.createImageData(160,160)
  let seed=91
  for(let i=0;i<grain.data.length;i+=4){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0
    const v=seed&256?255:18
    grain.data.set([v,v,v,(seed>>>25)*.67],i)
  }
  g.putImageData(grain,0,0)
  const paper=c.createPattern(tile,'repeat'),paths=new Map()
  function path(s){
    if(!paths.has(s))paths.set(s,new Path2D(s))
    return paths.get(s)
  }
  function ink(d,color,w=2){
    c.strokeStyle=color;c.lineWidth=w;c.stroke(path(d))
  }
  function paint(d,a,b,angle=0){
    const p=path(d)
    if(b){
      const f=c.createLinearGradient(-70,-80+angle,28,72+angle)
      f.addColorStop(0,a);f.addColorStop(1,b);c.fillStyle=f
    }else c.fillStyle=a
    c.fill(p);c.fillStyle=paper;c.fill(p)
  }
  function oval(x,y,w,h,color){
    c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=color;c.fill()
  }
  function part(x,y,turn,fn){
    c.save();c.translate(x,y);c.rotate(turn);fn();c.restore()
  }
  function leaf(x,y,turn=0,scale=1){
    part(x,y,turn,()=>{
      c.scale(scale,scale)
      ink('M31 4Q55 3 64 -23','#708211',8)
      paint('M54 1C32 -23 -1 -25 -44 -4Q-64 5 -76 -1C-51 35 25 42 49 1Q60 5 62 14Z','#a5b42b','#4e711d')
      ink('M49 -2Q-5 15 -66 3M22 8L0 23M7 9L-9 -7M-18 9L-38 18M27 4L16 -6','#d1d568',2.3)
      ink('M-63 1C-21 -6 5 -32 48 -6','#bac548',2)
    })
  }
  function draw(x,feet,width,pose={}){
    const {t=0,right=false,turn=0,lift=0,stride=0,walk=false,seat=false,swim=false,
      mood='shy',speak=0,nod=0,look=0,hat=true,hatTilt=0,wave=0,shadow=true,
      bag=true,air=false,lean=0}=pose
    const breath=Math.sin(2.56*t),flutter=Math.sin(t*(swim?5.2:3.2))
    const foot=walk?Math.cos(stride):0,up=walk?Math.abs(Math.sin(stride)):0
    const bounce=up*8+breath*2.1-6*nod
    const swing=seat?Math.sin(3.6*t):0
    const blink=Math.min(1,Math.abs((t+.82)%3.86-1.88)*13,Math.abs((t+.09)%7.72-2.89)*14)
    c.save();c.translate(x,feet);c.scale((right?-1:1)*width/280,width/280)
    if(shadow){
      c.save();c.scale(1,.15)
      const r=119-clip(lift/width)*55,h=c.createRadialGradient(-32,0,0,-32,0,r)
      h.addColorStop(0,'#48281270');h.addColorStop(1,'#47250900')
      oval(-32,0,r,r,h);c.restore()
    }
    c.translate(0,-lift*280/width)
    for(const side of [-1,1]){
      const a=side*(seat?swing*.69:air?.76:foot*.52)
      part(-38-18*side,-35-(side*Math.sin(stride)>0?up*12:-4.7*foot*foot),a,()=>{
        const h=seat?13:0
        c.translate(0,h)
        ink('M0 -20L0 21',side===1?'#f18b23':'#ca5c15',13)
        paint('M6 15C8 32 5 36 -5 35Q-32 36 -23 25Q-20 20 -6 20Z',side===1?'#f28c15':'#d26914')
      })
    }
    part(-38,-115-bounce,turn+lean+.026*breath+.041*foot-.13*nod,()=>{
      // The tail pivots at the caudal peduncle, the bag lags behind the step.
      part(87,3,.099*flutter+.06*Math.sin(t*5.7)-.1*foot+.19*wave,()=>{
        paint('M-11 3C17 -56 65 -84 83 -53Q102 -23 49 1C92 14 108 75 55 66Q20 63 -11 3Z','#295acf','#0b3198')
        ink('M9 -4Q40 -38 68 -44M11 11Q49 22 68 48M23 3Q55 -4 69 -17','#7ea2ec',3.8)
      })
      const body='M-103 8C-103 -48 -59 -94 4 -93C62 -95 105 -57 101 5C98 61 58 94 -3 92C-53 91 -102 67 -103 8Z'
      paint(body,'#2854c9','#0b2785')
      c.save();c.clip(path(body))
      paint('M-111 19Q-32 88 80 79Q-31 137 -111 56Z','#fffae7','#ffe3b2')
      ink('M-103 24Q-32 89 66 79','#fff0cba1',4.3)
      for(const [a,b] of [[-3,-40],[25,-55],[52,-39],[25,-19],[53,-3]]){
        part(a,b,0,()=>ink('M0 -12Q16 0 0 12','#7e9fe9',3.3))
      }
      if(bag)ink('M96 -50Q83 39 1 45L-12 23','#ffa41b',10)
      c.restore()
      if(bag)part(63,39,-.32+Math.sin(t*3.12)*.067-foot*.18+.23*nod,()=>{
        paint('M-33 -6Q-33 -22 -23 -22H24Q34 -22 34 -8V15Q32 30 17 30H-14Q-34 30 -33 10Z','#ffc220','#ed8811')
        paint('M-33 -15Q-31 -26 -20 -25H25Q35 -25 34 -15Q34 8 7 10Q-31 13 -33 -15Z','#ffd638')
        ink('M-31 -7Q-26 12 5 10Q30 10 34 -9','#c3680d',2)
        oval(4,-1,4.8,5,'#a95b13')
        if(pose.tether){
          const matrix=c.getTransform()
          const px=matrix.a*4-matrix.c+matrix.e,py=matrix.b*4-matrix.d+matrix.f
          pose.tether(px,py)
        }
      })
      drawFin(c,paper,t,swim,nod,wave)
      const eyeY=-2+look*5
      oval(-44,14,13.5,12.5,'#ff9670')
      if(mood==='smile'||blink<.11)ink('M-81 -1Q-71 -16 -62 -3','#171935',4.5)
      else{
        if(mood==='shy')ink('M-86 -20Q-76 -12 -64 -16','#151533',4)
        oval(-71,eyeY,7.5,9.6*blink,'#10112c')
        if(blink>.56)oval(-73,eyeY-3,2.7,2.8,'#fffcf5')
      }
      if(speak>.12||mood==='wow'){
        oval(-92,14,6.4,4+5*speak,'#271938')
        oval(-92,16+speak*3,4.2,2+speak,'#fc8769')
      }else ink(mood==='shy'?'M-100 18Q-94 10 -86 17':'M-102 8Q-96 20 -84 10','#281c35',3.6)
      if(hat)leaf(-24,-86+hatTilt*29,-.2+hatTilt*.18+.055*Math.sin(2.63*t-.75)+.09*foot)
    })
    c.restore()
  }
  return {draw,leaf}
}
