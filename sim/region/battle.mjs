// Tactical engagement on a local plane, x east and z south. Fixed half-second ticks.
import {HULLS} from './data.mjs'
import {TAU,turnBetween,knotsFor,maxHull,gunsOf} from './nav.mjs'
import {roll} from './random.mjs'

export const TICK=.5, RANGE=46, LIMIT=420, FAR=150
const KNOT=.62 // plane units a second per knot, compressed for play
const ARC=.72
export const LEAK=.45,PUMP={leak:.2,reload:.6}
export const AIMS=['hull','rig','crew']

// sides: 0 is the reference side, 1 the attackers. goal: fight, evade, seize.
export function createBattle(entries,wind,seed) {
  const count=[0,0]
  const ships=entries.map(({ship:s,side,goal,load=0,drill=1})=>{
    const lane=count[side]++
    return {id:s.id,name:s.name,hull:s.hull,refit:s.refit,side,goal,load,
      x:side?84+lane*10:-14*lane,z:side?-62-lane*22:lane*20,heading:side?1.25*Math.PI:Math.PI/2,v:2,
      sail:2,course:side?1.25*Math.PI:Math.PI/2,drill,aim:'hull',fire:true,board:false,pump:false,hand:false,
      hp:s.hp,rig:s.rig,crew:s.crew,crew0:Math.max(1,s.crew),troops:s.troops||0,hands0:Math.max(1,s.crew+(s.troops||0)),water:0,port:0,starboard:0,state:'active',shots:0}
  })
  return {t:0,seed,wind:{...wind},ships,events:[],over:null}
}
// Everyone who can hold a rail: the crew and the soldiers carried.
export const hands=s=>s.crew+s.troops
// Losses fall on both alike.
const fell=(s,n)=>{ const share=Math.min(1,n/Math.max(1e-9,hands(s))); s.crew-=s.crew*share; s.troops-=s.troops*share }
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const towards=(a,b)=>(Math.atan2(b.x-a.x,a.z-b.z)+TAU)%TAU
const active=s=>s.state==='active'
export const foesOf=(b,s)=>b.ships.filter(o=>o.side!==s.side&&active(o))
const nearest=(s,list)=>list.reduce((m,o)=>!m||gap(s,o)<gap(s,m)?o:m,null)

// The conventional commander. It only sets the same orders a player can set.
export function command(b,s) {
  const foe=nearest(s,foesOf(b,s))
  if(!foe) { s.course=s.heading; return }
  const d=gap(s,foe),to=towards(s,foe)
  s.sail=2
  s.board=false
  s.pump=s.hp<maxHull(s)*.4&&d>RANGE
  if(s.goal==='evade') {
    // Compare headings away from the enemy and take the fastest opening.
    let best=-Infinity
    for(let i=0;i<16;i++) {
      const h=i*TAU/16
      const gain=knotsFor(s,h,2,b.wind,s.load)*-Math.cos(turnBetween(h,to))
      if(gain>best) { best=gain; s.course=h }
    }
    s.aim='rig'
    return
  }
  const strong=hands(s)>hands(foe)*1.25
  // Against a crowded boarder, cut its rigging and keep the water open.
  const wary=s.goal==='fight'&&hands(foe)>hands(s)*1.2
  if(s.goal==='seize') {
    s.aim=d>16?'rig':'crew'
    if(strong||s.shots>6) { s.course=to; s.board=true; if(d<12) s.sail=foe.v<1?1:2; return }
  } else s.aim=wary?(foe.rig>45?'rig':d<18?'crew':'hull'):foe.goal==='seize'&&d<18?'crew':'hull'
  // Close, then hold the foe on whichever beam needs the smaller turn.
  if(d>RANGE*.72&&!wary) s.course=to
  else {
    const left=(to+Math.PI/2)%TAU,right=(to-Math.PI/2+TAU)%TAU
    const bias=wary?(d<30?.6:0):d<17?.35:d>30?-.4:0
    const l=(left+bias+TAU)%TAU,r=(right-bias+TAU)%TAU
    s.course=Math.abs(turnBetween(s.heading,l))<Math.abs(turnBetween(s.heading,r))?l:r
    if(d<30&&!wary) s.sail=1
  }
}
function volley(b,s,side) {
  const direction=(s.heading+(side==='port'?-1:1)*Math.PI/2+TAU)%TAU
  const foe=nearest(s,foesOf(b,s).filter(o=>gap(s,o)<RANGE&&Math.abs(turnBetween(direction,towards(s,o)))<ARC))
  if(!foe) return
  const d=gap(s,foe),line=towards(s,foe)
  const blocked=b.ships.some(o=>o!==s&&o.side===s.side&&active(o)&&gap(s,o)<d&&Math.abs(turnBetween(line,towards(s,o)))<.16)
  if(blocked) return
  const pieces=Math.max(1,Math.round((1.5+gunsOf(s)/2)*s.drill*Math.min(1,s.crew/HULLS[s.hull].crew+.15)))
  const chance=(s.aim==='hull'?.86:.72)*(1-.45*d/RANGE)
  let hits=0
  for(let i=0;i<pieces;i++) if(roll(b)<chance) {
    hits++
    const power=.7+.6*roll(b)
    if(s.aim==='hull') { foe.hp-=7*power; if(roll(b)<.3) fell(foe,1) }
    else if(s.aim==='rig') { foe.rig-=9*power*110/(60+maxHull(foe)); foe.hp-=.8*power }
    else { fell(foe,1+Math.round(power*(d<20?2:.6))); foe.hp-=.6*power }
  }
  s[side]=11/Math.max(.35,Math.min(1.1,s.crew/HULLS[s.hull].crew))
  s.shots++
  b.events.push({t:b.t,type:'volley',from:s.id,to:foe.id,side,hits,pieces})
}
function melee(b,s,foe) {
  // Each side loses hands according to the hands it faces. Defenders hold their own rails.
  const press=(a,o)=>TICK*.010*hands(o)*(.75+.5*roll(b))*(a===s?1.45:1)
  const mine=press(s,foe),theirs=press(foe,s)
  fell(s,mine); fell(foe,theirs)
  s.v=foe.v=0
  if(!b.events.some(e=>e.type==='board'&&e.from===s.id&&b.t-e.t<6)) b.events.push({t:b.t,type:'board',from:s.id,to:foe.id})
}
export function tick(b,auto=()=>true) {
  if(b.over) return b
  b.t+=TICK
  if(b.events.length>40) b.events.splice(0,b.events.length-40)
  for(const s of b.ships) if(active(s)&&auto(s)&&b.t%2===0) command(b,s)
  for(const s of b.ships) {
    if(!active(s)) { s.v*=.96; continue }
    const goal=knotsFor(s,s.heading,s.sail,b.wind,s.load)*KNOT
    s.v+=(goal-s.v)*TICK*(goal<s.v?.12:.2)
    const swing=turnBetween(s.heading,s.course)
    const rate=HULLS[s.hull].turn*(.07+.05*Math.min(4,s.v))*TICK*(.5+.5*Math.max(0,s.rig)/100)
    s.heading=(s.heading+Math.max(-rate,Math.min(rate,swing))+TAU)%TAU
    s.x+=Math.sin(s.heading)*s.v*TICK
    s.z-=Math.cos(s.heading)*s.v*TICK
    // Hands at the pumps are hands away from the guns.
    const drillPace=s.pump?PUMP.reload:1
    s.port=Math.max(0,s.port-TICK*drillPace)
    s.starboard=Math.max(0,s.starboard-TICK*drillPace)
    const hull=s.hp/maxHull(s)
    if(hull<LEAK) { const flood=s.pump?PUMP.leak:1; s.hp-=TICK*.16*(1-hull)*flood; s.water=Math.min(1,s.water+TICK*.004*flood) }
  }
  // Hulls push apart rather than overlap.
  for(const [i,a] of b.ships.entries()) for(const c of b.ships.slice(i+1)) {
    const d=gap(a,c)
    if(d<7&&active(a)&&active(c)) {
      const k=(7-d)/2/Math.max(d,.01)
      const dx=(a.x-c.x)*k,dz=(a.z-c.z)*k
      a.x+=dx;a.z+=dz;c.x-=dx;c.z-=dz
    }
  }
  for(const s of b.ships) if(active(s)) {
    if(s.fire) for(const side of ['port','starboard']) if(!s[side]) volley(b,s,side)
    if(s.board) {
      const foe=nearest(s,foesOf(b,s))
      if(foe&&gap(s,foe)<9.5&&foe.v<4.5) melee(b,s,foe)
    }
  }
  for(const s of b.ships) if(active(s)) {
    s.hp=Math.max(0,s.hp); s.rig=Math.max(0,s.rig); s.crew=Math.max(0,s.crew)
    const foe=nearest(s,foesOf(b,s))
    if(s.hp<=0) s.state='sunk'
    else if(hands(s)<s.hands0*.3||(auto(s)&&s.hp<maxHull(s)*.14&&foe&&gap(s,foe)<RANGE)) s.state='struck'
    else if(foe&&gap(s,foe)>FAR) s.state='away'
    else if(auto(s)&&s.goal==='seize'&&hands(s)<s.hands0*.5) s.goal='evade'
    if(s.state!=='active') b.events.push({t:b.t,type:s.state,from:s.id})
  }
  const left=[0,1].map(side=>b.ships.filter(s=>s.side===side&&active(s)))
  if(!left[0].length||!left[1].length||b.t>=LIMIT) {
    for(const s of b.ships) if(active(s)) s.state='held'
    b.over=b.t>=LIMIT&&left[0].length&&left[1].length?'dusk':left[0].length?'won':
      left[1].length&&b.ships.some(s=>s.side===0&&(s.state==='struck'||s.state==='sunk'))?'lost':'parted'
  }
  return b
}
export function resolve(b) {
  while(!b.over) tick(b)
  return b
}
