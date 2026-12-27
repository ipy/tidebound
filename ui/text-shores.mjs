// Founding a town, then shores, their peoples, rivers and the places that later grew there. Columns: zh-Hans | zh-Hant | en | ja | es
export const shores=`e.noShore|这里没有可以下锚建城的岸|這裡沒有可以下錨建城的岸|No shore here would take a town|町を築ける岸がない|Ninguna orilla de aquí admite una ciudad
e.crowded|离另一座城太近|離另一座城太近|Another town stands too near|別の町が近すぎる|Hay otra ciudad demasiado cerca
e.towns|海上的新城已经够多了|海上的新城已經夠多了|The seas hold as many new towns as they can feed|これ以上の新しい町は養えない|Los mares no pueden mantener más ciudades nuevas
e.frozen|这里几乎整年封冻|這裡幾乎整年封凍|Ice shuts this water nearly all year|ほぼ一年中凍っている|El hielo cierra estas aguas casi todo el año
e.atSea|先驶到海上|先駛到海上|Put to sea first|まず海へ出よう|Hazte primero a la mar
e.survey|先派人勘察这片海岸|先派人勘察這片海岸|Survey the shore first|先に岸を調べよう|Reconoce antes la costa
e.leave|先取得这片海岸主人的许可|先取得這片海岸主人的許可|Get leave from the holders of this shore first|先にこの岸の主の許しを得よう|Pide antes permiso a los dueños de esta costa
e.crown|到该国的港口去请求|到該國的港口去請求|Ask in one of that crown's ports|その国の港で願い出よう|Pídelo en un puerto de esa corona
e.gone|这件事已经办妥|這件事已經辦妥|That is already done|それはもう済んでいる|Eso ya está hecho
e.settlers|船上的移民还不够|船上的移民還不夠|There are not enough settlers aboard|移民が足りない|Faltan colonos a bordo
e.name|城名要有二到二十四个字符，且未被使用|城名要有二到二十四個字元，且未被使用|A name needs 2 to 24 characters and must be new|名は2〜24文字で、まだ使われていないもの|El nombre necesita de 2 a 24 caracteres y ser nuevo
e.timber|木材不够|木材不夠|Not enough timber|木材が足りない|No hay madera suficiente
found.survey|勘察海岸|勘察海岸|Survey this shore|この岸を調べる|Reconocer esta costa
found.at|测量员已经上岸，还需 {n}。|測量員已經上岸，還需 {n}。|The surveyors are ashore for another {n}.|測量の一行が上陸中。あと{n}。|Los agrimensores siguen en tierra {n} más.
found.open|海岸报告|海岸報告|The shore|岸の報告|La costa
found.known|勘察过的海岸|勘察過的海岸|Surveyed shores|調べた岸|Costas reconocidas
found.steer|驶向此地|駛向此地|Steer here|ここへ向かう|Poner rumbo aquí
found.holder|属于{flag}|屬於{flag}|Held by {flag}|{flag}の領分|En poder de {flag}
found.folk|{who}的家园|{who}的家園|Home of the {who}|{who}の地|Tierra de {who}
found.claim|{flag}也自称拥有此地。|{flag}也自稱擁有此地。|{flag} claims it as well.|{flag}も領有を唱えている。|{flag} también la reclama.
found.empty|无人居住|無人居住|Nobody lives here|住む者はいない|Nadie vive aquí
found.shelter|避风|避風|Shelter|風よけ|Abrigo
found.water|淡水|淡水|Fresh water|真水|Agua dulce
found.soil|土壤|土壤|Soil|土|Suelo
found.wood|林木|林木|Timber|森|Bosque
found.health|水土|水土|Health|気候|Salubridad
found.goods|出产|出產|The land gives|土地の恵み|La tierra da
found.river|{river}在此入海，内陆的货物会顺流而下。|{river}在此入海，內陸的貨物會順流而下。|The {river} meets the sea here and carries the inland trade down.|ここで海に注ぐ{river}が、内陸の荷を運んでくる。|Aquí desemboca el {river}, que trae el comercio del interior.
found.ice|每年约有 {n} 天封冻。|每年約有 {n} 天封凍。|Ice shuts it for about {n} days a year.|年に約{n}日は氷に閉ざされる。|El hielo la cierra unos {n} días al año.
found.near|附近有 {n} 座港口可以来往。|附近有 {n} 座港口可以來往。|{n} ports lie near enough to trade with.|近くに取引できる港が{n}つある。|Hay {n} puertos cerca con los que comerciar.
found.most|若经营得当，可住约 {n} 人。|若經營得當，可住約 {n} 人。|Well kept, it could hold about {n} people.|よく治めれば約{n}人が暮らせる。|Bien llevada, podría albergar a unas {n} personas.
found.askCrown|{flag}要 {n} 杜卡特，并要求你在其港口声望达到 {s}。|{flag}要 {n} 杜卡特，並要求你在其港口聲望達到 {s}。|{flag} asks {n} ducats, and a standing of {s} in the port where you ask.|{flag}は{n}ドゥカートと、願い出る港での評判{s}を求める。|{flag} pide {n} ducados y una reputación de {s} en el puerto donde lo solicites.
found.askFolk|{who}愿意让出一处海岸，换取：{goods}。|{who}願意讓出一處海岸，換取：{goods}。|The {who} would share the shore for {goods}.|{who}は次の品と引き換えに岸を分けるという。{goods}。|{who}: compartirían la costa a cambio de {goods}.
found.pay|献上礼物，订立约定|獻上禮物，訂立約定|Give the goods and make terms|品を贈り、約を結ぶ|Entregar los bienes y pactar
found.buy|请求特许 −{n}|請求特許 −{n}|Ask for a grant −{n}|勅許を願う −{n}|Pedir la concesión −{n}
found.leave|此地可以建城，许可至 {date}。|此地可以建城，許可至 {date}。|You may settle here until {date}.|{date}まで、ここに町を築ける。|Puedes poblar aquí hasta el {date}.
found.need|登陆所需|登陸所需|For the landing|上陸に要るもの|Para el desembarco
found.settlers|移民|移民|Settlers|移民|Colonos
found.how|移民在信任你的港口上船，每四人占一格货舱。|移民在信任你的港口上船，每四人佔一格貨艙。|Settlers come aboard in any port that trusts you. Four take the room of one load.|移民は、信頼のある港で乗り込む。四人で荷一つ分の場所をとる。|Los colonos embarcan en cualquier puerto que confíe en ti. Cuatro ocupan lo que una carga.
found.name|城名|城名|Name of the town|町の名|Nombre de la ciudad
found.first|最先经营|最先經營|First trade|最初の生業|Primer oficio
found.do|在此建城|在此建城|Found the town|町を築く|Fundar la ciudad
found.board|移民|移民|Settlers|移民|Colonos
found.boardLine|船上 {n} 人。此地还有 {free} 人愿意出海谋生。|船上 {n} 人。此地還有 {free} 人願意出海謀生。|{n} aboard. {free} more here would try a new shore.|{n}人が乗船中。ここではあと{free}人が新天地を望む。|{n} a bordo. Aquí {free} más probarían una costa nueva.
found.take|接 {n} 人上船 −{cost}|接 {n} 人上船 −{cost}|Take {n} aboard −{cost}|{n}人を乗せる −{cost}|Embarcar {n} −{cost}
found.put|让 {n} 人下船|讓 {n} 人下船|Put {n} ashore|{n}人を降ろす|Desembarcar {n}
town.title|这座城|這座城|The settlement|この町|La colonia
town.room|按现在的经营，约能住 {n} 人，此地最多 {most} 人。|按現在的經營，約能住 {n} 人，此地最多 {most} 人。|As it stands it has a living for about {n}. The place could hold {most}.|今のままなら約{n}人が暮らせる。土地の限りは{most}人。|Tal como está, da para vivir a unas {n} personas. El lugar admite {most}.
town.bread|存粮可吃 {n} 天。|存糧可吃 {n} 天。|There is grain for {n} days.|穀物は{n}日分ある。|Hay grano para {n} días.
town.fund|每周资助移民|每週資助移民|Passages paid each week|毎週の渡航費|Pasajes pagados cada semana
town.fundNote|有粮有屋，才会有人来。上周来了 {n} 人。|有糧有屋，才會有人來。上週來了 {n} 人。|They come only to bread and a roof. {n} came last week.|パンと屋根があれば人は来る。先週は{n}人。|Solo vienen si hay pan y techo. La semana pasada llegaron {n}.
town.open|开辟{good} −{n}|開闢{good} −{n}|Open {good} −{n}|{good}を始める −{n}|Abrir {good} −{n}
town.openNote|每开一业，另需十四份木材和三十五天。|每開一業，另需十四份木材和三十五天。|Each new trade also takes 14 timber and 35 days.|新しい生業には木材14と35日も要る。|Cada oficio nuevo exige además 14 de madera y 35 días.
town.opening|{good}正在开辟，{date}完成。|{good}正在開闢，{date}完成。|{good} is being opened, ready {date}.|{good}を準備中。{date}に整う。|Se está abriendo {good}, lista el {date}.
town.claim|{flag}自称拥有此地，随时可能派船来。|{flag}自稱擁有此地，隨時可能派船來。|{flag} claims this shore and may send ships.|{flag}がこの岸の領有を唱え、船を送るかもしれない。|{flag} reclama esta costa y puede enviar barcos.
note.surveyed|{shore}勘察完毕|{shore}勘察完畢|The survey of {shore} is done|{shore}の調査が終わった|Terminado el reconocimiento de {shore}
note.grantedCrown|{flag}准许你在{shore}建城|{flag}准許你在{shore}建城|{flag} grants you a town on this shore: {shore}|{flag}が{shore}に町を築くことを許した|{flag} te concede una ciudad en {shore}
note.grantedFolk|{who}同意你在{shore}建城|{who}同意你在{shore}建城|Terms are made with the {who} for a town: {shore}|{who}が{shore}に町を築くことを認めた|Pacto con {who} para una ciudad en {shore}
note.founded|{port}建成，{shore}|{port}建成，{shore}|{port} is founded, {shore}|{port}を築いた。{shore}|Fundada {port}, {shore}
note.laterName|后来的{place}就在{port}这里|後來的{place}就在{port}這裡|Where {port} stands, {place} would one day rise|{port}の地には、のちに{place}が栄える|Donde está {port} se alzaría un día {place}
note.openedGood|{port}开始出产{good}|{port}開始出產{good}|{port} has begun to yield {good}|{port}で{good}がとれ始めた|{port} empieza a dar {good}
note.bread|{port}的存粮只够 {n} 天|{port}的存糧只夠 {n} 天|{port} has grain for only {n} days|{port}の穀物はあと{n}日分しかない|{port} solo tiene grano para {n} días
note.claimed|{flag}要求收回{port}|{flag}要求收回{port}|{flag} lays claim to {port}|{flag}が{port}の領有を主張した|{flag} reclama {port}
newname.0|圣马可新城|聖馬可新城|San Marco Nuovo|サン・マルコ・ヌオーヴォ|San Marco Nuevo
newname.1|新港|新港|Porto Nuovo|ポルト・ヌオーヴォ|Puerto Nuevo
newname.2|圣玛尔塔|聖瑪爾塔|Santa Marta|サンタ・マルタ|Santa Marta
newname.3|顺风湾|順風灣|Buonvento|ブオンヴェント|Buenviento
newname.4|圣尼古拉|聖尼古拉|San Nicolò|サン・ニコロ|San Nicolás
newname.5|晨星港|晨星港|Stella Maris|ステラ・マリス|Stella Maris
newname.6|圣露西亚|聖露西亞|Santa Lucia|サンタ・ルチア|Santa Lucía
newname.7|希望港|希望港|Speranza|スペランツァ|Esperanza
newname.8|圣特奥多罗|聖特奧多羅|San Teodoro|サン・テオドーロ|San Teodoro
newname.9|金岸|金岸|Riva d'Oro|リーヴァ・ドーロ|Ribera de Oro
newname.10|圣克莱门特|聖克萊門特|San Clemente|サン・クレメンテ|San Clemente
newname.11|静泊|靜泊|Portoquieto|ポルトクイエート|Puerto Quieto
shore.istria|伊斯特拉|伊斯特拉|Istria|イストリア|Istria
shore.veneto|威尼斯潟湖沿岸|威尼斯潟湖沿岸|Shore of the Venetian lagoon|ヴェネツィア潟の岸|Costa de la laguna de Venecia
shore.friuli|弗留利海岸|弗留利海岸|Coast of Friuli|フリウリ海岸|Costa de Friuli
shore.croatia|克罗地亚沿海|克羅埃西亞沿海|Croatian littoral|クロアチア沿岸|Litoral croata
shore.ragusan|拉古萨海岸|拉古薩海岸|Shore of Ragusa|ラグーザ海岸|Costa de Ragusa
shore.dalmatia|达尔马提亚|達爾馬提亞|Dalmatia|ダルマチア|Dalmacia
shore.albania|阿尔巴尼亚|阿爾巴尼亞|Albania|アルバニア|Albania
shore.puglia|普利亚|普利亞|Apulia|プーリア|Apulia
shore.abruzzo|阿布鲁佐|阿布魯佐|Abruzzo|アブルッツォ|Abruzos
shore.marche|马尔凯与罗马涅|馬爾凱與羅馬涅|The Marches and Romagna|マルケとロマーニャ|Las Marcas y Romaña
shore.crete|克里特|克里特|Crete|クレタ|Creta
shore.cyprus|塞浦路斯|塞普勒斯|Cyprus|キプロス|Chipre
shore.morea|希腊大陆与摩里亚|希臘大陸與摩里亞|Greece and the Morea|ギリシアとモレア|Grecia y Morea
shore.islands|爱琴群岛|愛琴群島|Aegean islands|エーゲ海の島々|Islas del Egeo
shore.anatolia|安纳托利亚南岸与西岸|安納托利亞南岸與西岸|Anatolia|アナトリア|Anatolia
shore.levant|黎凡特海岸|黎凡特海岸|Coast of the Levant|レヴァント海岸|Costa de Levante
shore.egypt|埃及海岸|埃及海岸|Coast of Egypt|エジプト海岸|Costa de Egipto
shore.tripolitania|的黎波里塔尼亚与昔兰尼加|的黎波里塔尼亞與昔蘭尼加|Tripolitania and Cyrenaica|トリポリタニアとキレナイカ|Tripolitania y Cirenaica
shore.tunisia|伊弗里基亚|伊弗裡基亞|Ifriqiya|イフリーキヤ|Ifriqiya
shore.barbary|巴巴里海岸|巴巴里海岸|Barbary Coast|バルバリア海岸|Costa de Berbería
shore.sicily|西西里|西西里|Sicily|シチリア|Sicilia
shore.sardinia|撒丁|撒丁|Sardinia|サルデーニャ|Cerdeña
shore.corsica|科西嘉|科西嘉|Corsica|コルシカ|Córcega
shore.balearics|巴利阿里群岛|巴利阿里群島|Balearic Islands|バレアレス諸島|Islas Baleares
shore.regno|坎帕尼亚与卡拉布里亚|坎帕尼亞與卡拉布里亞|Campania and Calabria|カンパニアとカラブリア|Campania y Calabria
shore.latium|拉齐奥海岸|拉齊奧海岸|Coast of Latium|ラツィオ海岸|Costa del Lacio
shore.tuscany|托斯卡纳海岸|托斯卡納海岸|Coast of Tuscany|トスカーナ海岸|Costa de Toscana
shore.liguria|利古里亚|利古里亞|Liguria|リグーリア|Liguria
shore.provence|普罗旺斯与朗格多克|普羅旺斯與朗格多克|Provence and Languedoc|プロヴァンスとラングドック|Provenza y Languedoc
shore.iberia|西班牙地中海岸|西班牙地中海岸|Coast of Spain|スペイン海岸|Costa de España
shore.galicia|加利西亚与坎塔布里亚|加利西亞與坎塔布里亞|Galicia and Cantabria|ガリシアとカンタブリア|Galicia y Cantabria
shore.lusitania|葡萄牙海岸|葡萄牙海岸|Coast of Portugal|ポルトガル海岸|Costa de Portugal
shore.morocco|摩洛哥大西洋岸|摩洛哥大西洋岸|Atlantic coast of Morocco|モロッコ大西洋岸|Costa atlántica de Marruecos
shore.crimea|克里米亚|克里米亞|Crimea|クリミア|Crimea
shore.rumelia|鲁米利亚的黑海岸|魯米利亞的黑海岸|Black Sea shore of Rumelia|ルメリアの黒海岸|Costa de Rumelia
shore.pontus|本都海岸|本都海岸|Pontic coast|ポントス海岸|Costa del Ponto
shore.circassia|切尔克西亚|切爾克西亞|Circassia|チェルケシア|Circasia
shore.canaries|加那利群岛|加那利群島|Canary Islands|カナリア諸島|Islas Canarias
shore.madeira|马德拉|馬德拉|Madeira|マデイラ|Madeira
shore.azores|亚速尔群岛|亞速爾群島|Azores|アゾレス諸島|Azores
shore.caboverde|佛得角群岛|維德角群島|Cape Verde Islands|カーボヴェルデ諸島|Islas de Cabo Verde
shore.iceland|冰岛与法罗群岛|冰島與法羅群島|Iceland and the Faroes|アイスランドとフェロー諸島|Islandia y las Feroe
shore.aquitaine|法国西海岸|法國西海岸|Western France|フランス西岸|Costa oeste de Francia
shore.scotland|苏格兰|蘇格蘭|Scotland|スコットランド|Escocia
shore.ireland|爱尔兰|愛爾蘭|Ireland|アイルランド|Irlanda
shore.england|英格兰海岸|英格蘭海岸|Coast of England|イングランド海岸|Costa de Inglaterra
shore.picardy|诺曼底与皮卡第|諾曼底與皮卡第|Normandy and Picardy|ノルマンディーとピカルディー|Normandía y Picardía
shore.holland|荷兰与弗里西亚|荷蘭與弗裡西亞|Holland and Frisia|ホラントとフリースラント|Holanda y Frisia
shore.jutland|日德兰与丹麦诸岛|日德蘭與丹麥諸島|Jutland and the Danish isles|ユトランドとデンマーク諸島|Jutlandia y las islas danesas
shore.norway|挪威海岸|挪威海岸|Coast of Norway|ノルウェー海岸|Costa de Noruega
shore.prussia|波美拉尼亚与普鲁士|波美拉尼亞與普魯士|Pomerania and Prussia|ポメラニアとプロイセン|Pomerania y Prusia
shore.livonia|利沃尼亚|利沃尼亞|Livonia|リヴォニア|Livonia
shore.sweden|瑞典与芬兰|瑞典與芬蘭|Sweden and Finland|スウェーデンとフィンランド|Suecia y Finlandia
shore.pomorye|白海沿岸|白海沿岸|White Sea coast|白海沿岸|Costa del mar Blanco
shore.nenets|极北苔原海岸|極北苔原海岸|Tundra coast|ツンドラの海岸|Costa de la tundra
shore.helena|南大西洋孤岛|南大西洋孤島|A lone island of the South Atlantic|南大西洋の孤島|Una isla sola del Atlántico Sur
shore.southern|南方荒岛|南方荒島|A bare island of the far south|最果ての南の島|Una isla desnuda del lejano sur
shore.mascarenes|马斯克林群岛|馬斯克林群島|Mascarene Islands|マスカリン諸島|Islas Mascareñas
shore.falklands|福克兰群岛|福克蘭群島|Falkland Islands|フォークランド諸島|Islas Malvinas
shore.fernandez|胡安费尔南德斯群岛|胡安費爾南德斯群島|Juan Fernández Islands|フアン・フェルナンデス諸島|Islas de Juan Fernández
shore.galapagos|加拉帕戈斯群岛|加拉帕戈斯群島|Galápagos Islands|ガラパゴス諸島|Islas Galápagos
shore.bahamas|巴哈马群岛|巴哈馬群島|Bahama Islands|バハマ諸島|Islas Bahamas
shore.sahara|撒哈拉海岸|撒哈拉海岸|Sahara coast|サハラ海岸|Costa del Sáhara
shore.senegambia|塞内冈比亚|塞內甘比亞|Senegambia|セネガンビア|Senegambia
shore.guinearivers|上几内亚诸河|上幾內亞諸河|Rivers of Upper Guinea|上ギニアの川々|Ríos de la Alta Guinea
shore.akan|阿肯海岸|阿肯海岸|Akan coast|アカン海岸|Costa akan
shore.bight|贝宁湾|貝南灣|Bight of Benin|ベニン湾|Ensenada de Benín
shore.gabon|加蓬海岸|加彭海岸|Gabon coast|ガボン海岸|Costa del Gabón
shore.kongo|刚果海岸|剛果海岸|Coast of Kongo|コンゴ海岸|Costa del Congo
shore.ndongo|恩东戈海岸|恩東戈海岸|Coast of Ndongo|ンドンゴ海岸|Costa de Ndongo
shore.namib|纳米布海岸|奈米布海岸|Namib coast|ナミブ海岸|Costa del Namib
shore.cape|好望角|好望角|The Cape|喜望峰|El Cabo
shore.nguni|东南非海岸|東南非海岸|Southeast African coast|アフリカ南東岸|Costa sudeste de África
shore.makua|莫桑比克海岸|莫三比克海岸|Mozambique coast|モザンビーク海岸|Costa de Mozambique
shore.swahili|斯瓦希里海岸|斯瓦希里海岸|Swahili Coast|スワヒリ海岸|Costa suajili
shore.somali|索马里海岸|索馬利亞海岸|Somali coast|ソマリ海岸|Costa somalí
shore.habesha|红海西岸|紅海西岸|Western shore of the Red Sea|紅海西岸|Orilla oeste del mar Rojo
shore.hejaz|汉志|漢志|Hejaz|ヒジャーズ|Hiyaz
shore.hadhramaut|哈德拉毛与阿曼|哈德拉毛與阿曼|Hadhramaut and Oman|ハドラマウトとオマーン|Hadramaut y Omán
shore.gulf|波斯湾沿岸|波斯灣沿岸|Shores of the Gulf|ペルシア湾岸|Orillas del Golfo
shore.makran|莫克兰|莫克蘭|Makran|マクラーン|Makrán
shore.madagascar|马达加斯加|馬達加斯加|Madagascar|マダガスカル|Madagascar
shore.gujarat|古吉拉特与信德|古吉拉特與信德|Gujarat and Sindh|グジャラートとシンド|Guyarat y Sind
shore.konkan|康坎|康坎|Konkan|コンカン|Konkan
shore.malabar|马拉巴尔|馬拉巴爾|Malabar|マラバール|Malabar
shore.ceylon|锡兰|錫蘭|Ceylon|セイロン|Ceilán
shore.coromandel|科罗曼德|科羅曼德|Coromandel|コロマンデル|Coromandel
shore.golconda|安得拉与奥里萨|安得拉與奧里薩|Andhra and Orissa|アーンドラとオリッサ|Andhra y Orissa
shore.bengal|孟加拉|孟加拉|Bengal|ベンガル|Bengala
shore.andaman|安达曼与尼科巴|安達曼與尼科巴|Andaman and Nicobar|アンダマンとニコバル|Andamán y Nicobar
shore.burma|阿拉干与勃固|阿拉干與勃固|Arakan and Pegu|アラカンとペグー|Arakán y Pegu
shore.siam|暹罗湾|暹羅灣|Gulf of Siam|シャム湾|Golfo de Siam
shore.malaya|马来半岛|馬來半島|Malay Peninsula|マレー半島|Península malaya
shore.sumatra|苏门答腊|蘇門答臘|Sumatra|スマトラ|Sumatra
shore.java|爪哇|爪哇|Java|ジャワ|Java
shore.borneo|婆罗洲|婆羅洲|Borneo|ボルネオ|Borneo
shore.celebes|西里伯斯|西里伯斯|Celebes|セレベス|Célebes
shore.sunda|小巽他群岛|小巽他群島|Lesser Sunda Islands|小スンダ列島|Islas menores de la Sonda
shore.moluccas|马鲁古与塞兰|馬魯古與塞蘭|Moluccas and Ceram|モルッカとセラム|Molucas y Ceram
shore.papua|新几内亚|新幾內亞|New Guinea|ニューギニア|Nueva Guinea
shore.arnhem|南方大陆北岸|南方大陸北岸|North coast of the southern land|南方大陸の北岸|Costa norte de la tierra austral
shore.wattle|南方大陆海岸|南方大陸海岸|Coast of the southern land|南方大陸の海岸|Costa de la tierra austral
shore.aotearoa|奥特亚罗瓦|奧特亞羅瓦|Aotearoa|アオテアロア|Aotearoa
shore.champa|占婆与湄公河口|佔婆與湄公河口|Champa and the Mekong mouths|チャンパとメコン河口|Champa y las bocas del Mekong
shore.annam|大越海岸|大越海岸|Coast of Đại Việt|大越の海岸|Costa de Dai Viet
shore.guangdong|广东与海南|廣東與海南|Guangdong and Hainan|広東と海南|Cantón y Hainan
shore.fujian|福建与浙江|福建與浙江|Fujian and Zhejiang|福建と浙江|Fujian y Zhejiang
shore.jiangnan|江南海岸|江南海岸|Coast of Jiangnan|江南の海岸|Costa de Jiangnan
shore.yellowsea|山东与渤海|山東與渤海|Shandong and the Bohai|山東と渤海|Shandong y el Bohai
shore.formosa|福尔摩沙|福爾摩沙|Formosa|フォルモサ|Formosa
shore.visayas|吕宋与米沙鄢|呂宋與米沙鄢|Luzon and the Visayas|ルソンとビサヤ|Luzón y Bisayas
shore.ryukyu|琉球群岛|琉球群島|Ryukyu Islands|琉球諸島|Islas Ryukyu
shore.kyushu|九州|九州|Kyushu|九州|Kyushu
shore.nihon|本州与四国|本州與四國|Honshu and Shikoku|本州と四国|Honshu y Shikoku
shore.joseon|朝鲜海岸|朝鮮海岸|Coast of Joseon|朝鮮の海岸|Costa de Joseon
shore.ainu|虾夷与千岛|蝦夷與千島|Ezo and the Kurils|蝦夷と千島|Ezo y las Kuriles
shore.jurchen|女真海岸|女真海岸|Jurchen coast|女真の海岸|Costa yurchen
shore.chukchi|东北极地海岸|東北極地海岸|Far northeastern coast|北東の果ての海岸|Costa del extremo nordeste
shore.greenland|格陵兰|格陵蘭|Greenland|グリーンランド|Groenlandia
shore.newfoundland|纽芬兰|紐芬蘭|Newfoundland|ニューファンドランド|Terranova
shore.acadia|阿卡迪亚与圣劳伦斯|阿卡迪亞與聖勞倫斯|Acadia and the Saint Lawrence|アカディアとセントローレンス|Acadia y el San Lorenzo
shore.hudson|北极美洲海岸|北極美洲海岸|Arctic America|北極アメリカ|América ártica
shore.algonquin|东部林地海岸|東部林地海岸|Eastern woodland coast|東部森林の海岸|Costa de los bosques del este
shore.carolina|卡罗来纳海岸|卡羅來納海岸|Carolina coast|カロライナ海岸|Costa de Carolina
shore.florida|佛罗里达|佛羅里達|La Florida|ラ・フロリダ|La Florida
shore.mississippi|墨西哥湾北岸|墨西哥灣北岸|Northern shore of the Gulf of Mexico|メキシコ湾北岸|Costa norte del golfo de México
shore.yucatan|尤卡坦与洪都拉斯|尤卡坦與宏都拉斯|Yucatán and Honduras|ユカタンとホンジュラス|Yucatán y Honduras
shore.newspain|新西班牙湾岸|新西班牙灣岸|Gulf coast of New Spain|ヌエバ・エスパーニャ湾岸|Costa del golfo de Nueva España
shore.cuba|古巴|古巴|Cuba|キューバ|Cuba
shore.antilles|大安的列斯|大安的列斯|Greater Antilles|大アンティル諸島|Antillas Mayores
shore.kalinago|小安的列斯|小安的列斯|Lesser Antilles|小アンティル諸島|Antillas Menores
shore.darien|达连与莫斯基托海岸|達連與莫斯基託海岸|Darién and the Mosquito Coast|ダリエンとモスキート海岸|Darién y la costa de Mosquitos
shore.tierrafirme|陆地省海岸|陸地省海岸|Tierra Firme|ティエラ・フィルメ|Tierra Firme
shore.guiana|圭亚那|蓋亞那|Guiana|ギアナ|Guayana
shore.amazon|亚马孙河口|亞馬孫河口|Mouths of the Amazon|アマゾン河口|Bocas del Amazonas
shore.tupi|巴西海岸|巴西海岸|Coast of Brazil|ブラジル海岸|Costa del Brasil
shore.guarani|巴西南岸|巴西南岸|Southern Brazil|ブラジル南岸|Sur del Brasil
shore.plata|拉普拉塔河口|拉普拉塔河口|Shores of the Plata|ラプラタの岸|Orillas del Plata
shore.patagonia|巴塔哥尼亚|巴塔哥尼亞|Patagonia|パタゴニア|Patagonia
shore.mapuche|阿劳科|阿勞科|Arauco|アラウコ|Arauco
shore.chile|智利海岸|智利海岸|Coast of Chile|チリ海岸|Costa de Chile
shore.peru|秘鲁海岸|秘魯海岸|Coast of Peru|ペルー海岸|Costa del Perú
shore.quito|基多与乔科海岸|基多與喬科海岸|Coast of Quito and Chocó|キトとチョコの海岸|Costa de Quito y Chocó
shore.nicaragua|尼加拉瓜太平洋岸|尼加拉瓜太平洋岸|Pacific shore of Nicaragua|ニカラグア太平洋岸|Costa pacífica de Nicaragua
shore.galicianova|新西班牙太平洋岸|新西班牙太平洋岸|Pacific shore of New Spain|ヌエバ・エスパーニャ太平洋岸|Costa pacífica de Nueva España
shore.sonora|索诺拉海岸|索諾拉海岸|Sonora coast|ソノラ海岸|Costa de Sonora
shore.california|加利福尼亚|加利福尼亞|California|カリフォルニア|California
shore.haida|西北海岸|西北海岸|Northwest Coast|北西海岸|Costa del Noroeste
shore.aleut|阿留申与阿拉斯加|阿留申與阿拉斯加|Aleutians and Alaska|アリューシャンとアラスカ|Aleutianas y Alaska
shore.hawaii|夏威夷|夏威夷|Hawaiʻi|ハワイ|Hawái
shore.oceania|南海岛屿|南海島嶼|Islands of the South Sea|南海の島々|Islas del mar del Sur
folk.tripolitania|柏柏尔与阿拉伯部族|柏柏爾與阿拉伯部族|Amazigh and Arab tribes|アマジグとアラブの諸部族|Tribus amazig y árabes
folk.circassia|切尔克斯人|切爾克斯人|Circassians|チェルケス人|Circasianos
folk.ireland|盖尔领主|蓋爾領主|Gaelic lords|ゲールの領主たち|Señores gaélicos
folk.nenets|涅涅茨人|涅涅茨人|Nenets|ネネツ人|Nenets
folk.sahara|桑哈贾人|桑哈賈人|Sanhaja|サンハージャ人|Sanhaya
folk.senegambia|沃洛夫人与曼丁卡人|沃洛夫人與曼丁卡人|Wolof and Mandinka|ウォロフ人とマンディンカ人|Wólof y mandinga
folk.guinearivers|滕内人与克鲁人|滕內人與克魯人|Temne and Kru|テムネ人とクル人|Temne y kru
folk.akan|阿肯诸邦|阿肯諸邦|Akan states|アカン諸国|Estados akan
folk.bight|伊乔人与阿贾人|伊喬人與阿賈人|Ijaw and Aja|イジョ人とアジャ人|Ijaw y aja
folk.gabon|姆蓬圭人|姆蓬圭人|Mpongwe|ムポングウェ人|Mpongwe
folk.ndongo|姆本杜人|姆本杜人|Mbundu|ンブンドゥ人|Mbundu
folk.namib|科伊人与赫雷罗人|科伊人與赫雷羅人|Khoikhoi and Herero|コイ人とヘレロ人|Khoikhoi y herero
folk.cape|科伊人|科伊人|Khoikhoi|コイ人|Khoikhoi
folk.nguni|恩古尼人|恩古尼人|Nguni|ングニ人|Nguni
folk.makua|马库阿人与聪加人|馬庫阿人與聰加人|Makua and Tsonga|マクア人とツォンガ人|Makua y tsonga
folk.swahili|斯瓦希里城镇|斯瓦希里城鎮|Swahili towns|スワヒリの町々|Ciudades suajilis
folk.somali|索马里氏族|索馬利亞氏族|Somali clans|ソマリの諸氏族|Clanes somalíes
folk.habesha|阿法尔人与贝贾人|阿法爾人與貝賈人|Afar and Beja|アファル人とベジャ人|Afar y beja
folk.hadhramaut|哈德拉毛与马赫拉部族|哈德拉毛與馬赫拉部族|Hadhrami and Mahra tribes|ハドラミーとマフラの部族|Tribus hadramíes y mahra
folk.makran|俾路支人|俾路支人|Baloch|バローチ人|Baluches
folk.madagascar|马尔加什诸部|馬爾加什諸部|Malagasy peoples|マダガスカルの諸民族|Pueblos malgaches
folk.konkan|康坎渔民与领主|康坎漁民與領主|Konkani fishers and lords|コンカンの漁民と領主|Pescadores y señores konkaníes
folk.ceylon|僧伽罗人与泰米尔人|僧伽羅人與泰米爾人|Sinhalese and Tamils|シンハラ人とタミル人|Cingaleses y tamiles
folk.andaman|安达曼人|安達曼人|Andamanese|アンダマン人|Andamaneses
folk.malaya|柔佛与马来人|柔佛與馬來人|Johor and the Malays|ジョホールとマレー人|Johor y los malayos
folk.sumatra|米南加保人与巴塔克人|米南加保人與巴塔克人|Minangkabau and Batak|ミナンカバウ人とバタク人|Minangkabau y batak
folk.borneo|达雅人与马来人|達雅人與馬來人|Dayak and Malays|ダヤク人とマレー人|Dayak y malayos
folk.celebes|布吉人|布吉人|Bugis|ブギス人|Buguis
folk.sunda|德顿人与萨武人|德頓人與薩武人|Tetum and Savu|テトゥン人とサブ人|Tetun y savu
folk.moluccas|安汶人与塞兰人|安汶人與塞蘭人|Ambonese and Ceramese|アンボン人とセラム人|Amboneses y ceramitas
folk.papua|巴布亚人|巴布亞人|Papuans|パプア人|Papúes
folk.arnhem|雍古人|雍古人|Yolŋu|ヨルング人|Yolngu
folk.wattle|原住民各族|原住民各族|Aboriginal nations|アボリジナルの諸民族|Naciones aborígenes
folk.aotearoa|毛利人|毛利人|Māori|マオリ|Maoríes
folk.champa|占人与高棉人|占人與高棉人|Cham and Khmer|チャム人とクメール人|Cham y jemeres
folk.formosa|福尔摩沙原住民|福爾摩沙原住民|Formosan peoples|フォルモサの諸民族|Pueblos formosanos
folk.visayas|米沙鄢人与他加禄人|米沙鄢人與他加祿人|Visayans and Tagalogs|ビサヤ人とタガログ人|Bisayas y tagalos
folk.ainu|阿伊努人|阿伊努人|Ainu|アイヌ|Ainus
folk.jurchen|女真人|女真人|Jurchens|女真人|Yurchen
folk.chukchi|楚科奇人与尤卡吉尔人|楚科奇人與尤卡吉爾人|Chukchi and Yukaghir|チュクチ人とユカギール人|Chukchi y yucaguiros
folk.greenland|因纽特人|因紐特人|Inuit|イヌイット|Inuit
folk.newfoundland|贝奥图克人|貝奧圖克人|Beothuk|ベオスック人|Beothuk
folk.acadia|米克马克人|米克馬克人|Mi'kmaq|ミクマク人|Mi'kmaq
folk.hudson|因纽特人与克里人|因紐特人與克里人|Inuit and Cree|イヌイットとクリー人|Inuit y cree
folk.algonquin|阿尔冈昆各族|阿爾岡昆各族|Algonquian nations|アルゴンキンの諸民族|Naciones algonquinas
folk.carolina|库萨博人与瓜莱人|庫薩博人與瓜萊人|Cusabo and Guale|クサボ人とグアレ人|Cusabo y guale
folk.florida|卡卢萨人与蒂穆夸人|卡盧薩人與蒂穆夸人|Calusa and Timucua|カルーサ人とティムクア人|Calusa y timucua
folk.mississippi|卡兰卡瓦人与奇蒂马查人|卡蘭卡瓦人與奇蒂馬查人|Karankawa and Chitimacha|カランカワ人とチティマチャ人|Karankawa y chitimacha
folk.yucatan|玛雅人|瑪雅人|Maya|マヤ人|Mayas
folk.kalinago|卡利纳戈人|卡利納戈人|Kalinago|カリナゴ人|Kalinago
folk.darien|库纳人与莫斯基托人|庫納人與莫斯基託人|Guna and Miskito|クナ人とミスキート人|Guna y misquitos
folk.guiana|洛科诺人与卡利纳人|洛科諾人與卡利納人|Lokono and Kalina|ロコノ人とカリーニャ人|Lokono y kalina
folk.amazon|图皮人与阿鲁阿人|圖皮人與阿魯阿人|Tupi and Aruã|トゥピ人とアルアン人|Tupí y aruá
folk.tupi|图皮南巴人|圖皮南巴人|Tupinambá|トゥピナンバ人|Tupinambá
folk.guarani|瓜拉尼人与卡里若人|瓜拉尼人與卡里若人|Guaraní and Carijó|グアラニー人とカリジョー人|Guaraníes y carijós
folk.plata|克兰迪人与查鲁亚人|克蘭迪人與查魯亞人|Querandí and Charrúa|ケランディ人とチャルーア人|Querandíes y charrúas
folk.patagonia|特维尔切人与雅马纳人|特維爾切人與雅馬納人|Tehuelche and Yahgan|テウェルチェ人とヤーガン人|Tehuelches y yaganes
folk.mapuche|马普切人|馬普切人|Mapuche|マプチェ人|Mapuches
folk.sonora|塞里人与雅基人|塞里人與雅基人|Seri and Yaqui|セリ人とヤキ人|Seris y yaquis
folk.california|丘马什人与奥隆尼人|丘馬什人與奧隆尼人|Chumash and Ohlone|チュマシュ人とオローニ人|Chumash y ohlone
folk.haida|海达人与努查努阿特人|海達人與努查努阿特人|Haida and Nuu-chah-nulth|ハイダ人とヌートカ人|Haida y nuu-chah-nulth
folk.aleut|乌南根人与阿鲁提克人|烏南根人與阿魯提克人|Unangan and Alutiiq|ウナンガン人とアルーティック人|Unangan y alutiiq
folk.hawaii|夏威夷人|夏威夷人|Hawaiians|ハワイ人|Hawaianos
folk.oceania|南海岛民|南海島民|Islanders of the South Sea|南海の島民|Isleños del mar del Sur
river.po|波河|波河|Po|ポー川|Po
river.neretva|内雷特瓦河|內雷特瓦河|Neretva|ネレトヴァ川|Neretva
river.drin|德林河|德林河|Drin|ドリン川|Drin
river.ebro|埃布罗河|埃布羅河|Ebro|エブロ川|Ebro
river.rhone|罗讷河|羅訥河|Rhône|ローヌ川|Ródano
river.danube|多瑙河|多瑙河|Danube|ドナウ川|Danubio
river.dnieper|第聂伯河|第聶伯河|Dnieper|ドニエプル川|Dniéper
river.don|顿河|頓河|Don|ドン川|Don
river.tagus|特茹河|特茹河|Tagus|テージョ川|Tajo
river.guadalquivir|瓜达尔基维尔河|瓜達爾基維爾河|Guadalquivir|グアダルキビル川|Guadalquivir
river.loire|卢瓦尔河|盧瓦爾河|Loire|ロワール川|Loira
river.garonne|加龙河|加龍河|Garonne|ガロンヌ川|Garona
river.seine|塞纳河|塞納河|Seine|セーヌ川|Sena
river.thames|泰晤士河|泰晤士河|Thames|テムズ川|Támesis
river.rhine|莱茵河|萊茵河|Rhine|ライン川|Rin
river.elbe|易北河|易北河|Elbe|エルベ川|Elba
river.vistula|维斯瓦河|維斯瓦河|Vistula|ヴィスワ川|Vístula
river.neva|涅瓦河|涅瓦河|Neva|ネヴァ川|Neva
river.dvina|北德维纳河|北德維納河|Northern Dvina|北ドヴィナ川|Dvina Septentrional
river.ob|鄂毕河|鄂畢河|Ob|オビ川|Obi
river.senegal|塞内加尔河|塞內加爾河|Senegal|セネガル川|Senegal
river.gambia|冈比亚河|甘比亞河|Gambia|ガンビア川|Gambia
river.niger|尼日尔河|尼日河|Niger|ニジェール川|Níger
river.congo|刚果河|剛果河|Congo|コンゴ川|Congo
river.kwanza|宽扎河|寬扎河|Kwanza|クワンザ川|Kwanza
river.orange|奥兰治河|奧蘭治河|Orange|オレンジ川|Orange
river.zambezi|赞比西河|贊比西河|Zambezi|ザンベジ川|Zambeze
river.indus|印度河|印度河|Indus|インダス川|Indo
river.narmada|纳尔默达河|納爾默達河|Narmada|ナルマダー川|Narmada
river.godavari|哥达瓦里河|哥達瓦里河|Godavari|ゴーダーヴァリ川|Godavari
river.ganges|恒河|恆河|Ganges|ガンジス川|Ganges
river.irrawaddy|伊洛瓦底江|伊洛瓦底江|Irrawaddy|エーヤワディー川|Irawadi
river.chaophraya|湄南河|湄南河|Chao Phraya|チャオプラヤー川|Chao Phraya
river.mekong|湄公河|湄公河|Mekong|メコン川|Mekong
river.redriver|红河|紅河|Red River|紅河|río Rojo
river.pearl|珠江|珠江|Pearl River|珠江|río de las Perlas
river.yangtze|长江|長江|Yangtze|長江|Yangtsé
river.yellow|黄河|黃河|Yellow River|黄河|río Amarillo
river.amur|黑龙江|黑龍江|Amur|アムール川|Amur
river.murray|墨累河|墨累河|Murray|マレー川|Murray
river.stlawrence|圣劳伦斯河|聖勞倫斯河|Saint Lawrence|セントローレンス川|San Lorenzo
river.hudson|哈得孙河|哈得孫河|Hudson|ハドソン川|Hudson
river.chesapeake|切萨皮克湾诸河|切薩皮克灣諸河|Rivers of the Chesapeake|チェサピークの川々|ríos del Chesapeake
river.mississippi|密西西比河|密西西比河|Mississippi|ミシシッピ川|Misisipi
river.orinoco|奥里诺科河|奧裡諾科河|Orinoco|オリノコ川|Orinoco
river.amazon|亚马孙河|亞馬孫河|Amazon|アマゾン川|Amazonas
river.plata|拉普拉塔河|拉普拉塔河|Río de la Plata|ラプラタ川|Río de la Plata
river.columbia|哥伦比亚河|哥倫比亞河|Columbia|コロンビア川|Columbia
place.odessa|敖德萨|敖德薩|Odesa|オデーサ|Odesa
place.petersburg|圣彼得堡|聖彼得堡|Saint Petersburg|サンクトペテルブルク|San Petersburgo
place.helsinki|赫尔辛基|赫爾辛基|Helsinki|ヘルシンキ|Helsinki
place.gothenburg|哥德堡|哥德堡|Gothenburg|ヨーテボリ|Gotemburgo
place.murmansk|摩尔曼斯克|摩爾曼斯克|Murmansk|ムルマンスク|Múrmansk
place.belfast|贝尔法斯特|貝爾法斯特|Belfast|ベルファスト|Belfast
place.liverpool|利物浦|利物浦|Liverpool|リヴァプール|Liverpool
place.brest|布雷斯特|佈雷斯特|Brest|ブレスト|Brest
place.dakar|达喀尔|達喀爾|Dakar|ダカール|Dakar
place.lagos|拉各斯|拉各斯|Lagos|ラゴス|Lagos
place.libreville|利伯维尔|利伯維爾|Libreville|リーブルヴィル|Libreville
place.capetown|开普敦|開普敦|Cape Town|ケープタウン|Ciudad del Cabo
place.durban|德班|德班|Durban|ダーバン|Durban
place.lourenco|马普托|馬普托|Maputo|マプト|Maputo
place.zanzibar|桑给巴尔|桑給巴爾|Zanzibar|ザンジバル|Zanzíbar
place.karachi|卡拉奇|卡拉奇|Karachi|カラチ|Karachi
place.bombay|孟买|孟買|Mumbai|ムンバイ|Bombay
place.madras|金奈|金奈|Chennai|チェンナイ|Chennai
place.calcutta|加尔各答|加爾各答|Kolkata|コルカタ|Calcuta
place.rangoon|仰光|仰光|Yangon|ヤンゴン|Rangún
place.penang|槟城|檳城|Penang|ペナン|Penang
place.singapore|新加坡|新加坡|Singapore|シンガポール|Singapur
place.batavia|雅加达|雅加達|Jakarta|ジャカルタ|Yakarta
place.saigon|西贡|西貢|Saigon|サイゴン|Saigón
place.macau|澳门|澳門|Macau|マカオ|Macao
place.hongkong|香港|香港|Hong Kong|香港|Hong Kong
place.shanghai|上海|上海|Shanghai|上海|Shanghái
place.qingdao|青岛|青島|Qingdao|青島|Qingdao
place.taiwan|台南|臺南|Tainan|台南|Tainan
place.nagasaki|长崎|長崎|Nagasaki|長崎|Nagasaki
place.yokohama|横滨|橫濱|Yokohama|横浜|Yokohama
place.hakodate|函馆|函館|Hakodate|函館|Hakodate
place.vladivostok|符拉迪沃斯托克|符拉迪沃斯託克|Vladivostok|ウラジオストク|Vladivostok
place.sydney|悉尼|悉尼|Sydney|シドニー|Sídney
place.perth|珀斯|珀斯|Perth|パース|Perth
place.melbourne|墨尔本|墨爾本|Melbourne|メルボルン|Melbourne
place.auckland|奥克兰|奧克蘭|Auckland|オークランド|Auckland
place.honolulu|檀香山|檀香山|Honolulu|ホノルル|Honolulu
place.quebec|魁北克|魁北克|Quebec|ケベック|Quebec
place.halifax|哈利法克斯|哈利法克斯|Halifax|ハリファックス|Halifax
place.boston|波士顿|波士頓|Boston|ボストン|Boston
place.newyork|纽约|紐約|New York|ニューヨーク|Nueva York
place.jamestown|詹姆斯敦|詹姆斯敦|Jamestown|ジェームズタウン|Jamestown
place.charleston|查尔斯顿|查爾斯頓|Charleston|チャールストン|Charleston
place.staugustine|圣奥古斯丁|聖奧古斯丁|Saint Augustine|セントオーガスティン|San Agustín
place.neworleans|新奥尔良|新奧爾良|New Orleans|ニューオーリンズ|Nueva Orleans
place.portroyal|金斯敦与罗亚尔港|金斯敦與羅亞爾港|Kingston and Port Royal|キングストンとポートロイヤル|Kingston y Port Royal
place.stgeorges|圣乔治|聖喬治|Saint George's|セントジョージズ|Saint George
place.willemstad|威廉斯塔德|威廉斯塔德|Willemstad|ウィレムスタット|Willemstad
place.caracas|加拉加斯|加拉加斯|Caracas|カラカス|Caracas
place.belem|贝伦|貝倫|Belém|ベレン|Belém
place.rio|里约热内卢|里約熱內盧|Rio de Janeiro|リオデジャネイロ|Río de Janeiro
place.montevideo|蒙得维的亚|蒙得維的亞|Montevideo|モンテビデオ|Montevideo
place.buenosaires|布宜诺斯艾利斯|布宜諾斯艾利斯|Buenos Aires|ブエノスアイレス|Buenos Aires
place.valdivia|瓦尔迪维亚|瓦爾迪維亞|Valdivia|バルディビア|Valdivia
place.lima|瓦乔与利马海岸|瓦喬與利馬海岸|Huacho, by Lima|リマに近いワチョ|Huacho, junto a Lima
place.sanfrancisco|旧金山|舊金山|San Francisco|サンフランシスコ|San Francisco
place.sandiego|圣迭戈|聖迭戈|San Diego|サンディエゴ|San Diego
place.victoria|维多利亚|維多利亞|Victoria|ヴィクトリア|Victoria
place.stanley|斯坦利|斯坦利|Stanley|スタンリー|Stanley
place.portlouis|路易港|路易港|Port Louis|ポートルイス|Port Louis`
