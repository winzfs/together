import {artIcon} from './game/illustrations.js'
import {add,field,button,row,stack,details,panel,closePanel} from './ui.js'
import {works,localDay,suggested} from './model.js'

export function daily(data,save,go,image,screen,artist){
  const intention=data.intention
  let index=intention?.index??suggested[data.position.n-1]??0
  const p=screen
  function draw(){
    p.replaceChildren(artIcon(index<3?'orange':index<9?'leaf':'basket'))
    add(p,'span','내가 고르는 오늘의 장면','eyebrow')
    add(p,'h1','작은 걸음')
    const [name,task,hint]=works[index]
    const pick=intention?.index===index?intention:null
    const fig=add(p,'img','','banner')
    fig.alt='';fig.src=image(index<3?'table':index<10?'door':'park')
    if(data.goal)add(p,'div','다시 만나고 싶은 것　·　'+data.goal,'mini')
    add(p,'span',pick?'정해 둔 일　·　'+name:name,'eyebrow')
    add(p,'h2',task)
    add(p,'p',hint,'hint')
    if(pick?.when)add(p,'p',pick.when,'ticket')
    const acts=stack(p)
    button(acts,'내가 해 본 만큼 남기기',record,'action')
    const group=add(acts,'div','','pair')
    button(group,'더 작게',()=>{
      if(index===0){const a=panel('여기서 잠시');add(a,'h2','오늘은 그대로 있어도 돼요.');button(a,'이야기로 돌아가기',()=>{closePanel();go('story')},'action');return}
      index=index===12?0:index-1;draw()
    })
    button(group,'다른 일 고르기',list)
    button(acts,pick?'계획 바꾸기':'다음에 해 볼 때 정하기',plan,'soft')
    if(pick)button(acts,'이 계획 지우기',()=>{data.intention=null;save();go('daily')},'soft')
    add(p,'hr')
    row(p,data.goal?'내가 원한 장면 바꾸기':'내가 원하는 장면 찾기',goal)
    button(p,'오늘은 이야기만 볼래요',()=>go('story'),'soft')
    add(p,'small','현관이나 바깥이 안전하지 않다면 지금 있는 곳에서 할 수 있는 걸 골라요. 움직일 땐 화면을 내려놓아요.')
  }
  function list(){
    const root=panel('어느 쪽이 편해요?')
    add(root,'p','순서는 없어요. 이동과 만남도 따로 고를 수 있어요.','hint')
    const list=add(root,'div','','list')
    works.forEach(([name,task],i)=>{
      if([0,3,8,12].includes(i))add(list,'span',({0:'있는 자리에서',3:'집 안에서',8:'원하는 날, 바깥으로',12:'누군가와'})[i],'eyebrow')
      row(list,task,()=>{index=i;closePanel();draw();window.scrollTo(0,0)})
    })
  }
  function goal(){
    const root=panel('다시 만나고 싶은 것')
    add(root,'h2','요새 문득 생각나는 게 있어요?')
    const x=field(root,'내가 좋아하는 것','빵집을 지날 때 나는 냄새',data.goal)
    const chips=add(root,'div','','wrap')
    for(const label of ['나무 그늘','빵 냄새','밤공기','아직 모르겠어'])button(chips,label,()=>{x.value=label},'chip')
    const acts=stack(root)
    button(acts,'기억해 두기',()=>{data.goal=x.value.trim();save();closePanel();draw()},'action')
    button(acts,'비워 두기',()=>{data.goal='';save();closePanel();draw()},'soft')
  }
  function plan(){
    const root=panel('계획 한 줄')
    add(root,'h2',works[index][1])
    const when=field(root,'언제 해 보고 싶어요?','다음에 물을 마시러 갈 때',intention?.index===index?intention.when:'')
    const predict=field(root,'예상하는 일 한 가지 · 선택','무엇이 마음에 걸리나요?',intention?.index===index?intention.predict:'')
    add(root,'p','이 기기에 한 가지 계획을 두고 언제든 바꿔요. 따로 알림을 보내지 않아요.','hint')
    button(root,'이 계획으로 정하기',()=>{
      data.intention={index,when:when.value.trim(),predict:predict.value.trim()};save();closePanel();go('daily')
    },'action')
  }
  function record(){
    const root=panel('내가 해 본 만큼')
    const select=add(add(root,'label','실제로 해 본 일'),'select')
    works.forEach(([_,task],i)=>{const option=add(select,'option',task);option.value=i})
    select.value=index
    const how=add(add(root,'label','오늘의 느낌'),'select')
    for(const v of ['그대로 둘래','생각과 달랐어','편했어','조금 버거웠어','잘 모르겠어'])add(how,'option',v)
    const pred=add(root,'div')
    function sync(){pred.replaceChildren();if(+select.value===intention?.index&&intention.predict)add(pred,'div','내가 예상한 일\n'+intention.predict,'ticket')}
    select.onchange=sync;sync()
    const memo=field(root,'기억에 남은 장면 · 선택','실제로 어떤 일이 있었나요?')
    add(root,'p','내가 직접 남기는 생활 기록이에요. 내 기기에만 저장해요.','hint')
    button(root,'기록장에 남기기',()=>{
      const task=Number(select.value)
      const match=task===intention?.index
      data.entries.unshift({day:localDay(),index:task,mood:how.value,memo:memo.value.trim(),prediction:match?intention.predict:''})
      if(match)data.intention=null
      save();closePanel();go('journal')
    },'action')
    button(root,'기록 없이 마치기',()=>{closePanel();go('story')},'soft')
  }
  draw()
}
export function journal(data,save,go,screen,film,showTicket){
 const p=screen
 p.append(artIcon('journal'))
 add(p,'span','나만 보는 기록','eyebrow')
 add(p,'h1','기록장')
 const list=add(p,'div','','list')
 row(list,'우리 영화 상영하기',film).prepend(artIcon('board'))
 row(list,'돌아오는 표',showTicket).prepend(artIcon('boat'))
 add(p,'h2','내가 남긴 날')
 if(!data.entries.length){
   add(p,'p','아직 비어 있어요. 작은 걸음에서 직접 남긴 장면이 여기에 모여요.','hint')
   button(p,'작은 걸음 보기',()=>go('daily'),'choice','leaf')
 }
 data.entries.forEach((entry,i)=>{
   const line=add(p,'div','','entry')
   add(line,'span',entry.day,'eyebrow')
   add(line,'h3',works[entry.index][1])
   if(entry.prediction)add(line,'p','예상 · '+entry.prediction,'mini')
   if(entry.memo)add(line,'p',entry.memo)
   if(entry.mood!=='그대로 둘래')add(line,'p',entry.mood,'hint')
   if(entry.mood==='조금 버거웠어')add(line,'small','오늘은 여기서 쉬어요. 안전한 곳으로 돌아가거나 믿는 사람에게 도움을 청해도 돼요.')
   button(line,'이 기록 지우기',()=>{
    const popup=panel('이 기록을 지울까요?')
    button(popup,'지우기',()=>{data.entries.splice(i,1);save();closePanel();go('journal')},'danger')
    button(popup,'취소',closePanel,'soft')
   },'')
 })
 add(p,'small','이 브라우저의 저장 공간을 지우면 기록도 사라져요.')
}
