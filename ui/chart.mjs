// The planning chart. One north-up sheet once round the world, with the Americas at both edges, drawn on a 2D canvas.
import {COAST,WIDTH,HEIGHT} from '../sim/region/coast.mjs'
import {GLOBE} from '../sim/region/outline.mjs'
import {FLAGS} from './flags.mjs'
import {project} from '../sim/region/coast.mjs'
import {PORTS,PORT_IDS,RAIDER_WATERS,SITES,FAR,WRECK,PASSAGES,ICE} from '../sim/region/data.mjs'
import {MOUTH,wind,isSea,inAdriatic,X0,Y0,CH,GROWS,EAST,TURN,jump,frozen} from '../sim/region/nav.mjs'

const INK='#3d2c1c',SX=EAST-X0,SY=GROWS*CH,TOP=Y0
const ROSES=[[118,140],[252,262],project(30,-42),project(-22,-12),project(-24,78),project(12,64),project(16,132),project(38,16),project(8,205),project(-18,250)]
const SEAS={atlantic:[38,-38],levant:[33.8,24],tyrrhene:[39.8,6.5],euxine:[43.6,34.5],north:[62.5,-6],africa:[-13,-8],zanj:[-9,52],arabia:[14.5,58],india:[1,83],indies:[25,-60],brazil:[-15,-24],isles:[-12,112],cathay:[21,137],nippon:[37,150],pacific:[4,215]}
const outline=(rings,k)=>{ const p=new Path2D(); for(const r of rings) { for(let i=0;i<r.length;i+=2) p[i?'lineTo':'moveTo'](r[i]/k,r[i+1]/k); p.closePath() } return p }
export function createChart(canvas,{onPort,onSea,onShip,onShore,skin}) {
  const g=canvas.getContext('2d'),fine=outline(COAST,10),globe=outline(GLOBE,1)
  // The sheet shows the Americas twice, so the coast is drawn again one turn further east.
  globe.addPath(new Path2D(globe),new DOMMatrix([1,0,0,1,TURN,0]))
  let model=null,scale=1,ox=0,oy=0,fit=1,hits=[]
  const px=()=>Math.min(2,devicePixelRatio),small=()=>canvas.clientWidth<720
  const inset=()=>small()?[4,4]:[84,86]
  function resize() {
    canvas.width=canvas.clientWidth*px(); canvas.height=canvas.clientHeight*px()
    fit=canvas.clientWidth/SX*(small()?2.9:.985)
    scale=Math.max(fit,scale)
  }
  const clamp=()=>{
    const w=canvas.clientWidth,h=canvas.clientHeight,[above,below]=inset()
    const hold=(o,start,size,room,a=0,b=0)=>{ const lo=room-b-(start+size)*scale,hi=a-start*scale; return lo>hi?(lo+hi)/2:Math.max(lo,Math.min(hi,o)) }
    ox=hold(ox,X0,SX,w); oy=hold(oy,TOP,SY,h,above,below)
  }
  const look=(x,y)=>{ const [a,b]=inset(); ox=canvas.clientWidth/2-x*scale; oy=(canvas.clientHeight+a-b)/2-y*scale; clamp() }
  const on=(x,y)=>[x*scale+ox,y*scale+oy]
  // Everything at once: as wide as the old world, moved east when the ship is out in the Pacific.
  function whole() {
    const wide=11300,[a,b]=inset(),s=model?.flagship,far=project(0,150)[0],mid=s?.x>far||(MOUTH[model?.to]??[0])[0]>far?project(0,190)[0]:project(0,28)[0]
    scale=Math.max(fit,canvas.clientWidth/wide*(small()?2.6:.985)); look(small()&&s?s.x:mid,TOP+SY*.47)
  }
  function frame(box) {
    if(!box) return whole()
    const [x0,y0,x1,y1]=box
    const [a,b]=inset(),w=canvas.clientWidth-60,h=canvas.clientHeight-a-b-30
    scale=Math.max(fit,Math.min(9,Math.min(w/(x1-x0),h/(y1-y0))))
    // A small sheet cannot show the whole home sea legibly, so it closes in on the leg ahead.
    const lane=model?.paths[model.style]
    if(small()&&x1-x0<=WIDTH&&lane?.every(p=>p[0]>=x0&&p[0]<=x1&&p[1]>=y0&&p[1]<=y1)) {
      const xs=lane.map(p=>p[0]),ys=lane.map(p=>p[1]),[l,r,t,b]=[Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)]
      scale=Math.max(scale,Math.min(canvas.clientWidth/250,(w-60)/(r-l),h/(b-t))); return look((l+r)/2,(t+b)/2)
    }
    look((x0+x1)/2,(y0+y1)/2)
  }
  function draw() {
    if(!model||!canvas.clientWidth) return
    const {world:w,names,to,paths,style,flagship,seen,note,when,font,title,marks,seas,shores=[]}=model
    const W=canvas.clientWidth,H=canvas.clientHeight,near=scale>.55,[left,top]=on(X0,TOP),phone=small()
    hits=[]
    g.setTransform(px(),0,0,px(),0,0)
    const paper=g.createPattern(skin,'repeat')
    // Paper runs on past the edge of the drawn sheet, a little darker there.
    g.save(); g.translate(ox%512,oy%512); g.fillStyle=paper; g.fillRect(-512,-512,W+1024,H+1024); g.restore(); g.fillStyle='#8a4f1e2e'; g.fillRect(0,0,W,H)
    g.save(); g.translate(ox%512,oy%512); g.fillStyle=paper; g.fillRect(left-ox%512-9,top-oy%512-9,SX*scale+18,SY*scale+18); g.restore()
    g.save(); g.beginPath(); g.rect(left,top,SX*scale,SY*scale); g.clip()
    g.fillStyle='#5b9aa338'; g.fillRect(0,0,W,H)
    const plot=(land,line)=>{
      for(const [width,alpha] of [[9,'18'],[5,'2a'],[2.2,'48']]) { g.strokeStyle='#2f6b75'+alpha; g.lineWidth=near?width:width*.8/scale; g.lineJoin='round'; g.stroke(land) }
      g.fillStyle='#f3e0b4'; g.fill(land)
      // Land keeps the grain of the sheet, with a warm wash along the coast.
      g.save(); g.clip(land); g.save(); g.setTransform(px(),0,0,px(),0,0); g.translate(ox%512,oy%512); g.globalAlpha=.85; g.fillStyle=paper; g.fillRect(-512,-512,W+1024,H+1024); g.restore()
      for(const [width,alpha] of [[16,'16'],[7,'24']]) { g.strokeStyle='#8a4f1e'+alpha; g.lineWidth=width/scale*(near?1.5:.7); g.stroke(land) }
      g.restore(); g.strokeStyle=INK; g.lineWidth=line/scale; g.stroke(land)
    }
    g.save(); g.translate(ox,oy); g.scale(scale,scale)
    // Rhumb lines from compass roses, as on a portolan chart.
    g.strokeStyle='#8c7a5630'; g.lineWidth=.7/scale; g.beginPath()
    for(const [x,y] of ROSES) { const far=inAdriatic(x,y)?600:3400; if(near===inAdriatic(x,y)) for(let i=0;i<32;i++) { const a=i/16*Math.PI; g.moveTo(x,y); g.lineTo(x+Math.cos(a)*far,y+Math.sin(a)*far) } }
    g.stroke()
    plot(globe,near?1.15:.8)
    if(near) {
      // The surveyed Adriatic replaces the coarse outline inside its own frame. The wash along the frame itself stays outside the cut.
      const inset=Math.max(7,14/scale)
      g.save(); g.beginPath(); g.rect(inset,inset,WIDTH-2*inset,HEIGHT-2*inset); g.clip()
      g.save(); g.scale(1/scale,1/scale); g.fillStyle=paper; g.fillRect(0,0,WIDTH*scale,HEIGHT*scale); g.fillStyle='#5b9aa338'; g.fillRect(0,0,WIDTH*scale,HEIGHT*scale); g.restore()
      plot(fine,1.15); g.restore()
    }
    // Known raider waters are common talk, so everyone sees the hatching.
    g.save(); g.beginPath()
    for(const {at,r} of RAIDER_WATERS) { g.moveTo(at[0]+r,at[1]); g.arc(...at,r,0,7) }
    g.clip(); g.setTransform(px(),0,0,px(),0,0); g.beginPath()
    for(let i=-H;i<W;i+=near?9:6) { g.moveTo(i,H); g.lineTo(i+H,0) }
    g.strokeStyle='#9c33246b'; g.lineWidth=.9; g.stroke(); g.restore()
    g.restore()
    ice(w)
    shoals(w,near)
    // Wind arrows at even spacing on the page, so the great belts can be read at world scale.
    const gap=near?Math.max(44,30*scale):phone?42:54,x0=(ox%gap+gap)%gap,y0=(oy%gap+gap)%gap
    for(let sx=x0;sx<W;sx+=gap) for(let sy=y0;sy<H;sy+=gap) {
      const x=(sx-ox)/scale,y=(sy-oy)/scale
      if(!isSea(x,y)||frozen(w.hour,x,y)) continue
      const air=wind(w,x,y),l=Math.min(near?17:12,4+air.knots*(near?.42:.36))
      g.save(); g.translate(sx,sy); g.rotate(air.from+Math.PI)
      g.strokeStyle=air.knots>27?'#a5321f':near?'#2b5f6d9c':'#2b5f6d78'; g.lineWidth=air.knots>27?2:1.2
      g.beginPath(); g.moveTo(0,l); g.lineTo(0,-l); g.moveTo(-3.5,-l+5); g.lineTo(0,-l); g.lineTo(3.5,-l+5); g.stroke(); g.restore()
    }
    for(const [id,path] of Object.entries(paths||{})) {
      g.beginPath(); path.forEach((p,i)=>g[i&&!jump(p,path[i-1])?'lineTo':'moveTo'](...on(...p)))
      g.setLineDash(id===style?[]:[4,6]); g.lineWidth=id===style?3:1.5; g.strokeStyle=id===style?'#a8351f':'#6b51339c'; g.stroke()
    }
    g.setLineDash([])
    g.textAlign='center'; g.textBaseline='middle'
    for(const [id,at] of Object.entries(SITES)) {
      const [x,y]=on(...at)
      if(w.found[id]) star(x,y,5,'#2b5f6d')
      else if(FAR.includes(id)) { g.font=`italic 600 ${near?17:13}px ${font}`; g.fillStyle='#2b5f6dc0'; g.fillText('?',x,y) }
    }
    const right=Math.min(W,left+SX*scale),foot=Math.min(H-(phone?0:86),top+SY*scale),edge=Math.max(0,left)
    const taken=[[edge,foot-64,edge+150,foot]],free=b=>b[0]>2&&b[2]<W-2&&!taken.some(o=>b[0]<o[2]&&b[2]>o[0]&&b[1]<o[3]&&b[3]>o[1])
    const order=w.ports.map(p=>p.id).sort((a,b)=>(b===to)-(a===to)||(b===flagship?.port)-(a===flagship?.port)||marks.includes(b)-marks.includes(a)||PORTS[b].pop-PORTS[a].pop)
    const spots=order.map(id=>[id,...on(...MOUTH[id])]).filter(([,x,y])=>x>-20&&y>-20&&x<W+20&&y<H+20)
    const dot=near?6.5:phone?4.2:5
    // Places to search: a red cross. A click near one sets the course on it exactly.
    for(const at of [w.story.stage===1&&WRECK,w.cache].filter(Boolean)) {
      const [x,y]=on(...at),r=9; taken.push([x-r-3,y-r-3,x+r+3,y+r+3]); hits.push({x,y,r:phone?24:20,at})
      g.lineCap='round'
      for(const [ink,wide] of [['#f6e6c3',8],['#a8241a',4]]) { g.strokeStyle=ink; g.lineWidth=wide; g.beginPath(); g.moveTo(x-r,y-r); g.lineTo(x+r,y+r); g.moveTo(x+r,y-r); g.lineTo(x-r,y+r); g.stroke() }
      g.lineCap='butt'
    }
    // Shores already surveyed: a peg with a strip of cloth.
    for(const [id,at] of shores) {
      const [x,y]=on(...at); taken.push([x-7,y-12,x+9,y+4])
      g.strokeStyle=INK; g.lineWidth=1.8; g.beginPath(); g.moveTo(x-4,y+3); g.lineTo(x-4,y-12); g.stroke(); g.fillStyle='#2f6a55'; g.beginPath(); g.moveTo(x-4,y-12); g.lineTo(x+8,y-8.5); g.lineTo(x-4,y-5); g.fill()
      hits.push({x,y,r:13,shore:id})
    }
    for(const [,x,y] of spots) taken.push([x-dot,y-dot,x+dot,y+dot])
    for(const [id,x,y] of spots) {
      const chosen=to===id,mine=w.ships.filter(s=>s.owner==='you'&&s.port===id).length,known=Boolean(w.reports.you[id])
      g.beginPath(); g.arc(x,y,chosen?dot+2.5:dot,0,7); g.fillStyle=FLAGS[w.ports.find(p=>p.id===id).flag]; g.globalAlpha=known?1:.45; g.fill(); g.globalAlpha=1
      g.lineWidth=chosen?3:1.5; g.strokeStyle=chosen?'#fff2c6':INK; g.stroke()
      if(chosen) { g.beginPath(); g.arc(x,y,dot+6,0,7); g.lineWidth=2; g.strokeStyle='#a8351f'; g.stroke() }
      // A closed port is ringed by the ships that watch it.
      if(w.siege?.port===id||w.cordons.some(c=>c.port===id)) { g.strokeStyle='#8f1f12'; g.lineWidth=2.2; for(let i=0;i<4;i++) { const a=i*Math.PI/2+.35; g.beginPath(); g.arc(x,y,dot+5,a,a+.9); g.stroke() } }
      if(marks.includes(id)) { const m=phone?5:4.5; g.save(); g.translate(x,y-dot-m-5); g.rotate(Math.PI/4); g.fillStyle='#a8351f'; g.fillRect(-m,-m,2*m,2*m); g.strokeStyle='#fff2c6'; g.lineWidth=1.5; g.strokeRect(-m,-m,2*m,2*m); g.restore() }
      // At world scale the Adriatic is one cluster, so only the port in play is named there.
      if(near||PORTS[id].sea!=='adriatic'||chosen||id===flagship?.port) {
      const size=near?(phone?14:17):phone?12.5:15,label=names(id)
      g.font=`600 ${size}px ${font}`
      const wide=g.measureText(label).width,reach=dot+7,h=size*.62
      const tries=[['left',x+reach,y],['right',x-reach,y],['center',x,y+reach+h*.8],['center',x,y-reach-h*.8]]
      if(['ancona','bari'].includes(id)) tries.unshift(tries.splice(1,1)[0])
      for(const [align,tx,ty] of tries) {
        const at=align==='left'?tx:align==='right'?tx-wide:tx-wide/2,box=[at-2,ty-h,at+wide+2,ty+h]
        if(!free(box)) continue
        taken.push(box)
        g.textAlign=align; g.lineWidth=4; g.lineJoin='round'; g.strokeStyle='#f6e6c3d9'; g.strokeText(label,tx,ty); g.fillStyle=known?INK:'#5a4022d0'; g.fillText(label,tx,ty)
        break
      }
      }
      if(mine) { g.beginPath(); g.arc(x-dot-2,y-dot-2,3.6,0,7); g.fillStyle='#a8351f'; g.fill() }
      hits.push({x,y,r:phone?24:near?20:13,port:id})
    }
    // Depths stand beside their shoals, clear of the ports.
    if(scale>=.1) for(const [id,p] of Object.entries(PASSAGES)) {
      if(p.fine&&!near) continue
      const line=p.line??p.bar,known=w.charts[id],[x,y]=on(...line[line.length>>1]),label=known?String(known.feet):'?'
      g.font=`700 ${near?16:14}px ${font}`; g.textAlign='center'; g.textBaseline='middle'
      const half=Math.max(10,g.measureText(label).width/2+6)
      for(const [dx,dy] of [[0,0],[0,-24],[0,24],[-28,0],[28,0],[-26,22],[26,22],[26,-22],[-26,-22]]) {
        const box=[x+dx-half,y+dy-10,x+dx+half,y+dy+10]
        if(!free(box)) continue
        taken.push(box); g.beginPath(); g.roundRect(box[0],box[1],half*2,20,9); g.fillStyle='#f6e6c3'; g.fill(); g.strokeStyle=g.fillStyle=known?'#2b5f6d':'#a8351f'; g.lineWidth=1.4; g.stroke(); g.fillText(label,x+dx,y+dy+1); break
      }
    }
    // Names of the seas give way to ports, and are left off where nothing is free.
    if(!near) {
      const size=phone?14:Math.round(Math.min(32,18+scale*80))
      g.font=`${size}px ${title}`; g.textAlign='center'; g.fillStyle='#2f5a63c8'
      for(const [id,at] of Object.entries(SEAS)) {
        const [x,y]=on(...project(...at)),wide=g.measureText(seas(id)).width/2+4,h=size*.55
        for(const [dx,dy] of [[0,0],[0,1.3],[0,-1.3],[0,2.6],[0,-2.6],[3,0],[-3,0],[3,1.3],[-3,1.3]].map(d=>d.map(v=>v*size))) {
          const box=[x+dx-wide,y+dy-h,x+dx+wide,y+dy+h]
          if(!free(box)) continue
          taken.push(box); g.fillText(seas(id),x+dx,y+dy); break
        }
      }
    }
    for(const s of w.ships) if(!s.port&&(s.owner==='you'||s.id===flagship?.id||seen(s))) {
      const [x,y]=on(s.x,s.y),mine=s.owner==='you'||s.id===flagship?.id
      g.save(); g.translate(x,y); g.rotate(s.heading)
      g.fillStyle=s.owner==='raider'?'#1d1b1a':mine?'#a8351f':'#33556b'
      g.beginPath(); g.moveTo(0,-9); g.quadraticCurveTo(6,0,3.5,8); g.lineTo(-3.5,8); g.quadraticCurveTo(-6,0,0,-9); g.fill()
      if(s.id===flagship?.id) { g.strokeStyle='#fff2c6'; g.lineWidth=2; g.stroke() }
      g.restore()
      hits.push({x,y,r:12,ship:s.id})
    }
    g.restore()
    g.strokeStyle=INK; g.lineWidth=1.5; g.strokeRect(left,top,SX*scale,SY*scale); g.lineWidth=.7; g.strokeRect(left-5,top-5,SX*scale+10,SY*scale+10)
    if(cursor) { const [x,y]=on(...cursor); for(const [ink,wide] of [['#fff2c6',6],['#a8351f',2.4]]) { g.strokeStyle=ink; g.lineWidth=wide; g.beginPath(); g.arc(x,y,16,0,7); for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]) { g.moveTo(x+a*11,y+b*11); g.lineTo(x+a*23,y+b*23) } g.stroke() } }
    if(!phone) compass(right-64,Math.max(top,84)+62,36,title)
    // A round number of miles that fits the page.
    const miles=[20,50,100,200,500,1000,2000].find(m=>m*scale>70)??2000,bx=edge+18,by=foot-18
    g.fillStyle='#f1deb5d0'; g.fillRect(bx-9,by-42,Math.max(miles*scale+20,118),54)
    g.strokeStyle=INK; g.fillStyle=INK; g.lineWidth=2; g.beginPath(); g.moveTo(bx,by); g.lineTo(bx+miles*scale,by); g.moveTo(bx,by-5); g.lineTo(bx,by+5); g.moveTo(bx+miles*scale,by-5); g.lineTo(bx+miles*scale,by+5); g.stroke()
    g.font=`14px ${font}`; g.textAlign='left'; g.fillText(note(miles),bx+3,by-12); g.fillText(when,bx+3,by-28)
  }
  // Pack ice while the season lasts: pale floes over the closed water.
  function ice(w) {
    const step=Math.max(26,18*scale*8)
    g.fillStyle='#fbf6e6e0'; g.strokeStyle='#5f8d97'; g.lineWidth=.9
    for(const z of ICE) {
      const [x0,y1]=on(...project(z.south,z.west)),[x1]=on(...project(z.south,z.east)),y0=on(0,TOP)[1]
      for(let y=y0,r=0;y<y1;y+=step*.62,r++) for(let x=x0+(r%2)*step/2;x<x1;x+=step) {
        const p=[(x-ox)/scale,(y-oy)/scale]
        if(x<-20||x>canvas.clientWidth+20||y<-20||y>canvas.clientHeight+20||!frozen(w.hour,...p)||!isSea(...p)) continue
        const k=step*.3; g.beginPath(); g.moveTo(x-k,y); g.lineTo(x-k*.3,y-k*.6); g.lineTo(x+k*.8,y-k*.35); g.lineTo(x+k,y+k*.3); g.lineTo(x-k*.2,y+k*.55); g.closePath(); g.fill(); g.stroke()
      }
    }
  }
  // Shoals are dotted sand, rivers a line of water.
  function shoals(w,near) {
    for(const [id,p] of Object.entries(PASSAGES)) {
      if(Boolean(p.fine)&&!near) continue
      const line=p.line??p.bar,[x,y]=on(...line[line.length>>1])
      if(x<-60||y<-60||x>canvas.clientWidth+60||y>canvas.clientHeight+60) continue
      g.beginPath(); line.forEach((q,i)=>g[i?'lineTo':'moveTo'](...on(...q)))
      g.lineCap='round'; g.lineWidth=p.river?3:near?9:5; g.setLineDash(p.river?[]:[1,near?7:4]); g.strokeStyle=p.river?'#3f8294':'#b0813c'; g.stroke(); g.setLineDash([]); g.lineCap='butt'
    }
  }
  function star(x,y,r,color) { g.fillStyle=color; g.beginPath(); for(let i=0;i<8;i++) { const a=i*Math.PI/4,k=i%2?r*.4:r; g.lineTo(x+Math.sin(a)*k,y-Math.cos(a)*k) } g.fill() }
  function compass(x,y,r,title) {
    g.strokeStyle=INK; g.lineWidth=1; g.beginPath(); g.arc(x,y,r*.72,0,7); g.stroke()
    for(let i=0;i<8;i++) { const a=i*Math.PI/4,k=i%2?r*.62:r; for(const s of [-1,1]) { g.beginPath(); g.moveTo(x,y); g.lineTo(x+Math.sin(a)*k,y-Math.cos(a)*k); g.lineTo(x+Math.sin(a+s*.39)*r*.24,y-Math.cos(a+s*.39)*r*.24); g.closePath(); g.fillStyle=s>0?INK:'#f3e6c4'; g.fill(); g.stroke() } }
    g.fillStyle='#a8351f'; g.font=`${Math.round(r*.55)}px ${title}`; g.textAlign='center'; g.fillText('N',x,y-r-r*.25)
  }
  const fingers=new Map()
  let moved=false
  const spot=e=>{ const b=canvas.getBoundingClientRect(); return [e.clientX-b.left,e.clientY-b.top] }
  function zoom(f,x,y) {
    const next=Math.max(fit,Math.min(9,scale*f)),k=next/scale
    ox=x-(x-ox)*k; oy=y-(y-oy)*k; scale=next
    clamp(); draw()
  }
  canvas.addEventListener('wheel',e=>{ e.preventDefault(); zoom(Math.exp(-.0018*e.deltaY),...spot(e)) },{passive:false})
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
    choose(...spot(e))
  }
  // The nearest mark is meant. A port counts as a little nearer, so it wins over the ships that lie in it, but not over a cross beside it.
  const meant=(x,y)=>{ const away=h=>Math.hypot(h.x-x,h.y-y)-(h.port?6:0); return hits.filter(h=>Math.hypot(h.x-x,h.y-y)<h.r).sort((a,b)=>away(a)-away(b))[0] }
  function choose(x,y) {
    const hit=meant(x,y)
    if(hit?.port) onPort(hit.port)
    else if(hit?.ship) onShip(hit.ship)
    else if(hit?.shore) onShore(hit.shore)
    else if(hit?.at) onSea([...hit.at])
    else { const at=[(x-ox)/scale,(y-oy)/scale]; if(!isSea(...at)) return false; onSea(at) }
    return true
  }
  // The pointer of a captain without a mouse, kept in chart units. One step goes to the next mark that way, a fine step a little over the water.
  let cursor=null
  function step(dx,dy,small) {
    const W=canvas.clientWidth,H=canvas.clientHeight,[above,below]=inset(),start=MOUTH[model.to]??MOUTH[model.flagship?.port]??(model.flagship&&[model.flagship.x,model.flagship.y])
    const inside=([x,y])=>x>20&&x<W-20&&y>above+10&&y<H-below-10
    if(!cursor) { cursor=start&&inside(on(...start))?start:[(W/2-ox)/scale,((H+above-below)/2-oy)/scale]; draw(); return where() }
    const next=()=>{
      const [x,y]=on(...cursor)
      return hits.filter(h=>h.port||h.shore||h.at).map(h=>({h,ahead:(h.x-x)*dx+(h.y-y)*dy,off:Math.abs((h.x-x)*dy)+Math.abs((h.y-y)*dx)})).filter(o=>o.ahead>3&&o.off<o.ahead*1.6).sort((a,b)=>a.ahead+2*a.off-b.ahead-2*b.off)[0]?.h
    }
    const go=h=>{ cursor=[(h.x-ox)/scale,(h.y-oy)/scale] }
    if(small) { const [x,y]=on(...cursor); go({x:x+dx*12,y:y+dy*12}) }
    else {
      let hit=next()
      // Nothing more on this part of the sheet, so the sheet moves.
      if(!hit) { ox-=dx*W*.35; oy-=dy*H*.35; clamp(); draw(); hit=next() }
      if(hit) go(hit)
    }
    const [x,y]=on(...cursor)
    if(!inside([x,y])) { ox+=Math.max(20-x,0)+Math.min(W-20-x,0)+(x<20?W*.3:x>W-20?-W*.3:0); oy+=y<above+10?H*.3:y>H-below-10?-H*.3:0; clamp() }
    // The sheet ends somewhere, and the pointer with it.
    const [u,v]=on(...cursor); go({x:Math.max(8,Math.min(W-8,u)),y:Math.max(8,Math.min(H-8,v))})
    draw()
    return where()
  }
  function where() {
    if(!cursor) return null
    const [x,y]=on(...cursor),b=canvas.getBoundingClientRect()
    return {x:x+b.left,y:y+b.top,hit:meant(x,y)??null,sea:isSea(...cursor)}
  }
  return {extent,show(next,box) { model=next; resize(); frame(box); draw() },frame(box) { resize(); frame(box); draw() },update(next) { model=next; draw() },resize() { resize(); clamp(); draw() },
    step,where,choose:()=>Boolean(cursor)&&choose(...on(...cursor)),forget() { if(cursor) { cursor=null; draw() } },
    zoom(f) { const [x,y]=cursor?on(...cursor):[canvas.clientWidth/2,canvas.clientHeight/2]; zoom(f,x,y) },
    spot(id) { const [x,y]=on(...MOUTH[id]),b=canvas.getBoundingClientRect(); return [x+b.left,y+b.top] }}
}
// The page that shows a whole sea, with a margin.
const extent=sea=>{
  if(sea==='adriatic') return [0,0,WIDTH,HEIGHT]
  const at=PORT_IDS.filter(id=>PORTS[id].sea===sea).map(id=>MOUTH[id]),xs=at.map(p=>p[0]),ys=at.map(p=>p[1])
  return [Math.min(...xs)-260,Math.min(...ys)-200,Math.max(...xs)+260,Math.max(...ys)+200]
}
