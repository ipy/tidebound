import {execFileSync} from 'node:child_process'
import {mkdirSync,mkdtempSync,rmdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

const lock=join(tmpdir(),'sailing-draw-things.lock')
const dir=mkdtempSync(join(tmpdir(),'minnan-'))
console.log(dir)
mkdirSync(lock)
try {
  for(const model of ['z_image_turbo_1.0_q8p','beyondreality_v30_f16']) {
    execFileSync('draw-things-cli',['generate','--model',model+'.ckpt','--offline','--no-download-missing',
      '--disable-preview','--steps','8','--cfg','1','--width','640','--height','640','--seed','3917',
      '--config-json','{"batchCount":1,"batchSize":1}','--prompt-file','art/buildings/minnan.txt','--output',join(dir,model+'.png')],{stdio:'inherit'})
  }
} finally {
  rmdirSync(lock)
}
