import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {buildPages,localDay,works,suggested,captionDifference,fresh} from '../src/model.js'
const chapters=JSON.parse(fs.readFileSync(new URL('../src/episodes.json',import.meta.url)))
test('All 18 stories have a complete spoken and quiet path, including separate captions',()=>{
  assert.equal(chapters.length,18)
  for(const [i,e] of chapters.entries()){
    assert.equal(e.n,i+1);assert.equal(e.quest.length,4)
    assert.ok(works[suggested[i]])
    for(const k of [0,1,-1]){
      const pages=buildPages(e,k,{})
      assert.equal(pages.at(-1).part,'end')
      assert.equal(pages.filter(x=>x.part==='ask').length,e.n===12?0:1)
      assert(pages.every(p=>p.text.length>0))
    }
  }
})
test('No automatic judgments or invented memories',()=>{
  assert(captionDifference('모로는 신발 앞까지 갔다.','나는 고작 신발 앞까지 갔다.'))
  for(const s of ['','나도 신발 앞까지 갔다.','고작이 무슨 뜻이야?'])assert(!captionDifference('모로는 신발 앞까지 갔다.',s))
  for(const [k,word] of [[0,'귤을 보는 척'],[1,'그날 실'],[-1,'발자국']]){
    assert(buildPages(chapters[16],0,{6:k}).some(p=>p.text.includes(word)))
  }
  assert.equal(buildPages(chapters[3],-1,{}).at(-1).text.includes('글씨 없는'),true)
})
test('No implicit plan or outing, local day, motion preference',()=>{
  const state=fresh(true)
  assert.equal(state.entries.length,0);assert.equal(state.intention,null)
  assert.equal(state.preferences.still,true);assert.equal(localDay(new Date(2026,11,27,0,1)),'2026. 12. 27')
})
