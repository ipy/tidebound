// Original score and sound, synthesized at runtime. All phrases are project-authored.
// D dorian at 66 beats a minute. Every layer shares the eight-bar grid.
const BEAT=60/66,BARS=8,D=146.83
const pitch=n=>D*2**(n/12)
// [beat, semitones above D, length in beats]
const HARBOR=[[0,12,1.5],[1.5,14,.5],[2,15,1],[3,19,1],[4,17,2],[6,15,1],[7,14,1],[8,12,1.5],[9.5,10,.5],[10,7,2],[13,10,1],[14,12,2],
  [16,19,1.5],[17.5,21,.5],[18,22,1],[19,21,1],[20,19,2],[22,17,1],[23,15,1],[24,14,1.5],[25.5,15,.5],[26,17,1],[27,14,1],[28,12,3]]
const PASSAGE=[[0,0,4],[4,7,3],[7,9,1],[8,10,4],[12,9,2],[14,7,2],[16,12,5],[21,10,1],[22,9,2],[24,5,4],[28,7,4]]
const CHORDS=[[0,7,15],[0,7,14],[-2,5,14],[-2,5,12],[3,10,19],[5,12,21],[-2,5,14],[0,7,12]]
export function createAudio(levels) {
  let ctx=null,buses={},want='harbor',bar=0,next=0,timer=0,sea,gale,noise
  const gain=(v,to)=>{ const g=ctx.createGain(); g.gain.value=v; g.connect(to); return g }
  function start() {
    if(ctx) { if(ctx.state==='suspended') ctx.resume(); return }
    if(!window.AudioContext) return
    ctx=new AudioContext()
    const master=gain(levels.volume,ctx.destination)
    const hall=ctx.createConvolver(),ir=ctx.createBuffer(2,ctx.sampleRate*2.6,ctx.sampleRate)
    for(let c=0;c<2;c++) { const d=ir.getChannelData(c); for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*(1-i/d.length)**3.2 }
    hall.buffer=ir
    const music=gain(levels.music,master),effects=gain(levels.effects,master)
    hall.connect(gain(.42,music))
    buses={master,music,effects,hall}
    for(const id of ['harbor','passage','danger']) { buses[id]=gain(id===want?1:0,music); buses[id].connect(gain(.5,hall)) }
    noise=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate)
    const n=noise.getChannelData(0)
    for(let i=0;i<n.length;i++) n[i]=Math.random()*2-1
    const wash=(type,f,level)=>{ const s=ctx.createBufferSource(); s.buffer=noise; s.loop=true; const q=ctx.createBiquadFilter(); q.type=type; q.frequency.value=f; const g=gain(level,effects); s.connect(q).connect(g); s.start(); return {q,g} }
    sea=wash('lowpass',420,.10); gale=wash('bandpass',700,0)
    const swell=ctx.createOscillator(); swell.frequency.value=.11; swell.connect(gain(.04,sea.g.gain)); swell.start()
    next=ctx.currentTime+.15
    timer=setInterval(plan,300)
  }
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
  function plan() {
    while(next<ctx.currentTime+1.2) {
      const b=bar%BARS,turn=Math.floor(bar/BARS),t0=next,beat=n=>t0+n*BEAT,chord=CHORDS[b]
      const from=b*4,inBar=list=>list.filter(n=>n[0]>=from&&n[0]<from+4)
      if(want==='harbor') {
        chord.forEach((n,i)=>{ pluck(beat(i*.5),pitch(n),buses.harbor,.075); pluck(beat(2+i*.5),pitch(n),buses.harbor,.055) })
        // The tune rests every third pass so a long stay in port stays quiet.
        if(turn%3!==2) for(const [s,n,l] of inBar(HARBOR)) pluck(beat(s-from),pitch(n),buses.harbor,.15,1+l*.7)
      } else if(want==='passage') {
        for(const n of [chord[0]-12,chord[1]]) bow(t0,pitch(n),4*BEAT,buses.passage,.028)
        if(turn%2===0) for(const [s,n,l] of inBar(PASSAGE)) bow(beat(s-from),pitch(n),l*BEAT,buses.passage,.05)
        else if(b%2===0) pluck(beat(1),pitch(chord[2]),buses.passage,.07,3)
      } else {
        for(const [s,l] of [[0,.5],[.75,.22],[1.5,.34],[2,.45],[2.75,.22],[3,.3],[3.5,.3]]) drum(beat(s),buses.danger,l)
        for(let i=0;i<8;i++) bow(beat(i*.5),pitch(chord[0]+(i%4===3?1:0)),BEAT*.32,buses.danger,.05)
        if(b%4>1) bow(t0,pitch(chord[2]),3.4*BEAT,buses.danger,.045)
      }
      next+=4*BEAT; bar++
    }
  }
  const fade=(param,v,time=.4)=>{ param.cancelScheduledValues(ctx.currentTime); param.setTargetAtTime(v,ctx.currentTime,time) }
  return {start,
    // The new layer enters on the next planned bar, over the tail of the old one.
    scene(name) { if(want===name) return; want=name; if(ctx) for(const id of ['harbor','passage','danger']) fade(buses[id].gain,id===name?1:0,1.6) },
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
