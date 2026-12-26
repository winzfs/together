import { artIcon } from './game/illustrations.js'
import { background } from './game/director.js'
import { $,icon,add,button,field,panel,closePanel,say,details,row,stack } from './ui.js'
import { fresh,storageKey,buildPages,captionDifference } from './model.js'
import { daily,journal } from './daily.js'
import { soundtrack } from './sound.js'
import { theatre } from './stage.js'
import { photoStudio } from './camera.js'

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
 const box=panel('두 번째 톡')
 box.className='reels'
 add(box,'p','어느 장면이든 먼저 읽어도 돼요. 실제 활동을 하지 않아도 마지막까지 볼 수 있어요.','hint')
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
   if(state.watched.includes(ch.n))b.classList.add('read')
   if(ch.n===state.position.n)b.setAttribute('aria-current','step')
 }
}
function nav(){
 $('#index').prepend(artIcon('board'))
 labels=[['story','이야기','book'],['daily','작은 걸음','leaf'],['camera','사진 산책','camera'],['journal','기록장','journal']]
 for(const [key,text,ic] of labels){
   const b=button($('#nav'),text,()=>go(key),'');b.dataset.tab=key;b.prepend(artIcon(ic))
 }
 $('#settings').append(icon('settings'));$('#settings').onclick=settings
 $('#index').onclick=$('#chapters').onclick=contents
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
   else if(playing)$('#page .soft').click()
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
// Reserve the controls' actual height. Long text and large accessibility fonts can still scroll.
function fit(){
 if(!state)return // fonts.ready and viewport changes can precede the episode fetch
 const picture=$('#picture')
 if(tab!=='story'||matchMedia('(min-width:865px)').matches){picture.style.removeProperty('--fit');return}
 page.classList.toggle('tight',page.querySelectorAll('button').length>2||!!page.querySelector('input,.long,.ticket'))
 const css=getComputedStyle($('#panel')),gap=parseFloat(getComputedStyle(page).rowGap)
 const content=Array.from(page.children).reduce((sum,a)=>sum+a.offsetHeight,0)+gap*Math.max(0,page.children.length-1)
 const frame=['marginTop','marginBottom','borderTopWidth','borderBottomWidth','paddingTop','paddingBottom']
   .reduce((sum,prop)=>sum+parseFloat(css[prop]),0)
 const needed=frame+$('.topline').offsetHeight+content+5
 const available=window.innerHeight-$('#nav').offsetHeight-notice.offsetHeight-needed
 const zoom=state.position.n<=6?1.26:1.14
 picture.style.setProperty('--fit',Math.floor(Math.min(picture.clientWidth*zoom,window.innerHeight*.68,Math.max(210,available)))+'px')
}
new MutationObserver(fit).observe(page,{childList:true,subtree:true})
document.fonts?.ready.then(fit)
window.addEventListener('resize',fit)
page.addEventListener('toggle',fit,true)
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
 updateScene()
 const chapters=$('#chapters')
 chapters.replaceChildren(artIcon('star'))
 add(chapters,'span',String(n).padStart(2,'0')+'화','number')
 add(chapters,'b',e.title)
 const steps=$('#steps')
 steps.replaceChildren()
 const total=pages.length+(n!==12&&!pages.some(p=>p.part==='response')&&state.answers[n]===undefined?1:0)
 steps.setAttribute('aria-label',(i+1)+' / '+total)
 add(steps,'span',(i+1)+' / '+total,'count')
 for(let k=0;k<total;k++)add(steps,'i','',k===i?'now':k<i?'past':'')
 $('#undo').disabled=i===0
 $('#picture').setAttribute('aria-label',n===1&&!i?'한 방울 떨어뜨리기':v.beat==='roll'?'연필을 끌어 보세요. 아래 조절 막대로도 움직일 수 있어요.':'모로에게 인사하기')
 stage.show(n,v,state.answers[n],state.preferences,state.taps,state.rhythm||.67)
 if(n===12&&i===0)return captions()
 if(n===12&&i===1)return offerTicket()
 say(page,v.text,v.voice)
 const actions=add(page,'div','','acts')
 if(v.part==='ask'){options(e,actions);return}
 if(v.part==='end'){
    if(!state.watched.includes(n)){state.watched.push(n);save()}
    return finish(e,actions)
 }
 if(n===2&&i===1)button(actions,'가방 안을 들여다보기',bag,'choice')
 if(n===5&&i===0){
    const label=add(actions,'label','그릇','thread')
    const slider=add(label,'input');slider.setAttribute('aria-label','실을 풀거나 당겨 연필 움직이기');slider.type='range';slider.min=0;slider.max=100;slider.value=0
    add(label,'span','창턱')
    stage.bindSlider(slider)
    slider.oninput=()=>{stage.scrub(slider.value/100)}
    slider.onchange=()=>{sound.begin();sound.cue('paper')}
    button(actions,'연필 다시 굴리기',()=>{slider.value=0;stage.effect('roll')},'choice')
 }
 if(v.beat==='walk')button(actions,'귤 뒤로 한 번 더',()=>stage.effect('walk'),'choice')
 if(v.beat==='turn')button(actions,'종이 문 다시 열어 보기',()=>stage.effect('turn'),'choice')
 if(v.beat==='answer')button(actions,'한 번 더 들어 보기',()=>stage.effect('answer'),'choice','drop')
 if(n===7&&i===2)button(actions,'다시 한번 폴짝',()=>stage.effect('hop'),'choice')
 if(n===15&&i===0)button(actions,'영화 한 칸으로 바라보기',()=>stage.effect('frame'),'choice','film')
 if(n===16&&i===0)button(actions,'이 장면에 모로 놓기',()=>go('camera'),'choice','camera')
 let label='다음 장면',ic='arrow'
 if(n===1&&!i){label='한 방울, 톡';ic='drop'}
 if(n===5&&i===1)label='하나, 둘…'
 if(n===7&&i===1)label='모로가 정할 때까지 기다리기'
 if(n===18&&v.text==='톡.')ic='drop'
 const advance=button(actions,label,next,'action',ic)
 advance.dataset.advance='true'
 if(ic==='arrow'){
   advance.querySelector('svg').remove()
   advance.append(artIcon('star'))
 }
 if(actions.childElementCount===1&&!playing){
   actions.classList.add('turn-page')
   if(n!==1||i>1)actions.prepend(artIcon('boat'))
 }
 if(n===1&&i===0)button(actions,'조용히 바라보기',()=>{state.preferences.sound=false;sync();next()},'soft','off')
 if(n===1&&i===1)button(actions,'한 번 더 보기',()=>stage.effect('rain'),'soft','back')
}
function bag(){
 const box=panel('모로의 가방')
 const stuff=[['실 한 타래','“다 풀면 저 귤까지 닿을까요?”'],['연필 한 토막','“들고 다닐 수 있을 만큼 짧아질 때까지 기다렸어요.”'],['손수건','“제일 많이 썼어요. 접었다 펴는 데요.”']]
 const p=add(box,'p','가방에서 꺼내 보고 싶은 걸 골라요.','ticket')
 const group=add(box,'div','','wrap')
 for(const [thing,line] of stuff)button(group,thing,()=>{p.textContent=line;sound.cue('paper')},'chip')
 button(box,'가방 여미기',()=>{closePanel();next()},'action')
}
function respond(n,k,label=''){
 state.answers[n]=k
 if(n===4)temporary=k===-1?'':label
 if(n===8&&k===-1){state.taps=2;state.rhythm=.67}
 if(n===8&&k!==-1){
   state.taps=k===0?2:1
 }
 next()
}
function options(e,actions){
 const n=e.n
 for(const [k,[label]] of e.choices.slice(0,2).entries()){
  button(actions,label,()=>{if(n===8)state.rhythm=.67;respond(n,k,label)})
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
        button(m,'어디가 제일 걱정돼?',()=>{closePanel();render()})
        button(m,'그럼 연필로 먼저 해 보자',()=>{closePanel();respond(4,2,'그럼 연필로 먼저 해 보자')},'soft')
     })
   }
   const input=field(p,'내 말로 건네기','모로에게 해 주고 싶은 말')
   button(p,'말 건네기',()=>{if(input.value.trim())respond(4,4,input.value.trim());else input.focus()},'action')
 }
 if(n===8)button(actions,'직접 박자 찍기',rhythm,'choice')
 button(actions,'말없이 곁에 있기',()=>respond(n,-1),'soft')
}
function rhythm(){
 const p=panel('발소리 붙이기')
 const hint=add(p,'p','한 번 또는 두 번, 간격은 마음대로.','hint')
 let first=0,hits=0,interval=0
 button(p,'톡',()=>{
   sound.cue('step')
   if(hits===2)hits=0
   if(!hits){first=performance.now();hint.textContent='톡.'}
   else{interval=Math.min(1.1,Math.max(.1,(performance.now()-first)/1000));hint.textContent='톡.　톡.'}
   hits++
 },'action')
 button(p,'이 소리 쓰기',()=>{
  if(!hits){hint.textContent='위의 톡을 한 번 눌러 보세요.';return}
  state.rhythm=interval||.46
  closePanel();respond(8,hits===2?0:1)
 },'soft')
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
 if(n===3&&state.answers[3]!==-1)button(actions,'네가 가고 싶다는 건, 몇 번이든 믿어',()=>jump(4),'action')
 else if(n===18){
   button(actions,'우리 영화 다시 보기',()=>movieOptions(true),'action','film')
   button(actions,'기록장으로',()=>go('journal'))
   button(actions,'창가로 돌아가기',()=>jump(1),'soft')
   return
 } else {
   if(n===17)button(actions,'우리 영화 편집하고 틀기',()=>movieOptions(true),'action','film')
   if(n===8)button(actions,'첫 영화 3초 상영',()=>movie(true,true),'action','film')
   button(actions,(n===8||n===17?'이야기만 이어 보기':(n+1)+'화　'+episodes[n].title),()=>jump(n+1),n===8||n===17?'soft':'action','arrow')
 }
 if(n===16)button(actions,'사진 산책 열기',()=>go('camera'),'choice','camera')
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
 say(page,mine?'이번엔 영화 속 내 차례예요.\n“여긴 뭐라고 쓸까요?”':'영화 속 두 사람이 현관까지 다녀왔어요.\n모로에게 자막 한 줄을 붙여요.')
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
 say(page,diff?'“이 두 글자, 제 쪽에도 붙여 볼까요?”':'“나란히 놓으니 한 장면에 우리 둘 다 나오네요.”',true)
 const acts=stack(page)
 if(diff){
   button(acts,'너한텐 그 말 붙이기 싫어',()=>{
    updateScene();add(page,'div',a+'\n'+b,'ticket')
    say(page,'모로가 지우개를 가운데 놓아요.\n“그럼 여기 둘게요.”')
    const choices=stack(page)
    button(choices,'내 자막에서도 두 글자 지우기',()=>{sound.cue('paper');compare(a,'나는 신발 앞까지 갔다.')})
    button(choices,'그대로 둘게',next,'soft')
   })
   button(acts,'나한테는 달라',()=>{
     updateScene();say(page,'“그렇구나. 그쪽 자막은 제가 손대지 않을게요.”',true)
     button(page,'다음 장면',()=>jump(12,2),'action')
   })
 }else button(acts,'이대로 두기',next,'action')
 button(acts,'다시 쓰기',()=>captions(a),'soft')
 button(acts,'접어 두기',next,'soft')
}
function offerTicket(){
 say(page,state.ticket?'“그날 적은 표요. 뒷면이 비었어요.\n한번 볼래요?”':'“여기 빈 표가 하나 있어요.\n배를 두 척 그려도 돼요?”',true)
 const a=stack(page)
 if(state.ticket)button(a,'그날 내 말, 다시 볼래',()=>ticketView(true),'action')
 button(a,state.ticket?'오늘은 펼치지 않을래':'모로에게 연필 건네기',next,state.ticket?'soft':'action')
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
 function done(){closePanel();if(inStory)next()}
 const actions=stack(p)
 button(actions,'뒷면에 남기기',()=>{state.back=fieldBack.value.trim();save();done()},'action')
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
 for(let k of ['orange','table']){let im=add(cuts,'img','','banner');im.src=art[k].src;im.style.width='40%';im.alt=k==='orange'?'귤 뒤 3초':'걸음 소리 2초'}
 add(box,'h3','귤 뒤 3초　·　발걸음 2초')
 add(box,'p','마지막 장면은 어떤 풍경이 좋을까요?','hint')
 const choose=add(box,'div','','wrap')
 let view=photo?'photo':state.view||(state.answers[9]===1?'blank':'table')
 options.forEach(([k,name])=>{
  const b=button(choose,name,()=>{
   view=k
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
  save();closePanel();movie(fromStory,false,view)
 },'action','film')
 button(box,'사진 산책에서 한 컷 고르기',()=>{closePanel();go('camera')},'soft')
}
function movie(fromStory,short=false,view='table'){
 sound.begin()
 if(tab!=='story')go('story')
 playing=true;updateScene()
 $('#undo').disabled=true
 say(page,short?'모로의 첫 영화\n〈귤 한 개 너비〉':'모로와 내가 만든 영화\n〈두 번째 톡〉')
 function end(){
   if(!playing)return
   playing=false;stage.cancel()
   if(fromStory)render();else go('journal')
 }
 stage.movie({seconds:state.lastSeconds,taps:state.taps,interval:state.rhythm||.67,photo:view==='photo'?photo:null,view,short,onEnd:end})
 if(view==='photo')photo=null
 button(page,'상영 마치기',()=>{sound.stop();end()},'soft')
}
async function boot(){
 const keys=['window','orange','door','park','table','moro','bench',...Array.from({length:6},(_,i)=>'moro-'+i)]
 for(let key of keys){
  const img=art[key]=new Image()
  img.src=asset('assets/art/'+key+'.webp')
 }
 const data=await (await fetch('./src/episodes.json')).json()
 episodes=data
 episodes[3].choices.push(['연습','“이상하다. 그건 지금 좀 해 보고 싶어요. 저 연필로 먼저 해 봐도 돼요?”'],['높이','“네. 이쪽에선 그냥 집인데, 저쪽에선 벽이잖아요.”'],['내 말','“잠깐 옆에 앉아 있을래요?”'])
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
