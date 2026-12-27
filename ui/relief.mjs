// Camera-space elevation profiles. Each depth displacement is parallel to
// the viewing ray, so that painted edges and registered feet stay together.
const slope={home:.32,shop:.27,court:.63,stores:.54,church:.39,stairs:.37,minnan:.55,manor:.4,depot:.53,
  stand:.28,cart:.49,team:.58,heaps:.61,skiff:.57}
// Left, near and right contact points for props without a masonry foundation.
export const contacts={
  stand:[[17,175],[162,202],[197,157]],cart:[[3,96],[99,108],[122,74]],
  team:[[8,129],[92,137],[168,101]],heaps:[[4,93],[106,119],[154,95]],
  skiff:[[0,80],[144,107],[179,96]]
}
export function surfaces(kind,w,h,feet,emit) {
  if(!feet) return emit(0,1,()=>0)
  const [left,corner,right]=feet
  for(const [a,b,[x,y],[X,Y]] of [[0,corner[0]/w,left,corner],[corner[0]/w,1,corner,right]]) {
    const base=u=>Math.max(.004,(h-y-(Y-y)*(u*w-x)/(X-x))/h)
    const eave=u=>base(u)+(1-slope[kind])*(1-base(u))
    emit(a,b,(u,v)=>v,0,base)
    emit(a,b,base,base,eave)
    emit(a,b,(u,v)=>base(u)+.72*(v-eave(u)),eave,1)
  }
}

// Closed rings meet below the wave trough. Only the opaque inner stone
// of the source is sampled, so no isolated pieces hang above the surface.
export function reef({x,z,width},emit,outline) {
  const seed=Math.sin(x*21+z)*7
  for(const [dx,dz,r,h] of [[0,0,.31,.32],[-.29,.06,.2,.18],[.27,-.05,.24,.27],[.15,.19,.14,.09],[-.22,.22,.1,.07]]) {
    const phase=seed+dx*24,turn=Math.sin(phase)
    const vertex=(j,level)=>{
      const a=j%8*Math.PI/4,rough=1+.17*Math.sin(3*a+phase)
      const reach=r*rough*[1,.89,.61,0][level]
      const X=Math.cos(a)*reach,Z=Math.sin(a)*reach*.8
      const peak=Math.max(.12,h*width*(.91+.21*turn))
      const y=[-.18,.045,peak*(.7+.22*Math.cos(a+phase)),peak][level]
      return [x+width*(dx+X+.05*turn),y,z+width*(dz+Z+.055*Math.cos(phase)),
        .62+.11*turn+X*.53,Math.max(.36,.44+y/width*.62-Z*.53),[.18,.45,.95,1.1][level]]
    }
    if(outline) outline(Array.from({length:8},(_,i)=>vertex(i,1)))
    if(!emit) continue
    for(let j=0;j<8;j++) {
      for(let l=0;l<2;l++) emit(vertex(j,l),vertex(j,l+1),vertex(j+1,l+1),vertex(j+1,l))
      emit(vertex(j,2),vertex(j,3),vertex(j+1,2))
    }
  }
}
