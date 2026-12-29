// The shore a captain would settle, and the town that comes of it. Markup only, like panels.mjs.
import {owed} from '../sim/region/letters.mjs'
import {PORTS} from '../sim/region/data.mjs'
import {MOUTH} from '../sim/region/nav.mjs'
import {isFounded} from '../sim/region/founded.mjs'
import {survey,closed,openPrice,LANDING} from '../sim/region/sites.mjs'
import {granted,settlersOf,aboardOf,shoreBy,breadDays,PASSAGE,asking} from '../sim/region/found.mjs'
import {portOf} from '../sim/region/core.mjs'
import {musterOf} from '../sim/region/coastal.mjs'
import {draw} from '../sim/region/market.mjs'
import {pic} from './pictures.mjs'

const list=(t,goods)=>Object.entries(goods).map(([g,n])=>`${t('good.'+g)} ${n}`).join(', ')
const name=(t,r)=>t('newname.'+(Number(r.id.replace(/\D/g,''))*7)%12)
const degrees=r=>{ const lon=((r.lon+540)%360)-180; return `${Math.abs(Math.round(r.lat*10)/10)}° ${r.lat<0?'S':'N'} · ${Math.abs(Math.round(lon*10)/10)}° ${lon<0?'W':'E'}` }
// Beside a shore at sea: the offer to look at it, the wait, or the way back to its report.
export function byShore({w,ui,t,act,flag}) {
  if(ui.panel) return ''
  const near=!flag.port&&flag.owner==='you'?shoreBy(w):null
  if(w.prospect) return `<div class="spot"><b>${t('found.survey')}</b><small>${t('found.at',{n:t('hours',{n:Math.max(1,w.prospect.until-w.hour)})})}</small></div>`
  if(!near||closed(w,near)==='crowded') return ''
  return w.surveys?.[near]?`<button id="open-shore" data-ui="shore" data-value="${near}">${t('found.open')}</button>`:act(t('found.survey'),{type:'prospect'})
}
export function shoreCard(k,wrap,shut) {
  const {w,ui,t,act,bar,dates}=k,{id}=ui.shore,r=survey(id),{shore}=r,ask=asking(w,id),free=granted(w,id),why=closed(w,id)
  const holder=shore.crown?t('found.holder',{flag:t('realm.'+shore.crown)}):shore.people?t('found.folk',{who:t('folk.'+shore.id)}):t('found.empty')
  const facts=[r.river&&t('found.river',{river:t('river.'+r.river)}),r.ice>0&&t('found.ice',{n:r.ice}),r.near>0&&t('found.near',{n:r.near}),t('found.most',{n:r.most.toLocaleString(ui.lang)})].filter(Boolean)
  const report=`<p class="hint">${degrees(r)} · ${holder}${shore.claim?`<br>${t('found.claim',{flag:t('realm.'+shore.claim)})}`:''}</p>
    <div class="bars">${['shelter','water','soil','wood','health'].map(key=>bar(t('found.'+key),r[key],3,.3).replace(/<small>[^<]*<\/small><\/span>$/,'</span>')).join('')}</div>
    <p class="yields"><span>${t('found.goods')}</span>${r.goods.map(g=>`<span>${pic(g)}${t('good.'+g)}</span>`).join('')}</p><p>${facts.join(' ')}</p>`
  let step='',go=''
  if(why) step=`<p class="bad">${t('e.'+why)}</p>`
  else if(!free) {
    step=`<p>${ask.by==='crown'?t('found.askCrown',{flag:t('realm.'+ask.flag),n:ask.cash.toLocaleString(ui.lang),s:ask.standing}):t('found.askFolk',{who:t('folk.'+shore.id),goods:list(t,ask.goods)})}</p>`
    go=act(ask.by==='crown'?t('found.buy',{n:owed(w,'leave',ask.cash)}):t('found.pay'),{type:'leave',site:id},{cls:'main',key:'leave'})
  } else {
    const have={settlers:settlersOf(w),timber:aboardOf(w,'timber'),iron:aboardOf(w,'iron'),grain:aboardOf(w,'grain')},title=ui.shore.name??name(t,r),good=ui.shore.good??r.goods[0]
    step=`${w.grants?.[id]?`<p>${t('found.leave',{date:dates.full(w.grants[id].until)})}</p>`:''}<ul class="sheets landing">${Object.entries(LANDING).map(([g,n])=>`<li class="${have[g]>=n?'got':''}"><b>${g==='settlers'?t('found.settlers'):t('good.'+g)}</b><small>${have[g]} / ${n}</small></li>`).join('')}</ul>${have.settlers<LANDING.settlers?`<p class="hint">${t('found.how')}</p>`:''}
      <label class="row"><span>${t('found.name')}</span><input id="town-name" type="text" maxlength="24" autocomplete="off" spellcheck="false" data-shore="name" value="${title.replace(/[<>&"]/g,'')}"></label>
      <label class="row"><span>${t('found.first')}</span><select id="town-good" data-shore="good">${r.goods.map(g=>`<option value="${g}"${g===good?' selected':''}>${t('good.'+g)}</option>`).join('')}</select></label>`
    go=act(t('found.do'),{type:'settleTown',site:id,name:title,good},{cls:'main',key:'settle-town'})
  }
  const there=shoreBy(w)===id
  return wrap(t('shore.'+shore.id),report+step,go+(there?'':`<button id="to-shore" data-ui="toShore">${t('found.steer')}</button>`)+shut(),'shore')
}
// Every surveyed shore, under the chart.
export const surveyed=({w,t})=>{
  const ids=Object.keys(w.surveys??{}).filter(id=>!w.ports.some(p=>p.id===id))
  return ids.length?`<h3>${t('found.known')}</h3><div class="stack">${ids.map(id=>`<button id="shore-${id}" data-ui="shore" data-value="${id}">${t('shore.'+survey(id).shore.id)}<small>${degrees(survey(id))}</small></button>`).join('')}</div>`:''
}
// In port: people who would come along, once there is a shore to take them to.
export function boarding({w,t,act,here}) {
  const aboard=settlersOf(w)
  if(!aboard&&!Object.keys(w.surveys??{}).length) return ''
  const p=portOf(w,here),free=Math.max(0,musterOf(p)-(p.levied||0)),most=Math.min(free,Math.max(0,LANDING.settlers-aboard)||20)
  return `<h3>${t('found.board')}</h3><p class="hint">${t('found.boardLine',{n:aboard,free})}</p><div class="row">${[...new Set([Math.min(20,free),most])].filter(Boolean).map(n=>act(t('found.take',{n,cost:owed(w,'leave',n*PASSAGE)}),{type:'settlers',n})).join('')}${aboard?act(t('found.put',{n:Math.min(20,aboard)}),{type:'settlers',n:-Math.min(20,aboard)},{key:'settlers-off'}):''}</div>`
}
export const seat=(w,id)=>isFounded(id)&&portOf(w,id).founder==='you'
export function settlement({w,t,ui,act,dates},p) {
  const young=PORTS[p.id].young,left=PORTS[p.id].makes.map(m=>m[0]).filter(g=>!p.opened.includes(g)),bread=Math.floor(breadDays(w,p)),press=yes=>` aria-pressed="${yes}"`
  return `<h3>${t('town.title')}</h3><p${bread<20?' class="bad"':''}>${t('town.bread',{n:bread})}</p><p>${t('town.room',{n:(Math.round(Math.min(young.draw*1.3,draw(p))/10)*10).toLocaleString(ui.lang),most:young.draw.toLocaleString(ui.lang)})}</p>
    ${p.claim?`<p class="bad">${t('town.claim',{flag:t('realm.'+p.claim.by)})}</p>`:''}
    <p><span>${t('town.fund')}</span></p><span class="seg even">${[0,40,80,160].map(n=>`<button id="fund-${n}" data-cmd='${JSON.stringify({type:'fund',port:p.id,n})}'${press((p.fund||0)===n)}>${n}</button>`).join('')}</span><p class="hint">${t('town.fundNote',{n:p.came||0})}</p>
    ${p.opening?`<p>${t('town.opening',{good:t('good.'+p.opening.good),date:dates.brief(p.opening.until)})}</p>`:left.length?`<div class="stack">${left.map(g=>act(t('town.open',{good:t('good.'+g),n:openPrice(g)}),{type:'open',port:p.id,good:g})).join('')}</div><p class="hint">${t('town.openNote')}</p>`:''}`
}
export const marksOf=w=>Object.keys(w.surveys??{}).filter(id=>!w.ports.some(p=>p.id===id)).map(id=>[id,MOUTH[id]])
