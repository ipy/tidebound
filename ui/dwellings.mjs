// Houses drawn many times over. Each design is modelled once and set down wherever a town needs it.
import * as T from 'three'
import {kit,surface} from './kit.mjs'
import {sculptor} from './sculpt.mjs'
import {SOUTHERN,stores,church} from './adriatic.mjs'

const SOUTH=['stairs','home','court','shop']
// The manners beyond the Adriatic arrive with their own part of the game.
let abroad=null
export const learn=module=>{ abroad=module }
export const designs=style=>style==='painted'?SOUTH.length:abroad.DESIGNS[style]
export const house=(s,style,v,x,y,z)=>style==='painted'?SOUTHERN[SOUTH[v]](s,x,y,z):abroad.HOMES[style](s,x,y,z,v)
export const storehouse=(s,style,x,y,z)=>style==='painted'?stores(s,x,y,z):abroad.barn(s,style,x,y,z)
export {church}

const shapes=new Map()
function shape(style,v) {
  const key=style+v
  if(!shapes.has(key)) { const s=sculptor(kit(v*31+7,{still:true})); house(s,style,v,0,0,0); shapes.set(key,s.geometry()) }
  return shapes.get(key)
}
// Where people go in, or the middle of the front where a design hides its door.
export function doorOf({style,v,x,y,z}) { const [a,b,c]=shape(style,v).userData.doors[0]??[0,0,1.4]; return {x:x+a,y:y+b,z:z+c} }
// A list of {style, v, x, y, z, tint, tall, cell} as one mesh for each design. cells tells which plot an instance stands on.
export function rows(list,name) {
  const groups=new Map(),at=new T.Matrix4(),tint=new T.Color()
  for(const item of list) { const key=item.style+item.v; groups.has(key)?groups.get(key).push(item):groups.set(key,[item]) }
  return [...groups.values()].map(items=>{
    const mesh=new T.InstancedMesh(shape(items[0].style,items[0].v),surface(),items.length)
    items.forEach((item,i)=>{ mesh.setMatrixAt(i,at.makeScale(1,item.tall??1,1).setPosition(item.x,item.y,item.z)); mesh.setColorAt(i,tint.set(item.tint??0xffffff)) })
    mesh.castShadow=mesh.receiveShadow=true
    mesh.name=name
    Object.assign(mesh.userData,{cells:items.map(i=>i.cell),house:true})
    return mesh
  })
}
