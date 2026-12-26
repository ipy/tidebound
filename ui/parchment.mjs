// Pale calfskin generated once at load: soft mottling, fibres and a little foxing. The tile repeats seamlessly.
export const SIZE=512
const hash=(x,y,s)=>{ let h=Math.imul(x,374761393)^Math.imul(y,668265263)^Math.imul(s,1274126177); h=Math.imul(h^h>>>13,1274126177); return ((h^h>>>16)>>>0)/4294967296 }
function noise(x,y,cols,rows,seed) {
  const u=x/SIZE*cols,v=y/SIZE*rows,i=Math.floor(u),j=Math.floor(v)
  let f=u-i,g=v-j
  f=f*f*(3-2*f); g=g*g*(3-2*g)
  const at=(a,b)=>hash((a+cols)%cols,(b+rows)%rows,seed)
  return (at(i,j)*(1-f)+at(i+1,j)*f)*(1-g)+(at(i,j+1)*(1-f)+at(i+1,j+1)*f)*g
}
// Round foxing spots, placed so that each wraps across the tile edge.
const SPOTS=Array.from({length:20},(_,i)=>[hash(i,1,9)*SIZE,hash(i,2,9)*SIZE,2+hash(i,3,9)**3*13,.15+hash(i,4,9)*.3])
export function skin() {
  const blots=new Float32Array(SIZE*SIZE)
  for(const [cx,cy,r,deep] of SPOTS) for(let dy=-Math.ceil(r);dy<=r;dy++) for(let dx=-Math.ceil(r);dx<=r;dx++) {
    const d=Math.hypot(dx,dy)/r
    if(d<1) blots[((Math.round(cy)+dy+SIZE)%SIZE)*SIZE+(Math.round(cx)+dx+SIZE)%SIZE]+=deep*(1-d*d)**2*.5
  }
  const data=new Uint8ClampedArray(SIZE*SIZE*4)
  for(let y=0,k=0;y<SIZE;y++) for(let x=0;x<SIZE;x++,k+=4) {
    const mottle=.5*noise(x,y,3,3,1)+.3*noise(x,y,8,8,2)+.2*noise(x,y,23,23,3)-.5
    const fibre=noise(x,y,18,150,4)*.6+noise(x,y,130,24,5)*.4-.5
    const grain=hash(x,y,6)-.5
    const stain=Math.max(0,noise(x,y,5,4,7)-.63)*1.5
    const fox=blots[y*SIZE+x]
    const tone=1+mottle*.09+fibre*.055+grain*.03-stain*.11-fox*.2
    data[k]=241*tone; data[k+1]=222*(tone+mottle*.03-stain*.04-fox*.06); data[k+2]=181*(tone+mottle*.09-stain*.12-fox*.12); data[k+3]=255
  }
  return data
}
export function parchment() {
  const sheet=document.createElement('canvas')
  sheet.width=sheet.height=SIZE
  sheet.getContext('2d').putImageData(new ImageData(skin(),SIZE,SIZE),0,0)
  sheet.toBlob(blob=>{ if(blob) document.documentElement.style.setProperty('--skin',`url(${URL.createObjectURL(blob)})`) })
  return sheet
}
