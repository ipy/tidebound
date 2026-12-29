// Original score and sound, synthesized at runtime. All phrases are project-authored.
// The first harbor's tune is here. The others, and how a line is written, are in scores.mjs, fetched once sound has begun.
const pitch=n=>146.83*2**(n/12)
export const LATIN={bpm:66,beats:4,bars:8,mode:[0,2,3,5,7,9,10],parts:[
  ['lute',.07,2,[[0,7,15],[0,7,14],[-2,5,14],[-2,5,12],[3,10,19],[5,12,21],[-2,5,14],[0,7,12]].map(([a,b,c])=>`${a}:.5 ${b}:.5 ${c} ${a}:.5 ${b}:.5 ${c}`).join(' | ')],
  // The tune rests every third pass so a long stay in port stays quiet.
  ['lute',.15,1.6,'12:1.5 14:.5 15 19 | 17:2 15 14 | 12:1.5 10:.5 7:2 | . 10 12:2 | 19:1.5 21:.5 22 21 | 19:2 17 15 | 14:1.5 15:.5 17 14 | 12:3 .','110']]}
const lines=new Map()
// [bar][[beat, pitches, length]], with a short line repeated to the end of the tune.
export function read(line,bars) {
  const key=bars+line
  if(!lines.has(key)) {
    const written=line.split('|').map(bar=>{ let at=0; return bar.trim().split(/\s+/).flatMap(word=>{ const [notes,len='1']=word.split(':'),from=at; at+=Number(len); return notes==='.'?[]:[[from,notes.split('+').map(Number),Number(len)]] }) })
    lines.set(key,Array.from({length:bars},(_,i)=>written[i%written.length]))
  }
  return lines.get(key)
}
// Sounds one bar of a score. A hand is never quite even.
export function sound(voices,score,bar,t0,to) {
  const beat=60/score.bpm,turn=Math.floor(bar/score.bars)
  for(const [voice,level,ring,line,passes] of score.parts) if(!passes||passes[turn%passes.length]==='1')
    for(const [at,notes,len] of read(line,score.bars)[bar%score.bars]) for(const n of notes) voices[voice](t0+at*beat+Math.random()*.012,pitch(n),len*beat*ring,to,level*(.88+Math.random()*.2))
}
// What the first harbor needs: a lute, a bowed string and a drum.
export function hands(ctx) {
  const envelope=(g,t,a,peak,end)=>{ g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(peak,t+a); g.gain.exponentialRampToValueAtTime(.0004,t+end) }
  function pluck(t,f,to,level=.17,len=1.9) {
    // Two detuned strings with a bright attack, close to a small lute course.
    for(const [k,d] of [[1,-3],[1,4],[2,1],[3,0]]) {
      const o=ctx.createOscillator(),g=ctx.createGain()
      o.type=k===1?'triangle':'sine'; o.frequency.value=f*k; o.detune.value=d
      envelope(g,t,.006,level/k**1.5,len/k**.5); o.connect(g).connect(to); o.start(t); o.stop(t+len)
    }
  }
  function bow(t,f,len,to,level=.07) {
    const g=ctx.createGain(),q=ctx.createBiquadFilter()
    q.type='lowpass'; q.frequency.value=Math.min(2200,f*4.5)
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(level,t+len*.35); g.gain.linearRampToValueAtTime(level*.7,t+len*.75); g.gain.linearRampToValueAtTime(0,t+len*1.12)
    for(const d of [-6,5]) { const o=ctx.createOscillator(); o.type='sawtooth'; o.frequency.value=f; o.detune.value=d; o.connect(q); o.start(t); o.stop(t+len*1.15) }
    q.connect(g).connect(to)
  }
  function drum(t,to,level,f=72) {
    const o=ctx.createOscillator(),g=ctx.createGain()
    o.frequency.setValueAtTime(f*1.8,t); o.frequency.exponentialRampToValueAtTime(f,t+.09); envelope(g,t,.004,level,.5); o.connect(g).connect(to); o.start(t); o.stop(t+.55)
  }
  const voices={lute:(t,f,len,to,level)=>pluck(t,f,to,level,Math.max(.9,len)),bow:(t,f,len,to,level)=>bow(t,f,len,to,level),drum:(t,f,len,to,level)=>drum(t,to,level)}
  return {envelope,pluck,drum,voices}
}
// The room everything sounds in.
export function room(ctx) {
  const hall=ctx.createConvolver(),ir=ctx.createBuffer(2,ctx.sampleRate*2.6,ctx.sampleRate)
  for(let c=0;c<2;c++) { const d=ir.getChannelData(c); for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*(1-i/d.length)**3.2 }
  hall.buffer=ir
  return hall
}
export function hissing(ctx) { const b=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),n=b.getChannelData(0); for(let i=0;i<n.length;i++) n[i]=Math.random()*2-1; return b }
export function createAudio(levels) {
  let ctx=null,buses={},want='latin',bar=0,next=0,sea,gale,noise,bus,playing='latin',more=null,tuneOf=null,envelope,pluck,drum,voices
  const scores={latin:LATIN}
  const gain=(v,to)=>{ const g=ctx.createGain(); g.gain.value=v; g.connect(to); return g }
  function start() {
    if(ctx) { if(ctx.state==='suspended') ctx.resume(); return }
    if(!window.AudioContext) return
    ctx=new AudioContext()
    const master=gain(levels.volume,ctx.destination)
    const hall=room(ctx); ({envelope,pluck,drum,voices}=hands(ctx))
    const music=gain(levels.music,master),effects=gain(levels.effects,master)
    hall.connect(gain(.42,music))
    buses={master,music,effects,hall}
    noise=hissing(ctx)
    const wash=(type,f,level)=>{ const s=ctx.createBufferSource(); s.buffer=noise; s.loop=true; const q=ctx.createBiquadFilter(); q.type=type; q.frequency.value=f; const g=gain(level,effects); s.connect(q).connect(g); s.start(); return {q,g} }
    sea=wash('lowpass',420,.10); gale=wash('bandpass',700,0)
    const swell=ctx.createOscillator(); swell.frequency.value=.11; swell.connect(gain(.04,sea.g.gain)); swell.start()
    begin(); fetchMore(); setInterval(plan,300)
  }
  const fetchMore=()=>more??=import('./scores.mjs').then(m=>{ Object.assign(scores,m.SCORES); Object.assign(voices,m.players(ctx,noise)); tuneOf=m.tuneOf; turnTo() })
    .catch(error=>{ more=null; console.error('The other tunes did not load',error) })
  // Each tune has a way of its own to the speakers, so the last one can die away under the next.
  function begin() { bus=gain(1,buses.music); bus.connect(gain(.5,buses.hall)); bar=0; next=ctx.currentTime+.15 }
  function turnTo() {
    if(!ctx) return
    if(!tuneOf) { fetchMore(); return }
    const id=tuneOf(want)
    if(id===playing) return
    const old=bus
    playing=id; fade(old.gain,0,['danger','battle','landing'].includes(id)?.35:1.3); setTimeout(()=>old.disconnect(),9000); begin(); plan()
  }
  function plan() {
    while(next<ctx.currentTime+1.2) { const score=scores[playing]; sound(voices,score,bar++,next,bus); next+=score.beats*60/score.bpm }
  }
  const fade=(param,v,time=.4)=>{ param.cancelScheduledValues(ctx.currentTime); param.setTargetAtTime(v,ctx.currentTime,time) }
  return {start,
    // Names what is played for: a country's harbor, feast:country, or one of the other tunes.
    scene(name) { if(want===name) return; want=name; turnTo() },
    weather(knots,atSea) { if(!ctx) return; fade(sea.g.gain,atSea?.1+knots*.0035:.07,1.5); fade(gale.g.gain,Math.max(0,knots-13)*.0036,1.5); fade(gale.q.frequency,420+knots*16,1.5) },
    levels(next) { levels=next; if(ctx) for(const [k,id] of [['volume','master'],['music','music'],['effects','effects']]) fade(buses[id].gain,next[k],.05) },
    sound(kind) {
      if(!ctx) return
      const t=ctx.currentTime
      if(['cannon','splash','shot'].includes(kind)) {
        const s=ctx.createBufferSource(),q=ctx.createBiquadFilter(),g=ctx.createGain()
        s.buffer=noise; q.type='lowpass'; q.frequency.setValueAtTime(kind==='cannon'?900:kind==='shot'?1700:2600,t); q.frequency.exponentialRampToValueAtTime(90,t+.7)
        envelope(g,t,.004,kind==='cannon'?.8:.2,kind==='shot'?.4:1.1); s.connect(q).connect(g).connect(buses.effects); s.start(t,Math.random()*2); s.stop(t+1.2)
        if(kind==='cannon') drum(t,buses.effects,.8,48)
      } else if(kind==='coin') [24,31].forEach((n,i)=>pluck(t+i*.06,pitch(n),buses.effects,.07,.35))
      else if(kind==='bell') for(const [k,v] of [[1,.14],[2.01,.09],[2.76,.06],[5.4,.03]]) { const o=ctx.createOscillator(),g=ctx.createGain(); o.frequency.value=620*k; envelope(g,t,.003,v,2.4/k**.4); o.connect(g).connect(buses.effects); o.start(t); o.stop(t+2.5) }
      else if(kind==='alarm') [0,.32,.64].forEach(d=>drum(t+d,buses.effects,.6,95))
      else if(kind==='fanfare') [[0,0],[.16,7],[.32,12],[.62,10],[.78,12],[.94,19]].forEach(([d,n])=>{ pluck(t+d,pitch(n),buses.effects,.12,1.5); pluck(t+d,pitch(n+12),buses.effects,.06,1.2) })
      else if(kind==='wood') drum(t,buses.effects,.35,170)
    },
    hush(on) { if(ctx) on?ctx.suspend():ctx.resume() }}
}
