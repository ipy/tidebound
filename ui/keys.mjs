// The game by keyboard alone. A key presses the same button a mouse would, so every rule and refusal stays in one place.
// See docs/presentation.md, Keyboard.

// Each letter, the buttons it may press, and the line that explains it. The first button on the screen counts.
export const LETTERS={
  desk:{T:['#tab-market','nav.market'],M:['#tab-chart','nav.chart'],F:['#tab-fleet','nav.fleet'],B:['#tab-works','nav.works'],G:['#tab-guild','nav.guild'],J:['#tab-jobs','nav.jobs'],L:['#tab-log','nav.log'],O:['#tab-menu','nav.menu'],
    Q:['#goal','keys.aim'],W:['#goal1','keys.aim2'],
    S:['#do-mark,#do-sail,#do-stay','keys.sail'],D:['#do-dock','dock'],E:['#open-shore,#do-prospect','keys.shore'],I:['[id^=do-hail-]','hail'],K:['[id^=do-attack-]','attack'],Z:['#do-invest','keys.siege']},
  fight:{F:['#b-fire','hold.fire'],H:['#b-aim-hull','aim.hull'],R:['#b-aim-rig','aim.rig'],C:['#b-aim-crew','aim.crew'],G:['#b-board','grapple'],P:['#b-pump','pump'],
    T:['#signal-fight','signal.fight'],Y:['#signal-seize','signal.seize'],U:['#signal-evade','signal.evade'],O:['#mate','mate'],K:['#strike','strike']},
  field:{A:['#field-all','field.all'],S:['#field-seat','field.seat'],X:['#field-halt','field.halt'],O:['#field-officer','field.officer'],K:['#field-recall','field.recall']},
  view:{V:['#watch','watch'],'?':['#keys','keys.title'],'+':['#zoomIn','zoomIn'],'-':['#zoomOut','zoomOut'],0:['#home','home']}
}
const PACES={Space:'#speed-0',1:'#speed-1',2:'#speed-2',3:'#speed-3'}
const ARROWS={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}
const CODES={Minus:'-',NumpadSubtract:'-',Equal:'+',NumpadAdd:'+',Slash:'?'}
// One name for a key on any keyboard. Digits go by their place, since French keyboards need Shift for them. Letters go by what is
// printed on the key, and by their place where the layout has no Latin letters or an input method holds the key back.
export function keyName({key='',code='',shiftKey=false}) {
  if(key===' ') return 'Space'
  if(key==='+'||key==='=') return '+'
  if(key==='-'||key==='_'&&code!=='Digit8') return '-'
  if(key==='?') return '?'
  const digit=/^(?:Digit|Numpad)(\d)$/.exec(code)?.[1]
  if(/^\d$/.test(key)) return key
  if(digit&&!shiftKey&&key.length===1) return digit
  if(/^[a-z]$/i.test(key)) return key.toUpperCase()
  if(key.length>1&&!['Process','Unidentified','Dead'].includes(key)) return key
  if(/^[ -~]$/.test(key)) return ''
  return digit??/^Key([A-Z])$/.exec(code)?.[1]??(code==='Slash'&&!shiftKey?'':CODES[code]??(/^(Arrow\w+|Enter|Escape|Space|Home)$/.test(code)?code:''))
}
const FOCUS='button:not(:disabled),select:not(:disabled),input:not(:disabled),summary,[tabindex="0"]'
// The nearest box in a direction. A step sideways stays on its own line.
export function nearest(from,boxes,[dx,dy]) {
  let best=-1,least=Infinity
  boxes.forEach((b,i)=>{
    const across=dx?Math.max(0,b.top-from.bottom+3,from.top-b.bottom+3):Math.max(0,b.left-from.right,from.left-b.right)
    const ahead=dx?dx*((b.left+b.right)-(from.left+from.right))/2:dy*((b.top+b.bottom)-(from.top+from.bottom))/2
    // Buttons of neighboring lines may overlap a little, so what counts is how far their middles lie apart.
    if(ahead<4||dx&&across>0||!dx&&ahead<.4*Math.min(b.bottom-b.top,from.bottom-from.top)) return
    const cost=ahead+3*across+(dx?0:.05*Math.abs(b.left+b.right-from.left-from.right))
    if(cost<least) { least=cost; best=i }
  })
  return best
}

// on carries what the page already has, rules included, so that nothing is moved out of the first download for this file.
export function createKeys(on) {
  const {flagship,shipOf,cell,rowOf,colOf,ROWS,COLS}=on.rules
  const {ui,game}=on,$=id=>document.getElementById(id),t=(...a)=>on.t()(...a)
  const chartCanvas=$('chart')
  const add=(id,css)=>{ const el=document.createElement('div'); el.id=id; el.style.cssText=css; game.append(el); return el }
  // Words for a screen reader, and the ring that chooses ground in a landing.
  const spoken=add('spoken','position:fixed;clip-path:inset(50%)'); spoken.setAttribute('role','status')
  const aim=add('aim','position:fixed;width:46px;height:46px;margin:-23px;border:3px solid #fff2c6;border-radius:50%;box-shadow:0 0 0 2px #a8351f'); aim.hidden=true
  let byKey=false,held=null,before=null,carded=false,opened='',spot=null,swallowed=false
  chartCanvas.tabIndex=0; chartCanvas.setAttribute('role','application')
  const shows=el=>el.checkVisibility?el.checkVisibility({visibilityProperty:true}):el.getClientRects().length>0
  const find=pick=>[...game.querySelectorAll(pick)].find(shows)
  const quiet=()=>game.classList.contains('quiet')
  const letters=()=>ui.settings.letters!==false
  const table=()=>{ const w=on.world(); return {...w.battle?LETTERS.fight:w.assault?LETTERS.field:LETTERS.desk,...LETTERS.view} }
  const tell=text=>{ spoken.textContent=text }

  // What the arrows walk through: a card, else the open page, else the board of a siege.
  const scope=()=>$('card').firstElementChild??(!$('panel').hidden?$('panel'):$('helm').querySelector('.siege'))
  // Which of them it is. A lost focus is only rescued in the place where it was lost.
  const room=root=>!root?'':root.closest('#card')?'card':root.id==='panel'?'panel '+ui.panel:'siege'
  const controls=root=>[...root.querySelectorAll(FOCUS)].filter(el=>el.id!=='close'&&shows(el))
  const focus=el=>{ el?.focus(); el?.scrollIntoView({block:'nearest'}) }
  function enter(root) { const list=controls(root),first=root.querySelector('button.main:not(:disabled)'); focus(root.closest('#card')&&first||list.find(el=>el.matches('button'))||list[0]) }
  function roam(root,way) {
    const active=document.activeElement,inside=root.contains(active)&&active!==root&&active.id!=='close',body=active.closest?.('.body')??root.querySelector('.body')??root
    const from=inside?active.getBoundingClientRect():held?.root===room(root)&&held.lost?held.box:null
    if(!from) return enter(root)
    const list=controls(root).filter(el=>el!==active),i=nearest(from,list.map(el=>el.getBoundingClientRect()),way),next=list[i],page=body.clientHeight
    const far=next&&way[1]&&body.contains(next)&&(b=>way[1]>0?b.top>body.getBoundingClientRect().bottom+page*.4:b.bottom<body.getBoundingClientRect().top-page*.4)(next.getBoundingClientRect())
    // Long reading between two buttons scrolls by instead of being jumped over.
    if(way[1]&&(far||!next)) body.scrollBy({top:way[1]*Math.max(60,page*.35)})
    else if(next) focus(next)
  }

  function press(pick) {
    const el=find(pick)
    if(!el) return
    if(el.disabled) return on.toast(el.title||el.textContent.trim(),true)
    const from=ui.panel
    el.click()
    // A page opened by key is ready for the arrows.
    if(ui.panel&&ui.panel!==from) ui.panel==='chart'?chartCanvas.focus({preventScroll:true}):enter($('panel'))
  }

  // ---- the chart ----
  function chartStep(way,small) {
    const at=on.chart()?.step(...way,small)
    if(!at) return
    const {hit}=at,w=on.world(),name=hit?.port?t('port.'+hit.port):hit?.ship?shipOf(w,hit.ship)?.name:hit?.shore?t('found.open'):hit?.at?t('keys.cross'):at.sea?t('waypoint'):t('keys.land')
    on.say([name],{clientX:at.x,clientY:at.y},false); tell(name)
  }

  // ---- at the wheel ----
  function sail(by,id) {
    const now=[0,1,2].find(n=>$(id+n)?.getAttribute('aria-pressed')==='true')??2,next=Math.max(0,Math.min(2,now+by))
    if(next!==now) $(id+next)?.click()
  }
  function steer([dx,dy]) {
    const w=on.world(),b=w.battle
    if(b) {
      const me=b.ships.find(s=>s.id===b.mine)
      if(b.over||me.state!=='active') return
      if(dy) return sail(-dy,'b-sail')
      on.command({type:'orders',course:me.course+dx*Math.PI/12}); ui.mate=false; on.free()
      return on.render()
    }
    if(dy) sail(-dy,'canvas-'); else $(dx<0?'turn-port':'turn-starboard')?.click()
  }
  // The ships in sight, one after another, from the nearest.
  function sight() {
    const w=on.world(),me=flagship(w)
    if(!me||me.port) return
    const list=w.ships.filter(s=>!s.port&&s.id!==me.id&&on.seen(s)).sort((a,b)=>Math.hypot(a.x-me.x,a.y-me.y)-Math.hypot(b.x-me.x,b.y-me.y))
    if(!list.length) return on.toast(t('keys.none'))
    const s=list[(list.findIndex(s=>s.id===ui.target)+1)%list.length]
    ui.target=s.id; ui.at=null; tell(s.name); on.render()
  }

  // ---- ashore ----
  const own=()=>{ const b=on.world().assault; return b.units.filter(u=>u.side===b.mine&&u.state==='active') }
  function place(i) { spot=i; on.harbor()?.keep(i); aim.hidden=false; follow() }
  function follow() {
    const b=on.world().assault
    if(!b||b.over||spot===null||!byKey) { aim.hidden=true; if(!b) spot=null; return }
    const [x,y]=on.harbor().spot(spot); aim.style.left=x*100+'%'; aim.style.top=y*100+'%'
  }
  const glide=()=>{ if(aim.hidden) return; follow(); requestAnimationFrame(glide) }
  function march([dx,dy]) {
    const from=spot??own()[0]?.at??on.world().assault.seat,still=aim.hidden
    place(spot===null?from:cell(Math.max(0,Math.min(ROWS-1,rowOf(from)-dy)),Math.max(-6,Math.min(COLS-7,colOf(from)+dx))))
    const b=on.world().assault,there=b.units.filter(u=>u.at===spot&&u.state==='active')
    tell([t('keys.ground',{row:rowOf(spot)+1,n:colOf(spot)+7}),spot===b.seat?t('keys.flag'):'',...there.map(u=>`${t(u.side===b.mine?'field.ours':'field.theirs')} ${Math.round(u.men)}`)].filter(Boolean).join(', '))
    if(still) requestAnimationFrame(glide)
  }
  function company() {
    const list=own(); if(!list.length) return
    const next=list[(list.findIndex(u=>u.id===ui.squad[0])+1)%list.length],still=aim.hidden
    ui.squad=[next.id]; place(next.at); if(still) requestAnimationFrame(glide)
    tell($('unit-'+next.id)?.getAttribute('aria-label')??''); on.render()
  }

  // Answers true when the key was used, so that the browser leaves it alone.
  function use(key,e) {
    if(key==='Enter'&&e.target.matches('select')) { try { e.target.showPicker() } catch { return false } return true }
    const {target}=e,w=on.world(),card=$('card').firstElementChild,root=scope(),active=document.activeElement
    const button=target.matches('button,summary'),fight=w.battle||w.assault,fine=e.shiftKey
    if(key==='Escape') {
      if(quiet()) on.uiActions.watch()
      else if(ui.sheet||ui.ask||ui.back||ui.parley||ui.shore||ui.find||ui.fate||ui.echo||ui.visit||ui.story) on.uiActions.shut()
      else if(ui.panel==='works'&&(ui.work||ui.plot!==null)&&!fight) ui.work=ui.plot=null
      else if(ui.panel&&!fight) { on.uiActions.close(); return true }
      else if(spot!==null) { spot=null; aim.hidden=true }
      else if(ui.at||ui.target) ui.at=ui.target=null
      else return false
      on.render(); return true
    }
    // Held down, only the keys that move something go on.
    if(e.repeat&&!ARROWS[key]&&!'+-'.includes(key)) return !(key==='Enter'&&!card)
    if(card) {
      if((key==='Space'||key==='Enter')&&!button&&!target.matches('input')) { const go=$('story-next')??card.querySelector('button.main:not(:disabled)')??card.querySelector('button:not(:disabled)'); if(go) go.click(); return true }
      if(ARROWS[key]) { roam(card,ARROWS[key]); return true }
      if(/^[1-9]$/.test(key)&&letters()) { const b=answers()[key-1]; if(b?.disabled) on.toast(b.title||b.textContent.trim(),true); else b?.click(); return true }
      return false
    }
    if(ui.intro||ui.resumed) return false
    if(key==='Space') { if(button&&target.closest('#panel')) return false; on.pace(ui.speed?0:ui.resume); on.render(); return true }
    if(ARROWS[key]) {
      const way=ARROWS[key]
      if(quiet()) on.stage()?.pan(way[0]*.16,-way[1]*.2)
      else if(on.placing()) { on.walk(key); on.render() }
      else if(ui.panel==='chart'&&!fight&&!$('panel').contains(active)) chartStep(way,fine)
      else if(root) roam(root,way)
      else if(fine) on.stage()?.pan(way[0]*.16,-way[1]*.2)
      else if(w.battle||find('#turn-port')) steer(way)
      else if(w.assault&&!w.assault.over) march(way)
      else on.stage()?.pan(way[0]*.16,-way[1]*.2)
      return true
    }
    if(key==='Enter') {
      if(button||target.matches('input,select')) return false
      if(w.assault) { if(spot!==null) on.led('cell'+spot) }
      else if(ui.panel==='chart'&&on.chart()?.where()) { if(!on.chart().choose()) on.toast(t('keys.land'),true) }
      else if(ui.panel) $('panel').querySelector('.main:not(:disabled)')?.click()
      else return false
      return true
    }
    if(key==='Home') key='0'
    if(!letters()) return false
    if('123'.includes(key)) { on.pace(Number(key)); on.render(); return true }
    if(quiet()&&(LETTERS.desk[key]||key==='?')) on.uiActions.watch()
    if(ui.panel==='chart'&&!fight&&'+-0'.includes(key)) { key==='0'?on.uiActions.view('sea'):on.chart()?.zoom(key==='+'?1.35:1/1.35); return true }
    if(key==='N') { w.assault?company():!w.battle&&sight(); return true }
    // The page of keys opens everywhere, also where its button has no room.
    if(key==='?') { on.uiActions.keys(); on.render(); return true }
    const row=table()[key]
    if(!row) return false
    press(row[0]); return true
  }
  const answers=()=>[...$('card').querySelectorAll('.stack button,.menu button')]
  const typing=el=>el.matches('textarea,select,input:not([type=checkbox],[type=range],[type=file])')

  addEventListener('keydown',e=>{
    // Combinations belong to the browser and the system. So do function keys, which are never used here.
    if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.altKey||e.isComposing) return
    const el=e.target,key=keyName(e)
    if(!byKey) { byKey=true; document.documentElement.classList.add('by-key') }
    if(!key||!el.matches) return
    if(!['Escape','Tab'].includes(key)) on.start()
    if(typing(el)) {
      // Fields and lists keep their own keys. Escape gives the keyboard back to the game.
      if(key==='Escape') { e.preventDefault(); const root=scope(); el.blur(); held=root&&{root:room(root),box:el.getBoundingClientRect(),lost:true}; return }
      // Arrows walk past a closed list, so that nobody changes it on the way. Enter or Space opens it.
      if(!(el.matches('select')&&(ARROWS[key]||key==='Enter'))) return
    } else if(el.matches('input[type=range]')&&['ArrowLeft','ArrowRight','Home'].includes(key)||el.matches('input[type=checkbox],input[type=file]')&&['Space','Enter'].includes(key)) return
    if(use(key,e)) { e.preventDefault(); swallowed=key==='Space' }
  })
  // Firefox presses a focused button when Space comes up again, even if its going down was used for something else.
  addEventListener('keyup',e=>{ if(swallowed&&e.key===' ') { swallowed=false; e.preventDefault() } })
  addEventListener('pointerdown',()=>{
    if(byKey) { byKey=false; document.documentElement.classList.remove('by-key') }
    held=null; spot=null; aim.hidden=true; on.chart()?.forget()
  },true)
  // What a mouse learns by resting on a sign, the keyboard learns by stopping at it.
  addEventListener('focusin',e=>{
    const el=e.target,root=el.closest?.('#card,#panel,#helm,#battle')
    held=root&&{root:room(scope()),box:el.getBoundingClientRect(),lost:false}
    if(!byKey||el===chartCanvas) return
    const b=el.getBoundingClientRect()
    on.say(el.title&&shows(el)?[el.title]:null,{clientX:b.left+b.width/2,clientY:b.bottom-12},false)
  })

  // Shows each key on its button, and gives them to screen readers.
  function label() {
    const want=new Map()
    if(letters()&&!$('card').firstElementChild) for(const [key,pick] of [...Object.entries(PACES),...Object.entries(table()).map(([k,v])=>[k,v[0]])]) { const el=game.querySelector(pick); if(el&&!want.has(el)) want.set(el,key) }
    const list=answers()
    if(letters()&&list.length>1) list.slice(0,9).forEach((el,i)=>want.set(el,String(i+1)))
    for(const el of game.querySelectorAll('[data-key]')) if(!want.has(el)) { el.removeAttribute('data-key'); el.removeAttribute('aria-keyshortcuts') }
    for(const [el,key] of want) if(el.dataset.key!==key.replace('Space','␣')) { el.dataset.key=key.replace('Space','␣'); el.setAttribute('aria-keyshortcuts',key==='+'?'Plus':key) }
  }
  // After every drawing: labels, a background that Tab cannot reach behind a card, and a focus that is never lost.
  function settle() {
    label()
    chartCanvas.setAttribute('aria-label',t('nav.chart'))
    const card=Boolean($('card').firstElementChild)
    if(card!==carded) {
      if(card) before=document.activeElement?.closest?.('#card')?opened:document.activeElement?.id
      carded=card
      for(const el of game.children) if(!['card','toast','slip','spoken'].includes(el.id)) el.inert=card
      if(card&&!$('card').contains(document.activeElement)) ($('card').querySelector('button.main')??$('card').querySelector('button'))?.focus({preventScroll:true})
      if(!card&&byKey) { const back=before&&$(before); if(back&&!back.disabled&&shows(back)) back.focus({preventScroll:true}); else if(ui.panel&&!$('panel').hidden) ui.panel==='chart'?chartCanvas.focus({preventScroll:true}):enter($('panel')) }
    }
    if(!card) opened=document.activeElement?.id??''
    const active=document.activeElement,root=scope()
    if(byKey&&held&&(active===document.body||active?.disabled)&&root&&held.root===room(root)&&!held.lost&&!on.placing()) {
      // The button in use has gone or has been switched off. Its nearest neighbor takes over.
      const list=controls(root),mid=b=>[(b.left+b.right)/2,(b.top+b.bottom)/2],[x,y]=mid(held.box),far=el=>{ const [a,b]=mid(el.getBoundingClientRect()); return Math.hypot(a-x,b-y) }
      // Another card is another question, so its main answer is meant and not whatever lies closest.
      if(held.root==='card'&&active===document.body) return enter(root)
      const next=list.sort((a,b)=>far(a)-far(b))[0]
      if(next) next.focus({preventScroll:true}); else held.lost=true
    }
  }

  // Every key on one page.
  function sheet({t,ui},wrap,shut) {
    const row=(keys,text)=>`<li><span>${keys.map(k=>`<kbd>${k}</kbd>`).join(' ')}</span>${text}</li>`
    const rows=set=>Object.entries(set).map(([k,[,name]])=>row([k],t(name))).join('')
    const part=(title,html)=>`<h3>${t(title)}</h3><ul class="keysheet">${html}</ul>`,arrows=['←','↑','↓','→']
    return wrap(t('keys.title'),`<label class="row"><input id="letters" type="checkbox" data-flag="letters"${ui.settings.letters===false?'':' checked'}><span>${t('keys.letters')}</span></label><p class="hint">${t('keys.note')}</p>
      ${part('keys.always',row([t('keys.space')],t('keys.pause'))+row(['1','2','3'],t('keys.pace'))+row(arrows,t('keys.arrows'))+row(['Tab'],t('keys.tab'))+row(['Enter'],t('keys.enter'))+row(['1','…','9'],t('keys.answer'))+row(['Esc'],t('keys.back'))+rows(LETTERS.view))}
      ${part('keys.pages',rows(LETTERS.desk))}
      ${part('keys.chart',row(arrows,t('keys.marks'))+row(['Shift',...arrows],t('keys.fine'))+row(['Enter'],t('keys.pick')))}
      ${part('keys.sea',row(['←','→'],t('keys.steer'))+row(['↑','↓'],t('keys.canvas'))+row(['Shift',...arrows],t('keys.look'))+row(['N'],t('keys.next')))}
      ${part('keys.battle',rows(LETTERS.fight))}
      ${part('keys.field',row(arrows,t('keys.where'))+row(['Enter'],t('keys.march'))+row(['N'],t('keys.company'))+rows(LETTERS.field))}`,shut(),'keycard')
  }
  return {settle,sheet}
}
