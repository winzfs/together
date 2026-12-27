import {add,button} from '../ui.js'

const directions={
 pencil:{
   range:['그릇','창턱','실을 풀거나 당겨 연필 움직이기'],
   play:['연필 내려 보내기','연필 감아 올리기'],
   halfway:'톡. 연필이 창턱에 닿았어요.\n이제 실을 감아 볼까요?',
   end:'연필 끝이 그릇에 툭 부딪혔어요.\n모로가 그 자리를 가만히 만져 봐요.'
 },
 lower:{
   range:['그릇','창턱','모로를 내려 보내기'],
   play:['실 천천히 풀기'],
   end:'두 발이 창턱에 닿았어요.\n잠깐, 실이 팽팽해졌어요.',
   next:'신호 확인하기'
 },
 raise:{
   range:['그릇','창턱','모로를 감아 올리기'],
   play:['실 감아 올리기'],
   end:'찰랑. 모로의 꼬리가 물에 닿자\n팽팽하던 실이 느슨해져요.'
 },
 rewind:{
   range:['처음','끝','거꾸로 돌려 첫 발자국 찾기'],reverse:true,
   play:['영화 되감기'],end:'모로의 첫발이 창턱에 닿는 순간이에요.',next:'여기서 멈추기'
 },
 erase:{
   range:['왼쪽','오른쪽','표에서 바다 지우기'],
   play:['바다 두 글자 지우기'],end:'사각사각. 표 한 장에 빈자리가 생겼어요.'
 },
 hello:{play:['모로와 함께 톡'],end:'톡.\n둘이서 귀를 바짝 대고 기다려요.',next:'왼쪽 씨의 대답 기다리기'},
 touch:{play:['손잡이에 손 얹기'],end:'손끝에 작은 빛이 걸렸어요.\n문은 가만히 있어요.'},
 door:{
   range:['닫기','열기','종이 문을 열고 닫기'],
   play:['종이 문 열기','살며시 닫기'],
   halfway:'길게 들어온 빛이 모로의 발등에 닿아요.\n손잡이를 천천히 되돌려 봐요.',
   end:'딸깍. 문이 제자리에 꼭 맞게 닫혔어요.'
 },
 knock:{play:['이쪽에서도 톡'],end:'내가 두드린 자리에서 작은 울림이 번져요.\n모로가 이쪽으로 귀를 기울여요.'}
}
export function interactionPanel(stage,actions,line,next,picture){
 const {kind}=stage.gesture()
 const d=directions[kind],original=line.textContent
 let slider,done=false
 if(d.range){
   const [from,to,label]=d.range
   const bar=add(actions,'label',from,'thread')
   slider=add(bar,'input')
   slider.setAttribute('aria-label',label)
   slider.type='range';slider.min=0;slider.max=100
   slider.oninput=()=>stage.setPosition(d.reverse?1-slider.value/100:slider.value/100)
   add(bar,'span',to)
 }
 const row=add(actions,'div','','hands')
 const main=button(row,'',()=>done?next():stage.playGesture(),'action')
 const alt=button(row,'',()=>done?stage.resetGesture():next(),'soft')
 function change(node,text){if(node.textContent!==text)node.textContent=text}
 stage.bindGesture(s=>{
   done=s.done
   if(slider)slider.value=Math.round(100*(d.reverse?1-s.value:s.value))
   change(line,done?d.end:s.leg?d.halfway:original)
   change(main,done?(d.next||'다음 장면'):s.running?'여기서 멈추기':d.play[s.leg])
   change(alt,done?'다시 해 보기':'장면 넘기기')
   picture.setAttribute('aria-label',done?'다시 해 보기':main.textContent)
   actions.dataset.motion=done?'done':s.running?'moving':'ready'
 })
}
