// Plays every tune into a file, faster than time, and measures it. node scripts/music.mjs [folder] [tune ...]. Needs Playwright.
import {createServer} from 'node:http'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {execSync} from 'node:child_process'

const {chromium}=createRequire(execSync('npm root -g').toString().trim()+'/')('playwright')
const [folder,...wanted]=process.argv.slice(2)
const site=createServer((q,r)=>{ if(!/^\/ui\/[\w-]+\.mjs$/.test(q.url)) { r.writeHead(200,{'content-type':'text/html'}); return r.end('<title>music</title>') } r.writeHead(200,{'content-type':'text/javascript'}); r.end(readFileSync('.'+q.url)) }).listen(0,'127.0.0.1')
await new Promise(done=>site.once('listening',done))
const browser=await chromium.launch(),pages=await Promise.all([0,1,2].map(async()=>{ const p=await browser.newPage(); await p.goto(`http://127.0.0.1:${site.address().port}/`); return p }))
const ids=(await pages[0].evaluate(async()=>Object.keys((await import('/ui/scores.mjs')).SCORES))).concat('latin').filter(id=>!wanted.length||wanted.includes(id))
if(folder) mkdirSync(folder,{recursive:true})
console.log('tune           seconds  loud(dB)  peak  center(Hz)')
await Promise.all(pages.map(async page=>{ for(let id;id=ids.shift();) {
  const {seconds,rms,peak,center,wav}=await page.evaluate(async([id,keep])=>{
    const {LATIN,hands,room,hissing,sound}=await import('/ui/audio.mjs'),{SCORES,players}=await import('/ui/scores.mjs')
    const score={...SCORES,latin:LATIN}[id],bar=score.beats*60/score.bpm,passes=2,rate=32000,seconds=bar*score.bars*passes+3
    const ctx=new OfflineAudioContext(2,Math.ceil(seconds*rate),rate),hall=room(ctx),gain=(v,to)=>{ const g=ctx.createGain(); g.gain.value=v; g.connect(to); return g }
    // The levels a new captain has: master and music at 0.7.
    const music=gain(.49,ctx.destination),bus=gain(1,music); hall.connect(gain(.42,music)); bus.connect(gain(.5,hall))
    const voices={...hands(ctx).voices,...players(ctx,hissing(ctx))}
    for(let b=0;b<score.bars*passes;b++) sound(voices,score,b,.1+b*bar,bus)
    const out=await ctx.startRendering(),l=out.getChannelData(0),r=out.getChannelData(1)
    let sum=0,peak=0,turns=0; for(let i=0;i<l.length;i++) { sum+=l[i]*l[i]; peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i])); if(i&&l[i]*l[i-1]<0) turns++ }
    let wav=null
    if(keep) { const d=new Int16Array(l.length*2); for(let i=0;i<l.length;i++) { d[i*2]=Math.max(-1,Math.min(1,l[i]))*32767; d[i*2+1]=Math.max(-1,Math.min(1,r[i]))*32767 }
      const u=new Uint8Array(d.buffer); wav=''; for(let i=0;i<u.length;i+=32768) wav+=String.fromCharCode(...u.subarray(i,i+32768)); wav=btoa(wav) }
    return {seconds,rms:20*Math.log10(Math.sqrt(sum/l.length)),peak,center:turns/2/seconds,wav}
  },[id,Boolean(folder)])
  console.log(id.padEnd(14),seconds.toFixed(0).padStart(7),rms.toFixed(1).padStart(9),peak.toFixed(2).padStart(6),center.toFixed(0).padStart(8))
  if(wav) { const data=Buffer.from(wav,'base64'),h=Buffer.alloc(44); h.write('RIFF'); h.writeUInt32LE(36+data.length,4); h.write('WAVEfmt ',8); h.writeUInt32LE(16,16); h.writeUInt16LE(1,20); h.writeUInt16LE(2,22); h.writeUInt32LE(32000,24); h.writeUInt32LE(128000,28); h.writeUInt16LE(4,32); h.writeUInt16LE(16,34); h.write('data',36); h.writeUInt32LE(data.length,40); writeFileSync(`${folder}/${id}.wav`,Buffer.concat([h,data])) }
} }))
await browser.close(); site.close()
