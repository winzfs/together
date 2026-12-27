// Export the prose and direction from the same source used by the game.
import fs from 'node:fs'
const episodes=JSON.parse(fs.readFileSync(new URL('../src/episodes.json',import.meta.url)))
const blocks=s=>s.split('\n').map(line=>line.startsWith('@')?'> '+line.slice(1):line).join('\n')
let text='# 두 번째 톡 · 시즌 1 대사와 퀘스트\n\n기준 원고는 [episodes.json](../src/episodes.json)이다. 본문은 대표 경로다. 대화의 추가 분기와 편집 규칙은 [제작 문서](DESIGN.md)에 함께 기록한다. 4화의 추가 답변과 12화의 자막 선택은 [실행 코드](../src/app.js)에도 있다.\n'
for(const e of episodes){
 const [goal,act,scene,echo]=e.quest
 text+='\n## '+String(e.n).padStart(2,'0')+'화 · '+e.title+'\n\n'+e.act+'막 〈'+e.chapter+'〉\n\n'+blocks(e.pre)+'\n\n'
 for(const [a,b] of e.choices)text+='- **'+a+'** — '+b+'\n'
 text+='\n'+blocks(e.post)+'\n'
 if(e.variants?.length){
   text+='\n### 선택에 따라 달라지는 문장\n\n'
   for(const v of e.variants){
     const label=v.episode==='promise'?['믿어 주기','눈높이를 맞추기'][v.answer]:v.answer===-1?'말없이 곁에 있거나 선택 기록이 없을 때':episodes[v.episode-1].choices[v.answer]?.[0]??'돌아오기 연습'
     text+='- **'+(v.episode==='promise'?'3':v.episode)+'화 · '+label+'** — '+v.text.replaceAll('\n',' ')+'\n'
   }
 }
 text+='\n### '+goal+'\n\n'+act+'\n\n'+scene+'\n\n이어지는 장면 · '+echo+'\n'
}
fs.writeFileSync(new URL('../docs/SCRIPT.md',import.meta.url),text)
