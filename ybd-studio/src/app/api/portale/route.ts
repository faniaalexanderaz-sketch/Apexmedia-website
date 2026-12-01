import { NextResponse, type NextRequest } from "next/server";
import { sessione } from "@/lib/sessione";
import { STRIPE_ATTIVO, stripe } from "@/lib/stripe";

/** Apre il portale clienti di Stripe: cambio piano, carta, fatture, disdetta. */
export async function POST(req: NextRequest) {
  const chi = await sessione();
  if (!chi) return NextResponse.redirect(new URL("/accedi", req.nextUrl.origin), 303);
  if (!STRIPE_ATTIVO || !chi.cliente?.stripe_cliente) {
    return NextResponse.redirect(new URL("/area?avviso=portale", req.nextUrl.origin), 303);
  }
  const p = await stripe().billingPortal.sessions.create({
    customer: chi.cliente.stripe_cliente,
    return_url: `${req.nextUrl.origin}/area`,
    locale: "it",
  });
  return NextResponse.redirect(p.url, 303);
}
