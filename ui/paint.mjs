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
    shadows.push({x,y,z,width,kind})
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
  const pos=[],uv=[]
  for(const {x,y,z,width,kind} of shadows) {
    const water=kind==='skiff'||kind==='rock'
    const depth=width*(water ? .24 : .32)
    for(const [a,b] of [[-1,-1],[-1,1],[1,1],[-1,-1],[1,1],[1,-1]]) {
      pos.push(x+a*width*.68+width*.035,y+.022,z+depth*(b-.37))
      uv.push(a,b)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  const shade=new T.Mesh(geo,new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:'varying vec2 local;void main(){local=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 local;void main(){gl_FragColor=vec4(.19,.12,.09,.63*(1.-smoothstep(.18,1.,length(local))));}'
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
