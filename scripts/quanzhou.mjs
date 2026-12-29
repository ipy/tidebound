import {execFileSync} from 'node:child_process'
import {mkdirSync,mkdtempSync,rmdirSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

const briefs=JSON.parse(readFileSync('art/buildings/quanzhou.json','utf8'))
const style=readFileSync('art/buildings/minnan.txt','utf8').trim()
const lock=join(tmpdir(),'sailing-draw-things.lock')
const dir=mkdtempSync(join(tmpdir(),'quanzhou-'))
console.log(dir)
mkdirSync(lock)
try {
  for(const id of process.argv.slice(2)) {
    const [seed,subject]=briefs[id]
    const prompt=style.replace(/A compact.*?Beautiful/,subject+' Long front facing slightly left, narrow right side visible. Beautiful')
    execFileSync('draw-things-cli',['generate','--model','z_image_turbo_1.0_q8p.ckpt','--offline','--no-download-missing',
      '--disable-preview','--steps','8','--cfg','1','--width','640','--height','640','--seed',String(seed),
      '--config-json','{"batchCount":1,"batchSize":1}','--prompt',prompt,'--output',join(dir,id+'.png')],{stdio:'inherit'})
  }
} finally { rmdirSync(lock) }
