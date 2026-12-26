// Tunable content for the Adriatic release. Every number is a game assumption.
import {project} from './coast.mjs'

const row=(base,family)=>({base,family})
export const GOODS={
  grain:row(8,'staple'),salt:row(7,'staple'),fish:row(14,'staple'),wine:row(16,'staple'),oil:row(23,'staple'),
  timber:row(7,'yard'),iron:row(19,'yard'),pitch:row(12,'yard'),
  wool:row(26,'craft'),hides:row(24,'craft'),wax:row(40,'craft'),cloth:row(62,'fine'),glass:row(50,'fine'),silver:row(140,'fine')
}
export const GOOD_IDS=Object.keys(GOODS)
export const STAPLES=['grain','salt','fish','wine']

// uses: loads a day at the opening population. makes: [output, rate, inputs per load]
const TRAFFIC=1.8
const port=(lat,lon,flag,pop,berths,uses,makes,yards,sells=[])=>({at:project(lat,lon),flag,pop,berths,yards,sells,
  uses:Object.fromEntries(Object.entries(uses).map(([g,n])=>[g,n*TRAFFIC])),makes:makes.map(([g,n,i])=>[g,n*TRAFFIC,i])})
export const PORTS={
  venice:port(45.42,12.46,'venice',158000,3,
    {grain:7,salt:2.4,fish:3.4,wine:4,oil:2.2,timber:3,iron:1.4,pitch:1.1,wool:2,hides:1.6,wax:.9,cloth:.4,glass:.2,silver:.7},
    [['glass',2.1,{salt:.3,timber:.5}],['cloth',2.2,{wool:.8}]],['weaving','glassworks'],['marciliana','carrack','galleon']),
  fiume:port(45.31,14.41,'austria',3200,1,
    {grain:2.4,salt:1.3,fish:.6,wine:1.4,oil:.8,cloth:.5,glass:.3,wax:.1,pitch:.5,wool:.4,silver:.05},
    [['timber',6.4,{}],['iron',2.8,{}],['hides',.8,{}]],['ropeyard'],['brigantine','marciliana']),
  zara:port(44.12,15.2,'venice',7200,1,
    {grain:2.3,timber:1,iron:.4,oil:.7,cloth:.45,glass:.2,wool:.3,pitch:.4,wax:.2,silver:.05},
    [['salt',5.6,{}],['fish',2.4,{salt:.3}],['wine',1.4,{}]],['saltpans','curing','press'],['brigantine']),
  spalato:port(43.49,16.42,'venice',4100,1,
    {grain:2,salt:1.2,timber:.9,iron:.5,cloth:.6,glass:.3,pitch:.3,oil:.6,silver:.05},
    [['wine',3.2,{}],['hides',1.9,{salt:.2}],['fish',1.4,{salt:.3}],['wool',.9,{}]],['curing','press','weaving'],['brigantine']),
  ragusa:port(42.63,18.09,'ragusa',6500,2,
    {grain:3.4,wine:1.6,oil:1.3,fish:.9,timber:2,iron:1,pitch:.9,wool:1.5,glass:.5,hides:.5},
    [['silver',.95,{}],['salt',2.6,{}],['cloth',1.2,{wool:.8}],['wax',.7,{}]],['weaving','saltpans'],['marciliana','carrack']),
  valona:port(40.44,19.44,'ottoman',5600,1,
    {cloth:1,glass:.6,iron:.9,timber:1.4,silver:.15,salt:.5,oil:.5,wine:.2},
    [['pitch',3.4,{}],['wax',1.2,{}],['hides',2.1,{salt:.2}],['grain',3.6,{}],['wool',1.4,{}],['salt',.9,{}]],['curing'],[]),
  bari:port(41.14,16.87,'naples',13500,2,
    {timber:2.2,iron:1,salt:1.6,fish:1.5,cloth:.9,glass:.4,hides:.7,wax:.4,pitch:.6,silver:.1},
    [['grain',9,{}],['oil',5.2,{}],['wine',2.4,{}],['wool',2.4,{}]],['press'],['brigantine']),
  ancona:port(43.63,13.5,'papal',18000,2,
    {salt:1.8,fish:1.6,oil:1.3,timber:2,iron:.9,pitch:.6,hides:1.4,wax:.6,silver:.25,wine:1.1,glass:.4,wool:.6},
    [['grain',4.4,{}],['cloth',1.7,{wool:.7}],['wool',1.4,{}]],['weaving','curing'],['brigantine','marciliana']),
  comisa:port(43.05,16.05,'venice',180,1,
    {grain:.3,salt:.35,timber:.5,oil:.1,cloth:.05,iron:.1,pitch:.1},
    [['fish',1,{salt:.3}],['wine',.5,{}]],['curing','press'],[])
}
export const PORT_IDS=Object.keys(PORTS)
export const FOUNDING='comisa'

// guns are total. price is new. wage is ducats a day including officers.
export const HULLS={
  brigantine:{cap:22,speed:7.6,hp:60,crew:14,guns:4,wage:3,price:440,days:14,deep:false,turn:1.35},
  marciliana:{cap:48,speed:6.2,hp:105,crew:22,guns:6,wage:5,price:1300,days:20,deep:false,turn:.9},
  carrack:{cap:112,speed:6,hp:190,crew:58,guns:16,wage:11,price:3700,days:35,deep:true,turn:.62},
  galleon:{cap:56,speed:7.2,hp:230,crew:92,guns:28,wage:16,price:5400,days:35,deep:true,turn:.8},
  fusta:{cap:12,speed:8.2,hp:58,crew:46,guns:4,wage:7,price:620,days:12,deep:false,turn:1.6,oars:true}
}
export const REFITS={
  guns:{price:300,iron:6,timber:4},frames:{price:260,timber:14,pitch:4},rig:{price:220,timber:6,pitch:4}
}

// materials arrive from the market or the owner's warehouse.
const works=(price,days,timber,iron,pitch,extra={})=>({price,days,mats:{timber,iron,pitch},...extra})
export const BUILDINGS={
  berth:works(380,8,16,2,4,{berth:true}),
  warehouse:works(320,8,18,3,2,{wage:1}),
  curing:works(620,12,14,2,2,{wage:4,recipe:['fish',4,{salt:.3}]}),
  saltpans:works(540,14,10,2,0,{wage:3,recipe:['salt',6,{}]}),
  press:works(900,16,18,4,2,{wage:6,recipe:['wine',3,{}]}),
  weaving:works(1500,20,22,5,2,{wage:12,recipe:['cloth',1.3,{wool:.8}]}),
  glassworks:works(1700,22,20,8,2,{wage:13,recipe:['glass',1.6,{salt:.3,timber:.5}]}),
  ropeyard:works(700,14,16,4,6,{wage:3}),
  homes:works(420,12,22,3,1,{homes:.25}),
  beacon:works(560,12,14,4,4,{wage:2}),
  battery:works(1100,18,16,14,2,{wage:7})
}
export const COMMON_WORKS=['warehouse','homes','beacon','battery']
export const LOTS=6
export const CHARTER={price:900,standing:12}

export const COMPANIES={
  you:{name:'',skill:2},
  bellaver:{name:'Casa Bellaver',home:'venice',skill:2,ships:['marciliana','marciliana'],cash:2200},
  marojevic:{name:'Marojević',home:'ragusa',skill:3,ships:['marciliana','brigantine'],cash:1900},
  esposito:{name:'Esposito',home:'bari',skill:1,ships:['brigantine','brigantine'],cash:1300}
}
export const RIVALS=['bellaver','marojevic','esposito']

export const RAIDER_WATERS=[
  {id:'segna',at:project(44.9,14.62),r:44,ships:2},
  {id:'strait',at:project(40.75,18.75),r:46,ships:2}
]

export const SITES={
  pola:project(44.87,13.72),pelagosa:project(42.39,16.26),tremiti:project(42.15,15.5),busi:project(42.95,15.98),
  meleda:project(42.68,17.55),cattaro:project(42.36,18.47),gargano:project(41.93,16.25),saseno:project(40.5,19.2)
}
export const WRECK=project(43.74,15.24)
export const SHIP_NAMES=['Santa Fosca','Stella','San Nicolò','Fortuna','Aquila','Speranza','San Biagio','Tramontana','Colomba','Santa Lucia','Leona','Perla','San Marco','Marta','Gabbiano','Sirena']
export const CAPTAIN_NAMES=['Marin','Luka','Zorzi','Caterina','Piero','Nikola','Bianca','Matteo','Jela','Antonio','Stipan','Orsola']
export const SCHEMA=1
