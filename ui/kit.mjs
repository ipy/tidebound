// Geometry is baked per interactive object. Flat face normals preserve the
// planes of the masonry and the carved facets of spars and rigging.
import * as T from 'three'

export function randomSource(seed) {
  return () => {
    seed = (Math.imul(seed,1664525)+1013904223) >>> 0
    return seed/4294967296
  }
}

// Drawn in the shader so that a wall or roof costs no picture and no extra geometry.
const SURFACES={plain:0,tile:1,stone:2,thatch:3,plank:4,slate:5}
export function kit(seed = 1) {
  const random = randomSource(seed)
  const positions = [], colors = [], grains = [], palette = new Map()
  let grain=0
  // Everything drawn inside make takes the named surface.
  function as(surface,make) { const before=grain; grain=SURFACES[surface]; make(); grain=before }
  function tri(a,b,c,color,shade=1) {
    if (!palette.has(color)) palette.set(color,new T.Color(color))
    const {r,g,b:blue} = palette.get(color)
    positions.push(...a,...b,...c)
    for(let i=0;i<3;i++) { colors.push(r*shade,g*shade,blue*shade); grains.push(grain) }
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
    geo.setAttribute('grain',new T.Float32BufferAttribute(grains,1))
    geo.computeVertexNormals()
    const mesh = new T.Mesh(geo,new T.MeshStandardMaterial({
      vertexColors:true,side:T.DoubleSide,roughness:.91
    }))
    // Pigment variation in object coordinates stays registered during pan and zoom.
    mesh.material.onBeforeCompile=shader=>{
      shader.vertexShader='attribute float grain;varying float kind;varying vec3 surface,facing;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>', '#include <begin_vertex>\nsurface=position;facing=normal;kind=grain;')
      shader.fragmentShader=`
        varying vec3 surface,facing;varying float kind;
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
        // Courses across a face: level lines run along it, the other axis climbs it.
        vec3 dressed(vec3 paint) {
          vec3 n=normalize(facing);
          vec2 out2=length(n.xz)>.02?normalize(n.xz):vec2(0.,1.);
          float along=dot(surface.xz,vec2(-out2.y,out2.x)),rise=surface.y/max(.25,length(n.xz));
          if(abs(n.y)>.95) { along=surface.x; rise=surface.z; }
          vec2 q=kind<1.5||kind>4.5?vec2(along*3.6,rise*2.7):kind<2.5?vec2(along*1.25,rise*2.5):kind<3.5?vec2(along*9.,rise*2.1):vec2(along*.55,rise*5.4);
          float row=floor(q.y),v=fract(q.y);
          if(kind>1.5&&kind<2.5||kind>4.5) q.x+=.5*mod(row,2.);
          if(kind>3.5&&kind<4.5) q.x+=fleck(vec2(row,3.));
          float col=floor(q.x),u=fract(q.x),soft=max(fwidth(q.x),fwidth(q.y)),near=1.-smoothstep(.35,1.1,soft);
          float tint=fleck(vec2(col,row)+7.),m=1.;
          if(kind<1.5) {
            // Barrel tiles: a rounded ridge, a shadowed channel and a lip at every course.
            float ridge=sin(3.14159*u);
            m=.58+.56*pow(ridge,.7); m*=1.-.34*smoothstep(.72,1.,v)*(.5+.5*ridge); m*=.86+.28*tint;
            paint=mix(paint,paint*vec3(1.08,.93,.84),step(.72,tint)*.7*near);
          } else if(kind<2.5) {
            float joint=min(min(u,1.-u)/1.25,min(v,1.-v)/2.5);
            m=(.84+.24*tint)*(.72+.28*smoothstep(.0,.05+soft*.3,joint));
          } else if(kind<3.5) m=.72+.34*tint+.16*sin(v*6.28)-.22*smoothstep(.8,1.,v);
          else if(kind<4.5) m=(.86+.2*tint)*(.66+.34*smoothstep(0.,.12+soft,min(v,1.-v)));
          else { m=(.82+.3*tint)*(.7+.3*smoothstep(0.,.14+soft,min(v,min(u,1.-u)))); }
          return paint*mix(.93,m,near);
        }
      `+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        if(kind>.5) diffuseColor.rgb=dressed(diffuseColor.rgb);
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
  return {random,as,tri,quad,box,pole,post,finish}
}
