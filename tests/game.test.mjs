import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {buildPages} from '../src/model.js'
import {score} from '../src/game/director.js'
import {track,nearest,mapTouch} from '../src/game/geometry.js'
import {timeline} from '../src/game/clock.js'

const script=JSON.parse(readFileSync(new URL('../src/episodes.json',import.meta.url)))
test('Declining a reply preserves the beat of each shared line, including memories',()=>{
 for(const n of [0,1,-1]){
   for(const chapter of script){
     const paths=[0,1,-1].map(reply=>buildPages(chapter,reply,{6:n,9:n,3:n}))
     for(const pages of paths)for(const p of pages)assert.ok(p.beat)
     const common=pages=>pages.filter(p=>p.part!=='response').map(p=>p.beat)
     assert.deepEqual(common(paths[0]),common(paths[1]))
     if(chapter.n!==4)assert.deepEqual(common(paths[0]),common(paths[2]))
   }
 }
})
test('Hat, foot, return, walk and ceramic answer follow words on either path',()=>{
 for(const r of [-1,0,1]){
  for(const [n,text,key] of [[6,'모자가 먼저','try'],[6,'다시 물속','return'],[7,'폴짝','hop'],[7,'귤 너머','walk'],[18,'꼬리가 들리더니','tail']]){
   const pages=buildPages(script[n-1],r,{})
   assert.equal(pages.find(p=>p.text.includes(text)).beat,key)
  }
 }
})
test('Clock discards orphan cues on skip and pauses across a suspended activity',()=>{
 const notes=[],sim=timeline(k=>notes.push(k))
 sim.enter(score(1,'rain'))
 for(let ms=0;ms<=600;ms+=50)sim.frame(ms)
 assert.deepEqual(notes,['water'])
 sim.pause(true);sim.frame(24000)
 sim.pause(false);sim.frame(30000)
 assert.deepEqual(notes,['water'])
 sim.enter(score(7,'hop'))
 for(let ms=30000;ms<=31400;ms+=40)sim.frame(ms)
 assert.deepEqual(notes,['water','hop','step'])
 sim.enter(score(1,'rain'))
 for(let ms=32000;ms<=33150;ms+=50)sim.frame(ms)
 assert.deepEqual(notes.slice(-2),['water','ceramic'])
})
test('Chosen beat interval is the same during editing and projection',()=>{
 for(const interval of [.1,.63,1.1]){
   for(const k of ['mix','film']){
     const s=score(8,k,{interval}).filter(([,key])=>key==='step')
     assert.ok(Math.abs(s[1][0]-s[0][0]-interval)<1e-8)
     assert.equal(score(8,k,{interval,taps:1}).filter(([,key])=>key==='step').length,1)
   }
 }
})
test('Pencil round trips at every slider value on landscape and portrait crops',()=>{
 for(const [width,height] of [[412,474],[360,239],[538,538]]){
    const rect={width,height,top:9,left:15},side=Math.max(width,height)
    for(let i=0;i<=100;i++){
      const [x,y]=track(i/100)
      const X=x*side/1254+15-(side-width)/2,Y=y*side/1254+9-(side-height)*.65
      assert.equal(nearest(...mapTouch(X,Y,rect)).position,i/100)
    }
 }
})

test('a choice is remembered only along the corresponding route',()=>{
  const lines=(n,memory,answer=0)=>buildPages(script[n-1],answer,memory).map(p=>p.text).join(' ')
  assert.match(lines(2,{1:0}),/의자/)
  assert.doesNotMatch(lines(2,{1:1}),/의자/)
  for(const memory of [{},{3:-1}])assert.doesNotMatch(lines(4,memory),/대답을 들은/)
  assert.match(lines(6,{5:0}),/주머니/)
  assert.match(lines(6,{5:1}),/연필/)
  assert.doesNotMatch(lines(6,{5:-1}),/주머니|연필/)
  assert.match(lines(16,{},1),/기억할게요/)
  for(const answer of [-1,0,1,undefined]){
    const pages=buildPages(script[16],0,{9:answer})
    assert.equal(pages.every(p=>p.cup=== (answer===0)),true)
    assert.match(pages[1].text,answer===0?/컵 손잡이/:/빈칸/)
  }
})
test('panned paintings keep the touch aligned with the fish',()=>{
  const rect={width:360,height:528,top:15,left:0}
  for(const anchor of [.16,.63,.79,.88]){
    const [x,y]=mapTouch(178,279,rect,.65,anchor)
    assert.ok(Math.abs(x*528/1254-168*anchor-178)<1e-6)
    assert.equal(y,627)
  }
})
