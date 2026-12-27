import {S,clip,smooth,arc,tau} from '../geometry.js'
import {shotAt} from '../reel.js'
import {orangeCloseup,onLine,peel,prints} from './line.js'

export function footsteps(env,film,t,still){
  const {actor,art,coverImage,c,dot}=env
  coverImage(art.orange)
  const [a,b]=film.hits
  const first=smooth((t-.16)/(a-.16)),second=smooth((t-a)/(b-a))
  const finish=smooth((t-b)/(2.32-b))
  const p=still?1:first+second
  const rise=still?0:smooth((t-2.27)/.51)
  const x=467+111*p+(still?0:282*finish)
  const y=1073-19*p-(still?0:89*finish)-178*rise
  for(const [i,h] of film.hits.entries()){
    if(t<h)continue
    const px=608+i*112,py=1056-19*i
    dot(px,py,16,9,'#295d639c',-.15)
    if(!film.silent&&i<film.taps&&t-h<.7){
      const f=clip((t-h)/.7)
      c.save();c.globalAlpha=1-smooth((f-.42)/.58)
      if(!still)env.rings(t-h,px,py,113,.38,1)
      c.textAlign='center';c.font='bold 62px sans-serif'
      c.lineWidth=10;c.strokeStyle='#452f27a8';c.fillStyle='#fff7d7'
      const ty=py-248-(still?0:53*f)
      c.strokeText('톡',px,ty);c.fillText('톡',px,ty);c.restore()
    }
  }
  actor(x,y,276-(still?0:54*finish),{walk:!still&&t<2.32,right:t<2.4||still,
    stride:Math.PI*(p+(still?0:4*finish)),lift:9*(arc(first)+arc(second)),
    mood:rise>.4?'smile':'curious',lean:-.12*rise,shadow:x<807})
  c.save();c.beginPath();c.ellipse(970,868,165,143,-.06,0,tau);c.clip();coverImage(art.orange);c.restore()
}
export function project(env,film,age,still){
  const {c,art,coverImage}=env
  const shot=shotAt(film,age),t=age-shot.at
  c.save()
  if(shot.kind==='orange')footsteps(env,film,t,still)
  else if(shot.kind==='memory'){
    coverImage(art.orange)
    if(film.held===1){
      peel(env)
      onLine(env,{t:still?0:t,e:still?9:t,still,manual:still?1:smooth(t/1.58),arrivalAge:t-1.58})
    }else if(film.held===0)orangeCloseup(env,1)
    else prints(env)
  }else if(shot.kind==='photo'&&film.photo){
    const {width,height}=film.photo,scale=S/Math.max(width,height)
    c.fillStyle='#171922';c.fillRect(0,0,S,S)
    c.drawImage(film.photo,(S-width*scale)/2,(S-height*scale)/2,width*scale,height*scale)
  }else if(shot.kind==='blank'){
    c.fillStyle='#fff6e1';c.fillRect(0,0,S,S)
  }else coverImage(art[shot.kind])
  env.light(age,still)
  const g=c.createRadialGradient(640,630,340,640,630,950)
  g.addColorStop(0,'#551d0a00');g.addColorStop(1,'#33160863')
  c.fillStyle=g;c.fillRect(0,0,S,S)
  if(!still){
    const light=smooth(t/.2)*smooth((shot.length-t)/.22)
    c.globalAlpha=1-light;c.fillStyle='#16151d';c.fillRect(0,0,S,S)
  }
  c.restore()
}
