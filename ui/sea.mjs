// Open water: the passage view over the real coastline and the engagement view.
import * as T from 'three'
import {SWELLS,chance} from './ink.mjs'
import {COAST,WIDTH,HEIGHT} from '../sim/region/coast.mjs'
import {PORTS,PORT_IDS,ADRIATIC} from '../sim/region/data.mjs'
import {MOUTH,landShare,atlas,X0,Y0,CW,CH,GCOLS,GROWS} from '../sim/region/nav.mjs'
import {vessel,reach} from './ship.mjs'
import {paintedMeshes} from './paint.mjs'
import {randomSource,kit} from './kit.mjs'
import {STYLES,HOMES,DESIGNS,barn} from './abroad.mjs'
import {learn,designs,house,storehouse,church} from './dwellings.mjs'
import {sculptor} from './sculpt.mjs'
import {daylight} from './stage.mjs'
import {puffs} from './smoke.mjs'
import {PENNANTS} from './harbor.mjs'

export const OCEAN=5 // miles to a scene unit on the wide world
learn({HOMES,DESIGNS,barn})
const TINY=.3 // towns abroad, against the harbor scale
const RES=2 // raster samples a mile
const W=WIDTH*RES,H=HEIGHT*RES
// Signed distance to the shore in miles, positive on land.
function survey() {
  const c=document.createElement('canvas')
  c.width=W; c.height=H
  const g=c.getContext('2d',{willReadFrequently:true})
  for(const ring of COAST) {
    g.beginPath()
    for(let i=0;i<ring.length;i+=2) g.lineTo(ring[i]*RES/10,ring[i+1]*RES/10)
    g.fill()
  }
  const px=g.getImageData(0,0,W,H).data,D=Math.SQRT2
  const field=inside=>{
    const d=new Float32Array(W*H)
    for(let i=0;i<d.length;i++) { const a=px[i*4+3]/255; d[i]=inside?(a>.99?1e3:a):(a<.01?1e3:1-a) }
    for(let y=1;y<H;y++) for(let x=1;x<W-1;x++) { const i=y*W+x; d[i]=Math.min(d[i],d[i-1]+1,d[i-W]+1,d[i-W-1]+D,d[i-W+1]+D) }
    for(let y=H-2;y>=0;y--) for(let x=W-2;x>0;x--) { const i=y*W+x; d[i]=Math.min(d[i],d[i+1]+1,d[i+W]+1,d[i+W+1]+D,d[i+W-1]+D) }
    return d
  }
  const land=field(true),sea=field(false),out=new Float32Array(W*H)
  for(let i=0;i<out.length;i++) out[i]=(land[i]-sea[i])/RES
  // Surf wears every corner of a coast round.
  for(let pass=0;pass<2;pass++) { const was=out.slice(); for(let y=1;y<H-1;y++) for(let x=1;x<W-1;x++) { const i=y*W+x; out[i]=was[i]*.25+(was[i-1]+was[i+1]+was[i-W]+was[i+W])*.125+(was[i-W-1]+was[i-W+1]+was[i+W-1]+was[i+W+1])*.0625 } }
  // What rounding takes from the small islands is given back.
  return out.map(v=>v+.12)
}
const hash=(x,y)=>{ const n=Math.sin(x*127.1+y*311.7)*43758.5453; return n-Math.floor(n) }
function noise(x,y) {
  const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g)
  return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v
}
function relief(shore) {
  const signed=(x,y)=>{
    const u=Math.max(0,Math.min(W-1.001,x*RES-.5)),v=Math.max(0,Math.min(H-1.001,y*RES-.5)),i=Math.floor(u),j=Math.floor(v),f=u-i,g=v-j,k=j*W+i
    return (shore[k]*(1-f)+shore[k+1]*f)*(1-g)+(shore[k+W]*(1-f)+shore[k+W+1]*f)*g
  }
  const height=(x,y)=>{
    const d=signed(x,y)
    if(d<0) return Math.max(-1.2,d*.55)
    // Karst rises straight from the eastern shore. Italy starts as plain, then hills.
    const east=Math.max(0,Math.min(1,(.797*(x-60)-.603*(y-10))/60))
    const po=x<70&&y<115?.15:1
    const rough=.35+.9*noise(x*.16,y*.16)+.45*noise(x*.5,y*.5)
    const steep=east*Math.min(5.4,d*.62)+(1-east)*Math.min(3.4,Math.max(0,d-5)*.13+d*.05)*po
    // The beach slopes through the water line, so that the line follows the coast and not the corners of the ground.
    return Math.min(.22,d*.5)+steep*rough*Math.min(1,d*1.2)
  }
  return {signed,height}
}
const soil=()=>{
  const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.95})
  material.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float shore;varying float beach;varying vec3 spot;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nspot=position;beach=shore;')
    shader.fragmentShader=`varying vec3 spot;varying float beach;
      float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}
    `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float grain=.5*n2(spot.xz*2.3+spot.y)+.3*n2(spot.xz*7.)+.2*n2(spot.xz*21.);
      // Sand follows the water line itself, so the beach has no corners.
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.81,.65,.38),1.-smoothstep(.55,1.15,beach+(grain-.5)*.8));
      diffuseColor.rgb*=.66+.62*grain;`)
  }
  return material
}
function terrain(ground) {
  const group=new T.Group(),STEP=.625,CHUNK=40,material=soil()
  const scrub=new T.Color(0x7d8c4a),wood=new T.Color(0x4f6e3d),rock=new T.Color(0xd3c6ac),field=new T.Color(0xc4ae62),tone=new T.Color()
  const n=Math.round(CHUNK/STEP)
  for(let cy=0;cy<HEIGHT;cy+=CHUNK) for(let cx=0;cx<WIDTH;cx+=CHUNK) {
    let useful=false
    const pos=[],col=[],shore=[],index=[]
    for(let j=0;j<=n;j++) for(let i=0;i<=n;i++) {
      const x=cx+i*STEP,y=cy+j*STEP,h=ground.height(x,y),d=ground.signed(x,y)
      if(d>-.8&&d<70) useful=true
      pos.push(x,h,y)
      const slope=Math.abs(ground.height(x+.6,y)-h)+Math.abs(ground.height(x,y+.6)-h)
      const lowland=Math.max(0,1-h/1.1),patch=noise(x*.33+9,y*.33)
      tone.copy(scrub).lerp(wood,patch).lerp(field,lowland*(noise(x*.8,y*.8)>.5?.75:.35)).lerp(rock,Math.min(1,slope*.55+Math.max(0,h-3)*.22))
      shore.push(d/.6)
      col.push(tone.r,tone.g,tone.b)
    }
    if(!useful) continue
    for(let j=0;j<n;j++) for(let i=0;i<n;i++) {
      const a=j*(n+1)+i,b=a+1,c=a+n+1,e=c+1
      if(Math.max(pos[a*3+1],pos[b*3+1],pos[c*3+1],pos[e*3+1])>-.45) index.push(a,c,b,b,c,e)
    }
    if(!index.length) continue
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
    geo.setAttribute('shore',new T.Float32BufferAttribute(shore,1))
    geo.setIndex(index)
    geo.computeVertexNormals()
    group.add(new T.Mesh(geo,material))
  }
  return group
}
// A town as one mesh, drawn at the scale of the sea.
function settlement(k,name) { const m=k.finish(name); m.scale.setScalar(TINY); m.castShadow=m.receiveShadow=false; return m }
function towns(ground,art,ids=ADRIATIC) {
  const anchors=[],taken=[],built=[],random=randomSource(42)
  for(const id of ids) {
    const [mx,my]=MOUTH[id]
    // Look inland for the first firm ground around the harbor mouth.
    let best=null
    for(let r=1;r<12&&!best;r+=.5) for(let a=0;a<24&&!best;a++) {
      const x=mx+Math.cos(a/24*2*Math.PI)*r,y=my+Math.sin(a/24*2*Math.PI)*r
      if(ground.signed(x,y)>.7) best=[x,y]
    }
    const n=id==='comisa'?4:Math.min(26,Math.round(7+Math.sqrt(PORTS[id].pop)/18))
    let placed=0
    const k=kit(placed+7),s=sculptor(k,{coarse:true})
    for(let i=0;i<400&&placed<n;i++) {
      const a=random()*2*Math.PI,r=Math.sqrt(random())*(1.4+n*.2)
      const row=Math.round(Math.sin(a)*r/1.25),x=best[0]+(Math.round(Math.cos(a)*r*1.3/1.6)+(row&1)*.35)*1.6,y=best[1]+row*1.25
      if(ground.signed(x,y)<.35||taken.some(([u,v])=>Math.hypot(u-x,v-y)<.95)) continue
      const at=[x/TINY,(ground.height(x,y)-.03)/TINY,y/TINY]
      if(placed===0&&id!=='valona') church(s,...at); else if(placed===1) storehouse(s,'painted',...at); else house(s,'painted',placed%4,...at)
      taken.push([x,y]); placed++
    }
    built.push(settlement(k,'town:'+id))
  }
  // Groves near the shore give the coast a readable scale.
  for(let tries=0,n=0;n<9000&&tries<120000;tries++) {
    const x=random()*WIDTH,y=random()*HEIGHT,d=ground.signed(x,y)
    if(d<.45||d>17||noise(x*.33+9,y*.33)<.42) continue
    if(taken.some(([u,v])=>Math.abs(u-x)<1&&Math.abs(v-y)<1)) continue
    anchors.push({kind:random()>.4?'olive':'cypress',x,y:ground.height(x,y)-.04,z:y,width:.55+random()*.5,action:'town',tint:[0xffffff,0xe3ead0,0xd2dfc4][n%3]})
    n++
  }
  anchors.sort((a,b)=>a.z-b.z)
  return [...built,...paintedMeshes(anchors,art)]
}
// The wide world. Relief follows the same quarter-degree cells the ships steer by, so a coast on
// screen is always a coast in the simulation. Chunks appear around the ship as it sails.
const CLIMATES={
  wet:{low:0x8c9c55,high:0x547440,rock:0x99946f,tree:0xcfe0a0,chance:.75},
  dry:{low:0xd9b877,high:0xc09a5e,rock:0xb98d5e,tree:0xd8d494,chance:.08},
  mild:{low:0x93984e,high:0x5c7a43,rock:0xc9bb9e,tree:0xe3ead0,chance:.45},
  cold:{low:0x7f9a57,high:0x4b6d44,rock:0xaeb0a4,tree:0xb9cfae,chance:.55}
}
function climateAt(x,y) {
  const {lat,lon}=atlas(x,y)
  if(lat>47||lat<-42) return CLIMATES.cold
  if((lat>13&&lat<34&&lon>-18&&lon<62)||(lat<-15&&lat>-30&&lon>10&&lon<18)||(lat<-4&&lat>-28&&lon<-69)||(lat>23&&lat<33&&lon<-109)) return CLIMATES.dry
  return Math.abs(lat)<25?CLIMATES.wet:CLIMATES.mild
}
// The common tree of a climate, and the rarer one beside it.
const woods=(c,x,z)=>{ if(c===CLIMATES.cold) return ['fir','broadleaf']; const {lat,lon}=atlas(x*OCEAN,z*OCEAN); return c===CLIMATES.wet||lat<28||lon<-20||lon>46||lat>45.6?['broadleaf','broadleaf']:['olive','cypress'] }
// One tiling grain shared by terrain and water, so the surf follows the drawn coast exactly.
const GRAIN=128,grain=(()=>{ const r=randomSource(9); return new Uint8Array(GRAIN*GRAIN).map(()=>r()*255) })()
const rough=(u,v)=>{ const i=Math.floor(u-.5),j=Math.floor(v-.5),f=u-.5-i,g=v-.5-j,at=(a,b)=>grain[(b&127)*GRAIN+(a&127)]/255; return (at(i,j)*(1-f)+at(i+1,j)*f)*(1-g)+(at(i,j+1)*(1-f)+at(i+1,j+1)*f)*g }
const bend=(x,z)=>[x+(rough(x*.31,z*.31)-.5)*3.4+(rough(x*1.1,z*1.1)-.5)*1.1,z+(rough(z*.31+50,x*.31)-.5)*3.4+(rough(z*1.1+50,x*1.1)-.5)*1.1]
function continents() {
  const N=GCOLS*GROWS,share=new Float32Array(N),deep=new Float32Array(N),line=new Float32Array(N)
  for(let r=0;r<GROWS;r++) for(let c=0;c<GCOLS;c++) share[r*GCOLS+c]=landShare(X0+(c+.5)*CW,Y0+(r+.5)*CH)
  // How far inland a cell lies, as a running mean over three cells each way.
  const blur=(from,to,stride,count,other,jump)=>{ for(let k=0;k<other;k++) { let sum=0; const at=i=>from[k*jump+Math.max(0,Math.min(count-1,i))*stride]; for(let i=-3;i<=3;i++) sum+=at(i); for(let i=0;i<count;i++) { to[k*jump+i*stride]=sum/7; sum+=at(i+4)-at(i-3) } } }
  blur(share,line,1,GCOLS,GROWS,GCOLS); blur(line,deep,GCOLS,GROWS,GCOLS,1)
  const bytes=new Uint8Array(N).map((_,i)=>share[i]*255)
  const map=new T.DataTexture(bytes,GCOLS,GROWS,T.RedFormat)
  map.unpackAlignment=1; map.minFilter=map.magFilter=T.LinearFilter; map.needsUpdate=true
  const blend=(field,x,y)=>{
    const u=Math.max(0,Math.min(GCOLS-1.001,(x-X0)/CW-.5)),v=Math.max(0,Math.min(GROWS-1.001,(y-Y0)/CH-.5)),c=Math.floor(u),r=Math.floor(v),f=u-c,g=v-r,k=r*GCOLS+c
    return (field[k]*(1-f)+field[k+1]*f)*(1-g)+(field[k+GCOLS]*(1-f)+field[k+GCOLS+1]*f)*g
  }
  // Scene units in, scene units out.
  const signed=(x,z)=>{ const [u,v]=bend(x,z); return (blend(share,u*OCEAN,v*OCEAN)-.6)*2.6 }
  const height=(x,z)=>{
    const d=signed(x,z)
    if(d<0) return Math.max(-1.2,d*1.4)
    const inland=Math.max(0,blend(deep,x*OCEAN,z*OCEAN)-.45)
    return Math.min(.6,d*.7)+inland*Math.min(1,d*1.5)*(.5+7*noise(x*.13+40,z*.13)**2+2.2*noise(x*.5,z*.5))
  }
  const fleck=new T.DataTexture(grain,GRAIN,GRAIN,T.RedFormat)
  fleck.wrapS=fleck.wrapT=T.RepeatWrapping; fleck.minFilter=fleck.magFilter=T.LinearFilter; fleck.needsUpdate=true
  return {signed,height,map,fleck}
}
function realm(art) {
  const ground=continents(),group=new T.Group(),painted=new T.Group(),bare=new T.Group(),chunks=new Map(),SIZE=20,STEP=.8,n=Math.round(SIZE/STEP),material=soil()
  group.add(bare,painted)
  const homes=new Map()
  // The firm ground behind a harbor mouth, where its houses stand.
  const settle=id=>{
    const [mx,mz]=MOUTH[id].map(v=>v/OCEAN)
    let best=null
    for(let r=.4;r<9&&!best;r+=.3) for(let a=0;a<32&&!best;a++) { const x=mx+Math.cos(a/16*Math.PI)*r,z=mz+Math.sin(a/16*Math.PI)*r; if(ground.signed(x,z)>.35) best=[x,z] }
    if(best) homes.set(id,best)
    return best
  }
  for(const id of PORT_IDS) if(PORTS[id].sea!=='adriatic') settle(id)
  const tone=new T.Color(),paint=Object.fromEntries(Object.entries(CLIMATES).map(([k,c])=>[k,Object.fromEntries(['low','high','rock'].map(p=>[p,new T.Color(c[p])]))]))
  function build(cx,cz) {
    const x0=cx*SIZE,z0=cz*SIZE,out=[]
    let dry=false
    for(let j=0;j<=6&&!dry;j++) for(let i=0;i<=6&&!dry;i++) if(landShare((x0+i*SIZE/6)*OCEAN,(z0+j*SIZE/6)*OCEAN)>.3) dry=true
    if(!dry) return out
    const pos=[],col=[],shore=[],index=[]
    for(let j=0;j<=n;j++) for(let i=0;i<=n;i++) {
      const x=x0+i*STEP,z=z0+j*STEP,h=ground.height(x,z),d=ground.signed(x,z)
      const kind=Object.keys(CLIMATES).find(k=>CLIMATES[k]===climateAt(x*OCEAN+noise(x*.2,z*.2)*160,z*OCEAN+noise(z*.2,x*.2)*260)),c=paint[kind]
      pos.push(x,h,z)
      tone.copy(c.low).lerp(c.high,Math.min(1,noise(x*.4+9,z*.4)*.9+Math.max(0,h-1)*.12)).lerp(c.rock,Math.max(0,Math.min(1,(h-2.2)*.4)))
      shore.push(d/.26)
      col.push(tone.r,tone.g,tone.b)
    }
    for(let j=0;j<n;j++) for(let i=0;i<n;i++) { const a=j*(n+1)+i,b=a+1,c=a+n+1,e=c+1; if(Math.max(pos[a*3+1],pos[b*3+1],pos[c*3+1],pos[e*3+1])>-.6) index.push(a,c,b,b,c,e) }
    if(!index.length) return out
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3)); geo.setAttribute('color',new T.Float32BufferAttribute(col,3)); geo.setAttribute('shore',new T.Float32BufferAttribute(shore,1)); geo.setIndex(index); geo.computeVertexNormals()
    const mesh=new T.Mesh(geo,material)
    bare.add(mesh); out.push(mesh)
    const random=randomSource((cx*7919+cz*104729)>>>0),anchors=[],taken=[]
    for(const [id,[hx,hz]] of homes) if(Math.floor(hx/SIZE)===cx&&Math.floor(hz/SIZE)===cz) {
      const many=Math.min(16,Math.round(5+Math.sqrt(PORTS[id].pop)/34)),[style,holy]=STYLES[id],k=kit(cx*31+cz),s=sculptor(k,{coarse:true})
      for(let i=0,placed=0;i<300&&placed<many;i++) {
        const a=random()*6.28,r=Math.sqrt(random())*(1+many*.16),row=Math.round(Math.sin(a)*r/1.15),x=hx+(Math.round(Math.cos(a)*r*1.3/1.5)+(row&1)*.35)*1.5,z=hz+row*1.15
        if(ground.signed(x,z)<.16||taken.some(([u,v])=>Math.hypot(u-x,v-z)<.8)) continue
        const at=[x/TINY,(ground.height(x,z)-.03)/TINY,z/TINY]
        if(!placed&&holy==='church') church(s,...at); else if(placed===1) storehouse(s,style,...at); else house(s,style,placed%designs(style),...at)
        if(placed%2) anchors.push({kind:woods(climateAt(x*OCEAN,z*OCEAN),x,z)[0],x:x+.9,y:ground.height(x,z)-.04,z:z+.2,width:.7,action:'town:'+id,tint:0xffffff})
        taken.push([x,z]); placed++
      }
      if(taken.length) { const m=settlement(k,'town:'+id); bare.add(m); out.push(m) }
    }
    for(let i=0;i<150;i++) {
      const x=x0+random()*SIZE,z=z0+random()*SIZE,d=ground.signed(x,z),c=climateAt(x*OCEAN,z*OCEAN)
      if(d<.24||random()>c.chance||noise(x*.33+9,z*.33)<.36||taken.some(([u,v])=>Math.hypot(u-x,v-z)<1)) continue
      anchors.push({kind:woods(c,x,z)[random()>.7?1:0],x,y:ground.height(x,z)-.04,z,width:.55+random()*.55,action:'town',tint:c.tree})
    }
    if(anchors.length) for(const m of paintedMeshes(anchors.sort((a,b)=>a.z-b.z),art)) { painted.add(m); out.push(m) }
    return out
  }
  const drop=key=>{ for(const m of chunks.get(key)??[]) { m.removeFromParent(); m.geometry.dispose(); if(m.material!==material) m.material.dispose() } chunks.delete(key) }
  return {group,painted,map:ground.map,fleck:ground.fleck,
    // A town founded since the last look is built into its stretch of coast. forget() clears those of another game.
    found(id) { const best=settle(id); if(best) drop(best.map(v=>Math.floor(v/SIZE)).join()) },
    forget(id) { const best=homes.get(id); homes.delete(id); if(best) drop(best.map(v=>Math.floor(v/SIZE)).join()) },
    // Nearest missing chunks first. most bounds the work done in one frame.
    around(x,z,most) {
      const cx=Math.floor(x/SIZE),cz=Math.floor(z/SIZE),wanted=[]
      for(let j=-4;j<=4;j++) for(let i=-4;i<=4;i++) if(!chunks.has((cx+i)+','+(cz+j))) wanted.push([i*i+j*j,cx+i,cz+j])
      wanted.sort((a,b)=>a[0]-b[0])
      for(const [,i,j] of wanted.slice(0,most)) chunks.set(i+','+j,build(i,j))
      for(const key of [...chunks.keys()]) {
        const [i,j]=key.split(',').map(Number)
        if(Math.abs(i-cx)<7&&Math.abs(j-cz)<7) continue
        drop(key)
      }
    }}
}
function water(depth) {
  const plane=new T.PlaneGeometry(1,1,150,110)
  plane.rotateX(-Math.PI/2)
  return new T.Mesh(plane,new T.ShaderMaterial({
    uniforms:{time:{value:0},depth:{value:depth},tint:{value:new T.Vector3(1,1,1)},wind:{value:new T.Vector2(1,0)},force:{value:.4},scale:{value:1},coast:{value:1},moon:{value:0},
      extent:{value:new T.Vector2(WIDTH,HEIGHT)},origin:{value:new T.Vector2(0,0)},wide:{value:0},fleck:{value:null},chance:{value:chance()}},
    vertexShader:`uniform float time,force,scale; uniform vec2 wind; varying vec3 p;
      void main(){ vec4 w=modelMatrix*vec4(position,1.); float a=dot(w.xz,wind)/scale;
        w.y=scale*(.02+.09*force)*(sin(a*2.1-time*1.3)+.5*sin(a*3.7+w.x*.7/scale-time*1.9)); p=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`,
    fragmentShader:`uniform float time,force,scale,coast,moon; uniform sampler2D depth; uniform vec3 tint; uniform vec2 wind,extent,origin; uniform float wide; uniform sampler2D fleck; varying vec3 p;
      float gr(vec2 a){return texture2D(fleck,a/128.).r-.5;}
      float hash(vec2 a){vec3 q=fract(vec3(a.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      float noise(vec2 a){vec2 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
      ${SWELLS}
      void main(){
        vec2 q=p.xz/scale*mix(1.,1.7,wide); vec2 side=vec2(-wind.y,wind.x);
        vec2 r=vec2(dot(q,wind),dot(q,side));
        float drift=time*.45;
        float swell=noise(r*vec2(.62,.17)-vec2(drift*.6,0.));
        float ripple=noise(r*vec2(3.1,.95)+vec2(-drift*2.2,swell*2.));
        float fine=noise(r*vec2(7.7,2.6)+vec2(-drift*3.,1.));
        vec2 at=p.xz;
        if(wide>.5) at+=3.4*vec2(gr(p.xz*.31),gr(p.zx*.31+vec2(50.,0.)))+1.1*vec2(gr(p.xz*1.1),gr(p.zx*1.1+vec2(50.,0.)));
        float raw=texture2D(depth,(at-origin)/extent).r;
        float shore=coast<.5?40.:wide>.5?(.6-raw)*3.4:-(raw*32.-16.);
        float shoal=1.-smoothstep(.0,5.5,shore*mix(1.,1.9,wide)+1.2*(swell-.5));
        vec3 c=mix(vec3(.085,.28,.42),vec3(.15,.40,.52),swell*.75+noise(q*.05)*.35);
        c=mix(c,vec3(.33,.68,.66),shoal*.78);
        vec3 w=swells(dabs(r*mix(.8,.62,wide)*(1.-.25*force)),drift*(1.+force)); c=mix(c,lit(w,c,vec3(.62,.80,.83),force),mix(1.,.72,wide));
        float crest=smoothstep(.98-.2*force,1.1-.16*force,w.x+.12*(fine-.5))*smoothstep(.35,.75,ripple);
        c=mix(c,vec3(.93,.96,.93),crest*(.25+.6*force)*mix(.8,.22,wide));
        float surf=(1.-smoothstep(.0,mix(.42,.6,wide),shore+.25*sin(time*.9+q.x*1.3+q.y)))*coast;
        c=mix(c,vec3(.95,.96,.9),surf*(.35+.55*ripple));
        c*=tint;
        // Under the moon the crests carry the light.
        c+=vec3(.55,.68,.8)*moon*(.05+.6*smoothstep(.5,1.1,w.x*.8+fine*.25))*(wide>.5?.12:.3);
        gl_FragColor=vec4(c,1.);
      }`
  }))
}
// A wake is a ribbon through recent positions, so it bends with the turn.
function wake() {
  const N=26,pos=new Float32Array(N*2*3),age=new Float32Array(N*2),index=[]
  for(let i=0;i<N-1;i++) index.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)
  for(let i=0;i<N;i++) age[i*2]=age[i*2+1]=i/(N-1)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(pos,3))
  geo.setAttribute('age',new T.BufferAttribute(age,1))
  geo.setAttribute('edge',new T.BufferAttribute(new Float32Array(N*2).map((_,i)=>i%2?1:-1),1))
  geo.setIndex(index)
  const mesh=new T.Mesh(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{tint:{value:new T.Vector3(1,1,1)}},
    vertexShader:'attribute float age,edge;varying float a,e;void main(){a=age;e=edge;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'uniform vec3 tint;varying float a,e;void main(){float line=smoothstep(.35,.95,abs(e))+.35*(1.-a);gl_FragColor=vec4(vec3(.9,.97,.95)*tint,line*.5*(1.-a)*(1.-a));}'}))
  mesh.frustumCulled=false
  let trail=[]
  mesh.userData.track=(x,z,size,gap)=>{
    const head=trail[0]
    if(head&&Math.hypot(head[0]-x,head[1]-z)>gap*30) trail=[]
    if(!trail.length||Math.hypot(trail[0][0]-x,trail[0][1]-z)>gap) { trail.unshift([x,z]); trail.length=Math.min(trail.length,N-1) }
    const points=[[x,z],...trail]
    for(let i=0;i<N;i++) {
      const p=points[Math.min(i,points.length-1)],q=points[Math.min(i+1,points.length-1)],o=points[Math.max(0,Math.min(i,points.length-1)-1)]
      let dx=o[0]-q[0],dz=o[1]-q[1]
      const l=Math.hypot(dx,dz)||1,wide=size*(.12+i/N*.62)
      dx/=l; dz/=l
      pos.set([p[0]-dz*wide,.09*size,p[1]+dx*wide,p[0]+dz*wide,.09*size,p[1]-dx*wide],i*6)
    }
    geo.attributes.position.needsUpdate=true
  }
  return mesh
}
export function createSea({renderer,ink},art) {
  const scene=new T.Scene()
  scene.background=new T.Color(0x1d5872)
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,900)
  let night=0
  const sun=new T.DirectionalLight(0xffefcf,2.3),sky=new T.HemisphereLight(0xfff8ec,0x8fa0a8,1.5)
  sun.position.set(-19,24,10)
  scene.add(sun,sky)
  const ground=relief(survey())
  const land=new T.Group(),world=realm(art)
  land.add(terrain(ground),...towns(ground,art))
  // Towns that captains founded, by id, with whatever was added to the home sea for them.
  const young=new Map()
  function settled(ids) {
    for(const [id,meshes] of young) if(!ids.includes(id)) { for(const m of meshes) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose() } if(!meshes.length) world.forget(id); young.delete(id) }
    for(const id of ids) if(!young.has(id)) { const near=PORTS[id].sea==='adriatic',meshes=near?towns(ground,art,[id]):[]; if(near) land.add(...meshes); else world.found(id); young.set(id,meshes) }
  }
  scene.add(land,world.group)
  const bytes=new Uint8Array(WIDTH*HEIGHT)
  for(let y=0;y<HEIGHT;y++) for(let x=0;x<WIDTH;x++) bytes[y*WIDTH+x]=Math.max(0,Math.min(255,(ground.signed(x+.5,y+.5)+16)*8))
  const depth=new T.DataTexture(bytes,WIDTH,HEIGHT,T.RedFormat)
  depth.unpackAlignment=1
  depth.minFilter=depth.magFilter=T.LinearFilter
  depth.needsUpdate=true
  const ocean=water(depth)
  ocean.frustumCulled=false
  scene.add(ocean)
  const smoke=puffs(scene)
  const ring=new T.Mesh(new T.RingGeometry(.955,1,72).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffd884,transparent:true,opacity:.65,depthWrite:false}))
  const goal=new T.Mesh(new T.RingGeometry(.7,1,4).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xfff2c4,transparent:true,opacity:.85,depthTest:false}))
  const course=new T.Line(new T.BufferGeometry(),new T.LineDashedMaterial({color:0xfff0bd,dashSize:1.1,gapSize:.8,transparent:true,opacity:.75,depthTest:false}))
  course.frustumCulled=false
  scene.add(ring,goal,course)
  const ships=new Map()
  let mode='passage',wide=false,k=1,zoom=1,center=new T.Vector3(),offset=new T.Vector3(),half=1,ratio=1,picks=null,hour=12,scaleOf=1,fit=null,reachOf=30
  const angleOf=h=>Math.PI/2-h
  // items: {id,hull,owner,x,z,heading,sail,heel,sink}. Coordinates are miles, or plane units in battle.
  // ocean draws the wide world, several miles to a scene unit.
  function update({battle=false,ocean:open=false,items,fit:nextFit=null,select,target,path,air,at}) {
    const nextMode=battle?'battle':open?'ocean':'passage'
    k=nextMode==='ocean'?OCEAN:1
    if(k!==1) { items=items.map(it=>({...it,x:it.x/k,z:it.z/k})); target=target&&target.map(v=>v/k); path=path&&path.map(p=>p.map(v=>v/k)) }
    if(nextMode!==mode) {
      mode=nextMode
      for(const s of ships.values()) { scene.remove(s.body,s.wake) }
      ships.clear(); smoke.clear(); offset.set(0,0,0); zoom=1; center.set(0,0,0)
    }
    wide=mode==='ocean'
    land.visible=mode==='passage'; world.group.visible=wide
    scaleOf=battle?1:.3
    const seen=new Set()
    for(const it of items) {
      seen.add(it.id)
      let s=ships.get(it.id)
      if(s&&s.hull!==it.hull+it.owner) { scene.remove(s.body,s.wake); ships.delete(it.id); s=null }
      if(!s) {
        s={hull:it.hull+it.owner,body:vessel(it.hull,PENNANTS[it.owner]),wake:wake(),fresh:true,sunk:0}
        s.body.name=it.id
        s.body.rotation.order='YXZ'
        s.body.scale.setScalar(reach(it.hull)*scaleOf)
        scene.add(s.body,s.wake)
        ships.set(it.id,s)
      }
      s.goal=it
      if(s.fresh) { s.x=it.x; s.z=it.z; s.h=it.heading; s.fresh=false }
      s.body.userData.canvas(it.sail??2)
    }
    for(const [id,s] of ships) if(!seen.has(id)) { scene.remove(s.body,s.wake); ships.delete(id) }
    fit=nextFit
    const mark=ships.get(select)
    ring.visible=Boolean(mark)
    ring.userData.on=select
    goal.visible=Boolean(target)
    if(target) { goal.position.set(target[0],.3,target[1]); goal.scale.setScalar(battle?1.6:.8) }
    course.visible=Boolean(path&&path.length>1)
    if(course.visible) { course.geometry.dispose(); course.geometry=new T.BufferGeometry().setFromPoints(path.map(p=>new T.Vector3(p[0],.25,p[1]))); course.computeLineDistances() }
    const u=ocean.material.uniforms
    u.scale.value=battle?3.2:1
    u.coast.value=battle?0:1
    u.wide.value=wide?1:0; u.fleck.value=world.fleck; u.depth.value=wide?world.map:depth
    u.extent.value.set(wide?GCOLS*CW/OCEAN:WIDTH,wide?GROWS*CH/OCEAN:HEIGHT); u.origin.value.set(wide?X0/OCEAN:0,wide?Y0/OCEAN:0)
    u.force.value+=(Math.max(.05,Math.min(1,(air.knots-6)/30))-u.force.value)*.08
    u.wind.value.set(-Math.sin(air.from),Math.cos(air.from))
    hour=at
    const d=daylight(hour); night=u.moon.value=d.night
    sun.intensity=d.sun; sun.color.copy(d.sunColor); sky.intensity=d.sky
    const gloom=air.knots>27?.8:1
    for(const uniform of [u.tint,smoke.points.material.uniforms.tint]) uniform.value.set(...d.tint.map(v=>v*gloom))
    for(const mesh of wide?world.painted.children:land.children) if(mesh.material?.userData.foliage) mesh.material.color.setRGB(...d.tint)
    // Repaint tints only touch painted towns. Terrain and hulls follow the lights.
  }
  function broadside(event) {
    const a=ships.get(event.from),b=ships.get(event.to)
    if(!a||!b) return
    const side=event.side==='port'?-1:1,h=a.h,dx=Math.sin(h),dz=-Math.cos(h),nx=-dz*side,nz=dx*side
    const n=Math.min(12,event.pieces)
    for(let i=0;i<n;i++) {
      const along=(i/(Math.max(1,n-1))-.5)*6.4*reach(a.goal.hull),late=i*.06
      const x=a.x+dx*along+nx*1.4,z=a.z+dz*along+nz*1.4
      for(let k=0;k<3;k++) smoke.add({x,y:1.3,z,vx:nx*(7-k*2+Math.random()*1.6)+dx*(Math.random()-.5)*1.4,vz:nz*(7-k*2+Math.random()*1.6)+dz*(Math.random()-.5)*1.4,vy:.3+Math.random()*.4,size:1.2+Math.random()*.8,grow:1.5+Math.random(),life:2.8+k*.6+Math.random(),age:-late})
      const tx=b.x+(Math.random()-.5)*6-x,tz=b.z+(Math.random()-.5)*6-z,time=Math.max(.35,Math.hypot(tx,tz)/48)
      smoke.add({kind:-1,x,y:1.5,z,vx:tx/time,vz:tz/time,vy:4.5*time,size:.34,grow:0,life:time,age:-late})
      const hit=i<event.hits*n/event.pieces
      for(let k=0;k<(hit?2:3);k++) smoke.add({kind:hit?0:1,x:x+tx,y:hit?1.6:.2,z:z+tz,vy:hit?1:4+k*2,vx:(Math.random()-.5)*2,vz:(Math.random()-.5)*2,size:.7,grow:hit?1.4:.5,life:hit?1.3:.9,age:-late-time})
    }
  }
  // Smoke from ship to shore while walls are under fire. Both points in the units of the map.
  function salvo(from,to) {
    const [x,z,u,v]=[...from,...to].map(n=>n/k),l=Math.hypot(u-x,v-z)||1
    for(let i=0;i<5;i++) smoke.add({x:x+(i-2)*.12,y:.4,z,vx:(u-x)/l*1.6,vz:(v-z)/l*1.6,vy:.15,size:.3,grow:.55,life:1.8,age:-i*.09})
    for(let i=0;i<4;i++) smoke.add({x:u+(Math.random()-.5)*.7,y:.5,z:v+(Math.random()-.5)*.7,vy:.7,size:.35,grow:.7,life:1.6,age:-.5-i*.1})
  }
  const ray=new T.Raycaster(),flat=new T.Plane(new T.Vector3(0,1,0),0)
  const eye=new T.Vector3()
  function aim() {
    eye.copy(center).add(offset)
    camera.position.copy(eye).add(new T.Vector3(120,215,260))
    camera.lookAt(eye)
    const span=(mode==='battle'?reachOf:11.5)/zoom
    camera.top=span; camera.bottom=-span; camera.left=-span*ratio; camera.right=span*ratio
    if(mode==='battle'&&fit) {
      const tall=Math.max(span,(fit.gap*.5+9)/ratio/zoom)
      camera.top=tall; camera.bottom=-tall; camera.left=-tall*ratio; camera.right=tall*ratio
    } else if(ratio<1) { camera.top/=ratio**.6; camera.bottom/=ratio**.6; camera.left/=ratio**.6; camera.right/=ratio**.6 }
    camera.updateProjectionMatrix(); camera.updateMatrixWorld()
    const wide=(camera.right-camera.left)
    ocean.position.set(eye.x,0,eye.z)
    ocean.scale.set(wide*1.9+6,1,(camera.top-camera.bottom)*2.6+wide*.9)
    smoke.points.material.uniforms.unit.value=half/(camera.top-camera.bottom)
  }
  const point=(x,y)=>{ ray.setFromCamera(new T.Vector2(x,y),camera); return ray.ray.intersectPlane(flat,new T.Vector3()) }
  let clock=0
  function frame(t,dt) {
    clock+=dt
    const pull=1-Math.exp(-dt*(mode==='battle'?5:7))
    for(const [id,s] of ships) {
      const g=s.goal
      s.x+=(g.x-s.x)*pull; s.z+=(g.z-s.z)*pull
      s.h+=(((g.heading-s.h+3*Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI)*pull
      if(g.sink) s.sunk=Math.min(1,s.sunk+dt*.16)
      s.body.position.set(s.x,(.06*Math.sin(clock*1.5+s.x)-s.sunk*4)*(mode==='battle'?1:.3),s.z)
      s.body.rotation.set((g.heel||0)+.03*Math.sin(clock*1.1+s.z)+s.sunk*.7,angleOf(s.h),.025*Math.sin(clock*1.6+s.x)+s.sunk*.25)
      const size=reach(g.hull)*scaleOf*4
      s.wake.userData.track(s.x-Math.sin(s.h)*size*.5,s.z+Math.cos(s.h)*size*.5,size,size*.34)
      s.wake.visible=!g.sink
      s.wake.material.uniforms.tint.value.copy(ocean.material.uniforms.tint.value)
      if(id===ring.userData.on&&ring.visible) { ring.position.set(s.x,mode==='battle'?.55:.12,s.z); ring.scale.setScalar(size*1.35) }
      if(id===select0&&!fit) center.set(s.x,0,s.z)
    }
    if(fit) {
      const ease=center.lengthSq()?1-Math.exp(-dt*2.2):1
      center.lerp(new T.Vector3(fit.x,0,fit.z),ease)
      reachOf+=(fit.span-reachOf)*ease
    }
    aim()
    if(wide) world.around(eye.x,eye.z,world.ready?3:81), world.ready=true
    ocean.material.uniforms.time.value=t
    const w=ocean.material.uniforms.wind.value
    smoke.frame(dt,w.x*2.2,w.y*2.2)
    ink.draw(scene,camera,night,.3)
  }
  let select0=null
  return {update,settled,broadside,salvo,frame,follow:id=>{ select0=id },
    resize(w,h) { ratio=w/h; half=h*renderer.getPixelRatio(); aim() },
    home() { offset.set(0,0,0); zoom=1 },
    zoom(f,x,y) { const a=point(x,y); zoom=T.MathUtils.clamp(zoom*f,mode==='battle'?.5:.28,3); aim(); offset.add(a.sub(point(x,y))) },
    pan(a,b) { offset.add(point(...a).sub(point(...b))); aim() },
    ground:(x,y)=>{ const p=point(x,y); return p&&[p.x*k,p.z*k] },
    pick(x,y) {
      point(x,y)
      const p=ray.ray.intersectPlane(flat,new T.Vector3())
      let best=null,near=Math.max(mode==='battle'?4.5:1.5,(camera.top-camera.bottom)*.03)
      for(const [id,s] of ships) { const d=Math.hypot(p.x-s.x,p.z-s.z); if(d<near) { near=d; best=id } }
      return best
    },
    screen(x,y,h=0) { const v=new T.Vector3(x,h,y).project(camera); return [(v.x+1)/2,(1-v.y)/2] }}
}
