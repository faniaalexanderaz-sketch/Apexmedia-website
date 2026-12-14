/**
 * MODELLO DEI CONTENUTI — l'elenco di tutto quello che la titolare può cambiare dall'app
 * di gestione (testi, foto, elenchi, prezzi), pagina per pagina e sezione per sezione,
 * nello stesso ordine in cui si vede sul sito.
 *
 * È l'unica fonte dei valori `base`: quello che il sito mostra finché nessuno cambia
 * niente, o quando l'app non risponde. L'app lo legge da GET /api/modello; il sito lo usa
 * in src/lib/contenuti.ts (`c.t("home.apertura.titolo")`, `c.foto(...)`, `c.elenco(...)`).
 *
 * Per aggiungere un testo modificabile: una riga qui (chiave, etichetta, testo di oggi,
 * aiuto) e `c.t("la.chiave")` nel componente. TypeScript segnala le chiavi sbagliate.
 * Etichette e aiuti li legge una persona non tecnica: italiano semplice.
 *
 * NON stanno qui: telefono, WhatsApp, email, indirizzo, apertura e social (arrivano da
 * `comune`, con ripiego su site.ts), i testi legali della privacy, il marchio Olivetti.
 */
import { CALCOLATRICI, FAQ, NEGOZIO, NOTA_PREZZI_CALCOLATRICI, NOTA_PREZZI_COWORKING, PASSI, SERVIZI, SITO, isDaCompilare } from "@/config/site";
import { PRODOTTI, type Categoria } from "@/features/prodotti/data";

/* ------------------------------- Tipi ------------------------------- */

export type FotoBase = { url: string; alt: string };

type CampoTesto<K extends string = string> = {
  chiave: K;
  tipo: "testo" | "testo-lungo";
  etichetta: string;
  aiuto: string;
  max: number;
  base: string;
  obbligatorio: boolean;
};
type CampoFoto<K extends string = string> = {
  chiave: K;
  tipo: "foto";
  etichetta: string;
  aiuto: string;
  /** Ritaglio della foto, larghezza:altezza */
  formato: string;
  base: FotoBase;
};
export type Campo = CampoTesto | CampoFoto;

type Sezione<C extends readonly Campo[] = readonly Campo[]> = {
  id: string;
  nome: string;
  spiegazione: string;
  /** id HTML della sezione: l'anteprima si apre a `percorso#ancora` */
  ancora: string;
  /** Presente solo se la sezione si vede con un piano preciso */
  piano?: "plus";
  campi: C;
};
type Pagina<S extends readonly Sezione[] = readonly Sezione[]> = {
  id: string;
  nome: string;
  percorso: string;
  piano?: "plus";
  sezioni: S;
};

export type CampoElenco = {
  chiave: string;
  tipo: "testo" | "testo-lungo" | "foto" | "interruttore";
  etichetta: string;
  aiuto?: string;
  max?: number;
  formato?: string;
  obbligatorio?: boolean;
};
export type VoceBase = { id: string; visibile: boolean } & Record<string, string | boolean | FotoBase>;
export type Elenco = {
  id: string;
  nome: string;
  spiegazione: string;
  /** Come si chiama una voce: "domanda", "servizio"… */
  voce: string;
  max: number;
  /** Dove si vede: "pagina.sezione" del modello */
  sezione: string;
  piano?: "plus";
  campi: CampoElenco[];
  base: VoceBase[];
};
export type Prezzo = { id: string; gruppo: string; nome: string; unita: string; base: number; mostra: boolean; piano?: "plus" };

/* ----------------------------- Costruttori ----------------------------- */

/** Lettere al massimo: circa 1,3 volte il testo di oggi, arrotondato ai cinque */
const maxDa = (base: string) => Math.max(20, Math.ceil((base.length * 1.3) / 5) * 5);

type Opzioni = { max?: number; lungo?: boolean; facoltativo?: boolean };

/** Un testo: chiave, etichetta, testo di oggi, aiuto */
const t = <const K extends string>(chiave: K, etichetta: string, base: string, aiuto: string, o: Opzioni = {}): CampoTesto<K> => ({
  chiave,
  tipo: o.lungo ? "testo-lungo" : "testo",
  etichetta,
  aiuto,
  max: o.max ?? maxDa(base),
  base,
  obbligatorio: !o.facoltativo,
});

/** Una foto: chiave, etichetta, ritaglio, file di oggi, descrizione, aiuto */
const f = <const K extends string>(chiave: K, etichetta: string, formato: string, url: string, alt: string, aiuto: string): CampoFoto<K> => ({
  chiave,
  tipo: "foto",
  etichetta,
  aiuto,
  formato,
  base: { url, alt },
});

const sez = <const C extends readonly Campo[]>(id: string, nome: string, spiegazione: string, ancora: string, campi: C, piano?: "plus"): Sezione<C> => ({
  id,
  nome,
  spiegazione,
  ancora,
  ...(piano ? { piano } : {}),
  campi,
});

const pag = <const S extends readonly Sezione[]>(id: string, nome: string, percorso: string, sezioni: S, piano?: "plus"): Pagina<S> => ({
  id,
  nome,
  percorso,
  ...(piano ? { piano } : {}),
  sezioni,
});

const GRAFFE_NOME = "Lascia scritto {nome} così com’è: al suo posto compare il nome.";

/* ------------------------------ Pagine ------------------------------ */

const PAGINE = [
  /* ====================== In tutte le pagine ====================== */
  pag("tutte", "In tutte le pagine", "/", [
    sez("fascia", "Avviso «negozio chiuso»", "La fascia scura in cima al sito, quando segni il negozio come chiuso", "fascia-negozio", [
      t("tutte.fascia.titolo", "Frase in grassetto", "Oggi il negozio è chiuso.", "Compare in cima a ogni pagina solo quando il negozio è segnato come chiuso. Subito dopo viene il tuo messaggio."),
    ]),
    sez("olivetti", "Olivetti", "Come si chiama il rapporto con Olivetti. Il marchio Olivetti resta quello ufficiale e non si cambia", "apertura", [
      t("tutte.olivetti.dicitura", "Dicitura accanto al marchio Olivetti", SITO.rapportoOlivetti, "Si legge in alto nella pagina principale, in fondo al sito e nella pagina Chi siamo. Deve finire con la parola Olivetti.", { max: 45 }),
    ]),
    sez("menu", "Menu in alto", "Le voci in cima al sito, accanto al logo", "testata", [
      t("tutte.menu.salta", "Scritta per chi usa la tastiera", "Vai al contenuto", "Si vede solo usando il tasto Tab: porta subito al testo della pagina."),
      t("tutte.menu.assistenza", "Voce del menu: pagina principale", "Assistenza", "La voce che porta alla pagina principale.", { max: 14 }),
      t("tutte.menu.calcolatrici", "Voce del menu: calcolatrici", "Calcolatrici", "La voce che porta alle calcolatrici in vendita.", { max: 14 }),
      t("tutte.menu.prodotti", "Voce del menu: prodotti", "Prodotti", "La voce che porta alla pagina Prodotti (si vede solo se la pagina è attiva).", { max: 14 }),
      t("tutte.menu.chi-siamo", "Voce del menu: chi siamo", "Chi siamo", "La voce che porta alla pagina Chi siamo.", { max: 14 }),
      t("tutte.menu.apri", "Scritta sul tasto del menu (telefono)", "Menu", "Sul telefono, il tasto che apre le voci del menu quando sono più di tre.", { max: 14 }),
      t("tutte.menu.chiama", "Parola prima del numero", "Chiama", "La parolina che si legge accanto al numero di telefono in alto, sugli schermi grandi.", { max: 14 }),
      t("tutte.menu.richiamami", "Scritta sul pulsante in alto", "Richiamami", "Il pulsante in alto a destra che porta al modulo."),
    ]),
    sez("telefono", "Numero di telefono e WhatsApp", "Le piccole scritte accanto al numero e il messaggio già pronto su WhatsApp", "testata", [
      t("tutte.telefono.tocca", "Scritta sotto il numero (telefono)", "Tocca per chiamare", "Sul telefono, la scritta piccola accanto al numero."),
      t("tutte.telefono.copia", "Scritta accanto al numero (computer)", "Copia", "Sul computer, passando con il mouse sopra il numero."),
      t("tutte.telefono.copiato", "Scritta dopo aver copiato il numero", "Copiato", "Compare per un attimo quando il numero è stato copiato."),
      t("tutte.whatsapp.messaggio", "Messaggio già scritto su WhatsApp", SITO.whatsappTesto, "Quando un cliente tocca WhatsApp, la chat si apre con questa frase già pronta da inviare.", { lungo: true, max: 160 }),
    ]),
    sez("barra", "Barra in basso (sul telefono)", "I tre tasti sempre visibili in fondo allo schermo del telefono", "barra-mobile", [
      t("tutte.barra.chiama", "Tasto per chiamare", "Chiama", "Il primo tasto in basso.", { max: 12 }),
      t("tutte.barra.whatsapp", "Tasto WhatsApp", "WhatsApp", "Il tasto al centro.", { max: 12 }),
      t("tutte.barra.richiamami", "Tasto per farsi richiamare", "Richiamami", "Il tasto in evidenza, a destra.", { max: 12 }),
    ]),
    sez("richiamami", "«Richiamami»: titolo e contatti", "La fascia scura con il modulo, in fondo alla pagina principale e a Chi siamo", "richiamami", [
      t("tutte.richiamami.sopra", "Scritta piccola sopra il titolo", "Richiamami", "La parola in piccolo sopra il titolo."),
      t("tutte.richiamami.titolo", "Titolo", "Lasciaci il numero, ti richiamiamo noi.", "Il titolo grande accanto al modulo."),
      t("tutte.richiamami.testo", "Frase sotto il titolo", "Nessun impegno. Ti chiamiamo, capiamo il problema e ti diciamo come lo risolviamo e quanto costa.", "Due righe che tolgono il dubbio a chi sta per lasciare il numero.", { lungo: true }),
      t("tutte.richiamami.subito", "Domanda sopra il numero", "Preferisci parlare subito?", "La scritta in piccolo sopra il numero di telefono, accanto al modulo."),
      t("tutte.richiamami.whatsapp", "Scritta del collegamento a WhatsApp", "Scrivici su WhatsApp", "Sotto il numero di telefono."),
    ]),
    sez("modulo", "«Richiamami»: le domande del modulo", "Le scritte sopra ogni casella del modulo", "richiamami", [
      t("tutte.modulo.bisogno", "Prima domanda", "Di cosa hai bisogno?", "Sopra i tre tasti grandi."),
      t("tutte.modulo.tipo-registratore", "Primo tasto", "Registratore di cassa", "Il primo dei tre tasti.", { max: 24 }),
      t("tutte.modulo.tipo-calcolatrice", "Secondo tasto", "Calcolatrice", "Il secondo dei tre tasti.", { max: 24 }),
      t("tutte.modulo.tipo-altro", "Terzo tasto", "Altro", "Il terzo dei tre tasti.", { max: 24 }),
      t("tutte.modulo.nome", "Casella del nome", "Nome", "La scritta sopra la casella del nome."),
      t("tutte.modulo.telefono", "Casella del telefono", "Telefono", "La scritta sopra la casella del telefono."),
      t("tutte.modulo.telefono-esempio", "Esempio dentro la casella del telefono", "347 123 4567", "Il numero di esempio in grigio, che sparisce quando si scrive."),
      t("tutte.modulo.attivita", "Casella dell’attività", "Nome dell’attività", "La scritta sopra la casella con il nome del negozio o dell’ufficio."),
      t("tutte.modulo.facoltativo", "Parola per le caselle non obbligatorie", "(facoltativo)", "Compare accanto alle domande a cui si può non rispondere."),
      t("tutte.modulo.quando", "Domanda sull’orario", "Quando preferisci essere richiamato?", "Sopra le tre scelte dell’orario."),
      t("tutte.modulo.fascia-mattina", "Prima scelta dell’orario", "Mattina", "La prima delle tre scelte.", { max: 18 }),
      t("tutte.modulo.fascia-pomeriggio", "Seconda scelta dell’orario", "Pomeriggio", "La seconda delle tre scelte.", { max: 18 }),
      t("tutte.modulo.fascia-quando-volete", "Terza scelta dell’orario", "Quando volete", "La terza delle tre scelte.", { max: 18 }),
      t("tutte.modulo.messaggio", "Casella del messaggio", "Due parole sul problema", "La scritta sopra la casella grande dove si descrive il problema."),
      t("tutte.modulo.privacy-prima", "Consenso: inizio della frase", "Ho letto l’", "La frase accanto alla casellina da spuntare, prima delle parole sottolineate."),
      t("tutte.modulo.privacy-link", "Consenso: parole sottolineate", "informativa sulla privacy", "Le parole che portano alla pagina Privacy."),
      t("tutte.modulo.privacy-dopo", "Consenso: fine della frase", "e acconsento a essere richiamato.", "La frase dopo le parole sottolineate."),
      t("tutte.modulo.invia", "Scritta sul pulsante", "Richiamami", "Il pulsante che invia il modulo."),
      t("tutte.modulo.scritto-modello", "Frase già scritta per chi chiede di un prodotto", "Vorrei informazioni su:", "Chi arriva dalla pagina Prodotti trova questa frase già scritta nel messaggio, seguita dal nome del modello."),
      t("tutte.modulo.scritto-consulenza", "Frase già scritta per chi chiede una consulenza", "Vorrei una consulenza per scegliere il modello giusto.", "Chi tocca «Chiedi una consulenza» trova questa frase già scritta nel messaggio."),
    ]),
    sez("conferma", "«Richiamami»: dopo l’invio", "Quello che il cliente legge appena ha inviato il modulo", "richiamami", [
      t("tutte.conferma.titolo", "Frase di conferma", "Ricevuto, {nome}. Ti richiamiamo al più presto al numero che ci hai lasciato.", `La prima cosa che legge chi ha inviato il modulo. ${GRAFFE_NOME}`, { lungo: true }),
      t("tutte.conferma.riga", "Scontrino: prima riga", "Richiesta di richiamo", "La riga in alto nello scontrino di conferma."),
      t("tutte.conferma.per", "Scontrino: voce «Per»", "Per", "Accanto si legge di cosa ha bisogno il cliente.", { max: 12 }),
      t("tutte.conferma.modello", "Scontrino: voce «Modello»", "Modello", "Accanto si legge il prodotto richiesto, se c’è.", { max: 12 }),
      t("tutte.conferma.quando", "Scontrino: voce «Quando»", "Quando", "Accanto si legge l’orario scelto, se c’è.", { max: 12 }),
      t("tutte.conferma.chiusura", "Scontrino: ultima riga", "Nessun impegno", "La riga in fondo allo scontrino."),
      t("tutte.conferma.urgente", "Frase sotto lo scontrino", "È urgente? Chiama il", "Subito dopo viene il numero di telefono."),
    ]),
    sez("errori", "«Richiamami»: avvisi di errore", "Le frasi che compaiono quando manca qualcosa o l’invio non riesce", "richiamami", [
      t("tutte.errori.tipo", "Manca la scelta del tipo", "Scegli di cosa hai bisogno.", "Compare se non si è toccato nessuno dei tre tasti."),
      t("tutte.errori.nome", "Manca il nome", "Scrivi il tuo nome.", "Compare se la casella del nome è vuota."),
      t("tutte.errori.telefono-vuoto", "Manca il telefono", "Scrivi il numero a cui richiamarti.", "Compare se la casella del telefono è vuota."),
      t("tutte.errori.telefono", "Telefono scritto male", "Controlla il numero: deve essere un cellulare o un fisso italiano, ad esempio 347 123 4567.", "Compare se il numero non sembra un numero italiano.", { lungo: true }),
      t("tutte.errori.privacy", "Manca il consenso", "Per essere richiamato serve il tuo consenso al trattamento dei dati.", "Compare se la casellina del consenso non è spuntata.", { lungo: true }),
      t("tutte.errori.controlla", "Ci sono caselle da correggere", "Controlla i campi segnati.", "Compare se il sito trova un errore dopo l’invio."),
      t("tutte.errori.generico", "L’invio non è riuscito", "Non siamo riusciti a inviare la richiesta. Riprova tra un momento.", "Compare se qualcosa va storto dalla nostra parte.", { lungo: true }),
      t("tutte.errori.troppe", "Troppi invii di seguito", "Hai già inviato più richieste in pochi minuti. Se è urgente, chiamaci.", "Compare a chi invia il modulo troppe volte in pochi minuti.", { lungo: true }),
      t("tutte.errori.connessione", "Manca la connessione", "Sembra che manchi la connessione. Controlla e riprova.", "Compare se il telefono del cliente non è collegato a internet."),
      t("tutte.errori.chiamaci", "Frase prima del numero, dopo un errore", "Oppure chiamaci al", "Dopo un invio non riuscito: subito dopo viene il numero di telefono."),
    ]),
    sez("pie", "Fondo della pagina", "La fascia scura in fondo a ogni pagina, con contatti e indirizzo", "pie-di-pagina", [
      t("tutte.pie.testo", "Frase sotto il logo", "Vendita e assistenza di registratori di cassa e calcolatrici Olivetti ad Alessandria. In corso Lamarmora 46 dal 1983.", "Due righe che dicono chi siete, sotto il logo.", { lungo: true }),
      t("tutte.pie.contatti", "Titolo dei contatti", "Contatti", "Il titolo sopra telefono, WhatsApp ed email."),
      t("tutte.pie.cellulare", "Parola accanto al cellulare", "Cellulare", "La parolina prima del numero di cellulare.", { max: 12 }),
      t("tutte.pie.negozio", "Parola accanto al numero del negozio", "Negozio", "La parolina prima del numero fisso.", { max: 12 }),
      t("tutte.pie.whatsapp", "Parola accanto a WhatsApp", "WhatsApp", "La parolina prima del collegamento a WhatsApp.", { max: 12 }),
      t("tutte.pie.scrivici", "Scritta del collegamento a WhatsApp", "Scrivici", "Toccandola si apre WhatsApp."),
      t("tutte.pie.email", "Parola accanto all’email", "Email", "La parolina prima dell’indirizzo email.", { max: 12 }),
      t("tutte.pie.dove", "Titolo dell’indirizzo", "Dove siamo", "Il titolo sopra l’indirizzo."),
      t("tutte.pie.link-prodotti", "Collegamento alla pagina Prodotti", "Prodotti", "Si vede solo se la pagina Prodotti è attiva."),
      t("tutte.pie.link-chi-siamo", "Collegamento a Chi siamo", "Chi siamo", "In fondo, sotto l’indirizzo."),
      t("tutte.pie.link-coworking", "Collegamento al coworking", "Il coworking", "Porta al sito del coworking."),
      t("tutte.pie.link-privacy", "Collegamento alla Privacy", "Privacy", "Nell’ultima riga in fondo."),
      t("tutte.pie.suoni", "Interruttore dei suoni: scritta", "Suoni:", "Accanto al tastino che accende e spegne i suoni del sito.", { max: 12 }),
      t("tutte.pie.suoni-si", "Interruttore dei suoni: acceso", "sì", "Si legge quando i suoni sono accesi.", { max: 8 }),
      t("tutte.pie.suoni-no", "Interruttore dei suoni: spento", "no", "Si legge quando i suoni sono spenti.", { max: 8 }),
    ]),
  ]),

  /* ========================= Pagina principale ========================= */
  pag("home", "Pagina principale", "/", [
    sez("google", "Come appare su Google", "Il titolo e la descrizione che si leggono nei risultati di Google e quando si manda il sito a qualcuno", "apertura", [
      t("home.google.titolo", "Titolo della pagina su Google", "Registratori di cassa ad Alessandria: assistenza Olivetti | Bagnarino s.r.l.", "La riga blu che si legge nei risultati di Google.", { max: 80 }),
      t("home.google.descrizione", "Descrizione su Google", "Assistenza, vendita e riparazione di registratori di cassa telematici Olivetti ad Alessandria, in corso Lamarmora 46 dal 1983. Chiama o ti richiamiamo noi.", "Le due righe grigie sotto il titolo, nei risultati di Google.", { lungo: true, max: 170 }),
      t("home.google.condivisione-titolo", "Titolo quando si manda il sito a qualcuno", "Registratori di cassa ad Alessandria: assistenza Olivetti | Bagnarino s.r.l.", "Il titolo del riquadro che compare mandando il sito su WhatsApp o Facebook.", { max: 80 }),
      t("home.google.condivisione", "Frase quando si manda il sito a qualcuno", "Cassa ferma? Ti risponde il negozio, non un call center. Corso Lamarmora 46, Alessandria.", "La frase del riquadro che compare mandando il sito su WhatsApp o Facebook.", { lungo: true }),
    ]),
    sez("apertura", "Apertura", "La prima cosa che si vede aprendo il sito", "apertura", [
      t("home.apertura.sopra", "Scritta piccola sopra il titolo", "Alessandria · dal 1983", "La riga in piccolo sopra il titolo."),
      t("home.apertura.marca", "Nome sopra il titolo", SITO.nome, "Il nome del negozio, in piccolo, appena sopra il titolo grande."),
      t("home.apertura.titolo", "Titolo grande in alto", "Assistenza\nregistratori\ndi cassa.", "Questo è il titolo grande che si vede appena si apre il sito. Ogni riga che scrivi va a capo anche sul sito: poche parole per riga.", { lungo: true, max: 45 }),
      t("home.apertura.gancio", "Frase in evidenza sotto il titolo", "Cassa ferma? Ti risponde il negozio, non un call center.", "La frase in grassetto subito sotto il titolo."),
      t("home.apertura.descrizione", "Frase sotto il titolo", "Vendita, installazione e riparazione di registratori di cassa telematici Olivetti ad Alessandria. In negozio anche calcolatrici, rotoli di carta e consumabili.", "Due o tre righe che spiegano cosa fate.", { lungo: true }),
      t("home.apertura.chiamaci", "Scritta sul pulsante (telefono)", "Chiamaci", "Sul telefono, il pulsante che fa partire la chiamata."),
      t("home.apertura.richiamami", "Scritta sul pulsante (computer)", "Richiamami", "Sul computer, il pulsante che porta al modulo."),
      t("home.apertura.oppure-chiama", "Frase prima del numero (computer)", "Oppure chiama il", "Accanto al pulsante: subito dopo viene il numero di telefono."),
      t("home.apertura.oppure-richiamiamo", "Collegamento sotto il pulsante (telefono)", "Oppure ti richiamiamo noi", "Sul telefono, sotto il pulsante: porta al modulo."),
      t("home.apertura.garanzia-negozio", "Riga delle tre scritte: quella al centro", "Negozio in corso Lamarmora 46", "Sotto il titolo ci sono tre scritte in fila: la prima è la dicitura Olivetti, l’ultima è l’apertura. Questa è quella al centro."),
      f("home.apertura.sfondo-telefono", "Immagine di sfondo (telefono)", "9:16", "/foto/sfondo-home-telefono.jpg", "", "L’immagine chiara dietro il titolo, sul telefono. Resta molto sfumata: serve un’immagine alta e stretta."),
      f("home.apertura.sfondo-computer", "Immagine di sfondo (computer)", "16:9", "/foto/sfondo-home-largo.jpg", "", "L’immagine chiara dietro il titolo, sul computer. Resta molto sfumata, sulla destra."),
    ]),
    sez("servizi", "Servizi", "L’elenco numerato di quello che fate", "servizi", [
      t("home.servizi.sopra", "Scritta piccola sopra il titolo", "Servizi", "La parola in piccolo sopra il titolo."),
      t("home.servizi.titolo", "Titolo", "Tutto per il registratore di cassa, in un posto solo.", "Il titolo accanto all’elenco dei servizi."),
    ]),
    sez("calcolatrici", "Calcolatrici", "La fascia scura con le calcolatrici in vendita", "calcolatrici", [
      t("home.calcolatrici.sopra", "Scritta piccola sopra il titolo", "In vendita in negozio", "La riga in piccolo sopra il titolo."),
      t("home.calcolatrici.titolo", "Titolo", "Calcolatrici scriventi Olivetti", "Il titolo della fascia."),
      t("home.calcolatrici.testo", "Frase accanto al titolo", "Scegli il modello e scrivici su WhatsApp: ti confermiamo se c’è e te la teniamo da parte in corso Lamarmora.", "Spiega come si chiede una calcolatrice.", { lungo: true }),
      t("home.calcolatrici.nota", "Nota sotto il prezzo", NOTA_PREZZI_CALCOLATRICI, "La scritta piccola sotto ogni prezzo.", { facoltativo: true, max: 40 }),
      t("home.calcolatrici.su-richiesta", "Scritta al posto del prezzo nascosto", "Prezzo su richiesta", "Compare quando scegli di non mostrare un prezzo.", { max: 28 }),
      t("home.calcolatrici.offerta-fino", "Scritta sotto un prezzo in offerta", "Offerta fino al {data}", "Compare solo sotto i prezzi in offerta con una scadenza. Lascia scritto {data} così com’è: al suo posto compare il giorno.", { max: 40 }),
      t("home.calcolatrici.esaurita", "Scritta quando è finita", "Esaurita", "Compare sulle calcolatrici che segni come esaurite.", { max: 20 }),
      t("home.calcolatrici.pulsante", "Scritta sul pulsante", "Chiedila su WhatsApp", "Il pulsante sotto ogni calcolatrice."),
      t("home.calcolatrici.pulsante-esaurita", "Scritta sul pulsante quando è finita", "Chiedi quando torna", "Il pulsante sotto una calcolatrice esaurita."),
      t("home.calcolatrici.messaggio", "Messaggio già scritto su WhatsApp", "Buongiorno, vorrei informazioni sulla calcolatrice {nome} ({prezzo} €). È disponibile?", "La frase già pronta che il cliente ti manda. Lascia scritti {nome} e {prezzo} così come sono: al loro posto compaiono il modello e il prezzo.", { lungo: true, max: 160 }),
    ]),
    sez("modelli", "Alcuni modelli", "Tre prodotti in evidenza, con il collegamento alla pagina Prodotti", "modelli", [
      t("home.modelli.sopra", "Scritta piccola sopra il titolo", "Prodotti Olivetti", "La riga in piccolo sopra il titolo."),
      t("home.modelli.titolo", "Titolo", "Alcuni modelli", "Il titolo sopra i tre prodotti."),
      t("home.modelli.link", "Collegamento a tutti i prodotti", "Vedi tutti i prodotti", "Porta alla pagina Prodotti."),
    ], "plus"),
    sez("come-funziona", "Come funziona", "I tre passaggi, dalla chiamata alla cassa riparata", "come-funziona", [
      t("home.come-funziona.sopra", "Scritta piccola sopra il titolo", "Come funziona", "La riga in piccolo sopra il titolo."),
      t("home.come-funziona.titolo", "Titolo", "Dalla chiamata alla cassa che riparte.", "Il titolo sopra i tre passaggi."),
    ]),
    sez("faq", "Domande frequenti", "Le domande che si aprono toccandole", "domande", [
      t("home.faq.sopra", "Scritta piccola sopra il titolo", "Domande frequenti", "La riga in piccolo sopra il titolo."),
      t("home.faq.titolo", "Titolo", "Le domande sui registratori di cassa", "Il titolo accanto alle domande."),
    ]),
    sez("negozio", "Negozio e coworking", "La foto dell’ingresso e il rimando al coworking, in fondo alla pagina", "negozio", [
      f("home.negozio.foto", "Foto dell’ingresso", "5:4", "/foto/ingresso.jpg", "L’ingresso di Bagnarino s.r.l. in corso Lamarmora 46 ad Alessandria, con le insegne Olivetti", "La foto a sinistra, in fondo alla pagina principale."),
      t("home.negozio.didascalia", "Scritta sotto la foto", "L’ingresso, corso Lamarmora 46", "La riga piccola sotto la foto."),
      t("home.negozio.sopra", "Scritta piccola sopra il titolo", "Negozio e coworking", "La riga in piccolo sopra il titolo."),
      t("home.negozio.titolo", "Titolo", "Nello stesso indirizzo c’è anche il coworking.", "Il titolo accanto alla foto."),
      t("home.negozio.testo", "Frase sotto il titolo", "Postazioni da {mezza} € la mezza giornata e {giornata} € la giornata, IVA compresa. Si prenota online.", "Lascia scritti {mezza} e {giornata} così come sono: al loro posto compaiono i prezzi del coworking, sempre aggiornati.", { lungo: true }),
      t("home.negozio.pulsante-chi-siamo", "Scritta sul primo pulsante", "Scopri chi siamo", "Porta alla pagina Chi siamo."),
      t("home.negozio.pulsante-prenota", "Scritta sul secondo pulsante", "Prenota una postazione", "Porta al sito del coworking."),
    ]),
  ]),

  /* ============================ Prodotti ============================ */
  pag(
    "prodotti",
    "Prodotti",
    "/prodotti",
    [
      sez("google", "Come appare su Google", "Il titolo e la descrizione che si leggono nei risultati di Google", "apertura", [
        t("prodotti.google.titolo", "Titolo della pagina su Google", "Multifunzione, stampanti e registratori di cassa Olivetti ad Alessandria | Bagnarino s.r.l.", "La riga blu che si legge nei risultati di Google.", { max: 95 }),
        t("prodotti.google.descrizione", "Descrizione su Google", "Multifunzione in bianco e nero e a colori, stampanti e registratori di cassa Olivetti ad Alessandria. Ti aiutiamo a scegliere il modello, lo installiamo e ti seguiamo con l’assistenza.", "Le due righe grigie sotto il titolo, nei risultati di Google.", { lungo: true, max: 190 }),
      ]),
      sez("apertura", "Apertura", "La prima cosa che si vede aprendo la pagina Prodotti", "apertura", [
        t("prodotti.apertura.sopra", "Scritta piccola sopra il titolo", "Prodotti Olivetti · Alessandria", "La riga in piccolo sopra il titolo."),
        t("prodotti.apertura.titolo", "Titolo grande in alto", "Le macchine giuste per il tuo ufficio e il tuo negozio.", "Il titolo grande in cima alla pagina."),
        t("prodotti.apertura.testo", "Frase sotto il titolo", "Multifunzione, stampanti e registratori di cassa Olivetti. Ti aiutiamo a scegliere il modello adatto, lo installiamo e ce ne occupiamo noi anche dopo.", "Due o tre righe che spiegano cosa si trova nella pagina.", { lungo: true }),
        t("prodotti.apertura.pulsante", "Scritta sul pulsante", "Chiedi una consulenza", "Porta al modulo, con la richiesta di consulenza già scritta."),
      ]),
      sez("catalogo", "Elenco dei prodotti", "I tasti per scegliere il tipo di prodotto e le scritte di ogni scheda", "catalogo", [
        t("prodotti.catalogo.tutti", "Tasto «tutti»", "Tutti", "Il primo tasto: mostra tutti i prodotti.", { max: 12 }),
        t("prodotti.catalogo.bn", "Tasto dei multifunzione in bianco e nero", "Multifunzione bianco e nero", "Il tasto che mostra solo questi prodotti; si legge anche sopra il nome di ogni prodotto."),
        t("prodotti.catalogo.colori", "Tasto dei multifunzione a colori", "Multifunzione a colori", "Il tasto che mostra solo questi prodotti; si legge anche sopra il nome di ogni prodotto."),
        t("prodotti.catalogo.cassa", "Tasto dei registratori di cassa", "Registratori di cassa", "Il tasto che mostra solo i registratori."),
        t("prodotti.catalogo.cassa-singolo", "Scritta sopra il nome di un registratore", "Registratore di cassa", "Si legge in piccolo sopra il nome di ogni registratore."),
        t("prodotti.catalogo.scheda", "Scritta che apre i dettagli", "Scheda tecnica", "Toccandola si apre l’elenco delle caratteristiche."),
        t("prodotti.catalogo.su-richiesta", "Scritta al posto del prezzo nascosto", "Prezzo su richiesta", "Compare quando un prodotto ha un prezzo ma scegli di non mostrarlo.", { max: 28 }),
        t("prodotti.catalogo.pulsante", "Scritta sul pulsante", "Chiedi informazioni", "Il pulsante sotto ogni prodotto: porta al modulo con il modello già scritto."),
      ]),
      sez("consulenza", "Consulenza", "La fascia chiara sotto i prodotti, per chi non sa quale scegliere", "consulenza", [
        t("prodotti.consulenza.sopra", "Scritta piccola sopra il titolo", "Consulenza", "La parola in piccolo sopra il titolo."),
        t("prodotti.consulenza.titolo", "Titolo", "Non sai quale scegliere?", "Il titolo della fascia."),
        t("prodotti.consulenza.testo", "Frase sotto il titolo", "Dicci cosa stampi, quanto stampi e in che formato: ti consigliamo noi il modello giusto, senza farti pagare quello che non ti serve.", "Due righe che invitano a chiedere consiglio.", { lungo: true }),
        t("prodotti.consulenza.pulsante", "Scritta sul pulsante", "Chiedi una consulenza", "Porta al modulo, con la richiesta di consulenza già scritta."),
      ]),
      sez("promemoria", "Promemoria della verifica", "La fascia scura dove il cliente lascia la data dell’ultima verifica del registratore", "promemoria", [
        t("prodotti.promemoria.sopra", "Scritta piccola sopra il titolo", "Verificazione periodica", "La riga in piccolo sopra il titolo."),
        t("prodotti.promemoria.titolo", "Titolo", "Non perdere la scadenza della verifica.", "Il titolo della fascia (si legge anche nella pagina principale)."),
        t("prodotti.promemoria.testo", "Frase sotto il titolo", "Il registratore di cassa telematico va verificato periodicamente. Lasciaci la data dell’ultima verifica: ti avvisiamo noi prima della scadenza.", "Spiega a cosa serve il promemoria.", { lungo: true }),
        t("prodotti.promemoria.pulsante", "Scritta sul pulsante", "Avvisami prima della scadenza", "Il pulsante che invia il promemoria."),
        t("prodotti.promemoria.data", "Casella della data", "Data dell’ultima verifica", "La scritta sopra la casella della data."),
        t("prodotti.promemoria.data-aiuto", "Aiuto sotto la data", "La trovi sul libretto del registratore.", "La riga piccola sotto la casella della data."),
        t("prodotti.promemoria.privacy-dopo", "Consenso: fine della frase", "e acconsento a essere avvisato.", "La frase accanto alla casellina, dopo le parole sottolineate."),
        t("prodotti.promemoria.conferma", "Frase di conferma", "Fatto. Ti contatteremo prima della prossima scadenza.", "Quello che legge chi ha lasciato la data."),
        t("prodotti.promemoria.prossima", "Conferma: prima della data", "Prossima verifica entro il", "Subito dopo viene la data della prossima verifica."),
        t("prodotti.promemoria.passata", "Conferma, se la verifica è già scaduta: prima della data", "Dalla data che ci hai dato, la verifica andava fatta entro il", "Subito dopo viene la data in cui andava fatta."),
        t("prodotti.promemoria.passata-dopo", "Conferma, se la verifica è già scaduta: dopo la data", "ti contattiamo noi.", "La fine della frase, dopo la data."),
        t("prodotti.promemoria.errore-telefono", "Avviso: manca il telefono", "Scrivi il numero a cui avvisarti.", "Compare se la casella del telefono è vuota."),
        t("prodotti.promemoria.errore-attivita", "Avviso: manca l’attività", "Scrivi il nome dell’attività.", "Compare se la casella dell’attività è vuota."),
        t("prodotti.promemoria.errore-data", "Avviso: manca la data", "Scegli la data dell’ultima verifica.", "Compare se non è stata scelta la data."),
        t("prodotti.promemoria.errore-data-futura", "Avviso: data nel futuro", "La data non può essere nel futuro.", "Compare se la data scelta deve ancora arrivare."),
        t("prodotti.promemoria.errore-data-vecchia", "Avviso: data troppo vecchia", "Controlla l’anno: questa data è troppo lontana.", "Compare se la data è di molti anni fa."),
        t("prodotti.promemoria.errore-privacy", "Avviso: manca il consenso", "Per avvisarti serve il tuo consenso al trattamento dei dati.", "Compare se la casellina del consenso non è spuntata."),
        t("prodotti.promemoria.errore-generico", "Avviso: l’invio non è riuscito", "Non siamo riusciti a salvare il promemoria. Riprova tra un momento.", "Compare se qualcosa va storto dalla nostra parte.", { lungo: true }),
      ]),
    ],
    "plus",
  ),

  /* ============================ Chi siamo ============================ */
  pag("chi-siamo", "Chi siamo", "/bagnarino", [
    sez("google", "Come appare su Google", "Il titolo e la descrizione che si leggono nei risultati di Google e quando si manda la pagina a qualcuno", "apertura", [
      t("chi-siamo.google.titolo", "Titolo della pagina su Google", "Chi siamo: negozio Olivetti e coworking in corso Lamarmora | Bagnarino s.r.l.", "La riga blu che si legge nei risultati di Google.", { max: 85 }),
      t("chi-siamo.google.descrizione", "Descrizione su Google", "Dal 1983 in corso Lamarmora 46 ad Alessandria: registratori di cassa Olivetti, calcolatrici, rotoli e consumabili, assistenza e coworking su prenotazione.", "Le due righe grigie sotto il titolo, nei risultati di Google.", { lungo: true, max: 170 }),
      t("chi-siamo.google.condivisione-titolo", "Titolo quando si manda la pagina a qualcuno", "Chi siamo | Bagnarino s.r.l., Alessandria", "Il titolo del riquadro che compare mandando la pagina su WhatsApp o Facebook.", { max: 70 }),
      t("chi-siamo.google.condivisione", "Frase quando si manda la pagina a qualcuno", "Registratori di cassa Olivetti, assistenza e coworking in corso Lamarmora 46, dal 1983.", "La frase del riquadro che compare mandando la pagina su WhatsApp o Facebook.", { lungo: true }),
    ]),
    sez("apertura", "Apertura", "La prima cosa che si vede aprendo la pagina Chi siamo", "apertura", [
      t("chi-siamo.apertura.sopra", "Scritta piccola sopra il titolo", "Chi siamo · Alessandria, dal 1983", "La riga in piccolo sopra il titolo."),
      t("chi-siamo.apertura.nome", "Titolo grande: prima riga", SITO.nome, "La prima riga del titolo grande: il nome del negozio."),
      t("chi-siamo.apertura.titolo", "Titolo grande: il resto", "Registratori di cassa ad Alessandria,\u00a0dal\u00a01983.", "Il titolo grande, sotto il nome."),
      t("chi-siamo.apertura.testo", "Frase sotto il titolo", "Bagnarino è gestito da Marcella. Qui trovi registratori di cassa Olivetti, calcolatrici e consumabili, l’assistenza per farli funzionare e uno spazio dove lavorare in tranquillità.", "Due o tre righe per presentarti.", { lungo: true }),
      f("chi-siamo.apertura.foto", "Foto in alto", "4:5", "/foto/marcella-ritratto.jpg", "Marcella Bagnarino al banco del negozio", "La foto in piedi a destra del titolo."),
      t("chi-siamo.apertura.didascalia", "Scritta sotto la foto", "Marcella, al banco di corso Lamarmora 46", "La riga piccola sotto la foto."),
    ]),
    sez("cosa-facciamo", "Cosa facciamo", "Il titolo sopra le tre attività: assistenza, negozio e coworking", "cosa-facciamo", [
      t("chi-siamo.cosa-facciamo.sopra", "Scritta piccola sopra il titolo", "Cosa facciamo", "La riga in piccolo sopra il titolo."),
      t("chi-siamo.cosa-facciamo.titolo", "Titolo", "Tre cose, allo stesso indirizzo.", "Il titolo sopra le tre attività."),
    ]),
    sez("assistenza", "Assistenza", "La prima delle tre attività, con la foto del registratore", "assistenza", [
      f("chi-siamo.assistenza.foto", "Foto", "3:2", "/foto/hero-banco-cassa.jpg", "Un registratore di cassa telematico su un banco in legno", "La foto accanto al testo dell’assistenza."),
      t("chi-siamo.assistenza.titolo", "Titolo", "Assistenza Olivetti", "Il titolo accanto alla foto."),
      t("chi-siamo.assistenza.testo", "Frase sotto il titolo", "Registratori di cassa telematici: scegliamo insieme il modello, lo installiamo, lo attiviamo e lo rimettiamo in funzione quando si ferma.", "Due o tre righe sull’assistenza.", { lungo: true }),
      t("chi-siamo.assistenza.pulsante", "Scritta sul pulsante", "Richiamami", "Porta al modulo in fondo alla pagina."),
      t("chi-siamo.assistenza.link", "Scritta sul secondo pulsante", "Vai all’assistenza", "Porta alla pagina principale."),
    ]),
    sez("negozio", "Negozio", "La seconda attività, con le due foto del negozio", "negozio", [
      f("chi-siamo.negozio.foto", "Foto grande", "16:9", "/foto/negozio-interno.jpg", "L’interno del negozio Bagnarino, con il banco e gli scaffali", "La foto larga dell’interno del negozio."),
      f("chi-siamo.negozio.foto-piccola", "Foto piccola", "1:1", "/foto/consumabili.jpg", "Rotoli di carta e consumabili sullo scaffale", "La foto quadrata appoggiata sopra quella grande, in basso a destra."),
      t("chi-siamo.negozio.titolo", "Titolo", "Negozio", "Il titolo accanto alle foto."),
      t("chi-siamo.negozio.testo", "Frase sotto il titolo", isDaCompilare(NEGOZIO.cosaSiTrova) ? "" : NEGOZIO.cosaSiTrova, "Cosa si trova in negozio, in due o tre righe.", { lungo: true, max: 220 }),
    ]),
    sez("coworking", "Coworking", "La terza attività, con la foto e i prezzi del coworking", "coworking", [
      f("chi-siamo.coworking.foto", "Foto", "3:2", "/foto/coworking.jpg", "Una postazione del coworking Bagnarino", "La foto accanto al testo del coworking."),
      t("chi-siamo.coworking.titolo", "Titolo", "Coworking", "Il titolo accanto alla foto."),
      t("chi-siamo.coworking.testo", "Frase sotto il titolo", "Postazioni e sala su prenotazione, aperto tutti i giorni con conferma diretta.", "Una o due righe sul coworking.", { lungo: true }),
      t("chi-siamo.coworking.voce-mezza", "Listino: mezza giornata", "Mezza giornata", "La prima riga del listino. Il prezzo è quello del coworking e si aggiorna da solo."),
      t("chi-siamo.coworking.voce-giornata", "Listino: giornata", "Giornata", "La seconda riga del listino."),
      t("chi-siamo.coworking.voce-carnet", "Listino: carnet", "Carnet {ingressi} ingressi", "La terza riga del listino. Lascia scritto {ingressi} così com’è: al suo posto compare il numero di ingressi del carnet."),
      t("chi-siamo.coworking.voce-mese", "Listino: mese", "Mese", "La quarta riga del listino."),
      t("chi-siamo.coworking.voce-fisso", "Listino: postazione fissa", "Postazione fissa", "L’ultima riga del listino."),
      t("chi-siamo.coworking.al-mese", "Listino: parole dopo il prezzo della postazione fissa", "al mese", "Si legge in grigio dopo il prezzo della postazione fissa.", { max: 16 }),
      t("chi-siamo.coworking.nota", "Nota sotto il listino", NOTA_PREZZI_COWORKING, "La scritta piccola sotto i prezzi.", { facoltativo: true, max: 40 }),
      t("chi-siamo.coworking.pulsante", "Scritta sul pulsante", "Prenota su bagnarinocoworking.it", "Porta al sito del coworking."),
    ]),
    sez("dove", "Dove siamo", "L’indirizzo scritto grande, i numeri e la foto dell’ingresso con la mappa", "dove-siamo", [
      t("chi-siamo.dove.sopra", "Scritta piccola sopra l’indirizzo", "Dove siamo", "La riga in piccolo sopra l’indirizzo."),
      t("chi-siamo.dove.apertura", "Parola accanto all’apertura", "Apertura", "La parolina prima di giorni e orari.", { max: 12 }),
      t("chi-siamo.dove.cellulare", "Parola accanto al cellulare", "Cellulare", "La parolina prima del numero di cellulare.", { max: 12 }),
      t("chi-siamo.dove.negozio", "Parola accanto al numero del negozio", "Negozio", "La parolina prima del numero fisso.", { max: 12 }),
      t("chi-siamo.dove.pulsante", "Scritta sul pulsante", "Indicazioni", "Apre Google Maps con la strada per arrivare."),
      f("chi-siamo.dove.foto", "Foto dell’ingresso", "4:3", "/foto/ingresso.jpg", "L’ingresso di Bagnarino s.r.l. in corso Lamarmora 46: due vetrine con le insegne Olivetti e i vasi rossi", "La foto che si vede al posto della mappa, finché non la si apre."),
      t("chi-siamo.dove.didascalia", "Scritta sotto la foto", "Ci riconosci dalle insegne Olivetti e dai vasi rossi.", "La riga piccola sotto la foto dell’ingresso."),
      t("chi-siamo.dove.mappa", "Scritta sul pulsante della mappa", "Mostra la mappa", "Toccandolo, al posto della foto compare la mappa di Google."),
      t("chi-siamo.dove.mappa-nota", "Nota accanto al pulsante della mappa", "La mappa è di Google: aprendola, Google può usare i suoi cookie.", "L’avviso obbligatorio accanto al pulsante.", { lungo: true }),
    ]),
  ]),

  /* ============================= Privacy ============================= */
  pag("privacy", "Privacy", "/privacy", [
    sez("testo", "Titolo e introduzione", "Solo l’inizio della pagina: il resto è il testo legale, che si cambia con Apex", "privacy", [
      t("privacy.google.titolo", "Titolo della pagina su Google", "Privacy", "La riga blu che si legge nei risultati di Google (dopo viene «| Bagnarino»)."),
      t("privacy.google.descrizione", "Descrizione su Google", "Informativa sul trattamento dei dati lasciati nel modulo Richiamami del sito di Bagnarino s.r.l., Alessandria.", "Le due righe grigie sotto il titolo, nei risultati di Google.", { lungo: true }),
      t("privacy.testo.sopra", "Scritta piccola sopra il titolo", "Informativa", "La parola in piccolo sopra il titolo."),
      t("privacy.testo.titolo", "Titolo grande in alto", "Privacy", "Il titolo della pagina."),
      t("privacy.testo.introduzione", "Prima frase", "Questa pagina spiega che cosa succede ai dati che lasci nel modulo «Richiamami». In breve: li usiamo solo per richiamarti.", "La frase in grande che apre la pagina.", { lungo: true }),
    ]),
  ]),

  /* ======================= Pagina non trovata ======================= */
  pag("non-trovata", "Pagina non trovata", "/pagina-non-trovata", [
    sez("testo", "Avviso", "Quello che legge chi apre un indirizzo sbagliato o una pagina che non c’è più", "non-trovata", [
      t("non-trovata.testo.sopra", "Scritta piccola sopra il titolo", "Errore 404", "La riga in piccolo sopra il titolo."),
      t("non-trovata.testo.titolo", "Titolo grande in alto", "Questa pagina non c’è.", "Il titolo dell’avviso."),
      t("non-trovata.testo.testo", "Frase sotto il titolo", "Può darsi che l’indirizzo sia cambiato o che ci sia un errore di battitura. Se cercavi l’assistenza per la cassa, sei a un passo.", "Due righe per rimettere la persona sulla strada giusta.", { lungo: true }),
      t("non-trovata.testo.pulsante", "Scritta sul pulsante", "Torna all’assistenza", "Porta alla pagina principale."),
      t("non-trovata.testo.oppure", "Frase prima del numero", "Oppure chiama il", "Accanto al pulsante: subito dopo viene il numero di telefono."),
    ]),
  ]),
] as const;

/* ------------------------------ Elenchi ------------------------------ */

const altCalcolatrice = (nome: string) => `${nome}, calcolatrice scrivente da tavolo, su fondo bianco`;

const prodottiDi = (categoria: Categoria): VoceBase[] =>
  PRODOTTI.filter((p) => p.categoria === categoria && !p.segnaposto).map((p) => ({
    id: p.slug,
    visibile: true,
    nome: p.nome,
    formato: p.formato ?? "",
    perChi: p.perChi,
    punti: p.puntiChiave.join("\n"),
    scheda: p.schedaTecnica.join("\n"),
    foto: { url: p.foto, alt: `Olivetti ${p.nome}` },
    evidenza: !!p.inEvidenza,
  }));

const CAMPI_PRODOTTO: CampoElenco[] = [
  { chiave: "nome", tipo: "testo", etichetta: "Nome del modello", aiuto: "Senza la parola Olivetti: la aggiunge il sito dove serve.", max: 40, obbligatorio: true },
  { chiave: "formato", tipo: "testo", etichetta: "Formato della carta", aiuto: "A4 oppure A3. Si legge in piccolo sopra il nome. Si può lasciare vuoto.", max: 4 },
  { chiave: "perChi", tipo: "testo-lungo", etichetta: "Per chi è", aiuto: "Una o due righe: a chi serve questa macchina.", max: 180, obbligatorio: true },
  { chiave: "punti", tipo: "testo-lungo", etichetta: "Tre punti in evidenza", aiuto: "Uno per riga, tre al massimo: le tre cose da sapere subito.", max: 130 },
  { chiave: "scheda", tipo: "testo-lungo", etichetta: "Scheda tecnica", aiuto: "Una caratteristica per riga. Si apre toccando «Scheda tecnica».", max: 900 },
  { chiave: "foto", tipo: "foto", etichetta: "Foto", aiuto: "Su fondo bianco, con la macchina intera.", formato: "4:3", obbligatorio: true },
  { chiave: "evidenza", tipo: "interruttore", etichetta: "In evidenza nella pagina principale", aiuto: "Se acceso, il prodotto compare tra i tre modelli della pagina principale." },
];

/** Nomi stabili delle domande di oggi, nello stesso ordine di FAQ in site.ts */
const ID_FAQ = ["marche", "domicilio", "costo", "calcolatrici", "dove", "verificazione", "zona"];

const ELENCHI: Elenco[] = [
  {
    id: "servizi",
    nome: "Servizi",
    spiegazione: "L’elenco numerato nella pagina principale. L’ordine è quello che vedi qui.",
    voce: "servizio",
    max: 8,
    sezione: "home.servizi",
    campi: [
      { chiave: "titolo", tipo: "testo", etichetta: "Nome del servizio", max: 45, obbligatorio: true },
      { chiave: "testo", tipo: "testo-lungo", etichetta: "Descrizione", aiuto: "Una o due righe.", max: 200, obbligatorio: true },
      { chiave: "olivetti", tipo: "interruttore", etichetta: "Mostra il marchio Olivetti accanto", aiuto: "Solo per i servizi che riguardano i prodotti Olivetti." },
    ],
    base: SERVIZI.map((s) => ({ id: s.id, visibile: s.confermato, titolo: s.titolo, testo: s.testo, olivetti: !!s.olivetti })),
  },
  {
    id: "calcolatrici",
    nome: "Calcolatrici in vendita",
    spiegazione: "Le calcolatrici della fascia scura nella pagina principale. Il prezzo di ognuna si cambia nei prezzi.",
    voce: "calcolatrice",
    max: 6,
    sezione: "home.calcolatrici",
    campi: [
      { chiave: "nome", tipo: "testo", etichetta: "Nome del modello", max: 40, obbligatorio: true },
      { chiave: "tipo", tipo: "testo", etichetta: "Riga sotto il nome", aiuto: "Che calcolatrice è, in poche parole.", max: 45, obbligatorio: true },
      { chiave: "foto", tipo: "foto", etichetta: "Foto", aiuto: "Su fondo bianco, in piedi.", formato: "5:6", obbligatorio: true },
      { chiave: "esaurita", tipo: "interruttore", etichetta: "Esaurita", aiuto: "Se accesa, sul sito compare la scritta «Esaurita» e il pulsante diventa «Chiedi quando torna»." },
    ],
    base: CALCOLATRICI.map((c) => ({ id: c.id, visibile: true, nome: c.nome, tipo: c.tipo, foto: { url: c.foto, alt: altCalcolatrice(c.nome) }, esaurita: false })),
  },
  {
    id: "passi",
    nome: "Come funziona: i passaggi",
    spiegazione: "I tre passaggi numerati nella pagina principale. Stanno bene in tre.",
    voce: "passaggio",
    max: 3,
    sezione: "home.come-funziona",
    campi: [
      { chiave: "titolo", tipo: "testo", etichetta: "Titolo del passaggio", max: 34, obbligatorio: true },
      { chiave: "testo", tipo: "testo-lungo", etichetta: "Descrizione", aiuto: "Una o due righe.", max: 120, obbligatorio: true },
    ],
    base: PASSI.map((p, i) => ({ id: `passo-${i + 1}`, visibile: true, titolo: p.titolo, testo: p.testo })),
  },
  {
    id: "faq",
    nome: "Domande frequenti",
    spiegazione: "Le domande nella pagina principale. Una domanda senza risposta non compare sul sito.",
    voce: "domanda",
    max: 12,
    sezione: "home.faq",
    campi: [
      { chiave: "domanda", tipo: "testo", etichetta: "Domanda", max: 120, obbligatorio: true },
      { chiave: "risposta", tipo: "testo-lungo", etichetta: "Risposta", max: 500, obbligatorio: true },
    ],
    // Le domande ancora senza risposta partono nascoste: la titolare le completa e le accende
    base: FAQ.map((d, i) => {
      const vuota = isDaCompilare(d.risposta);
      return { id: ID_FAQ[i] ?? `domanda-${i + 1}`, visibile: !vuota, domanda: d.domanda, risposta: vuota ? "" : (d.risposta as string) };
    }),
  },
  {
    id: "prodotti-bn",
    nome: "Prodotti: multifunzione bianco e nero",
    spiegazione: "Le schede della pagina Prodotti, nell’ordine che vedi qui.",
    voce: "prodotto",
    max: 12,
    sezione: "prodotti.catalogo",
    piano: "plus",
    campi: CAMPI_PRODOTTO,
    base: prodottiDi("bn"),
  },
  {
    id: "prodotti-colori",
    nome: "Prodotti: multifunzione a colori",
    spiegazione: "Le schede della pagina Prodotti, nell’ordine che vedi qui.",
    voce: "prodotto",
    max: 12,
    sezione: "prodotti.catalogo",
    piano: "plus",
    campi: CAMPI_PRODOTTO,
    base: prodottiDi("colori"),
  },
  {
    id: "prodotti-cassa",
    nome: "Prodotti: registratori di cassa",
    spiegazione: "Le schede della pagina Prodotti, nell’ordine che vedi qui.",
    voce: "prodotto",
    max: 12,
    sezione: "prodotti.catalogo",
    piano: "plus",
    campi: CAMPI_PRODOTTO,
    base: prodottiDi("cassa"),
  },
];

/* ------------------------------ Prezzi ------------------------------ */

/** Il prezzo di una calcolatrice ha id `calc-<id della voce>`, quello di un prodotto `prod-<id della voce>` */
export const idPrezzoCalcolatrice = (id: string) => `calc-${id}`;
export const idPrezzoProdotto = (id: string) => `prod-${id}`;

const PREZZI: Prezzo[] = [
  ...CALCOLATRICI.map((c) => ({ id: idPrezzoCalcolatrice(c.id), gruppo: "Calcolatrici", nome: c.nome, unita: "", base: c.prezzo, mostra: true })),
  // Prodotti: oggi nessuno ha un prezzo sul sito (0 = non ancora deciso, non si mostra niente)
  ...PRODOTTI.filter((p) => !p.segnaposto).map((p) => ({ id: idPrezzoProdotto(p.slug), gruppo: "Prodotti", nome: `Olivetti ${p.nome}`, unita: "", base: 0, mostra: false, piano: "plus" as const })),
];

/* ------------------------------ Modello ------------------------------ */

export const MODELLO = {
  sito: "srl",
  pagine: PAGINE as readonly Pagina[],
  elenchi: ELENCHI,
  prezzi: PREZZI,
} as const;

type TuttiICampi = (typeof PAGINE)[number]["sezioni"][number]["campi"][number];
/** Tutte le chiavi dei testi: `c.t()` accetta solo queste */
export type ChiaveTesto = Extract<TuttiICampi, { tipo: "testo" | "testo-lungo" }>["chiave"];
/** Tutte le chiavi delle foto: `c.foto()` accetta solo queste */
export type ChiaveFoto = Extract<TuttiICampi, { tipo: "foto" }>["chiave"];
/** I testi delle parti comuni a tutte le pagine: arrivano anche ai componenti del browser */
export type ChiaveComune = Extract<ChiaveTesto, `tutte.${string}`>;

/* I campi di ogni voce, elenco per elenco */
type VoceComune = { id: string };
export type VoceProdotto = VoceComune & { nome: string; formato: string; perChi: string; punti: string; scheda: string; foto: FotoBase; evidenza: boolean };
export type VociElenco = {
  servizi: VoceComune & { titolo: string; testo: string; olivetti: boolean };
  calcolatrici: VoceComune & { nome: string; tipo: string; foto: FotoBase; esaurita: boolean };
  passi: VoceComune & { titolo: string; testo: string };
  faq: VoceComune & { domanda: string; risposta: string };
  "prodotti-bn": VoceProdotto;
  "prodotti-colori": VoceProdotto;
  "prodotti-cassa": VoceProdotto;
};
export type IdElenco = keyof VociElenco;

/* Indici per trovare in fretta un valore base */
export const TESTI_BASE: Record<string, string> = {};
export const FOTO_BASE: Record<string, FotoBase> = {};
/** I pochi testi che si possono lasciare vuoti (le note sotto i prezzi) */
export const TESTI_FACOLTATIVI = new Set<string>();
for (const p of PAGINE) {
  for (const s of p.sezioni) {
    for (const c of s.campi as readonly Campo[]) {
      if (c.tipo === "foto") FOTO_BASE[c.chiave] = c.base;
      else {
        TESTI_BASE[c.chiave] = c.base;
        if (!c.obbligatorio) TESTI_FACOLTATIVI.add(c.chiave);
      }
    }
  }
}
export const ELENCHI_PER_ID: Record<string, Elenco> = Object.fromEntries(ELENCHI.map((e) => [e.id, e]));
export const PREZZI_PER_ID: Record<string, Prezzo> = Object.fromEntries(PREZZI.map((p) => [p.id, p]));
