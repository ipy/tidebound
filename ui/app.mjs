// The primary owner's client: time, input, views, saving. Rules live in sim/region.
import {start,step,advance,engage,storm,scene,dealFloor} from '../sim/region/world.mjs'
import {idle} from '../sim/region/idle.mjs'
import {mood} from '../sim/region/houses.mjs'
import {awaiting} from '../sim/region/story.mjs'
import {PORTS,PORT_IDS,BUILDINGS,HOMES,COMPANIES,MATES,worksAt,WRECK} from '../sim/region/data.mjs'
import {pulse} from '../sim/region/market.mjs'
import {CELLS,rowOf,colOf,site,merit} from '../sim/region/ground.mjs'
import {wind,bearing,MOUTH,TAU,inAdriatic,nearestPort,jump} from '../sim/region/nav.mjs'
import {guestOf,flagship,whereabouts,portOf,shipOf,mine,quote} from '../sim/region/core.mjs'
import {offing} from '../sim/region/coastal.mjs'
import {fetchSpeaker,languages,named} from './languages.mjs'
import {isFounded} from '../sim/region/founded.mjs'
import {isDay} from '../sim/region/days.mjs'
import {marksOf} from './settle.mjs'
import * as P from './panels.mjs'
import {morph} from './morph.mjs'
import {createStage} from './stage.mjs'
import {createHarbor} from './harbor.mjs'
import {TOWERS,bustle,precinct,drawable,reachAbroad,nameOf} from './town.mjs'
import {loadPaint,loadTowers} from './paint.mjs'
import {loadSkins,loadFarSkins} from './skin.mjs'
import {parchment} from './parchment.mjs'
import {createAudio} from './audio.mjs'
import {createVault,seal,unseal,hoursAway} from './save.mjs'
import {reply,advise} from './parley.mjs'
import {join} from './remote.mjs'
import {plansFor} from '../sim/region/plans.mjs'

const $=id=>document.getElementById(id)
const game=$('game')
const RATES=[0,1,4,16],BATTLE_RATES=[0,2,5,12]
const guess=()=>{
  for(const l of navigator.languages||[]) {
    if(/^zh-(Hant|TW|HK|MO)/i.test(l)) return 'zh-Hant'
    const found=Object.keys(languages).find(id=>l.toLowerCase().startsWith(id.slice(0,2)))
    if(found) return found
  }
  return 'en'
}
const ui={lang:guess(),panel:'',speed:0,resume:1,lot:5,to:'ancona',at:null,style:'direct',ship:null,mover:null,trader:null,site:null,desk:'town',plot:null,work:null,hover:null,ruled:'',plans:{},
  feed:[],heard:0,intro:true,resumed:false,ask:null,back:null,recovered:false,story:false,outcome:false,mate:true,parley:null,shore:null,target:null,readonly:false,squad:[],
  refit:false,loan:false,models:false,find:null,fate:null,echo:null,visit:null,beat:null,stopSea:'',rival:'bellaver',keys:{},settings:{volume:.7,music:.7,effects:.8,away:'guarded',models:{}}}
let world=start(crypto.getRandomValues(new Uint32Array(1))[0]>>>1)
let t=null,dates=P.dater(ui.lang),previous=new Map(),beat=0,stale=true,dirty=false
const audio=createAudio(ui.settings)
for(const rival of Object.keys(COMPANIES)) { const key=sessionStorage.getItem('model-key-'+rival); if(key) ui.keys[rival]=key }

// ---- saving ----
let vault=null,rotated=0,saving=Promise.resolve()
const settings=()=>({...ui.settings,lang:ui.lang,speed:ui.speed||ui.resume,held:ui.speed===0,to:ui.to})
function save() {
  if(remote) { dirty=false; localStorage.setItem('tidebound-shared',JSON.stringify(ui.settings)); localStorage.setItem('tidebound-lang',ui.lang); return saving }
  if(!vault?.writable||ui.intro) return saving
  dirty=false
  const rotate=Date.now()-rotated>300_000
  if(rotate) rotated=Date.now()
  const record=seal(world,Date.now(),settings())
  saving=saving.then(()=>vault.store(record,rotate)).catch(e=>toast(t('saveFail',{why:e.message}),true))
  return saving
}
// ---- a shared world ----
// The host keeps the world. This page shows what its captain may know, and plays that captain's fights itself.
const secret=/[#&]seat=([\w-]+)/.exec(location.hash)?.[1]??null,ORDERS=['orders','signal','strike','march','officer','recall']
let remote=null,fight=null,paceOfFight=1
function received(next,clock) {
  if(next!==received.last) {
    received.last=next
    if(next.hour!==world.hour) { previous=new Map(world.ships.map(s=>[s.id,[s.x,s.y,s.heading]])); beat=0 }
    const b=next.battle??next.assault,own=world.battle??world.assault
    if(!b) { if(fight&&!fight.sent) toast(t('shared.taken')); fight=null }
    else if(fight?.id===b.seed) next[next.battle?'battle':'assault']=own
    else { fight={id:b.seed,log:[],ticks:0,mate:null,sent:false}; paceOfFight=1; beat=0 }
    world=next
    if(!ui.shared) { ui.heard=world.serial; Object.assign(ui,{intro:false,resumed:false}) }
  }
  ui.shared=clock; ui.line=true
  hasten(); news(); arrived(); hasten(); stale=true
}
// The host sets the pace, except in this captain's own fight.
function hasten() { if(ui.shared) { ui.speed=world.battle||world.assault?paceOfFight:ui.shared.speed; ui.resume=ui.speed||1 } }
function ask(cmd,before) {
  const {type,...payload}=cmd,settles=['settle','landed'].includes(type)
  if(settles) fight.sent=true
  const sent=settles?remote.send('fought',{log:fight.log,ticks:fight.ticks}):remote.send(type,payload)
  sent.then(answer=>{
    if(!answer.accepted) { if(settles&&fight) fight.sent=false; toast(P.refusal(t,answer.reason),true) }
    else done(cmd,before)
    hasten(); render()
  })
}
let session=0,asked={},advice=[]
function adopt(record) {
  world=record.world
  session++; asked={}; advice=[]
  const {lang,speed,held:paused,to,...rest}=record.settings
  Object.assign(ui.settings,rest)
  if(languages[lang]) language(lang)
  if(world.ports.some(p=>p.id===to)) ui.to=to
  ui.resume=speed||1
  ui.speed=paused?0:ui.resume
  Object.assign(ui,{intro:false,resumed:false,panel:'',ship:null,mover:null,trader:null,at:null,target:null,plans:{},parley:null,shore:null,find:null,fate:null,echo:null,visit:null,story:false,outcome:false,mate:true,squad:[],feed:[],heard:world.serial})
  previous=new Map()
  audio.levels(ui.settings)
}
// A long absence is worked out beside the page. A short one, or a page that has no worker, does it here.
const passed=(hours,mode)=>hours<48?idle(world,hours,mode):new Promise(ready=>{
  const own=()=>ready(idle(world,hours,mode))
  try {
    const worker=new Worker(new URL('./away.js',import.meta.url),{type:'module'})
    worker.onmessage=e=>{ worker.terminate(); ready(e.data) }
    worker.onerror=e=>{ e.preventDefault(); worker.terminate(); own() }
    worker.postMessage({world,hours,mode})
  } catch { own() }
})
async function catchUp(from) {
  const hours=ui.speed===0?0:hoursAway(from,Date.now())
  if(hours<1||ui.settings.away==='paused') return
  // Nothing else may touch the world meanwhile.
  ui.away=true
  const report=await passed(hours,ui.settings.away)
  ui.away=false; clock=performance.now()
  world=report.world; dirty=stale=true
  ui.heard=world.serial
  if(hours>=6) ui.back=report
}
// The scenes follow the first harbor. A lost connection is tried again until they arrive.
const tales=(lang,whole)=>whole().then(()=>{ if(ui.lang===lang&&shown) render() },()=>setTimeout(()=>ui.lang===lang&&tales(lang,whole),4000))
async function language(lang) {
  const before=ui.lang
  ui.lang=lang
  try {
    const {speak:next,whole}=await fetchSpeaker(lang)
    if(ui.lang!==lang) return
    t=named(next,()=>world); dates=P.dater(lang)
    tales(lang,whole)
  } catch(e) {
    if(!t) throw e
    ui.lang=before
    return toast(t('saveFail',{why:e.message}),true)
  }
  if(shown) render()
  document.documentElement.lang=lang; document.title=t('title')
  if(!/^(zh|ja)/.test(lang)) for(const face of ['16px Garamond','600 16px Garamond','700 16px Cinzel']) document.fonts.load(face).catch(()=>{})
}

// ---- views ----
let stage=null,harbor=null,sea=null,art=null,shown='',lit=-1
// The open sea is fetched once the first harbor is up, or at once when the ship is already out there.
let fetching=null,retry=0
const openSea=()=>fetching??=Promise.all([import('./sea.mjs'),loadFarSkins()]).then(([m])=>{ sea=m.createSea(stage,art) }).catch(e=>{ fetching=null; retry=performance.now()+4000; toast(t('saveFail',{why:e.message}),true) })
let wide=false
// The chart carries every coastline of the world, so it follows the first harbor as well.
let chart=null,charting=null
const openChart=()=>charting??=import('./chart.mjs').then(m=>{ chart=m.createChart($('chart'),{skin:parchment(),onPort(id) { ui.to=id; ui.at=null; render() },onSea(at) { ui.at=at; ui.to=null; render() },onShip(id) { const s=shipOf(world,id); if(s?.owner==='you') { ui.mover=id; render() } },onShore(id) { uiActions.shore(id); render() }}); if(ui.panel==='chart') map(true) }).catch(e=>{ charting=null; toast(t('saveFail',{why:e.message}),true) })
function picked(id,at,seen,e) {
  slip(id,seen,e?.pointerType==='touch'&&!id?e:null,true)
  if(ui.intro||ui.resumed||$('card').childElementCount) return
  if(game.classList.contains('quiet')) return
  if(world.battle) {
    if(at&&!world.battle.over) { const me=world.battle.ships.find(s=>s.id===world.battle.mine); command({type:'orders',course:bearing([me.x,me.z],at)}); ui.mate=false; mark=at }
    return
  }
  if(world.assault) return led(id)
  if(shown==='sea') {
    if(id&&id!==world.you.ship) { ui.target=id; ui.at=null }
    else if(!id&&at&&flagship(world)?.owner==='you') { ui.at=step(world,{type:'sail',at,style:ui.style}).error?null:at; ui.target=null }
    return render()
  }
  if(!id) return
  const plot=/^cell\d+$/.test(id)?id.slice(4):['west','east'].includes(id)?id:null
  if(plot!==null) {
    if(ui.panel!=='works') { ui.site=onView===whereabouts(world)?null:onView; ui.panel='works'; ui.work=ui.plot=null }
    choose(plot)
  } else if(P.placing(world,ui)||P.planned(world,ui)!==whereabouts(world)&&ui.panel==='works') return
  else if(id==='market') ui.panel='market'
  else if(id==='log') ui.panel='jobs'
  else if(id==='corner') ui.visit=guestOf(world,onView)
  else if(shipOf(world,id)?.owner==='you') { ui.panel='fleet'; ui.ship=id }
  else if(PORTS[world.you.port??flagship(world)?.port]&&COMPANIES[shipOf(world,id)?.owner]?.home===whereabouts(world)) ui.parley=talk(shipOf(world,id).owner)
  render()
}
// Ashore a tap chooses a company, and a tap on the ground sends the chosen ones, or all of them, there.
function led(id) {
  const b=world.assault
  if(!id||b.over) return
  const live=b.units.filter(u=>u.side===b.mine&&u.state==='active').map(u=>u.id),chosen=ui.squad.filter(u=>live.includes(u))
  if(id.startsWith('unit')) {
    const u=b.units.find(u=>'unit'+u.id===id)
    if(u.side===b.mine) ui.squad=chosen.includes(u.id)?chosen.filter(o=>o!==u.id):[...chosen,u.id]
    else command({type:'march',units:chosen.length?chosen:live,to:u.at})
  } else command({type:'march',units:chosen.length?chosen:live,to:Number(id.slice(4))})
  render()
}
// Why the building in hand cannot stand on a plot, or null.
function barred(plot) {
  if(BUILDINGS[ui.work].berth) return /^\d/.test(plot)||worksAt(portOf(world,P.planned(world,ui))).some(b=>b.lot===plot)?'lot':null
  return /^\d/.test(plot)?site(portOf(world,P.planned(world,ui)),ui.work,Number(plot)).why:'lot'
}
// A second tap on the same ground lets it go.
function choose(plot) {
  const why=ui.work&&barred(plot)
  if(why) return toast(t('e.'+why),true)
  ui.plot=ui.plot===plot?null:plot
}
// A slip beside the pointer names what stands there, and says what a click does.
let slipping=0
function slip(id,seen,e,touched=false) {
  const said=shown==='harbor'&&e&&!ui.intro&&!ui.resumed&&!world.assault&&!P.placing(world,ui)&&!$('card').childElementCount?told(id,seen):null
  say(said,e,touched)
}
function say(said,e,touched) {
  const box=$('slip')
  clearTimeout(slipping)
  box.classList.toggle('on',Boolean(said))
  if(!said) return
  const [name,use]=said
  box.innerHTML=`<b></b>${use?'<small></small>':''}`
  box.firstChild.textContent=name
  if(use) box.lastChild.textContent=t('use.'+use)
  const wide=box.offsetWidth,high=box.offsetHeight,above=touched?e.clientY>150:e.clientY>innerHeight-high-40
  box.style.left=Math.max(8,Math.min(innerWidth-wide-8,touched?e.clientX-wide/2:e.clientX+18))+'px'
  box.style.top=Math.max(8,above?e.clientY-high-18:e.clientY+16)+'px'
  if(touched) slipping=setTimeout(()=>box.classList.remove('on'),2600)
}
// The port the harbor view shows now.
let onView=''
let beaten=null
function told(id,seen) {
  const at=onView,p=portOf(world,at)
  if(/^cell/.test(id??'')) {
    const i=Number(id.slice(4)),work=worksAt(p).find(b=>b.lot===i)
    if(work) return [work.done?t('work.'+work.type):t('sight.rising',{name:t('work.'+work.type)})]
    return p.steps.includes(i)?[t('work.steps')]:p.houses.includes(i)?[t('sight.home')]:[t('sight.open'),'build']
  }
  const s=id&&world.ships.find(s=>s.id===id)
  if(s) return [`${s.name} · ${t('company.'+s.owner)}`]
  if(id==='corner') { const who=guestOf(world,at); return [`${t('mate.'+who)} · ${t('corner.'+MATES[who].role)}`,'visit'] }
  const key=seen&&nameOf(at,seen,p.houses)
  if(key) return [t('sight.'+key),id==='log'?'jobs':id==='market'&&seen!=='crane'?'market':null]
  return id==='market'?[t('nav.market'),'market']:null
}
function hovered(id,seen,e) {
  if(e?.pointerType!=='touch') slip(id,seen,e)
  const next=P.placing(world,ui)&&!BUILDINGS[ui.work].berth&&/^cell/.test(id??'')?Number(id.slice(4)):null
  if(next===ui.hover) return
  ui.hover=next
  render(); scenery()
}
// Arrow keys walk the building over ground that can take it, starting from the best.
function walk(key) {
  const berth=BUILDINGS[ui.work].berth,list=berth?null:shades(portOf(world,P.planned(world,ui)))
  if(berth) { const free=['west','east'].filter(l=>!barred(l)); if(free.length) ui.plot=free.find(l=>l!==ui.plot)??free[0]; return }
  const free=list.flatMap((v,i)=>v===null?[]:[i])
  if(!free.length) return
  if(ui.plot===null) ui.plot=String(free.reduce((a,b)=>list[b]>list[a]?b:a))
  else {
    const from=Number(ui.plot),r=rowOf(from),c=colOf(from),[dx,dy]={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[key]
    const ahead=free.filter(i=>dx?rowOf(i)===r&&(colOf(i)-c)*dx>0:(rowOf(i)-r)*dy>0),far=i=>dx?Math.abs(colOf(i)-c):Math.abs(rowOf(i)-r)*20+Math.abs(colOf(i)-c)
    if(ahead.length) ui.plot=String(ahead.reduce((a,b)=>far(b)<far(a)?b:a))
  }
  harbor?.keep(Number(ui.plot))
}
let mark=null
const blend=(a,b,k)=>a+(b-a)*k
const turned=(a,b,k)=>a+(((b-a+3*Math.PI)%TAU+TAU)%TAU-Math.PI)*k
// Positions between the last hour and the current one, so motion is steady at any pace.
function drawn(s,k) {
  const p=previous.get(s.id)
  if(!p||Math.hypot(p[0]-s.x,p[1]-s.y)>30) return [s.x,s.y,s.heading]
  return [blend(p[0],s.x,k),blend(p[1],s.y,k),turned(p[2],s.heading,k)]
}
const heel=(s,air,h,sail)=>-Math.sin(air.from-h)*Math.min(.16,air.knots*.005)*sail/2
// Merit of every cell for the building in hand. Worked out again only when the port or the building changes.
let shaded={key:'',list:null}
function shades(p) {
  const key=JSON.stringify([p.id,ui.work,p.houses,p.steps,worksAt(p).map(b=>[b.type,b.lot,b.done])])
  if(key!==shaded.key) shaded={key,list:Array.from({length:CELLS},(_,i)=>merit(p,ui.work,i))}
  return shaded.list
}
const colors=s=>s?.owner==='crown'?s.colors:s?.owner??'raider'
let towers,requestedTowers=false
function scenery() {
  if(!stage) return
  const flag=flagship(world),b=world.battle,ashore=world.assault
  // A distant port is shown in its own harbor while you build there or trade there through another ship.
  const visit=ashore?ashore.port:P.viewed(world,ui)
  const next=b||(!visit&&flag&&!flag.port)?'sea':'harbor'
  if(next==='sea'&&!sea) { if(performance.now()>retry) openSea(); return }
  // The wide world is drawn at its own scale, so passing the strait changes the view.
  const open=next==='sea'&&!b&&!inAdriatic(flag.x,flag.y)
  if(next!==shown||(b?1:0)!==scenery.battle||open!==wide) {
    wide=open
    const first=!shown
    shown=next; scenery.battle=b?1:0
    if(!first) { const shade=$('shade'); shade.classList.remove('pass'); void shade.offsetWidth; shade.classList.add('pass') }
    if(next==='harbor') { stage.show(harbor); harbor.enter() }
    else stage.show(sea)
    mark=null; lit=-1
  }
  const k=ui.speed&&!world.pending?Math.min(1,beat):1,hour=world.hour-(1-k)
  if(b) {
    const mine=b.ships.find(s=>s.id===b.mine)
    const foe=b.ships.filter(s=>s.side&&s.state!=='away').sort((p,q)=>Math.hypot(p.x-mine.x,p.z-mine.z)-Math.hypot(q.x-mine.x,q.z-mine.z))[0]??mine
    const gap=Math.min(110,Math.hypot(foe.x-mine.x,foe.z-mine.z)),fit={gap,x:(mine.x+foe.x)/2,z:(mine.z+foe.z)/2,span:Math.max(17,Math.min(60,11+gap*.46))}
    sea.update({battle:true,fit,items:b.ships.filter(s=>s.state!=='away').map(s=>({id:s.id,hull:s.hull,owner:colors(shipOf(world,s.id)),x:s.x,z:s.z,heading:s.heading,sail:s.state==='active'?s.sail:0,heel:heel(s,b.wind,s.heading,s.sail),sink:s.state==='sunk'})),
      select:b.mine,target:ui.mate?null:mark,path:!ui.mate&&mark?[[mine.x,mine.z],mark]:null,air:b.wind,at:world.hour})
  } else if(next==='sea') {
    const pos=drawn(flag,k),air=wind(world,flag.x,flag.y)
    sea.follow(flag.id); sea.settled(world.ports.filter(p=>isFounded(p.id)).map(p=>p.id))
    const items=world.ships.filter(s=>!s.port&&P.seen(world,s)).map(s=>{
      const [x,z,h]=drawn(s,k),local=wind(world,s.x,s.y),sail=s.helm?s.helm.sail:s.voyage?local.knots>24?1:2:s.owner==='guild'?2:0
      return {id:s.id,hull:s.hull,owner:colors(s),x,z,heading:h,sail,heel:heel(s,local,h,sail)}
    })
    const v=flag.voyage,ahead=ui.at?[[pos[0],pos[1]],ui.at]:v?[[pos[0],pos[1]],...onSheet(v.points.slice(v.i))]:null
    sea.update({items,ocean:open,select:ui.target,target:ui.at||(v&&v.points[v.points.length-1]),path:ahead,air,at:hour})
  } else {
    const at=visit??whereabouts(world)
    if(!drawable(at)) return void Promise.all([reachAbroad(),loadFarSkins()]).then(scenery,()=>{ stale=true })
    onView=at
    const p=portOf(world,at),laying=P.placing(world,ui),berth=laying&&Boolean(BUILDINGS[ui.work].berth)
    const lot=!ashore&&ui.panel==='works'&&/^\d+$/.test(ui.plot??'')?Number(ui.plot):null
    // A chosen plot shows the town as it would be, with any house there gone.
    const trial=lot!==null&&laying&&!berth&&!site(p,ui.work,lot).why?[{type:ui.work,lot,done:true,share:1}]:[]
    if(TOWERS.has(at)&&!requestedTowers) {
      requestedTowers=true
      loadTowers(precinct).then(kit=>{ towers=kit; scenery() }).catch(error=>console.error('Regional buildings',error))
    }
    harbor.update({port:at,towers:TOWERS.has(at)?towers:null,houses:trial.length?p.houses.filter(i=>i!==lot):p.houses,steps:p.steps,bustle:bustle(p.trade),berths:p.berths,stock:p.stock,now:world.hour,works:[...worksAt(p).map(b=>({type:b.type,rank:b.rank??0,lot:b.lot,done:b.done,share:1-b.left/(b.type==='homes'?HOMES[b.rank??0]:BUILDINGS[b.type]).days})),...trial],
      ships:world.ships.filter(s=>s.port===at).map(s=>({id:s.id,hull:s.hull,owner:colors(s),flag:s.id===world.you.ship})),
      fight:ashore,flag:p?.flag,squad:ui.squad,placing:laying,berth,tint:laying&&!berth?shades(p):null,chosen:lot,hover:laying&&ui.hover!==null&&!barred(String(ui.hover))?ui.hover:null,carried:laying&&!berth?ui.work:null,
      guest:(who=>who&&{id:who,role:MATES[who].role,home:MATES[who].home})(guestOf(world,at)),
      folk:{pop:p.pop,pulse:pulse(p),came:p.week?.came??0},
      select:ui.panel==='works'&&ui.plot!==null?(lot!==null?'cell'+lot:ui.plot):ui.panel==='market'?'market':ui.panel==='jobs'?'log':''})
    harbor.work(ui.speed>0)
    const q=Math.floor(hour*4)
    if(q!==lit) { lit=q; harbor.light(hour) }
  }
}

// ---- interface ----
const last={}
function put(id,html) {
  if(last[id]===html) return
  last[id]=html
  morph($(id),html)
}
function render() {
  stale=false
  ui.small=innerWidth<900&&innerHeight>innerWidth
  const k=P.kit(world,ui,t,dates)
  const open=ui.panel&&!world.battle&&!world.assault?ui.panel:''
  put('top',P.header(k)); put('strip',P.strip(k)); put('nav',world.battle||world.assault?'':P.nav(k)); put('tools',P.tools(k))
  put('helm',open&&innerWidth<900||open==='works'?'':P.helm(k)); put('battle',P.battle(k)||P.assault(k))
  $('panel').hidden=!open; $('panel').className=open+(P.placing(world,ui)?' placing':'')
  game.classList.toggle('laying',P.placing(world,ui))
  const switched=last.open!==open
  last.open=open
  put('panel',open?P.panel(open,k):'')
  if(switched) { const body=$('panel').querySelector('.body'); if(body) body.scrollTop=0 }
  below()
  game.classList.toggle('charting',open==='chart'); game.classList.toggle('open',Boolean(open)); game.classList.toggle('fight',Boolean(world.battle||world.assault)); game.classList.toggle('besieging',Boolean(world.siege)&&!open); game.classList.toggle('titled',ui.intro||ui.resumed)
  $('chartroom').hidden=open!=='chart'
  if(open==='chart'&&switched) document.fonts.load('16px Fell').catch(()=>{})
  if(open==='chart') map(switched)
  const had=$('card').childElementCount
  put('card',P.card(k))
  // Nothing of the scene shows behind the chart or a painting, so it is not drawn there.
  stage?.cover(open==='chart'||Boolean($('card').querySelector('.stage')))
  // The newest line of a story is always in view, and Enter goes on from it.
  const next=$('card').querySelector('.stage .body'); if(next&&ui.beat!==beaten) { beaten=ui.beat; next.scrollTop=next.scrollHeight; $('card').querySelector('button.main')?.focus({preventScroll:true}) }
  if(!had&&$('card').childElementCount) ($('card').querySelector('button.main')??$('card').querySelector('button'))?.focus({preventScroll:true})
}
// The lane as far as the edge of the sheet, where it goes on at the other side.
const onSheet=points=>{ const cut=points.findIndex((p,i)=>i&&jump(p,points[i-1])); return cut<0?points:points.slice(0,cut) }
function map(fresh) {
  if(!chart) { openChart(); return }
  const s=mine(world).length||flagship(world)?P.mover(world,ui):null,goal=ui.at||(ui.to!==s?.port?ui.to:null),paths={}
  if(s&&goal&&s.owner==='you') for(const style of ['direct','coastal','wide']) { const q=quote(world,s,goal,style); if(q) paths[style]=q.points }
  else if(s?.voyage) paths[ui.style]=[[s.x,s.y],...s.voyage.points.slice(s.voyage.i)]
  const marks=awaiting(world)
  const model={world,marks,shores:marksOf(world),seas:id=>t('sea.'+id),names:id=>t('port.'+id),to:ui.at?null:ui.to,paths,style:ui.style,flagship:flagship(world),seen:o=>P.seen(world,o),note:n=>t('miles',{n}),when:dates.full(world.hour),font:getComputedStyle(document.body).fontFamily,title:getComputedStyle(document.documentElement).getPropertyValue('--script')}
  if(!fresh) return chart.update(model)
  chart.show(model,view())
}
// Opening a page brings time down to its normal pace, so that weeks do not pass while it is read.
function unhurried() { if(ui.panel&&!ui.shared&&ui.speed>1) ui.speed=1 }
// The page the chart opens on: the sea around the ship, stretched to hold a far destination unless the sea alone is asked for.
function view(stretch=true) {
  const s=mine(world).length||flagship(world)?P.mover(world,ui):null,at=s?.port??whereabouts(world)??nearestPort(s.x,s.y,world.ports.map(p=>p.id)),goal=stretch&&(ui.at||(ui.to&&MOUTH[ui.to])),box=chart.extent(PORTS[at].sea)
  const spots=[s?[s.x,s.y]:MOUTH[at],...(goal?[goal]:[]),...(s&&goal?quote(world,s,goal,ui.style)?.points??[]:[])]
  const m=box[2]<500&&spots.every(p=>inAdriatic(...p))?0:180
  return [Math.min(box[0],...spots.map(p=>p[0]-m)),Math.min(box[1],...spots.map(p=>p[1]-m)),Math.max(box[2],...spots.map(p=>p[0]+m)),Math.max(box[3],...spots.map(p=>p[1]+m))]
}
let toastTimer=0
function toast(text,bad) {
  const el=$('toast')
  el.textContent=text; el.className='on'+(bad?' bad':'')
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>{ el.className='' },4200)
}
// What a sale made over the price paid, before the hold is changed.
const earned=(w,{ship,good,qty},next)=>{ const s=ship?shipOf(w,ship):flagship(w); return Math.round(next.companies.you.cash-w.companies.you.cash+s.basis[good]*qty/s.cargo[good]) }
let floatTimer=0
function float(text,bad) {
  const el=$('float')
  el.className=''; el.textContent=text; void el.offsetWidth; el.className='on'+(bad?' bad':'')
  $('top').classList.toggle('gain',!bad)
  clearTimeout(floatTimer); floatTimer=setTimeout(()=>{ el.className=''; $('top').classList.remove('gain') },1900)
}
let bannerTimer=0
// The name of the port across the scene, as the ship comes in.
function banner(id,first) {
  $('banner').innerHTML=`<b class="title">${t('port.'+id)}</b><span>${first?t('landfall'):t('flag.'+portOf(world,id).flag)}</span>${first?P.about(t,id):''}`
  $('banner').className='on'+(first?' first':'')
  clearTimeout(bannerTimer); bannerTimer=setTimeout(()=>{ $('banner').className='' },first?8000:3600)
}
function command(cmd) {
  if(ui.away) return false
  const next=step(world,cmd)
  if(next.error) { toast(P.refusal(t,next.error),true); return false }
  if(remote&&!ORDERS.includes(cmd.type)) { ask(cmd,world); return true }
  if(remote&&fight) fight.log.push([fight.ticks,cmd])
  const before=world
  world=next
  dirty=true
  done(cmd,before)
  return true
}
// What the page does once a command has taken effect.
function done(cmd,then) {
  const before=then.companies.you.cash,profit=cmd.type==='trade'&&cmd.qty<0?earned(then,cmd,world):null
  if(cmd.type==='trade'||world.companies.you.cash!==before) audio.sound('coin')
  else if(['sail','dock','helm'].includes(cmd.type)) audio.sound('wood')
  if(cmd.type==='build') { audio.sound('wood'); ui.plot=null; ui.hover=null; if(BUILDINGS[cmd.work].single||BUILDINGS[cmd.work].berth) ui.work=null }
  if(cmd.type==='raze') ui.plot=null
  if(profit!==null) float(`${t(profit<0?'loss':'profit')} ${profit<0?'−':'+'}${Math.abs(profit)}`,profit<0)
  if(cmd.type==='chance'||cmd.type==='story') news()
  if(['sail','passage','errand'].includes(cmd.type)) {
    ui.at=null
    const s=cmd.ship&&shipOf(world,cmd.ship)
    if(!s||s.id===world.you.ship) { ui.panel=''; if(!ui.speed) ui.speed=ui.resume; audio.sound('bell') }
  }
  if(cmd.type==='helm') ui.at=null
  if(cmd.type==='order') delete ui.plans[cmd.ship]
  if(cmd.type==='story') ui.story=false
  if(cmd.type==='land') { audio.sound('alarm'); ui.panel='' }
  // A fight never starts at the pace of the voyage before it.
  if(world.assault&&cmd.type!=='march'&&cmd.type!=='officer') { ui.squad=[]; ui.outcome=false; ui.target=null; if(!ui.shared&&(!ui.speed||cmd.type==='land')) ui.speed=1; beat=0 }
  if(cmd.type==='landed') ui.outcome=false
  if(world.battle&&['encounter','attack','cordon','relief'].includes(cmd.type)) { ui.mate=cmd.choice!=='fight'||ui.mate; ui.outcome=false; ui.panel=''; ui.target=null; if(!ui.shared) ui.speed=1; beat=0 }
  if(cmd.type==='settle') { ui.outcome=false; ui.mate=true }
  arrived()
}
// A page that goes on below its edge fades out there, so that nobody takes the edge for the end.
function below() {
  const body=$('panel').querySelector('.body'); if(!body) return
  body.classList.toggle('more',body.scrollHeight-body.scrollTop-body.clientHeight>12)
}
$('panel').addEventListener('scroll',below,true); $('panel').addEventListener('toggle',below,true); addEventListener('resize',below)
let visit=''
// Offer the local story scene once a visit. It stays available under contracts.
function arrived() {
  if(ui.intro) return
  // One a visit. Whatever else can be heard here waits under contracts.
  const here=whereabouts(world),now=scene(world)
  if(!here||!now||now.id==='wreck') { ui.story=false; if(here!==visit) visit=''; return }
  if(here!==visit) { visit=here; ui.story=now.id; ui.beat=null; ui.panel='' }
}
function news() {
  const fresh=world.notes.filter(n=>n.id>ui.heard)
  if(!fresh.length) return
  ui.heard=fresh.at(-1).id
  // A flagship waiting for orders should not spend its stores unnoticed.
  const lead=flagship(world)
  for(const n of fresh) {
    if(lead&&n.ship===lead.name) {
      if(['waypoint','aground','hungry'].includes(n.kind)) { ui.speed=0; beat=0 }
      else if(n.kind==='arrived'&&ui.speed>1) ui.speed=ui.resume=1
    }
    if(['raid','challenged','reliefSeen','defend'].includes(n.kind)) { audio.sound('alarm'); continue }
    if(['arrived','built','paid','bounty','rescued'].includes(n.kind)) audio.sound('bell')
    if(n.kind==='surveyed') { ui.shore={id:n.site,name:null,good:null}; audio.sound('bell'); continue }
    if(n.kind==='founded') { ui.shore=null; audio.sound('fanfare') }
    if(n.kind==='found') { ui.find=n.site; audio.sound('bell'); continue }
    if(n.kind==='fate') { ui.fate=n; audio.sound(n.n&&['thanks','won','found'].includes(n.result)?'coin':'wood'); continue }
    if(n.kind==='rank') { audio.sound('fanfare'); continue }
    if(n.kind==='landfall') { banner(n.port,true); audio.sound('bell'); continue }
    if(n.kind==='arrived'&&lead?.port&&n.ship===lead.name) { if(!fresh.some(o=>o.kind==='landfall')) banner(lead.port,false); continue }
    if(n.kind==='met') { audio.sound('bell'); continue }
    if(n.kind==='story') { ui.echo=n; audio.sound('bell'); continue }
    if(n.kind==='battle') continue
    ui.feed.push({...n,until:performance.now()+11_000})
  }
  ui.feed=ui.feed.slice(-4)
}
const talk=rival=>({rival,kind:'intel',good:'salt',price:40,reply:null,busy:false})
async function propose() {
  if(remote) {
    const p=ui.parley,offer={rival:p.rival,kind:p.kind,good:p.good,price:p.price}
    p.busy=true; render()
    const answer=await remote.send('parley',offer)
    if(ui.parley!==p) return
    p.busy=false
    if(!answer.accepted) toast(P.refusal(t,answer.reason),true)
    else { p.reply={...answer.said,by:'house'}; if(answer.said.answer==='counter') p.price=answer.said.price; if(answer.said.answer==='yes') audio.sound('coin') }
    return render()
  }
  const p=ui.parley,floor=dealFloor(world,p.rival,p.kind,p.good),cmd={type:'deal',rival:p.rival,kind:p.kind,good:p.good}
  p.busy=true; render()
  const facts={speaker:t('head.'+p.rival),house:t('company.'+p.rival),request:p.kind==='intel'?'latest port prices':'stay out of trading '+p.good+' for 60 days',offer:p.price,standing:Math.round(portOf(world,COMPANIES[p.rival].home).standing),opinion:mood(world,p.rival),date:dates.full(world.hour)}
  const answer=await reply({profile:ui.settings.models[p.rival],key:ui.keys[p.rival],facts,floor,price:p.price,language:languages[ui.lang]})
  if(ui.parley!==p) return
  p.busy=false; p.reply=answer
  if(answer.answer==='yes') command({...cmd,price:p.price})
  else if(answer.answer==='counter') p.price=answer.price
  render()
}
// After a house has reviewed its plan, a model the player set up may name another one from the same list.
function counsels() {
  if(advice.length&&!world.pending&&!world.battle&&!world.assault) {
    for(const cmd of advice) { const next=step(world,cmd); if(!next.error) { world=next; dirty=true } }
    advice=[]
  }
  for(const rival in ui.settings.models) {
    const now=world.plans[rival],profile=ui.settings.models[rival]
    if(!profile.steer||!now||now.by!=='house'||asked[rival]===now.since) continue
    asked[rival]=now.since
    const book=world.reports[rival],ships=world.ships.filter(s=>s.owner===rival),game=session
    const facts={speaker:t('head.'+rival),house:t('company.'+rival),date:dates.full(world.hour),cash:world.companies[rival].cash,owed:world.companies[rival].arrears,ships:ships.map(s=>({hull:s.hull,at:s.port??'at sea'})),
      opinionOfCaptain:mood(world,rival),ownChoice:now.name,reports:Object.fromEntries(Object.entries(book).map(([port,r])=>[port,{daysOld:Math.round((world.hour-r.hour)/24),stock:Object.fromEntries(Object.entries(r.stock).filter(([,n])=>n))}]))}
    advise({profile,key:ui.keys[rival],facts,plans:plansFor(world,rival),language:languages[ui.lang]}).then(a=>{ if(a&&game===session) advice.push({type:'counsel',rival,since:now.since,...a}) })
  }
}
const uiActions={
  close() { const from=ui.panel; ui.panel=''; render(); $('tab-'+from)?.focus({preventScroll:true}) },
  shut() { if(ui.ask) ui.ask=null; else if(ui.back) ui.back=null; else if(ui.parley) ui.parley=null; else if(ui.shore) ui.shore=null; else if(ui.fate) ui.fate=null; else if(ui.echo) ui.echo=null; else if(ui.visit) ui.visit=null; else if(ui.find) ui.find=null; else ui.story=false; ui.recovered=false },
  squad() { const b=world.assault,live=b.units.filter(u=>u.side===b.mine&&u.state==='active').map(u=>u.id); ui.squad=ui.squad.length===live.length?[]:live },
  view(value) { if(chart) value==='world'?chart.frame():chart.frame(view(false)) },
  cache() { ui.panel='chart'; ui.at=[...world.cache]; ui.to=null; ui.mover=null; unhurried() },
  quest() { ui.panel='guild'; unhurried() },
  begin() { ui.intro=false; ui.speed=ui.resume=1; dirty=true; arrived(); save() },
  resume() { ui.resumed=false; arrived() },
  yes() { const {run}=ui.ask; ui.ask=null; run() },
  story(value) { ui.story=value||true; ui.beat=null },
  beat(value) { const [id,n]=value.split(':'); ui.beat={id,n:Number(n)} },
  // Someone who still waits here speaks again. Otherwise the chart shows the way.
  goal() { const id=P.goalPort[world.story.stage],[waits]=P.scenes(world); if(waits&&!waits.book&&whereabouts(world)===id) { ui.story=waits.id; ui.panel=''; return } ui.panel='chart'; if(id&&id!==whereabouts(world)) { ui.to=id; ui.at=null } else if(world.story.stage===1) { ui.at=[...WRECK]; ui.to=null } unhurried() },
  parley(value) { ui.parley=talk(value) },
  visit(value) { ui.visit=value },
  shore(value) { ui.shore={id:value,name:null,good:null} },
  bound(value) { const [waits]=P.scenes(world); if(waits&&value===whereabouts(world)) { ui.story=waits.id; ui.panel=''; return } ui.to=value===whereabouts(world)?ui.to:value; ui.at=null; ui.panel='chart'; ui.mover=null; if(chart) chart.frame(view()); unhurried() },
  toShore() { ui.at=[...MOUTH[ui.shore.id]]; ui.to=null; ui.shore=null; ui.panel='chart'; ui.mover=null; if(chart) chart.frame(view()) },
  propose() { propose() },
  mate() { ui.mate=!ui.mate; mark=null },
  zoomIn() { stage?.zoom(1.25) },zoomOut() { stage?.zoom(.8) },home() { stage?.home() },
  watch() { game.classList.toggle('quiet') },
  export() {
    const url=URL.createObjectURL(new Blob([JSON.stringify(seal(world,Date.now(),settings()))],{type:'application/json'}))
    Object.assign(document.createElement('a'),{href:url,download:`tidebound-${world.hour}.json`}).click()
    setTimeout(()=>URL.revokeObjectURL(url),1000)
  },
  restart() {
    ui.ask={text:t('restartSure'),yes:t('restart'),run() {
      const keep=settings()
      adopt({world:start(crypto.getRandomValues(new Uint32Array(1))[0]>>>1),settings:{...keep,held:false,speed:1,to:'ancona'}})
      ui.intro=true; ui.speed=0; visit=''
    }}
  }
}
// What a mouse learns by resting on a sign, a finger learns by touching it.
game.addEventListener('pointerup',e=>{
  const el=e.pointerType==='mouse'?null:e.target.closest('[data-tell]')
  if(el) say([el.title],e,true)
})
game.addEventListener('click',e=>{
  const el=e.target.closest('button,summary')??(e.target.closest('.stage')&&$('story-next'))
  if(!el||el.disabled) return
  audio.start()
  const d=el.dataset
  if(d.toggle) { e.preventDefault(); ui[d.toggle]=!ui[d.toggle] }
  else if(d.cmd) {
    const cmd=JSON.parse(d.cmd)
    if(d.ask) ui.ask={text:d.ask,yes:el.textContent.trim(),run:()=>command(cmd)}
    else command(cmd)
  } else if(d.order) { command({type:'orders',...JSON.parse(d.order)}); ui.mate=false }
  else if(d.unit) led('unit'+d.unit)
  else if(d.panel) {
    ui.panel=ui.panel===d.panel?'':d.panel; unhurried()
    ui.work=ui.plot=null; ui.ruled=''
    if(ui.panel==='works') { ui.site=null; harbor?.home() }
    if(ui.panel==='chart') ui.mover=null
  } else if(d.set) {
    if(d.set==='lang') language(d.value)
    else if(d.set==='ship') { ui.ship=ui.ship===d.value?null:d.value }
    else if(d.set==='plot') { choose(d.value); if(ui.plot!==null&&shown==='harbor') P.placing(world,ui)?/^\d/.test(ui.plot)&&harbor?.keep(Number(ui.plot)):/^\d/.test(ui.plot)?harbor?.show(Number(ui.plot)):harbor?.focus({west:-9,east:9}[ui.plot]) }
    else if(d.set==='desk') { ui.desk=d.value; ui.plot=ui.work=null }
    else if(d.set==='work') {
      ui.desk='build'
      ui.work=ui.work===d.value?null:d.value
      ui.hover=null
      // Ground chosen first is kept if the building can stand there.
      if(!ui.work) ui.plot=null
      else if(ui.plot!==null&&barred(ui.plot)) ui.plot=null
    }
    else ui[d.set]=d.value
  } else if(d.speed) pace(Number(d.speed))
  else if(d.stop) {
    const plan=planOf(d.ship)
    plan.stops=plan.stops.includes(d.stop)?plan.stops.filter(id=>id!==d.stop):[...plan.stops,d.stop].slice(0,5)
  } else if(d.way) planOf(d.ship).style=d.way
  else if(d.parley) { ui.parley.kind=d.value; ui.parley.reply=null }
  else if(d.ui) uiActions[d.ui](d.value)
  render()
})
const planOf=id=>{ const o=shipOf(world,id).order; return ui.plans[id]??=o?{stops:[...o.stops],reserve:o.reserve,margin:o.margin,style:o.style}:P.freshPlan(world) }
game.addEventListener('change',async e=>{
  const el=e.target,d=el.dataset
  if(el.id==='import') {
    try { adopt(unseal(JSON.parse(await el.files[0].text()))); visit=''; arrived(); dirty=true; rotated=0; await save() }
    catch(error) { toast(t('importFail',{why:error.message}),true) }
  } else if(d.set==='lang') language(el.value)
  else if(d.set==='away') ui.settings.away=el.value
  else if(d.set==='to') { if(el.value) { ui.to=el.value; ui.at=null; dirty=true; render(); if(ui.panel==='chart'&&chart) chart.frame(view()) } return }
  else if(d.set) { ui[d.set]=el.value; if(d.set==='site') ui.plot=ui.work=null }
  else if(d.plan) { const n=Math.max(Number(el.min),Math.min(Number(el.max),Math.round(Number(el.value)||0))); planOf(d.ship)[d.plan]=n }
  else if(d.parley) { ui.parley[d.parley]=d.parley==='price'?Math.max(1,Math.round(Number(el.value)||1)):el.value; ui.parley.reply=null }
  else if(d.shore) ui.shore[d.shore]=el.value
  else if(d.model==='key') { ui.keys[ui.rival]=el.value; sessionStorage.setItem('model-key-'+ui.rival,el.value) }
  else if(d.model) (ui.settings.models[ui.rival]??={limit:10})[d.model]=d.model==='limit'?Math.max(1,Number(el.value)||10):d.model==='steer'?el.checked:el.value.trim()
  else return
  dirty=true
  render()
})
game.addEventListener('input',e=>{ const id=e.target.dataset.level; if(id) { ui.settings[id]=Number(e.target.value); audio.start(); audio.levels(ui.settings); dirty=true } })
function pace(n) {
  if(remote) {
    if(world.battle||world.assault) paceOfFight=n
    else remote.send('pace',{speed:n}).then(a=>{ if(!a.accepted) toast(P.refusal(t,a.reason),true) })
    return hasten()
  }
  ui.speed=n
  if(n) ui.resume=n
  dirty=true
}
addEventListener('pointerdown',()=>audio.start(),true)
addEventListener('keydown',e=>{
  if(e.target.matches('input,select,textarea')||e.ctrlKey||e.metaKey||e.altKey) return
  audio.start()
  if((e.key===' '||e.key==='Enter')&&$('story-next')&&!e.target.matches('button')) { e.preventDefault(); return $('story-next').click() }
  if(e.key==='Escape') {
    if(game.classList.contains('quiet')) uiActions.watch()
    else if(ui.ask||ui.back||ui.parley||ui.find||ui.fate||ui.echo||ui.visit||ui.story) uiActions.shut()
    else if(ui.panel==='works'&&(ui.work||ui.plot!==null)) ui.work=ui.plot=null
    else if(ui.panel) return uiActions.close()
    else if(ui.at||ui.target) ui.at=ui.target=null
  } else if('1234'.includes(e.key)&&$('card').childElementCount) {
    const button=$('card').querySelectorAll('.stack button')[e.key-1]
    if(button) return button.click()
    return
  } else if(ui.intro||ui.resumed) return
  else if(e.key===' ') { if(e.target.matches('button,summary')&&e.target.closest('#card,#panel')) return; e.preventDefault(); pace(ui.speed?0:ui.resume) }
  else if(P.placing(world,ui)&&e.key.startsWith('Arrow')) { e.preventDefault(); walk(e.key) }
  else if(P.placing(world,ui)&&e.key==='Enter'&&ui.plot!==null&&!e.target.matches('button')) { $('panel').querySelector('.main').click(); return }
  else if('123'.includes(e.key)) pace(Number(e.key))
  else if(e.key==='m'||e.key==='M') { if(world.battle||world.assault) return; ui.panel=ui.panel==='chart'?'':'chart'; ui.mover=null; unhurried() }
  else return
  render()
})
// The chart is drawn on a canvas, so it is drawn again when its lettering arrives.
document.fonts.addEventListener('loadingdone',()=>{ if(ui.panel==='chart') chart?.resize() })
addEventListener('resize',()=>{ if(ui.panel==='chart') chart?.resize(); render() })

// ---- time ----
const blocked=()=>ui.away||ui.intro||ui.resumed||ui.ask||ui.back||ui.story||ui.parley||ui.find||ui.fate||ui.echo||ui.visit||world?.rises.length||(world.pending&&!world.battle&&!world.assault)
let clock=performance.now(),drawnAt=0,savedAt=0,overAt=0,seenEvents=0
function loop(now) {
  const dt=Math.min(.25,(now-clock)/1000)
  clock=now
  // Between two hours of the host the ships move on, and wait at the next.
  if(remote&&!world.battle&&!world.assault) beat=Math.min(1,beat+dt*RATES[ui.speed])
  else if(!blocked()) {
    if(world.battle) {
      const b=world.battle
      if(!b.over) {
        beat+=dt*BATTLE_RATES[ui.speed]*2
        const ticks=Math.min(40,Math.floor(beat))
        if(ticks) {
          beat-=ticks
          const from=b.t
          if(fight) { if(fight.mate!==ui.mate) fight.log.push([fight.ticks,{type:'mate',on:fight.mate=ui.mate}]); fight.ticks+=ticks }
          engage(world,ticks,ui.mate)
          for(const e of b.events) if(e.t>from) { if(e.type==='volley') { sea?.broadside(e); audio.sound('cannon') } else if(e.type==='board') audio.sound('wood') }
          overAt=now; dirty=true
        }
      } else if(!ui.outcome&&now-overAt>1300) { ui.outcome=true; stale=true }
    } else if(world.assault) {
      const b=world.assault
      if(!b.over) {
        beat+=dt*BATTLE_RATES[ui.speed]*2
        const ticks=Math.min(40,Math.floor(beat))
        if(ticks) {
          beat-=ticks
          const from=b.t
          if(fight) fight.ticks+=ticks
          storm(world,ticks)
          let loud=0
          for(const e of b.events) if(e.t>from&&loud++<3) audio.sound(e.type==='gun'?'cannon':e.type==='shot'?'shot':'wood')
          overAt=now; dirty=true
        }
      } else if(!ui.outcome&&now-overAt>1300) { ui.outcome=true; stale=true }
    } else {
      // An ocean is weeks wide, so the fastest pace runs quicker out there.
      beat+=dt*RATES[ui.speed]*(wide&&ui.speed===3?3:1)
      const hours=Math.floor(beat)
      if(hours) {
        beat-=hours
        for(let i=0;i<hours&&ui.speed&&!blocked();i++) {
          previous=new Map(world.ships.map(s=>[s.id,[s.x,s.y,s.heading]]))
          const walls=world.siege?.walls
          if(!advance(world,1)) break
          if(world.siege?.fire&&world.siege.walls<walls&&world.hour%3===0) { const f=flagship(world); sea?.salvo([f.x,f.y],MOUTH[world.siege.port]); audio.sound('cannon') }
          news(); arrived(); if(world.hour%24===1) counsels()
          if(ui.target&&(!shipOf(world,ui.target)||!P.seen(world,shipOf(world,ui.target)))) ui.target=null
        }
        dirty=true; stale=true
      }
    }
  }
  const feed=ui.feed.length
  ui.feed=ui.feed.filter(n=>n.until>now)
  if(ui.feed.length!==feed) stale=true
  scenery()
  if((stale||world.battle||world.assault)&&now-drawnAt>(world.battle||world.assault?160:240)) { drawnAt=now; render() }
  const f=flagship(world)
  // In one place a new hour or a new wind must last a while, so that fast time does not chop the music.
  const tune=tuneNow(f),place=f?.port??null
  if(tune!==wished) { wished=tune; wishedAt=now }
  if(tune!==heard&&(place!==heardAt||URGENT.has(tune)||URGENT.has(heard)||now-wishedAt>10_000)) { heard=tune; heardAt=place; audio.scene(tune) }
  if(f) audio.weather(f.port?6:wind(world,f.x,f.y).knots,!f.port)
  if(dirty&&now-savedAt>8000) { savedAt=now; save() }
  requestAnimationFrame(loop)
}
const URGENT=new Set(['battle','landing','danger','tale'])
let wished='',wishedAt=0,heard='',heardAt=''
// What the music is for just now. See docs/presentation.md, Music and sound.
function tuneNow(f) {
  if(world.assault) return 'landing'
  if(world.battle) return 'battle'
  if(['raid','cordon','relief'].includes(world.pending?.kind)||world.siege) return 'danger'
  const {port}=f??{},feast=port&&(portOf(world,port).fair||isDay(port,world.hour))
  if($('card').querySelector('.stage')&&!(port&&isDay(port,world.hour))) return 'tale'
  if(!port) return f&&wind(world,f.x,f.y).knots>(heard==='storm'?23:27)?'storm':'passage'
  const hour=world.hour%24,{culture}=PORTS[port]
  return hour>=21||hour<5?'night':feast?'feast:'+culture:culture
}
let hiddenAt=0
addEventListener('visibilitychange',()=>{
  if(document.hidden) { hiddenAt=Date.now(); save(); audio.hush(true); return }
  audio.hush(false)
  if(hiddenAt&&!remote&&!blocked()) catchUp(hiddenAt).then(()=>{ arrived(); render() })
  hiddenAt=0; clock=performance.now(); arrived(); render()
})

const painting=Promise.all([loadPaint(),loadSkins()]).then(([cards])=>cards)
painting.catch(()=>{})
let record=null,fault=null
try {
  if(secret) { Object.assign(ui.settings,JSON.parse(localStorage.getItem('tidebound-shared')??'{}')); ui.lang=localStorage.getItem('tidebound-lang')??ui.lang }
  else {
    vault=await createVault()
    ui.readonly=!vault.writable
    record=await vault.load()
  }
} catch(e) { if(e.message!=='version') { fault=e; vault=null } }
try { await language(languages[record?.settings.lang]?record.settings.lang:ui.lang) }
catch(e) {
  // Without a language file there is no text to show, so the title gives way to a plain reload button.
  $('boot').innerHTML='<button onclick="location.reload()" aria-label="Reload">↻</button>'
  throw e
}
if(record) try { adopt(record); ui.resumed=true; ui.recovered=record.recovered; rotated=0; await catchUp(record.at); if(record.recovered) toast(t('recovered')); if(ui.back===null&&ui.recovered) ui.recovered=false } catch(e) { fault=e; vault=null }
if(ui.readonly) toast(t('readonly'),true)
// The first view replaces the world made for a game alone, before anything is drawn.
if(secret) await new Promise(ready=>{
  remote=join({secret,onView(next,clock) { received(next,clock); ready() },onLine(up,why) { if(ui.line&&!up) stale=true; ui.line=up; if(!up&&!ui.shared) toast(why?P.refusal(t,why):t('shared.lost'),true) }})
})
if(fault) toast(t('saveFail',{why:fault.message}),true)
try {
  art=await painting
  stage=createStage($('view'),{onPick:picked,onHover:hovered})
  harbor=createHarbor(stage,art)
  if(flagship(world)&&!flagship(world).port) await openSea()
} catch(e) {
  console.error(e)
  stage=null
  $('fallback').textContent=t('noWebgl'); $('fallback').hidden=false
}
$('view').setAttribute('aria-label',t('help'))
arrived(); render()
$('boot').remove()
requestAnimationFrame(loop)
if(stage) requestAnimationFrame(()=>setTimeout(()=>openSea().then(openChart),300))
if(new URLSearchParams(location.search).has('debug')) window.tidebound={get tune() { return heard },get world() { return world },set world(w) { world=w; ui.heard=w.serial; arrived(); render() },ui,render,save,stage,harbor,spot:id=>chart.spot(id),speak:async lang=>{ await language(lang); render() },
  plot:i=>{ const [x,y]=harbor.spot(i),b=$('view').getBoundingClientRect(); return [b.left+x*b.width,b.top+y*b.height] },offing:id=>offing(world)===id}
