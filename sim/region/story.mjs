// The missing salt convoy. Text lives in the player catalogs under story.<stage>.
import {WRECK,SHEETS,SHEET_IDS,MATES,MATE_IDS,HOUSES,COMPANIES} from './data.mjs'
import {distance} from './nav.mjs'
import {houseScenes,settleHouse,meet,answered} from './houses.mjs'
import {dayScene,keepDay} from './days.mjs'
import {portOf,need,flagship,whereabouts,stand,chronicle,note,roomIn} from './core.mjs'

// Each stage lists where it is heard and which choices it offers.
export const scene=w=>scenes(w)[0]??null
// Everything that can be heard here. The first one speaks up by itself: a day of the port's own comes before all, since it will not wait.
export function scenes(w) {
  const here=whereabouts(w),main=salt(w,here)
  return [...here?[dayScene(w,here)]:[],main,...here?[...affairs(w,here),sheets(w,here),...houseScenes(w,here)]:[]].filter(Boolean)
}
function salt(w,here) {
  const s=w.story
  if(s.stage===0&&here==='zara') return {id:'pilot',choices:['promise']}
  if(s.stage===1&&w.pending?.kind==='wreck') return {id:'wreck',choices:['rescue','salvage']}
  if(s.stage===2&&here==='zara') return {id:s.saved?'witness':'manifest',choices:['follow']}
  if(s.stage===3&&here==='spalato') return {id:'chandler',choices:['ledger','threaten']}
  if(s.stage===4&&here==='zara') return {id:'lantern',choices:['light']}
  if(s.stage===4&&here==='ragusa') return {id:'chart',choices:['chart']}
  return null
}
// The companions' own affairs and the unfinished map, both free of any fixed order.
// The part of a companion's matter that comes next, counted from 0. Undefined once it is over.
export const nextPart=(w,id)=>MATES[id].parts[w.tales[id]?.length??0]
function affairs(w,here) {
  if(flagship(w)?.owner!=='you') return []
  return MATE_IDS.filter(id=>w.mates[id]&&nextPart(w,id)?.at===here).map(id=>{
    const told=w.tales[id]??'',n=told.length+1
    return {id:`tale.${id}.${n}`,who:id,book:'mate',...n===3?{recall:[`tale.${id}.r${told[0]}`]}:{},choices:['a','b'].map(way=>`tale.${id}.${n}${way}`)}
  })
}
// Ports where somebody waits for the captain, for the chart and the log.
export function awaiting(w) {
  const sheets=SHEET_IDS.filter(id=>!w.atlas.sheets[id]).map(id=>SHEETS[id].port)
  return [...w.atlas.stage===1?sheets.length?sheets:['venice']:w.atlas.stage===0?['venice']:[],
    ...MATE_IDS.filter(id=>w.mates[id]&&nextPart(w,id)).map(id=>nextPart(w,id).at),
    ...Object.keys(w.houses).flatMap(id=>w.houses[id].stage===1?[HOUSES[id].at]:answered(w,id)?[COMPANIES[id].home]:[])]
}
function sheets(w,here) {
  const a=w.atlas,held=SHEET_IDS.filter(id=>a.sheets[id]).length
  if(a.stage===0&&here==='venice') return {id:'atlas.open',book:'atlas',choices:['atlas.take']}
  // The middle of the map comes to the captain, wherever the flagship lands. See docs/stories.md.
  if(a.stage===1&&held<6) {
    if(held>=3&&!a.letter) return {id:'atlas.letter',book:'atlas',choices:['atlas.tell','atlas.keep']}
    if(held>=5&&!a.priuli) return {id:'atlas.priuli',book:'atlas',choices:['atlas.sell','atlas.refuse']}
  }
  if(a.stage===1&&here==='venice'&&held===6) return {id:'atlas.end',book:'atlas',recall:['atlas.end.'+(a.letter==='tell'?'told':'kept'),'atlas.end.'+(a.priuli==='sell'?'sold':'refused'),'atlas.end.last'],choices:['atlas.publish','atlas.senate','atlas.burn']}
  const sheet=a.stage===1&&SHEET_IDS.find(id=>!a.sheets[id]&&SHEETS[id].port===here)
  if(sheet) return {id:'atlas.'+sheet,book:'atlas',choices:Object.keys(SHEETS[sheet].ways).map(way=>`atlas.${sheet}.${way}`)}
  return null
}
// What Caterina sends once she knows of the letter, what Priuli gives for copies, and what the Senate still pays afterwards.
export const TOLD=600,COPIES=2500,senatePays=w=>w.atlas.priuli==='sell'?5000:9000
function grant(w,choice) {
  const [,sheet,way]=choice.split('.'),c=w.companies.you,ship=flagship(w)
  if(sheet==='take') { w.atlas.stage=1; return }
  if(sheet==='tell'||sheet==='keep') { w.atlas.letter=sheet; if(sheet==='tell') c.cash+=TOLD; return }
  if(sheet==='sell'||sheet==='refuse') { w.atlas.priuli=sheet; if(sheet==='sell') c.cash+=COPIES; return }
  if(['publish','senate','burn'].includes(sheet)) {
    w.atlas.stage=2; w.atlas.end=sheet
    if(sheet==='senate') { c.cash+=senatePays(w); stand(w,'venice',30); for(const p of w.ports) if(p.flag==='portugal'||p.flag==='spain') stand(w,p.id,-12) }
    else if(sheet==='publish') { c.cash+=1500; for(const p of w.ports) stand(w,p.id,10); if(w.atlas.priuli==='sell') stand(w,'venice',-30) }
    else for(const id of SHEET_IDS) stand(w,SHEETS[id].port,25)
    const ending='atlas.'+sheet
    chronicle(w,'ending',{ending})
    return ending
  }
  const ask=SHEETS[sheet].ways[way]
  if(ask.good) {
    need(ship&&ship.cargo[ask.good]>=ask.qty,'gift')
    ship.basis[ask.good]-=Math.round(ship.basis[ask.good]*ask.qty/ship.cargo[ask.good])
    ship.cargo[ask.good]-=ask.qty; w.flow.used[ask.good]+=ask.qty
  }
  if(ask.site) need(w.found[ask.site],'unseen')
  if(ask.mate) need(w.mates[ask.mate],'alone')
  if(ask.cash) { need(c.cash>=ask.cash,'cash'); c.cash-=ask.cash }
  if(ask.standing) for(const p of w.ports) if(p.id===SHEETS[sheet].port||p.flag===ask.flag) stand(w,p.id,ask.standing)
  if(!ask.standing) stand(w,SHEETS[sheet].port,12)
  w.atlas.sheets[sheet]=way
}
function tale(w,who,choice) {
  const way=choice.at(-1),{at,[way]:deal}=nextPart(w,who)
  meet(w,deal)
  if(deal.stand) stand(w,at,deal.stand)
  w.tales[who]=(w.tales[who]??'')+way
  if(w.tales[who].length<3) return
  stand(w,at,15)
  if(way==='b') delete w.mates[who]
}
export const goalPort={0:'zara',2:'zara',3:'spalato',4:'zara'}
export function choose(w,choice) {
  const now=scenes(w).find(s=>s.choices.includes(choice))
  need(now,'story')
  // The ports whose regard the choice moved, the most moved first.
  const was=w.ports.map(p=>p.standing),moved=()=>w.ports.map((p,i)=>[p.id,p.standing-(was[i]??p.standing)]).filter(([,n])=>Math.abs(n)>=1).map(([id,n])=>[id,Math.round(n)]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]))
  if(now.book) {
    const ending=now.book==='mate'?tale(w,now.who,choice):now.book==='house'?settleHouse(w,choice):now.book==='day'?keepDay(w,choice):grant(w,choice)
    chronicle(w,'story',{scene:now.id,choice})
    note(w,'story',{scene:now.id,choice,moved:moved(),...ending?{ending}:{}})
    return
  }
  const s=w.story,ship=flagship(w),c=w.companies.you
  switch(choice) {
    case 'promise': s.stage=1; break
    case 'rescue': s.saved=true; s.stage=2; stand(w,'zara',12); w.pending=null; break
    case 'salvage': {
      const n=Math.min(24,ship?roomIn(ship):0)
      need(n>0,'room')
      ship.cargo.salt+=n; w.flow.found.salt+=n
      s.stage=2; stand(w,'zara',-6); w.pending=null
      break
    }
    case 'follow': s.stage=3; break
    case 'ledger': need(c.cash>=90,'cash'); c.cash-=90; s.stage=4; break
    case 'threaten': stand(w,'spalato',-12); s.stage=4; break
    case 'light': {
      const p=portOf(w,'zara'),hold=ship?.port==='zara'?ship:null
      const has=(g,n)=>(hold?.cargo[g]||0)+p.store[g]>=n
      need(has('timber',16)&&has('iron',4),'lantern')
      for(const [g,n] of [['timber',16],['iron',4]]) {
        const own=Math.min(n,hold?.cargo[g]||0)
        if(own) { hold.basis[g]-=Math.round(hold.basis[g]*own/hold.cargo[g]); hold.cargo[g]-=own }
        const store=n-own
        if(store) { p.storeCost[g]-=Math.round(p.storeCost[g]*store/p.store[g]); p.store[g]-=store }
        w.flow.used[g]+=n
      }
      s.light=true; s.stage=5; w.pilot=true
      stand(w,'zara',25); stand(w,'venice',10); stand(w,'spalato',8)
      break
    }
    case 'chart': s.sold=true; s.stage=5; w.pilot=true; c.cash+=650; stand(w,'ragusa',10); stand(w,'zara',-15); break
  }
  chronicle(w,'story',{scene:now.id,choice})
  const ending=s.stage===5?(s.saved?'saved':'lost')+(s.light?'Light':'Chart'):null
  if(ending) chronicle(w,'ending',{ending})
  note(w,'story',{scene:now.id,choice,moved:moved(),...ending?{ending}:{}})
}
export function storyHour(w) {
  const ship=flagship(w),s=w.story
  if(!ship||ship.port) return
  const near=distance([ship.x,ship.y],WRECK)
  if(s.stage===1&&near<6&&!(s.wait>w.hour)) w.pending={kind:'wreck'}
  // One unexplained light, long after the matter is settled. No rule depends on it.
  const night=w.hour%24<4||w.hour%24>20
  if(s.stage===5&&!s.legend&&night&&near<14) { s.legend=true; chronicle(w,'legend',{}); note(w,'legend') }
}
