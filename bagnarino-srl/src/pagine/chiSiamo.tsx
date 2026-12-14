import type { Metadata } from "next";
import Image from "next/image";
import { contenuti } from "@/lib/contenuti";
import { IMMAGINE_CONDIVISIONE } from "@/lib/immagineSocial";
import { euro } from "@/content/riempi";
import { CtaBand } from "@/components/CtaBand";
import { MappaAlClic } from "@/components/bagnarino/MappaAlClic";
import { MarchioOlivetti } from "@/components/brand/MarchioOlivetti";
import { BottoneRichiamami } from "@/components/ui/BottoneRichiamami";
import { Button } from "@/components/ui/Button";
import { Foto } from "@/components/ui/Foto";
import { PhoneLink } from "@/components/ui/PhoneLink";

/* Pagina "Chi siamo". `anteprima` è il token delle bozze (solo dall'app di gestione). */

export async function metadatiChiSiamo(anteprima?: string): Promise<Metadata> {
  const c = await contenuti(anteprima);
  return {
    title: { absolute: c.t("chi-siamo.google.titolo") },
    description: c.t("chi-siamo.google.descrizione"),
    openGraph: { title: c.t("chi-siamo.google.condivisione-titolo"), description: c.t("chi-siamo.google.condivisione"), url: "/bagnarino", images: IMMAGINE_CONDIVISIONE },
    alternates: { canonical: "/bagnarino" },
  };
}

export async function PaginaChiSiamo({ anteprima }: { anteprima?: string }) {
  const c = await contenuti(anteprima);
  const { comune, coworking } = c;
  // Listino del coworking: le voci le scrive la titolare, i prezzi arrivano dal coworking
  const listino = [
    { voce: c.t("chi-siamo.coworking.voce-mezza"), prezzo: coworking.mezza, unita: "" },
    { voce: c.t("chi-siamo.coworking.voce-giornata"), prezzo: coworking.giornata, unita: "" },
    { voce: c.t("chi-siamo.coworking.voce-carnet", { ingressi: coworking.ingressiCarnet }), prezzo: coworking.carnet, unita: "" },
    { voce: c.t("chi-siamo.coworking.voce-mese"), prezzo: coworking.mese, unita: "" },
    { voce: c.t("chi-siamo.coworking.voce-fisso"), prezzo: coworking.fisso, unita: c.t("chi-siamo.coworking.al-mese") },
  ];
  const notaListino = c.t("chi-siamo.coworking.nota");
  return (
    <>
      {/* 5.1 — Apertura */}
      <section id="apertura" className="pt-8 md:pt-12" aria-labelledby="titolo-pagina">
        <div className="contenitore griglia gap-y-12">
          <div className="col-span-12 lg:col-span-7">
            <p className="sopratitolo entra-subito">{c.t("chi-siamo.apertura.sopra")}</p>
            <h1 id="titolo-pagina" className="titolo-pagina entra-subito mt-6 !text-[clamp(2.3rem,1.35rem+4.1vw,5.25rem)] md:mt-8">
              <span className="block">{c.t("chi-siamo.apertura.nome")}</span> {c.t("chi-siamo.apertura.titolo")}
            </h1>
            <p className="testo-grande misura entra-subito ritardo mt-8 md:mt-10">
              {c.t("chi-siamo.apertura.testo")}
            </p>
          </div>
          <div className="col-span-12 sm:col-span-8 lg:col-span-4 lg:col-start-9">
            <Foto
              foto={c.foto("chi-siamo.apertura.foto")}
              proporzione="4 / 5"
              sizes="(min-width: 1024px) 32vw, (min-width: 640px) 66vw, 100vw"
              priority
              didascalia={c.t("chi-siamo.apertura.didascalia")}
            />
          </div>
        </div>
      </section>

      {/* 5.2 — Tre cose che facciamo: foto e testo alternati */}
      <section id="cosa-facciamo" className="sezione" aria-labelledby="titolo-cose">
        <div className="contenitore">
          <p className="sopratitolo mb-5 md:mb-6">{c.t("chi-siamo.cosa-facciamo.sopra")}</p>
          <h2 id="titolo-cose" className="titolo-sezione" data-rivela="">
            {c.t("chi-siamo.cosa-facciamo.titolo")}
          </h2>

          <div className="mt-14 md:mt-20">
            {/* Assistenza */}
            <article id="assistenza" className="griglia items-center gap-y-8 border-t border-[var(--linea)] py-12 md:py-16">
              <div className="col-span-12 md:col-span-6">
                <Foto foto={c.foto("chi-siamo.assistenza.foto")} sizes="(min-width: 768px) 48vw, 100vw" proporzione="3 / 2" />
              </div>
              <div className="col-span-12 md:col-span-5 md:col-start-8">
                <div className="flex items-center gap-4">
                  <h3 className="titolo-sezione !text-[clamp(1.75rem,1.2rem+2vw,2.75rem)]">{c.t("chi-siamo.assistenza.titolo")}</h3>
                </div>
                <p className="misura mt-5 text-[color:var(--testo-2)]">
                  {c.t("chi-siamo.assistenza.testo")}
                </p>
                <p className="mt-6 flex items-center gap-3 text-[15px] text-[color:var(--testo-2)]">
                  <MarchioOlivetti altezza={20} />
                  <span>{c.t("tutte.olivetti.dicitura")}</span>
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <BottoneRichiamami freccia>{c.t("chi-siamo.assistenza.pulsante")}</BottoneRichiamami>
                  <Button href="/" variante="ghost" freccia>
                    {c.t("chi-siamo.assistenza.link")}
                  </Button>
                </div>
              </div>
            </article>

            {/* Negozio */}
            <article id="negozio" className="griglia items-center gap-y-8 border-t border-[var(--linea)] py-12 md:py-16">
              <div className="col-span-12 md:order-2 md:col-span-7 md:col-start-6">
                <div className="relative">
                  <Foto foto={c.foto("chi-siamo.negozio.foto")} sizes="(min-width: 768px) 56vw, 100vw" proporzione="16 / 9" />
                  <div className="absolute -bottom-6 right-4 w-[34%] border-[6px] border-carta md:-bottom-10 md:right-8">
                    <Foto foto={c.foto("chi-siamo.negozio.foto-piccola")} sizes="(min-width: 768px) 19vw, 34vw" proporzione="1 / 1" />
                  </div>
                </div>
              </div>
              <div className="col-span-12 pt-6 md:order-1 md:col-span-4 md:pt-0">
                <h3 className="titolo-sezione !text-[clamp(1.75rem,1.2rem+2vw,2.75rem)]">{c.t("chi-siamo.negozio.titolo")}</h3>
                <p className="misura mt-5 text-[color:var(--testo-2)]">{c.t("chi-siamo.negozio.testo")}</p>
                <p className="mono mt-6 text-[13px] uppercase tracking-[0.08em] text-[color:var(--testo-2)]">{comune.apertura}</p>
              </div>
            </article>

            {/* Coworking */}
            <article id="coworking" className="griglia items-center gap-y-8 border-y border-[var(--linea)] py-12 md:py-16">
              <div className="col-span-12 md:col-span-6">
                <Foto foto={c.foto("chi-siamo.coworking.foto")} sizes="(min-width: 768px) 48vw, 100vw" proporzione="3 / 2" />
              </div>
              <div className="col-span-12 md:col-span-5 md:col-start-8">
                {/* Logo originale dell'identità Bagnarino Coworking */}
                <Image src="/brand/bagnarino/logo.svg" alt="Bagnarino Coworking" width={172} height={48} className="mb-7 h-12 w-auto" unoptimized />
                <h3 className="titolo-sezione !text-[clamp(1.75rem,1.2rem+2vw,2.75rem)]">{c.t("chi-siamo.coworking.titolo")}</h3>
                <p className="misura mt-5 text-[color:var(--testo-2)]">{c.t("chi-siamo.coworking.testo")}</p>
                <dl className="mt-7 max-w-[24em] border-t border-[var(--linea)]">
                  {listino.map((p, i) => (
                    <div key={i} className="flex items-baseline justify-between gap-4 border-b border-[var(--linea)] py-3">
                      <dt>{p.voce}</dt>
                      <dd className="mono numeri font-medium">
                        {euro(p.prezzo)} €{p.unita && <span className="text-[color:var(--testo-2)]"> {p.unita}</span>}
                      </dd>
                    </div>
                  ))}
                </dl>
                {notaListino && <p className="mt-3 text-[13px] text-[color:var(--testo-2)]">{notaListino}</p>}
                <div className="mt-8">
                  <Button href={c.linkCoworking} esterno variante="secondary" freccia evento="click_coworking" datiEvento={{ origine: "chi-siamo" }}>
                    {c.t("chi-siamo.coworking.pulsante")}
                  </Button>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 5.3 — Dove siamo */}
      <section id="dove-siamo" className="pb-[clamp(72px,9vw,144px)]" aria-labelledby="titolo-dove">
        <div className="contenitore griglia items-start gap-y-12">
          <div className="col-span-12 lg:col-span-6">
            <p className="sopratitolo mb-5 md:mb-6">{c.t("chi-siamo.dove.sopra")}</p>
            <h2 id="titolo-dove" className="sr-only">
              {c.t("chi-siamo.dove.sopra")}
            </h2>
            <address className="titolo-pagina !text-[clamp(2.2rem,1.3rem+4.2vw,5rem)] not-italic" data-rivela="">
              <span className="block">{comune.indirizzo}</span>
              <span className="block text-[0.5em] leading-[1.25] tracking-[-0.01em]">
                {comune.cap} {comune.citta}
              </span>
            </address>
            <dl className="mt-10 max-w-[30em] border-t border-[var(--linea)] text-[17px]">
              <div className="flex items-baseline gap-4 border-b border-[var(--linea)] py-4">
                <dt className="mono w-28 flex-none text-[12.5px] uppercase tracking-[0.1em] text-[color:var(--testo-2)]">{c.t("chi-siamo.dove.apertura")}</dt>
                <dd>{comune.apertura}</dd>
              </div>
              <div className="flex items-baseline gap-4 border-b border-[var(--linea)] py-4">
                <dt className="mono w-28 flex-none text-[12.5px] uppercase tracking-[0.1em] text-[color:var(--testo-2)]">{c.t("chi-siamo.dove.cellulare")}</dt>
                <dd>
                  <PhoneLink origine="dove-siamo" className="mono" />
                </dd>
              </div>
              <div className="flex items-baseline gap-4 border-b border-[var(--linea)] py-4">
                <dt className="mono w-28 flex-none text-[12.5px] uppercase tracking-[0.1em] text-[color:var(--testo-2)]">{c.t("chi-siamo.dove.negozio")}</dt>
                <dd>
                  <PhoneLink origine="dove-siamo-fisso" numero={c.telefonoNegozio} className="mono" />
                </dd>
              </div>
            </dl>
            <div className="mt-9">
              <Button href={c.mappe.url} esterno variante="primary" freccia>
                {c.t("chi-siamo.dove.pulsante")}
              </Button>
            </div>
          </div>
          <div className="col-span-12 lg:col-span-5 lg:col-start-8">
            <MappaAlClic
              foto={c.foto("chi-siamo.dove.foto")}
              didascalia={c.t("chi-siamo.dove.didascalia")}
              pulsante={c.t("chi-siamo.dove.mappa")}
              nota={c.t("chi-siamo.dove.mappa-nota")}
            />
          </div>
        </div>
      </section>

      {/* 5.4 — Chiusura: la stessa banda "Richiamami" della home */}
      <CtaBand pagina="/bagnarino" c={c} />
    </>
  );
}
