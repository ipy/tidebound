import {reef} from './relief.mjs'
import * as T from 'three'

import {ATLAS,WIDTH,HEIGHT} from './atlas.mjs'

const cos=Math.hypot(24,52)/Math.hypot(24,43,52)
// The stone precincts of Quanzhou and Nanjing, with a painted sheet of their own.
export async function loadTowers(site) {
  const [stone,{towers,gateOf,illuminate}]=await Promise.all([loadPaint('tower',384,384),import('./towers.mjs')])
  return {gate:gateOf,landmark(night,port) {
    const {xyz,uv,rgb}=towers(site,port)
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    geometry.computeVertexNormals()
    const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({
      map:stone.map,vertexColors:true,side:T.DoubleSide,roughness:1
    }))
    illuminate(mesh.material,night)
    mesh.castShadow=mesh.receiveShadow=true
    mesh.name='log'
    return mesh
  }}
}

export async function loadPaint(name='paint',w=WIDTH,h=HEIGHT) {
  const image=new Image()
  image.src=new URL(`./${name}.webp`,import.meta.url).href
  await image.decode()
  if(image.width!==w||image.height!==h) throw Error('Unexpected atlas size')
  const canvas=document.createElement('canvas')
  canvas.width=w; canvas.height=h
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  ctx.drawImage(image,0,0)
  const {data}=ctx.getImageData(0,0,w,h),alpha=new Uint8Array(w*h)
  for(let i=0;i<alpha.length;i++) alpha[i]=data[i*4+3]
  const map=new T.Texture(image)
  map.colorSpace=T.SRGBColorSpace
  map.anisotropy=4
  map.needsUpdate=true
  return {map,alpha}
}

// Trees are painted cards that face the eye. Reefs are stones that borrow the painted rock. Picking stores the lot for each triangle.
export function district(anchors,sw=WIDTH,sh=HEIGHT) {
  const batches=new Map(),norm=Math.hypot(24,52)
  for(const anchor of anchors) {
    const {kind,x,y,z,width,action='town',tint=0xffffff,cell=null}=anchor
    const [left,top,w,h]=ATLAS[kind],height=width*h/w/cos,rock=kind==='rock',key=action+(rock?':reef':'')
    if(!batches.has(key)) batches.set(key,{action,rock,xyz:[],uv:[],rgb:[],cells:[],root:[]})
    const {xyz,uv,rgb,cells,root}=batches.get(key),tone=new T.Color(tint)
    const emit=(a,b,c,d)=>{
      cells.push(cell)
      if(d) cells.push(cell)
      for(const [X,Y,Z,u,v,shade] of d?[a,b,c,a,c,d]:[a,b,c]) {
        xyz.push(X,Y,Z); uv.push((left+u*w)/sw,1-(top+(1-v)*h)/sh); rgb.push(tone.r*shade,tone.g*shade,tone.b*shade); root.push(x,y,z,height)
      }
    }
    if(rock) { reef(anchor,emit); continue }
    const at=(u,v)=>[x+(u-.5)*width*52/norm,y+v*height,z-(u-.5)*width*24/norm,u,v,1]
    emit(at(0,0),at(1,0),at(1,1),at(0,1))
  }
  return [...batches.values()]
}

// Rounds the worn edges of a rock: corners in one place lean towards a shared normal.
function weather(geometry) {
  const p=geometry.attributes.position,n=geometry.attributes.normal,meet=new Map(),key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*200)).join(),v=new T.Vector3(),own=new T.Vector3()
  for(let i=0;i<p.count;i++) { const k=key(i); if(!meet.has(k)) meet.set(k,new T.Vector3()); meet.get(k).add(v.fromBufferAttribute(n,i)) }
  for(const sum of meet.values()) sum.normalize()
  for(let i=0;i<p.count;i++) { own.fromBufferAttribute(n,i).lerp(meet.get(key(i)),.7).normalize(); n.setXYZ(i,own.x,own.y,own.z) }
}
export function paintedMeshes(anchors,{map,alpha}) {
  const {width,height}=map.image,trees=anchors.filter(a=>a.kind!=='rock')
  const objects=district(anchors,width,height).map(({action,rock,xyz,uv,rgb,cells,root})=>{
    const geometry=new T.BufferGeometry()
    for(const [name,list,size] of [['position',xyz,3],['uv',uv,2],['color',rgb,3],['root',root,4]]) if(name!=='root'||!rock) geometry.setAttribute(name,new T.Float32BufferAttribute(list,size))
    geometry.computeVertexNormals()
    if(rock) weather(geometry)
    const mesh=new T.Mesh(geometry,rock?new T.MeshStandardMaterial({map,vertexColors:true,side:T.DoubleSide}):foliage(map))
    mesh.castShadow=rock; mesh.receiveShadow=true
    mesh.name=action
    mesh.userData.cells=cells
    if(!rock) mesh.userData.opaque=({x,y})=>alpha[Math.min(height-1,Math.floor((1-y)*height))*width+Math.min(width-1,Math.floor(x*width))]>=107
    return mesh
  })
  return trees.length?[...objects,crowns(trees)]:objects
}

// The painting keeps its own light. The scene adds one soft measure of shade, taken at several points up the trunk and
// a little toward the sun, so no edge ever crosses the leaves, and a warmer side where the sun stands.
function foliage(map) {
  const material=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.42,alphaToCoverage:true})
  material.userData.foliage=true
  material.onBeforeCompile=s=>{
    s.vertexShader='attribute vec4 root;varying float tall;varying vec2 leaf;\n#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0\nvarying vec4 low,high;\n#endif\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      tall=(position.y-root.y)/root.w; leaf=vec2((position.x-root.x)/root.w,tall);`).replace('#include <shadowmap_vertex>',`#include <shadowmap_vertex>
      #if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
        vec3 clear=root.xyz+vec3(-.53,.5,.39)*root.w*.55;
        low=directionalShadowMatrix[0]*vec4(clear,1.); high=directionalShadowMatrix[0]*vec4(clear+vec3(0.,root.w,0.),1.);
      #endif`)
    s.fragmentShader='varying float tall;varying vec2 leaf;\n#if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0\nvarying vec4 low,high;\n#endif\n'+s.fragmentShader.replace(/vec3 outgoingLight = .*;/,`
      float sun=1.;
      #if defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
        DirectionalLightShadow shade=directionalLightShadows[0]; sun=0.;
        for(int i=0;i<4;i++) sun+=.25*getShadow(directionalShadowMap[0],shade.shadowMapSize,shade.shadowIntensity,shade.shadowBias,shade.shadowRadius,mix(low,high,clamp(tall*.6+float(i)*.18-.1,0.,1.)));
      #endif
      float round=clamp(.5-leaf.x*.9+(leaf.y-.5)*.45,0.,1.);
      vec3 outgoingLight=diffuseColor.rgb*mix(vec3(.55,.57,.68),mix(vec3(.86,.88,.95),vec3(1.1,1.06,.97),round),sun);`)
  }
  material.customProgramCacheKey=()=>'foliage'
  return material
}

// Round crowns that only the shadow map sees.
const CROWNS={olive:[[0,.62,.42,.3],[0,.18,.07,.2]],cypress:[[0,.52,.13,.46],[-.3,.42,.11,.36],[.32,.36,.09,.3],[0,.08,.4,.07]],broadleaf:[[0,.66,.45,.32],[0,.18,.05,.2]],fir:[[0,.2,.4,.16],[0,.42,.3,.2],[0,.7,.17,.24]]}
function crowns(trees) {
  const ball=new T.IcosahedronGeometry(1,1).attributes.position,xyz=[]
  for(const {kind,x,y,z,width} of trees) {
    const [,,w,h]=ATLAS[kind],height=width*h/w/cos
    for(const [side,up,wide,tall] of CROWNS[kind]) for(let i=0;i<ball.count;i++) xyz.push(x+side*width+ball.getX(i)*wide*width,y+up*height+ball.getY(i)*tall*height,z+ball.getZ(i)*wide*width*.8)
  }
  const mesh=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(xyz,3)),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}))
  mesh.castShadow=true; mesh.name='shadows'
  return mesh
}
