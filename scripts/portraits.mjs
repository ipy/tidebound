import {execFileSync} from 'node:child_process'
import {mkdirSync,mkdtempSync,renameSync,readFileSync,rmdirSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

const cast=JSON.parse(readFileSync('art/portraits/cast.json','utf8'))
const style=readFileSync('art/portraits/style.txt','utf8').trim()
const ids=process.argv.slice(2)
if(!ids.length || ids.some(id=>!Object.hasOwn(cast,id))) throw Error('Specify character IDs from art/portraits/cast.json')
const dir='art/portraits/staging'
mkdirSync(dir,{recursive:true})
const lock=join(tmpdir(),'sailing-draw-things.lock')
mkdirSync(lock)
try {
  for(const id of ids) {
    const [seed,subject]=cast[id]
    const run=mkdtempSync(dir+'/'+id+'-'), path=run+'/'+id
    console.log('Painting',id,seed)
    writeFileSync(path+'.txt',style+'\n'+subject+'\n')
    execFileSync('draw-things-cli',['generate','--model','z_image_turbo_1.0_q8p.ckpt','--offline','--no-download-missing',
      '--disable-preview','--steps','8','--cfg','1','--width','640','--height','768','--seed',String(seed),
      '--config-json','{"batchCount":1,"batchSize":1}','--prompt-file',path+'.txt','--output',path+'.png'],{stdio:'inherit'})
    // The first story opens automatically at Zara.
    const options=id==='ante'?['-define','webp:method=6','-quality','44']:['-quality','90']
    execFileSync('magick',[path+'.png','-resize','320x384','-strip',...options,path+'.webp'])
    for(const ext of ['txt','png','webp']) renameSync(path+'.'+ext,dir+'/'+id+'.'+ext)
    rmdirSync(run)
  }
} finally {
  rmdirSync(lock)
}
