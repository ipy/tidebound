import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {portraitIds,MEETINGS,SIGHTS,STAGES} from '../ui/faces.mjs'
import {porters,shift} from '../ui/porters.mjs'
import {crowd} from '../ui/figures.mjs'
import {FOLK} from '../ui/streets.mjs'
import {district} from '../ui/paint.mjs'
import {town,reachAbroad,sketch,spotOf,precinct} from '../ui/town.mjs'
import {designs,house} from '../ui/dwellings.mjs'
import {kit} from '../ui/kit.mjs'
import {sculptor} from '../ui/sculpt.mjs'
import {SIDE,NEAR,LAYER} from '../ui/skins.mjs'
import {vessel,pier} from '../ui/ship.mjs'
import {languages} from '../ui/languages.mjs'
import {MATES,MATE_IDS,PORT_IDS,PORTS,HULLS,BUILDINGS,COMMON_WORKS} from '../sim/region/data.mjs'
import {OPENING,RESERVED,CELLS,cell} from '../sim/region/ground.mjs'

const files=readdirSync('dist',{recursive:true,withFileTypes:true}).filter(f=>f.isFile()).map(f=>(f.parentPath+'/'+f.name).slice(5)).sort()
const parts=files.filter(f=>/^part-[\w-]+\.js$/.test(f))
assert.equal(parts.filter(f=>/^part-(sea|chart)-/.test(f)).length,2,'the open sea and the chart come later')
assert.deepEqual(files,[...parts,'app.js','away.js','index.html','harbor.svg','skins.webp','skins-far.webp','tower.webp','paint.webp','pictures.webp','hulls.webp',
  ...portraitIds.map(id=>`portraits/${id}.webp`),...[...MEETINGS,...SIGHTS,...STAGES].map(id=>`scenes/${id}.webp`),
  ...['board','frame','held','key','medal','order','rail','stud'].map(f=>`fittings/${f}.webp`),
  ...['garamond','garamond-bold','fell','cinzel'].map(f=>`fonts/${f}.woff2`),...['garamond','fell','cinzel','three'].map(f=>`licenses/${f}-license.txt`),
  ...Object.keys(languages).flatMap(l=>[`text/${l}.json`,`text/${l}-tales.json`])].sort())
const read=file=>readFileSync('dist/'+file)
const cast=JSON.parse(readFileSync('art/portraits/cast.json','utf8'))
assert.deepEqual(Object.keys(cast).sort(),[...portraitIds].sort())
// Portraits are requested by the dialogue or guild, never preloaded.
for(const [id,[seed,brief]] of Object.entries(cast)) assert.ok(Number.isSafeInteger(seed)&&seed>=0&&typeof brief==='string'&&brief.trim(),id)
for(const id of portraitIds) {
  const bytes=read(`portraits/${id}.webp`)
  assert.equal(bytes.toString('ascii',8,16),'WEBPVP8 ',id)
  assert.equal(bytes.readUInt16LE(26)&0x3fff,320,id)
  assert.equal(bytes.readUInt16LE(28)&0x3fff,384,id)
  assert.ok(bytes.length<=64*1024,id)
}
for(const [ids,w,h] of [[MEETINGS,352,424],[SIGHTS,720,268],[STAGES,1280,720]]) for(const id of ids) {
  const bytes=read(`scenes/${id}.webp`)
  // A browser writes the extended header, where the size less one stands in three bytes.
  assert.equal(bytes.toString('ascii',8,16),'WEBPVP8X',id)
  assert.deepEqual([bytes.readUIntLE(24,3)+1,bytes.readUIntLE(27,3)+1],[w,h],id)
  assert.ok(bytes.length<=(w===1280?150:48)*1024,id)
}
// Every address a page names must be a file of this build.
for(const page of ['index.html']) for(const [,path] of read(page).toString().matchAll(/(?:src|href)="\.\/([^"]+)"|url\("?\.?\/?([\w/.-]+)"?\)/g)) if(path) assert.ok(files.includes(path),`${page} names ${path}`)
// The page must run offline from its own files. A model address is the owner's to add.
for(const file of ['index.html','app.js',...parts]) for(const [url] of read(file).toString().matchAll(/https?:\/\/[\w.-]+/g)) assert.match(url,/^http:\/\/www\.w3\.org$/,`${file} names ${url}`)
// What one player downloads before the first harbor appears, compressed the way a web server sends it.
const weigh=list=>list.reduce((n,f)=>n+(/webp|woff2/.test(f)?read(f).length:gzipSync(read(f)).length),0)
for(const lang of Object.keys(languages)) {
  // Code the page needs at once. The sea and its chart lettering follow after the first harbor.
  const code=['app.js',...parts.filter(f=>new RegExp(`(from|import)\\s*"\\./${f}"`).test(read('app.js').toString()))]
  const latin=!/^(zh|ja)/.test(lang),total=weigh(['index.html',...code,'paint.webp','skins.webp','pictures.webp','portraits/ante.webp',...files.filter(f=>f.startsWith('fittings/')),`text/${lang}.json`,...latin?files.filter(f=>f.endsWith('woff2')&&!f.includes('fell')):[]])
  console.log(lang,Math.round(total/1024),'KB to first play')
  assert.ok(total<790*1024,`${lang} download is ${total} bytes`)
}
const triangles = mesh => {
  const {position,color,normal} = mesh.geometry.attributes
  for(const attr of [position,color,normal]) {
    assert.equal(attr.count,position.count)
    assert.ok(attr.array.every(Number.isFinite))
  }
  assert.equal(position.count%3,0)
  assert.ok(position.count>0)
  return position.count/3
}
const count=object=>{ let n=0; object.traverse(o=>{ if(o.isMesh) n+=triangles(o) }); return n }
// The civic model is a separate regional download. Count the shipped geometry too.
const {towers}=await import('../dist/'+parts.find(f=>f.startsWith('part-towers-')))
const precincts={},terrace=spotOf(cell(1,1))
for(const port of ['quanzhou','nanjing']) {
  const {xyz,uv,rgb}=towers(precinct,port)
  precincts[port]=xyz.length/9
  assert.ok(xyz.length>0 && xyz.length%9===0 && xyz.every(Number.isFinite))
  assert.ok(rgb.length===xyz.length && rgb.every(v=>Number.isFinite(v)&&v>=0))
  assert.ok(uv.length*1.5===xyz.length && uv.every(v=>v>0&&v<1))
  const bounds=axis=>xyz.filter((_,i)=>i%3===axis)
  assert.ok(Math.min(...bounds(1))>=.75 && Math.max(...bounds(1))<16)
  for(const c of [0,1,2]) assert.ok(RESERVED.has(cell(1,c)))
  assert.ok(bounds(0).every(x=>Math.abs(x-terrace.x)<5.7*1.5))
  assert.ok(bounds(2).every(z=>z>terrace.z-3 && z<terrace.z+1.48-.57/2))
  for(const side of port==='quanzhou'?[-1,1]:[-1]) {
    const base=bounds(0).filter((x,i)=>xyz[i*3+1]===precinct.y && (x-terrace.x)*side>2)
    assert.ok(base.length && base.every(x=>Math.abs(x-terrace.x)<7.5))
  }
}
const skin=read('tower.webp')
assert.equal(skin.toString('ascii',8,16),'WEBPVP8 ')
for(const offset of [26,28]) assert.equal(skin.readUInt16LE(offset)&0x3fff,384)
const layouts=new Set()
let most=0
await reachAbroad()
// The swatches every building is painted with.
const depth=Object.keys(LAYER).length
for(const [file,layers,most] of [['skins.webp',NEAR,120],['skins-far.webp',depth-NEAR,160]]) {
  const bytes=read(file)
  assert.equal(bytes.toString('ascii',8,16),'WEBPVP8 ',file)
  assert.deepEqual([bytes.readUInt16LE(26)&0x3fff,bytes.readUInt16LE(28)&0x3fff],[SIDE,SIDE*layers],file)
  assert.ok(bytes.length<=most*1024,file)
}
// Every design fits its plot, names real swatches, and keeps to its share of triangles.
const {HOMES}=await import('../ui/homes.mjs'),skins=mesh=>{ const {array}=mesh.geometry.attributes.skin; for(let i=2;i<array.length;i+=4) if(!(array[i]>=0&&array[i]<depth)) assert.fail('missing swatch') }
const sizes=[]
for(const style of ['painted',...Object.keys(HOMES)]) for(let v=0;v<designs(style);v++) {
  const s=sculptor(kit(5,{still:true})); house(s,style,v,0,0,0)
  const mesh=s.finish('home'),n=triangles(mesh); skins(mesh); mesh.geometry.computeBoundingBox()
  const {min,max}=mesh.geometry.boundingBox
  assert.ok(n<=3000,`${style} ${v} has ${n} triangles`); sizes.push(n)
  assert.ok(max.x-min.x<=6&&max.z-min.z<=5.4&&min.y>-.6&&max.y<9,`${style} ${v} spans ${[max.x-min.x,max.y,max.z-min.z].map(q=>q.toFixed(1))}`)
}
console.log(sizes.length,'house designs of',Math.min(...sizes),'to',Math.max(...sizes),'triangles')
// What a captain carries over the ground is what stands there afterwards.
for(const port of ['quanzhou','zara','hirado']) for(const type of ['homes','warehouse','press']) {
  const lot=OPENING[port].houses[0],built=town(port,{works:[{type,lot,done:true}]}).terrain.find(m=>m.name==='cell'+lot)
  assert.deepEqual(sketch(port,type,lot).geometry.attributes.position.array,built.geometry.attributes.position.array)
}
// The townspeople who walk about, all of them at once.
const streets=triangles(crowd(FOLK.map(({role})=>({role,coast:'west'})),23,{coarse:.48}))
// With the companion who may have settled there.
const guestIn=port=>{ const id=MATE_IDS.find(id=>MATES[id].parts[2].at===port); return id?{id,role:MATES[id].role,home:MATES[id].home}:null }
for (const port of PORT_IDS) {
  // Whatever this port allows, with a row of every rank.
  const kinds=[...Object.keys(BUILDINGS).filter(b=>b!=='berth'&&(COMMON_WORKS.includes(b)||PORTS[port].yards.includes(b))),'homes','homes'],rank=(type,n)=>type==='homes'&&n>=kinds.length-2?n-kinds.length+3:0
  const cells=[...Array(CELLS).keys()].filter(i=>!RESERVED.has(i)&&!OPENING[port].steps.includes(i))
  for(const done of [true,false]) {
    const works=kinds.map((type,n)=>({type,rank:rank(type,n),lot:cells[n*5%cells.length],done,share:.5}))
    const {terrain,houses,anchors,folk,coast}=town(port,{bustle:3,works,guest:guestIn(port),houses:OPENING[port].houses.filter(i=>!works.some(w=>w.lot===i))})
    const batches=district(anchors)
    terrain.forEach(skins)
    if(OPENING[port].houses.length) assert.ok(houses.some(m=>m.userData.cells.some(i=>OPENING[port].houses.includes(i))),port+' lacks houses')
    const names=new Set([...terrain.map(mesh=>mesh.name),...batches.map(b=>b.action)])
    for(const name of ['town','market','log',...works.map(w=>'cell'+w.lot)]) assert.ok(names.has(name),`${port} lacks ${name}`)
    for(const {uv,xyz,rgb,cells,rock} of batches) {
      assert.ok(uv.length && uv.length%12===0 && uv.every(n=>n>0&&n<1))
      assert.equal(xyz.length,uv.length*1.5)
      assert.equal(rgb.length,xyz.length)
      assert.ok(xyz.every(Number.isFinite))
      assert.equal(cells.length,xyz.length/9,'one pick target per triangle')
      if(rock) {
        // Reef UVs wrap around individual boulders, not rectangular sprites.
        for(let i=0;i<xyz.length;i+=9) {
          const [a,b,c,d,e,f,g,h,j]=xyz.slice(i,i+9)
          const area=Math.hypot((e-b)*(j-c)-(f-c)*(h-b),(f-c)*(g-a)-(d-a)*(j-c),(d-a)*(h-b)-(e-b)*(g-a))
          assert.ok(area>1e-8,port+' collapsed reef face')
        }
      } else {
        for(let i=0;i<uv.length;i+=12) {
          assert.ok(uv[i+2]>uv[i] && uv[i+5]>uv[i+3] && uv[i+11]>uv[i+1])
        }
      }
    }
    if(done) {
      layouts.add(JSON.stringify(anchors.map(a=>[a.kind,Math.round(a.x),Math.round(a.z)])))
      const people=triangles(crowd(folk.map(p=>({...p,coast})),3))+streets
      const solid=people+terrain.reduce((n,m)=>n+count(m),precincts[port]??0),lived=houses.reduce((n,m)=>n+triangles(m)*m.count,0)
      most=Math.max(most,solid+lived)
      console.log(port,solid,'+',lived,'solid triangles and',anchors.length,'painted trees and rocks')
    }
  }
}
const crewCost=porters('west',3,.77,shift()).meshes.filter(m=>m.name!=='shadows').reduce((n,m)=>n+triangles(m)*(m.isInstancedMesh?m.count:1),0)
most+=crewCost
console.log('fullest port',most,'triangles including',crewCost,'for the busiest crew')
assert.ok(most<=310000,'too many triangles in a port')
assert.equal(layouts.size,PORT_IDS.length,'each port has its own layout')
console.log(Object.keys(HULLS).map(h=>`${h} ${count(vessel(h,0xffffff))}`).join(', '),'triangles, pier',count(pier()))
