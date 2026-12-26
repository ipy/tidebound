import {cpSync, mkdirSync, rmSync} from 'node:fs'
rmSync('dist',{force:true,recursive:true})
mkdirSync('dist')
for (const path of ['index.html','console.html','sim','ui']) cpSync(path,'dist/'+path,{recursive:true})

mkdirSync('dist/vendor')
for (const file of ['three.module.js','three.core.js']) {
  cpSync('node_modules/three/build/'+file, 'dist/vendor/'+file)
}
cpSync('node_modules/three/LICENSE','dist/vendor/THREE-LICENSE.txt')
