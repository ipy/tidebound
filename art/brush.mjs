// The brush: lays a rendered picture down again in opaque paint, as a gouache painter would.
// Broad strokes come first and small ones only where the broad ones miss the form. Each stroke follows the shape under it
// and ends where the color changes. No line, no grain. See docs/drawn-scene.md, "The brush".
import {randomSource} from '../ui/kit.mjs'

const clamp=(v,a,b)=>v<a?a:v>b?b:v
// Three box passes stand in for a bell curve.
function blur(src,W,H,n,sigma) {
  const r=Math.max(1,Math.round(Math.sqrt(sigma*sigma+.25)-.5)),k=1/(2*r+1); let a=Float32Array.from(src),b=new Float32Array(src.length)
  if(sigma<.5) return a
  const w=W*n,sum=new Float64Array(w)
  for(let pass=0;pass<3;pass++) {
    for(let y=0;y<H;y++) { const o=y*w; for(let c=0;c<n;c++) { let s=0; for(let x=-r;x<=r;x++) s+=a[o+clamp(x,0,W-1)*n+c]; for(let x=0;x<W;x++) { b[o+x*n+c]=s*k; s+=a[o+(x+r+1<W?x+r+1:W-1)*n+c]-a[o+(x>r?x-r:0)*n+c] } } }
    // Down the page whole rows are summed at once, in the order they lie in memory.
    sum.fill(0); for(let y=-r;y<=r;y++) { const o=clamp(y,0,H-1)*w; for(let x=0;x<w;x++) sum[x]+=b[o+x] }
    for(let y=0;y<H;y++) { const o=y*w,p=(y+r+1<H?y+r+1:H-1)*w,q=(y>r?y-r:0)*w; for(let x=0;x<w;x++) { a[o+x]=sum[x]*k; sum[x]+=b[p+x]-b[q+x] } }
  }
  return a
}
// Which way the form runs at every place: along edges, never across them. strong is 0 on a flat wash.
function grain(src,W,H,fine,wide) {
  const tensor=new Float32Array(W*H*3),p=blur(src,W,H,3,fine)
  for(let y=1;y<H-1;y++) for(let x=1;x<W-1;x++) { const i=y*W+x; let e=0,f=0,g=0; for(let c=0;c<3;c++) { const u=p[(i+1)*3+c]-p[(i-1)*3+c],v=p[(i+W)*3+c]-p[(i-W)*3+c]; e+=u*u; f+=u*v; g+=v*v } tensor.set([e,f,g],i*3) }
  const near=blur(tensor,W,H,3,fine*2),far=blur(tensor,W,H,3,wide),way=new Float32Array(W*H*2)
  for(let i=0;i<W*H;i++) {
    const e=near[i*3]+far[i*3]*.15+1e-7,f=near[i*3+1]+far[i*3+1]*.15,g=near[i*3+2]+far[i*3+2]*.15,a=.5*Math.atan2(2*f,e-g)+Math.PI/2,s=Math.hypot(e-g,2*f)/(e+g)
    way[i*2]=a; way[i*2+1]=s*Math.min(1,(e+g)*4e3)
  }
  return way
}
// Gathers color into planes: every place takes the calmest of the eight wedges around it, stretched along the form.
function planes(src,W,H,way,R) {
  const out=new Float32Array(src.length),N=8,m=new Float32Array(N*4),v=new Float32Array(N),spots=[],skip=Math.max(1,R/6)
  for(let y=-R;y<=R;y+=skip) for(let x=-R;x<=R;x+=skip) { const d=Math.hypot(x,y)/R; if(d<=1) spots.push([x,y,Math.exp(-2*d*d),Math.atan2(y,x)/6.28318*N+N]) }
  for(let y=0;y<H;y++) for(let x=0;x<W;x++) {
    const i=y*W+x,s=way[i*2+1],a=way[i*2],l=1+.9*s,t=1/(1+.9*s),u=Math.cos(a),w=Math.sin(a); m.fill(0); v.fill(0)
    for(const [p,q,k,turn] of spots) {
      const e=p*l,f=q*t,j=clamp(Math.round(y+e*w+f*u),0,H-1)*W+clamp(Math.round(x+e*u-f*w),0,W-1),b=turn|0,part=turn-b,A=src[j*3],B=src[j*3+1],C=src[j*3+2],L=A*A+B*B+C*C
      for(let z=0;z<2;z++) { const o=(b+z)%N,g=k*(z?part:1-part); m[o*4]+=g*A; m[o*4+1]+=g*B; m[o*4+2]+=g*C; m[o*4+3]+=g; v[o]+=g*L }
    }
    let T=0,A=0,B=0,C=0
    for(let o=0;o<N;o++) { const n=m[o*4+3],a=m[o*4]/n,b=m[o*4+1]/n,c=m[o*4+2]/n,d=Math.max(0,v[o]/n-a*a-b*b-c*c),g=1/(1+(d*900)**4); T+=g; A+=g*a; B+=g*b; C+=g*c }
    out[i*3]=A/T; out[i*3+1]=B/T; out[i*3+2]=C/T
  }
  return out
}
// The palette: shade leans to violet blue, light to warm cream, and the middle tones carry the color.
function palette(src,cool,rich) {
  for(let i=0;i<src.length;i+=3) {
    const l=src[i]*.3+src[i+1]*.59+src[i+2]*.11,dark=(1-clamp(l/.42,0,1))**1.4*cool,lit=clamp((l-.55)/.45,0,1)*cool,k=1+rich*Math.sin(clamp(l,0,1)*Math.PI),tint=[dark*.045+lit*.03,dark*.03+lit*.012,dark*.15-lit*.035]
    // Raw pigments are broken: grass leans to olive, water to grey, and the loudest hue gives way first.
    let A=src[i],B=src[i+1],C=src[i+2]; const leaf=Math.max(0,B-Math.max(A,C)),sea=Math.max(0,Math.min(B,C)-A); A+=leaf*.3+sea*.16; B-=leaf*.14; C-=sea*.05
    const loud=Math.max(A,B,C)-Math.min(A,B,C),calm=k/(1+.42*loud*loud); [A,B,C].forEach((v,c)=>{ src[i+c]=clamp(l+(v-l)*calm+tint[c],0,1) })
  }
}
// layers: [half width of the brush, how far the paint may be off before a stroke is laid, longest stroke in widths]
export const LAYERS=[[34,.03,6],[17,.04,7],[8,.055,8],[4,.075,9]]
export function brush(pixels,W,H,{layers=LAYERS,seed=7,lively=.03,rest=0,plane=3,keep=1,cool=.7,rich=.16}={}) {
  let src=new Float32Array(W*H*3); const r=randomSource(seed); for(let i=0;i<W*H;i++) for(let c=0;c<3;c++) src[i*3+c]=pixels[i*4+c]/255
  // Fine rigging and faces are painted from the picture itself, all the rest from its planes.
  const flat=planes(src,W,H,grain(src,W,H,1.6,10),plane),busy=new Float32Array(W*H); for(let i=0;i<W*H;i++) busy[i]=Math.abs(src[i*3]-flat[i*3])+Math.abs(src[i*3+1]-flat[i*3+1])+Math.abs(src[i*3+2]-flat[i*3+2])
  const dense=blur(busy,W,H,1,3); for(let i=0;i<W*H;i++) { const k=clamp((dense[i]-.1)/.16,0,1); for(let c=0;c<3;c++) flat[i*3+c]+=(src[i*3+c]-flat[i*3+c])*k }
  src=flat; palette(src,cool,rich)
  const page=blur(src,W,H,3,layers[0][0]*.8),mask=new Float32Array(W*H),shade=new Float32Array(W*H),way=grain(src,W,H,1.6,14)
  for(const [half,miss,long] of layers) {
    const ref=blur(src,W,H,3,half*.38),step=Math.max(2,half*.8),spots=[]
    const off=i=>Math.abs(page[i*3]-ref[i*3])+Math.abs(page[i*3+1]-ref[i*3+1])+Math.abs(page[i*3+2]-ref[i*3+2])
    for(let gy=0;gy<H;gy+=step) for(let gx=0;gx<W;gx+=step) {
      let worst=0,at=-1,sum=0,n=0; const skip=Math.max(1,step/5|0)
      for(let y=gy|0;y<Math.min(H,gy+step);y+=skip) for(let x=gx|0;x<Math.min(W,gx+step);x+=skip) { const i=y*W+x,d=off(i); sum+=d; n++; if(d>worst) { worst=d; at=i } }
      if(at>=0&&(sum/n>miss||half===layers[0][0])) spots.push(at)
    }
    for(let i=spots.length-1;i>0;i--) { const j=r()*(i+1)|0; [spots[i],spots[j]]=[spots[j],spots[i]] }
    for(const at of spots) stroke(at,half,long,ref,off)
  }
  // The finest brush of all: what the strokes missed, a tile, a face, a rope, is drawn over them as it is. Calm surfaces keep the strokes.
  if(keep) { const miss=new Float32Array(W*H); for(let i=0;i<W*H;i++) miss[i]=Math.abs(page[i*3]-src[i*3])+Math.abs(page[i*3+1]-src[i*3+1])+Math.abs(page[i*3+2]-src[i*3+2]); const wide=blur(miss,W,H,1,2.4); for(let i=0;i<W*H;i++) { const t=clamp((Math.max(wide[i],miss[i]*.7)-.035)/.08,0,1),k=(.3+.7*t*t*(3-2*t))*keep; for(let c=0;c<3;c++) page[i*3+c]+=(src[i*3+c]-page[i*3+c])*k } }
  const out=new Uint8ClampedArray(W*H*4); for(let i=0;i<W*H;i++) { for(let c=0;c<3;c++) out[i*4+c]=page[i*3+c]*255; out[i*4+3]=255 }
  return out
  function stroke(at,half,long,ref,off) {
    const color=[ref[at*3],ref[at*3+1],ref[at*3+2]],line=[]
    // Both ways from the middle, so that the place that needed the paint gets it.
    for(const side of [1,-1]) {
      let x=at%W,y=at/W|0,dx=0,dy=0; const part=[]
      for(let l=0;l<half*long/2;l++) {
        const i=clamp(y|0,0,H-1)*W+clamp(x|0,0,W-1),strong=way[i*2+1]; let a=way[i*2]*strong+(1-strong)*rest,u=Math.cos(a),v=Math.sin(a)
        if(l===0) { dx=u*side; dy=v*side } else if(u*dx+v*dy<0) { u=-u; v=-v }
        if(l>0) { dx=dx*.8+u*.2; dy=dy*.8+v*.2; const n=Math.hypot(dx,dy)||1; dx/=n; dy/=n }
        x+=dx; y+=dy; if(x<-half||y<-half||x>=W+half||y>=H+half) break
        const j=clamp(y|0,0,H-1)*W+clamp(x|0,0,W-1),d=Math.abs(ref[j*3]-color[0])+Math.abs(ref[j*3+1]-color[1])+Math.abs(ref[j*3+2]-color[2])
        if(l>half&&d>off(j)+.02) break
        if(d>.22) break
        part.push([x,y,dx*side,dy*side])
      }
      if(side>0) line.push(...part); else line.unshift(...part.reverse())
    }
    if(line.length<2) return
    const lift=(r()-.5)*2*lively,warm=(r()-.5)*lively,tint=[color[0]+lift+warm,color[1]+lift,color[2]+lift-warm],n=Math.ceil(half*2/.7),hair=new Float32Array(n+1),deep=new Float32Array(n+1)
    let h=r(); for(let i=0;i<=n;i++) { h=h*.6+r()*.4; hair[i]=h; deep[i]=(h-.5)*lively*2.2 }
    const touched=[],L=line.length,cap=Math.min(half*1.1,L*.3)
    for(let l=0;l<L;l++) {
      const [x,y,u,v]=line[l],from=Math.min(l,L-1-l)/cap,wide=half*(from<1?Math.sqrt(1-(1-from)**2)*.75+.25:1),dry=clamp((l/L-.72)/.28,0,1)
      for(let i=0;i<=n;i++) {
        const o=(i/n*2-1),d=o*wide,px=Math.round(x-v*d),py=Math.round(y+u*d); if(px<0||py<0||px>=W||py>=H) continue
        const j=py*W+px,edge=clamp((1-Math.abs(o))*wide*.8,0,1),a=edge*(.93-.7*dry*clamp((hair[i]-.42)*4,0,1))
        if(!mask[j]) touched.push(j); if(a>mask[j]) { mask[j]=a; shade[j]=deep[i] }
      }
    }
    for(const j of touched) { const a=mask[j]; for(let c=0;c<3;c++) page[j*3+c]+=(tint[c]+shade[j]-page[j*3+c])*a; mask[j]=0 }
  }
}
