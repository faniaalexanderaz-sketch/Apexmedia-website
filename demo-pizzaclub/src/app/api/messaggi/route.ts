import { IDS_APERTI, IN_APERTURA } from "@/data/locali";
import { eGruppo } from "@/lib/gruppi";
import { destinatari } from "@/lib/repo/clienti";
import { corpo, rotta } from "@/lib/rotta";
import { ambito, Errore, type Ambito } from "@/lib/sessione";
import { STOP } from "@/lib/testi";

async function chi(b: Record<string, unknown>) {
  const a = await ambito();
  if (b.gruppo === "attesa") {
    if (a.ruolo !== "sede") throw new Errore(403, "La lista d'attesa la gestisce la sede.");
    return destinatari({ ruolo: "sede", locali: IN_APERTURA.map((l) => l.id), unico: IN_APERTURA[0]?.id ?? null }, "tutti");
  }
  if (!eGruppo(b.gruppo)) throw new Errore(400, "Scegli un gruppo di clienti.");
  const scelti = Array.isArray(b.locali) ? b.locali.map(String) : [];
  if (a.ruolo === "locale") {
    if (scelti.some((l) => l !== a.unico)) throw new Errore(403, "Puoi scrivere solo ai clienti del tuo locale.");
    return destinatari(a, b.gruppo);
  }
  if (scelti.some((l) => !IDS_APERTI.includes(l))) throw new Errore(400, "Locale non trovato.");
  const v: Ambito = scelti.length ? { ruolo: "sede", locali: scelti, unico: scelti.length === 1 ? scelti[0] : null } : a;
  return destinatari(v, b.gruppo);
}
/** Conta i destinatari. Con `prova` simula l'invio: qui non esiste nessun collegamento a WhatsApp, non può partire niente. */
export const POST = rotta(async (req) => {
  const b = await corpo(req);
  const d = await chi(b);
  if (b.prova !== true) return d;
  const testo = String(b.testo ?? "").trim();
  if (testo.length < 10 || testo.length > 900) throw new Errore(422, "Scrivi un messaggio tra 10 e 900 caratteri.");
  if (!testo.includes(STOP)) throw new Errore(422, "Manca la frase per non ricevere altri messaggi.");
  if (!d.conConsenso) throw new Errore(422, "In questo gruppo nessuno ha dato il consenso.");
  return { ...d, simulato: true };
});
