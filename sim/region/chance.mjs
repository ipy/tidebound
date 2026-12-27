// Meetings on the water. One is drawn while the flagship sails, and waits for the captain's answer.
import {PORTS,HULLS,GOOD_IDS} from './data.mjs'
import {distance,inAdriatic,isSea,route,shelter,maxHull,MOUTH} from './nav.mjs'
import {between,pick,roll} from './random.mjs'
import {harbors,flagship,roomIn,cargoOf,portOf,observe,stand,note,need,aboard} from './core.mjs'
import {earn} from './renown.mjs'

const CHOICES={drift:['haul','leave'],castaway:['aid','leave'],fog:['creep','press'],fishers:['buy','news'],glow:['watch','on'],
  patrol:['pay','search'],race:['wager','decline'],leak:['pitch','pump'],stowaway:['keep','ashore'],bottle:['read','toss']}
export const CHANCE_IDS=Object.keys(CHOICES)
// What a mate answers when nobody is on deck.
export const PLAIN={drift:'leave',castaway:'aid',fog:'creep',fishers:'news',glow:'on',patrol:'search',race:'decline',leak:'pump',stowaway:'ashore',bottle:'toss'}
const wait=(w,s)=>inAdriatic(s.x,s.y)?between(w,42,76):between(w,110,170)
const near=(w,s)=>harbors(w).filter(id=>distance([s.x,s.y],MOUTH[id])<1600).sort((a,b)=>distance([s.x,s.y],MOUTH[a])-distance([s.x,s.y],MOUTH[b]))

export function chanceHour(w) {
  const s=flagship(w)
  if(!s||s.port||s.owner!=='you'||w.pending||w.battle) return
  if(w.cache&&distance([s.x,s.y],w.cache)<(inAdriatic(s.x,s.y)?5:35)) {
    const gain=Math.round((160+240*roll(w))*(1+w.rank*.4))
    w.companies.you.cash+=gain; w.cache=null
    note(w,'fate',{event:'bottle',result:'found',n:gain}); earn(w,14)
    return
  }
  if(--w.omen>0) return
  // Close to a harbor mouth the crew is busy. The meeting waits.
  if(harbors(w).some(id=>distance([s.x,s.y],MOUTH[id])<7)) { w.omen=2; return }
  w.omen=wait(w,s)
  const fits={bottle:!w.cache,leak:s.hp>maxHull(s)*.3,fog:s.hp>maxHull(s)*.3,race:w.companies.you.cash>=stake(w),patrol:near(w,s).length>0&&w.companies.you.cash>=toll(w),drift:roomIn(s)>0,stowaway:near(w,s).length>0}
  const id=pick(w,CHANCE_IDS.filter(id=>!w.omens.includes(id)&&fits[id]!==false))
  if(!id) return
  w.omens=[...w.omens,id].slice(-5)
  w.pending={kind:'chance',id,choices:CHOICES[id],n:{race:stake(w),patrol:toll(w),fishers:FISH}[id]??0}
  note(w,'met',{event:id})
}
const stake=w=>50+w.rank*50,toll=w=>20+w.rank*15,FISH=70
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
  },news(w,s) { const [a,b]=near(w,s); for(const id of [a,b]) if(id) observe(w,'you',portOf(w,id)); return a?{result:'news',port:a}:{result:'wave'} }},
  glow:{watch(w,s) { s.hove=w.hour+2; s.crew=Math.min(HULLS[s.hull].crew,s.crew+2); earn(w,5); return {result:'watch'} },on:()=>({result:'on'})},
  patrol:{pay(w) { const n=toll(w); need(w.companies.you.cash>=n,'cash'); w.companies.you.cash-=n; return {result:'pay',n} },search(w,s) {
    s.hove=w.hour+2
    const good=GOOD_IDS.filter(g=>s.cargo[g]).sort((a,b)=>s.cargo[b]-s.cargo[a])[0]
    if(!cargoOf(s)||roll(w)<.7) { const port=near(w,s)[0]; if(port) stand(w,port,2); return {result:'clean'} }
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
    ashore(w,s) { const port=near(w,s)[0]; if(!port) return {result:'keep'}; stand(w,port,3); return {result:'ashore',port} }},
  bottle:{read(w,s) { const at=mark(w,s); if(!at) return {result:'blank'}; w.cache=at; return {result:'read'} },toss:()=>({result:'toss'})}
}
export function answer(w,choice) {
  need(w.pending?.kind==='chance','input')
  const {id}=w.pending,s=flagship(w)
  need(Object.hasOwn(OUTCOMES[id],choice),'input')
  const told=OUTCOMES[id][choice](w,s)
  w.pending=null
  note(w,'fate',{event:id,...told})
}
