// A tiny sculpting tool. Shapes raise a height field, each pixel remembers its material, and one lamp lights the result.
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x))
const hash=(x,y,s)=>{ let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(s,1274126177); h=Math.imul(h^h>>>13,1274126177); return ((h^h>>>16)>>>0)/4294967296 }
// Value noise that repeats every pw by ph cells, so tiles meet without a seam.
export function noise(x,y,seed,pw=1e6,ph=1e6) {
  const i=Math.floor(x),j=Math.floor(y); let f=x-i,g=y-j
  f=f*f*(3-2*f); g=g*g*(3-2*g)
  const at=(a,b)=>hash(((a%pw)+pw)%pw,((b%ph)+ph)%ph,seed)
  return (at(i,j)*(1-f)+at(i+1,j)*f)*(1-g)+(at(i,j+1)*(1-f)+at(i+1,j+1)*f)*g
}
export const WOOD=1,GOLD=2,ENAMEL=3,VELVET=4,WAX=5,DARK=6
const RAMP={
  // Metal takes its colour from what it reflects: shade below, warm room in the middle, bright sky above.
  gold:[[0,[38,18,6]],[.22,[92,50,16]],[.42,[158,100,36]],[.6,[214,158,70]],[.76,[244,206,122]],[.9,[255,238,184]],[1,[255,252,232]]]
}
function ramp(stops,v) { for(let i=1;i<stops.length;i++) if(v<=stops[i][0]) { const [a,p]=stops[i-1],[b,q]=stops[i],k=(v-a)/(b-a); return p.map((c,j)=>c+(q[j]-c)*k) } return stops.at(-1)[1] }

export class Relief {
  // w and h are final pixels. Work happens at s times that size.
  constructor(w,h,s=3) { this.s=s; this.w=w*s; this.h=h*s; this.z=new Float32Array(this.w*this.h); this.m=new Uint8Array(this.w*this.h); this.tint=[[0,0,0],[92,52,28],[0,0,0],[18,66,70],[134,28,30],[150,26,24],[28,17,11]]; this.along=null; this.tile=null }
  each(fn) { const {w,h,s}=this; for(let y=0,k=0;y<h;y++) for(let x=0;x<w;x++,k++) { const r=fn((x+.5)/s,(y+.5)/s,k); if(r) { this.z[k]=r[0]; this.m[k]=r[1] } } return this }
  // Raise a round-topped shape over whatever is there.
  lump(x,y,r,mat=GOLD,base=0,tall=1) {
    const {w,h,s}=this,R=r*s,X=x*s,Y=y*s
    for(let j=Math.max(0,Math.floor(Y-R));j<=Math.min(h-1,Y+R);j++) for(let i=Math.max(0,Math.floor(X-R));i<=Math.min(w-1,X+R);i++) {
      const d=Math.hypot(i+.5-X,j+.5-Y)/R
      if(d<1) { const z=base+Math.sqrt(1-d*d)*r*tall,k=j*w+i; if(z>this.z[k]) { this.z[k]=z; this.m[k]=mat } }
    }
    return this
  }
  // A swelling, tapering stem along points given by at(t), with radius(t).
  stem(at,radius,mat=GOLD,base=0,tall=1,n=260) { for(let i=0;i<=n;i++) { const t=i/n,[x,y]=at(t),r=radius(t); if(r>.15) this.lump(x,y,r,mat,base,tall) } return this }
  // A leaf that curls away from a point: a midrib with fluted lobes.
  leaf(x,y,angle,len,wide,bend=0,mat=GOLD,base=0) {
    const n=Math.ceil(len*2.6)
    for(let i=0;i<=n;i++) {
      const t=i/n,a=angle+bend*t,px=x+Math.cos(angle+bend*t/2)*len*t,py=y+Math.sin(angle+bend*t/2)*len*t
      const half=wide*Math.sin(Math.PI*Math.min(1,.12+t*.88))**.8*(1-.35*t)*(1+.16*Math.sin(t*22))
      for(const side of [-1,1]) for(let q=0;q<=5;q++) { const u=q/5; this.lump(px-Math.sin(a)*side*half*u,py+Math.cos(a)*side*half*u,wide*.2,mat,base+wide*(.55*Math.sin(u*2.6)+.1),.8) }
    }
    return this.stem(t=>[x+Math.cos(angle+bend*t/2)*len*t,y+Math.sin(angle+bend*t/2)*len*t],t=>wide*.17*(1-t*.7),mat,base+wide*.55)
  }
  // A volute: starts at the outside and winds in to a boss.
  volute(cx,cy,r,from,turns,width,mat=GOLD,base=0) {
    this.stem(t=>{ const a=from+turns*Math.PI*2*t,q=r*(1-t)**1.05+width*.55; return [cx+Math.cos(a)*q,cy+Math.sin(a)*q] },t=>width*(.95-.45*t),mat,base,1,420)
    return this.lump(cx,cy,width*1.15,mat,base+width*.2)
  }
  shade() {
    const {w,h,s,z,m,tint}=this,out=new Float32Array(w*h*4)
    const soft=blur(z,w,h,Math.round(5*s)),low=blur(z,w,h,Math.round(1.6*s))
    const L=[-.46,-.62,.64]
    for(let y=0,k=0;y<h;y++) for(let x=0;x<w;x++,k++) {
      const mat=m[k]
      if(!mat) continue
      const px=x/s,py=y/s,q=(i,j)=>{ i=clamp(i,0,w-1); j=clamp(j,0,h-1); const n=j*w+i; return m[n]?z[n]:z[k]-.7 }
      let nx=-(q(x+1,y)-q(x-1,y))*s/2,ny=-(q(x,y+1)-q(x,y-1))*s/2
      // Thrown shadow: anything taller toward the lamp darkens this point.
      let hide=0
      for(let i=1;i<=9;i++) { const X=x+Math.round(L[0]*i*s*.8),Y=y+Math.round(L[1]*i*s*.8); if(X<0||Y<0) break; const over=z[Y*w+X]-z[k]-i*.55; if(over>0) hide=Math.max(hide,Math.min(1,over/2.4)) }
      const hollow=clamp((soft[k]-z[k])*.09+(low[k]-z[k])*.16,0,.6)
      let c
      if(mat===GOLD) {
        const cast=(noise(px/2.2,py/2.2,5)-.5)*.14; nx+=cast; ny+=(noise(px/2.4,py/2.4,8)-.5)*.14
        const l=Math.hypot(nx,ny,1),a=nx/l,b=ny/l,n=1/l,lit=clamp(a*L[0]+b*L[1]+n*L[2])
        const sky=clamp(.42+.5*(-b*.75-a*.5)),hot=Math.pow(clamp(a*-.3+b*-.42+n*.86),46)
        c=ramp(RAMP.gold,clamp((sky*.52+lit*.42+hot*.55)*(1-hollow*1.2)*(1-hide*.5)+(noise(px/9,py/9,4)-.5)*.06))
      } else {
        let grain=0,base=tint[mat]
        if(mat===WOOD||mat===DARK) {
          const dir=this.along?this.along(px,py):0,u=dir?py:px,v=dir?px:py,T=this.tile
          const pu=T?T/40:1e6
          const warp=noise(u/40,v/14,21,pu)*5
          const ring=Math.sin((v+warp)*1.15+noise(u/40,v/5,22,pu)*5),pore=noise(u/(T?T/Math.round(T/13):13),v*1.8,23,T?Math.round(T/13):1e6)
          grain=ring*.075+(pore-.5)*.3+(noise(u/40,v/22,24,pu)-.5)*.22
          ny+=dir?0:(pore-.5)*.22; nx+=dir?(pore-.5)*.22:0
        } else if(mat===VELVET) { grain=(noise(px*1.1,py*1.1,31)-.5)*.14 }
        else if(mat===WAX) { nx+=(noise(px/11,py/9,41)-.5)*.3; ny+=(noise(px/12,py/8,42)-.5)*.3; grain=(noise(px/16,py/12,43)-.5)*.16 }
        const l=Math.hypot(nx,ny,1),a=nx/l,b=ny/l,n=1/l,lit=clamp(a*L[0]+b*L[1]+n*L[2])
        const gloss=mat===VELVET?0:Math.pow(clamp(a*-.26+b*-.4+n*.88),mat===WOOD?22:36)*(mat===WOOD||mat===DARK?.17:.5)
        const k2=(.3+lit*1.12)*(1+grain)*(1-hollow)*(1-hide*.55)
        c=base.map((v,i)=>v*k2+[255,226,180][i]*gloss*(1-hide))
      }
      out[k*4]=c[0]; out[k*4+1]=c[1]; out[k*4+2]=c[2]; out[k*4+3]=1
    }
    // Average down to the final size with premultiplied alpha.
    const W=w/s,H=h/s,data=new Uint8ClampedArray(W*H*4)
    for(let y=0;y<H;y++) for(let x=0;x<W;x++) {
      let r=0,g=0,b=0,a=0
      for(let j=0;j<s;j++) for(let i=0;i<s;i++) { const n=((y*s+j)*w+x*s+i)*4; if(out[n+3]) { r+=out[n]; g+=out[n+1]; b+=out[n+2]; a++ } }
      const o=(y*W+x)*4
      if(a) { data[o]=r/a; data[o+1]=g/a; data[o+2]=b/a; data[o+3]=255*a/(s*s) }
    }
    return {width:W,height:H,data}
  }
}
function blur(src,w,h,r) {
  let a=src
  for(let pass=0;pass<2;pass++) for(const across of [true,false]) {
    const b=new Float32Array(w*h),n=across?w:h,lines=across?h:w,step=across?1:w,jump=across?w:1
    for(let l=0;l<lines;l++) { let sum=0; const at=i=>a[l*jump+clamp(i,0,n-1)*step]; for(let i=-r;i<=r;i++) sum+=at(i); for(let i=0;i<n;i++) { b[l*jump+i*step]=sum/(2*r+1); sum+=at(i+r+1)-at(i-r) } }
    a=b
  }
  return a
}
