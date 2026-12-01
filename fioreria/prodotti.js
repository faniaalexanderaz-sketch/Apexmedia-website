/* =============================================================
   ANTICA FIORERIA DEL CENTRO — catalogo prodotti (fonte unica)
   Usato da collezione.html e prodotto.html. Il prezzo indicato
   è la taglia M; le altre taglie derivano dai fattori qui sotto.
   XL contiene il doppio dei fiori della M: vale 2×M ma si paga
   il 30% in meno del doppio — da qui il "risparmi il 30%".
   Gli articoli con tagliaUnica: true (decorazioni/oggettistica)
   non hanno taglie: si vendono in un formato unico.
   Campo opzionale "galleria": array di foto in più (oltre a "foto",
   che resta la copertina su card/collezione) da scorrere nella
   pagina del singolo prodotto, es. galleria: [p.foto, 'foto/x-2.jpg'].
   Se assente, la pagina prodotto mostra solo "foto".
   Campo opzionale "sconto": percentuale di uno sconto VERO, applicato al
   prezzo pagato al checkout. Per legge (art. 17-bis Codice del Consumo)
   il prezzo barrato deve essere il più basso degli ultimi 30 giorni:
   usalo solo su prodotti rimasti a prezzo pieno per almeno 30 giorni.
   I Saldi Estivi sono stati tolti il 26/11/2026.
   Campo opzionale "seoNatale": parole chiave per titolo della scheda e
   feed Google dei prodotti di Natale (es. "centrotavola natalizio fatto a mano").
   ============================================================= */
var AFC_TAGLIE = [
  { id: 'S',  nome: 'S',  fattore: 0.75, nota: 'Un pensiero: composizione raccolta' },
  { id: 'M',  nome: 'M',  fattore: 1,    nota: 'Il formato classico della bottega' },
  { id: 'L',  nome: 'L',  fattore: 1.5,  nota: 'Abbondante, per fare scena' },
  { id: 'XL', nome: 'XL', fattore: 1.4,  doppio: true, nota: 'Il doppio dei fiori della M' }
];

function afcPrezzoTaglia(prezzoM, taglia) {
  return Math.round(prezzoM * taglia.fattore);
}
/* valore pieno della XL (2 × M): serve per mostrare quanto risparmi */
function afcValoreXL(prezzoM) { return prezzoM * 2; }

/* Sconto percentuale opzionale per prodotto (campo "sconto").
   Applicato sul prezzo già calcolato per la taglia scelta. */
function afcPrezzoScontato(prezzo, prod) {
  return (prod && prod.sconto) ? Math.round(prezzo * (1 - prod.sconto / 100)) : prezzo;
}

/* Spedizione assicurata: 12€ per pacchi S/M, 15€ per pacchi L/XL —
   determinata dalla taglia scelta. Le taglie "L"/"XL"/"2" (Giardino
   Verticale in coppia) sono pacchi grandi; tutto il resto è S/M. Per i
   prodotti a taglia unica (senza oggetto taglia) si usa il campo
   opzionale "spedizioneTier" sul prodotto (default 'sm'). Il campo
   opzionale "spedizioneFissa" sul prodotto forza un costo specifico
   (es. il bonsai, troppo grande e pesante per la tariffa L/XL normale). */
var AFC_SPEDIZIONE = { sm: 12, lxl: 15 };
function afcSpedizioneTier(prod, taglia) {
  if (taglia && (taglia.id === 'L' || taglia.id === 'XL' || taglia.id === '2')) return 'lxl';
  if (!taglia && prod && prod.spedizioneTier === 'lxl') return 'lxl';
  return 'sm';
}
function afcSpedizioneCosto(prod, taglia) {
  if (prod && prod.spedizioneFissa) return prod.spedizioneFissa;
  return AFC_SPEDIZIONE[afcSpedizioneTier(prod, taglia)];
}

var AFC_PRODOTTI = [
  {
    slug: 'provenza',
    nome: 'Brezza di Provenza',
    fragile: true,
    prezzo: 75,
    taglie: [
      { id: 'S',  nome: 'S',  prezzo: 56,  nota: 'Un pensiero: composizione raccolta' },
      { id: 'M',  nome: 'M',  prezzo: 75,  nota: 'Il formato classico della bottega' },
      { id: 'L',  nome: 'L',  prezzo: 106, nota: 'Abbondante, per fare scena' },
      { id: 'XL', nome: 'XL', prezzo: 138, doppio: true, nota: 'Il doppio dei fiori della M' }
    ],
    tagliaFoto: 'M',
    foto: 'foto/p-provenza.jpg',
    cat: ['stagione', 'regali', 'estate'],
    rating: ['4,8', 12],
    avail: 'Spedizione in 48/72h',
    desc: 'Lisianthus viola e giallo, lavanda e limoni veri al tatto, in un\'urna bianca scolpita.',
    descLunga: 'Lisianthus color prugna e giallo miele, spighe dorate, lavanda e piccoli limoni real touch, composti in un vaso di ceramica bianca dalle decorazioni scolpite a mano. Un tripudio di colore che profuma di Provenza anche senza profumare affatto: perfetta su un tavolo luminoso o come regalo per chi ama i colori vivaci.'
  },
  {
    slug: 'cesta-primavera',
    nome: 'Cesta di Primavera',
    prezzo: 60,
    taglie: [
      { id: 'L', nome: 'L', prezzo: 60, nota: 'Formato generoso, unica taglia disponibile' }
    ],
    foto: 'foto/p-cesta-primavera.jpg',
    cat: ['bouquet', 'regali', 'primavera', 'mamma'],
    rating: ['4,9', 15],
    avail: 'Spedizione in 48/72h',
    desc: 'Peonie rosa e margherite viola, in una cesta intrecciata con manico.',
    descLunga: 'Peonie rosa carico, margherite viola e lilla tra foglie di felce, raccolte in una graziosa cesta di bambù intrecciato con manico, pronta da regalare così com\'è, senza bisogno di un vaso. Il formato più informale e conviviale della collezione: perfetta per una visita, un compleanno o un pensiero portato a mano.'
  },
  {
    slug: 'cesta-maggio',
    nome: 'Cesta di Maggio',
    prezzo: 53,
    taglie: [
      { id: 'M', nome: 'M', prezzo: 53, nota: 'Formato classico, unica taglia disponibile' }
    ],
    foto: 'foto/p-cesta-maggio.jpg',
    cat: ['bouquet', 'matrimonio', 'primavera'],
    rating: ['4,8', 11],
    avail: 'Spedizione in 48/72h',
    desc: 'Calle viola, rose crema e mughetto, in una cesta intrecciata con manico.',
    descLunga: 'Calle viola intense, rose color crema e delicati steli di mughetto, tra fili d\'erba e lavanda, raccolti in una cesta di bambù intrecciato con manico. Elegante e romantica, è la composizione giusta per un matrimonio in primavera o per chi ama i toni sfumati tra il viola e il crema.'
  },
  {
    slug: 'orto',
    nome: 'L\'Orto in Casa',
    prezzo: 78,
    taglie: [
      { id: 'S',  nome: 'S',  prezzo: 59,  nota: 'Un pensiero: composizione raccolta' },
      { id: 'M',  nome: 'M',  prezzo: 78,  nota: 'Il formato classico della bottega' },
      { id: 'L',  nome: 'L',  prezzo: 106, nota: 'Abbondante, per fare scena' },
      { id: 'XL', nome: 'XL', prezzo: 138, doppio: true, nota: 'Il doppio dei fiori della M' }
    ],
    foto: 'foto/p-orto.jpg',
    galleria: ['foto/p-orto.jpg', 'foto/p-orto-2.jpg', 'foto/p-orto-3.jpg'],
    cat: ['regali', 'novita', 'autunno'],
    badge: 'Novità',
    rating: ['5,0', 7],
    avail: 'Spedizione in 48/72h',
    desc: 'Peperoni, cipollotto, cipolla e peperoncini veri al tatto, su un tagliere in legno.',
    descLunga: 'Un peperone giallo, cipollotti, una cipolla dorata, peperoncini piccanti, foglie di insalata e piccoli pomodorini, tutti realizzati real touch, composti su un tagliere in legno naturale con un tocco di cannella e iuta. Un centrotavola originale e sorprendente per la cucina o la sala da pranzo: sembra appena raccolto dall\'orto, ma resta così per sempre.'
  },
  {
    slug: 'sole-campagna',
    nome: 'Sole di Campagna',
    prezzo: 69,
    taglie: [
      { id: 'S',  nome: 'S',  prezzo: 48,  nota: 'Un pensiero: composizione raccolta' },
      { id: 'M',  nome: 'M',  prezzo: 69,  nota: 'Il formato classico della bottega' },
      { id: 'L',  nome: 'L',  prezzo: 94,  nota: 'Abbondante, per fare scena' },
      { id: 'XL', nome: 'XL', prezzo: 131, doppio: true, nota: 'Il doppio dei fiori della M' }
    ],
    tagliaFoto: 'S',
    foto: 'foto/p-sole-campagna.jpg',
    galleria: ['foto/p-sole-campagna.jpg', 'foto/p-sole-campagna-2.jpg', 'foto/p-sole-campagna-3.jpg'],
    cat: ['stagione', 'regali', 'estate'],
    rating: ['4,7', 10],
    avail: 'Spedizione in 48/72h',
    desc: 'Girasole e margherite lilla su una fetta di legno naturale, con fiocco giallo.',
    descLunga: 'Un grande girasole al centro, circondato da margherite lilla e bianche, rose color crema e rametti di verde, appoggiato su una fetta di legno grezzo con un fiocco di raso giallo. Un piccolo centrotavola solare, perfetto per portare l\'estate in tavola tutto l\'anno.'
  },
  {
    slug: 'cuore-rose',
    nome: 'Cuore di Rose',
    prezzo: 85,
    taglie: [
      { id: 'S',  nome: 'S',  prezzo: 69,  nota: 'Un pensiero: composizione raccolta' },
      { id: 'M',  nome: 'M',  prezzo: 85,  nota: 'Il formato classico della bottega' },
      { id: 'L',  nome: 'L',  prezzo: 106, nota: 'Abbondante, per fare scena' },
      { id: 'XL', nome: 'XL', prezzo: 138, doppio: true, nota: 'Il doppio dei fiori della M' }
    ],
    tagliaFoto: 'S',
    foto: 'foto/p-cuore-rose.jpg',
    cat: ['natale', 'anniversario', 'mamma', 'regali', 'inverno'],
    badge: 'Più venduto',
    rating: ['4,9', 18],
    avail: 'Spedizione in 48/72h',
    desc: 'Rose e peonie rosa cipria, anemone, in un vaso verde con nastro e dettagli a cuore.',
    descLunga: 'Rose inglesi color cipria, peonie e un anemone dai toni rosa antico, raccolti in un piccolo vaso verde smeraldo con perline in rilievo, impreziositi da un nastro viola e un tocco di stoffa a cuoricini. Romantica e delicata, è la composizione ideale per San Valentino, un anniversario o semplicemente per dire "ti penso".'
  },
  {
    slug: 'sole-agrumi',
    nome: 'Sole e Agrumi',
    prezzo: 80,
    taglie: [
      { id: 'S',  nome: 'S',  prezzo: 58,  nota: 'Un pensiero: composizione raccolta' },
      { id: 'M',  nome: 'M',  prezzo: 80,  nota: 'Il formato classico della bottega' },
      { id: 'L',  nome: 'L',  prezzo: 105, nota: 'Abbondante, per fare scena' },
      { id: 'XL', nome: 'XL', prezzo: 138, doppio: true, nota: 'Il doppio dei fiori della M' }
    ],
    tagliaFoto: 'M',
    foto: 'foto/p-sole-agrumi.jpg',
    cat: ['stagione', 'regali', 'autunno'],
    rating: ['4,8', 13],
    avail: 'Spedizione in 48/72h',
    desc: 'Girasoli, limoni e mele veri al tatto, con iuta, in un vaso verde scolpito.',
    descLunga: 'Girasoli dorati, piccole rose color miele, limoni e mele real touch tra foglie lucide e un fiocco di iuta grezza, composti in un vaso verde scolpito a foglie. Allegra e abbondante, è la composizione perfetta per la cucina, un regalo di benvenuto o per chi ama i colori caldi della campagna.'
  },

  /* ---------- decorazioni / oggettistica — formato unico, no taglie ---------- */
  {
    slug: 'gatto-giardiniere',
    nome: 'Gatto Giardiniere',
    prezzo: 99,
    tagliaUnica: true,
    foto: 'foto/p-vaso-gatto.jpg',
    galleria: ['foto/p-vaso-gatto.jpg', 'foto/p-vaso-gatto-2.jpg'],
    cat: ['decorazioni', 'regali', 'novita'],
    badge: 'Novità',
    rating: ['5,0', 5],
    avail: 'Spedizione in 48/72h',
    desc: 'Un simpatico gatto ricoperto di muschio sintetico, accanto a un vaso di cotto con ortensia bianca.',
    descLunga: 'Un gatto scultoreo interamente ricoperto di muschio sintetico verde, seduto accanto a un piccolo vaso di cotto con un\'ortensia bianca real touch. Un pezzo d\'arredo originale e simpatico, perfetto per un davanzale, un ingresso o come regalo a chi ama gli oggetti fuori dal comune. Il vaso a forma di gatto è l\'oggetto in vendita; l\'ortensia lo accompagna.'
  },
  {
    slug: 'pannello-verde',
    nome: 'Giardino Verticale',
    prezzo: 100,
    taglie: [
      { id: '1', nome: '1 pezzo', prezzo: 100, nota: 'Un pannello singolo, da appoggiare o appendere' },
      { id: '2', nome: '2 pezzi', prezzo: 165, nota: 'Coppia di pannelli: parete verde più ampia, a prezzo ridotto' }
    ],
    foto: 'foto/p-pannello-verde.jpg',
    cat: ['decorazioni', 'novita'],
    badge: 'Novità',
    rating: ['4,7', 4],
    avail: 'Spedizione in 48/72h',
    desc: 'Giardino verticale in verde stabilizzato, per una parete sempre in fiore.',
    descLunga: 'Un giardino verticale ricoperto di muschi e licheni stabilizzati in diverse tonalità di verde, con rami decorativi intrecciati. Si appoggia o si appende, e trasforma una parete spoglia in un piccolo angolo di verde, senza bisogno di luce, acqua o manutenzione. Disponibile in formato singolo o in coppia, per comporre una parete più ampia.'
  },
  {
    slug: 'tiffany',
    nome: 'Tiffany',
    fragile: true,
    prezzo: 75,
    taglie: [
      { id: 'M', nome: 'M', prezzo: 75, nota: 'Formato classico, unica taglia disponibile' }
    ],
    foto: 'foto/p-tiffany.jpg',
    galleria: ['foto/p-tiffany.jpg', 'foto/p-tiffany-2.jpg', 'foto/p-tiffany-3.jpg'],
    cat: ['decorazioni', 'regali'],
    rating: ['4,9', 6],
    avail: 'Spedizione in 48/72h',
    desc: 'Quadro con fiori e foglie pressate sotto vetro, cornice color acqua.',
    descLunga: 'Una composizione di fiori e foglie dai toni verde-azzurro, in una cornice in legno dipinta color acqua. Un piccolo quadro botanico da appendere o appoggiare, che porta in casa la delicatezza di un giardino d\'altri tempi.'
  },
  {
    slug: 'cappello-fiorito',
    nome: 'Cappello Fiorito',
    prezzo: 38,
    taglie: [
      { id: 'S', nome: 'S', prezzo: 38, nota: 'Un pensiero: versione più raccolta' },
      { id: 'M', nome: 'M', prezzo: 49, nota: 'Il formato classico della bottega' }
    ],
    foto: 'foto/p-cappello.jpg',
    cat: ['decorazioni', 'regali'],
    rating: ['4,8', 8],
    avail: 'Spedizione in 48/72h',
    desc: 'Cappello di paglia con rosa lilla e fiori di campo applicati.',
    descLunga: 'Un cappello a tesa larga in paglia naturale, decorato con una grande rosa color lilla, fiori di campo e un nastro con scritte vintage. Un accessorio scenografico, perfetto da appendere in un ingresso country-chic o da regalare a chi ama lo stile boho.'
  },

  /* ---------- nuovi arrivi ---------- */
  {
    slug: 'girasoli-cannella',
    nome: 'Girasoli e Cannella',
    prezzo: 80,
    taglie: [
      { id: 'S',  nome: 'S',  prezzo: 58,  nota: 'Un pensiero: composizione raccolta' },
      { id: 'M',  nome: 'M',  prezzo: 80,  nota: 'Il formato classico della bottega' },
      { id: 'L',  nome: 'L',  prezzo: 106, nota: 'Abbondante, per fare scena' },
      { id: 'XL', nome: 'XL', prezzo: 138, doppio: true, nota: 'Il doppio dei fiori della M' }
    ],
    foto: 'foto/p-girasoli-cannella.jpg',
    galleria: ['foto/p-girasoli-cannella.jpg', 'foto/p-girasoli-cannella-2.jpg', 'foto/p-girasoli-cannella-3.jpg'],
    cat: ['stagione', 'autunno', 'regali', 'novita'],
    badge: 'Novità',
    rating: ['4,8', 2],
    avail: 'Spedizione in 48/72h',
    desc: 'Girasoli, rosa gialla e limone vero al tatto, con cannella e cardo secco, su piattino verde smerlato con fiocco di iuta.',
    descLunga: 'Grandi girasoli dai petali dorati si aprono accanto a una rosa gialla e a un limone real touch, tra bastoncini di cannella veri, cardo secco viola e spighe dorate, il tutto raccolto su un piattino verde smerlato e chiuso da un fiocco di iuta grezza. Una composizione calda e materica che profuma d\'autunno anche senza profumare: perfetta come centrotavola o come regalo per chi ama i toni caldi della stagione.'
  },
  {
    slug: 'autunno-in-tavola',
    nome: 'Autunno in Tavola',
    fragile: true,
    prezzo: 79,
    taglie: [
      { id: 'S',  nome: 'S',  prezzo: 60,  nota: 'Un pensiero: composizione raccolta' },
      { id: 'M',  nome: 'M',  prezzo: 79,  nota: 'Il formato classico della bottega' },
      { id: 'L',  nome: 'L',  prezzo: 109, nota: 'Abbondante, per fare scena' },
      { id: 'XL', nome: 'XL', prezzo: 138, doppio: true, nota: 'Il doppio dei fiori della M' }
    ],
    foto: 'foto/p-autunno-in-tavola.jpg',
    galleria: ['foto/p-autunno-in-tavola.jpg', 'foto/p-autunno-in-tavola-2.jpg', 'foto/p-autunno-in-tavola-3.jpg'],
    cat: ['stagione', 'autunno', 'regali'],
    rating: ['4,7', 6],
    avail: 'Spedizione in 48/72h',
    desc: 'Peperone, funghi e mela veri al tatto, con fiore lilla a sfera e spighe dorate, su vassoio in ceramica.',
    descLunga: 'Un peperone giallo lucido, funghetti e una mela rossa real touch, accanto a un fiore lilla a sfera vellutata, ortensie rosse e spighe di avena dorate, composti su un vassoio ovale in ceramica marrone. Un centrotavola caldo e materico che porta l\'autunno in casa senza mai appassire.'
  },
  {
    slug: 'bosco-di-rose',
    seoNatale: 'centrotavola natalizio con rose rosse',
    nome: 'Bosco di Rose di Sapone',
    prezzo: 80,
    taglie: [
      { id: 'S',  nome: 'S',  prezzo: 60,  nota: 'Un pensiero: composizione raccolta' },
      { id: 'M',  nome: 'M',  prezzo: 80,  nota: 'Il formato classico della bottega' },
      { id: 'L',  nome: 'L',  prezzo: 106, nota: 'Abbondante, per fare scena' },
      { id: 'XL', nome: 'XL', prezzo: 131, doppio: true, nota: 'Il doppio dei fiori della M' }
    ],
    foto: 'foto/p-bosco-di-rose.jpg',
    cat: ['natale', 'anniversario', 'regali', 'mamma'],
    rating: ['4,9', 9],
    avail: 'Spedizione in 48/72h',
    desc: 'Rose rosse e bordeaux con ortensie color malva, su una fetta di legno naturale.',
    descLunga: 'Rose rosse e bordeaux di diverse sfumature, aperte tra ortensie color malva e fogliame verde, raccolte in una composizione compatta su una fetta di legno grezzo. Un pensiero romantico e senza tempo, perfetto per un anniversario o per dire "ti voglio bene" senza troppe parole.'
  },
  {
    slug: 'trittico-di-rose',
    seoNatale: 'addobbi natalizi con rose rosse',
    nome: 'Trittico di Rose',
    fragile: true,
    prezzo: 100,
    tagliaUnica: true,
    foto: 'foto/p-trittico-di-rose.jpg',
    cat: ['natale', 'regali', 'anniversario', 'decorazioni'],
    badge: 'Novità',
    rating: ['4,9', 5],
    avail: 'Spedizione in 48/72h',
    desc: 'Tre piccole composizioni di rose rosse e crema, vendute insieme: coppa, spilla e piattino.',
    descLunga: 'Un trittico pensato per essere regalato o esposto insieme: una coppa di vetro con rose rosse e crema e nastro a cuoricini, una spilla-decorazione con rosa rossa e foglie autunnali, e un piattino con rose rosse, rosa cipria e bacche. Il prezzo comprende tutti e tre i pezzi, ciascuno perfetto anche da solo su una mensola diversa.'
  },
  {
    slug: 'agrumi-oro',
    seoNatale: 'centrotavola natalizio fatto a mano',
    nome: 'Agrumi d\'Oro',
    prezzo: 83,
    taglie: [
      { id: 'S',  nome: 'S',  prezzo: 68,  nota: 'Un pensiero: composizione raccolta' },
      { id: 'M',  nome: 'M',  prezzo: 83,  nota: 'Il formato classico della bottega' },
      { id: 'L',  nome: 'L',  prezzo: 104, nota: 'Abbondante, per fare scena' },
      { id: 'XL', nome: 'XL', prezzo: 134, doppio: true, nota: 'Il doppio dei fiori della M' }
    ],
    foto: 'foto/p-agrumi-oro.jpg',
    galleria: ['foto/p-agrumi-oro.jpg', 'foto/p-agrumi-oro-2.jpg', 'foto/p-agrumi-oro-3.jpg'],
    cat: ['natale', 'stagione', 'autunno', 'regali'],
    rating: ['4,8', 7],
    avail: 'Spedizione in 48/72h',
    desc: 'Limone, melagrana, rosa rossa e tulipani gialli con cannella, su piatto bianco smerlato.',
    descLunga: 'Un grande limone e una melagrana real touch, una rosa rossa vellutata e tulipani gialli aperti, tra bacche, rametti di cannella e fiori color avorio, composti su un piatto bianco dal bordo smerlato. Una composizione solare, perfetta come centrotavola d\'autunno.'
  },
  {
    slug: 'casetta-welcome',
    nome: 'Casetta "Welcome"',
    prezzo: 97,
    tagliaUnica: true,
    foto: 'foto/p-casetta-welcome.jpg',
    cat: ['decorazioni', 'regali'],
    badge: 'Novità',
    rating: ['4,8', 4],
    avail: 'Spedizione in 48/72h',
    desc: 'Casetta per uccellini in legno con cartello "Welcome" e tulipani rosa alla base.',
    descLunga: 'Una casetta per uccellini in legno naturale, col tetto a punta legato con corda di iuta e un piccolo uccellino in stoffa a rilievo sull\'ingresso, un cartello "Welcome" inciso e un bouquet di tulipani rosa e fiori bianchi alla base. Un pezzo d\'arredo country-chic per un balcone, un ingresso o un davanzale: si espone così com\'è, senza annaffiature.'
  },
  {
    slug: 'mezzanotte-in-fiore',
    seoNatale: 'centrotavola natalizio fatto a mano',
    nome: 'Mezzanotte in Fiore',
    fragile: true,
    prezzo: 82,
    taglie: [
      { id: 'S',  nome: 'S',  prezzo: 65,  nota: 'Un pensiero: composizione raccolta' },
      { id: 'M',  nome: 'M',  prezzo: 82,  nota: 'Il formato classico della bottega' },
      { id: 'L',  nome: 'L',  prezzo: 123, nota: 'Abbondante, per fare scena' },
      { id: 'XL', nome: 'XL', prezzo: 115, doppio: true, nota: 'Il doppio dei fiori della M' }
    ],
    foto: 'foto/p-mezzanotte-in-fiore.jpg',
    galleria: ['foto/p-mezzanotte-in-fiore.jpg', 'foto/p-mezzanotte-in-fiore-2.jpg', 'foto/p-mezzanotte-in-fiore-3.jpg'],
    cat: ['natale', 'premium', 'novita', 'regali'],
    badge: 'Novità',
    rating: ['4,9', 4],
    avail: 'Spedizione in 48/72h',
    desc: 'Rose nere e bianche tra spirali d\'argento e cardo verde, su piatto specchiato.',
    descLunga: 'Rose vellutate nere e rose bianche avorio, incorniciate da eleganti spirali metalliche color argento, cardo verde e foglie d\'edera, su un piatto dal riflesso specchiato. Una composizione moderna e di forte carattere, per chi cerca qualcosa di diverso dal solito bouquet, perfetta per un regalo scenografico o per un tavolo di design.'
  },
  {
    slug: 'cristallo-autunno',
    nome: 'Cristallo d\'Autunno',
    fragile: true,
    prezzo: 78,
    taglie: [
      { id: 'S',  nome: 'S',  prezzo: 62,  nota: 'Un pensiero: composizione raccolta' },
      { id: 'M',  nome: 'M',  prezzo: 78,  nota: 'Il formato classico della bottega' },
      { id: 'L',  nome: 'L',  prezzo: 117, nota: 'Abbondante, per fare scena' },
      { id: 'XL', nome: 'XL', prezzo: 109, doppio: true, nota: 'Il doppio dei fiori della M' }
    ],
    foto: 'foto/p-cristallo-autunno.jpg',
    galleria: ['foto/p-cristallo-autunno.jpg', 'foto/p-cristallo-autunno-2.jpg', 'foto/p-cristallo-autunno-3.jpg'],
    cat: ['natale', 'autunno', 'anniversario', 'regali'],
    rating: ['4,8', 6],
    avail: 'Spedizione in 48/72h',
    desc: 'Rose rosse e bianche, foglie ambrate e coda di coniglio, in una coppa di vetro.',
    descLunga: 'Rose rosse e bianche aperte tra foglie color ambra, cardo verde e morbide code di coniglio, composte in una coppa di vetro su base svasata, con un nastro a cuoricini rossi. Elegante e luminosa, porta un tocco d\'autunno romantico su qualsiasi tavolo o mensola.'
  },
  {
    slug: 'nautilus-ambra',
    nome: 'Nautilus d\'Ambra',
    fragile: true,
    prezzo: 99,
    taglie: [
      { id: 'S', nome: 'S', prezzo: 76, nota: 'Protea, composizione raccolta' },
      { id: 'M', nome: 'M', prezzo: 99, nota: 'Rose e mughetto, più abbondante' }
    ],
    foto: 'foto/p-nautilus-ambra.jpg',
    galleria: ['foto/p-nautilus-ambra.jpg', 'foto/p-nautilus-ambra-2.jpg', 'foto/p-nautilus-ambra-3.jpg'],
    cat: ['natale', 'regali', 'anniversario'],
    rating: ['4,7', 3],
    avail: 'Spedizione in 48/72h',
    desc: 'Vaso in vetro ambrato a spirale: taglia S con protea, taglia M con rose e mughetto.',
    descLunga: 'Un vaso in vetro ambrato dalla forma a spirale, come una conchiglia di nautilus. Nella taglia S accoglie protea e foglie scure; nella taglia M si arricchisce di rose giallo-rosa, mughetto bianco e bacche verdi, per una composizione più abbondante. Stesso vaso, la stessa cura artigianale, due modi diversi di viverlo.'
  },
  {
    slug: 'malva-lavanda',
    nome: 'Malva e Lavanda',
    prezzo: 65,
    taglie: [
      { id: 'S',  nome: 'S',  prezzo: 54,  nota: 'Un pensiero: composizione raccolta' },
      { id: 'M',  nome: 'M',  prezzo: 65,  nota: 'Il formato classico della bottega' },
      { id: 'L',  nome: 'L',  prezzo: 85,  nota: 'Abbondante, per fare scena' },
      { id: 'XL', nome: 'XL', prezzo: 110, doppio: true, nota: 'Il doppio dei fiori della M' }
    ],
    foto: 'foto/p-malva-lavanda.jpg',
    galleria: ['foto/p-malva-lavanda.jpg', 'foto/p-malva-lavanda-2.jpg', 'foto/p-malva-lavanda-3.jpg'],
    cat: ['primavera', 'anniversario', 'regali'],
    rating: ['4,8', 5],
    avail: 'Spedizione in 48/72h',
    desc: 'Ranuncolo malva, lavanda e orchidea screziata, in vaso argento martellato.',
    descLunga: 'Ranuncoli color malva, spighe di lavanda, fiori bianchi a spruzzo e un\'orchidea screziata viola, composti in un vaso argento dalla superficie martellata con un anello decorativo. Una palette delicata tra il malva e il lavanda, per un regalo elegante e mai scontato.'
  },
  {
    slug: 'bonsai-premium',
    seoNatale: 'pino decorativo per le feste',
    nome: 'Pino Bonsai Premium',
    prezzo: 2176,
    tagliaUnica: true,
    spedizioneFissa: 50,
    foto: 'foto/p-bonsai-premium.jpg',
    cat: ['natale', 'decorazioni', 'premium'],
    rating: ['5,0', 2],
    avail: 'Spedizione in 48/72h',
    desc: 'Grande bonsai di pino, alto 1,70 m e largo 1,50 m, con rose bianche tra i rami. Pezzo unico di altissima qualità.',
    descLunga: 'Un bonsai di pino artificiale di grandi dimensioni (alto circa 1,70 m e largo 1,50 m), dal tronco intrecciato e nodoso, legato con corda naturale alla base in muschio, con rose bianche e felci che spuntano discretamente tra i rami. Realizzato con una cura fuori dal comune, ramo per ramo, per un effetto realistico che si nota solo da vicino. Un pezzo d\'arredo importante per un ingresso, uno studio o una hall: la presenza scenica di un albero vero, senza bisogno di luce né di annaffiature.'
  },
  {
    slug: 'pettirosso-in-fiore',
    nome: 'Pettirosso in Fiore',
    fragile: true,
    prezzo: 156,
    taglie: [
      { id: 'L', nome: 'L', prezzo: 156, nota: 'Formato generoso, unica taglia disponibile' }
    ],
    foto: 'foto/p-pettirosso-in-fiore.jpg',
    galleria: ['foto/p-pettirosso-in-fiore.jpg', 'foto/p-pettirosso-in-fiore-2.jpg', 'foto/p-pettirosso-in-fiore-3.jpg'],
    cat: ['natale', 'primavera', 'regali'],
    rating: ['4,8', 4],
    avail: 'Spedizione in 48/72h',
    desc: 'Calle bianche, amarillide arancio, rosa e orchidee, in vaso con pettirosso dipinto.',
    descLunga: 'Calle bianche e un\'amarillide color arancio si aprono accanto a una rosa e delicate orchidee bianche, in un vaso di ceramica decorato con un pettirosso dipinto a mano. Fresca e luminosa, è la composizione giusta per augurare buona primavera o per un regalo di benvenuto.'
  },
  {
    slug: 'zaffiro-lavanda',
    seoNatale: 'centrotavola natalizio fatto a mano',
    nome: 'Zaffiro e Lavanda',
    prezzo: 79,
    taglie: [
      { id: 'S',  nome: 'S',  prezzo: 63,  nota: 'Un pensiero: composizione raccolta' },
      { id: 'M',  nome: 'M',  prezzo: 79,  nota: 'Il formato classico della bottega' },
      { id: 'L',  nome: 'L',  prezzo: 119, nota: 'Abbondante, per fare scena' },
      { id: 'XL', nome: 'XL', prezzo: 111, doppio: true, nota: 'Il doppio dei fiori della M' }
    ],
    foto: 'foto/p-zaffiro-lavanda.jpg',
    galleria: ['foto/p-zaffiro-lavanda.jpg', 'foto/p-zaffiro-lavanda-2.jpg', 'foto/p-zaffiro-lavanda-3.jpg'],
    cat: ['natale', 'premium', 'regali', 'anniversario'],
    badge: 'Novità',
    rating: ['4,9', 3],
    avail: 'Spedizione in 48/72h',
    desc: 'Rosa blu notte, lavanda e fiori rosa cipria, su piatto vintage con fiocco blu.',
    descLunga: 'Una rosa color blu notte, rara e sorprendente, circondata da lavanda, fiori rosa cipria e foglie argentate, composta su un piatto ovale dal decoro floreale vintage e chiusa da un grande fiocco blu zaffiro. Una composizione fuori dal comune per chi ama i colori insoliti e i regali che si notano.'
  },
  {
    slug: 'dame-fiorite',
    nome: 'Le Dame Fiorite',
    fragile: true,
    prezzo: 91,
    foto: 'foto/p-dame-fiorite.jpg',
    cat: ['regali', 'decorazioni'],
    badge: 'Novità',
    rating: ['4,9', 4],
    avail: 'Spedizione in 48/72h',
    desc: 'Coppia di vasi a testa di dama in ceramica dipinta a mano, con tulipani bianchi e ranuncoli rosa.',
    descLunga: 'Due vasi in ceramica a forma di testa di dama, dipinti a mano con dettagli diversi (una con fiocchi rossi a pois, l\'altra con collo arancio a pois neri), riempiti l\'una di tulipani bianchi, l\'altra di ranuncoli rosa e fiori di campo. Si vendono in coppia, per essere esposte insieme su una mensola o un comò. Nella foto sono raffigurate in taglia M.'
  },
  {
    slug: 'pinguino-panda',
    seoNatale: 'oggettistica natalizia in ceramica',
    nome: 'Pinguino e Panda Platino',
    fragile: true,
    prezzo: 26,
    taglie: [
      { id: 'pinguino', nome: 'Pinguino', prezzo: 26, nota: 'Solo la statuina del pinguino' },
      { id: 'panda',    nome: 'Panda',    prezzo: 26, nota: 'Solo la statuina del panda' },
      { id: 'coppia',   nome: 'Coppia',   prezzo: 52, nota: 'Pinguino e panda insieme' }
    ],
    foto: 'foto/p-pinguino-panda.jpg',
    cat: ['natale', 'decorazioni', 'regali'],
    rating: ['4,7', 3],
    avail: 'Spedizione in 48/72h',
    desc: 'Statuine in ceramica argentata: un pinguino e un panda, acquistabili separati o in coppia.',
    descLunga: 'Piccole statuine in ceramica smaltata color platino, un pinguino e un panda dal design essenziale e moderno. Si acquistano separatamente oppure in coppia. Un tocco decorativo minimal da abbinare eventualmente anche a una composizione floreale.'
  },
  {
    slug: 'borsa-lavanda',
    nome: 'Borsa di Lavanda',
    prezzo: 95,
    taglie: [
      { id: 'XL', nome: 'XL', prezzo: 95, nota: 'Formato generoso, unica taglia disponibile' }
    ],
    foto: 'foto/p-borsa-lavanda.jpg',
    galleria: ['foto/p-borsa-lavanda.jpg', 'foto/p-borsa-lavanda-2.jpg', 'foto/p-borsa-lavanda-3.jpg'],
    cat: ['regali', 'primavera', 'mamma'],
    rating: ['4,8', 6],
    avail: 'Spedizione in 48/72h',
    desc: 'Borsa in paglia ricamata a paillettes, con rose rosa, ortensia lilla e lavanda. Solo in taglia XL.',
    descLunga: 'Una borsa intrecciata in paglia naturale, impreziosita da un ricamo a paillettes nei toni del lilla e del malva, colma di rose rosa, un\'ortensia color malva e lavanda. Un\'idea regalo originale, doppiamente utile: si può tenere in vista come composizione o svuotare e usare come borsa vera. Disponibile solo nel formato XL, il più generoso.'
  },

  /* ---------- anfore e ampolle in ceramica ---------- */
  {
    slug: 'anfora-sole',
    nome: 'L\'Anfora del Sole',
    taglie: [
      { id: 'M', nome: 'M', prezzo: 43, nota: 'Formato classico, unica taglia disponibile' }
    ],
    foto: 'foto/p-anfore-sole.png',
    cat: ['novita', 'decorazioni', 'regali', 'estate'],
    badge: 'Novità',
    rating: ['5,0', 2],
    avail: 'Spedizione in 48/72h',
    desc: 'Anfora in ceramica stile "olive oil", colma di ranuncoli real touch giallo oro o arancio. Venduta singolarmente, non in coppia.',
    descLunga: 'Un\'anfora in ceramica rustica dal collo rosa antico e dal corpo color avorio, decorata come un vecchio vaso da olio con tanto di ramo d\'ulivo stampato, colma di ranuncoli real touch dai petali fitti e vellutati, nella variante giallo oro oppure in quella sfumata dal giallo all\'arancio, tra foglie verde scuro. La foto ne mostra due affiancate solo per far vedere entrambe le varianti di colore disponibili: il prodotto in vendita è una singola anfora, non una coppia, disponibile solo in taglia M.'
  },
  {
    slug: 'anfora-girasoli',
    nome: 'Anfora di Girasoli',
    taglie: [
      { id: 'M', nome: 'M', prezzo: 39, nota: 'Formato classico, unica taglia disponibile' }
    ],
    foto: 'foto/p-anfora-girasoli.png',
    cat: ['novita', 'decorazioni', 'regali', 'estate'],
    badge: 'Novità',
    rating: ['4,9', 2],
    avail: 'Spedizione in 48/72h',
    desc: 'Anfora in ceramica dipinta a mano con girasoli, con un bouquet di ranuncoli real touch giallo e arancio.',
    descLunga: 'Un\'anfora slanciata in ceramica color avorio, interamente dipinta a mano con girasoli che risalgono dalla base al collo, da cui sboccia un bouquet asimmetrico di ranuncoli real touch: alcuni giallo pieno, altri sfumati d\'arancio ai bordi, tra foglie verde scuro lucide. Ogni anfora è decorata a mano, un tocco solare e informale, perfetto per una cucina o un davanzale luminoso. Disponibile solo in taglia M, il formato in cui è stata pensata questa composizione.'
  },

  /* ---------- rose di sapone / scatole regalo ---------- */
  {
    slug: 'scrigno-rose-sapone',
    seoNatale: 'idea regalo di Natale con rose di sapone',
    nome: 'Scrigno di Rose di Sapone',
    taglie: [
      { id: 'M', nome: 'M', prezzo: 44, nota: 'Formato classico, unica taglia disponibile' }
    ],
    foto: 'foto/p-scrigno-rose-sapone.png',
    cat: ['natale', 'novita', 'decorazioni', 'regali', 'anniversario'],
    badge: 'Novità',
    rating: ['5,0', 3],
    avail: 'Spedizione in 48/72h',
    desc: 'Rose di sapone gialle e rosse in una scatola cilindrica con base in velluto rosso e farfalla dorata con strass.',
    descLunga: 'Non fiori veri, ma rose di sapone: petali profumati modellati a forma di rosa, qui composti in un cerchio di rose gialle che racchiude un cuore di rose rosse, dentro una scatola cilindrica trasparente con base rivestita in velluto rosso e una farfalla dorata impreziosita da strass a coronare il tutto. Un\'idea regalo che unisce l\'eleganza di un bouquet alla praticità di una saponetta profumata, pronta da esporre o da usare. Disponibile solo in taglia M.'
  },

  /* ---------- alzate in vetro con agrumi ---------- */
  {
    slug: 'trionfo-agrumi',
    nome: 'Trionfo di Agrumi',
    taglie: [
      { id: 'S', nome: 'S', prezzo: 45, nota: 'Un pensiero: composizione raccolta, con lime e rose bianche' },
      { id: 'M', nome: 'M', prezzo: 68, nota: 'Il formato classico della bottega' },
      { id: 'L', nome: 'L', prezzo: 89, nota: 'Abbondante, con grandi limoni, tulipani gialli e fiocco di raso, per fare scena' }
    ],
    foto: 'foto/p-trionfo-agrumi.png',
    cat: ['novita', 'decorazioni', 'regali', 'estate'],
    badge: 'Novità',
    rating: ['4,9', 2],
    avail: 'Spedizione in 48/72h',
    desc: 'Limoni e lime real touch con tulipani gialli, rose, alstroemeria e fiori secchi, su un\'elegante alzata in vetro.',
    descLunga: 'Grandi limoni e tulipani gialli nella versione più abbondante, piccoli lime e rose color avorio con un cordoncino dorato in quella più raccolta: due anime della stessa composizione, entrambe arricchite da alstroemeria, banksia e fiori secchi color panna, su una raffinata alzata in vetro stile cake stand. Un centrotavola luminoso che profuma di agrumeto, perfetto per una tavola estiva o come regalo per chi ama gli allestimenti curati nei dettagli.'
  },

  /* ---------- ultimi arrivi ---------- */
  {
    slug: 'fiamma-tropicale',
    seoNatale: 'pianta decorativa natalizia rossa',
    nome: 'Fiamma Tropicale',
    taglie: [
      { id: 'XL', nome: 'XL', prezzo: 159, nota: 'Pianta adulta, pezzo unico: unica taglia disponibile' }
    ],
    foto: 'foto/p-fiamma-tropicale.jpg',
    cat: ['natale', 'decorazioni', 'regali', 'novita'],
    badge: 'Novità',
    rating: ['4,8', 3],
    avail: 'Spedizione in 48/72h',
    desc: 'Guzmania rossa dalle foglie a fiamma, in vaso nero opaco: una pianta esotica sempre in fiore.',
    descLunga: 'Una guzmania dalle foglie coriacee color rosso fuoco, disposte a raggiera come una fiamma immobile, sopra un folto ciuffo di foglie verde smeraldo, in un semplice vaso nero opaco. Una pianta esotica dal grande impatto scenico, perfetta per un salotto o un ufficio: non chiede luce diretta né annaffiature, solo un posto in vista. Disponibile solo in taglia XL, pezzo unico.'
  },
  {
    slug: 'nuvola-di-petali',
    nome: 'Nuvola di Petali',
    fragile: true,
    prezzo: 72,
    taglie: [
      { id: 'S',  nome: 'S',  prezzo: 54,  nota: 'Un pensiero: composizione raccolta' },
      { id: 'M',  nome: 'M',  prezzo: 72,  nota: 'Il formato classico della bottega' },
      { id: 'L',  nome: 'L',  prezzo: 98,  nota: 'Abbondante, per fare scena' },
      { id: 'XL', nome: 'XL', prezzo: 129, doppio: true, nota: 'Il doppio dei fiori della M' }
    ],
    foto: 'foto/p-nuvola-di-petali.jpg',
    cat: ['stagione', 'regali', 'primavera'],
    badge: 'Novità',
    rating: ['4,7', 2],
    avail: 'Spedizione in 48/72h',
    desc: 'Ortensie color salvia e malva, rose cipria e fiori rosa a sfera, in una coppa di vetro su stelo.',
    descLunga: 'Ortensie nei toni del salvia e del malva si aprono accanto a rose color cipria e piccoli fiori rosa a sfera, raccolti in un\'elegante coppa di vetro trasparente su base a calice. Una nuvola di petali pastello che sembra sospesa, perfetta su una consolle o un tavolo da pranzo per un tocco romantico e mai scontato.'
  },
  {
    slug: 'sonno-angelo',
    seoNatale: 'decorazione natalizia con angioletto',
    nome: 'Il Sonno dell\'Angelo',
    prezzo: 58,
    tagliaUnica: true,
    foto: 'foto/p-angelo-rosa.jpg',
    cat: ['natale', 'decorazioni', 'regali', 'anniversario'],
    badge: 'Novità',
    rating: ['4,9', 3],
    avail: 'Spedizione in 48/72h',
    desc: 'Angioletto in granito al 100%, addormentato accanto a un piccolo vaso con rosa rossa e bacche.',
    descLunga: 'Un angioletto scolpito in granito al 100%, dalla superficie ruvida e naturale, raccolto in un sonno silenzioso accanto a un piccolo vaso decorato a rilievo, da cui sboccia una rosa rossa vellutata tra bacche scarlatte e foglie verdi. Un pensiero delicato e senza tempo, adatto a un ricordo caro o a un angolo raccolto della casa.'
  },
  {
    slug: 'coroncina-autunno',
    nome: 'Coroncina d\'Autunno',
    prezzo: 48,
    tagliaUnica: true,
    foto: 'foto/p-coroncine-autunno.jpg',
    cat: ['decorazioni', 'autunno', 'regali'],
    badge: 'Novità',
    rating: ['4,8', 4],
    avail: 'Spedizione in 48/72h',
    desc: 'Coroncina di fiori secchi nei toni del bordeaux, del senape e del lavanda, con nastro dorato.',
    descLunga: 'Una piccola coroncina di fiori secchi ed essiccati (statice, elicriso e bacche) nei toni caldi del bordeaux, del senape e del lavanda polveroso, chiusa da un nastro dorato. La foto ne mostra due affiancate solo per mostrare il dettaglio della lavorazione: il prodotto in vendita è una singola coroncina, perfetta da appendere a una porta o da regalare come piccolo pensiero d\'autunno.'
  },
  {
    slug: 'brocca-maggio',
    nome: 'Brocca di Maggio',
    prezzo: 62,
    taglie: [
      { id: 'S',  nome: 'S',  prezzo: 48,  nota: 'Un pensiero: composizione raccolta' },
      { id: 'M',  nome: 'M',  prezzo: 62,  nota: 'Il formato classico della bottega' },
      { id: 'L',  nome: 'L',  prezzo: 84,  nota: 'Abbondante, per fare scena' },
      { id: 'XL', nome: 'XL', prezzo: 110, doppio: true, nota: 'Il doppio dei fiori della M' }
    ],
    foto: 'foto/p-brocca-lavanda.jpg',
    cat: ['primavera', 'stagione', 'regali'],
    rating: ['4,8', 2],
    avail: 'Spedizione in 48/72h',
    desc: 'Rose gialle e spighe di lavanda, in una brocca di ceramica bianca dal fascino rustico.',
    descLunga: 'Piccole rose gialle dai petali arrotolati si aprono tra spighe di lavanda viola e foglie verde scuro, raccolte in una brocca di ceramica bianca smaltata dal fascino un po\' vissuto, con tanto di manico. Un bouquet allegro e informale, che porta il sole di maggio anche nelle giornate più grigie.'
  },
  {
    slug: 'nodo-girasoli',
    nome: 'Nodo di Girasoli',
    taglie: [
      { id: 'M', nome: 'M', prezzo: 48, nota: 'Formato classico, unica taglia disponibile' }
    ],
    foto: 'foto/p-nodo-girasoli.jpg',
    cat: ['novita', 'decorazioni', 'regali', 'estate'],
    badge: 'Novità',
    rating: ['4,8', 2],
    avail: 'Spedizione in 48/72h',
    desc: 'Bottiglia in ceramica dipinta a girasoli, legata con corda di iuta al collo, colma di rose gialle a boccioli pieni.',
    descLunga: 'Una bottiglia in ceramica dal corpo dipinto interamente a girasoli su fondo verde salvia, stretta al collo da una corda di iuta annodata, da cui sboccia un folto mazzo di rose gialle a boccioli pieni tra larghe foglie verde scuro. Un tocco pittorico e conviviale, perfetto per una cucina di campagna o per chi ama i vasi che raccontano una storia. Disponibile solo in taglia M.'
  },
  {
    slug: 'brezza-conchiglie',
    nome: 'Brezza di Conchiglie',
    prezzo: 54,
    tagliaUnica: true,
    foto: 'foto/p-brezza-conchiglie.jpg',
    cat: ['decorazioni', 'regali', 'estate'],
    badge: 'Novità',
    rating: ['4,9', 2],
    avail: 'Spedizione in 48/72h',
    desc: 'Corona intrecciata di conchiglie naturali nei toni del bianco e del tortora, con perle e rametti di corallo.',
    descLunga: 'Una corona interamente composta da conchiglie naturali (capesante, chiocciole, frammenti di corallo bianco e legno alla deriva) nei toni tenui del bianco, del tortora e del rosa conchiglia, punteggiata da piccole perle. Una ghirlanda che profuma di vacanza anche fuori stagione, perfetta su una porta d\'estate, in bagno o su una parete in stile marino.'
  },
  {
    slug: 'regina-capo',
    seoNatale: 'centrotavola natalizio fatto a mano',
    nome: 'La Regina del Capo',
    fragile: true,
    prezzo: 92,
    taglie: [
      { id: 'S',  nome: 'S',  prezzo: 72,  nota: 'Un pensiero: composizione raccolta' },
      { id: 'M',  nome: 'M',  prezzo: 92,  nota: 'Il formato classico della bottega' },
      { id: 'L',  nome: 'L',  prezzo: 138, nota: 'Abbondante, per fare scena' },
      { id: 'XL', nome: 'XL', prezzo: 129, doppio: true, nota: 'Il doppio dei fiori della M' }
    ],
    foto: 'foto/p-regina-capo.jpg',
    cat: ['natale', 'premium', 'regali', 'anniversario'],
    badge: 'Novità',
    rating: ['4,9', 2],
    avail: 'Spedizione in 48/72h',
    desc: 'Una maestosa protea rosa, ortensie color malva e una rosa rossa vellutata, su un\'elegante alzata in vetro verde smeraldo.',
    descLunga: 'Una grande protea color rosa cipria, la "regina" dei fiori sudafricani, si apre al centro di ortensie color malva, una rosa rossa vellutata e delicati fiori lilla a spruzzo, tra larghe foglie tropicali, il tutto sollevato su un\'alzata in vetro verde smeraldo dal bordo dorato. Una composizione scenografica e rara, pensata per chi ama i fiori che non si vedono tutti i giorni.'
  }
];

var AFC_CATEGORIE = [
  ['tutti', 'Tutti'],
  ['natale', 'Regali di Natale'],
  ['novita', 'Novità'],
  ['stagione', 'Fiori di stagione'],
  ['regali', 'Regali floreali'],
  ['anniversario', 'Anniversario'],
  ['matrimonio', 'Matrimonio'],
  ['mamma', 'Festa della Mamma'],
  ['bouquet', 'Bouquet'],
  ['primavera', 'Primavera'],
  ['estate', 'Estate'],
  ['autunno', 'Autunno'],
  ['inverno', 'Inverno'],
  ['decorazioni', 'Decorazioni']
];

function afcProdotto(slug) {
  for (var i = 0; i < AFC_PRODOTTI.length; i++) {
    if (AFC_PRODOTTI[i].slug === slug) return AFC_PRODOTTI[i];
  }
  return null;
}

/* =============================================================
   REGOLE DI PREZZO (fonte unica per sito e server)
   Il sito le usa solo per MOSTRARE i prezzi. L'importo che si paga
   lo ricalcola sempre il server (api/_prezzi.js) da queste stesse
   tabelle: qualunque prezzo mandato dal browser viene ignorato.
   ============================================================= */
var AFC_SOGLIA_SPEDIZIONE_GRATIS = 99; // € di merce, dopo il coupon
var AFC_COSTO_CONTRASSEGNO = 15;       // € fissi, sostituisce la spedizione
var AFC_COUPON = { BENVENUTO10: 10 };  // codice: percentuale (solo primo ordine)

/* campagna di Natale: date usate da natale.js (banner) e dal server
   (biglietto in omaggio). Cambiarle solo qui. */
var AFC_NATALE = {
  ultimoOrdine: '2026-12-22T23:59:59+01:00', // consegna entro Natale
  fine: '2026-12-27T00:00:00+01:00'          // dopo, la campagna si spegne
};
function afcNataleAttivo(ora) {
  return (ora || new Date()) < new Date(AFC_NATALE.fine);
}

/* extra del checkout: id stabile, nome e prezzo in € */
var AFC_EXTRA = {
  vaso:        { nome: 'Vaso in vetro', prezzo: 10 },
  biglietto:   { nome: 'Biglietto scritto a mano', prezzo: 5, omaggioANatale: true },
  cioccolatini: { nome: 'Cioccolatini artigianali', prezzo: 8 },
  candela:     { nome: 'Candela botanica', prezzo: 12 }
};
function afcPrezzoExtra(id, ora) {
  var e = AFC_EXTRA[id];
  if (!e) return null;
  return (e.omaggioANatale && afcNataleAttivo(ora)) ? 0 : e.prezzo;
}

/* prezzo in € di un prodotto in una taglia (sconto prodotto incluso).
   tagliaId: 'S'/'M'/'L'/'XL'/... oppure 'U' per i pezzi a taglia unica.
   Restituisce null se la combinazione non esiste. */
function afcTaglia(prod, tagliaId) {
  if (!prod) return null;
  if (prod.tagliaUnica) return tagliaId == null || tagliaId === 'U' ? { id: 'U', nome: 'Unica' } : null;
  var lista = prod.taglie || AFC_TAGLIE;
  for (var i = 0; i < lista.length; i++) if (lista[i].id === tagliaId) return lista[i];
  return null;
}
function afcPrezzoProdotto(prod, tagliaId) {
  var t = afcTaglia(prod, tagliaId);
  if (!t) return null;
  var base = prod.tagliaUnica ? prod.prezzo : (t.prezzo != null ? t.prezzo : afcPrezzoTaglia(prod.prezzo, t));
  return afcPrezzoScontato(base, prod);
}

/* prezzo unitario in centesimi dopo il coupon: arrotondato riga per
   riga, uguale a quello che il server manda al pagamento */
function afcCentesimiConCoupon(prezzoEuro, pct) {
  return Math.round(prezzoEuro * 100 * (100 - (pct || 0)) / 100);
}

/* esportato solo lato server (Node/Vercel): il browser ignora questo blocco,
   così le funzioni API possono riusare lo stesso catalogo senza duplicarlo */
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    AFC_PRODOTTI: AFC_PRODOTTI, AFC_TAGLIE: AFC_TAGLIE, AFC_EXTRA: AFC_EXTRA, AFC_COUPON: AFC_COUPON,
    AFC_NATALE: AFC_NATALE, AFC_SOGLIA_SPEDIZIONE_GRATIS: AFC_SOGLIA_SPEDIZIONE_GRATIS,
    AFC_COSTO_CONTRASSEGNO: AFC_COSTO_CONTRASSEGNO,
    afcProdotto: afcProdotto, afcPrezzoScontato: afcPrezzoScontato, afcTaglia: afcTaglia,
    afcPrezzoProdotto: afcPrezzoProdotto, afcPrezzoExtra: afcPrezzoExtra,
    afcSpedizioneCosto: afcSpedizioneCosto, afcCentesimiConCoupon: afcCentesimiConCoupon,
    afcNataleAttivo: afcNataleAttivo
  };
}
