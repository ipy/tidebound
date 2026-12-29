// Pure functions from world and interface state to markup. No DOM access, so tests can render every panel.
import {GOOD_IDS,PORTS,PORT_IDS,SITES,CULTURES,nextFair,HULLS,REFITS,BUILDINGS,HOMES,recipeOf,COMMON_WORKS,COMPANIES,RIVALS,FOUNDING,CHARTER,GOODS,SEAS,portsIn,listed,TREKS,MATES,MATE_IDS,CABINS,SHEETS,SHEET_IDS,RANKS,PASSAGES,HOUSES,RAIDER_WATERS,worksAt} from '../sim/region/data.mjs'
import {buyAt,sellAt,target,cover,classes,wants,pulse,manned,folk,hands,posts,callingOf,wageOf,plight,prospect,letting,rentAt,rentOf} from '../sim/region/market.mjs'
import {COLS,ROWS,RESERVED,cell,rowOf,colOf,reach,site,merit,yields,raising} from '../sim/region/ground.mjs'
import {capacity,maxHull,wind,distance,nearestPort,MOUTH,gunsOf,inAdriatic,airName,DOCKING,PASSAGE_IDS} from '../sim/region/nav.mjs'
import {step,headway,tribute,feastCost,feastOf,trekPlan,accountValue,wages} from '../sim/region/world.mjs'
import {progress} from '../sim/region/renown.mjs'
import {DAYS,isDay,dayHour,nextDay} from '../sim/region/days.mjs'
import {LETTERS,owed,seatStanding} from '../sim/region/letters.mjs'
import {mayBuild,nameOfWork,portOf,shipOf,mine,flagship,whereabouts,cargoOf,loadOf,roomIn,storeRoom,storeCap,built,storeOf,remembered,visible,quote,repairQuote,shipValue,cash as purse,creditLimit,officeIncome,consorts,draught,shallow,leader,part,sight,seen,strangers,mapmaker,buildCost,favor,resident} from '../sim/region/core.mjs'
export {sight,seen}
import {soundable} from '../sim/region/passages.mjs'
import {mood,answered} from '../sim/region/houses.mjs'
import {scenes,nextPart,goalPort,awaiting,TOLD,COPIES,senatePays} from '../sim/region/story.mjs'
import {carriage,coming,missing,SHARE,sharePrice,buyBack,RENT,bondMost,premium} from '../sim/region/partners.mjs'
import {LEAK} from '../sim/region/battle.mjs'
import {LEVELS} from '../sim/region/plans.mjs'
import * as C from '../sim/region/coastal.mjs'
import {active,standing as afoot} from '../sim/region/assault.mjs'
import * as F from './settle.mjs'
import {isFounded} from '../sim/region/founded.mjs'
import {languages} from './languages.mjs'
import {backdrop,portraitIds,houseGuests,portrait,plate,vignette} from './faces.mjs'
import {pic} from './pictures.mjs'
import {portraitOf} from './hulls.mjs'

export const PANELS=['market','chart','fleet','works','guild','jobs','log','menu']
const paths={
  home:'M12 1v6m0 10v6M1 12h6m10 0h6 M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
  watch:'M1 12Q12-4 23 12 12 28 1 12 M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  zoomIn:'M4 12h16M12 4v16',zoomOut:'M4 12h16',close:'M5 5l14 14M19 5 5 19',
  pause:'M8 5v14M16 5v14',play:'M8 5l10 7-10 7z',fast:'M4 5l8 7-8 7z M12 5l8 7-8 7z',faster:'M2 6l6 6-6 6z M9 6l6 6-6 6z M16 6l6 6-6 6z',
  port:'M20 19q0-12-14-12m5-5-5 5 5 5',starboard:'M4 19q0-12 14-12m-5-5 5 5-5 5'
}
export const icon=id=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[id]}"/></svg>`
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`)
const off=yes=>yes?' disabled':''
const press=yes=>` aria-pressed="${Boolean(yes)}"`
const signed=n=>(n>0?'+':n<0?'−':'')+Math.abs(n)
export const dater=lang=>{
  const plain=new Intl.DateTimeFormat(lang,{timeZone:'UTC',year:'numeric',month:'short',day:'numeric'})
  const brief=new Intl.DateTimeFormat(lang,{timeZone:'UTC',month:'short',day:'numeric'})
  const at=h=>new Date(Date.UTC(1550,2,1,Math.floor(h)))
  const month=new Intl.DateTimeFormat(lang,{timeZone:'UTC',month:'long'})
  return {month:h=>month.format(at(h)),full:h=>plain.format(at(h)),brief:h=>brief.format(at(h))}
}
// A paid informer names the raiders of the home sea.
export function kit(w,ui,t,dates) {
  const cash=purse(w,'you'),here=whereabouts(w),flag=flagship(w)
  const id=o=>Object.values(o).join('-').replace(/[^\w-]/g,'_')
  // A button that issues one command. A refusal shows its reason. Terms stand below, and replace a reason they already explain.
  const act=(label,cmd,{cls='',ask='',key=id(cmd),terms=null}={})=>{
    const error=step(w,cmd).error,under=[error&&/main|tell/.test(cls)&&!terms?.explains.includes(error)&&refusal(t,error),terms?.text&&`<span class="asks">${terms.text}</span>`].filter(Boolean)
    return `<button id="do-${key}" class="${cls}" data-cmd='${esc(JSON.stringify(cmd))}'${ask?` data-ask="${esc(ask)}"`:''}${error?` disabled title="${esc(refusal(t,error))}"`:''}>${label}</button>${under.length?`<small class="why">${under.join('<br>')}</small>`:''}`
  }
  const set=(label,key,value,{cls='',on=ui[key]===value}={})=>`<button id="set-${key}-${value}" class="${cls}" data-set="${key}" data-value="${esc(value)}"${press(on)}>${label}</button>`
  const pick=(key,options,name,value=ui[key])=>`<select id="sel-${key}" data-set="${key}" aria-label="${esc(name)}">${options.map(([v,l,dead])=>Array.isArray(l)?`<optgroup label="${esc(v)}">${l.map(o=>`<option value="${esc(o[0])}"${o[0]===value?' selected':''}>${o[1]}</option>`).join('')}</optgroup>`:`<option value="${esc(v)}"${v===value?' selected':''}${off(dead)}>${l}</option>`).join('')}</select>`
  const bar=(name,value,most,warn=.4)=>`<span class="bar${value/most<warn?' low':''}" title="${name}"><small>${name}</small><i><b style="width:${Math.round(100*Math.max(0,Math.min(1,value/most)))}%"></b></i><small>${Math.round(value)}</small></span>`
  return {w,ui,t,dates,cash,here,flag,act,set,pick,bar}
}
// The day of its own that a port keeps, while the captain has not yet taken part.
function feastLine({w,t,dates},id) {
  if(!DAYS[id]||w.kept[id]) return ''
  return `<p class="tip">${pic('star')} ${isDay(id,w.hour)?t('day.now',{name:t('day.'+id)}):t('day.about',{date:dates.brief(dayHour(id,w.hour)),name:t('day.'+id)})}</p>`
}
// What a stranger should know about trading here: the fair, and what the harbor asks of an unknown captain.
// One true thing about a town as it stood around 1550. A founded town has its own story to make.
export const about=(t,id)=>isFounded(id)?'':`<p class="lore">${t('about.'+id)}</p>`
function customs({w,t,dates},p) {
  const {fair,strangers:rate}=CULTURES[PORTS[p.id].culture],goods=fair.goods.map(g=>t('good.'+g)).join(', ')
  return `${about(t,p.id)}<p class="hint">${p.fair?`<b>${t('fair',{port:t('port.'+p.id),goods})}</b>`:t('fairWhen',{month:dates.month(nextFair(PORTS[p.id].culture,Math.floor(w.hour/24))*24),goods})}${rate>1&&strangers(p)>1?' '+t('strangers',{n:rate}):''}</p>`
}
// Ports under the name of their sea, nearest sea first.
const bySea=(t,ids,home)=>[...SEAS].sort((a,b)=>(b===home)-(a===home)).map(sea=>[t('sea.'+sea),ids.filter(id=>PORTS[id].sea===sea).map(id=>[id,t('port.'+id)])]).filter(g=>g[1].length)
export const refusal=(t,code)=>{ try { return t('e.'+code) } catch { return t('e.other') } }
export const place=(w,s,t)=>s.port?t('port.'+s.port):s.voyage?.to?`${t('atSea')} → ${t('port.'+s.voyage.to)}`:t('atSea')
const shipName=(w,s,t)=>`${esc(s.name)} · ${t('hull.'+s.hull)}`
const heading=(id,t)=>`<h2><span class="medal">${pic(id)}</span><span>${t('nav.'+id)}</span><button id="close" data-ui="close" title="${t('close')}" aria-label="${t('close')}">${icon('close')}</button></h2>`

export function most(w,p,s,good,buying) {
  if(!buying) return s.cargo[good]
  let n=0,spent=0
  const room=roomIn(s),funds=purse(w,'you')
  while(n<room&&n<p.stock[good]) { spent+=buyAt(p,good,p.stock[good]-n); if(spent>funds) break; n++ }
  return n
}
const sum=(n,price)=>{ let total=0; for(let i=0;i<n;i++) total+=price(i); return total }
// The load that earns most between two markets, counting how each piece moves both prices: {good,n,gain}.
export function bestLoads(from,to,room,funds) {
  return GOOD_IDS.map(good=>{
    let n=0,gain=0,spent=0
    if(!listed(from.id,good)||!listed(to.id,good)) return {good,n,gain}
    while(n<room&&n<from.stock[good]) {
      const cost=buyAt(from,good,from.stock[good]-n),edge=sellAt(to,good,to.stock[good]+n)-cost
      if(edge<=0||spent+cost>funds) break
      n++; gain+=edge; spent+=cost
    }
    return {good,n,gain}
  }).filter(o=>o.gain>0).sort((a,b)=>b.gain-a.gain)
}

// The port whose works are on the table.
// The ship whose hold the market shows: the one chosen, else yours, else one lying here, else any in a port while you are at sea.
const trader=(w,ui)=>{ const docked=mine(w).filter(s=>s.port),here=whereabouts(w); return docked.find(s=>s.id===ui.trader)||docked.find(s=>s.id===w.you.ship)||docked.find(s=>s.port===here)||null }
// The port the panel in hand is about. Null means the place where you are.
export const viewed=(w,ui)=>{ if(w.battle) return null; const at=ui.panel==='works'?planned(w,ui):ui.panel==='market'?trader(w,ui)?.port:null; return at&&at!==whereabouts(w)?at:null }
export const planned=(w,ui)=>ui.site&&visible(w,ui.site)?ui.site:whereabouts(w)||w.ports.find(p=>visible(w,p.id))?.id

const views={
  market(k) {
    const {w,ui,t,dates,cash,here}=k
    const docked=mine(w).filter(s=>s.port),ship=trader(w,ui)
    const at=ship?.port??here
    const known=id=>{ const r=w.reports.you[id]; return visible(w,id)?portOf(w,id):remembered(id,r) }
    const others=w.ports.map(p=>p.id).filter(id=>id!==at&&w.reports.you[id])
    const to=others.includes(ui.to)?ui.to:others.find(id=>at&&PORTS[id].sea===PORTS[at].sea)??others[0]
    const away=known(to),age=visible(w,to)?t('live'):t('seen',{date:dates.brief(w.reports.you[to].hour)})
    const compare=`<label class="row"><span>${t('elsewhere')}</span>${k.pick('to',bySea(t,others,at&&PORTS[at].sea),t('destination'),to)}<small>${age}</small></label>`
    if(!at) return `<div class="tools">${compare}</div><table class="goods far"><tbody>${GOOD_IDS.filter(g=>listed(to,g)).map(g=>`<tr><th>${pic(g)}<span>${t('good.'+g)}</span></th><td>${t('buy')} ${buyAt(away,g)}</td><td>${t('sell')} ${sellAt(away,g)}</td></tr>`).join('')}</tbody></table><p class="hint">${t('marketNote')}</p>`
    const p=portOf(w,at)
    const wait=ship&&ship.free>w.hour?`<p class="hint">${t('handling',{n:t('hours',{n:Math.ceil(ship.free-w.hour)})})}</p>`:''
    const lots=[1,5,20,'max']
    const rows=GOOD_IDS.filter(g=>listed(at,g)||ship?.cargo[g]).map(g=>{
      const deals=listed(at,g)||GOODS[g].family!=='exotic'
      const days=cover(p,g),short=p.stock[g]<target(p,g)*.6
      // What each piece would fetch there if the whole lot were sold, against its cost or the price already paid.
      const lot=Math.max(1,ship?ui.lot==='max'?Math.max(most(w,p,ship,g,true),ship.cargo[g]):Number(ui.lot):1),held=ship?.cargo[g]||0
      const far=listed(to,g)||GOODS[g].family!=='exotic'?Math.round(sum(lot,i=>sellAt(away,g,away.stock[g]+i))/lot):0
      const edge=far-(held?ship.basis[g]/held:sum(lot,i=>buyAt(p,g,Math.max(1,p.stock[g]-i)))/lot)
      const deal=buying=>{
        if(!ship||!deals) return ''
        const top=most(w,p,ship,g,buying),n=ui.lot==='max'?top:Math.min(Number(ui.lot),Math.max(top,1)),fine=n>0&&n<=top
        const quoted=fine?sum(n,i=>buying?buyAt(p,g,p.stock[g]-i):sellAt(p,g,p.stock[g]+i)):buying?buyAt(p,g):sellAt(p,g),total=buying?quoted:quoted+favor(w,p.id,quoted)
        if(!buying&&!ship.cargo[g]) return `<span class="rate">${total}</span>`
        const cmd={type:'trade',ship:ship.id,good:g,qty:buying?n:-n},short=buying||!fine?0:Math.round(ship.basis[g]*n/ship.cargo[g]-total),says=short>0?`${t('loss')} −${short}`:''
        return `<button id="${buying?'buy':'sell'}-${g}" class="${buying?'':says?'sell under':'sell'}" data-cmd='${JSON.stringify(cmd)}' aria-label="${t(buying?'buy':'sell')} ${t('good.'+g)} ${n}${says?'. '+says:''}"${says?` title="${says}"`:''}${off(!fine||p.standing<=-40)}>${fine&&n!==Number(ui.lot)?`<small>${n} ·</small> `:''}${says?'▾ ':''}${buying?'−':'+'}${total}</button>`
      }
      return `<tr><th>${pic(g)}<span>${t('good.'+g)}<small class="${short?'short':''}">${p.stock[g]}${days===null?'':' · '+t('lasts',{n:Math.round(days)})}</small></span></th>
        <td>${held||''}${held?`<small title="${t('paidEach')}">${Math.round(ship.basis[g]/held)}</small>`:''}</td><td>${deal(true)}</td><td>${deal(false)}</td>
        <td id="gain-${g}" class="${edge>0?'gain':'loss'}">${far||'·'}</td></tr>`
    }).join('')
    const stock=ship&&built(p,'warehouse')?`<h3>${t('inStore')} ${storeOf(p)} / ${storeCap(p)}</h3><table class="goods"><tbody>${GOOD_IDS.filter(g=>p.store[g]||ship.cargo[g]).map(g=>{
      const n=qty=>ui.lot==='max'?qty:Math.min(qty,Number(ui.lot))
      const put=Math.min(n(ship.cargo[g]),storeRoom(p)),take=Math.min(n(p.store[g]),roomIn(ship))
      return `<tr><th>${pic(g)}<span>${t('good.'+g)}</span></th><td>${p.store[g]}</td><td><button id="stow-${g}" data-cmd='${JSON.stringify({type:'store',ship:ship.id,good:g,qty:put})}'${off(put<1)}>${t('stow')} ${put||''}</button></td>
        <td><button id="load-${g}" data-cmd='${JSON.stringify({type:'store',ship:ship.id,good:g,qty:-take})}'${off(take<1)}>${t('load')} ${take||''}</button></td></tr>`
    }).join('')}</tbody></table>`:''
    return `<div class="tools">${docked.length>1?`<label class="row">${k.pick('trader',docked.map(s=>[s.id,`${esc(s.name)} · ${t('port.'+s.port)}`]),t('nav.fleet'),ship?.id)}</label>`:''}
      <div class="row"><span>${t('batch')}</span><span class="seg">${lots.map(n=>k.set(n==='max'?t('max'):n,'lot',n,{on:String(ui.lot)===String(n)})).join('')}</span>${ship?`<small>${t('hold')} ${loadOf(ship)} / ${capacity(ship)}</small>`:''}</div>${compare}</div>
      ${ship&&at!==here?`<p class="hint">${t('away.note',{ship:esc(ship.name)})}</p>`:''}${wait}<table class="goods trade"><thead><tr><th><abbr title="${t('onShoreWhy')}" data-tell tabindex="0">${t('onShore')}</abbr></th><th>${t('aboard')}</th><th>${t('buy')}</th><th>${t('sell')}</th><th>${t('port.'+to)}</th></tr></thead><tbody>${rows}</tbody></table>${stock}${customs(k,p)}<p class="hint">${t('marketNote')}</p>`
  },
  chart(k) {
    const {w,ui,t,dates}=k
    if(!k.flag&&!mine(w).length) return `<p>${t('passageNote')}</p><div class="stack">${portsIn(w,PORTS[k.here].sea).filter(id=>id!==k.here).map(id=>k.act(t('passage',{to:t('port.'+id)}),{type:'passage',to:id})).join('')}</div>`
    const s=mover(w,ui),wide=!inAdriatic(s.x,s.y)
    const zoom=`<span class="seg even">${['sea','world'].map(id=>`<button id="view-${id}" data-ui="view" data-value="${id}">${t('view.'+id)}</button>`).join('')}</span><label class="row"><span>${t('destination')}</span>${k.pick('to',[['',ui.at?t('waypoint'):'·'],...bySea(t,w.ports.map(p=>p.id).filter(id=>id!==s.port),PORTS[s.port??nearestPort(s.x,s.y,w.ports.map(p=>p.id))].sea)],t('destination'),ui.at?'':ui.to??'')}</label>`
    const list=mine(w).length>1?`<label class="row">${k.pick('mover',mine(w).map(o=>[o.id,`${esc(o.name)} · ${place(w,o,t)}`]),t('nav.fleet'),s.id)}</label>`:''
    const now=zoom+(list?'':`<p class="route"><b>${esc(s.name)}</b> · ${place(w,s,t)} · ${t('draught',{n:draught(s)})}</p>`)
    const ahead=wide?`<p class="hint">${t('seasons')}</p>`:`<p class="hint">${t('forecast',{wind:t('wind.'+w.weather.next),n:t('hours',{n:Math.max(1,w.weather.until-w.hour)})})}</p>`
    if(s.owner==='client') return now+ahead
    const shoals=waters(k)
    const goal=ui.to&&ui.to!==s.port?ui.to:null,at=ui.at
    if(!goal&&!at) return `${list}${now}<p>${t('pickHere')}</p>${ahead}${shoals}${F.surveyed(k)}`
    const port=goal&&portOf(w,goal),r=goal&&w.reports.you[goal]
    const tight=shallow(w,s,goal||at)
    const styles=['direct','coastal','wide'].map(id=>{
      // Far out at sea only the chosen lane is worked out. The others are priced when picked.
      if(!s.port&&wide&&id!==ui.style) return `<button id="set-style-${id}" data-set="style" data-value="${id}"${press(false)}><b>${t('style.'+id)}</b></button>`
      const q=quote(w,s,goal||at,id)
      if(!q) return `<button disabled><b>${t('style.'+id)}</b><small>${t(tight?'e.shoal':'e.noRoute')}</small></button>`
      const storm=q.points.some(p=>wind(w,...p).knots>28)
      return `<button id="set-style-${id}" data-set="style" data-value="${id}"${press(ui.style===id)}><b>${t('style.'+id)}</b><span>${t('miles',{n:Math.round(q.length).toLocaleString(ui.lang)})} · ${span(t,q)}</span>
        <small>${s.port?`${t('quoteFee')} −${q.fee} · `:''}${t('voyageWages')} −${q.wages}</small>${q.wary>.02?`<small class="bad">${t('quoteWary')} ${Math.round(q.wary*100)}%</small>`:''}${storm?`<small class="bad">${t('gale')}</small>`:''}${q.iced?`<small class="bad">${t('icebound')}</small>`:''}${q.uses.length?`<small>${t('via',{passage:q.uses.map(id=>t('passage.'+id)).join(', ')})}</small>`:''}</button>`
    }).join('')
    const chosen=quote(w,s,goal||at,ui.style),far=chosen&&chosen.high>HULLS[s.hull].days*24?`<p class="hint bad">${t('longHaul')}</p>`:''
    const cmd=goal?{type:'sail',ship:s.id,to:goal,style:ui.style}:{type:'sail',ship:s.id,at,style:ui.style}
    const bond=s.bond?`<p class="hint">${t('bond.line',{port:t('port.'+s.bond.to),n:s.bond.owed})}</p>`:goal&&s.port&&chosen?loan(k,s,goal):''
    const best=goal&&r&&s.port&&visible(w,s.port)?bestLoads(portOf(w,s.port),visible(w,goal)?port:remembered(goal,r),roomIn(s)||capacity(s),Math.max(purse(w,'you'),1)).slice(0,4):[]
    return `${list}${now}${goal?'':`<h3>${t('waypoint')}</h3>`}<div class="leg">
      ${goal?feastLine(k,goal):''}${goal?`<p class="hint">${t('flag.'+port.flag)} · ${t('standing',{n:Math.round(port.standing)})} · ${visible(w,goal)?t('live'):r?t('seen',{date:dates.brief(r.hour)}):t('sea.'+PORTS[goal].sea)}</p>${about(t,goal)}${r?'':`<p class="hint">${t('unheard')}</p>`}`:''}
      ${best.length?`<p class="tips">${best.map(o=>`<span data-good="${o.good}" data-count="${o.n}">${pic(o.good)}${o.n} ${t('good.'+o.good)} <b>+${o.gain}</b></span>`).join('')}</p>`:''}
      ${tight?`<p class="hint bad">${t(tight.land?'shallow.land':'shallow.keel',{passage:t('passage.'+tight.id),feet:tight.feet,draught:tight.draught,n:tight.land??0})}${tight.saves?` ${t('shallow.saves',{n:tight.saves})}`:''}</p>`:''}${goal&&s.owner==='you'&&s.id!==w.you.ship&&awaiting(w).includes(goal)?`<p class="hint bad">${t('inPerson')}</p>`:''}<div class="stack lanes">${styles}</div>${far}</div>${ahead}${k.act(t(s.port?'sail':'steer'),cmd,{cls:'main',key:'sail'})}${bond}
      ${goal&&s.port&&k.cash<40&&!loadOf(s)&&s.id===w.you.ship?`<p class="hint">${t('errandNote')}</p>${k.act(t('errand',{to:t('port.'+goal)}),{type:'errand',to:goal})}`:''}${shoals}`
  },
  fleet(k) {
    const {w,ui,t,dates,here}=k
    const cards=mine(w).map(s=>{
      const open=ui.ship===s.id||mine(w).length===1,near=Boolean(s.port),lead=s.id===w.you.ship
      const status=s.join?t('join.line'):s.order?.why?`<span class="bad">${t('why.'+s.order.why)}</span>`:s.order?t('onRoute'):s.captain?t('idle'):''
      const goods=GOOD_IDS.filter(g=>s.cargo[g]).map(g=>`<span title="${t('good.'+g)}">${pic(g)}${s.cargo[g]}</span>`).join('')
      const fix=near?repairQuote(w,s):null
      const detail=!open?'':`<div class="bars">${k.bar(t('hullState'),s.hp,maxHull(s))}${k.bar(t('rigState'),s.rig,100)}${k.bar(t('crew'),s.crew,HULLS[s.hull].crew)}${k.bar(t('stores'),s.stores/24,HULLS[s.hull].days,.12)}</div><p class="hint">${t('storesWhy')}</p>
        <p class="hint">${t('hold')} ${loadOf(s)} / ${capacity(s)} · ${t('guns')} ${gunsOf(s)} · ${t('wage')} ${HULLS[s.hull].wage+(s.captain?2:0)}${s.troops?` · ${t('levy.title')} ${s.troops}`:''}</p>${goods?`<p class="load">${goods}</p>`:''}
        ${s.captain?`<p>${t('captain')} ${s.captain.name}, ${t('trait.'+s.captain.trait)}${status?' · '+status:''}</p>`:''}
        <div class="row">${near?`${fix.price?k.act(t('repair',{n:fix.price}),{type:'repair',ship:s.id}):''}
        ${!lead&&!s.captain&&s.port===here?k.act(t('boardShip'),{type:'board',ship:s.id}):''}${!lead&&!s.captain?k.act(t('hire'),{type:'hire',ship:s.id}):''}${s.captain?k.act(t('dismiss'),{type:'dismiss',ship:s.id}):''}
        ${s.captain&&!lead?k.act(t(s.join?'join.off':'join.on'),{type:'join',ship:s.id,on:!s.join},{key:'join-'+s.id}):''}
        ${k.act(t('sellShip',{n:shipValue(s)}),{type:'sellShip',ship:s.id},{ask:t('sellSure',{ship:s.name})})}`:''}${s.order?k.act(t('cancelOrder'),{type:'order',ship:s.id,stops:null},{key:'cancel-'+s.id}):''}</div>
        ${near&&(PORTS[s.port].sells.length||built(portOf(w,s.port),'ropeyard'))?`<details${ui.refit?' open':''}><summary id="set-refit" data-toggle="refit">${t('refits')}</summary>${Object.entries(REFITS).filter(([id])=>!s.refit.includes(id)).map(([id,r])=>k.act(`${t('refit.'+id)} −${refitCost(w,s,r)}`,{type:'refit',ship:s.id,kind:id})).join('')}</details>`:''}
        ${s.captain&&!s.join?orders(k,s):''}`
      return `<article class="${open?'open':''}"><button class="name" id="set-ship-${s.id}" data-set="ship" data-value="${s.id}" aria-expanded="${open}">${portraitOf(s.hull)}<span><b>${esc(s.name)}</b><small>${t('hull.'+s.hull)}${lead?' · '+t('flagship'):''}<br>${place(w,s,t)}</small></span></button>${detail}</article>`
    }).join('')
    const sells=here?PORTS[here].sells:[]
    const yard=here?`<h3>${t('yard')}</h3>${letter(k,'ship')}${sells.length?sells.map(h=>`<article class="ware">${portraitOf(h)}<div><p><b>${t('hull.'+h)}</b> <small>${t('hold')} ${HULLS[h].cap} · ${t('guns')} ${HULLS[h].guns} · ${t('crew')} ${HULLS[h].crew} · ${t('speed')} ${t('knots',{n:HULLS[h].speed})}</small></p><p class="hint">${t('hullNote.'+h)}</p>${k.act(`${t('buy')} −${owed(w,'ship',HULLS[h].price)}`,{type:'buyShip',hull:h})}</div></article>`).join(''):`<p class="hint">${t('yardNone')}</p>`}`:''
    const books=w.ledger.length?`<h3>${t('ledger')}</h3>${w.ledger.slice(-6).reverse().map(l=>`<p class="entry"><b class="${l.net>=0?'gain':'loss'}">${signed(l.net)}</b> ${esc(l.ship)} · ${l.from?t('port.'+l.from):''} → ${l.to?t('port.'+l.to):t('atSea')} · ${t('days',{n:l.days})}<small>${t('ledgerCols',l)}${l.days?` · ${t('perDay',{n:signed(Math.round(l.net/Math.max(1,l.days)))})}`:''}</small></p>`).join('')}`:''
    return `${cards}${mine(w).length<2?'':`<p class="hint">${t('stance')}</p><span class="seg even">${['evade','fight'].map(id=>`<button id="stance-${id}" data-cmd='{"type":"stance","stance":"${id}"}'${press(w.stance===id)}>${t('stance.'+id)}</button>`).join('')}</span>`}${here&&k.flag?.owner==='you'?levy(k)+F.boarding(k):''}${yard}${books}`
  },
  works(k) {
    const {w,ui,t}=k
    const id=planned(w,ui)
    if(!id) return `<p>${t('atSea')}</p>`
    const p=portOf(w,id),open=w.ports.map(p=>p.id).filter(id=>visible(w,id))
    const lot=ui.plot===null?undefined:/^\d+$/.test(ui.plot)?Number(ui.plot):ui.plot,b=p.works.find(o=>o.lot===lot)
    if(ui.work) return bar(k,p,ui.work,lot)
    const made=o=>Math.round(BUILDINGS[o.type].recipe[1]*manned(p,o)*yields(p,o.type,o.lot)*10)/10,earns=o=>o.net!==undefined&&(BUILDINGS[o.type].recipe||['homes','warehouse'].includes(o.type))
    const state=o=>o.done?(o.why?`<span class="bad">${t('stalled',{what:lack(t,o.why)})}</span>`:BUILDINGS[o.type].recipe?t('running',{n:made(o)}):o.type==='homes'?t('row.let',{n:Math.round(letting(p,HOMES[o.rank??0].suits)*100),rent:rentOf(p,o)}):'✓'):(o.why?`<span class="bad">${t('stalled',{what:lack(t,o.why)})}</span> `:'')+t('progress',{n:o.left})
    const name=o=>t('work.'+nameOfWork(o)),grown=Math.round((p.pop/PORTS[id].pop-1)*100)
    const head=`${open.length>1?`<label class="row">${k.pick('site',open.map(o=>[o,t('port.'+o)]),t('port.'+id),id)}</label>`:''}<p><b>${t('port.'+id)}</b> · ${t('flag.'+p.flag)}</p>
      <p class="hint">${t('people',{n:p.pop.toLocaleString(ui.lang)})}${isFounded(id)?'':` (${t('since',{n:signed(grown)})})`} · ${t('quay',{n:Math.round(p.trade)})} · <abbr title="${t('standingWhy')}" data-tell tabindex="0">${t('standing',{n:Math.round(p.standing)})}</abbr> · ${t('berths',{n:p.berths.length})}</p>`
    if(b) {
      const men=BUILDINGS[b.type].hands,who=callingOf(b.type)
      return `${head}${k.set(t('allWorks'),'plot',String(lot),{on:false})}<h3>${name(b)}</h3><p>${t('workNote.'+nameOfWork(b))}</p><p>${state(b)}${b.made?` · ${t('produced',{n:b.made})}`:''}</p>
        ${b.done&&men?`<p class="hint">${t('works.hands')} ${Math.floor(men*manned(p,b))} / ${t('hire.'+who,{n:men})} · ${t('wage')} ${wageOf(p,b.type)}${earns(b)?` · ${t('weekNet',{n:signed(b.net)})}`:''}</p>`:''}${b.done&&BUILDINGS[b.type].recipe?sources(k,p,b):''}${b.type==='homes'?better(k,p,b):''}
        ${b.type==='warehouse'&&b.done?rules(k,p)+rooms(k,p):''}${b.done?shares(k,p,b):carriers(k,p,b)}${b.type==='homes'&&b.rank&&!b.done?'':k.act(t('raze'),{type:'raze',port:id,lot},{ask:t('razeSure')})}`
    }
    const permit=id===FOUNDING?p.founder==='you'?`<p>${t('chartered')}</p>`:`<p>${t('charterNote')}</p>${k.act(t('charter'),{type:'charter'},{cls:'main'})}`:mayBuild(p)?'':`<p class="hint">${t('buildStanding')}</p>`
    const desk=lot!==undefined?'build':ui.desk,tabs=`<span class="seg even">${['town','works','build'].map(d=>k.set(t('desk.'+d),'desk',d,{on:desk===d})).join('')}</span>`
    if(desk==='build') return `${head}${tabs}${permit}${lot===undefined?'':`<p class="hint">${ground(t,p,lot)}</p>`}${mayBuild(p)?kinds(k,p):''}`
    if(desk==='works') {
      const sum=p.works.reduce((n,o)=>n+(earns(o)?o.net:0),0)
      return `${head}${tabs}${permit}${p.works.length?`<p class="pulse ${sum<0?'fall':'grow'}">${t('works.week',{n:signed(sum)})}</p><div class="stack holdings">${p.works.map(o=>`<button id="set-plot-${o.lot}" data-set="plot" data-value="${o.lot}">${pic(sign(nameOfWork(o)))}<span><b>${name(o)}</b><small>${state(o)}</small></span>${earns(o)?`<b class="${o.net<0?'bad':''}">${signed(o.net)}</b>`:''}</button>`).join('')}</div>
        <h3>${t('pay.title')}</h3><span class="seg even">${[false,true].map(v=>`<button id="pay-${v}" data-cmd='${JSON.stringify({type:'pay',port:id,good:v})}'${press(Boolean(p.pay)===v)}>${t('pay.'+v)}</button>`).join('')}</span><p class="hint">${t('pay.note')}</p>`:`<p>${t('works.none')}</p>`}`
    }
    return `${head}${tabs}${permit}${F.seat(w,id)?F.settlement(k,p):''}${people(k,p)}${supplier(w,t,p)}${civic(k,p)}`
  },
  guild(k) {
    const {w,t,dates,here}=k
    const limit=creditLimit(w),sums=[200,1000].filter(n=>w.debt+n<=limit),half=Math.min(w.debt,k.cash)
    const person=(id,extra)=>`<article class="mate">${portrait(id)}<div><b>${t('mate.'+id)}</b><p class="hint">${t('skill.'+MATES[id].role)}</p>${extra}</div></article>`
    const place=id=>({port:t('port.'+id)}),count=Object.keys(w.mates).length
    const aboard=MATE_IDS.filter(id=>w.mates[id]).map(id=>person(id,`<p>${nextPart(w,id)?t(w.tales[id]?'taleAt':'tale.first',place(nextPart(w,id).at)):t('bond')}</p>${here?k.act(t('part',place(MATES[id].home)),{type:'part',mate:id},{cls:'tell',ask:t('part.sure',place(MATES[id].home)),key:'part-'+id}):''}`)).join('')
    const willing=MATE_IDS.filter(id=>MATES[id].home===here&&!w.mates[id]&&w.tales[id]?.[2]!=='b').map(id=>person(id,`<p><i>${t('pitch.'+id)}</i></p>${k.act(t('recruit',{n:owed(w,'mate',MATES[id].fee)}),{type:'recruit',mate:id},{cls:'tell'})}`)).join('')
    const ashore=MATE_IDS.filter(id=>w.tales[id]?.[2]==='b').map(id=>`<p class="entry"><b>${t('mate.'+id)}</b> · ${t('settledAt',place(nextPartOf(id)))}<small>${t('home.'+MATES[id].role,place(nextPartOf(id)))}</small>${nextPartOf(id)===here?`<button class="tell" data-ui="visit" data-value="${id}">${t('visit')}</button>`:''}</p>`).join('')
    const a=w.atlas,got=SHEET_IDS.filter(id=>a.sheets[id]).length
    const map=a.stage===2?'':`<h3>${t('atlas.title')}</h3><p>${a.stage===0?t('goal.atlas0'):got===6?t('goal.atlas2'):t('goal.atlas1',{n:got})}</p>${a.stage===1?`<ul class="sheets">${SHEET_IDS.map(id=>`<li class="${a.sheets[id]?'got':''}"><button id="sheet-${id}" data-ui="bound" data-value="${SHEETS[id].port}"><b>${t('port.'+SHEETS[id].port)}</b><small>${t('sea.'+PORTS[SHEETS[id].port].sea)}</small></button></li>`).join('')}</ul><p class="hint">${t('sheets.how')}</p>`:''}`
    const seats=Object.keys(w.offices)
    const fame=`<div class="rung">${pic('star')}<div><b>${t('rank.'+w.rank)}</b>${k.bar(t('renown'),progress(w)*100,100,0).replace(/<small>[^<]*<\/small><\/span>$/,`<small>${Math.floor(w.fame)}</small></span>`)}<p class="hint">${w.rank<RANKS.length-1?t('rank.next',{n:Math.max(1,Math.ceil(RANKS[w.rank+1].at-w.fame)),rank:t('rank.'+(w.rank+1))}):''}</p></div></div>`
    return `${fame}${map}<h3>${t('mates')} <small>${t('cabins',{n:count,most:CABINS})}</small></h3>${letter(k,'mate')}${aboard}${willing}${ashore}${aboard||willing?'':`<p class="hint">${t('matesNone')}</p>`}
      <h3>${t('bank')}</h3><p>${t('bankLine',{debt:w.debt,limit})}</p><p class="hint">${t('bankNote')}</p>${here?`<div class="row">${(sums.length?sums:[200]).map(n=>k.act(t('borrow',{n}),{type:'borrow',amount:n})).join('')}${half>0?k.act(t('repay',{n:half}),{type:'repay',amount:half},{key:'repay'}):''}</div>`:''}
      ${seats.length?`<h3>${t('offices')}</h3>${seats.map(id=>`<p class="entry"><b>${t('port.'+id)}</b> · ${t('policy.'+w.offices[id])} · +${officeIncome(w,id)}</p>`).join('')}`:''}${war(k)}
      <h3>${t('houses')}</h3>${RIVALS.filter(id=>w.reports.you[COMPANIES[id].home]).map(id=>`<article class="mate">${portrait(id)}<div><b>${t('head.'+id)}</b><p class="hint">${regard(w,t,id)}</p>${w.plans[id]&&['warm','friend'].includes(mood(w,id))?`<p>${plan(w,t,id)}</p>`:''}${affairs(w).includes(id)?`<p>${matter(w,t,id)}</p>`:''}</div></article>`).join('')}`
  },
  jobs(k) {
    const {w,t,dates,here}=k
    const text=c=>t('job.'+c.kind,{qty:c.qty,good:c.good?t('good.'+c.good):'',to:t('port.'+c.to)})
    const taken=w.contracts.filter(c=>c.taken),offers=here?w.contracts.filter(c=>!c.taken&&c.port===here):[]
    const heard=scenes(w).map((s,i)=>`<button class="main" data-ui="story" data-value="${s.id}" id="open-story${i||''}">${sceneTitle(t,s)}</button>`).join('')
    const treks=here?Object.keys(TREKS).filter(id=>TREKS[id].port===here&&!w.found[id]):[]
    const inland=w.trek?`<h3>${t('treks')}</h3><p>${t('trekOn',{date:dates.brief(w.trek.until)})}</p>`:treks.length?`<h3>${t('treks')}</h3><p class="hint">${t('trekNote')}</p>${treks.map(id=>{ const p=trekPlan(w,id); return `<article class="deal"><span>${t('trek.'+id)}</span>${k.act(t('trekGo',{n:p.days,cost:p.cost}),{type:'trek',site:id},{cls:'tell'})}</article>` }).join('')}`:''
    const rival=RIVALS.find(id=>COMPANIES[id].home===here)
    const finds=Object.entries(w.found)
    return `${heard}${inland}${taken.length?`<h3>${t('accepted')}</h3>${taken.map(c=>`<article class="deal"><span>${pic(c.good||'jobs')}${text(c)}</span><b class="price">+${c.pay}</b><p class="hint">${t('dueOn',{date:dates.brief(c.due)})}</p>${c.kind==='supply'&&mine(w).some(s=>s.port===c.to)?k.act(t('deliver'),{type:'deliver',contract:c.id,ship:mine(w).filter(s=>s.port===c.to).sort((a,b)=>b.cargo[c.good]-a.cargo[c.good])[0].id}):''}</article>`).join('')}`:''}
      ${here?`<h3>${t('offers')} <small>${t('port.'+here)}</small></h3>${offers.length?offers.map(c=>`<article class="deal"><span>${pic(c.good||'jobs')}${text(c)}</span><b class="price">+${c.pay}</b><p class="hint">${t('within',{n:c.days})}${c.kind==='freight'&&flagship(w)?`<br>${t('job.room',{n:c.qty,free:roomIn(flagship(w))})}`:''}</p>${k.act(t('accept'),{type:'accept',contract:c.id},{cls:'tell'})}</article>`).join(''):`<p class="hint">${t('offersNone')}</p>`}`:''}
      ${rival?`<button id="open-parley" data-ui="parley" data-value="${rival}">${t('parley',{name:t('head.'+rival)})}</button>`:''}
      ${here==='zara'&&!w.pilot?k.act(t('pilot'),{type:'pilotage'}):w.pilot?`<p class="hint">${t('pilotHave')}</p>`:''}
      ${charts(k)}${finds.length?`<h3>${t('finds')}</h3><p class="hint">${t('e.mapmaker')}</p>${finds.map(([id,f])=>`<article class="deal"><span>${t('site.'+id)}</span>${f.sold?'✓':k.act(t('sellFind',{n:accountValue(w,id)}),{type:'sellFinding',site:id})}</article>`).join('')}`:''}`
  },
  log(k) {
    const {w,t,dates}=k,s=flagship(w),from=s?.port?MOUTH[s.port]:s?[s.x,s.y]:MOUTH[w.you.port],day=nextDay(w,id=>distance(from,MOUTH[id]))
    return `${day?`<p class="goal"><b>${t('day.title')}</b><br>${t('day.next',{port:t('port.'+day),date:dates.brief(dayHour(day,w.hour)),name:t('day.'+day)})}</p>`:''}${w.story.stage<5?`<p class="goal"><b>${t('story.title')}</b><br>${t('goal.'+w.story.stage)}</p>`:''}${w.atlas.stage<2?`<p class="goal"><b>${t('atlas.title')}</b><br>${atlasGoal(w,t)}</p>`:''}${affairs(w).map(id=>`<p class="goal"><b>${t('company.'+id)}</b><br>${matter(w,t,id)}</p>`).join('')}${Object.keys(w.mates).filter(id=>w.tales[id]&&nextPart(w,id)).map(id=>`<p class="goal"><b>${t('mate.'+id)}</b><br>${t('taleAt',{port:t('port.'+nextPart(w,id).at)})}</p>`).join('')}
      ${[...w.journal].reverse().slice(0,70).map(e=>`<p class="entry"><small>${dates.full(e.hour)}</small>${journal(t,e)}</p>`).join('')}`
  },
  menu(k) {
    const {w,ui,t}=k,s=ui.settings
    const slide=id=>`<label class="row"><span>${t(id)}</span><input type="range" min="0" max="1" step="0.05" id="vol-${id}" data-level="${id}" value="${s[id]}"></label>`
    const m=s.models[ui.rival]||{}
    return `<label class="row"><span>${t('language')}</span>${k.pick('lang',Object.entries(languages),t('language'),ui.lang)}</label>${slide('volume')}${slide('music')}${slide('effects')}
      ${ui.shared?together(k):`      <label class="row"><span>${t('away')}</span>${k.pick('away',['paused','guarded','delegated'].map(id=>[id,t('away.'+id)]),t('away'),s.away)}</label><p class="hint">${t('awayRate')}</p>
      <h3>${t('rivalry')}</h3>${rivalry(k)}<p class="hint">${t('rivalryNote')}</p>
      <p>${ui.readonly?`<b class="bad">${t('readonly')}</b>`:t('saved')}</p>
      <div class="row"><button id="export" data-ui="export">${t('export')}</button><label class="file" id="import-label">${t('import')}<input type="file" id="import" accept="application/json,.json"></label><button id="restart" data-ui="restart">${t('restart')}</button></div>
      <details${ui.models?' open':''}><summary id="set-models" data-toggle="models">${t('model')}</summary><p class="hint">${t('modelNote')}</p><span class="seg grid">${RIVALS.map(id=>k.set(t('head.'+id),'rival',id)).join('')}</span>
      ${[['url','url'],['name','model']].map(([label,key])=>`<label>${t('model.'+label)}<input id="model-${key}" data-model="${key}" value="${esc(m[key]||'')}" autocomplete="off" spellcheck="false"></label>`).join('')}
      <label>${t('model.key')}<input id="model-key" type="password" data-model="key" value="" placeholder="${ui.keys[ui.rival]?'••••':''}" autocomplete="off"></label>
      <label>${t('model.limit')}<input id="model-limit" type="number" min="1" max="200" data-model="limit" value="${m.limit||10}"></label>
      <label class="row"><input id="model-steer" type="checkbox" data-model="steer"${m.steer?' checked':''}><span>${t('model.steer')}</span></label>${w.plans[ui.rival]?`<p class="hint">${t('model.last',{by:t('by.'+w.plans[ui.rival].by)})}</p>`:''}</details>`}
      <p class="hint">${t('help')}</p><button id="open-keys" data-ui="keys">${t('keys.title')}</button>`
  }
}
// Who else sails here. In a shared world the host keeps the save, so there is nothing else to set.
function together({w,ui,t}) {
  const {keeper,present}=ui.shared
  return `<h3>${t('shared')}</h3>${w.captains.map(c=>`<p class="entry"><b>${esc(c.name)}</b><small>${t(present.includes(c.id)?'shared.here':'shared.away')}${keeper===c.id?` · ${t('shared.keeper')}`:''}</small></p>`).join('')}<p class="hint">${t('shared.note')}</p>`
}
// Soldiers hired in port, or moved between the squadron and walls the captain holds.
function levy(k) {
  const {w,t,here}=k,p=portOf(w,here),men=C.troops(w),free=Math.max(0,C.musterOf(p)-(p.levied||0)),own=p.flag==='you'
  const n=Math.min(20,free),off=Math.min(20,men)
  return `<h3>${t('levy.title')}</h3><p class="hint">${t('levy.line',{n:men,free})}</p><div class="row">${[...new Set([n,Math.min(60,free)])].filter(Boolean).map(n=>k.act(t('levy.hire',{n,cost:n*C.LEVY}),{type:'levy',n})).join('')}${off?k.act(t('levy.off',{n:off}),{type:'levy',n:-off},{key:'levy-off'}):''}${own&&off?k.act(t('levy.ashore',{n:off}),{type:'garrison',n:off},{key:'levy-ashore'}):''}${own&&p.guard.men>=20?k.act(t('levy.aboard',{n:20}),{type:'garrison',n:-20},{key:'levy-aboard'}):''}</div>`
}
const realm=(t,flag)=>t('realm.'+flag)
function war(k) {
  const {w,t,here}=k,c=w.commission,offers=C.offers(w),held=w.ports.filter(p=>p.held)
  const sore=[...new Set(w.ports.map(p=>p.flag))].filter(f=>f!=='you').map(f=>[f,C.amendsOf(w,f)]).filter(o=>o[1])
  return `<h3>${t('war.title')}</h3>${w.wars.length?w.wars.map(x=>`<p class="entry">${t('war.line',{a:realm(t,x.a),b:realm(t,x.b)})}${w.cordons.filter(c=>[x.a,x.b].includes(c.by)).map(c=>`<small>${t('war.cordon',{flag:realm(t,c.by),port:t('port.'+c.port)})}</small>`).join('')}</p>`).join(''):`<p class="hint">${t('war.none')}</p>`}
    ${c?`<p>${t('war.held',{flag:realm(t,c.issuer),foe:realm(t,c.against)})}</p>${k.act(t('war.resign'),{type:'resign'})}`:offers.map(f=>k.act(t('war.enlist',{foe:realm(t,f)}),{type:'enlist',against:f},{cls:'tell'})).join('')+(offers.length?`<p class="hint">${t('war.enlistNote')}</p>`:'')}
    ${here&&sore.length?`${sore.map(([f,n])=>k.act(t('war.amends',{flag:realm(t,f),n}),{type:'amends',flag:f},{cls:'tell'})).join('')}<p class="hint">${t('war.amendsNote')}</p>`:''}
    ${held.length?`<h3>${t('war.ports')}</h3>${held.map(p=>`<p class="entry"><b>${t('war.port',{port:t('port.'+p.id),men:Math.floor(p.guard.men)})}</b><small>${t(p.held.known?'war.known':'war.claim',{foe:realm(t,p.held.foe)})}</small></p>${p.held.known?'':k.act(t('war.settle',{n:C.recognition(p)}),{type:'recognize',port:p.id})}`).join('')}`:''}`
}
// The board that stands in for the helm while a port is closed.
function siege(k) {
  const {w,t,flag:s}=k,g=w.siege,p=portOf(w,g.port),name=t('port.'+p.id),will=C.resolve(w)
  const n={ransom:C.ransomOf(p)}
  return `<div class="siege"><h3>${t('siege.of',{port:name})}</h3><div class="bars">${k.bar(t('siege.walls'),g.walls,C.wallsOf(p))}${k.bar(t('siege.men'),p.guard.men,p.guard.full)}${k.bar(t('siege.food'),p.supply*100,100)}${k.bar(t('siege.will'),will*100,100,0)}</div>
    <p class="hint">${t('siege.force',{n:C.troops(w),powder:C.squadPowder(w,s)})}</p>
    <div class="moves">${k.act(t(g.fire?'siege.cease':'siege.fire'),{type:'bombard',on:!g.fire},{key:'bombard'})}${k.act(t('siege.quay'),{type:'land',place:'quay'})}${k.act(t('siege.beach'),{type:'land',place:'beach'})}
    ${Object.entries(C.ASKS).map(([ask,at])=>k.act(`${t('summon.'+ask,{n:n[ask]})}<small>${t('summon.at',{n:Math.round(at*100)})}</small>`,{type:'summon',ask},{key:'summon-'+ask})).join('')}</div>
    <div class="row"><p class="hint">${t('siege.tip')}</p>${k.act(t('siege.raise'),{type:'raise'})}</div></div>`
}
// Orders for the fight ashore. Companies and ground are chosen in the harbor itself.
export function assault(k) {
  const {w,ui,t}=k,b=w.assault
  if(!b) return ''
  const own=b.units.filter(u=>u.side===b.mine),count=side=>Math.round(b.units.filter(u=>u.side===side&&active(u)).reduce((n,u)=>n+u.men,0)),full=side=>b.units.filter(u=>u.side===side).reduce((n,u)=>n+u.full,0)
  const live=own.filter(active).map(u=>u.id),chosen=(ui.squad??[]).filter(id=>live.includes(id)),units=chosen.length?chosen:live
  const order=(label,cmd,id,on=false)=>`<button id="${id}" data-cmd='${JSON.stringify(cmd)}'${press(on)}>${label}</button>`
  const plate=(side,name)=>`<div class="plate force ${side===b.mine?'own':'foe'}"><b>${name}</b>${k.bar('',count(side),full(side))}</div>`
  return `<div class="plates">${plate(b.mine,t('field.ours'))}${plate(1-b.mine,t('field.theirs'))}</div>${b.over?'':`<div class="orders field"><p class="hint">${t(b.mine?'field.guard':'field.hint')}</p>
    <div class="squad">${own.map((u,i)=>`<button id="unit-${u.id}" data-unit="${u.id}" aria-label="${t('field.company',{n:i+1,men:Math.round(u.men)})}"${press(chosen.includes(u.id))}${off(!active(u))}><b>${Math.round(u.men)}</b><i><b style="width:${Math.round(u.heart*100)}%"></b></i></button>`).join('')}</div>
    <div class="row"><button id="field-all" data-ui="squad"${press(chosen.length===live.length)}>${t('field.all')}</button>${order(t(b.mine?'field.guardseat':'field.seat'),{type:'march',units,to:b.seat},'field-seat')}${order(t('field.halt'),{type:'march',units,to:null},'field-halt')}${order(t('field.officer'),{type:'officer'},'field-officer',!b.units.some(u=>u.hand))}${b.mine?'':`<button id="field-recall" data-cmd='{"type":"recall"}' data-ask="${t('field.recall')}?">${t('field.recall')}</button>`}</div></div>`}`
}
// The three callings: how many, how they fare, whether their hands are wanted and what would bring more.
const EMBLEM={poor:'home',middle:'homes1',rich:'homes2'}
function people(k,p) {
  const {t,ui}=k,mood=classes(p),count=folk(p),now=pulse(p),lacks=who=>wants(p,who).filter(g=>p.stock[g]<target(p,g)*.35).slice(0,3).map(g=>t('good.'+g)).join(', ')
  const short=Object.keys(mood).flatMap(who=>wants(p,who)).sort((a,b)=>p.stock[a]/target(p,a)-p.stock[b]/target(p,b)).slice(0,3).map(g=>t('good.'+g)).join(', ')
  const jobs=who=>{ if(who==='rich') return ''; const free=hands(p,who)-posts(p,who); return ` · <span class="${free<0?'bad':''}">${free<0?t('folk.short',{n:-free}):t('folk.free',{n:free})}</span>` }
  return `<p class="pulse ${now}">${t('pulse.'+now,{what:short})}</p><h3>${t('folk.title')}</h3><div class="folk">${Object.keys(mood).map(who=>{ const state=plight(p,who),none=lacks(who); return `<div>${pic(EMBLEM[who])}<span><b>${t('class.'+who)} ${count[who].toLocaleString(ui.lang)}</b>${jobs(who)}<small class="${['homes','fall'].includes(state)?'bad':''}">${t('plight.'+state)}${none?` · ${t('class.lacks',{what:none})}`:''}</small></span>${k.bar(t('folk.supply'),mood[who]*100,100)}</div>` }).join('')}</div>
    ${p.week?`<p class="hint">${t('folk.week',{n:signed(p.week.came)||0,rose:p.week.rose})}</p>`:''}`
}
function civic(k,p) {
  const {w,t}=k,id=p.id
  return `<h3>${t('council')}</h3>${w.offices[id]?'':letter(k,'seat')}${w.offices[id]?`<span class="seg even">${['low','even','high'].map(v=>`<button id="policy-${v}" data-cmd='${JSON.stringify({type:'policy',port:id,policy:v})}'${press(w.offices[id]===v)}>${t('policy.'+v)}</button>`).join('')}</span><p class="hint">${t('seatYield',{n:'+'+officeIncome(w,id)})}</p>`:id===k.here?`<p class="hint">${t('councilNote',{n:seatStanding(w)})}</p>${k.act(t('takeSeat'),{type:'office'},{cls:'tell'})}`:`<p class="hint">${t('councilNote',{n:seatStanding(w)})}</p>`}${id===k.here?`<p class="hint">${t('feastNote',{goods:Object.entries(feastOf(id)).map(([g,n])=>`${t('good.'+g)} ${n}`).join(', ')})}</p>${k.act(t('feast',{n:feastCost(p)}),{type:'feast'},{cls:'tell'})}`:''}`
}
// Everything that may be built here. A workshop tells its hands and what it would earn before any ground is chosen.
function kinds(k,p) {
  const {t}=k,open=type=>!BUILDINGS[type].single||!p.works.some(o=>o.type===type)
  const row=type=>{
    const def=BUILDINGS[type],plan=def.recipe?prospect(p,type):null,uses=plan?Object.keys(recipeOf(p.id,type)[2]):[]
    const note=plan?`${uses.length?uses.map(g=>t('good.'+g)).join(' + ')+' → ':''}${t('good.'+plan.good)}</small><small><i class="${plan.crew<.9?'bad':''}">${t('hire.'+callingOf(type),{n:def.hands})}</i> · ${t('about.week',{n:signed(plan.net)})}`:t('workNote.'+type)
    return `<button id="set-work-${type}" data-set="work" data-value="${type}">${pic(sign(type))}<span><b>${t('work.'+type)}</b><small>${note}</small></span><b>${def.price}</b></button>`
  }
  const groups=[['make',PORTS[p.id].yards.filter(type=>BUILDINGS[type].recipe)],['live',['homes','steps','well','market']],['town',['warehouse','berth',...PORTS[p.id].yards.filter(type=>type==='ropeyard'),'beacon','battery']]]
  return letter(k,'work')+groups.map(([name,list])=>[name,list.filter(open)]).filter(g=>g[1].length).map(([name,list])=>`<h3>${t('kinds.'+name)}</h3><div class="kinds">${list.map(row).join('')}</div>`).join('')
}
// Where a work finds what it uses.
function sources(k,p,b) {
  const {t}=k,uses=Object.keys(recipeOf(p.id,b.type)[2])
  if(!uses.length) return ''
  return `<h3>${t('from.title')}</h3>${uses.map(g=>`<p class="hint">${pic(g)} ${t('from.line',{good:t('good.'+g),store:p.store[g],market:p.stock[g]})}${p.works.some(o=>o.done&&BUILDINGS[o.type].recipe?.[0]===g)?` · ${t('from.own')}`:''}</p>`).join('')}`
}
// The next step for a row of homes.
function better(k,p,b) {
  const {t}=k,next=(b.rank??0)+1
  if(!b.done||next>=HOMES.length) return ''
  const {price}=HOMES[next],why=raising(p,b)
  return `<p class="hint">${t('row.after',{n:Math.round(rentAt(p,next,b.lot)/Math.max(.01,letting(p,HOMES[next].suits)))})}</p>${k.act(t('row.raise',{work:t('work.homes'+next),n:owed(k.w,'work',buildCost(k.w,p.id,price)),more:matsCost(p,HOMES[next])}),{type:'improve',port:p.id,lot:b.lot},{cls:'main',key:'improve'})}`
}
const ground=(t,p,i)=>typeof i==='string'?t('lot.'+i):`${t(rowOf(i)?'terrace':'shoreRow',{n:rowOf(i)})} · ${t(p.houses.includes(i)?'townHouse':rowOf(i)>reach(p)?'noLane':'lotFree')}`
// A narrow screen also gets the plots as a plan under the harbor, wide enough for a finger. Both show the same choice.
function plots(k,p,work,lot) {
  const {t}=k,berth=BUILDINGS[work].berth
  const plot=(i,inside,cls,ok,name)=>`<button id="set-plot-${i}" class="${cls}" data-set="plot" data-value="${i}" aria-label="${esc(name)}"${press(lot===i)}${off(!ok)}>${inside}</button>`
  const one=i=>{
    if(RESERVED.has(i)) return `<i class="paved" aria-hidden="true"></i>`
    const b=p.works.find(o=>o.lot===i),way=p.steps.includes(i),m=berth||b||way?null:merit(p,work,i)
    return plot(i,b?pic(sign(b.type)):way?pic('steps'):'',b?'mine':way?'way':(p.houses.includes(i)?'house ':'')+(m===null?'shut':'m'+Math.min(4,Math.floor(m*5))),m!==null,ground(t,p,i))
  }
  const pier=l=>plot(l,pic('fleet'),'pier '+(p.works.some(b=>b.lot===l)?'mine':'m4'),berth&&!worksAt(p).some(b=>b.lot===l),t('lot.'+l))
  return `<div class="plots${berth?' piers':''}">${[...Array(ROWS).keys()].reverse().map(r=>[...Array(COLS).keys()].map(c=>one(cell(r,c-6))).join('')).join('')}<div class="water">${berth?pier('west')+pier('east'):''}</div></div>`
}
// While a building is in hand the panel is a bar under the harbor, and the harbor is the plan.
function bar(k,p,work,lot) {
  const {ui,t}=k,def=BUILDINGS[work],over=lot??(ui.hover===null?undefined:ui.hover),fits=over!==undefined&&(def.berth||!site(p,work,over).why)
  const needs=Object.entries(def.mats).filter(m=>m[1]).map(([g,n])=>`${t('good.'+g)} ${n}`).join(' · ')
  const about=fits?`<b>${ground(t,p,over)}</b>${def.berth?'':forecast(t,p,work,over)}`:`<b class="tip">${over===undefined?t(def.berth?'pierPick':'groundPick'):t('e.'+site(p,work,over).why)}</b>${def.berth?'':`<span class="key">${t('key.poor')}<i></i>${t('key.best')}<u></u>${t('key.shut')}</span>`}<small>${t('workNote.'+work)}</small>`
  const price=fits&&!def.berth?site(p,work,over).price:def.price,label=t('buildThen',{n:owed(k.w,'work',buildCost(k.w,p.id,price)),more:matsCost(p,def)})
  return `<div class="hand">${pic(sign(work))}<div><h3>${t('work.'+work)}</h3><small>${p.id===k.here?'':`<b>${t('port.'+p.id)}</b> · `}${t('days',{n:def.days})}${def.wage?` · ${t('wage')} ${def.recipe?wageOf(p,work):def.wage}`:''}<br>${t('needs')} ${needs}</small></div></div>
    ${ui.small?plots(k,p,work,lot):''}<div class="about" aria-live="polite">${about}</div>
    <div class="go">${lot===undefined?`<button class="main" disabled>${label}</button>`:k.act(label,{type:'build',port:p.id,work,lot},{cls:'main',key:`build-${p.id}-${work}`})}${k.set(t('otherWork'),'work',work,{on:false})}</div>`
}
// What a building would do here, each reason on its own line. Good lines first.
function forecast(t,p,work,i) {
  const s=site(p,work,i)
  if(s.why) return ''
  const lines=[[s.plot||s.home?0:1,s.plot?t('f.land',{n:s.plot}):t('f.free')]]
  if(s.home) lines.push([-1,t('f.home',{n:s.home})])
  if(s.guild) lines.push([-1,t('f.guild',{n:s.guild})])
  if(s.share!==null) {
    const plan=prospect(p,work,i)
    lines.push([plan.net>0?1:-1,t('f.earn',{n:signed(plan.net)})],[s.share>=1?1:s.share<.8?-1:0,t('f.yield',{n:plan.made,share:Math.round(s.share*100),far:s.haul})])
    if(plan.crew<.95) lines.push([-1,t('f.hands',{n:Math.round(plan.crew*100)})])
    if(plan.fed<.95) lines.push([-1,t('f.fed',{n:Math.round(plan.fed*100),good:t('good.'+plan.lack)})])
  }
  else if(work==='warehouse') lines.push([s.haul<5?1:0,t('f.haul',{far:s.haul})])
  if(s.gift) lines.push([1,t('f.'+s.gift)])
  if(work==='homes') lines.push([1,t('f.rooms',{n:s.rooms})],[1,t('f.rent',{n:rentAt(p,0,i)})],[s.water?1:-1,t(s.water?'f.well':'f.dry')],[s.market?1:-1,t(s.market?'f.shops':'f.shopless')],...s.foul?[[-1,t('f.foul')]]:[])
  if(work==='well'||work==='market') lines.push([s.helps?1:-1,t('f.helps',{n:s.helps})])
  if(work==='steps') lines.push([s.opens?1:0,t(s.opens?'f.opens':'f.short')])
  if(s.harms) lines.push([-1,t('f.harms',{n:s.harms})])
  return `<ul class="facts">${lines.sort((a,b)=>b[0]-a[0]).map(([v,text])=>`<li class="${v>0?'gain':v<0?'loss':''}">${text}</li>`).join('')}</ul>`
}
// The factor's book: one standing rule for each good.
// A wait in words: hours first, then days.
const wait=(t,h)=>h<48?t('hours',{n:Math.max(1,Math.ceil(h))}):t('days',{n:Math.ceil(h/24)})
function carriers(k,p,b) {
  const {w,t}=k,due=coming(w,p,b)
  if(due.length) return due.map(c=>`<p class="hint">${pic(c.good)} ${c.until>w.hour?t('supply.due',{n:c.qty,good:t('good.'+c.good),port:t('port.'+c.from),time:wait(t,c.until-w.hour)}):t('supply.wait')}</p>`).join('')
  if(!Object.keys(missing(p,b)).length) return ''
  const {loads,cost,hours}=carriage(w,p,b)
  return `<h3>${t('supply.title')}</h3>${loads.length?`<p class="load">${loads.map(l=>`<span>${pic(l.good)}${t('supply.line',{n:l.qty,good:t('good.'+l.good),port:t('port.'+l.from)})}</span>`).join('')}</p><p class="hint">${t('supply.time',{time:wait(t,hours)})}</p>`:''}${k.act(t('supply.order',{n:cost}),{type:'supply',port:p.id,lot:b.lot},{cls:'tell',key:'supply'})}`
}
function shares(k,p,b) {
  if(!BUILDINGS[b.type].recipe) return ''
  const {t}=k
  return `<h3>${t('share.title')}</h3>${b.share?`<p>${t('share.held')}</p>${k.act(t('share.back',{n:buyBack(b)}),{type:'share',port:p.id,lot:b.lot,on:false},{cls:'tell',key:'share'})}`:`<p class="hint">${t('share.note')}</p>${k.act(t('share.sell',{n:(b.book?.length??0)<SHARE.books?'?':sharePrice(b)}),{type:'share',port:p.id,lot:b.lot,on:true},{cls:'tell',key:'share'})}`}`
}
function rooms(k,p) {
  const {t}=k,cap=storeCap(p),{want,held}=p.let,cmd=n=>`data-cmd='${JSON.stringify({type:'letRooms',port:p.id,n})}'`
  return `<h3>${t('let.title')}</h3><p class="hint">${t('let.note')}</p><div class="row"><span class="dial-row"><small>${t('let.offer')}</small><button id="let-less" aria-label="${t('let.offer')} −" ${cmd(want-50)}${off(want<50)}>−</button><b>${want}</b><button id="let-more" aria-label="${t('let.offer')} +" ${cmd(want+50)}${off(want+50>cap)}>+</button></span><small>${t('let.line',{held,n:Math.round(held*RENT)})}</small></div>`
}
function rules(k,p) {
  const {ui,t}=k,inputs=p.works.flatMap(b=>BUILDINGS[b.type].recipe?Object.keys(recipeOf(p.id,b.type)[2]):[])
  const traded=GOOD_IDS.filter(g=>listed(p.id,g)),shown=traded.filter(g=>p.store[g]||p.terms[g]||inputs.includes(g)||ui.ruled===g)
  const more=traded.filter(g=>!shown.includes(g))
  const cmd=(g,rule)=>`data-cmd='${JSON.stringify({type:'terms',port:p.id,good:g,...rule})}'`
  return `<h3>${t('factor')} · ${storeOf(p)} / ${storeCap(p)}</h3><p class="hint">${t('factorNote')}</p>${shown.map(g=>{
    const r=p.terms[g],step=Math.max(1,Math.round(GOODS[g].base*.05)),fresh={stock:{keep:40,price:Math.ceil(buyAt(p,g)*1.1)},sell:{keep:0,price:Math.max(1,Math.floor(sellAt(p,g)*.95))}}
    const dial=(key,by,most)=>`<span class="dial-row"><small>${t('rule.'+key+(key==='price'?'.'+r.mode:''))}</small><button id="${key}-less-${g}" aria-label="${t('rule.'+key+(key==='price'?'.'+r.mode:''))} −" ${cmd(g,{...r,[key]:Math.max(key==='price'?1:0,r[key]-by)})}>−</button><b>${r[key]}</b><button id="${key}-more-${g}" aria-label="${t('rule.'+key+(key==='price'?'.'+r.mode:''))} +" ${cmd(g,{...r,[key]:Math.min(most,r[key]+by)})}>+</button></span>`
    return `<article class="rule"><span>${pic(g)}<b>${t('good.'+g)}</b> <small>${p.store[g]}</small></span><span class="seg">${['leave','stock','sell'].map(mode=>`<button id="rule-${g}-${mode}" ${cmd(g,{mode,...(mode==='leave'?{}:r?.mode===mode?{keep:r.keep,price:r.price}:fresh[mode])})}${press((r?.mode??'leave')===mode)}>${t('rule.'+mode)}</button>`).join('')}</span>${r?`<div>${dial('keep',10,400)}${dial('price',step,9999)}<small class="hint">${t(r.mode==='stock'?'buy':'sell')} ${r.mode==='stock'?buyAt(p,g):sellAt(p,g)}</small></div>`:''}</article>`
  }).join('')}${more.length?`<label class="row"><span>${t('ruleAdd')}</span>${k.pick('ruled',[['','·'],...more.map(g=>[g,t('good.'+g)])],t('ruleAdd'),'')}</label>`:''}`
}
const sign=type=>({berth:'fleet',warehouse:'hold',market:'stall',curing:'fish',saltpans:'salt',press:'wine',weaving:'cloth',glassworks:'glass',ropeyard:'rope',homes:'home',sawmill:'timber',tarworks:'pitch',foundry:'iron',smithy:'tools',powdermill:'powder',oilmill:'oil',sugarmill:'sugar',kiln:'porcelain',silkhouse:'silk'})[type]??type
// What a house thinks of the captain, in one word and one cause.
const regard=(w,t,id)=>`${t('regard.'+mood(w,id),{name:t('company.'+id)})}${w.regard[id].why?` · ${t('because.'+w.regard[id].why,words(t,w.regard[id].data))}`:''}`
const plan=(w,t,id)=>t('plan.'+w.plans[id].kind,{port:w.plans[id].port?t('port.'+w.plans[id].port):''})
const rivalry=k=>`<span class="seg ${k.ui.small?'grid':'even'}">${LEVELS.map((_,i)=>`<button id="rivalry-${i}" data-cmd='{"type":"rivalry","level":${i}}'${press(k.w.rivalry===i)}>${k.t('rivalry.'+i)}</button>`).join('')}</span>`
// Who keeps this market supplied, and how much of it is the captain's doing.
function supplier(w,t,p) {
  const first=leader(p),pc=id=>Math.round(part(p,id)*100)
  if(first==='you') return `<p class="pulse grow">${t('supplier.mine')} (${pc('you')}%)</p>`
  return `<p class="hint">${first?t('supplier',{name:t('company.'+first),n:pc(first)}):t('supplier.none')}${pc('you')?` · ${t('supplier.you',{n:pc('you')})}`:''}</p>`
}
// What a letter still pays toward something here.
const letter=({w,t},on)=>w.letters[on]?`<p class="tip">${pic('jobs')} ${t('letter.'+on,{n:w.letters[on]})}</p>`:''
// Told on a stage: a painting behind, the lines one beat at a time, and the answers with the last. See docs/stories.md.
const staged=now=>!now.book||['atlas','day'].includes(now.book)||now.book==='mate'&&/\.3/.test(now.id)
function stage(k,{id,title,face,scene,lines,more='',answers,leave}) {
  const {ui,t}=k,beats=lines.join('¶').split('¶'),n=Math.min(ui.beat?.id===id?ui.beat.n:0,beats.length-1),last=n===beats.length-1
  return `<div class="veil stage${face?' talk':''}"><div class="picture" aria-hidden="true">${backdrop(scene)}</div><section role="dialog" aria-modal="true" aria-label="${esc(title)}" class="card${last?'':' on'}">${face?`<div class="bust">${face}</div>`:''}<h2>${title}</h2>
    <div class="body" aria-live="polite">${beats.slice(0,n+1).map((b,i)=>`<p${i<n?' class="past"':''}>${b}</p>`).join('')}${last?more:''}</div>
    <div class="stack">${last?answers:`<button id="story-next" class="main" data-ui="beat" data-value="${id}:${n+1}">${t('next.beat')}</button>${leave}`}</div></section></div>`
}
const affairs=w=>RIVALS.filter(id=>[1,2].includes(w.houses[id]?.stage))
const atlasGoal=(w,t)=>{ const n=Object.keys(w.atlas.sheets).length; return w.atlas.stage===0?t('goal.atlas0'):n===6?t('goal.atlas2'):t('goal.atlas1',{n}) }
const sceneTitle=(t,now)=>now.book==='atlas'?t('atlas.title'):now.book==='mate'?t('mate.'+now.who):now.book==='house'?t('company.'+now.who):now.book==='day'?t(now.id):t('story.title')
// A finished scene, read back from its name.
const sceneOf=id=>{ const [first,who]=id.split('.'),book={house:'house',tale:'mate',atlas:'atlas',day:'day'}[first]??''; return {id,book,who:['house','mate'].includes(book)?who:undefined} }
const EFFECT={light:'light',chart:'chart','atlas.publish':'publish','atlas.senate':'senate','atlas.burn':'burn','house.bellaver.tell':'dates','house.bellaver.haas':'dates','house.bellaver.inform':'informer','house.marojevic.feed':'ragusa','house.marojevic.rahel':'ragusa','house.esposito.move':'bari','house.esposito.licence':'bari',
  'house.almeida.truth':'pilots','house.almeida.ines':'pilots','house.karim.letter':'malacca','house.karim.nasrin':'malacca','house.lin.seal':'truce','house.lin.wei':'truce','house.lin.sell':'beaten'}
// What a settled matter changed for good, in words.
function lasting(t,choice) {
  const [book,who,way]=choice.split('.')
  if(book==='tale') return way==='3a'?t('effect.bond'):way==='3b'?t('home.'+MATES[who].role,{port:t('port.'+MATES[who].parts[2].at)}):null
  if(book==='house'&&way==='harbor') return t('effect.harbor',{name:t('head.'+who),port:t('port.'+COMPANIES[who].home)})
  if(book==='house'&&way==='letters') return t('effect.letters',{name:t('head.'+who)})
  if(book==='day') { const {fame,stores}=DAYS[who].ways[way]; return fame?t('effect.fame',{n:fame}):stores?t('effect.stores'):null }
  return EFFECT[choice]?t('effect.'+EFFECT[choice]):null
}
// What a companion's choice asks at once. House matters name their price in the choice itself.
// What a choice costs and gives, whom it needs, and who will remember it. A captain should not learn that afterwards.
function asks(w,t,choice) {
  const [book,who,way]=choice.split('.'),said=[],explains=[],port=id=>t('port.'+id)
  const deal=book==='tale'?MATES[who].parts[way[0]-1][way[1]]:book==='house'?HOUSES[who].ways[way]:book==='atlas'?SHEETS[who]?.ways[way]:book==='day'?DAYS[who].ways[way]:null
  if(book==='tale'||book==='day') { const {cost,pay,goods,gives,stores}=deal
    if(cost) said.push(t('ask.cost',{n:cost})); if(pay) said.push(t('ask.pay',{n:pay})); if(goods) said.push(t('ask.goods',{what:Object.entries(goods).map(([g,n])=>`${t('good.'+g)} ${n}`).join(', ')}))
    if(gives) said.push(t('ask.gives',{what:Object.entries(gives).map(([g,n])=>`${t('good.'+g)} ${n}`).join(', ')})); if(stores) said.push(t('ask.stores')) }
  const paid={'atlas.tell':TOLD,'atlas.sell':COPIES,'atlas.senate':senatePays(w)}[choice]; if(paid) said.push(t('ask.pay',{n:paid}))
  if(deal?.mate&&!w.mates[deal.mate]) explains.push('alone'),said.push(t('ask.mate',{name:t('mate.'+deal.mate),port:port(MATES[deal.mate].home)}))
  if(deal?.site&&!w.found[deal.site]) explains.push('unseen'),said.push(t('ask.see',{port:port(nearestPort(...SITES[deal.site],PORT_IDS))}))
  const angry=choice==='atlas.senate'?['portugal','spain'].map(f=>realm(t,f)):choice==='atlas.publish'&&w.atlas.priuli==='sell'?[port('venice')]:book==='day'&&deal.stand<0?[port(who)]:deal?.standing<0?[deal.flag?realm(t,deal.flag):port(SHEETS[who].port)]:Object.entries(deal?.stand??{}).filter(([,n])=>n<0&&book==='house').map(([id])=>port(id))
  if(angry.length) said.push(t('ask.grudge',{who:angry.join(', ')}))
  return {explains,text:said.join(' · ')}
}
const nextPartOf=id=>MATES[id].parts[2].at
const matter=(w,t,id)=>w.houses[id].stage===1?t('goal.house.'+id):answered(w,id)?t('goal.back',{name:t('head.'+id),port:t('port.'+COMPANIES[id].home)}):t('goal.wait',{name:t('head.'+id)})
const SPEAKER={pilot:'ante',witness:'ante',manifest:'ante',lantern:'ante','atlas.open':'zorzi','atlas.end':'zorzi'}
const speakerOf=now=>now.book==='house'&&now.id.endsWith('.there')?houseGuests[now.who]:now.who??SPEAKER[now.id]??(now.book==='atlas'&&portraitIds.includes(now.id.slice(6))?now.id.slice(6):null)
const lack=(t,why)=>why==='cash'?t('cash'):why==='materials'?t('needs'):['hands','glut'].includes(why)?t(why):t('good.'+why)
const span=(t,q)=>{ const d=h=>h<48?null:Math.round(h/24*10)/10; const [a,b]=[q.low,q.high]; return b>480?t('days',{n:`${Math.round(a/24)}–${Math.round(b/24)}`}):d(b)?t('days',{n:`${Math.round(a/24*10)/10}–${d(b)}`}):t('hours',{n:`${a}–${b}`}) }
// Two sums a lender will stake on this ship and this passage.
function loan(k,s,to) {
  const {w,ui,t}=k,most=bondMost(s),q=quote(w,s,to)
  if(!q||most<50) return ''
  const sums=[...new Set([Math.max(50,Math.floor(most/100)*50),most])]
  return `<details${ui.loan?' open':''}><summary id="set-loan" data-toggle="loan">${t('bond.title')}</summary><p class="hint">${t('bond.note')}</p>${sums.map(n=>k.act(t('bond.take',{n,owed:Math.ceil(n*(1+premium(q)/100)),port:t('port.'+to)}),{type:'pledge',ship:s.id,to,amount:n},{cls:'tell',key:'loan-'+n})).join('')}</details>`
}
// Timber, iron and pitch are bought as the work goes on, less what the captain keeps in store there.
const matsCost=(p,def)=>Object.entries(def.mats).reduce((n,[g,m])=>n+sum(Math.max(0,m-p.store[g]),i=>buyAt(p,g,Math.max(1,p.stock[g]-i))),0)
const refitCost=(w,s,r)=>{ const p=portOf(w,s.port); const cost=r.price+['timber','iron','pitch'].reduce((n,g)=>n+sum(r[g]||0,i=>buyAt(p,g,p.stock[g]-i)),0); return resident(w,'shipwright',p.id)?Math.ceil(cost/2):cost }
export const mover=(w,ui)=>mine(w).find(s=>s.id===ui.mover)||flagship(w)||mine(w)[0]
// Shoal passages within reach: what is known of them and what can be learned.
function waters(k) {
  const {w,t,dates,here}=k
  if(w.sounding) return `<h3>${t('waters')}</h3><p>${t('sounding',{passage:t('passage.'+w.sounding.id),n:Math.max(1,w.sounding.until-w.hour)})}</p>`
  const near=soundable(w),list=PASSAGE_IDS.filter(id=>id===near||PASSAGES[id].sold===here&&here)
  return list.length?`<h3>${t('waters')}</h3>${list.map(id=>{
    const p=PASSAGES[id],c=w.charts[id],known=c&&c.feet===w.depths[id]&&(!p.sand||c.hour>w.hour-24*30)
    return `<article class="deal"><span class="wide"><b>${t('passage.'+id)}</b></span><p class="hint wide">${c?t(c.from==='own'?'charted.own':'charted.bought',{n:c.feet,date:dates.brief(c.hour)}):t('uncharted')}${p.sand?` · ${t('sandy')}`:''}</p>
      ${id===near&&!known?k.act(t('do.sound',{n:p.fine?8:36}),{type:'sound',passage:id}):''}${p.sold===here&&here&&!c?k.act(t('do.buyChart',{n:p.price}),{type:'buyChart',passage:id}):''}</article>`
  }).join('')}`:''
}
// Soundings of one's own that a mapmaker would pay for.
function charts(k) {
  const {w,t}=k,own=Object.keys(w.charts).filter(id=>w.charts[id].from==='own'&&!w.published.includes(id))
  return own.length?`<h3>${t('waters')}</h3><p class="hint">${t('sellChartNote')}${mapmaker(k.w,k.here)?'':` ${t('e.mapmaker')}`}</p>${own.map(id=>`<article class="deal"><span>${t('passage.'+id)}</span>${k.act(t('do.sellChart',{n:PASSAGES[id].value}),{type:'sellChart',passage:id})}</article>`).join('')}`:''
}
const stopSea=(w,ui,s)=>ui.stopSea||PORTS[s.port??nearestPort(s.x,s.y,w.ports.map(p=>p.id))].sea
// A captain without orders may at first spend two thirds of the purse, so one long voyage never empties it unasked.
export const freshPlan=w=>({stops:[],reserve:Math.max(100,Math.round(purse(w,'you')/150)*50),margin:10,style:'direct'})
function orders(k,s) {
  const {w,ui,t}=k,plan=ui.plans[s.id]||s.order||freshPlan(w)
  const cmd={type:'order',ship:s.id,stops:plan.stops,reserve:plan.reserve,margin:plan.margin,style:plan.style}
  return `<h3>${t('orders')}</h3><p class="hint">${t('orderHint')} ${t('orderSupply')}</p><label class="row"><span>${t('destination')}</span>${k.pick('stopSea',SEAS.map(sea=>[sea,t('sea.'+sea)]),t('orders'),stopSea(w,ui,s))}</label><div class="stops">${w.ports.map(p=>p.id).filter(id=>plan.stops.includes(id)||PORTS[id].sea===stopSea(w,ui,s)).map(id=>{ const n=plan.stops.indexOf(id); return `<button id="stop-${s.id}-${id}" data-stop="${id}" data-ship="${s.id}"${press(n>=0)}>${n>=0?`<b>${n+1}</b> `:''}${t('port.'+id)}</button>` }).join('')}</div>
    <label class="row"><span>${t('reserve')}</span><input type="number" min="0" max="999999" step="50" id="reserve-${s.id}" data-plan="reserve" data-ship="${s.id}" value="${plan.reserve}"></label>
    <label class="row"><span>${t('margin')} %</span><input type="number" min="0" max="200" step="5" id="margin-${s.id}" data-plan="margin" data-ship="${s.id}" value="${plan.margin}"></label>
    <span class="seg">${['direct','coastal','wide'].map(id=>`<button id="way-${s.id}-${id}" data-way="${id}" data-ship="${s.id}"${press(plan.style===id)}>${t('style.'+id)}</button>`).join('')}</span>
    ${k.act(t('giveOrder'),cmd,{cls:'main',key:'order-'+s.id})}`
}
export function journal(t,e) {
  if(e.kind==='story') return `${t('story.'+e.scene).replaceAll('¶',' ')}<br><b>${t('do.'+e.choice)}</b>`
  if(e.kind==='ending') return `<b>${t('ending.'+e.ending).replaceAll('¶',' ')}</b>`
  if(e.kind==='found') return t('site.'+e.site)
  const key=['begin','bought','charter','sunk','battle','legend'].includes(e.kind)?'j.':'note.'
  return t(key+e.kind,words(t,e))
}
export const words=(t,n)=>({...n,passage:n.passage&&t('passage.'+n.passage),ship:n.ship&&esc(n.ship),port:n.port&&t('port.'+n.port),to:n.to&&t('port.'+n.to),hull:n.hull&&t('hull.'+n.hull),work:n.work&&t('work.'+n.work),
  mate:n.mate&&t('mate.'+n.mate),shore:n.shore&&t('shore.'+n.shore),who:n.who&&t('folk.'+n.who),place:n.place&&t('place.'+n.place),
  rival:n.rival&&t('company.'+n.rival),rank:n.rank&&t('rank.'+n.rank),good:n.good&&t('good.'+n.good),flag:n.flag&&t('realm.'+n.flag),foe:n.foe&&t('realm.'+n.foe),a:n.a&&t('realm.'+n.a),b:n.b&&t('realm.'+n.b),how:n.how&&t('told.'+n.how,{n:n.n}),result:n.result&&n.kind!=='fate'&&t('result.'+n.result),why:n.why&&t('why.'+n.why)})

// What came of a meeting at sea.
export const told=(t,n)=>t(`met.${n.event}.${n.result}.told`,words(t,n))
// What a meeting changed, one figure each. A delay is plain, everything else is colored by gain or loss.
const changes=(t,list=[])=>list.length?`<p class="changed">${list.map(([key,n,port])=>key==='late'?`<b>${t('changed.late',{n})}</b>`:`<b class="${n>0?'gain':'loss'}">${key.startsWith('good.')?t('changed.good',{good:t(key),n:signed(n)}):t('changed.'+key,{n:signed(n),port:port&&t('port.'+port)})}</b>`).join('')}</p>`:''
export const newsline=(t,n)=>n.kind==='fate'?told(t,n):t('note.'+n.kind,words(t,n))
const crown=(w,t)=>`<span class="renown" title="${t('renown')} ${Math.floor(w.fame)}"><em>${t('rank.'+w.rank)}</em><i><b style="width:${Math.round(progress(w)*100)}%"></b></i></span>`

export const placing=(w,ui)=>ui.panel==='works'&&Boolean(ui.work)&&!w.battle&&Boolean(planned(w,ui))
export function panel(id,k) { return placing(k.w,k.ui)?`<div class="body">${views[id](k)}</div>`:heading(id,k.t)+`<div class="body">${views[id](k)}</div>` }

export function header(k) {
  const {w,ui,t,dates,cash,here,flag}=k,away=viewed(w,ui)
  return `<div class="nameboard board"><div><b class="title">${away?t('port.'+away):here?t('port.'+here):flag?esc(flag.name):t('atSea')}</b><span>${dates.full(w.hour)} · ${String(w.hour%24).padStart(2,'0')}:00</span>${away?`<span class="renown"><em>${here?t('away.port',{port:t('port.'+here)}):t('away.sea')}</em></span>`:crown(w,t)}</div>
    <span class="pace">${['pause','play','fast','faster'].map((id,i)=>`<button id="speed-${i}" class="stud" data-speed="${i}" title="${t(id)}" aria-label="${t(id)}"${press(ui.speed===i)}>${icon(id)}</button>`).join('')}</span></div>
    <div class="purse board"><span title="${t('purse.tell',{cargo:mine(w).reduce((n,s)=>n+GOOD_IDS.reduce((m,g)=>m+s.basis[g],0),0).toLocaleString('en'),wages:wages(w,'you')})}" data-tell tabindex="0">${pic('cash')}<b id="cash">${cash.toLocaleString('en')}</b></span>${flag&&flag.owner==='you'?`<span title="${t('hold')}" data-tell tabindex="0">${pic('hold')}${loadOf(flag)}/${capacity(flag)}</span><span title="${t('hullState')}" data-tell tabindex="0" class="${flag.hp<maxHull(flag)*.5?'bad':''}">${pic('hull')}${Math.round(100*flag.hp/maxHull(flag))}%</span>`:''}
    <button id="tab-menu" class="stud" data-panel="menu" title="${t('nav.menu')}" aria-label="${t('nav.menu')}"${press(ui.panel==='menu')}>${pic('menu')}</button></div>`
}
export const NEWS={parted:'home',surveyed:'chart',grantedCrown:'log',grantedFolk:'log',founded:'star',laterName:'star',openedGood:'works',bread:'grain',claimed:'battery',carried:'hold',bondPaid:'cash',bondLost:'cash',bondLate:'cash',letter:'log',oath:'guild',sounded:'chart',sands:'chart',touched:'hull',ice:'chart',published:'chart',rounded:'star',arrived:'fleet',waypoint:'chart',aground:'hull',hungry:'grain',foundered:'hull',rescued:'fleet',passagePaid:'cash',bounty:'cash',battle:'battery',built:'works',arrears:'cash',accepted:'jobs',paid:'cash',failed:'jobs',forfeit:'jobs',found:'star',hailed:'market',deal:'jobs',joined:'guild',seated:'guild',unseated:'guild',feasted:'wine',called:'cash',refinanced:'cash',rivalShip:'fleet',rivalSold:'fleet',war:'battery',peace:'star',cordon:'battery',cordonOver:'fleet',challenged:'battery',siege:'battery',siegeOver:'battery',dry:'powder',breach:'battery',reliefSails:'fleet',returning:'fleet',reliefSeen:'fleet',defend:'battery',stormed:'star',repelled:'battery',heldOff:'star',recognized:'star',yielded:'star',settled:'star',lostPort:'battery',amended:'cash',enlisted:'star',unrest:'hull',prize:'cash',transferred:'fleet'}
// Whom the clock is waiting for, and how long yet.
function patience({ui,t,w}) {
  if(!ui.shared) return ''
  if(!ui.line) return `<p class="wait">${pic('log')}<span>${t('shared.lost')}</span></p>`
  return ui.shared.waiting.filter(x=>x.who!=='you'||x.left<61).map(x=>`<p class="wait">${pic('log')}<span>${x.who==='you'?t('shared.think',{n:x.left}):t(x.kind==='fight'?'shared.fight':'shared.wait',{name:t('company.'+x.who),n:x.left})}</span></p>`).join('')
}
export function strip(k) {
  const {w,ui,t}=k
  if(ui.shared&&(w.battle||w.assault)) return patience(k)
  if(w.battle||w.assault||ui.panel==='chart') return ''
  const notes=ui.feed.map(n=>`<p>${pic(NEWS[n.kind]??'log')}<span>${newsline(t,n)}</span></p>`).join('')
  // The first two matters in hand. The journal keeps the whole list.
  const aims=[w.cache&&['cache','',t('goal.cache')],w.story.stage<5&&['goal','',t('goal.'+w.story.stage)],
    ...affairs(w).filter(id=>w.houses[id].stage===1||answered(w,id)).map(id=>['bound',w.houses[id].stage===1?HOUSES[id].at:COMPANIES[id].home,matter(w,t,id)]),
    w.atlas.stage<2&&['quest','',atlasGoal(w,t)]].filter(Boolean).slice(0,2)
  const goal=ui.panel?'':aims.map(([act,value,text],i)=>`<button class="aim" id="goal${i||''}" data-ui="${act}" data-value="${value}">${pic('star')}<span>${text}</span></button>`).join('')
  return patience(k)+goal+notes
}
export const nav=({ui,t})=>PANELS.slice(0,-1).map(id=>`<button id="tab-${id}" data-panel="${id}"${press(ui.panel===id)}><span class="medal">${pic(id)}</span><span class="name">${t('nav.'+id)}</span></button>`).join('')
export const tools=({t})=>['zoomIn','zoomOut','home','watch','keys'].map((id,i,all,name=t(id==='keys'?'keys.title':id))=>`<button id="${id}" class="stud" data-ui="${id}" title="${name}" aria-label="${name}">${id==='keys'?'?':icon(id)}</button>`).join('')

const dial=(angle,label)=>`<svg class="dial" viewBox="0 0 24 24" aria-label="${label}"><circle cx="12" cy="12" r="10.5"/><path d="M12 3v17M8 8l4-5 4 5" transform="rotate(${Math.round(angle*180/Math.PI)} 12 12)"/></svg>`
export function helm(k) {
  const {w,ui,t,flag:s}=k
  if(s?.port&&s.cast&&!w.battle) return `<div class="air">${pic('rope')}<span>${typeof s.cast.goal==='string'?t('cast.wait',{port:t('port.'+s.cast.goal)}):t('cast.sea')}<br><b>${t('hours',{n:Math.max(1,Math.ceil(s.free-w.hour))})}</b></span></div>${k.act(t('cast.stay'),{type:'sail',ship:s.id},{key:'stay'})}`
  if(!s||s.port||w.battle||w.assault) return ''
  if(w.siege) return siege(k)
  const air=wind(w,s.x,s.y),kind=t('wind.'+airName(w,s.x,s.y))
  const drive=s.helm||{heading:s.heading,sail:air.knots>24?1:2}
  const near=nearestPort(s.x,s.y,w.ports.map(p=>p.id)),close=distance([s.x,s.y],MOUTH[near])<DOCKING(near)
  const other=ui.target&&shipOf(w,ui.target),range=other?distance([s.x,s.y],[other.x,other.y]):0
  const off=C.offing(w),town=off&&portOf(w,off),raid=town&&C.conquerable(town)&&C.squadGuns(w,s)>=12
  const info=`<div class="air">${dial(air.from+Math.PI,kind)}<span>${kind}<br><b>${t('knots',{n:Math.round(air.knots)})}</b></span></div>
    <div class="air">${dial(drive.heading,t('heading',{n:Math.round(drive.heading*180/Math.PI)}))}<span>${s.voyage?.to?'→ '+t('port.'+s.voyage.to):t('heading',{n:Math.round(drive.heading*180/Math.PI)})}<br><b>${t('making',{n:Math.round(headway(w,s))})}</b> · ${t('stores')} ${t('days',{n:Math.floor(s.stores/24)})}</span></div>`
  if(s.owner!=='you') return info
  const steer=(id,turn)=>`<button id="turn-${id}" data-cmd='${JSON.stringify({type:'helm',heading:drive.heading+turn,sail:drive.sail||1})}' title="${t(id)}" aria-label="${t(id)}">${icon(id)}</button>`
  const spot=other&&seen(w,other)?`<div class="spot"><b>${other.owner==='raider'?t('raider.'+other.base):esc(other.name)}</b> <small>${other.owner==='raider'?'':(other.owner==='crown'?t('flag.'+other.colors):t('company.'+other.owner))+' · '}${t('hull.'+other.hull)} · ${t('miles',{n:Math.round(range)})}</small>
      ${RIVALS.includes(other.owner)?k.act(t('hail'),{type:'hail',ship:other.id}):''}${!['you','guild','client'].includes(other.owner)?k.act(t('attack'),{type:'attack',ship:other.id},{ask:other.owner==='raider'?'':t('attackSure')}):''}</div>`:''
  const mark=ui.at?`<div class="spot"><b>${t('waypoint')}</b>${k.act(t('steer'),{type:'sail',at:ui.at,style:ui.style},{key:'mark'})}</div>`:''
  return `${spot}${mark}${F.byShore(k)}${info}<div class="wheel">${steer('port',-Math.PI/12)}<span class="seg">${[0,1,2].map(n=>`<button id="canvas-${n}" data-cmd='${JSON.stringify({type:'helm',heading:drive.heading,sail:n})}'${press(s.helm?s.helm.sail===n:drive.sail===n&&s.voyage)}>${t('canvas'+n)}</button>`).join('')}</span>${steer('starboard',Math.PI/12)}</div>
    ${close?k.act(`${t('dock')} · ${t('port.'+near)}`,{type:'dock'},{cls:'gold'}):''}${raid?k.act(t('siege.begin',{port:t('port.'+off)}),{type:'invest'},{ask:t(C.lawful(w,town.flag)?'siege.sure':'siege.pirate',{flag:realm(t,town.flag)})}):''}`
}
export function battle(k) {
  const {w,ui,t}=k,b=w.battle
  if(!b) return ''
  const me=b.ships.find(s=>s.id===b.mine),plate=s=>`<div class="plate ${s.side?'foe':'own'} ${s.state!=='active'&&s.state!=='held'?'out':''}"><b>${s.side&&shipOf(w,s.id)?.owner==='raider'?t('raider.'+shipOf(w,s.id).base):esc(s.name)}</b>${s.state!=='active'&&s.state!=='held'?`<small>${t(s.state==='away'?'result.parted':'result.'+s.state)}</small>`:''}${k.bar(t('hullState'),s.hp,maxHull(s))}${k.bar(t('rigState'),s.rig,100)}${k.bar(t('crew'),s.crew,s.crew0,.45)}${s.hands0>s.crew0?k.bar(t('levy.title'),s.troops,s.hands0-s.crew0,.45):''}</div>`
  const full=11
  const gun=side=>`<span class="gun ${me[side]?'':'ready'}"><small>${t(side)}</small><i><b style="width:${Math.round(100*(1-Math.min(1,me[side]/full)))}%"></b></i></span>`
  const order=(label,data,on,id)=>`<button id="${id}" data-order='${JSON.stringify(data)}'${press(on)}>${label}</button>`
  return `<div class="plates">${b.ships.map(plate).join('')}</div>${me.state==='active'&&!b.over?`<div class="orders"><p class="hint">${t('battleHint')}</p><div class="row">${gun('port')}${gun('starboard')}</div>
    <div class="row"><span class="seg">${[0,1,2].map(n=>order(t('canvas'+n),{sail:n},me.sail===n,'b-sail'+n)).join('')}</span></div>
    <div class="row"><span class="seg">${['hull','rig','crew'].map(id=>order(t('aim.'+id),{aim:id},me.aim===id,'b-aim-'+id)).join('')}</span>${order(t('hold.fire'),{fire:!me.fire},me.fire,'b-fire')}${order(t('grapple'),{board:!me.board},me.board,'b-board')}</div>${me.hp<maxHull(me)*LEAK||me.pump?`<div class="row">${order(t('pump'),{pump:!me.pump},me.pump,'b-pump')}<small class="hint">${t('pumpNote')}</small></div>`:''}
    ${b.ships.some(s=>!s.side&&s.id!==me.id&&s.state==='active'&&shipOf(w,s.id)?.owner==='you')?`<div class="row signals">${['fight','seize','evade'].map(goal=>`<button id="signal-${goal}" data-cmd='${JSON.stringify({type:'signal',goal})}'${press(b.ships.some(s=>!s.side&&s.id!==me.id&&s.goal===goal&&shipOf(w,s.id)?.owner==='you'))}>${t('signal.'+goal)}</button>`).join('')}</div>`:''}
    <div class="row"><button id="mate" data-ui="mate"${press(ui.mate)}>${t('mate')}</button><button id="strike" data-cmd='{"type":"strike"}' data-ask="${t('strike')}?">${t('strike')}</button></div></div>`:''}`
}
export function card(k) {
  const {w,ui,t}=k
  const wrap=(title,body,buttons,cls='',face='')=>`<div class="veil${face?' talk':''}"><section role="dialog" aria-modal="true" aria-label="${esc(title)}" class="card ${cls}">${face?`<div class="bust">${face}</div>`:''}<h2>${title}</h2><div class="body">${body}</div><div class="stack">${buttons}</div></section></div>`
  const shut=(label=t('close'))=>`<button id="card-close" data-ui="shut">${label}</button>`
  if(ui.sheet) return ui.sheet(k,wrap,shut)
  if(ui.ask) return wrap(esc(ui.ask.text),'',`<button id="yes" class="main" data-ui="yes">${esc(ui.ask.yes)}</button>${shut()}`)
  if(ui.intro||ui.resumed) return `<section id="opening" role="dialog" aria-modal="true" aria-label="${t('title')}"><h1>${t('title')}</h1><div class="flourish"></div><p>${ui.resumed?`${k.here?t('port.'+k.here):t('atSea')} · ${k.dates.full(w.hour)}`:t('j.begin')}</p>
    <div class="menu">${ui.resumed?`<button id="resume" class="main" data-ui="resume">${t('continue')}</button><button id="anew" data-ui="restart">${t('restart')}</button>`:`<button id="begin" class="main" data-ui="begin">${t('begin')}</button>`}</div>
    <span class="langs">${Object.entries(languages).map(([id,name])=>k.set(name,'lang',id)).join('')}</span>${ui.resumed?'':`<div class="rivalry"><span title="${t('rivalryNote')}">${t('rivalry')}</span>${rivalry(k)}</div>`}</section>`
  if(ui.back) return wrap(t('back'),`<p>${t('backText',{done:t('days',{n:Math.round(ui.back.done/2.4)/10})})}</p>${ui.back.left?`<p>${t('backStop',{left:t('days',{n:Math.round(ui.back.left/2.4)/10})})}</p>`:''}${ui.recovered?`<p class="bad">${t('recovered')}</p>`:''}<p>${t('backCash')} <b class="${ui.back.cash<0?'loss':'gain'}">${signed(ui.back.cash)}</b></p>${ui.back.notes.filter(n=>n.kind!=='met').slice(-7).map(n=>`<p class="entry">${newsline(t,n)}</p>`).join('')}`,shut(t('continue')))
  if(w.battle?.over&&ui.outcome) {
    const me=w.battle.ships.find(s=>s.id===w.battle.mine),r=me.state==='struck'||me.state==='sunk'?me.state:w.battle.over
    return wrap(t('result.'+r),`<div class="bars">${k.bar(t('hullState'),me.hp,maxHull(me))}${k.bar(t('rigState'),me.rig,100)}${k.bar(t('crew'),me.crew,me.crew0)}</div>`,`<button id="settle" class="main" data-cmd='{"type":"settle"}'>${t('continue')}</button>`)
  }
  if(w.assault?.over&&ui.outcome) {
    const b=w.assault,won=(b.over==='taken')===(b.mine===0)
    return wrap(t(b.mine?won?'field.kept':'field.fallen':won?'field.won':'field.lost'),`<p>${t('field.count',{lost:Math.round(b.lost[b.mine]),killed:Math.round(b.lost[1-b.mine])})}</p>`,`<button id="landed" class="main" data-cmd='{"type":"landed"}'>${t('continue')}</button>`)
  }
  if(w.pending?.kind==='cordon') {
    const {port,by,foes}=w.pending,dark=w.hour%24<6||w.hour%24>19,me=flagship(w)
    return wrap(t('cordon.title'),`<p>${t('cordon.text',{flag:realm(t,by),n:foes.length,port:t('port.'+port)})}</p><p class="hint">${t('guns')} ${C.squadGuns(w,me)} · ${t('hullState')} ${Math.round(me.hp)}/${maxHull(me)}</p>`,['turn','run','fight'].map(choice=>k.act(t(choice==='run'&&dark?'cordon.runNight':'cordon.'+choice),{type:'cordon',choice})).join(''),'',vignette('squadron'))
  }
  if(w.pending?.kind==='relief') {
    const {port,foes}=w.pending,list=foes.map(id=>shipOf(w,id)),me=flagship(w)
    return wrap(t('relief.title'),`<p>${t(w.siege?'relief.text':'relief.guard',{flag:realm(t,list[0].colors),n:list.length,men:list.reduce((n,s)=>n+(s.troops||0),0),port:t('port.'+port)})}</p><p class="hint">${t('guns')} ${C.squadGuns(w,me)} · ${t('hullState')} ${Math.round(me.hp)}/${maxHull(me)}</p>`,
      `${k.act(t('raid.fight'),{type:'relief',choice:'fight'})}${k.act(t('raid.officer'),{type:'relief',choice:'officer'})}${k.act(t('relief.withdraw'),{type:'relief',choice:'withdraw'})}`,'',vignette('squadron'))
  }
  if(w.pending?.kind==='spoils') {
    const p=portOf(w,w.pending.port),n={ransom:C.ransomOf(p),cede:C.rewardOf(p)}
    return wrap(t('spoils.title',{port:t('port.'+p.id)}),`<p>${t('spoils.text')}</p>`,C.choices(w,p).map(choice=>k.act(t('spoils.'+choice,{n:n[choice]??0,flag:w.commission?realm(t,w.commission.issuer):''}),{type:'spoils',choice})).join(''),'',vignette('keys'))
  }
  if(w.pending?.kind==='raid') {
    const foes=w.pending.foes.map(id=>shipOf(w,id)),me=flagship(w)
    return wrap(t('raidTitle'),`<p>${t('raidText',{who:t('raider.'+foes[0].base),n:foes.length,crew:foes.reduce((n,s)=>n+Math.round(s.crew),0),mine:Math.round(me.crew)})}</p><p class="hint">${t('guns')} ${gunsOf(me)} · ${t('hullState')} ${Math.round(me.hp)}/${maxHull(me)}${me.troops?` · ${t('levy.title')} ${me.troops}`:''}</p>`,
      `${['fight','flee','officer'].map(c=>`<button id="raid-${c}" data-cmd='${JSON.stringify({type:'encounter',choice:c})}'>${t('raid.'+c)}</button>`).join('')}${k.act(t('raid.pay',{n:tribute(w)}),{type:'encounter',choice:'pay'})}`,'',vignette('raid'))
  }
  if(w.pending?.kind==='chance') {
    const {id,choices}=w.pending,named=words(t,w.pending)
    return wrap(t('met.'+id),`<p>${t(`met.${id}.text`,named)}</p>`,choices.map(c=>`<div class="choice">${k.act(t(`met.${id}.${c}`,named),{type:'chance',choice:c},{key:'chance-'+c,cls:'tell',terms:{text:t(`met.${id}.${c}.why`,named),explains:[]}})}</div>`).join(''),'',vignette(id))
  }
  if(ui.fate) return wrap(t('met.'+ui.fate.event),`<p>${told(t,ui.fate)}</p>${changes(t,ui.fate.changed)}`,shut(t('continue')),'',vignette(ui.fate.event))
  if(ui.echo) {
    const {scene:id,choice,ending,moved}=ui.echo,who=speakerOf(sceneOf(id)),effect=lasting(t,choice)
    const change=`${effect?`<p class="effect">${pic('star')}<span>${effect}</span></p>`:''}${moved.length?`<p class="hint">${t('stand.moved',{who:moved.slice(0,3).map(([port,n])=>`${t('port.'+port)} <b class="${n<0?'loss':'gain'}">${signed(n)}</b>`).join(' · ')})}${moved.length>3?' '+t('stand.more',{n:moved.length-3}):''}</p>`:''}`
    if(staged(sceneOf(id))) return stage(k,{id:'after.'+choice,title:sceneTitle(t,sceneOf(id)),face:who?portrait(who):'',scene:ending??id,lines:[t(ending?'ending.'+ending:'after.'+choice)],more:change,answers:shut(t('continue')),leave:''})
    return wrap(sceneTitle(t,sceneOf(id)),`<p>${t('after.'+choice)}</p>${change}`,shut(t('continue')),'',who?portrait(who):'')
  }
  if(ui.visit) {
    const id=ui.visit,at=nextPartOf(id)
    return wrap(t('mate.'+id),`<p>${t(`after.tale.${id}.3b`)}</p><p class="effect">${pic('star')}<span>${t('home.'+MATES[id].role,{port:t('port.'+at)})}</span></p>`,shut(t('continue')),'',portrait(id))
  }
  if(w.rises.length) {
    const rank=w.rises[0],{on,worth}=LETTERS[rank]
    const way=(id,choice,cls,name,note)=>`<div class="choice"><button id="rise-${id}" class="${cls}" data-cmd='${JSON.stringify({type:'rise',choice})}'>${name}</button><small>${note}</small></div>`
    return wrap(t('rank.'+rank),`<div class="laurel">${pic('star')}</div><p><b>${t('rank.up')}</b></p><p>${t('rise.letter.'+rank)}</p>`,way('letter','letter','main',t('letter.'+on,{n:worth}),t('rise.lasts'))+way('coin','coin','',t('rise.coin',{n:RANKS[rank].gift}),t('rise.now')),'honor')
  }
  if(ui.find) return wrap(t('discovery'),`${plate(ui.find)}<p>${t('site.'+ui.find)}</p><p class="hint">${t('sellFind',{n:accountValue(w,ui.find)})} · ${t('e.mapmaker')}</p>`,shut(t('continue')),'find')
  const here=scenes(w),now=here.find(s=>s.id===ui.story)??here[0]
  if(now&&(ui.story||now.id==='wreck')) {
    const later=now.id==='wreck'?`<button id="later" data-cmd='{"type":"later"}'>${t('do.later')}</button>`:shut(t('do.later')),who=speakerOf(now),face=who?portrait(who):'',lines=[now.id,...now.recall??[]].map(id=>t('story.'+id))
    const answers=now.choices.map(c=>`<div class="choice">${k.act(t('do.'+c),{type:'story',choice:c},{cls:'main',terms:asks(k.w,t,c)})}</div>`).join('')+`<div class="choice last">${later}${now.id==='wreck'?'':`<small class="asks">${t('later.note')}</small>`}</div>`
    if(staged(now)) return stage(k,{id:now.id,title:sceneTitle(t,now),face,scene:now.id,lines,answers,leave:later})
    return wrap(sceneTitle(t,now),lines.map(l=>`<p>${l}</p>`).join(''),answers,now.choices.length>2?'many':'',face)
  }
  if(ui.shore) return F.shoreCard(k,wrap,shut)
  if(ui.parley) {
    const {rival,kind,good,price,reply,busy}=ui.parley,name=t('head.'+rival),pact=w.pacts.find(p=>p.rival===rival)
    const said=reply?`<p><b>${reply.said?`“${esc(reply.said)}”`:t('reply.'+reply.answer,{n:reply.price})}</b>${reply.said&&reply.answer==='counter'?` ${reply.price}`:''}</p>${reply.why?`<p class="hint">${t('modelFell',{why:esc(reply.why)})}</p>`:''}`:`<p>${t(({friend:'warm.',feud:'cold.'}[mood(w,rival)]??'greet.')+rival)}</p>`
    return wrap(name,`<p class="hint">${regard(w,t,rival)}</p>${said}${!reply&&w.plans[rival]&&mood(w,rival)!=='feud'?`<p>${plan(w,t,rival)}${w.plans[rival].said?` “${esc(w.plans[rival].said)}”`:''}</p>`:''}<h3>${t('ask.for')}</h3><div class="stack">
      <button id="ask-intel" data-parley="kind" data-value="intel"${press(kind==='intel')}>${t('ask.intel')}</button>
      ${pact?`<p>${t('pactOn',{name:t('company.'+rival),good:t('good.'+pact.good),date:k.dates.brief(pact.until)})}</p>`:`<button id="ask-pact" data-parley="kind" data-value="pact"${press(kind==='pact')}>${t('ask.pact',{good:t('good.'+good)})}</button>`}</div>
      ${kind==='pact'?`<label class="row"><span>${t('nav.market')}</span><select id="parley-good" data-parley="good">${GOOD_IDS.filter(g=>listed(COMPANIES[rival].home,g)).map(g=>`<option value="${g}"${g===good?' selected':''}>${t('good.'+g)}</option>`).join('')}</select></label>`:''}
      <label class="row"><span>${t('offer')}</span><input id="parley-price" type="number" min="1" data-parley="price" value="${price}"></label>`,`<button class="main" id="propose" data-ui="propose"${off(busy||price>k.cash||mood(w,rival)==='feud')}>${busy?'…':t('propose')}</button>${shut()}`,'',portrait(rival))
  }
  return ''
}
export {goalPort,scenes}
