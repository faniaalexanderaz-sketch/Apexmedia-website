/* ------------------------------------------------------------------
   SOLCO · tutti i contenuti del sito (attività, artisti e titoli inventati)
   ------------------------------------------------------------------ */

export const NEGOZIO = {
  nome: 'Solco',
  sottotitolo: 'dischi usati e ristampe',
  indirizzo: 'Via Faà di Bruno 27, 15121 Alessandria',
  inNegozio: 1200,
  orari: [
    ['Lunedì', 'chiuso'],
    ['Martedì – Venerdì', '10:00 – 13:00 · 15:30 – 19:30'],
    ['Sabato', '10:00 – 19:30 orario continuato'],
    ['Domenica', 'chiuso (prima domenica del mese: fiera del disco, 10 – 18)'],
  ],
  disclaimer: 'Attività non reale: sito dimostrativo realizzato da Apex Media. Dischi, artisti e titoli sono inventati, nessun ordine viene inviato.',
};

export const SPEDIZIONE = { costo: 8, sogliaGratis: 70 };

export const GOLDMINE = [
  ['M', 'Mint', 'Mai suonato, perfetto. Di solito solo sigillati e ristampe nuove.'],
  ['NM', 'Near Mint', 'Come nuovo: nessun segno visibile, suona pulito dall’inizio alla fine.'],
  ['VG+', 'Very Good Plus', 'Leggeri segni d’uso che si vedono controluce, non si sentono. Il miglior rapporto qualità prezzo.'],
  ['VG', 'Very Good', 'Segni visibili e un po’ di fruscio nei passaggi piano. Si ascolta bene.'],
  ['G+', 'Good Plus', 'Fruscio e qualche click, ma niente salti. Per chi cerca il disco, non la perfezione.'],
  ['G', 'Good', 'Molto usato. Lo vendiamo solo se è una rarità, e lo diciamo chiaramente.'],
];

/* Le sei cassette. bpm, scala e timbro servono al lettore finto. */
export const GENERI = [
  { id: 'italiana', nome: 'Italiana', breve: 'ITA', bpm: 96, scala: 'maj', voce: 'organo', nota: 'Cantautori, beat, balere e prog di casa nostra.' },
  { id: 'jazz', nome: 'Jazz', breve: 'JAZZ', bpm: 132, scala: 'dor', voce: 'piano', nota: 'Trii, quintetti e big band, prime stampe e ristampe pesanti.' },
  { id: 'soul', nome: 'Soul/Funk', breve: 'SOUL', bpm: 102, scala: 'min7', voce: 'rhodes', nota: 'Groove, fiati e voci da domenica pomeriggio.' },
  { id: 'rock', nome: 'Rock', breve: 'ROCK', bpm: 128, scala: 'mix', voce: 'chitarra', nota: 'Dal garage al prog, dalla provincia al mondo.' },
  { id: 'elettronica', nome: 'Elettronica', breve: 'ELETTR.', bpm: 122, scala: 'min', voce: 'synth', nota: 'Synth, 12 pollici e cassa dritta.' },
  { id: 'colonne', nome: 'Colonne sonore', breve: 'OST', bpm: 76, scala: 'harm', voce: 'archi', nota: 'Polizieschi, western di periferia, library music.' },
];

/* artista | titolo | anno | stampa | vinile | copertina | prezzo | stato
   stato: '' disponibile · v venduto · n appena arrivato */
const RAW = {
  italiana: `
Nadia Ferrante|Lungofiume|1976|Prima stampa italiana, copertina apribile|NM|VG+|34|
I Gabbiani di Ponente|Estate a rate|1968|Prima stampa, mono|VG+|VG|22|
Ottavio Brina|Canzoni per la nebbia|1979|Ristampa 2021, 180 g|M|M|28|
Lia Sorrento|Notte di provincia|1972|Prima stampa italiana|VG+|VG+|38|
Corrado Mestre|Il tram delle sei|1981|Prima stampa|NM|NM|26|
Le Officine Tanaro|Ferro e velluto|1975|Prima stampa con inserto originale|VG+|VG|45|
Rina Altamura|Dodici lune|1970|Seconda stampa|VG|VG|18|
Teo Bassignana|Vento di Marengo|1983|Prima stampa|NM|VG+|20|
Gruppo Fiume Nero|Ombre lunghe|1974|Prima stampa, apribile|VG+|VG+|58|v
Silvana Peretti|Inverno al porto|1977|Prima stampa|NM|VG+|24|
Franco Davoli e i Notturni|Balera Paradiso|1966|Prima stampa, mono|VG|G+|16|
Elena Morra|Lettere mai spedite|1985|Prima stampa|NM|NM|22|n
Quintetto Monferrato|Colline in fa|1973|Prima stampa|VG+|VG|30|
Dario Sesia|Casello Nord|1980|Ristampa 2018|M|NM|25|`,
  jazz: `
Arturo Lenti Trio|Blu di Prussia|1962|Prima stampa, mono|VG+|VG|48|
Hollis Grant Quartet|Late Ferry|1959|Ristampa 2016, 180 g|M|M|32|
Delphine Archer|Small Hours Ballads|1964|Prima stampa francese|VG+|VG+|55|
The Cobalt Five|Midtown Sketches|1961|Ristampa 1978|VG+|VG|26|
Ezra Wilde|Paper Lanterns|1966|Prima stampa USA|NM|VG+|60|v
Gino Pellizza Sestetto|Milano di notte|1958|Prima stampa italiana|VG|VG|42|
Lorraine Stokes|Velvet Index|1963|Ristampa giapponese 1984, con obi|NM|NM|38|
Bruno Amerio Quintetto|Tempi dispari|1969|Prima stampa|VG+|VG+|36|
Mose Harlan Septet|Northbound|1960|Ristampa 2020|M|M|29|
Ines Ravera|Standard per una sera|1975|Prima stampa|NM|VG+|24|
Theo Marsh Trio|Glass Room|1967|Prima stampa USA|VG|VG|34|
Big Band Cittadella|Swing in piazza|1957|Prima stampa, mono|G+|VG|14|
Saul Benning|Quiet Fire|1971|Prima stampa|VG+|NM|40|n
Anita Corso|Bossa al Tanaro|1968|Seconda stampa|VG+|VG|22|`,
  soul: `
The Velvet Fountains|Love in Stereo|1971|Prima stampa USA|VG+|VG|44|
Marvella Jones|Keep the Light On|1974|Ristampa 2019, 180 g|M|M|30|
Steam Company|Heavy Pavement|1976|Prima stampa|NM|VG+|52|v
Ruby Delacroix|Honey Hours|1969|Prima stampa|VG|VG|35|
Clarence Moody & The Cats|Pressure Cooker|1973|Ristampa 1990|VG+|VG+|24|
Sister Odessa|Sunday Gold|1972|Prima stampa|VG+|VG|40|
The Night Owls Revue|Dance Card|1978|Prima stampa|NM|NM|28|
Ladell Brooks|Slow Burn Avenue|1975|Prima stampa|VG+|VG+|38|
Ardesia Funk Band|Corso Roma Boogie|1979|Prima stampa italiana|NM|VG+|32|
Gloria Fontaine|Second Chances|1977|Ristampa 2022|M|M|27|
The Brass Lanterns|Uptown Strut|1970|Prima stampa|VG|G+|18|
Nathaniel Sweet|Satin Machine|1980|Prima stampa|NM|NM|26|n
Odell & Faye|Two Hearts One Groove|1974|Prima stampa|VG+|VG|30|
Kingsley Tate Orchestra|Midnight Ballroom|1979|Ristampa 2017|NM|NM|22|`,
  rock: `
Cinder Avenue|Rust & Thunder|1973|Prima stampa UK|VG+|VG|46|
Le Lame|Asfalto|1982|Prima stampa|NM|VG+|24|
Holloway Bridge|Neon Parish|1987|Prima stampa|NM|NM|22|
The Paper Kings|Static Summer|1968|Ristampa 2015, 180 g|M|M|28|
Granite Choir|Northern Lights Machine|1975|Prima stampa, apribile|VG+|VG+|58|v
Marla Quinn|Gasoline Hymns|1979|Prima stampa|VG+|VG|30|
Fuzz Orchard|Orchard Sessions|1970|Seconda stampa|VG|VG|20|
I Ribelli del Borgo|Strade bianche|1971|Prima stampa italiana|VG+|VG|36|
Saint Ember|Burning Coast|1984|Prima stampa|NM|VG+|18|
Black Harbour|Undertow|1991|Prima stampa europea|NM|NM|34|
The Long Weekends|Motorway Romance|1976|Prima stampa|VG+|VG+|26|
Iron Lilac|Feedback Garden|1969|Ristampa 2021|M|M|30|n
Kestrel Run|Lowlands|1974|Prima stampa|VG|G+|15|
Sorella Tempesta|Polvere|1995|Prima stampa, doppio|NM|NM|40|`,
  elettronica: `
Modulo 7|Frequenze basse|1983|Prima stampa italiana|NM|VG+|38|
Kassia Volt|Grid Lullabies|1994|Prima stampa, 12 pollici|VG+|VG+|24|
Satellite Fields|Low Orbit Picnic|1997|Prima stampa, doppio|NM|NM|42|
Halvorsen Unit|Cold Room Tapes|1981|Ristampa 2018|M|M|30|
Cabina Elettrica|Tensione|1986|Prima stampa|VG+|VG|28|
Nora Vane|Glass Synth Diaries|2001|Prima stampa|NM|NM|26|
Pulse Cathedral|Night Bus 404|1999|Prima stampa, 12 pollici|VG+|VG+|18|
Oscillatore Gentile|Ambienti domestici|1984|Prima stampa|NM|VG+|55|v
Teknika Marengo|Cassa dritta|1992|Prima stampa, 12 pollici|VG+|VG|16|
Sola Kuroi|Paper Moon Machine|1989|Ristampa 2020|M|M|32|
Vapor Atlas|Dust Archive|2003|Prima stampa|NM|NM|22|n
Club Cittadella|Notte al Forte|1991|Prima stampa, 12 pollici|VG|VG|14|
Arne Lindqvist|Fjord Sequencer|1978|Prima stampa|VG+|VG|46|
Micro Solco|Linee parallele|1996|Prima stampa|NM|VG+|20|`,
  colonne: `
Renzo Albani|Sabbia rossa|1971|Prima stampa italiana|VG+|VG+|48|
Orchestra Dino Merlo|Il commissario ha fretta|1975|Prima stampa|NM|VG+|40|
Gianna Riva|La villa sul lago|1969|Prima stampa, apribile|VG+|VG|55|
Pietro Calvesi|Inseguimento a Torino|1976|Ristampa 2019, 180 g|M|M|30|
Aldo Ferraguti|Western di periferia|1967|Prima stampa|VG|VG|36|
Clara Vinci|Diario di una spia|1973|Prima stampa|NM|NM|58|v
Marcel Roux|Le Port des Brumes|1962|Prima stampa francese|VG+|VG|44|
Stefano Lanza|Cronache dallo spazio|1980|Prima stampa|NM|VG+|32|
Orchestra Lux|Musica per documentari, vol. 2|1972|Prima stampa, library|VG+|VG+|46|
Bianca Serra|Un’estate senza vento|1974|Seconda stampa|VG+|VG|24|
Teodoro Grassi|Il giallo del Bormida|1978|Prima stampa|NM|NM|38|n
Harlan Mercer|Desert Signal|1985|Ristampa 2016|M|M|26|
Ivo Sartori|Notturno metropolitano|1970|Prima stampa|VG|G+|20|
Ludovica Neri|Carosello finale|1966|Prima stampa, mono|VG+|VG|28|`,
};

const ETICHETTE = ['Ondalunga', 'Cerchio d’Oro', 'Disco Fiume', 'Banda Larga', 'Microsolco Ed.', 'Tondo Records', 'Vetrina', 'Carta Carbone'];

export const DISCHI = [];
GENERI.forEach((g, gi) => {
  RAW[g.id].trim().split('\n').forEach((riga, i) => {
    const [artista, titolo, anno, stampa, vinile, copertina, prezzo, stato] = riga.split('|');
    const n = gi * 100 + i + 1;
    DISCHI.push({
      id: `SOL-${String(n).padStart(4, '0')}`,
      seed: hash(artista + titolo),
      genere: g.id, artista, titolo, anno: +anno, stampa, vinile, copertina,
      prezzo: +prezzo, stato: stato || '',
      etichetta: ETICHETTE[hash(titolo) % ETICHETTE.length],
      lato: ['A', 'B'][hash(artista) % 2],
    });
  });
});

export const PREZZO_MIN = Math.min(...DISCHI.filter(d => d.stato !== 'v').map(d => d.prezzo));
export const perGenere = id => DISCHI.filter(d => d.genere === id);
export const disco = id => DISCHI.find(d => d.id === id);
export const genere = id => GENERI.find(g => g.id === id);

export const FAQ = [
  ['Come valutate le condizioni?', 'Ogni disco viene pulito, ascoltato per intero e valutato con la scala Goldmine: una sigla per il vinile, una per la copertina. Se c’è un difetto lo scriviamo, anche piccolo.'],
  ['Come spedite?', 'In scatola rinforzata con angolari, il disco fuori dalla copertina per non rovinarla. 8 €, gratis sopra i 70 €. Parte entro due giorni lavorativi.'],
  ['Posso ritirare in negozio?', 'Sì, è gratis. Lo prepariamo in giornata e lo teniamo da parte per sette giorni.'],
  ['E se arriva diverso da come descritto?', 'Ce lo rimandi entro 14 giorni e ti rimborsiamo tutto, spedizione compresa.'],
  ['Comprate dischi?', 'Sì, anche collezioni intere. Il sabato mattina valutiamo gratis, senza appuntamento.'],
];

export function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function rng(seed) {
  let a = seed >>> 0 || 1;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export const euro = n => `${n.toLocaleString('it-IT', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} €`;
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
