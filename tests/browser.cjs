const {chromium}=require('playwright')
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {spawn}=require('node:child_process'),{once}=require('node:events')
process.chdir(path.join(__dirname,'..'))
const app=pathToFileURL(path.resolve('dist/Moro.html')).href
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
 p.on('pageerror',e=>errors.push(String(e)))
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 const click=t=>p.getByText(t,{exact:true}).first().click()
 const snap=async n=>{if(dir){await p.waitForTimeout(330);await p.screenshot({path:path.join(dir,n+'.png'),fullPage:true})}}
 const check=async t=>assert((await p.innerText('body')).includes(t),'Missing '+t)
 const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('sori.moro.v1')))
 const nav=key=>p.click('[data-tab="'+key+'"]')
 async function chapter(n){
  await p.click('#index');await p.locator('#inside .item').nth(n-1).click()
 }
 await p.goto('http://127.0.0.1:4267/');await p.waitForSelector('#page .action')
 await snap('start')
 await p.evaluate(async()=>{await navigator.serviceWorker.ready})
 await click('한 방울, 톡')
 await p.waitForTimeout(1420)
 assert(await p.evaluate(()=>document.querySelector('#stage').getContext('2d').getImageData(333,333,1,1).data[0]>0))
 await snap('ripple')
 await p.context().setOffline(true);await p.reload()
 await p.waitForSelector('#page .action');await check('조금 더 낮은')
 await p.context().setOffline(false)
 await p.click('#audio')
 await p.click('#settings');await p.locator('#inside button').nth(1).click();await p.click('#close')
 await chapter(1)
 const tapNext=async()=>p.locator('#page .action').first().click()
 for(let turn=0;turn<220;turn++){
  let {position:{n,i}}=await state()
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))
  if(process.env.DEBUG_PAGES)console.log("page",n,i)
  let txt=await p.innerText('#page')
  if(n===18&&txt.includes('우리 영화 다시 보기'))break
  if(i===0)await snap('ch'+n)
  if(n===4&&txt.includes('같이 궁리')){
    await click('다른 말 건네기');await click('눈 딱 감고 폴짝 뛰면 되지 않을까?');await check('열일곱');await click('어디가 제일 걱정돼?')
    await click('다른 말 건네기')
    await p.locator('#page input').fill('가방은 내가 들게 <괜찮아>')
    await click('말 건네기');assert.equal((await state()).ticket,'');continue
  }
  if(n===6&&txt.includes('난 귤을 보고 있을게')){await click('나는 이 끝에서 실을 잡고 있을게');continue}
  if(n===8&&txt.includes('직접 박자 찍기')){
    await click('직접 박자 찍기');await click('톡');await click('톡');await click('이 소리 쓰기');continue
  }
  if(n===12&&i===0){
    await click('모로는 신발 앞까지 갔다.')
    await p.locator('#page input').fill('나는 고작 신발 앞까지 갔다')
    await click('두 줄 나란히 보기');await snap('captions')
    await click('너한텐 그 말 붙이기 싫어');await click('내 자막에서도 두 글자 지우기');await click('이대로 두기');continue
  }
  if(n===12&&i===1){
    await click('그날 내 말, 다시 볼래');await check('가방은 내가 들게 <괜찮아>')
    await p.locator('#inside input').fill('나도 그래도 돼')
    await click('뒷면에 남기기');continue
  }
  if(txt.includes('첫 영화 3초 상영')){await click('첫 영화 3초 상영');await p.waitForTimeout(3300);await click('이야기만 이어 보기');continue}
  if(txt.includes('우리 영화 편집하고 틀기')){assert((await state()).answers[6]===1);await click('이야기만 이어 보기');continue}
  if(await p.locator('#page .action').count())await tapNext()
  else await p.locator('#page .choice').first().click()
 }
 const full=await state()
 assert.equal(full.watched.length,18)
 assert.equal(full.entries.length,0);assert.equal(full.back,'나도 그래도 돼')
 assert.equal(full.ticket,'가방은 내가 들게 <괜찮아>')
 await nav('daily');await click('다른 일 고르기')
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
 await nav('camera');await p.waitForTimeout(980)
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
 await p.waitForTimeout(2000);await check('내가 남긴 날')
 assert(!(await p.evaluate(()=>JSON.stringify(localStorage))).includes('base64'))
 await p.click('#settings');await click('저장한 내용 모두 지우기');await click('모두 지우고 첫 장면으로')
 assert.equal(await state(),null)
 await p.goto(app);await p.waitForSelector('#page .action')
 await p.setViewportSize({width:320,height:620})
 await click('조용히 바라보기');await chapter(4)
 for(let i=0;i<5;i++)await tapNext()
 await click('말없이 곁에 있기');await tapNext();await check('글씨 없는 표')
 await chapter(12);await click('여백으로 남겨 두기');await check('빈 표')
 await chapter(16);await nav('camera')
 await p.click('#back');await p.reload();await p.waitForSelector('#page .action');await check('벤치에 앉는 법')
 assert.deepEqual(errors,[])
 console.log('OK: 18 episodes, both builds, offline refresh, silent branch, ticket and captions, plans, journal, camera, export, movie, reset.')
 }finally{await b?.close();server.kill()}
}
test().catch(e=>{console.error(e,errors);process.exitCode=1})
