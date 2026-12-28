// The kit every solid thing is built from. A face knows its color, its painted swatch and how light falls into its corners.
// See docs/sculpted-buildings.md.
import * as T from 'three'
import {LAYER,PARTS} from './skins.mjs'
import {skins,dusk} from './skin.mjs'

export function randomSource(seed) {
  return () => {
    seed = (Math.imul(seed,1664525)+1013904223) >>> 0
    return seed/4294967296
  }
}

// How much ground one square of each swatch covers.
const SPAN={wash:3,tile:2.4,block:1.9,lime:2.6,wood:1.3,leaf:1.5,grey:2.4,slate:2.1,shingle:1.9,brick:1.5,thatch:1.7,mat:1.5,coral:2,rag:2,mud:2.4,board:1.6}
const NAMES={plain:null,stone:'block',plank:'board'}
// The dull reds of fired clay are brick.
export const fired=c=>{ const r=c>>16,g=c>>8&255,b=c&255; return r>149&&r<190&&g>r*.48&&g<r*.65&&b>g*.7&&b<g*.85 }
// Brown things are wood unless they say otherwise.
const wooden=c=>{ const r=c>>16,g=c>>8&255,b=c&255; return r<190&&r>g*1.22&&g>b*1.12&&g<140 }
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const less=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
export const unit=v=>{ const l=Math.hypot(...v)||1; return [v[0]/l,v[1]/l,v[2]/l] }

// Turned away from the eye over the harbor and from its sun.
const hidden=([x,y,z])=>24*x+43*y+52*z<=.5&&-19*x+30*y+14*z<=.5
// still is for things that never turn: sides hidden from both the eye and the sun are left out.
export function kit(seed = 1,{still=false} = {}) {
  const random = randomSource(seed)
  const lights=[],doors=[],position=[],normal=[],color=[],skin=[],palette=new Map()
  let swatch=null
  const pigment=c=>{
    let row=palette.get(c)
    if(!row) { const {r,g,b}=new T.Color(c); palette.set(c,row=[r,g,b,fired(c)?'brick':wooden(c)?'wood':'wash']) }
    return row
  }
  // Everything drawn inside make takes the named swatch.
  function as(surface,make) { const before=swatch; swatch=surface in NAMES?NAMES[surface]:surface; make(); swatch=before }
  const shadeAt=(shade,i)=>typeof shade==='number'?shade:shade[i]
  // One triangle. shade may differ by corner, map gives the swatch position of each corner, and round the normals of a curved form.
  function tri(a,b,c,paint,shade=1,map,round) {
    const [red,green,blue,own]=pigment(paint),flat=cross(less(b,a),less(c,a)),size=Math.hypot(...flat)
    if(size<1e-9) return
    const n=[flat[0]/size,flat[1]/size,flat[2]/size]
    if(still&&!round&&hidden(n)) return
    const name=swatch??own,layer=LAYER[name],span=SPAN[name]
    // Level lines run along a face, the other axis climbs it.
    const level=Math.hypot(n[0],n[2]),ax=level>.05?-n[2]/level:1,az=level>.05?n[0]/level:0
    const at=[a,b,c]
    for(let i=0;i<3;i++) {
      const p=at[i],s=shadeAt(shade,i),m=round?round[i]:n
      position.push(p[0],p[1],p[2]); normal.push(m[0],m[1],m[2]); color.push(red*s,green*s,blue*s)
      if(map) skin.push(map[i][0],map[i][1],map[3]??layer,map[4]??0)
      else skin.push((p[0]*ax+p[2]*az)/span,(level>.05?-p[1]/level:p[2])/span,layer,0)
    }
  }
  const three=(v,i,j,k)=>v&&(typeof v==='number'?v:[v[i],v[j],v[k],...v.slice(4)])
  function quad(a,b,c,d,paint,shade=1,map,round) {
    tri(a,b,c,paint,three(shade,0,1,2),three(map,0,1,2),three(round,0,1,2))
    tri(a,c,d,paint,three(shade,0,2,3),three(map,0,2,3),three(round,0,2,3))
  }
  // A door, a window or another single painted thing across a four-cornered face, from the lower left corner round.
  function part(name,a,b,c,d,{tint=0xffffff,shade=1,lit=false}={}) {
    const [layer,x,y,w,h]=PARTS[name]
    quad(a,b,c,d,tint,shade,[[x,y+h],[x+w,y+h],[x+w,y],[x,y],layer,lit?2:1])
  }
  function box(x,y,z,w,h,d,paint) {
    const layer = level => [[x-w/2,level,z+d/2],[x+w/2,level,z+d/2],
      [x+w/2,level,z-d/2],[x-w/2,level,z-d/2]]
    const low=layer(y-h/2), high=layer(y+h/2),foot=h>.7?.78:.9
    quad(...high,paint,1.05)
    if(!still) quad(low[3],low[2],low[1],low[0],paint,.6)
    // The rim of a paving stone laid flush is too thin to see.
    if(still&&h<=.03) return
    for(let i=0;i<4;i++) if(!still||i<2||i===3&&h>.15) {
      const j=(i+1)%4
      quad(low[i],low[j],high[j],high[i],paint,[foot,foot,1,1])
    }
  }
  function pole(a,b,r,paint,top=r,n=6) {
    const start=new T.Vector3(...a), end=new T.Vector3(...b),reach=end.distanceTo(start)
    const axis=end.clone().sub(start).normalize()
    const u=new T.Vector3(Math.abs(axis.y)>.9?1:0,Math.abs(axis.y)>.9?0:1,0).cross(axis).normalize()
    const v=axis.clone().cross(u),lean=(r-top)/Math.max(reach,.01),name=swatch??pigment(paint)[3],span=SPAN[name],layer=LAYER[name]
    // Whole repeats around, so that no seam shows.
    const turns=Math.max(1,Math.round(2*Math.PI*Math.max(r,top)/span))
    const spoke=i=>{ const angle=i*2*Math.PI/n,p=u.clone().multiplyScalar(Math.cos(angle)).addScaledVector(v,Math.sin(angle)); return {p,n:p.clone().addScaledVector(axis,lean).normalize().toArray(),t:i/n*turns} }
    const ring=(p,radius,s)=>p.clone().addScaledVector(s.p,radius).toArray()
    let from=spoke(0),lo=ring(start,r,from),hi=ring(end,top,from)
    for(let i=1;i<=n;i++) {
      const s=spoke(i),l=ring(start,r,s),h=ring(end,top,s),rise=reach/span
      if(still&&hidden([(s.p.x+from.p.x)/2,(s.p.y+from.p.y)/2,(s.p.z+from.p.z)/2])) { if(top>.02&&!hidden(axis.toArray())) tri(hi,h,b,paint,1.04); from=s; lo=l; hi=h; continue }
      const round=n>4?[from.n,s.n,s.n,from.n]:undefined
      quad(lo,l,h,hi,paint,[.9,.9,1,1],[[from.t,rise],[s.t,rise],[s.t,0],[from.t,0],layer],round)
      if(top>.02&&!(still&&hidden(axis.toArray()))) tri(hi,h,b,paint,1.04)
      if(r>.02&&!(still&&hidden([-axis.x,-axis.y,-axis.z]))) tri(l,lo,a,paint,.7)
      from=s; lo=l; hi=h
    }
  }
  function post(x,y,z,h,r,paint,top=r,n) {
    pole([x,y,z],[x,y+h,z],r,paint,top,n)
  }
  // Shades whatever make adds as one curved form: corners that meet at less than the crease angle share a normal.
  function soft(make,crease=50) {
    const from=position.length/9; make(); const to=position.length/9,limit=Math.cos(crease*Math.PI/180),faces=[],meet=new Map()
    for(let f=from;f<to;f++) {
      const p=i=>position.slice(f*9+i*3,f*9+i*3+3),n=cross(less(p(1),p(0)),less(p(2),p(0)))
      faces.push([n,unit(n)])
      for(let i=0;i<3;i++) { const key=p(i).map(v=>Math.round(v*500)).join(); if(!meet.has(key)) meet.set(key,[]); meet.get(key).push([f-from,i]) }
    }
    for(const corners of meet.values()) for(const [f,i] of corners) {
      const own=faces[f][1],sum=[0,0,0]
      for(const [g] of corners) { const [n,u]=faces[g],d=own[0]*u[0]+own[1]*u[1]+own[2]*u[2]; if(Math.abs(d)>=limit) for(let m=0;m<3;m++) sum[m]+=n[m]*Math.sign(d) }
      const n=unit(sum); for(let m=0;m<3;m++) normal[(from+f)*9+i*3+m]=n[m]
    }
  }
  function geometry() {
    const geo=new T.BufferGeometry()
    for(const [name,list,size] of [['position',position,3],['normal',normal,3],['color',color,3],['skin',skin,4]]) geo.setAttribute(name,new T.Float32BufferAttribute(list,size))
    geo.userData.lights=lights; geo.userData.doors=doors
    return geo
  }
  function finish(name) {
    const mesh=new T.Mesh(geometry(),surface())
    mesh.castShadow=mesh.receiveShadow=true
    mesh.name=name
    return mesh
  }
  return {lights,doors,random,as,soft,tri,quad,part,box,pole,post,geometry,finish}
}

// Pigment times swatch. The second number of a face tells a repeating swatch from a single picture, and a lit window from a dark one.
export function surface() {
  const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.92})
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{skins:{value:skins()},dusk})
    shader.vertexShader='attribute vec4 skin;varying vec4 cloth;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncloth=skin;')
    shader.fragmentShader='uniform highp sampler2DArray skins;uniform float dusk;varying vec4 cloth;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`#include <color_fragment>
        vec3 pattern=texture(skins,vec3(cloth.xy,floor(cloth.z+.5))).rgb;
        diffuseColor.rgb*=cloth.w>.5?pattern*1.12:pattern*2.38;`)
      .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
        if(cloth.w>1.5) totalEmissiveRadiance+=(pattern+.12)*vec3(2.3,1.35,.5)*dusk;`)
  }
  material.customProgramCacheKey=()=>'painted solid'
  return material
}

// The static town is built in world coordinates. Repeated houses share local geometry.
export function lightPositions(meshes) {
  const points=[],matrix=new T.Matrix4(),point=new T.Vector3()
  for(const mesh of meshes) {
    const sources=mesh.geometry.userData.lights
    if(!sources?.length) continue
    if(!mesh.isInstancedMesh) { for(const source of sources) points.push(...source); continue }
    for(let i=0;i<mesh.count;i++) {
      mesh.getMatrixAt(i,matrix)
      for(const source of sources) point.fromArray(source).applyMatrix4(matrix).toArray(points,points.length)
    }
  }
  return points
}
