import { after } from "next/server";
import { z } from "zod";
import { SENZA_DATABASE, richiestaRecente, salvaRichiesta, type Richiesta } from "@/lib/db";
import { esc, inviaEmail } from "@/lib/email";
import { ipDi, troppeRichieste } from "@/lib/limiti";
import { consegnaAlCoworking } from "@/lib/consegna";
import { contenuti } from "@/lib/contenuti";
import { ID_FASCE, ID_TIPI, LIMITI, etichettaFascia, etichettaTipo, formattaTelefono, normalizzaTelefono, telefonoValido, type MessaggiModulo } from "@/lib/richiesta";

/**
 * POST /api/richiamami — riceve il modulo "Richiamami".
 * 1. campo esca (i bot lo riempiono, le persone non lo vedono)
 * 2. limite semplice per indirizzo IP
 * 3. controllo dei dati sul server con zod
 * 4. consegna all'app di gestione (POST {SITO_COWORKING_URL}/api/srl?azione=richiesta):
 *    se riesce è il coworking a salvare e a mandare l'email, e qui abbiamo finito
 * Ripiego, se la consegna non è configurata o non riesce:
 * 5. salvataggio su Postgres (tabella `richieste`)
 * 6. email di avviso con Resend
 * Se il database non risponde l'email parte lo stesso, e viceversa: il contatto si
 * perde solo se falliscono tutti e due, e in quel caso la persona lo viene a sapere.
 */

const facoltativo = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => v || null);

/** Gli avvisi sono quelli scelti dalla titolare (sezione "avvisi di errore" del modello) */
const schema = (MESSAGGI: MessaggiModulo) =>
  z.object({
  tipo: z.enum(ID_TIPI, { error: MESSAGGI.tipo }),
  nome: z.string({ error: MESSAGGI.nome }).trim().min(2, MESSAGGI.nome).max(LIMITI.nome, MESSAGGI.nome),
  telefono: z
    .string({ error: MESSAGGI.telefonoVuoto })
    .trim()
    .min(1, MESSAGGI.telefonoVuoto)
    .max(30, MESSAGGI.telefono)
    .refine(telefonoValido, MESSAGGI.telefono)
    .transform(normalizzaTelefono),
  attivita: facoltativo(LIMITI.attivita),
  fascia_oraria: z
    .union([z.enum(ID_FASCE), z.literal("")])
    .optional()
    .transform((v) => v || null),
  messaggio: facoltativo(LIMITI.messaggio),
  privacy: z.literal(true, { error: MESSAGGI.privacy }),
  pagina_origine: facoltativo(200),
  utm_source: facoltativo(120),
  utm_campaign: facoltativo(120),
  modello: facoltativo(LIMITI.modello),
  });

export async function POST(req: Request) {
  const c = await contenuti();
  const MESSAGGI: MessaggiModulo = {
    tipo: c.t("tutte.errori.tipo"),
    nome: c.t("tutte.errori.nome"),
    telefonoVuoto: c.t("tutte.errori.telefono-vuoto"),
    telefono: c.t("tutte.errori.telefono"),
    privacy: c.t("tutte.errori.privacy"),
    generico: c.t("tutte.errori.generico"),
    troppe: c.t("tutte.errori.troppe"),
  };
  let corpo: Record<string, unknown>;
  try {
    corpo = await req.json();
  } catch {
    return Response.json({ ok: false, messaggio: MESSAGGI.generico }, { status: 400 });
  }
  if (typeof corpo !== "object" || corpo === null) return Response.json({ ok: false, messaggio: MESSAGGI.generico }, { status: 400 });

  // 1. Campo esca: rispondiamo "tutto bene" così il bot non insiste, ma non salviamo nulla
  if (typeof corpo.sito_web === "string" && corpo.sito_web.trim() !== "") return Response.json({ ok: true });

  // 2. Limite per IP
  if (troppeRichieste(ipDi(req))) return Response.json({ ok: false, messaggio: MESSAGGI.troppe }, { status: 429 });

  // 3. Controllo dei dati
  const esito = schema(MESSAGGI).safeParse(corpo);
  if (!esito.success) {
    const errori: Record<string, string> = {};
    for (const p of esito.error.issues) {
      const campo = String(p.path[0] ?? "");
      if (campo && !errori[campo]) errori[campo] = p.message;
    }
    return Response.json({ ok: false, errori, messaggio: c.t("tutte.errori.controlla") }, { status: 422 });
  }
  const d = esito.data;
  const richiesta: Richiesta = {
    nome: d.nome,
    attivita: d.attivita,
    telefono: d.telefono,
    tipo: d.tipo,
    fascia_oraria: d.fascia_oraria,
    messaggio: d.messaggio,
    pagina_origine: d.pagina_origine,
    utm_source: d.utm_source,
    utm_campaign: d.utm_campaign,
    modello: d.modello,
  };

  // 4. Consegna all'app di gestione: se riesce, email e salvataggio li fa il coworking
  const consegnata = await consegnaAlCoworking("richiesta", richiesta);
  if (consegnata) return Response.json({ ok: true, id: consegnata.id });

  // 5. Ripiego: salvataggio qui
  let id: number | null = null;
  let salvata = false;
  try {
    // doppio clic o doppio invio: stessa richiesta, niente seconda email
    const doppia = await richiestaRecente(richiesta.telefono);
    if (doppia) return Response.json({ ok: true, id: doppia });
    id = await salvaRichiesta(richiesta);
    salvata = !SENZA_DATABASE;
  } catch (e) {
    console.error("Salvataggio richiesta:", e);
  }

  // 6. Ripiego: email di avviso da qui
  const { oggetto, html, testo } = componiEmail(richiesta, id, salvata);
  if (id !== null) {
    // la persona non aspetta l'email: parte dopo la risposta
    after(() => inviaEmail(oggetto, html, testo));
    return Response.json({ ok: true, id });
  }
  // il database non ha risposto: l'email è l'unica copia, quindi aspettiamo l'esito
  const inviata = await inviaEmail(oggetto, html, testo);
  if (inviata) return Response.json({ ok: true });
  return Response.json({ ok: false, messaggio: MESSAGGI.generico }, { status: 500 });
}

function componiEmail(r: Richiesta, id: number | null, salvata: boolean) {
  const numero = formattaTelefono(r.telefono);
  const tel = r.telefono.startsWith("0") || r.telefono.startsWith("3") ? `+39${r.telefono}` : r.telefono;
  const righe: [string, string][] = [
    ["Per", etichettaTipo(r.tipo)],
    ...(r.modello ? ([["Modello", r.modello]] as [string, string][]) : []),
    ["Nome", r.nome],
    ["Telefono", numero],
    ["Attività", r.attivita ?? "non indicata"],
    ["Quando richiamare", etichettaFascia(r.fascia_oraria) ?? "non indicato"],
    ["Il problema", r.messaggio ?? "non descritto"],
    ["Pagina", r.pagina_origine ?? "-"],
    ["Campagna", [r.utm_source, r.utm_campaign].filter(Boolean).join(" / ") || "-"],
  ];
  // "Da richiamare · Bar Centrale, registratore di cassa" oppure "Informazioni su d-Color MF3000 · Studio Bianchi"
  const chi = r.attivita ?? r.nome;
  const oggetto = r.modello ? `Informazioni su ${r.modello} · ${chi}` : `Da richiamare · ${chi}, ${etichettaTipo(r.tipo).toLowerCase()}`;
  const html = `<!doctype html><html lang="it"><body style="margin:0;background:#F1EBE0;font-family:Arial,Helvetica,sans-serif;color:#1B2A3A">
<div style="max-width:560px;margin:0 auto;padding:32px 24px">
<p style="font-size:13px;letter-spacing:2px;text-transform:uppercase;margin:0 0 20px;color:#5C6068">Bagnarino s.r.l. · richiesta dal sito${id ? ` n. ${id}` : ""}</p>
<h1 style="font-size:26px;line-height:1.15;margin:0 0 6px">${esc(r.nome)} chiede di essere richiamato</h1>
<p style="font-size:30px;font-weight:700;margin:14px 0 22px"><a href="tel:${esc(tel)}" style="color:#1B2A3A;text-decoration:none">${esc(numero)}</a></p>
<table style="width:100%;border-collapse:collapse;font-size:16px;border-top:1px solid #cfc6b6">${righe
    .map(
      ([k, v]) =>
        `<tr><td style="padding:10px 12px 10px 0;color:#5C6068;width:150px;vertical-align:top;border-bottom:1px solid #cfc6b6">${esc(k)}</td><td style="padding:10px 0;border-bottom:1px solid #cfc6b6">${esc(v).replace(/\n/g, "<br>")}</td></tr>`,
    )
    .join("")}</table>
<p style="margin:28px 0 0"><a href="tel:${esc(tel)}" style="display:inline-block;background:#1B2A3A;color:#F1EBE0;font-weight:700;text-decoration:none;padding:14px 24px;border-radius:5px">Chiama ${esc(r.nome)}</a></p>
${salvata ? "" : '<p style="color:#A3271E;font-size:14px;margin:24px 0 0"><strong>Attenzione:</strong> il database non è collegato o non ha risposto. Questa email è l’unica copia della richiesta.</p>'}
</div></body></html>`;
  const testo = [`${r.nome} chiede di essere richiamato: ${numero}`, "", ...righe.map(([k, v]) => `${k}: ${v}`), salvata ? "" : "\nATTENZIONE: richiesta non salvata nel database."].join("\n");
  return { oggetto, html, testo };
}
