// The missing salt convoy. Text lives in the player catalogs under story.<stage>.
import {WRECK} from './data.mjs'
import {distance} from './nav.mjs'
import {portOf,need,flagship,whereabouts,stand,chronicle,note,roomIn} from './core.mjs'

// Each stage lists where it is heard and which choices it offers.
export function scene(w) {
  const s=w.story,here=whereabouts(w)
  if(s.stage===0&&here==='zara') return {id:'pilot',choices:['promise']}
  if(s.stage===1&&w.pending?.kind==='wreck') return {id:'wreck',choices:['rescue','salvage']}
  if(s.stage===2&&here==='zara') return {id:s.saved?'witness':'manifest',choices:['follow']}
  if(s.stage===3&&here==='spalato') return {id:'chandler',choices:['ledger','threaten']}
  if(s.stage===4&&here==='zara') return {id:'lantern',choices:['light']}
  if(s.stage===4&&here==='ragusa') return {id:'chart',choices:['chart']}
  return null
}
export const goalPort={0:'zara',2:'zara',3:'spalato',4:'zara'}
export function choose(w,choice) {
  const now=scene(w)
  need(now?.choices.includes(choice),'story')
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
  if(s.stage===5) chronicle(w,'ending',{ending:(s.saved?'saved':'lost')+(s.light?'Light':'Chart')})
  note(w,'story',{scene:now.id})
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
