import { NextResponse } from "next/server";
import { sessione } from "@/lib/sessione";
import { STRIPE_ATTIVO, stripe } from "@/lib/stripe";
import { SITO } from "@/lib/sito";

/** Apre il portale clienti di Stripe: cambio piano, carta, fatture, disdetta. */
export async function POST() {
  const chi = await sessione();
  if (!chi) return NextResponse.redirect(new URL("/accedi", SITO.url), 303);
  if (!STRIPE_ATTIVO || !chi.cliente?.stripe_cliente) {
    return NextResponse.redirect(new URL("/area?avviso=portale", SITO.url), 303);
  }
  const p = await stripe().billingPortal.sessions.create({
    customer: chi.cliente.stripe_cliente,
    return_url: `${SITO.url}/area`,
    locale: "it",
  });
  return NextResponse.redirect(p.url, 303);
}
