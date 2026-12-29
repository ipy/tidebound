// Who held each shore around 1550, what it gave, and what living there was like. Contract: docs/peoples-and-shores.md
// Boundaries are boxes for play, far coarser than any real border. The first row that holds a position counts.
// south north west east · holder · culture · water soil timber health, 0 to 3 · goods · what its people want most
// A holder is a crown, ~ for a people of their own, ~crown where a crown claims them, or - where nobody lived.
const ROWS=`
istria 44.7 45.55 13 14.25 venice latin 2 2 3 2 wine,timber,oil,salt
veneto 44.75 45.95 12 13.2 venice latin 3 2 1 1 salt,grain,fish
friuli 45.4 45.95 13 14.2 austria latin 2 2 2 2 wine,timber,grain
croatia 44.35 45.6 14.2 15.35 austria latin 2 1 3 3 timber,hides,fish
ragusan 42.3 43 17.1 18.6 ragusa latin 2 1 1 3 salt,oil,wine,wax
dalmatia 42.3 44.7 14 17.4 venice latin 1 1 2 3 wine,fish,salt,wool
albania 39.4 42.4 18.55 20.6 ottoman ottoman 2 2 3 1 pitch,wax,hides,salt
puglia 39.7 42.2 15.2 18.6 naples latin 1 3 1 2 grain,oil,wine,wool
abruzzo 42 43 13.6 15.5 naples latin 2 2 2 2 wine,wool,oil,fish
marche 42.9 44.8 12 14 papal latin 2 3 1 2 grain,wine,silk,salt
crete 34.7 35.9 23.3 26.5 venice latin 1 2 1 3 wine,oil,wax,cotton
cyprus 34.4 35.8 32 34.8 venice latin 1 2 1 1 cotton,sugar,salt,wine
morea 36 41.3 19.5 24.4 ottoman ottoman 1 2 1 2 oil,silk,hides,wine
islands 35.8 41.1 24.4 27.1 ottoman ottoman 0 1 0 3 wine,oil,wax,fish
anatolia 35.8 40.8 27 36.4 ottoman ottoman 2 2 2 2 cotton,hides,grain,wool
levant 31 36.8 33.8 37 ottoman ottoman 1 2 1 2 cotton,silk,oil,sugar
egypt 30.6 32 25 34.4 ottoman ottoman 2 3 0 1 grain,sugar,fish,salt
tripolitania 30 33.3 10.8 25 ~ottoman maghreb 0 1 0 2 hides,wool,salt,oil cloth,timber
tunisia 33 37.6 8 11.6 hafsid maghreb 1 2 1 2 grain,oil,wool,salt
barbary 34.9 37.6 -2 8.6 ottoman maghreb 1 2 2 2 grain,wax,hides,wool
sicily 36.5 38.4 12 15.8 spain latin 1 3 1 2 grain,sugar,silk,wine
sardinia 38.8 41.3 8 10 spain latin 1 2 2 1 grain,salt,hides,fish
corsica 41.3 43.1 8.4 9.8 genoa latin 2 1 3 2 timber,wine,wax,fish
balearics 38.5 40.2 1 4.6 spain latin 1 2 1 3 oil,salt,wool,wine
regno 37.8 41.3 13 17.2 naples latin 2 2 2 1 wine,oil,silk,timber
latium 41.2 42.4 11.4 13.4 papal latin 2 2 1 0 grain,salt,wine
tuscany 42.3 44.1 9.6 11.6 florence latin 2 2 1 1 iron,oil,wine,wool
liguria 43.6 44.6 7.5 10 genoa latin 1 1 2 3 oil,wine,timber,silk
provence 42.3 43.9 3 7.6 france latin 1 2 1 2 oil,wine,salt,wool
iberia 36 43.4 -7.4 3.4 spain latin 1 2 1 2 wine,oil,wool,iron
galicia 41.8 44 -9.6 -1.5 spain latin 3 2 3 3 fish,iron,timber,wine
lusitania 36.8 42 -10.2 -7.3 portugal latin 2 2 1 3 wine,salt,oil,fish
morocco 28 36 -13.4 -1.9 morocco maghreb 1 2 1 2 sugar,wax,hides,grain
crimea 44.2 46.4 32.4 36.8 ottoman ottoman 1 3 1 2 grain,salt,hides,wax
rumelia 40.8 47 27.3 32.5 ottoman ottoman 2 3 2 2 grain,hides,wax,timber
pontus 40.6 42.2 32 41.9 ottoman ottoman 3 2 3 2 timber,hides,wax,silk
circassia 41.5 47.6 36 42.5 ~ ottoman 2 2 3 2 wax,hides,timber,furs salt,cloth,iron
canaries 27.4 29.6 -18.4 -13.2 spain latin 0 2 1 3 sugar,wine,fish
madeira 32.2 33.4 -17.6 -16 portugal latin 1 2 2 3 sugar,wine,wax
azores 36.4 40 -32 -24 portugal latin 2 3 1 3 grain,hides,wine
caboverde 14.4 17.6 -25.7 -22.4 portugal guinea 0 1 0 1 salt,cotton,hides
iceland 62 67 -25 -6 denmark north 3 0 0 3 fish,wool
aquitaine 43.2 49.5 -5.6 -1 france north 3 3 1 3 wine,salt,grain,cloth
scotland 54.7 61.2 -8.4 -0.6 scotland north 3 1 1 3 wool,hides,fish,salt
ireland 51.2 55.5 -11 -5.4 ~england north 3 3 2 3 hides,wool,timber,fish iron,wine,salt
england 49.8 55.9 -6.6 1.9 england north 3 2 2 3 wool,cloth,hides,grain
picardy 48.9 51 -1.2 2.7 france north 2 3 1 2 grain,fish,cloth
holland 51 53.8 2.4 7.3 austria north 3 2 0 2 fish,cloth,salt
jutland 53.4 58 7.3 12.9 denmark north 2 2 1 3 grain,hides,fish
prussia 53.4 55.6 12.9 21.2 poland north 2 3 3 2 grain,timber,wax,pitch
livonia 55.5 59.6 20.4 28.5 livonia north 2 2 3 2 wax,furs,timber,grain
sweden 55.2 66.2 12.4 30.5 sweden north 2 1 3 3 iron,timber,furs,pitch
norway 57.7 71.6 4 31.5 denmark north 3 0 3 3 fish,timber,furs,pitch
pomorye 63.2 71.6 30.4 60 muscovy muscovy 2 0 3 2 furs,fish,salt,pitch
nenets 64 82 45 121 ~muscovy muscovy 1 0 0 2 furs,ivory,fish iron,grain
helena -17 -14.9 -7 -4.6 - latin 2 1 1 3 fish,timber
southern -58 -44 -40 73 - north 2 0 0 1 fish,hides
mascarenes -22 -19 54 60 - latin 2 2 3 3 timber,sugar,fish
falklands -53 -50.9 -62 -57 - north 2 0 0 3 fish,hides
fernandez -34.2 -33 -81.5 -78 - main 2 1 3 3 timber,fish
galapagos -2 1.8 -92.5 -88.6 - main 0 0 0 3 salt,fish
bahamas 20.9 27.6 -80 -72 - main 0 1 1 2 salt,cotton,timber,fish
sahara 17 28 -18 -11.8 ~portugal maghreb 0 0 0 2 fish,salt,hides grain,cloth
senegambia 11.4 17 -18 -13 ~ guinea 2 2 1 0 hides,wax,ivory,cotton iron,cloth
guinearivers 4.2 11.5 -16 -7.4 ~ guinea 3 2 3 0 pepper,ivory,timber,grain iron,cloth,salt
akan 4.2 6.4 -7.6 1.1 ~portugal guinea 2 2 3 0 ivory,oil,timber,wax cloth,iron,wine
bight 3.7 6.7 1.1 9 ~ guinea 3 2 3 0 pepper,oil,cotton,ivory iron,cloth,glass
gabon -4.4 4.6 8 12.6 ~ guinea 3 1 3 0 timber,ivory,wax iron,cloth,salt
kongo -9 -4 11 14.2 kongo guinea 2 2 2 0 ivory,oil,cotton,wax
ndongo -17.4 -8.8 11.4 14.6 ~portugal guinea 1 1 1 0 salt,ivory,hides,fish cloth,wine,iron
namib -29.2 -17.2 11 17.4 ~ guinea 0 0 0 2 fish,hides,salt iron,glass
cape -35.2 -29 15.8 28 ~ latin 2 2 1 3 hides,fish,wine,grain iron,cloth,wine
nguni -31.8 -25.8 28 33.4 ~ guinea 2 2 2 2 ivory,hides,grain,timber iron,cloth,glass
makua -26 -11 32 41 ~portugal swahili 2 2 2 0 ivory,timber,cotton,wax cloth,glass,iron
swahili -11.2 -1.2 38.6 42 ~ swahili 1 2 2 1 timber,ivory,cotton,fish cloth,iron,porcelain
somali -1.4 12.2 40.6 51.7 ~ swahili 0 1 0 2 hides,wax,cotton,fish cloth,grain,iron
habesha 11.4 18.6 36.8 43.4 ~ottoman arabia 0 1 0 1 salt,hides,ivory,fish cotton,iron,grain
hejaz 12.5 30 32.4 43.2 ottoman arabia 0 0 0 1 fish,salt,hides
hadhramaut 12 26.2 43.2 60.1 ~ arabia 0 1 0 2 fish,salt,wax,hides grain,cotton,timber
gulf 23.5 30.7 47.4 57.4 hormuz arabia 0 1 0 1 fish,salt,silk,cotton
makran 24.8 27.6 57 66.8 ~ arabia 0 0 0 1 fish,wool,hides grain,iron,cotton
madagascar -26 -11 43 50.8 ~ swahili 2 2 3 1 grain,hides,wax,silk cloth,glass,silver
gujarat 20 25.6 66.5 73.3 gujarat hind 1 2 1 1 cotton,cloth,salt,silk
konkan 14.8 20.1 72.5 74.4 ~portugal malabar 3 2 3 1 pepper,cotton,timber,grain silver,cloth,iron
malabar 7.8 14.9 74 77.6 calicut malabar 3 2 3 1 pepper,timber,cotton,wax
ceylon 5.8 9.9 79.6 82 ~portugal malabar 3 2 3 1 ivory,timber,pepper,wax silver,cloth,salt
coromandel 7.8 15.9 77.5 80.6 nayak hind 1 2 1 1 cloth,cotton,salt,grain
golconda 15.8 21 80 87.6 golconda hind 2 2 2 1 cloth,cotton,grain,timber
bengal 20.6 23.4 87 92.7 bengal hind 3 3 2 0 grain,sugar,silk,cotton
andaman 6.4 14 91.8 94.6 ~ malay 2 1 3 0 timber,fish,wax iron
burma 14 21.6 92 98.7 toungoo siam 3 3 3 0 timber,grain,wax,hides
siam 7 14 97.5 103 siam siam 3 2 3 0 timber,hides,grain,pepper
malaya 1 7 99.8 104.6 ~portugal malay 3 1 3 1 pepper,timber,wax,fish cotton,cloth,grain
sumatra -6.1 6 94.8 106.3 ~ malay 3 2 3 0 pepper,wax,timber,cotton cotton,iron,salt
java -8.9 -5.6 105 115.8 demak malay 3 3 2 1 grain,pepper,cotton,timber
borneo -4.4 7.3 108.5 119.4 ~ malay 3 1 3 0 wax,pepper,timber,fish salt,iron,porcelain
celebes -6 2.2 118.6 125.3 ~ malay 2 2 3 1 grain,wax,cotton,timber cloth,porcelain,iron
sunda -11 -8 115.7 127.6 ~ malay 1 1 2 1 timber,wax,cotton,hides iron,cloth,porcelain
moluccas -9 3 125 131.2 ~portugal malay 2 1 2 1 cloves,fish,timber cloth,grain,iron
papua -11 .5 130.4 151 ~ malay 3 1 3 0 timber,fish,wax iron,cloth
arnhem -20 -10.4 121 146.6 ~ main 1 0 1 1 fish,wax,timber iron,cloth,grain
wattle -44 -20 112 154.5 ~ main 1 2 2 3 grain,timber,fish,hides iron,cloth
aotearoa -47.8 -34 165.8 179.5 ~ main 3 2 3 3 timber,fish,cloth iron,cloth
champa 8.4 12.8 102 109.6 ~ siam 2 3 3 0 grain,timber,pepper,ivory silver,silk,iron
annam 12.6 21.7 105 109.6 daiviet ming 2 2 2 1 silk,sugar,timber,grain
guangdong 18 23.7 107 117.3 ming ming 2 2 2 1 sugar,salt,cloth,porcelain
fujian 23.4 31 117.2 123 ming ming 2 1 2 2 porcelain,fish,salt,silk
jiangnan 31 34.8 118.5 122.8 ming ming 3 3 0 1 silk,salt,grain,cotton
yellowsea 34.6 41.2 117 124.4 ming ming 1 2 1 2 salt,grain,fish,silk
formosa 21.7 25.5 119.8 122.2 ~ ming 3 3 3 1 hides,sugar,timber,grain cloth,salt,iron
visayas 5 19 117 127 ~ malay 2 2 3 1 wax,cotton,timber,grain porcelain,silk,iron
ryukyu 24 30 122.9 131.4 ryukyu ryukyu 1 1 1 2 sugar,fish,hides
kyushu 30 34.2 129 132.2 otomo japan 2 2 3 3 silver,fish,timber,grain
nihon 32.6 41.6 131.8 142.3 japan japan 2 2 3 3 fish,timber,silk,silver
joseon 33 41.8 124 130.9 joseon joseon 2 2 2 3 fish,grain,cloth,furs
ainu 41.2 62 138.6 174 ~ japan 2 1 3 3 furs,fish,timber grain,iron,cloth
jurchen 38.5 60 121 142 ~ joseon 2 1 3 2 furs,timber,wax,hides cloth,iron,grain
chukchi 58 78 120 190 ~ muscovy 1 0 0 2 ivory,furs,fish iron,grain
greenland 59 84 -73 -11 ~ north 1 0 0 2 ivory,furs,fish iron,timber
newfoundland 46.4 52.1 -60 -52.4 ~france north 3 1 3 3 fish,timber,furs iron,cloth
acadia 43 52 -72 -56 ~france north 3 2 3 3 furs,fish,timber,hides iron,cloth,glass
hudson 50 75 -140 -55 ~ north 2 0 1 2 furs,ivory,fish iron,cloth
algonquin 36.4 47.6 -78 -64 ~ north 3 2 3 3 furs,timber,fish,grain iron,cloth,glass
carolina 30.4 36.6 -82.4 -75 ~spain main 2 2 3 1 timber,pitch,hides,cotton iron,glass,cloth
florida 24.2 30.8 -84.5 -79.7 ~spain main 2 1 2 1 fish,hides,sugar,timber iron,cloth,glass
mississippi 25.8 31 -98 -84 ~spain main 3 3 2 0 cotton,hides,sugar,timber iron,cloth,salt
yucatan 15 22.2 -92.6 -82.8 ~spain main 1 1 3 0 timber,wax,cotton,salt iron,cloth,wine
newspain 17.5 26 -98.6 -92.5 spain main 2 2 2 0 sugar,hides,cotton,grain
cuba 19.6 23.4 -85.2 -74 spain main 1 2 3 1 sugar,hides,timber,fish
antilles 17.4 20.3 -78.6 -65 spain main 2 2 3 1 sugar,hides,cotton,timber
kalinago 11 18.8 -65 -59 ~spain main 2 2 3 1 sugar,cotton,timber,fish iron,cloth,glass
darien 7.4 15.2 -84 -77 ~spain main 3 1 3 0 timber,wax,hides,cotton iron,cloth,salt
tierrafirme 8 12.8 -77.2 -61 spain main 1 2 2 1 hides,cotton,sugar,salt
guiana 1 10.5 -61.4 -49.4 ~ main 3 2 3 0 sugar,cotton,timber,wax iron,cloth,glass
amazon -3 2 -52 -43 ~portugal main 3 2 3 0 timber,cotton,sugar,wax iron,cloth,glass
tupi -24.5 -2.6 -45 -34 ~portugal main 2 2 3 1 sugar,timber,cotton,wax iron,cloth,glass
guarani -34 -23 -55 -43 ~portugal main 2 2 3 3 hides,sugar,timber,grain iron,cloth,wine
plata -41 -31 -65.6 -53 ~spain main 3 3 0 3 hides,grain,wool,fish iron,cloth,wine
patagonia -56.6 -39 -76 -62 ~ main 1 0 1 2 fish,hides,wool iron,cloth
mapuche -46 -36.4 -76.4 -72 ~spain main 3 2 3 3 timber,fish,grain,hides iron,cloth,salt
chile -36.4 -18.3 -74 -69.5 spain main 1 2 1 3 silver,wine,grain,fish
peru -18.4 -3.3 -82 -70 spain main 1 2 0 2 silver,cotton,sugar,fish
quito -3.4 7.6 -82 -76.6 spain main 3 2 3 0 timber,pitch,cotton,hides
nicaragua 7 16.6 -95 -77 spain main 2 3 3 1 pitch,timber,sugar,hides
galicianova 14 23.6 -107 -92 spain main 1 2 2 1 hides,cotton,silver,salt
sonora 22 32.2 -115.5 -105 ~spain main 0 1 0 2 salt,fish,hides,silver iron,cloth
california 22.4 42 -125 -109 ~spain main 1 2 2 3 hides,fish,grain,wine iron,cloth,glass
haida 42 61.5 -166 -122 ~ north 3 1 3 3 furs,timber,fish iron,cloth,glass
aleut 50 72 -180 -130 ~ north 2 0 0 2 furs,ivory,fish iron,glass
hawaii 18.7 22.5 -160.6 -154.4 ~ main 2 3 2 3 sugar,timber,fish,salt iron,cloth
oceania -28 24 128 230 ~ malay 2 1 2 3 fish,timber,wax iron,cloth
`
const list=text=>text?text.split(','):[]
export const SHORES=ROWS.trim().split('\n').map(line=>{
  const [id,south,north,west,east,holder,culture,water,soil,wood,health,goods,asks]=line.split(' ')
  return {id,south:+south,north:+north,west:+west,east:+east,crown:/^[~-]/.test(holder)?null:holder,people:holder[0]==='~',claim:holder[0]==='~'&&holder.slice(1)||null,culture,
    water:+water,soil:+soil,wood:+wood,health:+health,goods:list(goods),asks:list(asks)}
})
export const shoreAt=(lat,lon)=>{ const at=((lon+180)%360+360)%360-180; return SHORES.find(s=>lat>=s.south&&lat<=s.north&&(lon>=s.west&&lon<=s.east||at>=s.west&&at<=s.east)) }
// Mouths of great rivers, as [latitude, longitude].
export const RIVERS={
  po:[44.95,12.5],neretva:[43.02,17.45],drin:[41.75,19.6],ebro:[40.7,.9],rhone:[43.35,4.8],danube:[45.2,29.75],dnieper:[46.5,32],don:[47.1,39.3],tagus:[38.65,-9.3],guadalquivir:[36.8,-6.4],loire:[47.25,-2.2],garonne:[45.55,-1.1],seine:[49.45,.1],thames:[51.5,.8],rhine:[52,4],elbe:[53.95,8.7],vistula:[54.4,18.95],neva:[59.95,29.9],
  dvina:[64.8,40.3],ob:[68.5,73.5],senegal:[15.9,-16.5],gambia:[13.45,-16.6],niger:[4.35,6.1],congo:[-6,12.3],kwanza:[-9.35,13.1],orange:[-28.6,16.4],zambezi:[-18.8,36.3],indus:[24,67.4],narmada:[21.65,72.5],godavari:[16.4,82],ganges:[21.8,90],irrawaddy:[15.8,95.2],chaophraya:[13.4,100.6],mekong:[9.8,106.7],redriver:[20.2,106.6],
  pearl:[22,113.6],yangtze:[31.4,122],yellow:[37.8,119.2],amur:[53,141.2],murray:[-35.6,138.9],stlawrence:[47.3,-70],hudson:[40.5,-74],chesapeake:[37,-76],mississippi:[29.1,-89.3],orinoco:[8.8,-60.5],amazon:[.2,-49.5],plata:[-34.8,-57],columbia:[46.2,-124]
}
// Anchorages of little note in 1550 that later ages made great, with the year it began.
export const LATER={
  odessa:[46.48,30.75,1794],petersburg:[59.9,29.5,1703],helsinki:[60.1,24.95,1550],gothenburg:[57.65,11.7,1621],murmansk:[69.2,33.5,1916],belfast:[54.65,-5.7,1603],liverpool:[53.45,-3.2,1700],brest:[48.35,-4.7,1631],
  dakar:[14.68,-17.5,1857],lagos:[6.4,3.4,1600],libreville:[.4,9.3,1849],capetown:[-33.9,18.3,1652],durban:[-29.87,31.1,1824],lourenco:[-26,32.8,1782],zanzibar:[-6.15,39.1,1698],karachi:[24.8,66.9,1729],bombay:[18.95,72.75,1668],madras:[13.08,80.4,1639],calcutta:[21.7,88.1,1690],rangoon:[16.6,96.3,1755],
  penang:[5.4,100.2,1786],singapore:[1.2,103.85,1819],batavia:[-6.05,106.85,1619],saigon:[10.3,107,1698],macau:[22.1,113.5,1557],hongkong:[22.2,114.2,1842],shanghai:[31.3,121.9,1843],qingdao:[36,120.3,1898],taiwan:[23,120.1,1624],nagasaki:[32.7,129.7,1571],yokohama:[35.3,139.7,1859],hakodate:[41.7,140.7,1741],vladivostok:[43.05,131.9,1860],
  sydney:[-33.85,151.4,1788],perth:[-32,115.6,1829],melbourne:[-38.3,144.8,1835],auckland:[-36.8,174.9,1840],honolulu:[21.25,-157.9,1809],
  quebec:[47.6,-69.8,1608],halifax:[44.6,-63.5,1749],boston:[42.35,-70.9,1630],newyork:[40.5,-73.9,1624],jamestown:[37,-76.2,1607],charleston:[32.7,-79.8,1670],staugustine:[29.85,-81.2,1565],neworleans:[29.2,-89.2,1718],portroyal:[17.9,-76.8,1655],stgeorges:[12,-61.7,1650],willemstad:[12.1,-69,1634],caracas:[10.65,-66.95,1567],
  belem:[-.6,-48,1616],rio:[-23,-43.1,1565],montevideo:[-34.95,-56.2,1724],buenosaires:[-34.7,-57.8,1580],valdivia:[-39.85,-73.6,1552],lima:[-11.2,-77.7,1610],sanfrancisco:[37.75,-122.6,1776],sandiego:[32.65,-117.3,1769],victoria:[48.4,-123.9,1843],stanley:[-51.7,-57.7,1845],portlouis:[-20.1,57.4,1735]
}
