// Drawn portraits and discovery plates. Everything here is original line and wash in SVG, with no image files.
const P={
  ines:{skin:'#d9a57c',hair:'#3a2418',cloth:'#2f5d50',trim:'#d9b86a',style:'braid',item:'compass'},
  rahel:{skin:'#c98f68',hair:'#2a1a14',cloth:'#6b2f45',trim:'#e6d3a8',style:'scarf',veil:'#d8c08a',age:1},
  haas:{skin:'#e2b18e',hair:'#b9793c',cloth:'#4a4238',trim:'#8a6a3c',style:'short',beard:'full',hat:'cap',cap:'#5a2b22',scar:1},
  nasrin:{skin:'#b97f55',hair:'#1f1512',cloth:'#31508a',trim:'#e0b04c',style:'scarf',veil:'#7d3c5e',jewel:1},
  wei:{skin:'#deb184',hair:'#17120f',cloth:'#5b6b74',trim:'#e8dcc0',style:'topknot',cross:1},
  bellaver:{skin:'#e0b394',hair:'#7a4a2a',cloth:'#7c1f2b',trim:'#e6c070',style:'net',jewel:1},
  marojevic:{skin:'#d8a883',hair:'#6d675f',cloth:'#1f2f3d',trim:'#b89a5c',style:'short',beard:'point',hat:'flat',cap:'#1b2229',age:1},
  esposito:{skin:'#cf9368',hair:'#2a1a12',cloth:'#a3622a',trim:'#f0dcae',style:'curl',beard:'short'},
  almeida:{skin:'#dba988',hair:'#241712',cloth:'#1f5a45',trim:'#f0e4c8',style:'net',ruff:1},
  karim:{skin:'#b57a50',hair:'#1a1310',cloth:'#4f3a6b',trim:'#d9b45c',beard:'full',hat:'turban',cap:'#efe6d0'},
  lin:{skin:'#e3ba92',hair:'#14100e',cloth:'#a53a2a',trim:'#e6c983',style:'bun',cross:1,jewel:1},
  ante:{skin:'#cc9468',hair:'#c9c0b0',cloth:'#33505a',trim:'#c9a86a',style:'short',beard:'full',hat:'cap',cap:'#7a2a20',age:1},
  zorzi:{skin:'#deb090',hair:'#8c8378',cloth:'#2c3a55',trim:'#e6d6ac',style:'net',age:1,item:'compass'},
  levant:{skin:'#a96f48',hair:'#1c1310',cloth:'#4f6a58',trim:'#d8c08a',style:'scarf',veil:'#c06a3a'},
  atlantic:{skin:'#e3b795',hair:'#4a2f1c',cloth:'#29251f',trim:'#efe6d2',style:'short',ruff:1},
  africa:{skin:'#6b4028',hair:'#120c0a',cloth:'#b5822d',trim:'#5a1f28',style:'crown',jewel:1},
  indies:{skin:'#c78c62',hair:'#3a2c24',cloth:'#4b4038',trim:'#d8c8a4',style:'scarf',veil:'#3a3430',age:1},
  india:{skin:'#94603c',hair:'#d8d0c2',cloth:'#ece2ca',trim:'#b5622d',beard:'full',hat:'turban',cap:'#c96a3a',age:1},
  cathay:{skin:'#dfb58a',hair:'#8f8a82',cloth:'#2b4a63',trim:'#d9c48c',beard:'long',hat:'scholar',cap:'#1d1b1c',cross:1,age:1}
}
const line='stroke="#2b1a10" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"'
const HAIR={
  braid:h=>[`<path d="M29 58Q22 20 50 18 78 20 71 58L68 44Q52 40 42 30 36 42 32 46z" fill="${h}" ${line}/><path d="M70 50q8 14 3 30-3 8-9 12 2-12 0-20 4-10 6-22z" fill="${h}" ${line}/><path d="M66 78l7-3M67 70l7-3M66 85l6-2" ${line} fill="none"/>`,''],
  short:h=>[`<path d="M30 52Q24 20 50 18 76 20 70 52L67 40Q50 34 36 36L33 44z" fill="${h}" ${line}/>`,''],
  curl:h=>[`<path d="M30 54q-7-6-2-13-5-9 4-13 0-10 10-9 6-7 14-2 10-3 12 7 9 3 5 12 6 7-1 13l-3-8q-6-10-18-9-10 0-16 7z" fill="${h}" ${line}/>`,''],
  topknot:h=>[`<path d="M30 50Q26 21 50 19 74 21 70 50L66 36Q50 28 34 36z" fill="${h}" ${line}/><ellipse cx="50" cy="13" rx="8" ry="6.5" fill="${h}" ${line}/><path d="M43 19h14" stroke="#c9a24c" stroke-width="2.4"/>`,''],
  bun:h=>[`<path d="M29 58Q24 20 50 18 76 20 71 58L67 38Q58 34 50 24 42 34 33 38z" fill="${h}" ${line}/><path d="M34 16q2-10 16-10t16 10q-6 8-16 8t-16-8z" fill="${h}" ${line}/><path d="M28 13l44-3" stroke="#c9a24c" stroke-width="2"/><circle cx="73" cy="10" r="2.6" fill="#c23b2a"/>`,''],
  net:h=>[`<path d="M28 60Q20 18 50 16 80 18 72 60 69 66 66 60L67 40Q56 36 50 27 44 36 33 40L34 60Q31 66 28 60z" fill="${h}" ${line}/><path d="M28 34Q50 12 72 34" stroke="#d9b86a" stroke-width="2.6" fill="none"/><path d="M50 19v6" stroke="#d9b86a" stroke-width="2"/><circle cx="50" cy="27" r="2" fill="#f4ecd8"/>`,''],
  scarf:(h,v)=>[`<path d="M24 96Q18 16 50 13 82 16 76 96L68 74Q72 44 60 32 50 26 40 32 28 44 32 74z" fill="${v}" ${line}/><path d="M37 37q6-8 13-8t13 8" stroke="${h}" stroke-width="4" fill="none"/><path d="M27 70q3-34 14-46M73 70q-3-34-14-46M30 88q2-6 1-14" fill="none" stroke="#2b1a10" stroke-opacity=".45"/>`,''],
  crown:h=>[`<path d="M30 48Q24 20 50 17 76 20 70 48L66 38Q50 32 34 38z" fill="${h}" ${line}/><path d="M30 34Q30 4 50 3 70 4 70 34 50 24 30 34z" fill="#a8622a" ${line}/><path d="M32 27q18-8 36 0M34 18q16-7 32 0M38 10q12-5 24 0" stroke="#efd28c" stroke-width="2" fill="none"/>`,'']
}
const HATS={
  cap:c=>`<path d="M27 37Q28 12 52 12 74 12 74 36 50 26 27 37z" fill="${c}" ${line}/><path d="M26 38q24-12 49-1" stroke="${c}" stroke-width="5" fill="none"/>`,
  flat:c=>`<path d="M22 33q4-17 30-17t28 15q-30-9-58 2z" fill="${c}" ${line}/><path d="M28 35q22-9 45-2" stroke="${c}" stroke-width="5" fill="none"/>`,
  turban:c=>`<path d="M26 38Q18 10 50 8 82 10 74 38 50 26 26 38z" fill="${c}" ${line}/><path d="M26 33q22-22 46-20M28 22q22-12 46 8M36 12q20 2 38 22" fill="none" stroke="#2b1a10" stroke-opacity=".5"/>`,
  scholar:c=>`<path d="M30 36V14q20-8 40 0v22q-20-9-40 0z" fill="${c}" ${line}/><path d="M30 28q20-8 40 0" stroke="#d9c48c" stroke-width="1.6" fill="none"/><path d="M29 31q-14 2-20-3 12-5 20-1zM71 31q14 2 20-3-12-5-20-1z" fill="${c}" ${line}/>`
}
const BEARD={
  full:h=>`<path d="M33 60Q34 90 50 91 66 90 67 60 62 68 57 67 50 63 43 67 38 68 33 60z" fill="${h}" ${line}/>`,
  short:h=>`<path d="M34 63Q37 82 50 83 63 82 66 63 61 70 56 68 50 65 44 68 39 70 34 63z" fill="${h}" fill-opacity=".85" ${line}/>`,
  point:h=>`<path d="M42 67q8-5 16 0-1 14-8 21-7-7-8-21z" fill="${h}" ${line}/>`,
  long:h=>`<path d="M41 66q9-4 18 0l-3 34q-6 8-12 0z" fill="${h}" ${line}/><path d="M47 74l1 26M53 74l-1 26" stroke="#2b1a10" stroke-opacity=".4"/>`
}
export function portrait(id) {
  const f=P[id]
  if(!f) return ''
  const [back]=f.style?HAIR[f.style](f.hair,f.veil):['']
  const behind=f.style==='scarf'
  return `<svg class="face" viewBox="0 0 100 120" aria-hidden="true"><rect width="100" height="120" fill="#c9a873"/><path d="M0 0h100v120H0z" fill="#5a3a1c" fill-opacity=".16"/><path d="M0 18l18-18M0 40L40 0M0 62L62 0M100 60L52 108M100 82L70 112M100 38L88 50" stroke="#5a3a1c" stroke-opacity=".22" stroke-width=".8" fill="none"/>
    <path d="M6 122Q8 98 36 92L50 100 64 92Q92 98 94 122z" fill="${f.cloth}" ${line}/>${f.cross?`<path d="M36 92L56 122M64 92L40 122" stroke="${f.trim}" stroke-width="5" fill="none"/>`:`<path d="M36 92L50 112 64 92" stroke="${f.trim}" stroke-width="4" fill="none" stroke-linejoin="round"/>`}
    <path d="M12 118q4-14 14-18M88 118q-4-14-14-18" stroke="#1a0f08" stroke-opacity=".35" stroke-width="2" fill="none"/>
    <path d="M41 74v18q9 9 18 0V74z" fill="${f.skin}" ${line}/><path d="M41 82q9 8 18 0v6q-9 6-18 0z" fill="#3a1d10" fill-opacity=".28"/>
    ${behind?back:''}
    <path d="M32 46Q31 26 50 26 69 26 68 46 68 66 59 75 50 83 41 75 32 66 32 46z" fill="${f.skin}" ${line}/>
    <path d="M58 30Q69 36 67 52 65 68 56 76 62 62 60 48z" fill="#3a1d10" fill-opacity=".2"/><path d="M34 62q3 9 8 13" stroke="#3a1d10" stroke-opacity=".3" fill="none"/>
    ${behind?'':`<path d="M31 50q-4-3-3 3t5 7M69 50q4-3 3 3t-5 7" fill="${f.skin}" ${line}/>`}
    <path d="M37 45q5-4 10-1M53 44q5-3 10 1" stroke="${f.age?'#8a8278':f.hair}" stroke-width="2.1" fill="none" stroke-linecap="round"/>
    <path d="M38 51q4.500-3.600 9 0-4.500 3-9 0zM53 51q4.500-3.600 9 0-4.500 3-9 0z" fill="#f3e8d2" stroke="#2b1a10" stroke-width=".9"/><circle cx="43" cy="50.700" r="1.900" fill="#2a170d"/><circle cx="58" cy="50.700" r="1.900" fill="#2a170d"/>
    <path d="M50 49q-1 8-3 11 2 2.500 6 1" stroke="#5a2f1a" stroke-width="1.200" fill="none" stroke-linecap="round"/><path d="M44 69q6 2.500 12-.5" stroke="#6e2a1c" stroke-width="1.700" fill="none" stroke-linecap="round"/>
    ${f.age?'<path d="M36 55q3 2 6 1.500M58 56.500q4 .5 6-1.500M42 64q-2 3-2 6M59 64q2 3 2 6M42 38q8-2 16 0" stroke="#5a2f1a" stroke-opacity=".55" stroke-width=".9" fill="none"/>':''}${f.scar?'<path d="M61 56l4 9" stroke="#8c3b2a" stroke-width="1.400"/>':''}
    ${f.beard?BEARD[f.beard](f.hair):''}${f.beard?'<path d="M45 70q5 2 10-.5" stroke="#4a1a12" stroke-width="1.500" fill="none"/>':''}${behind?'':back}${f.hat?HATS[f.hat](f.cap):''}
    ${f.ruff?'<path d="M33 88q4-5 8 0 4-5 9 1 5-6 9-1 4-5 8 0-2 9-17 10-15-1-17-10z" fill="#f2ead6" stroke="#2b1a10" stroke-width="1"/>':''}${f.jewel?'<circle cx="31" cy="64" r="2.200" fill="#e6c25a" stroke="#2b1a10" stroke-width=".7"/><circle cx="69" cy="64" r="2.200" fill="#e6c25a" stroke="#2b1a10" stroke-width=".7"/><path d="M41 94q9 9 18 0" stroke="#e6c25a" stroke-width="1.800" fill="none"/>':''}
    ${f.item==='compass'?`<path d="M82 78L72 116M82 78l9 38M76 100h11" stroke="#c9a24c" stroke-width="2.200" fill="none"/><circle cx="82" cy="77" r="3" fill="#c9a24c" ${line}/>`:''}
    <rect x="1.500" y="1.500" width="97" height="117" fill="none" stroke="#3b2110" stroke-width="3"/><rect x="5" y="5" width="90" height="110" fill="none" stroke="#d9b86a" stroke-width=".9"/></svg>`
}
// Plates for places found: a sky, a horizon and one unmistakable shape.
const s2='stroke="#2b1a10" stroke-width="1.4" stroke-linejoin="round"'
const cone=(x,w,h,c,cap='')=>`<path d="M${x-w} 100Q${x-w*.35} ${100-h*.55} ${x-w*.13} ${100-h}L${x+w*.13} ${100-h}Q${x+w*.35} ${100-h*.55} ${x+w} 100z" fill="${c}" ${s2}/>${cap}`
const steps=(x,w,h,n,c)=>[...Array(n)].map((_,i)=>`<path d="M${x-w+i*w/n} ${100-i*h/n}h${2*(w-i*w/n)}l-${w/n*.6}-${h/n}h-${2*(w-i*w/n)-w/n*1.2}z" fill="${c}" ${s2}/>`).join('')
const smoke=(x,y)=>`<path d="M${x} ${y}q-9-8 1-15 10-6 3-15-5-8 9-14" stroke="#5a4a42" stroke-width="7" stroke-opacity=".55" fill="none" stroke-linecap="round"/>`
const row=(n,f)=>[...Array(n)].map((_,i)=>f(i)).join('')
const PLATES={
  etna:()=>smoke(180,34)+cone(180,130,64,'#6d5a4a','<path d="M170 36l5 16 5-10 6 14 4-20z" fill="#d8502a"/>'),
  krakatoa:()=>smoke(180,40)+cone(180,70,58,'#4f4a40')+cone(118,34,20,'#5c6a45'),
  santorini:()=>`<path d="M20 100V62l40-8 30 10 14 36zM340 100V56l-44-6-30 14-10 36z" fill="#8a5a44" ${s2}/>${row(9,i=>`<rect x="${30+i*8}" y="${50+(i%3)*2}" width="7" height="8" fill="#f4eeda" stroke="#2b1a10" stroke-width=".8"/>`)}${cone(180,26,12,'#4a4038')}`,
  teide:()=>cone(180,140,84,'#8a6a4c','<path d="M162 16h36l12 20-14-5-12 8-10-7-22 6z" fill="#f4eeda"/>')+'<path d="M20 66q30-12 60 0t60 0 60 0 60 0 80 0v12H20z" fill="#f2e6c8" fill-opacity=".85"/>',
  fuji:()=>cone(180,150,86,'#5f7488','<path d="M160 14h40l22 32-14-7-12 9-14-9-14 9-14-9-16 7z" fill="#f8f3e4"/>'),
  causeway:()=>row(26,i=>{ const h=12+38*Math.abs(Math.sin(i*1.7))*(1-i/34); return `<path d="M${30+i*12} 100v-${h}l3-4h6l3 4v${h}z" fill="${i%2?'#6a655c':'#7d776b'}" ${s2}/>` }),
  goodhope:()=>`<path d="M20 100V40l60-14 70 4 30 30 26 8 34 32z" fill="#7a6a50" ${s2}/><path d="M210 92q20-20 40 0t40 0 40 0" stroke="#f4eeda" stroke-width="5" fill="none"/>`,
  sugarloaf:()=>`<path d="M150 100q0-74 36-78 34 4 38 78z" fill="#6f7a58" ${s2}/><path d="M60 100q6-30 40-32 34 2 46 32zM230 100q14-22 50-20 30 2 44 20z" fill="#52703f" ${s2}/>`,
  adamsbridge:()=>row(9,i=>`<ellipse cx="${40+i*35}" cy="${92-Math.sin(i/8*3.140)*22}" rx="17" ry="4.500" fill="#ecd9a4" ${s2}/>`),
  halong:()=>row(8,i=>{ const h=[50,72,38,64,80,46,60,34][i],x=30+i*42; return `<path d="M${x-15} 100q-3-${h*.6} 8-${h*.9} 8-8 15 2 10 ${h*.4} 8 ${h*.9}z" fill="${i%2?'#5b7a55':'#47674c'}" ${s2}/>` }),
  giza:()=>`<path d="M60 100l56-56 56 56z" fill="#d8b06a" ${s2}/><path d="M116 44l56 56h-40z" fill="#a97f42"/><path d="M160 100l70-74 74 74z" fill="#e0ba74" ${s2}/><path d="M230 26l74 74h-52z" fill="#b0864a"/>`,
  petra:()=>`<path d="M20 100V20h320v80z" fill="#b5623f"/><path d="M110 100V30h140v70z" fill="#d08a5e" ${s2}/>${row(6,i=>`<rect x="${120+i*23}" y="56" width="8" height="44" fill="#e2a678" ${s2}/>`)}<path d="M112 54h136M124 46l56-18 56 18z" fill="#c67a50" ${s2}/><rect x="168" y="66" width="24" height="34" fill="#3a1d14"/>`,
  alhambra:()=>`<path d="M20 100V64h60V44h40v18h70V34h44v30h50V50h36v50z" fill="#c4744c" ${s2}/>${row(12,i=>`<path d="M${92+i*15} 100V84q5-9 10 0v16z" fill="#4a2a20"/>`)}<path d="M60 100h240" stroke="#5fa3a0" stroke-width="6"/>`,
  timbuktu:()=>`<path d="M60 100V66h70V50q14-30 28 0v16h110v34z" fill="#c79a5c" ${s2}/>${row(18,i=>`<path d="M${70+i*11} ${74+(i%2)*10}h7" stroke="#4a2f1a" stroke-width="2"/>`)}${row(4,i=>`<path d="M136 ${58+i*10}h-9M152 ${58+i*10}h9" stroke="#4a2f1a" stroke-width="2"/>`)}`,
  zimbabwe:()=>`<path d="M50 100Q60 52 180 50t130 50z" fill="#9a8a70" ${s2}/>${row(5,j=>`<path d="M62 ${96-j*9}q118-${6+j*3} 236 0" stroke="#4a3f30" stroke-opacity=".6" fill="none"/>`)}<path d="M224 100l6-66h14l6 66z" fill="#a89878" ${s2}/>`,
  teotihuacan:()=>steps(150,110,66,5,'#a98a62')+steps(286,48,30,4,'#96784f'),
  vijayanagara:()=>`<path d="M20 100q4-30 30-28 26 2 24 28zM280 100q0-40 34-38 30 6 28 38z" fill="#b08a62" ${s2}/>${row(7,i=>`<rect x="${130+i*7}" y="${88-i*11}" width="${100-i*14}" height="11" fill="${i%2?'#d8a860':'#c4884a'}" ${s2}/>`)}<path d="M173 13h14l-7-10z" fill="#e0b04c" ${s2}/><rect x="170" y="84" width="20" height="16" fill="#3a1d14"/>`,
  borobudur:()=>steps(180,130,44,5,'#7d7568')+row(7,i=>`<path d="M${108+i*22} 58q0-16 8-17l2-7 2 7q8 1 8 17z" fill="#8f8676" ${s2}/>`)
}
export function plate(id) {
  if(!PLATES[id]) return ''
  const sea=!/giza|petra|alhambra|timbuktu|zimbabwe|teotihuacan|vijayanagara|borobudur/.test(id)
  return `<svg class="plate-art" viewBox="0 0 360 130" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="360" height="130" fill="#dcb87c"/><path d="M0 0h360v46Q180 70 0 46z" fill="#7fa3a0" fill-opacity=".55"/><circle cx="300" cy="26" r="11" fill="#e8c26a"/>${PLATES[id]()}<path d="M0 100h360v30H0z" fill="${sea?'#3f7480':'#b08a52'}"/>${row(9,i=>`<path d="M${(i*47)%330} ${106+i%4*6}h${26-i%3*6}" stroke="${sea?'#cfe0d4':'#6f4f28'}" stroke-opacity=".7" stroke-width="1.300"/>`)}<rect x="1.500" y="1.500" width="357" height="127" fill="none" stroke="#3b2110" stroke-width="3"/></svg>`
}
