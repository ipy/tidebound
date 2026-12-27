// What a shore is good for. Pure functions of the position: the same cove gives every captain the same report.
import {PORTS,PORT_IDS,GOODS,CULTURES,FLEETS,WORTH,TRAFFIC} from './data.mjs'
import {SHORES,RIVERS,LATER,shoreAt} from './shores.mjs'
import {MOUTH,TURN,anchorage,lee,atlas,frozen,inAdriatic} from './nav.mjs'
import {project} from './coast.mjs'
import {founding,isFounded} from './founded.mjs'

export const MOST_TOWNS=12,LANDING={settlers:60,timber:30,iron:6,grain:24}
// Loads a day from a hundred people at work on one gift of the land.
const YIELD={grain:.36,salt:.34,fish:.3,wine:.15,oil:.11,timber:.36,iron:.1,pitch:.15,wool:.11,hides:.12,wax:.06,cloth:.045,silver:.014,sugar:.12,cotton:.12,pepper:.045,cloves:.026,ivory:.022,porcelain:.036,silk:.024,furs:.036}
const NEEDS={grain:.032,fish:.012,salt:.012,timber:.018,iron:.008,cloth:.006}
const WORKS={fish:'curing',salt:'saltpans',wine:'press',oil:'press',wool:'weaving',cotton:'weaving',timber:'ropeyard',pitch:'ropeyard'}
const apart=(a,b)=>{ const d=Math.abs(a[0]-b[0]); return Math.hypot(Math.min(d,Math.abs(TURN-d)),a[1]-b[1]) }
const nearestOf=(table,at)=>Object.keys(table).map(id=>[id,apart(at,project(table[id][0],table[id][1]))]).reduce((a,b)=>b[1]<a[1]?b:a)
export const spacing=id=>id.startsWith('cove')?12:32
// Days of the year the anchorage is shut by ice.
const iceDays=at=>{ let n=0; for(let d=0;d<365;d+=5) if(frozen(d*24,...at)) n+=5; return n }
const reports=new Map()
export function survey(id) {
  if(!reports.has(id)) reports.set(id,look(id))
  return reports.get(id)
}
function look(id) {
  const place=isFounded(id)?anchorage(id):null
  if(!place) return undefined
  const {at,cell}=place,{lat,lon}=atlas(...at),shore=shoreAt(lat,lon)??shoreAt(Math.max(-55,Math.min(70,lat)),lon)??SHORES.at(-1)
  const [river,far]=nearestOf(RIVERS,at),[later,off]=nearestOf(LATER,at),wide=id.startsWith('coast'),near=PORT_IDS.filter(p=>p!=='comisa'&&apart(MOUTH[p],at)<(wide?420:90)).length
  const mouth=far<(wide?38:9),named=off<(wide?34:0),shelter=Math.max(named?2:0,lee(id)),water=mouth?3:Math.max(0,Math.min(3,shore.water+((cell*7)%5===0?1:(cell*11)%7===0?-1:0)))
  // Neighboring coves differ a little in soil and air, always in the same way.
  const soil=Math.max(0,Math.min(3,shore.soil+(mouth?1:0)+((cell*13)%6===0?-1:0))),health=Math.max(0,Math.min(3,shore.health+((cell*5)%7===0?1:0)-(mouth&&shore.health<2?1:0))),ice=iceDays(at)
  const score=shelter*1.1+water+soil*1.1+health*.8+Math.min(4,near)*.4+(named?2:0)-ice/60
  const goods=shore.goods.filter((g,i)=>i<2||(cell>>i)%3>0)
  return {id,at,lat,lon,shore,shelter,water,river:mouth?river:null,soil,wood:shore.wood,health,ice,near,goods,most:Math.max(200,Math.round(300*1.3**score/50)*50),
    pace:Math.round((.012+.004*health+.003*water+.002*Math.min(4,near))*1000)/1000,later:named?later:null}
}
const define=id=>{
  const r=survey(id)
  if(!r) return undefined
  const {shore,goods,most}=r,adriatic=inAdriatic(...r.at)&&id.startsWith('cove'),sea=adriatic?'adriatic':PORTS[PORT_IDS.filter(p=>PORTS[p].sea!=='adriatic').reduce((a,b)=>apart(MOUTH[b],r.at)<apart(MOUTH[a],r.at)?b:a)].sea
  const taste=Object.fromEntries(Object.entries(CULTURES[shore.culture].uses).filter(([g])=>!(g in NEEDS)).slice(0,4).map(([g])=>[g,GOODS[g].family==='exotic'?.003:.006]))
  return {at:r.at,flag:shore.crown??'you',pop:100,berths:1,sea,culture:shore.culture,worth:WORTH[sea],yards:[...new Set([...goods.map(g=>WORKS[g]).filter(Boolean),...r.wood?['ropeyard']:[]])],sells:r.wood>1?FLEETS[shore.culture].trade.slice(0,1):[],
    uses:Object.fromEntries(Object.entries({...NEEDS,...taste}).map(([g,n])=>[g,n*TRAFFIC])),makes:goods.map(g=>[g,YIELD[g]*TRAFFIC,g==='fish'?{salt:.12}:{}]),
    young:{camp:60,roof:Math.max(34,most/52),draw:most,cap:most*1.2/100,pace:r.pace,fields:.25+.2*(3-r.soil)}}
}
founding.define=define
// Whether a town could stand here now. Returns a refusal code or null.
export function closed(w,id) {
  const r=survey(id)
  if(!r) return 'noShore'
  if(w.ports.some(p=>apart(MOUTH[p.id],r.at)<spacing(p.id.startsWith('cove')?p.id:id))) return 'crowded'
  if(w.ports.filter(p=>isFounded(p.id)).length>=MOST_TOWNS) return 'towns'
  return r.ice>330?'frozen':null
}
// What the holder of the shore asks for leave: coin and standing from a crown, goods from a people.
export function terms(id,interpreter=false) {
  const {shore,most}=survey(id)
  if(shore.crown) return {by:'crown',flag:shore.crown,cash:Math.round((300+most*.22)*CULTURES[shore.culture].strangers**1.5/10)*10,standing:CULTURES[shore.culture].strangers>2?35:12}
  if(!shore.people) return {by:'none'}
  const each=(260+most*.09)*(interpreter?.65:1)/shore.asks.length
  return {by:'folk',claim:shore.claim,goods:Object.fromEntries(shore.asks.map(g=>[g,Math.max(2,Math.ceil(each/GOODS[g].base))]))}
}
export const openPrice=good=>Math.round((240+9*GOODS[good].base)/10)*10,OPENING_WORK={timber:14,days:35}
