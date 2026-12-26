// Only the simulation advances scene time. No delayed calls can escape a scene.
export function timeline(play){
  let age=0,time=0,queue=[],last=null,paused=false
  return {
    enter(cues){
      age=0;last=null;queue=cues.slice()
    },
    pause(value){paused=value;last=null},
    frame(ms){
      if(!paused){
        const dt=last===null?0:Math.max(0,Math.min(.12,(ms-last)/1000))
        time+=dt;age+=dt;last=ms
        while(queue.length&&queue[0][0]<=age) play(queue.shift()[1])
      }
      return {age,time}
    }
  }
}
