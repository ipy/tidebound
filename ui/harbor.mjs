import {loadPaint,paintedMeshes} from './paint.mjs'
import * as T from '../vendor/three.module.js'
import {town} from './town.mjs'
import {ship,pier} from './ship.mjs'

function water(reflection) {
  const plane=new T.PlaneGeometry(130,72,260,144)
  plane.rotateX(-Math.PI/2)
  plane.translate(0,0,34)
  const material=new T.ShaderMaterial({
    uniforms:{moored:{value:true},time:{value:0},reflection:{value:reflection.texture},resolution:{value:new T.Vector2()}},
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
      uniform sampler2D reflection;
      uniform vec2 resolution;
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
      void main(){
        vec2 uv=p.xz;
        float t=time*.32;
        float swell=noise(uv*.69+vec2(.4*t,-t));
        vec2 waves=vec2(p.x-.34*p.z,p.z+.09*p.x)*vec2(1.35,8.);
        float r=noise(waves+vec2(t,swell*2.-t));
        float sparkle=noise(waves*2.44-t);
        float light=noise(uv*.19+swell*.41);
        float shallows=1.-smoothstep(0.,13.,p.z+4.*light-2.);
        vec3 c=mix(vec3(.14,.36,.53),vec3(.37,.65,.66),shallows*.64+light*.4);
        c+=vec3(.06,.083,.081)*(r+swell+sparkle-1.48);
        float hull=moored ? length((uv-vec2(-1.6,2.)) / vec2(4.95,1.52)) : 100.;
        c*=.64+.36*smoothstep(.85,1.32,hull+r*.14);
        c*=.65+.35*smoothstep(.12,1.65,p.z+.42*r);
        vec2 uvScreen=gl_FragCoord.xy/resolution;
        uvScreen.y=1.-uvScreen.y;
        vec2 distortion=vec2(.01*(swell-.5)+.009*(r-.5),.026*(r-.5)+.006*(sparkle-.5));
        vec4 refl=texture2D(reflection,uvScreen+distortion);
        c=mix(c,refl.rgb*vec3(.75,.9,1.)+.04,refl.a*(.43-.21*light));
        float surf=min(p.z,abs(hull-1.)*2.);
        c+=vec3(.25,.27,.23)*(1.-smoothstep(.05,.39,surf))*(.24+.76*r);
        c+=vec3(1.,.96,.73)*smoothstep(1.24,1.52,r+.54*sparkle)*(.2+light);
        gl_FragColor=vec4(c,1.);
      }`
  })
  return new T.Mesh(plane,material)
}

const sites={west:-10,east:9}
export async function createHarbor(canvas,onPick) {
  const atlases=await loadPaint()
  const renderer=new T.WebGLRenderer({canvas,antialias:true})
  renderer.setPixelRatio(Math.min(1.6,window.devicePixelRatio))
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false
  const scene=new T.Scene()
  scene.background=new T.Color(0x9cc6c1)
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,180)
  const sun=new T.DirectionalLight(0xffefcf,2.35)
  sun.position.set(-19,30,14)
  Object.assign(sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,far:94})
  sun.shadow.mapSize.set(2048,2048)
  sun.shadow.normalBias=.025
  sun.shadow.bias=-.00018
  sun.castShadow=true
  scene.add(sun,new T.HemisphereLight(0xfff8ec,0xa5abb9,1.6))
  const reflection=new T.WebGLRenderTarget(1,1)
  reflection.texture.colorSpace=T.SRGBColorSpace
  const mirror=camera.clone()
  let dirty=true
  const sea=water(reflection), flagship=ship(), dock=pier()
  flagship.position.set(-1.6,0,2)
  scene.add(sea,flagship,dock)
  const markers=Object.entries(sites).map(([name,x])=>{
    const pad=new T.Mesh(new T.BoxGeometry(2.8,.14,6),
      new T.MeshBasicMaterial({color:0xffce72,transparent:true,opacity:.56}))
    pad.name=name
    pad.position.set(x,.6,3)
    const outline=new T.LineSegments(new T.EdgesGeometry(pad.geometry),new T.LineBasicMaterial({color:0xfff4b2}))
    pad.add(outline)
    scene.add(pad)
    return pad
  })
  let city=[], current, focused, key
  function highlight(mesh) {
    if(focused?.material.emissive) focused.material.emissive.set(0)
    else if(focused) focused.material.color.setRGB(1,1,1)
    focused=mesh
    if(focused?.material.emissive) focused.material.emissive.set(0x422b08)
    else if(focused) focused.material.color.setRGB(1.18,1.1,.82)
  }
  function update(port,site,preview,selection,rescued) {
    const next=[port,site,preview,selection,rescued].join('|')
    if(next===key) return
    key=next
    if(port!==current) {
      for(const item of city) {
        scene.remove(item)
        item.geometry.dispose()
        item.material.dispose()
      }
      const {terrain,anchors}=town(port)
      city=[...terrain,...paintedMeshes(anchors,atlases)]
      scene.add(...city)
      current=port
      home()
    }
    flagship.visible=!rescued
    sea.material.uniforms.moored.value=!rescued
    dock.visible=Boolean(site)
    if(site) dock.position.x=sites[site]
    for(const pad of markers) {
      pad.visible=Boolean(preview&&!site)
      pad.material.opacity=pad.name===preview ? .68 : .2
    }
    highlight([flagship,dock,...city].find(item=>item.name===selection))
    dirty=true
    renderer.shadowMap.needsUpdate=true
  }

  // A constant view vector makes free orbit impossible, including on touch.
  const ray=new T.Raycaster()
  const waterline=new T.Plane(new T.Vector3(0,1,0),0)
  const center=new T.Vector3()
  let zoom=1
  function aim() {
    dirty=true
    center.x=T.MathUtils.clamp(center.x,-11,11)
    center.z=T.MathUtils.clamp(center.z,-9,6)
    camera.position.copy(center).add(new T.Vector3(24,43,52))
    camera.lookAt(center)
    camera.zoom=zoom
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
  }
  function home() {
    center.set(0,0,-2.85)
    zoom=1
    aim()
  }
  function resize() {
    const w=canvas.clientWidth,h=canvas.clientHeight
    renderer.setSize(w,h,false)
    renderer.getDrawingBufferSize(sea.material.uniforms.resolution.value)
    reflection.setSize(Math.ceil(w*.66),Math.ceil(h*.66))
    const half=Math.max(20,Math.min(36,14.2*w/h))
    camera.left=-half
    camera.right=half
    camera.top=half*h/w
    camera.bottom=-camera.top
    if(h>w) {
      camera.top=18
      camera.bottom=-18
      camera.left=-18*w/h
      camera.right=-camera.left
    }
    aim()
  }
  window.addEventListener('resize',resize)
  resize()
  function point(x,y) {
    const bounds=canvas.getBoundingClientRect()
    ray.setFromCamera(new T.Vector2(2*(x-bounds.left)/bounds.width-1,1-2*(y-bounds.top)/bounds.height),camera)
    return ray.ray.intersectPlane(waterline,new T.Vector3())
  }
  function scale(factor,x=innerWidth/2,y=innerHeight/2) {
    const before=point(x,y)
    zoom=T.MathUtils.clamp(zoom*factor,.81,2.5)
    aim()
    center.add(before.sub(point(x,y)))
    aim()
  }
  function pick(x,y) {
    point(x,y)
    const objects=[flagship,dock,...city,...markers].filter(m=>m.visible&&m.name!=='shadows')
    const hit=ray.intersectObjects(objects,false).find(({object,uv})=>!object.userData.opaque||object.userData.opaque(uv))?.object
    return hit?.name==='town'?null:hit?.name
  }
  canvas.onwheel=e=>{
    e.preventDefault()
    scale(Math.exp(-.001*e.deltaY),e.clientX,e.clientY)
  }
  const fingers=new Map()
  let drag=false
  const distance=()=>[...fingers.values()][0].distanceTo([...fingers.values()][1])
  canvas.onpointerdown=e=>{
    if(e.button!==0) return
    canvas.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId,new T.Vector2(e.clientX,e.clientY))
    drag=fingers.size>1
  }
  canvas.onpointermove=e=>{
    const finger=fingers.get(e.pointerId)
    if(!finger) {
      canvas.style.cursor=pick(e.clientX,e.clientY)?'pointer':'grab'
      return
    }
    const next=new T.Vector2(e.clientX,e.clientY)
    if(!drag&&finger.distanceTo(next)<5) return
    drag=true
    if(fingers.size===2) {
      const prev=distance()
      finger.copy(next)
      scale(distance()/Math.max(prev,1),e.clientX,e.clientY)
    } else {
      center.add(point(finger.x,finger.y).sub(point(next.x,next.y)))
      finger.copy(next)
      aim()
    }
  }
  canvas.onpointercancel=e=>fingers.delete(e.pointerId)
  canvas.onpointerup=e=>{
    if(fingers.delete(e.pointerId)&&!drag) onPick(pick(e.clientX,e.clientY))
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  renderer.setAnimationLoop(ms=>{
    const t=reduced.matches?0:ms*.001
    sea.material.uniforms.time.value=t
    flagship.position.y=.041*Math.sin(1.4*t)
    flagship.rotation.x=.018*Math.sin(t)
    if(dirty) {
      // Reflect the eye below sea level. Flip vertical sampling in the shader.
      mirror.copy(camera)
      mirror.position.y *= -1
      mirror.lookAt(center)
      sea.visible=false
      const bg=scene.background
      scene.background=null
      renderer.setClearColor(0,0)
      renderer.setRenderTarget(reflection)
      renderer.render(scene,mirror)
      renderer.setRenderTarget(null)
      scene.background=bg
      sea.visible=true
      dirty=false
    }
    renderer.render(scene,camera)
  })
  function focusSite(site) {
    center.set(sites[site],0,innerHeight>innerWidth?10:1)
    aim()
  }
  return {update,home,scale,focusSite}
}
