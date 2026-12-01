import "server-only";
import Stripe from "stripe";
import { PROVA, TUTTI_I_PIANI, prezzoAnnuo, type IdPiano, type Periodo } from "./offerta";

/**
 * Stripe. Su Vercel servono STRIPE_SECRET_KEY (sk_test_... per le prove) e STRIPE_WEBHOOK_SECRET (whsec_...).
 * Prodotti e prezzi si creano da soli: pulsante "Prepara Stripe" nel pannello admin
 * (oppure al primo checkout). Ogni prezzo ha una lookup_key fissa, così non serve copiare ID.
 */

export const STRIPE_ATTIVO = !!process.env.STRIPE_SECRET_KEY;

let client: Stripe | null = null;
export function stripe() {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error("Manca STRIPE_SECRET_KEY");
  client ??= new Stripe(process.env.STRIPE_SECRET_KEY);
  return client;
}

export const chiavePrezzo = (piano: IdPiano | "prova", periodo: Periodo = "mensile") => {
  if (piano === "prova") return `ybd_prova_${PROVA.prezzo}`;
  const p = TUTTI_I_PIANI.find((x) => x.id === piano)!;
  return `ybd_${piano}_${periodo}_${p.mensile}`;
};

type VocePrezzo = { chiave: string; prodotto: string; descrizione: string; euro: number; ricorrente?: "month" | "year" };

function catalogo(): VocePrezzo[] {
  const voci: VocePrezzo[] = [
    { chiave: chiavePrezzo("prova"), prodotto: "YBD Studio · Prova", descrizione: PROVA.cosa, euro: PROVA.prezzo },
  ];
  for (const p of TUTTI_I_PIANI) {
    const descr = p.punti.join(" · ");
    voci.push({ chiave: chiavePrezzo(p.id, "mensile"), prodotto: `YBD Studio · ${p.nome}`, descrizione: descr, euro: p.mensile, ricorrente: "month" });
    voci.push({ chiave: chiavePrezzo(p.id, "annuale"), prodotto: `YBD Studio · ${p.nome}`, descrizione: descr, euro: prezzoAnnuo(p), ricorrente: "year" });
  }
  return voci;
}

/** Crea (solo se mancano) prodotti e prezzi. Si può rilanciare senza danni. */
export async function preparaCatalogo() {
  const s = stripe();
  const voci = catalogo();
  const esistenti = await s.prices.list({ lookup_keys: voci.map((v) => v.chiave), limit: 100, expand: ["data.product"] });
  const trovati = new Map(esistenti.data.map((p) => [p.lookup_key!, p]));
  const prodotti = new Map<string, string>();
  for (const p of esistenti.data) {
    const prod = p.product as Stripe.Product;
    prodotti.set(prod.name, prod.id);
  }
  const creati: string[] = [];
  for (const v of voci) {
    if (trovati.has(v.chiave)) continue;
    let prodottoId = prodotti.get(v.prodotto);
    if (!prodottoId) {
      const prod = await s.products.create({ name: v.prodotto, description: v.descrizione, metadata: { ybd: "1" } });
      prodottoId = prod.id;
      prodotti.set(v.prodotto, prodottoId);
    }
    await s.prices.create({
      product: prodottoId,
      currency: "eur",
      unit_amount: v.euro * 100,
      lookup_key: v.chiave,
      nickname: v.chiave,
      ...(v.ricorrente ? { recurring: { interval: v.ricorrente } } : {}),
    });
    creati.push(v.chiave);
  }
  // Coupon "scala la prova": 49 € di sconto sulla prima fattura
  try {
    await s.coupons.retrieve("YBD_PROVA_49");
  } catch {
    await s.coupons.create({
      id: "YBD_PROVA_49",
      name: "Prova scalata (49 €)",
      amount_off: PROVA.prezzo * 100,
      currency: "eur",
      duration: "once",
    });
    creati.push("coupon YBD_PROVA_49");
  }
  return creati;
}

export async function idPrezzo(chiave: string) {
  const s = stripe();
  let r = await s.prices.list({ lookup_keys: [chiave], active: true, limit: 1 });
  if (!r.data[0]) {
    await preparaCatalogo();
    r = await s.prices.list({ lookup_keys: [chiave], active: true, limit: 1 });
  }
  if (!r.data[0]) throw new Error(`Prezzo ${chiave} non trovato`);
  return r.data[0].id;
}

/** Codice personale (14 giorni, solo per quel cliente) che scala i 49 € della prova. */
export async function creaCodiceProva(clienteStripe: string) {
  const s = stripe();
  const scade = Math.floor(Date.now() / 1000) + 14 * 86400;
  const codice = `PROVA-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  const promo = await s.promotionCodes.create({
    promotion: { type: "coupon", coupon: "YBD_PROVA_49" },
    code: codice,
    customer: clienteStripe,
    max_redemptions: 1,
    expires_at: scade,
  });
  return { codice: promo.code, id: promo.id, scade: new Date(scade * 1000) };
}

export function pianoDaChiave(chiave?: string | null): { piano: IdPiano; periodo: Periodo } | null {
  const m = chiave?.match(/^ybd_(start|growth|scale|youtube)_(mensile|annuale)(_\d+)?$/);
  return m ? { piano: m[1] as IdPiano, periodo: m[2] as Periodo } : null;
}
