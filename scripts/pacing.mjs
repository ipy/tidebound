// Plays the rules like a sensible newcomer with one ship and reports how the first weeks feel.
// A moment is anything that asks for a decision or gives news. Minutes assume the second pace (4 hours a second) at sea
// and twenty seconds of thought in each port. It measures rhythm. It cannot tell whether a person is having fun.
import {start,step,advance,engage,scene} from '../sim/region/world.mjs'
import {PORTS,GOOD_IDS,HULLS,portsOf,listed} from '../sim/region/data.mjs'
import {buyAt,sellAt} from '../sim/region/market.mjs'
import {capacity} from '../sim/region/nav.mjs'
import {flagship,portOf,quote,remembered,roomIn} from '../sim/region/core.mjs'
const DAYS=Number(process.env.DAYS||60),SEEDS=(process.env.SEEDS||'1,2,3,4,5,6').split(',').map(Number)

function play(seed) {
  let w=start(seed),clock=0,quiet=0,longest=0
  const moments=[],kinds={},gaps=[],worth=[]
  const at=(kind)=>{ moments.push({kind,clock,day:w.hour/24}); kinds[kind]=(kinds[kind]||0)+1; gaps.push(clock-quiet); longest=Math.max(longest,clock-quiet); quiet=clock }
  const order=cmd=>{ const n=step(w,cmd); if(n.error) return false; w=n; return true }
  let heard=0,first=null,second=null,trips=0,profits=[],ranks=[]
  const news=()=>{ for(const n of w.notes) if(n.id>heard) { heard=n.id; if(!['rivalShip','rivalSold','refinanced'].includes(n.kind)) at(n.kind) } }
  while(w.hour<DAYS*24) {
    const s=flagship(w)
    // It never builds and never founds, so coin is what it can use.
    if(w.rises.length) { ranks.push(Math.round(w.hour/24)); at('decision:rise'); clock+=12; order({type:'rise',choice:'coin'}); continue }
    if(w.pending) {
      const p=w.pending
      at('decision:'+p.kind); clock+=8
      if(p.kind==='raid') { if(!order({type:'encounter',choice:'officer'})) break }
      else if(p.kind==='wreck') order({type:'story',choice:'rescue'})
      else if(p.kind==='chance') { const c=p.choices.find(c=>order({type:'chance',choice:c})); if(!c) throw Error('no way out of '+p.id) }
      else throw Error('unknown '+p.kind)
      continue
    }
    if(w.battle) { engage(w,2000,true); order({type:'settle'}); at('battle'); clock+=30; continue }
    if(s?.port) {
      const talk=scene(w)
      if(talk) { if(talk.choices.some(choice=>order({type:'story',choice}))) { at('story'); clock+=15 } }
      clock+=20
      const here=s.port,p=portOf(w,here),me=()=>flagship(w)
      let earned=0
      for(const g of GOOD_IDS) if(me().cargo[g]) { const basis=me().basis[g],before=w.companies.you.cash; if(order({type:'trade',ship:s.id,good:g,qty:-me().cargo[g]})) earned+=w.companies.you.cash-before-basis }
      if(earned>0) { first??=clock; at('profit'); profits.push(earned) }
      if(me().hp<HULLS[me().hull].hp*.7) order({type:'repair',ship:s.id})
      if(w.companies.you.cash>1500&&me().hull==='brigantine'&&PORTS[here].sells.includes('marciliana')&&order({type:'buyShip',hull:'marciliana'})) { second??=w.hour/24; const n=w.ships.at(-1); order({type:'board',ship:n.id}); at('new ship') }
      // Best load for the best known port of this sea, plus any freight on the way.
      let best=null
      for(const id of portsOf(PORTS[here].sea)) if(id!==here&&w.reports.you[id]&&portOf(w,id).standing>-40) {
        const q=quote(w,me(),id,'direct'); if(!q) continue
        const far=remembered(id,w.reports.you[id]),days=(q.low+q.high)/48+.6
        for(const g of GOOD_IDS) if(listed(here,g)&&listed(id,g)) {
          let n=0,cost=0,gain=0
          while(n<roomIn(me())&&n<p.stock[g]) { const b=buyAt(p,g,p.stock[g]-n),v=sellAt(far,g,far.stock[g]+n); if(v<=b||cost+b>w.companies.you.cash) break; cost+=b; gain+=v; n++ }
          const job=w.contracts.find(c=>!c.taken&&c.port===here&&c.kind==='freight'&&c.to===id&&c.qty<=roomIn(me()))
          const score=(gain-cost+(job?job.pay:0)-q.fee-q.wages)/days
          if(!best||score>best.score) best={score,id,g,n,job}
        }
      }
      if(!best) { advance(w,24); news(); continue }
      if(best.job&&order({type:'accept',contract:best.job.id})) at('job')
      if(best.n) { const n=Math.min(best.n,roomIn(me())); if(n>0) order({type:'trade',ship:s.id,good:best.g,qty:n}) }
      news()
      let tries=0
      while(!order({type:'sail',ship:me().id,to:best.id,style:'direct'})&&tries++<80) { advance(w,1); clock+=.25 }
      if(tries>=80) break
      while(flagship(w)?.port&&flagship(w).cast) { advance(w,1); clock+=.25 }
      trips++; at('cast off')
      worth.push([Math.round(w.hour/24),w.companies.you.cash])
      continue
    }
    advance(w,1); clock+=.25; news()
  }
  gaps.sort((a,b)=>a-b)
  const sea=moments.filter(m=>m.kind.startsWith('decision')).length
  return {seed,ranks:ranks.join(' '),minutes:+(clock/60).toFixed(1),trips,'first profit s':Math.round(first??-1),'sea choices':sea,'moments/min':+(moments.length/(clock/60)).toFixed(1),'longest lull s':Math.round(longest),'mean profit':Math.round(profits.reduce((a,b)=>a+b,0)/Math.max(1,profits.length)),'new ship day':second?Math.round(second):'-',cash:w.companies.you.cash,rank:w.rank??'-',kinds}
}
const rows=SEEDS.map(play)
console.table(rows.map(({kinds,...r})=>r))
const all={}; for(const r of rows) for(const [k,n] of Object.entries(r.kinds)) all[k]=(all[k]||0)+n
console.log(Object.entries(all).sort((a,b)=>b[1]-a[1]).map(([k,n])=>`${k} ${(n/rows.length).toFixed(1)}`).join(', '))
