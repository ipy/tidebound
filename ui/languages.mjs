// The catalogs are split per language when the game is built, so a player downloads only their own.
export const languages={'zh-Hans':'简体中文','zh-Hant':'繁體中文',en:'English',ja:'日本語',es:'Español'}
export const voice=table=>(key,args)=>{
  const text=table[key]
  if(text===undefined) throw Error('Missing text '+key)
  return args?text.replace(/\{(\w+)\}/g,(_,k)=>args[k]??''):text
}
const loaded=new Map()
export async function fetchSpeaker(lang) {
  if(!loaded.has(lang)) {
    const answer=await fetch(new URL(`./text/${lang}.json`,import.meta.url))
    if(!answer.ok) throw Error(`text ${lang} ${answer.status}`)
    loaded.set(lang,voice(await answer.json()))
  }
  return loaded.get(lang)
}
