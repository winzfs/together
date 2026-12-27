import { direct } from './game/director.js'
export const storageKey='sori.moro.v1'
export const fresh=(reduce=false)=>({
  position:{n:1,i:0}, answers:{}, ticket:'', back:'', watched:[], goal:'', intention:null,
  entries:[], taps:2, lastSeconds:2,
  preferences:{sound:true,music:54,effects:64,still:reduce}
})
export function buildPages(e, answer, memory) {
  const pages=[]
  const paragraphs=(s,part)=>s.split('\n\n').forEach(block=>{
    let chunks=block.split(/\n(?=@“)/)
    for(let line of chunks)pages.push({text:line.replace(/^@/gm,''),voice:line.startsWith('@'),part})
  })
  const n=e.n
  if(n===12)return direct(n,[{part:'subtitles',text:'현관에서 찍은 장면을 다시 봐요.'},{part:'ticket',text:'노란 가방에서 종이 한 귀퉁이가 삐져나와요.'},{part:'end',text:'모로가 내 쪽으로 연필을 밀어 줘요.\n“천천히요. 전 잠깐 저쪽 보고 있을게요.”'}])
  paragraphs(e.pre,'lead')
  pages.at(-1).part='ask'
  const reply=e.choices[answer]?.[1]
  if(reply)pages.push({part:'response',voice:true,text:reply})
  else if(n===4)pages.push({part:'response',text:'모로가 천천히 실을 풀어요.\n“그럼 길이만 좀 재 볼게요.”'})
  let after=e.post
  if(n===4&&answer===-1)after='모로가 글씨 없는 표를 접어요.\n접힌 선이 작은 길처럼 남아요.'
  if(n===17&&memory[6]!==0)after=after.split('\n\n')[0]+'\n\n'+(memory[6]===1?
    '@“그날 실 끝을 잡아 주셨잖아요.”\n@“한 번도 안 당겼는데, 저 실만 보면 마음이 놓여요.”':
    '@“저 조그만 점이 제 첫 발자국이에요. 놓칠 뻔했어요.”')
  paragraphs(after,'tail')
  pages.at(-1).part='end'
  direct(n,pages)
  // Use scene keys so editing a sentence cannot accidentally break a callback.
  for(const v of e.variants??[]){
    const choice=v.episode===n?answer:memory[v.episode]
    if((choice??-1)===v.answer)pages.find(p=>p.beat===v.beat).text=v.text
  }
  if(n===17)for(const p of pages)p.cup=memory[9]===0
  return pages
}
export function captionDifference(a,b){
  const clean=t=>t.replace(/[\s.。]/g,'')
  return clean(a)==='모로는신발앞까지갔다'&&clean(b)==='나는고작신발앞까지갔다'
}
export const works=[
 ['빛 한 점','지금 보이는 곳에 잠깐 눈길을 두기','그대로 있는 자리에서 보이는 색 하나를 골라요.'],
 ['한 가지 소리','가까운 소리를 한 번 들어 보기','소리가 불편하면 가까운 물건의 모양을 봐요.'],
 ['그늘 하나','컵이나 이불 근처에서 그늘 찾기','눈만 살짝 돌리거나 상상해도 돼요.'],
 ['문이 있는 쪽','문 쪽으로 눈길을 한 번 주기','지금 있는 자리에서 방향만 짐작해도 돼요.'],
 ['한 켤레','지나갈 때 신발 한 짝 바라보기','방에서 신고 싶은 신발을 떠올려도 돼요.'],
 ['손잡이의 빛','문 가까이에 가서 손잡이 살펴보기','손을 대지 않아도 돼요.'],
 ['손끝','원한다면 손잡이에 손 대 보기','열고 싶은 마음이 없으면 그대로 놓아요.'],
 ['빛 한 줄','안전한 때에 문을 살짝 열고 닫기','집 안팎이 불편하거나 안전하지 않으면 다른 걸 골라요.'],
 ['돌아볼 자리','집 문밖에서 집 쪽을 돌아보기','안쪽에서 문을 보는 쪽을 골라도 돼요.'],
 ['건물 입구','건물 출입구 가까이 가 보기','문을 지나갈지 그곳에서 정해도 돼요.'],
 ['바람이 드는 곳','건물 밖의 바람이나 빛 느끼기','이동 중에는 휴대폰을 내려놓고 안전한 곳에 멈춰요.'],
 ['내가 고른 풍경','마음이 가는 가까운 곳에 들르기','편안한 곳에 멈춰서 기억하고 싶은 한 가지를 골라요.'],
 ['같이 볼 사람','믿는 사람과 나눌 장면 고르기','보내지 않고 그 사람만 떠올려도 돼요.']
]
export const suggested=[0,0,1,0,2,1,2,1,0,3,4,4,5,8,9,11,12,0]
export function localDay(date=new Date()){
  return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('. ')
}
