// Validazioni dei dati fiscali. Ogni funzione restituisce null se il valore va bene,
// altrimenti il messaggio da mostrare sotto il campo (cosa non va e come sistemarlo).

/** Cifra di controllo della Partita IVA (algoritmo di Luhn sulle prime 10 cifre). */
export function cifraControlloPiva(prime10: string): number {
  let s = 0;
  for (let i = 0; i < 10; i++) {
    let d = Number(prime10[i]);
    if (i % 2 === 1) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    s += d;
  }
  return (10 - (s % 10)) % 10;
}

export function normalizzaPiva(v: string): string {
  return v.replace(/\s/g, "").toUpperCase().replace(/^IT/, "");
}

export function validaPiva(valore: string): string | null {
  const v = normalizzaPiva(valore);
  if (!v) return "Inserisci la partita IVA.";
  if (!/^\d+$/.test(v)) return "La partita IVA contiene solo cifre (togli lettere e simboli).";
  if (v.length !== 11) return `La partita IVA ha 11 cifre: qui ce ne sono ${v.length}.`;
  if (/^0{7}/.test(v)) return "Le prime 7 cifre non possono essere tutte zero.";
  if (cifraControlloPiva(v.slice(0, 10)) !== Number(v[10]))
    return "Partita IVA non valida: l'ultima cifra di controllo non torna. Ricontrolla le cifre, spesso è un errore di battitura.";
  return null;
}

const DISPARI: Record<string, number> = {
  "0": 1, "1": 0, "2": 5, "3": 7, "4": 9, "5": 13, "6": 15, "7": 17, "8": 19, "9": 21,
  A: 1, B: 0, C: 5, D: 7, E: 9, F: 13, G: 15, H: 17, I: 19, J: 21, K: 2, L: 4, M: 18,
  N: 20, O: 11, P: 3, Q: 6, R: 8, S: 12, T: 14, U: 16, V: 10, W: 22, X: 25, Y: 24, Z: 23,
};

function valorePari(c: string): number {
  return /\d/.test(c) ? Number(c) : c.charCodeAt(0) - 65;
}

/** Carattere di controllo del Codice Fiscale delle persone fisiche (16° carattere). */
export function carattereControlloCf(prime15: string): string {
  let s = 0;
  for (let i = 0; i < 15; i++) {
    const c = prime15[i];
    // Posizioni 1, 3, 5... (indice pari) usano la tabella dei dispari.
    s += i % 2 === 0 ? DISPARI[c] : valorePari(c);
  }
  return String.fromCharCode(65 + (s % 26));
}

const FORMA_CF = /^[A-Z]{6}[0-9LMNPQRSTUV]{2}[ABCDEHLMPRST][0-9LMNPQRSTUV]{2}[A-Z][0-9LMNPQRSTUV]{3}[A-Z]$/;

/** Codice Fiscale: 16 caratteri per le persone, oppure 11 cifre (uguale alla P.IVA) per le società. */
export function validaCf(valore: string): string | null {
  const v = valore.replace(/\s/g, "").toUpperCase();
  if (!v) return "Inserisci il codice fiscale (per le società di solito è uguale alla partita IVA).";
  if (/^\d+$/.test(v)) {
    if (v.length !== 11) return "Un codice fiscale numerico ha 11 cifre, come la partita IVA.";
    return validaPiva(v) ? "Codice fiscale numerico non valido: la cifra di controllo non torna." : null;
  }
  if (v.length !== 16) return `Il codice fiscale di una persona ha 16 caratteri: qui ce ne sono ${v.length}.`;
  if (!FORMA_CF.test(v)) return "Il codice fiscale non ha la forma giusta (6 lettere, data di nascita, comune, controllo).";
  if (carattereControlloCf(v.slice(0, 15)) !== v[15]) return "Codice fiscale non valido: l'ultimo carattere di controllo non torna.";
  return null;
}

export function validaCodiceDestinatario(codice: string, pec?: string): string | null {
  const c = codice.trim().toUpperCase();
  const p = (pec ?? "").trim();
  if (!c && !p) return "Serve il codice destinatario (7 caratteri) oppure la PEC del cliente.";
  if (c && !/^[A-Z0-9]{7}$/.test(c)) return `Il codice destinatario ha 7 caratteri, lettere o cifre: qui ce ne sono ${c.replace(/\s/g, "").length}.`;
  if ((!c || c === "0000000") && !p) return "Con il codice 0000000 la fattura arriva solo via PEC: inserisci la PEC.";
  if (p) return validaPec(p);
  return null;
}

export function validaPec(pec: string): string | null {
  if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(pec.trim())) return "Indirizzo PEC non valido (es. amministrazione@pec.azienda.it).";
  return null;
}

export function validaCap(cap: string): string | null {
  if (!/^\d{5}$/.test(cap.trim())) return "Il CAP ha 5 cifre (es. 15121).";
  return null;
}

export const PROVINCE = "AG AL AN AO AP AQ AR AT AV BA BG BI BL BN BO BR BS BT BZ CA CB CE CH CL CN CO CR CS CT CZ EN FC FE FG FI FM FR GE GO GR IM IS KR LC LE LI LO LT LU MB MC ME MI MN MO MS MT NA NO NU OR PA PC PD PE PG PI PN PO PR PT PU PV PZ RA RC RE RG RI RM RN RO SA SI SO SP SR SS SU SV TA TE TN TO TP TR TS TV UD VA VB VC VE VI VR VT VV".split(" ");

export function validaProvincia(p: string): string | null {
  const v = p.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(v)) return "La provincia è la sigla di 2 lettere (es. AL).";
  if (!PROVINCE.includes(v)) return `"${v}" non è la sigla di una provincia italiana.`;
  return null;
}

/** Controllo IBAN italiano (27 caratteri, modulo 97). */
export function validaIban(iban: string): string | null {
  const v = iban.replace(/\s/g, "").toUpperCase();
  if (!/^IT\d{2}[A-Z]\d{10}[A-Z0-9]{12}$/.test(v)) return "Un IBAN italiano ha 27 caratteri e inizia con IT.";
  const riordinato = v.slice(4) + v.slice(0, 4);
  const numerico = riordinato.replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
  let r = 0;
  for (const ch of numerico) r = (r * 10 + Number(ch)) % 97;
  return r === 1 ? null : "IBAN non valido: i caratteri di controllo non tornano.";
}
