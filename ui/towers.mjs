// UVs address the padded swatches in scripts/tower-paint.mjs. One mesh for a whole precinct.
const PLANS={
  quanzhou:{gate:0,towers:[[-5.4,0,.82,1.24,[0x21,0x14,0x82,0x29]],[5.4,0,.77,1.04,[0x42,0x19,0x24,0x84]]]},
  // Nine storeys of white porcelain under green glaze.
  nanjing:{gate:3.2,wall:[1.02,1.12,1.2],roof:[.42,1.05,.62],towers:[[-3.2,0,.86,1.24,[0x21,0x5a,0xa4,0x5a,0xa5,0x5a,0xa5,0x5a]]]}
}
export const gateOf=port=>PLANS[port].gate
export function towers(site,port='quanzhou') {
  const {gate:aside,wall:pale=[1,1,1],roof:glaze=[1,1,1],towers:list}=PLANS[port]
  let pigment=[1,1,1]
  const xyz=[],uv=[],rgb=[]
  const sector=Math.PI/4
  function strip(tile,top,bottom,steps=1,light=1,foot=light,v0=0,v1=1) {
    const row=Math.floor(tile/4),col=tile%4
    function vertex(t,lower) {
      const [x,y,z]=(lower?bottom:top)(t)
      xyz.push(site.x+x,site.y+(y-.75),site.z+z)
      uv.push((col*96+6.5+83*t)/384,1-(row*96+6.5+83*(lower?v1:v0))/384)
      const value=lower?foot:light
      rgb.push(...pigment.map(p=>p*value))
    }
    for(let i=0;i<steps;i++) {
      const l=i/steps,r=(i+1)/steps
      vertex(l,1);vertex(r,1);vertex(r,0)
      vertex(l,1);vertex(r,0);vertex(l,0)
    }
  }
  function tower(x,z,scale,turn,windows) {
    const floors=windows.length+1,last=floors-1,crown=(floors-5)*1.55,taper=Math.min(.089,.62/floors)
    const point=(angle,r,y)=>[x+scale*r*Math.cos(angle),.75+scale*y,z+scale*r*Math.sin(angle)]
    for(let j=0;j<8;j++) {
      const a=turn+j*sector
      // Straight masonry planes and convex ribs between them.
      const line=(radius,y)=>t=>point(a+Math.atan((.5-t)*.828427),radius*Math.hypot(1,(.5-t)*.828427),y)
      const band=(tile,r,y,h,light=1)=>strip(tile,line(r,y+h),line(r,y),1,light,light*.82)
      band(11,1.62,0,.17,.93)
      strip(11,line(1.34,.21),line(1.62,.17),1,1.22)
      band(7,1.59,.18,.06,.6)
      band(3,1.57,.21,.34,1.58)
      for(let i=0;i<floors;i++) {
        pigment=pale
        const y=i?2.69+(i-1)*1.55:.43,r=1.34-i*taper,e=y+(i?1.26:1.96)
        // Each bit names an arcade bay whose lamp burns after sunset.
        const tile=i ? (windows[i-1] & (1<<j) ? 8 : 0) : (j%2 ? 2 : 1)
        strip(tile,line(r,e),line(r,y),1,.92,1.52)
        band(6,r+.055,e-.12,.23,1.18)
        if(i) {
          strip(3,line(r+.14,y+.345),line(r+.14,y-.01),1,1.5,1.08)
          band(11,r+.15,y+.33,.047,1.35)
        }
        // Raised corners and a concave roof profile, with darker pigment under the eaves.
        const roof=(s,offset=0)=>t=>{
          const corner=Math.abs(2*t-1)**3
          const depth=(i===last ? .09 : r-.075)*(1-s)+(r+.32+.19*corner)*s
          return line(depth,e+(i===last ? 1.03 : .31)*(1-s)**1.46+.115*s+.46*corner*s*s+offset)(t)
        }
        pigment=glaze
        const skin=i===last?5:4
        strip(skin,roof(0),roof(.53),8,.68,.91,0,.53)
        strip(skin,roof(.53),roof(1),8,.91,.66,.53,1)
        strip(10,roof(1),roof(1,-.07),8,.84)
        strip(6,roof(1,-.07),line(r,e-.08),8,.54)
        // Crest caps break the silhouette at each lifted tip.
        const rib=s=>t=>{
          const [px,py,pz]=roof(s)(0)
          const d=scale*(t-.5)*.085
          return [px+d*Math.sin(a+sector/2),py+.016*scale,pz-d*Math.cos(a+sector/2)]
        }
        strip(7,rib(0),rib(.53),1,.5,.74)
        strip(7,rib(.53),rib(1),1,.74,.48)
        pigment=pale
        const pier=y=>t=>point(a+sector/2+(t-.5)*.072,r*1.084,y)
        strip(7,pier(e),pier(y),1,.86,1.12)
      }
      pigment=[1,1,1]
      // Bronze finial, decreasing rings around a continuous spindle.
      const arc=(r,h)=>t=>point(a+(.5-t)*sector,r,h+crown)
      strip(7,arc(.014,10.99),arc(.15,9.59),1,.34)
      for(let n=0;n<6;n++) {
        const h=9.62+n*.178,r=.23-n*.025
        strip(11,arc(r*.48,h+.095),arc(r,h),1,.87,.32)
        strip(7,arc(r,h),arc(.055,h-.075),1,.43)
      }
    }
  }
  function gate() {
    // Front, rear and the short returns around the carved entrance.
    for(const side of [-1,1]) {
      const wall=(bay,y)=>t=>[side*1.2*(bay+t-.5),y,side]
      for(const bay of [-1,0,1]) {
        strip(bay?13:12,wall(bay,2.42),wall(bay,.93),1,.72,1.18)
        strip(15,wall(bay,3.15),wall(bay,2.42),1,.63,.97)
      }
      const end=y=>t=>[side*1.8,y,side*(1-2*t)]
      strip(13,end(3.14),end(.93),1,.72,1.1)
      const roof=(s,dy=0)=>t=>{
        const u=2*t-1,tip=u**6
        return [side*u*(1.88+.78*s),3.04+1.27*(1-s)**1.55+tip*(.15+.34*s)+dy,side*1.82*s]
      }
      for(let i=0;i<4;i++) {
        const part=s=>t=>roof(s)((i+t)/4)
        strip(14,part(0),part(.5),4,.83,.96,0,.5)
        strip(14,part(.5),part(1),4,.96,.74,.5,1)
      }
      strip(6,roof(1),roof(1,-.17),16,.84)
      const crest=t=>{
        const [x,y,z]=roof(0,.125)(t)
        return [x,y,z+side*.058]
      }
      strip(10,crest,roof(0),16,.93)
      if(side===1) strip(11,crest,t=>{const [x,y,z]=crest(t);return [x,y,z-.116]},16,.86)
      const hip=(s,dy=0)=>t=>[side*(1.88+.78*s),
        3.04+1.27*(1-s)**1.55+.15+.34*s-.35*s*(1-(2*t-1)**4)+dy,side*(1-2*t)*1.82*s]
      strip(14,hip(.001),hip(.5),4,.72,.84,0,.5)
      strip(14,hip(.5),hip(1),4,.84,.67,.5,1)
      strip(6,hip(1),hip(1,-.17),4,.71)
      for(const end of [0,1]) {
        const cap=s=>t=>{
          const [x,y,z]=hip(s)(end)
          return [x+side*(t-.5)*.12,y+.045,z+(1-2*end)*(.5-t)*.08]
        }
        strip(7,cap(0),cap(.5),1,.61)
        strip(7,cap(.5),cap(1),1,.72)
      }
    }
  }
  gate()
  for(let i=0;i<xyz.length;i+=3) xyz[i]+=aside
  for(const plan of list) tower(...plan)
  return {xyz,uv,rgb}
}

// The lit recesses are confined to one of the two arcade swatches. Reuse the
// harbor lamp uniform so sunset, time jumps and night arrivals agree.
export function illuminate(material,night) {
  material.onBeforeCompile=shader=>{
    shader.uniforms.harborNight=night
    shader.fragmentShader='uniform float harborNight;\n'+shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      vec2 cell=vec2(vMapUv.x,1.-vMapUv.y)*4.;
      vec2 local=fract(cell);
      vec3 light=vec3(0.);
      if(cell.x<1. && floor(cell.y)==2.) {
        vec2 d=(local-vec2(.51,.78))*vec2(5.8,2.9);
        float falloff=exp(-dot(d,d));
        float opening=1.-smoothstep(.10,.32,diffuseColor.g);
        light=vec3(1.,.43,.11)*falloff*(.16+1.7*opening);
      }
      if(cell.x>3. && cell.y>3.) {
        float red=smoothstep(.1,.35,diffuseColor.r-diffuseColor.g*2.);
        light=red*vec3(1.6,.38,.05);
      }
      totalEmissiveRadiance+=light*harborNight;
    `)
  }
}
