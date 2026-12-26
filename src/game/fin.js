// Moro faces left in body space. The parent rig mirrors the whole skeleton.
export const finRoot={x:-25,y:14}
export function finStroke(t,swim,nod,wave){
  const phase=t*(swim?4.85:3.1)
  // Only the far end flexes. Its response trails the inner rays by part of a beat.
  const sweep=(swim?.36:.17)*Math.sin(phase)-.65*wave-.10*nod
  const flex=(swim?8:4)*Math.sin(phase-.86)-5*wave
  const spread=1-.11*Math.cos(phase-.44)
  const tipY=13+flex
  const point=(x,y)=>{
    const s=x/73
    const angle=sweep*s*(2-s)
    const h=y*(1+(spread-1)*s)
    return [x*Math.cos(angle)-h*Math.sin(angle),x*Math.sin(angle)+h*Math.cos(angle)]
  }
  return {
    front:[0,0],
    top:[[4,-8],point(36,-25),point(55,-19)],
    edge:[point(79,-14+flex*.44),point(78,18+flex),point(62,27+flex*.78)],
    base:[point(41,40+flex*.6),[8,21],[0,6]],
    rays:[-1,0,1].map(i=>[
      [9,3+i*4],point(35,5+i*13),point(62-Math.abs(i)*5,tipY-5+i*14)
    ])
  }
}
export function drawFin(c,paper,t,swim,nod,wave){
  const {front,top,edge,base,rays}=finStroke(t,swim,nod,wave)
  c.save();c.translate(finRoot.x,finRoot.y)
  c.beginPath();c.moveTo(...front)
  c.bezierCurveTo(...top[0],...top[1],...top[2])
  c.bezierCurveTo(...edge[0],...edge[1],...edge[2])
  c.bezierCurveTo(...base[0],...base[1],...base[2])
  c.quadraticCurveTo(-1,3,...front);c.closePath()
  const shade=c.createLinearGradient(0,0,65,14)
  shade.addColorStop(0,'#69afcf');shade.addColorStop(.68,'#a2d9e7');shade.addColorStop(1,'#c0ebec')
  c.fillStyle=shade;c.fill();c.fillStyle=paper;c.fill()
  c.strokeStyle='#34699776';c.lineWidth=1.4;c.stroke()
  c.clip()
  for(const [root,bend,tip] of rays){
    c.beginPath();c.moveTo(...root);c.quadraticCurveTo(...bend,...tip)
    c.strokeStyle='#397ab2b8';c.lineWidth=2.65;c.stroke()
  }
  c.restore()
}
