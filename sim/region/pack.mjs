// Compact text for map data. Each number is zigzagged and cut into 5-bit digits, low digits first.
// A digit with its sixth bit set continues. Outlines store steps between points, masks store run lengths.
const DIGITS='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
const write=n=>{ let v=n<0?-2*n-1:2*n,out=''; do { const d=v&31; v>>>=5; out+=DIGITS[v?d|32:d] } while(v); return out }
function* read(text) {
  let v=0,shift=0
  for(let i=0;i<text.length;i++) {
    const d=DIGITS.indexOf(text[i])
    v+=(d&31)<<shift; shift+=5
    if(d<32) { yield v&1?-(v+1)/2:v/2; v=shift=0 }
  }
}
export const packRings=rings=>rings.map(r=>{ let x=0,y=0,out=''; for(let i=0;i<r.length;i+=2) { out+=write(r[i]-x)+write(r[i+1]-y); x=r[i]; y=r[i+1] } return out }).join(' ')
export const rings=text=>text.split(' ').map(part=>{ const out=[]; let x=0,y=0,odd=false; for(const n of read(part)) { if(odd) out.push(x,y+=n); else x+=n; odd=!odd } return out })
export const packMask=bits=>{ let out='',last=0,run=0; for(const b of bits) if(b===last) run++; else { out+=write(run); last=b; run=1 } return out+write(run) }
export function mask(text,size) {
  const out=new Uint8Array(size)
  let at=0,value=0
  for(const run of read(text)) { if(value) out.fill(1,at,at+run); at+=run; value^=1 }
  return out
}
