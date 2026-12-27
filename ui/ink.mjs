// The finish of every scene: a pen line around what stands before something else, pigment that settles unevenly, and paper.
// See docs/drawn-scene.md.
import * as T from 'three'
import {randomSource} from './kit.mjs'

// Waves as an illustrator sets them down: short curved strokes, swelling in the middle, scattered in groups. Needs noise().
export const STROKES=`
  float strokes(vec2 a,float t){
    float ink=0.;
    for(int i=0;i<2;i++){
      vec2 q=a*(i==0?1.:.62)+float(i)*vec2(17.3,5.9); q.y+=.17*sin(q.x*1.9+t)+.1*sin(q.x*.7-t*.6);
      float row=q.y/.62,n=floor(row); q.x+=n*3.71+t*(.35+.2*sin(n*2.3)); float cell=floor(q.x/2.1),u=fract(q.x/2.1)*2.-1.;
      float pick=noise(vec2(cell*5.3+.5,n*3.1+.5)),group=noise(vec2(a.x*.13,a.y*.21)+t*.05);
      float arc=fract(row)-.5+.2*u*u-.24*(pick-.5),body=max(0.,1.-u*u*1.7);
      ink=max(ink,step(.52,pick*.55+group*.55)*body*(1.-smoothstep(.03,.075,abs(arc)/(.35+.75*body))));
    }
    return ink;
  }`
const vertexShader='void main(){gl_Position=vec4(position.xy,0.,1.);}'
const fragmentShader=`
  uniform sampler2D ink,deep,chance; uniform vec2 size,anchor; uniform float range,unit,pen,solid;
  // Four chances at once, one step of a small tile for every whole number.
  vec4 noise(vec2 a){return texture2D(chance,a/128.);}
  // Distance from the eye, counted in pixels.
  float far(vec2 at){return texture2D(deep,at/size).r*range/unit;}
  // How sharply the surface bends between two opposite neighbors. A flat surface gives nothing, however steep.
  float bend(vec2 at,vec2 d,float here){return far(at+d)+far(at-d)-2.*here;}
  void main(){
    vec2 at=gl_FragCoord.xy,world=at+anchor;
    // The hand is not steady: the line strays a little and presses unevenly. Both belong to the place, not to the screen.
    vec4 slow=noise(world/(19.*pen)); vec2 hand=slow.xy-.5; float press=slow.z;
    vec2 on=at+hand*1.5*pen; float here=far(on),w=pen*(.55+.4*press);
    vec4 b=vec4(bend(on,vec2(w,0.),here),bend(on,vec2(0.,w),here),bend(on,vec2(w,w)*.7,here),bend(on,vec2(w,-w)*.7,here))/pen;
    vec4 rim=max(b,0.),fold=max(-b,0.);
    float outline=smoothstep(7.,26.,max(max(rim.x,rim.y),max(rim.z,rim.w)));
    float inner=smoothstep(1.6,5.,max(max(fold.x,fold.y),max(fold.z,fold.w)))*(1.-smoothstep(9.,20.,max(max(fold.x,fold.y),max(fold.z,fold.w))));
    float line=max(outline*(.62+.38*press),inner*.34);
    vec4 raw=texture2D(ink,at/size); vec3 c=raw.rgb;
    float light=dot(c,vec3(.3,.59,.11));
    // Washes pool and thin out.
    float pool=noise(world/(64.*pen)).x*.6+slow.w*.4-.5;
    c*=1.+pool*.13;
    c=mix(c,c*c*vec3(1.05,1.,.92)+c*.12,line*.86);
    float grain=noise(world/(1.4*pen)).x-.5;
    c+=grain*.05*(.35+light);
    gl_FragColor=vec4(c,max(raw.a,solid));
  }`

// Draws a scene for an orthographic camera and lays the finish over it. solid 0 keeps a clear background clear.
export function createInk(renderer,{solid=1}={}) {
  const page=new T.WebGLRenderTarget(1,1,{samples:4,depthTexture:new T.DepthTexture(1,1)})
  // The page holds screen colors, as the canvas would. three.js writes linear light to any other target.
  page.isXRRenderTarget=true
  Object.assign(page.texture,{colorSpace:T.SRGBColorSpace,internalFormat:'RGBA8'})
  const dice=randomSource(29),chance=new T.DataTexture(Uint8Array.from({length:128*128*4},()=>dice()*256),128,128)
  Object.assign(chance,{wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping,magFilter:T.LinearFilter,minFilter:T.LinearFilter,needsUpdate:true})
  const uniforms={chance:{value:chance},ink:{value:page.texture},deep:{value:page.depthTexture},size:{value:new T.Vector2()},anchor:{value:new T.Vector2()},range:{value:1},unit:{value:1},pen:{value:1},solid:{value:solid}}
  const sheet=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,depthTest:false,depthWrite:false}))
  sheet.frustumCulled=false
  const desk=new T.Scene(),eye=new T.Camera(),size=new T.Vector2(),right=new T.Vector3(),up=new T.Vector3()
  desk.add(sheet)
  return {draw(scene,camera) {
    renderer.getDrawingBufferSize(size)
    if(page.width!==size.x||page.height!==size.y) page.setSize(size.x,size.y)
    renderer.setRenderTarget(page); renderer.render(scene,camera); renderer.setRenderTarget(null)
    const unit=(camera.top-camera.bottom)/camera.zoom/size.y
    right.setFromMatrixColumn(camera.matrixWorld,0); up.setFromMatrixColumn(camera.matrixWorld,1)
    uniforms.size.value.copy(size); uniforms.unit.value=unit; uniforms.range.value=camera.far-camera.near
    uniforms.pen.value=Math.max(1,size.y/Math.max(1,renderer.domElement.clientHeight))
    uniforms.anchor.value.set(camera.position.dot(right)/unit%8192,camera.position.dot(up)/unit%8192)
    renderer.render(desk,eye)
  }}
}
