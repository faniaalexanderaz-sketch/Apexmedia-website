import { after } from "next/server";
import { randomBytes } from "node:crypto";
import { salvaRichiesta, salvaParziale, completaRichiesta, MODALITA_DEMO } from "@/lib/db";
import { inviaEmail, esc } from "@/lib/email";
import { leadMeta } from "@/lib/meta";
import { MODULO, pacchetto, euro, ANTICIPO } from "@/lib/offerta";

const testo = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export async function POST(req: Request) {
  let d: Record<string, unknown>;
  try {
    d = await req.json();
  } catch {
    return Response.json({ errore: "Richiesta non valida" }, { status: 400 });
  }
  // Campo esca per i bot: le persone non lo vedono
  if (testo(d.sito, 100)) return Response.json({ ok: true, id: 0 });

  if (d.fase === "parziale") return parziale(d);

  const tipo = testo(d.tipo, 30);
  const pac = testo(d.pacchetto, 30);
  const nome = testo(d.nome, 80);
  const whatsapp = testo(d.whatsapp, 30);
  const email = testo(d.email, 120).toLowerCase() || null;
  const attivita = testo(d.attivita, 200);

  if (!MODULO.tipi.some((t) => t.id === tipo)) return Response.json({ errore: "Scegli cosa ti serve" }, { status: 400 });
  if (!MODULO.pacchetti.some((p) => p.id === pac)) return Response.json({ errore: "Scegli un pacchetto" }, { status: 400 });
  if (nome.length < 2) return Response.json({ errore: "Scrivi il tuo nome" }, { status: 400 });
  if (whatsapp.replace(/\D/g, "").length < 8) return Response.json({ errore: "Controlla il numero WhatsApp" }, { status: 400 });
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return Response.json({ errore: "Controlla l'email" }, { status: 400 });
  if (attivita.length < 2) return Response.json({ errore: "Dimmi che attività hai" }, { status: 400 });

  const modo = testo(d.modo, 10) || null;
  const origine = testo(d.origine, 40) || null;
  const pagina = testo(d.pagina, 200) || null;

  const scelte = testo(d.scelte, 300) || null;
  const dati = { tipo, attivita, pacchetto: pac, modo, nome, whatsapp, email, origine, pagina, scelte };
  let id: number;
  try {
    const idParziale = Number(d.id);
    const chiave = testo(d.chiave, 64);
    const completato = Number.isInteger(idParziale) && idParziale > 0 && chiave ? await completaRichiesta(idParziale, chiave, dati) : null;
    id = completato ?? (await salvaRichiesta(dati));
  } catch (e) {
    console.error("Salvataggio richiesta:", e);
    return Response.json({ errore: "Non sono riuscito a salvare. Riprova o scrivimi su WhatsApp." }, { status: 500 });
  }

  const p = pacchetto(pac);
  const tipoTxt = MODULO.tipi.find((t) => t.id === tipo)!.t;
  const numero = whatsapp.replace(/[^\d+]/g, "");
  const waNumero = numero.replace(/\D/g, "").replace(/^(?!39)(3\d{8,9})$/, "39$1");
  const idEvento = String(d.idEvento || `lead-${id}`).slice(0, 60);
  const cookie = req.headers.get("cookie") || "";
  const leggi = (k: string) => cookie.match(new RegExp(`(?:^|; )${k}=([^;]*)`))?.[1];

  // Email e Meta dopo la risposta: il cliente non aspetta
  after(async () => {
    const righe: [string, string][] = [
      ["Cosa serve", tipoTxt],
      ["Attività", attivita],
      ["Pacchetto", p ? `${p.nome} (${euro(ANTICIPO)} + ${euro(p.rata)}/mese, oppure ${euro(p.subito)} subito)` : "Da consigliare"],
      ["Pagamento visto", modo === "subito" ? "Pago subito" : "A rate"],
      ["Scelte del calcolatore", scelte || "-"],
      ["Nome", nome],
      ["WhatsApp", numero],
      ["Email", email || "non lasciata"],
      ["Da dove", origine || "-"],
    ];
    const html = `<!doctype html><html lang="it"><body style="margin:0;background:#060405;font-family:Arial,Helvetica,sans-serif;color:#fff">
<div style="max-width:560px;margin:0 auto;padding:32px 24px">
<p style="font-size:24px;font-weight:900;letter-spacing:-0.5px;margin:0 0 24px">NOLO <span style="color:#E23B33">Studio</span></p>
<h1 style="font-size:26px;line-height:1.15;margin:0 0 18px">Nuova prenotazione #${id}</h1>
<table style="width:100%;border-collapse:collapse;font-size:16px">${righe
      .map(([k, v]) => `<tr><td style="padding:8px 0;color:#A9A3A3;width:150px;vertical-align:top">${esc(k)}</td><td style="padding:8px 0">${esc(v)}</td></tr>`)
      .join("")}</table>
<p style="margin:28px 0"><a href="https://wa.me/${waNumero}?text=${encodeURIComponent(`Ciao ${nome}, sono Alex di Nolo Studio. Ho visto la tua prenotazione: quando ti va bene la chiamata di 15 minuti?`)}" style="display:inline-block;background:#E23B33;color:#fff;font-weight:700;text-decoration:none;padding:14px 26px;border-radius:999px">Scrivi a ${esc(nome)} su WhatsApp</a></p>
${MODALITA_DEMO ? '<p style="color:#A9A3A3;font-size:13px">Attenzione: database non collegato, la richiesta non è salvata.</p>' : ""}
</div></body></html>`;
    await inviaEmail(process.env.EMAIL_TITOLARE || "", `Nuova prenotazione: ${nome} · ${p?.nome ?? "da consigliare"}`, html, email);
    if (leggi("nolo-mkt") === "1") {
      await leadMeta({
        idEvento,
        email,
        telefono: waNumero,
        fbp: leggi("_fbp"),
        fbc: leggi("_fbc"),
        ip: req.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
        ua: req.headers.get("user-agent") || undefined,
      });
    }
  });

  return Response.json({ ok: true, id });
}

/** Passo 1: salva nome e WhatsApp subito (stato "parziale") e avvisa Alex. Restituisce id e chiave per completarla. */
async function parziale(d: Record<string, unknown>) {
  const nome = testo(d.nome, 80);
  const whatsapp = testo(d.whatsapp, 30);
  if (nome.length < 2) return Response.json({ errore: "Scrivi il tuo nome" }, { status: 400 });
  if (whatsapp.replace(/\D/g, "").length < 8) return Response.json({ errore: "Controlla il numero WhatsApp" }, { status: 400 });
  const tipo = MODULO.tipi.some((t) => t.id === d.tipo) ? String(d.tipo) : "";
  const pac = MODULO.pacchetti.some((p) => p.id === d.pacchetto) ? String(d.pacchetto) : "consiglio";
  const chiave = randomBytes(16).toString("hex");
  const scelte = testo(d.scelte, 300) || null;
  let id: number;
  try {
    id = await salvaParziale({
      nome,
      whatsapp,
      tipo,
      pacchetto: pac,
      modo: testo(d.modo, 10) || null,
      origine: testo(d.origine, 40) || null,
      pagina: testo(d.pagina, 200) || null,
      scelte,
      chiave,
    });
  } catch (e) {
    console.error("Salvataggio parziale:", e);
    return Response.json({ errore: "Non salvato" }, { status: 500 });
  }
  const numero = whatsapp.replace(/[^\d+]/g, "");
  const waNumero = numero.replace(/\D/g, "").replace(/^(?!39)(3\d{8,9})$/, "39$1");
  const p = pacchetto(pac);
  after(async () => {
    const html = `<!doctype html><html lang="it"><body style="margin:0;background:#060405;font-family:Arial,Helvetica,sans-serif;color:#fff">
<div style="max-width:560px;margin:0 auto;padding:32px 24px">
<p style="font-size:24px;font-weight:900;margin:0 0 24px">NOLO <span style="color:#E23B33">Studio</span></p>
<h1 style="font-size:24px;line-height:1.2;margin:0 0 12px">${esc(nome)} ha iniziato a prenotare (#${id})</h1>
<p style="color:#A9A3A3;margin:0 0 18px">Ha lasciato nome e WhatsApp. Se finisce il modulo ti arriva un'altra email con tutto il resto.</p>
<p style="margin:0">WhatsApp: ${esc(numero)}<br>Pacchetto guardato: ${esc(p?.nome ?? "da consigliare")}${scelte ? `<br>Calcolatore: ${esc(scelte)}` : ""}</p>
<p style="margin:28px 0"><a href="https://wa.me/${waNumero}?text=${encodeURIComponent(`Ciao ${nome}, sono Alex di Nolo Studio. Ho visto che stavi prenotando il tuo sito: ti posso aiutare?`)}" style="display:inline-block;background:#E23B33;color:#fff;font-weight:700;text-decoration:none;padding:14px 26px;border-radius:999px">Scrivi a ${esc(nome)} su WhatsApp</a></p>
</div></body></html>`;
    await inviaEmail(process.env.EMAIL_TITOLARE || "", `Contatto a metà: ${nome}`, html, null);
  });
  return Response.json({ ok: true, id, chiave });
}
