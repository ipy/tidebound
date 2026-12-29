// Serves the built site for a look on this machine. Any static host does the same job for players.
import {createServer} from 'node:http'
import {readFileSync,readdirSync} from 'node:fs'
import {gzipSync} from 'node:zlib'

const TYPES={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',json:'application/json; charset=utf-8',svg:'image/svg+xml',webp:'image/webp',woff2:'font/woff2',txt:'text/plain; charset=utf-8'}
const port=Number(process.env.PORT||4173),site='dist'
// Only files that are in the site can be asked for.
const files=new Map(readdirSync(site,{recursive:true,withFileTypes:true}).filter(f=>f.isFile()).map(f=>{
  const path=f.parentPath.replaceAll('\\','/')+'/'+f.name,type=TYPES[path.split('.').pop()]
  if(!type) throw Error('No content type for '+path)
  const body=readFileSync(path)
  return [path.slice(site.length),{type,body,packed:/text|json|svg/.test(type)?gzipSync(body):null}]
}))
createServer((request,response)=>{
  const path=new URL(request.url,'http://site').pathname,file=files.get(path==='/'?'/index.html':path)
  if(!file) { response.writeHead(404,{'content-type':TYPES.txt}); return response.end('Not found') }
  const packed=file.packed&&/\bgzip\b/.test(request.headers['accept-encoding']??'')
  response.writeHead(200,{'content-type':file.type,'cache-control':'no-cache',vary:'accept-encoding',...packed&&{'content-encoding':'gzip'}})
  response.end(request.method==='HEAD'?undefined:packed?file.packed:file.body)
}).listen(port,'127.0.0.1',()=>console.log(`Tidebound is at http://127.0.0.1:${port}/`))
