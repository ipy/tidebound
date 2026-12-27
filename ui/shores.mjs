import {PORTS} from '../sim/region/data.mjs'
import {withFounded} from '../sim/region/founded.mjs'
// How towns look around the world: one row for each port outside the first nine, built from shared pieces.
// Landmarks are period-inspired inventions that follow what is known of each place, not surveys of real buildings.
const DARK=0x3a2a22,PALE=0xf4ead4,WOOD=0x6f4630,GOLD=0xe6b44c,ROOF=0xc4754c,GREY=0xa9a498,LEAD=0x7d949b
const M=[.4,-10.4],L=[-9.6,-8],S=[22,2] // the square, the corner beside a painted church, the water east of the quay

// house style, 'church' where the painted church fits, planting, quayside trade, wall tints, landmarks as [builder, options]
const WARM=[0xffffff,0xfff1d5,0xffe2c4,0xf6efdc],PLAIN=[0xffffff]
// A town a captain founds is built in the manner of its coast, with one landmark of its own.
const YOUNG={
  latin:['painted','church','med',WARM,['belfry',{c:0xf0e2c0,h:6.4}]],main:['painted','none','palm',WARM,['chapel',{c:0xf6eedb}]],north:['timbered','spire','north',PLAIN,['steeple',{h:5.4,c:0xc9b698,roof:0x5f6a70}]],
  muscovy:['timbered','none','north',PLAIN,['chapel',{c:0xb08a60}]],ottoman:['ottoman','mosque','med',PLAIN,['mosque',{domes:1,mins:[[4.4,7]],c:0xefe6d2}]],maghreb:['kasbah','mosque','palm',PLAIN,['mosque',{domes:0,mins:[[3.6,7]],c:0xe9d2a4,square:true}]],
  guinea:['clay','none','palm',PLAIN,['palisade',{}]],swahili:['coral','mosque','palm',PLAIN,['mosque',{domes:1,mins:[],c:0xf0e6d0}]],arabia:['flat','mosque','palm',PLAIN,['mosque',{domes:1,mins:[[4.2,6.6]],c:0xf0e2c0}]],
  hind:['haveli','none','palm',PLAIN,['chapel',{c:0xe9cfa4}]],malabar:['steep','none','palm',PLAIN,['longhouse',{x:.4,z:-10.4,c:0xc9a45c}]],siam:['siam','none','palm',PLAIN,['longhouse',{x:.4,z:-10.4,c:0xc9a45c}]],malay:['saddle','none','palm',PLAIN,['longhouse',{x:.4,z:-10.4,c:0xb98a56}]],
  ming:['tiled','none','north',PLAIN,['redhall',{x:.4,z:-10.4,tiers:1,c:0xb5523a,roof:0x4d5a60}]],ryukyu:['redtile','none','palm',PLAIN,['shurei',{}]],japan:['machiya','none','north',PLAIN,['shrine',{}]],joseon:['hanok','none','north',PLAIN,['pavilion',{}]]
}
const young=id=>{ const [style,holy,green,tones,mark]=YOUNG[PORTS[id].culture],trade=PORTS[id].makes.map(m=>m[0]).find(g=>['fish','salt','timber','pitch','grain'].includes(g))??'cloth'; return [style,holy,green,trade,tones,mark] }
export const SHORES=withFounded({
  trieste:['painted','church','med','salt',[0xf3ead8,0xffffff,0xe9dcc4,0xdde3e2],['crag',{x:-13,h:15,keep:0xd8cbb0}],['ribs',{}]],
  cattaro:['painted','church','med','cloth',[0xe6e0d2,0xf4eee0,0xdad4c6,0xfff6e2],['range',{c:0x8d8a80,h:34,walls:true}],['islet',{}]],
  durazzo:['painted','mosque','med','salt',[0xffffff,0xf4f1e4,0xf9efd8,0xe9ecec],['mosque',{domes:1,mins:[[4.4,8.4]]}],['drum',{h:5,r:3.6,c:0xc49a78}]],
  brindisi:['painted','church','med','grain',[0xffffff,0xfff6e2,0xf9e6c4,0xf6efe0],['columns',{}],['fort',{c:0xc9764f,w:8,round:true}]],
  corfu:['painted','church','med','cloth',[0xf6d9b0,0xffe9c8,0xf2c7a0,0xfff3dc],['rock',{peaks:2,c:0xb0a48c}]],
  candia:['painted','church','med','grain',[0xf6e6c8,0xffffff,0xefd9b4,0xfff1d5],['fort',{c:0xd6bd92,w:9,h:4.2}],['mills',{n:3,x:31}]],
  famagusta:['painted','none','palm','salt',[0xf4e2bc,0xfff1d5,0xe9d3a6,0xffffff],['gothic',{c:0xe6cf9e}],['fort',{c:0xd9bd88,w:8,round:true}]],
  chios:['painted','church','med','pitch',[0xe6dac2,0xf6ead0,0xd8ccb8,0xffffff],['mills',{n:4,x:20}]],
  salonica:['ottoman','mosque','med','cloth',PLAIN,['mosque',{domes:3,mins:[[4.6,9]],c:0xd9a47e}],['drum',{h:10,r:3,c:0xf4efe2,top:true}]],
  tripoli:['flat','mosque','palm','cloth',PLAIN,['mosque',{domes:3,mins:[[-4.4,7]],c:0xe9d2a4,square:true}],['crag',{x:14,h:13,keep:0xd6b98a}]],
  naples:['painted','church','med','grain',[0xf6cf9e,0xf2b99a,0xffe6c0,0xe9d3b0],['volcano',{x:16,h:30,r:36,c:0x7f7a72}],['fort',{c:0xd9b984,w:9,h:4.4,keep:1.8}]],
  palermo:['painted','none','palm','grain',[0xf6d9a8,0xffe9c4,0xf0c894,0xfff4de],['mosque',{domes:3,row:true,dome:0xb5453a,c:0xe3c48e}],['belfry',{c:0xe0c08a,h:8}]],
  livorno:['painted','church','med','fish',[0xf6d0a4,0xffe9c4,0xf2dcc0,0xffffff],['light',{c:0xf6f0e2,h:9,n:8,wide:1.9}]],
  marseille:['painted','church','med','cloth',[0xffeccf,0xf6d9b4,0xffffff,0xe9dcc4],['crag',{x:-10,h:19,chapel:true}],['drum',{h:8,r:2.6,c:0xe6cfa4,square:true,top:true}]],
  barcelona:['painted','church','med','cloth',[0xf4dcb4,0xe9c79c,0xfff1d5,0xf6e6c8],['sheds',{n:4,c:0xd6b88a}],['belfry',{c:0xd9bf92,h:8.6,n:8,flat:true}]],
  algiers:['kasbah','mosque','palm','cloth',PLAIN,['mosque',{domes:4,mins:[[4.6,7.6]],c:0xfaf6ea,square:true}],['mole',{c:0xe6d2ac,h:7}]],
  tunis:['kasbah','mosque','palm','grain',PLAIN,['mosque',{domes:1,mins:[[-4.2,10.4]],c:0xe9d2a4,square:true,wide:1.1,arcade:true}],['rock',{peaks:1,c:0xe6d2ac,h:3}]],
  malta:['painted','church','med','cloth',[0xf2d9a4,0xf9e6bc,0xe9cc94,0xfff1d0],['fort',{c:0xe0c08a,w:14,h:4.8,keep:3}]],
  caffa:['ottoman','mosque','north','fish',PLAIN,['mosque',{domes:1,mins:[[4.4,8]],c:0xe3d3b0}],['walls',{c:0xb3a48c,towers:6}],['fort',{c:0xb3a48c,w:12,h:4.4,round:true}]],
  trebizond:['ottoman','none','med','timber',PLAIN,['basilica',{c:0xc9b190,drum:true}],['range',{c:0x5f7350,h:26}],['drum',{h:6,r:2.7,c:0xb5a184}]],
  akkerman:['ottoman','mosque','north','grain',PLAIN,['mosque',{domes:1,mins:[[4.2,6.8]],c:0xefe6d2}],['fort',{c:0xc2b59c,w:14,h:4.6,round:true,keep:2.4}]],
  porto:['painted','church','med','grain',[0xe9e2d6,0xf6d9b4,0xe6ecec,0xffe2c4],['belfry',{c:0xb8b0a2,h:9,flat:true}],['walls',{c:0xa9a094,towers:5}],['ribs',{}]],
  bilbao:['timbered','spire','north','timber',PLAIN,['steeple',{h:7.2,c:0xc9b698,roof:0x8a5a44}],['sheds',{n:3,c:0xb8a88c}]],
  bordeaux:['painted','none','med','grain',[0xf6e6c4,0xfff1d5,0xefdcb8,0xffffff],['steeple',{h:10.5,c:0xe6d6b2,roof:0xcfc0a0}],['gate',{c:0xe9dabb,cones:true}]],
  saintmalo:['crow','none','north','fish',PLAIN,['steeple',{h:7.4,c:0xb3aca0,roof:0x5f6a70}],['fort',{c:0xb0a798,w:13,h:4.2}]],
  funchal:['painted','church','palm','grain',[0xffffff,0xfff1d5,0xffffff,0xffe6c4],['range',{c:0x5f7f4a,h:34}],['belfry',{c:0xfaf4e4,h:7.4,cap:0x4f7f8a}],['fort',{c:0xf0e6d0,w:8,h:3.8,keep:1.8}]],
  laspalmas:['painted','church','palm','fish',[0xffe6b8,0xffffff,0xf6cfa4,0xe6f0ee],['fort',{c:0xb59a76,w:6,h:4.6}],['volcano',{x:-18,h:20,r:30,c:0x9a7a58}]],
  angra:['painted','none','med','grain',[0xffffff,0xfff4de,0xf6e0e0,0xe6eef0],['twins',{c:0xfaf4e4,cap:0xc96a5a,h:6.4}],['volcano',{x:24,h:15,r:24,c:0x5f7f4a}]],
  safi:['kasbah','mosque','palm','pitch',PLAIN,['mosque',{domes:0,mins:[[3.6,8]],c:0xe3b98a,square:true,wide:.95}],['fort',{c:0xd0a06c,w:10,h:4.6}]],
  bristol:['timbered','spire','north','cloth',PLAIN,['steeple',{h:9.6,c:0xc9bda6,roof:0xb8ae9a}],['bridge',{houses:true}]],
  dublin:['crow','spire','north','fish',PLAIN,['cruciform',{c:0xa8a294,h:5.4}],['drum',{h:6.4,r:3,c:0x9d978a}]],
  leith:['crow','spire','north','fish',PLAIN,['steeple',{h:5,c:0xb0a796,roof:0x6a7074}],['crag',{x:4,h:19,keep:0x8f897c,c:0x6a6f62}],['ribs',{}]],
  amsterdam:['gable','spire','north','fish',PLAIN,['steeple',{h:6.8,c:0xb0705a,roof:0x5f6f74,onion:true}],['mills',{n:1,x:22,big:true}]],
  hamburg:['gable','spire','north','timber',PLAIN,['steeple',{h:8.4,c:0xa85a42,roof:0x5f8f80}],['steeple',{x:-9.6,z:-20,h:9,c:0xa85a42,roof:0x5f8f80}],['walls',{c:0x9c5a44,towers:4}],['mills',{n:1,x:21,big:true}]],
  lubeck:['gable','spire','north','salt',PLAIN,['twins',{c:0xa5553e,cap:0x5f8f80,h:8.6,sharp:true}],['gate',{c:0x9c4f3a,cones:true,wide:1.35}]],
  copenhagen:['timbered','spire','north','fish',PLAIN,['steeple',{h:7.6,c:0xb0624a,roof:0x6fa08c}],['ringfort',{c:0xb5684e}]],
  bergen:['bryggen','none','north','fish',PLAIN,['tower',{c:0xb8b0a2,h:7}],['range',{c:0x59705a,h:27}]],
  stockholm:['bryggen','spire','north','timber',PLAIN,['steeple',{h:7,c:0xc06a4a,roof:0x4f6a62}],['drum',{h:8.6,r:2.5,c:0xd6c4a4,top:true,crowns:true}]],
  riga:['gable','spire','north','timber',PLAIN,['steeple',{h:9,c:0xa85a42,roof:0x5f8f80,tall:1.5}],['drum',{h:6.6,r:2.7,c:0xb0624a,cone:0x8a4a34}]],
  arguin:['thatch','none','palm','fish',PLAIN,['fort',{c:0xe3cfa4,w:7,h:3.6,keep:2}]],
  benin:['clay','none','palm','timber',PLAIN,['obas',{}]],
  saotome:['thatch','none','palm','timber',PLAIN,['needle',{}],['chapel',{c:0xfaf4e4}]],
  sofala:['thatch','none','palm','fish',PLAIN,['fort',{c:0xe0cca0,w:8,h:4.2,keep:3}]],
  kilwa:['coral','mosque','palm','cloth',PLAIN,['mosque',{domes:5,grid:true,c:0xf0e6cc,dome:0xe0d4b8}],['palace',{c:0xe6dabc}]],
  mombasa:['coral','mosque','palm','timber',PLAIN,['mosque',{domes:0,mins:[[4,6.4]],c:0xf6f0dc,cone:true}],['pillars',{n:4}]],
  malindi:['coral','mosque','palm','grain',PLAIN,['mosque',{domes:1,c:0xf6f0dc,mins:[]}],['cross',{}]],
  mogadishu:['coral','mosque','palm','cloth',PLAIN,['mosque',{domes:2,mins:[[-4.4,9.4]],c:0xfaf4e4,round:true}],['drum',{h:7.4,r:2.2,c:0xf0e6cc,top:true}]],
  mazalagem:['thatch','mosque','palm','fish',PLAIN,['mosque',{domes:0,mins:[[3.4,3.6]],c:0xf0e2c0,cone:true}],['longhouse',{x:-8,z:-30,c:0xc9a45c}]],
  jeddah:['tower','mosque','palm','cloth',PLAIN,['mosque',{domes:1,mins:[[-4.6,8.6],[4.6,8.6]],c:0xf0dfba}],['walls',{c:0xd9b47c,towers:6}],['fort',{c:0xd9b47c,w:13,h:4,round:true}]],
  massawa:['coral','mosque','palm','salt',PLAIN,['mosque',{domes:3,row:true,c:0xf4e8cc,mins:[[4.6,5.4]]}],['range',{c:0x9a7a5c,h:28}]],
  mocha:['tower','mosque','palm','cloth',PLAIN,['mosque',{domes:4,mins:[[4.2,11]],c:0xffffff,rings:true}]],
  muscat:['flat','mosque','palm','fish',PLAIN,['crag',{x:-15,h:13,keep:0xd8b888,c:0x7a6654}],['crag',{x:18,h:11,keep:0xd8b888,c:0x7a6654}],['mosque',{domes:1,c:0xfaf4e4,mins:[]}],['rock',{peaks:1,c:0xd8b888,h:6}]],
  basra:['flat','mosque','palm','grain',PLAIN,['mosque',{domes:2,mins:[[4.4,8.8]],c:0xd9b47c,dome:0x3f8f9c}],['reeds',{}]],
  diu:['flat','church','palm','cloth',PLAIN,['belfry',{c:0xfaf4e4,h:7}],['fort',{c:0xd3b482,w:15,h:5,round:true}]],
  surat:['haveli','none','palm','cloth',PLAIN,['shikhara',{c:0xe9d6b0,n:3}],['fort',{c:0xb98a62,w:9,h:4.8,round:true,keep:1.4}]],
  cochin:['steep','temple','palm','timber',PLAIN,['nets',{}],['eaves',{tiers:2,c:0xf0e6d0,roof:0xb5623f}]],
  colombo:['steep','none','palm','timber',PLAIN,['stupa',{c:0xffffff,r:4,h:5}],['fort',{c:0xc9ab80,w:7}]],
  nagapattinam:['flat','temple','palm','cloth',PLAIN,['gopuram',{}],['vihara',{}]],
  chittagong:['bangla','mosque','palm','grain',PLAIN,['mosque',{domes:4,row:true,c:0xb5684a,dome:0xb87452,mins:[]}],['range',{c:0x5f8050,h:15}]],
  pegu:['steep','none','palm','timber',PLAIN,['stupa',{c:0xe6b040,r:5,h:9,tiers:true}]],
  aceh:['steep','tiered','palm','fish',PLAIN,['eaves',{tiers:4,c:0xf0e6d0,roof:0x6a4a34}],['volcano',{x:-14,h:24,r:32,c:0x5a7050}],['stilts',{}]],
  patani:['steep','mosque','palm','salt',PLAIN,['arches',{c:0xb5623f}],['longhouse',{x:14,z:-32,c:0x8a5f3c}]],
  ayutthaya:['siam','none','palm','grain',PLAIN,['prang',{}],['wat',{}]],
  brunei:['steep','none','palm','fish',PLAIN,['stilts',{}],['eaves',{tiers:3,c:0xd9a45c,roof:0x8a6a40}]],
  makassar:['saddle','none','palm','grain',PLAIN,['hornhouse',{}],['fort',{c:0xb0624a,w:11,h:3.2}]],
  banda:['steep','none','palm','fish',PLAIN,['volcano',{x:26,z:-34,h:23,r:20,c:0x5a5a50,smoke:true}],['council',{}],['stilts',{}]],
  japara:['steep','tiered','palm','timber',PLAIN,['eaves',{tiers:3,c:0xb0624a,roof:0x8a4a34}],['split',{}]],
  guangzhou:['tiled','none','north','cloth',PLAIN,['pagoda',{tiers:8,c:0xf0e2c4,roof:0x3f7a66,x:-9.6,z:-18}],['redhall',{x:.4,z:-10.4,tiers:2}],['rock',{peaks:1,c:0xc9bda4,h:4}]],
  ningbo:['tiled','none','north','cloth',PLAIN,['pagoda',{tiers:6,c:0xd9ccb0,roof:0x4d5a5c,x:8,z:-34,big:1.5}],['redhall',{x:.4,z:-10.4,tiers:1,c:0x7a4a34}],['bridge',{arch:true}]],
  hoian:['tiled','none','palm','cloth',PLAIN,['redhall',{x:.4,z:-10.4,tiers:1,c:0xe0a83a,roof:0xb5623f}],['cham',{}]],
  cebu:['steep','none','palm','fish',PLAIN,['longhouse',{x:.4,z:-10.4,c:0xc9a45c}],['palisade',{}]],
  sakai:['machiya','none','north','cloth',PLAIN,['kura',{}],['pagoda',{tiers:3,c:0xb5523a,roof:0x4d5a60,x:9,z:-33,big:1.4}],['lantern',{}]],
  hakata:['machiya','none','north','timber',PLAIN,['shrine',{}],['torii',{}]],
  kagoshima:['machiya','none','north','fish',PLAIN,['volcano',{x:4,z:-64,h:30,r:34,c:0x6e665e,smoke:true}],['kura',{small:true}]],
  naha:['redtile','none','palm','cloth',PLAIN,['shurei',{}],['walls',{c:0xd9ccae,towers:0,curve:true}]],
  busan:['hanok','none','north','fish',PLAIN,['pavilion',{}],['walls',{c:0xa8a294,towers:2,gate:true}]],
  nombrededios:['steep','none','palm','timber',PLAIN,['chapel',{c:0xf0e2c0}],['palisade',{}]],
  sanjuan:['painted','church','palm','grain',[0xffd9a0,0xe6eef0,0xffffff,0xf6c1a4],['fort',{c:0xd3b27e,w:10,h:6,keep:2.4}]],
  campeche:['painted','church','palm','salt',[0xffe2a4,0xffffff,0xf6cdb4,0xe3eef0],['pyramid',{}],['palisade',{}]],
  olinda:['painted','none','palm','timber',[0xffffff,0xffe6c0,0xf6d0c4,0xe6eef0],['twins',{c:0xfaf4e4,cap:0xe9dcc0,h:5.4}],['crag',{x:-16,h:11,chapel:true,c:0x5f8050}],['wheel',{}]],
  saovicente:['thatch','none','palm','grain',PLAIN,['chapel',{c:0xf6eedb}],['wheel',{}]],
  panama:['painted','none','palm','timber',[0xfff1d5,0xffffff,0xf4d9b4,0xefe2c8],['tower',{c:0xd3bd94,h:9.4,belfry:true}],['sheds',{n:3,c:0xcdb48a}]],
  guayaquil:['steep','none','palm','timber',PLAIN,['ribs',{}],['chapel',{c:0xf0e2c0}]],
  realejo:['steep','church','palm','pitch',PLAIN,['volcano',{x:-20,h:26,r:26,c:0x6a7058,smoke:true}],['volcano',{x:14,z:-66,h:20,r:24,c:0x6a7058}],['ribs',{}]],
  valparaiso:['thatch','none','med','fish',PLAIN,['range',{c:0x9a8a5c,h:14}],['chapel',{c:0xf6eedb}]]
},young)
// Builders that stand in the water east of the quay, where rocks would lie otherwise.
const AFLOAT=new Set(['fort','drum','light','mole','mills','sheds','rock','gate','bridge','ringfort','palace','pillars','cross','nets','stilts','palisade','torii','lantern','wheel','ribs','split','reeds','vihara','islet'])
export const afloat=port=>SHORES[port]?.slice(5).some(([name])=>AFLOAT.has(name))

// tools come from abroad.mjs: hip, windows, dome, minaret, fort and spire.
export function raise(k,port,tools) {
  const {box,post,pole,quad,tri,as}=k,{hip,windows,dome,minaret,fort,spire}=tools
  const gable=(x,y,z,w,d,h,c,wall)=>{ as('tile',()=>{ quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y+h,z],[x-w/2,y+h,z],c); quad([x+w/2,y,z-d/2],[x-w/2,y,z-d/2],[x-w/2,y+h,z],[x+w/2,y+h,z],c,.7) }); if(wall) { tri([x+w/2-.1,y,z+d/2],[x+w/2-.1,y,z-d/2],[x+w/2-.1,y+h,z],wall,.85); tri([x-w/2+.1,y,z+d/2],[x-w/2+.1,y+h,z],[x-w/2+.1,y,z-d/2],wall,.8) } }
  const merlons=(x,y,z,r,n,c)=>{ for(let i=0;i<n;i++) { const a=i/n*2*Math.PI; box(x+Math.cos(a)*r,y,z+Math.sin(a)*r,.5,.6,.5,c) } }
  const mill=(x,z,s,c)=>{ post(x,-.3,z,1.2,1.8*s,GREY,1.7*s,10); post(x,.8,z,3.4*s,1.25*s,c,.95*s,12); post(x,.8+3.4*s,z,1.3*s,1.15*s,0x8a6a48,.1,12); const y=.8+3.3*s; for(let i=0;i<6;i++) { const a=i*Math.PI/3+.3,p=[x+Math.cos(a)*2.3*s,y+Math.sin(a)*2.3*s,z+1.25*s],q=[x+Math.cos(a+.42)*1.9*s,y+Math.sin(a+.42)*1.9*s,z+1.25*s]; pole([x,y,z+1.2*s],p,.05,WOOD); tri([x,y,z+1.25*s],p,q,0xf6ead0) } }
  const works={
    fort:o=>fort(k,o.c,o),
    drum({h,r,c,top,square,crowns,cone}) { const [x,z]=S; post(x,-.3,z,.9,r+.9,GREY,r+.6,12); if(square) { box(x,h/2,z,r*2,h,r*2,c); windows(k,x,1.2,z,r*2,r*2,2,Math.floor(h/2.2),2) } else { post(x,.3,z,h,r,c,r*.93,18); for(let i=0;i<Math.floor(h/2.4);i++) box(x+(i%2?.8:-.5),1.8+i*2.3,z+r*.97,.34,.7,.12,DARK) } box(x,h+.3,z,.01,.01,.01,c); if(square) for(const a of [-1,0,1]) for(const b of [-1,1]) box(x+a*r*.8,h+.3,z+b*r*.9,.6,.6,.4,c); else merlons(x,h+.55,z,r*.88,12,c)
      if(top) { post(x,h+.2,z,1.9,r*.5,c,r*.46,12); post(x,h+2.1,z,1.2,r*.62,cone??0x8a5a44,.06,12) } if(cone&&!top) post(x,h+.2,z,3,r*1.08,cone,.08,16); if(crowns) for(const a of [-.55,0,.55]) post(x+a,h+3.3+(a?0:.5),z,.3,.2,GOLD,.28,6) },
    light({c,h,n,wide}) { const [x,z]=S; post(x,-.3,z,1.4,wide+1.3,GREY,wide+.9,n); post(x,1,z,h,wide,c,wide*.78,n); post(x,1+h,z,.3,wide*1.15,PALE,wide*1.15,n); post(x,1.3+h,z,1.2,wide*.5,0xffd27a,wide*.5,8); post(x,2.5+h,z,.9,wide*.7,0x8a4a34,.05,8); for(let i=0;i<3;i++) box(x,2.5+i*2.4,z+wide*.9,.4,.8,.1,DARK) },
    mole({c,h}) { const [x,z]=S; for(let i=0;i<9;i++) box(14+i*2.6,.5,z,2.55,1.8,3.2,i%2?c:0xd9c49b); fort(k,c,{x:x+6,z,w:7,h:3.6}); post(x-1,1.2,z,h,1.3,0xfaf6ea,1.05,8); post(x-1,1.2+h,z,1,.6,0xffd27a,.6,8); post(x-1,2.2+h,z,.7,.8,0x3f7a5c,.05,8) },
    mills({n,x,big}) { for(let i=0;i<n;i++) { if(!big) box(x+i*5.2,.3,S[1],5.1,1.4,3.6,0xc9b698); mill(x+i*5.2,S[1],big?1.75:1,big?0x8a5a3c:0xf6eedb) } },
    sheds({n,c}) { for(let i=0;i<n;i++) { const x=16.5+i*4.3,z=1.4; box(x,2.2,z,4.2,4.6,6,c); post(x,1.4,z+3,.1,1.5,DARK,1.5,14); box(x,1.1,z+3.02,3,2.6,.08,DARK); gable(x,4.5,z,4.4,6.4,1.8,ROOF,c); pole([x-1.2,.2,z+4.6],[x+1,.9,z+3.2],.12,WOOD) } },
    islet() { const [x,z]=S; post(x,-.5,z,1.6,5.4,0x9a9484,4.6,14); box(x-.6,2.3,z-.4,3.6,2.4,3,0xe9e0cc); gable(x-.6,3.5,z-.4,4,3.5,1.1,ROOF,0xe9e0cc); post(x+2.2,1,z-.4,3,1.4,0xe9e0cc,1.4,12); dome(k,x+2.2,4,z-.4,1.35,0x5f9aa0); box(x-3.1,3.2,z,1.1,4.4,1.1,0xe9e0cc); post(x-3.1,5.4,z,1.1,.8,ROOF,.05,4); box(x-.6,1.9,z+1.13,.7,1.5,.05,WOOD) },
    rock({peaks,c,h:tall}) { for(let i=0;i<peaks;i++) { const x=20+i*8,h=tall??6+i*2.4; post(x,-.4,1.4,h,5.4,0x7f7a68,2.3,9); box(x,h+1.2,1.4,3.6,2.6,3.2,c); windows(k,x,h,1.4,3.6,3.2,2,1,1); for(const a of [-1.2,0,1.2]) box(x+a,h+2.8,2.8,.6,.6,.4,c) } box(peaks>1?24:20,2,3.4,peaks>1?17:9.5,2.4,1.6,c); for(let i=0;i<(peaks>1?12:7);i++) box(16+i*1.35,3.5,4,.7,.6,.4,c) },
    gate({c,cones,wide=1}) { const [x,z]=S; for(const a of [-1,1]) { post(x+a*2.9*wide,-.3,z,7,1.9*wide,c,1.75*wide,16); for(let i=0;i<3;i++) post(x+a*2.9*wide,1.6+i*1.9,z,.16,1.93*wide,PALE,1.93*wide,16); if(cones) post(x+a*2.9*wide,6.7,z,4.6,2.1*wide,0x5a666c,.05,16) } box(x,3.4,z-.2,4*wide,6.6,2.6,c); box(x,1.7,z+1.12,1.7*wide,3.4,.1,DARK); for(let i=0;i<4;i++) box(x-1.2*wide+i*.8*wide,5.4,z+1.14,.42,1,.08,DARK); gable(x,6.7,z-.2,4.4*wide,2.8,1.7,0x6a4438,c) },
    bridge({houses,arch}) { const z=1.2; if(arch) { for(let i=0;i<14;i++) { const t=i/13,y=Math.sin(Math.PI*t)*4.2; box(15+t*16,y+.2,z,1.4,.5,3,0xbdb4a2); for(const s of [-1.4,1.4]) box(15+t*16,y+.8,z+s,.2,.8,.2,0xd9d0bc); box(15+t*16,(y-.6)/2,z,1.3,Math.max(.1,y*(Math.abs(t-.5)>.32?1:.12)),2.6,0xa9a292) } } else { for(let i=0;i<5;i++) { const x=15+i*4; box(x,1,z,1.3,3,3.6,GREY); box(x+2,2.3,z,4.2,.7,3.4,0xb5ab98); if(houses&&i<4) { box(x+2,4.3,z,3.4,3.4,2.8,[0xefe2c4,0xd9b88a,0xf4ead4,0xc98a62][i]); for(let j=0;j<5;j++) box(x+.5+j*.75,4.3,z+1.43,.11,3.4,.06,DARK); windows(k,x+2,3,z,3.4,2.8,3,2,1.4); gable(x+2,6,z,3.8,3.2,1.6,0x7a5a40,0xefe2c4) } } } },
    ringfort({c}) { const [x,z]=S; post(x,-.3,z,3.6,5,c,4.8,20); merlons(x,3.6,z,4.6,18,c); box(x-1,4.6,z-1,2.6,6,2.6,c); windows(k,x-1,3.4,z-1,2.6,2.6,2,2,2); post(x-1,7.6,z-1,1.4,1.1,0x6fa08c,.7,8); post(x-1,9,z-1,2.4,.8,0x6fa08c,.03,8); box(x+1.8,4.4,z,2.8,2.2,3,c); gable(x+1.8,5.5,z,3.2,3.4,1.5,ROOF,c) },
    palace({c}) { const [x,z]=S; box(x,1,z,13,2.4,5.4,c); for(let i=0;i<8;i++) { box(x-5.4+i*1.55,1.1,z+2.73,.8,1.5,.06,DARK); post(x-5.4+i*1.55,2.2,z,.5,.8,0xf4ecd6,.1,10) } post(x+4,2.2,z-.4,2.6,1.9,c,1.8,8); post(x+4,4.8,z-.4,1.6,1.9,0xf4ecd6,.05,8) },
    pillars({n}) { for(let i=0;i<n;i++) { const x=18+i*3.4; box(x,.6,1.6,2.6,1.6,2.2,0xf0e6cc); post(x,1.3,1.6,4.6+(i%2)*1.4,.5,0xfaf4e4,.38,8); post(x,5.9+(i%2)*1.4,1.6,.4,.55,0x7fa8a0,.3,8) } },
    cross() { const [x,z]=S; post(x,-.4,z,2.4,3.4,GREY,1.8,8); post(x,2,z,5.4,.62,0xfaf4e4,.5,10); post(x,7.4,z,1.2,.7,0xf0e6cc,.05,10); box(x,9,z,.16,1.4,.16,0xd9ccae); box(x,9.2,z,.9,.16,.16,0xd9ccae); for(let i=0;i<8;i++) box(12.6+i*1.3,.3,z,1.1,.9,1.4,GREY) },
    nets() { for(let i=0;i<4;i++) { const x=17+i*5,z=2.6; box(x,.9,z-1.4,3,.16,2.4,WOOD); for(const a of [-1.2,1.2]) post(x+a,-.5,z-1,1.5,.1,WOOD); const top=[x,6,z+1]; pole([x-.8,.9,z-1.2],top,.1,0x8a6a48); pole([x+.8,.9,z-1.2],top,.1,0x8a6a48); const c=[[-2,3],[2,3],[2,-1],[-2,-1]].map(([a,b])=>[x+a,2.4+(i%2),z+1.4+b*.6]); c.forEach(p=>pole(top,p,.05,0xa7855c)); quad(...c,0x9fb0a4,.9); const sag=[x,1.4+(i%2),z+1.8]; c.forEach((p,j)=>tri(p,c[(j+1)%4],sag,0x7f9890)); pole(top,[x,3,z-3],.05,WOOD); for(let j=0;j<3;j++) post(x+(j-1)*.4,2.2,z-3,.3,.2,GREY,.2,6) } },
    stilts() { for(let i=0;i<5;i++) { const x=15.5+i*4,z=1.4+(i%2)*1.6; for(const a of [-1.3,0,1.3]) for(const b of [-1.1,1.1]) post(x+a,-.6,z+b,1.7,.09,WOOD); box(x,1.1,z,3.2,.14,2.8,0x8a5f3c); as('plank',()=>box(x,1.9,z,2.7,1.5,2.1,[0xa5744a,0xc09060,0x94603a][i%3])); box(x+.4,1.8,z+1.07,.5,1.1,.05,DARK); hip(k,x,2.6,z,3.8,3.4,1.6,0xc9a45c,{ridge:.55,cover:'thatch'}); if(i<4) box(x+2,1.05,z+.4,1.4,.1,.7,0xa7855c) } },
    palisade() { for(let i=0;i<22;i++) post(15+i*.72,-.5,1.4+Math.sin(i*.9)*.12,3.2+(i%3)*.25,.32,[0x7a5534,0x8a6440,0x6f4a2e][i%3],.05,6); box(21,3.6,.4,3.2,.2,2.6,WOOD); for(const a of [-1.3,1.3]) for(const b of [-.6,1.3]) post(21+a,0,b,3.6,.13,WOOD); hip(k,21,4.9,.4,4,3.4,1.3,0xc9a45c,{ridge:.3,cover:'thatch'}); for(const a of [-1.3,1.3]) post(21+a,3.6,1.3,1.4,.08,WOOD) },
    torii() { for(const [x,s] of [[21,1],[30,.6]]) { const z=2; for(const a of [-1,1]) post(x+a*2.3*s,-.5,z,6.4*s,.32*s,0xb8412f,.27*s,10); box(x,4.8*s,z,5.4*s,.35*s,.35*s,0xb8412f); box(x,5.9*s,z,6.8*s,.45*s,.6*s,0xb8412f); box(x,6.25*s,z,7.4*s,.22*s,.7*s,0x2f2a2a); box(x,5.35*s,z,.5*s,.8*s,.12,GOLD) } },
    lantern() { const x=20,z=2; post(x,-.4,z,2,2.6,GREY,2.1,6); post(x,1.5,z,2.2,.6,0xb3aca0,.5,6); post(x,3.7,z,.4,1.3,0xb3aca0,1.3,6); post(x,4.1,z,1.3,.9,0xffd894,.9,6); post(x,5.4,z,.9,1.9,0x9a9488,.2,6); post(x,6.3,z,.5,.2,0x9a9488,.05,6); for(let i=0;i<7;i++) box(24+i*2.2,.6,z,2.15,2.2,2.6,i%2?0xa9a292:0xb8b0a0) },
    wheel() { const x=20,z=1.8; box(x+3,2,z,5,3.6,4,0xf0e2c0); gable(x+3,3.8,z,5.6,4.8,1.8,ROOF,0xf0e2c0); for(let i=0;i<12;i++) { const a=i*Math.PI/6,b=a+Math.PI/6,p=[x-.3,2+Math.cos(a)*2.3,z+Math.sin(a)*2.3]; pole(p,[x-.3,2+Math.cos(b)*2.3,z+Math.sin(b)*2.3],.12,WOOD); pole([x-.3,2,z],p,.06,WOOD); box(p[0],p[1],p[2],1,.1,.4,0x8a5f3c) } },
    ribs() { const x=22,z=2; pole([x-5.4,.6,z],[x+5.4,1,z],.22,WOOD); for(let i=0;i<11;i++) { const u=x-4.6+i*.92,w=2-Math.abs(i-5)*.18; for(const s of [-1,1]) { pole([u,.7,z],[u,1.5,z+s*w*.8],.11,0xb98350); pole([u,1.5,z+s*w*.8],[u,3.6,z+s*w],.1,0xb98350) } } for(const s of [-1,1]) for(const y of [1.8,2.7]) pole([x-4.6,y,z+s*1.5],[x+4.6,y,z+s*1.5],.07,0xc99a62); for(const u of [-4,0,4]) pole([x+u,-.3,z+3],[x+u,2.6,z+1.9],.09,WOOD) },
    split() { for(const a of [-1,1]) for(let i=0;i<6;i++) box(20+a*(2.7-i*.2),.6+i*1.15,2,2.6-i*.42,1.2,2.4-i*.22,i%2?0xb0624a:0xa3563f); for(let i=0;i<6;i++) box(26+i*1.9,.8,2,1.85,2.4,1.2,0xa3563f) },
    reeds() { const x=22,z=1.6; box(x,.2,z,10,.6,5.4,0xb09a6a); for(let i=0;i<8;i++) { const u=x-4+i*1.14; for(let j=0;j<8;j++) { const a=j*Math.PI/8,b=a+Math.PI/8; pole([u,.4+Math.sin(a)*3.4,z+Math.cos(a)*2.2],[u,.4+Math.sin(b)*3.4,z+Math.cos(b)*2.2],.2,0xc9a860,.2,6) } } as('thatch',()=>{ for(let j=0;j<8;j++) { const a=j*Math.PI/8,b=a+Math.PI/8; quad([x-4,.4+Math.sin(a)*3.3,z+Math.cos(a)*2.1],[x+4,.4+Math.sin(a)*3.3,z+Math.cos(a)*2.1],[x+4,.4+Math.sin(b)*3.3,z+Math.cos(b)*2.1],[x-4,.4+Math.sin(b)*3.3,z+Math.cos(b)*2.1],0xd6b872) } }) },
    vihara() { const [x,z]=S; for(let i=0;i<3;i++) { const w=4.6-i*.9; box(x,1.4+i*2.6,z,w,2.6,w,0xb0624a); for(let j=0;j<3;j++) box(x-w/3+j*w/3,1.5+i*2.6,z+w/2+.02,.5,1.3,.06,DARK); box(x,2.75+i*2.6,z,w+.4,.2,w+.4,0xd08a62) } },
    // On the hills behind.
    volcano({x,z=-56,h,r,c,smoke}) { post(x,2,z,h*.55,r,0x64744e,r*.5,20); post(x,2+h*.55,z,h*.45,r*.5,c,r*.12,18); if(smoke) for(let i=0;i<5;i++) post(x+i*.8,h+2+i*1.5,z,2,1.3+i*.5,0xd8d0c4,1.6+i*.5,9) },
    range({c,h,walls}) { for(const [x,a,b] of [[-34,.62,20],[-16,1,24],[6,.8,22],[25,.95,24],[42,.6,18]]) { post(x,1,-58,h*a*.6,b,c,b*.45,11); post(x+1,1+h*a*.6,-58,h*a*.4,b*.45,c,.4,9) } if(walls) for(let i=0;i<16;i++) { const x=-14+(i%8<4?i%8:8-i%8)*2.6; box(x,6+i*1.05,-42-i*.55,3,1.3,.9,0xd8cbb0) } },
    crag({x,h,keep,chapel,c=0x8d8468}) { post(x,1,-40,h,12,c,5,11); if(keep) { box(x,h+3,-40,8,4.4,5,keep); for(const a of [-4,4]) { post(x+a,h,-38,6.6,1.5,keep,1.4,12); merlons(x+a,h+6.9,-38,1.3,8,keep) } box(x,h+6.4,-40,3,4,3,keep) } if(chapel) { box(x,h+2.4,-40,5,3.4,3.6,PALE); gable(x,h+4.1,-40,5.4,4,1.7,ROOF,PALE); box(x-3,h+4,-40,1.7,7,1.7,PALE); post(x-3,h+7.5,-40,1.6,1.1,ROOF,.05,4) } },
    walls({c,towers,gate,curve}) { for(let i=0;i<20;i++) { const x=-38+i*4,bow=curve?Math.sin(i*.9)*1.6:0; box(x,5.4,-42+bow,4.1,5.4,2.2,c); for(const a of [-1.2,0,1.2]) box(x+a,8.4,-41.2+bow,.7,.7,.4,c) } for(let i=0;i<towers;i++) { const x=-34+i*68/Math.max(1,towers-1); if(gate) { box(x,6,-41.6,5,7,3.6,c) } else box(x,7,-41.6,3.6,9,3.6,c) } if(gate) { box(0,6,-41.4,8,7,4,c); box(0,4.6,-39.3,2.4,4,.1,DARK); for(let i=0;i<5;i++) post(-3+i*1.5,9.5,-40.2,2.2,.2,0xa8332b,.2,8); hip(k,0,11.7,-41.4,10,6.4,2.2,0x5d6a6c,{ridge:.6,lift:.4}) } },
    needle() { post(-12,1,-52,14,17,0x4f7044,6,11); post(-12,15,-52,18,4,0x7a7a6a,1.4,9); post(18,1,-56,16,20,0x4f7044,3,11) },
    cham() { for(const [x,h] of [[-14,11],[-6,8]]) for(let i=0;i<4;i++) { const w=(5.4-i*1.15)*h/10; box(x,5+i*h*.27,-36,w,h*.28,w,0xa85a42); box(x,5+h*.14+i*h*.27,-36,w+.5,.3,w+.5,0xc07a5a); if(!i) box(x,4.6,-36+w/2+.04,1.2,2.4,.1,DARK) } },
    pyramid() { for(let i=0;i<8;i++) box(-13,4+i*1.5,-40,17-i*1.9,1.5,13-i*1.4,i%2?0xc9b48a:0xb8a27a); box(-13,16.8,-40,3.8,3,3,0xd8c49c); box(-13,16.4,-38.4,1.1,2,.1,DARK); for(let i=0;i<16;i++) box(-13,3.6+i*.76,-33.2-i*.36,2.8,.4,.6,0xe0d0a8) },
    // On the square, or beside the painted church.
    mosque({domes=1,mins=[],c=PALE,dome:lid=LEAD,square,row,grid,cone,wide=.8,arcade,round,rings}) { const [x,z]=M; box(x,2.4,z,7,3.2,5,c); box(x,4.05,z,7.3,.2,5.3,PALE); for(let i=0;i<5;i++) { box(x-2.7+i*1.35,2.2,z+2.53,.66,1.8,.06,DARK); box(x-2.7+i*1.35,3.2,z+2.55,.9,.14,.08,PALE) } if(arcade) { for(let i=0;i<8;i++) post(x-3.4+i*.97,.8,z+3.8,2,.13,PALE); box(x,2.9,z+3.4,7.2,.24,1.4,c) }
      if(grid) for(let i=0;i<4;i++) for(let j=0;j<3;j++) dome(k,x-2.6+i*1.72,4.1,z-1.7+j*1.7,.78,lid,4,10)
      else if(row) for(let i=0;i<domes;i++) dome(k,x+(i-(domes-1)/2)*6.4/domes,4.1,z+.2,3/domes+.3,lid)
      else if(domes) { dome(k,x,4.1,z,domes>1?1.7:2,lid); for(let i=1;i<domes;i++) dome(k,x+[-2.6,2.6,0][i-1],4.1,z+(i>2?1.7:1.2),.8,lid,4,12) } else hip(k,x,4.1,z,8,6,1.5,cone?0xc9a45c:0x4f8a6a,{ridge:.6,cover:cone?'thatch':'tile'})
      for(const [d,h] of mins) { const u=x+d,v=z+1.6; if(square) { box(u,.8+h/2,v,wide*2,h,wide*2,c); for(let i=0;i<Math.floor(h/2.2);i++) box(u,2+i*2.2,v+wide+.02,wide*.8,1,.05,i%2?0x3f8a7c:DARK); box(u,h+.9,v,wide*2.3,.25,wide*2.3,PALE); box(u,h+1.8,v,wide,1.6,wide,c); dome(k,u,h+2.6,v,wide*.55,GOLD,4,8) } else if(cone||round) { post(u,.8,v,h,round?1.05:.8,c,round?.7:.42,12); post(u,.8+h,v,round?.4:1.1,round?.9:.5,round?PALE:c,round?.9:.05,12); if(round) dome(k,u,h+1.2,v,.62,PALE,4,10) } else { minaret(k,u,.8,v,h,c,rings?PALE:0x6f8890); if(rings) for(let i=0;i<5;i++) post(u,2+i*1.35,v,.14,.6-i*.03,i%2?0xd9a441:PALE,.6-i*.03,12) } } },
    steeple:({x=-1.6,z=-10.6,h,c,roof,onion,tall})=>{ spire(k,x,z,h,c,roof); if(tall) post(x,h+.75+h*.62,z,h*(tall-1),.16,roof,.02,6); if(onion) { dome(k,x,h+1.4,z,1.35,roof,5,10); post(x,h+2.6,z,1.6,.5,PALE,.5,8); dome(k,x,h+4.2,z,.7,roof,4,10) } },
    twins({c,cap,h,sharp}) { const [x,z]=M; box(x,2.8,z-.4,5.6,4,4.4,c); gable(x,4.8,z-.4,5.4,4.8,2.2,ROOF,c); box(x,3,z+1.95,3.4,4.4,.5,c); tri([x-1.8,5.2,z+2.2],[x+1.8,5.2,z+2.2],[x,6.8,z+2.2],c); box(x,2,z+2.23,1.1,2.4,.06,WOOD); post(x,4.4,z+2.2,.1,.6,0x3f5a63,.6,12); for(const a of [-1,1]) { box(x+a*2.6,.8+h/2,z+1.5,1.7,h,1.7,c); for(let i=0;i<Math.floor(h/2.2);i++) { box(x+a*2.6,2+i*2.1,z+2.38,.5,1,.06,DARK); box(x+a*2.6,3+i*2.1,z+1.5,1.9,.14,1.9,PALE) } if(sharp) post(x+a*2.6,.8+h,z+1.5,h*.72,1.15,cap,.03,8); else { dome(k,x+a*2.6,.8+h,z+1.5,.95,cap,5,10) } } },
    gothic({c}) { const [x,z]=M; box(x,3.2,z-.6,5.4,5,5,c); gable(x,5.7,z-.6,5.4,5.2,1.6,0xc9b184,c); for(const a of [-1,1]) { box(x+a*2.5,4.6,z+1.9,1.7,7.8,1.7,c); for(let i=0;i<3;i++) box(x+a*2.5,2.4+i*2.3,z+2.78,.5,1.7,.06,DARK); for(const b of [-.7,.7]) post(x+a*2.5+b,8.5,z+2.5,1.1,.18,c,.02,5) } for(const a of [-1,0,1]) { box(x+a*1.05,2,z+2,.8,2.4,.2,DARK); tri([x+a*1.05-.62,3.2,z+2.14],[x+a*1.05+.62,3.2,z+2.14],[x+a*1.05,4.7,z+2.14],PALE) } post(x,5.2,z+2,.12,.9,0x3f6a83,.9,12); for(let i=0;i<4;i++) box(x+3,2.6,z-2.4+i*1.3,.9,3.6,.35,c) },
    belfry({c,h,cap=ROOF,n=4,flat}) { const [x,z]=L; if(n===8) post(x,.8,z,h,1.7,c,1.6,8); else box(x,.8+h/2,z,2.5,h,2.5,c); for(let i=0;i<Math.floor(h/2.4);i++) box(x,2.4+i*2.3,z+(n===8?1.6:1.27),.7,1.1,.08,DARK); post(x,.8+h,z,.25,1.9,PALE,1.9,n===8?8:4); if(flat) for(let i=0;i<8;i++) { const a=i*Math.PI/4; box(x+Math.cos(a)*1.3,1.4+h,z+Math.sin(a)*1.3,.4,.6,.4,c) } else dome(k,x,1+h,z,1.2,cap,5,10) },
    columns() { for(const [x,h] of [[-10.8,8.6],[-8.2,2.2]]) { box(x,1.3,-8,1.7,1,1.7,0xd9ccb2); post(x,1.8,-8,h,.55,0xf4ecd8,.47,14); if(h>4) { post(x,1.8+h,-8,.8,.5,0xe6d8b8,.95,10); box(x,2.8+h,-8,1.8,.3,1.8,0xf4ecd8) } } },
    basilica({c,drum}) { const [x,z]=M; box(x,2.4,z,8,3.2,4.6,c); box(x,3.6,z,3.4,4.4,5.8,c); gable(x,4,z,8.2,4.9,1,ROOF,c); gable(x,5.8,z,3.8,6,1.1,ROOF,c); for(let i=0;i<3;i++) box(x-1+i,2.6,z+2.93,.6,2.4,.06,DARK); post(x,5.6,z,2.6,1.6,c,1.6,drum?12:8); for(let i=0;i<6;i++) box(x-1.1+i*.44,7,z+1.5-Math.abs(i-2.5)*.16,.18,1,.1,DARK); post(x,8.2,z,1.5,1.85,ROOF,.06,12); box(x-6,3.6,z+1.4,2,5.6,2,c); post(x-6,6.4,z+1.4,1.4,1.5,ROOF,.05,4) },
    cruciform({c,h}) { const [x,z]=M; box(x,2.7,z,8.6,3.8,3,c); box(x,2.7,z,3,3.8,6,c); gable(x,4.6,z,8.8,3.3,1.6,0x6a7074,c); box(x,.8+h,z,2.7,h,2.7,c); for(let i=0;i<4;i++) { box(x-3.4+i*2.2+(i>1?.2:0),2.9,z+1.53,.42,1.9,.06,DARK) } box(x,3,z+3.03,1.1,2.8,.06,DARK); for(const a of [-1.1,1.1]) for(const b of [-1.1,1.1]) post(x+a,.8+h*1.5,z+b,1,.24,c,.03,4); windows(k,x,h+1,z,2.7,2.7,2,1,1) },
    tower({c,h,belfry}) { const [x,z]=M; box(x+1.8,2.4,z,5.6,3.2,4,c); gable(x+1.8,4,z,6,4.4,1.8,belfry?ROOF:0x6a7074,c); box(x-2.4,.8+h/2,z+.4,3,h,3,c); windows(k,x-2.4,1,z+.4,3,3,2,Math.floor(h/2.1),2); box(x-2.4,.9+h,z+.4,3.4,.25,3.4,PALE); if(belfry) post(x-2.4,1+h,z+.4,1.6,2,ROOF,.1,4); else { for(const a of [-1.2,0,1.2]) box(x-2.4+a,1.3+h,z+1.8,.6,.6,.35,c); post(x-3.4,1+h,z-.4,1.5,.6,0x6a7074,.05,8) } windows(k,x+1.8,1,z,5.6,4,3,1,1) },
    chapel({c}) { const [x,z]=M; box(x,2.1,z,3.8,2.6,5,c); as('thatch',()=>{ quad([x-2.3,3.3,z+2.8],[x,5.1,z+2.8],[x,5.1,z-2.7],[x-2.3,3.3,z-2.7],0xb8934e); quad([x,5.1,z+2.8],[x+2.3,3.3,z+2.8],[x+2.3,3.3,z-2.7],[x,5.1,z-2.7],0xc9a45c,.9) }); tri([x-1.9,3.4,z+2.52],[x+1.9,3.4,z+2.52],[x,4.9,z+2.52],c); box(x,1.8,z+2.53,.9,1.9,.05,WOOD); box(x,5.7,z+2.5,.12,1.3,.12,WOOD); box(x,5.9,z+2.5,.7,.12,.12,WOOD); for(const a of [-1,1]) post(x-3.8+a*.6,.8,z+2,2.8,.1,WOOD); box(x-3.8,3.6,z+2,1.6,.14,.3,WOOD); post(x-3.8,2.8,z+2,.55,.34,0xb5893c,.16,10) },
    obas() { const [x,z]=M,clay=0xa85a3a; box(x,1.1,z,9.4,.7,6.4,0x8f4a30); box(x,2.7,z,7.8,2.8,4.6,clay); for(let i=0;i<16;i++) box(x-3.75+i*.5,2.7,z+2.33,.2,2.8,.06,0x944a30); for(let i=0;i<6;i++) post(x-4+i*1.6,1.3,z+3.1,2.6,.2,0x7a3a26,.2,8); hip(k,x,4.1,z,10,7.4,1.5,0xb8934e,{ridge:.6,cover:'thatch'}); for(const a of [-2.8,0,2.8]) { post(x+a,4.6,z+.6,3.6,.95,clay,.14,4); post(x+a,8.2,z+.6,.4,.12,0xb5893c,.1,6); for(const s of [-1,1]) tri([x+a,8.6,z+.6],[x+a+s*.9,9.1,z+.6],[x+a+s*.2,8.4,z+.6],0xb5893c) } box(0,4.6,-42,80,3.6,3,0x8f5236) },
    shikhara({c,n}) { const [x,z]=M; box(x,1.2,z,9.4,.8,6,c); box(x,2.5,z,8,1.8,4.4,c); for(let i=0;i<7;i++) post(x-3.6+i*1.2,1.6,z+2.6,1.9,.16,PALE,.16,8); for(let i=0;i<n;i++) { const u=x+(i-1)*2.7,s=i===1?1:.68; for(let j=0;j<7;j++) box(u,3.6+j*.8*s,z,(2.3-j*.27)*s,.78*s,(2.3-j*.27)*s,j%2?c:0xf6ecd2); post(u,3.3+5.6*s,z,.4*s,.6*s,0xf6ecd2,.6*s,10); post(u,3.7+5.6*s,z,.9*s,.14,GOLD,.03,6); pole([u,4.4+5.6*s,z],[u,5.8+5.6*s,z],.03,WOOD); tri([u,5.8+5.6*s,z],[u,5.2+5.6*s,z],[u+1,5.5+5.6*s,z],0xb8413a) } },
    eaves({tiers,c,roof}) { const [x,z]=M; box(x,1.1,z,8.4,.7,6.8,0xb9a184); box(x,2.3,z,6.2,1.9,4.8,c); for(let i=0;i<7;i++) post(x-3.6+i*1.2,1.4,z+2.9,1.9,.12,WOOD); for(let i=0;i<tiers;i++) { const w=9-i*8/(tiers+.6); hip(k,x,3.2+i*1.45,z,w,w*.78,1.45,roof,{ridge:.12,cover:i%2?'thatch':'tile'}); if(i<tiers-1) box(x,4.5+i*1.45,z,w*.55,.4,w*.42,c) } post(x,3.1+tiers*1.45,z,.9,.14,GOLD,.03,6) },
    stupa({c,r,h,tiers}) { const [x,z]=[.4,-10.6]; for(let i=0;i<3;i++) box(x,1+i*.45,z,r*2.1-i*.8,.46,Math.min(6.8,r*2.1)-i*.6,0xf0e6d0); if(tiers) for(let i=0;i<9;i++) post(x,2.1+i*h*.075,z,h*.08,r*.72*(1-i*.085),i%2?0xd99a30:c,r*.72*(1-(i+1)*.085),18); else dome(k,x,2.1,z,r*.68,c,7,22); const y=tiers?2.1+h*.675:2.1+r*.66; post(x,y,z,h*.7,tiers?.72:.5,c,.06,12); box(x,y,z,1.2,.6,1.2,c); post(x,y+h*.7,z,.5,.3,GOLD,.05,8); for(const a of [-1,1]) post(x+a*r*.85,1.8,z+2.4,2,.34,c,.04,8) },
    gopuram() { const [x,z]=M; box(x,2.2,z,6.8,3,3.6,0xc9b48a); box(x,1.8,z+1.83,1.4,2.3,.08,DARK); const col=[0xb8413a,0x3f7a8c,0xd9a441,0x5f8a4a,0xc96a8a]; for(let i=0;i<7;i++) { const w=6.2-i*.62,y=4.1+i*1.05; box(x,y,z,w,.98,3-i*.24,0xe9d3a6); box(x,y+.5,z,w+.3,.14,3.3-i*.24,0xf6ead0); const n=9-i; for(let j=0;j<n;j++) post(x-w/2+(j+.5)*w/n,y-.4,z+1.52-i*.12,.72,.17,col[(i+j)%5],.12,6) } for(let j=0;j<5;j++) post(x-.9+j*.45,11.4,z,.8,.12,GOLD,.02,6); box(x-6,1.8,z-1,3.8,2,2.4,0xe3d0a4) },
    arches({c}) { const [x,z]=M; box(x,2.9,z-.4,7.4,4.2,4.4,c); for(let i=0;i<3;i++) { const u=x-2.4+i*2.4; box(u,2.2,z+1.84,1.3,2.8,.08,DARK); tri([u-.65,3.6,z+1.89],[u+.65,3.6,z+1.89],[u,4.6,z+1.89],DARK); for(const s of [-.8,.8]) post(u+s,.8,z+2.3,3.4,.24,0xc9764f,.24,8) } box(x,5.1,z-.4,7.7,.24,4.7,0xc9764f); for(let i=0;i<5;i++) box(x-3+i*1.5,5.5,z+1.7,.5,.5,.3,c) },
    prang() { const [x,z]=M; for(let i=0;i<4;i++) box(x,1+i*.6,z,7.6-i*1.1,.62,6.2-i*.9,i%2?0xe3d3b0:0xf4ead4); for(let i=0;i<9;i++) post(x,3.2+i*.82,z,.84,1.75-i*.12-(i>6?.3:0),i%2?0xc99a62:0xe0b87c,1.68-(i+1)*.12-(i>5?.3:0),12); post(x,10.4,z,1.5,.12,GOLD,.02,6); for(const [a,b] of [[-3,1.9],[3,1.9],[-3,-1.9],[3,-1.9]]) post(x+a,1.6,z+b,4,.7,0xe0b87c,.05,10); for(const u of [-16,-9,-2]) { post(u,4,-40,6,3.2,0xf0e2c0,1.4,16); post(u,10,-40,7,.9,0xf0e2c0,.05,12) } },
    wat() { for(const [x,z,s] of [[12,-38,1.5]]) { box(x,6,z,9*s,4,5*s,PALE); for(let i=0;i<3;i++) { const w=(10-i*2.4)*s; as('tile',()=>{ quad([x-w/2,8+i*1.6,z+(3-i*.5)*s],[x+w/2,8+i*1.6,z+(3-i*.5)*s],[x+w/2,12+i*1.3,z],[x-w/2,12+i*1.3,z],i%2?0x3f7a4c:0xc0502f) }); tri([x+w/2,8+i*1.6,z+(3-i*.5)*s],[x+w/2,8+i*1.6,z-(3-i*.5)*s],[x+w/2,12+i*1.3,z],GOLD); for(const e of [-1,1]) pole([x+e*w/2,12+i*1.3,z],[x+e*(w/2+.7),13+i*1.3,z],.12,GOLD,.02,5) } } },
    hornhouse() { const [x,z]=M; for(let i=0;i<5;i++) for(const b of [-1.6,1.6]) post(x-2.8+i*1.4,.8,z+b,1.7,.2,WOOD,.2,7); box(x,3.2,z,6.4,1.7,3.6,0x7a2f22); for(let i=0;i<8;i++) box(x-2.8+i*.8,3.2,z+1.83,.4,1.2,.05,[GOLD,0x2a2220,PALE][i%3]); const p=i=>{ const t=(i-5)/5; return [x+t*6,5.2+t*t*3.4,z] }; as('thatch',()=>{ for(let i=0;i<10;i++) { const a=p(i),b=p(i+1),lo=q=>[x+(q[0]-x)*.72,Math.max(3.9,q[1]-2.4),z]; for(const s of [-1,1]) quad([lo(a)[0],lo(a)[1],z+s*2.5],[lo(b)[0],lo(b)[1],z+s*2.5],b,a,0x8a6a40,s<0?.7:1) } }); for(const e of [-1,1]) post(x+e*4.6,.8,z,6.6,.14,WOOD) },
    council() { const [x,z]=M; for(let i=0;i<6;i++) for(const b of [-2.2,2.2]) post(x-3.6+i*1.44,.8,z+b,2.7,.17,WOOD,.17,7); box(x,1.2,z,8,.3,5,0xa7855c); hip(k,x,3.4,z,9.8,6.8,2.6,0x8c6a40,{ridge:.5,cover:'thatch'}); for(let i=0;i<5;i++) { post(x-2.4+i*1.2,1.4,z+1,.5,.34,0x94603a,.4,9); post(x-2.4+i*1.2,1.9,z+1,.1,.38,0xc0502f,.3,9) } for(const a of [-7,7]) k.pole([x+a,.8,z+1],[x+a,6,z+1],.07,WOOD) },
    longhouse({x,z,c}) { const y=z<-20?3.4:.8; for(let i=0;i<8;i++) for(const b of [-2,2]) post(x-4.4+i*1.26,y,z+b,1.5,.16,WOOD,.16,7); box(x,y+1.5,z,10,.2,4.8,WOOD); as('plank',()=>box(x,y+2.6,z-.2,9.2,2,3.8,0x9a6a40)); for(let i=0;i<6;i++) box(x-3.8+i*1.52,y+2.5,z+1.73,.6,1.4,.06,DARK); hip(k,x,y+3.5,z,11.6,6.8,3,c,{ridge:.75,cover:'thatch'}); for(const e of [-1,1]) pole([x+e*4.3,y+6.4,z],[x+e*5.2,y+7.6,z],.1,WOOD); for(let i=0;i<4;i++) box(x,y+.2+i*.36,z+3.6-i*.36,1.8,.16,.4,WOOD) },
    pagoda({tiers,c,roof,x,z,big=1}) { const y=z<-14?z<-28?3:1.4:.8; post(x,y,z,.7,2.3*big,0xc9bda4,2.3*big,8); for(let i=0;i<tiers;i++) { const r=(1.7-i*.9/tiers)*big,h=1.35*big,b=y+.7+i*h; post(x,b,z,h,r,c,r*.97,8); for(let j=-1;j<2;j++) box(x+j*r*.55,b+h*.45,z+r*(j?.8:.95),.26*big,.6*big,.08,DARK); post(x,b+h*.82,z,h*.34,r+.75*big,roof,r*.8,8) } post(x,y+.7+tiers*1.35*big,z,1.1*big,.9*big,roof,.08,8); for(let i=0;i<4;i++) post(x,y+1.6*big+tiers*1.35*big+i*.34,z,.12,.3-i*.05,GOLD,.3-i*.05,8) },
    redhall({x,z,tiers,c=0xa8332b,roof=0x5d6a6c}) { box(x,1.1,z,9.6,.6,6.4,0xd0c4ac); for(let i=0;i<4;i++) box(x,.9+i*.14,z+3.7-i*.2,2.4,.14,.3,PALE); box(x,2.6,z,7.4,2.5,4,c); for(let i=0;i<7;i++) post(x-3.9+i*1.3,1.4,z+2.6,2.6,.17,0x8c2a22,.17,8); for(let i=0;i<6;i++) box(x-3.25+i*1.3,2.4,z+2.03,.8,1.7,.05,i%2?0xe9dcb8:GOLD); hip(k,x,3.95,z,10.6,7.4,1.9,roof,{ridge:.6,lift:.45,edge:0x3e4a4c}); if(tiers>1) { box(x,5.8,z,5,1.5,2.6,c); hip(k,x,6.5,z,7.6,5.2,1.8,roof,{ridge:.55,lift:.4,edge:0x3e4a4c}) } for(const a of [-2.6,2.6]) { pole([x+a,3.7,z+3.1],[x+a,3.3,z+3.1],.02,DARK); post(x+a,2.7,z+3.1,.6,.26,0xd8402f,.26,8) } },
    kura({small}) { const [x,z]=M; for(let i=0;i<(small?1:3);i++) { const u=x+(small?0:(i-1)*3.1); box(u,1.6,z,2.8,1.6,4,0x8f8a80); box(u,3.4,z,2.7,2,3.9,0xfaf6ea); for(let j=0;j<4;j++) box(u,1.1+j*.38,z+2.02,2.8,.07,.04,PALE); box(u,2.4,z+2.03,1,2,.08,0x3a332e); box(u,4.2,z+1.98,.6,.5,.08,DARK); gable(u,4.4,z,3.3,4.8,1.5,0x4d5a60,0xfaf6ea) } },
    shrine() { const [x,z]=M; box(x,1.3,z,8,1,5.6,WOOD); for(let i=0;i<7;i++) post(x-3.6+i*1.2,1.8,z+2.3,2.2,.15,0xb8412f,.15,8); box(x,2.9,z-.4,6.4,2.2,3.4,0xe9dcc0); hip(k,x,4,z,9.6,7.4,2.9,0x6e5a44,{ridge:.62,lift:.2,cover:'thatch'}); for(let i=0;i<5;i++) pole([x-2+i,7,z-.45],[x-2+i,7,z+.45],.13,0x8a5f3c); for(const e of [-1,1]) for(const s of [-1,1]) pole([x+e*2.7,6.7,z-s*.3],[x+e*2.9,8.2,z+s*.8],.08,0x8a5f3c); for(let i=0;i<5;i++) box(x,.9+i*.18,z+3.9-i*.24,2,.18,.3,0xb9a184) },
    shurei() { const [x,z]=M; for(const a of [-3.4,-1.6,1.6,3.4]) post(x+a,.8,z+1.6,4,.24,0xb8332b,.24,8); box(x,4.3,z+1.6,7.6,.5,.7,0xb8332b); box(x,4.35,z+1.98,2.4,.7,.06,0x2f4a7a); hip(k,x,4.7,z+1.6,9.4,3.4,1.1,0xb5523a,{ridge:.75,lift:.3}); box(x,6,z+1.6,5.4,.7,.5,0xb8332b); hip(k,x,6.3,z+1.6,7.6,3,1.4,0xb5523a,{ridge:.7,lift:.35}); for(let i=0;i<8;i++) box(x-7.6+i*2.17,2,z-1.6+Math.sin(i)*.4,2.2,3,1.8,0xd9ccae) },
    pavilion() { const [x,z]=M; for(let i=0;i<4;i++) box(x,1+i*.5,z,9.6-i*.4,.52,6.6-i*.4,i%2?0xa8a294:0xb8b2a4); for(let i=0;i<5;i++) for(const b of [-1.8,0,1.8]) post(x-3.2+i*1.6,2.8,z+b,2.5,.2,0xa8332b,.2,8); box(x,3.1,z,7.6,.2,4.8,0x8a5f3c); for(let i=0;i<9;i++) box(x-3.6+i*.9,5.15,z+1.9,.4,.3,.3,i%2?0x3f7a6a:0xc96a4a); hip(k,x,5.3,z,10.8,7.6,2.2,0x5d6a6c,{ridge:.62,lift:.55,edge:0xe6dcc4}) }
  }
  for(const [name,options] of SHORES[port].slice(5)) works[name](options)
}

// Houses the older styles do not cover. Same footprint: about 4 wide, 3 deep, door to the front.
export const homesteads=({hip,windows,opening})=>({
  kasbah(k,x,y,z,r,v) {
    for(let i=0;i<2;i++) { const h=2.1+r()*1.5-i*.3,u=x-1+i*2.1,c=[0xffffff,0xf6f2e6,0xeef2f0][(v+i)%3],b=[0x2f6f9c,0x3f8a7c,0x2f5f86][(v+i)%3]; k.box(u,y+h/2,z-i*.3,2.05,h,2.9,c); k.box(u,y+h+.14,z-i*.3+1.38,2.05,.3,.13,c); k.box(u-.3,y+.6,z-i*.3+1.47,.62,1.2,.05,b); k.box(u-.3,y+1.28,z-i*.3+1.48,.84,.16,.06,0xe6d3ac); k.box(u+.55,y+h-.7,z-i*.3+1.47,.3,.4,.05,b); if((v+i)%3===0) { k.box(u+.3,y+h+.6,z-.5,1.1,1.1,1.1,c); for(let j=0;j<4;j++) k.post(u-.7+j*.45,y+h+.3,z+1.36,.24,.12,c,.02,4) } }
    if(v%2) for(let i=0;i<3;i++) k.post(x+1+i*.4,y,z+1.75,.34,.14,0xb56a42,.2,8)
  },
  crow(k,x,y,z,r,v) {
    // Rubble walls, slate, and gables stepped like a stair.
    const h=2.5+r()*.8,w=3.7,c=[0xaaa496,0xb8ae9c,0x9d988c,0xc2b69e][v%4]
    k.as('stone',()=>k.box(x,y+h/2,z,w,h,2.9,c)); windows(k,x,y-.05,z,w,2.9,3,2,1.05,0x33403f); k.box(x-.6,y+.55,z+1.48,.55,1.1,.06,[0x6a2f2a,0x2f4a5a,0x4a5a3a][v%3])
    k.as('slate',()=>{ k.quad([x-w/2,y+h,z+1.55],[x+w/2,y+h,z+1.55],[x+w/2,y+h+1.7,z],[x-w/2,y+h+1.7,z],0x5f686c); k.quad([x+w/2,y+h,z-1.55],[x-w/2,y+h,z-1.55],[x-w/2,y+h+1.7,z],[x+w/2,y+h+1.7,z],0x5f686c,.7) })
    for(const e of [-1,1]) { for(let s=0;s<4;s++) k.box(x+e*w/2,y+h+.2+s*.42,z,.3,.44,2.9-s*.74,c); k.box(x+e*w/2,y+h+2.1,z,.5,1,.7,c) }
  },
  bryggen(k,x,y,z,r,v) {
    for(let i=0;i<2;i++) { const h=2.6+r()*.7,w=2,u=x-1.05+i*2.1,c=[0xa8382a,0xd0a040,0xc8713a,0xe9dcc0,0x8f3427][(v+i*2)%5]; k.as('plank',()=>k.box(u,y+h/2,z,w,h,3.2,c)); k.quad([u-w/2-.1,y+h,z+1.62],[u,y+h+1.6,z+1.62],[u,y+h+1.6,z+1.62],[u+w/2+.1,y+h,z+1.62],c); for(const a of [-.5,.5]) for(let f=0;f<2;f++) { k.box(u+a,y+.9+f*1.15,z+1.62,.34,.5,.05,PALE); k.box(u+a,y+.9+f*1.15,z+1.65,.24,.4,.04,DARK) } k.box(u,y+h+.5,z+1.65,.5,.7,.05,0x5a3a28); k.pole([u,y+h+1.2,z+1.5],[u,y+h+1.2,z+2.3],.05,WOOD)
      k.as('slate',()=>{ k.quad([u-w/2-.15,y+h-.1,z+1.75],[u,y+h+1.65,z+1.75],[u,y+h+1.65,z-1.6],[u-w/2-.15,y+h-.1,z-1.6],0x7a5a48); k.quad([u,y+h+1.65,z+1.75],[u+w/2+.15,y+h-.1,z+1.75],[u+w/2+.15,y+h-.1,z-1.6],[u,y+h+1.65,z-1.6],0x8a6a54,.88) }) }
  },
  coral(k,x,y,z,r,v) {
    // Lime-washed coral stone, a carved door between two benches, and a palm-leaf roof.
    const h=2.3+r()*.7,w=3.9,c=[0xfaf6ea,0xf0e8d2,0xe9dfc6][v%3]
    k.box(x,y+h/2,z,w,h,3,c); k.box(x,y+.72,z+1.54,1,1.45,.1,0xd9ccae); k.box(x,y+.66,z+1.6,.72,1.3,.06,0x6a3f26); for(let i=0;i<3;i++) for(const e of [-.18,.18]) k.box(x+e,y+.3+i*.38,z+1.65,.09,.09,.05,GOLD); for(const e of [-1.3,1.3]) { k.box(x+e,y+.18,z+1.8,1.1,.36,.5,c); opening(k,x+e,y+h-.7,z+1.5,.3,.44,0x5a4a3a) }
    if(v%2) { k.as('thatch',()=>hip(k,x,y+h,z,w+.9,4,1.6,0xb8934e,{ridge:.6,cover:'thatch'})) } else { k.box(x,y+h+.14,z+1.45,w,.3,.12,c); for(let i=0;i<5;i++) k.post(x-1.6+i*.8,y+h+.28,z+1.45,.26,.13,c,.02,6); k.box(x+.9,y+h+.5,z-.4,1.5,1,1.4,c) }
  },
  clay(k,x,y,z,r,v) {
    const h=1.8+r()*.3,w=4,c=[0xa85a3a,0xb5684a,0x9a4f34][v%3]
    k.box(x,y+h/2,z,w,h,3,c); for(let i=0;i<11;i++) k.box(x-1.9+i*.38,y+h/2,z+1.53,.14,h,.05,[0x8f4a30,0xbd7050][i%2]); k.box(x-.4,y+.65,z+1.56,.6,1.25,.05,DARK); for(const e of [-1.7,.6,1.7]) k.post(x+e,y,z+2.1,1.9,.11,WOOD); hip(k,x,y+h,z+.2,w+1,4.8,1.3,0xc09a54,{ridge:.6,cover:'thatch'})
  },
  haveli(k,x,y,z,r,v) {
    // Carved timber fronts over a plinth where the merchant sits.
    const h=3+r()*.8,w=3.8,c=[0xefdcb4,0xe0c08c,0xf6ead0][v%3]
    k.box(x,y+.25,z+.2,w+.2,.5,3.4,0xc9b48a); k.box(x,y+.5+h/2,z,w,h,2.9,c); for(let i=0;i<4;i++) { k.post(x-1.6+i*1.07,y+.5,z+1.75,1.2,.1,0x7a4a2c); k.box(x-1.6+i*1.07,y+1.62,z+1.75,.34,.14,.24,0x7a4a2c) } k.box(x,y+1.78,z+1.65,w+.1,.14,.7,0x7a4a2c)
    for(let i=0;i<3;i++) { k.box(x-1.2+i*1.2,y+2.4,z+1.62,.86,1,.34,0x8a5632); for(let j=0;j<3;j++) k.box(x-1.42+i*1.2+j*.22,y+2.4,z+1.8,.05,.8,.04,0xd0a060) } k.box(x,y+3,z+1.7,w+.3,.1,.8,0x5c3a24); k.box(x-.2,y+1.05,z+1.47,.6,1.1,.05,DARK); k.box(x,y+h+.62,z,w+.3,.24,3.2,0xc4754c); if(v%2) hip(k,x,y+h+.7,z,w+.5,3.5,.9,ROOF,{ridge:.6})
  },
  bangla(k,x,y,z,r,v) {
    // Thatch with the bent ridge and drooping eaves of the delta.
    const w=3.9,h=1.55,c=[0xd3a86e,0xc49660,0xe0bc84][v%3]
    k.box(x,y+.18,z,w+.5,.36,3.4,0xa8784a); k.box(x,y+.36+h/2,z,w,h,2.6,c); for(let i=0;i<7;i++) k.box(x-1.85+i*.62,y+.36+h/2,z+1.32,.07,h,.04,WOOD); k.box(x-.5,y+1,z+1.33,.55,1.2,.05,DARK)
    const top=i=>{ const t=(i-4)/4; return [x+t*2.2,y+3.4-t*t*.75,z] },low=(i,s)=>{ const t=(i-4)/4; return [x+t*2.7,y+1.95-t*t*.55,z+s*2] }
    k.as('thatch',()=>{ for(let i=0;i<8;i++) for(const s of [-1,1]) k.quad(low(i,s),low(i+1,s),top(i+1),top(i),v%2?0xb8934e:0xc9a45c,s<0?.7:1) }); for(const e of [0,8]) k.tri(low(e,1),low(e,-1),top(e),0xa8803f,.85)
  },
  siam(k,x,y,z,r,v) {
    // Teak on tall posts, walls leaning in, steep gables with curved boards.
    const w=3.6,c=[0xa0603a,0x8a4f30,0xb5764a][v%3]
    for(const a of [-1.5,0,1.5]) for(const b of [-1.1,1.1]) k.post(x+a,y,z+b,1.2,.11,WOOD); k.box(x,y+1.22,z+.1,w+.6,.14,3.3,WOOD); k.as('plank',()=>k.box(x,y+2.05,z-.1,w-.3,1.55,2.3,c)); for(let i=0;i<4;i++) k.box(x-1.2+i*.8,y+2.05,z+1.07,.07,1.5,.04,0x5c3a24); k.box(x-.4,y+1.95,z+1.08,.5,1.2,.05,DARK)
    for(let i=0;i<2;i++) { const l=w+.8-i*1.1,b=y+2.75+i*.5,d=1.9-i*.25; k.as('tile',()=>{ k.quad([x-l/2,b,z+d],[x+l/2,b,z+d],[x+l/2,b+1.75,z],[x-l/2,b+1.75,z],i?0xc96a3a:0xb5523a); k.quad([x+l/2,b,z-d],[x-l/2,b,z-d],[x-l/2,b+1.75,z],[x+l/2,b+1.75,z],0xa84a34,.7) }); for(const e of [-1,1]) { k.tri([x+e*(l/2-.1),b,z+d],[x+e*(l/2-.1),b,z-d],[x+e*(l/2-.1),b+1.75,z],c,.9); for(const s of [-1,1]) k.pole([x+e*l/2,b-.05,z+s*(d+.1)],[x+e*l/2,b+1.85,z],.06,GOLD); k.pole([x+e*l/2,b+1.75,z],[x+e*(l/2+.25),b+2.25,z],.05,GOLD,.02,4) } }
    for(let i=0;i<5;i++) k.box(x+1.2,y+.15+i*.23,z+2.4-i*.18,.7,.09,.24,WOOD)
  },
  saddle(k,x,y,z,r,v) {
    const w=3.8,c=[0x9a6a40,0xb5804e,0x7a4a2c][v%3]
    for(const a of [-1.5,0,1.5]) for(const b of [-1.1,1.1]) k.post(x+a,y,z+b,1.1,.11,WOOD); k.box(x,y+1.12,z,w+.3,.14,3,WOOD); k.as('plank',()=>k.box(x,y+1.85,z-.1,w-.3,1.4,2.4,c)); k.box(x-.4,y+1.75,z+1.13,.5,1.1,.05,DARK); k.box(x+1,y+2,z+1.13,.5,.45,.05,DARK)
    const p=i=>{ const t=(i-4)/4; return [x+t*2.9,y+4+t*t*.8,z] },q=(i,s)=>[x+(i-4)/4*2.3,y+2.5+((i-4)/4)**2*.25,z+s*1.9]
    k.as('thatch',()=>{ for(let i=0;i<8;i++) for(const s of [-1,1]) k.quad(q(i,s),q(i+1,s),p(i+1),p(i),0x8c6a40,s<0?.7:1) }); for(const e of [0,8]) { k.tri(q(e,1),q(e,-1),p(e),c,.9); k.pole(p(e),[p(e)[0]+(e?.3:-.3),p(e)[1]+.6,z],.05,GOLD,.02,4) }
  },
  machiya(k,x,y,z,r,v) {
    // Dark lattice fronts under low tiled eaves, with a dyed curtain in the doorway.
    const w=4,h=2.5+r()*.3,cloth=[0x2f4a7a,0x7a2f3a,0x3f5f4a,0xc07a2f][v%4]
    k.box(x,y+h/2,z,w,h,2.9,v%2?0xefe6d2:0xc9a878); for(let i=0;i<13;i++) k.box(x-1.9+i*.32,y+.85,z+1.47,.08,1.5,.05,0x4a3226); for(const e of [.1,1.62,h-.1]) k.box(x,y+e,z+1.48,w,.12,.08,0x4a3226); k.box(x+.9,y+.75,z+1.5,1,1.4,.05,DARK); for(let i=0;i<3;i++) k.box(x+.57+i*.33,y+1.2,z+1.55,.3,.55,.03,cloth)
    k.as('tile',()=>k.quad([x-w/2-.25,y+1.62,z+2.15],[x+w/2+.25,y+1.62,z+2.15],[x+w/2+.25,y+2,z+1.45],[x-w/2-.25,y+2,z+1.45],0x4d5a60)); for(let i=0;i<9;i++) k.box(x-1.6+i*.4,y+2.2,z+1.48,.1,.35,.05,0x4a3226)
    hip(k,x,y+h,z,w+.7,3.9,1.15,0x4d5a60,{ridge:.86,edge:0x2f3a3e})
  },
  redtile(k,x,y,z,r,v) {
    const w=3.9,c=v%2?0xefe2c4:0xc99a6a
    k.box(x,y+.12,z,w+.3,.24,3.2,0xc9bda4); k.box(x,y+.95,z,w,1.5,2.7,c); for(let i=0;i<5;i++) k.post(x-1.8+i*.9,y+.2,z+1.75,1.4,.09,WOOD); for(let i=0;i<4;i++) k.box(x-1.35+i*.9,y+.85,z+1.38,.62,1.1,.04,i===1?DARK:0xe9dcb8); hip(k,x,y+1.65,z,w+1.2,4.4,1.3,0xb5523a,{ridge:.5,lift:.12,edge:0xf4ead4}); k.box(x+.6,y+2.7,z+1,.24,.3,.24,0xc4754c)
    if(v%3===0) for(let i=0;i<6;i++) k.box(x-2+i*.8,y+.35,z+2.45,.78,.7,.35,0xd0c4a8)
  },
  hanok(k,x,y,z,r,v) {
    const w=4,c=0xefe6d2
    k.box(x,y+.2,z,w+.5,.4,3.3,0xa8a294); k.box(x,y+1.1,z,w,1.45,2.6,c); for(let i=0;i<5;i++) k.box(x-1.95+i*.975,y+1.1,z+1.33,.14,1.45,.07,0x5c3a24); for(const e of [.5,1.78]) k.box(x,y+e,z+1.33,w,.12,.07,0x5c3a24); for(let i=0;i<4;i++) if((i+v)%4) { k.box(x-1.46+i*.975,y+1.05,z+1.33,.6,.95,.04,0xf9f2de); k.box(x-1.46+i*.975,y+1.05,z+1.36,.04,.95,.03,0x7a5a3c); k.box(x-1.46+i*.975,y+1.05,z+1.36,.6,.04,.03,0x7a5a3c) } else k.box(x-1.46+i*.975,y+1.05,z+1.34,.62,1,.04,DARK)
    hip(k,x,y+1.85,z,w+1.4,4.6,1.25,v%3===2?0xb8934e:0x59666a,{ridge:.62,lift:.38,edge:0xe6dcc4,cover:v%3===2?'thatch':'tile'}); k.post(x+2.4,y,z+1.6,.5,.28,0x5a3f30,.34,9); k.post(x+2.4,y,z+.9,.42,.24,0x6a4a38,.3,9)
  }
})
// Which older storehouse stands among these houses.
export const BARNS={kasbah:'flat',crow:'timbered',bryggen:'gable',coral:'flat',clay:'thatch',haveli:'flat',bangla:'thatch',siam:'steep',saddle:'steep',machiya:'tiled',redtile:'tiled',hanok:'tiled'}
