// Powder smoke, shot and spray as one set of points. Shared by the sea and the fight ashore.
import * as T from 'three'
import {SWELLS,chance} from './ink.mjs'

export function puffs(scene) {
  const N=220,pos=new Float32Array(N*3),look=new Float32Array(N*4),items=[]
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(pos,3)); geo.setAttribute('look',new T.BufferAttribute(look,4))
  const points=new T.Points(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{unit:{value:20},tint:{value:new T.Vector3(1,1,1)},chance:{value:chance()}},
    vertexShader:'attribute vec4 look;uniform float unit;varying vec4 l;void main(){l=look;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=look.x*unit;}',
    // Smoke billows, takes the sun from the upper left and is eaten away with age. Its seed rides on the kind.
    fragmentShader:`${SWELLS}
      uniform vec3 tint;varying vec4 l;
      float billow(vec2 q){return .62*soft(q*4.6+l.z*190.)+.38*soft(q*10.+l.z*310.);}
      void main(){
        vec2 q=gl_PointCoord-.5; float d=length(q)*2.;
        if(abs(l.z)>.5){ gl_FragColor=vec4((l.z>0.?vec3(.86,.95,.96):vec3(.12,.1,.1))*tint,l.y*(1.-smoothstep(.35,1.,d))); return; }
        float n=billow(q),sun=clamp(.58+(n-billow(q-.07))*2.2-(q.x+q.y)*.55,0.,1.);
        float body=(1.-smoothstep(.42,.92,d+(.5-n)*1.1))*smoothstep(l.w*.75-.2,l.w*.75+.2,n+.35*(1.-d));
        vec3 c=mix(mix(vec3(.5,.52,.58),vec3(.98,.95,.88),sun),vec3(1.,.7,.3),1.-smoothstep(.02,.12,l.w));
        gl_FragColor=vec4(c*tint,min(1.,l.y*1.15)*body);
      }`}))
  points.frustumCulled=false
  scene.add(points)
  return {points,clear:()=>{ items.length=0 },
    add:item=>{ if(items.length<N) items.push({age:0,vx:0,vy:0,vz:0,grow:1.5,kind:0,seed:Math.random()*.4,...item}) },
    frame(dt,wx,wz) {
      look.fill(0)
      for(let i=items.length-1;i>=0;i--) if((items[i].age+=dt)>items[i].life) items.splice(i,1)
      items.forEach((p,i)=>{
        if(p.age<0) return
        const drag=p.kind===0?1:0
        p.x+=(p.vx+wx*drag)*dt; p.y+=p.vy*dt; p.z+=(p.vz+wz*drag)*dt
        if(p.kind===0) { p.vx*=.95; p.vz*=.95 } else p.vy-=9*dt
        const f=p.age/p.life
        pos.set([p.x,Math.max(.1,p.y),p.z],i*3)
        look.set([p.size+p.grow*p.age,p.kind===-1?1:.85*(1-f*f),p.kind||p.seed,f],i*4)
      })
      geo.attributes.position.needsUpdate=geo.attributes.look.needsUpdate=true
    }}
}
