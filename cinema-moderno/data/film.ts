// Tutti i film sono INVENTATI: titoli, registi, anni e trame non esistono.
// Fotogramma del film mostrato sullo schermo della "vista dal posto".
export type Fotogramma = { foto: string; fuoco?: string };

export type Film = {
  id: string;
  titolo: string;
  originale?: string;
  regia: string;
  paese: string;
  anno: number;
  durata: number; // minuti
  lingua: string; // come viene proiettato
  sinossi: string;
  fotogramma?: Fotogramma;
  muto?: boolean;
};

export const FILM: Film[] = [
  {
    id: "fiume",
    titolo: "Il fiume sotto la città",
    regia: "Teresa Valsecchi",
    paese: "Italia",
    anno: 2026,
    durata: 104,
    lingua: "Italiano",
    sinossi:
      "Un ingegnere idraulico scende nei canali tombati sotto Milano per una perizia di tre giorni. In superficie la figlia smette di rispondergli, e lui comincia a contare i ponti al contrario.",
  },
  {
    id: "ostenda",
    titolo: "Ultimo tram per Ostenda",
    originale: "Dernier tram pour Ostende",
    regia: "Maarten De Clercq",
    paese: "Belgio, Francia",
    anno: 2025,
    durata: 97,
    lingua: "V.O. francese e fiammingo, sottotitoli in italiano",
    sinossi:
      "L'ultima notte di servizio di un tranviere della linea costiera: a ogni fermata sale qualcuno della sua vita. All'alba la linea chiude, e nessuno gli ha chiesto dove vuole scendere lui.",
    fotogramma: { foto: "p-tram", fuoco: "60% 50%" },
  },
  {
    id: "cani",
    titolo: "Notturno con cani",
    originale: "Nattstykke med hunder",
    regia: "Ingrid Solheim",
    paese: "Norvegia",
    anno: 2025,
    durata: 88,
    lingua: "V.O. norvegese, sottotitoli in italiano",
    sinossi:
      "Una veterinaria di turno attraversa Oslo in una notte di gennaio, da una chiamata all'altra. Gli animali stanno tutti bene: sono i padroni a non riuscire a dormire.",
    fotogramma: { foto: "p-profilo", fuoco: "40% 40%" },
  },
  {
    id: "halbe",
    titolo: "Mezza città",
    originale: "Halbe Stadt",
    regia: "Lena Sommerfeld",
    paese: "Germania",
    anno: 2025,
    durata: 101,
    lingua: "V.O. tedesco, sottotitoli in italiano",
    sinossi:
      "In un palazzone di Lipsia metà degli appartamenti è vuota da vent'anni. Una ragazza comincia ad accendere le luci nelle case disabitate, e dall'altra parte del cortile qualcuno risponde.",
    fotogramma: { foto: "p-palazzo", fuoco: "55% 45%" },
  },
  {
    id: "ore",
    titolo: "Le ore piccole",
    regia: "Giulia Ferrandi",
    paese: "Italia",
    anno: 2026,
    durata: 92,
    lingua: "Italiano",
    sinossi:
      "Una correttrice di bozze lavora di notte su un romanzo che non uscirà mai. Alle quattro del mattino l'autore comincia a correggere lei.",
  },
  {
    id: "mareggiata",
    titolo: "Mareggiata",
    regia: "Lucia Barbagallo",
    paese: "Italia",
    anno: 2024,
    durata: 95,
    lingua: "Italiano e ligure, sottotitoli in italiano",
    sinossi:
      "In un paese della Liguria, d'inverno, due sorelle devono decidere che fare della casa sul molo prima che lo decida il mare. Nessuna delle due sa nuotare.",
    fotogramma: { foto: "p-mare", fuoco: "50% 60%" },
  },
  {
    id: "vetro",
    titolo: "La sorella di vetro",
    regia: "Marta Pellizzari",
    paese: "Italia",
    anno: 2025,
    durata: 106,
    lingua: "Italiano e francese, sottotitoli in italiano",
    sinossi:
      "Una soffiatrice di vetro di Altare riceve una lettera dalla sorella che credeva morta. La risposta va consegnata a mano, a Marsiglia, entro domenica.",
  },
  {
    id: "faro",
    titolo: "L'uomo del faro",
    regia: "Arturo Bellandi",
    paese: "Italia",
    anno: 1924,
    durata: 71,
    lingua: "Muto, didascalie in italiano, pianoforte dal vivo",
    sinossi:
      "Un guardiano del faro raccoglie dal mare una donna che non dice il proprio nome. Restaurato da un positivo nitrato ritrovato in una soffitta di Savona.",
    fotogramma: { foto: "p-faro", fuoco: "45% 35%" },
    muto: true,
  },
  {
    id: "verrier",
    titolo: "La figlia del vetraio",
    originale: "La Fille du verrier",
    regia: "Paul Arnoux",
    paese: "Francia",
    anno: 1927,
    durata: 84,
    lingua: "Muto, didascalie francesi lette in italiano, pianoforte dal vivo",
    sinossi:
      "Una fornace di Lione, un apprendista e una promessa incisa sul vetro ancora caldo. Il finale tagliato dalla censura si vede ricostruito con le fotografie di scena.",
    muto: true,
  },
  {
    id: "gorizia",
    titolo: "Tre inverni a Gorizia",
    regia: "Davide Mareschi",
    paese: "Italia, Slovenia",
    anno: 2025,
    durata: 118,
    lingua: "Italiano e sloveno, sottotitoli in italiano",
    sinossi:
      "Un tassista attraversa il confine avanti e indietro per tre inverni, sempre con lo stesso cliente che non scende mai. Al terzo inverno il confine non c'è più. Il cliente sì.",
  },
  {
    id: "abril",
    titolo: "Aprile senza vento",
    originale: "Abril sin viento",
    regia: "Clara Ibarrola",
    paese: "Spagna",
    anno: 2026,
    durata: 93,
    lingua: "V.O. spagnolo, sottotitoli in italiano",
    sinossi:
      "Nella Mancia, in una primavera senza vento, le pale eoliche restano ferme e un paese intero resta senza lavoro per un mese. Una bambina decide di soffiare.",
  },
];

export const filmDa = (id: string) => {
  const f = FILM.find((x) => x.id === id);
  if (!f) throw new Error(`Film ${id} non trovato`);
  return f;
};
