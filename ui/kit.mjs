// Geometry is baked per interactive object. Flat face normals preserve the
// planes of the masonry and the carved facets of spars and rigging.
import * as T from '../vendor/three.module.js'

export function randomSource(seed) {
  return () => {
    seed = (Math.imul(seed,1664525)+1013904223) >>> 0
    return seed/4294967296
  }
}

export function kit(seed = 1) {
  const random = randomSource(seed)
  const positions = [], colors = [], palette = new Map()
  function tri(a,b,c,color,shade=1) {
    if (!palette.has(color)) palette.set(color,new T.Color(color))
    const {r,g,b:blue} = palette.get(color)
    positions.push(...a,...b,...c)
    for(let i=0;i<3;i++) colors.push(r*shade,g*shade,blue*shade)
  }
  function quad(a,b,c,d,color,shade) {
    tri(a,b,c,color,shade)
    tri(a,c,d,color,shade)
  }
  function box(x,y,z,w,h,d,color) {
    const layer = level => [[x-w/2,level,z+d/2],[x+w/2,level,z+d/2],
      [x+w/2,level,z-d/2],[x-w/2,level,z-d/2]]
    const low=layer(y-h/2), high=layer(y+h/2)
    quad(...high,color)
    quad(...low.reverse(),color,.65)
    low.reverse()
    for(let i=0;i<4;i++) {
      const j=(i+1)%4
      quad(low[i],low[j],high[j],high[i],color,.92)
    }
  }
  function pole(a,b,r,color,top=r,n=6) {
    const start=new T.Vector3(...a), end=new T.Vector3(...b)
    const axis=end.clone().sub(start).normalize()
    const u=new T.Vector3(Math.abs(axis.y)>.9?1:0,Math.abs(axis.y)>.9?0:1,0).cross(axis).normalize()
    const v=axis.clone().cross(u)
    function ring(p,radius,i) {
      const angle=i*2*Math.PI/n
      return p.clone().addScaledVector(u,radius*Math.cos(angle)).addScaledVector(v,radius*Math.sin(angle)).toArray()
    }
    let lo=ring(start,r,0),hi=ring(end,top,0)
    for(let i=1;i<=n;i++) {
      const l=ring(start,r,i),h=ring(end,top,i)
      quad(lo,l,h,hi,color)
      tri(hi,h,b,color)
      tri(l,lo,a,color)
      lo=l;hi=h
    }
  }
  function post(x,y,z,h,r,color,top=r,n) {
    pole([x,y,z],[x,y+h,z],r,color,top,n)
  }
  function finish(name) {
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geo.computeVertexNormals()
    const mesh = new T.Mesh(geo,new T.MeshStandardMaterial({
      vertexColors:true,side:T.DoubleSide,roughness:.91
    }))
    // Pigment variation in object coordinates stays registered during pan and zoom.
    mesh.material.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 surface;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>', '#include <begin_vertex>\nsurface=position;')
      shader.fragmentShader=`
        varying vec3 surface;
        float fleck(vec2 xy) {
          vec3 p=fract(xy.xyx*vec3(.137,.171,.109));
          p+=dot(p,p.zxy+19.73);
          return fract(p.x*(p.y+p.z));
        }
        float wash(vec2 xy) {
          vec2 n=floor(xy),f=fract(xy);
          f=f*f*(3.-2.*f);
          return mix(mix(fleck(n),fleck(n+vec2(1,0)),f.x),
                     mix(fleck(n+vec2(0,1)),fleck(n+1.),f.x),f.y);
        }
      `+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 st=surface.xz+vec2(.25,1.)*surface.y;
        float textureTone=.24*wash(st*3.)+.26*wash(st*14.)+.24*wash(st*36.);
        diffuseColor.rgb*=.67+textureTone;
        diffuseColor.rgb+=vec3(.047,.031,.017)*textureTone;
      `)
    }
    mesh.castShadow=mesh.receiveShadow=true
    mesh.name=name
    return mesh
  }
  return {random,tri,quad,box,pole,post,finish}
}
