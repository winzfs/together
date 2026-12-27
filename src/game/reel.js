import {clip} from './geometry.js'

// Contact instants are shared by the animation, captions and audio queue.
export function makeReel({mode,answers={},interval=.67,taps=2,seconds=2,view,photo}){
  let duration=0
  const shots=[],cues=[]
  const silent=mode==='silent'||answers[8]===-1
  const hits=[.64,.64+clip(interval,.1,1.1)]
  function add(kind,length,caption){
    shots.push({kind,at:duration,length,caption})
    duration+=length
  }
  function steps(){
    if(!silent)for(const hit of hits.slice(0,taps))cues.push([duration+hit,'step'])
    add('orange',3,'귤 한 개 너비')
  }
  const last=view||(answers[9]===0?'table':'blank')
  function linger(length){
    const titles={blank:'비워 둔 한 칸',table:'컵 아래, 작은 그늘',park:'바람이 닿는 벤치',window:'처음 만난 창가',photo:'내가 고른 한 장'}
    add(last,length,titles[last])
  }
  function thread(){
    if(answers[6]===1)cues.push([duration+1.58,'tug'])
    add('memory',2,answers[6]===1?'실 끝에서 온 신호':answers[6]===0?'귤을 보고 있던 사이':'창턱에 남은 두 점')
  }
  if(mode==='full')thread()
  if(mode!=='memory')steps()
  if(mode==='intro')linger(1.4)
  if(mode==='memory'){linger(answers[17]===1?4:2);thread()}
  if(mode==='full')linger(seconds)
  return {mode,duration,shots,cues,hits,silent,taps,photo:last==='photo'?photo:null,held:answers[6]}
}
export function shotAt(reel,age){
  return reel.shots.find(s=>age<s.at+s.length)??reel.shots.at(-1)
}
