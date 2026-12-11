// Checkout: valida il carrello sul catalogo (prezzi dal server, mai dal browser), divide le spedizioni,
// verifica le date di consegna e, se Shopify è collegato, crea il carrello e rimanda al checkout Shopify
// (Apple Pay, Google Pay, carta, PayPal). Senza Shopify risponde in modalità dimostrativa.
import { getCatalogo } from "@/lib/catalog";
import { creaCheckoutShopify } from "@/lib/shopify";
import { dateConsegna, dividiSpedizioni, ETICHETTA_CONSERVAZIONE } from "@/lib/spedizione";
import { statoProdotto } from "@/lib/stato";

type Riga = { slug: string; varianteId: string; qta: number };

export async function POST(req: Request) {
  let c: {
    righe?: Riga[];
    email?: string;
    telefono?: string;
    indirizzo?: { nome: string; via: string; cap: string; citta: string; provincia: string };
    date?: Record<string, string>;
    regalo?: { nome?: string; indirizzo?: string; biglietto?: string } | null;
    pagamento?: string;
  };
  try {
    c = await req.json();
  } catch {
    return Response.json({ errore: "Richiesta non valida" }, { status: 400 });
  }
  if (!Array.isArray(c.righe) || !c.righe.length) return Response.json({ errore: "Carrello vuoto" }, { status: 400 });
  if (!c.email || !/^\S+@\S+\.\S+$/.test(c.email)) return Response.json({ errore: "Email non valida" }, { status: 422 });

  const catalogo = await getCatalogo();
  const righe = [];
  for (const r of c.righe) {
    const p = catalogo.find((x) => x.slug === r.slug);
    const v = p?.varianti.find((x) => x.id === r.varianteId);
    if (!p || !v) return Response.json({ errore: `Prodotto non trovato: ${r.slug}` }, { status: 409 });
    if (!statoProdotto(p, v).ordinabile) return Response.json({ errore: `${p.nome} (${v.label}) non è al momento ordinabile` }, { status: 409 });
    const qta = Math.max(1, Math.min(99, Math.floor(r.qta)));
    if (qta > v.stock) return Response.json({ errore: `Disponibili solo ${v.stock} pezzi di ${p.nome} (${v.label})` }, { status: 409 });
    righe.push({ slug: p.slug, nome: p.nome, variante: v.label, shopifyId: v.shopifyId, prezzo: v.prezzo, qta, conservazione: p.conservazione, preavvisoGiorni: p.preavvisoGiorni });
  }

  const spedizioni = dividiSpedizioni(righe);
  for (const s of spedizioni) {
    const scelta = c.date?.[s.conservazione];
    const possibili = dateConsegna(s.conservazione, { preavvisoGiorni: s.preavvisoGiorni, quante: 20 });
    if (!scelta || !possibili.includes(scelta)) {
      return Response.json({ errore: `Scegli una data valida per la spedizione ${ETICHETTA_CONSERVAZIONE[s.conservazione].nome.toLowerCase()}` }, { status: 422 });
    }
  }
  const subtot = righe.reduce((s, r) => s + r.prezzo * r.qta, 0);
  const spedizione = spedizioni.reduce((s, x) => s + x.costo, 0);

  const attributi = [
    ...spedizioni.map((s) => ({ key: `Consegna ${ETICHETTA_CONSERVAZIONE[s.conservazione].nome}`, value: c.date![s.conservazione] })),
    ...(c.regalo?.nome ? [{ key: "Regalo per", value: c.regalo.nome.slice(0, 120) }] : []),
    ...(c.regalo?.biglietto ? [{ key: "Biglietto", value: c.regalo.biglietto.slice(0, 300) }] : []),
    { key: "Pagamento preferito", value: (c.pagamento ?? "carta").slice(0, 20) },
  ];

  if (righe.every((r) => r.shopifyId)) {
    try {
      const url = await creaCheckoutShopify({
        righe: righe.map((r) => ({ merchandiseId: r.shopifyId!, quantity: r.qta })),
        email: c.email,
        telefono: c.telefono?.slice(0, 30),
        // per un regalo la consegna va al destinatario: l'indirizzo è nella nota e Shopify lo chiede al checkout
        indirizzo: c.regalo?.indirizzo ? undefined : c.indirizzo,
        nota: c.regalo?.indirizzo ? `Destinatario del regalo: ${c.regalo.nome ?? ""}, ${c.regalo.indirizzo}` : undefined,
        attributi,
      });
      if (url) return Response.json({ url, totale: subtot + spedizione });
    } catch (e) {
      console.error(e);
      return Response.json({ errore: "Il pagamento non è disponibile in questo momento. Riprova tra poco." }, { status: 502 });
    }
  }

  // modalità dimostrativa: nessun addebito
  const ordine = `AN-${Date.now().toString(36).toUpperCase()}`;
  return Response.json({ demo: true, ordine, subtotale: subtot, spedizione, totale: subtot + spedizione });
}
