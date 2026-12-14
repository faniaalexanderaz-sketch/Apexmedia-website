import { notFound } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { SITO } from "@/config/site";
import { consegnaAlCoworking } from "@/lib/consegna";
import { contenuti } from "@/lib/contenuti";
import { SENZA_DATABASE } from "@/lib/db";
import { esc, inviaEmail } from "@/lib/email";
import { ipDi, troppeRichieste } from "@/lib/limiti";
import { formattaTelefono, normalizzaTelefono, telefonoValido } from "@/lib/richiesta";
import { salvaPromemoria } from "@/features/promemoria/db";
import { LIMITI_PROMEMORIA, dataInChiaro, erroreData, prossimaScadenza, type MessaggiPromemoria } from "@/features/promemoria/regole";
import { messaggiPromemoria } from "@/features/promemoria/testi";

/**
 * POST /api/promemoria — "Avvisami prima della scadenza" (piano Plus).
 * Stesse difese del modulo Richiamami: campo esca, limite per IP, controllo con zod.
 * Consegna il promemoria all'app di gestione (POST {SITO_COWORKING_URL}/api/srl?azione=promemoria),
 * che lo salva e avvisa il negozio. Ripiego, se la consegna non è configurata o non riesce:
 * tabella `promemoria` qui, e all'avviso pensa il cron giornaliero.
 */
const schema = (M: MessaggiPromemoria) =>
  z.object({
  nome: z.string({ error: M.nome }).trim().min(2, M.nome).max(LIMITI_PROMEMORIA.nome, M.nome),
  telefono: z.string({ error: M.telefonoVuoto }).trim().min(1, M.telefonoVuoto).max(30, M.telefono).refine(telefonoValido, M.telefono).transform(normalizzaTelefono),
  attivita: z.string({ error: M.attivita }).trim().min(2, M.attivita).max(LIMITI_PROMEMORIA.attivita, M.attivita),
  ultima_verifica: z.string({ error: M.dataVuota }).superRefine((v, ctx) => {
    const e = erroreData(v, M);
    if (e) ctx.addIssue({ code: "custom", message: e });
  }),
  // facoltativa: oggi il modulo non la chiede, ma se arriva la passiamo (e diventa il "Rispondi a")
  email: z
    .union([z.email().max(200), z.literal("")])
    .optional()
    .transform((v) => v || null),
  modello: z
    .string()
    .trim()
    .max(120)
    .optional()
    .transform((v) => v || null),
  privacy: z.literal(true, { error: M.privacy }),
  });

export async function POST(req: Request) {
  const c = await contenuti();
  if (!c.isPlus) notFound();
  const M = messaggiPromemoria(c);

  let corpo: Record<string, unknown>;
  try {
    corpo = await req.json();
  } catch {
    return Response.json({ ok: false, messaggio: M.generico }, { status: 400 });
  }
  if (typeof corpo !== "object" || corpo === null) return Response.json({ ok: false, messaggio: M.generico }, { status: 400 });

  if (typeof corpo.sito_web === "string" && corpo.sito_web.trim() !== "") return Response.json({ ok: true });
  if (troppeRichieste(ipDi(req), "promemoria")) return Response.json({ ok: false, messaggio: M.troppe }, { status: 429 });

  const esito = schema(M).safeParse(corpo);
  if (!esito.success) {
    const errori: Record<string, string> = {};
    for (const p of esito.error.issues) {
      const campo = String(p.path[0] ?? "");
      if (campo && !errori[campo]) errori[campo] = p.message;
    }
    return Response.json({ ok: false, errori, messaggio: c.t("tutte.errori.controlla") }, { status: 422 });
  }
  const d = esito.data;
  const scadenza = prossimaScadenza(d.ultima_verifica)!;

  // Consegna all'app di gestione: se riesce, salvataggio, email e avvisi li fa il coworking
  const consegnato = await consegnaAlCoworking("promemoria", {
    nome: d.nome,
    attivita: d.attivita,
    telefono: d.telefono,
    email: d.email,
    ultima_verifica: d.ultima_verifica,
    scadenza,
    modello: d.modello,
  });
  if (consegnato) return Response.json({ ok: true, prossima_scadenza: scadenza });

  // Ripiego: database ed email di qui
  try {
    await salvaPromemoria({ nome: d.nome, telefono: d.telefono, attivita: d.attivita, ultima_verifica: d.ultima_verifica, prossima_scadenza: scadenza });
  } catch (e) {
    // Senza database un promemoria non ha senso: meglio dirlo che far finta di niente
    console.error("Salvataggio promemoria:", e);
    return Response.json({ ok: false, messaggio: M.generico }, { status: 500 });
  }

  // Un promemoria nuovo è anche un contatto: il negozio lo sa subito
  const numero = formattaTelefono(d.telefono);
  const riga = `${d.nome}, ${d.attivita}, ${numero} — ultima verifica il ${dataInChiaro(d.ultima_verifica)}, prossima entro il ${dataInChiaro(scadenza)}`;
  after(() =>
    inviaEmail(
      `Verifica in scadenza il ${dataInChiaro(scadenza)} · ${d.attivita}`,
      `<!doctype html><html lang="it"><body style="margin:0;background:#F1EBE0;font-family:Arial,Helvetica,sans-serif;color:#1B2A3A"><div style="max-width:560px;margin:0 auto;padding:32px 24px">
<p style="font-size:13px;letter-spacing:2px;text-transform:uppercase;margin:0 0 20px;color:#5C6068">${esc(SITO.nome)} · promemoria verifica</p>
<h1 style="font-size:24px;line-height:1.2;margin:0 0 14px">${esc(d.attivita)} ha chiesto il promemoria</h1>
<p style="font-size:16px;line-height:1.5;margin:0">${esc(riga)}</p>
<p style="font-size:14px;color:#5C6068;margin:22px 0 0">Riceverai un’altra email quando la scadenza si avvicina.${SENZA_DATABASE ? " <strong style=\"color:#A3271E\">Attenzione: il database non è collegato, il promemoria non resta salvato.</strong>" : ""}</p>
</div></body></html>`,
      `Nuovo promemoria verifica\n${riga}`,
      d.email,
    ),
  );

  return Response.json({ ok: true, prossima_scadenza: scadenza });
}
