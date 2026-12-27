import {surfaces,reef,contacts} from './relief.mjs'
import * as T from 'three'

import {ATLAS as base,WIDTH,HEIGHT} from './atlas.mjs'

import {regional,regionWidth,regionHeight} from './minnan.mjs'

const ATLAS={...base,...regional}
const elevation=Math.hypot(24,43,52),sin=43/elevation,cos=Math.hypot(24,52)/elevation
export async function loadKit(site) {
  const [homes,stone,{towers,gateOf,illuminate}]=await Promise.all([
    loadPaint('minnan',regionWidth,regionHeight),loadPaint('tower',384,384),import('./towers.mjs')
  ])
  return {...homes,gate:gateOf,landmark(night,port) {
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

// The outline a painted building really covers on level ground. The view is fixed, so each
// pixel above the baseline is a known step away from the eye.
export function footing({kind,x,z,width},grow=1) {
  const [,,w,b,corners]=ATLAS[kind]
  if(!corners) return null
  const unit=width/w,norm=Math.hypot(24,52)
  const [a,f,c]=corners.map(([px,py])=>{
    const side=(px-w/2)*unit,away=(b-py)*unit/sin
    return [x+(side*52-away*24)/norm,z-(side*24+away*52)/norm]
  })
  const back=[a[0]+c[0]-f[0],a[1]+c[1]-f[1]],mid=[(a[0]+c[0])/2,(a[1]+c[1])/2]
  return [a,f,c,back].map(([u,v])=>[mid[0]+(u-mid[0])*grow,mid[1]+(v-mid[1])*grow])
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
    const [left,top,w,h,feet=contacts[kind]]=ATLAS[kind],height=width*h/w/cos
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
    if(kind!=='skiff') shadows.push({x,y,z,width,kind,height})
  }
  return {batches:[...batches.values()],shadows}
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
    const material=lit?new T.MeshStandardMaterial(options):new T.MeshBasicMaterial(options)
    const mesh=new T.Mesh(geometry,material)
    mesh.castShadow=mesh.receiveShadow=lit
    mesh.name=action
    mesh.userData.cells=cells
    if(!rock) mesh.userData.opaque=({x,y})=>alpha[Math.min(height-1,Math.floor((1-y)*height))*width+Math.min(width-1,Math.floor(x*width))]>=107
    return mesh
  })
  const pos=[],uv=[],dark=[]
  const corner=(p,y,d)=>{ pos.push(p[0],y,p[1]); uv.push(0,0); dark.push(d) }
  const band=(a,b,c,d,y,near,far)=>{ for(const [p,s] of [[a,near],[b,near],[c,far],[a,near],[c,far],[d,far]]) corner(p,y,s) }
  for(const item of shadows) {
    const {x,y,z,width,kind,height}=item,base=footing(item)
    if(base) {
      // Contact line around the walls, then the wall's own shadow falling away from the sun.
      const skirt=footing(item,1+.9/width)
      for(let i=0;i<4;i++) { const j=(i+1)%4; band(base[i],base[j],skirt[j],skirt[i],y+.034,.62,0) }
      const reach=height*.42,lean=p=>[p[0]+reach*.8,p[1]-reach*.58]
      for(const [i,j] of [[1,2],[2,3]]) band(base[i],base[j],lean(base[j]),lean(base[i]),y+.03,.42,.2)
      continue
    }
    const water=kind==='skiff',tree=kind==='olive'||kind==='cypress'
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
