// Coordinates are in the same 1254-unit space as the paintings.
// The near bowl extends beyond the left side of the frame.
const surfaces={
  orange:[22,502,651,84],
  window:[604,818,391,55]
}
export function onWater(background,x,y){
  const surface=surfaces[background]
  if(!surface)return false
  const [cx,cy,rx,ry]=surface
  return ((x-cx)/rx)**2+((y-cy)/ry)**2<=1
}

function clipped(c,background,above,paint){
  const [cx,cy,rx,ry]=surfaces[background]
  c.save()
  c.beginPath()
  if(above){
    // The back of the bowl can be behind the head, but the front rim hides submerged parts.
    c.moveTo(cx-rx,0);c.lineTo(cx+rx,0);c.lineTo(cx+rx,cy)
  }
  c.ellipse(cx,cy,rx,ry,0,0,above?Math.PI:2*Math.PI)
  c.closePath();c.clip()
  paint()
  c.restore()
}
export const aboveRim=(c,background,paint)=>clipped(c,background,true,paint)

// Composite all surface effects before any characters, including the short diving silhouette.
export function paintWater(env,frame,contact){
  const {c,rings,dot,seg}=env
  const {n,beat,t,e,still}=frame
  const background=n===1?'window':'orange'
  if(n>8&&n<17)return
  clipped(c,background,false,()=>{
    if(n===1){
      const wet=e-.575
      if(beat==='rain'){
        if(still)rings(.68,622,817,310,.181,.64)
        else{
          rings(wet,622,817,382,.176,.91)
          rings(wet-.245,625,818,215,.154,.5)
          rings(wet-.49,580,818,109,.21,.34)
        }
      }
      if(!still)for(let i=0;i<18;i++){
        const x=304+((i*73)%612)+7*Math.cos(i+t*1.9)
        const y=849-((i*19.6)%77)+2*Math.sin(t*1.67+i*.52)
        c.globalAlpha=.08+.50*Math.pow(.5+.5*Math.cos(i+1.73*t),3)
        seg(x,y,x+4+i%6*2,y-.85,'#fffad4',2.4)
      }
      c.globalAlpha=1
      dot(768,849,101,3,'#f2ffdeac')
    }else{
      if(n<=5||n===6&&!['try','return'].includes(beat)){
        dot(399,555,155,3,'#f4f8d6bd')
        rings(still?1:(t%4)+.01,398,527,206,.085,.54)
      }
      if(beat==='dive')rings(e-.29,405,531,252,.12,1)
      if(beat==='return')rings(frame.manual==null?e-(frame.answer===0?.55:1.53):frame.arrivalAge,423,531,213,.12,1)
      if(beat==='hop')rings(e-.18,463,515,181,.1,.93)
    }
    if(contact&&!still)rings(contact.age,contact.x,contact.y,119,.17,.84)
  })
}
