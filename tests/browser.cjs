const {chromium}=require('playwright')
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const {spawn}=require('node:child_process'),{once}=require('node:events')
process.chdir(path.join(__dirname,'..'))
const app='http://127.0.0.1:4267/'
const errors=[]
async function test(){
 const dir=process.env.SNAP_DIR
 const server=spawn(process.execPath,['tools/serve.mjs'],{env:{...process.env,PORT:'4267'}})
 let b
 try{
 await once(server.stdout,'data')
 b=await chromium.launch({executablePath:process.env.MORO_BROWSER||undefined,args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--disable-gpu','--no-zygote','--disable-dev-shm-usage','--disable-software-rasterizer','--disable-accelerated-2d-canvas','--font-render-hinting=none']})
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true})
 p.setDefaultTimeout(5000)
 p.on('pageerror',e=>errors.push(e.stack||String(e)))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 const click=t=>p.getByText(t,{exact:true}).first().click()
 const snap=async n=>{if(dir){await p.waitForTimeout(330);await p.screenshot({path:path.join(dir,n+'.png'),fullPage:true})}}
 const check=async t=>assert((await p.innerText('body')).includes(t),'Missing '+t)
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('sori.moro.v1')))
 const nav=key=>p.click('[data-tab="'+key+'"]')
 async function chapter(n){
  await p.click('#index');await p.locator('#inside .item').nth(n-1).click()
 }
 // A resize or font load can fire before the first episode arrives.
 await p.route('**/src/episodes.json',async route=>{
   await p.evaluate(()=>window.dispatchEvent(new Event('resize')))
   await route.continue()
 },{times:1})
 await p.goto(app);await p.waitForSelector('#page .action')
 await snap('start')
 // Use separate saves to verify the image, not only the recollection text.
 async function projection(choice){
   await p.evaluate(answer=>{
     localStorage.setItem('sori.moro.v1',JSON.stringify({
       position:{n:17,i:2},entries:[],answers:{9:answer},preferences:{still:true,sound:false}
     }))
   },choice)
   await p.reload()
   await p.waitForSelector('#stage[data-beat="pause"]')
   await snap(choice===0?'projected-cup':'projected-blank')
   return p.evaluate(()=>{
     const c=document.querySelector('#stage').getContext('2d')
     const pixels=c.getImageData(680,300,170,110).data
     let dark=0
     for(let i=0;i<pixels.length;i+=4)if(pixels[i]<200)dark++
     return dark
   })
 }
 assert.ok(await projection(0)>1500,'the cup must be visible on the screen')
 assert.equal(await projection(1),0,'blank frame should stay clear')
 await p.evaluate(()=>localStorage.removeItem('sori.moro.v1'))
 await p.reload();await p.waitForSelector('#page .action')
 if(process.env.MORO_PROJECTION_ONLY){console.log('OK: cup and blank projected in episode 17');return}
 await p.evaluate(async()=>{await navigator.serviceWorker.ready})
 await click('한 방울, 톡')
 await p.waitForTimeout(1420)
 assert(await p.evaluate(()=>document.querySelector('#stage').getContext('2d').getImageData(333,333,1,1).data[0]>0))
 await snap('ripple')
 await p.context().setOffline(true);await p.reload()
 await p.waitForSelector('#page .action');await check('조금 더 낮은')
 await p.context().setOffline(false)
 await p.click('#audio')
 await p.click('#settings')
 const reduced=p.locator('#inside button').nth(1)
 await reduced.click();assert.equal((await state()).preferences.still,true)
 await reduced.click();assert.equal((await state()).preferences.still,false)
 await p.click('#close')
 await chapter(2)
 for(const [width,height] of [[412,782],[320,620],[390,844]]){
   await p.setViewportSize({width,height})
   await p.waitForFunction(()=>document.documentElement.scrollWidth<=innerWidth+1)
   await snap('bowl'+width)
   const layout=await p.evaluate(()=>{
     const tabs=Array.from(document.querySelectorAll('nav button'))
     const title=document.querySelector('#chapters b')
     const primary=document.querySelector('#page .action')
     return {
       tabs:tabs.every(b=>b.scrollWidth<=b.clientWidth+1&&b.scrollHeight<=b.clientHeight+1),
       oneLine:title.offsetHeight<=parseFloat(getComputedStyle(title).lineHeight)+1,
       button:primary.getBoundingClientRect().bottom<document.querySelector('nav').getBoundingClientRect().top
     }
   })
   assert.deepEqual(layout,{tabs:true,oneLine:true,button:true},'layout at '+width)
 }
 await p.click('#index');await snap('reels');await p.click('#close')
 await chapter(1)
 async function tapNext(){
   await p.locator('#page .action').first().click()
 }
 for(let turn=0;turn<220;turn++){
  let {position:{n,i}}=await state()
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  if(process.env.DEBUG_PAGES)console.log("page",n,i)
  let txt=await p.innerText('#page')

  if(await p.locator('#story.movie').count()){
    if(n===8&&i===0){
      await click('잠시 멈춤')
      const frozen=await p.locator('.reel-track div').getAttribute('style')
      await p.waitForTimeout(200)
      assert.equal(await p.locator('.reel-track div').getAttribute('style'),frozen)
      await click('이어 보기');await click('처음부터')
    }
    await snap('projection'+n+'-'+i)
    await p.waitForSelector('#story:not(.movie)',{timeout:15000})
    continue
  }
  if(await p.locator('[data-motion="moving"]').count()){
    await p.waitForSelector('[data-motion="moving"]',{state:'hidden'})
    continue
  }
  if(n===18&&txt.includes('우리 영화 다시 보기')){await snap('end');break}
  if(n===17&&i===2)await snap('cup')
  if(n===13&&i===3||n===14&&i===5||n===10&&i===6)await snap('act'+n)
  if(n===6&&i===3)await snap('reply6')
  if(i===0)await snap('ch'+n)
  if(n===2&&i===1||n===1&&i===4)await snap('speech'+n)
  if(n===2&&i===1){
    await click('가방 안을 들여다보기')
    await click('짧은 연필');await check('일기를 좀 길게')
    await click('손수건');await check('접었다 펴는')
    await click('실 한 타래');await check('한쪽 끝은 여기')
    await snap('bag');await click('가방 여미기');continue
  }
  if(n===2&&i===2){await p.waitForTimeout(1120);await snap('items')}
  if(n===5&&i===0){
    // Pull the painted pencil down the curve and back, using the same crop as the player.
    const box=await p.locator('#picture').boundingBox(),side=Math.max(box.width,box.height)
    const [ax,ay]=await p.locator('#stage').evaluate(el=>getComputedStyle(el).objectPosition.split(' ').map(s=>parseFloat(s)/100))
    const point=(x,y)=>[box.x+(box.width-side)*ax+x*side/1254,box.y+(box.height-side)*ay+y*side/1254]
    await p.mouse.move(...point(603,518));await p.mouse.down()
    await p.mouse.move(...point(704,1042),{steps:6})
    assert.ok(Number(await p.inputValue('.thread input'))>=99)
    await p.mouse.move(...point(603,518),{steps:6});await p.mouse.up()
    assert.ok(Number(await p.inputValue('.thread input'))<=1)
    await p.locator('#picture').tap()
    assert.equal((await state()).position.i,0)
    await check('연필 끝이')
    await click('다시 해 보기')
    await click('연필 내려 보내기')
    await click('여기서 멈추기')
    await click('장면 넘기기');continue
  }
  if(n===7&&i===2){
    await p.click('#settings')
    const canvasHash=()=>p.evaluate(()=>{
      const pixel=document.querySelector('#stage').getContext('2d').getImageData(0,0,1080,1080).data
      let hash=1
      for(let k=0;k<pixel.length;k+=157)hash=(hash*31+pixel[k])|0
      return hash
    })
    const frozen=await canvasHash()
    await p.waitForTimeout(350);assert.equal(await canvasHash(),frozen)
    await p.click('#close');await p.waitForTimeout(270)
    assert.notEqual(await canvasHash(),frozen)
    await snap('leap')
  }
  if(n===4&&txt.includes('같이 궁리')&&await p.locator('details').count()){
    await click('다른 말 건네기');await click('눈 딱 감고 폴짝 뛰면 되지 않을까?');await check('열일곱');await click('어디가 제일 걱정돼?');await check('못 올까 봐요');await click('돌아올 방법을 같이 고르자')
    await click('다른 말 건네기')
    await p.locator('#page input').fill('가방은 내가 들게 <괜찮아>')
    await click('말 건네기');assert.equal((await state()).ticket,'');continue
  }
  if(n===6&&txt.includes('난 귤을 보고 있을게')&&await p.locator('.acts .choice').count()){
    await click('그럼 난 실만 볼게. 끝을 잡아 줄까?');continue
  }
  if(n===6&&txt.includes('실 천천히 풀기')){
    await p.locator('.thread input').focus();await p.keyboard.press('End')
    await check('두 발이 창턱에');await snap('landing')
    await click('신호 확인하기');continue
  }
  if(n===6&&txt.includes('실 감아 올리기')){
    await snap('signal');await click('실 감아 올리기')
    await p.waitForTimeout(550);await click('여기서 멈추기');await snap('halfway')
    const pos=Number(await p.inputValue('.thread input'))
    assert(pos>0&&pos<100)
    await p.waitForTimeout(260)
    assert.equal(Number(await p.inputValue('.thread input')),pos)
    await click('실 감아 올리기');await click('다음 장면');continue
  }
  if(n===8&&txt.includes('직접 박자 찍기')){
    await click('직접 박자 찍기');await click('톡');await click('다시 찍기');await click('톡');await p.waitForTimeout(330);await click('톡');await click('박자 확인');await snap('beats');await click('이 소리 쓰기');continue
  }
  if(n===12&&i===0){
    await p.waitForTimeout(175);await click('모로는 신발 앞까지 갔다.')
    await p.locator('#page input').fill('나는 고작 신발 앞까지 갔다')
    await click('두 줄 나란히 보기');await snap('captions')
    await click('너한텐 그 말 붙이기 싫어');await click('내 자막에서도 두 글자 지우기');await click('이대로 두기');continue
  }
  if(n===12&&i===1){
    await click('그날 내 말, 다시 볼래');await check('가방은 내가 들게 <괜찮아>')
    await p.locator('#inside input').fill('나도 그래도 돼')
    await click('뒷면에 남기기');continue
  }
  if(txt.includes('첫 영화 다시 보기')){await click('이야기만 이어 보기');continue}
  if(txt.includes('우리 영화 편집하고 틀기')){assert((await state()).answers[6]===1);await click('이야기만 이어 보기');continue}
  if(await p.locator('#page .action').count())await tapNext()
  else await p.locator('#page .choice').first().click()
 }
 const full=await state()
 assert.equal(full.watched.length,18)
 assert.equal(full.entries.length,0);assert.equal(full.back,'나도 그래도 돼')
 assert.equal(full.ticket,'가방은 내가 들게 <괜찮아>')
 await nav('daily');await snap('daily');await click('다른 일 고르기')
 await click('집 문밖에서 집 쪽을 돌아보기');await click('더 작게')
 await click('다음에 해 볼 때 정하기')
 await p.locator('#inside input').first().fill('지나갈 때')
 await p.locator('#inside input').nth(1).fill('복도에 사람이 있을까?')
 await click('이 계획으로 정하기')
 await click('내가 해 본 만큼 남기기')
 await p.locator('#inside input').fill('아무도 없었어')
 await click('기록장에 남기기');await check('복도에 사람이 있을까?');await snap('journal')
 await p.reload();await nav('journal');await check('아무도 없었어')
 await click('이 기록 지우기');await click('지우기');assert.equal((await state()).entries.length,0)
 await nav('camera');await p.waitForTimeout(980);await snap('camera')
 await p.click('#use');await p.waitForFunction(()=>document.querySelector('#video').srcObject?.active)
 await p.waitForSelector('#kind:text("카메라")')
 await p.click('#back');await p.waitForFunction(()=>!document.querySelector('#video').srcObject)
 await nav('camera')
 await p.locator('#pick').setInputFiles('assets/art/bench.webp')
 await p.waitForSelector('#kind:text("내 사진")')
 await p.click('#flip');await p.locator('#buddies button').nth(3).click()
 const [download]=await Promise.all([p.waitForEvent('download'),p.click('#take')])
 assert.equal(await download.failure(),null)
 assert(fs.statSync(await download.path()).size>30000)
 await p.click('#frameFilm');await check('내가 고른 사진')
 await click('불 끄고 상영하기');await p.waitForTimeout(5500);await snap('film')
 await p.waitForSelector('#other:not([hidden])');await check('내가 남긴 날')
 assert(!(await p.evaluate(()=>JSON.stringify(localStorage))).includes('base64'))
 await p.click('#settings');await click('저장한 내용 모두 지우기');await click('모두 지우고 첫 장면으로')
 assert.equal(await state(),null)
 await p.goto(app);await p.waitForSelector('#page .action')
 await p.setViewportSize({width:320,height:620})
 await click('조용히 바라보기');await chapter(4)
 for(let i=0;i<5;i++)await tapNext()
 await p.waitForTimeout(165);await click('말없이 곁에 있기');await tapNext();await check('글씨 없는 표')
 await chapter(12);await click('여백으로 남겨 두기');await check('빈 표')
 await chapter(6)
 await tapNext();await tapNext();await click('말없이 곁에 있기')
 assert.equal(await p.getAttribute('#stage','data-beat'),'try')
 await tapNext();assert.equal(await p.getAttribute('#stage','data-beat'),'return')
 await p.click('#undo');assert.equal(await p.getAttribute('#stage','data-beat'),'try')
 await snap('small')
 await p.setViewportSize({width:412,height:892});await chapter(7)
 await tapNext();await tapNext();await tapNext();await click('말없이 곁에 있기')
 assert.equal(await p.getAttribute('#stage','data-beat'),'walk')
 await p.waitForTimeout(2520);await snap('peek')
 await p.setViewportSize({width:1120,height:760});await chapter(16);await snap('wide')
 await p.setViewportSize({width:320,height:620});await nav('camera')
 await p.click('#back');await p.reload();await p.waitForSelector('#page .action');await check('벤치에 앉는 법')
 assert.deepEqual(errors,[])
 console.log('OK: 18 episodes, module build, pointer drag, pause and resume, offline refresh, silent branch, ticket and captions, plans, journal, camera, export, movie, reset.')
 }finally{await b?.close();server.kill()}
}
test().catch(e=>{console.error(e,errors);process.exitCode=1})
