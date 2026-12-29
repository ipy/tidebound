// Sculpts the interface's wood and gold into ui/fittings/*.webp. Needs Playwright, whose browser does the encoding.
// Run it only when a shape changes: node scripts/fittings.mjs [name ...]
import {createRequire} from 'node:module'
import {execSync} from 'node:child_process'
import {mkdirSync,writeFileSync} from 'node:fs'
import {Relief,WOOD,GOLD,ENAMEL,WAX,DARK} from './relief.mjs'
const require=createRequire(import.meta.url)
const {chromium}=(()=>{ try { return require('playwright') } catch { return require(execSync('npm root -g').toString().trim()+'/playwright') } })()

const smooth=(a,b,x)=>{ const t=Math.max(0,Math.min(1,(x-a)/(b-a))); return t*t*(3-2*t) }
const round=(d,a,b,rise)=>{ const c=(a+b)/2,r=(b-a)/2,q=(d-c)/r; return Math.abs(q)<1?Math.sqrt(1-q*q)*rise:0 }
// Distance in from the edge of a box, with corners rounded by r.
const inset=(x,y,w,h,r)=>{ const qx=Math.abs(x-w/2)-w/2+r,qy=Math.abs(y-h/2)-h/2+r; return r-(Math.hypot(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0)) }
// Mirrors one corner drawing into all four.
const corners=(w,h,draw)=>{ for(const [a,b] of [[0,0],[1,0],[0,1],[1,1]]) draw((x,y)=>[a?w-x:x,b?h-y:y],(t)=>{ const x=Math.cos(t)*(a?-1:1),y=Math.sin(t)*(b?-1:1); return Math.atan2(y,x) },a!==b?-1:1) }

const pieces={
  // The book frame. Corners are 132 pixels, the middle repeats, everything inside is left clear.
  frame() {
    const N=264+120,r=new Relief(N,N)
    r.along=(x,y)=>Math.min(x,N-x)<Math.min(y,N-y)?1:0
    r.each((x,y)=>{
      const d=inset(x,y,N,N,10)
      if(d<0||d>46) return null
      if(d<7) return [round(d,-1,7,4)+3,GOLD]
      if(d<36) { const u=(d-7)/29; return [3+7*Math.sin(Math.PI*u)**.7-1.6*round(d,17,25,1),WOOD] }
      if(d<39) return [1.5,DARK]
      return [round(d,39,46,3.4)+1,GOLD]
    })
    // Bead course down the middle of the wood.
    for(let i=0;i<N/12;i++) { const p=6+i*12; for(const [x,y] of [[p,21.5],[p,N-21.5],[21.5,p],[N-21.5,p]]) if(p>18&&p<N-18) r.lump(x,y,3.6,GOLD,8.6) }
    corners(N,N,(at,turn,hand)=>{
      const P=(x,y)=>at(x,y),leaf=(x,y,a,l,w,b)=>r.leaf(...P(x,y),turn(a),l,w,b*hand,GOLD,8)
      r.each((x,y,k)=>null)
      // A cartouche plate under the carving hides the mitre.
      const [cx,cy]=P(30,30); r.lump(cx,cy,30,WOOD,2,.42)
      leaf(34,24,0,84,11,.16); leaf(24,34,Math.PI/2,84,11,-.16)
      leaf(38,38,Math.PI/4,42,12,0)
      leaf(26,20,-.5,28,7,.9); leaf(20,26,Math.PI/2+.5,28,7,-.9)
      for(const [x,y,h] of [[66,42,1],[42,66,-1]]) { const [vx,vy]=P(x,y); r.volute(vx,vy,12,turn(h>0?-Math.PI/2:Math.PI),1.5*hand*h,3.6,GOLD,8) }
      const [bx,by]=P(28,28)
      for(let i=0;i<14;i++) { const a=i/14*Math.PI*2; r.lump(bx+Math.cos(a)*15.5,by+Math.sin(a)*15.5,2.6,GOLD,14) }
      r.lump(bx,by,13,ENAMEL,14,.55); r.lump(bx,by,5,GOLD,20,.6)
      for(let i=0;i<8;i++) r.leaf(bx,by,i*Math.PI/4,i%2?8:12,2.4,0,GOLD,20)
    })
    return r
  },
  // A board with a gold edge, used for the nameboard, the purse and small notices.
  board() {
    const W=220,H=132,r=new Relief(W,H)
    r.each((x,y)=>{
      // Each corner is scooped out, as on a ship's nameboard.
      const cx=Math.min(x,W-x),cy=Math.min(y,H-y),scoop=Math.hypot(cx,cy)-19,d=Math.min(cx,cy,scoop)
      if(d<0) return null
      if(d<8) return [round(d,-1,8,4.4)+3,GOLD]
      if(d<11) return [1.4,DARK]
      return [3+smooth(11,18,d)*2.4,WOOD]
    })
    r.tint[WOOD]=[74,40,22]
    corners(W,H,(at,turn,hand)=>{ const [x,y]=at(9,9); r.lump(x,y,7.5,GOLD,3,.8); for(const a of [0,Math.PI/2]) r.leaf(...at(a?14:27,a?27:14),turn(a),24,4.4,(a?-.2:.2)*hand,GOLD,5) })
    return r
  },
  // One repeat of the rail along the foot of the screen.
  rail() {
    const W=240,H=150,r=new Relief(W,H)
    r.tile=W; r.tint[WOOD]=[84,46,25]
    r.each((x,y)=>{
      if(y<4) return null
      if(y<16) return [round(y,3,16,6)+6,GOLD]
      if(y<21) return [2,DARK]
      if(y<34) return [round(y,20,34,6)+3,WOOD]
      if(y<37) return [2,DARK]
      const u=y-37,seam=Math.min(Math.abs(u-60),60)
      return [4+smooth(0,5,u)*2-1.8*(1-smooth(0,2.4,seam)),WOOD]
    })
    // Carved rope lies in the moulding.
    for(let i=0;i<20;i++) r.stem(t=>[i*12-7+t*14,32-t*10],t=>2.7*Math.sin(Math.PI*(.1+t*.8)),GOLD,9,1,30),i===0&&r.stem(t=>[W-7+t*14,32-t*10],t=>2.7*Math.sin(Math.PI*(.1+t*.8)),GOLD,9,1,30)
    return r
  },
  // The round mount for a painted picture.
  medal() {
    const N=208,c=N/2,r=new Relief(N,N)
    r.each((x,y)=>{
      const q=c-2-Math.hypot(x-c,y-c)
      if(q<0) return null
      if(q<9) return [round(q,-2,9,5)+4,GOLD]
      if(q<18) return [2.4,DARK]
      if(q<26) return [round(q,18,26,4.6)+4,GOLD]
      const dish=(q-26)/(c-28)
      return [6-5*Math.sqrt(Math.min(1,dish)),ENAMEL]
    })
    for(let i=0;i<44;i++) { const a=i/44*Math.PI*2,b=a+.115; r.stem(t=>{ const A=a+(b-a)*t*1.25,R=c-19.5+t*9.5-1; return [c+Math.cos(A)*R,c+Math.sin(A)*R] },t=>3.1*Math.sin(Math.PI*(.12+t*.76)),GOLD,4,1,24) }
    return r
  },
  // A walnut key with a thin gold edge.
  key() {
    const W=132,H=84,r=new Relief(W,H)
    r.tint[WOOD]=[104,60,32]
    r.each((x,y)=>{ const d=inset(x,y,W,H,13); if(d<0) return null; if(d<5.5) return [round(d,-1.500,5.5,3.4)+2,GOLD]; if(d<7.5) return [1.2,DARK]; return [2.6+smooth(7.5,15,d)*3.4,WOOD] })
    return r
  },
  // The key held down: sea enamel shows in the gold edge.
  held() {
    const W=132,H=84,r=new Relief(W,H)
    r.each((x,y)=>{ const d=inset(x,y,W,H,13); if(d<0) return null; if(d<5.5) return [round(d,-1.500,5.5,3.4)+3,GOLD]; if(d<8) return [2.2,DARK]; return [1.6-smooth(8,20,d)*1.2,ENAMEL] })
    return r
  },
  // The same key in red lacquer, for the one main order. All three keys share one shape, so that they line up.
  order() {
    const W=132,H=84,r=new Relief(W,H)
    r.each((x,y)=>{ const d=inset(x,y,W,H,13); if(d<0) return null; if(d<5.5) return [round(d,-1.500,5.5,3.4)+2,GOLD]; if(d<7.5) return [1.2,DARK]; return [2.6+smooth(7.5,16,d)*3.8,WAX] })
    corners(W,H,(at,turn,hand)=>{ r.lump(...at(11,11),2.6,GOLD,4); r.leaf(...at(12,11),turn(0),12,2.6,.2*hand,GOLD,4); r.leaf(...at(11,12),turn(Math.PI/2),9,2.6,-.2*hand,GOLD,4) })
    return r
  },
  // A small round gold button with a dark face.
  stud() {
    const N=88,c=N/2,r=new Relief(N,N)
    r.tint[WOOD]=[88,49,27]
    r.each((x,y)=>{ const q=c-1.5-Math.hypot(x-c,y-c); if(q<0) return null; if(q<9) return [round(q,-2,9,5)+3,GOLD]; if(q<11.5) return [1.4,DARK]; return [3+4*Math.sqrt(Math.min(1,(q-11.5)/(c-13))),WOOD] })
    return r
  }
}
const names=process.argv.slice(2),chosen=names.length?names:Object.keys(pieces)
mkdirSync('ui/fittings',{recursive:true})
const browser=await chromium.launch(),page=await browser.newPage()
for(const name of chosen) {
  const {width,height,data}=pieces[name]().shade()
  const out=await page.evaluate(async([w,h,raw])=>{
    const bytes=Uint8ClampedArray.from(atob(raw),c=>c.charCodeAt(0)),c=new OffscreenCanvas(w,h)
    c.getContext('2d').putImageData(new ImageData(bytes,w,h),0,0)
    const blob=await c.convertToBlob({type:'image/webp',quality:.74}),b=new Uint8Array(await blob.arrayBuffer())
    let s=''; for(const x of b) s+=String.fromCharCode(x)
    return btoa(s)
  },[width,height,Buffer.from(data.buffer).toString('base64')])
  writeFileSync(`ui/fittings/${name}.webp`,Buffer.from(out,'base64'))
  console.log(name,`${width}x${height}`,(out.length*.75/1024).toFixed(1)+' KB')
}
await browser.close()
