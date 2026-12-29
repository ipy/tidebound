// Ships of every coast. Contract: docs/peoples-and-shores.md. Sizes and prices are choices made for play.
// guns are total. price is new. wage is ducats a day including officers. draught is feet when light, and how far a full hold sinks her.
// ground and storm are shares of the usual damage. ice is days won from each end of a frozen season. from is the first year of the type.
export const HULLS={
  brigantine:{cap:22,draught:[5,2],speed:7.6,hp:60,crew:14,guns:4,wage:3,price:440,days:32,deep:false,turn:1.35},
  marciliana:{cap:48,draught:[6.5,3],speed:6.2,hp:105,crew:22,guns:6,wage:5,price:1300,days:55,deep:false,turn:.9},
  carrack:{cap:112,draught:[10,5],speed:6,hp:190,crew:58,guns:16,wage:11,price:3700,days:130,deep:true,turn:.62},
  galleon:{cap:56,draught:[12,3],speed:7.2,hp:230,crew:92,guns:28,wage:16,price:5400,days:120,deep:true,turn:.8},
  fusta:{cap:12,draught:[3,1],speed:8.2,hp:58,crew:46,guns:4,wage:7,price:620,days:12,deep:false,turn:1.6,oars:true},
  // The Mediterranean.
  tartane:{cap:17,draught:[4,1.5],speed:7.1,hp:44,crew:8,guns:2,wage:2,price:290,days:24,deep:false,turn:1.4,rig:'lateen'},
  galley:{cap:14,draught:[4,1],speed:7.6,hp:120,crew:110,guns:10,wage:17,price:2100,days:14,deep:false,turn:1.35,oars:true,rig:'lateen'},
  greatgalley:{cap:62,draught:[7,3],speed:6.6,hp:170,crew:130,guns:14,wage:21,price:3500,days:30,deep:false,turn:.85,oars:true,rig:'lateen'},
  karamursel:{cap:28,draught:[4.5,2],speed:7,hp:64,crew:13,guns:3,wage:3,price:480,days:30,deep:false,turn:1.25,rig:'lateen'},
  // Iberia and the north.
  caravel:{cap:28,draught:[5.5,2],speed:7.9,hp:72,crew:18,guns:6,wage:4,price:760,days:75,deep:false,turn:1.3,rig:'lateen'},
  patache:{cap:14,draught:[5,1.5],speed:8.3,hp:70,crew:24,guns:8,wage:5,price:980,days:60,deep:false,turn:1.45},
  hulk:{cap:92,draught:[9,4],speed:5.2,hp:170,crew:30,guns:8,wage:6,price:2350,days:90,deep:true,turn:.6},
  hoy:{cap:20,draught:[3.5,1.5],speed:6.4,hp:52,crew:6,guns:2,wage:2,price:340,days:28,deep:false,turn:1.15,rig:'sprit',ground:.4},
  koch:{cap:18,draught:[3,1.5],speed:6,hp:86,crew:12,guns:1,wage:2,price:420,days:60,deep:false,turn:1.05,ice:40,ground:.5},
  // The Indian Ocean.
  sambuk:{cap:20,draught:[4,1.5],speed:7.7,hp:54,crew:14,guns:2,wage:2,price:380,days:40,deep:false,turn:1.35,rig:'settee'},
  mtepe:{cap:14,draught:[3,1],speed:6.7,hp:46,crew:10,guns:0,wage:2,price:210,days:30,deep:false,turn:1.2,rig:'mat',ground:.15},
  kotia:{cap:84,draught:[9,4],speed:6.5,hp:165,crew:42,guns:8,wage:8,price:2700,days:110,deep:true,turn:.68,rig:'settee'},
  // The Malay seas.
  jong:{cap:150,draught:[12,6],speed:5.1,hp:300,crew:90,guns:10,wage:15,price:4600,days:120,deep:true,turn:.48,rig:'tanja',storm:.8},
  lancaran:{cap:24,draught:[4,1.5],speed:7.8,hp:84,crew:60,guns:6,wage:9,price:1250,days:18,deep:false,turn:1.3,oars:true,rig:'tanja'},
  korakora:{cap:8,draught:[2,1],speed:8.5,hp:48,crew:50,guns:2,wage:7,price:430,days:10,deep:false,turn:1.6,oars:true,rig:'tanja',ground:.4},
  // The China seas and Japan.
  fuchuan:{cap:104,draught:[10,5],speed:6,hp:240,crew:50,guns:10,wage:10,price:3300,days:130,deep:true,turn:.66,rig:'lug',storm:.7},
  shachuan:{cap:52,draught:[3.5,1.5],speed:5.7,hp:100,crew:20,guns:2,wage:4,price:1080,days:60,deep:false,turn:.85,rig:'lug',ground:.25},
  sekibune:{cap:10,draught:[3.5,1],speed:8,hp:74,crew:60,guns:4,wage:8,price:900,days:10,deep:false,turn:1.5,oars:true},
  atakebune:{cap:30,draught:[6,2],speed:4.9,hp:250,crew:120,guns:12,wage:18,price:2900,days:12,deep:false,turn:.7,oars:true,from:1560},
  panokseon:{cap:24,draught:[4,1.5],speed:5.6,hp:235,crew:125,guns:20,wage:18,price:3200,days:14,deep:false,turn:1.1,oars:true,rig:'lug',from:1555},
  // The South Sea of Peru.
  balsa:{cap:12,draught:[1.5,.4],speed:4.8,hp:60,crew:8,guns:0,wage:1,price:120,days:26,deep:false,turn:.8,rig:'lug',ground:0,storm:.35}
}
// What each people's merchants sail, from small to large, and what its ruler sends to war, best first.
const WEST={trade:['brigantine','marciliana','carrack'],war:['galleon','marciliana']},DHOWS={trade:['sambuk','sambuk','kotia'],war:['kotia','sambuk']},PRAUS={trade:['lancaran','lancaran','jong'],war:['lancaran','korakora']},JUNKS={trade:['shachuan','shachuan','fuchuan'],war:['fuchuan','shachuan']}
export const FLEETS={latin:WEST,main:WEST,north:{trade:['hoy','marciliana','hulk'],war:['galleon','hulk']},muscovy:{trade:['koch','koch','koch'],war:['koch','koch']},ottoman:{trade:['karamursel','marciliana','carrack'],war:['galley','fusta']},maghreb:{trade:['tartane','karamursel','karamursel'],war:['galley','fusta']},
  guinea:{trade:['caravel','caravel','carrack'],war:['caravel','brigantine']},swahili:{trade:['mtepe','sambuk','kotia'],war:['sambuk','sambuk']},arabia:DHOWS,hind:DHOWS,malabar:DHOWS,siam:PRAUS,malay:PRAUS,ming:JUNKS,ryukyu:JUNKS,japan:{trade:['sekibune','shachuan','fuchuan'],war:['atakebune','sekibune']},joseon:{trade:['shachuan','shachuan','fuchuan'],war:['panokseon','shachuan']}}
export const HULL_IDS=Object.keys(HULLS)
// Share of her best speed by degrees off the wind, for each way of setting canvas. square also covers the common rig of square sails with a lateen mizzen.
export const RIGS={
  square:[[0,.24],[40,.3],[60,.62],[80,.88],[110,1],[150,.96],[180,.82]],
  lateen:[[0,.26],[40,.46],[60,.78],[80,.95],[110,1],[150,.86],[180,.7]],
  settee:[[0,.25],[40,.42],[60,.75],[80,.95],[110,1],[150,.9],[180,.74]],
  sprit:[[0,.26],[40,.44],[60,.74],[80,.92],[110,1],[150,.88],[180,.72]],
  lug:[[0,.25],[40,.38],[60,.7],[80,.92],[110,1],[150,.94],[180,.8]],
  tanja:[[0,.24],[40,.36],[60,.68],[80,.92],[110,1],[150,.93],[180,.78]],
  mat:[[0,.22],[40,.28],[60,.58],[80,.86],[110,1],[150,.95],[180,.84]]
}
