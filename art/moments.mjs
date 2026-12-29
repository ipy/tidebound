// Meetings at sea, posed from the ships, people and goods of the game. See docs/drawn-scene.md, "Pictures of what is met".
import * as T from 'three'
import {skiff} from '../ui/quay.mjs'
import {randomSource} from '../ui/kit.mjs'
import {DAY,EVE,NIGHT,INSIDE,STAND,wave,ship,folk,ball,thing,afloat,lamp,lantern,cask,parcel,rock,boards,puffs,land,trees,rough,blend} from './studio.mjs'

export const MOMENTS={
  raid:{...EVE,cloud:.75,eye:[-2.6,1.3,11.5],at:[.5,3.1,0],fov:36,key:[-6,8,7],sea:{deep:0x23405a,shoal:0x4f7f88,tall:.42,foam:[[2.6,1.5,1.9,.7,-.9]]},
    make:()=>[ship('fusta',{x:.7,z:0,yaw:-2.2,heel:.07,pitch:.05,cloth:0x8f342c,pennant:0x1c1614}),ship('fusta',{x:-6.5,z:-13,yaw:-2.3,cloth:0x7d302b,pennant:0x1c1614}),ship('fusta',{x:7.5,z:-22,yaw:-2.1,cloth:0x7d302b,pennant:0x1c1614})]},
  drift:{...DAY,cloud:.55,eye:[.3,1.75,7.2],at:[.1,.42,0],fov:32,sea:{tall:.34,foam:[[-.9,.6,.55,.42,.4],[1.15,-.2,.9,.55,.2],[-.3,-1.5,.42,.34,0]]},
    make(){ const t=.34,b=(x,z,o)=>thing((s,k)=>cask(k),{...afloat(x,z,t),...o,size:1.75}); return [b(-.9,.6,{roll:1.25,yaw:.7}),b(-.3,-1.5,{roll:.35,pitch:.25}),b(2.4,-3.4,{roll:1.4,yaw:-.5}),
      thing((s,k)=>parcel(k,1.35,.72,.9),{...afloat(1.15,-.2,t,-.05),yaw:.35,roll:.12,pitch:-.12}),thing(s=>{ s.crate(0,-.3,0,.7) },{...afloat(-2.6,-2.6,t),yaw:.6,roll:.3,pitch:.2}),
      thing((s,k)=>{ k.as('board',()=>{ k.box(0,0,0,1.9,.06,.24,0xa8794a); k.box(.4,.05,.3,1.6,.06,.22,0x8f6238) }) },{...afloat(.2,1.5,t,-.03),yaw:-.35,pitch:.06}),ship('marciliana',{x:-9,z:-52,yaw:.4})] }},
  castaway:{...DAY,sky:[0x5b93b4,0xf6d3a0,0xffeccb],cloud:.65,eye:[-1.5,1.9,8.2],at:[.25,1.25,0],fov:32,sea:{tall:.36,foam:[[0,.1,1.45,.95,.15]]},
    make(){ const t=.36,y=wave(0,0,t)+.1; return [
      thing((s,k)=>{ k.as('board',()=>{ for(let i=0;i<6;i++) k.box(((i*37)%5-2)*.07,0,-.72+i*.29,2.5-((i*13)%4)*.16,.1,.26,[0xa8794a,0x96683c,0xb58858][i%3]) }); k.box(-.7,.08,0,.16,.09,1.7,0x7a5230); k.box(.75,.08,0,.16,.09,1.7,0x7a5230)
        for(const x of [-.7,.75]) for(const z of [-.55,.05,.6]) k.soft(()=>{ for(const d of [-.05,.05]) k.pole([x-.13,.1,z+d],[x+.13,.1,z+d],.035,0xd9c08a,.035,6) }); s.barrel(-.95,.1,.35,.85) },{x:0,z:0,y,yaw:.15,roll:.07,pitch:-.05}),
      folk([{role:'fisher',coast:'west',x:.05,y:y+.05,z:.05,yaw:1.15,pose:{drop:.02,lean:.03,nod:-.08,feet:[{f:.12,out:.05},{f:-.12,out:.05}],hands:[[.12,1.44,.2],[-.08,.72,-.22]]}}],21),
      thing((s,k)=>{ k.soft(()=>k.as('lime',()=>{ const p=(u,v)=>[u*.5,.05*Math.sin(u*7)-.1*u-v*(.24-.05*u),.07*Math.sin(u*6+v*2)]; for(let i=0;i<10;i++) for(let j=0;j<4;j++) k.quad(p(i/10,(j+1)/4),p((i+1)/10,(j+1)/4),p((i+1)/10,j/4),p(i/10,j/4),0xfaf0da) })) },{x:.28,y:y+1.52,z:.02,yaw:.1}),
      ship('brigantine',{x:9,z:-40,yaw:2.7})] }},
  fog:{...DAY,sky:[0xc3cfcd,0xdfe3da,0xf0f0e6],cloud:.2,sun:[-.3,.7,.3],light:[0xf4f4ea,1.1],shade:[0xe2e8e6,0x9aa6a4,1.9],fog:[0xdbe0d8,7,40],mist:.9,eye:[-2.2,1.9,14],at:[.2,2.9,0],fov:36,sea:{deep:0x5f7f82,shoal:0x86a5a2,tall:.2,foam:[[-2.7,5.1,1.7,1.1,0],[2.5,7,1,.7,.3],[-4.4,2.4,1.2,.9,0]]},
    make:()=>[ship('marciliana',{x:2.6,z:-7,yaw:-2.35,heel:.03,size:1.1}),thing((s,k)=>{ rock(k,-2.7,0,5.1,1.2,1.15,.8,4); rock(k,-1.6,-.1,5.5,.65,.5,.5,9); rock(k,2.5,-.08,7,.75,.5,.5,12); rock(k,-4.4,0,2.4,1.1,1.7,.9,17) })]},
  fishers:{...EVE,sky:[0x2c4468,0xc9785a,0xd89a78],cloud:.6,sun:[-.35,.06,-1],sunColor:0x9a5230,light:[0xd89a88,1.1],shade:[0x7f8fb8,0x3a4a5c,1.15],night:.45,eye:[.3,2.5,11.5],at:[.1,1.15,0],fov:33,sea:{deep:0x1b3350,shoal:0x3a5f74,tall:.17,foam:[[.2,1.2,1.5,.6,.25]]},lamps:[[1.15,1.35,.95,1],[-2.05,1.35,-2.6,.8],[3.1,1.35,-6.5,.7],[-3.2,1.3,-13,.6]],
    make(){ const boat=(x,z,yaw,seed,role='fisher')=>{ const c=Math.cos(yaw),s=Math.sin(yaw),at=(f,o)=>({x:x+f*c+o*s,z:z-f*s+o*c}),l=at(1.0,0); return [thing(q=>skiff(q,0,-.1,0,0),{x,z,y:.02,yaw}),lantern(l.x,1.42,l.z,.95),lamp(l.x,1.42,l.z,3.4,1.7,7),thing((q,k)=>{ k.post(0,.1,0,1.16,.026,0x5a3a22,.022,6) },{...l,y:0}),
        folk([{role,coast:'west',...at(-.35,0),y:.08,yaw:yaw+(seed%2?1.3:.7),pose:{drop:.03,lean:.2,feet:[{f:.12,out:.05},{f:-.1,out:.05}],hands:[[.3,.8,.1],[.32,.72,-.1]]}}],seed)] }
      return [...boat(.2,1.2,.25,7,'woman'),...boat(-3,-3,-.4,12),...boat(2.2,-6.2,.5,15),...boat(-4.2,-13,.1,18),
        thing((q,k)=>{ for(let n=0;n<7;n++) { const z=(n%3-1)*.13,y=.0+Math.floor(n/3)*.05,o=(n*7%5-2)*.06; k.soft(()=>k.as('wash',()=>{ const p=(u,a)=>{ const r=.05*Math.sin(Math.PI*Math.min(1,u*1.1+.06))**.8; return [o+u*.34-.17,y+Math.cos(a)*r,z+Math.sin(a)*r*.9] }; for(let i=0;i<7;i++) for(let j=0;j<8;j++) k.quad(p(i/7,j*.7854),p((i+1)/7,j*.7854),p((i+1)/7,(j+1)*.7854),p(i/7,(j+1)*.7854),0xe2ecee) })); k.tri([o+.15,y,z],[o+.25,y+.05,z+.05],[o+.25,y+.05,z-.05],0xaabac2) } },{x:.62,y:.42,z:1.1,yaw:.25,size:1.1})] }},
  glow:{...NIGHT,cloud:.25,eye:[-8.5,4.2,13],at:[.6,2.7,-1.5],fov:38,sea:{deep:0x0b2338,shoal:0x174a63,tall:.22,glow:[[-3.4,1.9,3.2,1,.5],[-7.4,4.1,4,1.5,.5],[1.9,.65,3.9,.7,.5],[.7,-1.9,3.6,.6,.5]]},lamps:[[-2.2,3.2,1.2,.6]],
    make:()=>{ const v=ship('marciliana',{x:1.6,z:-.8,yaw:.5,heel:.03}); v.updateMatrixWorld(true); const at=s=>v.children[0].localToWorld(new T.Vector3(-4.52,2.88,s*.82)); return [v,...[1,-1].map(s=>{ const p=at(s); return lamp(p.x,p.y+.86,p.z,3,1.5,5) })] }},
  patrol:{...DAY,sky:[0x6aa6c4,0xf4e2be,0xfff3dc],cloud:.45,sun:[-.6,.5,.6],eye:[-1.6,2,15],at:[0,3,0],fov:34,sea:{tall:.24,foam:[[0,.6,3.6,1,.42]]},
    make:()=>[ship('fusta',{x:.1,z:0,yaw:.42,size:1.2,pennant:0xb3392a}),ship('galleon',{x:-13,z:-38,yaw:.2})]},
  squadron:{...DAY,sky:[0x6f95aa,0xeccf9e,0xfbe6c2],cloud:.8,sun:[.5,.35,.5],light:[0xffe0b0,2.5],eye:[-4,1.8,18],at:[.2,4.1,0],fov:34,sea:{deep:0x1f4c62,shoal:0x45898c,tall:.4,foam:[[1.2,1.2,3,1.2,.9]]},
    make:()=>[ship('galleon',{x:.6,z:-1,yaw:-2.35,heel:.05,pennant:0xa8332b,size:.94}),ship('carrack',{x:-9.5,z:-15,yaw:-2.3,heel:.04,pennant:0xa8332b}),ship('galleon',{x:12,z:-24,yaw:-2.35,heel:.04,pennant:0xa8332b}),ship('carrack',{x:-4,z:-42,yaw:-2.3,pennant:0xa8332b})]},
  race:{...DAY,sky:[0x4f97bd,0xeee0bf,0xfff6e2],cloud:.6,eye:[-5,2.2,17],at:[.3,3.4,0],fov:34,sea:{deep:0x1c5a78,shoal:0x4aa6a8,tall:.4,foam:[[1.1,2.2,3.6,1.1,.55],[-3.4,-6.4,3.2,1,.55]]},
    make:()=>[ship('marciliana',{x:1,z:1.2,yaw:.55,heel:.13,pitch:.04,pennant:0xb5392d}),ship('brigantine',{x:-3.6,z:-7.4,yaw:.55,heel:.12,pitch:-.02,pennant:0x2f7d4f,size:1.15}),thing((s,k)=>{ for(const [x,w,h,c] of [[-30,30,6,0x7f927f],[6,38,9,0x8aa08a],[40,28,7,0x86998a]]) rock(k,x,0,-90,w,h,8,x+50) })]},
  leak:{...INSIDE,light:[0xffc88a,.5],eye:[-.35,1.7,4.6],at:[.05,1.3,0],fov:34,sea:{deep:0x1f4148,shoal:0x4f7f82,tall:.07,foam:[[.28,.02,.42,.3,0]]},lamps:[[-.95,1.95,.35,.9]],
    make:()=>[thing((s,k)=>{ boards(k,{w:9,h:4.4,z:-.6}); for(const x of [-1.55,1.35]) { k.as('wood',()=>{ k.box(x,2.1,-.42,.3,4.4,.34,0x5a3a22) }) } k.as('wood',()=>{ k.box(0,2.95,-.1,9,.3,.5,0x6b4628); for(let i=0;i<9;i++) k.box(-4+i,3.2,.6,.26,.24,3,0x5a3a22) }); k.box(0,3.4,.6,9,.1,3,0x4a2f1c)
        s.barrel(-1.35,-.12,.15,1.7); s.barrel(-1.9,-.12,.75,1.7); s.crate(1.55,-.2,.25,.85); s.bale(1.5,.65,.25,.7,.34,.5)
        k.pole([1.2,-.1,.9],[1.42,1.05,.55],.03,0xb58858,.026,8); k.box(1.43,1.1,.54,.32,.17,.17,0x7a5230)
        for(let i=0;i<9;i++) k.box(-.05+i*.085,1.262+.018*Math.sin(i*2.1),-.535,.1,.045,.03,0x120a06) }),lantern(-.95,1.95,.35,1,.7),lamp(-.95,1.95,.35,9,1.2,9),jets([[.02,1.25,-.5],[.26,1.27,-.5],[.52,1.25,-.5]])]},
  stowaway:{...INSIDE,light:[0xffc88a,.5],eye:[1.0,1.85,4.9],at:[-.1,.95,-.1],fov:31,
    make:()=>{ const fold=(x,z)=>{ const r=Math.hypot(x*.62,z*1.05),body=.62*Math.exp(-(r**2)*1.5)+.3*Math.exp(-(((x+.75)**2)*3+((z+.1)**2)*5))+.24*Math.exp(-(((x-.8)**2)*4+((z-.05)**2)*6)); const w=Math.atan2(z,x)*5+Math.sin(x*2.1+z)*1.4+r*1.2,pleat=(1-Math.abs(Math.sin(w)))*.11*Math.min(1,r*1.6)*Math.exp(-r*.9),fine=.022*Math.sin(x*9+z*5+Math.sin(z*6)*2); return Math.max(.012,(body+pleat+fine*body*2.2)*Math.min(1,Math.max(0,(1.42-r-.07*Math.sin(Math.atan2(z,x)*7))*3.2))) }
      return [thing((s,k)=>{ boards(k,{w:9,h:4.2,z:-1.3,tone:0x6b4628}); for(const x of [-1.6,1.5]) k.as('wood',()=>k.box(x,2,-1.1,.28,4.4,.3,0x53351f)); k.as('board',()=>{ for(let i=0;i<14;i++) k.box(0,-.05,-1.3+i*.36,9,.08,.34,[0x7a5230,0x6d4829,0x84593a][i%3]) }); s.barrel(1.5,0,-.75,1.75); s.crate(-1.35,0,-.85,.75)
        for(let i=0;i<4;i++) k.soft(()=>{ for(let j=0;j<20;j++) { const a=j*.3142,b=a+.3142,r=.24-i*.01; k.pole([-1.3+Math.cos(a)*r,.8+i*.066,-.8+Math.sin(a)*r],[-1.3+Math.cos(b)*r,.8+i*.066,-.8+Math.sin(b)*r],.036,0xc9a66e,.036,6) } })
        // The spare sail, heaped. Its seams run across it.
        k.soft(()=>k.as('lime',()=>{ const N=120,M=70,p=(i,j)=>{ const x=-2.3+4.6*i/N,z=-1.15+2.5*j/M; return [x,fold(x,z),z] },in1=(i,j)=>{ const [x,y,z]=p(i,j); return y>.013 }; for(let i=0;i<N;i++) for(let j=0;j<M;j++) if(in1(i,j)||in1(i+1,j+1)) k.quad(p(i,j+1),p(i+1,j+1),p(i+1,j),p(i,j),i%14===0?0xcdb98e:0xf0e2c2) }),80) }),
      thing((s,k)=>{ const c=0xb9743a,d=0x8a5226,w=0xf6ead6
        ball(k,[-.02,.15,-.03],[.135,.165,.14],c,18); ball(k,[.035,.17,.045],[.085,.13,.075],w,14); ball(k,[.03,.385,.05],[.1,.09,.092],c,18); ball(k,[.052,.358,.128],[.05,.036,.032],w,12)
        for(const e of [-1,1]) { const x=.03+e*.06; k.soft(()=>{ const tip=[x+e*.022,.51,.035]; k.tri([x-.04,.44,.06],[x+.04,.43,.06],tip,c); k.tri([x+.04,.43,.06],[x+.02,.43,.0],tip,d); k.tri([x-.02,.44,.0],[x-.04,.44,.06],tip,d) }); k.tri([x-.02,.45,.064],[x+.022,.445,.064],[x+e*.016,.492,.044],0xd9958a)
          ball(k,[.036+e*.038,.4,.13],[.0155,.018,.009],0xc6c24a,10); ball(k,[.037+e*.038,.4,.138],[.005,.014,.004],0x120c08,8)
          ball(k,[.035+e*.055,.03,.12],[.034,.03,.05],w,10); k.soft(()=>k.pole([.035+e*.05,.2,.07],[.035+e*.055,.03,.11],.034,e>0?w:c,.03,9)); for(const v of [-.012,0,.012]) k.pole([.05+e*.03,.354+v*.4,.15],[.05+e*.13,.36+v*2,.135],.0016,w,.001,3) }
        k.tri([.044,.376,.161],[.062,.376,.161],[.053,.366,.163],0xc0625a); for(const [y,r] of [[.12,.137],[.19,.126],[.255,.1]]) k.soft(()=>{ for(let i=0;i<9;i++) { const a=2.1+i*.26,b=a+.26,q=t=>[-.02+Math.cos(t)*r,y+.02*Math.sin(t*3),-.03+Math.sin(t)*r*1.02]; k.pole(q(a),q(b),.012,d,.012,5) } })
        k.soft(()=>{ const q=t=>[-.06-.2*Math.sin(t*2.6),.05+.02*t,-.06+.34*t]; for(let i=0;i<12;i++) k.pole(q(i/12),q((i+1)/12),.03,i%3?c:d,.03,9); ball(k,q(1),[.03,.03,.03],w,9) }) },{x:.05,y:fold(.05,-.05)-.035,z:-.02,yaw:-.12,size:1.25}),
      // The girl, half hidden by the heap, with her hands out to the cat.
      folk([{role:'woman',coast:'west',x:-.62,y:.12,z:-.3,yaw:-.12,size:.92,pose:{feet:STAND,nod:.16,lean:.16,hands:[[.36,.86,.1],[.36,.84,-.1]]}}],7),
      lantern(.62,1.78,.2,1,2),lamp(.62,1.78,.2,9,1.3,9)] }},
  bottle:{...DAY,cloud:.5,eye:[.15,1.15,4],at:[0,.3,0],fov:30,sea:{deep:0x1d5f74,shoal:0x4fb0a6,tall:.24,foam:[[0,0,.42,.3,.6]]},
    make(){ const g=new T.Group(),glass=new T.MeshStandardMaterial({color:0x3f9a66,roughness:.12,transparent:true,opacity:.5,side:T.DoubleSide,depthWrite:false}),turn=[[0,-.62],[.2,-.62],[.25,-.56],[.26,-.4],[.26,.12],[.22,.26],[.1,.4],[.085,.5],[.085,.68]].map(p=>new T.Vector2(...p)),smooth=new T.SplineCurve(turn).getPoints(60).concat([[.11,.69],[.11,.75],[.085,.76]].map(p=>new T.Vector2(...p)))
      const body=new T.Mesh(new T.LatheGeometry(smooth,48),glass); body.renderOrder=3; body.name='clear'; const shine=new T.Mesh(new T.PlaneGeometry(.035,.56),new T.MeshBasicMaterial({color:0xf4fff2,transparent:true,opacity:.4,depthWrite:false})); shine.position.set(-.13,-.12,.24); shine.renderOrder=4; shine.name='clear'
      g.add(thing((s,k)=>{ k.soft(()=>k.as('lime',()=>k.pole([0,-.5,0],[.02,.26,0],.115,0xf0dcae,.115,14))); k.soft(()=>k.pole([.003,-.13,0],[.006,-.06,0],.125,0xa32a24,.125,14)); k.soft(()=>{ k.post(0,.66,0,.16,.082,0xb98a5a,.088,12); k.post(0,.74,0,.12,.1,0xa32a24,.09,12) }) }),body,shine)
      g.name='clear'; g.position.set(0,wave(0,0,.24)+.12,0); g.rotation.set(-.25,.1,-.85); g.scale.setScalar(1.15); return [g,ship('brigantine',{x:-8,z:-34,yaw:.5})] }},
  whales:{...DAY,sky:[0x4f8fb4,0xf0d9b0,0xfff0d4],cloud:.55,eye:[-3.2,2.6,12.5],at:[.3,1.25,0],fov:34,sea:{deep:0x174a66,shoal:0x4a9aa4,tall:.34,foam:[[-.35,1,2.3,.6,.45],[2.9,-4.2,1.1,.6,.1],[-3.2,-6.5,2.4,.7,.3]]},
    make:()=>[whale({x:-.35,z:1,y:-.2,yaw:.45,size:.82}),whale({x:-3.2,z:-6.5,y:-.3,yaw:.3,size:.95}),fluke({x:2.9,z:-4.2,y:-.1,yaw:.9,size:1.5}),puffs([-1.95,.5,1.95],10,{to:[-.2,1.35,0],size:[.1,.5],color:0xf6fbfa,shade:0xb9cdd2,opacity:.4,wild:.3,seed:4}),puffs([-4.8,.6,-5.9],7,{to:[-.3,1.3,0],size:[.1,.45],color:0xf6fbfa,shade:0xb9cdd2,opacity:.4,wild:.3,seed:6}),ship('caravel',{x:3.2,z:-44,yaw:.5,heel:.04})]},
  calm:{...DAY,sky:[0x86b3c2,0xf3dcb0,0xfff2d6],cloud:.2,sun:[-.3,.42,-.8],light:[0xffe6b8,2.5],eye:[-4.5,2.2,16],at:[.2,3,0],fov:34,haze:.8,sea:{deep:0x3f7d8c,shoal:0x7fb6b2,tall:.03,foam:[]},
    make:()=>[ship('marciliana',{x:.9,z:-4.5,yaw:-2.6,set:1}),...rowers(-2.3,3.6,-2.6),thing((s,k)=>{ k.soft(()=>{ const a=[-1.3,.35,3.0],b=[-2.6,1.7,-2.4]; for(let i=0;i<10;i++) { const q=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-.55*Math.sin(Math.PI*t)*.5,a[2]+(b[2]-a[2])*t]; k.pole(q(i/10),q((i+1)/10),.022,0xb99c68,.022,6) } }) })]},
  squall:{...DAY,sky:[0x2c3a48,0x9fae9f,0x6a7680],cloud:1,sun:[-.7,.25,.5],sunColor:0xd8e0c0,light:[0xe4ead2,1.9],shade:[0x9fb2b8,0x3f4c52,1.2],eye:[-4.2,1.9,16],at:[.3,3.2,0],fov:35,haze:.35,sea:{deep:0x1c3d44,shoal:0x5a8c84,tall:.72,foam:[[.4,1.4,3.6,1.4,.4],[-5,-6,4,.9,.1],[5.5,-9,4.5,1,-.1]]},
    make:()=>[ship('brigantine',{x:.8,z:0,yaw:.5,heel:.27,pitch:-.05,set:1,size:1.12,y:-.05}),rainfall([-26,-46],[26,-20],340,3),puffs([-20,17,-52],9,{to:[44,1,0],size:[9,13],color:0x55626a,shade:0x26323c,opacity:.7,wild:.3,seed:9})]},
  ice:{...DAY,sky:[0x7fa3b6,0xe6dfd2,0xf4f1e8],cloud:.5,sun:[.5,.22,.5],sunColor:0xffdcb8,light:[0xffe8d2,2.3],shade:[0xcfe0ea,0x7f98a4,1.7],eye:[-3.4,2.3,15],at:[.2,2.5,0],fov:35,sea:{deep:0x214e60,shoal:0x6ab0b4,tall:.12,foam:[]},
    make:()=>[ship('hulk',{x:2.2,z:-10,yaw:.6,heel:.02,y:-.35}),floes([[-3.4,1.6,1.9,.5],[2.9,2.6,1.6,.42],[-1.1,4.2,.9,.24],[4.9,-1.6,2.2,.7],[-5.4,-4.2,2.8,1.1],[.4,5.6,.7,.2],[-2.2,-1.2,.8,.25],[6.4,3.2,1.5,.5]]),bergs([[-10,-26,6,6.5,3],[11,-34,8,9,8],[-1,-60,11,8,5]])]},
  rain:{...DAY,sky:[0x4f7c92,0xe0d7b8,0xaab4b4],cloud:.9,sun:[-.7,.4,.4],light:[0xfbf0d2,2.1],shade:[0xc4d6da,0x5f7276,1.5],eye:[-1.1,4.3,7.4],at:[0,2.85,0],fov:36,sea:{deep:0x27606c,shoal:0x67a8a0,tall:.2,foam:[]},
    make:()=>[lift(1.7,[thing((s,k)=>{ for(let i=0;i<20;i++) k.as('board',()=>k.box(0,-.05,-2.1+i*.34,12,.1,.32,[0x9a7044,0x8c643b,0xa57a4c][i%3])); k.as('wood',()=>{ k.box(0,.42,-2.25,12,.85,.16,0x6b4628); k.box(0,.9,-2.25,12,.12,.34,0x8a5c34) })
        for(const x of [-1.75,1.75]) for(const z of [-1.5,1.05]) k.pole([x,0,z],[x*1.02,z<0?2.35:1.95,z],.06,0x8a6238,.05,8)
        k.soft(()=>{ const N=30,M=24,p=(i,j)=>{ const u=i/N*2-1,v=j/M,e=(1-u*u)*Math.sin(Math.PI*v); return [u*1.78*(1-.1*Math.sin(Math.PI*v)),2.35-.4*v-1.02*e**.8+.012*Math.sin(u*13+v*5),-1.5+2.55*v] }; for(let i=0;i<N;i++) for(let j=0;j<M;j++) { const q=[p(i,j+1),p(i+1,j+1),p(i+1,j),p(i,j)]; k.quad(...q,0xf2e6c6); } })
        s.barrel(0,0,-.1,1.45); s.barrel(-1.3,0,.1,1.2); s.barrel(1.1,0,.55,1.25)
        k.soft(()=>{ for(let i=0;i<8;i++) { k.pole([.012*Math.sin(i),.8+i*.07,-.12],[.012*Math.sin(i+1),.88+i*.07,-.12],.03,0xe6f6f6,.028,8) } }) })]),
      folk([{role:'fisher',coast:'west',x:-.62,y:1.7,z:.62,yaw:.95,pose:{nod:-.18,feet:STAND,hands:[[.24,1.05,.2],[.2,1.5,-.12]]}},{role:'porter',coast:'west',x:1.62,y:1.7,z:-.35,yaw:2.9,pose:{nod:.12,lean:.08,feet:STAND,hands:[[.3,1.0,.16],[.3,.98,-.16]]}}],14),rainfall([-7,-9],[7,3],380,8,8)]},
  gums:{...INSIDE,light:[0xffe2ba,1.5],shade:[0xd8c0a0,0x5a4430,1.0],eye:[-.3,1.85,3.95],at:[.14,1.22,.2],fov:33,
    make:()=>[thing((s,k)=>{ boards(k,{w:9,h:4.2,z:-1.5,tone:0x6b4628}); for(const x of [-1.9,1.75]) k.as('wood',()=>k.box(x,2,-1.3,.28,4.4,.3,0x53351f)); k.as('board',()=>{ for(let i=0;i<14;i++) k.box(0,-.05,-1.5+i*.36,9,.08,.34,[0x7a5230,0x6d4829,0x84593a][i%3]) })
        k.as('board',()=>{ for(let i=0;i<4;i++) k.box(0,.78,.26+i*.2,2.3,.06,.19,[0x9a6c40,0x8d6138][i%2]) }); k.as('wood',()=>{ for(const x of [-1,1]) for(const z of [.3,.82]) k.box(x,.38,z,.09,.76,.09,0x6b4628) })
        // Lemons in a bowl, onions on a string, and the wine.
        k.soft(()=>{ k.post(-.32,.81,.56,.07,.12,0xb5764a,.2,20); k.post(-.32,.88,.56,.09,.2,0xc98a5a,.29,20) }); for(const [x,y,z] of [[-.42,.99,.5],[-.24,1,.62],[-.33,1.02,.46],[-.2,.99,.48],[-.44,.99,.64],[-.32,1.09,.56]]) { ball(k,[x,y,z],[.088,.07,.07],0xffd92e,14); ball(k,[x+.085,y,z],[.018,.014,.014],0xd9a820,8) }
        ball(k,[.12,.86,.74],[.088,.07,.07],0xffd62a,14); k.soft(()=>k.post(.34,.81,.72,.035,.075,0xf6d95e,.07,18)); k.soft(()=>k.post(.34,.845,.72,.006,.062,0xfff0a8,.062,18))
        k.soft(()=>{ k.post(.72,.81,.5,.26,.095,0x3f6b46,.1,16); k.post(.72,1.07,.5,.12,.095,0x3f6b46,.035,16); k.post(.72,1.19,.5,.13,.033,0x4a7a52,.033,12); k.post(.72,1.32,.5,.05,.026,0xb98a5a,.03,10) })
        for(let i=0;i<7;i++) { const y=2.35-i*.13,o=(i%2?1:-1)*.055; ball(k,[.62+o,y,-.62],[.082,.075,.08],[0xc98242,0xb56a34,0xd6985a][i%3],14) } k.pole([.62,2.9,-.62],[.62,1.5,-.62],.014,0xb99c68,.014,6) }),
      lantern(-.42,1.86,-.2,1,.7),lamp(-.42,1.86,-.2,8,1.2,9)]},
  pilgrims:{...DAY,sky:[0x79aebf,0xf6ddb0,0xfff1d6],cloud:.18,sun:[-.6,.5,.55],eye:[-2.2,2.3,12.5],at:[.35,2.5,0],fov:35,haze:.7,sea:{deep:0x1f6f86,shoal:0x5fc0b8,tall:.2,foam:[[0,.6,3,.9,.35]]},
    make:()=>{ const yaw=.38,v=ship('sambuk',{x:.3,z:0,yaw,set:0}),c=Math.cos(yaw),q=Math.sin(yaw),n=11; return [v,folk(Array.from({length:n},(_,i)=>{ const f=-1.75+i*.33,o=(i%2?.26:-.24); return {role:i%3===1?'woman':'merchant',coast:'levant',livery:[0xf4ecd8,0xe9dfc6],x:.3+f*c+o*q,z:-f*q+o*c,y:.88+Math.abs(f)*.1,yaw:-1.2+(i%4)*.3,size:.94,pose:{feet:STAND,nod:-.05,hands:i===8?[[.1,1.78,.1],[.1,.9,-.2]]:[[.14,.98,.2],[.14,.98,-.2]]}} }),41),thing((s,k)=>{ k.soft(()=>k.as('lime',()=>{ for(let i=0;i<3;i++) k.box(-30+i*9,1+i%2*.5,-70,22,2.4+i%2,4,0xd9b98a) })) })] }},
  outrigger:{...DAY,sky:[0x3f9cbc,0xf4e4b6,0xfff6e0],cloud:.6,eye:[-3.4,2.5,13.5],at:[.2,2,0],fov:34,sea:{deep:0x17728a,shoal:0x4fd0be,tall:.16,foam:[[.2,.8,3.4,.7,.35],[-5,-8,3,.7,.3]]},
    make:()=>[ship('korakora',{x:.6,z:0,yaw:.42,size:1.05}),ship('korakora',{x:-6,z:-11,yaw:.55}),ship('korakora',{x:9,z:-19,yaw:.3}),land((x,z)=>{ const h=6.2*Math.exp(-(((x-13)/7)**2)-(((z+58)/6)**2))+3.2*Math.exp(-(((x-2)/11)**2)-(((z+60)/6)**2)); return h*(.8+.4*rough(x*.3,z*.3))-.5 },[-20,34],[-72,-48],[120,50],(x,y,z,s,n)=>y<.35?0xead9a4:blend(0x4f7f42,0x86a04e,n)),trees([[-6,0,-52,2.6],[-2,0,-52,3],[3,0,-52,2.4],[8,0,-51.5,3],[13,0,-51,2.6],[19,0,-52,2.8]],'palm')]},
  junk:{...EVE,sky:[0x5f7f9c,0xf4bd84,0xffdcac],cloud:.55,sun:[-.7,.3,.5],key:[-5,9,12],eye:[-5.5,3,25],at:[.3,4.6,0],fov:35,sea:{deep:0x22526a,shoal:0x6a9f96,tall:.2,foam:[[.6,1,3.8,1.1,.4]]},
    make:()=>[ship('fuchuan',{x:.9,z:0,yaw:.42,heel:.02}),ship('shachuan',{x:-15,z:-42,yaw:.5}),land((x,z)=>{ let h=0; for(const [a,b,r,t] of [[-22,-66,3.2,11],[-15,-70,2.6,8],[11,-64,2.9,10],[17,-69,3.8,14],[25,-66,2.8,8]]) h=Math.max(h,t*Math.exp(-((((x-a)**2+(z-b)**2)/r**2)**1.5))); return h*(.85+.3*rough(x*.5,z*.5))-.4 },[-34,36],[-80,-56],[150,56],(x,y,z,s,n)=>blend(0x6f7f68,0x9fa283,n*(1-s*.5)))]},
  reef:{...DAY,sky:[0x3f97c0,0xf4e6c0,0xfff8e6],cloud:.5,sun:[-.3,.75,.5],eye:[-3.2,3.6,11.5],at:[.3,1.15,0],fov:35,sea:{deep:0x1f9fb0,shoal:0x8fe6cc,tall:.09,foam:[[.6,.9,3.1,.8,.1],[-3.3,2.6,.9,.5,0]]},
    make:()=>[wreck({x:.7,z:-.6,yaw:.22}),thing((s,k)=>{ rock(k,-3.4,-.05,2.5,.9,.42,.6,4); rock(k,3.7,-.08,1.4,.8,.4,.6,9); rock(k,-1.9,-.12,-2.6,1.2,.45,.7,13); rock(k,4.9,-.1,-3.4,1.3,.5,.9,21) }),thing(q=>skiff(q,0,-.1,0,0),{x:-1.8,z:3.1,y:.02,yaw:.35}),
      folk([{role:'fisher',coast:'west',x:-2.1,z:3.2,y:.08,yaw:.4,pose:{lean:.28,nod:.2,feet:STAND,hands:[[.36,.8,.1],[.34,.72,-.1]]}},{role:'porter',coast:'west',x:-1.25,z:2.9,y:.08,yaw:.9,pose:{feet:STAND,hands:[[.3,1.0,.1],[.28,.9,-.12]]}}],17),ship('caravel',{x:-12,z:-38,yaw:.3,set:1})]},
  spout:{...DAY,sky:[0x3a5264,0xc9c4a4,0x6f7f88],cloud:.95,sun:[-.8,.3,.4],light:[0xf6eccc,2],shade:[0xaebfc6,0x4a5a60,1.35],eye:[-3.8,2.1,17],at:[.1,4.4,0],fov:38,haze:.35,sea:{deep:0x23505e,shoal:0x5f9a94,tall:.42,foam:[[-3.6,2.4,2.6,.9,.4],[6.4,-20,3.4,2.4,0]]},
    make:()=>[ship('brigantine',{x:-1.9,z:.6,yaw:.9,heel:.1,size:.9}),funnel(6.4,-20),puffs([-6,17.6,-15],9,{to:[24,.5,0],size:[2.6,3.6],color:0x68757c,shade:0x2d3942,opacity:.72,wild:.25,seed:12}),puffs([6.4,.2,-20],12,{to:[.2,1.6,0],size:[1.4,2.4],color:0xe8efec,shade:0x9fb2b6,opacity:.36,wild:.8,seed:5})]},
  keys:{...DAY,sky:[0x6f9fb8,0xf2d4a2,0xffe8c4],cloud:.5,sun:[-.5,.6,.6],light:[0xffe0b0,2.5],eye:[-.6,2.75,5.4],at:[.02,1.34,0],fov:30,
    make:()=>[thing((s,k)=>{ k.as('block',()=>{ for(let i=0;i<20;i++) for(let j=0;j<16;j++) k.box(-12+i*1.2+(j%2)*.6,-.05,-7+j*.8,1.16,.1,.76,[0xe3cfa9,0xd9c298,0xeadab8][(i*5+j*3)%3]) })
        s.wall([-8,0,-7.4],[1,0,0],16,6,0xd9c096,{skin:'block',holes:[{x:6.6,y:0,w:2.8,h:3.9,arch:1,deep:1.1,dark:0x2b1d14,stones:15,sill:false}]}); for(let i=0;i<17;i++) k.as('block',()=>k.box(-8+i,6.3,-7.45,.62,.62,.5,0xd9c096)); k.as('block',()=>k.box(0,6.02,-7.4,16,.16,.5,0xcab083))
        for(const x of [-3.4,3.4]) { k.soft(()=>k.as('block',()=>k.post(x,0,-7.2,7,1.35,0xd4ba8e,1.25,24))); for(let i=0;i<12;i++) { const a=i*.5236; k.as('block',()=>k.box(x+Math.cos(a)*1.25,7.3,-7.2+Math.sin(a)*1.25,.42,.55,.42,0xd9c096)) } k.soft(()=>k.as('block',()=>k.post(x,6.85,-7.2,.18,1.42,0xe4d0a8,1.42,24))) }
        // A stone post in the square bears the cushion.
        k.as('block',()=>{ k.box(0,.1,.4,1.05,.2,.95,0xdcc7a0); k.box(0,.55,.4,.78,.72,.7,0xe6d3ae); k.box(0,.97,.4,1,.12,.9,0xeedcb8) }) }),
      folk([[-1.75,-3.4,-1.2],[1.9,-3.2,-1.9],[-2.4,-5,-1.3],[2.6,-5,-1.8]].map(([x,z,yaw])=>({role:'soldier',livery:[0x8a2f2a,0xe3b456],coast:'west',x,y:0,z,yaw,size:1.15,pose:{feet:STAND,hands:[[.16,.95,.24],{swing:.02,bend:.2}]}})),9),
      thing((s,k)=>{ for(const [x,z] of [[-1.62,-3.05],[2.0,-2.85],[-2.28,-4.65],[2.74,-4.65]]) { k.pole([x,0,z],[x,2.6,z],.028,0x7a5230,.024,7); k.soft(()=>k.pole([x,2.6,z],[x,2.95,z],.06,0xc9d0d2,.004,6)) } }),
      thing((s,k)=>{ const red=0xa3322c,gold=0xf2b93c
        k.soft(()=>{ const p=(i,j)=>{ const u=i/12*2-1,v=j/12*2-1,e=(1-u**4)*(1-v**4),pull=1-.1*((1-u*u)+(1-v*v)); return [u*.52*pull,e**.6*.13,v*.42*pull] }; for(let i=0;i<12;i++) for(let j=0;j<12;j++) { const q=[p(i,j+1),p(i+1,j+1),p(i+1,j),p(i,j)]; k.quad(...q,red); k.quad(...q.map(([x,y,z])=>[x,-y*.8,z]).reverse(),red) } },80)
        for(const [x,z] of [[-.52,.42],[.52,.42],[.52,-.42],[-.52,-.42]]) { ball(k,[x*1.02,0,z*1.02],[.035,.035,.035],gold,9); k.soft(()=>k.pole([x*1.03,0,z*1.03],[x*1.12,-.13,z*1.12],.012,gold,.034,8)) }
        const key=(a,at,len)=>{ const c=Math.cos(a),d=Math.sin(a),q=(u,v,y=0)=>[at[0]+u*c-v*d,at[1]+y,at[2]+u*d+v*c]; k.soft(()=>{ for(let n=0;n<3;n++) { const o=[[-.075,.0],[-.012,-.062],[-.012,.062]][n]; for(let i=0;i<12;i++) { const s=i*.5236,t=s+.5236,r=.052; k.pole(q(o[0]+Math.cos(s)*r,o[1]+Math.sin(s)*r),q(o[0]+Math.cos(t)*r,o[1]+Math.sin(t)*r),.015,gold,.015,6) } } k.pole(q(.03,0),q(len,0),.021,gold,.019,10); k.pole(q(.055,0),q(.08,0),.034,gold,.034,10); k.pole(q(len-.17,0),q(len-.155,0),.029,gold,.029,10) }); for(const [u,w,h] of [[len-.03,.035,.12],[len-.075,.025,.09],[len-.115,.035,.12]]) { const m=[q(u,.0),q(u+w,0),q(u+w,h),q(u,h)],up=m.map(([x,y,z])=>[x,y+.012,z]); k.quad(up[3],up[2],up[1],up[0],gold); for(let i=0;i<4;i++) k.quad(m[i],m[(i+1)%4],up[(i+1)%4],up[i],gold,.85) } }
        key(.42,[-.2,.155,-.1],.56); key(-.5,[-.22,.17,.14],.54)
        k.soft(()=>{ for(let i=0;i<16;i++) { const a=i*.3927,b=a+.3927,r=.1,c=[-.26,.165,.02]; k.pole([c[0]+Math.cos(a)*r,c[1],c[2]+Math.sin(a)*r],[c[0]+Math.cos(b)*r,c[1],c[2]+Math.sin(b)*r],.011,0xd6d8d2,.011,6) } }) },{x:0,y:1.2,z:.42,yaw:.12,roll:.3,size:1.15})]}
}
// Water that comes through a seam: thin sheets that widen as they fall, with drops around them.
function jets(from) {
  const g=new T.Group(),r=randomSource(11),clear=(o,c)=>new T.MeshStandardMaterial({color:c,roughness:.1,transparent:true,opacity:o,side:T.DoubleSide,depthWrite:false,emissive:0x5f8f9c,emissiveIntensity:.55})
  const put=(geometry,o,c)=>{ const m=new T.Mesh(geometry,clear(o,c)); m.name='clear'; g.add(m) }
  for(const [n,[x,y,z]] of from.entries()) {
    const at=(t,side=0,out=0)=>[x+(n-1)*.16*t+side*(.012+.05*t+.012*Math.sin(t*17+n*2+side*3)),y+.07*t-1.42*t*t,z+.8*t+out]
    for(const [wide,o,c,out] of [[1.5,.32,0xbfe6ee,0],[.7,.6,0xe6fbff,.012],[.25,.75,0xffffff,.02]]) { const p=[],q=(t,s)=>at(t,s*wide,out+.03*(1-s*s)); for(let i=0;i<24;i++) for(let j=-3;j<3;j++) p.push(...q(i/24,j/3),...q(i/24,(j+1)/3),...q((i+1)/24,(j+1)/3),...q(i/24,j/3),...q((i+1)/24,(j+1)/3),...q((i+1)/24,j/3)); const b=new T.BufferGeometry(); b.setAttribute('position',new T.Float32BufferAttribute(p,3)); b.computeVertexNormals(); put(b,o,c) }
    for(let i=0;i<34;i++) { const t=.25+.75*r(),a=at(t),far=.05+.16*t,s=.004+.011*r(),b=new T.SphereGeometry(s,8,6); b.scale(1,1.7,1); b.translate(a[0]+(r()-.5)*far*2,a[1]+(r()-.3)*far,a[2]+(r()-.5)*far); put(b,.8,0xe6fbff) }
    for(let i=0;i<16;i++) { const a=at(.98),u=r()*6.28,d=.05+r()*.22,b=new T.SphereGeometry(.006+.012*r(),8,6); b.translate(a[0]+Math.cos(u)*d,a[1]+.03+r()*.2,a[2]+Math.sin(u)*d*.7); put(b,.8,0xf4ffff) }
  }
  return g
}

// A back and a head just clear of the water, with the ridge and the blowhole of a sperm whale.
function whale(o) {
  return thing((s,k)=>{ k.soft(()=>k.as('wash',()=>{ const N=54,M=22,p=(i,j)=>{ const u=i/N,a=j/M*Math.PI*2,w=u<.34?.62+.3*Math.sin(u/.34*1.5708):.92*Math.cos((u-.34)/.66*1.5)**.8,r=Math.max(.02,w*(u<.03?.72:1)),hump=.16*Math.exp(-(((u-.62)/.05)**2))+.07*Math.exp(-(((u-.72)/.035)**2))+.05*Math.exp(-(((u-.79)/.03)**2)); return [-2.6+u*6.2,Math.max(-.6,Math.sin(a)*r*.86+(Math.sin(a)>.8?hump:0))-.35*Math.max(0,u-.6),Math.cos(a)*r*.82] }
    for(let i=0;i<N;i++) for(let j=0;j<M;j++) { k.quad(p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j),blend(0x33424c,0x5d6d74,.5+.5*Math.sin(j/M*6.2832))) } }),75) },o)
}
// Two lobes of a tail, streaming, on a stalk that goes down.
function fluke(o) {
  return thing((s,k)=>{ k.soft(()=>k.as('wash',()=>{
    for(let i=0;i<10;i++) { const a=i/10,b=(i+1)/10,q=t=>[-.25*(1-t)**2,-.5+1.55*t,0]; k.pole(q(a),q(b),.34-.23*a,0x3b4851,.34-.23*b,14) }
    for(const side of [1,-1]) { const N=18,M=7,p=(i,j,o)=>{ const u=i/N,v=j/M-.5,w=(.44*(1-u)**.75+.05)*(1+.5*Math.sin(u*2.4)); return [.05+o*.05*(1-u)*(1-4*v*v)+.22*u*u,1.0+.5*Math.sin(u*1.9)+v*w,side*u*1.25] }
      for(let i=0;i<N;i++) for(let j=0;j<M;j++) for(const o of [1,-1]) { const l=[p(i,j,o),p(i+1,j,o),p(i+1,j+1,o),p(i,j+1,o)]; k.quad(...(o*side>0?l:l.reverse()),o>0?0x4d5b63:0x3b4851) } }
  }),80) },o)
}
const lift=(y,things)=>{ const g=new T.Group(); g.add(...things); g.position.y=y; return g }
function rowers(x,z,yaw) {
  const c=Math.cos(yaw),q=Math.sin(yaw),at=(f,o=0)=>({x:x-f*c+o*q,z:z+f*q+o*c})
  return [thing(s=>skiff(s,0,-.1,0,0),{x,z,y:.02,yaw}),folk([-.5,.45].map((f,i)=>({role:'fisher',coast:'west',...at(f),y:.06,yaw:yaw+(i?.1:.05),size:.95,pose:{drop:.2,lean:.35,feet:STAND,hands:[[.42,.82,.2],[.42,.82,-.2]]}})),23),
    thing((s,k)=>{ for(const f of [-.35,.6]) for(const e of [1,-1]) k.pole([f*-1,.55,e*.2],[f*-1-.35,.0,e*1.35],.022,0xc79a62,.022,6) },{x,z,yaw})]
}
// Slanting rain between two corners, near drops longer than far ones.
function rainfall([x0,z0],[x1,z1],n,seed,high=16) {
  const r=randomSource(seed),p=[]; for(let i=0;i<n;i++) { const x=x0+(x1-x0)*r(),z=z0+(z1-z0)*r(),y=r()*high,l=high*(.05+.07*r()); p.push(x,y,z,x-l*.3,y-l,z) }
  const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(p,3)); const m=new T.LineSegments(g,new T.LineBasicMaterial({color:0xe6f0ee,transparent:true,opacity:.42,depthWrite:false})); m.name='clear'; return m
}
// Flat floes with a snowy top and a blue broken edge.
const floes=list=>thing((s,k)=>list.forEach(([x,z,r,h],n)=>{ const m=11,p=(i,y,o=1)=>{ const a=i%m/m*6.2832,w=r*o*(.8+.2*Math.sin(a*3+n*2)+.1*Math.sin(a*5+n)); return [x+Math.cos(a)*w,y+.05*Math.sin(a*2+n)*h,z+Math.sin(a)*w*.72] }
  for(let i=0;i<m;i++) { k.quad(p(i,-.3,.96),p(i+1,-.3,.96),p(i+1,h*.55,1),p(i,h*.55,1),blend(0x7fbccb,0xc6e4ea,(i%3)/3)); k.quad(p(i,h*.55,1),p(i+1,h*.55,1),p(i+1,h*.8,.86),p(i,h*.8,.86),0xe2eff0); k.tri(p(i,h*.8,.86),p(i+1,h*.8,.86),[x,h*.95,z],0xfaf8f0) } }))
const bergs=list=>land((x,z)=>{ let h=-.5; for(const [a,b,r,t,k] of list) { const d=Math.hypot((x-a)/r,(z-b)/(r*.6)); h=Math.max(h,t*(1-d**1.6)*(.75+.5*rough(x*.32+k,z*.32,4))) } return h },[-26,28],[-70,-20],[190,120],(x,y,z,s,n)=>blend(blend(0xf8f6ee,0x9fcfdc,Math.min(1,s*1.5)),0x6fb2c4,y<.5?.6:n*.25))
// A ship on her side: a curved shell with missing planks, bare ribs above it and a broken mast.
function wreck(o) {
  return thing((s,k)=>{ const N=26,M=12,L=3.3,p=(i,j,r=1)=>{ const u=i/N*2-1,w=Math.max(.05,(1-Math.abs(u)**2.4))**.6,a=-.5+j/M*2.75; return [u*L,-.25+Math.sin(a)*1.55*w*r*.9+.1*u*u,-Math.cos(a)*1.4*w*r] }
    k.as('plank',()=>{ for(let i=1;i<N-1;i++) for(let j=0;j<M;j++) { if(j>5&&((i*7+j*11)%5<(j-5)*.8)) continue; const q=[p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j)],c=[0x7a6146,0x6b543c,0x8a7052][(i*3+j)%3]; k.quad(...q,c); k.quad(...q.reverse(),0x4a3828) } })
    k.soft(()=>k.as('wood',()=>{ for(let i=2;i<N-1;i+=2) for(let j=0;j<M+(i%4?1:2);j++) k.pole(p(i,j,.95),p(i,j+1,.95),.062,0x94795a,.056,7) }))
    k.as('wood',()=>{ k.pole([-.5,.6,-.2],[-1.25,3.3,.5],.12,0x9a7a52,.09,10); k.pole([-1.72,2.55,.05],[-.35,3.0,.62],.05,0x8a6a44,.04,8); k.pole([1.5,.1,1.6],[3.6,.12,2.1],.1,0x8f7250,.07,10) })
    k.soft(()=>k.as('lime',()=>{ const q=(i,j)=>{ const u=i/8,v=j/8; return [-1.68+u*1.25,2.55+u*.4-v*(.75+.3*Math.sin(u*5)),.07+u*.55+.12*Math.sin(v*4+u*3)] }; for(let i=0;i<8;i++) for(let j=0;j<8;j++) if((i*3+j*5)%7||j<5) { const l=[q(i,j+1),q(i+1,j+1),q(i+1,j),q(i,j)]; k.quad(...l,0xe2d4b0); k.quad(...l.reverse(),0xcdbd98) } }))
  },o)
}
// The column of a waterspout, wound like a rope and wider where it meets the cloud.
function funnel(x,z) {
  return thing((s,k)=>{ const N=46,M=26,H=24,p=(i,j)=>{ const t=i/N,a=j/M*6.2832+t*7,r=.42+.25*Math.exp(-t*14)+1.9*t**3.4+.05*Math.sin(a*3+t*22),bend=1.1*Math.sin(t*2.6)-.5*Math.sin(t*5); return [bend+Math.cos(a)*r,t*H,Math.sin(a)*r] }
    k.soft(()=>k.as('wash',()=>{ for(let i=0;i<N;i++) for(let j=0;j<M;j++) k.quad(p(i+1,j),p(i+1,j+1),p(i,j+1),p(i,j),blend(0xb4c2c4,0x5c6c74,.5+.5*Math.sin(j/M*6.2832*2+i*.35))) }),80) },{x,z})
}
