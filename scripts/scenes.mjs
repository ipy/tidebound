// Renders the pictures of art/moments.mjs and art/sights.mjs into ui/scenes, one file each. Needs Playwright. Run it when a picture or a thing in it changes:
// node scripts/scenes.mjs [ids…] [--review sheet.png]
import {createRequire} from 'node:module'
import {execSync} from 'node:child_process'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {build} from 'esbuild'
const require=createRequire(import.meta.url)
const {chromium}=(()=>{ try { return require('playwright') } catch { return require(execSync('npm root -g').toString().trim()+'/playwright') } })()
const args=process.argv.slice(2),cut=args.indexOf('--review'),review=cut<0?null:args.splice(cut,2)[1]
// --draft leaves out the brush, to judge a composition quickly.
const sketch=args.indexOf('--draft'),draft=sketch>=0&&Boolean(args.splice(sketch,1))
const {outputFiles:[code]}=await build({stdin:{resolveDir:process.cwd(),contents:`import {studio} from './art/studio.mjs'
import {MOMENTS} from './art/moments.mjs'
import {SIGHTS} from './art/sights.mjs'
import {STAGES,ready} from './art/stages.mjs'
import {brush} from './art/brush.mjs'
const all={...MOMENTS,...SIGHTS,...STAGES},sizeOf=id=>MOMENTS[id]?[352,424]:STAGES[id]?[1280,720]:[720,268]
let paint,draft=${draft}
async function draw(d,id,x,y) { if(!paint) { await ready(); paint=await studio(draft?1:1.5) } if(!all[id]) throw Error('No picture '+id); const [W,H]=sizeOf(id),k=STAGES[id]?(draft?1:2):3,c=document.createElement('canvas'),e=c.getContext('2d',{willReadFrequently:true}); c.width=W*k; c.height=H*k; e.imageSmoothingQuality='high'; e.drawImage(paint(all[id],c.width,c.height),0,0,c.width,c.height)
  if(draft) { d.drawImage(c,x,y,W,H); return }
  const seen=e.getImageData(0,0,c.width,c.height); e.putImageData(new ImageData(brush(seen.data,c.width,c.height,all[id].brush),c.width,c.height),0,0); d.imageSmoothingQuality='high'; d.drawImage(c,x,y,W,H) }
window.ids=()=>Object.keys(all)
window.paint=async id=>{ const c=document.createElement('canvas'); [c.width,c.height]=sizeOf(id); await draw(c.getContext('2d',{alpha:false}),id,0,0); return c.toDataURL('image/webp',.82) }
window.sheet=async ids=>{ const [W,H]=sizeOf(ids[0]),cols=Math.min(W>500?2:5,ids.length),c=document.createElement('canvas'); c.width=W*cols; c.height=H*Math.ceil(ids.length/cols); const d=c.getContext('2d'); for(const [i,id] of ids.entries()) await draw(d,id,i%cols*W,Math.floor(i/cols)*H); return c.toDataURL() }`},bundle:true,format:'iife',write:false,define:{'import.meta.url':'"http://ui.local/index.html"'}})
const browser=await chromium.launch(),page=await browser.newPage()
page.on('pageerror',e=>{ throw e }); page.on('console',m=>{ if(m.type()==='error') throw Error(m.text()) })
await page.route('http://ui.local/**',route=>{ const name=new URL(route.request().url()).pathname; return route.fulfill(name==='/index.html'?{contentType:'text/html',body:'<!doctype html><link rel="icon" href="data:,">'}:{contentType:'image/webp',body:readFileSync('ui'+name)}) })
await page.goto('http://ui.local/index.html'); await page.addScriptTag({content:code.text})
const ids=args.length?args:await page.evaluate(()=>window.ids()),bytes=url=>Buffer.from(url.split(',')[1],'base64')
if(review) writeFileSync(review,bytes(await page.evaluate(a=>window.sheet(a),ids)))
else {
  mkdirSync('ui/scenes',{recursive:true})
  for(const id of ids) { const b=bytes(await page.evaluate(a=>window.paint(a),id)); writeFileSync(`ui/scenes/${id}.webp`,b); console.log(id,(b.length/1024).toFixed(1)+' KB') }
}
await browser.close()
