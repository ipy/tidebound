// Builds the playable site into dist: one minified script per page, styles inside the page,
// one text file per language, the painted atlas and the fonts. Nothing is fetched from elsewhere.
import {build} from 'esbuild'
import {cpSync,mkdirSync,readFileSync,readdirSync,rmSync,writeFileSync} from 'node:fs'
import {catalog} from '../ui/text.mjs'

rmSync('dist',{force:true,recursive:true})
for(const dir of ['text','fonts','licenses','fittings']) mkdirSync('dist/'+dir,{recursive:true})
const common={bundle:true,minify:true,format:'esm',target:'es2022',legalComments:'none',logLevel:'warning'}
// The open sea and the chart are parts of their own, fetched after the first harbor appears.
await build({...common,entryPoints:{app:'ui/app.mjs'},splitting:true,chunkNames:'part-[name]-[hash]',outdir:'dist'})
// Time away runs in a worker, which cannot share the page's parts.
await build({...common,entryPoints:{away:'ui/away.mjs'},outdir:'dist'})
await build({...common,entryPoints:{console:'ui/console.mjs'},outdir:'dist'})
const styles=await build({...common,entryPoints:{app:'ui/style.css',console:'ui/console.css'},outdir:'dist',external:['*.woff2','*.svg','*.webp'],write:false})
const css=name=>styles.outputFiles.find(f=>f.path.endsWith(name+'.css')).text.trim()
function page(file,name,source,sheet) {
  let html=readFileSync(file,'utf8')
  const swap=(from,to)=>{ if(html.split(from).length!==2) throw Error(`${file} needs exactly one ${from}`); html=html.replace(from,()=>to) }
  swap(`<link rel="stylesheet" href="./ui/${sheet}">`,`<style>${css(name)}</style>`)
  swap(`./ui/${source}`,`./${name}.js`)
  writeFileSync('dist/'+file,html.replace(/\n(?=<)/g,''))
}
page('index.html','app','app.mjs','style.css')
page('console.html','console','console.mjs','console.css')
for(const [lang,table] of Object.entries(catalog)) writeFileSync(`dist/text/${lang}.json`,JSON.stringify(table))
cpSync('ui/paint.webp','dist/paint.webp')
cpSync('ui/pictures.webp','dist/pictures.webp')
cpSync('ui/fittings','dist/fittings',{recursive:true})
cpSync('ui/harbor.svg','dist/harbor.svg')
for(const file of readdirSync('ui/fonts')) cpSync('ui/fonts/'+file,file.endsWith('.txt')?'dist/licenses/'+file:'dist/fonts/'+file)
cpSync('node_modules/three/LICENSE','dist/licenses/three-license.txt')
