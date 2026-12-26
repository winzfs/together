// Small painted objects double as navigation controls. Strokes stay clear at phone size.
const sprites={
  book:`<path fill="#d97845" d="M3 9q10-4 17 1 8-5 17-1v24q-9-2-17 2-9-4-17-2Z"/>
  <path fill="#ffdf94" d="M5 8q8-3 15 2 7-5 15-2v22q-7-2-15 2-8-4-15-2Z"/>
  <path fill="#fff6d8" d="M7 5q8-1 13 4 6-5 13-4v22q-7-1-13 4-7-5-13-4Z"/>
  <path stroke="#a57c50" d="M20 10v19m-10-17 6 2m-6 2 6 2m-6 2 5 2m9-2 6-2m-6 6 6-2"/>
  <path fill="#dc6141" d="M24 7l5-1v11l-2.5-2-2.5 3Z"/>`,
  leaf:`<path fill="#e4a553" d="M17 31c-6 0-14-7-13-18 11 0 18 5 17 15Z"/>
  <path fill="#87b76d" d="M14 29C9 18 19 8 35 5c1 19-4 29-21 24Z"/>
  <path fill="#cce38a" stroke="none" d="M15 28C12 17 20 10 33 7L24 19Z"/>
  <path stroke="#436c49" d="M9 36Q20 21 30 13M16 27l10-2m-6-4 1-6m-10 6 3 5"/>
  <path fill="#abedec" d="M8 3q-7 9 0 9t0-9Z"/>`,
  camera:`<rect x="6" y="8" width="8" height="5" rx="1.6" fill="#eb764c"/>
  <path fill="#f8ecd1" d="M6 11h9l2-5h10l3 5h4q4 0 4 5v13q0 5-5 5H7q-5 0-5-5V16q0-5 4-5Z"/>
  <path fill="#79b9b3" d="M2 18h36v11H2Z"/>
  <circle cx="21" cy="22" r="10" fill="#fff3cf"/><circle cx="21" cy="22" r="7" fill="#335579"/>
  <path stroke="#aae0ec" stroke-width="2.7" d="M17 22q0-3 3-3"/>
  <path stroke="#b85d2c" d="M7 15h3"/>`,
  journal:`<g transform="rotate(8 20 20)">
  <rect x="8" y="4" width="25" height="33" rx="4" fill="#ae6039"/>
  <rect x="8" y="5" width="24" height="30" rx="3" fill="#fff2ce"/>
  <rect x="7" y="3" width="25" height="29" rx="3" fill="#e39366"/>
  <path stroke="#633c36" stroke-width="3" d="M5 9h5m-5 7h5m-5 7h5"/>
  <path fill="#f9cd68" d="M22 10l2 5 6 1-5 4 1 6-5-3-5 3 1-6-4-4 6-1Z"/>
  <path fill="#88b791" d="M25 3h5v9l-2-2-3 2Z"/></g>`,
  board:`<rect x="4" y="14" width="32" height="21" rx="4" fill="#2d5e66"/>
  <g transform="rotate(-11 5 15)"><rect x="4" y="8" width="32" height="7" rx="2" fill="#fff5d2"/>
  <path fill="#376574" stroke="none" d="M6 9h6l-4 5H5Zm11 0h6l-4 5h-6Zm11 0h6l-4 5h-6Z"/></g>
  <path fill="#ffe5a1" d="M4 16h32v4H4Z"/><path fill="#ffc65b" stroke="none" d="M20 21l2 4 5 .5-4 3 1 4-4-2-4 2 1-4-4-3 5-.5Z"/>`,
  boat:`<path stroke="#7da69e" stroke-width="1.7" d="M1 32q4-2 8 0t8 0 8 0 8 0 6 0M9 36q3-1 7 0t8 0"/>
  <g transform="rotate(-6 20 22)"><path fill="#ffedac" d="M4 17l16 6 16-6-8 12H12Z"/>
  <path fill="#edac60" d="M12 29l8-6 8 6Z"/><path fill="#fff4d5" d="M10 19l10-13 10 13-10 4Z"/>
  <path fill="#e2875d" d="M20 6v17l10-4Z"/></g>`,
  star:'<path fill="#ffe09a" d="M20 2Q22 18 37 20Q22 22 20 38Q18 22 3 20Q18 18 20 2Z"/>'
}
export function artIcon(key){
 const icon=document.createElementNS('http://www.w3.org/2000/svg','svg')
 for(const [name,value] of Object.entries({viewBox:'0 0 40 40',stroke:'#413e37',fill:'none','stroke-linejoin':'round','stroke-linecap':'round','stroke-width':'1.7','aria-hidden':'true',class:'painted '+key}))icon.setAttribute(name,value)
 icon.innerHTML=sprites[key]
 return icon
}
