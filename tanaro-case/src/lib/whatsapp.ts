import { euro, mq } from "./formato";
import { giornoLungo, ora } from "./date";
import type { Agente, Contatto, Immobile, Visita } from "./tipi";

// I contatti della demo sono inventati: i link aprono WhatsApp col testo pronto ma SENZA numero
// (wa.me/?text=), così nessun messaggio arriva a persone reali. Con un cliente vero si passa
// il numero normalizzato: wa.me/39XXXXXXXXXX?text=...
export const DEMO_SENZA_NUMERO = true;

export function numeroWa(telefono: string) {
  const cifre = telefono.replace(/\D/g, "");
  return cifre.startsWith("39") ? cifre : `39${cifre}`;
}

export function linkWa(telefono: string, testo: string) {
  const base = DEMO_SENZA_NUMERO ? "https://wa.me/" : `https://wa.me/${numeroWa(telefono)}`;
  return `${base}?text=${encodeURIComponent(testo)}`;
}

/** Link finto alla scheda pubblica dell'immobile. */
export const linkScheda = (i: Immobile) => `https://immobiliarebellingeri.example/i/${i.rif.toLowerCase()}`;

export function testoProposta(c: Contatto, i: Immobile, a: Agente) {
  const prezzo = i.contratto === "affitto" ? `${euro(i.prezzo)} al mese` : euro(i.prezzo);
  // Il "perché" cambia per ogni cliente: budget e richieste che questa casa soddisfa davvero.
  const k = c.criteri;
  const extra = k ? [k.box && i.box && "c'è il box", k.ascensore && i.ascensore && "ha l'ascensore", k.giardino && i.giardino && "ha il giardino"].filter(Boolean) : [];
  const budget = k && k.budgetMax >= i.prezzo
    ? (k.budgetMax - i.prezzo >= (i.contratto === "affitto" ? 30 : 5000) ? `sotto il suo budget di ${euro(k.budgetMax)}` : "dentro il suo budget")
    : k ? `poco sopra il budget di ${euro(k.budgetMax)}, ma c'è margine per trattare` : "";
  const perche = [budget, ...extra].filter(Boolean).join(", ");
  return `Buongiorno ${c.nome}, sono ${a.nome} di Immobiliare Bellingeri. È appena entrato un ${i.tipologia.toLowerCase()} in zona ${i.zona} (${i.indirizzo.replace(/\s\d+$/, "")}): ${i.locali} locali, ${mq(i.mq)}, ${prezzo}${perche ? `, ${perche}` : ""}. Qui la scheda con le foto: ${linkScheda(i)}\nLe va di vederlo questa settimana?`;
}

export function testoPromemoria(c: Contatto, i: Immobile, v: Visita, a: Agente) {
  return `Buongiorno ${c.nome}, le ricordo la visita di ${giornoLungo(v.inizio.slice(0, 10))} alle ${ora(v.inizio)} in ${i.indirizzo}, Alessandria. Ci vediamo davanti al portone. Per qualsiasi cosa mi scriva qui. ${a.nome}, Immobiliare Bellingeri`;
}
