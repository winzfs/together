import {test} from 'node:test'
import assert from 'node:assert/strict'
import {finRoot,finStroke} from '../src/game/fin.js'
import {onWater,paintWater,aboveRim} from '../src/game/water.js'

test('pectoral fin keeps the entire cheek joint while the rear edge sweeps',()=>{
  assert.deepEqual(finRoot,{x:-25,y:14})
  const tip=[]
  for(const swim of [true,false])for(let i=0;i<180;i++){
    const t=i/30,nod=Math.sin(t)**2
    for(const wave of [0,nod,1]){
      const f=finStroke(t,swim,nod,wave)
      assert.deepEqual([f.front,f.top[0],f.base[1],f.base[2]],[[0,0],[4,-8],[8,21],[0,6]])
      assert.deepEqual(f.rays.map(ray=>ray[0]),[[9,-1],[9,3],[9,7]])
      assert.ok(f.edge.every(([x,y])=>x>0&&Number.isFinite(y)))
      if(swim&&wave===0)tip.push(f.edge[1][1])
    }
  }
  assert.ok(Math.max(...tip)-Math.min(...tip)>35)
})

test('touch ripples and rim masks share the painted water ellipse',()=>{
  assert.ok(onWater('orange',180,524))
  assert.ok(!onWater('orange',392,783))
  assert.ok(!onWater('orange',620,565))
  assert.ok(onWater('window',621,817))
  assert.ok(!onWater('window',639,980))
  assert.ok(!onWater('door',621,817))
  for(const [n,beat] of [[1,'rain'],[2,'leaf'],[5,'dive'],[6,'return'],[7,'hop']]){
    const masks=[],lines=[]
    let clipped=false
    const c={
      save(){assert.ok(!clipped)},restore(){clipped=false},
      beginPath(){},moveTo(){},lineTo(){},closePath(){},
      ellipse(...args){masks.push(args)},clip(){clipped=true}
    }
    function mark(){assert.ok(clipped)}
    const env={c,dot:mark,seg:mark,rings(...args){mark();lines.push(args)}}
    const frame={n,beat,t:.9,e:.9,still:false}
    const [x,y]=n===1?[621,817]:[180,524]
    paintWater(env,frame,{x,y,age:.4})
    assert.ok(!clipped)
    assert.ok(lines.length>=2)
    assert.deepEqual(lines.at(-1).slice(0,3),[.4,x,y])
    aboveRim(c,n===1?'window':'orange',mark)
    assert.ok(!clipped)
    assert.equal(masks.length,2)
    assert.deepEqual(masks[0].slice(0,-1),masks[1].slice(0,-1))
    assert.deepEqual(masks.map(m=>m.at(-1)),[Math.PI*2,Math.PI])
  }
})
