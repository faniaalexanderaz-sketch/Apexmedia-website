import { after } from "next/server";
import { salvaRichiesta, MODALITA_DEMO } from "@/lib/db";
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

  let id: number;
  try {
    id = await salvaRichiesta({ tipo, attivita, pacchetto: pac, modo, nome, whatsapp, email, origine, pagina });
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
