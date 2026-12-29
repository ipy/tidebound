// Player text for partners and hands. Columns: zh-Hans | zh-Hant | en | ja | es
export const company=`
supply.title|请人运来|請人運來|Carriers|運送を頼む|Transportistas
supply.line|{n} 件{good}，来自{port}|{n} 件{good}，來自{port}|{n} {good} from {port}|{good} {n}、{port}から|{n} de {good} desde {port}
supply.order|雇船运来 −{n}|僱船運來 −{n}|Have it brought −{n}|運ばせる −{n}|Encargar el transporte −{n}
supply.time|约 {time}后到。路上的损失由承运人承担。|約 {time}後到。路上的損失由承運人承擔。|Here in about {time}. The carrier answers for losses on the way.|約{time}で届く。途中の損失は運び手が負う。|Llega en unos {time}. El transportista responde de las pérdidas.
supply.due|{n} 件{good}正从{port}运来，还需 {time}|{n} 件{good}正從{port}運來，還需 {time}|{n} {good} on the way from {port}, due in {time}|{good} {n}が{port}から輸送中、あと{time}|{n} de {good} en camino desde {port}, en {time}
supply.wait|承运人已到港外，等待解除封锁|承運人已到港外，等待解除封鎖|The carrier waits outside until the port is open|運び手は港外で封鎖が解けるのを待っている|El transportista espera fuera a que se abra el puerto
share.title|居民入股|居民入股|A share for the townspeople|町の人の出資|Una parte para los vecinos
share.note|他们出钱买下一半，此后分走每周一半的利润。亏损仍由你承担。工人先到这里上工，声望也慢慢上升。|他們出錢買下一半，此後分走每週一半的利潤。虧損仍由你承擔。工人先到這裡上工，聲望也慢慢上升。|They pay for half and take half of each week’s profit. Losses stay yours. Hands come here first, and your standing slowly rises.|半分を買い取り、毎週の利益の半分を受け取る。損失はあなたが負う。人手はまずここに集まり、評判も少しずつ上がる。|Pagan la mitad y se llevan la mitad de la ganancia semanal. Las pérdidas son tuyas. Los brazos vienen aquí primero y tu reputación sube poco a poco.
share.sell|出让一半 +{n}|出讓一半 +{n}|Sell them half +{n}|半分を譲る +{n}|Venderles la mitad +{n}
share.held|居民拥有这里的一半。|居民擁有這裡的一半。|The townspeople own half of this.|半分は町の人のもの。|La mitad es de los vecinos.
share.back|买回 −{n}|買回 −{n}|Buy it back −{n}|買い戻す −{n}|Recomprarla −{n}
let.title|出租仓位|出租倉位|Room to let|倉庫の貸し出し|Espacio en alquiler
let.note|码头越忙，租的人越多。租约每周末更换，在那之前货主不会搬走。|碼頭越忙，租的人越多。租約每週末更換，在那之前貨主不會搬走。|The busier the quay, the more is taken. Lets change at the end of the week, and nobody moves out before then.|岸壁が忙しいほど借り手は増える。貸し借りは週末に替わり、それまで荷は動かない。|Cuanto más activo el muelle, más se alquila. Los alquileres cambian al final de la semana, y nadie se va antes.
let.line|已租出 {held}，每周 +{n}|已租出 {held}，每週 +{n}|{held} taken, +{n} a week|{held} 貸し出し中、週 +{n}|{held} ocupados, +{n} por semana
let.offer|出租|出租|To let|貸す量|En alquiler
bond.title|船货借款|船貨借款|Sea loan|海上貸付|Préstamo a la gruesa
bond.note|以这条船和船上的货物作保，只管这一程。船若沉没，借款一笔勾销。|以這條船和船上的貨物作保，只管這一程。船若沉沒，借款一筆勾銷。|Secured on this ship and her cargo, for this passage only. If the ship is lost, nothing is owed.|この船と積荷を担保に、この航海だけ借りる。船が失われれば返済はない。|Con este barco y su carga como garantía, solo para este viaje. Si el barco se pierde, no se debe nada.
bond.take|借 {n}，到{port}还 {owed}|借 {n}，到{port}還 {owed}|Borrow {n}, repay {owed} at {port}|{n} 借り、{port}で {owed} 返す|Pedir {n} y devolver {owed} en {port}
bond.line|船货借款：到{port}还 {n}|船貨借款：到{port}還 {n}|Sea loan: {n} due at {port}|海上貸付：{port}で {n} 返済|Préstamo a la gruesa: {n} al llegar a {port}
pump|抽水|抽水|Man the pumps|排水|A las bombas
pumpNote|船体在漏水。抽水能保住船，但装炮会变慢。|船體在漏水。抽水能保住船，但裝砲會變慢。|She is taking water. The pumps will hold it, and slow the guns.|浸水している。排水すれば持ちこたえるが、砲の装填は遅くなる。|Hace agua. Las bombas la contienen, pero retrasan los cañones.
e.supplied|所缺的材料本地都有|所缺的材料本地都有|Everything it needs can be had here|必要な資材は当地で手に入る|Aquí hay todo lo que falta
e.carrier|这片海域没有承运人能弄到这些材料|這片海域沒有承運人能弄到這些材料|No carrier in this sea can find the goods|この海の運び手には手に入らない|Ningún transportista de este mar consigue el material
e.cordon|港口被封锁|港口被封鎖|The port is closed by a cordon|港が封鎖されている|El puerto está bloqueado
e.shared|居民持有这里的一半，请先买回|居民持有這裡的一半，請先買回|The townspeople own half. Buy it back first|半分は町の人のもの。先に買い戻そう|La mitad es de los vecinos. Recómprala antes
e.books|居民要先看四周的账目|居民要先看四週的帳目|They want to see four weeks of accounts first|まず四週分の帳簿を見たいという|Antes quieren ver cuatro semanas de cuentas
e.profit|利润太少，没有人愿意入股|利潤太少，沒有人願意入股|It earns too little for anyone to buy in|利益が少なく、出資する人がいない|Gana muy poco para que alguien invierta
e.bonded|这条船已有一笔船货借款|這條船已有一筆船貨借款|This ship already carries a sea loan|この船にはすでに海上貸付がある|Este barco ya tiene un préstamo a la gruesa
note.carried|{n} 件{good}运到了{port}的工地|{n} 件{good}運到了{port}的工地|{n} {good} reached the site at {port}|{good} {n}が{port}の現場に届いた|Llegaron {n} de {good} a la obra de {port}
note.bondPaid|“{ship}”的船货借款已还清：{n}|「{ship}」的船貨借款已還清：{n}|The sea loan on {ship} is settled: {n}|{ship}の海上貸付を返済：{n}|Saldado el préstamo de {ship}: {n}
note.bondLost|“{ship}”失事，{n} 的船货借款随之勾销|「{ship}」失事，{n} 的船貨借款隨之勾銷|{ship} is lost, and the loan of {n} with her|{ship}は失われ、{n} の貸付も消えた|Se perdió {ship}, y con él el préstamo de {n}
note.bondLate|“{ship}”的船货借款 {n} 已转为普通欠款|「{ship}」的船貨借款 {n} 已轉為普通欠款|The sea loan of {n} on {ship} is now ordinary debt|{ship}の海上貸付 {n} は通常の借金になった|El préstamo de {n} de {ship} pasa a ser deuda corriente`
