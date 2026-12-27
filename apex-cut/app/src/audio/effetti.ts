// Effetti sonori per le transizioni, generati dal codice: nessun file esterno, nessuna licenza da controllare.
// Sono volutamente discreti (corti, senza note riconoscibili) e sempre uguali: stesso tipo, stessi campioni.

/** Un effetto per ogni famiglia di transizione (vedi `uso` in scena/transizioni). */
export const EFFETTI = ["soffio", "risucchio", "carta", "lampo"] as const;
export type Effetto = (typeof EFFETTI)[number];

export const NOMI_EFFETTI: Record<Effetto, string> = { soffio: "Soffio", risucchio: "Risucchio", carta: "Strappo di carta", lampo: "Lampo" };

/** Quale effetto accompagna una famiglia di transizione. Il taglio netto non ha suono. */
export function effettoPerUso(uso: string): Effetto | null {
  switch (uso) {
    case "movimento": case "forme": return "soffio";
    case "profondita": return "risucchio";
    case "carta": return "carta";
    case "luce": case "digitale": return "lampo";
    default: return null;
  }
}

/** Dove cade il punto forte del suono (secondi dall'inizio): va messo esattamente sul cambio di scena. */
export const CULMINE: Record<Effetto, number> = { soffio: 0.26, risucchio: 0.34, carta: 0.1, lampo: 0.04 };
const DURATA: Record<Effetto, number> = { soffio: 0.6, risucchio: 0.7, carta: 0.42, lampo: 0.5 };

/** Numeri a caso sempre uguali (mulberry32): il rumore degli effetti non cambia da una volta all'altra. */
function caso(seme: number): () => number {
  let s = seme >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Campana asimmetrica: sale fino al culmine, poi scende. 0 ai bordi, 1 al culmine. */
function campana(t: number, culmine: number, fine: number, sale = 2, scende = 2): number {
  if (t <= 0 || t >= fine) return 0;
  return t < culmine ? Math.pow(t / culmine, sale) : Math.pow(1 - (t - culmine) / (fine - culmine), scende);
}

/** I campioni di un effetto, tra -1 e 1, mono. */
export function suona(tipo: Effetto, hz = 48000): Float32Array {
  const n = Math.round(DURATA[tipo] * hz), out = new Float32Array(n), r = caso(EFFETTI.indexOf(tipo) * 7919 + 17);
  const culmine = CULMINE[tipo], fine = DURATA[tipo];
  // filtro passa-banda a stato variabile: rumore che "passa" spostando la frequenza
  let basso = 0, banda = 0, fase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / hz, rumore = r() * 2 - 1;
    let centro = 800, largo = 0.9, forza = 0, extra = 0;
    if (tipo === "soffio") {
      // aria che passa: la frequenza sale verso il culmine e ridiscende
      centro = 500 + 3200 * campana(t, culmine, fine, 1.4, 1.2); largo = 0.75; forza = campana(t, culmine, fine, 2.4, 1.8);
    } else if (tipo === "risucchio") {
      // piu' scuro: parte basso, si chiude sul culmine con un piccolo colpo sordo
      centro = 180 + 900 * campana(t, culmine, fine, 2, 3); largo = 0.6; forza = campana(t, culmine, fine, 3, 2.6) * 0.9;
      const dopo = t - culmine;
      if (dopo >= 0) { fase += (2 * Math.PI * (95 * Math.exp(-dopo * 9) + 42)) / hz; extra = Math.sin(fase) * Math.exp(-dopo * 13) * 0.55; }
    } else if (tipo === "carta") {
      // strappo: rumore chiaro e granuloso, attacco secco
      centro = 2600 + 1800 * (r() - 0.5); largo = 1.3; forza = campana(t, culmine, fine, 1.2, 2.4) * (0.55 + 0.45 * (r() > 0.35 ? 1 : 0));
    } else {
      // lampo: scintillio alto che si spegne subito
      centro = 5200 - 2600 * (t / fine); largo = 0.5; forza = campana(t, culmine, fine, 1, 3.2) * 0.8;
    }
    const f = 2 * Math.sin((Math.PI * Math.min(centro, hz / 6)) / hz);
    const alto = rumore - basso - largo * banda;
    banda += f * alto;
    basso += f * banda;
    out[i] = banda * forza * 0.9 + extra;
  }
  // porto il picco a -3 dB e chiudo i bordi a zero: nessun click
  let picco = 0;
  for (const v of out) picco = Math.max(picco, Math.abs(v));
  const guadagno = picco > 0 ? 0.708 / picco : 0, bordo = Math.round(0.004 * hz);
  for (let i = 0; i < n; i++) out[i] = out[i]! * guadagno * Math.min(1, i / bordo, (n - 1 - i) / bordo);
  return out;
}

/** Un file WAV (16 bit, mono) con questi campioni. */
export function wav(campioni: Float32Array, hz = 48000): Uint8Array {
  const dati = new Uint8Array(44 + campioni.length * 2), v = new DataView(dati.buffer);
  const scrivi = (da: number, testo: string): void => { for (let i = 0; i < testo.length; i++) v.setUint8(da + i, testo.charCodeAt(i)); };
  scrivi(0, "RIFF"); v.setUint32(4, 36 + campioni.length * 2, true); scrivi(8, "WAVE"); scrivi(12, "fmt ");
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, hz, true); v.setUint32(28, hz * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  scrivi(36, "data"); v.setUint32(40, campioni.length * 2, true);
  for (let i = 0; i < campioni.length; i++) v.setInt16(44 + i * 2, Math.round(Math.max(-1, Math.min(1, campioni[i]!)) * 32767), true);
  return dati;
}

/** Durata in secondi di un effetto. */
export const durataEffetto = (tipo: Effetto): number => DURATA[tipo];
