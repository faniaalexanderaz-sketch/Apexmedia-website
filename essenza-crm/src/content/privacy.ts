/* Pagina "Privacy" (Impostazioni → Privacy): cosa dice il GDPR a chi usa il gestionale.
   Per modificarla: cambia il testo cinese (zh) e quello italiano (it) di ogni riga.
   Non è una consulenza legale: il testo da far firmare ai clienti va verificato da un consulente. */

export type PrivacyBlock = { title: [string, string]; items: [string, string][] };

export const PRIVACY: PrivacyBlock[] = [
  {
    title: ["我们保存哪些客户信息", "Quali dati dei clienti conserviamo"],
    items: [
      ["姓名、电话、邮箱、生日：用来预约、联系客户和生日问候。", "Nome, telefono, email, compleanno: per appuntamenti, contatti e auguri."],
      ["来访记录、价格、礼品卡、积分卡、套餐：用来管理服务和收入。", "Visite, prezzi, buoni, tessera fedeltà, pacchetti: per gestire i servizi e gli incassi."],
      ["喜好和备注：只写对服务有用的内容（压力大小、喜欢的精油），不写和服务无关的私人信息。", "Preferenze e note: solo ciò che serve al trattamento (pressione, oli preferiti), niente informazioni private non necessarie."],
    ],
  },
  {
    title: ["健康信息", "Informazioni sulla salute"],
    items: [
      ["过敏、怀孕、手术等属于“特殊数据”，必须先得到客户的明确同意。", "Allergie, gravidanza, interventi sono \"dati particolari\": serve prima il consenso esplicito del cliente."],
      ["没有勾选“同意保存健康信息”时，客户卡里不会显示健康信息栏。", "Senza la spunta \"consenso dati salute\" il riquadro salute nella scheda non compare."],
      ["只写做护理需要知道的内容。", "Scrivi solo ciò che serve per fare il trattamento in sicurezza."],
    ],
  },
  {
    title: ["推广消息", "Messaggi promozionali"],
    items: [
      ["只有勾选“同意接收推广”的客户才能收到优惠和活动消息。", "Offerte e promozioni solo a chi ha la spunta \"consenso promozioni\"."],
      ["预约提醒、礼品卡到期提醒属于服务消息，可以发给所有客户。", "Promemoria degli appuntamenti e scadenze dei buoni sono messaggi di servizio: si possono mandare a tutti."],
      ["客户说不想再收到消息时，马上取消勾选。", "Se il cliente dice che non vuole più messaggi, togli subito la spunta."],
    ],
  },
  {
    title: ["客户的权利", "I diritti del cliente"],
    items: [
      ["客户可以要求查看、修改或删除自己的信息。必须在 30 天内答复。", "Il cliente può chiedere di vedere, correggere o cancellare i suoi dati. Va risposto entro 30 giorni."],
      ["查看：在客户卡里可以看到全部信息，可以导出给客户。", "Vedere: nella scheda c'è tutto, si può esportare e consegnare."],
      ["删除：“归档”只是隐藏客户，信息还在。客户要求删除时，请联系 Apex Media 管理员做“永久删除”。", "Cancellare: \"Archivia\" nasconde soltanto, i dati restano. Se il cliente chiede la cancellazione, chiedi all'admin di Apex Media la \"Elimina definitivamente\"."],
    ],
  },
  {
    title: ["谁可以看到这些信息", "Chi può vedere i dati"],
    items: [
      ["只有有账户的人可以登录。每个人用自己的账户，不要共用密码。", "Entra solo chi ha un account. Ognuno usa il suo, la password non si presta."],
      ["技师看不到收入统计，也不能导出数据。", "Le operatrici non vedono gli incassi e non possono esportare."],
      ["所有修改都会记录：谁、什么时候、改了什么。", "Ogni modifica viene registrata: chi, quando, che cosa."],
    ],
  },
  {
    title: ["数据保存在哪里", "Dove sono i dati"],
    items: [
      ["数据库在欧盟（德国法兰克福），网络传输全部加密。", "Il database è nell'Unione europea (Francoforte), le connessioni sono cifrate."],
      ["每天自动备份，备份保留 30 天后自动删除。", "Backup ogni notte, cancellati da soli dopo 30 giorni."],
      ["不再来的客户：建议 5 年后归档或删除。", "Clienti che non vengono più: consigliato archiviare o cancellare dopo 5 anni."],
    ],
  },
  {
    title: ["登记新客户时要做什么", "Cosa fare quando registri un cliente nuovo"],
    items: [
      ["告诉客户我们为什么保存信息，给客户看店里的隐私说明。", "Spiega perché conserviamo i dati e fai vedere l'informativa del centro."],
      ["问客户是否同意接收推广，是否同意保存健康信息，然后勾选。日期会自动保存。", "Chiedi se accetta le promozioni e se accetta di salvare le informazioni sulla salute, poi metti le spunte: la data si salva da sola."],
    ],
  },
];
