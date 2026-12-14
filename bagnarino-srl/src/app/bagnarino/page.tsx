import type { Metadata } from "next";
import Image from "next/image";
import { NEGOZIO, NOTA_PREZZI_COWORKING, SITO } from "@/config/site";
import { datiTitolare } from "@/lib/datiTitolare";
import { CtaBand } from "@/components/CtaBand";
import { MappaAlClic } from "@/components/bagnarino/MappaAlClic";
import { MarchioOlivetti } from "@/components/brand/MarchioOlivetti";
import { BottoneRichiamami } from "@/components/ui/BottoneRichiamami";
import { Button } from "@/components/ui/Button";
import { Foto } from "@/components/ui/Foto";
import { PhoneLink } from "@/components/ui/PhoneLink";
import { Valore } from "@/components/ui/Segnaposto";

export const metadata: Metadata = {
  title: { absolute: "Chi siamo: negozio Olivetti e coworking in corso Lamarmora | Bagnarino s.r.l." },
  description:
    "Dal 1983 in corso Lamarmora 46 ad Alessandria: registratori di cassa Olivetti, calcolatrici, rotoli e consumabili, assistenza e coworking su prenotazione.",
  openGraph: {
    title: "Chi siamo | Bagnarino s.r.l., Alessandria",
    description: "Registratori di cassa Olivetti, assistenza e coworking in corso Lamarmora 46, dal 1983.",
    url: "/bagnarino",
  },
  alternates: { canonical: "/bagnarino" },
};

const via = SITO.indirizzo.via.charAt(0).toLowerCase() + SITO.indirizzo.via.slice(1);

export default async function ChiSiamo() {
  const { prezziCoworking } = await datiTitolare();
  return (
    <>
      {/* 5.1 — Apertura */}
      <section className="pt-8 md:pt-12" aria-labelledby="titolo-pagina">
        <div className="contenitore griglia gap-y-12">
          <div className="col-span-12 lg:col-span-7">
            <p className="sopratitolo entra-subito">Chi siamo · {SITO.citta}, dal {SITO.dal}</p>
            <h1 id="titolo-pagina" className="titolo-pagina entra-subito mt-6 !text-[clamp(2.3rem,1.35rem+4.1vw,5.25rem)] md:mt-8">
              <span className="block">{SITO.nome}</span> {`Registratori di cassa ad ${SITO.citta},\u00a0dal\u00a0${SITO.dal}.`}
            </h1>
            <p className="testo-grande misura entra-subito ritardo mt-8 md:mt-10">
              {SITO.nomeBreve} è gestito da {SITO.referenteNome}. Qui trovi registratori di cassa Olivetti, calcolatrici e consumabili,
              l’assistenza per farli funzionare e uno spazio dove lavorare in tranquillità.
            </p>
          </div>
          <div className="col-span-12 sm:col-span-8 lg:col-span-4 lg:col-start-9">
            <Foto
              foto="marcella"
              alt={`${SITO.referente} al banco del negozio`}
              sizes="(min-width: 1024px) 32vw, (min-width: 640px) 66vw, 100vw"
              priority
              didascalia={`${SITO.referenteNome}, al banco di ${via}`}
            />
          </div>
        </div>
      </section>

      {/* 5.2 — Tre cose che facciamo: foto e testo alternati */}
      <section className="sezione" aria-labelledby="titolo-cose">
        <div className="contenitore">
          <p className="sopratitolo mb-5 md:mb-6">Cosa facciamo</p>
          <h2 id="titolo-cose" className="titolo-sezione" data-rivela="">
            Tre cose, allo stesso indirizzo.
          </h2>

          <div className="mt-14 md:mt-20">
            {/* Assistenza */}
            <article className="griglia items-center gap-y-8 border-t border-[var(--linea)] py-12 md:py-16">
              <div className="col-span-12 md:col-span-6">
                <Foto foto="hero" alt="Un registratore di cassa telematico su un banco in legno" sizes="(min-width: 768px) 48vw, 100vw" proporzione="3 / 2" />
              </div>
              <div className="col-span-12 md:col-span-5 md:col-start-8">
                <div className="flex items-center gap-4">
                  <h3 className="titolo-sezione !text-[clamp(1.75rem,1.2rem+2vw,2.75rem)]">Assistenza Olivetti</h3>
                </div>
                <p className="misura mt-5 text-[color:var(--testo-2)]">
                  Registratori di cassa telematici: scegliamo insieme il modello, lo installiamo, lo attiviamo e lo
                  rimettiamo in funzione quando si ferma.
                </p>
                <p className="mt-6 flex items-center gap-3 text-[15px] text-[color:var(--testo-2)]">
                  <MarchioOlivetti altezza={20} />
                  <span>{SITO.rapportoOlivetti}</span>
                </p>
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <BottoneRichiamami freccia />
                  <Button href="/" variante="ghost" freccia>
                    Vai all’assistenza
                  </Button>
                </div>
              </div>
            </article>

            {/* Negozio */}
            <article className="griglia items-center gap-y-8 border-t border-[var(--linea)] py-12 md:py-16">
              <div className="col-span-12 md:order-2 md:col-span-7 md:col-start-6">
                <div className="relative">
                  <Foto foto="negozio" alt="L’interno del negozio Bagnarino, con il banco e gli scaffali" sizes="(min-width: 768px) 56vw, 100vw" />
                  <div className="absolute -bottom-6 right-4 w-[34%] border-[6px] border-carta md:-bottom-10 md:right-8">
                    <Foto foto="consumabili" alt="Rotoli di carta e consumabili sullo scaffale" sizes="(min-width: 768px) 19vw, 34vw" />
                  </div>
                </div>
              </div>
              <div className="col-span-12 pt-6 md:order-1 md:col-span-4 md:pt-0">
                <h3 className="titolo-sezione !text-[clamp(1.75rem,1.2rem+2vw,2.75rem)]">Negozio</h3>
                <p className="misura mt-5 text-[color:var(--testo-2)]">
                  <Valore v={NEGOZIO.cosaSiTrova} />
                </p>
                <p className="mono mt-6 text-[13px] uppercase tracking-[0.08em] text-[color:var(--testo-2)]">{SITO.apertura}</p>
              </div>
            </article>

            {/* Coworking */}
            <article className="griglia items-center gap-y-8 border-y border-[var(--linea)] py-12 md:py-16">
              <div className="col-span-12 md:col-span-6">
                <Foto foto="coworking" alt="Una postazione del coworking Bagnarino" sizes="(min-width: 768px) 48vw, 100vw" />
              </div>
              <div className="col-span-12 md:col-span-5 md:col-start-8">
                {/* Logo originale dell'identità Bagnarino Coworking */}
                <Image src="/brand/bagnarino/logo.svg" alt="Bagnarino Coworking" width={172} height={48} className="mb-7 h-12 w-auto" unoptimized />
                <h3 className="titolo-sezione !text-[clamp(1.75rem,1.2rem+2vw,2.75rem)]">Coworking</h3>
                <p className="misura mt-5 text-[color:var(--testo-2)]">
                  Postazioni e sala su prenotazione, aperto tutti i giorni con conferma diretta.
                </p>
                <dl className="mt-7 max-w-[24em] border-t border-[var(--linea)]">
                  {prezziCoworking.map((p) => (
                    <div key={p.voce} className="flex items-baseline justify-between gap-4 border-b border-[var(--linea)] py-3">
                      <dt>{p.voce}</dt>
                      <dd className="mono numeri font-medium">
                        {p.prezzo} €{p.unita && <span className="text-[color:var(--testo-2)]"> {p.unita}</span>}
                      </dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-3 text-[13px] text-[color:var(--testo-2)]">{NOTA_PREZZI_COWORKING}</p>
                <div className="mt-8">
                  <Button href={SITO.sitoCoworkingConUtm} esterno variante="secondary" freccia evento="click_coworking" datiEvento={{ origine: "chi-siamo" }}>
                    Prenota su bagnarinocoworking.it
                  </Button>
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* 5.3 — Dove siamo */}
      <section className="pb-[clamp(72px,9vw,144px)]" aria-labelledby="titolo-dove">
        <div className="contenitore griglia items-start gap-y-12">
          <div className="col-span-12 lg:col-span-6">
            <p className="sopratitolo mb-5 md:mb-6">Dove siamo</p>
            <h2 id="titolo-dove" className="sr-only">
              Dove siamo
            </h2>
            <address className="titolo-pagina !text-[clamp(2.2rem,1.3rem+4.2vw,5rem)] not-italic" data-rivela="">
              <span className="block">{SITO.indirizzo.via}</span>
              <span className="block text-[0.5em] leading-[1.25] tracking-[-0.01em]">
                {SITO.indirizzo.cap} {SITO.indirizzo.citta}
              </span>
            </address>
            <dl className="mt-10 max-w-[30em] border-t border-[var(--linea)] text-[17px]">
              <div className="flex items-baseline gap-4 border-b border-[var(--linea)] py-4">
                <dt className="mono w-28 flex-none text-[12.5px] uppercase tracking-[0.1em] text-[color:var(--testo-2)]">Apertura</dt>
                <dd>{SITO.apertura}</dd>
              </div>
              <div className="flex items-baseline gap-4 border-b border-[var(--linea)] py-4">
                <dt className="mono w-28 flex-none text-[12.5px] uppercase tracking-[0.1em] text-[color:var(--testo-2)]">Cellulare</dt>
                <dd>
                  <PhoneLink origine="dove-siamo" className="mono" />
                </dd>
              </div>
              <div className="flex items-baseline gap-4 border-b border-[var(--linea)] py-4">
                <dt className="mono w-28 flex-none text-[12.5px] uppercase tracking-[0.1em] text-[color:var(--testo-2)]">Negozio</dt>
                <dd>
                  <PhoneLink origine="dove-siamo-fisso" numero={SITO.telefonoNegozio} className="mono" />
                </dd>
              </div>
            </dl>
            <div className="mt-9">
              <Button href={SITO.googleMapsUrl} esterno variante="primary" freccia>
                Indicazioni
              </Button>
            </div>
          </div>
          <div className="col-span-12 lg:col-span-5 lg:col-start-8">
            <MappaAlClic />
          </div>
        </div>
      </section>

      {/* 5.4 — Chiusura: la stessa banda "Richiamami" della home */}
      <CtaBand pagina="/bagnarino" />
    </>
  );
}
