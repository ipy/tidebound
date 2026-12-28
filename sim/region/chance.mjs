// Meetings on the water. One is drawn while the flagship sails, and waits for the captain's answer. Contract: docs/pacing.md, "Meetings at sea".
import {PORTS,HULLS,GOODS,GOOD_IDS} from './data.mjs'
import {atlas,distance,inAdriatic,isSea,route,shelter,maxHull,wind,MOUTH} from './nav.mjs'
import {between,pick,roll} from './random.mjs'
import {flagOf,flagship,gap,harbors,roomIn,cargoOf,portOf,observe,stand,note,need,aboard} from './core.mjs'
import {earn} from './renown.mjs'

// A meeting stays away four months after the first time, eight after the second, and so on.
const AWAY=120*24
const EUROPE=['latin','north'],INNER=['latin','ottoman','maghreb'],GALLEYS=[...INNER,'arabia','malabar','malay','main']
const near=(w,s,most=1600)=>harbors(w).map(id=>[gap(s,{x:MOUTH[id][0],y:MOUTH[id][1]}),id]).filter(p=>p[0]<most).sort((a,b)=>a[0]-b[0]).map(p=>p[1])
// Everything a meeting may ask about the ship's place and hour.
function scene(w,s) {
  const {lat,lon}=atlas(s.x,s.y),inside=inAdriatic(s.x,s.y),day=(Math.floor(w.hour/24)+59)%365,hour=w.hour%24
  const round=(home,abroad)=>near(w,s,inside?home:abroad),of=(list,home,abroad)=>round(home,abroad).find(id=>list.includes(PORTS[id]?.culture))
  return {s,lat,lon,inside,day,far:Math.abs(lat),night:hour>=20||hour<5,air:wind(w,s.x,s.y).knots,shore:shelter(s.x,s.y),winter:lat>=0?day>300||day<90:day>120&&day<270,
    worn:s.hp/maxHull(s),cash:w.companies.you.cash,round,of,away:s.trip?w.hour-s.trip.hour:0,within:(west,east,south,north)=>lon>west&&lon<east&&lat>south&&lat<north}
}
// Where and when each can happen. A meeting outside its own waters never comes.
const FITS={
  drift:(w,c)=>roomIn(c.s)>0&&c.round(120,700).length>0,
  castaway:(w,c)=>c.far<56&&c.round(120,500).length>0,
  fog:(w,c)=>c.worn>.3&&c.shore<(c.inside?20:60)&&(c.far>42&&(!c.inside||c.winter)||c.within(-90,-68,-35,-5)),
  fishers:(w,c)=>Boolean(c.of([...EUROPE,'ottoman','maghreb'],50,90)),
  glow:(w,c)=>c.night&&(c.far<32||c.far<46&&c.day>150&&c.day<290),
  patrol:(w,c)=>c.cash>=toll(w)&&Boolean(watch(w,c)),
  race:(w,c)=>c.cash>=stake(w)&&c.air>6&&Boolean(c.of([...EUROPE,'ottoman','main'],120,250)),
  leak:(w,c)=>c.worn>.3&&c.worn<.85,
  stowaway:(w,c)=>!w.omens.stowaway&&c.away>6&&c.away<96&&Boolean(PORTS[c.s.trip.from])&&c.round(1600,1600).includes(c.s.trip.from),
  bottle:(w,c)=>!w.cache&&c.far<60,
  whales:(w,c)=>!c.inside&&c.shore>90&&!c.within(-6,42,30,46),
  calm:(w,c)=>!c.inside&&c.air<6.5&&c.shore>30,
  squall:(w,c)=>c.s.rig>40&&c.air>10&&(c.inside?c.winter:c.far<50||c.winter),
  ice:(w,c)=>c.worn>.3&&c.far>58&&c.winter,
  rain:(w,c)=>!c.inside&&c.far<34&&c.shore>40&&c.s.stores<24*20,
  gums:(w,c)=>c.away>25*24&&c.s.crew>4,
  pilgrims:(w,c)=>c.within(33,74,5,29)&&!c.within(47,57,24,31)&&c.s.stores>72,
  outrigger:(w,c)=>c.within(94,142,-12,14)&&c.shore<150,
  junk:(w,c)=>c.within(104,142,14,39),
  reef:(w,c)=>c.within(-98,-59,9,28)&&c.shore<70&&c.s.crew>4,
  spout:(w,c)=>c.s.rig>40&&(c.within(-6,42,30,46)&&c.day>210&&c.day<335||c.within(95,120,-8,9)&&c.shore<150)
}
const CHOICES={drift:['haul','leave'],castaway:['aid','leave'],fog:['creep','press'],fishers:['buy','news'],glow:['watch','on'],
  patrol:['pay','search'],race:['wager','decline'],leak:['pitch','pump'],stowaway:['keep','ashore'],bottle:['read','toss'],
  whales:['follow','on'],calm:['tow','wait'],squall:['reef','carry'],ice:['round','through'],rain:['catch','on'],gums:['fruit','bear'],
  pilgrims:['share','on'],outrigger:['buy','news'],junk:['buy','compare'],reef:['dive','leave'],spout:['turn','fire']}
export const CHANCE_IDS=Object.keys(CHOICES)
// What a mate answers when nobody is on deck.
export const PLAIN={drift:'leave',castaway:'aid',fog:'creep',fishers:'news',glow:'on',patrol:'search',race:'decline',leak:'pump',stowaway:'ashore',bottle:'toss',
  whales:'on',calm:'wait',squall:'reef',ice:'round',rain:'on',gums:'fruit',pilgrims:'on',outrigger:'news',junk:'compare',reef:'leave',spout:'turn'}
const wait=(w,s)=>inAdriatic(s.x,s.y)?between(w,60,110):between(w,170,290)
const watch=(w,c)=>c.round(45,110).find(id=>flagOf(w,id)!=='you'&&GALLEYS.includes(PORTS[id]?.culture))
const stake=w=>50+w.rank*50,toll=w=>20+w.rank*15,FISH=70,half=(good,n)=>Math.round(GOODS[good].base*n/2)
const PRICE={fishers:()=>FISH,race:stake,patrol:toll,outrigger:()=>half('cloves',3),junk:()=>half('porcelain',3)}
export const possible=w=>{ const s=flagship(w),c=scene(w,s); return CHANCE_IDS.filter(id=>FITS[id](w,c)) }

export function chanceHour(w) {
  const s=flagship(w)
  if(!s||s.port||s.owner!=='you'||w.pending||w.battle) return
  if(w.cache&&distance([s.x,s.y],w.cache)<(inAdriatic(s.x,s.y)?5:35)) {
    const gain=Math.round((160+240*roll(w))*(1+w.rank*.4))
    w.companies.you.cash+=gain; w.cache=null
    earn(w,14); note(w,'fate',{event:'bottle',result:'found',n:gain,changed:[['cash',gain],['fame',14]]})
    return
  }
  if(--w.omen>0) return
  // Close to a harbor mouth the crew is busy. The meeting waits.
  if(harbors(w).some(id=>distance([s.x,s.y],MOUTH[id])<7)) { w.omen=2; return }
  const times=id=>w.omens[id]?.times??0,fresh=possible(w).filter(id=>!times(id)||w.hour-w.omens[id].hour>=AWAY*times(id))
  // Nothing new belongs here. The sea is quiet, and the lookout tries again in half a day.
  if(!fresh.length) { w.omen=12; return }
  const least=Math.min(...fresh.map(times)),id=pick(w,fresh.filter(id=>times(id)===least))
  w.omen=wait(w,s); w.omens[id]={times:times(id)+1,hour:w.hour}
  const port=id==='patrol'?watch(w,scene(w,s)):id==='stowaway'?s.trip.from:null
  w.pending={kind:'chance',id,choices:CHOICES[id],n:PRICE[id]?.(w)??0,...port?{port,flag:flagOf(w,port)}:{}}
  note(w,'met',{event:id})
}
function mark(w,s) {
  const small=inAdriatic(s.x,s.y)
  for(let i=0;i<16;i++) {
    const a=roll(w)*2*Math.PI,r=small?18+roll(w)*32:140+roll(w)*260,at=[s.x+Math.cos(a)*r,s.y+Math.sin(a)*r].map(v=>Math.round(v*10)/10)
    if(isSea(...at)&&shelter(...at)>1&&inAdriatic(...at)===small&&route([s.x,s.y],at)) return at
  }
  return null
}
const OUTCOMES={
  drift:{haul(w,s) {
    const good=pick(w,['wine','oil','wax','timber','pitch']),n=Math.min(roomIn(s),between(w,3,7))
    need(n>0,'room')
    s.cargo[good]+=n; w.flow.found[good]+=n; s.hove=w.hour+3
    return {result:'haul',good,n}
  },leave:()=>({result:'leave'})},
  castaway:{aid(w,s) {
    s.stores=Math.max(12,s.stores-12); earn(w,5)
    if(roll(w)<.55) { const n=between(w,45,110)+w.rank*25; w.companies.you.cash+=n; return {result:'thanks',n} }
    const port=near(w,s).find(id=>!w.reports.you[id])??near(w,s).at(-1)
    observe(w,'you',portOf(w,port)); return {result:'talk',port}
  },leave(w) { earn(w,-4); return {result:'leave'} }},
  fog:{creep(w,s) { s.hove=w.hour+6; return {result:'creep'} },press(w,s) {
    if(roll(w)<.65) { earn(w,3); return {result:'clear'} }
    const n=Math.round(maxHull(s)*.1); s.hp=Math.max(5,s.hp-n); return {result:'scrape',n}
  }},
  fishers:{buy(w,s) {
    const n=Math.min(10,roomIn(s)); need(n>0,'room'); need(w.companies.you.cash>=FISH,'cash')
    w.companies.you.cash-=FISH; s.cargo.fish+=n; s.basis.fish+=FISH; w.flow.found.fish+=n
    return {result:'buy',n}
  },news},
  glow:{watch(w,s) { s.hove=w.hour+2; earn(w,6); return {result:'watch'} },on:()=>({result:'on'})},
  patrol:{pay(w) { const n=toll(w); need(w.companies.you.cash>=n,'cash'); w.companies.you.cash-=n; return {result:'pay',n} },search(w,s) {
    s.hove=w.hour+2
    const good=GOOD_IDS.filter(g=>s.cargo[g]).sort((a,b)=>s.cargo[b]-s.cargo[a])[0]
    const {port}=w.pending
    if(!cargoOf(s)||roll(w)<.7) { stand(w,port,2); return {result:'clean',port} }
    const n=Math.max(1,Math.round(s.cargo[good]*.12))
    s.basis[good]-=Math.round(s.basis[good]*n/s.cargo[good]); s.cargo[good]-=n; w.flow.lost[good]+=n
    return {result:'seized',good,n}
  }},
  race:{wager(w,s) {
    const n=stake(w); need(w.companies.you.cash>=n,'cash')
    const won=roll(w)<.4+(HULLS[s.hull].speed-6)*.1+(aboard(w,s,'navigator')?.15:0)+(s.rig-80)*.004
    w.companies.you.cash+=won?n:-n; if(won) earn(w,6)
    return {result:won?'won':'lost',n}
  },decline:()=>({result:'decline'})},
  leak:{pitch(w,s) {
    need(s.cargo.pitch>0,'pitch'); s.basis.pitch-=Math.round(s.basis.pitch/s.cargo.pitch); s.cargo.pitch--; w.flow.used.pitch++
    earn(w,2); return {result:'pitch'}
  },pump(w,s) {
    if(roll(w)<.5) return {result:'dry'}
    const n=Math.round(maxHull(s)*.12); s.hp=Math.max(5,s.hp-n); return {result:'wet',n}
  }},
  stowaway:{keep(w,s) { s.crew=Math.min(HULLS[s.hull].crew,s.crew+1); earn(w,5); return {result:'keep'} },
    ashore(w) { const {port}=w.pending; stand(w,port,5); return {result:'ashore',port} }},
  bottle:{read(w,s) { const at=mark(w,s); if(!at) return {result:'blank'}; w.cache=at; return {result:'read'} },toss:()=>({result:'toss'})},
  whales:{follow(w,s) {
    s.hove=w.hour+4
    if(roll(w)<.45) { const n=between(w,90,170)+w.rank*20; w.companies.you.cash+=n; return {result:'amber'} }
    earn(w,4); return {result:'follow'}
  },on:()=>({result:'on'})},
  calm:{tow(w,s) { s.hove=w.hour+5; s.stores=Math.max(12,s.stores-12); earn(w,2); return {result:'tow'} },wait(w,s) { s.hove=w.hour+between(w,8,22); return {result:'wait'} }},
  squall:{reef(w,s) { s.hove=w.hour+4; return {result:'reef'} },carry(w,s) {
    if(roll(w)<.55) { earn(w,4); return {result:'clear'} }
    s.rig=Math.max(10,s.rig-18); return {result:'torn'}
  }},
  ice:{round(w,s) { s.hove=w.hour+10; return {result:'round'} },through(w,s) {
    if(roll(w)<.5) { earn(w,5); return {result:'clear'} }
    s.hp=Math.max(5,s.hp-Math.round(maxHull(s)*.15)); return {result:'struck'}
  }},
  rain:{catch(w,s) { s.hove=w.hour+3; s.stores+=120; return {result:'catch'} },on:()=>({result:'on'})},
  gums:{fruit(w,s) { s.stores=Math.max(12,s.stores-48); earn(w,3); return {result:'fruit'} },bear(w,s) { s.crew=Math.max(1,s.crew-Math.max(1,Math.round(s.crew*.12))); return {result:'bear'} }},
  pilgrims:{share(w,s) {
    s.stores=Math.max(12,s.stores-36); earn(w,8)
    const port=near(w,s).find(id=>PORTS[id]?.culture==='arabia'); if(port) stand(w,port,8)
    return {result:'share',...port?{port}:{}}
  },on:()=>({result:'on'})},
  outrigger:{buy:barter('cloves'),news},
  junk:{buy:barter('porcelain'),compare:news},
  reef:{dive(w,s) {
    s.hove=w.hour+10
    if(roll(w)<.6) { if(!roomIn(s)) { const n=GOODS.silver.base; w.companies.you.cash+=n; return {result:'coin'} } s.cargo.silver++; w.flow.found.silver++; return {result:'silver'} }
    s.crew=Math.max(1,s.crew-1); return {result:'lost'}
  },leave:()=>({result:'leave'})},
  spout:{turn(w,s) { s.hove=w.hour+3; return {result:'turn'} },fire(w,s) {
    if(roll(w)<.65) { earn(w,5); return {result:'broke'} }
    s.rig=Math.max(10,s.rig-15); return {result:'struck'}
  }}
}
// Three loads at half of what they are worth at home.
function barter(good) {
  return (w,s)=>{
    const n=Math.min(3,roomIn(s)),cost=half(good,n); need(n>0,'room'); need(w.companies.you.cash>=cost,'cash')
    w.companies.you.cash-=cost; s.cargo[good]+=n; s.basis[good]+=cost; w.flow.found[good]+=n
    return {result:'buy',n,good}
  }
}
function news(w,s) { const [a,b]=near(w,s); for(const id of [a,b]) if(id) observe(w,'you',portOf(w,id)); earn(w,1); return a?{result:'news',port:a}:{result:'wave'} }
const state=(w,s)=>({cash:w.companies.you.cash,fame:w.fame,crew:s.crew,hull:Math.round(s.hp/maxHull(s)*100),rig:Math.round(s.rig),stores:Math.round(s.stores/24*10)/10,...Object.fromEntries(GOOD_IDS.map(g=>['good.'+g,s.cargo[g]]))})
export function answer(w,choice) {
  need(w.pending?.kind==='chance','input')
  const {id}=w.pending,s=flagship(w)
  need(Object.hasOwn(OUTCOMES[id],choice),'input')
  const every=harbors(w).map(p=>[p,portOf(w,p).standing]),before=state(w,s),held=Math.max(w.hour,s.hove||0),{rank}=w
  const told=OUTCOMES[id][choice](w,s),after=state(w,s)
  // What changed, so that the card can say it.
  const changed=Object.keys(before).map(k=>[k,Math.round((after[k]-before[k])*10)/10]).filter(c=>c[1])
  const moved=w.rank===rank&&every.map(([p,n])=>[p,Math.round(portOf(w,p).standing-n)]).find(c=>c[1]),late=(s.hove||0)-held
  if(moved) changed.push(['standing',moved[1],moved[0]])
  if(late>0) changed.push(['late',late])
  w.pending=null
  note(w,'fate',{event:id,...told,changed})
}
