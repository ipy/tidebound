// The fight ashore, on the lanes and steps of the port itself. Fixed half-second ticks.
// Contract: docs/sea-power.md. Sides: 0 comes from the boats, 1 holds the town.
import {CELLS,COLS,ROWS,cell,rowOf,colOf,reach,stepsOf} from './ground.mjs'
import {roll} from './random.mjs'

export const STEP=.5, REACH=2.4, HOLD=8, DUSK=600
export const QUAY=[cell(0,0),cell(0,1),cell(0,-1),cell(0,2)],BEACH=[cell(0,-6),cell(0,-5),cell(0,-4)]
const PACE=.34 // plots a second on the flat

// Which plots a lane joins. The square is open between the shore and the first terrace.
export function lanes(p) {
  const ways=Array.from({length:CELLS},()=>[]),join=(a,b,steep)=>{ ways[a].push([b,steep]); ways[b].push([a,steep]) }
  for(let r=0;r<ROWS;r++) for(let c=1;c<COLS;c++) join(r*COLS+c-1,r*COLS+c,false)
  for(const c of [-1,0,1,2]) join(cell(0,c),cell(1,c),false)
  for(const i of stepsOf(p)) if(rowOf(i)>0&&rowOf(i)<ROWS-1) join(i,i+COLS,true)
  return ways
}
// The seat of the town: the middle of the highest terrace a lane reaches.
export function seatOf(p) {
  const row=reach(p),steps=stepsOf(p)
  return [0,-1,1,-2,2,-3,3].map(c=>cell(row,c)).find(i=>!steps.includes(i))
}
export function path(ways,from,to) {
  if(from===to) return []
  const back=new Map([[from,null]])
  for(let edge=[from];edge.length&&!back.has(to);) {
    const next=[]
    for(const i of edge) for(const [j] of ways[i]) if(!back.has(j)) { back.set(j,i); next.push(j) }
    edge=next
  }
  if(!back.has(to)) return null
  const list=[]
  for(let i=to;i!==from;i=back.get(i)) list.unshift(i)
  return list
}
const split=men=>{ const n=Math.max(1,Math.min(8,Math.ceil(men/36))); return Array.from({length:n},(_,i)=>Math.floor(men/n)+(i<men%n?1:0)) }

// port: {houses,steps,works}. walls runs from 0, broken, to 1. mine is the side the captain leads.
export function createAssault({port,men,defenders,walls=1,place='quay',night=false,battery=false,mine=0,seed}) {
  const seat=seatOf(port),ways=lanes(port),spots=place==='quay'?QUAY:BEACH
  const unit=(side,men,i,at,delay)=>({id:(side?'d':'a')+i,side,men,full:men,heart:1,breath:1,at,to:null,k:0,goal:null,wait:delay,state:'active'})
  const a=split(men).map((n,i)=>unit(0,n,i,spots[i%spots.length],(place==='quay'?4:7)*Math.floor(i/2)))
  // The town keeps a third at its seat and sends the rest to the ways up.
  const posts=[seat,...stepsOf(port).filter(i=>rowOf(i)>0&&rowOf(i)<rowOf(seat)).sort((x,y)=>rowOf(y)-rowOf(x)),cell(1,0),cell(1,2)]
  const parts=split(defenders),keep=Math.max(1,Math.round(parts.length/3))
  const d=parts.map((n,i)=>unit(1,n,i,i<keep?seat:posts[1+(i-keep)%(posts.length-1)],(night?16:4)+(place==='beach'?10:0)))
  return {t:0,seed,mine,place,night,battery,walls,seat,ways,units:[...a,...d],events:[],held:0,lost:[0,0],over:null}
}
export const active=u=>u.state==='active'
const spot=u=>{ const r=rowOf(u.at),c=colOf(u.at); return u.to===null?[c,r]:[c+(colOf(u.to)-c)*u.k,r+(rowOf(u.to)-r)*u.k] }
export const gap=(a,b)=>{ const [x,y]=spot(a),[u,v]=spot(b); return Math.hypot(x-u,(y-v)*1.35) }
const foes=(b,u)=>b.units.filter(o=>o.side!==u.side&&active(o)&&(o.side===1||!o.wait))
const nearest=(u,list)=>list.reduce((m,o)=>!m||gap(u,o)<gap(u,m)?o:m,null)

// The conventional officer. It only sets goals that a captain can set.
function officer(b,u) {
  const foe=nearest(u,foes(b,u))
  if(u.side===0) {
    // Winded companies stop to load before the next climb, unless the enemy is on them.
    if(u.breath<.35&&(!foe||gap(u,foe)>1.6)) { u.goal=null; return }
    u.goal=foe&&gap(u,foe)<1.7?foe.at:b.seat
    return
  }
  if(u.id==='d0'||b.units.filter(o=>o.side===1&&active(o)).length<3) { u.goal=foe&&gap(u,foe)<1.3?foe.at:b.seat; return }
  if(foe&&gap(u,foe)<3.2) u.goal=gap(u,foe)>1.9||u.breath<.4?null:foe.at
  else if(b.units.some(o=>o.side===0&&active(o)&&!o.wait&&rowOf(o.at)>=rowOf(u.at)&&rowOf(o.at)>0)) u.goal=b.seat
}
function walk(b,u) {
  if(u.goal!==null&&u.to===null&&u.goal!==u.at) {
    const way=path(b.ways,u.at,u.goal)
    if(way?.length) { u.to=way[0]; u.k=0 } else u.goal=null
  }
  if(u.to===null) { u.breath=Math.min(1,u.breath+.02*STEP); return }
  // Nobody walks through the enemy.
  if(foes(b,u).some(o=>gap(u,o)<.75&&(o.at===u.to||o.to===u.to))) return
  const steep=b.ways[u.at].find(w=>w[0]===u.to)?.[1]
  u.k+=PACE*STEP*(.6+.4*u.breath)*(steep?.55:1)
  u.breath=Math.max(0,u.breath-(steep?.045:.012)*STEP)
  if(u.k>=1) { u.at=u.to; u.to=null; u.k=0 }
}
const sheltered=(b,o)=>o.side===1&&o.at===b.seat?.28+.6*(1-b.walls):1
function hurt(b,o,n) {
  const before=o.men
  o.men=Math.max(0,o.men-n)
  b.lost[o.side]+=before-o.men
  o.heart=Math.max(0,o.heart-(before-o.men)/o.full*1.15)
}
export function fight(b,auto=()=>true) {
  if(b.over) return b
  b.t+=STEP
  if(b.events.length>30) b.events.splice(0,b.events.length-30)
  for(const u of b.units) if(active(u)) { if(u.wait) u.wait=Math.max(0,u.wait-STEP); else if(b.t%1.5===0&&auto(u)) officer(b,u) }
  // Guns on the quay fire on boats that come straight in.
  if(b.place==='quay'&&b.t<22&&b.walls>.12) for(const u of b.units) if(u.side===0&&active(u)&&!u.to&&rowOf(u.at)===0&&roll(b)<.11*b.walls*(b.night?.5:1)*(b.battery?1.8:1)) {
    hurt(b,u,1+Math.floor(roll(b)*4)); b.events.push({t:b.t,type:'gun',to:u.id})
  }
  for(const u of b.units) if(active(u)&&!u.wait) walk(b,u)
  const blows=[]
  for(const u of b.units) if(active(u)&&!u.wait) {
    const foe=nearest(u,foes(b,u))
    if(!foe) { u.heart=Math.min(1,u.heart+.012*STEP); continue }
    const d=gap(u,foe),up=spot(u)[1]-spot(foe)[1],will=.55+.45*u.heart
    if(d<1.05) blows.push([foe,u.men*.021*STEP*will*(.55+.45*u.breath)*(1+.28*Math.max(-1,Math.min(1,up)))*sheltered(b,foe)*(.6+.8*roll(b))])
    // Shot needs a halt. Dark spoils the aim.
    else if(d<REACH&&u.to===null) {
      blows.push([foe,u.men*.0085*STEP*will*(1+.3*Math.max(-1,Math.min(1,up)))*sheltered(b,foe)*(b.night?.65:1)*(.5+roll(b))])
      if(b.t%3===0) b.events.push({t:b.t,type:'shot',from:u.id,to:foe.id})
    } else u.heart=Math.min(1,u.heart+.006*STEP)
  }
  for(const [o,n] of blows) hurt(b,o,n)
  for(const u of b.units) if(active(u)&&(u.men<1.5||u.heart<.22)) { u.state='broken'; b.events.push({t:b.t,type:'broken',from:u.id}) }
  const on=side=>b.units.filter(u=>u.side===side&&active(u))
  const [a,d]=[on(0),on(1)],near=u=>u.at===b.seat&&u.to===null
  b.held=a.some(near)&&!d.some(u=>gap(u,{at:b.seat,to:null})<1.2)?b.held+STEP:0
  if(!d.length||b.held>=HOLD) b.over='taken'
  else if(!a.length||b.t>=DUSK) b.over='repelled'
  return b
}
export function decide(b) { while(!b.over) fight(b); return b }
// Whoever is still on their feet, counting half of a broken company as stragglers who come back.
export const standing=(b,side)=>Math.floor(b.units.filter(u=>u.side===side).reduce((n,u)=>n+(active(u)?u.men:u.men/2),0))
