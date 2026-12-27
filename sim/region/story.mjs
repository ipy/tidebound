// The missing salt convoy. Text lives in the player catalogs under story.<stage>.
import {WRECK,SHEETS,SHEET_IDS,MATES,MATE_IDS} from './data.mjs'
import {distance} from './nav.mjs'
import {houseScenes,settleHouse} from './houses.mjs'
import {portOf,need,flagship,whereabouts,stand,chronicle,note,roomIn} from './core.mjs'

// Each stage lists where it is heard and which choices it offers.
export const scene=w=>scenes(w)[0]??null
// Everything that can be heard here. The first one speaks up by itself.
export function scenes(w) {
  const here=whereabouts(w),main=salt(w,here)
  return [main,...here?[affair(w,here),sheets(w,here),...houseScenes(w,here)]:[]].filter(Boolean)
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
function affair(w,here) {
  for(const id of MATE_IDS) if(w.mates[id]&&!w.mates[id].told&&MATES[id].tale===here&&flagship(w)?.owner==='you') return {id:'tale.'+id,who:id,book:'mate',choices:['stand','leave']}
  return null
}
function sheets(w,here) {
  const a=w.atlas
  if(a.stage===0&&here==='venice') return {id:'atlas.open',book:'atlas',choices:['atlas.take']}
  if(a.stage===1&&here==='venice'&&SHEET_IDS.every(id=>a.sheets[id])) return {id:'atlas.end',book:'atlas',choices:['atlas.publish','atlas.senate','atlas.burn']}
  const sheet=a.stage===1&&SHEET_IDS.find(id=>!a.sheets[id]&&SHEETS[id].port===here)
  if(sheet) return {id:'atlas.'+sheet,book:'atlas',choices:Object.keys(SHEETS[sheet].ways).map(way=>`atlas.${sheet}.${way}`)}
  return null
}
function grant(w,choice) {
  const [,sheet,way]=choice.split('.'),c=w.companies.you,ship=flagship(w)
  if(sheet==='take') { w.atlas.stage=1; return }
  if(['publish','senate','burn'].includes(sheet)) {
    w.atlas.stage=2; w.atlas.end=sheet
    if(sheet==='senate') { c.cash+=9000; stand(w,'venice',30); for(const p of w.ports) if(p.flag==='portugal'||p.flag==='spain') stand(w,p.id,-12) }
    else if(sheet==='publish') { c.cash+=1500; for(const p of w.ports) stand(w,p.id,10) }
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
  // Standing by someone costs something now. Leaving costs their company.
  if(choice==='leave') { delete w.mates[who]; w.gone=[...(w.gone||[]),who]; return }
  const c=w.companies.you
  need(c.cash>=200,'cash')
  c.cash-=200; w.mates[who].told=true
  stand(w,MATES[who].tale,15); stand(w,MATES[who].home,15)
}
export const goalPort={0:'zara',2:'zara',3:'spalato',4:'zara'}
export function choose(w,choice) {
  const now=scenes(w).find(s=>s.choices.includes(choice))
  need(now,'story')
  if(now.book) {
    const answer=now.book==='mate'?choice+'.'+now.who:choice
    const ending=now.book==='mate'?tale(w,now.who,choice):now.book==='house'?settleHouse(w,choice):grant(w,choice)
    chronicle(w,'story',{scene:now.id,choice:answer})
    note(w,'story',{scene:now.id,choice:answer,...ending?{ending}:{}})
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
  note(w,'story',{scene:now.id,choice,...ending?{ending}:{}})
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
