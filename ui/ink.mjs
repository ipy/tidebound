// The finish of every scene: soft shade in the corners, a little glow around the light and one warm grade. No line, no grain.
// See docs/drawn-scene.md.
import * as T from 'three'
import {randomSource} from './kit.mjs'

// Water as a painter lights it: swells with sharp backs, one face open to the sky and one looking down into the deep.
// a runs along the wind in x. Gives height, the slope toward the wind, and the slope across it.
// A small tile of chance() spares the graphics processor four sums for every point of noise.
export function chance() {
  const dice=randomSource(29),tile=new T.DataTexture(Uint8Array.from({length:128*128*4},()=>dice()*256),128,128)
  return Object.assign(tile,{wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,magFilter:T.LinearFilter,minFilter:T.LinearFilter,needsUpdate:true})
}
export const SWELLS=`
  uniform sampler2D chance;
  float soft(vec2 a){vec2 i=floor(a),f=fract(a);f=f*f*(3.-2.*f);return texture2D(chance,(i+f+.5)/128.).r;}
  // Trains of waves, each across the last. Noise only bends a crest and lets it fade, so no crest closes into a ring.
  float heave(vec2 a,float t){
    float h=0.,k=.6,turn=1.;
    for(int i=0;i<3;i++){
      float f=float(i),bend=4.4*soft(vec2(a.x*.22,a.y*.3)+f*7.3-t*.05)+1.2*soft(a*.85+f*3.1+t*.09),tall=.3+.7*soft(vec2(a.x*.4,a.y*.55)+f*11.7+t*.04),s=sin(a.x*1.7+bend-t*(1.+f*.35));
      h+=k*(1.-tall*sqrt(s*s+.05)); a=mat2(.9,.43*turn,-.43*turn,.9)*a*1.83; turn=-turn; k*=.46; }
    return h;
  }
  vec3 swells(vec2 a,float t){ float h=heave(a,t); return vec3(h,(heave(a+vec2(.07,0.),t)-h)/.07,(heave(a+vec2(0.,.12),t)-h)/.12); }
  // Water is laid on in dabs along the crests. A place takes most of its color from the middle of its dab. The dabs are fixed to the sea.
  vec2 dabs(vec2 a){
    vec2 s=vec2(.15,.78),bend=vec2(.85*soft(a*vec2(.5,.8)+3.)+.22*soft(a*vec2(1.7,2.3)+9.),0.),q=a+bend; q.x/=s.x; float row=floor(q.x),slip=texture2D(chance,vec2(row*.137,.31)).r;
    q.y=q.y/s.y+slip*7.+.25*soft(a*4.); vec2 i=floor(q),f=q-i; f=mix(f,vec2(.5),.8*smoothstep(0.,.12,min(min(f.y,1.-f.y)*4.,min(f.x,1.-f.x)*2.)));
    vec2 back=(q-i-f)*s; return a-back+(texture2D(chance,(i+.5)/128.).rg-.5)*vec2(.1,.16);
  }
  // deep is the body of the water, open the color of the sky it gives back, rough from 0 to 1.
  vec3 lit(vec3 w,vec3 deep,vec3 open,float rough){
    float face=smoothstep(-1.4,2.,w.y+.4*w.z);
    vec3 c=deep*mix(.9-.1*rough,1.07,smoothstep(.2,.95,w.x));
    return mix(c,open,face*face*(.17+.2*rough)+smoothstep(.6,1.,w.x)*.07);
  }`
const vertexShader='void main(){gl_Position=vec4(position.xy,0.,1.);}'
// Half the size of the page: the colors, to be spread into a glow, and how far each place lies in a corner.
const washShader=`
  uniform sampler2D ink,deep; uniform vec2 size; uniform float range,unit,reach;
  float deepAt(vec2 at){return texture2D(deep,at/size).r*range;}
  // How far two opposite neighbors stand before this place, on average. A flat surface gives nothing, however steep it is,
  // and a thing that stands clear of this place, such as a pole, throws no shade on it.
  // Whole steps from the middle of a point keep the two sides equal, so flat ground stays clean.
  float hollow(vec2 at,vec2 d,float here){d=floor(d+.5); if(d==vec2(0.)) return 0.; float a=here-deepAt(at+d),b=here-deepAt(at-d),h=(a+b)*.5,l=length(d)*unit; return clamp(h/l-(1.-reach)*.55,0.,1.)*(1.-smoothstep(1.3,2.1,max(a,b)/l));}
  float corner(vec2 at,float r,float here,float turn,float far){
    vec2 u=vec2(cos(turn),sin(turn))*r*far,v=vec2(-u.y,u.x); return hollow(at,u,here)+hollow(at,v,here)+hollow(at,(u+v)*.7071,here)+hollow(at,(u-v)*.7071,here);
  }
  void main(){
    vec2 at=gl_FragCoord.xy*2.-.5,cell=mod(floor(gl_FragCoord.xy),4.); float here=deepAt(at);
    // Sixteen neighbors look sixteen ways. The last sheet takes the mean of just those sixteen, so nothing of the pattern is left.
    float n=mod(cell.x*5.+cell.y*7.+floor(cell.y*.5)*2.,16.)/16.,turn=n*.7854,far=.6+.8*fract(n*5.+.3);
    float shade=corner(at,.26*reach/unit,here,turn,far)*.5+corner(at,.8*reach/unit,here,turn+.39,far)*.5;
    gl_FragColor=vec4(texture2D(ink,at/size).rgb,1.-exp(-shade*.55));
  }`
// The brush, in three sheets. The first two find which way the form runs at every place, at half size.
const leanShader=`
  uniform sampler2D ink; uniform vec2 size;
  vec3 at(vec2 o){ return texture2D(ink,(gl_FragCoord.xy*2.+o)/size).rgb; }
  void main(){
    vec3 a=at(vec2(-2.,-2.)),b=at(vec2(0.,-2.)),c=at(vec2(2.,-2.)),d=at(vec2(-2.,0.)),e=at(vec2(2.,0.)),f=at(vec2(-2.,2.)),g=at(vec2(0.,2.)),h=at(vec2(2.,2.));
    vec3 u=(c+2.*e+h-a-2.*d-f)*.25,v=(f+2.*g+h-a-2.*b-c)*.25; gl_FragColor=vec4(dot(u,u),dot(u,v),dot(v,v),1.);
  }`
const evenShader=`
  uniform sampler2D lean; uniform vec2 along;
  void main(){ vec3 s=vec3(0.); float k=0.; for(float i=-4.;i<=4.;i++){ float w=exp(-i*i*.11); s+=w*texelFetch(lean,clamp(ivec2(gl_FragCoord.xy+along*i),ivec2(0),textureSize(lean,0)-1),0).rgb; k+=w; } gl_FragColor=vec4(s/k,1.); }`
// The third gathers color into planes. Each place takes the calmest of eight wedges around it, drawn out along the form,
// so that flat washes meet at clean edges and small noise is gone. After Kyprianidis, Kang and Doellner.
const planeShader=`
  uniform sampler2D ink,lean; uniform vec2 size; uniform float broad;
  void main(){
    vec2 uv=gl_FragCoord.xy/size; vec3 g=texture2D(lean,uv).rgb; float q=sqrt((g.x-g.z)*(g.x-g.z)+4.*g.y*g.y),strong=q/(g.x+g.z+.0004),turn=.5*atan(2.*g.y,g.x-g.z)+1.5708;
    float c=cos(turn),s=sin(turn); vec2 u=vec2(c,s)*broad*(1.+strong),v=vec2(-s,c)*broad/(1.+strong);
    vec4 m[8]; vec3 d[8]; for(int k=0;k<8;k++){ m[k]=vec4(0.); d[k]=vec3(0.); }
    for(float y=-3.;y<=3.;y++) for(float x=-3.;x<=3.;x++) {
      vec2 p=vec2(x,y)/3.; float l=dot(p,p); if(l>1.05) continue;
      vec3 t=texture2D(ink,uv+(u*p.x+v*p.y)/size).rgb,tt=t*t; float w[8],sum=0.,z; vec2 h=vec2(.33)-3.77*p*p,e=p*3.;
      z=max(0.,e.y+h.x); w[0]=z*z; z=max(0.,-e.x+h.y); w[2]=z*z; z=max(0.,-e.y+h.x); w[4]=z*z; z=max(0.,e.x+h.y); w[6]=z*z;
      e=mat2(.7071,.7071,-.7071,.7071)*e; h=vec2(.33)-3.77*e*e/9.;
      z=max(0.,e.y+h.x); w[1]=z*z; z=max(0.,-e.x+h.y); w[3]=z*z; z=max(0.,-e.y+h.x); w[5]=z*z; z=max(0.,e.x+h.y); w[7]=z*z;
      for(int k=0;k<8;k++) sum+=w[k]; float o=exp(-3.125*l)/max(sum,1e-5);
      for(int k=0;k<8;k++) { float f=w[k]*o; m[k]+=vec4(t*f,f); d[k]+=tt*f; }
    }
    vec4 page=vec4(0.); for(int k=0;k<8;k++) { if(m[k].w<1e-6) continue; vec3 a=m[k].rgb/m[k].w,b=abs(d[k]/m[k].w-a*a); float f=1./(1.+pow(900.*(b.r+b.g+b.b),4.)); page+=vec4(a*f,f); }
    gl_FragColor=vec4(page.rgb/page.w,texture2D(ink,uv).a);
  }`
const fragmentShader=`
  uniform sampler2D paint,wash; uniform vec2 size; uniform float solid,dusk,warm;
  void main(){
    vec2 uv=gl_FragCoord.xy/size,grain=vec2(textureSize(wash,0)),p=1./grain,mid=floor(uv*grain+.5)*p; vec4 page=texture2D(paint,uv); vec3 c=page.rgb;
    float shade=(textureLod(wash,mid+p,0.).a+textureLod(wash,mid+p*vec2(-1.,1.),0.).a+textureLod(wash,mid+p*vec2(1.,-1.),0.).a+textureLod(wash,mid-p,0.).a)*.25;
    // Light does not reach into corners, under eaves or along the foot of a wall. The shade there is a warm violet, never grey or black.
    c*=mix(vec3(1.),mix(vec3(.60,.47,.50),vec3(.46,.47,.58),dusk),shade);
    // Light spreads a little into what lies beside it.
    vec3 glow=(texture2D(wash,uv+p*vec2(5.,2.),3.).rgb+texture2D(wash,uv+p*vec2(-2.,5.),3.).rgb+texture2D(wash,uv+p*vec2(-5.,-2.),3.).rgb+texture2D(wash,uv+p*vec2(2.,-5.),3.).rgb)*.25;
    float l=dot(c,vec3(.3,.59,.11));
    c=mix(c,1.-(1.-c)*(1.-glow*l),.13);
    // The grade: dark tones are lifted and warm, and only the loudest hues are held back.
    l=dot(c,vec3(.3,.59,.11)); vec3 hue=c-l; c=l+hue*(1.13/(1.+length(hue)*.4));
    // By night only what a lamp reaches keeps its color. The rest turns toward the blue of the moon.
    float lamp=smoothstep(.05,.35,c.r-c.b)*smoothstep(.38,.7,c.r);
    c=mix(c,l*vec3(.70,.98,1.42),.5*dusk*(1.-lamp));
    c+=mix(vec3(.014,.006,.012),vec3(.012,.006,-.008),smoothstep(0.,.6,l))*(1.-dusk);
    // A painter's shade leans to violet blue and a painter's light to cream. The middle tones carry the color.
    float dark=pow(1.-clamp(l/.42,0.,1.),1.4)*warm,lit=clamp((l-.55)/.45,0.,1.)*warm;
    c=l+(c-l)*(1.+.2*sin(clamp(l,0.,1.)*3.1416)); c+=dark*vec3(.03,.02,.10)+lit*vec3(.03,.012,-.035);
    gl_FragColor=vec4(clamp(c,0.,1.),max(page.a,solid));
  }`

// Draws a scene for an orthographic camera and lays the finish over it. solid 0 keeps a clear background clear.
export function createInk(renderer,{solid=1,brush=1,warm=1}={}) {
  const page=new T.WebGLRenderTarget(1,1,{samples:4,depthTexture:new T.DepthTexture(1,1)})
  // The page holds screen colors, as the canvas would. three.js writes linear light to any other target.
  page.isXRRenderTarget=true
  Object.assign(page.texture,{colorSpace:T.SRGBColorSpace,internalFormat:'RGBA8'})
  const wash=new T.WebGLRenderTarget(1,1,{depthBuffer:false,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
  const half=()=>new T.WebGLRenderTarget(1,1,{depthBuffer:false,type:T.HalfFloatType}),lean=half(),even=half(),planes=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
  const uniforms={paint:{value:planes.texture},lean:{value:lean.texture},along:{value:new T.Vector2()},broad:{value:3},warm:{value:warm},ink:{value:page.texture},deep:{value:page.depthTexture},wash:{value:wash.texture},size:{value:new T.Vector2()},range:{value:1},unit:{value:1},dusk:{value:0},reach:{value:1},solid:{value:solid}}
  const sheet=shader=>{
    const mesh=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader,fragmentShader:shader,uniforms,depthTest:false,depthWrite:false}))
    mesh.frustumCulled=false; return new T.Scene().add(mesh)
  }
  const first=sheet(washShader),last=sheet(fragmentShader),leans=sheet(leanShader),evens=sheet(evenShader),gather=sheet(planeShader),eye=new T.Camera(),size=new T.Vector2()
  // night, from 0 to 1, cools the shade. reach is the size of a town against one in the harbor, so that small towns keep small shade
  // and the low folds of open country take none.
  // lens says how much one point covers and how deep the picture is, where the camera itself cannot tell.
  // brush 0 leaves the planes out, for a machine that cannot keep up.
  const tool={brush,draw(scene,camera,night=0,reach=1,lens=null) {
    uniforms.dusk.value=night; uniforms.reach.value=reach
    renderer.getDrawingBufferSize(size)
    if(page.width!==size.x||page.height!==size.y) { page.setSize(size.x,size.y); for(const t of [wash,lean,even]) t.setSize(Math.ceil(size.x/2),Math.ceil(size.y/2)); planes.setSize(size.x,size.y) }
    uniforms.size.value.copy(size); uniforms.unit.value=lens?.unit??(camera.top-camera.bottom)/camera.zoom/size.y; uniforms.range.value=lens?.range??camera.far-camera.near
    renderer.setRenderTarget(page); renderer.render(scene,camera)
    renderer.setRenderTarget(wash); renderer.render(first,eye)
    uniforms.paint.value=tool.brush?planes.texture:page.texture
    if(tool.brush) {
      renderer.setRenderTarget(lean); renderer.render(leans,eye)
      uniforms.lean.value=lean.texture; uniforms.along.value.set(1,0); renderer.setRenderTarget(even); renderer.render(evens,eye)
      uniforms.lean.value=even.texture; uniforms.along.value.set(0,1); renderer.setRenderTarget(lean); renderer.render(evens,eye)
      uniforms.lean.value=lean.texture; uniforms.broad.value=tool.brush*renderer.getPixelRatio()*2.3; renderer.setRenderTarget(planes); renderer.render(gather,eye)
    }
    renderer.setRenderTarget(null); renderer.render(last,eye)
  }}
  return tool
}
