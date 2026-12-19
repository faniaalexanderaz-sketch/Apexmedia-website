/* Guida all'uso dentro l'app (pagina /guida). Cinese per Jenny, italiano sotto.
   Ogni passo può mostrare il tasto vero da toccare ("pill"). */

export type Pill = { zh: string; it: string; tone?: "pine" | "line" | "wa" | "brass" };
export type GuideStep = { zh: string; it: string; pill?: Pill };
export type GuideSection = {
  id: string;
  icon: "start" | "home" | "plus" | "search" | "client" | "visit" | "loyalty" | "voucher" | "package" | "birthday" | "whatsapp" | "calendar" | "stats" | "import" | "settings" | "privacy";
  zh: string;
  it: string;
  introZh: string;
  introIt: string;
  steps: GuideStep[];
  /** solo per titolare e admin */
  managers?: boolean;
};

const PLUS: Pill = { zh: "+ 新增", it: "Aggiungi", tone: "pine" };

export const GUIDE: GuideSection[] = [
  {
    id: "inizio",
    icon: "start",
    zh: "开始使用",
    it: "Per iniziare",
    introZh: "管理系统就像手机上的一个应用。装好以后，每天点图标打开就可以。",
    introIt: "Il gestionale funziona come un'app del telefono. Una volta installato, si apre ogni giorno dall'icona.",
    steps: [
      { zh: "iPhone：用 Safari 打开网址，点下面的“分享”按钮，再点“添加到主屏幕”。", it: "iPhone: apri l'indirizzo con Safari, tocca \"Condividi\" e poi \"Aggiungi alla schermata Home\"." },
      { zh: "Mac：用 Safari 打开网址，点菜单“文件 → 添加到程序坞”。", it: "Mac: apri l'indirizzo con Safari, menu \"File → Aggiungi al Dock\"." },
      { zh: "第一次用邮箱和密码登录，然后在“设置 → 我的账户”里添加通行密钥。以后用 Face ID 或 Touch ID 一下就进。", it: "La prima volta entra con email e password, poi in \"Impostazioni → Il mio profilo\" aggiungi la passkey. Da lì in poi si entra con Face ID o Touch ID.", pill: { zh: "用 Touch ID / Face ID 登录", it: "Entra con Touch ID / Face ID", tone: "pine" } },
      { zh: "语言可以随时换：中 + IT（两种一起）、中文、IT。在左下角或“设置”里。", it: "La lingua si cambia quando vuoi: 中 + IT (tutte e due), 中文, IT. In basso a sinistra o in \"Impostazioni\".", pill: { zh: "中 + IT · 中文 · IT", it: "Lingua", tone: "line" } },
    ],
  },
  {
    id: "home",
    icon: "home",
    zh: "首页：今天要做什么",
    it: "La Home: cosa fare oggi",
    introZh: "打开应用先看首页。今天要做的事情都在这里。",
    introIt: "Aprendo l'app si vede la Home: qui c'è tutto quello che va fatto oggi.",
    steps: [
      { zh: "最上面是搜索框：输入名字、电话或礼品卡代码。", it: "In alto la ricerca: scrivi nome, telefono o codice del buono." },
      { zh: "三个大按钮：新预约、登记来访、新客户。", it: "Tre tasti grandi: Nuovo appuntamento, Registra visita, Nuovo cliente.", pill: { zh: "新预约", it: "Nuovo appuntamento", tone: "pine" } },
      { zh: "“今天的预约”：客户到了就点“客户到了”。", it: "\"Appuntamenti di oggi\": quando la cliente arriva tocca \"È arrivata\".", pill: { zh: "客户到了", it: "È arrivata", tone: "pine" } },
      { zh: "“今天要发的消息”：每一行是一类消息和人数。点一下就打开消息页面。", it: "\"Messaggi da mandare oggi\": ogni riga è un tipo di messaggio con il numero di persone. Toccala e si apre la pagina dei messaggi." },
      { zh: "下面是本月数据和最近来访。", it: "Più in basso i numeri del mese e le ultime visite." },
    ],
  },
  {
    id: "aggiungi",
    icon: "plus",
    zh: "“+” 按钮：添加任何新东西",
    it: "Il tasto \"+\": aggiungere qualsiasi cosa",
    introZh: "手机下方中间的圆形 “+”，电脑左上角的 “+ 新增”。所有新东西都从这里开始。",
    introIt: "Il \"+\" rotondo al centro in basso sul telefono, \"+ Aggiungi\" in alto a sinistra sul computer. Tutte le cose nuove partono da qui.",
    steps: [
      { zh: "新预约：客户打电话或发消息来约时间。", it: "Nuovo appuntamento: quando un cliente prenota.", pill: PLUS },
      { zh: "登记来访：客户来做项目时用。", it: "Registra visita: quando una cliente fa un trattamento." },
      { zh: "新客户：第一次来的客户。", it: "Nuovo cliente: chi viene per la prima volta." },
      { zh: "添加生日：给已有客户加上生日。", it: "Aggiungi compleanno: per mettere la data di nascita a un cliente che c'è già." },
      { zh: "新礼品卡：卖出一张礼品卡时用。", it: "Nuovo buono: quando vendi un buono regalo." },
      { zh: "导入客户文件：把 Excel 里的客户一次全部加进来（店主）。", it: "Importa file clienti: tutti i clienti da un file Excel in un colpo solo (titolare)." },
    ],
  },
  {
    id: "appuntamenti",
    icon: "calendar",
    zh: "预约",
    it: "Appuntamenti",
    introZh: "客户约时间时记下来。前一天发提醒，客户就不会忘。",
    introIt: "Quando un cliente prenota lo scrivi qui. Il giorno prima mandi il promemoria e non se lo dimentica.",
    steps: [
      { zh: "点 “+”，再点“新预约”。", it: "Tocca \"+\" e poi \"Nuovo appuntamento\".", pill: { zh: "新预约", it: "Nuovo appuntamento", tone: "pine" } },
      { zh: "1. 谁来：输入名字找客户。第一次来的客户点“先添加新客户”。", it: "1. Chi viene: scrivi il nome e scegli il cliente. Se è la prima volta tocca \"Aggiungi il nuovo cliente\"." },
      { zh: "2. 哪一天：今天、明天、后天，或选其他日期。", it: "2. Che giorno: Oggi, Domani, Dopodomani, oppure un altro giorno.", pill: { zh: "今天 · 明天 · 后天", it: "Oggi · Domani · Dopodomani", tone: "line" } },
      { zh: "3. 几点：点一个时间，或写其他时间。项目和技师可以不选。", it: "3. A che ora: tocca un orario o scrivine un altro. Trattamento e operatrice si possono lasciare vuoti." },
      { zh: "保存后可以马上用 WhatsApp 发确认消息。", it: "Dopo il salvataggio puoi mandare subito la conferma su WhatsApp.", pill: { zh: "用 WhatsApp 发送", it: "Manda su WhatsApp", tone: "wa" } },
      { zh: "前一天：在“预约”页面或“消息 → 明天的预约”里点绿色按钮发提醒。发过的会变成灰色。", it: "Il giorno prima: nella pagina \"Appuntamenti\" o in \"Messaggi → Appuntamenti di domani\" tocca il tasto verde per il promemoria. Quelli mandati diventano grigi." },
      { zh: "客户到了：点“客户到了”，来访登记会自动填好客户、项目和技师，再选付款方式保存。", it: "Quando arriva: tocca \"È arrivata\". Si apre Registra visita con cliente, trattamento e operatrice già scelti: scegli il pagamento e salva.", pill: { zh: "客户到了", it: "È arrivata", tone: "pine" } },
      { zh: "要改时间、客户没来或取消：点预约旁边的“···”。", it: "Per cambiare l'ora, segnare che non è venuta o annullare: tocca \"···\" accanto all'appuntamento." },
    ],
  },
  {
    id: "cerca",
    icon: "search",
    zh: "找客户",
    it: "Trovare un cliente",
    introZh: "任何页面都可以搜索。",
    introIt: "Si cerca da qualunque pagina.",
    steps: [
      { zh: "点放大镜（电脑上也可以按 ⌘K）。", it: "Tocca la lente (sul Mac anche ⌘K).", pill: { zh: "搜索", it: "Cerca", tone: "line" } },
      { zh: "输入名字的几个字母，或电话最后几位数字。", it: "Scrivi qualche lettera del nome o le ultime cifre del telefono." },
      { zh: "也可以输入礼品卡代码，直接找到那张卡。", it: "Puoi scrivere anche il codice di un buono per trovarlo subito." },
      { zh: "找不到？列表最下面可以直接新建这个客户。", it: "Non c'è? In fondo all'elenco puoi crearlo subito." },
    ],
  },
  {
    id: "cliente",
    icon: "client",
    zh: "新客户和客户资料",
    it: "Nuovo cliente e scheda",
    introZh: "只有名字是必须的，其他可以以后再填。",
    introIt: "Serve solo il nome: il resto si può aggiungere dopo.",
    steps: [
      { zh: "填名字、电话和生日。电话一样的客户系统会提醒，不会重复。", it: "Scrivi nome, telefono e compleanno. Se il telefono esiste già, l'app lo dice: niente doppioni.", pill: { zh: "新客户", it: "Nuovo cliente", tone: "line" } },
      { zh: "勾选同意：隐私（必须）和接收推广（只有同意的人才能收到优惠消息）。", it: "Spunta i consensi: privacy (obbligatorio) e promozioni (solo chi accetta riceve offerte)." },
      { zh: "客户资料里可以看到：所有来访、消费、积分卡、套餐、礼品卡、备注和照片。", it: "Nella scheda trovi: tutte le visite, la spesa, la carta fedeltà, i pacchetti, i buoni, le note e le foto." },
      { zh: "客户页面的排序按钮：A–Z、最近来访、新客户在前、老客户在前、来访最多。", it: "Nella pagina Clienti, i tasti per ordinare: A–Z, ultima visita, ultimi arrivati, primi arrivati, più visite.", pill: { zh: "新客户在前", it: "Ultimi arrivati", tone: "line" } },
      { zh: "不再来的客户可以“归档”：资料保留，但不出现在列表里。", it: "Chi non viene più si può \"archiviare\": i dati restano ma spariscono dagli elenchi." },
    ],
  },
  {
    id: "visita",
    icon: "visit",
    zh: "登记来访",
    it: "Registrare una visita",
    introZh: "每次客户做完项目就登记一次。收入、统计和积分卡都会自动更新。",
    introIt: "Dopo ogni trattamento si registra la visita: incasso, statistiche e carta fedeltà si aggiornano da soli.",
    steps: [
      { zh: "点 “+”，选“登记来访”。", it: "Tocca \"+\" e scegli \"Registra visita\".", pill: { zh: "登记来访", it: "Registra visita", tone: "pine" } },
      { zh: "选客户（搜索名字或电话），再选项目和技师。", it: "Scegli il cliente (cerca nome o telefono), poi il trattamento e l'operatrice." },
      { zh: "选付款方式，价格会自动填好，可以修改。", it: "Scegli come ha pagato: il prezzo si compila da solo e si può cambiare." },
      { zh: "保存后系统会问要不要在积分卡上盖章。", it: "Salvando, l'app chiede se aggiungere un timbro sulla carta fedeltà.", pill: { zh: "盖章 +1", it: "Aggiungi timbro", tone: "pine" } },
      { zh: "客户没来？结果选“未到”。", it: "Il cliente non si è presentato? Come esito scegli \"No-show\"." },
    ],
  },
  {
    id: "fedelta",
    icon: "loyalty",
    zh: "积分卡",
    it: "Carta fedeltà",
    introZh: "每张卡 12 格。第 7 格和第 12 格有奖励。",
    introIt: "Ogni carta ha 12 caselle. Premio al 7° e al 12° timbro.",
    steps: [
      { zh: "登记来访后盖章，也可以在客户资料里点下一个空格手动盖章。", it: "Il timbro si mette dopo la visita, o a mano toccando la prima casella vuota nella scheda." },
      { zh: "金色的格子表示该送奖励了。送出后点“送出奖励”记录下来。", it: "Le caselle oro vogliono dire premio da consegnare. Dopo averlo dato, tocca \"Consegna il premio\".", pill: { zh: "送出第 7 格奖励", it: "Consegna il premio del 7°", tone: "brass" } },
      { zh: "“礼品卡与积分 → 积分卡”里可以看到所有正在集章的客户。", it: "In \"Buoni e fedeltà → Carta fedeltà\" vedi tutti i clienti con una carta in corso." },
    ],
  },
  {
    id: "buoni",
    icon: "voucher",
    zh: "礼品卡",
    it: "Buoni regalo",
    introZh: "卖出礼品卡时登记，系统会生成一个代码。",
    introIt: "Quando vendi un buono lo registri: l'app crea un codice.",
    steps: [
      { zh: "点 “+” → “新礼品卡”，写金额或项目，选买的人。", it: "Tocca \"+\" → \"Nuovo buono\", scrivi l'importo o il trattamento e scegli chi lo compra.", pill: { zh: "新礼品卡", it: "Nuovo buono", tone: "line" } },
      { zh: "把代码写在卡片上交给客户。", it: "Scrivi il codice sul biglietto da dare al cliente." },
      { zh: "客户来用卡时：搜索代码，点“标记为已使用”。", it: "Quando lo usano: cerca il codice e tocca \"Segna come usato\"." },
      { zh: "快到期的礼品卡会出现在首页，可以发 WhatsApp 提醒。", it: "I buoni in scadenza compaiono in Home, con il promemoria su WhatsApp." },
    ],
  },
  {
    id: "pacchetti",
    icon: "package",
    zh: "套餐",
    it: "Pacchetti",
    introZh: "客户一次买多次项目（例如 10 次按摩）。",
    introIt: "Il cliente compra più sedute insieme (per esempio 10 massaggi).",
    steps: [
      { zh: "在客户资料里点“新套餐”，写次数和到期日。", it: "Nella scheda del cliente tocca \"Nuovo pacchetto\", scrivi quante sedute e la scadenza.", pill: { zh: "新套餐", it: "Nuovo pacchetto", tone: "line" } },
      { zh: "登记来访时付款方式选“套餐”，会自动扣一次。", it: "Registrando la visita, come pagamento scegli \"Pacchetto\": scala una seduta da solo." },
      { zh: "扣错了可以“退回一次”。", it: "Se hai sbagliato: \"Restituisci una seduta\"." },
    ],
  },
  {
    id: "compleanni",
    icon: "birthday",
    zh: "生日与礼物",
    it: "Compleanni e regali",
    introZh: "记住每位客户的生日，提前准备小礼物。",
    introIt: "Ricorda il compleanno di ogni cliente e prepara il regalo in anticipo.",
    steps: [
      { zh: "打开“生日”页面。上面的按钮选：即将到来（30 天内）或某个月份。", it: "Apri la pagina \"Compleanni\". I tasti in alto: in arrivo (30 giorni) oppure un mese.", pill: { zh: "即将到来", it: "In arrivo", tone: "pine" } },
      { zh: "每位客户下面有三个礼物按钮：待准备 → 已准备 → 已送出。点一下就记录。", it: "Sotto ogni cliente tre tasti per il regalo: da preparare → pronto → consegnato. Basta un tocco.", pill: { zh: "已准备", it: "Pronto", tone: "brass" } },
      { zh: "在“礼物备注”里写准备了什么，例如“精油小样”。", it: "In \"Nota regalo\" scrivi cosa hai preparato, per esempio \"campioncino di olio\"." },
      { zh: "生日当天点绿色按钮发生日祝福（只发给同意接收消息的客户）。", it: "Il giorno del compleanno il tasto verde manda gli auguri (solo a chi ha dato il consenso).", pill: { zh: "发送生日祝福", it: "Invia gli auguri", tone: "wa" } },
      { zh: "页面下方显示还有多少客户没有生日。点“添加生日”补上。", it: "In fondo vedi quanti clienti non hanno ancora il compleanno: \"Aggiungi compleanno\" per completarli." },
    ],
  },
  {
    id: "whatsapp",
    icon: "whatsapp",
    zh: "WhatsApp 消息：每天该发给谁",
    it: "Messaggi WhatsApp: a chi scrivere ogni giorno",
    introZh: "“消息”页面告诉您今天该发给谁。消息已经写好，是意大利文。中文翻译只是让您知道在发什么。",
    introIt: "La pagina \"Messaggi\" ti dice a chi scrivere oggi. I messaggi sono già scritti in italiano; la traduzione in cinese serve solo a capire cosa si manda.",
    steps: [
      { zh: "手机：点“更多”，再点“WhatsApp 消息”。电脑：左边菜单。", it: "Telefono: tocca \"Altro\" e poi \"Messaggi WhatsApp\". Computer: nel menu a sinistra." },
      { zh: "上面的大按钮是消息种类，数字是还要发的人数：明天的预约、生日、老客户很久没来、很久没来、套餐快用完、套餐快到期、礼品卡快到期、感谢光临。", it: "I tasti grandi in alto sono i tipi di messaggio, il numero è quante persone mancano: appuntamenti di domani, compleanni, clienti fedeli che non tornano, da tanto non vengono, pacchetti quasi finiti, pacchetti in scadenza, buoni in scadenza, grazie della visita." },
      { zh: "点绿色按钮会打开 WhatsApp，消息已经填好，再点发送。", it: "Il tasto verde apre WhatsApp con il messaggio già scritto: poi tocchi invia.", pill: { zh: "用 WhatsApp 发送", it: "Manda su WhatsApp", tone: "wa" } },
      { zh: "发过的变成灰色，写着“已发送”。需要的话可以再发一次。", it: "Quelli mandati diventano grigi con scritto \"Mandato\". Se serve puoi rimandarlo." },
      { zh: "“写给某位客户”：选客户和消息，发给任何人。", it: "\"Scrivi a un cliente\": scegli la persona e il messaggio, per scrivere a chiunque." },
      { zh: "优惠和生日消息只发给同意接收推广的客户。没同意的客户会显示“无营销同意”。", it: "Promozioni e auguri solo a chi ha dato il consenso: per gli altri c'è scritto \"Senza consenso\"." },
      { zh: "店主可以在“设置 → 消息模板”里修改文字。", it: "Il titolare può cambiare i testi in \"Impostazioni → Messaggi\"." },
    ],
  },
  {
    id: "calendario",
    icon: "calendar",
    zh: "来访日历",
    it: "Calendario delle visite",
    introZh: "看每天、每周、每月的来访。",
    introIt: "Le visite per giorno, settimana o mese.",
    steps: [
      { zh: "在“来访”页面选：日、周、月。", it: "Nella pagina \"Visite\" scegli: giorno, settimana, mese.", pill: { zh: "日 · 周 · 月", it: "Giorno · Settimana · Mese", tone: "line" } },
      { zh: "可以只看某一位技师的来访。", it: "Puoi vedere solo le visite di un'operatrice." },
      { zh: "点一次来访可以修改或删除。", it: "Tocca una visita per modificarla o eliminarla." },
    ],
  },
  {
    id: "statistiche",
    icon: "stats",
    zh: "统计",
    it: "Statistiche",
    managers: true,
    introZh: "收入和来访的数字，只有店主和管理员能看到。",
    introIt: "I numeri di incasso e visite: li vedono solo titolare e admin.",
    steps: [
      { zh: "选时间：本月、上个月、近 3 个月、今年、近 12 个月。", it: "Scegli il periodo: questo mese, mese scorso, ultimi 3 mesi, quest'anno, ultimi 12 mesi.", pill: { zh: "本月", it: "Questo mese", tone: "pine" } },
      { zh: "看收入、平均消费、回头客比例、未到比例、最受欢迎的项目、新客户来源和消费最多的客户。", it: "Vedi incasso, scontrino medio, clienti che tornano, no-show, trattamenti più richiesti, da dove arrivano i nuovi e chi spende di più." },
    ],
  },
  {
    id: "foto",
    icon: "import",
    zh: "拍照导入本子上的客户",
    it: "Clienti dal quaderno con una foto",
    managers: true,
    introZh: "客户写在本子上？拍一张照片，全部一起加进来。",
    introIt: "I clienti sono scritti sul quaderno? Fai una foto e li aggiungi tutti insieme.",
    steps: [
      { zh: "点 “+” → “拍照导入客户”。", it: "Tocca \"+\" → \"Foto del quaderno\".", pill: { zh: "拍照导入客户", it: "Foto del quaderno", tone: "pine" } },
      { zh: "点“拍照”，正对着本子拍，光线要好，整页都要拍进去。也可以从相册选几张照片。", it: "Tocca \"Fai la foto\": dritta sopra la pagina, con buona luce, tutta la pagina dentro. Puoi anche scegliere più foto dalla galleria." },
      { zh: "等半分钟：系统会读出名字、电话和生日。", it: "Aspetta mezzo minuto: l'app legge nomi, telefoni e compleanni." },
      { zh: "检查列表。写错的直接改；标着“请检查”的要特别看一下；不想加的取消勾选。", it: "Controlla l'elenco: correggi scrivendo sopra, guarda bene quelli con \"Da controllare\", togli la spunta a chi non vuoi." },
      { zh: "点“加入”。电话一样的客户不会重复。照片不会保存。", it: "Tocca \"Aggiungi\". Chi ha lo stesso telefono non si doppia. La foto non viene salvata.", pill: { zh: "加入", it: "Aggiungi", tone: "pine" } },
    ],
  },
  {
    id: "import",
    icon: "import",
    zh: "导入客户文件、导出和备份",
    it: "Importare il file clienti, esportare, backup",
    managers: true,
    introZh: "以前的客户在 Excel 里？一次全部导入。",
    introIt: "I clienti di prima sono in un file Excel? Si importano tutti insieme.",
    steps: [
      { zh: "“客户”页面点“导入客户文件”，或者 “+” → “导入客户文件”。", it: "Nella pagina \"Clienti\" tocca \"Importa file\", oppure \"+\" → \"Importa file clienti\".", pill: { zh: "导入客户文件", it: "Importa file", tone: "line" } },
      { zh: "选择 .xlsx 或 .csv 文件。系统会自动认出每一列（名字、电话、生日、客户开始日期……），你只要检查一下。", it: "Scegli il file .xlsx o .csv. L'app riconosce da sola le colonne (nome, telefono, compleanno, cliente dal…): tu controlli e basta." },
      { zh: "先来后到会保留：有“客户开始日期”这一列就按日期，没有就按文件里的顺序（第一行最早）。", it: "L'ordine di arrivo resta: con la colonna \"Cliente dal\" segue le date, senza segue l'ordine del file (la prima riga è la più vecchia)." },
      { zh: "电话一样的客户不会重复。如果他们还没有生日，会从文件里补上。", it: "I clienti con lo stesso telefono non si doppiano. Se non hanno il compleanno, lo prende dal file." },
      { zh: "“设置 → 数据”可以下载 Excel，每天夜里自动备份。", it: "In \"Impostazioni → Dati\" scarichi tutto in Excel; ogni notte c'è il backup automatico." },
    ],
  },
  {
    id: "impostazioni",
    icon: "settings",
    zh: "设置",
    it: "Impostazioni",
    introZh: "价目表、技师、消息、用户都在这里。",
    introIt: "Listino, operatrici, messaggi e utenti stanno qui.",
    steps: [
      { zh: "我的账户：语言、浅色或深色、通行密钥、修改密码。", it: "Il mio profilo: lingua, chiaro o scuro, passkey, cambio password." },
      { zh: "项目价目表：中文和意大利文名字、时长、价格。", it: "Listino: nome in cinese e in italiano, durata, prezzo." },
      { zh: "技师：名字和日历上的颜色。", it: "Operatrici: nome e colore nel calendario." },
      { zh: "用户（管理员）：给员工开账户，选择角色。技师看不到收入。", it: "Utenti (admin): crea gli accessi e scegli il ruolo. Le operatrici non vedono gli incassi." },
    ],
  },
  {
    id: "privacy",
    icon: "privacy",
    zh: "隐私和客户数据",
    it: "Privacy e dati dei clienti",
    introZh: "客户资料只保存在这个系统里，要小心使用。",
    introIt: "I dati dei clienti stanno solo qui: vanno trattati con cura.",
    steps: [
      { zh: "健康备注只有客户同意后才能写。", it: "Le note sulla salute si scrivono solo con il consenso del cliente." },
      { zh: "客户要求删除资料：在客户资料里删除。详细说明在“设置 → 隐私说明”。", it: "Se un cliente chiede di cancellare i dati: si elimina dalla scheda. Tutto spiegato in \"Impostazioni → Privacy\"." },
    ],
  },
];
