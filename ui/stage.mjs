// One renderer and one set of gestures shared by the harbor and the open sea.
import * as T from 'three'
import {createInk} from './ink.mjs'

const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
// Light for an hour of the day. tint multiplies painted cutouts and water.
export function daylight(hour) {
  const h=((hour%24)+24)%24
  const night=h<5||h>=21?1:h<7?(7-h)/2:h>=18.5?(h-18.5)/2.5:0
  const low=Math.max(0,1-Math.abs(h-6.6)/1.5,1-Math.abs(h-18.9)/1.7)
  let tint=mix([1,1,1],[.30,.42,.60],night)
  tint=mix(tint,[tint[0]*1.12,tint[1]*.88,tint[2]*.74],low)
  return {night,low,tint,sun:2.35*(1-.5*night),sky:1.6*(1-.62*night),sunColor:new T.Color().setRGB(...mix([1,.93,.8],[.5,.68,1],night)).lerp(new T.Color(0xff9a55),low*.6)}
}
export function createStage(canvas,{onPick,onHover}) {
  const renderer=new T.WebGLRenderer({canvas,antialias:false})
  // Drawn finer than the screen where the machine keeps up, never coarser than the screen's own points.
  const finest=()=>Math.max(1.5,Math.min(2,window.devicePixelRatio)),RATIOS=[1,.8,.62]
  let grade=0,slow=0,heavy=0,held=false
  const ratio=()=>Math.max(1,finest()*RATIOS[grade])
  renderer.setPixelRatio(ratio())
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false
  const ink=createInk(renderer)
  let view=null
  const size=()=>[canvas.clientWidth,canvas.clientHeight]
  function show(next) {
    if(view===next) return
    view=next
    view.resize(...size())
  }
  window.addEventListener('resize',()=>{ renderer.setSize(...size(),false); view?.resize(...size()) })
  renderer.setSize(...size(),false)
  const at=e=>{
    const b=canvas.getBoundingClientRect()
    return [2*(e.clientX-b.left)/b.width-1,1-2*(e.clientY-b.top)/b.height]
  }
  canvas.addEventListener('wheel',e=>{ e.preventDefault(); view?.zoom(Math.exp(-.001*e.deltaY),...at(e)) },{passive:false})
  const fingers=new Map()
  let drag=false
  const spread=()=>{ const [a,b]=[...fingers.values()]; return Math.hypot(a.x-b.x,a.y-b.y) }
  canvas.onpointerdown=e=>{
    if(e.button!==0) return
    canvas.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,at:at(e)})
    drag=fingers.size>1
  }
  canvas.onpointermove=e=>{
    const f=fingers.get(e.pointerId)
    if(!f) { if(view) { const id=view.pick(...at(e)); canvas.style.cursor=id?'pointer':'grab'; onHover?.(id,view.seen?.()??null,e) } return }
    if(!drag&&Math.hypot(e.clientX-f.x,e.clientY-f.y)<6) return
    drag=true
    const before=fingers.size===2?spread():0,from=f.at
    Object.assign(f,{x:e.clientX,y:e.clientY,at:at(e)})
    if(fingers.size===2) view?.zoom(spread()/Math.max(1,before),...f.at)
    else view?.pan(from,f.at)
  }
  canvas.onpointerleave=e=>{ if(!fingers.has(e.pointerId)) onHover?.(null,null,e) }
  canvas.onpointercancel=e=>fingers.delete(e.pointerId)
  canvas.onpointerup=e=>{
    const had=fingers.delete(e.pointerId)
    if(had&&!drag&&view) { const id=view.pick(...at(e)); onPick(id,view.ground?.(...at(e)),view.seen?.()??null,e) }
  }
  const still=matchMedia('(prefers-reduced-motion: reduce)')
  let last=0
  let covered=false
  renderer.setAnimationLoop(ms=>{
    if(covered) return
    const gap=ms-last,dt=Math.min(.1,gap/1000)
    // A second and a half of slow frames, at least four of them, steps the drawing down once. The last step puts the brush away. A hidden tab does not count.
    if(document.hidden||gap<=30) { slow=Math.max(0,slow-2*gap); heavy=0 } else { slow+=gap; heavy++ }
    if(!held&&slow>1500&&heavy>3&&grade<RATIOS.length-1&&view) { grade=gap>250?RATIOS.length-1:grade+1; slow=heavy=0; if(grade===RATIOS.length-1) ink.brush=0; renderer.setPixelRatio(ratio()); view.resize(...size()) }
    last=ms
    view?.frame(still.matches?0:ms/1000,dt)
  })
  return {renderer,ink,show,hold:()=>{ held=true },zoom:f=>view?.zoom(f,0,0),home:()=>view?.home(),still,cover:v=>{ covered=v }}
}
