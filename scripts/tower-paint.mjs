// Rectify small patches of the original 198 x 440 painting. Coordinates use
// the double-size review sheet. Order is TL, TR, BL, BR.
import {execFileSync} from 'node:child_process'
import {writeFileSync} from 'node:fs'
const tower=execFileSync('magick',['art/buildings/stoneTower.webp','-resize','396x880!','-depth','8','rgb:-'],{maxBuffer:2e6})
const manor=execFileSync('magick',['art/buildings/manor.webp','-depth','8','rgb:-'])
const patches=[
  [155,546,248,547,155,625,247,625], // upper arcade
  [143,709,253,709,143,823,253,823], // masonry
  [260,711,334,665,260,817,335,775], // entry
  [150,626,252,626,150,652,252,652], // carved parapet
  [148,653,250,652,140,677,263,677], // tiles
  [177,181,220,181,140,269,262,269], // crown
  [145,678,254,677,154,703,248,702], // corbels
  [145,705,151,705,144,814,151,814], // piers
  [157,420,243,420,157,484,243,484], // arch variation
  [151,351,245,351,151,375,245,375], // gallery
  [170,397,237,397,170,409,237,409], // ink lip
  [169,715,216,715,169,744,216,744], // limestone
  [92,188,161,222,92,251,161,287], // entrance
  [31,159,87,188,31,220,87,247], // side bay
  [102,34,201,78,54,92,153,139], // clay tiles
  [33,101,86,126,33,159,86,186] // lanterns and lattice
]
const out=Buffer.alloc(384*384*3)
for(const [i,[a,b,c,d,e,f,g,h]] of patches.entries()) {
  const source=i<12?tower:manor,stride=i<12?396:360
  for(let y=0;y<96;y++) for(let x=0;x<96;x++) {
    const u=Math.max(0,Math.min(1,(x-6)/83)),v=Math.max(0,Math.min(1,(y-6)/83))
    const interpolate=(l,r,L,R)=>(l+(r-l)*u)*(1-v)+(L+(R-L)*u)*v
    const sx=interpolate(a,c,e,g),sy=interpolate(b,d,f,h)
    const src=3*(Math.floor(sy)*stride+Math.floor(sx)),dst=3*((Math.floor(i/4)*96+y)*384+i%4*96+x)
    // Flatten the diagonal cast shadow in the base course.
    const clamp=t=>Math.max(0,Math.min(1,t))
    let shade=i===1 ? 1+.28*clamp((.4-.53*u-v)*7) : 1
    // Match the pale arch recess to its deeper counterpart on alternating courses.
    if(i===0) shade*=1-.75*clamp((.124-Math.hypot(u-.49,Math.min(0,v-.68)*.72))*45)
    for(let k=0;k<3;k++) {
      const p=src+k,t=sx%1,s=sy%1
      const sample=j=>source[j]*(1-t)+source[j+3]*t
      out[dst+k]=Math.min(255,Math.round(shade*((1-s)*sample(p)+s*sample(p+stride*3))))
    }
  }
}
writeFileSync('ui/tower.webp',execFileSync('magick',['-size','384x384','-depth','8','rgb:-','-strip','-quality','96','webp:-'],{input:out}))
