// Powder smoke, shot and spray as one set of points. Shared by the sea and the fight ashore.
import * as T from 'three'

export function puffs(scene) {
  const N=220,pos=new Float32Array(N*3),look=new Float32Array(N*4),items=[]
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(pos,3)); geo.setAttribute('look',new T.BufferAttribute(look,4))
  const points=new T.Points(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{unit:{value:20},tint:{value:new T.Vector3(1,1,1)}},
    vertexShader:'attribute vec4 look;uniform float unit;varying vec4 l;void main(){l=look;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=look.x*unit;}',
    fragmentShader:'uniform vec3 tint;varying vec4 l;void main(){float d=length(gl_PointCoord-.5)*2.;vec3 c=l.z>.5?vec3(.86,.95,.96):l.z<-.5?vec3(.12,.1,.1):mix(vec3(1.,.72,.35),vec3(.93,.91,.86),min(1.,l.w*4.));gl_FragColor=vec4(c*tint,l.y*(1.-smoothstep(.0,1.,d)));}'}))
  points.frustumCulled=false
  scene.add(points)
  return {points,clear:()=>{ items.length=0 },
    add:item=>{ if(items.length<N) items.push({age:0,vx:0,vy:0,vz:0,grow:1.5,kind:0,...item}) },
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
        look.set([p.size+p.grow*p.age,p.kind===-1?1:.8*(1-f),p.kind,f],i*4)
      })
      geo.attributes.position.needsUpdate=geo.attributes.look.needsUpdate=true
    }}
}
