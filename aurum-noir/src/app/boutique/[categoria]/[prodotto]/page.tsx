import { TitoloOro } from "@/components/ui/TitoloOro";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCatalogo, getCategoria, getProdotti, getProdotto } from "@/lib/catalog";
import { toCard, varianteIngresso } from "@/lib/catalog/card";
import { statoProdotto } from "@/lib/stato";
import { euro } from "@/lib/format";
import { SITO } from "@/lib/site";
import { urlProdotto } from "@/lib/url";
import { ETICHETTA_CONSERVAZIONE } from "@/lib/spedizione";
import { Breadcrumb } from "@/components/Breadcrumb";
import { JsonLd } from "@/components/JsonLd";
import { Galleria } from "@/components/product/Galleria";
import { BuyBox } from "@/components/product/BuyBox";
import { ProductCard } from "@/components/product/ProductCard";
import { Link } from "@/components/motion/TransitionLink";

export const revalidate = 3600;
export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getCatalogo()).map((p) => ({ categoria: p.categoria, prodotto: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/boutique/[categoria]/[prodotto]">): Promise<Metadata> {
  const { prodotto } = await params;
  const p = await getProdotto(prodotto);
  if (!p) return {};
  const v = varianteIngresso(p);
  const prezzo = p.tipo === "servizio" ? `da ${euro(p.prezzoDa ?? v.prezzo)}` : p.modalita === "concierge" ? "su allocazione" : `da ${euro(v.prezzo)} (${v.label})`;
  const titolo = `${p.nome}${p.produttore ? ` ${p.produttore}` : ""} · ${p.sottotitolo.split("·")[0].trim()}`;
  const descrizione = `${p.nome}, ${p.origine}: ${prezzo}. ${p.descrizione}`.slice(0, 158);
  return {
    title: titolo,
    description: descrizione,
    alternates: { canonical: urlProdotto(p) },
    openGraph: {
      type: "website",
      title: `${p.nome} · Aurum Noir`,
      description: descrizione,
      url: urlProdotto(p),
      ...(p.visual.foto ? { images: [{ url: p.visual.foto, width: 896, height: 1120, alt: p.nome }] } : {}),
    },
  };
}

const FAQ = (conservazione: string) => [
  {
    d: "Come arriva una spedizione refrigerata?",
    r:
      conservazione === "ambiente"
        ? "Questo prodotto viaggia a temperatura ambiente in confezione protetta. Se lo ordini insieme a prodotti freschi, arriva in una spedizione separata: lo vedi nel carrello con il costo di ciascuna."
        : `In un box isotermico con ${conservazione === "surgelato" ? "ghiaccio secco: resta sotto i −18 °C" : "siberini: resta tra 0 e 4 °C"} fino a 48 ore. Parte dal lunedì al mercoledì e non resta mai in un deposito nel weekend. Scegli tu la data al checkout.`,
  },
  {
    d: "Come lo conservo una volta arrivato?",
    r: "Trovi durata e temperatura nel riquadro «Conservazione e consegna» qui sopra e sull'etichetta. In caso di dubbio scrivi al Concierge: ti rispondiamo in giornata.",
  },
  {
    d: "Come so che è autentico?",
    r: "Ogni lotto è tracciato: origine, allevamento o produttore e, per il caviale, codice CITES stampato sulla latta. Conserviamo i documenti di ogni lotto: chiedili al Concierge.",
  },
  {
    d: "Posso restituirlo?",
    r: "I prodotti alimentari deperibili sono esclusi dal recesso (art. 59 del Codice del Consumo). Se però arriva danneggiato o fuori temperatura lo sostituiamo o lo rimborsiamo: basta una foto entro 24 ore. Accessori e prodotti non deperibili si possono restituire entro 14 giorni.",
  },
];

function Titolo({ children, id }: { children: React.ReactNode; id: string }) {
  return (
    <h2 id={id} className="titolo text-[clamp(2.2rem,4vw,3.4rem)]">
      {children}
    </h2>
  );
}

export default async function Pagina({ params }: PageProps<"/boutique/[categoria]/[prodotto]">) {
  const { categoria, prodotto } = await params;
  const p = await getProdotto(prodotto);
  if (!p || p.categoria !== categoria) notFound();
  const cat = getCategoria(p.categoria)!;
  const card = toCard(p);
  const rito = (await getProdotti(p.completaIlRito)).map((x) => toCard(x));
  const regalo = (await getProdotti(p.daRegalare)).map((x) => toCard(x));
  const url = `${SITO.url}${urlProdotto(p)}`;

  const disponibilita = (stock: number) => {
    const s = statoProdotto(p, { ...p.varianti[0], stock });
    if (s.id === "prenotazione") return "https://schema.org/PreOrder";
    if (s.id === "ultimi") return "https://schema.org/LimitedAvailability";
    if (!s.ordinabile) return "https://schema.org/OutOfStock";
    return "https://schema.org/InStock";
  };

  const deg = p.degustazione;
  const voceDeg = deg
    ? ([
        ["Grana", deg.grana],
        ["Colore", deg.colore],
        ["Sapore", deg.sapore],
        ["Consistenza", deg.consistenza],
        ["Stagionatura", deg.stagionatura],
        ["Alimentazione", deg.alimentazione],
      ].filter(([, x]) => x) as [string, string][])
    : [];

  return (
    <>
      <JsonLd
        dati={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: p.nome,
          description: p.descrizione,
          image: [p.visual.foto ? `${SITO.url}${p.visual.foto}` : `${SITO.url}/og.jpg`],
          sku: p.varianti[0].id,
          category: cat.nome,
          brand: { "@type": "Brand", name: p.produttore ?? SITO.nome },
          countryOfOrigin: p.origine.split(",")[0],
          url,
          ...(p.tipo === "servizio" || p.modalita === "concierge"
            ? {}
            : {
                offers: p.varianti.map((v) => ({
                  "@type": "Offer",
                  sku: v.id,
                  name: `${p.nome} ${v.label}`,
                  price: (v.prezzo / 100).toFixed(2),
                  priceCurrency: "EUR",
                  availability: disponibilita(v.stock),
                  itemCondition: "https://schema.org/NewCondition",
                  url,
                  seller: { "@id": `${SITO.url}/#organizzazione` },
                  ...(v.grammi && !p.tipo
                    ? {
                        priceSpecification: {
                          "@type": "UnitPriceSpecification",
                          price: (v.prezzo / 100).toFixed(2),
                          priceCurrency: "EUR",
                          referenceQuantity: { "@type": "QuantitativeValue", value: v.grammi, unitCode: "GRM" },
                        },
                      }
                    : {}),
                  hasMerchantReturnPolicy: {
                    "@type": "MerchantReturnPolicy",
                    applicableCountry: "IT",
                    returnPolicyCategory: p.tipo === "accessorio" ? "https://schema.org/MerchantReturnFiniteReturnWindow" : "https://schema.org/MerchantReturnNotPermitted",
                    ...(p.tipo === "accessorio" ? { merchantReturnDays: 14 } : {}),
                  },
                })),
              }),
        }}
      />

      <div className="sotto-testata">
        <div className="wrap">
          <Breadcrumb
            voci={[
              { nome: "Home", href: "/" },
              { nome: "Boutique", href: "/boutique" },
              { nome: cat.nome, href: `/boutique/${cat.id}` },
              { nome: p.nome, href: urlProdotto(p) },
            ]}
          />

          <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <div className="lg:sticky lg:top-[calc(var(--header-h)+56px)]">
                <Galleria slug={p.slug} nome={p.nome} visual={p.visual} immagini={p.immagini} />
              </div>
            </div>
            <div className="lg:col-span-5">
              <p className="etichetta text-aurum">{cat.nome}</p>
              <h1 className="titolo mt-3 text-[clamp(3.2rem,6.2vw,6.2rem)]"><TitoloOro testo={p.nome} /></h1>
              <p className="mt-3 text-[16px] text-avorio/85">{p.sottotitolo}</p>
              <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 border-y border-filetto py-5 text-[14px]">
                <div>
                  <dt className="etichetta text-cenere">Origine</dt>
                  <dd className="mt-1">{p.origine}</dd>
                </div>
                {p.specie || p.razza ? (
                  <div>
                    <dt className="etichetta text-cenere">{p.specie ? "Specie" : "Razza"}</dt>
                    <dd className="mt-1 italic">{p.specie ?? p.razza}</dd>
                  </div>
                ) : null}
                {p.produttore ? (
                  <div>
                    <dt className="etichetta text-cenere">Produttore</dt>
                    <dd className="mt-1">{p.produttore}</dd>
                  </div>
                ) : null}
                <div>
                  <dt className="etichetta text-cenere">Conservazione</dt>
                  <dd className="mt-1">
                    {ETICHETTA_CONSERVAZIONE[p.conservazione].nome}, {ETICHETTA_CONSERVAZIONE[p.conservazione].temperatura}
                  </dd>
                </div>
              </dl>
              <p className="mt-5 text-[16px] leading-relaxed text-avorio/85">{p.descrizione}</p>
              <div className="mt-8">
                <BuyBox p={p} card={card} />
              </div>
            </div>
          </div>

          {/* Degustazione + servizio */}
          {voceDeg.length || p.servizio ? (
            <section className="mt-28 grid gap-14 lg:grid-cols-2" aria-labelledby="degustazione">
              {voceDeg.length ? (
                <div>
                  <p className="etichetta text-aurum">Degustazione</p>
                  <Titolo id="degustazione">
                    Cosa <em>aspettarsi</em>.
                  </Titolo>
                  <dl className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-filetto bg-filetto sm:grid-cols-2">
                    {voceDeg.map(([k, x]) => (
                      <div key={k} className="bg-noir p-5">
                        <dt className="etichetta text-cenere">{k}</dt>
                        <dd className="mt-2 font-display text-[22px] leading-snug">{x}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ) : null}
              {p.servizio ? (
                <div>
                  <p className="etichetta text-aurum">Come servirlo</p>
                  <h2 className="titolo text-[clamp(2.2rem,4vw,3.4rem)]">
                    Il <em>rito</em>.
                  </h2>
                  <p className="mt-8 text-[16px] leading-relaxed text-avorio/85">{p.servizio.come}</p>
                  <p className="mt-5 text-[15px]">
                    <span className="etichetta mr-2 text-cenere">Quanto a persona</span>
                    {p.servizio.quantita}
                  </p>
                  <p className="etichetta mt-6 mb-3 text-cenere">Abbinamenti</p>
                  <ul className="flex flex-wrap gap-2">
                    {p.servizio.abbinamenti.map((a) => (
                      <li key={a} className="rounded-full border border-avorio/15 px-4 py-2 text-[14px]">
                        {a}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </section>
          ) : null}

          {/* Tracciabilità + informazioni obbligatorie */}
          <section className="mt-28 grid gap-14 lg:grid-cols-2" aria-labelledby="tracciabilita">
            <div>
              <p className="etichetta text-aurum">Tracciabilità</p>
              <Titolo id="tracciabilita">
                Da dove <em>viene</em>.
              </Titolo>
              <dl className="mt-8 space-y-5 text-[15px]">
                <div className="border-t border-filetto pt-4">
                  <dt className="etichetta text-cenere">Origine</dt>
                  <dd className="mt-1">{p.tracciabilita.origine}</dd>
                </div>
                <div className="border-t border-filetto pt-4">
                  <dt className="etichetta text-cenere">{p.categoria === "caviale" ? "Allevamento" : "Produttore"}</dt>
                  <dd className="mt-1">{p.tracciabilita.allevamento}</dd>
                </div>
                {p.tracciabilita.cites ? (
                  <div className="border-t border-filetto pt-4">
                    <dt className="etichetta text-cenere">Codice CITES in etichetta</dt>
                    <dd className="mt-1 font-mono text-[15px] tracking-wide text-perla">{p.tracciabilita.cites}</dd>
                    <dd className="mt-2 text-[13px] text-fumo">Specie, origine d&apos;allevamento (C), paese, anno, impianto e lotto: lo stesso codice è stampato sulla tua latta.</dd>
                  </div>
                ) : null}
              </dl>
              <Link href="/provenienza" className="link-oro mt-6 inline-block text-[14px]">
                Come selezioniamo e tracciamo ogni lotto →
              </Link>
            </div>
            <div>
              <p className="etichetta text-aurum">Informazioni obbligatorie · Reg. UE 1169/2011</p>
              <h2 className="titolo text-[clamp(2.2rem,4vw,3.4rem)]">
                In <em>etichetta</em>.
              </h2>
              <dl className="mt-8 divide-y divide-filetto rounded-2xl border border-filetto text-[14px]">
                {(
                  [
                    ["Denominazione", p.info.denominazione],
                    ["Ingredienti", p.info.ingredienti],
                    ["Allergeni", p.info.allergeni],
                    ["Quantità netta", p.info.quantita ?? p.varianti.map((v) => v.label).join(" · ")],
                    ["Conservazione", p.info.conservazione],
                    ["Origine", p.info.origine],
                    ["Operatore responsabile", p.info.operatore],
                    ...(p.info.note ? [["Note", p.info.note]] : []),
                  ] as [string, string][]
                ).map(([k, x]) => (
                  <div key={k} className="grid gap-1 p-4 sm:grid-cols-[170px_1fr] sm:gap-4">
                    <dt className="text-fumo">{k}</dt>
                    <dd className={k === "Allergeni" ? "font-semibold text-avorio" : ""}>{x}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>

          {rito.length ? (
            <section className="mt-28" aria-labelledby="completa">
              <p className="etichetta text-aurum">Completa il rito</p>
              <Titolo id="completa">
                Ciò che <em>serve</em> accanto.
              </Titolo>
              <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {rito.map((x) => (
                  <li key={x.slug}>
                    <ProductCard p={x} />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {regalo.length ? (
            <section className="mt-28" aria-labelledby="regalare">
              <p className="etichetta text-aurum">Da regalare insieme</p>
              <Titolo id="regalare">
                Per un regalo <em>completo</em>.
              </Titolo>
              <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {regalo.map((x) => (
                  <li key={x.slug}>
                    <ProductCard p={x} />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="mt-28 max-w-3xl" aria-labelledby="domande">
            <p className="etichetta text-aurum">Domande frequenti</p>
            <Titolo id="domande">
              Prima di <em>ordinare</em>.
            </Titolo>
            <div className="mt-8 divide-y divide-filetto border-y border-filetto">
              {FAQ(p.conservazione).map((f) => (
                <details key={f.d} className="group py-1">
                  <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-6 py-3 font-display text-[22px] leading-snug">
                    {f.d}
                    <span aria-hidden="true" className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-avorio/20 text-aurum transition-transform duration-300 group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="pb-5 text-[15px] leading-relaxed text-avorio/80">{f.r}</p>
                </details>
              ))}
            </div>
          </section>

        </div>
      </div>
    </>
  );
}
