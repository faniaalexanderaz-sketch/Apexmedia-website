import { NextResponse, type NextRequest } from "next/server";
import { MODALITA_DEMO, clientePerEmail, assicuraCliente, q } from "@/lib/db";
import { creaLinkAccesso, eAdmin } from "@/lib/sessione";
import { EMAIL_ATTIVE, bottone, inviaEmail, p } from "@/lib/email";

const tentativi = new Map<string, number[]>();

/** Manda il link di accesso. Risponde sempre allo stesso modo, per non rivelare chi è cliente. */
export async function POST(req: NextRequest) {
  const f = await req.formData();
  const email = String(f.get("email") || "").trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
    return NextResponse.redirect(new URL("/accedi?errore=email", req.nextUrl.origin), 303);
  }

  // Massimo 5 richieste ogni 15 minuti per indirizzo
  const ora = Date.now();
  const lista = (tentativi.get(email) ?? []).filter((t) => ora - t < 15 * 60e3);
  if (lista.length >= 5) return NextResponse.redirect(new URL("/accedi?errore=troppi", req.nextUrl.origin), 303);
  tentativi.set(email, [...lista, ora]);

  const cliente = await clientePerEmail(email);
  const admin = eAdmin(email);

  // In demo si entra con qualsiasi email (per provare l'area); dal vero solo chi ha pagato o l'admin
  if (!cliente && !admin && !MODALITA_DEMO) {
    return NextResponse.redirect(new URL("/accedi?inviato=1", req.nextUrl.origin), 303);
  }
  if (!cliente && MODALITA_DEMO && !admin) {
    // Demo: il cliente di prova ha già un piano Growth attivo, per vedere tutta l'area
    const nuovo = await assicuraCliente(email);
    await q("update ybd_clienti set stato = 'attivo', piano = 'growth', periodo = 'mensile' where id = $1", [nuovo.id]);
  }

  const percorso = await creaLinkAccesso(email);
  if (!EMAIL_ATTIVE) {
    if (MODALITA_DEMO || process.env.NODE_ENV !== "production") {
      // Prove senza email: il link si vede a schermo
      return NextResponse.redirect(new URL(`/accedi?inviato=1&prova=${encodeURIComponent(percorso)}`, req.nextUrl.origin), 303);
    }
    return NextResponse.redirect(new URL("/accedi?errore=email-spente", req.nextUrl.origin), 303);
  }
  await inviaEmail(
    email,
    "Il tuo link per entrare in YBD Studio",
    p("Tocca il pulsante per entrare nella tua area cliente. Il link vale 30 minuti e si usa una volta sola.") +
      bottone("Entra nell'area cliente", `${req.nextUrl.origin}${percorso}`) +
      p("Non hai chiesto tu di entrare? Ignora questa email."),
  );
  return NextResponse.redirect(new URL("/accedi?inviato=1", req.nextUrl.origin), 303);
}
