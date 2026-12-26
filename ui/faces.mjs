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
const line='stroke="#4a2b1a" stroke-width=".95" stroke-linecap="round" stroke-linejoin="round"'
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
// Shared paint: light from the upper left, a grain of pigment and a slightly unsteady hand.
const brush=(id,seed,size)=>`<filter id="hand-${id}" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="${seed}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${size}" result="d"/><feTurbulence type="fractalNoise" baseFrequency=".55 .4" numOctaves="3" seed="${seed+3}"/><feColorMatrix values="0 0 0 0 .32  0 0 0 0 .19  0 0 0 0 .1  .62 0 0 0 -.27" result="g"/><feComposite in="g" in2="d" operator="in" result="grain"/><feMerge><feMergeNode in="d"/><feMergeNode in="grain"/></feMerge></filter>`
const mix=(a,b,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-k)+parseInt(b.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('')
const FACE='M32 46Q31 26 50 26 69 26 68 46 68 64 60 74 50 83 40 74 32 64 32 46z'
export function portrait(id) {
  const f=P[id]
  if(!f) return ''
  const seed=[...id].reduce((n,c)=>n*31+c.charCodeAt(0)&1023,7),dark=mix(f.skin,'#4a1f12',.45),light=mix(f.skin,'#fff0d0',.5),lip=mix(f.skin,'#8c2a22',.55)
  const [back]=f.style?HAIR[f.style](`url(#hair-${id})`,`url(#veil-${id})`):['']
  const behind=f.style==='scarf',brow=f.age?'#8a8278':f.hair
  const fade=(name,from,to,way='x1="0" y1="0" x2="1" y2="1"')=>`<linearGradient id="${name}-${id}" ${way}><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient>`
  const eye=x=>`<path d="M${x-5} 51q5-4.200 10 0-5 3.200-10 0z" fill="#f4ead6"/><circle cx="${x+.4}" cy="50.600" r="2.100" fill="#4a2c18"/><circle cx="${x+.4}" cy="50.600" r="1" fill="#160c07"/><circle cx="${x-.4}" cy="49.800" r=".55" fill="#fff"/><path d="M${x-5.300} 51.200q5.300-5 10.600 0" stroke="#2f1a10" stroke-width="1.300" fill="none" stroke-linecap="round"/><path d="M${x-4.500} 47.800q4.500-2.800 9 0" stroke="${dark}" stroke-width=".7" stroke-opacity=".7" fill="none"/><path d="M${x-4} 53.600q4 1.600 8 0" stroke="${dark}" stroke-width=".6" stroke-opacity=".5" fill="none"/>`
  return `<svg class="face" viewBox="0 0 100 120" aria-hidden="true"><defs>${brush(id,seed,1.6)}
    ${fade('sky','#b9ccbf','#f2dcae','x1="0" y1="0" x2="0" y2="1"')}${fade('skin',light,mix(f.skin,'#7a3820',.22))}${fade('hair',mix(f.hair,'#f0c890',.3),mix(f.hair,'#120a06',.25))}${fade('veil',mix(f.veil??f.hair,'#fff0d0',.3),mix(f.veil??f.hair,'#2a1410',.35))}${fade('cloth',mix(f.cloth,'#ffe8c0',.2),mix(f.cloth,'#140c0a',.4))}${f.cap?fade('cap',mix(f.cap,'#ffe8c0',.24),mix(f.cap,'#1a0e0a',.32)):''}
    <radialGradient id="blush-${id}"><stop offset="0" stop-color="${mix(f.skin,'#c2402c',.55)}" stop-opacity=".5"/><stop offset="1" stop-color="${f.skin}" stop-opacity="0"/></radialGradient><clipPath id="head-${id}"><path d="${FACE}"/></clipPath></defs>
    <g filter="url(#hand-${id})"><path d="M-9-9h118v138H-9z" fill="url(#sky-${id})"/><path d="M0 40q14-6 28-1t30-3 42 2v5q-20-4-40 0t-32 0-28 1z" fill="#fff6de" fill-opacity=".5"/><path d="M0 74q12-9 22-6t16-4l12 10zM100 72q-14-12-24-5l-18 7z" fill="#8fa694"/><path d="M-9 73h118v56H-9z" fill="#5f939a"/><path d="M4 80h20M70 78h24M2 92h12M84 90h14M78 101h20" stroke="#d8e6d8" stroke-opacity=".6" stroke-width=".8"/>
    <path d="M6 122Q8 98 36 92L50 100 64 92Q92 98 94 122z" fill="url(#cloth-${id})" ${line}/><path d="M20 122q0-14 8-22M80 122q0-14-8-22M34 122q-1-10-3-16M66 122q1-10 3-16" stroke="#140a06" stroke-opacity=".3" stroke-width="1.600" fill="none"/>${f.cross?`<path d="M36 92L56 122M64 92L40 122" stroke="${f.trim}" stroke-width="5" fill="none"/>`:`<path d="M36 92L50 112 64 92" stroke="${f.trim}" stroke-width="4" fill="none"/>`}
    <path d="M41 72v20q9 9 18 0V72z" fill="url(#skin-${id})" ${line}/><path d="M41 77q9 9 18-1v9q-9 8-18 2z" fill="${dark}" fill-opacity=".5"/>
    ${behind?back:`<path d="M32 49q-4-2-3 4t5 7M68 49q4-2 3 4t-5 7" fill="${mix(f.skin,'#7a3820',.12)}" ${line}/>`}
    <path d="${FACE}" fill="url(#skin-${id})" ${line}/>
    <g clip-path="url(#head-${id})"><path d="M60 24Q72 40 68 58 64 74 50 84L74 88V24z" fill="${dark}" fill-opacity=".3"/><path d="M36 45q5-4 12 0v5q-6-4-12 0zM52 45q7-4 12 0v5q-6-4-12 0z" fill="${dark}" fill-opacity=".22"/><circle cx="39" cy="60" r="8" fill="url(#blush-${id})"/><circle cx="61" cy="60" r="8" fill="url(#blush-${id})"/><path d="M40 32q8-5 16 0-3 6-8 6t-8-6z" fill="${light}" fill-opacity=".45"/></g>
    <path d="M37 45.500q5-3.600 10-1.200M53 44.300q5-2.400 10 1.200" stroke="${brow}" stroke-width="1.700" fill="none" stroke-linecap="round"/>${eye(42.500)}${eye(57.500)}
    <path d="M52 47q2 8 2.500 12-1 3-4.500 3z" fill="${dark}" fill-opacity=".35"/><path d="M46.500 60.500q1.500 2 3.500 1.200 2.500.8 4-1.200" stroke="${dark}" stroke-width="1" fill="none" stroke-linecap="round"/><path d="M49.500 47q-.6 7 .2 11" stroke="${light}" stroke-width="1.500" stroke-opacity=".7" fill="none" stroke-linecap="round"/>
    <path d="M44 68.500q3-2.200 6-1.200 3-1 6 1.200-6 .8-12 0z" fill="${mix(lip,'#3a1410',.2)}"/><path d="M44 68.500q6 .8 12 0-2.500 4-6 4t-6-4z" fill="${lip}"/><path d="M43.500 68.500q6.500 1.200 13 0" stroke="${mix(lip,'#1a0806',.6)}" stroke-width=".7" fill="none"/>
    ${f.age?`<path d="M36 56q3 2 6 1.500M58 57.500q4 .5 6-1.500M42.500 63q-2.500 3-2 6M57.500 63q2.500 3 2 6M42 38q8-2 16 0M43 41q7-1.500 14 0" stroke="${dark}" stroke-opacity=".6" stroke-width=".8" fill="none"/>`:''}${f.scar?'<path d="M61 56l4 9" stroke="#8c3b2a" stroke-width="1.300"/>':''}
    ${f.beard?BEARD[f.beard](`url(#hair-${id})`)+`<path d="M45 70q5 2 10-.5" stroke="${lip}" stroke-width="1.800" fill="none"/>`:''}${behind?'':back+`<path d="M35 36q5-11 15-13M38 38q6-9 16-10M66 42q0-9-6-15" stroke="${mix(f.hair,'#ffdca0',.45)}" stroke-width=".8" stroke-opacity=".55" fill="none"/>`}${f.hat?HATS[f.hat](`url(#cap-${id})`):''}
    ${f.ruff?'<path d="M33 88q4-5 8 0 4-5 9 1 5-6 9-1 4-5 8 0-2 9-17 10-15-1-17-10z" fill="#f6eedb" stroke="#6a4a30" stroke-width=".8"/><path d="M38 90l2 5M45 91l1 6M55 91l-1 6M62 90l-2 5" stroke="#a08a68" stroke-width=".7"/>':''}${f.jewel?'<circle cx="31" cy="64" r="2.100" fill="#f0cf6a" stroke="#6a4a1a" stroke-width=".6"/><circle cx="69" cy="64" r="2.100" fill="#e6c25a" stroke="#6a4a1a" stroke-width=".6"/><path d="M41 93q9 9 18 0" stroke="#ecca66" stroke-width="1.700" fill="none"/>':''}
    ${f.item==='compass'?`<path d="M82 78L72 116M82 78l9 38M76 100h11" stroke="#d9b45c" stroke-width="2" fill="none"/><circle cx="82" cy="77" r="3" fill="#e6c25a" ${line}/>`:''}</g></svg>`
}
// Plates for places found: a sky, a horizon and one unmistakable shape.
const s2='stroke="#4a2b1a" stroke-width="1.1" stroke-linejoin="round"'
const cone=(x,w,h,c,cap='')=>{ const d=`M${x-w} 100Q${x-w*.35} ${100-h*.55} ${x-w*.13} ${100-h}L${x+w*.13} ${100-h}Q${x+w*.35} ${100-h*.55} ${x+w} 100z`; return `<path d="${d}" fill="${c}" ${s2}/>${cap}${lit(d)}<path d="M${x} ${100-h*.8}q-${w*.1} ${h*.3} -${w*.24} ${h*.5}M${x+w*.08} ${100-h*.75}q${w*.06} ${h*.3} ${w*.2} ${h*.5}M${x-w*.05} ${100-h*.5}l-${w*.05} ${h*.36}" stroke="#4a2b1a" stroke-opacity=".3" fill="none"/>` }
const steps=(x,w,h,n,c)=>[...Array(n)].map((_,i)=>`<path d="M${x-w+i*w/n} ${100-i*h/n}h${2*(w-i*w/n)}l-${w/n*.6}-${h/n}h-${2*(w-i*w/n)-w/n*1.2}z" fill="${c}" ${s2}/>`).join('')
// The sun stands to the right, so the left flank of a shape falls into shade.
const lit=d=>`<path d="${d}" fill="url(#side)"/>`
const smoke=(x,y)=>`<path d="M${x} ${y}q-9-8 1-15 10-6 3-15-5-8 9-14" stroke="#5a4a42" stroke-width="7" stroke-opacity=".55" fill="none" stroke-linecap="round"/>`
const row=(n,f)=>[...Array(n)].map((_,i)=>f(i)).join('')
const PLATES={
  etna:()=>smoke(180,34)+cone(180,130,64,'#6d5a4a','<path d="M170 36l5 16 5-10 6 14 4-20z" fill="#d8502a"/>'),
  krakatoa:()=>smoke(180,40)+cone(180,70,58,'#4f4a40')+cone(118,34,20,'#5c6a45'),
  santorini:()=>`<path d="M20 100V62l40-8 30 10 14 36zM340 100V56l-44-6-30 14-10 36z" fill="#8a5a44" ${s2}/>${row(9,i=>`<rect x="${30+i*8}" y="${50+(i%3)*2}" width="7" height="8" fill="#f4eeda" stroke="#2b1a10" stroke-width=".8"/>`)}${cone(180,26,12,'#4a4038')}`,
  teide:()=>cone(180,140,84,'#8a6a4c','<path d="M162 16h36l12 20-14-5-12 8-10-7-22 6z" fill="#f4eeda"/>')+'<path d="M20 66q30-12 60 0t60 0 60 0 60 0 80 0v12H20z" fill="#f2e6c8" fill-opacity=".85"/>',
  fuji:()=>cone(180,150,86,'#5f7488','<path d="M160 14h40l22 32-14-7-12 9-14-9-14 9-14-9-16 7z" fill="#f8f3e4"/>'),
  causeway:()=>row(26,i=>{ const h=12+38*Math.abs(Math.sin(i*1.7))*(1-i/34); return `<path d="M${30+i*12} 100v-${h}l3-4h6l3 4v${h}z" fill="${i%2?'#6a655c':'#7d776b'}" ${s2}/>` }),
  goodhope:()=>{ const d='M-9 100V44q30-16 60-18 50-6 98 4 16 14 28 28 20 4 34 14 12 14 28 28z'; return `<path d="${d}" fill="#8a7a5c" ${s2}/>${lit(d)}<path d="M20 44q60-14 126-6M34 60q60-8 120 0M60 76q60-6 132 4" stroke="#4a2b1a" stroke-opacity=".35" fill="none"/><path d="M196 100q14-10 22 0 10-8 20 0 8-6 14 0z" fill="#f4eeda"/>` },
  sugarloaf:()=>`<path d="M150 100q0-74 36-78 34 4 38 78z" fill="#8a8464" ${s2}/>${lit('M150 100q0-74 36-78 34 4 38 78z')}<path d="M60 100q6-30 40-32 34 2 46 32zM230 100q14-22 50-20 30 2 44 20z" fill="#52703f" ${s2}/>`,
  adamsbridge:()=>row(9,i=>{ const x=34+i*36,w=13+i%3*4; return `<path d="M${x-w} 100q${w}-${7+i%2*4} ${2*w} 0z" fill="#f0dba4" ${s2}/>${i%2?'':`<path d="M${x} 96q2-8 1-15M${x+1} 81q-8-3-11 3M${x+1} 81q8-3 11 3M${x+1} 81q-3-6-9-5M${x+1} 81q4-6 9-4" stroke="#4f6f42" stroke-width="1.700" fill="none"/>`}` }),
  halong:()=>row(8,i=>{ const h=[50,72,38,64,80,46,60,34][i],x=30+i*42; const d=`M${x-15} 100q-3-${h*.6} 8-${h*.9} 8-8 15 2 10 ${h*.4} 8 ${h*.9}z`; return `<path d="${d}" fill="${i%2?'#6b8a62':'#557859'}" ${s2}/>${lit(d)}` }),
  giza:()=>`<path d="M60 100l56-56 56 56z" fill="#d8b06a" ${s2}/><path d="M116 44l56 56h-40z" fill="#a97f42"/><path d="M160 100l70-74 74 74z" fill="#e0ba74" ${s2}/><path d="M230 26l74 74h-52z" fill="#b0864a"/>`,
  petra:()=>`<path d="M-9 100V30q20-14 40-8t44-8 60 4 70-6 60 6 50-4 54 14v72z" fill="#b5623f" ${s2}/><path d="M20 34q40 10 84 2M28 56q30 8 78 0M256 40q40 8 80-4M256 66q40 8 84 0M40 80q30 6 66 0" stroke="#7a3820" stroke-opacity=".5" fill="none"/><path d="M110 100V30h140v70z" fill="#d08a5e" ${s2}/>${row(6,i=>`<rect x="${120+i*23}" y="56" width="8" height="44" fill="#e2a678" ${s2}/>`)}<path d="M112 54h136M124 46l56-18 56 18z" fill="#c67a50" ${s2}/><rect x="168" y="66" width="24" height="34" fill="#3a1d14"/>`,
  alhambra:()=>`<path d="M20 100V64h60V44h40v18h70V34h44v30h50V50h36v50z" fill="#c4744c" ${s2}/>${row(12,i=>`<path d="M${92+i*15} 100V84q5-9 10 0v16z" fill="#4a2a20"/>`)}<path d="M60 100h240" stroke="#5fa3a0" stroke-width="6"/>`,
  timbuktu:()=>`<path d="M60 100V66h70V50q14-30 28 0v16h110v34z" fill="#c79a5c" ${s2}/>${row(18,i=>`<path d="M${70+i*11} ${74+(i%2)*10}h7" stroke="#4a2f1a" stroke-width="2"/>`)}${row(4,i=>`<path d="M136 ${58+i*10}h-9M152 ${58+i*10}h9" stroke="#4a2f1a" stroke-width="2"/>`)}`,
  zimbabwe:()=>`<path d="M50 100Q60 52 180 50t130 50z" fill="#9a8a70" ${s2}/>${row(5,j=>`<path d="M62 ${96-j*9}q118-${6+j*3} 236 0" stroke="#4a3f30" stroke-opacity=".6" fill="none"/>`)}<path d="M224 100l6-66h14l6 66z" fill="#a89878" ${s2}/>`,
  teotihuacan:()=>steps(150,110,66,5,'#a98a62')+steps(286,48,30,4,'#96784f'),
  vijayanagara:()=>`<path d="M20 100q4-30 30-28 26 2 24 28zM280 100q0-40 34-38 30 6 28 38z" fill="#b08a62" ${s2}/>${row(7,i=>`<rect x="${130+i*7}" y="${88-i*11}" width="${100-i*14}" height="11" fill="${i%2?'#d8a860':'#c4884a'}" ${s2}/>`)}<path d="M172 22h16l-8-14z" fill="#e0b04c" ${s2}/><rect x="170" y="84" width="20" height="16" fill="#3a1d14"/>`,
  borobudur:()=>steps(180,130,44,5,'#8d8474')+[[180,56,1.5],[150,65,1],[210,65,1],[124,74,1],[236,74,1],[98,83,1],[262,83,1]].map(([x,y,k])=>`<path d="M${x-8*k} ${y}q0-${14*k} ${7*k}-${15*k}l${k}-${7*k} ${k} ${7*k}q${7*k} ${k} ${7*k} ${15*k}z" fill="#a39a88" ${s2}/>`).join('')
}
export function plate(id) {
  if(!PLATES[id]) return ''
  const sea=!/giza|petra|alhambra|timbuktu|zimbabwe|teotihuacan|vijayanagara|borobudur/.test(id)
  const wave=row(16,i=>`<path d="M${(i*83)%340} ${104+i%5*5}q${8+i%3*4}-3 ${18+i%4*5} 0" stroke="${sea?'#e4eedd':'#6f4f28'}" stroke-opacity=".55" stroke-width="1" fill="none"/>`)
  return `<svg class="plate-art" viewBox="0 0 360 130" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>${brush(id,[...id].reduce((n,c)=>n+c.charCodeAt(0),0),2)}<linearGradient id="dusk-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fa9ad"/><stop offset=".45" stop-color="#e3d5b0"/><stop offset=".78" stop-color="#f3c78c"/></linearGradient><radialGradient id="sun-${id}"><stop offset="0" stop-color="#fff4cf"/><stop offset=".25" stop-color="#ffe6a6" stop-opacity=".9"/><stop offset="1" stop-color="#ffdf9a" stop-opacity="0"/></radialGradient><linearGradient id="side"><stop offset="0" stop-color="#5a2c14" stop-opacity=".5"/><stop offset=".55" stop-color="#ffe2a0" stop-opacity=".05"/><stop offset="1" stop-color="#ffe2a0" stop-opacity=".4"/></linearGradient><linearGradient id="deep-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sea?'#8fb8ac':'#d9b06c'}"/><stop offset="1" stop-color="${sea?'#235a6c':'#8f6636'}"/></linearGradient></defs>
    <g filter="url(#hand-${id})"><path d="M-9-9h378v148H-9z" fill="url(#dusk-${id})"/><circle cx="296" cy="42" r="60" fill="url(#sun-${id})"/><path d="M10 26q24-9 46-1t52-3q-20 12-48 9T10 26zM214 18q26-7 52 0t44 1q-24 8-48 5t-48-6z" fill="#fff3d8" fill-opacity=".6"/><path d="M0 100q40-16 84-9t90-3 96 1 90-3v14z" fill="#8a9c8c" fill-opacity=".55"/>
    ${PLATES[id]()}<path d="M-9 100h378v40H-9z" fill="url(#deep-${id})"/>${wave}${sea?`<path d="M268 102h56M276 107h40M284 113h24" stroke="#ffe6a6" stroke-opacity=".75" stroke-width="1.500"/><path d="M56 106q8 4 18 0l-2 6h-13zM65 106V90M65 91q9 5 0 13M64 93q-7 5 0 11" fill="#f3e4c0" stroke="#4a2b1a" stroke-width="1"/>`:''}</g></svg>`
}
