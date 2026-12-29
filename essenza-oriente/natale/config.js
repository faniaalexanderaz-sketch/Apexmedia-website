/* TEMA DI NATALE: unico file da toccare. Dopo ogni modifica: node genera-sito.js
   Per togliere tutto: cancella la cartella natale/ e rilancia il generatore. */
module.exports = {
  attivo: true,
  inizio: '2026-12-01T00:00:00+01:00',
  fine: '2027-01-07T00:00:00+01:00',   // spento da questo istante: il 6 gennaio (ora di Roma) è compreso
  neve: 1,                             // 0 = niente neve, 1 = normale
  buoniAttivi: true,                   // interruttore separato: la sezione buoni può restare dopo le feste
  buoni: [
    { id: 'buono_50', it: 'Buono da 50 €', zh: '50 € 礼品券' },
    { id: 'buono_100', it: 'Buono da 100 €', zh: '100 € 礼品券' },
    { id: 'buono_due_massaggi', it: 'Buono due massaggi', zh: '双次按摩礼品券' }, // prezzo da confermare
  ],
  testi: {
    it: {
      barra: 'Buoni regalo di Natale disponibili.', barraLink: 'Scopri come regalarli', chiudi: 'Chiudi avviso',
      auguri: "Buone feste da Essenza d'Oriente.",
      h2: "Un'ora di calma da regalare.",
      testo: 'Scegli il buono, scrivici su WhatsApp e concordiamo insieme come ritirarlo. Chi lo riceve prenota quando preferisce.',
      scegli: 'Scegli il buono', bottone: 'Richiedi il buono su WhatsApp', immagine: 'Immagine indicativa',
      msg: "Ciao, vorrei regalare un {buono} di Essenza d'Oriente. Come posso fare?",
    },
    /* da far rileggere al centro */
    zh: {
      barra: '圣诞礼品券现已推出。', barraLink: '了解如何赠送', chiudi: '关闭提示',
      auguri: '东方之心养生馆祝您节日快乐。',
      h2: '送TA一小时的宁静。',
      testo: '选好礼品券，通过 WhatsApp 联系我们，一起商定领取方式。收到礼品券的人可自选时间预约。',
      scegli: '选择礼品券', bottone: '通过 WhatsApp 索取礼品券', immagine: '图片仅供参考',
      msg: '您好，我想赠送一张东方之心养生馆的{buono}，请问如何办理？',
    },
  },
};
