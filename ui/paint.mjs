import * as T from '../vendor/three.module.js'

// A shared asset definition for the fixed camera, in source pixels.
// Bounds omit unused margins. Placement uses the bottom center of the artwork.
const regions = {
  heaps:[2,10,54,495,431],
  horse:[2,517,97,1022,409],
  porter:[2,1126,31,1452,483],
  merchants:[2,43,522,467,1008],
  cart:[2,517,546,982,960],
  flowers:[2,1034,537,1526,976],
  home: [0,45,42,455,476],
  shop: [0,556,10,957,488],
  court: [0,1025,79,1524,465],
  stores: [0,14,578,502,968],
  church: [0,568,515,965,1002],
  stairs: [0,1035,541,1518,997],
  olive: [1,8,27,509,501],
  cypress: [1,576,5,935,505],
  rock: [1,1032,95,1525,460],
  stand: [1,10,534,483,1004],
  team: [1,515,568,1014,977],
  skiff: [1,1040,621,1521,920]
}
// Where each painted wall meets the ground: left corner, front corner, right corner, in source pixels.
const footings={
  home:[[100,434],[360,464],[430,362]],shop:[[582,456],[853,474],[927,384]],court:[[1044,388],[1420,446],[1508,284]],
  stores:[[34,894],[410,952],[482,830]],church:[[610,930],[858,988],[950,888]],stairs:[[1060,924],[1416,984],[1470,926]]
}
// The outline a painted building really covers on level ground. The view is fixed, so each
// pixel above the baseline is a known step away from the eye.
export function footing({kind,x,z,width},grow=1) {
  const corners=footings[kind]
  if(!corners) return null
  const [,l,,r,b]=regions[kind],unit=width/(r-l),norm=Math.hypot(24,52)
  const [a,f,c]=corners.map(([px,py])=>{
    const side=(px-(l+r)/2)*unit,away=(b-py)*unit/.6
    return [x+(side*52-away*24)/norm,z-(side*24+away*52)/norm]
  })
  const back=[a[0]+c[0]-f[0],a[1]+c[1]-f[1]],mid=[(a[0]+c[0])/2,(a[1]+c[1])/2]
  return [a,f,c,back].map(([u,v])=>[mid[0]+(u-mid[0])*grow,mid[1]+(v-mid[1])*grow])
}
export const sheets = ['houses','quay','cargo']
export async function loadPaint() {
  return Promise.all(sheets.map(async name=>{
    const url = new URL('./art/'+name+'.png',import.meta.url)
    const image = new Image()
    image.src=url.href
    await image.decode()
    if(image.width!==1536||image.height!==1024) throw Error('Unexpected atlas size: '+name)
    const canvas=document.createElement('canvas')
    canvas.width=image.width
    canvas.height=image.height
    const ctx=canvas.getContext('2d')
    ctx.drawImage(image,0,0)
    const {data}=ctx.getImageData(0,0,image.width,image.height)
    const alpha=new Uint8Array(image.width*image.height)
    for(let i=0;i<alpha.length;i++) alpha[i]=data[i*4+3]
    const map=new T.Texture(image)
    map.colorSpace=T.SRGBColorSpace
    map.needsUpdate=true
    return {map,alpha}
  }))
}

// Build one vertex-colored cutout batch per sheet and action. The horizontal
// axis is parallel to the screen, but the up axis stays vertical in the world.
export function district(anchors) {
  const batches=new Map()
  const shadows=[]
  const norm=Math.hypot(24,52)
  for(const {kind,x,y,z,width,action='town',tint=0xffffff} of anchors) {
    const [sheet,l,t,r,b]=regions[kind]
    const height=width*(b-t)/(r-l)/.8
    const key=sheet+action
    if(!batches.has(key)) batches.set(key,{sheet,action,xyz:[],uv:[],rgb:[]})
    const {xyz,uv,rgb}=batches.get(key)
    const tone=new T.Color(tint)
    for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]) {
      const h=(u-.5)*width
      xyz.push(x+h*52/norm,y+v*height,z-h*24/norm)
      uv.push((l+u*(r-l))/1536,1-(b-v*(b-t))/1024)
      rgb.push(...tone.toArray())
    }
    shadows.push({x,y,z,width,kind,height})
  }
  return {batches:[...batches.values()],shadows}
}

export function paintedMeshes(anchors,atlases) {
  const {batches,shadows}=district(anchors)
  const objects=batches.map(({sheet,action,xyz,uv,rgb})=>{
    const {map,alpha}=atlases[sheet]
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    const material=new T.MeshBasicMaterial({map,alphaTest:.42,vertexColors:true,side:T.DoubleSide})
    const mesh=new T.Mesh(geometry,material)
    mesh.name=action
    mesh.userData.opaque=({x,y})=>alpha[Math.floor((1-y)*1024)*1536+Math.floor(x*1536)]>=107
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
    const water=kind==='skiff'||kind==='rock',tree=kind==='olive'||kind==='cypress'
    const half=width*(water?.55:tree?.34:.46),depth=width*(water?.2:.17)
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
export function walkers(atlases) {
  return Array.from({length:7},(_,i)=>{
    const [mesh]=paintedMeshes([{kind:'porter',x:0,y:.78,z:0,width:.56,action:'people'}],atlases)
    const from=-15+i*4.3,to=from+5+i%3*2,z=-.75-(i%4)*.55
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
