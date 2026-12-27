// Tunable content for the Adriatic release. Every number is a game assumption.
import {project} from './coast.mjs'

const row=(base,family)=>({base:Math.round(base*1.5),family})
export const GOODS={
  grain:row(8,'staple'),salt:row(7,'staple'),fish:row(14,'staple'),wine:row(16,'staple'),oil:row(23,'staple'),
  timber:row(7,'yard'),iron:row(19,'yard'),pitch:row(12,'yard'),powder:row(34,'yard'),
  wool:row(26,'craft'),hides:row(24,'craft'),wax:row(40,'craft'),cloth:row(62,'fine'),glass:row(50,'fine'),silver:row(140,'fine'),
  sugar:row(34,'exotic'),cotton:row(30,'exotic'),pepper:row(70,'exotic'),cloves:row(130,'exotic'),ivory:row(95,'exotic'),porcelain:row(90,'exotic'),silk:row(120,'exotic'),furs:row(110,'exotic')
}
export const GOOD_IDS=Object.keys(GOODS)
export const STAPLES=['grain','salt','fish','wine']

// uses: loads a day at the opening population. makes: [output, rate, inputs per load]
const TRAFFIC=1.8
const port=(lat,lon,flag,pop,berths,uses,makes,yards,sells=[],sea='adriatic',worth={})=>({at:project(lat,lon),flag,pop,berths,yards,sells,sea,worth,
  uses:Object.fromEntries(Object.entries(uses).map(([g,n])=>[g,n*TRAFFIC])),makes:makes.map(([g,n,i])=>[g,n*TRAFFIC,i])})
export const PORTS={
  venice:port(45.42,12.46,'venice',158000,3,
    {grain:7,salt:2.4,fish:3.4,wine:4,oil:2.2,timber:3,iron:1.4,pitch:1.1,wool:2,hides:1.6,wax:.9,cloth:.4,glass:.2,silver:.7,sugar:.9,cotton:1.1,pepper:1.4,cloves:.35,ivory:.2,porcelain:.2,silk:.7},
    [['glass',2.1,{salt:.3,timber:.5}],['cloth',2.2,{wool:.8}],['powder',1.3,{}]],['weaving','glassworks'],['marciliana','carrack','galleon']),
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
    {powder:0.3,grain:3.4,wine:1.6,oil:1.3,fish:.9,timber:2,iron:1,pitch:.9,wool:1.5,glass:.5,hides:.5,pepper:.35,sugar:.3,silk:.3},
    [['silver',.95,{}],['salt',2.6,{}],['cloth',1.2,{wool:.8}],['wax',.7,{}]],['weaving','saltpans'],['marciliana','carrack']),
  valona:port(40.44,19.44,'ottoman',5600,1,
    {cloth:1,glass:.6,iron:.9,timber:1.4,silver:.15,salt:.5,oil:.5,wine:.2},
    [['pitch',3.4,{}],['wax',1.2,{}],['hides',2.1,{salt:.2}],['grain',3.6,{}],['wool',1.4,{}],['salt',.9,{}]],['curing'],[]),
  bari:port(41.14,16.87,'naples',13500,2,
    {powder:0.2,timber:2.2,iron:1,salt:1.6,fish:1.5,cloth:.9,glass:.4,hides:.7,wax:.4,pitch:.6,silver:.1},
    [['grain',9,{}],['oil',5.2,{}],['wine',2.4,{}],['wool',2.4,{}]],['press'],['brigantine']),
  ancona:port(43.63,13.5,'papal',18000,2,
    {salt:1.8,fish:1.6,oil:1.3,timber:2,iron:.9,pitch:.6,hides:1.4,wax:.6,silver:.25,wine:1.1,glass:.4,wool:.6,pepper:.35,sugar:.35,cotton:.35},
    [['grain',4.4,{}],['cloth',1.7,{wool:.7}],['wool',1.4,{}]],['weaving','curing'],['brigantine','marciliana']),
  comisa:port(43.05,16.05,'venice',180,1,
    {grain:.3,salt:.35,timber:.5,oil:.1,cloth:.05,iron:.1,pitch:.1},
    [['fish',1,{salt:.3}],['wine',.5,{}]],['curing','press'],[])
}
// The wide world. worth scales a base price where a good is native or dear, which is what makes distance pay.
// Traffic in people was part of several of these ports in 1550. It is not a cargo in this game.
const CARRY=['brigantine','marciliana'],DEEP=['marciliana','carrack','galleon']
const north={wool:.7,iron:.8,timber:.8,pitch:.8,pepper:1.6,cloves:1.7,sugar:1.5,silk:1.5,porcelain:1.9,ivory:1.5,cotton:1.4,wine:1.5,oil:1.5}
const iberia={pepper:1.3,cloves:1.45,silk:1.4,porcelain:1.7,ivory:1.3,sugar:1.1}
const west={cloth:1.6,wine:1.8,oil:1.7,iron:1.7,glass:1.7,sugar:.4,hides:.45,silver:.5}
const india={pepper:.3,cotton:.5,silver:1.6,cloves:.75,ivory:1.5,glass:1.7,wax:1.5,cloth:1.35}
const isles={cloves:.25,pepper:.4,cotton:1.5,silver:1.6,iron:1.6,cloth:1.5,porcelain:.7,silk:.8}
const cathay={silk:.5,porcelain:.4,silver:1.35,pepper:1.5,cloves:1.5,ivory:1.7,glass:2,cotton:.9}
Object.assign(PORTS,{
  constantinople:port(41,28.97,'ottoman',400000,3,{grain:9,salt:2,fish:3,wine:1,oil:3,timber:2,iron:1.5,cloth:1.2,glass:.4,wax:.6,silver:.3,sugar:.8,cotton:.8,porcelain:.35,pepper:.5},[['silk',1,{}],['wool',3,{}],['hides',2.5,{}],['powder',1.8,{}]],['weaving','curing'],CARRY,'levant',{silk:.8}),
  alexandria:port(31.2,29.9,'ottoman',35000,2,{timber:4,iron:2,cloth:1.6,glass:.5,oil:1.2,silver:.5,wax:.4,wine:.4,pitch:.7},[['grain',7,{}],['pepper',1.3,{}],['cotton',3,{}],['sugar',2.2,{}],['ivory',.25,{}],['cloves',.3,{}]],['weaving'],CARRY,'levant',{pepper:.85,cloves:.85,cotton:.7,sugar:.7,timber:1.6}),
  genoa:port(44.4,8.9,'genoa',60000,2,{grain:6,salt:2,fish:2,wine:2,wool:2,silk:.6,pepper:.6,sugar:.7,cotton:.8,timber:1.5},[['cloth',2.4,{wool:.8}],['oil',2.4,{}],['iron',1.4,{}],['powder',0.8,{}]],['weaving','ropeyard','press'],DEEP,'levant',{pepper:1.1}),
  seville:port(36.8,-6.4,'spain',60000,2,{powder:0.6,grain:5,timber:2,iron:1.2,cloth:1.6,sugar:.8,pepper:.9,cloves:.25,silk:.4,hides:1,porcelain:.15},[['wine',4,{}],['oil',4,{}],['wool',2.5,{}],['salt',3,{}],['silver',.6,{}]],['press','curing'],DEEP,'atlantic',{...iberia,silver:.85}),
  lisbon:port(38.7,-9.2,'portugal',100000,3,{powder:0.6,grain:7,timber:2.4,iron:1.6,cloth:1.8,fish:2,pepper:1.4,cloves:.5,silk:.6,porcelain:.4,ivory:.5,cotton:.8,silver:.3},[['salt',4,{}],['wine',3,{}],['oil',2,{}],['sugar',1,{}]],['press','saltpans','ropeyard'],DEEP,'atlantic',iberia),
  antwerp:port(51.4,3.5,'austria',90000,3,{grain:7,wine:3,oil:1.5,salt:2.2,wool:3,sugar:1.4,pepper:1.8,cloves:.5,silk:.7,cotton:.8,ivory:.3,porcelain:.4,wax:.8,silver:.6},[['cloth',4,{wool:.8}],['glass',1,{}],['fish',4,{salt:.3}],['powder',1.2,{}]],['weaving','curing','ropeyard'],DEEP,'atlantic',north),
  london:port(51.5,.9,'england',80000,2,{powder:0.5,wine:3,oil:.8,salt:2,timber:2,iron:1,pitch:1,sugar:.8,pepper:.9,cloves:.25,silk:.4,cotton:.4,grain:3},[['wool',5,{}],['cloth',2.4,{wool:.8}],['hides',1.6,{}]],['weaving','ropeyard'],DEEP,'atlantic',north),
  danzig:port(54.4,18.8,'poland',30000,2,{salt:4,wine:2,cloth:1.6,fish:1.5,oil:.5,pepper:.4,sugar:.4,silver:.3,glass:.3},[['grain',11,{}],['timber',7,{}],['pitch',4,{}],['wax',2,{}],['iron',2,{}]],['ropeyard'],CARRY,'atlantic',{...north,grain:.7,wax:.7,salt:1.6}),
  capeverde:port(14.9,-23.6,'portugal',1500,1,{grain:.7,wine:.5,cloth:.3,iron:.3,timber:.4,oil:.2},[['salt',2,{}],['hides',1,{}],['cotton',.8,{}]],['saltpans'],[],'africa',{cloth:1.4,wine:1.4}),
  elmina:port(5.08,-1.35,'portugal',2500,1,{powder:0.4,cloth:1.4,iron:1.3,glass:.7,wine:.6,cotton:.8,salt:.6,silver:.1},[['ivory',1,{}],['pepper',.5,{}],['wax',.7,{}],['grain',1.2,{}]],[],[],'africa',{ivory:.4,pepper:.8,cloth:1.6,iron:1.7,glass:1.7,cotton:1.4}),
  luanda:port(-8.8,13.2,'kongo',9000,1,{cloth:1.2,wine:.5,glass:.5,salt:.7,silk:.1,iron:.6},[['ivory',.9,{}],['hides',1,{}],['wax',.8,{}],['grain',1.4,{}]],[],[],'africa',{ivory:.4,cloth:1.7,glass:1.7,wine:1.6}),
  mozambique:port(-15,40.7,'portugal',3000,1,{powder:0.3,cotton:1.6,glass:.4,cloth:.5,wine:.4,grain:.5,porcelain:.1},[['ivory',1.5,{}],['wax',.7,{}],['timber',1.5,{}]],['curing'],CARRY,'india',{ivory:.35,cotton:1.5,glass:1.7,wine:1.7}),
  santodomingo:port(18.45,-69.9,'spain',6000,1,{powder:0.3,cloth:.9,wine:1.3,oil:.8,iron:.8,grain:1,glass:.3,fish:.7},[['sugar',4,{}],['hides',3,{}]],['ropeyard'],CARRY,'indies',west),
  havana:port(23.15,-82.35,'spain',2500,1,{powder:0.5,cloth:.6,wine:.9,oil:.6,iron:.8,pitch:.6,grain:.8},[['hides',2.6,{}],['timber',3,{}],['sugar',1,{}],['salt',1,{}]],['ropeyard','curing'],DEEP,'indies',west),
  cartagena:port(10.4,-75.55,'spain',4000,1,{powder:0.3,cloth:.9,wine:1,oil:.6,iron:.7,glass:.3,silk:.15,grain:.6},[['silver',.6,{}],['hides',1.4,{}],['cotton',1.6,{}]],[],CARRY,'indies',{...west,cotton:.6}),
  veracruz:port(19.2,-96.1,'spain',4500,1,{cloth:1.3,wine:1.4,oil:.8,iron:1.2,silk:.25,glass:.4,wax:.5},[['silver',1.6,{}],['hides',1.2,{}],['cotton',1.4,{}],['grain',1.4,{}]],[],[],'indies',{...west,silver:.4,silk:1.7,wax:1.6}),
  salvador:port(-13,-38.5,'portugal',1200,1,{cloth:.7,wine:.8,iron:.8,oil:.5,grain:.5,fish:.5},[['sugar',4.5,{}],['timber',2.5,{}],['cotton',1.2,{}]],['curing'],[],'indies',{...west,cotton:.6}),
  aden:port(12.75,45,'ottoman',12000,1,{powder:0.3,grain:1.6,cotton:1.4,iron:.7,timber:1.2,pepper:.6,silk:.25,porcelain:.2,cloves:.2},[['salt',2,{}],['wax',.9,{}],['ivory',.4,{}],['hides',1,{}]],['saltpans'],[],'india',{...india,pepper:.8,cotton:1,ivory:.8,timber:1.7}),
  hormuz:port(27.05,56.45,'hormuz',40000,2,{powder:0.4,grain:3,timber:1.6,cotton:1.6,pepper:.8,sugar:.7,cloves:.3,porcelain:.4,iron:.6},[['silver',.8,{}],['silk',1,{}],['wool',1.6,{}],['salt',2,{}],['wine',.6,{}]],['weaving','saltpans'],CARRY,'india',{...india,pepper:.85,silver:.9,silk:.65,cotton:1}),
  goa:port(15.5,73.8,'portugal',60000,2,{wine:1.2,oil:.6,iron:1,cloth:.8,glass:.5,silver:.5,silk:.4,porcelain:.4,ivory:.4,cloves:.3,grain:3},[['cotton',3,{}],['pepper',1.6,{}],['timber',2,{}],['sugar',1,{}],['powder',0.8,{}]],['weaving','ropeyard'],DEEP,'india',india),
  calicut:port(11.25,75.75,'calicut',50000,2,{powder:0.4,silver:.7,grain:3,iron:.8,glass:.4,ivory:.5,silk:.3,wax:.4,cloves:.2},[['pepper',4.5,{}],['cotton',3.5,{}],['timber',1.6,{}],['sugar',.8,{}]],['weaving'],CARRY,'india',india),
  malacca:port(2.2,102.2,'portugal',40000,2,{powder:0.5,grain:3,cotton:2,silver:.4,cloth:.5,iron:.7,silk:.5,porcelain:.5,wine:.4,salt:.8},[['pepper',1.8,{}],['timber',1.6,{}],['wax',.6,{}],['cloves',.4,{}]],['curing','ropeyard'],DEEP,'isles',{...isles,cloves:.5}),
  bantam:port(-6,106.1,'bantam',45000,1,{cotton:1.6,iron:.8,silver:.4,salt:1.2,porcelain:.5,silk:.3,glass:.3},[['pepper',3.6,{}],['grain',4,{}],['sugar',1.2,{}]],['press'],CARRY,'isles',{...isles,porcelain:.9}),
  ternate:port(.8,127.35,'ternate',7000,1,{powder:0.2,grain:1.4,cotton:1.4,iron:.9,porcelain:.4,silk:.2,salt:.6,cloth:.3,silver:.2},[['cloves',2,{}],['timber',1,{}],['fish',.8,{salt:.3}]],['curing'],[],'isles',{...isles,porcelain:1,silk:1}),
  quanzhou:port(24.8,118.7,'ming',180000,3,{grain:8,salt:3,silver:1.6,pepper:1.6,cloves:.4,ivory:.6,cotton:2,wax:.5,timber:2,glass:.4,hides:1},[['silk',2.6,{}],['porcelain',3.6,{}],['sugar',2,{}],['iron',2,{}],['powder',1.6,{}]],['weaving','ropeyard','curing'],DEEP,'cathay',cathay),
  hirado:port(33.35,129.5,'japan',8000,1,{powder:0.4,silk:1.1,cotton:1,porcelain:.4,hides:.8,sugar:.5,pepper:.2,wine:.2,ivory:.1,glass:.2,grain:1.4},[['silver',1.9,{}],['iron',1.2,{}],['fish',1.6,{salt:.3}],['timber',1.6,{}]],['curing'],CARRY,'cathay',{...cathay,silver:.95,silk:1.05,porcelain:.8,sugar:1.4,hides:1.6})
})
// New waters: the Pacific, the Coromandel coast behind the shoals of Ceylon, the White Sea and two rivers. up names the river.
const cold={cloth:1.5,wine:2,sugar:1.9,pepper:1.9,silk:1.7,glass:1.6,silver:1.5,salt:1.7,furs:.35,wax:.6},peru={...west,silver:.35,silk:1.9,porcelain:2.2,cotton:.6}
Object.assign(PORTS,{
  kholmogory:port(64.7,40.4,'muscovy',5000,1,{salt:.6,grain:.9,fish:.6,cloth:1.1,wine:.5,iron:.8,sugar:.2,pepper:.15,silver:.15,glass:.2,powder:.2},[['furs',1.6,{}],['wax',1.6,{}],['timber',3,{}],['pitch',2,{}],['grain',1.8,{}],['fish',1.6,{salt:.3}]],['ropeyard'],[],'atlantic',cold),
  cairo:{...port(30.05,31.25,'ottoman',260000,2,{timber:3,iron:1.6,cloth:1.6,wine:.5,oil:1.2,silver:.5,silk:.5,furs:.2,wool:.8,salt:1.2,wax:.5},[['grain',11,{}],['sugar',3,{}],['cotton',3.4,{}],['hides',2,{}],['pepper',.8,{}]],['weaving','press'],[],'levant',{pepper:.8,cotton:.55,sugar:.5,timber:1.7,furs:1.4}),up:'nile'},
  masulipatam:port(16.2,81.15,'golconda',28000,1,{grain:2.4,pepper:.7,iron:.7,silver:.5,silk:.3,cloves:.2,ivory:.3,porcelain:.2,salt:.6,timber:1},[['cotton',5.2,{}],['cloth',1.8,{cotton:.9}],['powder',1,{}],['wax',.5,{}]],['weaving','ropeyard'],CARRY,'india',{...india,cotton:.35,cloth:.7,pepper:.7}),
  nanjing:{...port(32.05,118.75,'ming',320000,3,{grain:8,salt:2.6,silver:1.8,pepper:1.4,cloves:.4,ivory:.6,furs:.5,timber:2.4,hides:1.4,wax:.6,glass:.4},[['silk',4.2,{}],['porcelain',3,{}],['cotton',3.4,{}],['cloth',1.6,{cotton:.9}],['iron',1.6,{}]],['weaving','ropeyard'],DEEP,'cathay',{...cathay,silk:.28,cotton:.7,furs:1.8}),up:'yangtze'},
  manila:port(14.6,120.75,'tondo',6000,1,{grain:1,silk:.4,porcelain:.4,iron:.7,cotton:.7,silver:.3,salt:.5,cloth:.3},[['wax',1.2,{}],['timber',2.4,{}],['sugar',1,{}],['hides',1,{}],['cotton',.7,{}]],['curing','ropeyard'],CARRY,'cathay',{...isles,cloves:.7,silk:.6,porcelain:.5,silver:1.4}),
  acapulco:port(16.85,-99.9+360,'spain',1200,1,{cloth:.6,wine:.7,iron:.6,silk:.5,porcelain:.4,pepper:.3,cloves:.15,grain:.5,oil:.3,wax:.3},[['silver',1.2,{}],['cotton',.8,{}],['hides',.8,{}],['timber',1.2,{}]],['curing'],CARRY,'pacific',{...peru,cotton:.7}),
  callao:port(-12.05,-77.25+360,'spain',9000,1,{cloth:1,wine:1,iron:.8,oil:.6,silk:.5,porcelain:.4,wax:.4,timber:1.2,glass:.3,powder:.3,sugar:.4},[['silver',2.6,{}],['wool',1.6,{}],['cotton',1.2,{}],['fish',1.6,{salt:.3}],['salt',1.2,{}],['grain',1.2,{}]],['saltpans','curing'],CARRY,'pacific',peru)
})
for(const [id,n] of [['antwerp',.5],['london',.4],['constantinople',.6],['venice',.4],['danzig',.4]]) PORTS[id].uses.furs=n*TRAFFIC
for(const id of ['antwerp','london','constantinople','venice']) PORTS[id].worth={...PORTS[id].worth,furs:1.4}
PORTS.danzig.makes.push(['furs',.3*TRAFFIC,{}])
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
export const PORT_IDS=Object.keys(PORTS)
export const SEAS=[...new Set(PORT_IDS.map(id=>PORTS[id].sea))]
export const portsOf=sea=>PORT_IDS.filter(id=>PORTS[id].sea===sea)
export const ADRIATIC=portsOf('adriatic')
// European staples and craft goods find a buyer anywhere. Exotic goods sell only where someone deals in them.
export const trades=(id,good)=>GOODS[good].family!=='exotic'||good in PORTS[id].uses||PORTS[id].makes.some(m=>m[0]===good)
// What a market bothers to list.
export const listed=(id,good)=>PORTS[id].sea==='adriatic'?trades(id,good):good in PORTS[id].uses||PORTS[id].makes.some(m=>m[0]===good)||GOODS[good].family==='yard'
export const FOUNDING='comisa'

// guns are total. price is new. wage is ducats a day including officers.
export const HULLS={
  brigantine:{cap:22,draught:[5,2],speed:7.6,hp:60,crew:14,guns:4,wage:3,price:440,days:32,deep:false,turn:1.35},
  marciliana:{cap:48,draught:[6.5,3],speed:6.2,hp:105,crew:22,guns:6,wage:5,price:1300,days:55,deep:false,turn:.9},
  carrack:{cap:112,draught:[10,5],speed:6,hp:190,crew:58,guns:16,wage:11,price:3700,days:130,deep:true,turn:.62},
  galleon:{cap:56,draught:[12,3],speed:7.2,hp:230,crew:92,guns:28,wage:16,price:5400,days:120,deep:true,turn:.8},
  fusta:{cap:12,draught:[3,1],speed:8.2,hp:58,crew:46,guns:4,wage:7,price:620,days:12,deep:false,turn:1.6,oars:true}
}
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
  almeida:{name:'Casa de Almeida',home:'lisbon',skill:2,ships:['carrack','marciliana'],cash:3200,range:['lisbon','seville','antwerp','london','genoa']},
  karim:{name:'Karim & Brothers',home:'hormuz',skill:3,ships:['marciliana','marciliana'],cash:2600,range:['hormuz','goa','calicut','aden','masulipatam']},
  lin:{name:'House of Lin',home:'quanzhou',skill:2,ships:['carrack','marciliana'],cash:3000,range:['quanzhou','hirado','malacca','bantam','ternate']}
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
  {id:'segna',at:project(44.9,14.62),r:44,ships:2},
  {id:'strait',at:project(40.75,18.75),r:46,ships:2},
  {id:'barbary',at:project(37.9,4),r:170,ships:2,wide:true},
  {id:'tortuga',at:project(20.5,-73),r:180,ships:2,wide:true},
  {id:'malabar',at:project(13.5,72.6),r:150,ships:2,wide:true},
  {id:'malaya',at:project(3.6,99.6),r:150,ships:2,wide:true},
  {id:'wokou',at:project(28,123.5),r:170,ships:2,wide:true}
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
export const OFFICE={price:800,standing:30},FEAST={price:180,grain:12,wine:8,standing:7,rest:60}
export const WRECK=project(43.74,15.24)
export const SHIP_NAMES=['Santa Fosca','Stella','San Nicolò','Fortuna','Aquila','Speranza','San Biagio','Tramontana','Colomba','Santa Lucia','Leona','Perla','San Marco','Marta','Gabbiano','Sirena']
export const CAPTAIN_NAMES=['Marin','Luka','Zorzi','Caterina','Piero','Nikola','Bianca','Matteo','Jela','Antonio','Stipan','Orsola']
// Everything built at a port: the captain's own works, and in a shared world those of the others.
export const worksAt=p=>p.others?.length?[...p.works,...p.others]:p.works
export const SCHEMA=8
// Renown needed for each rank and the gift that comes with it.
export const RANKS=[{at:0,gift:0},{at:30,gift:100},{at:80,gift:200},{at:170,gift:350},{at:320,gift:700},{at:560,gift:1400},{at:950,gift:2800},{at:1600,gift:6000}]
