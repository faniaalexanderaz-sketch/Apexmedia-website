import { corpo, rotta } from "@/lib/rotta";
import { azzeraLimite, Errore, limite, localeVista, ruoloDelCodice, scriviSessione } from "@/lib/sessione";

export const POST = rotta(async (req) => {
  await limite("entra", 8, 15 * 60);
  await limite("entra-tutti", 120, 3600, false);
  const { codice } = await corpo<{ codice?: string }>(req);
  const r = ruoloDelCodice(String(codice ?? "").slice(0, 80));
  if (!r) throw new Errore(401, "Codice non riconosciuto. Controlla di averlo scritto per intero.");
  await azzeraLimite("entra");
  await scriviSessione({ massimo: r, ruolo: r, locale: localeVista });
  return { ok: true };
});
