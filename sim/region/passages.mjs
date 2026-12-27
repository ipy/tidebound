// Shoal passages: who knows their depth, who may use them, and what happens to a ship that is too deep.
import {HULLS,PASSAGES,MAPMAKERS} from './data.mjs'
import {PASSAGE_IDS,distance,wind,passageAt,nearestPort} from './nav.mjs'
import {need,note,chronicle,flagship,whereabouts,stand,havens,skilled,aboard} from './core.mjs'
import {roll} from './random.mjs'
import {earn} from './renown.mjs'

const ends=id=>PASSAGES[id].line??PASSAGES[id].bar
// How near the flagship must be to send boats, and how long they are gone.
const REACH=id=>PASSAGES[id].fine?14:70,HOURS=id=>PASSAGES[id].fine?8:36,ROUGH=22
export const awayFrom=(id,x,y)=>Math.min(...ends(id).map(p=>distance(p,[x,y])))
export function soundable(w) {
  const s=flagship(w)
  return s?PASSAGE_IDS.filter(id=>awayFrom(id,s.x,s.y)<REACH(id)).sort((a,b)=>awayFrom(a,s.x,s.y)-awayFrom(b,s.x,s.y))[0]??null:null
}
export function sound(w,id) {
  const s=flagship(w)
  need(PASSAGES[id]&&s&&soundable(w)===id&&!w.sounding&&!w.battle&&!w.siege,'input')
  need(!s.voyage&&!s.helm?.sail,'underWay')
  need(wind(w,s.x,s.y).knots<=ROUGH,'rough')
  w.sounding={id,until:w.hour+HOURS(id)*(skilled(w,'surveyor')?.5:1)}
  s.hove=s.port?s.hove:w.sounding.until; if(s.port) s.free=Math.max(s.free,w.sounding.until)
}
// Once an hour: boats come back with a figure.
export function soundHour(w) {
  const now=w.sounding
  if(!now||w.hour<now.until) return
  w.sounding=null
  if(!flagship(w)) return
  const first=!w.charts[now.id]
  w.charts[now.id]={feet:w.depths[now.id],hour:w.hour,from:'own',sold:w.charts[now.id]?.sold??false}
  if(first) { earn(w,PASSAGES[now.id].value>1000?30:12); chronicle(w,'sounded',{passage:now.id,feet:w.depths[now.id]}) }
  note(w,'sounded',{passage:now.id,feet:w.depths[now.id]})
}
export function buyChart(w,id) {
  const p=PASSAGES[id]
  need(p?.sold,'input'); need(whereabouts(w)===p.sold,'present')
  need(w.charts[id]?.feet!==w.depths[id],'busy'); need(w.companies.you.cash>=p.price,'cash')
  w.companies.you.cash-=p.price
  w.charts[id]={feet:w.depths[id],hour:w.hour,from:p.sold,sold:w.charts[id]?.sold??false}
}
export function sellChart(w,id) {
  const c=w.charts[id],at=whereabouts(w)
  need(c?.from==='own'&&!c.sold&&!w.published.includes(id),'input'); need(MAPMAKERS.includes(at),'mapmaker')
  c.sold=true; w.published.push(id); w.companies.you.cash+=PASSAGES[id].value; stand(w,at,4)
  note(w,'published',{passage:id}); chronicle(w,'published',{passage:id})
}
// Winter storms move sand. Charts keep the figure they were drawn with.
export function shiftSands(w) {
  for(const id of PASSAGE_IDS) if(PASSAGES[id].sand) {
    w.depths[id]=Math.round((PASSAGES[id].feet+(roll(w)*4-2))*2)/2
    if(w.charts[id]) note(w,'sands',{passage:id})
  }
}
// Called every hour under way. True when the ship touched.
export function touch(w,s,draught) {
  const id=passageAt(s.x,s.y)
  if(!id) { s.scraped=null; return false }
  // It is warped off and lightened through by boats, so one passage hurts once.
  if(draught<=w.depths[id]||s.scraped===id) return false
  s.scraped=id
  s.hp=Math.max(1,s.hp-Math.round((5+HULLS[s.hull].hp*.05)*(HULLS[s.hull].ground??1)*(aboard(w,s,'pilot')?.5:1))); s.hove=w.hour+(aboard(w,s,'pilot')?8:24)
  if(s.owner==='you') { if(w.charts[id]) w.charts[id]={...w.charts[id],feet:w.depths[id],hour:w.hour}; note(w,'touched',{ship:s.name,ref:s.id,passage:id}) }
  return true
}
// Goes round the ice: the nearest port that is open.
export const openPort=(w,s)=>nearestPort(s.x,s.y,havens(w,s))
