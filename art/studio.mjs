// The studio: one sky, one sea and one light, before which the things of the game are posed for a picture.
// scripts/scenes.mjs takes the pictures. See docs/drawn-scene.md, "Pictures of what is met".
import * as T from 'three'
import {vessel} from '../ui/ship.mjs'
import {skiff} from '../ui/quay.mjs'
import {kit,surface,randomSource} from '../ui/kit.mjs'
import {sculptor} from '../ui/sculpt.mjs'
import {crowd} from '../ui/figures.mjs'
import {createInk,SWELLS,chance} from '../ui/ink.mjs'
import {dusk,loadSkins,loadFarSkins} from '../ui/skin.mjs'

const color=c=>new T.Color(c).convertLinearToSRGB(),rgb=c=>new T.Vector3(...color(c).toArray())
// Pigments of the sea are mixed with a little grey violet, so that sails and cloth keep the color.
const quiet=c=>{ const v=rgb(c),l=v.x*.3+v.y*.59+v.z*.11; return v.lerp(new T.Vector3(l*.95,l*1.02,l*1.16),.34) }
// The sea stands still for its picture. Script and shader know the same waves, so that things ride on them.
const WAVES=[[.42,.9,.34,.3],[.95,-.5,.62,1.7],[-.3,1.2,1.15,4.1],[1.1,.8,1.9,2.2]]
export const wave=(x,z,tall)=>tall*WAVES.reduce((h,[a,b,f,p],i)=>h+(1-2*Math.abs(Math.sin((a*x+b*z)*f+p)))*[.42,.27,.13,.07][i],0)
const SKY=`
  uniform vec3 top,low,sunColor,sun,cloudColor; uniform float cloud,stars,haze;
  float cloudAt(vec2 a){ float h=0.,k=.55; for(int i=0;i<5;i++){ h+=k*soft(a); a=a*2.03+vec2(7.1,3.3); k*=.5; } return h; }
  vec3 heaven(vec3 d){
    float up=clamp(d.y,0.,1.); vec3 c=mix(low,top,1.-exp(-up*3.2)); float s=max(dot(d,normalize(sun)),0.);
    c+=sunColor*(pow(s,3.)*.10+pow(s,14.)*.22+pow(s,160.)*.5+smoothstep(.9988,.9993,s)*.7);
    vec2 a=d.xz/(up+.16)*.85+vec2(3.,1.); float body=cloudAt(a),lit=cloudAt(a+normalize(sun.xz+.001)*.16);
    float m=smoothstep(.62-cloud*.34,.9-cloud*.3,body)*smoothstep(.01,.07,up);
    vec3 fluff=mix(mix(top,cloudColor,.35)*.86,cloudColor,smoothstep(-.12,.14,body-lit+.03))+sunColor*pow(s,5.)*.18;
    c=mix(c,fluff,m*.92);
    if(stars>0.) { vec2 g=d.xy*95./max(.3,-d.z),i=floor(g); float r=soft(i*7.7+.5); vec2 o=fract(g)-.5; c+=stars*step(.86,r)*smoothstep(.13,.02,length(o))*(.4+.6*soft(i*3.1)); }
    return c;
  }`
const uniformsOf=s=>({chance:{value:chance()},top:{value:rgb(s.sky[0])},low:{value:rgb(s.sky[1])},cloudColor:{value:rgb(s.sky[2]??0xfff4e0)},sunColor:{value:rgb(s.sunColor??0xffe2b0)},sun:{value:new T.Vector3(...s.sun)},cloud:{value:s.cloud??.5},stars:{value:s.stars??0},haze:{value:s.haze??.5}})

function heavens(u) {
  const mesh=new T.Mesh(new T.SphereGeometry(300,32,24),new T.ShaderMaterial({uniforms:u,side:T.BackSide,depthWrite:false,fog:false,
    vertexShader:'varying vec3 at;void main(){at=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec3 at;${SWELLS}${SKY}void main(){gl_FragColor=vec4(heaven(normalize(at)),1.);}`}))
  mesh.renderOrder=-1; return mesh
}
// foam: [x,z,length,width,turn] of things that break the water. glow: the same for light in a wake.
function water(u,s,mirror) {
  const {deep=0x1d5470,shoal=0x3f9aa0,tall=.3,foam=[],glow=[]}=s.sea,list=(l,n=8)=>Array.from({length:n},(_,i)=>new T.Vector4(...(l[i]??[0,0,0,0]).slice(0,4))),turns=(l,n=8)=>Array.from({length:n},(_,i)=>l[i]?.[4]??0)
  const near=new T.PlaneGeometry(1,1,420,420); near.rotateX(-Math.PI/2)
  { const p=near.attributes.position; for(let i=0;i<p.count;i++) { const x=p.getX(i)*2,z=p.getZ(i)*2,far=v=>Math.sign(v)*(Math.abs(v)*18+Math.abs(v)**4*260); p.setXYZ(i,far(x)+(s.at?.[0]??0),0,far(z)+(s.at?.[2]??0)) } }
  const mesh=new T.Mesh(near,new T.ShaderMaterial({uniforms:{...u,deep:{value:quiet(deep)},shoal:{value:quiet(shoal)},tall:{value:tall},mirror:{value:mirror.texture},size:{value:new T.Vector2(mirror.width,mirror.height)},foam:{value:list(foam)},foamTurn:{value:turns(foam)},glow:{value:list(glow)},glowTurn:{value:turns(glow)},lampAt:{value:list(s.lamps??[],4)},mist:{value:s.mist??0}},
    vertexShader:`uniform float tall; varying vec3 at;
      float crest(vec2 a){ return ${WAVES.map(([a,b,f,p],i)=>`${[.42,.27,.13,.07][i]}*(1.-2.*abs(sin((a.x*${a.toFixed(3)}+a.y*${b.toFixed(3)})*${f.toFixed(3)}+${p.toFixed(3)})))`).join('+')}; }
      void main(){ at=position; at.y=tall*crest(at.xz)*smoothstep(60.,12.,length(at.xz-cameraPosition.xz)); gl_Position=projectionMatrix*viewMatrix*vec4(at,1.); }`,
    fragmentShader:`varying vec3 at; uniform vec3 deep,shoal; uniform float tall,mist; uniform sampler2D mirror; uniform vec2 size; uniform vec4 foam[8],glow[8],lampAt[4]; uniform float foamTurn[8],glowTurn[8];${SWELLS}${SKY}
      float ridge(float v){ v=sin(v); return 1.-2.*sqrt(v*v+.01); }
      float crest(vec2 a){ return ${WAVES.map(([a,b,f,p],i)=>`${[.42,.27,.13,.07][i]}*ridge((a.x*${a.toFixed(3)}+a.y*${b.toFixed(3)})*${f.toFixed(3)}+${p.toFixed(3)})`).join('+')}; }
      float within(vec2 a,vec4 o,float turn){ if(o.z<=0.) return 9.; vec2 d=a-o.xy; d=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*d; return length(d/o.zw); }
      void main(){
        float away=length(at-cameraPosition),fade=smoothstep(90.,6.,away),e=.03+away*.004;
        vec2 a=at.xz; float t=3.; vec3 w=swells(a*.9,t)*.6+swells(a.yx*2.3+4.,t)*.25;
        float h=crest(a); vec2 slope=vec2(crest(a+vec2(e,0.))-h,crest(a+vec2(0.,e))-h)/e*tall+w.yz*vec2(.16,.13)*(.3+.7*fade)*(.6+tall);
        vec3 n=normalize(vec3(-slope.x,1.,-slope.y)),v=normalize(at-cameraPosition),r=reflect(v,n); r.y=abs(r.y);
        float f=.04+.8*pow(1.-max(dot(-v,n),0.),4.);
        float lift=smoothstep(-.3,.9,h+w.x*.35)*fade;
        vec3 c=mix(deep*(.75+.4*w.x),shoal,lift*(.35+.5*max(dot(normalize(sun.xz),-v.xz),0.)*.6+.15)); c*=.85+.3*max(dot(n,normalize(sun)),0.);
        c=mix(c,heaven(r),clamp(f,0.,.8));
        vec2 uv=gl_FragCoord.xy/size+slope*vec2(.05,.07); vec4 m=vec4(0.); for(float i=-3.;i<=3.;i++){ vec4 q=texture2D(mirror,uv+vec2(w.y*.004,.006)*i); m+=vec4(q.rgb*q.a,q.a)/7.; }
        c=mix(c,m.rgb/max(m.a,.001)*vec3(.72,.84,.9),m.a*.62);
        float s=max(dot(r,normalize(sun)),0.); c+=sunColor*(pow(s,90.)*.75+pow(s,12.)*.10);
        for(int i=0;i<4;i++) if(lampAt[i].w>0.) { vec3 l=lampAt[i].xyz-at; float d=length(l); c+=vec3(1.,.62,.24)*lampAt[i].w*(pow(max(dot(r,l/d),0.),120.)*.35+.22/(1.+d*d)); }
        float white=smoothstep(.72,1.02,h+w.x*.55+.12*soft(a*9.))*fade*smoothstep(.12,.4,tall);
        float lace=soft(a*7.+w.yz)*.6+soft(a*17.)*.4;
        for(int i=0;i<8;i++) { float d=within(a+(lace-.5)*.25,foam[i],foamTurn[i]); float near=smoothstep(1.55,.9,d),fine=soft(a*31.)*.5+soft(a*13.+w.yz)*.5; white=max(white,near*smoothstep(.62-.5*near,.95-.3*near,lace*.55+fine*.55)); }
        c=mix(c,mix(low,vec3(.96,.98,.95),.6)*(.55+.45*max(n.y,0.)),clamp(white,0.,1.)*.85*(1.-stars*.6));
        for(int i=0;i<8;i++) { float d=within(a+(lace-.5)*.7,glow[i],glowTurn[i]); c+=vec3(.12,.85,1.)*(smoothstep(1.25,.2,d)*(.18+.95*smoothstep(.42,.75,lace+.25*w.x))); }
        c=mix(c,mix(low,top,.12),smoothstep(25.,190.,away)*haze); c=mix(c,low,mist*smoothstep(3.,26.,away));
        gl_FragColor=vec4(c,1.);
      }`}))
  mesh.frustumCulled=false; return mesh
}

// ---- small helpers for the poses ----
const tinted=(mesh,c)=>{ mesh.material=surface(); mesh.material.color.set(c) }
export function ship(hull,{x=0,y=0,z=0,yaw=0,heel=0,pitch=0,size=1,pennant=0xcc3221,cloth,set=2}={}) {
  const v=vessel(hull,pennant),g=new T.Group(); v.userData.canvas(set); if(cloth!==undefined) v.children.slice(1).forEach(m=>tinted(m,cloth))
  v.rotation.set(heel,0,pitch); g.add(v); g.position.set(x,y,z); g.rotation.y=yaw; g.scale.setScalar(size); g.name=hull; return g
}
export function folk(people,seed=5) {
  const mesh=crowd(people,seed,{fine:true}); mesh.castShadow=true; people.forEach((p,i)=>mesh.userData.set(i,p,p.pose)); return mesh
}
export const STAND=[{f:.02,out:.02},{f:-.03,out:.03}]
export function ball(k,[x,y,z],[a,b,c],paint,n=12) {
  k.soft(()=>{ const m=8,p=(i,j)=>{ const u=j/m*Math.PI,t=i/n*6.2832; return [x+a*Math.sin(u)*Math.cos(t),y+b*Math.cos(u),z+c*Math.sin(u)*Math.sin(t)] }; for(let j=0;j<m;j++) for(let i=0;i<n;i++) k.quad(p(i,j+1),p(i+1,j+1),p(i+1,j),p(i,j),paint) },80)
}
// A thing built around its own middle, then laid on the water or a floor.
export function thing(make,{x=0,y=0,z=0,yaw=0,roll=0,pitch=0,size=1}={},seed=1) {
  const k=kit(seed); make(sculptor(k),k); const mesh=k.finish('thing'); mesh.position.set(x,y,z); mesh.rotation.set(roll,yaw,pitch,'YXZ'); mesh.scale.setScalar(size); return mesh
}
export const afloat=(x,z,tall,sink=0)=>({x,z,y:wave(x,z,tall)-sink})
export function lamp(x,y,z,power=6,size=1.4,reach=9) {
  const g=new T.Group(),light=new T.PointLight(0xffa850,power,reach,1.6),c=document.createElement('canvas'); c.width=c.height=64
  const d=c.getContext('2d'),r=d.createRadialGradient(32,32,0,32,32,32); r.addColorStop(0,'rgba(255,240,190,1)'); r.addColorStop(.12,'rgba(255,205,120,.75)'); r.addColorStop(.4,'rgba(255,150,60,.2)'); r.addColorStop(1,'rgba(255,130,40,0)'); d.fillStyle=r; d.fillRect(0,0,64,64)
  const sprite=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),blending:T.AdditiveBlending,depthWrite:false,depthTest:false,fog:false})); sprite.scale.setScalar(size); sprite.name='glow'
  g.add(light,sprite); g.position.set(x,y,z); return g
}
// A lantern with lit panes. y is its middle.
export const lantern=(x,y,z,s=1,chain=0)=>thing((q,k)=>{ k.post(0,-.17,0,.05,.12,0x3a2a22,.12,8); k.post(0,-.12,0,.24,.085,0xffd98a,.1,8); for(let i=0;i<4;i++) { const a=i*1.5708+.785; k.pole([Math.cos(a)*.105,-.13,Math.sin(a)*.105],[Math.cos(a)*.105,.13,Math.sin(a)*.105],.011,0x3a2a22,.011,4) } k.soft(()=>k.post(0,.12,0,.12,.14,0x3a2a22,.02,10)); if(chain) k.pole([0,.22,0],[0,.22+chain,0],.009,0x3a2a22,.009,4) },{x,y,z,size:s})
// A cask lying on its middle, round enough for a near view.
export function cask(k,s=1) {
  const n=26,r=v=>s*(.2+.055*Math.cos(v*1.5708)**1),p=(v,i,o=0)=>{ const a=i/n*6.2832; return [Math.cos(a)*(r(v)+o),v*.3*s,Math.sin(a)*(r(v)+o)] }
  k.soft(()=>k.as('plank',()=>{ for(let j=-6;j<6;j++) for(let i=0;i<n;i++) k.quad(p(j/6,i),p(j/6,i+1),p((j+1)/6,i+1),p((j+1)/6,i),[0xa9713c,0x9a6534,0xb57c45][(i>>1)%3]) }),70)
  for(const v of [-.94,-.5,.5,.94]) k.soft(()=>{ for(let i=0;i<n;i++) { k.quad(p(v-.06,i,.008*s),p(v-.06,i+1,.008*s),p(v+.06,i+1,.008*s),p(v+.06,i,.008*s),0x57483c) } },70)
  for(const e of [-1,1]) for(let i=0;i<n;i++) { const q=t=>[t[0]*.93,t[1]-e*.03*s,t[2]*.93]; k.tri([0,e*.27*s,0],q(p(e,i)),q(p(e,i+1)),0xb88350,.9); k.quad(p(e,i),p(e,i+1),q(p(e,i+1)),q(p(e,i)),0x8a5a30) }
}
// A lashed bale, pulled in under its ropes.
export function parcel(k,w,h,d,paint=0xd9b787) {
  const n=28,m=26,tie=[-.27,.27],round=(t,e)=>Math.sign(t)*Math.abs(t)**e
  const p=(j,i,o=0)=>{ const u=-1+2*j/m,a=i/n*6.2832,end=Math.max(0,1-Math.abs(u)**7)**.42,pull=1-tie.reduce((x,t)=>x+.13*Math.exp(-(((u/2-t)*17)**2)),0)+.02*Math.sin(u*21+a*4); return [u*w/2,round(Math.sin(a),.5)*h/2*end*pull*(1+o),round(Math.cos(a),.5)*d/2*end*pull*(1+o)] }
  k.soft(()=>k.as('lime',()=>{ for(let j=0;j<m;j++) for(let i=0;i<n;i++) k.quad(p(j,i),p(j+1,i),p(j+1,i+1),p(j,i+1),paint) }),80)
  for(const t of tie) for(const o of [-.45,.45]) k.soft(()=>{ const j=(t*2+1)/2*m+o; for(let i=0;i<n;i++) k.pole(p(j,i,.03),p(j,i+1,.03),.021,0x8a6a40,.021,6) })
}
// A sea-worn boulder: a fine mesh with rounded ledges and seams, dark and wet at the waterline.
export function rock(k,x,y,z,w,h,d,seed) {
  const r=randomSource(seed),n=72,m=30,phase=Array.from({length:6},()=>r()*6.28),wave=(a,v)=>.15*Math.sin(2*a+phase[0]+v*1.2)+.09*Math.sin(3*a+phase[1]-v*2.4)+.05*Math.sin(5*a+phase[2]+v*4)-.05*Math.abs(Math.sin(4*a+phase[3]+v*2.2))**.5-.035*Math.abs(Math.sin(v*7+phase[4]+.7*Math.sin(2*a+phase[5])))**.4
  const p=(i,j)=>{ const a=i%n/n*6.2832,t=j/m,v=-.35+1.4*t,e=Math.max(0,Math.cos(t*1.5708))**.55*(1+wave(a,v)); return [x+Math.cos(a)*w*e,y+h*(v+wave(a,v)*.3*(1-t*t)),z+Math.sin(a)*d*e] }
  const stops=[0x3f4238,0x565345,0x8a7c65,0xb19d80,0xc7b494,0xd3c2a2],tone=(i,j)=>{ const v=Math.min(4.999,Math.max(0,j/m*6.4+wave(i/n*6.2832,j/m)*5)),q=Math.floor(v); return new T.Color(stops[q]).lerp(new T.Color(stops[q+1]),v-q).getHex() }
  k.soft(()=>k.as('wash',()=>{ for(let j=1;j<=m;j++) for(let i=0;i<n;i++) k.quad(p(i,j-1),p(i+1,j-1),p(i+1,j),p(i,j),tone(i,j)) }),80)
}
export const boards=(k,{w,h,z,tone=0x7a5230,row=.42,skin='wood'})=>{ for(let y=0,i=0;y<h;y+=row,i++) { const c=new T.Color(tone).multiplyScalar(.9+((i*7)%5)*.05).getHex(); k.as(skin,()=>k.box(0,y+row/2,z,w,row-.025,.12,c)) } }

// ---- country ----
const dice=(i,j)=>{ const v=Math.sin(i*127.1+j*311.7)*43758.5453; return v-Math.floor(v) }
export const soft2=(x,z)=>{ const i=Math.floor(x),j=Math.floor(z),a=x-i,b=z-j,u=a*a*(3-2*a),v=b*b*(3-2*b); return (dice(i,j)*(1-u)+dice(i+1,j)*u)*(1-v)+(dice(i,j+1)*(1-u)+dice(i+1,j+1)*u)*v }
export const rough=(x,z,n=4)=>{ let h=0,k=.5; for(let i=0;i<n;i++) { h+=k*soft2(x,z); [x,z]=[x*1.6+z*1.2+5.3,z*1.6-x*1.2+2.9]; k*=.5 } return h }
export const crag=(x,z,n=4)=>{ let h=0,k=.5; for(let i=0;i<n;i++) { h+=k*(1-Math.abs(2*soft2(x,z)-1)); [x,z]=[x*1.6+z*1.2+5.3,z*1.6-x*1.2+2.9]; k*=.5 } return h }
export const step=(a,b,v)=>{ const t=Math.min(1,Math.max(0,(v-a)/(b-a))); return t*t*(3-2*t) }
export const blend=(a,b,t)=>new T.Color(a).lerp(new T.Color(b),Math.min(1,Math.max(0,t))).getHex()
// Ground from a height for every place. paint gets x, y, z, how steep it is, and a noise from 0 to 1.
// What was laid last tells trees and houses where to stand.
const fields=[],max=Math.max
export const ground=(x,z)=>fields.length?max(...fields.map(f=>f(x,z))):null
// Nothing takes root below lowest.
let lowest=.12
export const site=(make,low=.12)=>()=>{ fields.length=0; lowest=low; return make() }
const seated=places=>places.map(([x,y,z,...more])=>[x,more.includes('here')?y:ground(x,z)??y,z,...more.filter(v=>v!=='here')]).filter(([,y])=>y>lowest)
// Ground as a painter covers it: sand in wind ripples with small stones, grass in short strokes, warm and cool patches over both.
function earth() {
  const m=surface(),base=m.onBeforeCompile
  m.onBeforeCompile=shader=>{
    base(shader)
    shader.vertexShader='varying vec3 spot;\n'+shader.vertexShader.replace('cloth=skin;','cloth=skin;spot=(modelMatrix*vec4(position,1.)).xyz;')
    shader.fragmentShader=`varying vec3 spot;
      float die(vec2 a){return fract(sin(dot(a,vec2(127.1,311.7)))*43758.5453);}
      float mild(vec2 a){vec2 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(mix(die(i),die(i+vec2(1.,0.)),f.x),mix(die(i+vec2(0.,1.)),die(i+1.),f.x),f.y);}
      vec3 cover(vec3 c){
        vec2 a=spot.xz; float away=length(spot-cameraPosition),near=smoothstep(26.,5.,away),green=smoothstep(1.02,1.3,c.g/max(c.r,.001)),patchy=mild(a*.55)*.6+mild(a*1.7+9.)*.4;
        c*=mix(vec3(.84,.84,.95),vec3(1.12,1.07,.94),smoothstep(.25,.75,patchy));
        float bend=mild(a*1.3)*5.+mild(a*4.)*1.2,ripple=sin(a.y*15.+a.x*4.+bend),deep=smoothstep(.35,.7,mild(a*.8+4.));
        vec3 sand=c*(1.+near*deep*(.10*smoothstep(.1,.9,ripple)-.13*smoothstep(-.2,-.95,ripple)));
        for(int k=0;k<2;k++){ float s=k==0?4.5:11.; vec2 q=a*s+float(k)*17.,i=floor(q),f=fract(q)-.5; float r=die(i+3.); vec2 o=f-(vec2(die(i),die(i+7.))-.5)*.5; o.x*=.75; float w=.1+.14*die(i+5.),d=length(o)/w;
          if(r>.86) { sand*=1.-near*.42*smoothstep(1.3,.5,length((o-vec2(.05,.03))/w)); vec3 stone=mix(vec3(.46,.38,.31),vec3(.86,.78,.66),die(i+11.))*(1.-.5*dot(o/w,vec2(.6,.5))); sand=mix(sand,stone*.75,near*smoothstep(1.,.8,d)*.85); } }
        float blade=mild(vec2(a.x*34.+a.y*7.,a.y*7.+spot.y*9.)),tuft=mild(a*5.);
        vec3 grass=c*(.66+.42*blade+.36*tuft)*mix(vec3(.92,.98,1.02),vec3(1.16,1.04,.76),mild(a*2.1+30.));
        return mix(sand,grass,green);
      }\n`+shader.fragmentShader.replace('#include <emissivemap_fragment>','diffuseColor.rgb=cover(diffuseColor.rgb);\n#include <emissivemap_fragment>')
  }
  m.customProgramCacheKey=()=>'painted earth'
  return m
}
export function land(height,[x0,x1],[z0,z1],[nx,nz],paint) {
  fields.push(height)
  const g=new T.PlaneGeometry(1,1,nx,nz),p=g.attributes.position,colors=[],skin=[],c=new T.Color()
  for(let i=0;i<p.count;i++) { const x=x0+(p.getX(i)+.5)*(x1-x0),z=z0+(.5-p.getY(i))*(z1-z0); p.setXYZ(i,x,height(x,z),z) }
  g.computeVertexNormals(); const n=g.attributes.normal
  for(let i=0;i<p.count;i++) { const x=p.getX(i),y=p.getY(i),z=p.getZ(i); const steep=1-n.getY(i); c.set(paint(x,y,z,steep,rough(x*1.7+y*.4,z*1.7+y*1.3)))
    // Clefts and ledges in the rock: darker, and the light turns with them.
    const face=step(.12,.42,steep),cleft=(u,v)=>crag(u*.62+z*.35,v*.42+u*.12,5),q=cleft(x,y),dx=(cleft(x+.09,y)-q)*9,dy=(cleft(x,y+.09)-q)*9
    c.multiplyScalar(1-face*(.62-q)*.95); const m=new T.Vector3(n.getX(i)-dx*face*.55,n.getY(i)-dy*face*.4,n.getZ(i)).normalize(); n.setXYZ(i,m.x,m.y,m.z); colors.push(c.r,c.g,c.b); skin.push((x+z*.3)/2.6,(z*.4+y)/2.6,0,0) }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3)); g.setAttribute('skin',new T.Float32BufferAttribute(skin,4))
  const mesh=new T.Mesh(g,earth()); mesh.castShadow=mesh.receiveShadow=true; return mesh
}
// Broad crowns, cypresses and palms at a list of places [x,y,z,size].
export function trees(places,kind='crown',greens=[0x5f7f3a,0x7a9446,0x4c6a34],seed=3) {
  const r=randomSource(seed); places=seated(places)
  return thing((s,k)=>{ for(const [x,y,z,b=1] of places) { const c=greens[Math.floor(r()*greens.length)]
    if(kind==='crown') { k.post(x,y-.1*b,z,.5*b,.05*b,0x5a4028,.04*b,6); for(let i=0;i<4;i++) { const a=i*1.6+r()*2,d=i?.22*b:0; ball(k,[x+Math.cos(a)*d,y+(.62+r()*.2)*b,z+Math.sin(a)*d],[.32*b,.26*b,.32*b],i?blend(c,0xa8b45c,r()*.35):c,9) } }
    else if(kind==='cypress') { k.soft(()=>k.as('leaf',()=>{ const n=8,p=(j,i)=>{ const t=j/7,a=i/n*6.2832,w=.17*b*Math.sin(Math.PI*Math.min(1,t*.85+.13))**.7; return [x+Math.cos(a)*w,y+t*1.5*b,z+Math.sin(a)*w] }; for(let j=0;j<7;j++) for(let i=0;i<n;i++) k.quad(p(j,i),p(j,i+1),p(j+1,i+1),p(j+1,i),c) }))
      // Sprays of leaf that climb around it, lit at the tips.
      k.as('leaf',()=>{ for(let i=0;i<150;i++) { const t=i/150,a=i*2.4,w=.165*b*Math.sin(Math.PI*Math.min(1,t*.85+.13))**.7; ball(k,[x+Math.cos(a)*w,y+t*1.46*b,z+Math.sin(a)*w],[.034*b,(.07+r()*.05)*b,.034*b],blend(c,[0x2f4a30,0x9aa858,0x5a7a40][i%3],.2+r()*.3),6) } }) }
    else if(kind==='pine') k.soft(()=>k.as('leaf',()=>{ for(let j=0;j<4;j++) k.pole([x,y+(.12+j*.27)*b,z],[x,y+(.58+j*.29)*b,z],(.36-j*.075)*b,c,.02*b,9) }),40)
    // Woods on a far slope: crowns shoulder to shoulder, lit from above, without a trunk to be seen.
    else if(kind==='wood') k.as('leaf',()=>{ for(let i=0;i<5;i++) { const a=i*1.3+r()*2,d=i?.42*b:0,h=(i?.12:.4)*b+r()*.16*b; ball(k,[x+Math.cos(a)*d,y+h,z+Math.sin(a)*d*.7],[.42*b,.34*b,.38*b],blend(c,i?0x35543c:0xa8a852,i?.3+r()*.3:.25),10) } })
    // A palm: a ringed trunk that leans, and fronds of single leaflets that hang as they grow older.
    else { const lean=(r()-.5)*.5*b,h=(1.1+r()*.5)*b,n=16; let a=[x,y-.1,z]; for(let i=1;i<=n;i++) { const t=i/n,q=[x+lean*t*t,y+h*t,z],w=.045*b*(1.25-.5*t); k.soft(()=>k.pole(a,q,w*.86,blend(0xb09470,0x8a6d4c,r()),w*1.02,14)); a=q }
      for(let i=0;i<4;i++) ball(k,[a[0]+Math.cos(i*1.6)*.05*b,a[1]-.03*b,a[2]+Math.sin(i*1.6)*.05*b],[.035*b,.04*b,.035*b],0x7a6a34,9)
      for(let i=0;i<19;i++) { const t=i*2.4+r()*.3,old=i/19,L=(.62+r()*.22)*b,q=u=>[a[0]+Math.cos(t)*L*u*(1-.12*old),a[1]+.32*b*(1-old*1.1)*Math.sin(u*2)-(.3+.35*old)*b*u*u,a[2]+Math.sin(t)*L*u*(1-.12*old)],out=[-Math.sin(t),Math.cos(t)],green=blend(c,[0xa8a850,0x3f5f38,0x8f8a48][i%3],.2+r()*.25)
        for(let j=0;j<26;j++) { const u=.08+j/26*.92,A=q(u),B=q(Math.min(1,u+.05)),w=.2*b*Math.sin(Math.PI*(u*.86+.1))**.7; for(const e of [-1,1]) { const drop=w*(.35+.5*r()),tip=[A[0]+out[0]*w*e+(B[0]-A[0])*2.2,A[1]-drop,A[2]+out[1]*w*e+(B[2]-A[2])*2.2]; k.tri(A,B,tip,blend(green,e>0?0xc8c060:0x2f4f34,.22),[.8,.8,1.12]) } }
        let p=q(0); for(let j=1;j<=6;j++) { const v=q(j/6); k.pole(p,v,.009*b,0xa09a50,.007*b,4); p=v } } }
  } },{},seed)
}
// What lies and grows on open ground near the eye. beach: grass tufts, shells, stones and drift. meadow: long grass and flowers.
export function strewn([x0,x1],[z0,z1],n,kind='beach',seed=4) {
  const r=randomSource(seed)
  return thing((s,k)=>{ for(let i=0;i<n;i++) {
    const x=x0+r()*(x1-x0),z=z0+r()*(z1-z0),y=ground(x,z)??0,what=r(),clump=rough(x*.9+7,z*.9)
    if(y<.2) continue
    if(kind==='meadow'?clump>.36:clump>.52&&what<.8) {
      const tall=(kind==='meadow'?.13:.2)*(.6+r()*.9),tone=kind==='meadow'?[0x5f7a3c,0x7d9048,0x9aa65a,0x486634]:[0x8f9150,0xb0a860,0x6f7d44,0xc8b878]
      for(let b=0;b<14;b++) { const a=r()*6.28,out=tall*(.25+r()*.7),w=.0045+r()*.004,p=[x+(r()-.5)*.1,y-.02,z+(r()-.5)*.1],m=[p[0]+cos(a)*out*.35,y+tall*.7,p[2]+sin(a)*out*.35],e=[p[0]+cos(a)*out,y+tall*(.75+r()*.3),p[2]+sin(a)*out],c=tone[Math.floor(r()*4)]; k.as('wash',()=>{ k.quad([p[0]-w,p[1],p[2]],[p[0]+w,p[1],p[2]],[m[0]+w*.8,m[1],m[2]],[m[0]-w*.8,m[1],m[2]],c,[.75,.75,1,1]); k.tri([m[0]-w*.8,m[1],m[2]],[m[0]+w*.8,m[1],m[2]],e,c,1.1) }) }
      if(kind==='meadow'&&what<.3) ball(k,[x,y+tall,z],[.02,.018,.02],[0xf4ead2,0xe0b04a,0xc8607a][Math.floor(r()*3)],6)
    } else if(kind==='beach'&&what>.5) { const w=.018+r()*r()*.07; ball(k,[x,y+w*.2,z],[w*1.3,w*.7,w],[0xf0e2c8,0xb9a68c,0x8f7f6e,0xe0b8a0][Math.floor(r()*4)],9) }
  } },{},seed)
}
const {sin,cos}=Math
// Smoke, cloud and spray: soft puffs, lit from one side.
export function puffs(from,n,{to=[2,5,0],size=[.6,2.4],color=0xe8ded2,shade=0x8a7f7c,opacity=.5,wild=.35,seed=2}={}) {
  const r=randomSource(seed),g=new T.Group(),map=[color,shade].map(c=>{ const e=document.createElement('canvas'); e.width=e.height=96; const d=e.getContext('2d'),q='#'+new T.Color(c).getHexString(); for(let i=0;i<14;i++) { const a=r()*6.28,u=r()*20,w=14+r()*16,x=48+Math.cos(a)*u,y=48+Math.sin(a)*u,f=d.createRadialGradient(x,y,0,x,y,w); f.addColorStop(0,q+'50'); f.addColorStop(1,q+'00'); d.fillStyle=f; d.fillRect(0,0,96,96) } return Object.assign(new T.CanvasTexture(e),{colorSpace:T.SRGBColorSpace}) })
  for(let i=0;i<n;i++) for(const m of [1,0]) { const t=(i+r()*.6)/n,w=(size[0]+(size[1]-size[0])*t**.8)*(.8+.4*r()),p=new T.Sprite(new T.SpriteMaterial({map:map[m],transparent:true,opacity:opacity*(1-t*.55),depthWrite:false,rotation:r()*6.28})); p.scale.setScalar(w*2); p.position.set(from[0]+to[0]*t*t+(r()-.5)*wild*w+(m?.14:-.14)*w,from[1]+to[1]*t+(m?-.16:.12)*w+(r()-.4)*wild*w*.8,from[2]+to[2]*t+(r()-.5)*.2+(m?-.05:.05)); g.add(p) }
  return g
}
// Small houses for a far shore: walls, a pitched or flat roof, dark windows.
export function houses(places,{wall=[0xf0e2c4,0xe6d2aa],roof=[0xc8704a,0xb8623e],flat=false,skin='lime',cover='tile'}={}) {
  return thing((s,k)=>seated(places).forEach(([x,y,z,w=1,h=1,d=.8,turn=0],i)=>{ const c=wall[i%wall.length]; k.as(skin,()=>k.box(x,y+h/2-.3,z,w,h+.6,d,c)); if(flat) k.as(skin,()=>k.box(x,y+h+.03,z,w*1.06,.07,d*1.06,blend(c,0xffffff,.25))); else s.gabled(x,y+h,z,w,d,h*.42,roof[i%roof.length],{over:.08,end:.05,along:turn?'z':'x',cover,wallPaint:c,skin}); for(let q=0;q<Math.max(1,Math.round(w/.55));q++) for(let f=0;f<Math.max(1,Math.round(h/.8));f++) k.box(x-w/2+(q+.5)*w/Math.max(1,Math.round(w/.55)),y+h*(f+.55)/Math.max(1,Math.round(h/.8)),z+d/2+.005,.11,.18,.02,0x3a2a22) }))
}

export const DAY={sky:[0x5f9fbd,0xf0dcb4,0xfff3dc],sun:[-.5,.55,.6],sunColor:0xffe2b0,light:[0xffe9c6,3.3],shade:[0xb4c6ea,0x9c8672,1.35]}
export const EVE={sky:[0x54678c,0xf2a868,0xffcf9a],sun:[.35,.16,-1],sunColor:0xffb060,light:[0xffb878,2.4],shade:[0xb7b4cc,0x6f6470,1.35]}
export const NIGHT={sky:[0x0d2140,0x23486a,0x2f4d6e],sun:[-.6,.5,-.7],sunColor:0x7fa0c8,light:[0xa8c4ee,1.2],shade:[0x5f7ea8,0x26384c,1.05],night:1,stars:1}
export const INSIDE={dark:0x1c120b,sun:[.3,.7,.6],light:[0xffc88a,.35],shade:[0x9a7a5a,0x3a2a1e,.55]}

export async function studio(scale=2) {
  await Promise.all([loadSkins(),loadFarSkins()])
  const g=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}); g.shadowMap.enabled=true; g.shadowMap.type=T.PCFSoftShadowMap
  const ink=createInk(g,{pen:0,warm:0}),mirror=new T.WebGLRenderTarget(1,1,{samples:4}); mirror.isXRRenderTarget=true; Object.assign(mirror.texture,{colorSpace:T.SRGBColorSpace,internalFormat:'RGBA8'})
  // One thing on nothing: painted before a plain ground, then cut out by its own outline and framed to fill the square.
  const still=(s,W)=>{
    const canvas=paint({fov:32,eye:[-1.7,2.5,6.6],at:[0,.8,0],sun:[-.55,.72,.85],light:[0xfff0d6,3.1],shade:[0xfaf4e8,0xb8987a,2.15],wide:4,...s,dark:s.back??0x4a3220},W,W),n=canvas.width,copy=()=>{ const c=document.createElement('canvas'); c.width=c.height=n; const d=c.getContext('2d',{willReadFrequently:true}); d.drawImage(canvas,0,0); return [c,d] }
    const [picture,d]=copy(),{scene,cam}=paint.last; scene.background=new T.Color(0); scene.overrideMaterial=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide}); scene.traverse(o=>{ if(o.name==='glow') o.visible=false }); g.setRenderTarget(null); g.render(scene,cam)
    const mask=copy()[1].getImageData(0,0,n,n).data,all=d.getImageData(0,0,n,n); let x0=n,x1=0,y0=n,y1=0
    for(let i=0;i<n*n;i++) { const a=mask[i*4]; all.data[i*4+3]=a; if(a>40) { const x=i%n,y=i/n|0; x0=Math.min(x0,x); x1=Math.max(x1,x); y0=Math.min(y0,y); y1=Math.max(y1,y) } }
    if(x0<=0||y0<=0||x1>=n-1||y1>=n-1) throw Error('The pose leaves the picture')
    d.putImageData(all,0,0); return {picture,box:[x0,y0,x1-x0+1,y1-y0+1]}
  }
  return Object.assign(paint,{still})
  function paint(s,W,H) {
    g.setSize(W*scale,H*scale); mirror.setSize(W*scale,H*scale)
    const scene=new T.Scene(),world=new T.Group(),cam=new T.PerspectiveCamera(s.fov,W/H,.5,400),night=s.night??0
    cam.position.set(...s.eye); cam.lookAt(...s.at); if(s.drop) cam.setViewOffset(W,H,0,H*s.drop,W,H)
    world.add(...s.make()); scene.add(world); dusk.value=night
    const [lc,lp]=s.light,sun=new T.DirectionalLight(lc,lp),[top,low,hp]=s.shade; sun.position.set(...(s.key??new T.Vector3(...s.sun).normalize().multiplyScalar(s.wide?70:14).toArray())); sun.position.add(new T.Vector3(...s.at)); sun.target.position.set(...s.at); sun.castShadow=true
    sun.shadow.mapSize.set(2048,2048); Object.assign(sun.shadow.camera,{left:-(s.wide??11),right:s.wide??11,top:s.wide??11,bottom:-(s.wide??11),near:.1,far:s.wide?160:60}); sun.shadow.bias=-.0006; sun.shadow.normalBias=s.wide?.09:.03; sun.shadow.radius=4
    scene.add(sun,sun.target,new T.HemisphereLight(top,low,hp))
    if(s.dark!==undefined) scene.background=new T.Color(s.dark)
    const u=uniformsOf({...s,sky:s.sky??[s.dark,s.dark]})
    if(s.sky) { scene.add(heavens(u)); scene.fog=new T.Fog(...(s.fog??[new T.Color(s.sky[1]).lerp(new T.Color(s.sky[0]),.2),16,s.far??150])) }
    if(s.sea) {
      // The world upside down is what the water gives back.
      const kept=scene.background,sky=scene.children.find(c=>c.geometry?.type==='SphereGeometry'); if(sky) sky.visible=false; scene.background=null; world.scale.y=-1; world.traverse(o=>{ if(o.name==='glow'||o.name==='clear') o.visible=false })
      g.clippingPlanes=[new T.Plane(new T.Vector3(0,-1,0),.02)]; g.setClearColor(0,0); g.setRenderTarget(mirror); g.clear(); g.render(scene,cam); g.setRenderTarget(null); g.clippingPlanes=[]
      world.scale.y=1; world.traverse(o=>{ o.visible=o.visible||o.name==='glow'||o.name==='clear' }); if(sky) sky.visible=true; scene.background=kept
      scene.add(water(u,s,mirror))
    }
    const far=Math.hypot(...s.eye.map((v,i)=>v-s.at[i])),high=2*far*Math.tan(s.fov*Math.PI/360)
    ink.draw(scene,cam,night,.8,{unit:high/(H*scale),range:far*far*(cam.far-cam.near)/(cam.far*cam.near)})
    paint.last={scene,cam}; return g.domElement
  }
}
