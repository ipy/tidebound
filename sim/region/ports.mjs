// Every port of 1550 in the game. Contract: docs/peoples-and-shores.md. Every number is a game assumption.
import {project} from './coast.mjs'
import {withFounded,founding} from './founded.mjs'

// uses: loads a day at the opening population. makes: [output, rate, inputs per load]
export const TRAFFIC=1.8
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

// ---- customs of the country ----
// uses: loads a day in a town of ten thousand. feast: what a captain gives. fair: month (0 is January) or a moon,
// given as the day of the game on which it first falls, since that calendar moves: Ramadan, or the weeks before the pilgrimage. strangers: harbor dues below a standing of 10.
const MOON=354.37
export const CULTURES={
  latin:{uses:{grain:2.4,salt:.9,fish:.8,wine:1,oil:.7,timber:1,iron:.5,cloth:.7,glass:.2,hides:.3,pepper:.25,sugar:.25,silver:.1,pitch:.3},feast:{grain:12,wine:8},fair:{month:7,goods:['cloth','wax']},strangers:1},
  north:{uses:{grain:2,salt:1.6,wine:1.1,oil:.4,timber:.9,iron:.6,cloth:.7,pepper:.3,sugar:.3,silver:.12,wax:.2,furs:.1,fish:.6},feast:{fish:12,wine:8},fair:{month:8,goods:['wine','furs']},strangers:1.5},
  muscovy:{uses:{},feast:{fish:12,wax:4},fair:{month:6,goods:['cloth','silver']},strangers:1.5},
  ottoman:{uses:{grain:2.2,salt:.7,oil:.8,timber:1.2,iron:.8,cloth:.9,glass:.3,silver:.2,sugar:.4,cotton:.5,pepper:.3,silk:.15},feast:{grain:12,sugar:5},fair:{moon:196,goods:['sugar','silk']},strangers:1.5},
  maghreb:{uses:{grain:1.8,timber:1.4,iron:.9,cloth:1,glass:.3,silver:.15,sugar:.3,pepper:.25,salt:.4,powder:.3,cotton:.3},feast:{grain:12,oil:4},fair:{moon:196,goods:['sugar','cotton']},strangers:1.5},
  guinea:{uses:{salt:.7,iron:1,cloth:1,glass:.5,cotton:.6,wine:.3,silver:.05,fish:.3},feast:{salt:10,cloth:2},fair:{month:7,goods:['salt','cloth']},strangers:1.5},
  swahili:{uses:{grain:1,cotton:1.2,glass:.4,iron:.6,cloth:.3,porcelain:.2,silk:.15,salt:.3},feast:{grain:12,cotton:3},fair:{month:6,goods:['cotton','porcelain']},strangers:1},
  arabia:{uses:{grain:1.6,timber:1,cotton:1,iron:.6,pepper:.4,sugar:.4,silk:.15,porcelain:.15,cloves:.15,fish:.4},feast:{grain:12,sugar:5},fair:{moon:270,goods:['cotton','pepper']},strangers:1.5},
  hind:{uses:{grain:1.8,iron:.6,silver:.4,silk:.25,ivory:.2,cloves:.15,pepper:.3,porcelain:.15,salt:.6,timber:.8,glass:.2},feast:{grain:12,sugar:6},fair:{month:9,goods:['silver','ivory']},strangers:1},
  malabar:{uses:{grain:1.8,silver:.4,iron:.5,ivory:.2,silk:.2,wax:.2,cloves:.12,glass:.2,salt:.4},feast:{grain:14,oil:3},fair:{month:8,goods:['silver','silk']},strangers:1},
  siam:{uses:{iron:.5,cotton:1,silver:.25,porcelain:.25,silk:.2,salt:.5,cloth:.2,pepper:.3,wax:.2},feast:{grain:10,wax:4},fair:{month:10,goods:['cotton','wax']},strangers:1.5},
  malay:{uses:{grain:1.6,cotton:1,iron:.6,porcelain:.3,silk:.2,silver:.2,salt:.5,glass:.15},feast:{grain:12,fish:6},fair:{month:11,goods:['porcelain','silk']},strangers:1},
  ming:{uses:{grain:2.2,salt:.8,silver:.5,pepper:.5,cloves:.12,ivory:.15,cotton:.7,timber:.7,wax:.15,hides:.3,glass:.1},feast:{sugar:6,pepper:2},fair:{month:1,goods:['pepper','sugar']},strangers:3},
  ryukyu:{uses:{grain:1.4,iron:.5,silk:.4,porcelain:.4,pepper:.3,cotton:.6,timber:.6},feast:{grain:10,fish:6},fair:{month:5,goods:['silk','porcelain']},strangers:1},
  japan:{uses:{silk:.7,cotton:.8,porcelain:.3,hides:.6,sugar:.4,pepper:.15,grain:1.2,ivory:.08,powder:.2,salt:.3},feast:{grain:10,silk:1},fair:{month:9,goods:['silk','hides']},strangers:1.5},
  joseon:{uses:{pepper:.2,cotton:.4,silk:.4,iron:.4,sugar:.2,silver:.1,grain:1.4,hides:.3},feast:{grain:10,pepper:1},fair:{month:5,goods:['pepper','sugar']},strangers:2},
  main:{uses:{cloth:.9,wine:1,oil:.6,iron:.7,grain:.7,glass:.25,silk:.15,wax:.2,powder:.15},feast:{grain:12,wine:8},fair:{month:8,goods:['cloth','wine']},strangers:2.5}
}
// Day of the game's calendar, which opens on 1 March 1550. True for the thirty days a fair lasts.
export function fairNow(culture,day) {
  const {month,moon}=CULTURES[culture].fair
  if(moon===undefined) return Math.min(11,Math.floor(((day+59)%365)/30.42))===month
  return day>=moon&&(day-moon)%MOON<30
}
export const nextFair=(culture,day)=>{ let d=day; while(!fairNow(culture,d)) d++; return d+7 }
const LIVES={latin:'venice fiume zara spalato ragusa bari ancona comisa genoa seville lisbon capeverde',north:'antwerp london danzig',muscovy:'kholmogory',ottoman:'valona constantinople alexandria cairo',guinea:'elmina luanda',
  swahili:'mozambique',arabia:'aden hormuz',hind:'masulipatam',malabar:'goa calicut',malay:'malacca bantam ternate manila',ming:'quanzhou nanjing',japan:'hirado',main:'santodomingo havana cartagena veracruz salvador acapulco callao'}
for(const [culture,ids] of Object.entries(LIVES)) for(const id of ids.split(' ')) PORTS[id].culture=culture
// Seas a captain can tell apart by their people, not only by their water.
for(const [sea,ids] of Object.entries({tyrrhene:'genoa',north:'antwerp london danzig kholmogory',zanj:'mozambique',arabia:'aden hormuz',nippon:'hirado',brazil:'salvador'})) for(const id of ids.split(' ')) PORTS[id].sea=sea

// What a sea finds cheap or dear. Goods a town makes for export count six tenths of that, unless its row says otherwise.
export const WORTH={adriatic:{},levant:{timber:1.3,pepper:1,silk:.95},tyrrhene:{pepper:1.15,cloves:1.2,silk:1.1},euxine:{pepper:1.2,cotton:1.2,silver:1.1,cloth:1.15,oil:1.3,wine:1.2,sugar:1.2},atlantic:iberia,north,
  africa:{cloth:1.6,iron:1.7,glass:1.7,cotton:1.4,wine:1.4,salt:1.3},zanj:{cotton:1.4,glass:1.7,iron:1.5,porcelain:1.1,silk:1.2,silver:1.4},arabia:{...india,pepper:.85,cotton:.95,timber:1.6,silver:1.2,porcelain:1.2,silk:1.1,grain:1.3},india,isles,cathay,
  nippon:{...cathay,silver:.95,silk:1.05,porcelain:.85,sugar:1.4,hides:1.6,cotton:1.2},indies:west,brazil:west,pacific:peru}
const own=text=>text?Object.fromEntries(text.split(' ').map(part=>{ const [good,n]=part.split(':'); return [good,Number(n)] })):{}
const EXOTIC=new Set(['sugar','cotton','pepper','cloves','ivory','porcelain','silk','furs'])
// [position, ruler, people, culture, sea, makes a day, works, ships, own worth, own needs]
const rows={
  trieste:[45.65,13.72,'austria',5000,'latin','adriatic','wine:2.2 oil:1.2 salt:2','saltpans press','tartane'],
  cattaro:[42.42,18.6,'venice',4200,'latin','adriatic','wax:.9 hides:1.4 silver:.35 wine:1','weaving','tartane brigantine'],
  durazzo:[41.31,19.4,'ottoman',3200,'ottoman','adriatic','salt:3.4 grain:2.4 timber:2 wool:1','saltpans','karamursel'],
  brindisi:[40.66,18.02,'naples',6500,'latin','adriatic','oil:3.6 wine:2.4 grain:3','press','tartane'],
  corfu:[39.62,19.98,'venice',9000,'latin','levant','oil:4 salt:2.6 wine:1','press saltpans','galley tartane'],
  candia:[35.4,25.15,'venice',15000,'latin','levant','wine:4.6 oil:2.6 wax:.6','press ropeyard','galley greatgalley'],
  famagusta:[35.15,34,'venice',8000,'latin','levant','cotton:2.2 sugar:1.8 salt:3 wine:1','saltpans weaving','tartane'],
  chios:[38.4,26.25,'genoa',12000,'latin','levant','wax:1.6 wine:1.6 silk:.4','press','tartane karamursel'],
  salonica:[40.5,22.9,'ottoman',30000,'ottoman','levant','cloth:2.8 wool:2.4 grain:4 hides:1.6','weaving curing','karamursel'],
  tripoli:[34.5,35.75,'ottoman',12000,'ottoman','levant','silk:1.1 cotton:1.2 oil:1.6 glass:.6','weaving glassworks','karamursel'],
  naples:[40.75,14.2,'naples',210000,'latin','tyrrhene','wine:5 oil:4 silk:.8 cloth:1.6','weaving press','tartane galley'],
  palermo:[38.2,13.4,'spain',60000,'latin','tyrrhene','grain:12 sugar:2.2 salt:3 fish:2.4','curing saltpans','tartane galley'],
  livorno:[43.5,10.2,'florence',1800,'latin','tyrrhene','oil:1.8 cloth:1.2 wine:1.2 hides:.6','weaving press','tartane galley'],
  marseille:[43.2,5.3,'france',30000,'latin','tyrrhene','oil:2.4 wine:2.8 salt:2.6 cloth:1','press saltpans','tartane galley'],
  barcelona:[41.35,2.25,'spain',32000,'latin','tyrrhene','cloth:2.4 iron:1.8 wine:2.4 glass:.6','weaving glassworks','galley tartane carrack'],
  algiers:[36.85,3.1,'ottoman',40000,'maghreb','tyrrhene','wax:1.8 hides:2.6 grain:3 wool:2','curing ropeyard','fusta galley'],
  tunis:[36.9,10.4,'hafsid',40000,'maghreb','tyrrhene','oil:3.6 wool:2.2 grain:4 cloth:1','weaving press','tartane fusta'],
  malta:[35.95,14.55,'hospital',9000,'latin','tyrrhene','cotton:1.8 wax:.4 salt:1.2','saltpans ropeyard','galley fusta','','powder:.9 grain:2.8'],
  caffa:[45,35.45,'ottoman',16000,'ottoman','euxine','fish:3.4 hides:2.4 wax:1.4 grain:4 furs:.4 salt:2','curing saltpans','karamursel'],
  trebizond:[41.05,39.7,'ottoman',8000,'ottoman','euxine','timber:3 iron:1.4 silk:.7 wax:.8 silver:.3','ropeyard','karamursel'],
  akkerman:[46.1,30.55,'ottoman',4500,'ottoman','euxine','grain:6 hides:2.4 wax:1.2 fish:1.4 furs:.25','curing','karamursel'],
  porto:[41.15,-8.75,'portugal',15000,'latin','atlantic','wine:4.4 oil:1.4 salt:1.4 timber:1.4','press ropeyard','caravel carrack patache'],
  bilbao:[43.4,-3.05,'spain',6000,'latin','atlantic','iron:4.2 timber:2 fish:1.6 wool:3','ropeyard curing','carrack patache galleon','','grain:1.6'],
  bordeaux:[45.6,-1.2,'france',33000,'latin','atlantic','wine:8 grain:2.4 pitch:1 hides:.8','press','tartane carrack','wine:.7'],
  saintmalo:[48.75,-2.05,'france',9000,'latin','atlantic','fish:4 cloth:1.8 salt:1.2','curing weaving ropeyard','patache caravel'],
  funchal:[32.6,-16.85,'portugal',5000,'latin','atlantic','sugar:2.4 wine:2.4 wax:.3','press','caravel','sugar:.65'],
  laspalmas:[28.15,-15.35,'spain',3500,'latin','atlantic','sugar:2 wine:1.6 fish:1','press curing','patache caravel','sugar:.65'],
  angra:[38.6,-27.2,'portugal',3500,'latin','atlantic','grain:3.4 timber:1 hides:.6','ropeyard','caravel'],
  safi:[32.3,-9.35,'morocco',6000,'maghreb','atlantic','sugar:2.4 wax:1 hides:1.6 grain:2.6','curing weaving','fusta','sugar:.6'],
  bristol:[51.4,-3.1,'england',10000,'north','north','cloth:1.8<wool hides:1.4 iron:1.4 fish:1.4','weaving curing','caravel hoy'],
  dublin:[53.35,-6.05,'england',8000,'north','north','hides:2.8 fish:2 wool:2 furs:.15','curing','hoy'],
  leith:[56.05,-3.05,'scotland',14000,'north','north','wool:2.6 hides:2 salt:1.6 fish:2','curing saltpans','hoy hulk'],
  amsterdam:[52.45,4.45,'austria',22000,'north','north','fish:5 cloth:1.4 pitch:.6','curing ropeyard weaving','hoy hulk','','grain:3.6 timber:2.4'],
  hamburg:[54,8.65,'hanse',20000,'north','north','grain:3 cloth:1.4 iron:1.4 timber:1.6','ropeyard weaving','hulk hoy'],
  lubeck:[54,10.95,'hanse',25000,'north','north','salt:6 iron:1.6 cloth:1','ropeyard saltpans','hulk'],
  copenhagen:[55.75,12.7,'denmark',9000,'north','north','fish:4 grain:3 hides:1.4','curing ropeyard','hoy hulk'],
  bergen:[60.4,5.1,'denmark',7000,'north','north','fish:6 oil:1 timber:2 furs:.2 hides:.6','curing','hoy hulk','','grain:2.6'],
  stockholm:[59.3,18.6,'sweden',8000,'north','north','iron:5 timber:2.6 pitch:1.4 furs:.2 silver:.15','ropeyard','hulk hoy'],
  riga:[57.1,23.9,'livonia',12000,'north','north','timber:4 wax:1.6 furs:.35 grain:3 pitch:1.6','ropeyard','hulk hoy'],
  arguin:[20.5,-16.6,'portugal',600,'guinea','africa','fish:1.6 hides:.6 wax:.2 salt:1','curing','caravel','','grain:.4 timber:.3'],
  benin:[5.9,5.05,'benin',30000,'guinea','africa','ivory:1.6 pepper:.9 cotton:1.6 hides:.8','weaving','','ivory:.38 cotton:.9'],
  saotome:[.4,6.75,'portugal',4000,'guinea','africa','sugar:4.4 pepper:.3 timber:.8','press','caravel','sugar:.4'],
  sofala:[-20.2,34.95,'portugal',1500,'swahili','zanj','ivory:1.3 silver:.3 wax:.6 timber:.6','','mtepe','ivory:.32'],
  kilwa:[-9,39.65,'kilwa',4000,'swahili','zanj','ivory:.8 timber:1.6 fish:1 wax:.5','curing ropeyard','mtepe sambuk','ivory:.4'],
  mombasa:[-4.05,39.85,'mombasa',10000,'swahili','zanj','ivory:1 grain:1.6 wax:.9 timber:1.2','ropeyard weaving','mtepe sambuk','ivory:.42'],
  malindi:[-3.2,40.3,'malindi',5000,'swahili','zanj','grain:2.4 wax:.9 ivory:.5 hides:.6','curing','mtepe','ivory:.42'],
  mogadishu:[1.95,45.5,'ajuran',10000,'swahili','zanj','cotton:1.8 hides:2 grain:1.6 ivory:.4','weaving curing','sambuk mtepe','ivory:.45 cotton:.9'],
  mazalagem:[-15.6,46.2,'boina',4000,'swahili','zanj','grain:3.4 hides:1.6 wax:.8 timber:1','curing','mtepe'],
  jeddah:[21.45,39.05,'ottoman',6000,'arabia','arabia','salt:.8 wax:.3 silver:.4','','sambuk','silver:.9','cotton:1.6 pepper:1 grain:2.4 cloves:.3 porcelain:.4 silk:.4'],
  massawa:[15.6,39.6,'medri',2200,'arabia','arabia','hides:1.8 wax:1.4 ivory:.7 salt:1.2','curing saltpans','sambuk','ivory:.45'],
  mocha:[13.3,43.1,'ottoman',5000,'arabia','arabia','wax:.6 hides:.9 grain:1.4 fish:.8','curing','sambuk'],
  muscat:[23.7,58.6,'portugal',4500,'arabia','arabia','fish:2.4 salt:1.4 wine:.3 hides:.4','curing saltpans','sambuk kotia'],
  basra:[29.8,48.75,'ottoman',25000,'arabia','arabia','grain:5 wool:1.8 hides:1.2 silk:.4 cotton:.8','weaving','sambuk'],
  diu:[20.65,71,'portugal',15000,'hind','india','cotton:3.4 salt:1.8 fish:1.2','weaving saltpans ropeyard','kotia sambuk','cotton:.45'],
  surat:[21.05,72.55,'gujarat',28000,'hind','india','cotton:5.4 silk:1 hides:1.4 powder:1','weaving ropeyard','kotia sambuk','cotton:.38 silk:.8'],
  cochin:[9.95,76.15,'cochin',20000,'malabar','india','pepper:4.4 timber:2.4 sugar:.6','ropeyard','kotia carrack','pepper:.32'],
  colombo:[6.95,79.7,'kotte',8000,'malabar','india','cloves:.5 ivory:.9 pepper:.8 timber:1','ropeyard','sambuk','cloves:.6 ivory:.6'],
  nagapattinam:[10.8,79.95,'nayak',12000,'malabar','india','cotton:3.6 grain:3 salt:1 fish:.8','weaving curing','sambuk kotia','cotton:.42'],
  chittagong:[22,91.6,'bengal',22000,'hind','india','cotton:3.4 sugar:3.4 grain:7 silk:.6','weaving ropeyard','kotia','cotton:.4 sugar:.5'],
  pegu:[16.3,96.35,'toungoo',60000,'siam','india','timber:5 grain:5 wax:1.8 silver:.6','ropeyard','lancaran kotia','wax:.9'],
  aceh:[5.65,95.25,'aceh',30000,'malay','isles','pepper:4 silk:.5 wax:.8 powder:.5','ropeyard','lancaran galley','pepper:.36'],
  patani:[7,101.4,'patani',15000,'malay','isles','pepper:1.6 iron:1.2 wax:.8 salt:1 grain:1.4','saltpans','lancaran jong'],
  ayutthaya:[13.35,100.6,'siam',120000,'siam','isles','grain:11 hides:3.4 timber:3.4 wax:1.4 ivory:.8 sugar:1.6','curing ropeyard','fuchuan lancaran','hides:.6 ivory:.6'],
  brunei:[5.05,115.05,'brunei',25000,'malay','isles','wax:2 pepper:1.2 timber:2.4 fish:1.6','curing','lancaran korakora','wax:.6'],
  makassar:[-5.15,119.25,'gowa',8000,'malay','isles','grain:4.6 iron:1 cotton:.8 wax:.5','weaving','korakora jong','iron:1.1'],
  banda:[-4.5,129.85,'banda',4000,'malay','isles','cloves:1.7 fish:.8','curing','korakora','cloves:.24','grain:1.6 cotton:1.2'],
  japara:[-6.5,110.6,'demak',15000,'malay','isles','timber:4.6 grain:6 sugar:1.2 cotton:.8','ropeyard weaving','jong lancaran','timber:.7'],
  guangzhou:[22.2,113.7,'ming',220000,'ming','cathay','porcelain:4 silk:3 sugar:3.4 iron:2.4 cloth:1.4<cotton','weaving ropeyard','fuchuan'],
  ningbo:[29.95,122,'ming',100000,'ming','cathay','silk:3 cotton:3 fish:3.4 salt:2.6 porcelain:1','weaving curing saltpans','shachuan fuchuan'],
  hoian:[15.9,108.45,'daiviet',6000,'ming','cathay','silk:1.2 sugar:1.6 pepper:.7 wax:.5 porcelain:.6','weaving','fuchuan lancaran','pepper:.9','silver:.35'],
  cebu:[10.25,123.95,'cebu',2800,'malay','cathay','wax:1 cotton:.8 grain:1 timber:1','weaving','korakora'],
  sakai:[34.55,135.3,'sakai',42000,'japan','nippon','iron:3 powder:2 silver:.9 cloth:.6 fish:1.6','ropeyard curing','sekibune atakebune'],
  hakata:[33.7,130.2,'otomo',20000,'japan','nippon','silver:1.6 iron:1.4 grain:3 fish:1.6','curing','sekibune fuchuan'],
  kagoshima:[31.4,130.6,'shimazu',8000,'japan','nippon','powder:1.2 timber:1.8 iron:.9 hides:.7 sugar:.3','ropeyard','sekibune'],
  naha:[26.2,127.55,'ryukyu',12000,'ryukyu','nippon','sugar:1.4 fish:1.4 powder:.7 cloth:.5','curing weaving','fuchuan'],
  busan:[35,129.15,'joseon',6000,'joseon','nippon','grain:3 cotton:2.4 fish:2 furs:.3 hides:.6','weaving curing','panokseon','cotton:.8 furs:.8'],
  nombrededios:[9.65,-79.45,'spain',1100,'main','indies','silver:1.5 hides:.4 timber:.8','','brigantine','silver:.4','cloth:1.1 wine:1.1 iron:.9'],
  sanjuan:[18.55,-66.1,'spain',1300,'main','indies','sugar:1.8 hides:1.8 timber:.8','curing press','patache'],
  campeche:[19.9,-90.75,'spain',2800,'main','indies','timber:2.4 salt:2.4 wax:1.4 cotton:1.2 fish:.8','saltpans weaving curing','brigantine','wax:.6'],
  olinda:[-8.05,-34.6,'portugal',2600,'main','brazil','sugar:5 timber:2.2 cotton:1','press','caravel'],
  saovicente:[-24.05,-46.2,'portugal',1000,'main','brazil','sugar:2 grain:1 hides:1 timber:1','press curing','caravel'],
  panama:[8.75,-79.4+360,'spain',4200,'main','pacific','silver:1.4 timber:1.4 hides:.6','ropeyard','brigantine','silver:.4','cloth:1.1 wine:1.1'],
  guayaquil:[-2.8,-80.1+360,'spain',1000,'main','pacific','timber:3.4 pitch:.6 cotton:.8 wax:.3','ropeyard','balsa brigantine galleon'],
  realejo:[12.5,-87.4+360,'spain',1300,'main','pacific','pitch:2 timber:2.6 hides:1 cotton:.6','ropeyard curing','carrack galleon'],
  valparaiso:[-33.05,-71.8+360,'spain',300,'main','pacific','wine:.9 hides:1 grain:.9 silver:.1','press curing','']
}
for(const [id,[lat,lon,flag,pop,culture,sea,make,yards,sells,dear='',extra='']] of Object.entries(rows)) {
  const scale=(pop/10000)**.6,makes=make.split(' ').map(part=>{ const [good,n]=part.split(':'),[rate,from]=n.split('<'); return [good,Number(rate),good==='fish'?{salt:.3}:from?{[from]:.8}:{}] }),made=makes.map(m=>m[0]),worth={...WORTH[sea]}
  const uses=Object.fromEntries(Object.entries({...CULTURES[culture].uses,...sea==='pacific'?{porcelain:.2}:{}}).filter(([g])=>!made.includes(g)).map(([g,n])=>[g,Math.max(.05,Math.round(n*scale*100)/100)]))
  for(const [good,,inputs] of makes) { if(EXOTIC.has(good)||good==='silver') worth[good]=Math.round((worth[good]??1)*60)/100; for(const input of Object.keys(inputs)) if(!made.includes(input)) uses[input]=Math.max(uses[input]??0,.4*scale) }
  PORTS[id]={...port(lat,lon,flag,pop,pop>90000?3:pop>9000?2:1,{...uses,...own(extra)},makes,yards?yards.split(' '):[],sells?sells.split(' '):[],sea,{...worth,...own(dear)}),culture}
}
// Yards of the older ports sell what their own coast built.
for(const [id,list] of Object.entries({venice:'greatgalley galley',ragusa:'tartane',spalato:'tartane',constantinople:'karamursel galley',alexandria:'karamursel',cairo:'karamursel',genoa:'galley tartane',seville:'caravel patache',lisbon:'caravel',
  antwerp:'hoy hulk',london:'hoy',danzig:'hulk hoy',kholmogory:'koch',capeverde:'caravel',mozambique:'mtepe',goa:'kotia sambuk',calicut:'sambuk kotia',masulipatam:'kotia',aden:'sambuk',hormuz:'sambuk',malacca:'lancaran jong',bantam:'jong lancaran',ternate:'korakora',
  manila:'korakora fuchuan',quanzhou:'fuchuan',nanjing:'shachuan fuchuan',hirado:'sekibune fuchuan',havana:'patache',callao:'balsa patache',acapulco:'patache'})) PORTS[id].sells=[...new Set([...PORTS[id].sells,...list.split(' ')])]
// Yards east of the Cape and south of the Sahara never built Adriatic traders.
for(const id of ['hormuz','calicut','masulipatam','bantam','quanzhou','nanjing','hirado','manila','mozambique']) PORTS[id].sells=PORTS[id].sells.filter(h=>!['brigantine','marciliana','carrack','galleon'].includes(h))
export const PORT_IDS=Object.keys(PORTS)
// Tools. Towns known for their smiths sell them, every other town buys them, and coasts without iron pay most.
for(const [id,n] of Object.entries({venice:.7,genoa:.6,antwerp:1.2,london:.4,hamburg:1,lubeck:.5,barcelona:.8,bilbao:1,stockholm:.5,constantinople:.8,surat:.5,sakai:.8,guangzhou:1.4,makassar:.4})) { PORTS[id].makes.push(['tools',n*TRAFFIC,{iron:.6}]); if(!PORTS[id].makes.some(m=>m[0]==='iron')) PORTS[id].uses.iron=Math.max(PORTS[id].uses.iron??0,n*TRAFFIC) }
export const toolsWorth=worth=>Math.max(1,Math.round((worth.iron??1)*90)/100)
for(const id of PORT_IDS) {
  const p=PORTS[id]
  if(!p.makes.some(m=>m[0]==='tools')) p.uses.tools=Math.max(.05,Math.round(.32*(p.pop/10000)**.6*(['main','guinea'].includes(p.culture)?1.6:1)*100)/100)*TRAFFIC
  p.worth={...p.worth,tools:toolsWorth(p.worth)}
}
// Workshops follow what a country made. Smiths also settle in any large town, and weavers where there is fibre to weave.
const TRADES={salt:'saltpans',fish:'curing',timber:'sawmill',pitch:'tarworks',iron:'foundry',tools:'smithy',powder:'powdermill',wine:'press',oil:'oilmill',sugar:'sugarmill',cloth:'weaving',glass:'glassworks',porcelain:'kiln',silk:'silkhouse'}
export const COTTON=new Set(['guinea','swahili','arabia','hind','malabar','siam','malay','ming','ryukyu','japan','joseon','main'])
export function yardsFor({makes,uses,culture,pop,yards}) {
  const made=makes.map(m=>m[0]),fibre=g=>made.includes(g)||g in uses
  const list=new Set([...yards,...made.map(g=>TRADES[g]).filter(Boolean),...made.includes('iron')||pop>=20000?['smithy']:[]])
  if(!made.includes('wine')) list.delete('press')
  // Train oil is boiled on the ships.
  if(culture==='north') list.delete('oilmill')
  if(!fibre('wool')&&!(COTTON.has(culture)&&fibre('cotton'))) list.delete('weaving')
  return Object.values(TRADES).filter(t=>list.has(t)).concat(list.has('ropeyard')?['ropeyard']:[])
}
for(const [id,type] of Object.entries({elmina:'smithy',luanda:'saltpans',cartagena:'saltpans',veracruz:'sugarmill'})) PORTS[id].yards=[...PORTS[id].yards,type]
for(const id of PORT_IDS) PORTS[id].yards=yardsFor(PORTS[id])
// An old village grows by other numbers than a town. Founded towns bring their own.
PORTS.comisa.young={camp:140,roof:90,draw:320,cap:9,pace:.07}
withFounded(PORTS,id=>founding.define(id))
