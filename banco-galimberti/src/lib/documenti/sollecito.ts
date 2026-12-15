// Sollecito cortese e preciso: numero, data, importo, scadenza e come pagare.

import { cifre } from "@/lib/fiscal/importi";
import { dataBreve, giorniTra, oggi } from "@/lib/date";
import { contoFattura, numeroLeggibile } from "./fattura";
import type { Cliente, Fattura, Negozio } from "@/lib/tipi";

export function testoSollecito(f: Fattura, c: Cliente, n: Negozio): { oggetto: string; testo: string } {
  const giorni = giorniTra(f.scadenza, oggi());
  const importo = cifre(contoFattura(f).totale);
  const saluto = c.referente && !/ufficio|amministrazione|segreteria|reception|hr|presidenza/i.test(c.referente) ? `Gentile ${c.referente}` : "Buongiorno";
  const quando = giorni > 0 ? `è scaduta il ${dataBreve(f.scadenza)} (${giorni} ${giorni === 1 ? "giorno" : "giorni"} fa)` : giorni === 0 ? `scade oggi, ${dataBreve(f.scadenza)}` : `scade il ${dataBreve(f.scadenza)}`;
  const testo = [
    `${saluto},`,
    `vi scriviamo dalla ${n.insegna} per la fattura n. ${numeroLeggibile(f)} del ${dataBreve(f.data)}, di ${importo} €, che ${quando} e a noi non risulta ancora saldata.`,
    f.modalita === "MP05" ? `Potete pagare con bonifico sull'IBAN ${n.iban}, indicando il numero della fattura nella causale.` : `Il pagamento era previsto con ${f.modalita === "MP12" ? "RiBa" : "il metodo concordato"}.`,
    "Se avete già pagato, ignorate pure questo messaggio e scusateci per il disturbo.",
    `Grazie e buona giornata,\n${n.insegna} – ${n.telefono}`,
    "",
    "(Messaggio generato dalla demo Banco: dati inventati.)",
  ].join("\n\n");
  return { oggetto: `Fattura ${numeroLeggibile(f)} di ${importo} € – promemoria di pagamento`, testo };
}

export function linkSollecitoWhatsApp(t: string, telefono?: string) {
  // I clienti della demo sono inventati: niente numero, WhatsApp chiede a chi mandarlo.
  void telefono;
  return `https://wa.me/?text=${encodeURIComponent(t)}`;
}

export function linkSollecitoEmail(email: string | undefined, oggetto: string, testo: string) {
  return `mailto:${email ?? ""}?subject=${encodeURIComponent(oggetto)}&body=${encodeURIComponent(testo)}`;
}
