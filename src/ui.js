const shapes={
  book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
  leaf:'<path d="M4 18C-1 5 14 7 21 2c1 12-5 21-15 16M2 22l13-13M9 15l5-1"/>',
  camera:'<path d="M5 6h2l2-3h6l2 3h2q3 0 3 3v9q0 2-3 2H5q-3 0-3-2V9q0-3 3-3Z"/><circle cx="12" cy="13" r="4"/>',
  journal:'<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M2 7h5m-5 5h5m-5 5h5m4-9h5m-5 4h3"/>',
  on:'<path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="M16 8q4 4 0 8M19 5q7 7 0 14"/>',
  off:'<path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="m16 10 5 5m0-5-5 5"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  settings:'<path d="M3 7h5m4 0h9M3 17h10m4 0h4"/><circle cx="10" cy="7" r="2.5"/><circle cx="15" cy="17" r="2.5"/>',
  arrow:'<path d="m9 5 7 7-7 7"/>',
  back:'<path d="M4 9h11a6 6 0 0 1 0 12h-3M9 4 4 9l5 5"/>',
  drop:'<path d="M12 2C9 7 5.5 11 5.5 14.4a6.5 6.5 0 1013 0C18.5 11 15 7 12 2Z"/><path d="M9 14q0 2 2 3"/>',
  film:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 3v18M17 3v18M3 8h4m10 0h4M3 16h4m10 0h4M7 12h10"/>',
  list:'<path d="M4 6h16M4 12h16M4 18h16"/>'
}
export const $=selector=>document.querySelector(selector)
export function icon(k){
  const el=document.createElementNS('http://www.w3.org/2000/svg','svg')
  for(const [key,value] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.65','stroke-linejoin':'round','stroke-linecap':'round','aria-hidden':'true'}))el.setAttribute(key,value)
  el.innerHTML=shapes[k]
  return el
}
export function add(parent,tag,content='',css=''){
  const a=document.createElement(tag)
  a.textContent=content;a.className=css;parent.append(a)
  return a
}
export function button(p,label,fn,css='choice',ic){
  const a=add(p,'button',label,css)
  if(ic)a.prepend(icon(ic))
  a.onclick=fn
  return a
}
export function field(parent,title,placeholder='',value=''){
  const label=add(parent,'label',title)
  const input=add(label,'input')
  input.type='text';input.maxLength=85;input.autocomplete='off';input.spellcheck=false
  input.placeholder=placeholder;input.value=value
  return input
}
export function panel(title){
  const sheet=$('#sheet'),box=$('#inside')
  box.className='';box.replaceChildren();$('#heading').textContent=title
  if(!sheet.open)sheet.showModal()
  sheet.scrollTop=0
  return box
}
export function closePanel(){$('#sheet').close()}
export function say(p,text,voice=false){
  const box=add(p,'div','',voice?'line spoken':'line')
  if(voice)add(box,'span','모로','speaker')
  return add(box,'p',text,'say'+(text.length>42?' long':'')+(voice?' moro':''))
}
export function stack(p){return add(p,'div','','stack')}
export function details(p,label){
  const box=add(p,'details')
  add(box,'summary',label)
  return stack(box)
}
export function row(p,title,fn,small=''){
 const b=button(p,'',fn,'item')
 if(small)add(b,'span',small)
 add(b,'strong',title)
 b.append(icon('arrow'))
 return b
}
