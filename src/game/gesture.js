import {clip,smooth,nearest} from './geometry.js'

// Each stop is a physical end of the gesture. Touch, keys and one-tap travel
// share the position. A page change detaches the entire controller.
export function gestureFor({n,beat,answer}){
  if(beat==='roll')return 'pencil'
  if(n===6&&answer===1){
    if(beat==='try')return 'lower'
    if(beat==='return')return 'raise'
  }
  if(n===9&&beat==='replay')return 'rewind'
  if(n===10&&beat==='erase')return 'erase'
  if(n===18&&beat==='touch')return 'hello'
  if(beat==='turn'&&answer>=0)return answer===0?'touch':'door'
  if(beat==='knock'&&n===14)return 'knock'
  return null
}
export function gesturePoint(kind,x,y){
  if(kind==='rewind')return {position:clip((x-845)/-449),distance:Math.max(0,Math.abs(x-620)-230,Math.abs(y-502)-145)}
  if(kind==='erase')return {position:clip((x-631)/139),distance:Math.hypot(x-716,y-776)}
  if(kind==='hello')return {position:1,distance:Math.hypot(x-391,y-783)}
  if(kind==='door'||kind==='touch'||kind==='knock'){
    if(kind==='knock')return {position:1,distance:Math.hypot(x-797,y-625)}
    return {position:kind==='touch'?1:clip((x-836)/164),distance:Math.hypot(x-846,y-814)}
  }
  if(kind==='lower'||kind==='raise')return nearest(x+15,y+92)
  return nearest(x,y+18)
}
export function makeGesture(kind,notify,cue){
  const home=kind==='raise'?1:0
  const stops=['pencil','door'].includes(kind)?[1,0]:[1-home]
  let value=home,leg=0,travel=null,lastClick=-1,arrival=-1
  const report=()=>notify({value,leg,running:!!travel,done:leg===stops.length})
  function move(amount,now){
    const to=clip(amount)
    if(leg===stops.length){
      if(Math.abs(value-to)<.03)return
      arrival=-1
      leg=stops.length===2?1:0
    }
    value=to
    const target=stops[leg]
    if(target!=null&&Math.abs(value-target)<.016){
      value=target;travel=null;arrival=now
      cue(['knock','hello'].includes(kind)?'ceramic':kind==='erase'?'paper':kind==='door'?'latch':kind==='touch'?'brass':
         kind==='raise'?'water':kind==='lower'?'tug':leg===0?'step':'paper')
      leg++
    }else if(['pencil','raise','lower','rewind','erase'].includes(kind)&&now-lastClick>.23&&value>.04&&value<.96){
      cue('wind');lastClick=now
    }
    report()
  }
  function play(now,still=false){
    if(travel){travel=null;report();return}
    if(leg===stops.length)return
    const to=stops[leg]
    if(still||['touch','knock','hello'].includes(kind)){move(to,now);return}
    travel={at:now,from:value,to,duration:Math.max(.38,Math.abs(to-value)*(kind==='door'?1.15:1.86))}
    report()
  }
  return {
    get value(){return value},
    get arrival(){return arrival},
    get running(){return !!travel},
    get done(){return leg===stops.length},
    kind,report,play,
    reset(){value=home;leg=0;arrival=-1;travel=null;report()},
    scrub(to,now){travel=null;move(to,now)},
    step(now){
      if(!travel)return
      const {from,to,at,duration}=travel
      move(from+(to-from)*smooth((now-at)/duration),now)
    }
  }
}
