import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {district} from '../ui/paint.mjs'
import {town} from '../ui/town.mjs'
import {vessel,pier} from '../ui/ship.mjs'
import {languages} from '../ui/languages.mjs'
import {PORT_IDS,HULLS,BUILDINGS} from '../sim/region/data.mjs'
import {OPENING,RESERVED,CELLS} from '../sim/region/ground.mjs'

const files=readdirSync('dist',{recursive:true,withFileTypes:true}).filter(f=>f.isFile()).map(f=>(f.parentPath+'/'+f.name).slice(5)).sort()
const parts=files.filter(f=>/^part-[\w-]+\.js$/.test(f))
assert.equal(parts.filter(f=>/^part-(sea|chart)-/.test(f)).length,2,'the open sea and the chart come later')
assert.deepEqual(files,[...parts,'app.js','away.js','console.html','console.js','index.html','harbor.svg','paint.webp','pictures.webp',
  ...['board','frame','held','key','medal','order','rail','stud'].map(f=>`fittings/${f}.webp`),
  ...['garamond','garamond-bold','fell','cinzel'].map(f=>`fonts/${f}.woff2`),...['garamond','fell','cinzel','three'].map(f=>`licenses/${f}-license.txt`),
  ...Object.keys(languages).map(l=>`text/${l}.json`)].sort())
const read=file=>readFileSync('dist/'+file)
// Every address a page names must be a file of this build.
for(const page of ['index.html','console.html']) for(const [,path] of read(page).toString().matchAll(/(?:src|href)="\.\/([^"]+)"|url\("?\.?\/?([\w/.-]+)"?\)/g)) if(path) assert.ok(files.includes(path),`${page} names ${path}`)
// The page must run offline from its own files. A model address is the owner's to add.
for(const file of ['index.html','app.js',...parts]) for(const [url] of read(file).toString().matchAll(/https?:\/\/[\w.-]+/g)) assert.match(url,/^http:\/\/www\.w3\.org$/,`${file} names ${url}`)
// What one player downloads before the first harbor appears, compressed the way a web server sends it.
const weigh=list=>list.reduce((n,f)=>n+(/webp|woff2/.test(f)?read(f).length:gzipSync(read(f)).length),0)
for(const lang of Object.keys(languages)) {
  // Code the page needs at once. The sea and its chart lettering follow after the first harbor.
  const code=['app.js',...parts.filter(f=>new RegExp(`(from|import)\\s*"\\./${f}"`).test(read('app.js').toString()))]
  const latin=!/^(zh|ja)/.test(lang),total=weigh(['index.html',...code,'paint.webp','pictures.webp',...files.filter(f=>f.startsWith('fittings/')),`text/${lang}.json`,...latin?files.filter(f=>f.endsWith('woff2')&&!f.includes('fell')):[]])
  console.log(lang,Math.round(total/1024),'KB to first play')
  assert.ok(total<752*1024,`${lang} download is ${total} bytes`)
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
const layouts=new Set()
for (const port of PORT_IDS) {
  const kinds=Object.keys(BUILDINGS).filter(b=>b!=='berth')
  const cells=[...Array(CELLS).keys()].filter(i=>!RESERVED.has(i)&&!OPENING[port].steps.includes(i))
  for(const done of [true,false]) {
    const works=kinds.map((type,n)=>({type,lot:cells[n*5%cells.length],done,share:.5}))
    const {terrain,anchors}=town(port,{bustle:3,works,houses:OPENING[port].houses.filter(i=>!works.some(w=>w.lot===i))})
    const {batches}=district(anchors)
    const names=new Set([...terrain.map(mesh=>mesh.name),...batches.map(b=>b.action)])
    for(const name of ['town','market','log',...works.map(w=>'cell'+w.lot)]) assert.ok(names.has(name),`${port} lacks ${name}`)
    for(const {uv,xyz,rgb} of batches) {
      assert.ok(uv.length && uv.length%12===0 && uv.every(n=>n>0&&n<1))
      assert.equal(xyz.length,uv.length*1.5)
      assert.equal(rgb.length,xyz.length)
      assert.ok(xyz.every(Number.isFinite))
      for(let i=0;i<uv.length;i+=12) assert.ok(uv[i+2]>uv[i] && uv[i+5]>uv[i+1])
    }
    if(done) {
      layouts.add(JSON.stringify(anchors.map(a=>[a.kind,Math.round(a.x),Math.round(a.z)])))
      console.log(port,terrain.reduce((n,m)=>n+count(m),0),'solid triangles and',anchors.length,'painted instances')
    }
  }
}
assert.equal(layouts.size,PORT_IDS.length,'each port has its own layout')
console.log(Object.keys(HULLS).map(h=>`${h} ${count(vessel(h,0xffffff))}`).join(', '),'triangles, pier',count(pier()))
