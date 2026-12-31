import { after, NextResponse, type NextRequest } from "next/server";
import { registraTentativo, troppiTentativi } from "@/lib/rate-limit";
import { avvisa, controlla, improntaIp, salva, type Contatto } from "@/lib/pacchetto/contatto";
import { BISCOTTO_CONFERMA, DURATA_CONFERMA, scriviConferma, type Conferma } from "@/lib/pacchetto/conferma";
import { PERCORSI } from "@content/pacchetto-2027";
import { site } from "@/data/site";

/* =============================================================
   POST /api/pacchetto-2027/contatto
   Riceve la prenotazione della videochiamata (home e /pacchetto-2027)
   e la richiesta di richiamata della landing.
   - i dati si controllano qui, non ci si fida del browser
   - campo nascosto anti-spam ("sito_web"): se è pieno, è un robot
   - limite di invii per indirizzo IP (in memoria + nel database)
   - il contatto va nel database e parte l'email di avviso
   - nome e telefono non finiscono mai in un indirizzo web
   Risponde in JSON al modulo normale; al modulo senza JavaScript
   risponde portando alla pagina di conferma.
   ============================================================= */

const FINESTRA = 10 * 60_000;
const MAX_FINESTRA = 5;
const OCCUPATO = "Questo orario è stato appena preso. Scegline un altro.";

function stessaOrigine(req: NextRequest): boolean {
  const host = req.headers.get("host") ?? "";
  const da = req.headers.get("origin") ?? req.headers.get("referer");
  if (!da) return false;
  try {
    return new URL(da).host === host;
  } catch {
    return false;
  }
}

/** Pagina minima per chi ha JavaScript spento e ha sbagliato qualcosa. */
function paginaErrore(messaggi: string[], stato: number) {
  const voci = messaggi.map((m) => `<li>${m.replace(/[&<>]/g, "")}</li>`).join("");
  return new NextResponse(
    `<!doctype html><html lang="it"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Controlla i dati | Apex Media</title>
<body style="font-family:system-ui,sans-serif;max-width:34rem;margin:12vh auto;padding:0 20px;line-height:1.5;color:#0b0d14;background:#f6f5f1">
<h1 style="font-size:28px">Manca qualcosa</h1><ul>${voci}</ul>
<p><a href="javascript:history.back()" style="color:#0b0d14;font-weight:700">Torna indietro e correggi</a></p>
<p>Oppure chiamaci al <a href="tel:+${site.whatsappNumber}" style="color:#0b0d14">${site.whatsappDisplay}</a>.</p></body></html>`,
    { status: stato, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" } },
  );
}

export async function POST(req: NextRequest) {
  const daModulo = !(req.headers.get("content-type") ?? "").includes("application/json");
  const errore = (stato: number, codice: string, messaggio: string, campi?: Record<string, string>) =>
    daModulo
      ? paginaErrore(campi ? Object.values(campi) : [messaggio], stato)
      : NextResponse.json({ ok: false, errore: codice, messaggio, campi }, { status: stato, headers: { "cache-control": "no-store" } });

  if (!stessaOrigine(req)) return errore(403, "origine", "Richiesta non valida.");

  let corpo: Record<string, unknown>;
  try {
    corpo = daModulo ? Object.fromEntries((await req.formData()).entries()) : JSON.parse(await req.text());
    if (!corpo || typeof corpo !== "object") throw new Error("vuoto");
  } catch {
    return errore(400, "dati", "Richiesta non valida.");
  }

  const sicuro = req.nextUrl.protocol === "https:" || req.headers.get("x-forwarded-proto") === "https";
  const conferma = (c: Conferma) => {
    const r = daModulo
      ? new NextResponse(null, { status: 303, headers: { location: PERCORSI.grazie } })
      : NextResponse.json({ ok: true, id: c.id });
    r.headers.set("cache-control", "no-store");
    // La conferma della home sta nella pagina stessa: il biscotto serve solo alla pagina "grazie" della landing
    if (corpo.pagina === "home" && !daModulo) return r;
    r.cookies.set(BISCOTTO_CONFERMA, scriviConferma(c), {
      path: PERCORSI.landing,
      maxAge: DURATA_CONFERMA,
      sameSite: "lax",
      secure: sicuro,
      httpOnly: false, // la pagina di conferma lo legge per mostrare giorno e ora: dentro non c'è nulla di personale
    });
    return r;
  };

  // Campo nascosto: le persone non lo vedono, i robot lo riempiono. Si risponde "ok" senza salvare nulla.
  if (typeof corpo.sito_web === "string" && corpo.sito_web.trim()) {
    return daModulo
      ? new NextResponse(null, { status: 303, headers: { location: PERCORSI.landing } })
      : NextResponse.json({ ok: true, id: "ricevuto" });
  }

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "sconosciuto";
  const chiaveIp = `p27:${ip}`;
  const troppi = () => errore(429, "troppi", `Hai già inviato più richieste. Riprova più tardi, oppure chiamaci al ${site.whatsappDisplay}.`);
  if (troppiTentativi(chiaveIp, MAX_FINESTRA, FINESTRA)) return troppi();

  const esito = controlla(corpo);
  if (esito.errori) return errore(422, "campi", "Controlla i dati.", esito.errori);
  const c: Contatto = esito.contatto;
  registraTentativo(chiaveIp);

  const salvato = await salva(c, improntaIp(ip));
  if (salvato.stato === "troppi") return troppi();
  if (salvato.stato === "occupato")
    return errore(409, "occupato", OCCUPATO, { quando: OCCUPATO });

  const dati: Conferma = { id: salvato.id, tipo: c.tipo, ...(c.giorno && c.ora ? { giorno: c.giorno, ora: c.ora } : {}) };

  if (salvato.stato === "salvato") {
    // L'email parte dopo la risposta: chi prenota non aspetta. Una richiesta già registrata non avvisa due volte.
    if (salvato.nuovo) after(() => avvisa(c, salvato.id));
    return conferma(dati);
  }

  // Il database non ha risposto: il contatto non deve perdersi. Vale l'email, se parte.
  if (await avvisa(c, salvato.id)) return conferma(dati);
  return errore(503, "salvataggio", `Non siamo riusciti a registrare la richiesta. Chiamaci al ${site.whatsappDisplay}.`);
}
