import "server-only";
import { uno, type Cliente } from "./db";
import { TUTTI_I_PIANI as PIANI } from "./offerta";
export { FORMATI, OBIETTIVI } from "./moduli";

export type Esito = { errore?: string; campi?: Record<string, string>; ok?: string } | null;

/** Quante richieste può ancora mandare questo mese. */
export async function disponibili(c: Cliente): Promise<{ puo: boolean; motivo?: string; restano?: number | "illimitati" }> {
  if (c.stato === "prova") {
    return c.prova_usata ? { puo: false, motivo: "Hai già usato la Prova. Abbonati per continuare." } : { puo: true, restano: 1 };
  }
  if (c.stato === "pausa") return { puo: false, motivo: "L'abbonamento è in pausa. Riprendilo per mandare richieste." };
  if (c.stato === "insoluto") return { puo: false, motivo: "L'ultimo pagamento non è andato a buon fine. Aggiorna la carta." };
  if (c.stato !== "attivo") return { puo: false, motivo: "Serve un abbonamento attivo o la Prova." };
  const piano = PIANI.find((x) => x.id === c.piano);
  if (!piano || piano.videoMese === "illimitati") return { puo: true, restano: "illimitati" };
  const r = await uno<{ n: number }>(
    "select coalesce(sum(case when durata = 60 then 2 else 1 end), 0)::int as n from ybd_richieste where cliente_id = $1 and da_prova = false and creato_il >= date_trunc('month', now())",
    [c.id],
  );
  const restano = piano.videoMese - (r?.n ?? 0);
  return restano > 0 ? { puo: true, restano } : { puo: false, motivo: `Hai usato i ${piano.videoMese} video di questo mese. Passa a un piano più grande o aspetta il mese prossimo.`, restano: 0 };
}

