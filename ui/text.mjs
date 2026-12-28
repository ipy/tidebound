// Player text for the regional release. Columns: zh-Hans | zh-Hant | en | ja | es
import {world} from './text-world.mjs'
import {sea} from './text-sea.mjs'
import {harbor} from './text-harbor.mjs'
import {war} from './text-war.mjs'
import {waters} from './text-waters.mjs'
import {houses} from './text-houses.mjs'
import {company} from './text-company.mjs'
import {labor} from './text-works.mjs'
import {contenders} from './text-contenders.mjs'
import {shared} from './text-shared.mjs'
import {lands} from './text-lands.mjs'
import {shores} from './text-shores.mjs'
import {people} from './text-people.mjs'
import {center} from './text-center.mjs'
import {languages,voice} from './languages.mjs'
export {languages}
const rows=`
title|潮汐商路|潮汐商路|Tidebound|潮の交易路|Rutas de marea
port.venice|威尼斯|威尼斯|Venice|ヴェネツィア|Venecia
port.fiume|阜姆|阜姆|Fiume|フィウメ|Fiume
port.zara|扎拉|扎拉|Zara|ザーラ|Zara
port.spalato|斯帕拉托|斯帕拉托|Spalato|スパラト|Espalato
port.ragusa|拉古萨|拉古薩|Ragusa|ラグーザ|Ragusa
port.valona|瓦洛纳|瓦洛納|Valona|ヴァローナ|Valona
port.bari|巴里|巴里|Bari|バーリ|Bari
port.ancona|安科纳|安科納|Ancona|アンコーナ|Ancona
port.comisa|科米萨|科米薩|Comisa|コミーザ|Comisa
flag.venice|威尼斯共和国|威尼斯共和國|Republic of Venice|ヴェネツィア共和国|República de Venecia
flag.austria|哈布斯堡|哈布斯堡|Habsburg lands|ハプスブルク領|Tierras de los Habsburgo
flag.ragusa|拉古萨共和国|拉古薩共和國|Republic of Ragusa|ラグーザ共和国|República de Ragusa
flag.ottoman|奥斯曼帝国|鄂圖曼帝國|Ottoman Empire|オスマン帝国|Imperio otomano
flag.naples|那不勒斯王国|那不勒斯王國|Kingdom of Naples|ナポリ王国|Reino de Nápoles
flag.papal|教宗国|教宗國|Papal States|教皇領|Estados Pontificios
good.grain|谷物|穀物|Grain|穀物|Grano
good.salt|海盐|海鹽|Salt|塩|Sal
good.fish|咸鱼|鹹魚|Salt fish|塩漬け魚|Pescado salado
good.wine|葡萄酒|葡萄酒|Wine|ワイン|Vino
good.oil|橄榄油|橄欖油|Olive oil|オリーブ油|Aceite
good.timber|木材|木材|Timber|木材|Madera
good.iron|铁|鐵|Iron|鉄|Hierro
good.pitch|沥青|瀝青|Pitch|瀝青|Brea
good.wool|羊毛|羊毛|Wool|羊毛|Lana
good.hides|皮革|皮革|Hides|皮革|Cueros
good.wax|蜂蜡|蜂蠟|Wax|蜜蝋|Cera
good.cloth|呢绒|呢絨|Cloth|毛織物|Paños
good.glass|玻璃器|玻璃器|Glass|ガラス|Vidrio
good.silver|白银|白銀|Silver|銀|Plata
hull.brigantine|双桅小船|雙桅小船|Brigantine|ブリガンティン|Bergantín
hull.marciliana|马西利亚纳商船|馬西利亞納商船|Marciliana|マルチリアーナ|Marciliana
hull.carrack|克拉克大帆船|克拉克大帆船|Carrack|キャラック|Carraca
hull.galleon|盖伦船|蓋倫船|Galleon|ガレオン|Galeón
hull.fusta|弗斯特快船|弗斯特快船|Fusta|フスタ|Fusta
hullNote.brigantine|浅吃水，转向灵活，货舱小。|淺吃水，轉向靈活，貨艙小。|Shallow and nimble, with a small hold.|喫水が浅く小回りが利くが船倉は小さい。|Poco calado y ágil, con bodega pequeña.
hullNote.marciliana|亚得里亚海沿岸的主力货船。|亞得里亞海沿岸的主力貨船。|The working freighter of the Adriatic coast.|アドリア海沿岸を支える貨物船。|El carguero habitual de la costa adriática.
hullNote.carrack|运量巨大。吃水深，进阜姆需要引航图。|運量巨大。吃水深，進阜姆需要引航圖。|Vast hold. Deep keel, so Fiume needs a pilot chart.|積載量は抜群。喫水が深くフィウメ入港には水先図が要る。|Bodega enorme. Gran calado: Fiume exige carta de práctico.
hullNote.galleon|护航主力。海盗不敢主动靠近。|護航主力。海盜不敢主動靠近。|Built to escort. Raiders will not seek it out.|護衛の要。海賊も自分からは近づかない。|Hecho para escoltar. Los corsarios lo evitan.
company.you|你的商行|你的商行|Your company|あなたの商会|Tu compañía
company.bellaver|贝拉维尔商行|貝拉維爾商行|Casa Bellaver|ベッラヴェル商会|Casa Bellaver
company.marojevic|马罗耶维奇商行|馬羅耶維奇商行|Marojević house|マロイェヴィチ商会|Casa Marojević
company.esposito|埃斯波西托商行|埃斯波西托商行|Esposito & Sons|エスポジト商会|Esposito e Hijos
company.guild|受护商船|受護商船|Merchant under escort|護衛対象の商船|Mercante escoltado
company.client|委托方船只|委託方船隻|Client vessel|依頼主の船|Barco del cliente
company.raider|海盗|海盜|Raider|海賊|Corsario
raider.segna|塞尼亚的乌斯科克人|塞尼亞的烏斯科克人|Uskoks of Segna|セーニャのウスコク|Uscoques de Segna
raider.strait|海峡私掠者|海峽私掠者|Corsairs of the strait|海峡の私掠者|Corsarios del estrecho
wind.bora|布拉风|布拉風|Bora|ボーラ|Bora
wind.sirocco|西洛可风|西洛可風|Sirocco|シロッコ|Siroco
wind.maestral|西北风|西北風|Maestral|マエストラル|Maestral
wind.breeze|微风|微風|Light airs|微風|Brisas
nav.market|市场|市場|Market|市場|Mercado
nav.chart|海图|海圖|Chart|海図|Carta
nav.fleet|船队|船隊|Fleet|船団|Flota
nav.works|营建|營建|Works|建設|Obras
nav.jobs|委托|委託|Contracts|依頼|Encargos
nav.log|日志|日誌|Journal|日誌|Diario
nav.menu|设置|設定|Settings|設定|Ajustes
cash|杜卡特|杜卡特|Ducats|ドゥカート|Ducados
hold|货舱|貨艙|Hold|船倉|Bodega
hullState|船体|船體|Hull|船体|Casco
rigState|帆索|帆索|Rigging|索具|Aparejo
crew|船员|船員|Crew|乗組員|Tripulación
stores|给养|給養|Stores|糧食|Víveres
guns|火炮|火砲|Guns|大砲|Cañones
speed|航速|航速|Speed|船速|Velocidad
wage|日薪|日薪|Daily wage|日給|Paga diaria
voyageWages|全程工钱|全程工錢|Wages for the voyage|航海中の給金|Salarios del viaje
making|航速 {n} 节|航速 {n} 節|Making {n} kn|速力 {n} ノット|A {n} nudos
knots|{n} 节|{n} 節|{n} kn|{n} ノット|{n} nudos
days|{n} 天|{n} 天|{n} days|{n} 日|{n} días
hours|{n} 小时|{n} 小時|{n} h|{n} 時間|{n} h
miles|{n} 海里|{n} 海里|{n} nm|{n} 海里|{n} mn
atSea|航行中|航行中|At sea|航海中|En el mar
pause|暂停|暫停|Pause|一時停止|Pausa
play|正常|正常|Normal|標準|Normal
fast|加速|加速|Fast|高速|Rápido
faster|极速|極速|Fastest|最速|Máximo
close|关闭|關閉|Close|閉じる|Cerrar
watch|隐藏界面|隱藏介面|Hide instruments|計器を隠す|Ocultar mandos
home|回到旗舰|回到旗艦|Return to flagship|旗艦に戻る|Volver al buque
zoomIn|放大|放大|Zoom in|拡大|Acercar
zoomOut|缩小|縮小|Zoom out|縮小|Alejar
buy|买|買|Buy|買う|Comprar
sell|卖|賣|Sell|売る|Vender
batch|每次|每次|Lot|単位|Lote
max|最多|最多|Max|最大|Máx.
onShore|岸上|岸上|Ashore|市中|En tierra
onShoreWhy|市场存量，以及本城几天会用完。红色表示紧缺，卖价好，还能提高声望。|市場存量，以及本城幾天會用完。紅色表示緊缺，賣價好，還能提高聲望。|What the market holds, and in how many days the town will have used it up. Red is short: it sells well and raises your standing.|市場の在庫と、町が使い切るまでの日数。赤は品薄で、高く売れて評判も上がる。|Lo que hay en el mercado y en cuántos días lo gastará la ciudad. En rojo, lo que falta: se paga bien y sube tu reputación.
storesWhy|给养是船员的饮食。每次离港时自动补满，费用计入航程。|給養是船員的飲食。每次離港時自動補滿，費用計入航程。|Stores are the crew's food and water. They are filled each time the ship leaves a port, and the course shows the cost.|糧食は船員の食べ物と水。出港のたびに満たされ、費用は航路に含まれる。|Los víveres son la comida y el agua de la tripulación. Se llenan cada vez que el barco deja un puerto, y la ruta muestra el coste.
aboard|船上|船上|Aboard|船内|A bordo
paidEach|成本|成本|Cost each|仕入値|Coste
inStore|仓库|倉庫|Warehouse|倉庫|Almacén
stow|入库|入庫|Store|入庫|Guardar
load|装船|裝船|Load|積込|Cargar
cover|够用|夠用|Cover|備蓄|Reserva
handling|装卸货物还需 {n}，之后才能出港|裝卸貨物還需 {n}，之後才能出港|Loading and unloading, {n} left before she can sail|荷の積み下ろし中。出港まで {n}|Cargando y descargando, faltan {n} para zarpar
elsewhere|其他港口的最近报价|其他港口的最近報價|Last word from other ports|他港の最新情報|Últimas noticias de otros puertos
seen|{date} 所见|{date} 所見|Seen {date}|{date} 時点|Visto el {date}
live|现价|現價|Live|現在値|Actual
marketNote|卖得越多，价格越低。最后一列是按所选批量在那里卖出时每份的均价。|賣得越多，價格越低。最後一欄是按所選批量在那裡賣出時每份的均價。|The more you sell, the less each fetches. The last column is the average there for the lot you chose.|売り込むほど安くなる。右端の列は、選んだ数量をそこで売ったときの一荷平均。|Cuanto más vendes, menos paga cada carga. La última columna es la media allí para el lote elegido.
destination|目的地|目的地|Destination|目的地|Destino
pickHere|在海图上选择港口，或点击海面设定航点。|在海圖上選擇港口，或點擊海面設定航點。|Choose a port on the chart, or click open water to set a waypoint.|海図で港を選ぶか、海面を選んで針路を定める。|Elige un puerto en la carta o pulsa en el mar para fijar un rumbo.
waypoint|海上航点|海上航點|Waypoint at sea|洋上の針路点|Punto en el mar
style.direct|直航|直航|Direct|直行|Directa
style.coastal|沿岸|沿岸|Coastal|沿岸|Costera
style.wide|避开海盗|避開海盜|Avoid raiders|海賊回避|Evitar corsarios
quoteTime|预计|預計|Expected|所要見込み|Previsto
quoteFee|给养与港税|給養與港稅|Stores and dues|糧食と港湾税|Víveres y tasas
quoteWary|途经海盗水域|途經海盜水域|Through raider waters|海賊水域の割合|Por aguas de corsarios
gale|航线上有大风|航線上有大風|Gale on this route|航路は荒天|Temporal en la ruta
sail|起航|起航|Set sail|出航|Zarpar
steer|改变航向|改變航向|Change course|針路変更|Cambiar rumbo
forecast|风向预报：约 {n} 后转为{wind}|風向預報：約 {n} 後轉為{wind}|Pilots expect {wind} in about {n}|水先人の予想：約{n}後に{wind}|Los prácticos esperan {wind} en unas {n}
helm|亲自掌舵|親自掌舵|Take the helm|自ら舵を取る|Tomar el timón
port|左舵|左舵|To port|取舵|A babor
starboard|右舵|右舵|To starboard|面舵|A estribor
canvas0|收帆|收帆|Furl|畳帆|Aferrar
canvas1|缩帆|縮帆|Reefed|縮帆|Rizada
canvas2|满帆|滿帆|Full sail|全帆|Toda vela
heave|停船|停船|Heave to|停船|Al pairo
dock|靠港|靠港|Enter harbor|入港|Entrar a puerto
heading|航向 {n}°|航向 {n}°|Heading {n}°|針路 {n}°|Rumbo {n}°
hail|招呼|招呼|Hail|呼びかけ|Saludar
attack|攻击|攻擊|Attack|攻撃|Atacar
attackSure|攻击中立商船会使其旗下所有港口敌视你。继续吗？|攻擊中立商船會使其旗下所有港口敵視你。繼續嗎？|Attacking a neutral turns every port under its flag against you. Continue?|中立船を襲うと同じ旗の港すべてを敵に回します。続けますか？|Atacar a un neutral te enemista con todos los puertos de su bandera. ¿Continuar?
flagship|旗舰|旗艦|Flagship|旗艦|Insignia
captain|船长|船長|Captain|船長|Capitán
trait.cautious|谨慎|謹慎|cautious|慎重|prudente
trait.steady|沉稳|沉穩|steady|堅実|sereno
trait.bold|大胆|大膽|bold|大胆|audaz
hire|雇用船长 −30|僱用船長 −30|Hire a captain −30|船長を雇う −30|Contratar capitán −30
dismiss|解雇|解僱|Dismiss|解任|Despedir
boardShip|移驾此船|移駕此船|Move aboard|この船に移る|Pasar a bordo
repair|修理 −{n}|修理 −{n}|Repair −{n}|修理 −{n}|Reparar −{n}
sellShip|出售 +{n}|出售 +{n}|Sell +{n}|売却 +{n}|Vender +{n}
sellSure|出售 {ship}？|出售 {ship}？|Sell the {ship}?|{ship}を売却しますか？|¿Vender el {ship}?
refit.guns|加装六门炮（占 6 货位）|加裝六門砲（佔 6 貨位）|Six more guns, six loads less|大砲六門増設（積載−6）|Seis cañones más, seis cargas menos
refit.frames|加固船体|加固船體|Heavier frames|船体補強|Cuadernas reforzadas
refit.rig|加高帆装|加高帆裝|Taller rig|帆装強化|Aparejo más alto
refits|改装|改裝|Refit|改装|Reformas
yard|船坞出售|船塢出售|For sale at the yard|造船所の売り船|En venta en el astillero
yardNone|这里没有船坞出售船只。|這裡沒有船塢出售船隻。|No yard sells hulls here.|ここに船を売る造船所はない。|Aquí ningún astillero vende barcos.
orders|航线指令|航線指令|Standing orders|航路命令|Órdenes de ruta
orderHint|依次点选 2 至 5 个停靠港。船长会自行买卖、修理和等待风暴过去。|依次點選 2 至 5 個停靠港。船長會自行買賣、修理和等待風暴過去。|Choose 2 to 5 stops in order. The captain trades, repairs and waits out gales.|寄港地を2〜5か所順に選ぶ。売買・修理・荒天待ちは船長が行う。|Elige de 2 a 5 escalas en orden. El capitán comercia, repara y espera a que amaine.
reserve|保留资金|保留資金|Keep in the treasury|手元資金の下限|Reserva en caja
margin|最低利润率|最低利潤率|Minimum margin|最低利益率|Margen mínimo
giveOrder|下达指令|下達指令|Give the order|命令する|Dar la orden
cancelOrder|撤销指令|撤銷指令|Withdraw the order|命令を取り消す|Retirar la orden
onRoute|执行航线|執行航線|On route|航路に就航中|En ruta
idle|待命|待命|Awaiting orders|待機中|Sin órdenes
why.funds|资金不足以起航|資金不足以起航|Not enough money to sail|出航費用が足りない|Falta dinero para zarpar
why.margin|找不到达标的货物|找不到達標的貨物|No cargo met the margin|利益率に届く荷がない|Ninguna carga alcanzó el margen
why.floor|货物达不到售价下限|貨物達不到售價下限|Cargo could not meet its floor price|積荷が下限価格で売れない|La carga no alcanzó el precio mínimo
why.repair|付不起修理费|付不起修理費|Repairs cost more than allowed|修理費が払えない|No alcanza para reparar
why.noRoute|没有可行航路|沒有可行航路|No navigable route|航路がない|No hay ruta navegable
why.refused|港口拒绝入港|港口拒絕入港|The port refused entry|入港を拒否された|El puerto negó la entrada
why.stops|停靠港无效|停靠港無效|The stops are not valid|寄港地が無効|Escalas no válidas
stance|遇袭时，其余船只|遇襲時，其餘船隻|If attacked, your other vessels|襲われたとき、他の船は|Si las atacan, las demás naves
stance.evade|设法逃脱|設法逃脫|Try to escape|逃走を図る|Intentan huir
stance.fight|应战|應戰|Stand and fight|応戦する|Plantan cara
ledger|最近航次|最近航次|Recent voyages|最近の航海|Viajes recientes
ledgerCols|销售 {sales} · 成本 {cost} · 费用 {fees} · 薪资 {wages}|銷售 {sales} · 成本 {cost} · 費用 {fees} · 薪資 {wages}|Sales {sales} · cost {cost} · fees {fees} · wages {wages}|売上 {sales}・仕入 {cost}・諸費用 {fees}・賃金 {wages}|Ventas {sales} · coste {cost} · gastos {fees} · pagas {wages}
perDay|每日 {n}|每日 {n}|{n} a day|一日 {n}|{n} al día
people|居民 {n}|居民 {n}|{n} residents|住民 {n}|{n} habitantes
supply|民生供应 {n}%|民生供應 {n}%|Staples supplied {n}%|必需品の充足 {n}%|Abastecimiento {n} %
stand.moved|声望：{who}|聲望：{who}|Standing: {who}|評判：{who}|Reputación: {who}
stand.more|另有 {n} 座港口|另有 {n} 座港口|and {n} more ports|ほか{n}港|y otros {n} puertos
standingWhy|供应短缺货物、履行委托会提高声望，失约会降低声望。|供應短缺貨物、履行委託會提高聲望，失約會降低聲望。|Standing rises when you bring what is short and keep your contracts. It falls when you break them.|不足品を運び、依頼を果たすと評判が上がり、破ると下がる。|La reputación sube si traes lo que falta y cumples los encargos, y baja si los rompes.
standing|声望 {n}|聲望 {n}|Standing {n}|評判 {n}|Reputación {n}
berths|泊位 {n}|泊位 {n}|Berths {n}|係留所 {n}|Atraques {n}
lot.west|西码头|西碼頭|West pier|西の桟橋|Muelle oeste
lot.east|东码头|東碼頭|East pier|東の桟橋|Muelle este
lotFree|空地|空地|Vacant|空き地|Libre
work.berth|私人泊位|私人泊位|Private berth|専用桟橋|Atraque propio
work.warehouse|货栈|貨棧|Warehouse|倉庫|Almacén
work.curing|腌鱼作坊|醃魚作坊|Curing shed|塩蔵所|Saladero
work.saltpans|盐田|鹽田|Salt pans|塩田|Salinas
work.press|酒坊|酒坊|Wine press|葡萄酒蔵|Lagar
work.weaving|织坊|織坊|Weaving shop|織物工房|Taller de paños
work.glassworks|玻璃坊|玻璃坊|Glassworks|ガラス工房|Vidriería
work.ropeyard|船具场|船具場|Ship and rope yard|船具場|Astillero y cordelería
work.homes|民居|民居|Homes|住宅|Viviendas
work.beacon|灯塔|燈塔|Beacon|灯台|Faro
work.battery|炮台|砲台|Shore battery|砲台|Batería
workNote.berth|你的船优先装卸，公共队列也随之变短。|你的船優先裝卸，公共隊列也隨之變短。|Your ships are served first and the public queue gets shorter.|自船を優先荷役し、公共の順番待ちも短くなる。|Tus barcos se atienden antes y la cola pública se acorta.
workNote.warehouse|存放 200 件货物，随时掌握当地行情，并有管事按你的规则买卖。|存放 200 件貨物，隨時掌握當地行情，並有管事按你的規則買賣。|Holds 200 loads, reports live prices and has a factor who trades by your rules.|200荷を保管し、相場がいつでもわかる。番頭が決まりどおりに売り買いする。|Guarda 200 cargas, informa de los precios al día y tiene un factor que comercia según tus reglas.
workNote.curing|耗盐制作咸鱼。|耗鹽製作鹹魚。|Turns salt and the local catch into salt fish.|塩で魚を塩漬けにする。|Convierte sal y pesca local en pescado salado.
workNote.saltpans|每天产盐，无需原料。|每天產鹽，無需原料。|Yields salt daily with no inputs.|原料なしで毎日塩ができる。|Produce sal a diario sin materias primas.
workNote.press|用本地葡萄酿酒。|用本地葡萄釀酒。|Makes wine from local grapes.|地元の葡萄でワインを造る。|Hace vino con uva local.
workNote.weaving|匠人织成呢绒，或用羊毛，或用棉花，随当地习惯。|匠人織成呢絨，或用羊毛，或用棉花，隨當地習慣。|Craftsmen weave cloth from wool, or from cotton where cotton is worn.|職人が羊毛を、綿をまとう土地では綿花を織る。|Los artesanos tejen paños de lana, o de algodón donde se viste algodón.
workNote.glassworks|用盐碱与燃料烧制玻璃。|用鹽鹼與燃料燒製玻璃。|Makes glass from salts and fuel timber.|塩類と薪でガラスを作る。|Hace vidrio con sales y leña.
workNote.ropeyard|修理省三成，可在此改装。|修理省三成，可在此改裝。|Repairs cost 30% less and refits become possible.|修理費が三割減り、改装もできる。|Reparar cuesta un 30 % menos y permite reformas.
workNote.homes|平民的住处，每周收租。附近有水井后可以改建得更好。|平民的住處，每週收租。附近有水井後可以改建得更好。|Cottages for laborers, who pay rent each week. With a well nearby they can be rebuilt as better houses.|庶民の家。毎週家賃が入る。井戸が近ければ、よりよい家に建て替えられる。|Casitas para jornaleros, que pagan renta cada semana. Con un pozo cerca se pueden mejorar.
workNote.beacon|减轻附近船只的风暴损伤。|減輕附近船隻的風暴損傷。|Ships nearby suffer less in a gale.|付近の船の荒天被害を減らす。|Los barcos cercanos sufren menos en los temporales.
workNote.battery|扩大海盗不敢进入的水域。|擴大海盜不敢進入的水域。|Widens the water raiders will not enter.|海賊が近寄れない海域を広げる。|Amplía las aguas que los corsarios evitan.
build|开工 −{n}|開工 −{n}|Begin work −{n}|着工 −{n}|Empezar obra −{n}
needs|需要|需要|Needs|必要資材|Requiere
progress|还需 {n} 个工作日|還需 {n} 個工作日|{n} working days left|残り作業 {n} 日|Faltan {n} días de obra
stalled|停工：缺{what}|停工：缺{what}|Stalled for want of {what}|停滞：{what}不足|Parado por falta de {what}
running|运转中，日支 {n}|運轉中，日支 {n}|Running, {n} a day|稼働中、日費 {n}|En marcha, {n} al día
produced|累计产出 {n}|累計產出 {n}|{n} loads made so far|累計生産 {n}|{n} cargas producidas
raze|拆除|拆除|Pull down|取り壊す|Derribar
razeSure|拆除后不退款。继续吗？|拆除後不退款。繼續嗎？|Nothing is refunded. Pull it down?|返金はありません。取り壊しますか？|No se devuelve nada. ¿Derribarlo?
buildStanding|声望达到 3 才能获准营建。多向短缺市场供货可提升声望。|聲望達到 3 才能獲准營建。多向短缺市場供貨可提升聲望。|Building needs a standing of 3. Selling what a port lacks raises it.|建設には評判3が必要。不足品を売ると評判が上がる。|Construir exige reputación 3. Sube vendiendo lo que falta en el puerto.
charterNote|这个渔村可以交由你经营。需要在扎拉或威尼斯有 12 点声望。|這個漁村可以交由你經營。需要在扎拉或威尼斯有 12 點聲望。|This fishing landing could be yours to develop. You need a standing of 12 at Zara or Venice.|この漁村の開発権を得られる。ザーラかヴェネツィアで評判12が必要。|Podrías desarrollar esta aldea pesquera. Necesitas reputación 12 en Zara o Venecia.
charter|取得特许状 −900|取得特許狀 −900|Obtain the charter −900|特許状を得る −900|Obtener la carta −900
chartered|你持有特许状。每周港税归你。|你持有特許狀。每週港稅歸你。|You hold the charter. Weekly dues are yours.|特許状を保有。毎週の港湾税が入る。|Tienes la carta. Las tasas semanales son tuyas.
offers|本港委托|本港委託|Offered here|この港の依頼|Ofertas aquí
offersNone|目前没有委托。每周更新。|目前沒有委託。每週更新。|Nothing on offer. New work is posted weekly.|今は依頼がない。毎週更新される。|No hay ofertas. Se renuevan cada semana.
accepted|已接委托|已接委託|Your commitments|引受中の依頼|Tus compromisos
job.supply|将 {qty} 件{good}运到{to}|將 {qty} 件{good}運到{to}|Bring {qty} loads of {good} to {to}|{good}{qty}荷を{to}へ納入|Lleva {qty} cargas de {good} a {to}
job.freight|代运 {qty} 件封装货物到{to}|代運 {qty} 件封裝貨物到{to}|Carry {qty} sealed loads to {to}|封印荷{qty}荷を{to}へ輸送|Transporta {qty} cargas selladas a {to}
job.escort|护送一艘商船到{to}|護送一艘商船到{to}|Escort a merchant to {to}|商船を{to}まで護衛|Escolta a un mercante hasta {to}
within|{n} 天内|{n} 天內|within {n} days|{n}日以内|en {n} días
dueOn|期限 {date}|期限 {date}|due {date}|期限 {date}|vence el {date}
accept|接受|接受|Accept|引き受ける|Aceptar
deliver|交付|交付|Deliver|納入する|Entregar
passageNote|你没有船。可以替委托方驾船，报酬到港支付，海盗不会拦截。|你沒有船。可以替委託方駕船，報酬到港支付，海盜不會攔截。|You have no ship. Clients will pay you to sail theirs. Raiders leave these convoys alone.|船がない。依頼主の船を預かれば到着時に報酬が出る。海賊は襲わない。|No tienes barco. Hay clientes que pagan por llevar el suyo. Los corsarios no atacan estos convoyes.
passage|驾船前往{to}|駕船前往{to}|Sail a client vessel to {to}|{to}へ回航する|Llevar un barco a {to}
errandNote|身无分文也能出港：委托方预付航费。|身無分文也能出港：委託方預付航費。|No coin to leave port? A client will advance the costs.|無一文でも出港できる。依頼主が費用を前払いする。|¿Sin dinero para zarpar? Un cliente adelanta los gastos.
errand|代运到{to}|代運到{to}|Carry goods to {to}|{to}へ代理輸送|Llevar mercancía a {to}
finds|见闻|見聞|Findings|発見|Hallazgos
sellFind|出售测绘记录 +{n}|出售測繪記錄 +{n}|Sell the survey +{n}|測量記録を売る +{n}|Vender el informe +{n}
pilot|购买内海引航图 −350|購買內海引航圖 −350|Buy the island pilot chart −350|内海の水先図を買う −350|Comprar la carta de práctico −350
pilotHave|你持有内海引航图，深吃水船可以通行。|你持有內海引航圖，深吃水船可以通行。|You hold the pilot chart. Deep keels may use the inner channels.|水先図を保有。深喫水船も内水路を通れる。|Tienes la carta de práctico. Los grandes calados pueden usar los canales interiores.
site.pola|波拉的古罗马竞技场矗立岸边。|波拉的古羅馬競技場矗立岸邊。|The Roman arena of Pola, seen whole from the water.|海から望むポーラの古代ローマ円形闘技場。|El anfiteatro romano de Pola, entero, visto desde el mar.
site.pelagosa|佩拉戈萨孤岛，四面都是外海。|佩拉戈薩孤島，四面都是外海。|Pelagosa, a lone rock with open sea on every side.|四方を外海に囲まれた孤島ペラゴーザ。|Pelagosa, una roca sola con mar abierto por todas partes.
site.tremiti|特雷米蒂群岛，修道院俯瞰锚地。|特雷米蒂群島，修道院俯瞰錨地。|The Tremiti islands, their abbey above the anchorage.|錨地を見下ろす修道院のあるトレーミティ諸島。|Las islas Tremiti, con la abadía sobre el fondeadero.
site.busi|布西岛的海蚀洞，正午时水光碧蓝。|布西島的海蝕洞，正午時水光碧藍。|A sea cave on Busi that fills with blue light at noon.|正午に青い光で満ちるブージ島の海食洞。|Una cueva marina en Busi que al mediodía se llena de luz azul.
site.meleda|梅莱达岛的咸水湖，湖中有修道院。|梅萊達島的鹹水湖，湖中有修道院。|The salt lakes of Meleda and the monastery on their islet.|メレダ島の塩湖と、小島に建つ修道院。|Los lagos salados de Meleda y el monasterio de su islote.
site.cattaro|卡塔罗湾，群山直插海水。|卡塔羅灣，群山直插海水。|The mouths of Cattaro, where mountains drop into the sea.|山々が海へ落ち込むカッタロ湾。|Las bocas de Cattaro, donde las montañas caen al mar.
site.gargano|加尔加诺海角的白色海崖与石拱。|加爾加諾海角的白色海崖與石拱。|White cliffs and sea arches under Cape Gargano.|ガルガーノ岬の白い断崖と海の石門。|Acantilados blancos y arcos marinos bajo el cabo Gargano.
site.saseno|萨塞诺岛，海峡的门户。|薩塞諾島，海峽的門戶。|Saseno, the island that keeps the gate of the strait.|海峡の門を守るサセノ島。|Saseno, la isla que guarda la puerta del estrecho.
parley|与{name}商谈|與{name}商談|Speak with {name}|{name}と話す|Hablar con {name}
head.bellaver|洛伦扎·贝拉维尔|洛倫扎·貝拉維爾|Lorenza Bellaver|ロレンツァ・ベッラヴェル|Lorenza Bellaver
head.marojevic|弗拉霍·马罗耶维奇|弗拉霍·馬羅耶維奇|Vlaho Marojević|ヴラホ・マロイェヴィチ|Vlaho Marojević
head.esposito|内罗·埃斯波西托|內羅·埃斯波西托|Nero Esposito|ネーロ・エスポジト|Nero Esposito
greet.bellaver|“做生意靠的是记性。你的船我记得，说吧。”|「做生意靠的是記性。你的船我記得，說吧。」|“Trade is memory. I remember your ship. Speak.”|「商いは記憶よ。あなたの船は覚えている。話して」|«El comercio es memoria. Recuerdo tu barco. Habla.»
greet.marojevic|“拉古萨与所有人往来，但从不白送消息。”|「拉古薩與所有人往來，但從不白送消息。」|“Ragusa deals with everyone and gives nothing away.”|「ラグーザは誰とでも取引するが、ただでは何も渡さん」|«Ragusa trata con todos y no regala nada.»
greet.esposito|“坐，坐！粮价糟透了，不过喝一杯总行。”|「坐，坐！糧價糟透了，不過喝一杯總行。」|“Sit, sit! Grain is terrible, but there is always wine.”|「座って座って！穀物はひどい値だが、ワインならある」|«¡Siéntate! El grano va fatal, pero vino siempre hay.»
ask.for|你的请求|你的請求|Your request|頼みごと|Tu petición
ask.intel|他们最近听到的行情|他們最近聽到的行情|The latest prices they have heard|聞き及んだ最新の相場|Los últimos precios que conocen
ask.pact|60 天内不碰{good}|60 天內不碰{good}|Leave {good} alone for 60 days|60日間、{good}から手を引くこと|Que dejen el {good} 60 días
offer|出价|出價|Your offer|提示額|Tu oferta
propose|提议|提議|Propose|持ちかける|Proponer
reply.yes|“成交。”|「成交。」|“Agreed.”|「決まりだ」|«Trato hecho.»
reply.counter|“少于 {n} 不谈。”|「少於 {n} 不談。」|“Not for less than {n}.”|「{n}より下では応じない」|«Por menos de {n}, no.»
reply.no|“今天不谈。”|「今天不談。」|“Not today.”|「今日はやめておこう」|«Hoy no.»
modelFell|未采用模型回答（{why}），由常规规则作答。|未採用模型回答（{why}），由常規規則作答。|The model gave no usable answer ({why}). House rules replied instead.|モデルの返答は使えず（{why}）、通常ルールで応答した。|El modelo no dio una respuesta válida ({why}). Respondieron las reglas normales.
pactOn|{name}在 {date} 前不碰{good}|{name}在 {date} 前不碰{good}|{name} leaves {good} alone until {date}|{name}は{date}まで{good}を扱わない|{name} deja el {good} hasta el {date}
raidTitle|海盗逼近|海盜逼近|Raiders closing|海賊接近|Corsarios a la vista
raidText|{who}正在靠近，共 {n} 艘，船员约 {crew} 人。你有 {mine} 人。|{who}正在靠近，共 {n} 艘，船員約 {crew} 人。你有 {mine} 人。|{who} are bearing down: {n} sail, about {crew} hands. You have {mine}.|{who}が迫る。{n}隻、およそ{crew}人。こちらは{mine}人。|{who} se acercan: {n} a la vela, unos {crew} hombres. Tú tienes {mine}.
raid.fight|迎战|迎戰|Stand and fight|応戦する|Plantar cara
raid.flee|转舵逃脱|轉舵逃脫|Run for it|振り切る|Huir
raid.officer|交给大副处置|交給大副處置|Leave it to the mate|航海士に任せる|Dejarlo al segundo
raid.pay|交出买路钱 −{n}|交出買路錢 −{n}|Pay them off −{n}|金で済ませる −{n}|Pagar −{n}
aim|瞄准|瞄準|Aim at|照準|Apuntar a
aim.hull|船体|船體|Hull|船体|Casco
aim.rig|帆索|帆索|Rigging|索具|Aparejo
aim.crew|船员|船員|Crew|乗組員|Tripulación
hold.fire|开火|開火|Fire at will|射撃|Fuego a discreción
grapple|接舷|接舷|Board them|接舷|Abordar
strike|降旗|降旗|Strike colors|降伏|Rendirse
mate|大副指挥|大副指揮|Mate commands|航海士が指揮|Manda el segundo
battleHint|点击海面设定航向。舷炮只能射向两侧。|點擊海面設定航向。舷砲只能射向兩側。|Click the water to set a course. Broadsides only bear to either side.|海面を選んで針路を定める。舷側砲は左右にしか撃てない。|Pulsa el agua para fijar el rumbo. Las andanadas solo alcanzan a los lados.
reload|装填|裝填|Loading|装填|Recarga
result.won|获胜|獲勝|Victory|勝利|Victoria
result.lost|战败|戰敗|Defeat|敗北|Derrota
result.struck|战败降旗|戰敗降旗|Colors struck|降伏|Rendición
result.sunk|船沉了|船沉了|The ship is gone|沈没|El barco se hundió
result.parted|双方脱离|雙方脫離|Contact broken|離脱|Contacto roto
result.dusk|天黑后各自离去|天黑後各自離去|Night parted the ships|夜陰に紛れ別れた|La noche separó las naves
continue|继续|繼續|Continue|続ける|Continuar
note.arrived|{ship} 抵达{port}|{ship} 抵達{port}|{ship} reached {port}|{ship}が{port}に入港|{ship} llegó a {port}
note.waypoint|{ship} 到达航点|{ship} 到達航點|{ship} is at the waypoint|{ship}が針路点に到達|{ship} está en el punto fijado
note.aground|{ship} 触岸停住|{ship} 觸岸停住|{ship} touched ground|{ship}が座礁しかけた|{ship} tocó fondo
note.hungry|{ship}给养耗尽，船员开始病倒|{ship}給養耗盡，船員開始病倒|{ship} is out of stores and hands are falling sick|{ship}の糧食が尽き、船員が倒れ始めた|{ship} se quedó sin víveres y la tripulación enferma
note.foundered|{ship} 在风暴中沉没|{ship} 在風暴中沉沒|{ship} foundered in the gale|{ship}が荒天で沈没|{ship} se hundió en el temporal
note.rescued|你获救后抵达{port}|你獲救後抵達{port}|You were brought safe to {port}|救助され{port}に着いた|Te llevaron a salvo a {port}
note.turnedAway|{port}拒绝 {ship} 入港|{port}拒絕 {ship} 入港|{port} turned {ship} away|{port}が{ship}の入港を拒否|{port} rechazó al {ship}
note.passagePaid|委托方在{port}支付 {pay}|委託方在{port}支付 {pay}|The client paid {pay} at {port}|{port}で依頼主が{pay}を支払った|El cliente pagó {pay} en {port}
note.bounty|{port}支付剿匪赏金 {pay}|{port}支付剿匪賞金 {pay}|{port} paid a bounty of {pay}|{port}が賞金{pay}を支払った|{port} pagó una recompensa de {pay}
note.raid|海盗逼近 {ship}|海盜逼近 {ship}|Raiders are closing on {ship}|海賊が{ship}に接近|Corsarios se acercan al {ship}
note.battle|{ship}：{result}|{ship}：{result}|{ship}: {result}|{ship}：{result}|{ship}: {result}
note.suspended|{ship} 停止执行指令：{why}|{ship} 停止執行指令：{why}|{ship} stopped its orders: {why}|{ship}が命令を中断：{why}|{ship} detuvo sus órdenes: {why}
note.built|{port}的{work}完工|{port}的{work}完工|{work} finished at {port}|{port}の{work}が完成|{work}: obra terminada en {port}
note.arrears|薪资拖欠 {owed}|薪資拖欠 {owed}|Wages in arrears: {owed}|賃金の未払い {owed}|Pagas atrasadas: {owed}
note.accepted|接下前往{to}的委托|接下前往{to}的委託|Took on work for {to}|{to}行きの依頼を引き受けた|Aceptado un encargo para {to}
note.paid|委托完成，{port}支付 {pay}|委託完成，{port}支付 {pay}|Contract done. {port} paid {pay}|依頼達成。{port}で{pay}を受領|Encargo cumplido. {port} pagó {pay}
note.forfeit|委托失败，托运的货物已收回，{port}声望下降|委託失敗，託運的貨物已收回，{port}聲望下降|Contract failed. The shipper took back the sealed loads, and standing fell at {port}|依頼失敗。封印荷は荷主が引き取り、{port}での評判が下がった|Encargo fallido. El cargador recuperó los bultos sellados y baja la reputación en {port}
note.failed|委托失败，{port}声望下降|委託失敗，{port}聲望下降|Contract failed. Standing fell at {port}|依頼失敗。{port}での評判が下がった|Encargo fallido. Baja la reputación en {port}
note.found|新的见闻已记入日志|新的見聞已記入日誌|A new finding is in the journal|新たな発見を日誌に記した|Un nuevo hallazgo en el diario
note.hailed|{ship} 交换了各港行情|{ship} 交換了各港行情|{ship} shared its port news|{ship}と各港の情報を交換した|{ship} compartió noticias de los puertos
note.deal|与{rival}达成协议|與{rival}達成協議|Agreement made with {rival}|{rival}と合意した|Acuerdo con {rival}
note.refinanced|{rival}获得新的资金支持|{rival}獲得新的資金支持|{rival} found new backers|{rival}が新たな出資を得た|{rival} encontró nuevos socios
note.rivalShip|{rival}在{port}购入新船|{rival}在{port}購入新船|{rival} bought a ship at {port}|{rival}が{port}で船を購入|{rival} compró un barco en {port}
note.rivalSold|{rival}卖掉了一艘船|{rival}賣掉了一艘船|{rival} sold a ship|{rival}が船を手放した|{rival} vendió un barco
note.story|航海日志有了新记录|航海日誌有了新記錄|The journal has a new entry|日誌に新たな記録|Hay una nueva entrada en el diario
note.legend|夜里，水面上亮着一盏灯|夜裡，水面上亮著一盞燈|A light on the water, at night|夜の海に灯がひとつ|Una luz sobre el agua, de noche
j.begin|1550 年 3 月 1 日，扎拉。一条船，一小笔本钱，潮水正好。|1550 年 3 月 1 日，扎拉。一條船，一小筆本錢，潮水正好。|Zara, 1 March 1550. One ship, a little capital and a fair tide.|1550年3月1日、ザーラ。船一隻、わずかな元手、そしてよい潮。|Zara, 1 de marzo de 1550. Un barco, algo de capital y buena marea.
j.bought|在{port}购入 {ship}（{hull}）|在{port}購入 {ship}（{hull}）|Bought the {ship}, a {hull}, at {port}|{port}で{ship}（{hull}）を購入|Compra del {ship} ({hull}) en {port}
j.charter|取得科米萨特许状|取得科米薩特許狀|The charter of Comisa was signed|コミーザの特許状に署名|Se firmó la carta de Comisa
j.sunk|{ship} 在战斗中沉没|{ship} 在戰鬥中沉沒|The {ship} was sunk in action|{ship}が戦闘で沈没|El {ship} se hundió en combate
j.battle|{ship} 交战：{result}。货物得失 {loot}，赎金 {ransom}|{ship} 交戰：{result}。貨物得失 {loot}，贖金 {ransom}|{ship} in action: {result}. Cargo taken {loot}, ransom {ransom}|{ship}の交戦：{result}。奪取{loot}荷、身代金{ransom}|{ship} en combate: {result}. Carga tomada {loot}, rescate {ransom}
ending.savedLight|幸存者回家了，扎拉的灯又亮了。领航员每晚都会看它一眼。|倖存者回家了，扎拉的燈又亮了。領航員每晚都會看它一眼。|The survivors came home and Zara’s lantern burns again. The pilot looks at it every night.|生存者は帰り、ザーラの灯は再びともった。水先人は毎晩それを見上げる。|Los supervivientes volvieron y el farol de Zara arde de nuevo. El práctico lo mira cada noche.
ending.savedChart|幸存者回家了。航道的秘密却归了拉古萨，扎拉没有忘记。|倖存者回家了。航道的秘密卻歸了拉古薩，扎拉沒有忘記。|The survivors came home, but the channel now belongs to whoever paid Ragusa. Zara remembers.|生存者は帰った。だが水路の秘密はラグーザのものとなり、ザーラは忘れない。|Los supervivientes volvieron, pero el canal es de quien pague en Ragusa. Zara no olvida.
ending.lostLight|灯亮了，港口感谢你。没有人提起那批盐。|燈亮了，港口感謝你。沒有人提起那批鹽。|The lantern burns and the port thanks you. Nobody mentions the salt.|灯はともり、港は礼を言う。あの塩のことは誰も口にしない。|El farol arde y el puerto te lo agradece. Nadie menciona la sal.
ending.lostChart|你卖了盐，也卖了航道图。账目很清楚，海面很暗。|你賣了鹽，也賣了航道圖。帳目很清楚，海面很暗。|You sold the salt and the chart. The books are clear. The water is dark.|塩も海図も売った。帳簿は澄み、海は暗い。|Vendiste la sal y la carta. Las cuentas están claras. El agua, oscura.
j.legend|因科罗纳塔外又见一盏灯，低低贴着水面。没有船，也没有人应声。大副说是渔火，我没有争辩。|因科羅納塔外又見一盞燈，低低貼著水面。沒有船，也沒有人應聲。大副說是漁火，我沒有爭辯。|Off Incoronata, a light low on the water. No vessel, no answer to our hail. The mate says fishermen. I did not argue.|インコロナータ沖、水面すれすれに灯がひとつ。船影はなく、呼びかけに答えもない。航海士は漁火だと言う。私は言い返さなかった。|Frente a Incoronata, una luz a ras del agua. Ningún barco, ninguna respuesta. El segundo dice que son pescadores. No discutí.
story.title|失踪的运盐船队|失蹤的運鹽船隊|The missing salt convoy|消えた塩船団|El convoy de la sal
story.pilot|领航员安特拦住你：“三条运盐船从帕戈出发，早该到了。船主说是风暴，可那几天没有风。因科罗纳塔那边的水道我熟，替我去看一眼。”|領航員安特攔住你：「三條運鹽船從帕戈出發，早該到了。船主說是風暴，可那幾天沒有風。因科羅納塔那邊的水道我熟，替我去看一眼。」|The pilot Ante stops you on the quay. “Three salt boats out of Pago, long overdue. The owner says a gale took them. There was no gale. Look in the channel off Incoronata for me.”|水先人アンテが岸壁で呼び止める。「パーゴを出た塩船が三隻、とうに着いているはずだ。船主は嵐だと言うが、あの日は凪だった。インコロナータ沖の水路を見てきてくれ」|El práctico Ante te detiene en el muelle. «Tres barcas de sal salieron de Pago y no llegan. El dueño habla de un temporal. No hubo temporal. Mira por mí en el canal de Incoronata.»
story.wreck|礁石间卡着两条破船，盐把浅水染白了。九个人在岩上挥手。标示航道的木桩被人挪过，新断口还是干净的。船舱装不下人也装不下所有的盐，得选一样。|礁石間卡著兩條破船，鹽把淺水染白了。九個人在岩上揮手。標示航道的木樁被人挪過，新斷口還是乾淨的。船艙裝不下人也裝不下所有的鹽，得選一樣。|Two hulls lie broken in the skerries and salt has whitened the shallows. Nine people wave from the rocks. The channel marker has been moved, its cut end still clean. There is time to load the people or the salt before the tide turns.|岩礁に二隻が砕け、塩で浅瀬が白い。岩の上で九人が手を振っている。水路の標柱は動かされ、切り口はまだ新しい。潮が変わる前に積めるのは、人か塩のどちらかだ。|Dos cascos yacen rotos entre los islotes y la sal blanquea el bajío. Nueve personas hacen señas desde las rocas. Alguien movió la baliza: el corte aún está limpio. Antes de que cambie la marea puedes cargar a la gente o la sal.
story.witness|获救的水手说：“那晚岸上有灯，和扎拉的一模一样，我们就照着开。”名单上写着买主：斯帕拉托的一个船具商，在船沉之前就已经付了盐钱。|獲救的水手說：「那晚岸上有燈，和扎拉的一模一樣，我們就照著開。」名單上寫著買主：斯帕拉托的一個船具商，在船沉之前就已經付了鹽錢。|A rescued sailor says, “There was a light ashore, just like Zara’s. We steered by it.” The manifest names a buyer, a chandler in Spalato, who had sold the salt on before the boats were lost.|救われた水夫が言う。「陸に灯があった。ザーラのとそっくりで、それを頼りに舵を取った」。積荷目録の買い手はスパラトの船具商。船が沈む前に、塩はもう転売されていた。|Un marinero rescatado dice: «Había una luz en tierra, igual que la de Zara. Nos guiamos por ella». El manifiesto nombra al comprador, un proveedor de Espalato que ya había revendido la sal antes del naufragio.
story.manifest|安特看着你舱里的盐，什么也没说。渔民第二天才把人接回来，少了两个。名单上写着买主：斯帕拉托的一个船具商，在船沉之前就已经付了盐钱。|安特看著你艙裡的鹽，什麼也沒說。漁民第二天才把人接回來，少了兩個。名單上寫著買主：斯帕拉托的一個船具商，在船沉之前就已經付了鹽錢。|Ante looks at the salt in your hold and says nothing. Fishermen brought the people in a day later, two fewer than nine. The manifest names a buyer, a chandler in Spalato, who had sold the salt on before the boats were lost.|アンテは船倉の塩を見て何も言わない。漁師が人々を連れ帰ったのは翌日、九人が七人になっていた。積荷目録の買い手はスパラトの船具商。船が沈む前に、塩はもう転売されていた。|Ante mira la sal de tu bodega y calla. Los pescadores trajeron a la gente un día después: eran nueve y volvieron siete. El manifiesto nombra al comprador, un proveedor de Espalato que ya había revendido la sal antes del naufragio.
story.chandler|船具商擦着一盏灯，灯罩是扎拉的样式。“旧货，”他说，“账本？账本可以看，看你怎么问。”|船具商擦著一盞燈，燈罩是扎拉的樣式。「舊貨，」他說，「帳本？帳本可以看，看你怎麼問。」|The chandler is polishing a lantern with a Zara hood. “Old stock,” he says. “The ledger? That depends on how you ask.”|船具商が灯籠を磨いている。笠はザーラの造りだ。「古物ですよ。帳簿ですか？それは頼み方次第で」|El proveedor limpia un farol con pantalla de Zara. «Género viejo», dice. «¿El libro de cuentas? Depende de cómo lo pidas.»
story.lantern|证据都在你手里：假灯、账本、挪走的木桩，还有一条没人登记的深水道。安特说：“给我十六件木材、四件铁，我把灯和木桩重新立起来，水道公开给所有人。”拉古萨的制图师则愿意出 650 买下它。|證據都在你手裡：假燈、帳本、挪走的木樁，還有一條沒人登記的深水道。安特說：「給我十六件木材、四件鐵，我把燈和木樁重新立起來，水道公開給所有人。」拉古薩的製圖師則願意出 650 買下它。|You hold it all now: the false light, the ledger, the moved marker and a deep channel nobody has charted. Ante says, “Sixteen timber and four iron, and I will raise the lantern and open the channel to everyone.” A mapmaker in Ragusa would pay 650 to keep it private.|すべて揃った。偽の灯、帳簿、動かされた標柱、そして誰も記していない深い水路。アンテは言う。「木材16と鉄4があれば灯を立て直し、水路を皆に開く」。ラグーザの地図師なら、秘密のまま650で買う。|Ya lo tienes todo: la luz falsa, el libro, la baliza movida y un canal profundo que nadie ha cartografiado. Ante dice: «Con dieciséis de madera y cuatro de hierro levanto el farol y abro el canal a todos». Un cartógrafo de Ragusa pagaría 650 por guardarlo en secreto.
story.chart|制图师把手按在你的草图上。“六百五十。这条水道从此不存在，除了付钱的人。”扎拉还在等木材和铁。|製圖師把手按在你的草圖上。「六百五十。這條水道從此不存在，除了付錢的人。」扎拉還在等木材和鐵。|The mapmaker rests a hand on your sketch. “Six hundred and fifty. After that the channel does not exist, except for those who pay.” Zara is still waiting for timber and iron.|地図師が下図に手を置く。「六百五十。以後この水路は、金を払う者のほかには存在しない」。ザーラはまだ木材と鉄を待っている。|El cartógrafo apoya la mano en tu croquis. «Seiscientos cincuenta. Después el canal no existe, salvo para quien pague.» Zara sigue esperando la madera y el hierro.
do.promise|答应去看看|答應去看看|Promise to look|見てくると約束する|Prometer que mirarás
do.rescue|把人接上船|把人接上船|Take the people aboard|人を乗せる|Subir a la gente
do.salvage|打捞盐货|打撈鹽貨|Salvage the salt|塩を引き揚げる|Rescatar la sal
do.follow|去斯帕拉托查账|去斯帕拉托查帳|Follow the ledger to Spalato|スパラトへ帳簿を追う|Seguir la pista a Espalato
do.ledger|花 90 买下账本|花 90 買下帳本|Buy the ledger for 90|90で帳簿を買う|Comprar el libro por 90
do.threaten|威胁把灯交给总督|威脅把燈交給總督|Threaten to show the lantern to the count|灯籠を総督に突き出すと脅す|Amenazar con llevar el farol al conde
do.light|交出木材与铁，重立灯塔|交出木材與鐵，重立燈塔|Give the timber and iron and raise the light|木材と鉄を渡し灯を立てる|Entregar madera y hierro y alzar la luz
do.chart|卖掉航道图 +650|賣掉航道圖 +650|Sell the channel chart +650|水路図を売る +650|Vender la carta del canal +650
buildThen|开工 −{n}，材料另约 −{more}|開工 −{n}，材料另約 −{more}|Begin work −{n}, then about −{more} for materials|着工 −{n}、資材に約 −{more}|Empezar obra −{n}; luego unos −{more} en materiales
later.note|以后可以在“委托”里再谈|以後可以在「委託」裡再談|You can take this up again under Contracts|あとで「依頼」からまた話せる|Puedes retomarlo en Encargos
do.later|稍后再说|稍後再說|Not now|今はやめておく|Ahora no
goal.0|去扎拉码头听听领航员的消息。|去扎拉碼頭聽聽領航員的消息。|Hear what the pilot at Zara has to say.|ザーラの岸壁で水先人の話を聞く。|Escucha al práctico de Zara.
goal.1|到因科罗纳塔外的水道搜寻，海图上有标记。|到因科羅納塔外的水道搜尋，海圖上有標記。|Search the channel off Incoronata. It is marked on the chart.|インコロナータ沖の水路を探す。海図に印がある。|Busca en el canal de Incoronata. Está marcado en la carta.
goal.2|回扎拉报信。|回扎拉報信。|Return to Zara with the news.|ザーラへ戻って知らせる。|Vuelve a Zara con la noticia.
goal.3|去斯帕拉托找那个船具商。|去斯帕拉托找那個船具商。|Find the chandler in Spalato.|スパラトの船具商を訪ねる。|Busca al proveedor en Espalato.
goal.4|带 16 木材、4 铁到扎拉，或去拉古萨卖图。|帶 16 木材、4 鐵到扎拉，或去拉古薩賣圖。|Bring 16 timber and 4 iron to Zara, or sell the chart in Ragusa.|木材16・鉄4をザーラへ。またはラグーザで海図を売る。|Lleva 16 de madera y 4 de hierro a Zara, o vende la carta en Ragusa.
language|语言|語言|Language|言語|Idioma
music|音乐|音樂|Music|音楽|Música
effects|音效|音效|Sounds|効果音|Sonidos
volume|总音量|總音量|Master volume|全体音量|Volumen general
away|离开游戏时|離開遊戲時|While you are away|離席中|Mientras no estás
away.paused|世界暂停|世界暫停|The world stops|世界は止まる|El mundo se detiene
away.guarded|继续运转，遇到需要你决定的事即停|繼續運轉，遇到需要你決定的事即停|The world runs until something needs you|判断が必要になるまで進む|El mundo sigue hasta que algo te necesite
away.delegated|继续运转，由大副处置突发情况|繼續運轉，由大副處置突發情況|The world runs and the mate decides|進み続け、判断は航海士に任せる|El mundo sigue y decide el segundo
awayRate|离开 1 分钟等于航海 1 小时，最多 30 天。|離開 1 分鐘等於航海 1 小時，最多 30 天。|One minute away is one hour at sea, up to 30 days.|離席1分で航海1時間、最長30日。|Un minuto fuera es una hora en el mar, hasta 30 días.
export|导出存档|匯出存檔|Export save|書き出す|Exportar partida
import|导入存档|匯入存檔|Import save|読み込む|Importar partida
restart|重新开始|重新開始|New game|最初から|Nueva partida
restartSure|放弃当前航程并重新开始？|放棄當前航程並重新開始？|Abandon this voyage and begin again?|現在の航海を捨てて最初から始めますか？|¿Abandonar esta partida y empezar de nuevo?
saved|已自动保存|已自動儲存|Saved automatically|自動保存済み|Guardado automático
readonly|另一个标签页正在运行这局游戏，此页不会保存。|另一個分頁正在執行這局遊戲，此頁不會儲存。|This game is open in another tab. This one will not save.|別のタブで実行中のため、このタブは保存しません。|La partida está abierta en otra pestaña. Esta no guardará.
saveFail|无法保存：{why}|無法儲存：{why}|Could not save: {why}|保存できません：{why}|No se pudo guardar: {why}
importFail|存档无效：{why}|存檔無效：{why}|That save is not valid: {why}|セーブが無効です：{why}|Partida no válida: {why}
recovered|最新存档损坏，已恢复上一份。|最新存檔損壞，已恢復上一份。|The latest save was damaged. The previous one was restored.|最新のセーブが破損していたため一つ前を復元しました。|La última partida estaba dañada. Se recuperó la anterior.
back|欢迎回来|歡迎回來|Welcome back|おかえりなさい|Bienvenido de nuevo
backText|世界前进了 {done}。|世界前進了 {done}。|The world moved on by {done}.|世界は{done}進んだ。|El mundo avanzó {done}.
backStop|有事需要你决定，其余 {left} 未推进。|有事需要你決定，其餘 {left} 未推進。|Something needs you. The remaining {left} did not pass.|判断が必要なため、残り{left}は進んでいない。|Algo te necesita. Los {left} restantes no pasaron.
backCash|资金变化|資金變化|Treasury|資金の増減|Caja
model|对手谈判模型（可选）|對手談判模型（可選）|Rival conversation model (optional)|競合の会話モデル（任意）|Modelo para rivales (opcional)
modelNote|默认离线规则。可为每位对手指定兼容 OpenAI 接口的地址。密钥只保留在本标签页，不写入存档。|預設離線規則。可為每位對手指定相容 OpenAI 介面的位址。金鑰只保留在本分頁，不寫入存檔。|House rules work offline. Any rival can use an OpenAI-compatible address instead. The key stays in this tab and never enters a save.|既定は通信不要の通常ルール。各競合にOpenAI互換の接続先を指定できる。鍵はこのタブだけに保持し、セーブには含めない。|Las reglas normales funcionan sin conexión. Cada rival puede usar una dirección compatible con OpenAI. La clave queda en esta pestaña y nunca entra en la partida.
model.url|接口地址|介面位址|Address|接続先|Dirección
model.name|模型名|模型名|Model name|モデル名|Modelo
model.key|密钥|金鑰|Key|鍵|Clave
model.limit|每次会话最多请求|每次工作階段最多請求|Most requests per session|1回の上限回数|Máximo de consultas por sesión
help|拖动平移，滚轮或双指缩放。空格暂停，1–3 变速，M 海图，Esc 关闭。|拖動平移，滾輪或雙指縮放。空白鍵暫停，1–3 變速，M 海圖，Esc 關閉。|Drag to pan, scroll or pinch to zoom. Space pauses, 1–3 set the pace, M opens the chart, Esc closes.|ドラッグで移動、ホイールかピンチで拡大縮小。空白キーで停止、1〜3で速度、Mで海図、Escで閉じる。|Arrastra para mover y usa la rueda o pellizca para ampliar. Espacio pausa, 1–3 cambian el ritmo, M abre la carta, Esc cierra.
noWebgl|无法启动 3D 画面。请使用支持 WebGL 2 的浏览器，并打开硬件加速。|無法啟動 3D 畫面。請使用支援 WebGL 2 的瀏覽器，並開啟硬體加速。|The 3D view could not start. Use a browser with WebGL 2 and turn on hardware acceleration.|3D表示を開始できません。WebGL 2対応のブラウザーを使い、ハードウェアアクセラレーションを有効にしてください。|La vista 3D no pudo iniciarse. Usa un navegador con WebGL 2 y activa la aceleración por hardware.
intro|买下便宜的，运到缺它的地方。扎拉盛产海盐和咸鱼，对岸的安科纳都缺。|買下便宜的，運到缺它的地方。扎拉盛產海鹽和鹹魚，對岸的安科納都缺。|Buy what is cheap and carry it where it is short. Zara has salt and fish to spare. Ancona, across the water, lacks both.|安い物を買い、足りない港へ運ぼう。ザーラは塩と塩漬け魚が豊富で、対岸のアンコーナはどちらも足りない。|Compra lo barato y llévalo donde falta. A Zara le sobran sal y pescado. A Ancona, al otro lado, le faltan ambos.
begin|开始|開始|Begin|始める|Empezar
e.cash|钱不够|錢不夠|Not enough money|資金不足|No hay dinero suficiente
job.room|封好的货要占 {n} 舱位，现在空 {free}|封好的貨要佔 {n} 艙位，現在空 {free}|Takes {n} of the hold. {free} is free now|船倉を{n}使う。今の空きは{free}|Ocupa {n} de la bodega. Ahora hay {free} libres
e.room|货舱空间不足|貨艙空間不足|Not enough room|積載余地がない|No hay espacio suficiente
e.stock|市场存货不足|市場存貨不足|The market has too little|在庫が足りない|El mercado no tiene tanto
e.goods|货物不符合要求|貨物不符合要求|The cargo does not match|積荷の条件が合わない|La carga no cumple lo pedido
e.handling|装卸还没结束|裝卸還沒結束|Cargo is still being worked|荷役が終わっていない|Aún se está cargando
e.lantern|旗舰或仓库中需有 16 木材和 4 铁|旗艦或倉庫中需有 16 木材和 4 鐵|You need 16 timber and 4 iron aboard or in store|旗艦か倉庫に木材16と鉄4が必要|Necesitas 16 de madera y 4 de hierro a bordo o en almacén
e.refused|这座港口不欢迎你|這座港口不歡迎你|This port will not have you|この港はあなたを拒んでいる|Este puerto no te admite
e.noRoute|此船吃水太深，没有可行航路|此船吃水太深，沒有可行航路|No route deep enough for this ship|この船が通れる航路がない|No hay ruta con calado para este barco
e.busy|请先完成现有安排|請先完成現有安排|Finish what you have in hand first|先に今の用件を済ませよう|Termina antes lo que tienes entre manos
e.far|距离太远|距離太遠|Too far away|遠すぎる|Demasiado lejos
e.silent|对方没有回应|對方沒有回應|They do not answer|応答がない|No responden
e.standing|声望不足|聲望不足|Your standing is too low|評判が足りない|Tu reputación no basta
e.ordered|此船正在执行航线指令|此船正在執行航線指令|This ship is under standing orders|この船は航路命令を遂行中|Este barco sigue órdenes de ruta
e.other|现在做不到|現在做不到|That cannot be done now|今はできない|Ahora no es posible
${world}${sea}
${harbor}${war}${waters}${houses}${company}${labor}${contenders}${shared}
${lands}
${shores}
${people}${center}`.trim().split('\n').map(line=>line.split('|'))
export const catalog=Object.fromEntries(Object.keys(languages).map((lang,i)=>[lang,Object.fromEntries(rows.map(r=>[r[0],r[i+1]]))]))
export const malformed=rows.filter(r=>r.length!==6).map(r=>r[0])
export const speaker=lang=>voice(catalog[lang])
