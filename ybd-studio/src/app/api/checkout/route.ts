import { NextResponse, type NextRequest } from "next/server";
import { STRIPE_ATTIVO, chiavePrezzo, idPrezzo, stripe } from "@/lib/stripe";
import { sessione } from "@/lib/sessione";
import { STILI, postiFondatori, type IdPiano, type Periodo } from "@/lib/offerta";

const PIANI_OK = ["prova", "start", "growth", "scale", "youtube"] as const;

/** Riceve il modulo dei pulsanti "Scegli…" e porta alla pagina di pagamento Stripe. */
export async function POST(req: NextRequest) {
  const f = await req.formData();
  const piano = String(f.get("piano") || "");
  const periodo: Periodo = f.get("periodo") === "annuale" ? "annuale" : "mensile";
  const stile = STILI.some((s) => s.slug === f.get("stile")) ? String(f.get("stile")) : "";
  if (!PIANI_OK.includes(piano as (typeof PIANI_OK)[number])) {
    return NextResponse.redirect(new URL("/prezzi", req.nextUrl.origin), 303);
  }
  if (!STRIPE_ATTIVO) {
    return NextResponse.redirect(new URL("/prezzi?avviso=pagamenti", req.nextUrl.origin), 303);
  }

  const s = stripe();
  const chi = await sessione().catch(() => null);
  const cliente = chi?.cliente;
  const consenso = req.cookies.get("ybd-mkt")?.value === "1";
  const meta = {
    piano,
    periodo: piano === "prova" ? "" : periodo,
    stile,
    consenso: consenso ? "1" : "0",
    fbp: consenso ? (req.cookies.get("_fbp")?.value ?? "") : "",
    fbc: consenso ? (req.cookies.get("_fbc")?.value ?? "") : "",
  };

  try {
    const prezzo = await idPrezzo(chiavePrezzo(piano as IdPiano | "prova", periodo));
    const base = {
      line_items: [{ price: prezzo, quantity: 1 }],
      success_url: `${req.nextUrl.origin}/grazie?tipo=${piano === "prova" ? "prova" : "abbonamento"}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${req.nextUrl.origin}${piano === "prova" ? "/prova" : "/prezzi"}`,
      locale: "it" as const,
      metadata: meta,
      billing_address_collection: "required" as const,
      ...(cliente?.stripe_cliente
        ? { customer: cliente.stripe_cliente }
        : chi?.email
          ? { customer_email: chi.email }
          : {}),
    };

    let url: string | null;
    if (piano === "prova") {
      const sess = await s.checkout.sessions.create({
        ...base,
        mode: "payment",
        ...(cliente?.stripe_cliente ? {} : { customer_creation: "always" as const }),
        invoice_creation: { enabled: true, invoice_data: { description: "Prova YBD Studio: 1 video da 15 secondi" } },
      });
      url = sess.url;
    } else {
      // Prova pagata da meno di 14 giorni: i 49 € si scalano da soli
      const codiceValido =
        cliente?.codice_sconto_id && cliente.codice_scade && new Date(cliente.codice_scade) > new Date();
      const sess = await s.checkout.sessions.create({
        ...base,
        mode: "subscription",
        subscription_data: { metadata: { ...meta, fondatore: postiFondatori() > 0 ? "1" : "0" } },
        ...(codiceValido
          ? { discounts: [{ promotion_code: cliente!.codice_sconto_id! }] }
          : { allow_promotion_codes: true }),
      });
      url = sess.url;
    }
    return NextResponse.redirect(url!, 303);
  } catch (e) {
    console.error("Checkout:", e);
    return NextResponse.redirect(new URL("/prezzi?avviso=errore", req.nextUrl.origin), 303);
  }
}
