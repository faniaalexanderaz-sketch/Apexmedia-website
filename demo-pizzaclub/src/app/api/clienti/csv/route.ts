import { eGruppo } from "@/lib/gruppi";
import { perCsv } from "@/lib/repo/clienti";
import { rotta } from "@/lib/rotta";
import { ambito } from "@/lib/sessione";
import { giornoDi, oggi } from "@/lib/tempo";

const cella = (v: unknown) => {
  let s = v === null || v === undefined ? "" : String(v);
  if (/^[=+\-@\t]/.test(s)) s = "'" + s; // un foglio di calcolo non deve leggerla come formula
  return `"${s.replaceAll('"', '""')}"`;
};
/** Solo clienti che hanno dato il consenso al marketing. */
export const GET = rotta(async (req) => {
  const u = new URL(req.url).searchParams;
  const g = u.get("gruppo");
  const r = await perCsv(await ambito(u.get("locale")), eGruppo(g) ? g : "tutti");
  const righe = [["Nome", "Cognome", "Telefono", "Compleanno", "Locale abituale", "Visite", "Ultima visita", "Petali", "Provenienza", "Consenso dal"]
    .map(cella).join(";")];
  for (const c of r)
    righe.push([c.nome, c.cognome, c.telefono, c.nato_giorno ? `${String(c.nato_giorno).padStart(2, "0")}/${String(c.nato_mese).padStart(2, "0")}` : "", c.abituale, c.visite, c.ultima ?? "", c.petali, c.provenienza, c.consenso_il ? giornoDi(new Date(c.consenso_il)) : ""].map(cella).join(";"));
  return new Response("\uFEFF" + righe.join("\r\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="demo-clienti-con-consenso-${oggi()}.csv"`, "Cache-Control": "no-store" },
  });
});
