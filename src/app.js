import { artIcon } from './game/illustrations.js'
import { background } from './game/director.js'
import { $,icon,add,button,field,panel,closePanel,say,details,row,stack } from './ui.js'
import { fresh,storageKey,buildPages,captionDifference } from './model.js'
import { daily,journal } from './daily.js'
import { soundtrack } from './sound.js'
import { theatre } from './stage.js'
import { photoStudio } from './camera.js'

import { interactionPanel } from './game/controls.js'
import { makeReel,shotAt } from './game/reel.js'
import { bindStage } from './game/input.js'

const asset=file=>'./'+file
const page=$('#page'),scene=$('#story'),screen=$('#other'),notice=$('#notice')
const art={},sound=soundtrack(asset)
let state,stage,episodes,openCamera,playing=false,tab='story',photo=null,labels=[]
let temporary='',memoryOK=true,assetError=false
const motion=matchMedia('(prefers-reduced-motion: reduce)')
function warning(){
  notice.hidden=memoryOK&&!assetError
  notice.textContent=assetError?'일부 그림을 읽지 못했어요. 연결을 확인하고 새로 열어 주세요.':'이 브라우저에서는 기록을 저장할 수 없어요. 창을 닫기 전까지만 기억해요.'
}
function load(){
  const empty=fresh(motion.matches)
  try{
    const saved=JSON.parse(localStorage.getItem(storageKey)||'null')
    if(saved&&episodes[saved.position?.n-1]&&Array.isArray(saved.entries)){
      return {...empty,...saved,preferences:{...empty.preferences,...saved.preferences}}
    }
  }catch{memoryOK=false}
  return empty
}
function save(){
  try{localStorage.setItem(storageKey,JSON.stringify(state));memoryOK=true}
  catch{memoryOK=false}
  warning()
}
function sync(){
  const pref=state.preferences
  const b=$('#audio')
  b.replaceChildren(icon(pref.sound?'on':'off'),'')
  b.setAttribute('aria-pressed',pref.sound)
  b.setAttribute('aria-label',pref.sound?'소리 끄기':'소리 켜기')
  document.body.classList.toggle('still',pref.still)
  sound.set(pref)
}
function toggle(){
  state.preferences.sound=!state.preferences.sound
  sync();save();sound.begin()
  if(state.preferences.sound)sound.cue('water')
}
function settings(){
 const box=panel('환경 설정'),prefs=state.preferences
  function option(k,text,fn){
    const b=button(box,'',()=>{prefs[k]=!prefs[k];sync();save();paint();fn()},'item')
    function paint(){b.replaceChildren(text);add(b,'strong',prefs[k]?'켬':'끔');b.setAttribute('aria-pressed',prefs[k])}
    paint()
  }
  option('sound','소리',()=>sound.begin())
  for(const [k,name] of [['music','배경 음악'],['effects','효과음과 바깥 소리']]){
    const lab=add(box,'label',name,'item'),v=add(lab,'input')
    v.type='range';v.value=prefs[k];v.min=0;v.max=100
    v.oninput=()=>{prefs[k]=+v.value;sound.set(prefs);save()}
    v.onchange=()=>{if(k==='effects')sound.cue('ceramic')}
  }
  option('still','움직임 줄이기',()=>{if(tab==='story'&&!playing)render()})
  add(box,'p','그림은 멈추고 장면만 바뀌어요. 소리를 꺼도 대사와 이야기는 그대로예요.','hint')
  add(box,'hr');add(box,'h3','이 기기에 남는 것')
  add(box,'p','이야기 진도, 선택, 표에 넣은 말과 생활 기록을 이 기기에 보관해요. 공용 기기에서는 다른 사용자가 볼 수 있어요. 사진 산책의 사진은 직접 저장할 때만 파일로 남아요.','hint')
  add(box,'h3','쉬어 가고 싶을 때')
  add(box,'p','이 게임은 일상의 작은 시도를 돕는 이야기예요. 진단이나 치료를 제공하지 않아요. 집이나 바깥이 안전하지 않다면 활동을 멈추고, 원할 때 믿는 사람이나 지역 정신건강복지센터에 도움을 요청해요.','hint')
  button(box,'저장한 내용 모두 지우기',()=>{
    const ask=panel('처음으로 돌아갈까요?')
    add(ask,'p','진도와 표, 생활 기록과 설정을 모두 지워요. 따로 내려받은 사진은 남아요. 이 작업은 되돌릴 수 없어요.','hint')
    button(ask,'모두 지우고 첫 장면으로',()=>{
      sound.stop();state=fresh(motion.matches);photo=null;temporary=''
      try{localStorage.removeItem(storageKey)}catch{memoryOK=false}
      closePanel();sync();go('story')
    },'danger')
    button(ask,'취소',closePanel,'soft')
  },'danger')
  button(box,'닫기',closePanel,'soft')
}
function contents(){
 const box=panel('소리극장 · 두 번째 톡')
 box.className='reels'
 add(box,'p','읽고 싶은 장면을 골라요. 이야기는 어디서든 이어갈 수 있어요.','hint')
 let list
 for(const ch of episodes){
   if(!list||ch.chapter!==list.dataset.chapter){
     add(box,'span',ch.act+'막　'+ch.chapter,'eyebrow')
     list=add(box,'div','','list');list.dataset.chapter=ch.chapter
   }
   const b=row(list,ch.title,()=>{closePanel();jump(ch.n)},String(ch.n).padStart(2,'0'))
   const thumb=add(b,'img')
   thumb.src=art[background(ch.n)].src
   thumb.alt=''
   b.prepend(thumb)
   if(state.watched.includes(ch.n))b.setAttribute('aria-description','읽은 이야기')
   if(state.watched.includes(ch.n))b.classList.add('read')
   if(ch.n===state.position.n)b.setAttribute('aria-current','step')
 }
}
function nav(){
 $('#index').prepend(artIcon('board'))
 $('#index').append(icon('arrow'))
 labels=[['story','이야기','book'],['daily','작은 걸음','leaf'],['camera','사진 산책','camera'],['journal','기록장','journal']]
 for(const [key,text,ic] of labels){
   const b=button($('#nav'),text,()=>go(key),'');b.dataset.tab=key;b.prepend(artIcon(ic))
 }
 $('#settings').append(icon('settings'));$('#settings').onclick=settings
 $('#index').onclick=contents
 $('#undo').append(icon('back'));$('#undo').onclick=()=>{
   if(!playing&&state.position.i>0)jump(state.position.n,state.position.i-1)
 }
 $('#close').append(icon('close'));$('#close').onclick=closePanel
 $('#audio').onclick=toggle
 document.addEventListener('click',event=>{
   const node=event.target.closest('button')
   if(node&&node.id!=='audio'&&node.id!=='settings'&&!node.closest('dialog'))sound.begin()
 },true)
 bindStage($('#picture'),stage,next)
 window.moroBack=()=>{
   const dialog=document.querySelector('dialog[open]')
   if(dialog)dialog.close()
   else if(playing)$('#stopReel').click()
   else if(tab!=='story')go('story')
   else return false
   return true
 }

}
function go(key){
 if(playing){playing=false;stage.cancel();sound.stop();render()}
 if(key==='camera'){openCamera();return}
 tab=key
 document.body.dataset.tab=key

 document.querySelectorAll('#nav button').forEach(b=>b.setAttribute('aria-current',key===b.dataset.tab?'page':'false'))
 screen.replaceChildren();screen.hidden=key==='story';scene.hidden=!screen.hidden
 if(key==='story')render()
 else{
  stage.hide();sound.room(false);screen.focus({preventScroll:true})
  if(key==='daily')daily(state,save,go,k=>art[k].src,screen)
  if(key==='journal')journal(state,save,go,screen,()=>movieOptions(false),()=>ticketView(false))
 }
 window.scrollTo(0,0)
}
function jump(n,i=0){
 if(playing){playing=false;stage.cancel();sound.stop()}
 temporary=''
 state.position={n,i};save();go('story')
}
function next(){
 if(playing)return
 const {n,i}=state.position
 if(n===1&&i===0)sound.begin()
 state.position.i++
 save();render()
 if(n!==1||i>0)sound.cue('flip')
}
function updateScene(showFrame=true){
 scene.classList.toggle('movie',playing)
 page.replaceChildren();page.focus({preventScroll:true})
 $('#fx').textContent=''
 if(!state.preferences.still&&page.animate)page.animate([{opacity:.1,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:245,easing:'ease-out'})
 if(showFrame)window.scrollTo(0,0)
}
function render(){
 const {n}=state.position,e=episodes[n-1]
 const pages=buildPages(e,state.answers[n],state.answers)
 let i=state.position.i
 if(!pages[i])state.position.i=i=0
 const v=pages[i]
 if(scene.dataset.episode!==String(n)&&!state.preferences.still&&$('#stage').animate){
   $('#stage').animate([{opacity:.3},{opacity:1}],{duration:410,easing:'ease-out'})
 }
 scene.dataset.episode=n
 updateScene()
 const chapters=$('#chapters')
 chapters.replaceChildren()
 add(chapters,'span','제 '+n+' 화','number')
 add(chapters,'b',e.title)
 const steps=$('#steps')
 steps.replaceChildren()
 const total=pages.length+(n!==12&&!pages.some(p=>p.part==='response')&&state.answers[n]===undefined?1:0)
 steps.setAttribute('aria-label',(i+1)+' / '+total)

 for(let k=0;k<total;k++)add(steps,'i','',k===i?'now':k<i?'past':'')
 $('#undo').disabled=i===0
 $('#picture').setAttribute('aria-label',n===1&&!i?'한 방울 떨어뜨리기':v.beat==='roll'?'연필을 끌어 보세요. 아래 조절 막대로도 움직일 수 있어요.':'모로에게 인사하기')
 if(n===2)v.prop=state.answers.bag
 stage.show(n,v,state.answers[n],state.preferences,state.taps,state.rhythm||.67)
 if(n===12&&i===0)return captions()
 if(n===12&&i===1)return offerTicket()
 if(n===12&&i===2){
   const endings={
     blank:'모로가 표 위에 작은 배를 두 척 그려요.\n“이렇게 두 척이면 나란히 갈 수 있겠어요.”',
     closed:'모로가 표를 반으로 접어 가방에 넣어요.\n“여기 넣어 둘게요. 나중에 같이 봐요.”',
     written:'모로가 표 양쪽을 번갈아 봐요.\n“이제 어느 쪽으로 접어도 한 줄씩 보이네요.”',
     read:'표를 접으려던 모로가 손을 멈춰요.\n“그날 그 말, 전 아직도 가끔 꺼내 봐요.”',
     erased:'모로가 빈 표를 빛에 비춰 봐요.\n“글씨가 없어도 접었던 자리는 그대로네요.”'
   }
   v.text=endings[state.answers.ticket12]||v.text
 }
 if(v.part==='response'&&e.choices[state.answers[n]]){
   const quote=n===4?temporary:n===8&&state.answers.customBeat?
     (state.taps===2?'톡.　톡.':'톡.'):e.choices[state.answers[n]][0]
   if(quote)add(page,'div',quote,'my-words')
 }
 const line=say(page,v.text,v.voice)
 if(n===1&&v.voice)page.querySelector('.speaker').textContent='물고기'
 const actions=add(page,'div','','acts')
 if(v.part==='ask'){options(e,actions);return}
 if(v.part==='end'){
    if(!state.watched.includes(n)){state.watched.push(n);save()}
    return finish(e,actions)
 }
 if(n===2&&i===1)button(actions,'가방 안을 들여다보기',bag,'choice')
 if(stage.gesture())return interactionPanel(stage,actions,line,next,$('#picture'))
 const projection={
   '8/lens':['silent','물방울 속 영화 보기'],
   '8/reply':['short','발소리를 넣고 다시 보기'],
   '17/show':['intro','왼쪽 씨와 함께 보기'],
   '17/reply':['memory',state.answers[17]===1?'조금 더 머물러 보기':'모로의 자리에서 보기'],
   '18/reply':state.answers[18]===0?['full','셋이 함께 다시 보기']:null
 }[n+'/'+v.beat]
 if(projection){
   const [mode,label]=projection
   button(actions,label,()=>screenFilm(mode,next),'action','film')
   button(actions,'장면 넘기기',next,'soft')
   return
 }
 if(n===16&&v.beat==='reply'&&state.answers[16]===0)button(actions,'모로와 사진 찍기',()=>go('camera'),'choice','camera')
 if(v.beat==='walk')button(actions,'귤 뒤로 한 번 더',()=>stage.effect('walk'),'choice')
 if(v.beat==='answer')button(actions,'한 번 더 들어 보기',()=>stage.effect('answer'),'choice','drop')
 if(n===7&&i===2)button(actions,'다시 한번 폴짝',()=>stage.effect('hop'),'choice')
 if(n===15&&i===0)button(actions,'영화 한 칸으로 바라보기',()=>stage.effect('frame'),'choice','film')
 let label='다음 장면',ic='arrow'
 if(n===1&&!i){label='한 방울, 톡';ic='drop'}
 if(n===5&&v.beat==='ready')label='천천히 세어 주기'
 if(n===5&&v.beat==='two')label='모로 쪽을 바라보기'
 if(n===5&&v.beat==='stop')label='여기서 멈추기'
 if(n===6&&v.beat==='reply')label=state.answers[6]===1?'실 끝 잡기':'귤 쪽으로 고개 돌리기'
 if(n===6&&v.beat==='try'&&state.answers[6]===0)label='물소리에 돌아보기'
 if(n===7&&v.beat==='reply')label='첫걸음 지켜보기'
 if(n===8&&v.beat==='project')label='모로의 이야기 듣기'
 if(n===13&&v.beat==='reply')label=state.answers[13]===1?'종이 문 앞에 서기':'손잡이 가까이 가기'
 if(n===14&&v.beat==='reply')label='문에 귀 기울이기'
 if(n===15&&v.beat==='reply')label=state.answers[15]===1?'물에 비춰 보기':'잎사귀 사이 들여다보기'
 if(n===7&&i===1)label='모로가 정할 때까지 기다리기'
 if(n===18&&v.beat==='tail')label='귀 기울이기'
 if(n===18&&v.text==='톡.')ic='drop'
 const advance=button(actions,label,next,'action',ic)
 advance.dataset.advance='true'
 if(actions.childElementCount===1)actions.classList.add('turn-page')
 if(n===1&&i===0)button(actions,'조용히 바라보기',()=>{state.preferences.sound=false;sync();next()},'soft','off')
 if(n===1&&i===1)button(actions,'한 번 더 보기',()=>stage.effect('rain'),'soft','back')
}
function bag(){
 const box=panel('모로의 가방')
 box.className='inventory'
 box.prepend(artIcon('satchel'))
 const stuff=[['thread','실 한 타래','“다 풀면 저 귤까지 닿을까요? 한쪽 끝은 여기 묶어 둘래요.”'],['pencil','짧은 연필','“너무 길어서 가방에 안 들어갔어요. 그래서 매일 일기를 좀 길게 썼죠.”'],['cloth','손수건','“제일 많이 썼어요. 접었다 펴는 데요.”']]
 const p=add(box,'p','가방에서 꺼내 보고 싶은 걸 골라요.','ticket')
 p.setAttribute('aria-live','polite')
 const group=add(box,'div','','things')
 for(const [key,thing,line] of stuff){
   const b=button(group,thing,()=>{
     state.answers.bag=key;p.textContent=line;sound.cue('paper')
     for(const item of group.children)item.setAttribute('aria-pressed',item===b)
   },'prop')
   b.prepend(artIcon(key))
 }
 button(box,'가방 여미기',()=>{closePanel();next()},'action')
}
function respond(n,k,label=''){
 state.answers[n]=k
 if(n===4)temporary=k===-1?'':label
 if(n===9)state.view=k===0?'table':'blank'
 if(n===8&&k===-1){state.taps=2;state.rhythm=.67;state.answers.customBeat=false}
 if(n===8&&k!==-1){
   state.taps=k===0?2:1
 }
 next()
}
function options(e,actions){
 const n=e.n
 for(const [k,[label]] of e.choices.slice(0,2).entries()){
  button(actions,label,()=>{if(n===8){state.rhythm=.67;state.answers.customBeat=false}respond(n,k,label)})
 }
 if(n===4){
   const p=details(actions,'다른 말 건네기')
   for(const [i,text] of ['나가자마자 돌아오는 연습부터 할까?','아까부터 높이를 재고 있었구나','눈 딱 감고 폴짝 뛰면 되지 않을까?'].entries()){
     button(p,text,()=>{
        if(i!==2)return respond(4,i+2,text)
        const m=panel('모로')
        add(m,'h2','“저도 아침부터 그 말을 열일곱 번 했어요.”')
        add(m,'p','모로가 두 눈을 꼭 감았다 떠요.','hint')
        add(m,'h2','“이번엔 눈 뜨고, 어디에 닿는지부터 볼래요.”')
        button(m,'어디가 제일 걱정돼?',()=>{
          const worry=panel('모로')
          add(worry,'p','“내려갔는데 다시는 이쪽으로 못 올까 봐요. 그게 제일 무서워요.”','ticket')
          button(worry,'돌아올 방법을 같이 고르자',()=>{closePanel();render()},'action')
        })
        button(m,'그럼 연필로 먼저 해 보자',()=>{closePanel();respond(4,2,'그럼 연필로 먼저 해 보자')},'soft')
     })
   }
   const input=field(p,'내 말로 건네기','모로에게 해 주고 싶은 말')
   button(p,'말 건네기',()=>{if(input.value.trim())respond(4,4,input.value.trim());else input.focus()},'action')
 }
 if(n===8)button(actions,'직접 박자 찍기',rhythm,'choice')
 const quiet={1:'가만히 기다려 보기',3:'같이 그림자를 바라보기',5:'말없이 셈을 멈추기',8:'발소리 없이 그대로 두기',9:'조금 더 생각해 볼게',13:'모로가 먼저 해 볼래?',17:'아무 말 없이 나란히 보기',18:'조용히 곁에 있기'}
 button(actions,quiet[n]||'말없이 곁에 있기',()=>respond(n,-1),'soft')
}
function rhythm(){
 const p=panel('발소리 붙이기')
 const hint=add(p,'p','모로가 디딜 발소리를 한 번이나 두 번 찍어 보세요.','hint')
 const lane=add(p,'div','','foot-track')
 const foot=[add(lane,'i'),add(lane,'i')]
 hint.setAttribute('role','status')
 let first=0,hits=0,interval=0
 function clear(){
   sound.clear()
   for(const step of foot)step.getAnimations().forEach(a=>a.cancel())
 }
 function beat(i,delay=0){
   sound.cue('step',delay)
   if(!state.preferences.still)foot[i].animate([{transform:'translateY(-10px)'},{transform:'translateY(1px)'},{transform:'none'}],{delay:delay*1000,duration:290})
 }
 function refresh(){
   hint.textContent=hits===0?'한 번이나 두 번, 발걸음에 맞춰 눌러 봐요.':hits===1?'톡. 한 번 더 누르면 두 번째 발이 따라와요.':'톡.　톡.　두 걸음 사이 '+interval.toFixed(2)+'초'
   foot[1].style.left=(14+interval*66)+'%'
   for(const [i,f] of foot.entries())f.hidden=i>=hits
   use.disabled=preview.disabled=reset.disabled=!hits
 }
 button(p,'톡',()=>{
   sound.begin()
   if(hits===2){clear();hits=0}
   if(!hits){first=performance.now();interval=0}
   else interval=Math.min(1.1,Math.max(.1,(performance.now()-first)/1000))
   beat(hits++);refresh()
 },'action')
 const pair=add(p,'div','','pair')
 const preview=button(pair,'박자 확인',()=>{
   clear();sound.begin();beat(0)
   if(hits===2)beat(1,interval)
 })
 const reset=button(pair,'다시 찍기',()=>{clear();hits=0;refresh()},'soft')
 const use=button(p,'이 소리 쓰기',()=>{
   state.answers.customBeat=true;state.rhythm=interval||.46
   clear();closePanel();respond(8,hits===2?0:1)
 },'action')
 $('#sheet').addEventListener('close',clear,{once:true})
 refresh()
}
function finish(e,actions){
 const n=e.n
 if(n===4&&state.answers[4]!==-1){
   if(temporary){
    button(actions,'표에 넣기',()=>{state.ticket=temporary;state.back='';jump(5)},'action')
    button(actions,'이번만 말하기',()=>jump(5))
    add(actions,'small','표에 넣을 때만 이 기기에 보관해요. 이전 표는 바뀌어요.')
    return
   }
   button(actions,'다시 말 고르기',()=>jump(4,buildPages(e,state.answers[4],state.answers).findIndex(p=>p.part==='ask')))
 }
 if(n===3){
   const promise=k=>{state.answers.promise=k;jump(4)}
   button(actions,'응. 네가 가고 싶은 마음, 믿어.',()=>promise(0),'action')
   button(actions,'눈높이를 맞추고 곁에 앉는다',()=>promise(1))
 }
 else if(n===18){
   button(actions,'우리 영화 다시 보기',()=>movieOptions(true),'action','film')
   button(actions,'기록장으로',()=>go('journal'))
   button(actions,'창가로 돌아가기',()=>jump(1),'soft')
   return
 } else {
   if(n===17)button(actions,'우리 영화 편집하고 틀기',()=>movieOptions(true),'action','film')
   if(n===8)button(actions,'첫 영화 다시 보기',()=>screenFilm('short',render),'action','film')
   button(actions,(n===8||n===17?'이야기만 이어 보기':(n+1)+'화　'+episodes[n].title),()=>jump(n+1),n===8||n===17?'soft':'action','arrow')
 }
 if(n===16&&state.answers[16]===0)button(actions,'사진 산책 열기',()=>go('camera'),'choice','camera')
 if(n>=9&&n<17)button(actions,'나도 해 볼래요',()=>go('daily'),'soft','leaf')
 if(n<9)button(actions,'여기서 잠깐 쉬기',rest,'soft')
}
function rest(){
 const modal=panel('창가에 잠시')
 sound.stop()
 add(modal,'p','모로가 가방을 베고 누워요.\n잎사귀 모자를 눈까지 끌어내리고요.','ticket')
 add(modal,'small',memoryOK?'지금까지 읽은 곳을 기억해 뒀어요.':'이번에는 창이 열려 있는 동안만 기억해요.')
 button(modal,'이어서 보기',()=>{closePanel();sound.begin()},'soft')
}

function captions(fish){
 updateScene()
 const mine=!!fish
 say(page,mine?'같은 장면에 나도 있었어요.\n내 자막에는 뭐라고 쓸까요?':'현관에서 찍은 장면을 다시 봐요.\n모로의 장면에 어떤 자막을 붙일까요?')
 const actions=add(page,'div','','acts')
 function accept(t){if(!t.trim())return input.focus();mine?compare(fish,t.trim()):captions(t.trim())}
 const input=field(actions,mine?'내게 붙일 한 줄':'모로의 한 줄',mine?'나는…':'모로는…')
 const box=mine?details(actions,'예시에서 고르기'):actions
 const examples=mine?['나도 신발 앞까지 갔다.','나는 신발 끈을 가만히 들여다봤다.','나는 고작 신발 앞까지 갔다.']:['모로는 신발 앞까지 갔다.','모로는 배를 한 척 타 보고 왔다.']
 for(let v of examples)button(box,v,()=>{if(mine){input.value=v;box.parentNode.open=false}else accept(v)})
 button(actions,mine?'두 줄 나란히 보기':'내가 쓴 자막 붙이기',()=>accept(input.value),'action')
 button(actions,mine?'비교하지 않을래':'여백으로 남겨 두기',next,'soft')
}
function compare(a,b){
 updateScene()
 const diff=captionDifference(a,b)
 add(page,'div',a+'\n'+b,'ticket')
 say(page,diff?'“‘고작’은 왜 거기만 있어요? 제 쪽에도 붙여 볼까요?”':'“나란히 놓으니 한 장면에 우리 둘 다 나오네요.”',true)
 const acts=stack(page)
 if(diff){
   button(acts,'너한텐 그 말 붙이기 싫어',()=>{
    updateScene();add(page,'div',a+'\n'+b,'ticket')
    say(page,'모로가 지우개를 가운데 놓아요.\n“여기 둘게요. 쓰고 싶으실 때만요.”')
    const choices=stack(page)
    button(choices,'내 자막에서도 두 글자 지우기',()=>{sound.cue('paper');compare(a,b.replace(/고작\s*/,''))})
    button(choices,'그대로 둘게',next,'soft')
   })
   button(acts,'나한테는 달라',()=>{
     updateScene();say(page,'“그렇군요. 그럼 저도 이대로 읽을게요.”',true)
     button(page,'다음 장면',next,'action')
   })
 }else button(acts,'이대로 두기',next,'action')
 button(acts,'다시 쓰기',()=>captions(a),'soft')
 button(acts,'접어 두기',next,'soft')
}
function offerTicket(){
 say(page,state.ticket?'“그날 제게 해 주신 말, 여기 있어요. 표를 뒤집어 볼까요?”':'“여기 빈 표가 하나 있어요.\n배를 두 척 그려도 돼요?”',true)
 const a=stack(page)
 if(state.ticket)button(a,'그날 내 말, 다시 볼래',()=>ticketView(true),'action')
 button(a,state.ticket?'오늘은 펼치지 않을래':'모로에게 연필 건네기',()=>{
   state.answers.ticket12=state.ticket?'closed':'blank';next()
 },state.ticket?'soft':'action')
}
function ticketView(inStory){
 const p=panel('돌아오는 표')
 if(!state.ticket){
    add(p,'h2','접힌 선이 작은 길처럼 남아 있어요.')
    button(p,'4화에서 모로 만나기',()=>{closePanel();jump(4)},'action');return
 }
 add(p,'span','모로에게 건넨 말','eyebrow')
 add(p,'p',state.ticket,'ticket')
 const fieldBack=field(p,'내게도 한 줄 쓴다면','빈칸으로 두어도 돼요.',state.back)
 function done(written=false){
   closePanel()
   if(inStory){
     state.answers.ticket12=!state.ticket?'erased':written===true&&state.back?'written':'read'
     next()
   }
 }
 const actions=stack(p)
 button(actions,'뒷면에 남기기',()=>{state.back=fieldBack.value.trim();save();done(true)},'action')
 button(actions,'그대로 접기',done,'choice')
 button(actions,'표에서 두 문장 지우기',()=>{
  const b=panel('표를 비울까요?')
  button(b,'앞뒤 모두 지우기',()=>{state.back='';state.ticket='';save();done()},'danger')
  button(b,'취소',()=>ticketView(inStory),'soft')
 },'soft')
}
function movieOptions(fromStory){
 const box=panel('우리 영화')
 const options=[['table','책상 위의 빛'],['window','창가의 물그릇'],['park','수국 옆 벤치'],['blank','빈 여백']]
 if(photo)options.unshift(['photo','내가 고른 사진'])
 const cuts=add(box,'div','','pair')
 const im=add(cuts,'img','','banner')
 im.src=art.orange.src;im.style.width='40%';im.alt='귤 뒤 3초'
 add(box,'h3','첫 시도 2초　·　귤 뒤 3초')
 add(box,'p','마지막 장면은 어떤 풍경이 좋을까요?','hint')
 const choose=add(box,'div','','wrap')
 let view=photo?'photo':state.view||(state.answers[9]===0?'table':'blank')
 const thumbnail=add(cuts,'canvas','','edit-thumb')
 thumbnail.width=thumbnail.height=300
 const brush=thumbnail.getContext('2d')
 function showCut(){
   brush.fillStyle='#fffbec';brush.fillRect(0,0,300,300)
   const img=view==='photo'?photo:art[view]
   if(img)brush.drawImage(img,0,0,300,300)
   thumbnail.setAttribute('aria-label',options.find(([k])=>k===view)?.[1]||'빈칸')
 }
 showCut()
 options.forEach(([k,name])=>{
  const b=button(choose,name,()=>{
   view=k;showCut()
   Array.from(choose.children).forEach(c=>c.setAttribute('aria-pressed',b===c))
  },'chip');b.setAttribute('aria-pressed',k===view)
 })
 const a=add(box,'div','','wrap')
 for(let s of [2,4]){
  const b=button(a,s+'초 머물기',()=>{
    state.lastSeconds=s;save()
    Array.from(a.children).forEach(c=>c.setAttribute('aria-pressed',b===c))
  },'chip')
  b.setAttribute('aria-pressed',s===state.lastSeconds)
 }
 if(photo)button(box,'사진 비우기',()=>{photo=null;movieOptions(fromStory)},'soft')
 button(box,'불 끄고 상영하기',()=>{
  if(view!=='photo')state.view=view
  save();closePanel();screenFilm('full',fromStory?render:()=>go('journal'),view)
 },'action','film')
 button(box,'사진 산책에서 한 컷 고르기',()=>{closePanel();go('camera')},'soft')
}
function screenFilm(mode,done,view){
 const reel=makeReel({mode,view,answers:state.answers,seconds:state.lastSeconds,
   interval:state.rhythm||.67,taps:state.taps,photo})
 if(view==='photo')photo=null
 sound.begin()
 if(tab!=='story')go('story')
 playing=true;updateScene()
 $('#undo').disabled=true
 const title=add(page,'div','','reel-title')
 title.append(icon('film'))
 add(title,'span',mode==='silent'?'첫 상영　·　무성 영화':mode==='short'?(reel.silent?'무성 영화':'내가 붙인 발소리'):'두 번째 톡')
 const label=add(page,'div','','cut-title')
 const track=add(page,'div','','reel-track')
 track.setAttribute('aria-hidden','true')
 const fill=add(track,'div')
 for(const shot of reel.shots.slice(1))add(track,'i').style.left=100*shot.at/reel.duration+'%'
 const buttons=add(page,'div','','reel-controls')
 button(buttons,'처음부터',()=>stage.restartFilm(),'','back')
 const pause=button(buttons,'잠시 멈춤',()=>stage.toggleFilm(),'pause')
 function end(){
   if(!playing)return
   playing=false;stage.cancel();scene.classList.remove('movie');done()
 }
 const stop=button(buttons,done===next?'다음 장면':'상영 마치기',end,'')
 stop.id='stopReel'
 function frame(age,hold){
   const shot=shotAt(reel,age)
   if(label.textContent!==shot.caption)label.textContent=shot.caption
   fill.style.transform='scaleX('+age/reel.duration+')'
   const action=hold?'이어 보기':'잠시 멈춤'
   if(pause.textContent!==action)pause.textContent=action
   $('#picture').setAttribute('aria-label',action)
 }
 stage.movie({...reel,onEnd:end,onFrame:frame})
}
async function boot(){
 const keys=['window','orange','door','park','table','moro','bench',...Array.from({length:6},(_,i)=>'moro-'+i)]
 for(const [i,key] of ['satchel','thread','pencil','cloth'].entries()){
   const img=art[key]=new Image()
   img.src=asset('assets/ui/prop-'+i+'.webp')
 }
 for(let key of keys){
  const img=art[key]=new Image()
  img.src=asset('assets/art/'+key+'.webp')
 }
 const data=await (await fetch('./src/episodes.json')).json()
 episodes=data
 episodes[3].choices.push(['연습','“이상하다. 그건 지금 좀 해 보고 싶어요. 저 연필로 먼저 해 봐도 돼요?”'],['높이','“네. 이쪽에선 그냥 집인데, 저쪽에선 벽이잖아요.”'],['내 말','“잠깐만요. 그 말, 물속으로 들어가기 전에 한 번만 더 생각할래요.”'])
 state=load();sync();warning()
 await Promise.all(Object.values(art).map(a=>a.decode().catch(()=>{assetError=true;warning()})))
 stage=theatre($('#stage'),art,sound)
 openCamera=photoStudio(art,sound,()=>state.preferences.still,pic=>{
   photo=pic;movieOptions(tab==='story')
 })
 nav();go('story')
 motion.addEventListener?.('change',event=>{
   state.preferences.still=event.matches;sync();save();if(tab==='story'){if(playing){stage.cancel();playing=false;sound.stop()}render()}
 })
 if(!window.MoroAndroid&&'serviceWorker' in navigator&&isSecureContext)
   navigator.serviceWorker.register('./sw.js').catch(()=>{})
}
boot().catch(err=>{
 console.error(err);notice.hidden=false
 notice.textContent='장면을 열지 못했어요. 앱을 다시 열거나 연결을 확인해 주세요.'
})
