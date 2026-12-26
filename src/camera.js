export function photoStudio(art,sound,reduced,forFilm) {
const $=s=>document.querySelector(s)
const clip=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),smooth=t=>t*t*(3-2*t)
const photo=$('#photo'),pctx=photo.getContext('2d',{alpha:false}),vdo=$('#video'),cam=$('#cam'),tip=$('#tip')
const roster=['산책','조심조심','미소','깜짝','폴짝'].map((label,i)=>{
 const img=[art.moro,art['moro-0'],art['moro-1'],art['moro-2'],art['moro-5']][i]
 return [label,0,0,img.naturalWidth,img.naturalHeight,.984,img]
})
const ideas=['그릇 밖으로 폴짝.<br>작은 발이 두 개나 있네요.','창가의 귤이랑<br>누가 더 클까요?','벤치에 앉으니<br>수국이 눈높이에 와요.','잎사귀 하나면<br>작은 돗자리가 되겠어요.','컵 하나 옆에 두니<br>제법 큰 탑 같아요.','빛이 드는 곳에 놓으면<br>그림자는 어디로 갈까요?']
const bench=art.bench,sample=art.window
let who=0,idea=0,from=sample,dir=1,hold=false,pos=[.18,.918],media=null,token=0,raf=0,entered=0,arriving=false,shutter=false
function character(g,idx,x,y,size,face,shadow=true){
 const [n,sx,sy,w,h,base]=roster[idx],img=roster[idx][6]
 if(!img.complete||!img.naturalWidth)return
 const scale=size/Math.max(w,h)
 g.save();g.translate(x,y);g.scale(face*scale,scale)
 if(shadow){
  const r=w*.44,grad=g.createRadialGradient(0,0,0,0,0,r)
  grad.addColorStop(0,'rgba(39,36,20,.39)');grad.addColorStop(1,'rgba(39,36,20,0)')
  g.save();g.scale(1,.164);g.fillStyle=grad;g.fillRect(-r,-r,2*r,2*r);g.restore()
 }
 g.drawImage(img,sx,sy,w,h,-w/2,-h*base,w,h)
 g.restore()
}
function buddyList(){
 const list=$('#buddies');list.innerHTML=''
 roster.forEach((p,i)=>{
 const b=document.createElement('button'),box=document.createElement('canvas')
 box.width=box.height=160
 b.setAttribute('aria-label',p[0]);b.setAttribute('aria-pressed',i===who);b.append(box)
 character(box.getContext('2d'),i,80,80+(p[5]-.5)*p[4]*145/Math.max(p[3],p[4]),145,1,false)
 b.onclick=()=>{arriving=false;who=i;list.querySelectorAll('button').forEach((o,j)=>o.setAttribute('aria-pressed',i===j));if(idea===0)setIdea(1);redraw()}
 list.append(b)
 })
}
function setIdea(i){
 idea=i;$('#poem').innerHTML=ideas[i]
 if(from===sample||from===bench){
   let next=(i===2||i===3)?bench:sample
   if(from!==next){arriving=false;from=next;pos=from===bench?[.64,.70]:[.185,.937];dir=1}
   $('#kind').textContent=from===bench?'연습 · 공원':'연습 · 창가'
   redraw()
 }
}
function redraw(){
 if(!cam.open||(!from.complete&&from instanceof HTMLImageElement))return
 const g=pctx,S=photo.width,w=from.videoWidth||from.naturalWidth||from.width,h=from.videoHeight||from.naturalHeight||from.height,side=Math.min(w,h)
 if(!w||!h)return
 g.imageSmoothingQuality='high'
 g.drawImage(from,(w-side)/2,(h-side)/2,side,side,0,0,S,S)
 let f=Number($('#size').value)/100
 const [n,a,b,sw,sh,foot]=roster[who],k=f/Math.max(sw,sh),half=sw*k/2
 pos[0]=clip(pos[0],half+.005,1-half-.005);pos[1]=clip(pos[1],sh*k*foot+.01,1-sh*k*(1-foot)-.01)
 let x=pos[0],y=pos[1]
 if(arriving){
  let t=clip((performance.now()-entered)/920)
  if(t>=1)arriving=false
  if(t<.8){
   let q=t/.8
   x=.497+(x-.497)*q;y=.653+(y-.653)*q-.23*4*q*(1-q)
   f*=.22+.78*smooth(q*1.32)
  }else{let d=(t-.8)*5;y-=.021*4*d*(1-d)}
 }
 character(g,who,x*S,y*S,S*f,dir,!arriving)
}
function loopCam(){
 cancelAnimationFrame(raf);redraw()
 if(cam.open&&(media||arriving))raf=requestAnimationFrame(loopCam)
}
function stopCam(){
 token++;cancelAnimationFrame(raf);if(media)media.getTracks().forEach(t=>t.stop());media=null
 vdo.srcObject=null;$('#use').textContent='카메라 켜기'
}
function backToSample(){
 stopCam();arriving=false;from=sample;setIdea(who===0?0:1);tip.textContent='원하는 곳에 톡 놓거나 끌어 보세요.';redraw()
}
function openCamera(){

 sound.hush(true);stopCam();entered=performance.now()
 from=sample;who=0;dir=1;pos=[.185,.937];$('#size').value='25';arriving=!reduced()
 setIdea(0);tip.textContent='원하는 곳에 톡 놓거나 끌어 보세요.';$('#kind').textContent='연습 · 창가'
 cam.showModal();cam.scrollTop=0;buddyList();loopCam()

}

$('#back').onclick=()=>cam.close()
cam.onclose=()=>{hold=false;sound.hush(false);stopCam();arriving=false;from=sample;$('#pick').value='';pctx.clearRect(0,0,1200,1200)}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&cam.open&&(media||vdo.srcObject))backToSample()})
window.addEventListener('pagehide',stopCam)
window.addEventListener('moro-pause',()=>{if(cam.open&&media)backToSample()})
$('#suggest').onclick=()=>setIdea(from===sample||from===bench?(idea===3?1:idea+1):(idea===2?3:idea===3?4:idea===4?5:2))
$('#cent').onclick=()=>{arriving=false;pos=[.5,.62];redraw()}
$('#flip').onclick=()=>{arriving=false;dir=-dir;redraw()}
$('#size').oninput=()=>{arriving=false;redraw()}
const place=e=>{const r=photo.getBoundingClientRect();pos=[(e.clientX-r.x)/r.width,(e.clientY-r.y)/r.height];arriving=false;redraw()}
photo.onpointerdown=e=>{if(!e.isPrimary)return;hold=true;photo.setPointerCapture(e.pointerId);place(e)}
photo.onpointermove=e=>{if(hold&&e.isPrimary)place(e)}
photo.onpointercancel=photo.onpointerup=photo.onlostpointercapture=()=>hold=false
photo.onkeydown=e=>{const d={ArrowLeft:[-.02,0],ArrowRight:[.02,0],ArrowUp:[0,-.02],ArrowDown:[0,.02]}[e.key];if(d){e.preventDefault();arriving=false;pos=pos.map((p,i)=>p+d[i]);redraw()}}
$('#use').onclick=async()=>{
 if(media||vdo.srcObject){backToSample();return}
 const serial=++token;arriving=false
 if(!navigator.mediaDevices?.getUserMedia){tip.textContent='여기선 카메라를 바로 열 수 없어요. 사진을 불러와도 돼요.';return}
 tip.textContent='카메라를 여는 중이에요.'
 try{
 const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},height:{ideal:1440},width:{ideal:1440}}})
 if(!cam.open||serial!==token||document.hidden){stream.getTracks().forEach(t=>t.stop());return}
 media=stream;vdo.srcObject=stream;await vdo.play()
 if(serial!==token)return
 from=vdo;setIdea(5);$('#kind').textContent='카메라';tip.textContent='위치를 정한 뒤 아래 버튼으로 사진을 찍어요.';$('#use').textContent='카메라 끄기'
 stream.getVideoTracks()[0].onended=()=>{if(media===stream)backToSample()}
 loopCam()
 }catch(e){if(serial===token){stopCam();tip.textContent='카메라를 열지 못했어요. 사진을 불러와도 돼요.'}}
}
$('#get').onclick=()=>{if(media)backToSample();else stopCam();$('#pick').click()}
$('#pick').onchange=async e=>{
 const f=e.target.files[0];e.target.value='';if(!f)return
 stopCam();const k=token,url=URL.createObjectURL(f),img=new Image();img.src=url
 try{await img.decode();if(token!==k||!cam.open)return
 from=img;setIdea(5);arriving=false;$('#kind').textContent='내 사진';tip.textContent='사진 가운데가 정사각형으로 담겨요.';redraw()
 }catch{if(k===token)tip.textContent='사진을 열지 못했어요. 다른 사진을 골라 보세요.'}finally{URL.revokeObjectURL(url)}
}
$('#take').onclick=()=>{
 if(shutter)return
 arriving=false;redraw();shutter=true
 if(media){
  const pic=document.createElement('canvas');pic.width=pic.height=1200
  let w=vdo.videoWidth,h=vdo.videoHeight,m=Math.min(w,h)
  pic.getContext('2d').drawImage(vdo,(w-m)/2,(h-m)/2,m,m,0,0,1200,1200)
  stopCam();from=pic;$('#kind').textContent='촬영한 사진'
 }
 photo.toBlob(blob=>{
 shutter=false
 if(!blob||!cam.open){tip.textContent='저장할 수 없어요. 다시 시도해 주세요.';return}
 if(window.MoroAndroid){
   const reader=new FileReader()
   reader.onload=()=>{if(cam.open)window.MoroAndroid.savePicture(reader.result.split(',')[1])}
   reader.readAsDataURL(blob)
   tip.textContent='사진 파일을 보관할 곳을 골라 주세요.'
   return
 }
 let link=document.createElement('a'),url=URL.createObjectURL(blob)
 link.download='Moro-'+Date.now()+'.jpg';link.href=url;link.textContent='사진 열기';link.style.color='#195444';link.target='_blank';link.rel='noopener'
 tip.textContent='사진 한 장을 만들었어요.　';tip.append(link);link.click()
 link.removeAttribute('download')
 setTimeout(()=>URL.revokeObjectURL(url),180000)
 },'image/jpeg',.95)
}

$('#frameFilm').onclick=()=>{
 arriving=false;redraw()
 const pic=document.createElement('canvas')
 pic.width=pic.height=photo.width
 pic.getContext('2d').drawImage(photo,0,0)
 cam.close();forFilm(pic)
}
return openCamera
}
