// Player text for the Pacific, the ice, rivers and soundings. Columns: zh-Hans | zh-Hant | en | ja | es
export const waters=`
port.kholmogory|霍尔莫戈雷|霍爾莫戈雷|Kholmogory|ホルモゴルイ|Jolmogory
port.cairo|开罗|開羅|Cairo|カイロ|El Cairo
port.masulipatam|默苏利珀德姆|默蘇利珀德姆|Masulipatam|マスリパタム|Masulipatam
port.nanjing|南京|南京|Nanjing|南京|Nankín
port.manila|马尼拉|馬尼拉|Manila|マニラ|Manila
port.acapulco|阿卡普尔科|阿卡普爾科|Acapulco|アカプルコ|Acapulco
port.callao|卡亚俄|卡亞俄|Callao|カヤオ|El Callao
flag.muscovy|莫斯科沙皇国|莫斯科沙皇國|Tsardom of Muscovy|モスクワ国家|Zarato de Moscovia
flag.golconda|戈尔康达苏丹国|戈爾康達蘇丹國|Sultanate of Golconda|ゴールコンダ王国|Sultanato de Golconda
flag.tondo|马尼拉拉惹|馬尼拉拉惹|Rajahs of Manila|マニラのラジャ|Rajás de Manila
realm.muscovy|莫斯科|莫斯科|Muscovy|モスクワ|Moscovia
realm.golconda|戈尔康达|戈爾康達|Golconda|ゴールコンダ|Golconda
realm.tondo|马尼拉|馬尼拉|Manila|マニラ|Manila
good.furs|毛皮|毛皮|Furs|毛皮|Pieles
sea.pacific|太平洋|太平洋|Pacific|太平洋|Pacífico
passage.pasman|帕什曼水道|帕什曼水道|Pašman Channel|パシュマン水道|Canal de Pašman
passage.nile|尼罗河口|尼羅河口|The Nile|ナイル川|El Nilo
passage.palk|保克海峡|保克海峽|Palk Strait|ポーク海峡|Estrecho de Palk
passage.yangtze|长江|長江|The Yangtze|長江|El Yangtsé
passage.magellan|麦哲伦海峡|麥哲倫海峽|Strait of Magellan|マゼラン海峡|Estrecho de Magallanes
waters|浅水道|淺水道|Shoal passages|浅い水路|Pasos con poco fondo
draught|吃水 {n} 呎|吃水 {n} 呎|Draws {n} ft|喫水 {n} フィート|Cala {n} pies
charted.own|水深 {n} 呎，{date} 亲测|水深 {n} 呎，{date} 親測|{n} ft, sounded by you {date}|水深 {n} フィート、{date} 自ら測深|{n} pies, sondeado por ti el {date}
charted.bought|水深 {n} 呎，购于 {date}|水深 {n} 呎，購於 {date}|{n} ft, chart bought {date}|水深 {n} フィート、{date} 購入の海図|{n} pies, carta comprada el {date}
uncharted|水深不明，航线绕行|水深不明，航線繞行|Depth unknown, so routes go around|水深不明。航路は迂回する|Fondo desconocido: las rutas lo rodean
sandy|沙底，每年冬天会变|沙底，每年冬天會變|Sand. The depth shifts each winter|砂底。冬ごとに深さが変わる|Arena: el fondo cambia cada invierno
do.sound|放艇测深，{n} 小时|放艇測深，{n} 小時|Send boats to sound it, {n} h|ボートで測深する、{n}時間|Mandar botes a sondar, {n} h
sounding|小艇正在测量{passage}，还需 {n} 小时|小艇正在測量{passage}，還需 {n} 小時|Boats are sounding: {passage}. Back in {n} h|測深中：{passage}。あと{n}時間|Los botes sondan: {passage}. Vuelven en {n} h
do.buyChart|向当地领航员买图 −{n}|向當地領航員買圖 −{n}|Buy the pilots’ chart −{n}|水先人の海図を買う −{n}|Comprar la carta de los prácticos −{n}
do.sellChart|卖给制图师 +{n}|賣給製圖師 +{n}|Sell to the mapmaker +{n}|地図師に売る +{n}|Vender al cartógrafo +{n}
sellChartNote|卖出后，各家商行都会走这条水道。|賣出後，各家商行都會走這條水道。|Once sold, every company will use this passage.|売れば、どの商会もこの水路を使う。|Una vez vendida, todas las compañías usarán este paso.
via|经{passage}|經{passage}|By way of {passage}|{passage}経由|Por {passage}
shallow.land|{passage}水深 {feet} 呎，本船吃水 {draught} 呎。先卸下 {n} 件即可通过。|{passage}水深 {feet} 呎，本船吃水 {draught} 呎。先卸下 {n} 件即可通過。|{passage}: {feet} ft of water, and you draw {draught}. Land {n} loads to pass.|{passage}：水深{feet}フィート、喫水{draught}。{n}荷を降ろせば通れる。|{passage}: {feet} pies de agua y calas {draught}. Descarga {n} para pasar.
shallow.keel|{passage}水深 {feet} 呎，本船吃水 {draught} 呎，卸空也过不去。|{passage}水深 {feet} 呎，本船吃水 {draught} 呎，卸空也過不去。|{passage}: {feet} ft of water, and you draw {draught}. This keel is too deep even when empty.|{passage}：水深{feet}フィート、喫水{draught}。空荷でも通れない。|{passage}: {feet} pies de agua y calas {draught}. Ni vacío pasa este casco.
shallow.saves|可省 {n}% 路程|可省 {n}% 路程|It would save {n}% of the way|道のりが{n}%縮む|Ahorraría el {n}% del camino
icebound|届时封冻|屆時封凍|Shut by ice by then|到着時は結氷|Cerrado por el hielo
e.iced|海面封冻。白海只在五月中至十一月中通航|海面封凍。白海只在五月中至十一月中通航|Ice closes the way. The White Sea is open from mid May to mid November|氷に閉ざされている。白海の航期は5月半ばから11月半ば|El hielo cierra el paso. El mar Blanco abre de mediados de mayo a mediados de noviembre
e.shoal|水道对本船来说太浅|水道對本船來說太淺|The passage is too shallow for this ship as loaded|この積み方では水路が浅すぎる|El paso tiene poco fondo para este barco con esta carga
e.rough|风浪太大，小艇放不下去|風浪太大，小艇放不下去|Too much wind to put boats down|風が強くボートを下ろせない|Demasiado viento para arriar los botes
e.underWay|先停船|先停船|Heave to first|先に船を止めよう|Primero detén el barco
note.sounded|{passage}水深 {feet} 呎|{passage}水深 {feet} 呎|{passage}: {feet} ft|{passage}：水深{feet}フィート|{passage}: {feet} pies
note.sands|冬季风暴改变了沙洲：{passage}|冬季風暴改變了沙洲：{passage}|Winter storms have moved the sands: {passage}|冬の嵐が砂州を動かした：{passage}|Los temporales han movido las arenas: {passage}
note.touched|{ship}触底：{passage}|{ship}觸底：{passage}|{ship} touched bottom: {passage}|{ship}が触底：{passage}|{ship} tocó fondo: {passage}
note.ice|{ship}遇冰折返，驶向{port}|{ship}遇冰折返，駛向{port}|{ship} met ice and turned for {port}|{ship}が氷に阻まれ{port}へ転針|{ship} topó con el hielo y vira hacia {port}
note.published|各家都有了这张图：{passage}|各家都有了這張圖：{passage}|Every company now has the chart: {passage}|どの商会もこの海図を手に入れた：{passage}|Todas las compañías tienen ya la carta: {passage}
note.rounded|{ship}绕地球一周，回到{port}|{ship}繞地球一周，回到{port}|{ship} has sailed around the world, back to {port}|{ship}が世界を一周し{port}へ帰った|{ship} ha dado la vuelta al mundo hasta {port}
j.sounded|我们在{passage}放了小艇，一整天报数，最浅处 {feet} 呎。我亲手把数字写在图上。|我們在{passage}放了小艇，一整天報數，最淺處 {feet} 呎。我親手把數字寫在圖上。|Boats out all day in {passage}, calling the lead. Least water {feet} ft. I wrote the figure on the chart myself.|{passage}で一日ボートを出し、測鉛を読ませた。最も浅い所で{feet}フィート。自分の手で海図に書いた。|Todo el día los botes sondando en {passage}. Lo menos, {feet} pies. Yo mismo anoté la cifra en la carta.
j.published|我把{passage}的测深卖了。从今天起，谁都能走那里。|我把{passage}的測深賣了。從今天起，誰都能走那裡。|I sold the soundings of {passage}. From today anyone may go that way.|{passage}の測深を売った。今日からは誰でもあそこを通れる。|Vendí los sondeos de {passage}. Desde hoy cualquiera puede pasar por allí.
j.rounded|一直向前，又回到了{port}。日志里少了一天，我们对了三遍，谁也没有记错。|一直向前，又回到了{port}。日誌裡少了一天，我們對了三遍，誰也沒有記錯。|We sailed on and on and came back to {port}. The log is a day out. We checked it three times, and nobody had miscounted.|進み続けて、また{port}へ戻った。日誌が一日ずれている。三度確かめたが、誰も数え違えていなかった。|Seguimos siempre adelante y volvimos a {port}. El diario va un día errado. Lo repasamos tres veces y nadie había contado mal.
trek.cuzco|登上安第斯山，去库斯科|登上安地斯山，去庫斯科|Over the Andes to Cuzco|アンデスを越えクスコへ|Por los Andes hasta el Cuzco
site.cuzco|库斯科。巨石严丝合缝，刀尖也插不进去。|庫斯科。巨石嚴絲合縫，刀尖也插不進去。|Cuzco, its great stones set so close that no knife goes between.|クスコ。巨石は刃も入らぬほど隙なく組まれている。|El Cuzco, con piedras tan ajustadas que no entra un cuchillo.
site.northcape|北角。午夜时分，太阳仍在海上。|北角。午夜時分，太陽仍在海上。|The North Cape, with the sun still on the sea at midnight.|北岬。真夜中にも太陽が海の上にある。|El Cabo Norte, con el sol sobre el mar a medianoche.
site.horn|合恩角。黑色的岩石，后面再没有陆地。|合恩角。黑色的岩石，後面再沒有陸地。|Cape Horn, black rock with no land behind it.|ホーン岬。黒い岩の先に、もう陸はない。|El cabo de Hornos, roca negra y detrás ninguna tierra.
site.galapagos|科隆群岛。大龟从不怕人，淡水却难找。|科隆群島。大龜從不怕人，淡水卻難找。|The Galápagos, where the great tortoises fear nobody and fresh water is hard to find.|ガラパゴス。大亀は人を恐れず、真水は見つけにくい。|Las Galápagos: las grandes tortugas no temen a nadie y el agua dulce escasea.
`
