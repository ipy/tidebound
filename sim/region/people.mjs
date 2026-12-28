// The three callings of a town and how many live there. See docs/town-works.md.
import {PORTS} from './ports.mjs'

export const CALLINGS=['poor','middle','rich']
const OLD={poor:.73,middle:.22,rich:.05},YOUNG={poor:.87,middle:.11,rich:.02}
// Shares of an opening population.
export const shareOf=id=>PORTS[id].young?YOUNG:OLD
// Only the residents and the upper two callings are stored, so the three always add up. A report may not tell the callings.
export function folk(p) {
  const share=shareOf(p.id)
  let middle=p.middle??Math.round(p.pop*share.middle),rich=p.rich??Math.round(p.pop*share.rich)
  const most=p.pop*.8,sum=middle+rich
  if(sum>most) { middle=Math.floor(middle*most/sum); rich=Math.floor(rich*most/sum) }
  return {poor:p.pop-middle-rich,middle,rich}
}
