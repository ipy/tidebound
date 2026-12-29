// The authority: start, step for commands, advance for time.
import {earn,landfall} from './renown.mjs'
import {chanceHour,answer} from './chance.mjs'
import {GOODS,GOOD_IDS,PORTS,PORT_IDS,CULTURES,fairNow,HULLS,REFITS,BUILDINGS,HOMES,recipeOf,COMMON_WORKS,CHARTER,FOUNDING,COMPANIES,RIVALS,RAIDER_WATERS,SITES,SCHEMA,ADRIATIC,sightOf,VALUE,TREKS,MATES,MATE_IDS,MATE_WAGE,CABINS,OFFICE,FEAST,PASSAGES,trades,rangeOf,worksAt} from './data.mjs'
import {MOUTH,TAU,WINDS,wind,current,knotsFor,bearing,distance,isSea,maxHull,capacity,nearestPort,route,DOCKING,wrap,jump,TURN,frozen,PASSAGE_IDS} from './nav.mjs'
import {sound,soundHour,buyChart,sellChart,shiftSands,touch,openPort} from './passages.mjs'
import {townDay,make,target,buyAt,sellAt,growth,manned,wageOf,glut,USUAL,total} from './market.mjs'
import {CELLS,OPENING,RESERVED,site,yields,holds,raising} from './ground.mjs'
import {roll,between,pick} from './random.mjs'
import {createBattle,tick,resolve,AIMS} from './battle.mjs'
import {Refusal,need,zero,portOf,shipOf,mine,flagship,whereabouts,loadOf,roomIn,cargoOf,storeRoom,storeCap,stow,built,note,chronicle,stand,newShip,observe,hear,
  buy,sell,closeTrip,setSail,canClear,repair,repairQuote,shipValue,removeShip,quote,beaconNear,inLee,visible,day,aboard,skilled,resident,havenOf,favor,mapmaker,buildCost,nameOfWork,pace,creditLimit,officeIncome,consorts,flagOf,draught,havens,harbors,freshPort,mayBuild,yearOf,traders,gap,esteem,landed,leads} from './core.mjs'
import {captainHour,rivalHour,departures,rivalWeek,raiderHour,freshName,freshCaptain,PACK,valueOf,lull} from './agents.mjs'
import {housesDay,cleared,regardOf,FEUD} from './houses.mjs'
import {supply,cartsHour,share,letRooms,partnersWeek,pledge,bondDue,bondsDay,callBond} from './partners.mjs'
import {sit,everyone,common,seatOf,foreign,holder,anyone,isSeat,waiting,together} from './seats.mjs'
import {plansDay,counsel,fade,skillOf,LEVELS} from './plans.mjs'
import {charge,rise,seatStanding} from './letters.mjs'
import {scene,choose,storyHour,awaiting} from './story.mjs'
import {fight} from './assault.mjs'
import * as coast from './coastal.mjs'
import * as land from './found.mjs'
import {weekly,accept,deliver,overdue,arrivals,wardsOf} from './contracts.mjs'

const flows=()=>({made:zero(),used:zero(),land:zero(),lost:zero(),found:zero(),loans:0})
export function start(seed=1550) {
  const w={v:SCHEMA,seed:seed>>>0,serial:0,hour:8,weather:{kind:'maestral',from:WINDS.maestral.from,knots:11,until:44,next:'breeze'},
    ports:[],companies:{},ships:[],you:{ship:null,port:null},reports:{},notes:[],journal:[],ledger:[],contracts:[],pacts:[],found:{},done:{},
    story:{stage:0},fame:0,rank:0,rises:[],letters:{},landed:{zara:0},omen:9,omens:{},asked:{},cache:null,pilot:false,bounty:0,pending:null,battle:null,hails:{},flow:flows(),stance:'evade',
    charts:{},published:[],depths:Object.fromEntries(PASSAGE_IDS.map(id=>[id,PASSAGES[id].feet])),sounding:null,rounded:false,
    wars:[],cordons:[],commission:null,siege:null,assault:null,
    mates:{},tales:{},atlas:{stage:0,sheets:{}},houses:{},regard:Object.fromEntries(RIVALS.map(id=>[id,{n:0}])),sold:{},oath:0,offices:{},debt:0,trek:null,feasts:{},kept:{},carts:[],rivalry:1,plans:{}}
  w.ports=PORT_IDS.map(id=>freshPort(id))
  for(const p of w.ports) p.guard.men=p.guard.full=coast.garrison(p)
  for(const p of w.ports) for(const g of GOOD_IDS) if(trades(p.id,g)) {
    const net=(PORTS[p.id].makes.find(m=>m[0]===g)?.[1]||0)-(PORTS[p.id].uses[g]||0)
    p.stock[g]=Math.max(3,Math.round(target(p,g)*(1+Math.sign(net)*(.35+.3*roll(w)))))
  }
  for(const id of ['you',...RIVALS]) {
    w.companies[id]={cash:id==='you'?720:COMPANIES[id].cash,arrears:0,earned:0}
    w.reports[id]={}
  }
  // Everyone knows their own waters. Word of farther ports has to be fetched.
  for(const id of ['you',...RIVALS]) for(const p of w.ports) if((id==='you'?ADRIATIC:rangeOf(id)).includes(p.id)) observe(w,id,p)
  const first=newShip(w,'you','brigantine','Santa Fosca',MOUTH.zara,'zara')
  w.you.ship=first.id
  for(const id of RIVALS) for(const hull of COMPANIES[id].ships) newShip(w,id,hull,freshName(w),MOUTH[COMPANIES[id].home],COMPANIES[id].home)
  for(const water of RAIDER_WATERS) for(let i=0;i<water.ships;i++) addRaider(w,water,120+i*140)
  for(const p of w.ports) for(let i=0;i<2;i++) weekly(w,p)
  chronicle(w,'begin',{})
  return w
}
function addRaider(w,water,quiet) {
  const cove=route(water.at,water.at).points[0]
  const s=newShip(w,'raider',water.hull,water.id,cove)
  Object.assign(s,{crew:PACK,base:water.id,cove,quiet:w.hour+quiet,stores:1e6})
}

// ---- time ----
function weatherHour(w) {
  if(w.hour<w.weather.until) return
  const m=Math.floor((day(w)+59)%365/30.42),winter=m<3||m>9
  const kind=w.weather.next
  const knots=kind==='bora'?between(w,15,winter?43:29):kind==='sirocco'?between(w,13,winter?35:26):kind==='maestral'?between(w,8,18):between(w,4,11)
  const bag=winter?['bora','bora','sirocco','sirocco','breeze','breeze','maestral']:['maestral','maestral','maestral','breeze','breeze','sirocco','bora']
  let next=pick(w,bag)
  if(next===kind) next='breeze'===kind?'maestral':'breeze'
  w.weather={kind,from:kind==='breeze'?roll(w)*TAU:WINDS[kind].from+(roll(w)-.5)*.3,knots,until:w.hour+between(w,14,kind==='bora'?46:58),next}
}
export function strain(w,s,air,sail) {
  if(air.knots<=28||sail===0&&air.knots<36) return
  const force=(air.knots-28)*(sail===2?.075:.026)*(inLee(s.x,s.y)?.45:1)*(beaconNear(w,s.x,s.y)?.6:1)*(HULLS[s.hull].storm??1)*(s.owner==='you'&&havenOf(w,'pilot').some(id=>distance([s.x,s.y],MOUTH[id])<300)?.5:1)
  s.hp=Math.max(0,s.hp-force)
  s.rig=Math.max(5,s.rig-force*1.5)
}
// Miles made good in an hour on a set course: the slowest of the company, with or against the current.
function making(w,s,sail,air,load) {
  const cur=current(s.x,s.y),set=cur[0]*Math.sin(s.heading)-cur[1]*Math.cos(s.heading),of=(o,n)=>Math.max(.6,knotsFor(o,s.heading,sail,air,n))
  return Math.min(Math.max(.6,knotsFor(s,s.heading,sail,air,load)*pace(w,s)+set),...wardsOf(w,s).map(o=>of(o,20)),...consorts(w,s).map(o=>of(o,loadOf(o))))
}
// Where an hour under the helm carries her, current included.
function drift(w,s,air,load) {
  const {sail,heading}=s.helm,v=Math.min(knotsFor(s,heading,sail,air,load)*pace(w,s),...consorts(w,s).map(o=>knotsFor(o,heading,sail,air,loadOf(o)))),cur=current(s.x,s.y)
  return [Math.sin(heading)*v+cur[0],cur[1]-Math.cos(heading)*v]
}
// Knots over the ground, as the deck shows them.
export function headway(w,s) {
  const air=wind(w,s.x,s.y),load=loadOf(s)
  return s.helm?s.helm.sail?Math.hypot(...drift(w,s,air,load)):0:s.voyage?making(w,s,air.knots>24?1:2,air,load):0
}
function sailHour(w,s) {
  if(s.hove>w.hour) { s.stores=Math.max(0,s.stores-1); return }
  const air=wind(w,s.x,s.y),load=loadOf(s)
  if(s.owner!=='raider'&&(w.hour%3||!aboard(w,s,'quartermaster'))) s.stores--
  if(s.rig<80&&aboard(w,s,'shipwright')) s.rig=Math.min(80,s.rig+.25)
  if(s.stores<0) {
    s.stores=0
    if(w.hour%(aboard(w,s,'surgeon')?16:8)===0&&s.crew>HULLS[s.hull].crew*.4) { s.crew--; if(s.owner==='you'&&w.hour%24===0) note(w,'hungry',{ship:s.name,ref:s.id}) }
  }
  const ward=w.contracts.find(c=>c.ward===s.id)
  if(ward) {
    // A convoyed merchant keeps station on its escort.
    const lead=shipOf(w,ward.ship)
    if(lead&&!lead.port) { s.heading=lead.heading; s.x=lead.x-Math.sin(lead.heading)*1.2; s.y=lead.y+Math.cos(lead.heading)*1.2; if(!isSea(s.x,s.y)) { s.x=lead.x; s.y=lead.y } }
    return
  }
  if(s.join) {
    const lead=flagship(w)
    if(lead&&!lead.port&&gap(lead,s)<9) {
      const place=consorts(w,lead).indexOf(s)+1,side=place%2?1:-1,back=.7*Math.ceil(place/2)
      s.heading=lead.heading
      const x=lead.x-Math.sin(lead.heading)*back+Math.cos(lead.heading)*side*.6,y=lead.y+Math.cos(lead.heading)*back+Math.sin(lead.heading)*side*.6
      if(isSea(x,y)) { s.x=x; s.y=y } else { s.x=lead.x; s.y=lead.y }
      strain(w,s,air,lead.helm?lead.helm.sail:lead.voyage?air.knots>24?1:2:0)
      if(s.hp<=0) sink(w,s)
      return
    }
    // Parted from the flagship: the captain makes for the nearest port that will have them.
    s.join=false
    if(!s.voyage) setSail(w,s,nearestPort(s.x,s.y,havens(w,s)),'direct')
  }
  // Ice, or a bottom nearer than the chart says, ends the hour.
  if(frozen(w.hour,s.x,s.y,HULLS[s.hull].ice)) {
    const free=openPort(w,s)
    if(s.owner==='you'&&s.voyage?.to!==free) note(w,'ice',{ship:s.name,ref:s.id,port:free})
    // Boats and ice saws win back the open lead a ship came in by.
    s.helm=null; s.voyage={to:free,points:route([s.x,s.y],MOUTH[free]).points,i:1,style:'direct'}
  }
  if((s.voyage||s.helm?.sail)&&s.owner!=='raider'&&touch(w,s,draught(s))) { if(s.helm) s.helm.sail=0; return }
  if(s.helm) {
    s.heading=s.helm.heading
    if(s.helm.sail) {
      const [dx,dy]=drift(w,s,air,load),x=s.x+dx,y=s.y+dy
      // Check the whole hour's track, not only its end.
      const clear=[.25,.5,.75,1].every(t=>isSea(s.x+(x-s.x)*t,s.y+(y-s.y)*t))
      if(clear) { const [a,b,turn]=wrap(x,y); s.x=a; s.y=b; s.lap=(s.lap||0)+turn }
      else { s.helm.sail=0; s.hp=Math.max(0,s.hp-2*(HULLS[s.hull].ground??1)*(aboard(w,s,'pilot')?.5:1)); note(w,'aground',{ship:s.name,ref:s.id}) }
    }
    strain(w,s,air,s.helm.sail)
  } else if(s.voyage) {
    const sail=air.knots>24?1:2
    let time=1
    const v=s.voyage
    while(time>1e-6&&v.i<v.points.length) {
      const goal=v.points[v.i],d=distance([s.x,s.y],goal)
      if(jump([s.x,s.y],goal)) { s.lap=(s.lap||0)+Math.sign(s.x-goal[0]); [s.x,s.y]=goal; v.i++; continue }
      if(d>1e-6) s.heading=bearing([s.x,s.y],goal)
      const k=making(w,s,sail,air,load)
      const step=Math.min(d,k*time)
      if(d>1e-6) { s.x+=(goal[0]-s.x)*step/d; s.y+=(goal[1]-s.y)*step/d }
      time-=step/k
      if(step>=d-1e-6) v.i++
    }
    strain(w,s,air,sail)
    if(v.i>=v.points.length) { if(v.to) return dock(w,s,v.to); s.voyage=null; if(s.id===w.you.ship) note(w,'waypoint',{ship:s.name}) }
  } else strain(w,s,air,0)
  if(s.hp<=0) sink(w,s)
}
function sink(w,s) {
  for(const g of GOOD_IDS) w.flow.lost[g]+=s.cargo[g]
  if(s.owner==='you') { note(w,'foundered',{ship:s.name}); chronicle(w,'foundered',{ship:s.name}) }
  removeShip(w,s)
}
function dock(w,s,id) {
  const p=portOf(w,id),line=consorts(w,s)
  if(s.owner==='you'&&p.standing<=-40&&p.flag!=='you') { s.voyage=null; s.helm=null; note(w,'turnedAway',{ship:s.name,port:id}); return }
  s.port=id; [s.x,s.y]=MOUTH[id]
  s.voyage=null; s.helm=null; s.free=w.hour; s.berth=null; s.heading=Math.PI; s.waits=0
  if(s.trip) { s.trip.to=id; s.trip.closed=w.hour }
  if(s.id===w.you.ship) {
    // The same quay with another count of turns behind it: this ship has been around the world.
    s.wake??={}; const lap=s.lap||0
    if(id in s.wake&&s.wake[id]!==lap&&!w.rounded) { w.rounded=true; note(w,'rounded',{ship:s.name,port:id}); chronicle(w,'rounded',{ship:s.name,port:id}); earn(w,250) }
    s.wake[id]??=lap
  }
  for(const ward of wardsOf(w,s)) { ward.port=id; [ward.x,ward.y]=MOUTH[id] }
  if(w.reports[s.owner]) observe(w,s.owner,p)
  if(s.owner==='client') {
    const c=w.companies.you,half=Math.min(c.arrears,Math.floor(s.pay/2))
    c.arrears-=half; c.cash+=s.pay-half
    note(w,'passagePaid',{port:id,pay:s.pay})
    w.done.passage=(w.done.passage||0)+1
    w.ships=w.ships.filter(o=>o!==s)
    w.you={ship:null,port:id}
    return
  }
  if(s.owner==='crown') return coast.crownDocks(w,s)
  if(s.owner!=='you') return
  for(const o of line) dock(w,o,id)
  if(s.id===w.you.ship) landfall(w,id,PORTS[id].sea!=='adriatic')
  if(s.bond) bondDue(w,s)
  arrivals(w,s)
  if(w.bounty&&p.standing>-40&&p.flag!=='ottoman') {
    const pay=w.bounty*140
    w.companies.you.cash+=pay; stand(w,id,4*w.bounty); w.bounty=0
    note(w,'bounty',{port:id,pay})
  }
  // A hired ship cannot speak for the captain. Say so, once a season for each port.
  if(s.owner==='you'&&s.id!==w.you.ship&&awaiting(w).includes(id)&&!(w.asked[id]>w.hour)) { w.asked[id]=w.hour+90*24; note(w,'asked',{ship:s.name,ref:s.id,port:id}) }
  else if(s.id===w.you.ship||!s.order&&!s.join) note(w,'arrived',{ship:s.name,ref:s.id,port:id})
}
function discoveries(w) {
  const s=flagship(w)
  if(!s||s.port) return
  for(const [id,at] of Object.entries(SITES)) if(!w.found[id]&&distance([s.x,s.y],at)<sightOf(id)) {
    w.found[id]={hour:w.hour,sold:false}
    note(w,'found',{site:id}); chronicle(w,'found',{site:id}); earn(w,15)
  }
}
function contacts(w) {
  for(const r of w.ships.filter(s=>s.owner==='raider'&&s.prey&&s.quiet<=w.hour)) {
    const prey=shipOf(w,r.prey)
    if(!prey||prey.port||foreign(w,prey)||distance([r.x,r.y],[prey.x,prey.y])>1.6) continue
    const lead=w.contracts.find(c=>c.ward===prey.id)
    const target=lead?shipOf(w,lead.ship):prey.join&&flagship(w)&&!flagship(w).port?flagship(w):prey
    const foes=w.ships.filter(o=>o.owner==='raider'&&o.quiet<=w.hour&&distance([o.x,o.y],[r.x,r.y])<5).slice(0,2).map(o=>o.id)
    if(target.id===w.you.ship) {
      // An unknown captain draws the weakest crew. A name draws the rest.
      if(w.rank<3) foes.length=1
      for(const id of foes) { const f=shipOf(w,id); f.crew=Math.min(f.crew,20+w.rank*7) }
      w.pending={kind:'raid',foes}; note(w,'raid',{ship:target.name,ref:target.id}); return
    }
    const goal=target.owner==='you'?w.stance:'evade'
    settle(w,resolve(muster(w,target,foes,goal)))
  }
}
export function muster(w,s,foes,goal,seize=false) {
  const entry=(ship,side,goal)=>({ship,side,goal,load:loadOf(ship),drill:aboard(w,ship,'gunner')?1.3:1})
  const friends=wardsOf(w,s),line=consorts(w,s)
  const seed=Math.floor(roll(w)*2**32)
  const theirs=o=>o.owner==='crown'?(seize==='cordon'?'seize':'fight'):seize?(HULLS[o.hull].guns>12?'fight':'evade'):'seize'
  return createBattle([entry(s,0,goal),...line.map(o=>entry(o,0,goal)),...friends.map(o=>entry(o,0,'evade')),
    ...foes.map(id=>entry(shipOf(w,id),1,theirs(shipOf(w,id))))],wind(w,s.x,s.y),seed)
}
// A lost raider is replaced after some weeks. Houses that trade nearby hear who did it.
function lair(w,base,yours) {
  w.lairs=[...(w.lairs||[]),{base,hour:w.hour+24*between(w,18,34)*lull(w,base)}]
  if(yours) cleared(w,base)
}
// Apply one finished engagement to the world exactly once.
export function settle(w,b) {
  const of=side=>b.ships.filter(s=>s.side===side)
  const yours=of(0).find(s=>shipOf(w,s.id)?.owner==='you')
  const loot=zero()
  const foes=of(1).map(r=>shipOf(w,r.id)).filter(Boolean).map(s=>({...s}))
  let prizes=0,sunk=0,taken=0,bounty=0,won=0
  for(const r of b.ships) {
    const s=shipOf(w,r.id)
    if(!s) continue
    s.hp=Math.max(1,Math.round(r.hp)); s.rig=Math.max(5,Math.round(r.rig)); s.crew=Math.max(2,Math.round(r.crew+(aboard(w,s,'surgeon')&&r.state!=='sunk'?Math.max(0,s.crew-r.crew)/2:0)))
    if(s.troops) s.troops=Math.round(r.troops)
    s.quiet=Math.max(s.quiet,w.hour+(s.owner==='raider'?110:0)); s.spared=w.hour+40; s.prey=null
    if(r.state==='sunk') {
      for(const g of GOOD_IDS) w.flow.lost[g]+=s.cargo[g]
      if(s.owner==='crown') won+=yours?1:0
      if(s.owner==='raider') { sunk+=yours?1:0; lair(w,s.base,yours) }
      if(s.owner==='you') chronicle(w,'sunk',{ship:s.name})
      removeShip(w,s)
    } else if(r.state==='struck') {
      const victor=b.ships.find(o=>o.side!==r.side&&o.state==='held')
      const victorShip=victor&&shipOf(w,victor.id)
      if(!victorShip) continue
      if(s.owner==='raider'&&victorShip.owner==='you') {
        taken++
        const hands=Math.min(10,Math.floor(victorShip.crew/4))
        victorShip.crew-=hands
        lair(w,s.base,yours)
        Object.assign(s,{owner:'you',name:freshName(w),crew:hands,stores:96,order:null,captain:null,free:w.hour,quiet:0})
        const home=nearestPort(s.x,s.y,havens(w,s))
        setSail(w,s,home,'direct')
      } else if(s.owner==='crown') {
        // A lawful prize goes before a court. Without a commission nobody will buy it.
        won+=yours?1:0
        if(yours&&coast.lawful(w,s.colors)) bounty+=coast.prizeOf(s)
        removeShip(w,s)
      } else {
        // The beaten hull is stripped and released. Its people get home.
        for(const g of GOOD_IDS) {
          const n=s.owner==='you'?Math.ceil(s.cargo[g]/2):s.cargo[g],keep=victorShip.owner==='you'?Math.min(n,roomIn(victorShip)):0
          loot[g]+=keep
          victorShip.cargo[g]+=keep
          w.flow.lost[g]+=n-keep
          s.basis[g]=n&&n<s.cargo[g]?s.basis[g]-Math.round(s.basis[g]*n/s.cargo[g]):0; s.cargo[g]-=n
        }
        if(s.owner!=='you') for(const f of s.freight) { const c=w.contracts.find(c=>c.id===f.contract); if(c) c.broken=true }
        if(s.owner!=='you') s.freight=[]
        for(const c of w.contracts) if(c.ward===s.id) c.broken=true
        const purse=w.companies[s.owner]
        if(purse&&['raider','crown'].includes(victorShip.owner)) { const n=Math.min(400,Math.floor(purse.cash*.12)); purse.cash-=n; prizes+=n }
        s.crew=Math.max(s.crew,Math.ceil(HULLS[s.hull].crew*.45))
        s.hp=Math.max(s.hp,maxHull(s)*.2); s.rig=Math.max(s.rig,25)
      }
    }
  }
  w.bounty+=sunk+taken
  if(bounty) { w.companies.you.cash+=bounty; w.flow.loans+=bounty; note(w,'prize',{n:bounty}) }
  if(yours) earn(w,(sunk+taken)*18+won*22+(b.over==='won'?6:0))
  if(yours) {
    const data={ship:yours.name,result:yours.state==='struck'?'struck':yours.state==='sunk'?'sunk':b.over,ransom:prizes,sunk,taken,loot:GOOD_IDS.reduce((n,g)=>n+loot[g],0)}
    data.sunk+=won
    note(w,'battle',data)
    chronicle(w,'battle',data)
  }
  if(w.battle===b) { w.battle=null; w.pending=null }
  coast.afterBattle(w,foes,b.over==='won')
}
function construction(w,p) {
  const c=w.companies.you
  for(const b of p.works) {
    const def=b.rank?HOMES[b.rank]:BUILDINGS[b.type],work=nameOfWork(b)
    if(!b.done) {
      b.why=null
      for(const g in b.mats) {
        const own=Math.min(b.mats[g],p.store[g])
        if(own) { p.storeCost[g]-=Math.round(p.storeCost[g]*own/p.store[g]); p.store[g]-=own; b.mats[g]-=own; w.flow.used[g]+=own }
        for(let i=0;i<5&&b.mats[g];i++) {
          const cost=buyAt(p,g)
          if(!p.stock[g]) { b.why=g; break }
          if(c.cash<cost) { b.why='cash'; break }
          c.cash-=cost; p.stock[g]--; b.mats[g]--; b.spent+=cost; w.flow.used[g]++
        }
      }
      const all=Object.values(def.mats).reduce((a,n)=>a+n,0),missing=Object.values(b.mats).reduce((a,n)=>a+n,0)
      // Work proceeds only as far as delivered material allows.
      if((def.days-b.left+1)/def.days<=1-missing/all+1e-9) b.left--
      else b.why??='materials'
      if(b.left<=0) {
        b.done=true; b.why=null
        if(def.berth) p.berths.push(w.hour)
        note(w,'built',{port:p.id,work}); chronicle(w,'built',{port:p.id,work}); earn(w,14)
        stand(w,p.id,3)
      }
      continue
    }
    if(def.wage) {
      const wage=wageOf(p,b.type)
      if(c.cash<wage) { b.why='cash'; continue }
      c.cash-=wage; b.run=(b.run||0)-wage
    }
    b.why=null
    if(!def.recipe) continue
    const [good,rate,inputs]=recipeOf(p.id,b.type),stocked=built(p,'warehouse'),hands=manned(p,b),place=yields(p,b.type,b.lot)
    if((!stocked||storeRoom(p)<=0)&&glut(p,good)) { b.why='glut'; continue }
    for(const [g,per] of Object.entries(inputs)) {
      const want=Math.max(0,Math.ceil(rate*place*per)-p.store[g])
      for(let i=0;i<want&&p.stock[g]>0&&buyAt(p,g)<=c.cash&&buyAt(p,g)<GOODS[g].base*1.9;i++) {
        const cost=buyAt(p,g)
        c.cash-=cost; p.stock[g]--; p.store[g]++; p.storeCost[g]+=cost
      }
    }
    const before={...p.store}
    b.rest??={}
    const {made,used,missing}=make(p.store,b.rest,[good,rate,inputs],hands*place)
    let inputCost=0
    for(const g in used) if(used[g]) {
      const share=Math.round(p.storeCost[g]*used[g]/before[g])
      p.storeCost[g]-=share; inputCost+=share; w.flow.used[g]+=used[g]
    }
    w.flow.made[good]+=made
    p.storeCost[good]+=inputCost
    b.run=(b.run||0)+made*sellAt(p,good)-inputCost
    b.why=missing??(hands<.9?'hands':null)
    // Output leaves by the market when there is nowhere to keep it.
    const spill=stocked?Math.max(0,-storeRoom(p)):made
    for(let i=0;i<spill&&p.store[good]>0;i++) {
      const gain=sellAt(p,good)+favor(w,p.id,sellAt(p,good))
      c.cash+=gain
      p.storeCost[good]-=Math.round(p.storeCost[good]/p.store[good])
      p.store[good]--; p.stock[good]++
    }
    b.made=(b.made||0)+made
  }
}
// The factor follows the captain's written rules, at the same quotes as anyone.
function factor(w,p) {
  const c=w.companies.you,store=p.works.find(b=>b.done&&b.type==='warehouse')
  if(!store) return
  for(const [g,{mode,keep,price}] of Object.entries(p.terms)) {
    if(mode==='stock') for(let room=storeRoom(p);room>0&&p.store[g]<keep&&p.stock[g]>0;room--) {
      const cost=buyAt(p,g)
      if(cost>price||cost>c.cash) break
      c.cash-=cost; p.stock[g]--; p.store[g]++; p.storeCost[g]+=cost
    }
    if(mode==='sell') while(p.store[g]>keep) {
      const gain=sellAt(p,g)+favor(w,p.id,sellAt(p,g)),basis=Math.round(p.storeCost[g]/p.store[g])
      if(gain<price) break
      c.cash+=gain; p.storeCost[g]-=basis; p.store[g]--; p.stock[g]++; landed(p,'you',1); store.run=(store.run||0)+gain-basis
    }
  }
}
// What a company pays its people every day.
export function wages(w,id) {
  let due=0
  for(const s of w.ships) if(s.owner===id) due+=HULLS[s.hull].wage+(s.captain?2:0)+Math.ceil((s.troops||0)*.1)
  if(id==='you') due+=w.ports.reduce((n,p)=>n+(p.held?Math.ceil(p.guard.men*.1):0),0)
  if(id==='you') due+=Object.keys(w.mates).filter(m=>w.tales[m]?.[2]!=='a').length*MATE_WAGE
  return due
}
// The day's wages, with whatever is still owed.
function payday(w,id) {
  const c=w.companies[id],due=c.arrears+wages(w,id)
  const paid=Math.min(c.cash,due)
  c.cash-=paid
  if(id==='you'&&!c.arrears&&due>paid) note(w,'arrears',{owed:due-paid})
  c.arrears=due-paid
}
function captainDay(w) {
  payday(w,'you')
  overdue(w); housesDay(w); bondsDay(w)
  if(w.trek&&w.trek.until<=w.hour) {
    const {site}=w.trek
    w.trek=null; w.found[site]={hour:w.hour,sold:false}
    note(w,'found',{site}); chronicle(w,'found',{site}); earn(w,25)
  }
  w.pacts=w.pacts.filter(p=>p.until>w.hour)
  for(const p of w.ports) {
    if(p.standing<0) p.standing=Math.min(0,p.standing+.25)
    if(built(p,'warehouse')) observe(w,'you',p)
    if(p.founder==='you') { land.openingDay(w,p); land.breadDay(w,p) }
  }
}
function captainWeek(w) {
  for(const p of w.ports) { weekly(w,p); partnersWeek(w,p); if(leads(p,'you')) stand(w,p.id,.5) }
  for(const id of havenOf(w,'broker')) observe(w,'you',portOf(w,id))
  // A printed map is written on by everyone who sails with it.
  if(w.atlas.end==='publish') for(const id of Object.keys(w.landed)) observe(w,'you',portOf(w,id))
  const c=w.companies.you
  if(w.debt) {
    const due=Math.ceil(w.debt*.015),paid=Math.min(due,c.cash)
    c.cash-=paid; w.debt+=due-paid
    if(w.debt>creditLimit(w)*1.3) {
      // An overdrawn book is called in, a quarter of the treasury at a time.
      const taken=Math.min(w.debt,Math.floor(c.cash/4))
      c.cash-=taken; w.debt-=taken
      note(w,'called',{taken})
    }
  }
  for(const [id,policy] of Object.entries(w.offices)) {
    c.cash+=officeIncome(w,id)
    stand(w,id,{low:1,even:-.25,high:-2}[policy])
    if(!portOf(w,id).held&&portOf(w,id).standing<10) { delete w.offices[id]; note(w,'unseated',{port:id}) }
  }
  for(const p of w.ports) if(p.founder==='you') {
    const dues=Math.round(p.pop/32)
    w.companies.you.cash+=dues; w.dues=(w.dues||0)+dues
  }
  land.fundWeek(w)
}
function midnight(w) {
  if((day(w)+59)%365===75) common(w,()=>shiftSands(w))
  for(const p of w.ports) townDay(w,p)
  everyone(w,()=>{ for(const p of w.ports) { construction(w,p); factor(w,p) } })
  for(const p of w.ports) coast.garrisonDay(w,p)
  for(const id of RIVALS) payday(w,id)
  everyone(w,()=>captainDay(w))
  common(w,()=>plansDay(w))
  for(const l of w.lairs||[]) if(l.hour<=w.hour) addRaider(w,RAIDER_WATERS.find(r=>r.id===l.base),0)
  w.lairs=(w.lairs||[]).filter(l=>l.hour>w.hour)
  if(day(w)%7) return
  everyone(w,()=>captainWeek(w))
  for(const p of w.ports) fade(p)
  common(w,()=>rivalWeek(w))
  for(const p of w.ports) { sit(w,holder(w,p)??w.seat); coast.garrisonWeek(w,p) }
  common(w,()=>coast.warWeek(w))
}
function hourly(w) {
  weatherHour(w)
  for(const s of [...w.ships]) {
    if(!w.ships.includes(s)) continue
    sit(w,seatOf(w,s))
    if(s.owner==='raider') raiderHour(w,s)
    if(!s.port) { if(s.owner!=='raider'||s.voyage) sailHour(w,s) }
    else if(s.cast&&s.free<=w.hour) castOff(w,s)
    else if(s.free<=w.hour) {
      if(s.owner==='you') captainHour(w,s)
      else if(RIVALS.includes(s.owner)) rivalHour(w,s)
      if(s.free<=w.hour) departures(w,s)
    }
  }
  everyone(w,()=>{
    contacts(w)
    coast.siegeHour(w)
    if(!w.pending) coast.watchHour(w)
    if(!w.pending) coast.crownHour(w)
    if(!w.siege) chanceHour(w)
    discoveries(w)
    storyHour(w)
    soundHour(w)
    land.prospectHour(w)
    cartsHour(w)
  })
  w.hour++
  if(w.hour%24===0) midnight(w)
}
// Returns the hours actually processed. Stops at a decision only the captain can make.
export function advance(w,hours) {
  let n=0
  while(n<hours&&!waiting(w).length) { hourly(w); n++ }
  return n
}
// One world for several captains, each with a ship and a purse of their own.
export function startShared(seed,names) {
  return together(start(seed),names,w=>{
    w.you={ship:newShip(w,'you','brigantine',freshName(w),MOUTH.zara,'zara').id,port:null}
    for(let i=0;i<2;i++) for(const p of w.ports) weekly(w,p)
  })
}
// Run the open engagement. Orders apply to the flagship only.
export function engage(w,ticks,delegated=false) {
  const b=w.battle
  if(!b) return
  for(let i=0;i<ticks&&!b.over;i++) tick(b,s=>delegated||s.id!==b.mine&&!s.hand)
}
// The same for a fight ashore. The officer leads every company without an order of its own.
export function storm(w,ticks,delegated=false) {
  const b=w.assault
  if(!b) return
  for(let i=0;i<ticks&&!b.over;i++) fight(b,u=>delegated||u.side!==b.mine||!u.hand)
}

// Leaves with the order given while the holds were still being worked.
function castOff(w,s) {
  const {goal,style}=s.cast
  s.cast=null
  // Money or a welcome can be gone by the time the hold is ready. The ship then stays and says so.
  try { depart(w,s,goal,style) }
  catch(e) { if(!(e instanceof Refusal)) throw e; note(w,'kept',{ship:s.name,ref:s.id}) }
}
// The flagship leaves with everything that sails in its company.
function depart(w,s,goal,style) {
  const line=s.port?consorts(w,s):[]
  if(s.port&&s.id===w.you.ship) (s.wake??={})[s.port]??=s.lap||0
  setSail(w,s,goal,style)
  for(const o of line) setSail(w,o,goal,style)
  for(const ward of wardsOf(w,s)) { ward.port=null; ward.x=s.x; ward.y=s.y }
}

// Fighting a flag's ships. With its enemy's commission only that flag minds.
function defy(w,flag) {
  const just=coast.lawful(w,flag)
  for(const p of w.ports) if(p.flag===flag) stand(w,p.id,just?-8:-28)
  if(!just) w.crimes=(w.crimes||0)+1
}

// ---- commands ----
const own=(w,id)=>{ const s=shipOf(w,id??w.you.ship); need(s?.owner==='you','ship'); return s }
const docked=(w,id)=>{ const s=own(w,id); need(s.port,'atSea'); return s }
const whole=n=>Number.isSafeInteger(n)&&n>0
const commands={
  trade(w,{ship,good,qty}) {
    const s=docked(w,ship),p=portOf(w,s.port)
    need(GOOD_IDS.includes(good)&&Number.isSafeInteger(qty)&&qty,'input')
    need(p.standing>-40,'refused')
    need(trades(p.id,good),'noMarket')
    if(qty>0) {
      need(p.stock[good]>=qty,'stock'); need(roomIn(s)>=qty,'room')
      const before=w.companies.you.cash
      buy(w,s,good,qty)
      need(before>=0&&w.companies.you.cash>=0,'cash')
    } else {
      need(s.cargo[good]>=-qty,'goods')
      const scarce=Math.min(-qty,Math.max(0,Math.round(target(p,good)*.6-p.stock[good])))
      const profit=-s.basis[good]*(-qty/s.cargo[good]),gain=sell(w,s,good,-qty)
      if(gain+profit>0) earn(w,(gain+profit)/22)
      if(aboard(w,s,'broker')) w.companies.you.cash+=Math.round(gain*.03)
      stand(w,p.id,Math.min(4,scarce*GOODS[good].base/260))
    }
  },
  store(w,{ship,good,qty}) {
    const s=docked(w,ship),p=portOf(w,s.port)
    need(GOOD_IDS.includes(good)&&Number.isSafeInteger(qty)&&qty,'input')
    need(built(p,'warehouse'),'warehouse')
    if(qty>0) { need(s.cargo[good]>=qty,'goods'); need(storeRoom(p)>=qty,'room') }
    else { need(p.store[good]>=-qty,'goods'); need(roomIn(s)>=-qty,'room') }
    stow(w,p,s,good,qty)
  },
  sail(w,{ship,to,at,style='direct'}) {
    const s=ship===undefined&&flagship(w)?.owner==='client'?flagship(w):own(w,ship)
    need(!w.trek||s.id!==w.you.ship,'trek')
    need(['direct','coastal','wide'].includes(style),'input')
    need(!s.captain||!s.order||s.order.why,'ordered')
    if(s.cast&&to===undefined&&at===undefined) { s.cast=null; return }
    const goal=to??at
    need(w.ports.some(p=>p.id===goal)||(Array.isArray(goal)&&goal.length===2&&goal.every(Number.isFinite)&&isSea(...goal)),'input')
    need(s.owner!=='client'||goal===s.voyage?.to,'client')
    need(goal!==s.port,'here')
    const line=consorts(w,s)
    if(w.siege&&s.id===w.you.ship) coast.liftSiege(w)
    for(const o of line) s.free=Math.max(s.free,o.free)
    if(to) need(portOf(w,to).standing>-40,'refused')
    if(s.port&&s.free>w.hour) { const q=quote(w,s,goal,style); need(q,'noRoute'); need(canClear(w,'you',q.fee),'cash'); s.cast={goal,style}; return }
    depart(w,s,goal,style)
  },
  helm(w,{heading,sail}) {
    const s=flagship(w)
    need(s&&!s.port,'atSea')
    need(s.owner==='you','client')
    need(Number.isFinite(heading)&&[0,1,2].includes(sail),'input')
    if(sail) coast.liftSiege(w)
    s.voyage=null
    s.helm={heading:(heading%TAU+TAU)%TAU,sail}
  },
  dock(w) {
    const s=own(w),id=nearestPort(s.x,s.y,harbors(w))
    need(!s.port&&distance([s.x,s.y],MOUTH[id])<DOCKING(id),'far')
    need(!w.siege,'busy')
    need(portOf(w,id).standing>-40,'refused')
    dock(w,s,id)
  },
  heave(w,{ship}) { const s=own(w,ship); need(!s.port,'atSea'); s.voyage=null; s.helm=null },
  repair(w,{ship}) {
    const s=docked(w,ship),q=repairQuote(w,s)
    need(q.price>0,'sound'); need(w.companies.you.cash>=q.price,'cash')
    repair(w,s)
  },
  refit(w,{ship,kind}) {
    const s=docked(w,ship),r=REFITS[kind],p=portOf(w,s.port)
    need(r&&!s.refit.includes(kind),'input')
    need(PORTS[p.id].sells.length||built(p,'ropeyard'),'yard')
    if(kind==='guns') need(roomIn(s)>=6,'room')
    let cost=r.price
    for(const g of ['timber','iron','pitch']) for(let i=0;i<(r[g]||0);i++) { need(p.stock[g]>0,'stock'); cost+=buyAt(p,g); p.stock[g]--; w.flow.used[g]++ }
    if(resident(w,'shipwright',p.id)) cost=Math.ceil(cost/2)
    need(w.companies.you.cash>=cost,'cash')
    w.companies.you.cash-=cost
    const share=s.hp/maxHull(s)
    s.refit.push(kind)
    s.hp=Math.round(share*maxHull(s))
    s.free=Math.max(s.free,w.hour)+72
  },
  buyShip(w,{hull}) {
    const at=whereabouts(w)
    need(at,'atSea')
    need(PORTS[at].sells.includes(hull),'yard'); need(!(HULLS[hull].from>yearOf(w)),'later')
    need(mine(w).length<24,'busy')
    charge(w,'ship',HULLS[hull].price)
    const s=newShip(w,'you',hull,freshName(w),MOUTH[at],at)
    if(!w.you.ship) w.you={ship:s.id,port:null}
    chronicle(w,'bought',{ship:s.name,hull,port:at})
  },
  sellShip(w,{ship}) {
    const s=docked(w,ship)
    need(!cargoOf(s)&&!s.freight.length&&!s.troops,'goods')
    need(!wardsOf(w,s).length,'busy')
    w.companies.you.cash+=shipValue(s)
    if(s.bond) callBond(w,s)
    closeTrip(w,s)
    const at=s.port
    w.ships=w.ships.filter(o=>o!==s)
    if(w.you.ship===s.id) w.you={ship:null,port:at}
  },
  board(w,{ship}) {
    const s=docked(w,ship)
    need(s.port===whereabouts(w)&&!s.captain,'present')
    w.you={ship:s.id,port:null}
  },
  hire(w,{ship}) {
    const s=docked(w,ship)
    need(!s.captain&&s.id!==w.you.ship,'input')
    need(w.companies.you.cash>=30,'cash')
    w.companies.you.cash-=30
    s.captain=freshCaptain(w)
  },
  dismiss(w,{ship}) { const s=docked(w,ship); need(s.captain,'input'); s.captain=null; s.order=null; s.join=false },
  order(w,{ship,stops,reserve=0,margin=10,style='direct'}) {
    const s=own(w,ship)
    if(!stops) { s.order=null; return }
    need(!s.join,'joined')
    need(s.captain,'captain')
    need(Array.isArray(stops)&&stops.length>1&&stops.length<6&&stops.every(id=>w.ports.some(p=>p.id===id))&&stops.every((id,i)=>id!==stops[(i+1)%stops.length]),'stops')
    need(new Set(stops).size===stops.length,'stops')
    need(Number.isSafeInteger(reserve)&&reserve>=0&&reserve<=999999&&Number.isSafeInteger(margin)&&margin>=0&&margin<=200,'input')
    need(['direct','coastal','wide'].includes(style),'input')
    need(stops.every(id=>portOf(w,id).standing>-40),'refused')
    s.order={stops:[...stops],reserve,margin,style,phase:'land',i:0,why:null,idle:0}
    if(!s.port&&!s.voyage) setSail(w,s,stops[0],style)
    else if(s.port&&!stops.includes(s.port)) s.order.phase='load'
  },
  charter(w) {
    need(!portOf(w,FOUNDING).founder,'gone')
    need(whereabouts(w)===FOUNDING,'present')
    need(Math.max(portOf(w,'venice').standing,portOf(w,'zara').standing)>=CHARTER.standing,'standing')
    need(w.companies.you.cash>=CHARTER.price,'cash')
    w.companies.you.cash-=CHARTER.price
    portOf(w,FOUNDING).founder='you'
    chronicle(w,'charter',{})
  },
  build(w,{port,work,lot}) {
    const p=portOf(w,port),def=BUILDINGS[work]
    need(p&&def&&visible(w,port),'present')
    need(def.berth?['west','east'].includes(lot):Number.isInteger(lot)&&lot>=0&&lot<CELLS&&!RESERVED.has(lot),'lot')
    need(COMMON_WORKS.includes(work)||def.berth||PORTS[port].yards.includes(work),'permit')
    need(!worksAt(p).some(b=>b.lot===lot),'lot')
    need(!def.single||!p.works.some(b=>b.type===work),'gone')
    need(mayBuild(p),port===FOUNDING?'charter':'standing')
    const place=def.berth?{why:null,price:def.price}:site(p,work,lot)
    need(!place.why,place.why)
    const price=buildCost(w,port,place.price)
    charge(w,'work',price)
    if(place.home) { p.houses=p.houses.filter(i=>i!==lot); stand(w,port,-1) }
    p.works.push({type:work,lot,done:false,left:def.days,mats:{...def.mats},spent:price,why:null})
  },
  // A row of homes is raised in place and keeps its tenants meanwhile.
  improve(w,{port,lot}) {
    const p=portOf(w,port),b=p?.works.find(b=>b.lot===lot)
    need(b&&visible(w,port),'present')
    const why=raising(p,b); need(!why,why)
    const next=(b.rank??0)+1,{days,price,mats}=HOMES[next],cost=buildCost(w,port,price)
    charge(w,'work',cost)
    Object.assign(b,{rank:next,done:false,left:days,mats:{...mats},spent:b.spent+cost,why:null})
  },
  pay(w,{port,good}) {
    const p=portOf(w,port)
    need(p&&visible(w,port)&&typeof good==='boolean','input'); need(p.works.length,'present')
    p.pay=good
  },
  raze(w,{port,lot}) {
    const p=portOf(w,port),b=p?.works.find(b=>b.lot===lot)
    need(b&&visible(w,port),'input')
    need(b.type!=='warehouse'||!b.done||storeRoom(p)>=storeCap(p)/p.works.filter(o=>o.done&&o.type===b.type).length,'goods')
    need(b.type!=='steps'||!b.done||!holds(p,lot),'road')
    need(!b.share,'shared')
    if(b.done&&b.type==='berth') p.berths.pop()
    p.works=p.works.filter(o=>o!==b)
    if(!built(p,'warehouse')) { p.terms={}; p.let={want:0,held:0} }
    else p.let.want=Math.min(p.let.want,storeCap(p))
  },
  terms(w,{port,good,mode,keep=0,price}) {
    const p=portOf(w,port)
    need(p&&visible(w,port)&&built(p,'warehouse'),'present')
    need(GOOD_IDS.includes(good)&&['leave','stock','sell'].includes(mode),'input')
    if(mode==='leave') { delete p.terms[good]; return }
    need(trades(port,good),'noMarket')
    need(Number.isSafeInteger(keep)&&keep>=0&&keep<=400&&Number.isSafeInteger(price)&&price>0&&price<=9999,'input')
    p.terms[good]={mode,keep,price}
  },
  rivalry(w,{level}) { need(LEVELS[level],'input'); w.rivalry=level },
  counsel(w,cmd) { counsel(w,cmd) },
  supply(w,{port,lot}) { supply(w,port,lot) },
  share(w,{port,lot,on}) { share(w,port,lot,on) },
  letRooms(w,{port,n}) { letRooms(w,port,n) },
  pledge(w,{ship,to,amount}) { pledge(w,ship,to,amount) },
  accept(w,{contract}) { accept(w,contract) },
  deliver(w,{contract,ship}) { deliver(w,contract,ship??w.you.ship) },
  passage(w,{to}) {
    need(!mine(w).length&&!w.you.ship&&w.you.port,'ship')
    need(w.ports.some(p=>p.id===to)&&to!==w.you.port&&PORTS[to].sea===PORTS[w.you.port].sea&&portOf(w,to).standing>-40,'input')
    const s=newShip(w,'client',traders(w,w.you.port)[1],freshName(w),MOUTH[w.you.port],w.you.port)
    const q=setSail(w,s,to,'coastal')
    s.pay=Math.round(130+q.length*.55)
    s.stores=2000
    w.you={ship:s.id,port:null}
  },
  // Client-funded work for an owner with a hull, an empty hold and no money to leave port.
  errand(w,{to}) {
    const s=docked(w),p=portOf(w,s.port)
    need(w.companies.you.cash<40&&!loadOf(s),'solvent')
    need(w.ports.some(p=>p.id===to)&&to!==s.port&&PORTS[to].sea===PORTS[s.port].sea&&portOf(w,to).standing>-40,'input')
    const q=quote(w,s,to,'coastal'),qty=Math.min(10,roomIn(s))
    need(q,'noRoute')
    const c={id:'c'+ ++w.serial,kind:'freight',port:p.id,to,qty,pay:Math.round(75+q.length*.35),days:30,due:w.hour+720,offer:w.hour,taken:true,ship:s.id}
    w.contracts.push(c)
    s.freight.push({contract:c.id,qty,to})
    w.companies.you.cash+=q.fee
    s.free=w.hour
    setSail(w,s,to,'coastal')
  },
  hail(w,{ship}) {
    const s=flagship(w),o=shipOf(w,ship)
    need(s&&!s.port&&o&&!o.port&&distance([s.x,s.y],[o.x,o.y])<14,'far')
    need(RIVALS.includes(o.owner)&&!(w.hails[o.id]>w.hour),'silent')
    w.hails[o.id]=w.hour+96
    for(const [id,r] of Object.entries(w.reports[o.owner])) hear(w,'you',id,r)
    note(w,'hailed',{ship:o.name,rival:o.owner})
  },
  attack(w,{ship}) {
    const s=own(w),o=shipOf(w,ship)
    need(!s.port&&o&&!o.port&&!['you','guild','client'].includes(o.owner)&&!isSeat(o.owner)&&distance([s.x,s.y],[o.x,o.y])<14,'far')
    need((o.spared||0)<w.hour,'silent')
    if(o.owner!=='raider') defy(w,o.owner==='crown'?o.colors:flagOf(w,COMPANIES[o.owner].home))
    const foes=o.owner==='crown'?w.ships.filter(x=>x.owner==='crown'&&x.post===o.post&&!x.port&&distance([x.x,x.y],[o.x,o.y])<6).map(x=>x.id):[o.id]
    w.battle=muster(w,s,foes,o.owner==='crown'?'fight':'seize',true)
    if(RIVALS.includes(o.owner)) esteem(w,o.owner,-40,'attack')
    w.battle.mine=s.id
    w.pending={kind:'battle'}
  },
  encounter(w,{choice}) {
    need(w.pending?.kind==='raid','input')
    const s=flagship(w),foes=w.pending.foes
    if(choice==='pay') {
      const price=tribute(w)
      need(w.companies.you.cash>=price,'cash')
      w.companies.you.cash-=price
      for(const id of foes) shipOf(w,id).quiet=w.hour+60
      s.spared=w.hour+72
      for(const o of wardsOf(w,s)) o.spared=s.spared
      w.pending=null
      return
    }
    need(['fight','flee','officer'].includes(choice),'input')
    const b=muster(w,s,foes,choice==='flee'?'evade':choice==='fight'?'fight':w.stance)
    b.mine=s.id
    w.battle=b
    w.pending={kind:'battle'}
    if(choice==='officer') settle(w,resolve(b))
  },
  // Challenged by ships that watch a port.
  cordon(w,{choice}) {
    need(w.pending?.kind==='cordon'&&['turn','run','fight'].includes(choice),'input')
    const s=flagship(w),{foes,by}=w.pending
    if(choice==='turn') { w.pending=null; s.voyage=null; s.helm=null; s.spared=w.hour+18; return }
    if(choice==='fight') defy(w,by)
    // By night only one of them is near enough to follow.
    const dark=w.hour%24<6||w.hour%24>19
    w.battle=muster(w,s,choice==='run'&&dark?foes.slice(-1):foes,choice==='run'?'evade':'fight','cordon')
    w.battle.mine=s.id; w.pending={kind:'battle'}
  },
  relief(w,{choice}) {
    need(w.pending?.kind==='relief'&&['fight','officer','withdraw'].includes(choice),'input')
    const s=flagship(w),{foes}=w.pending
    if(choice==='withdraw') { w.pending=null; coast.liftSiege(w); s.spared=w.hour+72; for(const id of foes) shipOf(w,id).spared=w.hour+72; return }
    w.battle=muster(w,s,foes,'fight',true)
    w.battle.mine=s.id; w.pending={kind:'battle'}
    if(choice==='officer') settle(w,resolve(w.battle))
  },
  join(w,{ship,on=true}) {
    const s=own(w,ship),lead=flagship(w)
    if(!on) { s.join=false; if(!s.port) setSail(w,s,nearestPort(s.x,s.y,havens(w,s)),'direct'); return }
    need(s.captain,'captain'); need(lead&&lead.owner==='you'&&lead!==s,'present')
    need(lead.port?s.port===lead.port:!s.port&&gap(s,lead)<9,'present')
    need(!wardsOf(w,s).length,'busy'); need(consorts(w,lead).length<5,'many')
    s.order=null; s.join=true; if(!s.port) { s.voyage=null; s.helm=null }
  },
  signal(w,{goal}) {
    need(w.battle&&['fight','seize','evade'].includes(goal),'input')
    for(const s of w.battle.ships) if(!s.side&&s.id!==w.battle.mine&&shipOf(w,s.id)?.owner==='you') { s.goal=goal; s.hand=false }
  },
  prospect(w) { land.prospect(w) },
  leave(w,{site}) { land.leave(w,site) },
  settlers(w,{n}) { land.settlers(w,n) },
  settleTown(w,cmd) { const p=land.settle(w,cmd); p.guard.full=coast.garrison(p); p.guard.men=p.flag==='you'?0:p.guard.full; dock(w,flagship(w),p.id) },
  fund(w,{port,n}) { land.fund(w,port,n) },
  open(w,{port,good}) { land.open(w,port,good) },
  levy(w,{n}) { coast.levy(w,n) },
  garrison(w,{n}) { coast.garrisonTo(w,n) },
  enlist(w,{against}) { coast.enlist(w,against) },
  resign(w) { need(w.commission,'input'); need(!w.siege,'busy'); for(const p of w.ports) if(p.flag===w.commission.issuer) stand(w,p.id,-10); w.commission=null },
  amends(w,{flag}) { coast.amends(w,flag) },
  recognize(w,{port}) { coast.recognize(w,port) },
  invest(w) { coast.invest(w) },
  raise(w) { need(w.siege,'input'); coast.liftSiege(w) },
  bombard(w,{on}) { need(w.siege&&(!on||w.siege.walls>0),'input'); need(!on||coast.squadPowder(w,flagship(w))>0,'powder'); w.siege.fire=Boolean(on) },
  summon(w,{ask}) { coast.summon(w,ask) },
  land(w,{place}) { coast.land(w,place) },
  // Send companies somewhere. to null halts them, and without units the officer has them back.
  march(w,{units,to=null}) {
    const b=w.assault
    need(b&&!b.over&&Array.isArray(units)&&(to===null||Number.isInteger(to)&&to>=0&&to<CELLS),'input')
    for(const u of b.units) if(u.side===b.mine&&units.includes(u.id)) { u.goal=to; u.hand=true }
  },
  officer(w) { need(w.assault,'input'); for(const u of w.assault.units) u.hand=false },
  recall(w) { const b=w.assault; need(b&&!b.over&&b.mine===0,'input'); for(const u of b.units) if(!u.side&&u.state==='active') u.men*=.92; b.over='repelled' },
  landed(w) { need(w.assault?.over,'input'); coast.endAssault(w,w.assault) },
  spoils(w,{choice}) { coast.spoils(w,choice) },
  orders(w,{ship,course,sail,aim,fire,board,pump}) {
    const s=w.battle?.ships.find(s=>s.id===(ship??w.battle.mine))
    need(s?.state==='active'&&!s.side&&shipOf(w,s.id)?.owner==='you','input')
    if(s.id!==w.battle.mine) s.hand=true
    if(course!==undefined) { need(Number.isFinite(course),'input'); s.course=(course%TAU+TAU)%TAU }
    if(sail!==undefined) { need([0,1,2].includes(sail),'input'); s.sail=sail }
    if(aim!==undefined) { need(AIMS.includes(aim),'input'); s.aim=aim }
    if(fire!==undefined) s.fire=Boolean(fire)
    if(board!==undefined) s.board=Boolean(board)
    if(pump!==undefined) s.pump=Boolean(pump)
  },
  strike(w) { const s=w.battle?.ships.find(s=>s.id===w.battle.mine); need(s?.state==='active','input'); s.state='struck'; tick(w.battle,o=>o!==s) },
  settle(w) { need(w.battle?.over,'input'); settle(w,w.battle) },
  story(w,{choice}) { const from=w.story.stage+Object.keys(w.atlas.sheets).length*10+w.atlas.stage; choose(w,choice); if(!choice.startsWith('day.')) earn(w,w.story.stage+Object.keys(w.atlas.sheets).length*10+w.atlas.stage-from>=10?40:12) },
  rise(w,{choice}) { rise(w,choice) },
  chance(w,{choice}) { answer(w,choice) },
  later(w) { need(w.pending?.kind==='wreck','input'); w.pending=null; w.story.wait=w.hour+24 },
  sellFinding(w,{site}) {
    need(w.found[site]&&!w.found[site].sold,'input')
    need(mapmaker(w,whereabouts(w)),'mapmaker')
    w.found[site].sold=true
    w.companies.you.cash+=accountValue(w,site)
    stand(w,whereabouts(w),3)
  },
  sound(w,{passage}) { sound(w,passage) },
  buyChart(w,{passage}) { buyChart(w,passage) },
  sellChart(w,{passage}) { sellChart(w,passage) },
  pilotage(w) {
    need(whereabouts(w)==='zara'&&!w.pilot,'present')
    need(w.companies.you.cash>=350,'cash')
    w.companies.you.cash-=350; w.pilot=true
  },
  deal(w,{rival,kind,good,price}) {
    need(RIVALS.includes(rival)&&['intel','pact'].includes(kind),'input')
    need(whereabouts(w)===COMPANIES[rival].home,'present')
    need(regardOf(w,rival)>FEUD,'feud')
    need(whole(price)&&price>=dealFloor(w,rival,kind,good),'price')
    need(w.companies.you.cash>=price,'cash')
    w.companies.you.cash-=price; w.companies[rival].cash+=price
    if(kind==='intel') for(const [id,r] of Object.entries(w.reports[rival])) hear(w,'you',id,r)
    else {
      need(GOOD_IDS.includes(good)&&!w.pacts.some(p=>p.rival===rival),'busy')
      w.pacts.push({rival,good,until:w.hour+24*60})
    }
    if(!(w.regard[rival].dealt>w.hour-24*30)) { esteem(w,rival,2,'deal'); w.regard[rival].dealt=w.hour }
    note(w,'deal',{rival,deal:kind,good:good??null})
  },
  recruit(w,{mate}) {
    const m=MATES[mate]
    need(m&&!w.mates[mate]&&w.tales[mate]?.[2]!=='b','gone'); need(whereabouts(w)===m.home,'present')
    need(Object.keys(w.mates).length<CABINS,'cabins')
    charge(w,'mate',m.fee)
    w.mates[mate]={since:w.hour}
    note(w,'joined',{mate}); chronicle(w,'joined',{mate})
  },
  // They go home, and can be asked again there. What they have told is not forgotten.
  part(w,{mate}) {
    need(w.mates[mate],'input'); need(whereabouts(w),'present')
    delete w.mates[mate]; note(w,'parted',{mate,port:MATES[mate].home})
  },
  // An expedition keeps the flagship in port until it returns.
  trek(w,{site}) {
    const plan=TREKS[site],s=docked(w)
    need(plan&&s.port===plan.port,'present'); need(!w.trek,'busy'); need(!w.found[site],'gone')
    const {days,cost}=trekPlan(w,site)
    need(w.companies.you.cash>=cost,'cash')
    w.companies.you.cash-=cost
    w.trek={site,until:w.hour+days*24}
  },
  borrow(w,{amount}) {
    need(whole(amount),'input'); need(whereabouts(w),'atSea')
    need(portOf(w,whereabouts(w)).standing>=0,'standing')
    need(w.debt+amount<=creditLimit(w),'credit')
    w.debt+=amount; w.companies.you.cash+=amount
  },
  repay(w,{amount}) {
    need(whole(amount)&&w.debt>0,'input'); need(whereabouts(w),'atSea')
    const n=Math.min(amount,w.debt)
    need(w.companies.you.cash>=n,'cash')
    w.debt-=n; w.companies.you.cash-=n
  },
  office(w) {
    const id=whereabouts(w)
    need(id,'atSea'); need(!w.offices[id],'gone')
    need(portOf(w,id).standing>=seatStanding(w),'standing')
    need(portOf(w,id).works.some(b=>b.done),'rooted')
    charge(w,'seat',OFFICE.price)
    w.offices[id]='even'
    note(w,'seated',{port:id}); chronicle(w,'seated',{port:id})
  },
  policy(w,{port,policy}) { need(w.offices[port]&&['low','even','high'].includes(policy),'input'); w.offices[port]=policy },
  feast(w) {
    const id=whereabouts(w)
    need(id,'atSea')
    const p=portOf(w,id)
    need(!(w.feasts[id]>w.hour),'recent'); need(p.standing>-40,'refused')
    const gifts=Object.entries(feastOf(id))
    need(gifts.every(([g,n])=>p.stock[g]>=n),'stock')
    const cost=feastCost(p)
    need(w.companies.you.cash>=cost,'cash')
    w.companies.you.cash-=cost
    for(const [g,n] of gifts) { p.stock[g]-=n; w.flow.used[g]+=n }
    w.feasts[id]=w.hour+FEAST.rest*24
    stand(w,id,FEAST.standing)
    note(w,'feasted',{port:id})
  },
  stance(w,{stance}) { need(['evade','fight'].includes(stance),'input'); w.stance=stance }
}
export const feastOf=id=>CULTURES[PORTS[id].culture].feast
export const feastCost=p=>FEAST.price+Object.entries(feastOf(p.id)).reduce((sum,[g,n])=>sum+total(p,g,Math.min(n,p.stock[g])),0)
export const accountValue=(w,site)=>Math.round((VALUE[site]??110)*(skilled(w,'scholar')?1.3:1)*(resident(w,'scholar',whereabouts(w))?1.5:1))
export const trekPlan=(w,site)=>{ const {days,cost}=TREKS[site],eased=skilled(w,'interpreter')?.7:1; return {days:Math.round(days*eased),cost:Math.round(cost*eased)} }
export const tribute=w=>{ const s=flagship(w); return Math.max(60,Math.round(valueOf(s)*.3+Math.min(300,w.companies.you.cash*.06))) }
// The least a conventional head of house will take. A model cannot go below it.
export function dealFloor(w,rival,kind,good) {
  const skill=skillOf(w,rival),{home}=COMPANIES[rival],mood=(1-Math.max(-40,Math.min(40,portOf(w,home).standing))/160)*(1-regardOf(w,rival)/200)
  if(kind==='intel') return Math.round((22+16*skill)*mood)
  return Math.round((70+(GOODS[good]?.base??20)*5)*(1+w.ships.filter(s=>s.owner===rival).length*.3)*mood)
}
// Returns a new world, or {error} with the input untouched.
export function step(world,command) {
  const run=Object.hasOwn(commands,command?.type)?commands[command.type]:null
  if(!run) return {error:'input'}
  if(world.battle&&!['orders','signal','strike','settle'].includes(command.type)) return {error:'battle'}
  if(world.assault&&!['march','officer','recall','landed'].includes(command.type)) return {error:'battle'}
  if(world.pending&&!world.battle&&!world.assault&&!['cordon','relief','spoils','encounter','chance','story','later','stance'].includes(command.type)) return {error:'pending'}
  const w=structuredClone(world)
  try { run(w,command); return w }
  catch(e) { if(e instanceof Refusal) return {error:e.code}; throw e }
}
// The same fight again from its first moment, with the orders given and when. Used by a host that has not seen it fought.
export function refight(world,{log,ticks},most=20000) {
  const w=structuredClone(world),b=w.battle??w.assault,allowed=w.battle?['orders','signal','strike']:['march','officer','recall']
  if(!b||!Array.isArray(log)||log.length>2000||!Number.isSafeInteger(ticks)||ticks<0||ticks>most) return {error:'input'}
  let mate=true,next=0
  try {
    for(let i=0;i<=ticks&&!b.over;i++) {
      for(;next<log.length&&log[next]?.[0]<=i;next++) {
        const [at,order]=log[next]
        need(Number.isSafeInteger(at)&&at===i,'input')
        if(order?.type==='mate') mate=Boolean(order.on)
        else { need(allowed.includes(order?.type),'input'); commands[order.type](w,order) }
      }
      if(i<ticks&&!b.over) w.battle?engage(w,1,mate):storm(w,1)
    }
    // Whatever was left open is finished by the mate.
    if(!b.over) w.battle?engage(w,most,true):storm(w,most,true)
    commands[w.battle?'settle':'landed'](w,{})
    return w
  } catch(e) { if(e instanceof Refusal) return {error:e.code}; throw e }
}
export const known=kind=>Object.hasOwn(commands,kind)
export {scene,capacity,growth}
