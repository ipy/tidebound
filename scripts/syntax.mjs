import {execFileSync} from 'node:child_process'
import {readdirSync} from 'node:fs'
for (const dir of ['scripts','server','sim','ui','test']) {
  for (const name of readdirSync(dir,{recursive:true})) {
    if (name.endsWith('.mjs')) execFileSync(process.execPath,['--check',dir+'/'+name])
  }
}
