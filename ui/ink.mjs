// The finish of every scene: deep soft shade in the corners, a fine contour, firm detail and one grade of color.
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
  float heave(vec2 a,float t){
    float h=0.,k=.52; a+=.55*vec2(soft(a*.31+t*.07),soft(a*.27-t*.05+9.));
    for(int i=0;i<4;i++){ float n=soft(vec2(a.x*1.15-t*(.9+float(i)*.35),a.y*.42+float(i)*7.3)); h+=k*(1.-abs(2.*n-1.)); a=mat2(.86,.51,-.51,.86)*a*1.87; k*=.52; }
    return h;
  }
  vec3 swells(vec2 a,float t){ float h=heave(a,t); return vec3(h,(heave(a+vec2(.07,0.),t)-h)/.07,(heave(a+vec2(0.,.12),t)-h)/.12); }
  // deep is the body of the water, open the color of the sky it gives back, rough from 0 to 1.
  vec3 lit(vec3 w,vec3 deep,vec3 open,float rough){
    float face=smoothstep(-1.5,1.9,w.y+.4*w.z),back=smoothstep(.55,.98,w.x);
    vec3 c=mix(deep*.72,deep*1.12,smoothstep(.2,.9,w.x)); c=mix(c,open,face*face*(.3+.2*rough)+back*.1);
    return c+vec3(1.,.95,.8)*smoothstep(.86,1.02,w.x)*smoothstep(.2,1.4,w.y)*.34;
  }`
const vertexShader='void main(){gl_Position=vec4(position.xy,0.,1.);}'
const fragmentShader=`
  uniform sampler2D ink,deep; uniform vec2 size; uniform float range,unit,pen,solid,dusk,reach;
  const vec3 eye=vec3(.3,.59,.11);
  vec3 color(vec2 at){return texture2D(ink,at/size).rgb;}
  // Distance from the eye in units of the world. The nearer of two neighbors, so that a pinhole between two roof strips counts for nothing.
  float far(vec2 at){return min(texture2D(deep,at/size).r,texture2D(deep,(at+1.)/size).r)*range;}
  float deepAt(vec2 at){return texture2D(deep,at/size).r*range;}
  // How far two opposite neighbors stand before this place, on average. A flat surface gives nothing, however steep it is,
  // and a thing that stands clear of this place, such as a pole, throws no shade on it.
  float hollow(vec2 at,vec2 d,float here){float a=here-deepAt(at+d),b=here-deepAt(at-d),h=(a+b)*.5,l=length(d)*unit; return clamp(h/l-(1.-reach)*.55,0.,1.)*(1.-smoothstep(1.3,2.1,max(a,b)/l));}
  float corner(vec2 at,float r,float here){return hollow(at,vec2(r,0.),here)+hollow(at,vec2(0.,r),here)+hollow(at,vec2(r,r)*.7,here)+hollow(at,vec2(r,-r)*.7,here);}
  float step2(vec2 at,vec2 d,float here){return far(at+d)+far(at-d)-2.*here;}
  void main(){
    vec2 at=gl_FragCoord.xy; float raw=deepAt(at),here=far(at);
    vec3 c=color(at),near=(color(at+vec2(1.,0.))+color(at-vec2(1.,0.))+color(at+vec2(0.,1.))+color(at-vec2(0.,1.)))*.25;
    // A clear drawing: every detail a little firmer than the lens would give it.
    c=max(c+clamp(c-near,-.12,.12)*.55,0.);
    // Light does not reach into corners, under eaves or along the foot of a wall. The shade there is warm and deep, not grey.
    float shade=corner(at,.09*reach/unit,raw)*.13+corner(at,.26*reach/unit,raw)*.13+corner(at,.75*reach/unit,raw)*.1;
    shade=1.-exp(-shade*1.9);
    c*=mix(vec3(1.),mix(vec3(.4,.31,.33),vec3(.34,.36,.46),dusk),shade);
    // A fine contour in the color of the thing itself.
    float w=pen*.6;
    vec4 rim=vec4(step2(at,vec2(w,0.),here),step2(at,vec2(0.,w),here),step2(at,vec2(w,w)*.7,here),step2(at,vec2(w,-w)*.7,here));
    float line=smoothstep(.16,.6,max(max(rim.x,rim.y),max(rim.z,rim.w)));
    c=mix(c,c*c*vec3(.62,.5,.46),line*.5);
    // The grade: full color in the middle tones, deep shadow with some blue in it, warm light. Pure hues are held back.
    float l=dot(c,eye); vec3 hue=c-l; hue*=1.04/(1.+length(hue)*.85); l=mix(l,l*l*(3.-2.*l),.42);
    c=l+hue*(.72+.5*l+.25*(1.-l)); c+=mix(vec3(-.012,-.004,.022),vec3(.02,.008,-.022),smoothstep(.12,.7,l))*(1.-dusk);
    gl_FragColor=vec4(clamp(c,0.,1.),max(texture2D(ink,at/size).a,solid));
  }`

// Draws a scene for an orthographic camera and lays the finish over it. solid 0 keeps a clear background clear.
// pen sets the width of a stroke in pixels where the canvas is not on a page.
export function createInk(renderer,{solid=1,pen=0}={}) {
  const page=new T.WebGLRenderTarget(1,1,{samples:4,depthTexture:new T.DepthTexture(1,1)})
  // The page holds screen colors, as the canvas would. three.js writes linear light to any other target.
  page.isXRRenderTarget=true
  Object.assign(page.texture,{colorSpace:T.SRGBColorSpace,internalFormat:'RGBA8'})
  const uniforms={ink:{value:page.texture},deep:{value:page.depthTexture},size:{value:new T.Vector2()},range:{value:1},unit:{value:1},pen:{value:1},dusk:{value:0},reach:{value:1},solid:{value:solid}}
  const sheet=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,depthTest:false,depthWrite:false}))
  sheet.frustumCulled=false
  const desk=new T.Scene(),eye=new T.Camera(),size=new T.Vector2()
  desk.add(sheet)
  // night, from 0 to 1, cools the shade. reach is the size of a town against one in the harbor, so that small towns keep small shade
  // and the low folds of open country take none.
  return {draw(scene,camera,night=0,reach=1) {
    uniforms.dusk.value=night; uniforms.reach.value=reach
    renderer.getDrawingBufferSize(size)
    if(page.width!==size.x||page.height!==size.y) page.setSize(size.x,size.y)
    renderer.setRenderTarget(page); renderer.render(scene,camera); renderer.setRenderTarget(null)
    const unit=(camera.top-camera.bottom)/camera.zoom/size.y
    uniforms.size.value.copy(size); uniforms.unit.value=unit; uniforms.range.value=camera.far-camera.near
    uniforms.pen.value=pen||Math.max(1,size.y/Math.max(1,renderer.domElement.clientHeight))
    renderer.render(desk,eye)
  }}
}
