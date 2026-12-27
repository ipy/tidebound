// Tunable content for the Adriatic release. Every number is a game assumption.
import {project} from './coast.mjs'
import {PORTS,PORT_IDS} from './ports.mjs'

const row=(base,family)=>({base:Math.round(base*1.5),family})
export const GOODS={
  grain:row(8,'staple'),salt:row(7,'staple'),fish:row(14,'staple'),wine:row(16,'staple'),oil:row(23,'staple'),
  timber:row(7,'yard'),iron:row(19,'yard'),pitch:row(12,'yard'),powder:row(34,'yard'),
  wool:row(26,'craft'),hides:row(24,'craft'),wax:row(40,'craft'),cloth:row(62,'fine'),glass:row(50,'fine'),silver:row(140,'fine'),
  sugar:row(34,'exotic'),cotton:row(30,'exotic'),pepper:row(70,'exotic'),cloves:row(130,'exotic'),ivory:row(95,'exotic'),porcelain:row(90,'exotic'),silk:row(120,'exotic'),furs:row(110,'exotic')
}
export const GOOD_IDS=Object.keys(GOODS)
export const STAPLES=['grain','salt','fish','wine']

export {PORTS,PORT_IDS,CULTURES,WORTH,TRAFFIC,fairNow,nextFair} from './ports.mjs'
// Channels closed to every route until someone knows their depth. A line cuts through land from its seaward end, a bar closes open water. feet is the least depth at the start.
const line=(...points)=>points.map(p=>project(...p))
export const PASSAGES={
  pasman:{fine:true,bar:line([43.915,15.25],[43.915,15.52]),feet:8.5,sold:'zara',price:45,value:140},
  nile:{line:line([31.65,30.4],[31.3,30.55],[30.7,30.9],[30.05,31.25]),river:true,feet:9.5,sand:true,sold:'alexandria',price:120,value:520},
  palk:{bar:line([9.13,78.7],[9.13,80.05]),feet:8.5,sand:true,sold:'calicut',price:150,value:700},
  yangtze:{line:line([31.4,122.3],[31.7,121.2],[32,120.2],[32.2,119.4],[32.05,118.75]),river:true,feet:14.5,sand:true,sold:'quanzhou',price:220,value:900},
  magellan:{line:line([-52.4,-68.2+360],[-52.5,-69.6+360],[-53,-70.6+360],[-53.8,-71+360],[-53.6,-72.2+360],[-53,-73.6+360],[-52.6,-74.9+360]),feet:80,value:2600}
}
// Days of the year between which northern water is shut.
export const ICE=[{west:32,east:60,south:63.4,from:319,until:135},{west:135,east:215,south:56,from:335,until:135},{west:-96,east:-55,south:57,from:305,until:196}]
export const SEAS=[...new Set(PORT_IDS.map(id=>PORTS[id].sea))]
export const portsOf=sea=>PORT_IDS.filter(id=>PORTS[id].sea===sea)
export const portsIn=(w,sea)=>w.ports.filter(p=>PORTS[p.id].sea===sea).map(p=>p.id)
export const ADRIATIC=portsOf('adriatic')
// European staples and craft goods find a buyer anywhere. Exotic goods sell only where someone deals in them.
export const trades=(id,good)=>GOODS[good].family!=='exotic'||good in PORTS[id].uses||PORTS[id].makes.some(m=>m[0]===good)
// What a market bothers to list.
export const listed=(id,good)=>PORTS[id].sea==='adriatic'?trades(id,good):good in PORTS[id].uses||PORTS[id].makes.some(m=>m[0]===good)||GOODS[good].family==='yard'
export const FOUNDING='comisa'

export {HULLS,HULL_IDS,RIGS,FLEETS} from './hulls.mjs'
export const REFITS={
  guns:{price:300,iron:6,timber:4},frames:{price:260,timber:14,pitch:4},rig:{price:220,timber:6,pitch:4}
}

// materials arrive from the market or the owner's warehouse. hands are the posts a finished work offers.
const works=(price,days,timber,iron,pitch,extra={})=>({price,days,mats:{timber,iron,pitch},...extra})
export const BUILDINGS={
  berth:works(380,8,16,2,4,{berth:true}),
  warehouse:works(320,8,18,3,2,{wage:1,hands:8}),
  curing:works(620,12,14,2,2,{wage:4,hands:20,recipe:['fish',4,{salt:.3}]}),
  saltpans:works(540,14,10,2,0,{shore:true,wage:3,hands:18,recipe:['salt',6,{}]}),
  press:works(900,16,18,4,2,{wage:6,hands:24,recipe:['wine',3,{}]}),
  weaving:works(1500,20,22,5,2,{wage:12,hands:36,recipe:['cloth',1.3,{wool:.8}]}),
  glassworks:works(1700,22,20,8,2,{wage:13,hands:32,recipe:['glass',1.6,{salt:.3,timber:.5}]}),
  ropeyard:works(700,14,16,4,6,{single:true,wage:3,hands:20}),
  homes:works(420,12,22,3,1),
  beacon:works(560,12,14,4,4,{single:true,wage:2,hands:4}),
  battery:works(1100,18,16,14,2,{shore:true,single:true,wage:7,hands:16}),
  steps:works(90,3,4,1,0),
  well:works(150,4,4,2,0),
  market:works(360,8,14,2,0,{wage:1,hands:6})
}
export const COMMON_WORKS=['homes','steps','well','market','warehouse','beacon','battery']
export const STORE=200
export const CHARTER={price:900,standing:12}

export const COMPANIES={
  you:{name:'',skill:2},
  bellaver:{name:'Casa Bellaver',home:'venice',skill:2,ships:['marciliana','marciliana'],cash:2200},
  marojevic:{name:'Marojević',home:'ragusa',skill:3,ships:['marciliana','brigantine'],cash:1900},
  esposito:{name:'Esposito',home:'bari',skill:1,ships:['brigantine','brigantine'],cash:1300},
  almeida:{name:'Casa de Almeida',home:'lisbon',skill:2,ships:['carrack','caravel'],cash:3200,range:['lisbon','seville','antwerp','london','genoa']},
  karim:{name:'Karim & Brothers',home:'hormuz',skill:3,ships:['kotia','sambuk'],cash:2600,range:['hormuz','goa','calicut','aden','masulipatam']},
  lin:{name:'House of Lin',home:'quanzhou',skill:2,ships:['fuchuan','shachuan'],cash:3000,range:['quanzhou','hirado','malacca','bantam','ternate']}
}
export const RIVALS=['bellaver','marojevic','esposito','almeida','karim','lin']
// One matter per house: where it is looked into, and what each way of settling it asks and gives.
export const HOUSES={
  bellaver:{at:'valona',ways:{tell:{regard:{bellaver:30},stand:{venice:10}},inform:{cost:200,regard:{bellaver:10}},sell:{pay:900,regard:{bellaver:-55,marojevic:25},stand:{ragusa:8}},haas:{mate:'haas',regard:{bellaver:45},stand:{venice:15}}}},
  marojevic:{at:'comisa',ways:{feed:{goods:{grain:12,wine:4},regard:{marojevic:35},stand:{ragusa:8}},report:{pay:500,regard:{marojevic:-55},stand:{ragusa:18,venice:10}},rahel:{mate:'rahel',regard:{marojevic:50},stand:{ragusa:20}}}},
  esposito:{at:'valona',ways:{move:{cost:300,moves:30,regard:{esposito:35},stand:{bari:20,valona:-15}},licence:{goods:{cloth:8},regard:{esposito:30},stand:{bari:12,valona:12}},corner:{pay:900,regard:{esposito:25},stand:{bari:-25}}}},
  almeida:{at:'mozambique',ways:{truth:{regard:{almeida:15},stand:{mozambique:20,luanda:12,elmina:12}},hush:{pay:1200,regard:{almeida:30},stand:{mozambique:-25,luanda:-10}},ines:{mate:'ines',regard:{almeida:45},stand:{mozambique:20,luanda:12,elmina:12,lisbon:10}}}},
  karim:{at:'malacca',ways:{letter:{regard:{karim:35}},oath:{pay:700,regard:{karim:5},oath:true},nasrin:{mate:'nasrin',regard:{karim:50},stand:{malacca:12,hormuz:12}}}},
  lin:{at:'hirado',ways:{seal:{cost:400,regard:{lin:35},stand:{hirado:10}},sell:{pay:1500,regard:{lin:-60},stand:{quanzhou:20,nanjing:20,hirado:-30}},wei:{mate:'wei',regard:{lin:50},stand:{hirado:15,quanzhou:10}}}}
}
export const rangeOf=id=>COMPANIES[id].range??ADRIATIC

// Flags that go to war with each other now and then.
export const FEUDS=[['venice','ottoman'],['spain','ottoman'],['naples','ottoman'],['genoa','ottoman'],['austria','ottoman'],['portugal','ottoman'],['england','spain'],
  ['portugal','calicut'],['portugal','ternate'],['portugal','bantam'],['ottoman','hormuz'],['ming','japan'],['calicut','golconda']]
export const RAIDER_WATERS=[
  {id:'segna',hull:'fusta',at:project(44.9,14.62),r:44,ships:2},
  {id:'strait',hull:'fusta',at:project(40.75,18.75),r:46,ships:2},
  {id:'barbary',hull:'fusta',at:project(37.9,4),r:170,ships:2,wide:true},
  {id:'tortuga',hull:'patache',at:project(20.5,-73),r:180,ships:2,wide:true},
  {id:'malabar',hull:'sambuk',at:project(13.5,72.6),r:150,ships:2,wide:true},
  {id:'malaya',hull:'lancaran',at:project(3.6,99.6),r:150,ships:2,wide:true},
  {id:'wokou',hull:'sekibune',at:project(28,123.5),r:170,ships:2,wide:true}
]

export const SITES={
  pola:project(44.87,13.72),pelagosa:project(42.39,16.26),tremiti:project(42.15,15.5),busi:project(42.95,15.98),
  meleda:project(42.68,17.55),cattaro:project(42.36,18.47),gargano:project(41.93,16.25),saseno:project(40.5,19.2),
  etna:project(37.7,15.6),santorini:project(36.2,25.4),teide:project(28.6,-16.6),causeway:project(55.6,-6.7),goodhope:project(-34.9,18.2),northcape:project(71.7,25.6),horn:project(-56.6,-67.2),galapagos:project(-1.9,-91.5+360),
  sugarloaf:project(-23.4,-43.1),adamsbridge:project(8.2,78.7),krakatoa:project(-6.4,105.1),halong:project(20.4,107.3),fuji:project(34.5,138.7)
}
// Wonders inland, reached by an expedition from a port: {port, days, cost}.
export const TREKS={
  giza:{port:'alexandria',days:9,cost:260},petra:{port:'alexandria',days:24,cost:520},alhambra:{port:'seville',days:12,cost:240},timbuktu:{port:'capeverde',days:60,cost:1100},
  zimbabwe:{port:'mozambique',days:34,cost:800},teotihuacan:{port:'veracruz',days:18,cost:560},vijayanagara:{port:'goa',days:16,cost:480},borobudur:{port:'bantam',days:14,cost:460},cuzco:{port:'callao',days:26,cost:700}
}
export const FAR=Object.keys(SITES).slice(8)
// What a mapmaker pays for an account of each place.
export const VALUE={etna:260,santorini:320,teide:420,causeway:480,goodhope:1200,northcape:900,horn:2300,galapagos:2800,sugarloaf:1100,adamsbridge:1300,krakatoa:1700,halong:1900,fuji:2400,
  giza:900,petra:1500,alhambra:700,timbuktu:2600,zimbabwe:2300,teotihuacan:2200,vijayanagara:1900,borobudur:2100,cuzco:2500}
export const MAPMAKERS=['venice','ragusa','lisbon','seville','antwerp','london']

// People who will sign on. tale names the port where their own story comes due.
export const MATES={
  ines:{home:'lisbon',fee:260,role:'navigator',tale:'salvador'},rahel:{home:'constantinople',fee:220,role:'surgeon',tale:'antwerp'},
  haas:{home:'antwerp',fee:240,role:'gunner',tale:'veracruz'},nasrin:{home:'hormuz',fee:300,role:'broker',tale:'alexandria'},wei:{home:'malacca',fee:280,role:'interpreter',tale:'quanzhou'}
}
export const MATE_IDS=Object.keys(MATES)
export const MATE_WAGE=2
// Six sheets of an unfinished map of the world. Each keeper can be satisfied in either of two ways, in any order.
export const SHEETS={
  levant:{port:'alexandria',ways:{timber:{good:'timber',qty:20},coin:{cash:400}}},
  atlantic:{port:'lisbon',ways:{testify:{site:'teide'},forge:{cash:150,standing:-15}}},
  africa:{port:'luanda',ways:{glass:{good:'glass',qty:10},letter:{standing:-10,flag:'portugal',cash:0}}},
  indies:{port:'santodomingo',ways:{grain:{good:'grain',qty:30},seize:{standing:-20,cash:0}}},
  india:{port:'calicut',ways:{silver:{good:'silver',qty:6},monsoon:{site:'adamsbridge'}}},
  cathay:{port:'quanzhou',ways:{ivory:{good:'ivory',qty:8},poem:{mate:'wei'}}}
}
export const SHEET_IDS=Object.keys(SHEETS)
export const OFFICE={price:800,standing:30},FEAST={price:180,standing:7,rest:60}
export const WRECK=project(43.74,15.24)
export const SHIP_NAMES=['Santa Fosca','Stella','San Nicolò','Fortuna','Aquila','Speranza','San Biagio','Tramontana','Colomba','Santa Lucia','Leona','Perla','San Marco','Marta','Gabbiano','Sirena']
export const CAPTAIN_NAMES=['Marin','Luka','Zorzi','Caterina','Piero','Nikola','Bianca','Matteo','Jela','Antonio','Stipan','Orsola']
// Everything built at a port: the captain's own works, and in a shared world those of the others.
export const worksAt=p=>p.others?.length?[...p.works,...p.others]:p.works
export const SCHEMA=8
// Renown needed for each rank and the gift that comes with it.
export const RANKS=[{at:0,gift:0},{at:30,gift:100},{at:80,gift:200},{at:170,gift:350},{at:320,gift:700},{at:560,gift:1400},{at:950,gift:2800},{at:1600,gift:6000}]
