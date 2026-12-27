import {surfaces,reef,contacts} from './relief.mjs'
import * as T from 'three'

import {ATLAS,WIDTH,HEIGHT} from './atlas.mjs'

const elevation=Math.hypot(24,43,52),sin=43/elevation,cos=Math.hypot(24,52)/elevation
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

// Batch by interaction and lighting. Picking stores the lot for each triangle.
export function district(anchors,sw=WIDTH,sh=HEIGHT) {
  const batches=new Map(),shadows=[],norm=Math.hypot(24,52)
  for(const anchor of anchors) {
    const {kind,x,y,z,width,action='town',tint=0xffffff,cell=null}=anchor
    const [left,top,w,h]=ATLAS[kind],feet=contacts[kind],height=width*h/w/cos
    const rock=kind==='rock',lit=rock||!!feet,key=action+(rock?':reef':lit?':lit':':flat')
    if(!batches.has(key)) batches.set(key,{action,lit,rock,xyz:[],uv:[],rgb:[],cells:[]})
    const {xyz,uv,rgb,cells}=batches.get(key),tone=new T.Color(tint)
    function emit(a,b,c,d) {
      cells.push(cell)
      if(d) cells.push(cell)
      for(const [X,Y,Z,u,v,shade] of d?[a,b,c,a,c,d]:[a,b,c]) {
        xyz.push(X,Y,Z)
        uv.push((left+u*w)/sw,1-(top+(1-v)*h)/sh)
        rgb.push(tone.r*shade,tone.g*shade,tone.b*shade)
      }
    }
    if(rock) { reef(anchor,emit); continue }
    surfaces(kind,w,h,feet,(a,b,depth,bottom=0,upper=1)=>{
      const point=(u,row)=>{
        const v=typeof row==='number'?row:row(u),offset=depth(u,v)
        const side=(u-.5)*width,away=offset*height*cos/sin
        return [x+(side*52-away*24)/norm,y+(v-offset)*height+(lit ? .033 : 0),
          z-(side*24+away*52)/norm,u,v,lit?1.16:1]
      }
      emit(point(a,bottom),point(b,bottom),point(b,upper),point(a,upper))
    })
    if(kind!=='skiff') shadows.push({x,y,z,width,kind})
  }
  return {batches:[...batches.values()],shadows}
}

// Rounds the worn edges of a rock: corners in one place lean towards a shared normal.
function weather(geometry) {
  const p=geometry.attributes.position,n=geometry.attributes.normal,meet=new Map(),key=i=>[p.getX(i),p.getY(i),p.getZ(i)].map(v=>Math.round(v*200)).join(),v=new T.Vector3(),own=new T.Vector3()
  for(let i=0;i<p.count;i++) { const k=key(i); if(!meet.has(k)) meet.set(k,new T.Vector3()); meet.get(k).add(v.fromBufferAttribute(n,i)) }
  for(const sum of meet.values()) sum.normalize()
  for(let i=0;i<p.count;i++) { own.fromBufferAttribute(n,i).lerp(meet.get(key(i)),.7).normalize(); n.setXYZ(i,own.x,own.y,own.z) }
}
export function paintedMeshes(anchors,{map,alpha}) {
  const {width,height}=map.image
  const {batches,shadows}=district(anchors,width,height)
  const objects=batches.map(({action,lit,rock,xyz,uv,rgb,cells})=>{
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    const options={map,alphaTest:rock?0:.42,alphaToCoverage:!rock,vertexColors:true,side:T.DoubleSide}
    if(lit) geometry.computeVertexNormals()
    if(rock) weather(geometry)
    const material=lit?new T.MeshStandardMaterial(options):new T.MeshBasicMaterial(options)
    const mesh=new T.Mesh(geometry,material)
    mesh.castShadow=mesh.receiveShadow=lit
    mesh.name=action
    mesh.userData.cells=cells
    if(!rock) mesh.userData.opaque=({x,y})=>alpha[Math.min(height-1,Math.floor((1-y)*height))*width+Math.min(width-1,Math.floor(x*width))]>=107
    return mesh
  })
  const pos=[],uv=[],dark=[]
  for(const item of shadows) {
    const {x,y,z,width,kind}=item
    const tree=kind==='olive'||kind==='cypress'
    const half=width*(tree?.34:.46),depth=width*.17
    for(const [a,b] of [[-1,-1],[-1,1],[1,1],[-1,-1],[1,1],[1,-1]]) {
      pos.push(x+a*half+width*.05,y+.022,z+depth*b-width*.07)
      uv.push(a,b); dark.push(tree?.5:.66)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setAttribute('dark',new T.Float32BufferAttribute(dark,1))
  const shade=new T.Mesh(geo,new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:'attribute float dark;varying float depth;varying vec2 local;void main(){local=uv;depth=dark;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying float depth;varying vec2 local;void main(){gl_FragColor=vec4(.17,.11,.09,depth*(1.-smoothstep(.3,1.,length(local))));}'
  }))
  shade.name='shadows'
  return [...objects,shade]
}

// Dock hands who carry only while the clock runs. Same painted porter, seven errands.
export function walkers(paint,count) {
  return Array.from({length:count},(_,i)=>{
    const [mesh]=paintedMeshes([{kind:'porter',x:0,y:.78,z:0,width:.56,action:'people'}],paint)
    const from=-15+i%7*4.3+(i>6?1.6:0),to=from+5+i%3*2,z=-.75-(i%4)*.55
    let x=from+i,dir=i%2?1:-1
    mesh.position.set(x,0,z)
    mesh.userData.walk=dt=>{
      x+=dir*dt*.8
      if(x>to) dir=-1
      if(x<from) dir=1
      mesh.position.x=x
      mesh.position.y=Math.abs(Math.sin(x*4.2))*.05
      // The painted figure faces left, so mirror it across its own anchor.
      mesh.scale.x=dir<0?1:-1
      mesh.scale.z=mesh.scale.x
    }
    return mesh
  })
}
