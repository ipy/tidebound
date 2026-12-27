// The painted swatches as one stack of repeating squares. Until a sheet arrives its layers are a plain middle tone.
import * as T from 'three'
import {SIDE,NEAR,LAYER} from './skins.mjs'

const DEPTH=Object.keys(LAYER).length,PLANE=SIDE*SIDE*4
let stack=null
export function skins() {
  if(stack) return stack
  const data=new Uint8Array(DEPTH*PLANE).fill(172)
  for(let i=3;i<data.length;i+=4) data[i]=255
  stack=new T.DataArrayTexture(data,SIDE,SIDE,DEPTH)
  Object.assign(stack,{colorSpace:T.SRGBColorSpace,wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,magFilter:T.LinearFilter,minFilter:T.LinearMipmapLinearFilter,anisotropy:4,generateMipmaps:true,needsUpdate:true})
  return stack
}
// Shared by every building, so that windows are lit together.
export const dusk={value:0}

async function sheet(name,first,count) {
  const image=new Image()
  image.src=new URL(`./${name}.webp`,import.meta.url).href
  await image.decode()
  if(image.width!==SIDE||image.height!==SIDE*count) throw Error(`Unexpected size of ${name}`)
  const canvas=document.createElement('canvas')
  canvas.width=SIDE; canvas.height=SIDE*count
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  ctx.drawImage(image,0,0)
  skins().image.data.set(ctx.getImageData(0,0,SIDE,SIDE*count).data,first*PLANE)
  skins().needsUpdate=true
}
export const loadSkins=()=>sheet('skins',0,NEAR)
let far=null
export const loadFarSkins=()=>far??=sheet('skins-far',NEAR,DEPTH-NEAR).catch(e=>{ far=null; throw e })
