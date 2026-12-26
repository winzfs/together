// Named beats follow the script, irrespective of an optional response.
const cues = [
  null,
  ['wait rain pair hide knock', 'wipe'],
  ['leaf bag contents orange scent', 'towel nose heart pulse'],
  ['cheek left promise shade', 'question believe'],
  ['trust strap drop height measure help', 'paper ticket'],
  ['roll ready two stop count', 'dive'],
  ['peek shy ask', 'try return look blush'],
  ['dots wait hop feet', 'walk joke prints'],
  ['lens project trim tap', 'mix listen'],
  ['replay freeze missed alone lens frame', 'empty'],
  ['tickets sea both sorry place', 'erase crumbs'],
  ['board bow hide retreat ask', 'lace'],
  ['captions ticket away',''],
  ['glint high', 'turn grip close length'],
  ['wish home inside cross', 'knock echo'],
  ['frame sky window pick', 'lower leaf'],
  ['seat feet breeze', 'swing next'],
  ['night show pause', 'watch memory memory'],
  ['dark knock water touch tail answer first hello', 'hat chair']
].map(row=>row?.map(side=>side.split(' ')))

export function direct(n,pages) {
  let before=0,after=0
  for (const page of pages) {
    const beat=page.part==='response'?'reply':
      (n===12 || ['lead','ask'].includes(page.part))?cues[n][0][before++]:cues[n][1][after++]
    if(!beat) throw new Error('Missing scene cue in episode '+n+' ('+page.part+')')
    page.beat=beat
  }
  return pages
}
export const background=n=>n===1?'window':n<=8||n>=17?'orange':n<=10||n===12?'table':n<=14?'door':'park'
export const stepTimes=[.26,.53,.8,1.07,1.34,1.61]
export function score(n,beat,{taps=2,interval=.67}={}){
  const steps=(times)=>times.map(time=>[time,'step'])
  if(beat==='rain')return [[.575,'water'],[1.1,'ceramic']]
  if(beat==='roll')return [[.04,'paper'],[1,'step']]
  if(beat==='hop')return [[.17,'hop'],[1.06,'step']]
  if(beat==='try')return [[.17,'paper'],[1.32,'step']]
  if(beat==='return'||beat==='dive')return [[beat==='dive'?.29:.74,'water']]
  if(beat==='walk'||beat==='prints')return steps(stepTimes)
  if(beat==='board'||beat==='cross'||beat==='retreat')return steps(stepTimes.slice(0,4))
  if(beat==='heart')return steps([.16,.49,.82])
  if(n===8&&beat==='tap')return steps([.25,.64])
  if(n===8&&beat==='mix')return [...steps(taps===2?[.18,.18+interval]:[.18]),[1.52,'ceramic']]
  if(beat==='film')return [[.24,'water'],...steps(taps===2?[3.35,3.35+interval]:[3.35]),[4.67,'ceramic']]
  if(n>=14&&['knock','answer'].includes(beat))return [[.15,'ceramic']]
  if(['frame','lower','hat','paper','tickets','erase','wipe'].includes(beat))return [[.2,'paper']]
  if(beat==='turn')return [[.56,'step']]
  if(beat==='chair')return [[.12,'home']]
  return []
}
