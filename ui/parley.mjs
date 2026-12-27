// Rival replies. House rules always work. A model may only pick from the same bounded answers.
export function houseReply(floor,price) {
  if(price>=floor) return {answer:'yes',price}
  return price>=floor*.5?{answer:'counter',price:floor}:{answer:'no'}
}
// Accept only a small JSON object. Prices are clamped to what the rules allow the speaker to ask.
export function readReply(text,floor,price) {
  const data=parse(text)
  if(!['yes','counter','no'].includes(data.answer)) throw Error('format')
  const said=typeof data.say==='string'?data.say.replace(/[<>&]/g,'').slice(0,240):''
  if(data.answer==='yes') { if(price<floor) throw Error('authority'); return {answer:'yes',price,said} }
  if(data.answer==='counter') {
    if(!Number.isFinite(data.price)) throw Error('format')
    return {answer:'counter',price:Math.round(Math.max(floor,Math.min(floor*2,data.price))),said}
  }
  return {answer:'no',said}
}
const spent={}
// One bounded request. The caller decides what the text may mean.
async function ask({profile,key,speaker,system,facts,fetcher}) {
  spent[speaker]=(spent[speaker]||0)+1
  if(spent[speaker]>(profile.limit||10)) throw Error('limit')
  const body={model:profile.model,max_tokens:200,messages:[{role:'system',content:system},{role:'user',content:JSON.stringify(facts)}]}
  const response=await fetcher(profile.url.replace(/\/$/,'')+'/chat/completions',{method:'POST',signal:AbortSignal.timeout(12000),
    headers:{'content-type':'application/json',...(key?{authorization:'Bearer '+key}:{})},body:JSON.stringify(body)})
  if(!response.ok) throw Error('HTTP '+response.status)
  return (await response.json()).choices?.[0]?.message?.content
}
const parse=text=>{ const match=/\{[\s\S]*\}/.exec(String(text)); if(!match) throw Error('format'); try { return JSON.parse(match[0]) } catch { throw Error('format') } }
export async function reply({profile,key,facts,floor,price,language,fetcher=fetch}) {
  if(!profile?.url||!profile.model) return {...houseReply(floor,price),by:'house'}
  try {
    const text=await ask({profile,key,speaker:facts.speaker,facts,fetcher,system:`You voice ${facts.speaker}, head of a merchant house in 1550. Decide on one offer. Answer with JSON only: {"answer":"yes"|"counter"|"no","price":integer when countering,"say":"one short sentence in ${language}"}. Never accept less than ${floor} ducats.`})
    return {...readReply(text,floor,price),by:'model'}
  } catch(e) {
    return {...houseReply(floor,price),by:'house',why:e.name==='TimeoutError'?'timeout':e.message.slice(0,60)}
  }
}
// The month's plan for one house. Null means the house keeps its own choice.
export async function advise({profile,key,facts,plans,language,fetcher=fetch}) {
  if(!profile?.url||!profile.model||!profile.steer) return null
  try {
    const data=parse(await ask({profile,key,speaker:facts.speaker,facts:{...facts,plans},fetcher,system:`You are ${facts.speaker}, head of a merchant house in 1550. Choose one plan for the coming month from the list "plans". Answer with JSON only: {"plan":"the exact name from the list","say":"one short sentence in ${language}"}.`}))
    return plans.includes(data.plan)?{plan:data.plan,said:typeof data.say==='string'?data.say.slice(0,160):''}:null
  } catch { return null }
}
