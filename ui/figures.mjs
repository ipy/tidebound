// People: one body of thirteen bones, dressed by coast, posed by where the feet and hands are. See docs/quay-life.md.
// A figure faces +x, its right hand is on the +z side, and its feet stand at y 0.
import * as T from 'three'
import {surface,randomSource} from './kit.mjs'
import {LAYER} from './skins.mjs'

const THIGH=.33,SHIN=.31,ANKLE=.045,ARM=.2,FORE=.215,HIP=[0,.68,.062],SHOULDER=[0,1.05,.142],WAIST=[0,.74,0],NECK=[0,1.09,0]
export const HEIGHT=1.3
// pelvis chest head, then right arm and forearm, left arm and forearm, right thigh, shin and foot, left thigh, shin and foot.
export const BONE={pelvis:0,chest:1,head:2,armR:3,foreR:4,armL:5,foreL:6,thighR:7,shinR:8,footR:9,thighL:10,shinL:11,footL:12}
const BONES=13
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],plus=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=v=>mul(v,1/(Math.hypot(...v)||1))

// What people wear, coast by coast. Colors: skin, hair, upper cloth, lower cloth, sash.
export const LINEN=0xeee2c8
const LOOKS={
  west:{skin:[0xe8b48c,0xd9a075,0xf0c29c],hair:[0x5a3a24,0x2f2119,0x8a5a30],top:[LINEN,0xd9c49a,0xb8c4c4],coat:[0x7a4634,0x4f5f3f,0x5a5148],rich:[0x5c7fae,0xcf6048,0xd9a84e,0x7f9f6a],hats:['cap','brim','bare'],fine:'beret',legs:'breeches'},
  levant:{skin:[0xc98f62,0xb87f55,0xdba57c],hair:[0x2a1d16],top:[LINEN,0xd8cfae,0xc9d2c0],coat:[0x8a5a34,0x3f6f6a,0x9c4a3a],rich:[0x5fa08c,0xd07a54,0x7890bc,0xdcb566],hats:['turban','fez'],fine:'turban',legs:'trousers',beard:.7},
  swahili:{skin:[0x7a4e34,0x65402b,0x8f6040],hair:[0x1d1512],top:[0xf4ecda,0xe6d6b4],coat:[0xc9762f,0x3f7f86,0xb03f34],rich:[0xf4ecda,0xd9c08a,0x8fb0b4],hats:['round','bare'],fine:'round',legs:'wrap'},
  hind:{skin:[0xa86f48,0x93603d,0xbd8459],hair:[0x1f1714],top:[0xf4ecda,0xe9c98a,0xd98f6a],coat:[0xc8503c,0xd9962f],rich:[0xd9a04a,0xc0607a,0x5a9a86,0xf4ecda],hats:['turban','turban','bare'],fine:'turban',legs:'wrap',beard:.4},
  malay:{skin:[0xb07a4e,0x9c6a42,0xc48e60],hair:[0x1a1411],top:[0xb07a4e,0x9c6a42],coat:[0x8f3f34,0x4a6f5f],rich:[0xb06a8a,0x5a989f,0xcf8856,0xdcba66],hats:['band','cone'],fine:'band',legs:'wrap',bare:.7},
  africa:{skin:[0x5a3826,0x6b442e,0x4c2f20],hair:[0x16100e],top:[0x5a3826,0x6b442e],coat:[0xc9762f,0x3f6f9c,0xb8892f],rich:[0xdc9a56,0xc45a50,0x5a8ab4,0xe2be62],hats:['bare','round'],fine:'round',legs:'wrap',bare:.75},
  ming:{skin:[0xe0b286,0xd2a176,0xeac49a],hair:[0x1a1512],top:[0x6f8fa8,0x8a7a5c,0xa8a890],coat:[0x3f5a78,0x5f6f5a],rich:[0x5c8ab4,0xcc6a50,0x7faa80,0xdcb868],hats:['cone','knot'],fine:'gauze',legs:'trousers',robe:true},
  japan:{skin:[0xe4b88e,0xd4a47a],hair:[0x1a1512],top:[0x3f5a7f,0x7a6a54,0x5a6a5a],coat:[0x2f3f5f,0x6a4a3a],rich:[0x7478a4,0xb46a5c,0x6c9a8a,0xb8a672],hats:['cone','knot','band'],fine:'knot',legs:'breeches',robe:true},
  joseon:{skin:[0xe4b88e,0xd4a47a],hair:[0x1a1512],top:[0xf2ecdc,0xe4dcc4],coat:[0xcfd6c8,0xe4dcc4],rich:[0xf2ecdc,0x9fb8c4,0xd9b0a4],hats:['band','knot'],fine:'gat',legs:'trousers',robe:true}
}
const COAST={ottoman:'levant',flat:'levant',tower:'levant',kasbah:'levant',coral:'swahili',haveli:'hind',bangla:'hind',steep:'malay',saddle:'malay',siam:'malay',thatch:'africa',clay:'africa',tiled:'ming',machiya:'japan',redtile:'japan',hanok:'joseon'}
// Cloth is dyed with plants and worn in the sun: every hue leans a little toward earth.
const worn=(c,far=.3)=>{ const at=n=>c>>n&255,l=.3*at(16)+.59*at(8)+.11*at(0); return [[16,1.06],[8,.97],[0,.84]].reduce((sum,[n,warm])=>sum|Math.min(255,Math.round((at(n)+(l*warm-at(n))*far)*.94))<<n,0) }
// What goes over a gown is dark and quiet, so that the gown keeps the color.
const OVER=[0x4d3b30,0x3d4848,0x63322d,0x3b4759,0x56503a]
export const coastOf=style=>COAST[style]??'west'

// One skin for many figures. Every ring or ball names the bones it hangs from.
// coarse is the share of the facets that is kept for people seen from afar, or 0 for all of them.
// fine is for paintings, which are drawn once: rings are eased into each other, cloth falls in folds and its valleys lie in cool shade.
function tailor({coarse=0,fine=false}={}) {
  const few=n=>coarse?Math.max(4,Math.round(n*coarse)):n
  const position=[],normal=[],color=[],skin=[],skinIndex=[],skinWeight=[],palette=new Map()
  const dye=c=>{ if(!palette.has(c)) { const {r,g,b}=new T.Color(c); palette.set(c,[r,g,b]) } return palette.get(c) }
  let first=0
  function corner({p,n,bones,shade},paint) {
    position.push(...p); normal.push(...n); const tone=dye(paint); color.push(...Array.isArray(shade)?tone.map((v,i)=>v*shade[i]):mul(tone,shade)); skin.push((p[0]+p[2])/1.4,p[1]/1.4,LAYER.wash,0)
    const list=bones.slice(0,4); for(let i=0;i<4;i++) { skinIndex.push(first+(list[i]?.[0]??0)); skinWeight.push(list[i]?.[1]??0) }
  }
  const face=(a,b,c,paint)=>{ corner(a,paint); corner(b,paint); corner(c,paint) }
  const near=(a,b)=>Math.hypot(...sub(a.p,b.p))<1e-6
  function skinned(rows,paint) {
    for(let r=1;r<rows.length;r++) for(let i=0;i<rows[r].length-1;i++) {
      const [a,b,c,d]=[rows[r-1][i],rows[r-1][i+1],rows[r][i+1],rows[r][i]]
      if(!near(a,b)) face(a,b,c,paint)
      if(!near(c,d)) face(a,c,d,paint)
    }
  }
  // Rings from the top down: {at:[x,y,z], rx, rz, bones, shade}. The way is smooth from ring to ring.
  // pleats folds the cloth, more toward the hem. arc leaves the front open, or covers only the front.
  function sleeve(rings,paint,n=7,{pleats=0,arc=[0,Math.PI*2],bare=false}={}) {
    if(fine) return drape(rings,paint,{pleats,arc,bare})
    n=few(n)
    const whole=arc[1]-arc[0]>6.28
    const rows=rings.map((ring,k)=>{
      const a=rings[Math.max(0,k-1)],b=rings[Math.min(rings.length-1,k+1)],fall=Math.max(1e-4,Math.abs(a.at[1]-b.at[1])),slope=((b.rx+b.rz)-(a.rx+a.rz))/2/fall
      return Array.from({length:n+1},(_,i)=>{ const t=arc[0]+(whole?i%n:i)/n*(arc[1]-arc[0]),c=Math.cos(t),s=Math.sin(t),fold=pleats?(i%2?-1:1)*Math.min(1,k/(rings.length-2)):0,w=1+fold*pleats
        return {p:[ring.at[0]+c*ring.rx*w,ring.at[1],ring.at[2]+s*ring.rz*w],n:unit([c/Math.max(ring.rx,.004),slope/Math.max((ring.rx+ring.rz)/2,.004),s/Math.max(ring.rz,.004)]),bones:ring.bones,shade:(ring.shade??1)*(1+fold*.2)} })
    })
    skinned(rows,paint)
  }
  // The same sleeve as a painter sees it. Folds hang from the waist and widen to the hem, and a sleeve or a shirt creases across.
  let turned=0
  function drape(rings,paint,{pleats,arc,bare}) {
    const rows=[],last=rings.length-1,whole=arc[1]-arc[0]>6.28,big=Math.max(...rings.map(r=>r.rx+r.rz)),n=Math.round(clamp(big*150,12,54)*(whole?1:.8)),seed=turned++*2.399
    const ease=(k,t,f)=>{ const [a,b,c,d]=[k-1,k,k+1,k+2].map(i=>f(rings[clamp(i,0,last)])),v=.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t),room=Math.abs(b-c)*.06; return clamp(v,Math.min(b,c)-room,Math.max(b,c)+room) }
    for(let k=0;k<=last;k++) for(let q=0,steps=k<last?big>.12?5:3:1;q<steps;q++) {
      const t=q/steps,a=rings[k],b=rings[Math.min(last,k+1)],how=new Map(); for(const [list,w] of [[a.bones,1-t],[b.bones,t]]) for(const [bone,v] of list) if(v*w>0) how.set(bone,(how.get(bone)??0)+v*w)
      const best=[...how].sort((x,y)=>y[1]-x[1]).slice(0,4),sum=best.reduce((v,x)=>v+x[1],0),down=(k+t)/last
      rows.push({at:[0,1,2].map(i=>ease(k,t,r=>r.at[i])),rx:ease(k,t,r=>r.rx),rz:ease(k,t,r=>r.rz),bones:best.map(([bone,v])=>[bone,v/sum]),shade:(a.shade??1)*(1-t)+(b.shade??1)*t,down})
    }
    // Depth of the folds at a place, from -1 in the valley to 1 on the crest.
    const fold=(a,row)=>{ if(bare) return 0; const y=row.at[1]*(pleats?1:26),u=pleats?Math.sin(a*7+seed+1.6*Math.sin(a*2+seed)+y*1.7)*.6+Math.sin(a*12-seed*2+1.2*Math.sin(a*3)-y*2.3)*.4:Math.sin(y*2.1+a*2+seed+Math.sin(a*3+seed))*.55+Math.sin(y*1.2-a*3+seed*3)*.45; return u<0?-(Math.abs(u)**.8):u*.8 }
    const grid=rows.map(row=>Array.from({length:n+1},(_,i)=>{ const a=arc[0]+(whole?i%n:i)/n*(arc[1]-arc[0]),d=fold(a,row),k=pleats?pleats*2.1*Math.min(1,row.down*1.25+.08):.06,w=1+d*k,hollow=clamp(-d)*(pleats?Math.min(1,row.down*1.6+.15):.72),lit=clamp(d)*(pleats?.13:.08)
      return {p:[row.at[0]+Math.cos(a)*row.rx*w,row.at[1],row.at[2]+Math.sin(a)*row.rz*w],a,row,shade:[.62,.58,.42].map(v=>row.shade*(1-hollow*v+lit)) } }))
    skinned(grid.map((line,j)=>line.map(({p,a,row,shade},i)=>{ const A=grid[Math.max(0,j-1)][i].p,B=grid[Math.min(grid.length-1,j+1)][i].p,C=line[whole?(i-1+n)%n:Math.max(0,i-1)].p,D=line[whole?(i+1)%n:Math.min(n,i+1)].p; let m=cross(sub(B,A),sub(D,C)); const out=[Math.cos(a)/Math.max(row.rx,.004),0,Math.sin(a)/Math.max(row.rz,.004)]; if(Math.hypot(...m)<1e-9) m=[0,1,0]; else if(dot(m,out)<0) m=mul(m,-1); return {p,n:unit(m),bones:row.bones,shade} })),paint)
  }
  function ball([x,y,z],[rx,ry,rz],bone,paint,{n=8,m=5,from=0,to=1,shade=1}={}) {
    if(fine) { n=Math.max(10,Math.round(n*2)); m=Math.max(6,m*2) }
    n=few(n); m=coarse?Math.max(2,m-1):m
    skinned(Array.from({length:m+1},(_,j)=>{ const u=(from+(to-from)*j/m)*Math.PI
      return Array.from({length:n+1},(_,i)=>{ const t=i%n/n*Math.PI*2,d=[Math.sin(u)*Math.cos(t),Math.cos(u),Math.sin(u)*Math.sin(t)]
        return {p:[x+d[0]*rx,y+d[1]*ry,z+d[2]*rz],n:unit([d[0]/rx,d[1]/ry,d[2]/rz]),bones:[[bone,1]],shade} }) }),paint)
  }
  return {sleeve,ball,fine,next:()=>{ first+=BONES },geometry() {
    const g=new T.BufferGeometry()
    for(const [name,list,size] of [['position',position,3],['normal',normal,3],['color',color,3],['skin',skin,4],['skinWeight',skinWeight,4]]) g.setAttribute(name,new T.Float32BufferAttribute(list,size))
    g.setAttribute('skinIndex',new T.Uint16BufferAttribute(skinIndex,4))
    return g
  }}
}

const OPEN=[.5,Math.PI*2-.5],FRONT=[-.95,.95]
const ring=(x,y,z,rx,rz,...bones)=>({at:[x,y,z],rx,rz,bones:bones.map(b=>Array.isArray(b)?b:[b,1])})
const shaded=(r,shade)=>({...r,shade})
const B=BONE
// Which bones long cloth follows at a height: the hips, then both thighs, and below the knee both shins, so that the hem stays over the feet.
const share=y=>{ const w=clamp((.62-y)/.2)/2,low=clamp((.42-y)/.2); return low>0?[[B.thighR,(1-low)/2],[B.thighL,(1-low)/2],[B.shinR,low/2],[B.shinL,low/2]]:[[B.pelvis,1-2*w],[B.thighR,w],[B.thighL,w]] }
// role: hand, merchant, woman, keeper, driver, fisher or soldier. livery: coat and sash of a company.
export function dress({sleeve,ball,next,fine:painted},{role,coast,livery},random,turn=0) {
  const look=LOOKS[coast],pick=list=>list[Math.floor(random()*list.length)],fine=role==='merchant',woman=role==='woman'
  const flesh=pick(look.skin),hair=pick(look.hair),long=fine||woman||look.robe&&role!=='hand'&&!livery,nude=!long&&!livery&&random()<(look.bare??0)
  const upper=livery?livery[0]:nude?flesh:fine||woman?worn(look.rich[turn%look.rich.length]):pick(look.top),lower=fine?upper:woman?worn(pick(look.rich),.45):look.legs==='wrap'?worn(pick(look.rich)):pick(look.coat),sash=livery?livery[1]:pick([0x9a4a38,0xc09a4c,0x55657a,0x6f4a2f]),over=pick(OVER)
  // Trunk. The shirt hangs over the belt and turns with the chest.
  sleeve([ring(0,1.115,0,.035,.04,B.chest),ring(0,1.095,0,.06,.085,B.chest),ring(0,1.055,0,.082,.14,B.chest),ring(.004,.97,0,.094,.145,B.chest),ring(.006,.86,0,.088,.125,B.chest),ring(.004,.76,0,.082,.115,[B.chest,.5],[B.pelvis,.5]),painted&&(long||look.legs==='wrap')?ring(.004,.7,0,.07,.1,B.pelvis):shaded(ring(.004,.59,0,.122,.158,[B.pelvis,.6],[B.thighR,.2],[B.thighL,.2]),.86)],upper,10)
  sleeve([ring(.003,.79,0,.092,.127,[B.chest,.5],[B.pelvis,.5]),ring(.003,.735,0,.093,.127,B.pelvis)],sash,10)
  if(!nude&&(role==='driver'||role==='hand'&&(coast==='west'||random()<.4))) sleeve([ring(0,1.066,0,.092,.135,B.chest),ring(.004,.97,0,.107,.159,B.chest),shaded(ring(.004,.79,0,.106,.144,B.chest),.9)],pick(look.coat),10,{arc:OPEN})
  if(role==='keeper'||woman&&coast==='west') sleeve([ring(.006,role==='keeper'?.95:.75,0,.1,.13,B.chest),ring(.012,.66,0,woman?.158:.128,.155,[B.chest,.3],[B.pelvis,.7]),ring(.012,.5,0,woman?painted?.196:.176:.15,.164,...share(.5)),shaded(ring(.012,.29,0,woman?painted?.218:.192:.17,.17,...share(.29)),.88)],LINEN,6,{arc:FRONT})
  // Neck, head, hair and hat.
  sleeve([ring(.008,1.15,0,.036,.036,B.head),ring(.002,1.085,0,.04,.042,B.chest)],flesh,7,{bare:true})
  ball([.014,1.205,0],[.071,.087,.064],B.head,flesh,{n:9,m:6})
  ball(painted?[.08,1.196,0]:[.086,1.198,0],painted?[.014,.022,.009]:[.016,.02,.013],B.head,flesh,{n:5,m:3})
  if(painted) { ball([-.018,1.226,0],[.07,.08,.071],B.head,hair,{n:9,m:5}); ball([-.034,1.18,0],[.048,.062,.056],B.head,hair,{n:8,m:5}) }
  else if(!(woman&&coast==='west')) ball([-.012,1.222,0],[.073,.081,.071],B.head,hair,{n:9,m:3,to:woman?.8:.6})
  if(woman&&coast!=='west'&&!painted) ball([-.07,1.17,0],[.04,.045,.045],B.head,hair,{n:7,m:4})
  if(!woman&&random()<(look.beard??.35)) ball([.045,1.145,0],[.042,.052,.046],B.head,hair,{n:7,m:4})
  const hat=livery&&coast==='west'?'helm':woman?(coast==='west'?'scarf':'bare'):fine?look.fine:role==='fisher'?(coast==='west'?'brim':pick(look.hats)):pick(look.hats),dyed=fine?worn(over,.1):pick([0x9a4a38,0x6f5a3f,0x55657a,0xbf9c54]),disc=(y,r,h,paint)=>sleeve([ring(0,y+h,0,.01,.01,B.head),ring(0,y+h*.7,0,r*.5,r*.5,B.head),ring(0,y,0,r,r,B.head),shaded(ring(0,y-.006,0,r*.9,r*.9,B.head),.55),shaded(ring(0,y+.01,0,.03,.03,B.head),.5)],paint,12)
  for(const e of [-1,1]) ball([painted?.0765:.078,1.213,e*(painted?.025:.027)],painted?[.004,.0055,.0075]:[.007,.01,.007],B.head,painted?0x3a2820:0x1d1512,{n:4,m:2})
  if(painted) {
    // Lips and a chin, and for women cloth or hair that falls and has a shape of its own.
    ball([.074,1.166,0],[.007,.005,.017],B.head,0xa4574a,{n:5,m:3}); ball([.042,1.142,0],[.034,.026,.03],B.head,flesh,{n:6,m:4}); for(const e of [-1,1]) ball([.0765,1.23,e*.026],[.004,.0035,.012],B.head,hair,{n:4,m:2})
    const veiled=woman&&(coast==='west'||coast==='levant'||coast==='swahili'||coast==='hind'&&turn%2===0),cloth=coast==='west'?pick([LINEN,0xe6d6b8,0xd9c7ae,0xc9b7a0]):worn(pick([0xc8703f,0xd9b25a,0x8f4a58,0x4f7f86,0xe9dcc0]))
    if(veiled) sleeve([ring(-.006,1.306,0,.008,.008,B.head),ring(-.008,1.297,0,.042,.04,B.head),ring(-.01,1.262,0,.079,.074,B.head),ring(-.016,1.2,0,.085,.082,B.head),ring(-.024,1.13,0,.078,.086,[B.head,.7],[B.chest,.3]),ring(-.028,1.06,0,.092,.132,[B.head,.15],[B.chest,.85]),ring(-.03,.97,0,.108,.168,B.chest),shaded(ring(-.034,coast==='west'?.9:.76,0,.112,.172,B.chest),.94)],cloth,12,{pleats:.045,arc:[.72,Math.PI*2-.72]})
    else if(woman) { ball([-.066,1.222,0],[.056,.058,.062],B.head,hair,{n:9,m:5}); ball([-.09,1.262,0],[.036,.034,.04],B.head,hair,{n:8,m:4}); sleeve([ring(-.02,1.092,0,.06,.1,B.chest),ring(-.01,1.05,0,.1,.158,B.chest),ring(-.012,.97,0,.118,.182,B.chest),shaded(ring(-.02,.88,0,.12,.178,B.chest),.92)],cloth,12,{pleats:.05,arc:[.5,Math.PI*2-.75]}) }
    // A short cape rounds a man's shoulders.
    if(fine&&look.fine!=='round') sleeve([ring(-.006,1.112,0,.052,.062,B.chest),ring(-.006,1.082,0,.086,.13,B.chest),ring(-.008,1.02,0,.112,.186,B.chest),ring(-.016,.92,0,.124,.2,B.chest),shaded(ring(-.024,.8,0,.128,.196,B.chest),.9)],worn(over,.15),12,{pleats:.05,arc:[.62,Math.PI*2-.62]})
  }
  if(hat==='cap'||hat==='scarf'&&!painted) { ball([-.01,1.245,0],[.08,.07,.076],B.head,hat==='scarf'?LINEN:dyed,{n:9,m:4,to:hat==='scarf'?.6:.56}); if(hat==='scarf') sleeve([ring(-.03,1.25,0,.058,.074,B.head),ring(-.045,1.18,0,.05,.072,B.head),shaded(ring(-.06,1.08,0,.05,.08,[B.head,.4],[B.chest,.6]),.9)],LINEN,9) }
  if(hat==='brim'||hat==='gat') { const c=hat==='gat'?0x241f1f:0xd9b868; disc(1.262,.155,.02,c); sleeve([ring(0,1.36,0,.01,.01,B.head),ring(0,1.355,0,.05,.05,B.head),ring(0,1.265,0,.072,.07,B.head)],c,10) }
  if(hat==='helm') { ball([0,1.265,0],[.083,.092,.078],B.head,0xb9bfc4,{n:10,m:4,to:.56}); disc(1.25,.125,.018,0xa3abb2) }
  if(hat==='cone') disc(1.245,.17,.115,0xd4b270)
  if(hat==='beret') { ball([-.012,1.285,.01],[.105,.032,.1],B.head,dyed,{n:11,m:5}); sleeve([ring(0,1.285,0,.074,.069,B.head),ring(0,1.255,0,.076,.071,B.head)],dyed,10) }
  if(hat==='turban') { ball([0,1.272,0],[.093,.052,.089],B.head,fine?LINEN:pick([LINEN,dyed]),{n:11,m:5}); ball([0,1.305,0],[.05,.034,.05],B.head,dyed,{n:8,m:4}) }
  if(hat==='fez'||hat==='round') sleeve([ring(0,1.335,0,.01,.01,B.head),ring(0,1.33,0,.056,.055,B.head),ring(0,1.25,0,.075,.07,B.head)],hat==='fez'?0xb5402f:pick([0xf4ecda,dyed]),10)
  if(hat==='gauze') { sleeve([ring(-.01,1.345,0,.01,.01,B.head),ring(-.01,1.34,0,.055,.05,B.head),ring(0,1.25,0,.076,.07,B.head)],0x241f1f,10); ball([-.05,1.285,0],[.012,.012,.15],B.head,0x241f1f,{n:6,m:4}) }
  if(hat==='knot') ball([-.02,1.315,0],[.028,.034,.028],B.head,hair,{n:7,m:4})
  if(hat==='band') sleeve([ring(0,1.27,0,.074,.069,B.head),ring(0,1.232,0,.079,.074,B.head)],dyed,10)
  for(const [side,arm,fore,thigh,shin,foot] of [[1,B.armR,B.foreR,B.thighR,B.shinR,B.footR],[-1,B.armL,B.foreL,B.thighL,B.shinL,B.footL]]) {
    const z=SHOULDER[2]*side,wide=long?painted?1.18:1.35:1,rolled=role==='hand'||role==='fisher'
    sleeve([ring(0,1.095,z*.86,.012,.02,[B.chest,.6],[arm,.4]),ring(0,1.075,z*.96,.047,.045,[B.chest,.5],[arm,.5]),ring(0,1.0,z,painted?.041:.045,painted?.037:.043,arm),ring(0,.9,z,.04*wide,.038*wide,arm),ring(0,.85,z,.038*wide,.037*wide,[arm,.5],[fore,.5]),rolled?shaded(ring(0,.825,z,.039,.038,fore),.8):shaded(ring(0,.68,z,.036*wide*1.1,.034*wide*1.1,fore),.92)],upper,7)
    sleeve([ring(0,rolled?.84:.7,z,.03,.029,fore),ring(0,.76,z,.03,.028,fore),ring(0,.65,z,.021,.02,fore)].slice(rolled?0:2-1),flesh,6,{bare:true})
    if(painted) { ball([.002,.634,z],[.021,.026,.014],fore,flesh,{n:6,m:3}); for(let i=0;i<4;i++) sleeve([ring(-.014+i*.0105,.625,z,.0062,.0065,fore),ring(-.013+i*.0105,.602,z*1.002,.0058,.006,fore),ring(-.01+i*.009,.583+Math.abs(i-1.6)*.005,z*.995,.003,.003,fore)],flesh,5,{bare:true}); sleeve([ring(.02,.645,z,.008,.008,fore),ring(.032,.618,z*.99,.005,.005,fore)],flesh,5,{bare:true}) }
    else ball([.004,.622,z],[.026,.036,.02],fore,flesh,{n:6,m:3})
    const hz=HIP[2]*side,knee=HIP[1]-THIGH,trouser=!long&&look.legs!=='wrap',bare=coast==='africa'||coast==='malay'||coast==='hind'
    if(trouser) {
      const full=look.legs==='trousers'?1.25:1.1,low=look.legs==='trousers'?.12:.31
      sleeve([ring(0,.7,hz*.8,.075,.062,B.pelvis),ring(0,.6,hz,.068*full,.058*full,[thigh,.75],[B.pelvis,.25]),ring(0,.46,hz,.06*full,.055*full,thigh),ring(0,knee,hz,.056*full,.052*full,[thigh,.5],[shin,.5]),shaded(ring(0,low,hz,.05*full,.047*full,shin),.85),shaded(ring(0,low-.004,hz,.03,.03,shin),.6)],lower,8)
    } else if(!long) sleeve([ring(0,.62,hz,.06,.056,[thigh,.75],[B.pelvis,.25]),ring(0,.45,hz,.054,.05,thigh),ring(0,knee,hz,.043,.041,[thigh,.5],[shin,.5]),ring(0,.3,hz,.043,.04,shin)],flesh,7,{bare:true})
    const hose=trouser&&look.legs==='breeches'?LINEN:flesh
    sleeve([ring(0,.36,hz,.038,.036,[thigh,.35],[shin,.65]),ring(-.008,.27,hz,.042,.038,shin),ring(-.002,.13,hz,.027,.026,shin),ring(0,.045,hz,.026,.026,[shin,.5],[foot,.5])],hose,7,{bare:true})
    ball([.034,.026,hz],[.078,.03,.035],foot,bare&&!fine?flesh:0x4a3124,{n:7,m:3})
  }
  // A wrap ends at the knee, a gown at the ankle.
  if(long||look.legs==='wrap') {
    const hem=long?.08:.33,flare=woman?1.35:1
    const level=(y,rx,rz,shade=1)=>({y,rx:rx*flare,rz:rz*flare,shade})
    const rows=[level(.76,.09/flare,.122/flare),level(.66,.11,.14),level(.5,.122,.15),level((.5+hem)/2,.132,.16,.95),level(hem+.05,.142,.17,.9)]
    const cloth=(rows,paint,n,more)=>sleeve(rows.map(r=>({at:[painted&&woman?-.02*clamp((.76-r.y)/.68)**2:0,r.y,0],rx:r.rx,rz:r.rz,shade:r.shade,bones:share(r.y)})),paint,n,more)
    const trim=pick([0xc9a04c,LINEN,0x6f4a2f])
    cloth(rows,lower,18,{pleats:.06}); cloth([rows[4],level(hem,.146,.174,.85),level(hem+.012,.11,.135,.45)],trim,14,{pleats:.05})
    // A merchant wears a coat over it, open in front.
    if(fine&&look.fine!=='round') { sleeve([ring(0,1.075,0,.075,.12,B.chest),ring(0,1.05,0,.092,.15,B.chest),ring(.004,.95,0,.106,.156,B.chest),ring(.004,.76,0,.108,.145,[B.chest,.5],[B.pelvis,.5])],over,10,{arc:OPEN}); const loose=painted?1.13:1; cloth([level(.76,.108,.145),level(.6,.124*loose,.156*loose),level(.4,.142*loose,.176*loose),level(.17,.156*loose,.19*loose,.88)],over,12,{pleats:.05,arc:OPEN}) }
  }
  next()
}
// Two links from a to b, bent toward pole. Returns the joint and the end that can be reached.
export function reach(a,b,upper,lower,pole) {
  let d=sub(b,a),l=Math.hypot(...d); const most=(upper+lower)*.999,least=Math.abs(upper-lower)*1.02+.01
  const u=l>1e-6?mul(d,1/l):[0,-1,0]; l=clamp(l,least,most)
  const along=(upper*upper-lower*lower+l*l)/(2*l),out=Math.sqrt(Math.max(0,upper*upper-along*along)),side=unit(plus(pole,u,-dot(pole,u)))
  return {joint:plus(plus(a,u,along),side,out),end:plus(a,u,l)}
}
const turnY=(v,a)=>{ const c=Math.cos(a),s=Math.sin(a); return [v[0]*c+v[2]*s,v[1],-v[0]*s+v[2]*c] }
const pitch=(v,a)=>{ const c=Math.cos(a),s=Math.sin(a); return [v[0]*c+v[1]*s,-v[0]*s+v[1]*c,v[2]] }
const roll=(v,a)=>{ const c=Math.cos(a),s=Math.sin(a); return [v[0],v[1]*c+v[2]*s,-v[1]*s+v[2]*c] }
// Heads are drawn a little large, as painters do in small figures, so that a face can be read.
const HEAD=1.17
// Where every joint is, in the figure's own space. pose: drop (hips lowered), sway, lean, side, twist, nod, look,
// feet and hands as [right, left]: a foot is {f,up,tip}, a hand a point, or {swing,bend} for an arm that hangs.
export function joints({drop=0,sway=0,shift=0,lean=0,side=0,twist=0,hips=0,nod=0,look=0,head=HEAD,feet,hands}) {
  const seat=[shift,-drop,sway],spin=v=>turnY(roll(pitch(v,lean),side),twist),waist=plus(WAIST,seat),upper=p=>plus(waist,spin(sub(p,WAIST)))
  const neck=upper(NECK),out={waist,neck,spin,crown:v=>plus(neck,spin(turnY(pitch(mul(sub(v,NECK),head),nod),look))),turn:v=>spin(turnY(pitch(mul(v,head),nod),look)),limbs:[]}
  for(const [i,s] of [1,-1].entries()) {
    const {f=0,up=0,tip=0,out:apart=0}=feet[i],hip=plus(turnY([HIP[0],HIP[1],HIP[2]*s],hips),seat),ankle=[f,ANKLE+up,(HIP[2]+apart)*s],leg=reach(hip,ankle,THIGH,SHIN,[1,0,.12*s])
    const shoulder=upper([SHOULDER[0],SHOULDER[1],SHOULDER[2]*s]),h=hands[i]
    let arm
    if(Array.isArray(h)) arm=reach(shoulder,h,ARM,FORE,[-.8,-.6,.38*s])
    else { const fall=(a)=>spin([Math.sin(a),-Math.cos(a),.08*s]),joint=plus(shoulder,unit(fall(h.swing)),ARM); arm={joint,end:plus(joint,unit(fall(h.swing+h.bend)),FORE)} }
    out.limbs.push({hip,knee:leg.joint,ankle:leg.end,tip,shoulder,elbow:arm.joint,hand:arm.end})
  }
  return out
}
const basis=new T.Matrix4(),home=new T.Matrix4(),X=new T.Vector3(),Y=new T.Vector3(),Z=new T.Vector3()
// A bone that hung straight down from rest now runs from a toward b. front keeps it from rolling.
function hang(matrix,rest,a,b,front) {
  const y=unit(sub(a,b)),x=unit(plus(front,y,-dot(front,y))),z=cross(x,y)
  return frame(matrix,rest,a,x,y,z)
}
function frame(matrix,rest,at,x,y,z) { return matrix.makeBasis(X.set(...x),Y.set(...y),Z.set(...z)).setPosition(...at).multiply(home.makeTranslation(-rest[0],-rest[1],-rest[2])) }

const place=new T.Matrix4()
function set(bones,i,{x,y,z,yaw=0,size=1},pose) {
  const j=joints(pose),bone=n=>bones[i*BONES+n].matrixWorld,ahead=[1,0,0]
  place.makeRotationY(yaw).scale(X.setScalar(size)).setPosition(x,y,z)
  const flat=turnY(ahead,pose.hips??0)
  frame(bone(B.pelvis),WAIST,j.waist,flat,[0,1,0],cross(flat,[0,1,0]))
  frame(bone(B.chest),WAIST,j.waist,j.spin(ahead),j.spin([0,1,0]),j.spin([0,0,1]))
  frame(bone(B.head),NECK,j.neck,j.turn(ahead),j.turn([0,1,0]),j.turn([0,0,1]))
  for(const [n,s] of [1,-1].entries()) {
    const l=j.limbs[n],[arm,fore,thigh,shin,foot]=n?[B.armL,B.foreL,B.thighL,B.shinL,B.footL]:[B.armR,B.foreR,B.thighR,B.shinR,B.footR],front=j.spin(ahead)
    hang(bone(arm),[SHOULDER[0],SHOULDER[1],SHOULDER[2]*s],l.shoulder,l.elbow,front); hang(bone(fore),[0,SHOULDER[1]-ARM,SHOULDER[2]*s],l.elbow,l.hand,front)
    hang(bone(thigh),[0,HIP[1],HIP[2]*s],l.hip,l.knee,flat); hang(bone(shin),[0,HIP[1]-THIGH,HIP[2]*s],l.knee,l.ankle,flat)
    const c=Math.cos(l.tip),d=Math.sin(l.tip),out=.12*s; frame(bone(foot),[0,ANKLE,HIP[2]*s],l.ankle,unit([c,d,out]),unit([-d,c,0]),cross(unit([c,d,out]),unit([-d,c,0])))
  }
  for(let n=0;n<BONES;n++) bone(n).premultiply(place)
  return j
}
// All the figures of one place as a single skinned mesh. set(i,at,pose) places one of them.
export function crowd(people,seed=5,cut) {
  const make=tailor(cut),random=randomSource(seed)
  // Neighbors never wear the same color.
  const start=Math.floor(random()*4); people.forEach((p,i)=>dress(make,p,random,start+i))
  const bones=Array.from({length:people.length*BONES},()=>{ const b=new T.Bone(); b.matrixAutoUpdate=b.matrixWorldAutoUpdate=false; return b })
  const mesh=new T.SkinnedMesh(make.geometry(),surface())
  mesh.bind(new T.Skeleton(bones,bones.map(()=>new T.Matrix4())),new T.Matrix4())
  mesh.frustumCulled=false; mesh.receiveShadow=true; mesh.name='people'
  mesh.userData.set=(i,at,pose)=>set(bones,i,at,cut?.fine?{...pose,head:1.04}:pose)
  return mesh
}
// One man cast in a pose, for many copies.
export function cast(person,pose,seed=5) {
  const make=tailor({coarse:.62}); dress(make,person,randomSource(seed))
  const geometry=make.geometry(),still=new T.SkinnedMesh(geometry),bones=Array.from({length:BONES},()=>new T.Bone()); still.bind(new T.Skeleton(bones,bones.map(()=>new T.Matrix4())),new T.Matrix4())
  const body=set(bones,0,{x:0,y:0,z:0},pose),p=geometry.attributes.position,n=geometry.attributes.normal,{skinIndex:who,skinWeight:how}=geometry.attributes,v=new T.Vector3(),at=new T.Vector3(),up=new T.Vector3()
  for(let i=0;i<p.count;i++) {
    at.set(0,0,0); up.set(0,0,0)
    for(let k=0;k<4;k++) { const w=how.getComponent(i,k); if(!w) continue; const m=bones[who.getComponent(i,k)].matrixWorld; at.addScaledVector(v.fromBufferAttribute(p,i).applyMatrix4(m),w); up.addScaledVector(v.fromBufferAttribute(n,i).transformDirection(m),w) }
    p.setXYZ(i,...at); n.setXYZ(i,...up.normalize())
  }
  geometry.deleteAttribute('skinIndex'); geometry.deleteAttribute('skinWeight')
  return {geometry,body}
}
export const world=({x,y,z,yaw=0},v)=>{ const [a,b,c]=turnY(v,yaw); return [x+a,y+b,z+c] }

const smoother=t=>t*t*(3-2*t),slow=(t,every,share,at=0)=>{ const u=((t+at)%every)/every/share; return u<1?Math.sin(Math.PI*u)**2:0 }
const STAND=[{f:.02,out:.012},{f:-.035,out:.02}]
// A steady walk. u counts whole rounds of two paces, each pace long. A foot stays on its stone for half of the round and is carried forward in the other half.
const ease=u=>u*u*(3-2*u)
const footing=(u,pace)=>{ u=(u%1+1)%1; if(u<.5) return {f:pace*(.5-u*2),up:0,tip:u<.08?.22:0}; const w=u*2-1; return {f:pace*(ease(w)-.5),up:.085*Math.sin(Math.PI*w),tip:.45*w-.25} }
export function gait(u,pace=.42) {
  const feet=[footing(u,pace),footing(u+.5,pace)],wide=Math.abs(feet[0].f-feet[1].f)/2,swing=(feet[1].f-feet[0].f)/pace
  return {drop:.014+.62*(.64-Math.sqrt(.41-wide*wide)),twist:.05*swing,hips:-.08*swing,feet,swing}
}
// Small movements of people who stay where they are.
export const IDLE={
  talk(t) { const say=slow(t,7,.62),beat=Math.sin(t*3.1)*say; return {drop:.012,sway:.018*Math.sin(t*.5),lean:.03+.02*say,twist:.06*Math.sin(t*.4),nod:.05+.05*beat,feet:STAND,hands:[[.22+.05*beat,.86+.12*say+.03*beat,.2],{swing:.05,bend:.35}]} },
  listen(t) { return {drop:.014,sway:-.02*Math.sin(t*.37),lean:.01,twist:-.05*Math.sin(t*.3),nod:.04+.1*slow(t,6.5,.2),look:.12*Math.sin(t*.23),feet:STAND.toReversed(),hands:[[.16,.8,.04],[.17,.78,-.03]]} },
  sell(t) { const give=slow(t,5.5,.55); return {drop:.01,lean:.1+.16*give,nod:.08,look:.25*Math.sin(t*.45),feet:STAND,hands:[[.24+.12*give,.84+.03*give,.13-.06*give],[.22,.82,-.16]]} },
  browse(t) { const point=slow(t,8,.4,2); return {drop:.012,sway:.015*Math.sin(t*.42),lean:.07+.06*point,nod:.16,look:.2*Math.sin(t*.31),feet:STAND,hands:[{swing:.03,bend:.5},[.16+.18*point,.8+.04*point,-.13+.05*point]]} },
  lead(t) { return {drop:.012,lean:.01,look:.3*Math.sin(t*.27),nod:.03,sway:.014*Math.sin(t*.44),feet:STAND,hands:[[.13,.92,.24],{swing:-.02,bend:.3}]} },
  toil(t) { const u=(t*.55)%1,blow=u<.6?smoother(u/.6):1-smoother((u-.6)/.4); return {drop:.04,lean:.12+.22*(1-blow),twist:.14*blow,nod:.12,feet:[{f:.12,out:.03},{f:-.1,out:.03}],hands:[[.24+.06*(1-blow),.74+.42*blow,.1],[.24,.72+.3*blow,.02]]} },
  mend(t) { const pull=Math.sin(t*1.3); return {drop:.4,shift:-.06,lean:.22,nod:.3,feet:[{f:.27,out:.03},{f:.3,out:.02}],hands:[[.25+.03*pull,.62+.06*pull,.08],[.26,.6-.02*pull,-.07]]} }
}
