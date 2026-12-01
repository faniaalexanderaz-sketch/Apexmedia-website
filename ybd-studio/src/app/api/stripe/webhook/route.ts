import { NextResponse, type NextRequest } from "next/server";
import type Stripe from "stripe";
import { creaCodiceProva, pianoDaChiave, stripe } from "@/lib/stripe";
import { assicuraCliente, q, uno, type Cliente, type StatoCliente } from "@/lib/db";
import { creaLinkAccesso } from "@/lib/sessione";
import { bottone, inviaEmail, p } from "@/lib/email";
import { eventoMeta } from "@/lib/meta";
import { TUTTI_I_PIANI as PIANI, PROVA, euro } from "@/lib/offerta";

/**
 * Stripe ci avvisa qui di pagamenti e cambi di abbonamento: attiviamo o togliamo l'accesso.
 * Su Stripe: Sviluppatori → Webhook → endpoint https://<sito>/api/stripe/webhook con gli eventi
 * checkout.session.completed, customer.subscription.updated, customer.subscription.deleted, invoice.payment_failed.
 */
export async function POST(req: NextRequest) {
  const segreto = process.env.STRIPE_WEBHOOK_SECRET;
  if (!segreto || !process.env.STRIPE_SECRET_KEY) return new NextResponse("Webhook non configurato", { status: 503 });

  let evento: Stripe.Event;
  try {
    evento = await stripe().webhooks.constructEventAsync(await req.text(), req.headers.get("stripe-signature") ?? "", segreto);
  } catch {
    return new NextResponse("Firma non valida", { status: 400 });
  }

  // Ogni evento una volta sola (Stripe a volte li rimanda)
  const nuovo = await uno("insert into ybd_eventi_stripe (id) values ($1) on conflict do nothing returning id", [evento.id]);
  if (!nuovo) return NextResponse.json({ ok: true, gia: true });

  try {
    switch (evento.type) {
      case "checkout.session.completed":
        await pagamentoCompletato(evento.data.object, req);
        break;
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted":
        await abbonamentoCambiato(evento.data.object);
        break;
      case "invoice.payment_failed":
        await pagamentoFallito(evento.data.object, req.nextUrl.origin);
        break;
    }
  } catch (e) {
    // Lo togliamo dai già visti così Stripe può riprovare
    await q("delete from ybd_eventi_stripe where id = $1", [evento.id]);
    console.error("Webhook:", evento.type, e);
    return new NextResponse("Errore", { status: 500 });
  }
  return NextResponse.json({ ok: true });
}

async function pagamentoCompletato(s: Stripe.Checkout.Session, req: NextRequest) {
  const email = s.customer_details?.email || s.customer_email;
  if (!email) return;
  const cliente = await assicuraCliente(email, s.customer_details?.name);
  const idStripe = typeof s.customer === "string" ? s.customer : s.customer?.id;
  const link = `${req.nextUrl.origin}${await creaLinkAccesso(email)}`;
  const m = s.metadata ?? {};

  if (s.mode === "payment") {
    let codice: { codice: string; id: string; scade: Date } | null = null;
    if (idStripe) codice = await creaCodiceProva(idStripe).catch((e) => (console.error("Codice prova:", e), null));
    await q(
      `update ybd_clienti set stripe_cliente = coalesce($2, stripe_cliente), prova_il = now(), prova_usata = false,
        stato = case when stato in ('attivo','pausa') then stato else 'prova' end,
        codice_sconto = $3, codice_sconto_id = $4, codice_scade = $5
       where id = $1`,
      [cliente.id, idStripe ?? null, codice?.codice ?? null, codice?.id ?? null, codice?.scade.toISOString() ?? null],
    );
    await inviaEmail(
      email,
      "Il tuo primo video parte da qui",
      p("Grazie! Hai preso la Prova di YBD Studio: un video da 15 secondi nello stile che scegli, in 48 ore lavorative.") +
        p("Entra nella tua area cliente e compila la richiesta: ci vogliono 2 minuti.") +
        bottone("Compila la richiesta", link) +
        (codice
          ? p(
              `Se ti abboni entro il ${codice.scade.toLocaleDateString("it-IT")} i 49 € ti vengono scalati da soli. Il tuo codice, nel caso servisse: ${codice.codice}.`,
            )
          : "") +
        p("Il link vale 30 minuti. Scaduto? Rientra da " + `${req.nextUrl.origin}/accedi` + " con questa email."),
    );
    if (m.consenso === "1")
      await eventoMeta({
        nome: "Purchase",
        idEvento: s.id,
        email,
        valore: PROVA.prezzo,
        fbp: m.fbp || undefined,
        fbc: m.fbc || undefined,
        ua: req.headers.get("user-agent") ?? undefined,
      });
    return;
  }

  if (s.mode === "subscription") {
    const idAbb = typeof s.subscription === "string" ? s.subscription : s.subscription?.id;
    const abb = idAbb ? await stripe().subscriptions.retrieve(idAbb) : null;
    const pp = pianoDaChiave(abb?.items.data[0]?.price.lookup_key);
    await q(
      `update ybd_clienti set stripe_cliente = coalesce($2, stripe_cliente), stripe_abbonamento = $3,
        piano = $4, periodo = $5, stato = 'attivo', fondatore = fondatore or $6,
        codice_sconto = null, codice_sconto_id = null, codice_scade = null
       where id = $1`,
      [cliente.id, idStripe ?? null, idAbb ?? null, pp?.piano ?? null, pp?.periodo ?? null, abb?.metadata?.fondatore === "1"],
    );
    const piano = PIANI.find((x) => x.id === pp?.piano);
    await inviaEmail(
      email,
      `Benvenuto in YBD Studio${piano ? `, piano ${piano.nome}` : ""}`,
      p(`Il tuo abbonamento${piano ? ` ${piano.nome}` : ""} è attivo. Da ora puoi mandarci le richieste: le lavoriamo in ordine e le consegniamo in ${piano?.consegna ?? "48 ore lavorative"}.`) +
        bottone("Manda la prima richiesta", link) +
        p("Pausa, cambio piano, fatture e disdetta: tutto dalla tua area cliente.") +
        p("Il link vale 30 minuti. Scaduto? Rientra da " + `${req.nextUrl.origin}/accedi` + " con questa email."),
    );
    if (m.consenso === "1")
      await eventoMeta({
        nome: "Subscribe",
        idEvento: s.id,
        email,
        valore: (s.amount_total ?? 0) / 100,
        fbp: m.fbp || undefined,
        fbc: m.fbc || undefined,
        ua: req.headers.get("user-agent") ?? undefined,
      });
  }
}

async function abbonamentoCambiato(a: Stripe.Subscription) {
  const idStripe = typeof a.customer === "string" ? a.customer : a.customer.id;
  let cliente = await uno<Cliente>("select * from ybd_clienti where stripe_cliente = $1", [idStripe]);
  if (!cliente) {
    const c = await stripe().customers.retrieve(idStripe);
    if (c.deleted || !c.email) return;
    cliente = await assicuraCliente(c.email, c.name);
    await q("update ybd_clienti set stripe_cliente = $2 where id = $1", [cliente.id, idStripe]);
  }
  const pp = pianoDaChiave(a.items.data[0]?.price.lookup_key);
  let stato: StatoCliente;
  if (a.status === "canceled" || a.status === "incomplete_expired") stato = "disdetto";
  else if (a.pause_collection || a.status === "paused") stato = "pausa";
  else if (a.status === "past_due" || a.status === "unpaid") stato = "insoluto";
  else if (a.status === "active" || a.status === "trialing") stato = "attivo";
  else stato = cliente.stato;
  await q(
    `update ybd_clienti set stripe_abbonamento = $2, piano = coalesce($3, piano), periodo = coalesce($4, periodo), stato = $5 where id = $1`,
    [cliente.id, a.id, pp?.piano ?? null, pp?.periodo ?? null, stato],
  );
}

async function pagamentoFallito(f: Stripe.Invoice, origine: string) {
  const email = f.customer_email;
  if (!email) return;
  await inviaEmail(
    email,
    "Il pagamento non è andato a buon fine",
    p(`Non siamo riusciti ad addebitare ${euro((f.amount_due ?? 0) / 100)}. Aggiorna la carta dalla tua area cliente per non fermare i video.`) +
      bottone("Aggiorna la carta", `${origine}/accedi`),
  );
}
