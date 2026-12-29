// The score beyond the first harbor. Every phrase is written for this game. See docs/presentation.md, Music and sound.
// A line is read bar by bar: pitch:length, in semitones above D and in beats. A dot rests, + sounds notes together, a bare pitch lasts one beat.
// A part is [voice, level, how much longer than written it rings, line, the passes in which it is heard]. A short line repeats.
const each=(bars,figures)=>bars.split(' ').map(b=>figures[b]).join(' | ')

const NORTH={D:'0 7+12+16 7+12+16',G:'-7 5+9+12 5+9+12',A:'-5 7+11+14 7+11+14',E:'2 5+9+14 5+9+14',C:'-2 5+10+14 5+10+14'}
const DANCE={D:'0:2 7+12+16 7+12+16:3',G:'-7:2 5+9+12 5+9+12:3',A:'-5:2 7+11+14 7+11+14:3'}
const TALE={D:'0:.5 7:.5 12:.5 15:.5 19:.5 15:.5 12:.5 7:.5',B:'-4:.5 3:.5 8:.5 12:.5 15:.5 12:.5 8:.5 3:.5',F:'3:.5 10:.5 15:.5 19:.5 22:.5 19:.5 15:.5 10:.5',
  C:'-2:.5 5:.5 10:.5 14:.5 17:.5 14:.5 10:.5 5:.5',G:'-7:.5 0:.5 5:.5 8:.5 12:.5 8:.5 5:.5 0:.5',A:'-5:.5 2:.5 7:.5 11:.5 14:.5 11:.5 7:.5 2:.5'}
const NIGHT={D:'0:.5 7:.5 12:.5 15:2.5',C:'-2:.5 5:.5 10:.5 14:2.5',F:'3:.5 7:.5 10:.5 15:2.5',A:'-5:.5 2:.5 7:.5 10:2.5'}
const CHINA={D:'0:.5 7:.5 12:.5 14:.5 16:2',B:'-3:.5 4:.5 9:.5 12:.5 16:2',A:'-5:.5 2:.5 7:.5 9:.5 14:2'}
const JAPAN={D:'0 7:.5 12:.5 .:2',B:'-4 5:.5 8:.5 .:2',G:'-7 5:.5 12:.5 .:2',A:'-5 7:.5 12:.5 .:2'}
const DRIVE=n=>[n,n,n+12,n,n,n+12,n,n+12].map(p=>p+':.5').join(' ')
const BATTLE='D D B C D D G A B C D D G A D D',ROOTS={D:0,B:-4,C:-2,G:-7,A:-5,F:3}
const MARCH='D D C C D G A D F F C C D G A D'
const on=(bars,figure)=>each(bars,Object.fromEntries(Object.entries(ROOTS).map(([k,n])=>[k,figure(n)])))

export const SCORES={
  // Antwerp, Lübeck, Bergen, Kholmogory: a pipe over a lute, three in a bar.
  north:{bpm:92,beats:3,bars:16,mode:[0,2,4,5,7,9,10,11],parts:[
    ['lute',.075,1.6,each('D D G D A D E A D D G D C A D D',NORTH)],
    ['pipe',.06,1,'12 16 19 | 21:2 19 | 17 21 24 | 19:3 | 14 16 19 | 16:2 12 | 14 17 21 | 19:3 | 12 16 19 | 24:2 21 | 21 17 21 | 19:2 16 | 17 16 14 | 16 14 11 | 12:3 | .:3','1010'],
    ['fiddle',.05,1,'24:2 26 | 28 26 24 | 26 24 21 | 19:3 | 23:2 19 | 21 19 16 | 17 19 21 | 19:3 | 24:2 26 | 28 26 24 | 29 28 26 | 24:2 19 | 22 19 17 | 19 16 14 | 12:3 | .:3','0100']]},
  // Constantinople, Alexandria, Aden, Algiers: an oud in Hijaz, a reed flute and a frame drum.
  levant:{bpm:80,beats:4,bars:8,mode:[0,1,4,5,7,8,10],parts:[
    ['oud',.1,1.5,'0:2 7 0'],
    ['frame',.16,1,'0:.5 12:1 12:.5 0:1 12:1'],
    ['oud',.2,1.3,'12:1.5 13:.5 16 17 | 19:2 17:.5 16:.5 17 | 20 19 17 16 | 17:.5 16:.5 13 12:2 | 19:1.5 20:.5 22 20 | 19:3 . | 17 16 13:.5 16:.5 13 | 12:3 .','1010'],
    ['ney',.06,1,'24:3 22:.5 20:.5 | 19:4 | 20:1.5 19:.5 17 19 | 16:3 . | 17 19 20 22 | 24:2 25:.5 24:.5 22 | 20 19 17:.5 16:.5 13 | 12:4','0100']]},
  // Elmina, Benin, Kilwa, Mombasa: a balafon that calls and is answered, over a bell in twelve.
  africa:{bpm:276,beats:12,bars:8,mode:[0,2,4,5,7,9],parts:[
    ['wood',.13,1,'0:2 7 12:2 7 4:2 7 9:2 7 | 5:2 9 12:2 9 4:2 9 7:2 4'],
    ['bell',.018,1,'31:2 31:2 31 31:2 31:2 31:2 31','0111'],
    ['shake',.035,1,'0:2 0 0:2 0 0:2 0 0:2 0'],
    ['frame',.14,1,'0:3 12:3 0:2 0 12:3'],
    ['wood',.17,1,'24:2 21 19:3 21:2 19 16:3 | .:12 | 24:2 26 28:3 26:2 24 21:3 | .:12 | 28:3 26:2 24 21:2 24 19:3 | .:12 | 21:2 19 16:2 14 16:3 14:3 | 12:6 .:6','1010'],
    ['wood',.1,1,'.:12 | .:6 12+16:2 14+19 16+19:3 | .:12 | .:6 14+19:2 16+21 19+24:3 | .:12 | .:6 12+16:2 14+19 16+19:3 | .:12 | .:12','1010'],
    ['pipe',.05,1,'19:6 21:3 24:3 | 21:9 .:3 | 19:3 16:3 14:3 16:3 | 19:9 .:3 | 24:6 26:3 24:3 | 21:6 19:6 | 16:3 14:3 12:3 14:3 | 12:9 .:3','0100']]},
  // Goa, Calicut, Surat, Chittagong: a long-necked lute in the mode of early evening, over its drone.
  india:{bpm:70,beats:4,bars:8,mode:[0,2,4,6,7,9,11],parts:[
    ['drone',.075,4,'-5 12 12 0'],
    ['frame',.12,1,'0:.5 12:.5 12:.5 12:.5 12:.5 12:.5 0:.5 12:.5','0111'],
    ['sitar',.19,2,'11:.5 14:.5 16:2 14:.5 16:.5 | 18 16:.5 14:.5 16:2 | 14:.5 16:.5 18 19:2 | 18:.5 16:.5 14 16:2 | 19 21:.5 19:.5 18 19 | 23:1.5 21:.5 19:2 | 18:.5 19:.5 18:.5 16:.5 14 11 | 12:3 .','1010'],
    ['pipe',.055,1,'19:3 21:.5 19:.5 | 18 16:3 | 19 21 23:2 | 24:3 . | 26 24:.5 23:.5 21:2 | 19 21:.5 19:.5 18 16 | 14 16:.5 18:.5 16 14 | 12:3 .','0100']]},
  // Malacca, Ternate, Manila, Ayutthaya: bronze in five nearly equal steps, a gong to close each round.
  isles:{bpm:58,beats:4,bars:8,mode:[0,2.4,4.8,7.2,9.6],parts:[
    ['gong',.16,1,'-12:4 | .:4 | .:4 | .:4 | -4.8:4 | .:4 | .:4 | .:4'],
    ['bronze',.075,1.6,'12 16.8 14.4 16.8 | 19.2 16.8 14.4 12 | 14.4 16.8 19.2 21.6 | 19.2 16.8 14.4 16.8 | 21.6 19.2 21.6 24 | 21.6 19.2 16.8 14.4 | 12 14.4 16.8 14.4 | 9.6 7.2 9.6 12'],
    ['bronze',.022,1,'24:.5 28.8:.5 26.4:.5 28.8:.5 24:.5 21.6:.5 26.4:.5 24:.5 | 26.4:.5 24:.5 28.8:.5 26.4:.5 21.6:.5 24:.5 19.2:.5 21.6:.5','1101'],
    ['frame',.1,1,'.:2 0:.5 0:.5 12 | 0 .:1.5 12:.5 0'],
    ['pipe',.05,1,'24:3 26.4:.5 24:.5 | 21.6:4 | 19.2 21.6:2 24 | 19.2:3 . | 16.8 19.2 21.6 19.2 | 16.8:3 . | 14.4 16.8:.5 14.4:.5 12:2 | .:4','0100']]},
  // Quanzhou, Nanjing, Busan: a bamboo flute and a zither in five tones.
  china:{bpm:62,beats:4,bars:8,mode:[0,2,4,7,9],parts:[
    ['zither',.12,2.4,each('D D B B A A D D',CHINA)],
    ['pipe',.06,1,'19:1.5 21:.5 24 21 | 19:3 16 | 21:1.5 19:.5 16 14 | 16:4 | 14 16:.5 19:.5 21 19 | 14:3 . | 16:1.5 14:.5 12 9 | 12:3 .','1010'],
    ['zither',.19,2,'24:.5 26:.5 28:2 26 | 24 21 19:2 | 21:.5 24:.5 26 24 21 | 16:3 . | 19 21 19:.5 16:.5 14 | 19:3 . | 16:.5 19:.5 16 14 12 | 12:3 .','0100']]},
  // Sakai, Hirado, Naha: a koto with half steps and much silence, then an end-blown flute.
  japan:{bpm:54,beats:4,bars:8,mode:[0,1,5,7,8],parts:[
    ['zither',.12,2.4,each('D D B D D G A D',JAPAN)],
    ['zither',.19,2,'19 20:.5 19:.5 17:2 | 19:3 . | 20 24:.5 20:.5 19 17 | 13 12:2 . | 12:.5 13:.5 17 19:2 | 20 19:.5 17:.5 13:2 | 17:.5 13:.5 12 8 7 | 12:3 .','1010'],
    ['ney',.065,1,'24:3 25 | 24:2 20 19 | 20:3 19 | 19:3 . | 17 19 20:2 | 19 17 13:2 | 19:3 17 | 12:3 .','0100']]},

  // Open water in fair weather.
  passage:{bpm:66,beats:4,bars:8,mode:[0,2,3,5,7,9,10],parts:[
    ['bow',.028,1,'-12+7:4 | -12+7:4 | -14+5:4 | -14+5:4 | -9+10:4 | -7+12:4 | -14+5:4 | -12+7:4'],
    ['bow',.05,1,'0:4 | 7:3 9 | 10:4 | 9:2 7:2 | 12:4 | . 10 9:2 | 5:4 | 7:4','10'],
    ['lute',.07,2,'. 15:3 | .:4 | . 14:3 | .:4 | . 19:3 | .:4 | . 14:3 | .:4','01']]},
  // Hard weather: the sea in the low strings, and a line that climbs and does not arrive.
  storm:{bpm:72,beats:4,bars:8,mode:[0,1,3,5,7,8,10],parts:[
    ['bow',.045,.7,'0:.5 0:.5 3:.5 0:.5 1:.5 0:.5 -2:.5 0:.5'],
    ['bow',.035,1,'-12+0:4 | -12+0:4 | -14+-2:4 | -12+0:4 | -12+3:4 | -14+-2:4 | -16+-4:4 | -12+0:4'],
    ['drum',.34,1,'0:1.5 0:.5 0:2 | 0:3 0:.5 0:.5'],
    ['horn',.045,1,'12:3 13 | 15:4 | 17:2 15 13 | 12:4 | 19:3 20 | 22:4 | 20:2 19 17 | 19:4','10']]},
  // A strange sail, a cordon: the choice before a fight.
  danger:{bpm:66,beats:4,bars:8,mode:[0,1,2,3,5,7,9,10,11],parts:[
    ['drum',.4,1,'0:.75 0:.75 0:.5 0:.75 0:.25 0:.5 0:.5'],
    ['bow',.05,.6,'0:.5 0:.5 0:.5 1:.5 0:.5 0:.5 0:.5 1:.5 | 0:.5 0:.5 0:.5 1:.5 0:.5 0:.5 0:.5 1:.5 | -2:.5 -2:.5 -2:.5 -1:.5 -2:.5 -2:.5 -2:.5 -1:.5 | -2:.5 -2:.5 -2:.5 -1:.5 -2:.5 -2:.5 -2:.5 -1:.5'],
    ['bow',.045,1,'.:4 | .:4 | 14:4 | 12:4 | .:4 | .:4 | 14:4 | 15:4']]},
  // Broadsides: horns over a driving bass.
  battle:{bpm:132,beats:4,bars:16,mode:[0,2,3,5,7,8,10,11],parts:[
    ['bow',.06,.6,on(BATTLE,DRIVE)],
    ['drum',.36,1,'0:1.5 0:1.5 0'],
    ['snare',.07,1,'. 0 . 0:.5 0:.5'],
    ['horn',.07,1,'12:1.5 15:.5 19:2 | 17:.5 15:.5 14 12:2 | 15:1.5 17:.5 20:2 | 17 19 22:2 | 24:3 22 | 19:3 . | 20:1.5 19:.5 17 20 | 19:3 . | 20 22:.5 20:.5 15:2 | 22 24:.5 22:.5 17:2 | 24:2 26 24 | 19:4 | 17 20 24 20 | 19:2 23:2 | 24:4 | .:4','110'],
    ['fiddle',.04,1,'12+19:4 | 15+19:4 | 15+20:4 | 17+22:4 | 19+24:4 | 15+19:4 | 17+20:4 | 11+19:4 | 15+20:4 | 17+22:4 | 19+24:4 | 15+24:4 | 20+24:4 | 19+23:4 | 12+19:4 | 12:4','011']]},
  // Companies ashore: fife and field drum.
  landing:{bpm:104,beats:4,bars:16,mode:[0,2,3,5,7,8,10,11],parts:[
    ['snare',.075,1,'0 0:.5 0:.5 0 0:.5 0:.5 | 0 0:.5 0:.5 0:.25 0:.25 0:.5 0'],
    ['drum',.3,1,'0:2 0:2'],
    ['bow',.055,.7,on(MARCH,n=>`${n} . ${n+7} .`)],
    ['pipe',.055,.9,'24 24:.5 26:.5 27 24 | 22 19 24:2 | 22 22:.5 24:.5 26 22 | 22 17 22:2 | 24 26 27 29 | 31 29:.5 27:.5 24:2 | 26 23 19 23 | 24:3 . | .:4 | .:4 | .:4 | .:4 | .:4 | .:4 | .:4 | .:4'],
    ['horn',.065,1,'.:4 | .:4 | .:4 | .:4 | .:4 | .:4 | .:4 | .:4 | 15 15:.5 17:.5 19 22 | 19:3 17 | 17 17:.5 19:.5 22 17 | 14:3 . | 15 14 12 19 | 17:2 20:2 | 19:2 14 11 | 12:3 .']]},
  // The quay asleep. The tune comes once in four rounds.
  night:{bpm:50,beats:4,bars:8,mode:[0,2,3,5,7,9,10],parts:[
    ['lute',.09,2.6,each('D C F A D F C D',NIGHT)],
    ['ney',.04,1,'19:3 17 | 14:3 . | 15 17 19:2 | 14:4 | 22:2 19:2 | 15:3 17 | 17 14 10:2 | 12:4','0100']]},
  // A dance for the days of the Latin and the northern ports.
  dance:{bpm:318,beats:6,bars:16,mode:[0,2,4,5,7,9,11],parts:[
    ['lute',.075,1.6,each('D D G D A D G A D D G D A A D D',DANCE)],
    ['frame',.2,1,'0:3 12:2 12'],
    ['shake',.04,1,'.:2 0 .:2 0'],
    ['pipe',.065,.9,'12:2 14 16:2 19 | 21:2 19 16:3 | 17:2 19 21:2 24 | 19:5 . | 19 21 19 16:2 14 | 16:2 12 16:3 | 17:2 16 14:2 17 | 14:3 19:3 | 12:2 14 16:2 19 | 21:2 19 16:3 | 24:2 21 17:2 21 | 19:2 16 12:3 | 14:2 16 14:2 11 | 14:3 19:3 | 12:2 12 12:3 | 12:3 .:3','1001'],
    ['fiddle',.055,.9,'24:3 24:2 26 | 28:2 26 24:3 | 26:2 24 21:3 | 19:6 | 23:3 23:2 24 | 24:2 21 19:3 | 21:2 19 17:2 21 | 19:6 | 24:3 24:2 26 | 28:2 26 24:3 | 26:2 29 28:2 26 | 24:2 21 19:3 | 19:2 16 14:3 | 14:2 16 14:2 11 | 12:6 | .:6','0110']]},
  // Behind a painted stage, low enough to read by.
  tale:{bpm:56,beats:4,bars:8,mode:[0,2,3,5,7,8,10,11],parts:[
    ['lute',.06,2.2,each('D B F C G D B A',TALE)],
    ['fiddle',.04,1,'19:3 17 | 15:2 12:2 | 15 17 19 22 | 17:3 14 | 20:2 19 17 | 19:2 15:2 | 20:2 17 15 | 14:2 11:2','110']]}
}
// Which tune a country's harbors play. The first harbor brings its own.
export const HARBORS={latin:'latin',main:'latin',north:'north',muscovy:'north',ottoman:'levant',maghreb:'levant',arabia:'levant',guinea:'africa',swahili:'africa',hind:'india',malabar:'india',
  siam:'isles',malay:'isles',ming:'china',joseon:'china',ryukyu:'japan',japan:'japan'}
export const tuneOf=name=>{ const [kind,country]=name.split(':'); if(!country) return HARBORS[kind]??kind; const home=HARBORS[country]; return ['latin','north'].includes(home)?'dance':home+'Feast' }
// Elsewhere a day of feasting is the harbor's own tune, quicker, without its silences and with more hands on the drums.
for(const id of ['levant','africa','india','isles','china','japan']) {
  const s=SCORES[id]
  SCORES[id+'Feast']={...s,bpm:s.bpm*1.28,parts:[...s.parts.map(([v,l,r,line,passes])=>[v,l,r,line,{'1010':'10','0100':'01'}[passes]]),['frame',.15,1,`0:${s.beats/4} 12:${s.beats/4} 0:${s.beats/4} 12:${s.beats/4}`],['shake',.035,1,`.:${s.beats/4} 0:${s.beats/4} .:${s.beats/4} 0:${s.beats/4}`]]}
}

// Instruments that only these tunes need. t is when, f the pitch in hertz, len seconds.
export function players(ctx,noise) {
  const tone=(type,f,t,end,to,cents=0)=>{ const o=ctx.createOscillator(); o.type=type; o.frequency.value=f; o.detune.value=cents; o.connect(to); o.start(t); o.stop(end); return o }
  const filter=(type,f,q,to)=>{ const b=ctx.createBiquadFilter(); b.type=type; b.frequency.value=f; b.Q.value=q; b.connect(to); return b }
  const shape=(to,t0,...points)=>{ const g=ctx.createGain(); g.gain.setValueAtTime(0,t0); for(const [t,v] of points) g.gain.linearRampToValueAtTime(v,t); g.connect(to); return g }
  const fall=(t,peak,len,to)=>{ const g=ctx.createGain(); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(peak,t+.004); g.gain.exponentialRampToValueAtTime(.0002,t+len); g.connect(to); return g }
  const hiss=(t,len,to)=>{ const s=ctx.createBufferSource(); s.buffer=noise; s.connect(to); s.start(t,Math.random()*3); s.stop(t+len) }
  // A string that is plucked and left to ring: a short burst of noise going round a loop that dulls it a little each time.
  const strings={}
  const string=(kind,high,dull,ring,bright)=>strings[kind+high]??=(()=>{
    const rate=ctx.sampleRate,n=Math.round(rate/(high?587.3:146.83)),b=ctx.createBuffer(1,Math.round(rate*4),rate),d=b.getChannelData(0)
    let last=0,seed=7
    for(let i=0;i<n;i++) { seed=seed*16807%2147483647; const v=seed/1073741823.5-1; last+=(v-last)*bright; d[i]=last }
    if(high) ring**=.35
    // The middle of the burst is taken off so that no string starts with a thump.
    const mean=d.slice(0,n).reduce((a,v)=>a+v,0)/n; for(let i=0;i<n;i++) d[i]-=mean
    for(let i=n;i<d.length;i++) d[i]=ring*((1-dull)*d[i-n]+dull*d[i===n?0:i-n-1])
    let most=0; for(const v of d) most=Math.max(most,Math.abs(v)); for(let i=0;i<d.length;i++) d[i]*=1/most
    return {b,base:rate/(n+dull)}
  })()
  const pluck=(kind,dull,ring,bright,slide=0)=>(t,f,len,to,level)=>{
    const {b,base}=string(kind,f>340,dull,ring,bright),s=ctx.createBufferSource(),end=Math.max(.7,len)
    s.buffer=b
    if(slide) { s.playbackRate.setValueAtTime(f/base*2**(slide/12),t); s.playbackRate.setTargetAtTime(f/base,t,.045) } else s.playbackRate.value=f/base
    s.connect(shape(to,t,[t+.002,level*1.6],[t+end*.6,level*1.3],[t+end,0])); s.start(t); s.stop(t+end)
  }
  const blown=(partials,breath,attack,shiver)=>(t,f,len,to,level)=>{
    const end=t+Math.max(.16,len),g=shape(to,t,[t+Math.min(attack,len*.4),level],[end-Math.min(.12,len*.3),level*.8],[end+.08,0])
    const sway=ctx.createOscillator(),depth=shape(ctx.createGain(),t,[t+.35,0],[t+.9,shiver]); sway.frequency.value=5.1; sway.connect(depth); sway.start(t); sway.stop(end+.1)
    partials.forEach((v,i)=>{ const a=ctx.createGain(); a.gain.value=v; a.connect(g); depth.connect(tone('sine',f*(i+1),t,end+.1,a).detune) })
    const air=ctx.createGain(); air.gain.value=breath; air.connect(g); hiss(t,Math.min(3.9,end-t+.08),filter('bandpass',f*2,1.2,air))
  }
  const metal=(partials,ring)=>(t,f,len,to,level)=>{ for(const [k,v,r] of partials) tone('sine',f*k,t,t+ring*r,fall(t,level*v,ring*r,to)) }
  const beat=(low,high,ring)=>(t,f,len,to,level)=>{
    const deep=f<200,g=fall(t,level*(deep?1:.5),deep?ring:ring*.4,to),o=tone('sine',deep?low:high,t,t+ring,g)
    o.frequency.setValueAtTime((deep?low:high)*1.6,t); o.frequency.exponentialRampToValueAtTime(deep?low:high,t+.06)
    hiss(t,.05,filter('bandpass',deep?500:2400,1,fall(t,level*(deep?.15:.4),.05,to)))
  }
  return {
    oud:pluck('oud',.5,.992,.35),zither:pluck('zither',.3,.9965,.7,.25),sitar:pluck('sitar',.16,.997,.95,-1),drone:pluck('drone',.2,.9985,.8),
    pipe:blown([1,.28,.1,.03],.35,.07,9),ney:blown([1,.5,.22,.12,.05],1.1,.12,14),
    wood:metal([[1,1,1],[3.93,.28,.35],[9.2,.08,.15]],.62),bell:metal([[1,1,1],[2.4,.5,.6]],.3),
    bronze:metal([[1,1,1],[1.006,.6,.9],[2.76,.35,.5],[5.4,.12,.25]],2.6),gong:metal([[1,1,1],[1.012,.8,1],[1.52,.4,.7],[2.03,.3,.6],[2.71,.16,.4]],6),
    frame:beat(78,310,.42),
    shake:(t,f,len,to,level)=>hiss(t,.09,filter('highpass',6200,.7,fall(t,level,.09,to))),
    snare:(t,f,len,to,level)=>{ hiss(t,.16,filter('bandpass',2100,.6,fall(t,level*1.6,.16,to))); tone('triangle',185,t,t+.1,fall(t,level,.1,to)) },
    fiddle:(t,f,len,to,level)=>{
      const end=t+len,g=shape(to,t,[t+Math.min(.11,len*.35),level],[end-Math.min(.1,len*.3),level*.85],[end+.09,0]),body=filter('peaking',1150,1,filter('lowpass',Math.min(5200,f*7),.4,g))
      body.gain.value=4
      const sway=ctx.createOscillator(),depth=shape(ctx.createGain(),t,[t+.25,0],[t+.7,11]); sway.frequency.value=5.6; sway.connect(depth); sway.start(t); sway.stop(end+.1)
      for(const c of [-4,4]) depth.connect(tone('sawtooth',f,t,end+.1,body,c).detune)
    },
    horn:(t,f,len,to,level)=>{
      const end=t+len,g=shape(to,t,[t+Math.min(.05,len*.3),level],[end-Math.min(.08,len*.3),level*.75],[end+.07,0]),q=filter('lowpass',f*2,.8,g)
      q.frequency.setValueAtTime(f*1.4,t); q.frequency.linearRampToValueAtTime(f*5,t+.09); q.frequency.linearRampToValueAtTime(f*3,end)
      for(const c of [-5,5]) tone('sawtooth',f,t,end+.08,q,c)
    }
  }
}
