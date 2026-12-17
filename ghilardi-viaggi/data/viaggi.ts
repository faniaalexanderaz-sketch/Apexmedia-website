/* Catalogo: 8 viaggi inventati. Prezzi in euro interi, per persona. */

export type Inchiostro = "blu" | "rosso" | "verde";
export type Forma = "tondo" | "rettangolo" | "ottagono" | "ovale" | "esagono";
export type Mezzo = "aereo" | "nave" | "strada" | "pullman";

export type Giorno = { g: string; titolo: string; testo: string };

export type Viaggio = {
  slug: string;
  codice: string;
  gruppo: "a" | "b";
  nome: string;
  sottotitolo: string;
  formula: string;
  giorni: number;
  notti: number;
  prezzoDa: number;
  periodo: string;
  partenza: string;
  prossima: string; // ISO della prossima partenza consigliata
  sommario: string;
  itinerario: Giorno[];
  incluso: string[];
  escluso: string[];
  documenti: string[];
  timbro: {
    forma: Forma;
    inchiostro: Inchiostro;
    paese: string;
    citta: string;
    data: string;
    mezzo: Mezzo;
    /* centro e larghezza in % della pagina, rotazione in gradi: [desktop, telefono] */
    pos: { d: [number, number, number, number]; m: [number, number, number, number] };
  };
};

export const VIAGGI: Viaggio[] = [
  {
    slug: "giappone",
    codice: "GV-JP-14",
    gruppo: "a",
    nome: "Giappone",
    sottotitolo: "14 giorni, da Tokyo a Kyoto",
    formula: "Individuale su misura",
    giorni: 14,
    notti: 12,
    prezzoDa: 4290,
    periodo: "Fine marzo – maggio, ottobre – novembre",
    partenza: "Milano Malpensa",
    prossima: "2027-04-12",
    sommario:
      "Cinque tappe collegate in treno con il Japan Rail Pass: Tokyo, Hakone, Kanazawa, Kyoto e Nara. Due notti in ryokan con cena, il resto in hotel a tre e quattro stelle vicino alle stazioni.",
    itinerario: [
      { g: "1", titolo: "Milano – Tokyo", testo: "Volo diretto da Malpensa, 12 ore e 40. Pasti a bordo." },
      { g: "2", titolo: "Tokyo", testo: "Arrivo a Haneda alle 10:25. Trasferimento privato in hotel a Asakusa, pomeriggio libero." },
      { g: "3", titolo: "Tokyo", testo: "Mercato esterno di Tsukiji alle 8:00, poi Ginza e i giardini del Palazzo Imperiale con guida in italiano." },
      { g: "4", titolo: "Tokyo", testo: "Giornata libera. Proposta: Yanaka a piedi e il museo Nezu, biglietti prenotati." },
      { g: "5", titolo: "Tokyo – Hakone", testo: "Treno Romancecar, 85 minuti. Notte in ryokan con bagno termale e cena kaiseki." },
      { g: "6", titolo: "Hakone", testo: "Funivia di Owakudani e battello sul lago Ashi. Il Fuji si vede in media 4 giorni su 10." },
      { g: "7", titolo: "Hakone – Kanazawa", testo: "Shinkansen via Tokyo, 3 ore e 30. Pomeriggio al quartiere dei samurai di Nagamachi." },
      { g: "8", titolo: "Kanazawa", testo: "Giardino Kenrokuen all'apertura, mercato Omicho, laboratorio di foglia d'oro." },
      { g: "9", titolo: "Kanazawa – Kyoto", testo: "Treno Thunderbird, 2 ore e 15. Sera a Pontocho." },
      { g: "10", titolo: "Kyoto", testo: "Fushimi Inari alle 7:00, prima dei gruppi. Pomeriggio a Higashiyama con guida." },
      { g: "11", titolo: "Kyoto", testo: "Arashiyama, bosco di bambù e tempio Tenryuji. Cerimonia del tè alle 16:00." },
      { g: "12", titolo: "Nara", testo: "Treno locale, 45 minuti. Todaiji e parco dei cervi. Rientro a Kyoto." },
      { g: "13", titolo: "Kyoto – Osaka", testo: "Mattina libera, mercato Nishiki. Trasferimento a Osaka, notte vicino all'aeroporto." },
      { g: "14", titolo: "Osaka – Milano", testo: "Volo dal Kansai con scalo, arrivo a Malpensa in serata." },
    ],
    incluso: [
      "Voli di linea da Milano in classe economica, bagaglio da 23 kg",
      "12 notti con colazione, di cui 2 in ryokan con cena",
      "Japan Rail Pass 7 giorni e biglietti per le altre tratte",
      "Trasferimento privato all'arrivo, 2 mezze giornate con guida in italiano",
      "Assicurazione medica e bagaglio",
    ],
    escluso: ["Pasti non indicati", "Ingressi a templi e musei, circa 90 € a persona", "Assicurazione annullamento, 4,5% del totale"],
    documenti: ["Passaporto valido per tutta la durata del soggiorno", "Nessun visto per soggiorni fino a 90 giorni", "Modulo doganale online prima della partenza"],
    timbro: { forma: "tondo", inchiostro: "blu", paese: "GIAPPONE", citta: "TOKYO", data: "12 APR 2027", mezzo: "aereo", pos: { d: [29, 40, 36, -9], m: [27, 34, 42, -9] } },
  },
  {
    slug: "islanda",
    codice: "GV-IS-10",
    gruppo: "a",
    nome: "Islanda in camper",
    sottotitolo: "10 giorni sulla Ring Road",
    formula: "Individuale, guida libera",
    giorni: 10,
    notti: 9,
    prezzoDa: 2640,
    periodo: "Giugno – metà settembre",
    partenza: "Milano Malpensa",
    prossima: "2027-06-19",
    sommario:
      "Il giro completo dell'isola in senso antiorario, 1.650 chilometri su strada asfaltata. Camper a due o quattro posti con riscaldamento, campeggi prenotati tappa per tappa, tappe da 3 ore di guida al giorno.",
    itinerario: [
      { g: "1", titolo: "Milano – Keflavík", testo: "Volo diretto, 4 ore e 10. Ritiro del camper alle 16:00, notte a Reykjavík." },
      { g: "2", titolo: "Circolo d'Oro", testo: "Þingvellir, Geysir e Gullfoss. 230 km. Campeggio a Flúðir con piscina geotermica." },
      { g: "3", titolo: "Costa sud", testo: "Seljalandsfoss, Skógafoss, spiaggia di Reynisfjara. 190 km, notte a Vík." },
      { g: "4", titolo: "Skaftafell", testo: "Camminata di 2 ore alla cascata Svartifoss. Laguna di Jökulsárlón al tramonto." },
      { g: "5", titolo: "Fiordi orientali", testo: "Da Höfn a Egilsstaðir lungo la costa, 260 km. Soste a Djúpivogur e Stöðvarfjörður." },
      { g: "6", titolo: "Mývatn", testo: "Cascata Dettifoss, solfatare di Hverir, bagni termali di Mývatn (ingresso incluso)." },
      { g: "7", titolo: "Húsavík – Akureyri", testo: "Uscita in barca per le balene alle 10:00, 3 ore. Pomeriggio a Goðafoss." },
      { g: "8", titolo: "Nord-ovest", testo: "Da Akureyri a Hvammstangi, 200 km. Colonia di foche sulla penisola di Vatnsnes." },
      { g: "9", titolo: "Snæfellsnes", testo: "Kirkjufell, Arnarstapi, scogliere di Lóndrangar. Rientro verso Reykjavík." },
      { g: "10", titolo: "Keflavík – Milano", testo: "Riconsegna del camper entro le 9:00. Volo alle 12:30." },
    ],
    incluso: [
      "Voli diretti da Milano, bagaglio da 20 kg",
      "Camper per 9 giorni con chilometraggio illimitato e casco totale",
      "9 notti in campeggio con allaccio elettrico",
      "Uscita in barca a Húsavík e ingresso ai bagni di Mývatn",
      "Roadbook in italiano con mappe e orari",
    ],
    escluso: ["Carburante, circa 420 € per l'intero giro", "Pasti", "Assicurazione annullamento, 4,5% del totale"],
    documenti: ["Carta d'identità valida per l'espatrio o passaporto", "Patente B da almeno 2 anni, età minima 23 anni", "Carta di credito intestata al guidatore"],
    timbro: { forma: "rettangolo", inchiostro: "verde", paese: "ISLANDA", citta: "REYKJAVIK", data: "19 GIU 2027", mezzo: "strada", pos: { d: [70, 33, 40, 6], m: [72, 26, 44, 7] } },
  },
  {
    slug: "puglia",
    codice: "GV-PB-08",
    gruppo: "a",
    nome: "Puglia e Basilicata",
    sottotitolo: "Tour di gruppo accompagnato, 8 giorni",
    formula: "Gruppo da 12 a 24 persone",
    giorni: 8,
    notti: 7,
    prezzoDa: 1390,
    periodo: "Aprile – giugno, settembre – ottobre",
    partenza: "Alessandria, piazza Garibaldi",
    prossima: "2027-05-15",
    sommario:
      "Da Alessandria in pullman fino a Matera, poi la Valle d'Itria e il Salento. Tre soli cambi di albergo in otto giorni. Accompagna Stefano Ricci, le guide locali sono le stesse dal 2011.",
    itinerario: [
      { g: "1", titolo: "Alessandria – Matera", testo: "Partenza alle 6:30 da piazza Garibaldi. Pranzo libero lungo il percorso, arrivo alle 19:00." },
      { g: "2", titolo: "Matera", testo: "Sassi Caveoso e Barisano con guida, 3 ore a piedi. Pomeriggio alla Cripta del Peccato Originale." },
      { g: "3", titolo: "Matera – Alberobello", testo: "Sosta ad Altamura con assaggio in forno. Trulli del rione Monti nel pomeriggio." },
      { g: "4", titolo: "Valle d'Itria", testo: "Locorotondo e Martina Franca. Pranzo in masseria con produzione propria di olio." },
      { g: "5", titolo: "Ostuni – Lecce", testo: "Mattina a Ostuni, mercato del sabato. Arrivo a Lecce e passeggiata serale nel centro." },
      { g: "6", titolo: "Lecce", testo: "Santa Croce e il Duomo con guida. Laboratorio di cartapesta, pomeriggio libero." },
      { g: "7", titolo: "Otranto e Polignano", testo: "Mosaico della cattedrale di Otranto. Risalita lungo la costa, notte a Polignano a Mare." },
      { g: "8", titolo: "Polignano – Alessandria", testo: "Partenza alle 7:30, rientro previsto alle 20:30." },
    ],
    incluso: [
      "Pullman gran turismo da Alessandria per tutto il viaggio",
      "7 notti in hotel a quattro stelle con colazione e cena",
      "Accompagnatore dell'agenzia e guide locali",
      "Ingressi previsti dal programma, auricolari",
      "Assicurazione medica, bagaglio e annullamento",
    ],
    escluso: ["Pranzi, tranne quello in masseria", "Bevande ai pasti", "Supplemento camera singola, 210 €"],
    documenti: ["Carta d'identità"],
    timbro: { forma: "ottagono", inchiostro: "rosso", paese: "ITALIA", citta: "MATERA", data: "15 MAG 2027", mezzo: "pullman", pos: { d: [31, 76, 35, 5], m: [28, 71, 40, 5] } },
  },
  {
    slug: "fiordi",
    codice: "GV-NO-09",
    gruppo: "a",
    nome: "Fiordi norvegesi",
    sottotitolo: "Crociera di 9 giorni da Copenaghen",
    formula: "Crociera, cabina a scelta",
    giorni: 9,
    notti: 8,
    prezzoDa: 1980,
    periodo: "Fine maggio – agosto",
    partenza: "Milano Linate",
    prossima: "2027-06-12",
    sommario:
      "Sette notti di navigazione e una a Copenaghen. Quattro scali nei fiordi occidentali: Bergen, Flåm, Geiranger e Ålesund. In giugno il sole tramonta dopo le 23:00.",
    itinerario: [
      { g: "1", titolo: "Milano – Copenaghen", testo: "Volo da Linate, 2 ore. Notte in hotel a Nyhavn, a 15 minuti dal porto." },
      { g: "2", titolo: "Imbarco", testo: "Imbarco dalle 12:00, partenza alle 17:00. Presentazione degli scali con l'accompagnatore." },
      { g: "3", titolo: "Navigazione", testo: "Giornata in mare lungo la costa danese e lo Skagerrak." },
      { g: "4", titolo: "Bergen", testo: "Scalo dalle 8:00 alle 17:00. Bryggen a piedi e funicolare Fløibanen." },
      { g: "5", titolo: "Flåm", testo: "Ferrovia di Flåm: 20 km e 863 metri di dislivello in un'ora. Rientro in nave alle 16:00." },
      { g: "6", titolo: "Geiranger", testo: "Ingresso nel fiordo alle 6:30. Sbarco in lancia, belvedere di Flydalsjuvet." },
      { g: "7", titolo: "Ålesund", testo: "Centro Art Nouveau e i 418 gradini del monte Aksla. Partenza alle 18:00." },
      { g: "8", titolo: "Navigazione", testo: "Giornata in mare verso sud." },
      { g: "9", titolo: "Copenaghen – Milano", testo: "Sbarco alle 8:00, volo alle 13:15." },
    ],
    incluso: [
      "Voli da Milano e trasferimenti porto–aeroporto",
      "1 notte a Copenaghen con colazione",
      "7 notti in cabina interna, pensione completa a bordo",
      "Tasse portuali e quote di servizio",
      "Assicurazione medica e bagaglio",
    ],
    escluso: ["Escursioni a terra, da 45 € a 120 € l'una", "Bevande a bordo", "Supplemento cabina con balcone, da 540 € a persona"],
    documenti: ["Carta d'identità valida per l'espatrio o passaporto"],
    timbro: { forma: "ovale", inchiostro: "blu", paese: "NORVEGIA", citta: "BERGEN", data: "12 GIU 2027", mezzo: "nave", pos: { d: [70, 66, 40, -6], m: [72, 58, 44, -7] } },
  },
  {
    slug: "marocco",
    codice: "GV-MA-09",
    gruppo: "b",
    nome: "Marocco",
    sottotitolo: "9 giorni, da Marrakech a Fès",
    formula: "Gruppo o individuale con autista",
    giorni: 9,
    notti: 8,
    prezzoDa: 1750,
    periodo: "Marzo – maggio, ottobre – novembre",
    partenza: "Milano Malpensa",
    prossima: "2027-03-06",
    sommario:
      "Due città imperiali e in mezzo l'Alto Atlante e il deserto di Merzouga. Sette notti in riad da 6 a 12 camere, una in campo tendato tra le dune dell'Erg Chebbi.",
    itinerario: [
      { g: "1", titolo: "Milano – Marrakech", testo: "Volo diretto, 3 ore e 30. Trasferimento al riad nella medina." },
      { g: "2", titolo: "Marrakech", testo: "Palazzo Bahia, tombe saadiane e suq con guida. Sera in piazza Jemaa el-Fna." },
      { g: "3", titolo: "Alto Atlante", testo: "Passo del Tizi n'Tichka a 2.260 metri. Kasbah di Aït Benhaddou, notte a Ouarzazate." },
      { g: "4", titolo: "Valle del Dadès", testo: "Palmeto di Skoura e gole del Dadès. 180 km." },
      { g: "5", titolo: "Merzouga", testo: "Gole del Todra, poi le dune. Ultimo tratto in dromedario o in fuoristrada, 45 minuti." },
      { g: "6", titolo: "Deserto – Midelt", testo: "Alba sulle dune alle 6:15. Valle dello Ziz e foreste di cedri." },
      { g: "7", titolo: "Midelt – Fès", testo: "Sosta a Ifrane e ad Azrou. Arrivo a Fès nel pomeriggio." },
      { g: "8", titolo: "Fès", testo: "Medina di Fès el-Bali con guida: concerie Chouara, medersa Bou Inania, quartiere dei vasai." },
      { g: "9", titolo: "Fès – Milano", testo: "Volo con scalo a Casablanca, arrivo in serata." },
    ],
    incluso: [
      "Voli da Milano, bagaglio da 23 kg",
      "Minibus con autista per tutto il percorso",
      "7 notti in riad e 1 in campo tendato, mezza pensione",
      "Guide locali a Marrakech e Fès",
      "Assicurazione medica e bagaglio",
    ],
    escluso: ["Pranzi", "Mance, circa 40 € a persona", "Assicurazione annullamento, 4,5% del totale"],
    documenti: ["Passaporto con validità residua di almeno 3 mesi", "Nessun visto per soggiorni fino a 90 giorni"],
    timbro: { forma: "rettangolo", inchiostro: "rosso", paese: "MAROCCO", citta: "MARRAKECH", data: "06 MAR 2027", mezzo: "aereo", pos: { d: [31, 35, 40, 7], m: [30, 29, 46, 8] } },
  },
  {
    slug: "peru",
    codice: "GV-PE-13",
    gruppo: "b",
    nome: "Perù",
    sottotitolo: "13 giorni, da Lima a Machu Picchu",
    formula: "Individuale su misura",
    giorni: 13,
    notti: 11,
    prezzoDa: 3890,
    periodo: "Maggio – settembre",
    partenza: "Milano Malpensa",
    prossima: "2027-05-22",
    sommario:
      "La salita è graduale: Lima sul mare, Arequipa a 2.300 metri, il Titicaca, poi Cusco e la Valle Sacra. L'ingresso a Machu Picchu è prenotato con orario, primo turno delle 6:00.",
    itinerario: [
      { g: "1", titolo: "Milano – Lima", testo: "Volo con scalo a Madrid, arrivo alle 18:40. Hotel a Miraflores." },
      { g: "2", titolo: "Lima", testo: "Centro storico e museo Larco. Pranzo in una cevicheria di Barranco." },
      { g: "3", titolo: "Lima – Arequipa", testo: "Volo interno, 1 ora e 30. Monastero di Santa Catalina nel pomeriggio." },
      { g: "4", titolo: "Arequipa", testo: "Mercato San Camilo e belvedere di Yanahuara. Giornata di acclimatamento." },
      { g: "5", titolo: "Canyon del Colca", testo: "Passo di Patapampa a 4.910 metri. Notte a Chivay, terme di La Calera." },
      { g: "6", titolo: "Colca – Puno", testo: "Cruz del Cóndor alle 8:00. Altopiano fino al Titicaca, 6 ore." },
      { g: "7", titolo: "Lago Titicaca", testo: "Barca per le isole Uros e Taquile. Pranzo in casa di una famiglia dell'isola." },
      { g: "8", titolo: "Puno – Cusco", testo: "Bus panoramico con 4 soste, tra cui Raqchi. 10 ore." },
      { g: "9", titolo: "Cusco", testo: "Qorikancha, cattedrale e Sacsayhuamán con guida in italiano." },
      { g: "10", titolo: "Valle Sacra", testo: "Mercato di Pisac, saline di Maras, Ollantaytambo. Treno per Aguas Calientes alle 19:00." },
      { g: "11", titolo: "Machu Picchu", testo: "Ingresso alle 6:00, visita di 3 ore. Rientro a Cusco in treno." },
      { g: "12", titolo: "Cusco – Lima", testo: "Mattina libera a San Blas. Volo per Lima e coincidenza intercontinentale." },
      { g: "13", titolo: "Arrivo a Milano", testo: "Arrivo a Malpensa nel pomeriggio." },
    ],
    incluso: [
      "Voli intercontinentali e 2 voli interni",
      "11 notti in hotel a tre e quattro stelle con colazione",
      "Treno per Machu Picchu e ingresso con orario",
      "Trasferimenti privati, guide in italiano a Lima, Cusco e Machu Picchu",
      "Assicurazione medica e bagaglio",
    ],
    escluso: ["Pasti non indicati", "Boleto turístico di Cusco, circa 35 €", "Assicurazione annullamento, 4,5% del totale"],
    documenti: ["Passaporto con validità residua di almeno 6 mesi", "Nessun visto per soggiorni fino a 90 giorni", "Nessuna vaccinazione obbligatoria per questo itinerario"],
    timbro: { forma: "esagono", inchiostro: "verde", paese: "PERÙ", citta: "CUSCO", data: "22 MAG 2027", mezzo: "aereo", pos: { d: [70, 38, 34, -7], m: [73, 42, 38, -7] } },
  },
  {
    slug: "namibia",
    codice: "GV-NA-12",
    gruppo: "b",
    nome: "Namibia",
    sottotitolo: "12 giorni in fuoristrada, da Windhoek a Etosha",
    formula: "Individuale, guida libera",
    giorni: 12,
    notti: 10,
    prezzoDa: 3450,
    periodo: "Maggio – ottobre",
    partenza: "Milano Malpensa",
    prossima: "2027-08-07",
    sommario:
      "2.300 chilometri, in gran parte su piste di ghiaia ben tenute. Fuoristrada con doppia ruota di scorta e telefono satellitare. Lodge prenotati, distanze e tempi di guida scritti tappa per tappa.",
    itinerario: [
      { g: "1", titolo: "Milano – Windhoek", testo: "Volo con scalo a Francoforte, notte a bordo." },
      { g: "2", titolo: "Windhoek", testo: "Arrivo alle 8:30. Ritiro del fuoristrada e consegna del roadbook. Notte in città." },
      { g: "3", titolo: "Deserto del Namib", testo: "Passo Spreetshoogte, 320 km. Lodge a 20 minuti dal cancello di Sesriem." },
      { g: "4", titolo: "Sossusvlei", testo: "Ingresso al parco all'alba. Duna 45, Deadvlei, canyon di Sesriem." },
      { g: "5", titolo: "Swakopmund", testo: "Solitaire, tropico del Capricorno, canyon del Kuiseb. 350 km fino all'oceano." },
      { g: "6", titolo: "Walvis Bay", testo: "Uscita in barca in laguna: otarie, delfini, fenicotteri. Pomeriggio libero." },
      { g: "7", titolo: "Damaraland", testo: "Costa degli Scheletri fino a Henties Bay, poi il Brandberg. 330 km." },
      { g: "8", titolo: "Twyfelfontein", testo: "Incisioni rupestri con guida locale. Uscita sulle tracce degli elefanti del deserto." },
      { g: "9", titolo: "Etosha ovest", testo: "Ingresso dal cancello Anderson. Pozze di Okaukuejo illuminate di notte." },
      { g: "10", titolo: "Etosha est", testo: "Traversata del parco lungo il Pan, 150 km a 40 all'ora. Notte a Namutoni." },
      { g: "11", titolo: "Etosha – Windhoek", testo: "Rientro su asfalto, 530 km. Riconsegna dell'auto in aeroporto, volo serale." },
      { g: "12", titolo: "Arrivo a Milano", testo: "Arrivo a Malpensa in mattinata." },
    ],
    incluso: [
      "Voli da Milano, bagaglio da 23 kg",
      "Fuoristrada 4×4 per 10 giorni, casco totale, secondo guidatore",
      "10 notti in lodge con colazione, 6 cene",
      "Uscita in barca a Walvis Bay, ingressi ai parchi",
      "Telefono satellitare e assistenza in italiano 24 ore su 24",
    ],
    escluso: ["Carburante, circa 330 € per l'intero percorso", "Pranzi e 4 cene", "Assicurazione annullamento, 4,5% del totale"],
    documenti: ["Passaporto con 6 mesi di validità residua e 2 pagine libere", "Visto all'arrivo o online, circa 85 €", "Patente internazionale (modello Vienna 1968)"],
    timbro: { forma: "tondo", inchiostro: "rosso", paese: "NAMIBIA", citta: "WINDHOEK", data: "07 AGO 2027", mezzo: "strada", pos: { d: [30, 73, 35, 8], m: [27, 67, 42, 8] } },
  },
  {
    slug: "srilanka",
    codice: "GV-LK-15",
    gruppo: "b",
    nome: "Sri Lanka e Maldive",
    sottotitolo: "Viaggio di nozze, 15 giorni",
    formula: "Viaggio di nozze su misura",
    giorni: 15,
    notti: 13,
    prezzoDa: 4950,
    periodo: "Gennaio – aprile",
    partenza: "Milano Malpensa",
    prossima: "2027-02-20",
    sommario:
      "Nove notti in Sri Lanka con auto e autista, dalle città antiche alle piantagioni di tè fino alla costa sud. Poi quattro notti in un atollo delle Maldive, in pensione completa.",
    itinerario: [
      { g: "1", titolo: "Milano – Colombo", testo: "Volo con scalo a Doha, notte a bordo." },
      { g: "2", titolo: "Colombo – Sigiriya", testo: "Arrivo alle 9:10. L'autista vi aspetta agli arrivi. 4 ore fino a Sigiriya." },
      { g: "3", titolo: "Sigiriya", testo: "Salita alla rocca alle 7:00: 1.200 gradini, un'ora e mezza. Pomeriggio a Polonnaruwa." },
      { g: "4", titolo: "Dambulla – Kandy", testo: "Templi rupestri di Dambulla, giardino delle spezie a Matale. Sera al tempio del Dente." },
      { g: "5", titolo: "Kandy", testo: "Giardino botanico di Peradeniya. Pomeriggio libero sul lago." },
      { g: "6", titolo: "Kandy – Nuwara Eliya", testo: "Treno delle 8:47 tra le piantagioni, 4 ore, posti riservati in prima classe." },
      { g: "7", titolo: "Nuwara Eliya – Ella", testo: "Visita a una fabbrica di tè. Ponte dei Nove Archi a piedi." },
      { g: "8", titolo: "Parco di Yala", testo: "Discesa verso la costa. Uscita in jeep privata alle 14:30." },
      { g: "9", titolo: "Galle", testo: "Forte olandese a piedi. Notte in un palazzo del 1700 dentro le mura." },
      { g: "10", titolo: "Costa sud", testo: "Giornata libera. Spiaggia di Unawatuna a 15 minuti." },
      { g: "11", titolo: "Colombo – Malé", testo: "Volo di 1 ora e 20. Idrovolante per l'atollo di Baa, 35 minuti." },
      { g: "12", titolo: "Atollo di Baa", testo: "Pensione completa. Uscita di snorkeling con guida, inclusa." },
      { g: "13", titolo: "Atollo di Baa", testo: "Giornata libera. Cena sulla spiaggia prenotata per le 19:30." },
      { g: "14", titolo: "Atollo di Baa", testo: "Giornata libera. Idrovolante del pomeriggio, volo notturno da Malé." },
      { g: "15", titolo: "Arrivo a Milano", testo: "Arrivo a Malpensa in mattinata." },
    ],
    incluso: [
      "Voli di linea da Milano e volo Colombo–Malé",
      "Auto con autista per 9 giorni in Sri Lanka",
      "9 notti con colazione e 4 notti in pensione completa",
      "Treno panoramico, jeep a Yala, idrovolante andata e ritorno",
      "Assicurazione medica, bagaglio e annullamento",
    ],
    escluso: ["Pranzi e cene in Sri Lanka", "Ingressi ai siti, circa 110 € a persona", "Tassa ambientale delle Maldive, 6 dollari a notte"],
    documenti: ["Passaporto con validità residua di almeno 6 mesi", "Autorizzazione ETA per lo Sri Lanka, da richiedere online", "Visto gratuito all'arrivo alle Maldive"],
    timbro: { forma: "ottagono", inchiostro: "blu", paese: "SRI LANKA", citta: "COLOMBO", data: "20 FEB 2027", mezzo: "aereo", pos: { d: [70, 71, 34, -5], m: [73, 76, 40, -6] } },
  },
];

export const viaggio = (slug: string) => VIAGGI.find((v) => v.slug === slug) ?? VIAGGI[0];
export const viaggiGruppo = (g: "a" | "b") => VIAGGI.filter((v) => v.gruppo === g);

/* Partenze di gruppo 2027 con accompagnatore. */
export type Partenza = { id: string; viaggio: string; data: string; ritorno: string; posti: number; liberi: number; accompagna: string };

export const PARTENZE: Partenza[] = [
  { id: "ma-0306", viaggio: "marocco", data: "2027-03-06", ritorno: "2027-03-14", posti: 16, liberi: 5, accompagna: "Stefano Ricci" },
  { id: "pb-0417", viaggio: "puglia", data: "2027-04-17", ritorno: "2027-04-24", posti: 24, liberi: 0, accompagna: "Stefano Ricci" },
  { id: "pb-0515", viaggio: "puglia", data: "2027-05-15", ritorno: "2027-05-22", posti: 24, liberi: 9, accompagna: "Stefano Ricci" },
  { id: "no-0612", viaggio: "fiordi", data: "2027-06-12", ritorno: "2027-06-20", posti: 20, liberi: 6, accompagna: "Laura Ghilardi" },
  { id: "no-0710", viaggio: "fiordi", data: "2027-07-10", ritorno: "2027-07-18", posti: 20, liberi: 14, accompagna: "Stefano Ricci" },
  { id: "pb-0918", viaggio: "puglia", data: "2027-09-18", ritorno: "2027-09-25", posti: 24, liberi: 17, accompagna: "Stefano Ricci" },
  { id: "ma-1030", viaggio: "marocco", data: "2027-10-30", ritorno: "2027-11-07", posti: 16, liberi: 11, accompagna: "Martina Bosio" },
];

/* Lista nozze dimostrativa. Importi in euro interi. */
export type VoceLista = { id: string; voce: string; dettaglio: string; quota: number; quote: number; date: number };

export const LISTA_NOZZE = {
  codice: "GV-N-2709",
  sposi: "Giulia Ferrero e Andrea Costa",
  nozze: "2027-09-04",
  partenza: "2027-09-07",
  viaggio: "srilanka",
  consulente: "Martina Bosio",
  voci: [
    { id: "voli", voce: "Voli Milano – Colombo", dettaglio: "Andata e ritorno per due", quota: 60, quote: 26, date: 19 },
    { id: "treno", voce: "Treno tra le piantagioni di tè", dettaglio: "Kandy – Nuwara Eliya, prima classe", quota: 40, quote: 2, date: 2 },
    { id: "yala", voce: "Jeep privata nel parco di Yala", dettaglio: "Uscita del pomeriggio, 3 ore", quota: 60, quote: 4, date: 1 },
    { id: "galle", voce: "Due notti dentro il forte di Galle", dettaglio: "Palazzo del 1700, camera sul cortile", quota: 70, quote: 6, date: 3 },
    { id: "idro", voce: "Idrovolante per l'atollo di Baa", dettaglio: "Andata e ritorno da Malé", quota: 65, quote: 12, date: 4 },
    { id: "atollo", voce: "Quattro notti alle Maldive", dettaglio: "Bungalow sulla spiaggia, pensione completa", quota: 80, quote: 30, date: 11 },
    { id: "cena", voce: "Cena sulla spiaggia", dettaglio: "Ultima sera nell'atollo", quota: 45, quote: 4, date: 0 },
  ] as VoceLista[],
} as const;
