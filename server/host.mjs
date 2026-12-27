// Runs one shared world for two to four captains and serves the built game beside it. See docs/shared-waters.md.
import {createServer} from 'node:http'
import {createHash,randomBytes,timingSafeEqual} from 'node:crypto'
import {readFileSync,writeFileSync,renameSync,existsSync,readdirSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
import {fileURLToPath} from 'node:url'
import {createAuthority,found} from '../sim/region/authority.mjs'
import {changes} from '../sim/region/wire.mjs'

const TYPES={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',json:'application/json; charset=utf-8',svg:'image/svg+xml',webp:'image/webp',woff2:'font/woff2',txt:'text/plain; charset=utf-8'}
const MOST=64*1024,BEAT=100,SAVE=60_000
const hash=text=>createHash('sha256').update(text).digest()

export function openWorld(file,{names,rivalry=1,seed=randomBytes(4).readUInt32LE()>>>1}) {
  if(existsSync(file)) return JSON.parse(readFileSync(file,'utf8'))
  if(names.length<2||names.length>4||names.some(n=>!n.trim()||n.length>24)) throw Error('CAPTAINS needs two to four names of at most 24 letters, separated by commas')
  if(![0,1,2,3].includes(rivalry)) throw Error('RIVALRY is 0, 1, 2 or 3')
  const saved=found(seed,names.map(n=>n.trim()),rivalry)
  return {...saved,secrets:Object.fromEntries(saved.world.seats.map(s=>[s.id,randomBytes(24).toString('base64url')]))}
}
export function createHost({file,site,...options}) {
  const {secrets,...saved}=openWorld(file,options),authority=createAuthority(saved),keys=Object.entries(secrets).map(([seat,secret])=>[seat,hash(secret)])
  const files=new Map(site?readdirSync(site,{recursive:true,withFileTypes:true}).filter(f=>f.isFile()).map(f=>{
    const path=f.parentPath+'/'+f.name,body=readFileSync(path),type=TYPES[path.split('.').pop()]??'application/octet-stream',small=/text|json|svg/.test(type)
    return ['/'+path.slice(site.length).replace(/^\/+/,''),{type,body,packed:small?gzipSync(body):null}]
  }):[])
  const streams=new Set()
  let stored='',last=Date.now(),savedAt=Date.now()
  // The new file is complete before it takes the place of the old one.
  const save=()=>{ const text=JSON.stringify({...authority.save(),secrets}); if(text===stored) return; writeFileSync(file+'.new',text,{mode:0o600}); renameSync(file+'.new',file); stored=text }
  save()
  const seatOf=request=>{
    const given=hash(/^Bearer ([\w-]{16,64})$/.exec(request.headers.authorization??'')?.[1]??'')
    let seat=null
    for(const [id,key] of keys) if(timingSafeEqual(key,given)) seat=id
    return seat
  }
  const tell=(s,force)=>{
    // A reader that has fallen behind gets everything that changed at once when it catches up.
    if(s.response.writableNeedDrain) return
    const clock=authority.clock(s.seat),text=JSON.stringify(clock)
    if(!force&&text===s.clock) return
    const fresh=clock.revision!==s.revision?changes(authority.view(s.seat),s.sent):{set:{},drop:[]}
    s.clock=text; s.revision=clock.revision
    s.response.write(JSON.stringify({protocolVersion:1,clock,...fresh})+'\n')
  }
  const tellAll=()=>{ for(const s of streams) tell(s) }
  const answer=(response,status,body)=>{ response.writeHead(status,{'content-type':TYPES.json,'cache-control':'no-store'}); response.end(JSON.stringify(body)) }
  const server=createServer((request,response)=>{
    const path=new URL(request.url,'http://host').pathname
    response.setHeader('x-content-type-options','nosniff'); response.setHeader('referrer-policy','no-referrer')
    if(path==='/sea/stream'||path==='/sea/command') {
      const seat=seatOf(request)
      if(!seat) return answer(response,401,{reason:'authority'})
      if(path==='/sea/stream') {
        if(request.method!=='GET') return answer(response,405,{reason:'input'})
        response.writeHead(200,{'content-type':'application/x-ndjson','cache-control':'no-store','x-accel-buffering':'no'})
        const s={seat,response,sent:new Map(),revision:0,clock:''}
        authority.enter(seat); streams.add(s)
        const leave=()=>{ if(streams.delete(s)) { authority.leave(seat); tellAll() } }
        response.on('close',leave); response.on('error',leave)
        tell(s,true); return tellAll()
      }
      if(request.method!=='POST') return answer(response,405,{reason:'input'})
      let size=0
      const chunks=[]
      request.on('data',c=>{ size+=c.length; if(size<=MOST) chunks.push(c) })
      request.on('end',()=>{
        if(size>MOST) return answer(response,413,{reason:'input'})
        let message
        try { message=JSON.parse(Buffer.concat(chunks)) } catch { return answer(response,400,{reason:'input'}) }
        const said=authority.handle(seat,message)
        // A payment is on disk before it is confirmed, so that a restart cannot forget it.
        if(said.accepted&&!['pace','stance'].includes(message.kind)) save()
        answer(response,200,said); tellAll()
      })
      return
    }
    const f=files.get(path==='/'?'/index.html':path)
    if(!f||!['GET','HEAD'].includes(request.method)) { response.writeHead(404); return response.end() }
    const packed=f.packed&&/\bgzip\b/.test(request.headers['accept-encoding']??'')
    response.writeHead(200,{'content-type':f.type,'cache-control':'no-cache','vary':'accept-encoding',...packed?{'content-encoding':'gzip'}:{}})
    response.end(request.method==='HEAD'?undefined:packed?f.packed:f.body)
  })
  const timer=setInterval(()=>{
    const now=Date.now()
    authority.pass(now-last); last=now
    tellAll()
    if(now-savedAt>SAVE) { savedAt=now; save() }
  },BEAT)
  const pulse=setInterval(()=>{ for(const s of streams) if(!s.response.writableNeedDrain) s.response.write('\n') },15_000)
  return {server,authority,secrets,save,names:authority.seats(),
    close() { clearInterval(timer); clearInterval(pulse); save(); for(const s of streams) s.response.end(); server.closeAllConnections(); return new Promise(done=>server.close(done)) }}
}

if(process.argv[1]===fileURLToPath(import.meta.url)) {
  const {PORT='4180',HOST='127.0.0.1',CAPTAINS='',WORLD='shared-world.json',RIVALRY='1'}=process.env,site=fileURLToPath(new URL('../dist',import.meta.url))
  if(!existsSync(site+'/index.html')) { console.error('Build the game first: npm run build'); process.exit(1) }
  let host
  try { host=createHost({file:WORLD,site,names:CAPTAINS.split(',').filter(Boolean),rivalry:Number(RIVALRY)}) }
  catch(e) { console.error(e.message==='version'?`${WORLD} was written by another version of the game`:e.message); process.exit(1) }
  host.server.on('error',e=>{ console.error(e.message); process.exit(1) })
  host.server.listen(Number(PORT),HOST,()=>{
    console.log(`The world is kept in ${WORLD}. Each link is one captain's key.`)
    for(const {id,name} of host.names) console.log(`${name}: http://${HOST.includes(':')?`[${HOST}]`:HOST}:${PORT}/#seat=${host.secrets[id]}`)
  })
  for(const signal of ['SIGINT','SIGTERM']) process.on(signal,()=>host.close().then(()=>process.exit(0)))
}
