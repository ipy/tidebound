// Tunable content for the Adriatic release. Every number is a game assumption.
import {project} from './coast.mjs'
import {PORTS,PORT_IDS,COTTON} from './ports.mjs'

const row=(base,family)=>({base:Math.round(base*1.5),family})
export const GOODS={
  grain:row(8,'staple'),salt:row(7,'staple'),fish:row(14,'staple'),wine:row(16,'staple'),oil:row(23,'staple'),
  timber:row(7,'yard'),iron:row(19,'yard'),pitch:row(12,'yard'),powder:row(34,'yard'),
  tools:row(41,'yard'),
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
  // craft: the hands must be craftsmen. smoke: homes nearby suffer. See docs/town-works.md.
  saltpans:works(540,14,10,2,0,{shore:true,wage:3,hands:18,recipe:['salt',6,{}]}),
  curing:works(620,12,14,2,2,{wage:4,hands:20,smoke:true,recipe:['fish',4,{salt:.3}]}),
  sawmill:works(520,10,8,5,1,{wage:4,hands:22,recipe:['timber',5,{}]}),
  tarworks:works(480,10,12,2,0,{wage:3,hands:18,smoke:true,recipe:['pitch',3,{timber:.4}]}),
  foundry:works(980,18,18,4,2,{wage:6,hands:30,smoke:true,recipe:['iron',2.2,{timber:.6}]}),
  smithy:works(1200,16,16,8,2,{wage:9,hands:26,craft:true,recipe:['tools',1.5,{iron:.6,timber:.2}]}),
  powdermill:works(1300,18,18,6,4,{wage:6,hands:16,craft:true,smoke:true,recipe:['powder',1.4,{timber:.3}]}),
  press:works(900,16,18,4,2,{wage:5,hands:24,recipe:['wine',3,{}]}),
  oilmill:works(860,16,16,5,1,{wage:5,hands:24,recipe:['oil',2.2,{}]}),
  sugarmill:works(1150,18,24,6,2,{wage:7,hands:34,smoke:true,recipe:['sugar',2.6,{timber:.3}]}),
  weaving:works(1500,20,22,5,2,{wage:12,hands:36,craft:true,recipe:['cloth',1.3,{wool:.8}]}),
  glassworks:works(1700,22,20,8,2,{wage:12,hands:32,craft:true,smoke:true,recipe:['glass',1.6,{salt:.3,timber:.5}]}),
  kiln:works(1700,22,18,5,2,{wage:12,hands:34,craft:true,smoke:true,recipe:['porcelain',.8,{timber:.6}]}),
  silkhouse:works(1900,20,20,4,1,{wage:11,hands:30,craft:true,recipe:['silk',.6,{}]}),
  ropeyard:works(700,14,16,4,6,{single:true,wage:3,hands:20}),
  homes:works(420,12,22,3,1),
  beacon:works(560,12,14,4,4,{single:true,wage:2,hands:4}),
  battery:works(1100,18,16,14,2,{shore:true,single:true,smoke:true,wage:7,hands:16}),
  steps:works(90,3,4,1,0),
  well:works(150,4,4,2,0),
  market:works(360,8,14,2,0,{wage:1,hands:6})
}
// Rows of homes by rank: whom they suit, ordinary roofs of room, rent a week when full. A row is raised one rank at a time.
export const HOMES=[
  {suits:'poor',roofs:3,rent:34},
  {suits:'middle',roofs:2.4,rent:78,...works(360,10,10,3,0),mats:{timber:10,iron:3,glass:3}},
  {suits:'rich',roofs:1.6,rent:170,...works(980,16,12,4,0),mats:{timber:12,iron:4,glass:6,cloth:3}}
]
// Good pay costs this much more, and frees this share of the hands who serve the town's own masters.
export const PAY={more:1.4,bound:.88,usual:.95,comers:.8}
// Weavers work the fibre their country wears.
export const recipeOf=(id,type)=>{ const r=BUILDINGS[type].recipe; return type==='weaving'&&!PORTS[id].makes.some(m=>m[0]==='wool')&&COTTON.has(PORTS[id].culture)?['cloth',r[1],{cotton:.8}]:r }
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
  lin:{name:'House of Lin',home:'quanzhou',skill:2,ships:['fuchuan','shachuan'],cash:3000,range:['quanzhou','hirado','malacca','bantam','ternate']},
  straelen:{name:'Van Straelen',home:'antwerp',skill:3,ships:['hulk','hoy'],cash:3000,range:['antwerp','london','amsterdam','hamburg','bordeaux','danzig']},
  salazar:{name:'Casa de Salazar',home:'seville',skill:2,ships:['carrack','caravel'],cash:3200,range:['seville','laspalmas','santodomingo','havana','veracruz','cartagena']},
  murad:{name:'House of Murad',home:'algiers',skill:2,ships:['galley','tartane'],cash:1900,range:['algiers','tunis','marseille','livorno','alexandria']},
  wulff:{name:'Wulff & Sons',home:'lubeck',skill:2,ships:['hulk','hoy'],cash:2600,range:['lubeck','danzig','riga','stockholm','bergen','hamburg']},
  zuhra:{name:'House of Mwana Zuhra',home:'kilwa',skill:2,ships:['sambuk','mtepe'],cash:1800,range:['kilwa','sofala','mombasa','malindi','mogadishu','aden']},
  chetty:{name:'House of Chettiar',home:'nagapattinam',skill:3,ships:['kotia','sambuk'],cash:2600,range:['nagapattinam','colombo','masulipatam','pegu','aceh']},
  sekar:{name:'House of Nyai Sekar',home:'japara',skill:2,ships:['jong','lancaran'],cash:2600,range:['japara','malacca','makassar','banda','brunei']},
  naya:{name:'House of Naya',home:'sakai',skill:3,ships:['fuchuan','sekibune'],cash:2600,range:['sakai','hakata','kagoshima','naha','ningbo']}
}
export const RIVALS=Object.keys(COMPANIES).slice(1)
// One matter per house, in three parts: told at home, looked into elsewhere, and answered for at home some weeks later.
// ways: what each way of settling it asks and gives. A mate is one person, a role anyone of that calling.
export const HOUSES={
  bellaver:{at:'valona',ways:{tell:{regard:{bellaver:30},stand:{venice:10}},inform:{cost:200,regard:{bellaver:10}},sell:{pay:900,regard:{bellaver:-55,marojevic:25},stand:{ragusa:8}},haas:{mate:'haas',regard:{bellaver:45},stand:{venice:15}}}},
  marojevic:{at:'comisa',ways:{feed:{goods:{grain:12,wine:4},regard:{marojevic:35},stand:{ragusa:8}},report:{pay:500,regard:{marojevic:-55},stand:{ragusa:18,venice:10}},rahel:{mate:'rahel',regard:{marojevic:50},stand:{ragusa:20}}}},
  esposito:{at:'valona',ways:{move:{cost:300,moves:30,regard:{esposito:35},stand:{bari:20,valona:-15}},licence:{goods:{cloth:8},regard:{esposito:30},stand:{bari:12,valona:12}},corner:{pay:900,regard:{esposito:25},stand:{bari:-25}}}},
  almeida:{at:'mozambique',ways:{truth:{regard:{almeida:15},stand:{mozambique:20,luanda:12,elmina:12}},hush:{pay:1200,regard:{almeida:30},stand:{mozambique:-25,luanda:-10}},ines:{mate:'ines',regard:{almeida:45},stand:{mozambique:20,luanda:12,elmina:12,lisbon:10}}}},
  karim:{at:'malacca',ways:{letter:{regard:{karim:35}},oath:{pay:700,regard:{karim:5},oath:true},nasrin:{mate:'nasrin',regard:{karim:50},stand:{malacca:12,hormuz:12}}}},
  lin:{at:'hirado',ways:{seal:{cost:400,regard:{lin:35},stand:{hirado:10}},sell:{pay:1500,regard:{lin:-60},stand:{quanzhou:20,nanjing:20,hirado:-30}},wei:{mate:'wei',regard:{lin:50},stand:{hirado:15,quanzhou:10}}}},
  straelen:{at:'london',ways:{carry:{regard:{straelen:35},stand:{london:4,antwerp:-4}},burn:{cost:250,regard:{straelen:10},stand:{antwerp:8}},mate:{role:'scholar',regard:{straelen:45},stand:{london:8}}}},
  salazar:{at:'havana',ways:{truth:{regard:{salazar:35},stand:{havana:10}},silver:{cost:400,regard:{salazar:25},stand:{seville:6}},mate:{role:'surgeon',regard:{salazar:50},stand:{havana:12}}}},
  murad:{at:'marseille',ways:{read:{regard:{murad:35},stand:{marseille:6}},sell:{pay:800,regard:{murad:-55},stand:{marseille:12,algiers:-20}},mate:{role:'interpreter',regard:{murad:50},stand:{marseille:10}}}},
  wulff:{at:'bergen',ways:{tell:{regard:{wulff:30},stand:{bergen:8}},cover:{cost:300,pay:600,regard:{wulff:25},stand:{bergen:4}},mate:{role:'broker',regard:{wulff:45},stand:{bergen:12}}}},
  zuhra:{at:'sofala',ways:{guest:{goods:{cloth:8},regard:{zuhra:40},stand:{kilwa:10}},fort:{pay:900,regard:{zuhra:-50},stand:{sofala:10,kilwa:-20}},mate:{role:'interpreter',regard:{zuhra:50},stand:{kilwa:12}}}},
  chetty:{at:'pegu',ways:{home:{regard:{chetty:35},stand:{pegu:8}},bell:{cost:300,goods:{iron:6},regard:{chetty:45},stand:{pegu:20}},claim:{pay:1000,regard:{chetty:-15},stand:{pegu:-25}}}},
  sekar:{at:'malacca',ways:{prize:{cost:400,regard:{sekar:40},stand:{japara:10}},sell:{pay:900,regard:{sekar:-60},stand:{malacca:12,japara:-25}},mate:{role:'pilot',regard:{sekar:50},stand:{japara:15,malacca:-8}}}},
  naya:{at:'ningbo',ways:{leave:{regard:{naya:40},stand:{ningbo:10}},use:{pay:1200,regard:{naya:-35},stand:{ningbo:-10}},mate:{role:'interpreter',regard:{naya:50},stand:{ningbo:12,sakai:8}}}}
}
export const HOUSE_ENDS=['harbor','letters']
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
// How many miles off a place is seen. High mountains stand over the horizon.
const PEAKS={teide:90,etna:75,fuji:85,krakatoa:55,cattaro:9}
export const sightOf=id=>PEAKS[id]??(FAR.includes(id)?42:6)
// What a mapmaker pays for an account of each place.
export const VALUE={etna:260,santorini:320,teide:420,causeway:480,goodhope:1200,northcape:900,horn:2300,galapagos:2800,sugarloaf:1100,adamsbridge:1300,krakatoa:1700,halong:1900,fuji:2400,
  giza:900,petra:1500,alhambra:700,timbuktu:2600,zimbabwe:2300,teotihuacan:2200,vijayanagara:1900,borobudur:2100,cuzco:2500}
export const MAPMAKERS=['venice','ragusa','lisbon','seville','antwerp','london']

// People who will sign on, two or three to a calling. Each has a matter in three parts, heard in order at three ports.
// A way may ask for coin or goods, may pay, and may move the standing of the port where it is decided.
// The last part always ends the same two ways: a, they stay for good without wages; b, they settle there.
const part=(at,a={},b={})=>({at,a,b})
export const MATES={
  ines:{home:'lisbon',fee:260,role:'navigator',parts:[part('seville',{},{pay:40}),part('salvador',{cost:200,stand:10},{stand:-20}),part('lisbon')]},
  salim:{home:'mombasa',fee:260,role:'navigator',parts:[part('malindi',{stand:5}),part('calicut',{},{cost:60,stand:6}),part('muscat')]},
  rahel:{home:'constantinople',fee:220,role:'surgeon',parts:[part('genoa',{stand:10},{pay:120}),part('antwerp',{cost:200},{stand:-15}),part('salonica',{cost:200})]},
  esohe:{home:'benin',fee:200,role:'surgeon',parts:[part('elmina',{stand:-4},{stand:8}),part('saotome',{cost:180},{stand:-25}),part('benin')]},
  lan:{home:'guangzhou',fee:240,role:'surgeon',parts:[part('ningbo',{pay:60},{stand:4}),part('sakai',{stand:6},{stand:10}),part('nanjing',{cost:300})]},
  haas:{home:'antwerp',fee:240,role:'gunner',parts:[part('hamburg',{cost:160},{stand:4}),part('veracruz',{cost:150}),part('antwerp')]},
  sefer:{home:'algiers',fee:280,role:'gunner',parts:[part('malta',{stand:6},{cost:240}),part('tunis',{goods:{grain:12}},{stand:-6}),part('constantinople')]},
  kiku:{home:'hirado',fee:250,role:'gunner',parts:[part('kagoshima',{stand:4},{stand:10}),part('ayutthaya',{},{pay:150,stand:10}),part('sakai')]},
  nasrin:{home:'hormuz',fee:300,role:'broker',parts:[part('goa',{cost:90},{stand:-4}),part('alexandria',{cost:240,stand:8},{goods:{cloth:6}}),part('hormuz')]},
  anna:{home:'lubeck',fee:260,role:'broker',parts:[part('danzig',{pay:40},{cost:30,stand:6}),part('bergen',{},{stand:4}),part('lubeck')]},
  meena:{home:'nagapattinam',fee:240,role:'broker',parts:[part('colombo',{stand:8},{stand:4}),part('pegu'),part('nagapattinam')]},
  wei:{home:'malacca',fee:280,role:'interpreter',parts:[part('bantam',{pay:60},{pay:60,stand:4}),part('quanzhou',{cost:200}),part('hoian')]},
  xochitl:{home:'veracruz',fee:220,role:'interpreter',parts:[part('campeche',{stand:6},{stand:4}),part('seville'),part('veracruz')]},
  maialen:{home:'bordeaux',fee:280,role:'shipwright',parts:[part('porto',{stand:6},{stand:4}),part('venice',{stand:6}),part('bilbao')]},
  rangga:{home:'bantam',fee:240,role:'shipwright',parts:[part('brunei',{stand:6},{stand:4}),part('banda',{},{stand:8}),part('japara')]},
  brida:{home:'leith',fee:180,role:'quartermaster',parts:[part('copenhagen',{},{stand:6}),part('stockholm',{goods:{grain:10},stand:10},{cost:120,stand:8}),part('bergen')]},
  kofi:{home:'elmina',fee:200,role:'quartermaster',parts:[part('arguin',{stand:4},{stand:4}),part('capeverde',{pay:90},{pay:90}),part('elmina')]},
  quispe:{home:'callao',fee:220,role:'surveyor',parts:[part('guayaquil',{stand:6},{pay:60}),part('panama',{stand:4},{stand:8}),part('callao')]},
  maaike:{home:'amsterdam',fee:240,role:'surveyor',parts:[part('hamburg',{stand:4},{stand:8}),part('bristol',{stand:8},{stand:-6}),part('amsterdam')]},
  yohannes:{home:'mocha',fee:180,role:'scholar',parts:[part('cairo',{cost:150},{stand:4}),part('lisbon',{stand:-4},{stand:6}),part('massawa')]},
  yun:{home:'busan',fee:200,role:'scholar',parts:[part('hakata',{stand:4},{stand:6}),part('naha',{stand:4},{stand:4}),part('busan')]},
  araua:{home:'saovicente',fee:200,role:'pilot',parts:[part('olinda',{stand:4},{stand:6}),part('salvador',{stand:4}),part('saovicente')]},
  savva:{home:'kholmogory',fee:240,role:'pilot',parts:[part('london',{stand:-4},{pay:120}),part('riga',{stand:12},{cost:120}),part('kholmogory')]},
  siti:{home:'cebu',fee:200,role:'pilot',parts:[part('makassar',{pay:100}),part('patani',{stand:8},{stand:6}),part('brunei')]}
}
// Cabins aft for people of standing.
export const CABINS=6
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
export const SCHEMA=10
// Renown needed for each rank and the coin a captain may take with it.
export const RANKS=[{at:0,gift:0},{at:30,gift:100},{at:80,gift:200},{at:170,gift:350},{at:320,gift:700},{at:560,gift:1400},{at:950,gift:2800},{at:1600,gift:6000}]
