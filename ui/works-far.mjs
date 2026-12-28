// Workshops that no port of the Adriatic has. They arrive with the manners beyond it.
import {OAK} from './sculpt.mjs'
import {shop,basket,logs,embers,chimney,shed,drying} from './works.mjs'

const F=[1,0,0]
export const CRAFTS={
  sugarmill(s,t,x,y,z) {
    // Three upright rollers crush the cane under a shed. The juice boils in a row of coppers.
    shed(s,t,x-1.05,y,z-.7,2.7,2.3,2.1)
    s.as('wood',()=>{ s.box(x-1.1,y+.28,z-.65,1.5,.2,.8,0x8a5530); s.box(x-1.1,y+1.5,z-.65,1.5,.16,.3,OAK); for(const a of [-.7,.7]) s.box(x-1.1+a,y+.9,z-.65,.16,1.35,.2,OAK); for(const a of [-.34,0,.34]) s.post(x-1.1+a,y+.38,z-.65,1.05,.165,a?0xb07842:0xc08a52,.165,12) }); for(const a of [-.34,0,.34]) for(const h of [.5,.95,1.3]) s.post(x-1.1+a,y+h,z-.65,.05,.178,0x4a4643,.178,12)
    s.as('brick',()=>s.box(x+1.4,y+.42,z-.5,2,.84,1.15,0xb8573f)); for(const [i,r] of [.38,.32,.27].entries()) { const u=x+.8+i*.62; s.post(u,y+.82,z-.5,.12,r,0xb87333,r*1.08,14); s.post(u,y+.93,z-.5,.02,r*.94,[0xe6d6a0,0xd9a54e,0xb87a34][i],r*.94,14) }
    for(const [i,u] of [.55,1.17,1.79].entries()) embers(s,[x+u,y+.08,z+.09],F,.36,.42); chimney(s,x+2.15,y+.8,z-1.05,2.4,.3)
    // Cut cane, and the white loaves in their clay cones.
    for(let i=0;i<16;i++) { const a=x-2.3+(i%8)*.14,h=y+.09+Math.floor(i/8)*.12; s.pole([a,h,z+2],[a+.12,h+.03,z+.75],.05,[0x9fae4c,0xb8b25a,0x8a9a42][i%3],.045,5) } for(const [a,b] of [[-.5,1.3],[-.05,1.5],[.45,1.25],[.9,1.55]]) { s.post(x+a,y,z+b,.52,.23,0xc47a4e,.09,10); s.post(x+a,y+.5,z+b,.14,.09,0xfffaf0,.02,9) } s.crate(x+1.9,y,z+1.4,.5)
  },
  kiln(s,t,x,y,z) {
    // A dragon kiln climbs in humps toward its chimney, with a firing hole in each.
    for(let i=0;i<4;i++) { const u=x-1.85+i*1.02,h=y+i*.27,r=.7; s.as('mud',()=>s.box(u,y+.1+i*.135,z-.75,1.06,.2+i*.27,1.6,0xb08a5e)); s.as('brick',()=>s.pole([u-.5,h+.3,z-.75],[u+.5,h+.3,z-.75],r,[0xc4785a,0xb8674a][i%2],r*.97,16)); embers(s,[u-.14,h+.22,z-.01],F,.28,.36) }
    chimney(s,x+2.15,y+.9,z-.75,2.3,.34); s.as('wood',()=>{ for(const a of [-1.6,.2,1.6]) s.pole([x+a,y,z+.12],[x+a,y+1.95+a*.18,z+.12],.055,OAK,.05,6) }); s.as(t.cover==='grey'?'grey':'thatch',()=>s.quad([x-2.2,y+1.62,z+.4],[x+1.9,y+2.3,z+.4],[x+1.9,y+2.75,z-1.6],[x-2.2,y+2.05,z-1.6],t.cover==='grey'?0x8a9496:0xd0a95e))
    // Boards of ware drying in the sun.
    s.as('board',()=>{ for(const h of [.42,.92]) s.box(x-.9,y+h,z+1.45,2.5,.06,.42,0xb98350) }); s.as('wood',()=>{ for(const a of [-2.05,.25]) s.box(x+a,y+.48,z+1.45,.08,.96,.36,OAK) })
    for(let j=0;j<2;j++) for(let i=0;i<8;i++) { const u=x-1.98+i*.31,h=y+.45+j*.5; if((i+j)%3) { s.post(u,h,z+1.45,.1,.05,0xf4f6f4,.12,10); s.post(u,h+.06,z+1.45,.03,.105,0x3f6f9c,.115,10) } else { s.post(u,h,z+1.45,.16,.06,0xf4f6f4,.11,10); s.post(u,h+.16,z+1.45,.1,.11,0x3f6f9c,.05,10) } }
    logs(s,x+1.5,y,z+1.5,1.5,4,.12)
  },
  silkhouse(s,t,x,y,z) {
    shop(s,t,x-.45,y,z-.55,3.5,2.3,2.15,{door:.5,windows:0,open:.9})
    s.as('wood',()=>{ for(const a of [-1.55,.65]) s.box(x-.45+a,y+.95,z+.63,.8,.07,.1,OAK) })
    // Skeins on poles, a reeling wheel and basins of cocoons.
    drying(s,x+1.85,y,z-.15,1.15,[0xf6d8dc,0xf2c94c,0xb8413a],1.8); s.as('wood',()=>{ s.box(x-1.35,y+.32,z+1.2,.7,.08,.5,OAK); for(const a of [-.28,.28]) for(const b of [-.18,.18]) s.pole([x-1.35+a,y,z+1.2+b],[x-1.35+a,y+.3,z+1.2+b],.03,OAK,.03,5); s.pole([x-1.35,y+.36,z+1.2],[x-1.35,y+.95,z+1.2],.04,OAK,.04,5) })
    for(let i=0;i<10;i++) { const a=i*Math.PI/5,b=a+Math.PI/5,p=q=>[x-1.35+Math.cos(q)*.48,y+.95+Math.sin(q)*.48,z+1.26]; s.pole(p(a),p(b),.03,0xb98350,.03,5); if(i%2) s.pole([x-1.35,y+.95,z+1.26],p(a),.018,0xb98350,.018,4) }
    for(const [a,b] of [[-.35,1.5],[.4,1.35]]) { s.as('brick',()=>s.post(x+a,y,z+b,.36,.3,0xc4785a,.32,12)); s.post(x+a,y+.36,z+b,.06,.31,0x4a4643,.33,12); s.leaves([x+a,y+.44,z+b],[.24,.04,.24],14,[0xfffaf0,0xf6ecd6],.06) } basket(s,x+1.15,y,z+1.6,.28,0xfff6e2); basket(s,x+1.75,y,z+1.75,.24,0x7fa040); basket(s,x-2.2,y,z+1.7,.24,0xfff6e2)
  },
}
