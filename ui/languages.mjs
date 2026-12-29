// The catalogs are split per language when the game is built, so a player downloads only their own.
import {isFounded} from '../sim/region/founded.mjs'
export const languages={'zh-Hans':'简体中文','zh-Hant':'繁體中文',en:'English',ja:'日本語',es:'Español'}
// Scenes, wars, new shores and notes on places are read long after the first harbor, so they come in a second file.
export const later=key=>/^(after|met|ending|hullNote|about|shore|folk|river|place|found|newname|town|war|siege|summon|spoils|cordon|relief|field|storm|unit|model|pitch|greet|warm|cold|keys)\.|^(story|do)\.(?!pilot)\w+\./.test(key)
// pending holds while the second file is on its way. A page drawn in that moment shows an ellipsis and is drawn again.
export const voice=(table,state={})=>(key,args)=>{
  const text=table[key]
  if(text===undefined) { if(state.pending&&later(key)) return '…'; throw Error('Missing text '+key) }
  return args?text.replace(/\{(\w+)\}/g,(_,k)=>args[k]??''):text
}
// Names that are not in the catalog: towns the captain founded, and captains in a shared world.
export const named=(speak,world)=>(key,values)=>{
  if(key.startsWith('port.')&&isFounded(key.slice(5))) return world().ports.find(p=>p.id===key.slice(5))?.name??''
  const id=/^(?:company|flag|realm)\.(seat-\w)$/.exec(key)?.[1],name=id&&world().captains?.find(c=>c.id===id)?.name
  return name?name.replace(/[<>&"']/g,''):speak(key,values)
}
const loaded=new Map()
const file=async name=>{ const answer=await fetch(new URL(`./text/${name}.json`,import.meta.url)); if(!answer.ok) throw Error(`text ${name} ${answer.status}`); return answer.json() }
// speak is ready at once. whole() fetches the rest, and may be called again after a failure.
export async function fetchSpeaker(lang) {
  if(!loaded.has(lang)) {
    const table=await file(lang),state={pending:true}
    let rest=null
    const whole=()=>rest??=file(lang+'-tales').then(more=>{ Object.assign(table,more); state.pending=false },e=>{ rest=null; throw e })
    loaded.set(lang,{speak:voice(table,state),whole})
  }
  return loaded.get(lang)
}
