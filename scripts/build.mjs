import {cpSync, mkdirSync, rmSync} from 'node:fs'
rmSync('dist',{force:true,recursive:true})
mkdirSync('dist')
for (const path of ['index.html','sim','ui']) cpSync(path,'dist/'+path,{recursive:true})
