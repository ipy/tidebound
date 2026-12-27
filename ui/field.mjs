// Companies ashore stand in the harbor's own scene. Only the numbers above them are drawn over it, so that no roof hides those.
import * as T from 'three'
import {spotOf} from './town.mjs'
import {lanes} from '../sim/region/assault.mjs'
import {rowOf} from '../sim/region/ground.mjs'
import {puffs} from './smoke.mjs'
import {ranks,MARCH} from './ranks.mjs'

// Companies keep to the lane in front of the houses. The shore lane is the quay.
export const laneOf=i=>{ const {x,y,z}=spotOf(i); return rowOf(i)?[x,y+.08,z+2.75]:[x,y+.08,-1.7] }
const COATS={own:[0xb52a20,0xf0d9a2],foe:[0x24506e,0xd9dcd4]}
const MOST=14
function tag() {
  const c=document.createElement('canvas'); c.width=128; c.height=80
  const map=new T.CanvasTexture(c); map.colorSpace=T.SRGBColorSpace
  const sprite=new T.Sprite(new T.SpriteMaterial({map,depthTest:false,transparent:true})); sprite.renderOrder=9
  let key=''
  sprite.userData.write=(men,heart,own,lit)=>{
    const next=[men,Math.round(heart*20),own,lit].join(); if(next===key) return
    key=next
    const g=c.getContext('2d'); g.clearRect(0,0,128,80)
    g.beginPath(); g.roundRect(6,6,116,66,12); g.fillStyle=own?'#7d1e15':'#1d4059'; g.fill(); g.lineWidth=lit?8:4; g.strokeStyle=lit?'#fff3b8':'#e0b45c'; g.stroke()
    g.fillStyle='#fff3d4'; g.font='700 40px Cinzel, serif'; g.textAlign='center'; g.textBaseline='middle'; g.fillText(men,64,33)
    g.fillStyle='#2b150a'; g.fillRect(18,55,92,9); g.fillStyle=heart>.5?'#8fd08a':'#f0a23c'; g.fillRect(18,55,92*heart,9)
    map.needsUpdate=true
  }
  return sprite
}
export function createField() {
  const scene=new T.Scene(),ground=new T.Group(),smoke=puffs(ground),units=new Map()
  let men=null
  const way=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({color:0xfff1c4,transparent:true,opacity:.3,depthWrite:false,side:T.DoubleSide})); way.renderOrder=-3
  const flat=(r0,r1,n,color,opacity)=>{ const m=new T.Mesh(new T.RingGeometry(r0,r1,n).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false})); m.renderOrder=-2; return m }
  const seat=new T.Group(),pole=new T.Mesh(new T.CylinderGeometry(.07,.09,4.6,6).translate(0,2.3,0),new T.MeshLambertMaterial({color:0x8a5c36}))
  const cloth=new T.Mesh(new T.PlaneGeometry(1.9,1.15,8,1).translate(.95,0,0),new T.MeshLambertMaterial({side:T.DoubleSide})); cloth.position.y=3.9
  const base=flat(1.5,1.8,40,0xffe08a,.9),turn=flat(1.15,1.45,40,0xfff7d8,.95)
  seat.add(pole,cloth,base,turn); ground.add(way,seat); ground.visible=false
  let b=null,key='',heard=0
  const place=u=>{ const a=laneOf(u.at); if(u.to===null) return a; const c=laneOf(u.to); return a.map((v,i)=>v+(c[i]-v)*u.k) }
  function open(port) {
    const xyz=[],ways=lanes(port)
    ways.forEach((list,i)=>list.forEach(([j])=>{ if(j<i) return
      const p=laneOf(i),q=laneOf(j),dx=q[0]-p[0],dz=q[2]-p[2],l=Math.hypot(dx,dz),nx=-dz/l*.42,nz=dx/l*.42
      for(const [o,s] of [[p,1],[p,-1],[q,1],[q,1],[p,-1],[q,-1]]) xyz.push(o[0]+nx*s,o[1]+.05,o[2]+nz*s) }))
    way.geometry.dispose(); way.geometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  }
  function clear() {
    for(const u of units.values()) { scene.remove(u.tag); ground.remove(u.ring) }
    units.clear()
    if(men) { ground.remove(men.group); men.drop(); men=null }
  }
  function update(next,port,chosen,coast) {
    const opened=next&&key!==next.port+next.seed
    b=next
    ground.visible=Boolean(b)
    if(!b) { key=''; clear(); smoke.clear(); return }
    if(opened) { key=b.port+b.seed; heard=0; clear(); men=ranks([{coast:'west',livery:COATS.own},{coast,livery:COATS.foe}]); ground.add(men.group); open(port); seat.position.set(...laneOf(b.seat)) }
    cloth.material.color.set(b.held>0?COATS[b.mine===0?'own':'foe'][0]:COATS[b.mine===1?'own':'foe'][0])
    const share=Math.max(.001,Math.min(1,b.held/8)); turn.scale.setScalar(share); turn.visible=b.held>0
    // Companies on the same ground stand side by side, two deep.
    const crowd=new Map(); for(const u of b.units) if(u.state==='active'&&!(u.side===0&&u.wait)) { const k=u.side+'.'+u.at; crowd.set(k,[...(crowd.get(k)??[]),u.id]) }
    for(const u of b.units) {
      const own=u.side===b.mine
      let s=units.get(u.id)
      if(!s) {
        s={own,tag:tag(),ring:flat(1.25,1.5,36,0xfff1a8,.95),x:null,yaw:null,run:0}
        s.tag.scale.set(1.75,1.09,1); scene.add(s.tag); ground.add(s.ring); units.set(u.id,s)
      }
      const by=crowd.get(u.side+'.'+u.at)??[u.id],n=Math.max(0,by.indexOf(u.id)),row=Math.ceil(by.length/2),wide=Math.min(2.1,4.4/row)
      s.goal=place(u); s.goal[0]+=by.length>1?(n%row-(row-1)/2)*wide+(n>=row?.5:0):0; s.goal[2]+=by.length>row?(n<row?.75:-.85):0; s.u=u; s.lit=chosen.includes(u.id)
      s.tag.userData.write(Math.round(u.men),u.heart,own,s.lit)
      const shown=u.state==='active'&&!(u.side===0&&u.wait)
      s.shown=s.tag.visible=shown; s.ring.visible=shown&&s.lit
    }
    for(const e of b.events) if(e.t>heard) {
      if(e.type==='gun') { const s=units.get(e.to); if(s?.goal) burst(s.goal,[0,0,2.5],1.3) }
      if(e.type==='shot') { const s=units.get(e.from),o=units.get(e.to); if(s?.goal&&o?.goal) { const dx=o.goal[0]-s.goal[0],dz=o.goal[2]-s.goal[2],l=Math.hypot(dx,dz)||1; for(let i=0;i<4;i++) smoke.add({x:s.goal[0]+(i-1.5)*.45,y:s.goal[1]+.8,z:s.goal[2]+(i%2)*.4,vx:dx/l*3.4,vz:dz/l*3.4,vy:.35,size:.5,grow:1.1,life:1.5,age:-i*.09}) } }
    }
    heard=b.t
  }
  const burst=([x,y,z],[vx,vy,vz],size)=>{ for(let i=0;i<4;i++) smoke.add({x:x+(i-1.5)*.5,y:y+.4,z,vx,vy:vy+1.2,vz,size,grow:1.6,life:1.6,age:-i*.05}) }
  // Everyone moves before the scene is drawn.
  function move(t,dt,night,unit) {
    if(!b) return
    smoke.points.material.uniforms.unit.value=unit
    const p=cloth.geometry.attributes.position; for(let i=0;i<p.count;i++) p.setZ(i,Math.sin(t*4-p.getX(i)*2.6)*.16*p.getX(i)); p.needsUpdate=true
    men.begin()
    const list=[...units.values()].filter(s=>s.goal)
    for(const s of list) {
      if(s.x===null) [s.x,s.y,s.z]=s.goal
      const pull=1-Math.exp(-dt*6),dx=(s.goal[0]-s.x)*pull,dz=(s.goal[2]-s.z)*pull,way=Math.hypot(dx,dz)
      s.x+=dx; s.y+=(s.goal[1]-s.y)*pull; s.z+=dz; s.run+=way
      s.tag.position.set(s.x,s.y+2.75,s.z); s.ring.position.set(s.x,s.y+.06,s.z)
      if(!s.shown) continue
      // Marching they look where they go. Standing they look at the nearest enemy.
      const marching=way>dt*.18,foe=marching?null:list.filter(o=>o.shown&&o.own!==s.own&&o.x!==null).sort((a,b)=>Math.hypot(a.x-s.x,a.z-s.z)-Math.hypot(b.x-s.x,b.z-s.z))[0]
      const want=marching?Math.atan2(-dz,dx):foe?Math.atan2(s.z-foe.z,foe.x-s.x):s.yaw??0,off=s.yaw===null?0:Math.atan2(Math.sin(want-s.yaw),Math.cos(want-s.yaw))
      s.yaw=s.yaw===null?want:s.yaw+off*(1-Math.exp(-dt*5))
      const n=Math.min(MOST,Math.ceil(s.u.men/4)),files=Math.min(5,Math.ceil(n/2)),c=Math.cos(s.yaw),d=Math.sin(s.yaw)
      for(let i=0;i<n;i++) {
        const across=(i%files-(files-1)/2)*.5+Math.sin(i*5)*.05,back=.55-Math.floor(i/files)*.62+Math.sin(i*3)*.05
        men.add(s.own?0:1,i,s.x+c*back+d*across,s.y-.08,s.z-d*back+c*across,s.yaw+Math.sin(i*7)*.12,marching?s.run/MARCH+Math.sin(i*11)*.06:null)
      }
    }
    men.end(night)
    smoke.frame(dt,.5,-.2)
  }
  function frame(renderer,camera) {
    if(!b) return
    const clear=renderer.autoClear; renderer.autoClear=false; renderer.render(scene,camera); renderer.autoClear=clear
  }
  // The company under a point of the screen, given in clip coordinates.
  function pick(x,y,camera,ratio) {
    let best=null,near=.085
    for(const [id,s] of units) if(s.shown&&s.x!==null) for(const lift of [.6,2.75]) { const v=new T.Vector3(s.x,s.y+lift,s.z).project(camera),d=Math.hypot(v.x-x,(v.y-y)/ratio); if(d<near) { near=d; best=id } }
    return best
  }
  // Where the captain's companies are, or the nearest enemy to the seat when none is ashore yet.
  function heart() {
    const list=[...units.values()].filter(s=>s.shown&&s.x!==null&&s.u.side===b.mine)
    return list.length?[0,2].map(i=>list.reduce((n,s)=>n+(i?s.z:s.x),0)/list.length):null
  }
  const screen=(i,camera)=>{ const v=new T.Vector3(...laneOf(i)).project(camera); return [(v.x+1)/2,(1-v.y)/2] }
  return {ground,update,move,frame,pick,screen,heart,seat:()=>[seat.position.x,seat.position.z],on:()=>Boolean(b)}
}
