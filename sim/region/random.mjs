// One integer generator, advanced only by accepted simulation work.
export function roll(w) {
  w.seed=(Math.imul(w.seed,1664525)+1013904223)>>>0
  let t=w.seed
  t=Math.imul(t^t>>>15,t|1)
  t^=t+Math.imul(t^t>>>7,t|61)
  return ((t^t>>>14)>>>0)/4294967296
}
export const between=(w,a,b)=>a+Math.floor(roll(w)*(b-a+1))
export const pick=(w,list)=>list[Math.floor(roll(w)*list.length)]
