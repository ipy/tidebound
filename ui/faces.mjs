import {MATE_IDS,RIVALS,SHEETS,SITES,TREKS} from '../sim/region/data.mjs'

// Everyone who speaks. Portraits are painted, one file each, and fetched when shown.
export const houseGuests={
  bellaver:'marco',marojevic:'stijepo',esposito:'ibrahim',almeida:'amina',karim:'daud',lin:'shen',
  straelen:'margery',salazar:'benito',murad:'netmender',wulff:'jost',zuhra:'nyasha',chetty:'abbot',sekar:'governor',naya:'zhou'
}
export const portraitIds=[...MATE_IDS,...RIVALS,...Object.keys(SHEETS),'ante','zorzi',...Object.values(houseGuests)]
export const portrait=id=>portraitIds.includes(id)?`<img class="face" src="./portraits/${id}.webp" width="320" height="384" alt="">`:''

// Pictures of meetings at sea and of great sights, taken in the game's own world by scripts/scenes.mjs. Each is fetched when shown.
export const MEETINGS=['raid','drift','castaway','fog','fishers','glow','patrol','squadron','race','leak','stowaway','bottle','keys',
  'whales','calm','squall','ice','rain','gums','pilgrims','outrigger','junk','reef','spout']
export const SIGHTS=[...Object.keys(SITES),...Object.keys(TREKS)]
const scene=(ids,id,cls,w,h)=>{ if(!ids.includes(id)) throw Error('No picture of '+id); return `<img class="${cls}" src="./scenes/${id}.webp" width="${w}" height="${h}" alt="">` }
export const vignette=id=>scene(MEETINGS,id,'face',352,424)
export const plate=id=>scene(SIGHTS,id,'plate-art',720,268)
