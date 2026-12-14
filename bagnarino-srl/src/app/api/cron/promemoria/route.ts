import { GIORNI_PREAVVISO, SITO } from "@/config/site";
import { CONSEGNA_CONFIGURATA } from "@/lib/consegna";
import { contenuti } from "@/lib/contenuti";
import { esc, inviaEmail } from "@/lib/email";
import { formattaTelefono } from "@/lib/richiesta";
import { promemoriaInScadenza, segnaAvvisati } from "@/features/promemoria/db";
import { dataInChiaro, oggi } from "@/features/promemoria/regole";

/**
 * GET /api/cron/promemoria — lo chiama Vercel Cron una volta al giorno (vercel.json).
 * Trova le verifiche che scadono entro GIORNI_PREAVVISO giorni e non ancora segnalate,
 * manda UNA email riepilogativa al negozio e segna `avvisato_il`.
 * Protetto da CRON_SECRET: Vercel lo manda da solo nell'intestazione Authorization.
 * Se l'email non parte le righe non vengono segnate: ci riprova il giorno dopo.
 */
export const dynamic = "force-dynamic";

/** "20 gennaio" da "2027-01-20" */
const giornoMese = (data: string) => dataInChiaro(data).replace(/\s+\d{4}$/, "");

export async function GET(req: Request) {
  const segreto = process.env.CRON_SECRET;
  if (!segreto || req.headers.get("authorization") !== `Bearer ${segreto}`) {
    return Response.json({ ok: false, messaggio: "Non autorizzato" }, { status: 401 });
  }
  // Piano Base: il cron resta configurato ma non fa nulla
  // I promemoria consegnati all'app di gestione li segue il coworking: qui non c'è niente da fare
  if (CONSEGNA_CONFIGURATA) return Response.json({ ok: true, inviati: 0, nota: "promemoria gestiti dal coworking" });
  if (!(await contenuti()).isPlus) return Response.json({ ok: true, inviati: 0, nota: "piano base: promemoria spenti" });

  let righe;
  try {
    righe = await promemoriaInScadenza(GIORNI_PREAVVISO);
  } catch (e) {
    console.error("Cron promemoria, lettura:", e);
    return Response.json({ ok: false, messaggio: "Database non raggiungibile" }, { status: 500 });
  }
  if (!righe.length) return Response.json({ ok: true, inviati: 0 });

  const adesso = oggi();
  const voci = righe.map((r) => {
    // chi lascia una data vecchia può avere la verifica già scaduta: va detto chiaro
    const stato = r.prossima_scadenza < adesso ? "verifica scaduta il" : "verifica in scadenza il";
    return {
      ...r,
      numero: formattaTelefono(r.telefono),
      tel: `+39${r.telefono}`,
      stato,
      testo: `Da richiamare: ${r.nome}, ${r.attivita}, ${formattaTelefono(r.telefono)} — ${stato} ${dataInChiaro(r.prossima_scadenza)}`,
    };
  });
  // "Verifica in scadenza il 20 gennaio · Tabacchi Rossi"
  const oggetto = voci.length === 1 ? `Verifica in scadenza il ${giornoMese(voci[0].prossima_scadenza)} · ${voci[0].attivita}` : `Verifiche in scadenza · ${voci.length} da richiamare`;
  const html = `<!doctype html><html lang="it"><body style="margin:0;background:#F1EBE0;font-family:Arial,Helvetica,sans-serif;color:#1B2A3A"><div style="max-width:600px;margin:0 auto;padding:32px 24px">
<p style="font-size:13px;letter-spacing:2px;text-transform:uppercase;margin:0 0 20px;color:#5C6068">${esc(SITO.nome)} · promemoria verifiche</p>
<h1 style="font-size:24px;line-height:1.2;margin:0 0 18px">${voci.length === 1 ? "Una verifica in scadenza" : `${voci.length} verifiche in scadenza`}</h1>
<table style="width:100%;border-collapse:collapse;font-size:16px;border-top:1px solid #cfc6b6">${voci
    .map(
      (v) =>
        `<tr><td style="padding:14px 0;border-bottom:1px solid #cfc6b6;line-height:1.5"><strong>${esc(v.attivita)}</strong> · ${esc(v.nome)}<br>${v.stato.charAt(0).toUpperCase() + v.stato.slice(1)} <strong>${esc(dataInChiaro(v.prossima_scadenza))}</strong><br><a href="tel:${esc(v.tel)}" style="color:#1B2A3A;font-weight:700">${esc(v.numero)}</a></td></tr>`,
    )
    .join("")}</table>
<p style="font-size:14px;color:#5C6068;margin:22px 0 0">Queste persone hanno lasciato il numero sul sito per essere avvisate prima della scadenza. Non riceverai un secondo avviso per le stesse.</p>
</div></body></html>`;

  const inviata = await inviaEmail(oggetto, html, voci.map((v) => v.testo).join("\n"));
  if (!inviata) return Response.json({ ok: false, trovati: voci.length, messaggio: "Email non inviata: riprovo al prossimo giro" }, { status: 502 });

  await segnaAvvisati(voci.map((v) => v.id));
  return Response.json({ ok: true, inviati: voci.length });
}
