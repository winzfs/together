// All sound starts in a user gesture. Cues follow the same time origin as the canvas.
export function soundtrack(asset) {
  const tracks = ['two-taps','garden'].map(file => {
    const track = new Audio()
    track.preload = 'none'
    track.src = asset('assets/audio/' + file + '.mp3')
    track.loop = true
    return track
  })
  const water = new Audio(asset('assets/audio/drop.mp3'))
  water.preload='auto'
  let ctx, settings, away=false, started=false, running=false, suspended=false, projecting=false, outside=false, fade, last=0
  const notes=new Set(), timers=new Set()
  function levels() {
    cancelAnimationFrame(fade)
    const mix = [settings.music*(projecting?.0016:.004),projecting?0:settings.effects*(outside?.003:.0011)]
    let changing=false
    for(const [i,t] of tracks.entries()){
      const d=mix[i]-t.volume
      t.volume=Math.abs(d)<.001?mix[i]:t.volume+d*.08
      changing ||= Math.abs(d)>.001
    }
    if(changing) fade=requestAnimationFrame(levels)
  }
  function clear(){
    water.pause()
    for(const a of notes) try{a.stop()}catch{}
    timers.forEach(clearTimeout);timers.clear()
  }
  function stop(){
    clear()
    for(const t of tracks)t.pause()
    cancelAnimationFrame(fade)
    if(ctx?.state==='running')ctx.suspend().catch(()=>{})
    running=false
  }
  function begin(){
    if(!settings.sound||suspended||document.hidden||away)return
    started=true
    if(!ctx&&window.AudioContext)try{ctx=new AudioContext()}catch{}
    if(ctx?.state==='suspended')ctx.resume().catch(()=>{})
    if(running)return
    running=true
    for(const t of tracks){t.volume=0;t.play().catch(()=>{running=false})}
    levels()
  }
  function tone(hz,time,length,amp,ratio=1,attack=.006){
    if(!ctx||!running||!settings.effects)return
    const o=ctx.createOscillator(),g=ctx.createGain(),at=ctx.currentTime+time
    o.frequency.setValueAtTime(hz,at)
    o.frequency.exponentialRampToValueAtTime(hz*ratio,at+length*.7)
    g.gain.setValueAtTime(.00001,at)
    g.gain.exponentialRampToValueAtTime(Math.max(.00002,amp*settings.effects/100),at+attack)
    g.gain.exponentialRampToValueAtTime(.00001,at+length)
    o.connect(g).connect(ctx.destination)
    notes.add(o);o.onended=()=>{notes.delete(o);o.disconnect();g.disconnect()}
    o.start(at);o.stop(at+length+.01)
  }
  function cue(kind,delay=0) {
    if(!running||!settings.effects)return
    if(kind==='water'){
      let id=setTimeout(()=>{
        timers.delete(id);water.volume=settings.effects*.008;water.currentTime=0
        water.play().catch(()=>{})
      },Math.max(0,delay*1000-24))
      timers.add(id)
    }
    if(kind==='wind'){
      tone(208,delay,.075,.024,.65)
      tone(325,delay+.038,.05,.013,.7)
    }
    if(kind==='brass'||kind==='latch'){
      tone(315,delay,.087,.09,.65)
      tone(837,delay,.34,.061,1,.002)
      if(kind==='latch')tone(165,delay+.08,.11,.085,.54)
    }
    if(kind==='tug'){
      tone(252,delay,.19,.08,.86)
      tone(504,delay+.115,.21,.06,.69)
    }
    if(kind==='ceramic'){
      for(const [r,d,v] of [[1,.78,.15],[2.65,.39,.041],[4.29,.17,.012]]) tone(541*r,delay,d,v,1,.002)
      tone(285,delay,.1,.02,.75)
    }
    if(kind==='step'||kind==='paper'){
      const f=kind==='step'?244:382
      tone(f,delay,.12,.083,.62,.003)
      tone(f*2.8,delay,.055,.044,.77,.002)
    }
    if(kind==='flip'&&performance.now()-last>110){
      last=performance.now()
      tone(610,delay,.095,.028,.69);tone(860,delay+.042,.087,.014,.85)
    }
    if(kind==='home'||kind==='hop'){
      const f=kind==='hop'?[392,493.88]:[493.88,392,293.66]
      f.forEach((x,i)=>tone(x,delay+i*.19,.95,.071,1,.022))
    }
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();else if(started&&!suspended)begin()})
  window.addEventListener('pagehide',stop)
  window.addEventListener('moro-pause',()=>{away=true;stop()})
  window.addEventListener('moro-resume',()=>{away=false;if(started)begin()})
  return {begin,stop,clear,cue,
    screening(on){projecting=on;if(running)levels()},
    room(out){outside=out;if(running)levels()},
    set(options){settings=options;if(!settings.sound)stop();else if(running)levels()},
    hush(on){suspended=on;if(on)stop();else begin()}
  }
}
