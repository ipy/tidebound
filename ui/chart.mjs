// The planning chart. Drawn north-up on a 2D canvas, independent of the scene camera.
import {COAST,WIDTH,HEIGHT} from '../sim/region/coast.mjs'
import {PORTS,PORT_IDS,RAIDER_WATERS,SITES,WRECK} from '../sim/region/data.mjs'
import {MOUTH,wind,isSea} from '../sim/region/nav.mjs'

const INK='#3d2c1c',FLAGS={venice:'#a8332b',austria:'#c9a22f',ragusa:'#3f6fa3',ottoman:'#3f7a4c',naples:'#b5622d',papal:'#8a5a9c'}
export function createChart(canvas,{onPort,onSea,onShip}) {
  const g=canvas.getContext('2d')
  const land=new Path2D()
  for(const ring of COAST) {
    for(let i=0;i<ring.length;i+=2) land[i?'lineTo':'moveTo'](ring[i]/10,ring[i+1]/10)
    land.closePath()
  }
  let model=null,scale=1,ox=0,oy=0,fit=1,pad=[0,0],hits=[]
  const px=()=>Math.min(2,devicePixelRatio)
  function resize() {
    canvas.width=canvas.clientWidth*px(); canvas.height=canvas.clientHeight*px()
    const wide=canvas.clientWidth
    pad=wide<720?[104,14]:[84,86]
    fit=Math.min((wide-24)/WIDTH,(canvas.clientHeight-pad[0]-pad[1])/HEIGHT)
    scale=Math.max(fit,wide<720?wide/250:fit)
  }
  const clamp=()=>{
    const w=canvas.clientWidth,h=canvas.clientHeight,sx=WIDTH*scale,sy=HEIGHT*scale
    ox=sx<w?(w-sx)/2:Math.min(0,Math.max(w-sx,ox))
    oy=sy<=h-pad[0]-pad[1]+1?pad[0]+(h-pad[0]-pad[1]-sy)/2:Math.min(pad[0],Math.max(h-pad[1]-sy,oy))
  }
  const look=(x,y)=>{ ox=canvas.clientWidth/2-x*scale; oy=canvas.clientHeight/2-y*scale; clamp() }
  const on=(x,y)=>[x*scale+ox,y*scale+oy]
  function draw() {
    if(!model||!canvas.clientWidth) return
    const {world:w,names,to,paths,style,flagship,seen,note,when,font}=model
    const W=canvas.clientWidth,H=canvas.clientHeight
    hits=[]
    g.setTransform(px(),0,0,px(),0,0)
    const paper=g.createLinearGradient(0,0,W,H)
    paper.addColorStop(0,'#dfe0c6'); paper.addColorStop(.5,'#d3dcca'); paper.addColorStop(1,'#c7d3c4')
    // The sheet lies on a dark table, inside a ruled border.
    g.fillStyle='#17313a'; g.fillRect(0,0,W,H)
    g.save(); g.shadowColor='#000a'; g.shadowBlur=14; g.fillStyle='#e9d9b0'; g.fillRect(ox-9,oy-9,WIDTH*scale+18,HEIGHT*scale+18); g.restore()
    g.fillStyle=paper; g.fillRect(ox,oy,WIDTH*scale,HEIGHT*scale)
    g.save(); g.beginPath(); g.rect(ox,oy,WIDTH*scale,HEIGHT*scale); g.clip()
    g.save(); g.translate(ox,oy); g.scale(scale,scale)
    // Rhumb lines from two roses, as on a portolan chart.
    g.strokeStyle='#8c7a5638'; g.lineWidth=.7/scale
    g.beginPath()
    for(const [x,y] of [[118,140],[252,262]]) for(let i=0;i<32;i++) { const a=i/32*2*Math.PI; g.moveTo(x,y); g.lineTo(x+Math.cos(a)*600,y+Math.sin(a)*600) }
    g.stroke()
    for(const [width,alpha] of [[9,'18'],[5,'2a'],[2.2,'48']]) { g.strokeStyle='#2f6b75'+alpha; g.lineWidth=width; g.lineJoin='round'; g.stroke(land) }
    g.fillStyle='#ecdcb4'; g.fill(land)
    g.strokeStyle=INK; g.lineWidth=1.15/scale; g.stroke(land)
    // Known raider waters are common talk, so everyone sees the hatching.
    g.save(); g.beginPath()
    for(const {at,r} of RAIDER_WATERS) { g.moveTo(at[0]+r,at[1]); g.arc(...at,r,0,7) }
    g.clip(); g.beginPath()
    for(let i=-HEIGHT;i<WIDTH;i+=5) { g.moveTo(i,HEIGHT); g.lineTo(i+HEIGHT,0) }
    g.strokeStyle='#9c33246b'; g.lineWidth=.9/scale; g.stroke(); g.restore()
    g.restore()
    // Local wind arrows show where a gale bites.
    for(let x=22;x<WIDTH;x+=30) for(let y=18;y<HEIGHT;y+=30) if(isSea(x,y)) {
      const air=wind(w,x,y),[sx,sy]=on(x,y),l=Math.min(17,5+air.knots*.42)
      g.save(); g.translate(sx,sy); g.rotate(air.from+Math.PI)
      g.strokeStyle=air.knots>27?'#a5321f':'#2b5f6d9c'; g.lineWidth=air.knots>27?2:1.2
      g.beginPath(); g.moveTo(0,l); g.lineTo(0,-l); g.moveTo(-3.5,-l+5); g.lineTo(0,-l); g.lineTo(3.5,-l+5); g.stroke(); g.restore()
    }
    for(const [id,path] of Object.entries(paths||{})) {
      g.beginPath(); path.forEach((p,i)=>g[i?'lineTo':'moveTo'](...on(...p)))
      g.setLineDash(id===style?[]:[4,6]); g.lineWidth=id===style?3:1.5; g.strokeStyle=id===style?'#a8351f':'#6b51339c'; g.stroke()
    }
    g.setLineDash([])
    g.textAlign='center'; g.textBaseline='middle'
    for(const [id,at] of Object.entries(SITES)) if(w.found[id]) { const [x,y]=on(...at); star(x,y,5,'#2b5f6d') }
    if(w.story.stage===1) { const [x,y]=on(...WRECK); g.strokeStyle='#a8351f'; g.lineWidth=2.5; g.beginPath(); g.moveTo(x-6,y-6); g.lineTo(x+6,y+6); g.moveTo(x+6,y-6); g.lineTo(x-6,y+6); g.stroke() }
    for(const s of w.ships) if(!s.port&&(s.owner==='you'||s.id===flagship?.id||seen(s))) {
      const [x,y]=on(s.x,s.y),mine=s.owner==='you'||s.id===flagship?.id
      g.save(); g.translate(x,y); g.rotate(s.heading)
      g.fillStyle=s.owner==='raider'?'#1d1b1a':mine?'#a8351f':'#33556b'
      g.beginPath(); g.moveTo(0,-9); g.quadraticCurveTo(6,0,3.5,8); g.lineTo(-3.5,8); g.quadraticCurveTo(-6,0,0,-9); g.fill()
      if(s.id===flagship?.id) { g.strokeStyle='#fff2c6'; g.lineWidth=2; g.stroke() }
      g.restore()
      hits.push({x,y,r:12,ship:s.id})
    }
    for(const id of PORT_IDS) {
      const [x,y]=on(...MOUTH[id]),chosen=to===id,mine=w.ships.filter(s=>s.owner==='you'&&s.port===id).length
      g.beginPath(); g.arc(x,y,chosen?9:6.5,0,7); g.fillStyle=FLAGS[PORTS[id].flag]; g.fill()
      g.lineWidth=chosen?3:1.6; g.strokeStyle=chosen?'#fff2c6':INK; g.stroke()
      if(chosen) { g.beginPath(); g.arc(x,y,12.5,0,7); g.lineWidth=2; g.strokeStyle='#a8351f'; g.stroke() }
      const west=['ancona','bari'].includes(id)
      g.font=`600 ${W<720?13:15}px ${font}`; g.textAlign=west?'right':'left'
      const tx=x+(west?-14:14),label=names(id)
      g.lineWidth=4; g.strokeStyle='#efe3c4e0'; g.strokeText(label,tx,y); g.fillStyle=INK; g.fillText(label,tx,y)
      if(mine) { g.beginPath(); g.arc(x+(west?9:-9),y-9,3.6,0,7); g.fillStyle='#a8351f'; g.fill() }
      hits.push({x,y,r:20,port:id})
    }
    g.restore()
    g.strokeStyle=INK; g.lineWidth=1.5; g.strokeRect(ox,oy,WIDTH*scale,HEIGHT*scale); g.lineWidth=.7; g.strokeRect(ox-5,oy-5,WIDTH*scale+10,HEIGHT*scale+10)
    const right=Math.min(W,ox+WIDTH*scale),foot=Math.min(H,oy+HEIGHT*scale),left=Math.max(0,ox)
    compass(right-(W<720?34:64),Math.max(oy,W<720?100:0)+(W<720?46:76),W<720?22:38)
    // Scale of fifty miles.
    const x0=left+16,y0=foot-16
    g.strokeStyle=INK; g.fillStyle=INK; g.lineWidth=2; g.beginPath(); g.moveTo(x0,y0); g.lineTo(x0+50*scale,y0); g.moveTo(x0,y0-5); g.lineTo(x0,y0+5); g.moveTo(x0+50*scale,y0-5); g.lineTo(x0+50*scale,y0+5); g.stroke()
    g.font=`12px ${font}`; g.textAlign='left'; g.fillText(note,x0+3,y0-12)
    g.fillText(when,x0+3,y0-28)
  }
  function star(x,y,r,color) { g.fillStyle=color; g.beginPath(); for(let i=0;i<8;i++) { const a=i*Math.PI/4,k=i%2?r*.4:r; g.lineTo(x+Math.sin(a)*k,y-Math.cos(a)*k) } g.fill() }
  function compass(x,y,r) {
    g.strokeStyle=INK; g.lineWidth=1; g.beginPath(); g.arc(x,y,r*.72,0,7); g.stroke()
    for(let i=0;i<8;i++) { const a=i*Math.PI/4,k=i%2?r*.62:r; for(const s of [-1,1]) { g.beginPath(); g.moveTo(x,y); g.lineTo(x+Math.sin(a)*k,y-Math.cos(a)*k); g.lineTo(x+Math.sin(a+s*.39)*r*.24,y-Math.cos(a+s*.39)*r*.24); g.closePath(); g.fillStyle=s>0?INK:'#f3e6c4'; g.fill(); g.stroke() } }
    g.fillStyle='#a8351f'; g.font=`700 ${Math.round(r*.4)}px Georgia`; g.textAlign='center'; g.fillText('N',x,y-r-r*.25)
  }
  const fingers=new Map()
  let moved=false
  const spot=e=>{ const b=canvas.getBoundingClientRect(); return [e.clientX-b.left,e.clientY-b.top] }
  function zoom(f,x,y) {
    const next=Math.max(fit,Math.min(9,scale*f)),k=next/scale
    ox=x-(x-ox)*k; oy=y-(y-oy)*k; scale=next
    clamp(); draw()
  }
  canvas.addEventListener('wheel',e=>{ e.preventDefault(); zoom(Math.exp(-.0012*e.deltaY),...spot(e)) },{passive:false})
  canvas.onpointerdown=e=>{ canvas.setPointerCapture(e.pointerId); fingers.set(e.pointerId,spot(e)); moved=fingers.size>1 }
  canvas.onpointermove=e=>{
    const from=fingers.get(e.pointerId),to=spot(e)
    if(!from) { canvas.style.cursor=hits.some(h=>Math.hypot(h.x-to[0],h.y-to[1])<h.r)?'pointer':'crosshair'; return }
    if(!moved&&Math.hypot(to[0]-from[0],to[1]-from[1])<6) return
    moved=true
    const pair=()=>{ const [a,b]=[...fingers.values()]; return Math.hypot(a[0]-b[0],a[1]-b[1]) }
    const before=fingers.size===2?pair():0
    fingers.set(e.pointerId,to)
    if(before) return zoom(pair()/before,...to)
    ox+=to[0]-from[0]; oy+=to[1]-from[1]
    clamp(); draw()
  }
  canvas.onpointercancel=e=>fingers.delete(e.pointerId)
  canvas.onpointerup=e=>{
    if(!fingers.delete(e.pointerId)||moved) return
    const [x,y]=spot(e)
    const hit=hits.filter(h=>Math.hypot(h.x-x,h.y-y)<h.r).sort((a,b)=>(a.port?0:1)-(b.port?0:1)||Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0]
    if(hit?.port) onPort(hit.port)
    else if(hit?.ship) onShip(hit.ship)
    else { const at=[(x-ox)/scale,(y-oy)/scale]; if(at[0]>0&&at[1]>0&&at[0]<WIDTH&&at[1]<HEIGHT&&isSea(...at)) onSea(at) }
  }
  return {show(next,center) { model=next; resize(); if(center) look(...center); else clamp(); draw() },update(next) { model=next; draw() },resize() { resize(); clamp(); draw() }}
}
