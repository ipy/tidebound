import {DAY_PORTS} from '../sim/region/days.mjs'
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
// The two main stories have a painting for every scene and every ending, wide enough for the whole screen.
const STAGE={pilot:'pilot',wreck:'wreck',witness:'refuge',manifest:'refuge',chandler:'chandler',lantern:'darklight',chart:'soundings',
  savedLight:'relit',lostLight:'relit',savedChart:'soundings',lostChart:'soundings',
  'atlas.open':'sixholes','atlas.levant':'keelless','atlas.atlantic':'charthouse','atlas.africa':'shellmoney','atlas.indies':'afterstorm','atlas.india':'sailmender','atlas.cathay':'study',
  'atlas.letter':'backs','atlas.priuli':'cleanshoes','atlas.end':'joined','atlas.publish':'printed','atlas.senate':'cabinet','atlas.burn':'senthome'}
// The last part of a companion's story shows the corner where they may stay.
export const LASTS=MATE_IDS.map(id=>'last-'+id)
// The day of its own that a port keeps.
export const FEASTS=DAY_PORTS.map(id=>'day-'+id)
export const STAGES=[...new Set(Object.values(STAGE)),...LASTS,...FEASTS]
const paintingOf=id=>STAGE[id]??(id.startsWith('day.')?'day-'+id.split('.')[1]:undefined)??id.match(/^tale\.(\w+)\.3/)?.[1].replace(/^/,'last-')
export const backdrop=id=>paintingOf(id)?`<img src="./scenes/${paintingOf(id)}.webp" width="1280" height="720" alt="">`:''
export const plate=id=>scene(SIGHTS,id,'plate-art',720,268)
