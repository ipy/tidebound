import * as T from 'three'
import {SWELLS,chance} from './ink.mjs'
import {lightPositions} from './kit.mjs'
import {reef} from './relief.mjs'
import {porters,shift,stockBook} from './porters.mjs'
import {crowd,IDLE} from './figures.mjs'
import {bustleOf,townsfolk} from './streets.mjs'
import {paintedMeshes} from './paint.mjs'
import {quarter} from './center.mjs'
import {TOWERS,town,building,precinct,sketch,cellAt,spotOf} from './town.mjs'
import {CELLS,COLS,ROWS,RESERVED,rowOf,OPENING} from '../sim/region/ground.mjs'
import {vessel,pier} from './ship.mjs'
import {daylight} from './stage.mjs'
import {createField,laneOf} from './field.mjs'
import {dusk} from './skin.mjs'

// Eight mask samples per world unit, independent of pan and zoom.
function shoreline() {
  const canvas=document.createElement('canvas')
  canvas.width=1024; canvas.height=96
  const ctx=canvas.getContext('2d'),mask=new T.CanvasTexture(canvas)
  mask.flipY=false
  ctx.fillStyle='white'
  ctx.shadowColor='white'
  ctx.shadowBlur=5
  function draw(anchors) {
    ctx.clearRect(0,0,1024,96)
    for(const a of anchors) if(a.kind==='rock') reef(a,null,ring=>{
      ctx.beginPath()
      for(const [x,,z] of ring) ctx.lineTo(512+x*8,z*8)
      ctx.fill()
    })
    mask.needsUpdate=true
  }
  return {draw,mask}
}

function water(reflection,mask) {
  const plane=new T.PlaneGeometry(130,100,236,182)
  plane.rotateX(-Math.PI/2)
  plane.translate(0,0,48)
  const material=new T.ShaderMaterial({
    uniforms:{chance:{value:chance()},reefMask:{value:mask},moored:{value:true},time:{value:0},reflection:{value:reflection.texture},resolution:{value:new T.Vector2()},night:{value:0},tint:{value:new T.Vector3(1,1,1)}},
    vertexShader:`
      uniform float time;
      varying vec3 p;
      void main(){
        p=position;
        p.y=.047*sin(2.*p.z+time+.4*cos(p.x))+.022*cos(4.*p.x+time*.83);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      uniform float time;
      varying vec3 p;
      uniform bool moored;
      uniform sampler2D reflection,reefMask;
      uniform vec2 resolution;
      uniform vec3 tint;
      uniform float night;
      float hash(vec2 a){
        vec3 q=fract(vec3(a.xyx)*vec3(.1031,.1030,.0973));
        q+=dot(q,q.yzx+33.33);
        return fract((q.x+q.y)*q.z);
      }
      float noise(vec2 a){
        vec2 i=floor(a), f=fract(a); f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                   mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
      }
      ${SWELLS}
      void main(){
        vec2 uv=p.xz;
        float t=time*.32;
        float swell=noise(uv*.69+vec2(.4*t,-t));
        vec2 waves=vec2(p.x-.34*p.z,p.z+.09*p.x)*vec2(1.35,8.);
        float r=noise(waves+vec2(t,swell*2.-t));
        float sparkle=noise(waves*2.44-t);
        float light=noise(uv*.19+swell*.41);
        float shallows=1.-smoothstep(0.,13.,p.z+4.*light-2.);
        // The wind comes in from the open water, so the swells lie along the quay.
        vec3 w=swells(dabs(vec2(uv.y*1.5+uv.x*.42,uv.x*.95-uv.y*.3)*.7),t*1.25);
        vec3 c=lit(w,mix(vec3(.14,.36,.53),vec3(.37,.65,.66),shallows*.64+light*.34),vec3(.66,.84,.86),.2+.4*light);
        float hull=moored ? length((uv-vec2(-1.6,2.)) / vec2(4.95,1.52)) : 100.;
        c*=.64+.36*smoothstep(.85,1.32,hull+r*.14);
        c*=.65+.35*smoothstep(.12,1.65,p.z+.42*r);
        vec2 uvScreen=gl_FragCoord.xy/resolution;
        uvScreen.y=1.-uvScreen.y;
        // Ripples pull a reflection apart up and down, so it is read as a long soft smear, never as single points.
        vec2 distortion=vec2(.008*(swell-.5)+.003*(r-.5),.012*(r-.5))+vec2(.003,.008)*w.yz*.5;
        vec4 refl=vec4(0.);
        for(float i=-3.;i<=3.;i++) { vec4 q=texture2D(reflection,uvScreen+distortion+vec2(.0011*i*(r-.5)*2.,.0034*i)); refl+=vec4(q.rgb*q.a,q.a)*(4.-abs(i))/16.; }
        refl.rgb/=max(refl.a,.001);
        c=mix(c,refl.rgb*vec3(.75,.9,1.)+.04,refl.a*(.43-.21*light));
        float edge=texture2D(reefMask,vec2(p.x/128.+.5,p.z/12.)).a*(1.-smoothstep(11.2,11.9,p.z));
        c*=1.-.48*smoothstep(.025,.45,edge);
        float foam=smoothstep(.08,.55,edge+.4*(r-.5))*smoothstep(.35,.92,sparkle+.25*swell);
        c+=vec3(.57,.71,.66)*foam;
        float surf=min(p.z,abs(hull-1.)*2.);
        c+=vec3(.25,.27,.23)*(1.-smoothstep(.05,.39,surf))*(.24+.76*r);
        c+=vec3(1.,.96,.73)*smoothstep(1.38,1.6,r+.54*sparkle)*(.1+.5*light);
        c*=tint;
        // Water keeps little color under the moon, and breaks its light into a path of glints.
        c=mix(c,vec3(dot(c,vec3(.3,.59,.11)))*vec3(.62,.98,1.42),night*.45);
        float path=exp(-pow((uvScreen.x-.6+.06*(swell-.5))/.17,2.))*smoothstep(1.,3.5,p.z);
        c+=vec3(.72,.84,.95)*night*(path*(.05+.75*smoothstep(.5,.92,r*.55+w.x*.45))+.1*smoothstep(.72,1.,w.x*.6+r*.4))*(1.-.7*refl.a);
        gl_FragColor=vec4(c,1.);
      }`
  })
  return new T.Mesh(plane,material)
}


const PIERS={west:-9,east:9}
// Roadstead positions for everyone else's ships, nearest first.
const ROADS=[[-15,9.5,.25],[13,11.5,-.2],[1,14,.1],[-24,13,.35],[24,15,-.3],[-8,20,.15],[11,22,0]]
export const PENNANTS={you:0xcc3221,bellaver:0x2e5c9e,marojevic:0xf2efe2,esposito:0xe0a526,almeida:0x2f7d4f,karim:0x7d3c98,lin:0xd4622a,straelen:0x3b4f63,salazar:0x9c2f4f,murad:0x1f7a6a,wulff:0x8a6a3a,zuhra:0xe07a5a,chetty:0xc9a21f,sekar:0x6f9a35,naya:0x8a3b2e,raider:0x1d1b1a,guild:0x4c8a5a,client:0x8c6bb0,
  venice:0xa8332b,austria:0xc9a22f,ragusa:0x3f6fa3,ottoman:0x3f7a4c,naples:0xb5622d,papal:0x8a5a9c,genoa:0xd8d2c0,spain:0xd3a02c,portugal:0x2f6f4a,england:0xc3473a,poland:0xb3455e,kongo:0x4a7fa8,hormuz:0x7a4a8c,calicut:0xd07a2a,bantam:0x5b8a3a,ternate:0x2f8a86,muscovy:0x6a7f9a,golconda:0xa8782f,tondo:0xb8622f,ming:0xb8482f,japan:0x4a4a6a,
  'seat-a':0x1f8f8a,'seat-b':0xd8579a,'seat-c':0x8fb52e,'seat-d':0x5a4fc4}

export function createHarbor({renderer,ink,still},art) {
  const scene=new T.Scene()
  scene.background=new T.Color(0x9cc6c1)
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,180)
  const sun=new T.DirectionalLight(0xffe9c4,2.35)
  sun.position.set(-16,24,26)
  Object.assign(sun.shadow.camera,{left:-38,right:38,top:34,bottom:-34,far:100})
  sun.shadow.mapSize.set(2048,2048)
  sun.shadow.normalBias=.025
  sun.shadow.bias=-.00018
  sun.castShadow=true
  const sky=new T.HemisphereLight(0xfff8ec,0xd2b08c,1.7)
  scene.add(sun,sky)
  const reflection=new T.WebGLRenderTarget(1,1)
  reflection.texture.colorSpace=T.SRGBColorSpace
  const mirror=camera.clone()
  const coast=shoreline(),sea=water(reflection,coast.mask)
  scene.add(sea)
  let dirty=true
  const docks={}
  for(const [name,x] of Object.entries(PIERS)) {
    docks[name]=pier()
    docks[name].name=name
    docks[name].position.x=x
    scene.add(docks[name])
  }
  const markers=Object.entries(PIERS).map(([name,x])=>{
    const pad=new T.Mesh(new T.BoxGeometry(2.8,.14,6),new T.MeshBasicMaterial({color:0xffce72,transparent:true,opacity:.56}))
    pad.name=name
    pad.position.set(x,.6,3)
    pad.add(new T.LineSegments(new T.EdgesGeometry(pad.geometry),new T.LineBasicMaterial({color:0xfff4b2})))
    scene.add(pad)
    return pad
  })
  // The builder's plan, drawn over the town so that ground behind a roof can be seen and chosen.
  const plan=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,depthTest:false,side:T.DoubleSide}))
  plan.name='plan'; plan.visible=false; plan.renderOrder=3
  const kerbs=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xfff3cf,depthTest:false,transparent:true,opacity:.75}))
  kerbs.visible=false; kerbs.renderOrder=3; kerbs.name='kerbs'
  const ring=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xfff6cf,depthTest:false,transparent:true}))
  ring.visible=false; ring.renderOrder=6; ring.name='ring'
  scene.add(plan,kerbs,ring)
  const field=createField(); scene.add(field.ground)
  const SHADES=[[.78,.25,.14],[.88,.5,.16],[.93,.76,.25],[.6,.76,.28],[.2,.68,.36]]
  function mark(tint,chosen) {
    const xyz=[],rgba=[],cells=[],edge=[]
    const face=(i,w,d,c,a,lift=0)=>{ const {x,y,z}=spotOf(i); for(const [u,v] of [[-1,-1],[-1,1],[1,1],[-1,-1],[1,1],[1,-1]]) { xyz.push(x+u*w,y+.16+lift,z+v*d); rgba.push(...c,a) } cells.push(i)
      const at=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*w,y+.17,z+v*d]); at.forEach((p,n)=>edge.push(...p,...at[(n+1)%4])) }
    for(let i=0;i<CELLS;i++) if(tint[i]!==null) face(i,2.55,2.2,SHADES[Math.min(4,Math.floor(tint[i]*5))],i===chosen?.2:.5)
    plan.geometry.dispose()
    plan.geometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(xyz,3)).setAttribute('color',new T.Float32BufferAttribute(rgba,4))
    plan.userData.cells=cells
    kerbs.geometry.dispose(); kerbs.geometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(edge,3))
  }
  // While a building is in hand the town steps back, so the ground shows through it. What the captain owns stays solid.
  function fade() {
    for(const m of city) if(m.userData.house) {
      const see=fighting?.62:plan.visible?.5:1
      Object.assign(m.material,{transparent:see<1,opacity:see}); m.material.needsUpdate=true; m.renderOrder=plan.visible?1:0
    } else if(m.userData.opaque) {
      const own=m.name!=='town'
      Object.assign(m.material,{transparent:plan.visible||fighting,opacity:fighting?.62:plan.visible&&!own?.55:1,alphaTest:fighting?.26:plan.visible&&!own?.23:.42,alphaToCoverage:!plan.visible&&!fighting}); m.material.needsUpdate=true
      m.renderOrder=plan.visible?/^cell/.test(m.name)?5:1:0
    }
  }
  // The plot under the pointer, or the chosen one, is roped off in light. Two passes give the line some weight.
  function outline(i) {
    const xyz=[]
    if(i!==null) { const {x,y,z}=spotOf(i); for(const g of [0,.07,.14]) { const c=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,v])=>[x+u*(2.62+g),y+.18,z+v*(2.27+g)]); c.forEach((p,n)=>xyz.push(...p,...c[(n+1)%4])) } }
    ring.geometry.dispose(); ring.geometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(xyz,3)); ring.visible=i!==null
  }
  let ghost=[]
  function carry(port,type,i) {
    drop(ghost); ghost=[]
    if(i===null) return
    const mesh=sketch(port,type,i)
    mesh.renderOrder=4; mesh.castShadow=false; mesh.material.transparent=true
    tone(mesh); ghost=[mesh]; scene.add(mesh)
  }
  // A halo is a flat square at one depth. It stands a little nearer the eye, so that a tree beside the lamp does not cut it in a straight line.
  const lamps=new T.Points(new T.BufferGeometry(),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    uniforms:{night:{value:0},size:{value:1}},
    vertexShader:'uniform float size;void main(){vec4 eye=modelViewMatrix*vec4(position,1.);eye.z+=3.5;gl_Position=projectionMatrix*eye;gl_PointSize=size;}',
    fragmentShader:'uniform float night;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(vec3(1.,.66,.28)*(pow(max(0.,1.-d),5.)*.5+pow(max(0.,1.-d),1.6)*.36)*night,1.);}'}))
  scene.add(lamps)
  const cityPort=()=>cityKey?JSON.parse(cityKey)[0]:''
  const stageStock=stockBook()
  // Houses begun while the captain looks, and buildings shown only as far as they have come.
  const RAISE=20
  let walkers=null,begun=[],settled='',shadeDue=0
  const streets=bustleOf()
  function show(mesh,share) {
    const {from,to}=mesh.userData.grow
    mesh.material.clippingPlanes??=[new T.Plane(new T.Vector3(0,-1,0),0)]; mesh.material.clipShadows=true
    mesh.material.clippingPlanes[0].constant=from+(to-from)*share
  }
  let clock=12, lived=[], customs='west', fleet=[], city=[], people=[], folk=null, hands=null, crew, quayTime=0, cityKey='', fleetKey='', planKey='', ghostKey='', placing=false, fighting=false, selection='', hour=12, busy=true
  function drop(items) {
    for(const item of items) { scene.remove(item); item.geometry?.dispose(); item.material?.dispose(); item.dispose?.() }
  }
  const shaded=()=>{ dirty=true; renderer.shadowMap.needsUpdate=true }
  function tone(mesh) {
    const lit=mesh.name===selection||mesh.name==='goods'&&selection==='market'
    if(mesh.material.emissive&&!mesh.material.userData.foliage) mesh.material.emissive.set(lit?0x3a2508:0)
    else if(mesh.material.color) { const d=daylight(hour),k=mesh.material.userData.foliage?1-.5*d.night:1; mesh.material.color.setRGB(...d.tint.map((v,i)=>v*k*(lit?[1.2,1.1,.84][i]:1))) }
  }
  function update({port,towers,houses=OPENING[port].houses,steps=OPENING[port].steps,bustle,berths,stock,now,works,ships,select,folk:census=null,placing:laying=false,berth=false,tint=null,chosen=null,hover=null,carried=null,fight=null,squad=[],flag='',guest=null}) {
    const nextCity=JSON.stringify([port,!!towers,houses,steps,bustle,guest?.id,works.map(b=>[b.type,b.rank??0,b.lot,b.done,b.done?0:Math.round(b.share*10)])])
    if(nextCity!==cityKey) {
      const moved=!cityKey.startsWith('["'+port+'"')
      cityKey=nextCity
      drop([...city,...people])
      // A new house in a town already on view is built before the captain's eyes. One day of the game may add several.
      const fresh=moved||laying||still.matches?[]:houses.filter(i=>!lived.includes(i)&&!works.some(b=>b.lot===i))
      begun=begun.filter(b=>!moved&&houses.includes(b.lot)&&b.age<RAISE).concat(fresh.map((lot,n)=>({lot,age:-n*1.5})))
      if(!laying) lived=houses
      const {terrain,houses:built,anchors,folk:standing,coast:custom,...ways}=town(port,{houses,steps,bustle,works,begun:begun.map(b=>b.lot),guest})
      for(const b of begun) { b.meshes=building(port,b.lot); for(const m of b.meshes) show(m,Math.max(0,b.age/RAISE)) }
      for(const m of terrain) if(m.userData.grow) show(m,m.userData.grow.share)
      streets.settle({...ways,steps:ways.flights,pop:census?.pop??0,pulse:census?.pulse},moved); if(moved) { settled=''; streets.fill(now) }
      for(const b of fresh) streets.welcome(1,true,b)
      coast.draw(anchors)
      city=[...terrain,...built,...begun.flatMap(b=>b.meshes),...paintedMeshes(anchors,art)]
      if(towers&&TOWERS.has(port)) city.push(towers.landmark(lamps.material.uniforms.night,port))
      if(moved) crew=shift()
      customs=custom
      const mesh=crowd(standing.map(p=>({coast:custom,...p})),port.length*7+3)
      mesh.castShadow=true
      folk=t=>standing.forEach((p,i)=>mesh.userData.set(i,p,IDLE[p.act](t+i*2.7)))
      hands=porters(custom,bustle,.77,crew)
      walkers=townsfolk(custom,streets)
      people=[mesh,...hands.meshes,...walkers.meshes]
      folk(quayTime); hands.pose(quayTime); walkers.pose(quayTime); hands.tone(daylight(hour)); walkers.tone(daylight(hour))
      scene.add(...city,...people)
      const lights=lightPositions([...terrain,...built])
      if(towers&&TOWERS.has(port)) lights.push(precinct.x+towers.gate(port)-.42,precinct.y+.97,precinct.z+1.26)
      lamps.geometry.dispose()
      lamps.geometry=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(lights,3))
      if(moved) home()
      fade()
      shaded()
    }
    const nextFleet=JSON.stringify(ships)
    if(nextFleet!==fleetKey) {
      fleetKey=nextFleet
      for(const s of fleet) scene.remove(s)
      let slot=0
      fleet=ships.slice(0,ROADS.length+1).map(({id,hull,owner,flag})=>{
        const s=vessel(hull,PENNANTS[owner])
        const [x,z,turn]=flag?[-1.6,2.1,0]:ROADS[slot++]
        s.position.set(x,0,z); s.rotation.y=turn
        s.userData.canvas(flag?1:0)
        s.name=id
        s.userData.turn=turn
        scene.add(s)
        return s
      })
      sea.material.uniforms.moored.value=ships.some(s=>s.flag)
      shaded()
    }
    for(const [name,dock] of Object.entries(docks)) dock.visible=works.some(b=>b.lot===name&&b.done)
    for(const pad of markers) {
      const work=works.find(b=>b.lot===pad.name)
      pad.visible=!work?.done&&(Boolean(work)||berth)
      pad.material.opacity=pad.name===select?.toString()?.8:berth?.3:.24
    }
    const nextPlan=tint?JSON.stringify([tint,chosen]):''
    if(nextPlan!==planKey) { planKey=nextPlan; if(nextPlan) mark(tint,chosen); kerbs.visible=plan.visible=Boolean(nextPlan); fade() }
    const nextGhost=JSON.stringify([port,carried,hover,chosen])
    if(nextGhost!==ghostKey) { ghostKey=nextGhost; outline(chosen??hover); carry(port,carried,carried&&chosen===null?hover:null) }
    if(laying!==placing) { placing=laying; placing?survey(berth):home() }
    if(Boolean(fight)!==fighting) { fighting=Boolean(fight); fade(); fighting?watch(fight):home() }
    field.update(fight,{steps,works},squad,flag==='ottoman'?'levant':customs)
    crew.observe(berths,now,bustle,stageStock(port,now,stock))
    // Each week's gain or loss is seen once: families who come along the street, or leave by it.
    if(census) {
      clock=now; streets.count(census)
      const week=port+Math.floor(now/168)
      if(settled!==week&&census.came) { settled=week; streets.welcome(Math.min(3,Math.ceil(Math.abs(census.came)/25)),census.came>0) }
    }
    for(const p of people) p.visible=!fighting
    selection=select??''
    for(const mesh of [...city,...Object.values(docks)]) if(mesh.name!=='shadows') tone(mesh)
    dirty=true
  }
  function light(next) {
    hour=next
    const d=daylight(hour)
    sun.intensity=d.sun*1.12; sun.color.copy(d.sunColor); sky.intensity=d.sky*1.06
    sky.color.set(0xfff8ec).lerp(new T.Color(0xa7c6ff),d.night)
    sky.groundColor.set(0xa5abb9).lerp(new T.Color(0x889cc9),d.night)
    sea.material.uniforms.tint.value.set(...d.tint)
    scene.background.setRGB(.61*d.tint[0],.776*d.tint[1],.757*d.tint[2])
    sea.material.uniforms.night.value=lamps.material.uniforms.night.value=dusk.value=d.night
    for(const mesh of city) if(mesh.name!=='shadows') tone(mesh)
    hands?.tone(d); walkers?.tone(d)
    dirty=true
  }

  // A constant view vector makes free orbit impossible, including on touch.
  const ray=new T.Raycaster(),flat=new T.Plane(new T.Vector3(0,1,0),0),center=new T.Vector3()
  let zoom=1,high=1
  function aim() {
    dirty=true
    center.x=T.MathUtils.clamp(center.x,-27,placing&&tall()?46:27)
    center.z=T.MathUtils.clamp(center.z,-33,placing&&tall()?46:12)
    camera.position.copy(center).add(new T.Vector3(24,43,52))
    camera.lookAt(center)
    camera.zoom=zoom
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    lamps.material.uniforms.size.value=high/(camera.top-camera.bottom)*zoom*4.6
  }
  // On a tall screen the builder's sheet covers the lower half, so the view looks at ground well below the town.
  const tall=()=>innerHeight>innerWidth
  const above=(x,z)=>{ const d=.44*18/zoom/.6; center.set(x+d*.42,0,z+d*.91) }
  // The whole town above the builder's bar.
  function survey(berth) {
    zoom=tall()?berth?.5:.36:berth?.95:.66
    if(tall()) above(0,berth?0:-17); else center.set(berth?3:4,0,berth?9:-10)
    aim()
  }
  // The whole ground of a fight, from the boats to the seat of the town.
  function watch({seat}) {
    const [,,z]=laneOf(seat)
    follow=true; zoom=tall()?.62:T.MathUtils.clamp(27/(12-z*.72),.5,1.05); center.set(0,0,z*.4+(tall()?9:3)); aim()
  }
  // Keeps the captain's companies and the way to the seat in view, until the captain moves the view by hand.
  function chase(dt) {
    const h=follow&&field.heart()
    if(!h) return
    const [x,z]=field.seat(),pull=1-Math.exp(-dt*1.4),mid=tall()?.2:.45,to=[h[0]+(x-h[0])*mid,h[1]+(z-h[1])*mid+(tall()?10:4)]
    if(Math.hypot(to[0]-center.x,to[1]-center.z)<.05) return
    center.x+=(to[0]-center.x)*pull; center.z+=(to[1]-center.z)*pull; aim()
  }
  let follow=false
  function home() { if(fighting) follow=true; if(tall()) { center.set(-2.6,0,-7.6); zoom=.84 } else { center.set(0,0,-1.6); zoom=1 } aim() }
  function resize(w,h) {
    high=h*renderer.getPixelRatio()
    renderer.getDrawingBufferSize(sea.material.uniforms.resolution.value)
    reflection.setSize(Math.ceil(w*.66),Math.ceil(h*.66))
    const half=h>w?18*w/h:Math.max(20,Math.min(36,14.2*w/h))
    camera.left=-half; camera.right=half
    camera.top=half*h/w; camera.bottom=-camera.top
    aim()
  }
  const point=(x,y)=>{ ray.setFromCamera(new T.Vector2(x,y),camera); return ray.ray.intersectPlane(flat,new T.Vector3()) }
  function zoomBy(factor,x,y) {
    const before=point(x,y)
    zoom=T.MathUtils.clamp(zoom*factor,placing&&tall()?.32:.62,2.6)
    aim()
    center.add(before.sub(point(x,y)))
    aim()
  }
  function pan(a,b) { follow=false; center.add(point(...a).sub(point(...b))); aim() }
  // What the last pick touched, for the slip with its name: a part of the town, a card, or null.
  let seen=null
  function pick(x,y) {
    seen=null
    if(field.on()) {
      const unit=field.pick(x,y,camera,(camera.top-camera.bottom)/(camera.right-camera.left))
      if(unit) return 'unit'+unit
      let best=null,near=4.2
      for(let i=0;i<CELLS;i++) { const [a,b,c]=laneOf(i); flat.constant=-b; const p=point(x,y); flat.constant=0; if(p) { const d=Math.hypot(p.x-a,(p.z-c)*1.2); if(d<near) { near=d; best=i } } }
      return best===null?null:'cell'+best
    }
    point(x,y)
    // With a building in hand the ground itself is what counts, not the roof in front of it.
    if(placing) {
      if(!plan.visible) return ray.intersectObjects(markers.filter(m=>m.visible),false)[0]?.object.name??null
      const [on]=ray.intersectObject(plan,false)
      if(on) return 'cell'+plan.userData.cells[Math.floor(on.faceIndex/2)]
      for(let r=ROWS-1;r>=0;r--) { flat.constant=-spotOf(r*COLS+6).y; const p=ray.ray.intersectPlane(flat,new T.Vector3()),i=p&&cellAt(p.x,p.z); if(i!==null&&rowOf(i)===r) { flat.constant=0; return 'cell'+i } }
      flat.constant=0
      return null
    }
    const objects=[...fleet,...Object.values(docks),...city,...markers].filter(m=>m.visible&&m.name!=='shadows')
    const found=ray.intersectObjects(objects,true).find(({object:o,uv})=>o.visible&&(!o.userData.opaque||o.userData.opaque(uv)))
    if(!found) return null
    const hit=found.object
    // A house or a piece of ground stands for its cell.
    if(hit.name==='town') {
      const i=hit.userData.cells?.[found.instanceId??found.faceIndex]??cellAt(found.point.x,found.point.z-(found.point.y>1.6?1.6:0))
      if(i===null||RESERVED.has(i)) { const {x,y,z}=found.point; seen=quarter('town',x,y,z,TOWERS.has(cityPort())); return null }
      return 'cell'+i
    }
    const name=hit.parent?.isGroup?hit.parent.name:hit.name
    if(name==='goods') { const {x,z}=found.point; seen=Math.hypot(x-7.1,z+3.4)<2.2?'stall':null; return 'market' }
    if(['market','log'].includes(name)) {
      const {x,y,z}=found.point
      seen=quarter(name,x,y,z)
      // Work is posted at the head of the square only.
      if(name==='log'&&seen!=='head') return null
    }
    return ['town','shore',''].includes(name)?null:name
  }
  // Everyone and everything that moves by itself ashore.
  function live(dt) {
    quayTime+=dt
    crew.advance(dt); streets.advance(dt,clock)
    folk(quayTime); hands.pose(quayTime); walkers.pose(quayTime)
    // Houses rise course by course. The shadows follow a few times a second at most.
    const active=begun.filter(b=>b.meshes[1].material.clippingPlanes)
    if(active.length) {
      for(const b of active) { b.age+=dt; const share=Math.max(0,b.age/RAISE); for(const m of b.meshes) show(m,share); if(share>=1) { b.meshes[1].material.clippingPlanes=null; b.meshes[1].material.needsUpdate=true; b.meshes[0].visible=false; shadeDue=0 } }
      if((shadeDue-=dt)<=0) { shadeDue=.7; shaded() }
    }
  }
  function frame(t,dt) {
    sea.material.uniforms.time.value=t
    for(const [i,s] of fleet.entries()) {
      s.position.y=.041*Math.sin(1.4*t+i)
      s.rotation.x=.018*Math.sin(t+i*2)
      if(s.position.z>5) s.rotation.y=s.userData.turn+.07*Math.sin(t*.21+i)
    }
    if(field.on()) chase(dt)
    if(busy&&!still.matches&&!fighting&&Number.isFinite(dt)&&dt>0) live(dt)
    if(dirty) {
      // Reflect the eye below sea level. Flip vertical sampling in the shader.
      mirror.copy(camera)
      mirror.position.y*=-1
      mirror.lookAt(center)
      sea.visible=lamps.visible=false
      const moving=[...hands?.meshes??[],...walkers?.meshes??[]],ashore=field.ground.visible; field.ground.visible=false; for(const m of moving) m.visible=false
      const bg=scene.background
      scene.background=null
      renderer.setClearColor(0,0)
      renderer.setRenderTarget(reflection)
      renderer.clear()
      renderer.render(scene,mirror)
      renderer.setRenderTarget(null)
      scene.background=bg
      sea.visible=lamps.visible=true
      for(const m of moving) m.visible=!fighting
      field.ground.visible=ashore
      dirty=false
    }
    field.move(t,dt,daylight(hour).night,high/(camera.top-camera.bottom)*zoom)
    ink.draw(scene,camera,daylight(hour).night)
    field.frame(renderer,camera)
  }
  // Bring a place beside the open panel, which covers the right of a wide window and the foot of a tall one.
  function focus(x,z=0) {
    if(innerHeight>innerWidth) center.set(x+5,0,z+11)
    else center.set(x+9,0,z-4)
    aim()
  }
  const visit=i=>{ const {x,z}=spotOf(i); focus(x,z) }
  // Moves the view only when a plot chosen by key lies outside it.
  function keep(i) {
    const {x,y,z}=spotOf(i),p=new T.Vector3(x,y,z).project(camera),[low,most]=tall()?[.27,.6]:[-.3,.7]
    if(Math.abs(p.x)<.9&&p.y<most&&p.y>low) return
    follow=false; tall()?above(x,z):center.set(x,0,z+4); aim()
  }
  return {update,light,home,live,seen:()=>seen,zoom:zoomBy,pan,pick,frame,resize,focus,show:visit,keep,spot:i=>field.screen(i,camera),enter:shaded,work:on=>{ busy=on }}
}
