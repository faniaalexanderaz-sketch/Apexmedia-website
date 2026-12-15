import { partenza, risultato, type Tecnica, type Famiglia } from "@data/colori";
import { LUNGHEZZE, servizio, type Lunghezza } from "@data/servizi";
import { componi } from "./agenda";

// La scheda sotto la silhouette: quanto è difficile il passaggio, quante sedute,
// quanto tempo, quanto costa per lunghezza e come mantenerlo.

export type Scheda = {
  titolo: string;
  sedute: number;
  difficolta: "Semplice" | "Media" | "Impegnativa" | "Da costruire";
  frase: string;
  avviso?: string;
  servizi: string[];
  /** minuti della prima seduta per la lunghezza scelta */
  durata: number;
  prezzi: { lunghezza: Lunghezza; nome: string; da: number; a: number }[];
  mantenimento: string[];
};

const minuscolo = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

export function scheda(daId: string, aId: string, tecnica: Tecnica, l: Lunghezza): Scheda {
  const da = partenza(daId);
  const a = risultato(aId);
  const salto = a.livello - da.livello;
  const parziale = tecnica !== "pieno";
  let avviso: string | undefined;

  // Quanto bisogna schiarire decide le sedute; le tecniche parziali lavorano su meno capelli.
  let sedute = 1;
  if (salto >= 7) sedute = parziale ? 2 : 3;
  else if (salto >= 5) sedute = parziale ? 1 : 2;
  else if (salto >= 4 && !parziale) sedute = 2;
  if (a.fashion && tecnica === "pieno" && da.livello < 9) sedute = Math.max(sedute, 2);

  if (salto <= 0 && parziale) {
    avviso = `${tecnica === "balayage" ? "Il balayage" : "Le babylights"} servono a schiarire: per andare verso un tono più scuro del tuo ti consigliamo il colore pieno.`;
  }

  // Servizio del listino che corrisponde.
  let principale = tecnica === "pieno" ? "colore" : tecnica;
  if (tecnica === "pieno" && (salto >= 3 || a.livello >= 9)) principale = "schiaritura";
  const servizi = [principale, "piega"];
  if (salto >= 4) servizi.splice(1, 0, "ricostruzione");

  const prezzi = LUNGHEZZE.map((x) => {
    const base = componi(servizi, x.id).prezzo;
    // le sedute successive costano come un ritocco del servizio principale
    const extra = (sedute - 1) * Math.round(servizio(principale).prezzo[x.id] * 0.6);
    return { lunghezza: x.id, nome: x.nome, da: base, a: base + extra };
  });

  const difficolta: Scheda["difficolta"] = sedute >= 3 ? "Da costruire" : sedute === 2 ? "Impegnativa" : salto >= 3 ? "Media" : "Semplice";
  const titolo = `Da ${minuscolo(da.nome)} a ${minuscolo(a.nome)}`;
  const frase =
    salto <= 0
      ? `${titolo}: si scurisce o si tonalizza, una seduta.`
      : `${titolo}: ${sedute === 1 ? "una seduta" : `${sedute} sedute consigliate, a 3–4 settimane l'una dall'altra`}.`;

  return {
    titolo,
    sedute,
    difficolta,
    frase,
    avviso,
    servizi,
    durata: componi(servizi, l).totale,
    prezzi,
    mantenimento: consigli(a.famiglia, tecnica, salto),
  };
}

function consigli(f: Famiglia, t: Tecnica, salto: number): string[] {
  const c: string[] = [];
  if (t === "pieno") c.push("Ritocco della ricrescita ogni 4–6 settimane.");
  if (t === "balayage") c.push("Ritocco ogni 3–4 mesi: la ricrescita si confonde con la sfumatura.");
  if (t === "babylights") c.push("Ritocco ogni 8–10 settimane per tenere la luce vicino alla radice.");
  if (f === "Freddi") c.push("Shampoo antigiallo una volta a settimana, non di più.");
  if (f === "Caldi") c.push("Il rosso scarica per primo: tonalizzante ogni 5–6 settimane, acqua tiepida.");
  if (f === "Fashion") c.push("Il pastello dura 6–10 lavaggi: shampoo senza solfati e acqua fredda.");
  if (f === "Naturali") c.push("Maschera nutriente una volta a settimana, termoprotettore prima di piastra e phon.");
  if (salto >= 4) c.push("Trattamento al plex a casa ogni due settimane: la fibra schiarita ne ha bisogno.");
  return c;
}
