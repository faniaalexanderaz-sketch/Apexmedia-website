import Image from "next/image";
import { SITO } from "@/config/site";
import { idPrezzoCalcolatrice } from "@/content/modello";
import { euro } from "@/content/riempi";
import type { Contenuti } from "@/lib/contenuti";
import { JsonLd } from "@/components/JsonLd";
import { Button } from "@/components/ui/Button";
import { fotoEsterna } from "@/components/ui/Foto";
import { Messaggio } from "@/components/ui/Icone";
import { Prezzo, daPagare, giornoInChiaro } from "@/components/ui/Prezzo";

/**
 * Vendita calcolatrici Olivetti: l'unico punto "vetrina" del sito.
 * Fascia scura per staccare dal resto, prezzo grande, un solo pulsante per modello:
 * WhatsApp con il messaggio già scritto (modello + prezzo).
 * Modelli, foto, prezzi, offerte ed "esaurita" li decide la titolare dall'app.
 */
export function Calcolatrici({ c }: { c: Contenuti }) {
  const calcolatrici = c.elenco("calcolatrici").map((voce) => ({ ...voce, prezzo: c.prezzo(idPrezzoCalcolatrice(voce.id)) }));
  if (!calcolatrici.length) return null;
  const nota = c.t("home.calcolatrici.nota");

  /** Il messaggio già scritto: senza prezzo visibile, la parentesi con il prezzo sparisce */
  const messaggio = (nome: string, prezzo: number | null) =>
    prezzo === null
      ? c
          .t("home.calcolatrici.messaggio", { nome })
          .replace(/\s*\([^()]*\{prezzo\}[^()]*\)/, "")
          .replace(/\s*\{prezzo\}\s*€?/, "")
      : c.t("home.calcolatrici.messaggio", { nome, prezzo: euro(prezzo) });

  return (
    <section id="calcolatrici" className="calcolatrici" aria-labelledby="titolo-calcolatrici">
      <div className="contenitore py-[clamp(64px,8vw,128px)]">
        <div className="griglia items-end gap-y-6">
          <div className="col-span-12 lg:col-span-7">
            <p className="sopratitolo calcolatrici-sopra mb-5">{c.t("home.calcolatrici.sopra")}</p>
            <h2 id="titolo-calcolatrici" className="titolo-sezione" data-rivela="">
              {c.t("home.calcolatrici.titolo")}
            </h2>
          </div>
          <p className="col-span-12 max-w-[30em] text-[17px] lg:col-span-4 lg:col-start-9 calcolatrici-testo">{c.t("home.calcolatrici.testo")}</p>
        </div>

        <ul className="mt-12 grid gap-6 md:mt-16 md:grid-cols-2 md:gap-8">
          {calcolatrici.map((calc, i) => {
            const visibile = calc.prezzo.mostra ? daPagare(calc.prezzo) : null;
            return (
              <li key={calc.id} className="calcolatrice">
                <div className="calcolatrice-foto">
                  <Image
                    src={calc.foto.url}
                    alt={calc.foto.alt}
                    width={1200}
                    height={1440}
                    sizes="(min-width: 768px) 46vw, 100vw"
                    unoptimized={fotoEsterna(calc.foto.url)}
                    loading={i === 0 ? "eager" : "lazy"}
                  />
                </div>
                <div className="calcolatrice-corpo">
                  <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
                    <div>
                      <h3 className="titolo-voce">{calc.nome}</h3>
                      <p className="mt-1 text-[15px] text-[color:var(--testo-2)]">{calc.tipo}</p>
                    </div>
                    <Prezzo p={calc.prezzo} className="calcolatrice-prezzo mono numeri" suRichiesta={c.t("home.calcolatrici.su-richiesta")} />
                  </div>
                  {nota && calc.prezzo.mostra && <p className="mt-2 text-[13px] text-[color:var(--testo-2)]">{nota}</p>}
                  {calc.prezzo.mostra && calc.prezzo.offertaFino && (
                    <p className="mt-1 text-[13px] text-[color:var(--testo-2)]">{c.t("home.calcolatrici.offerta-fino", { data: giornoInChiaro(calc.prezzo.offertaFino) })}</p>
                  )}
                  {calc.esaurita ? <p className="calcolatrice-esaurita mt-6">{c.t("home.calcolatrici.esaurita")}</p> : null}
                  <Button
                    href={c.linkWhatsApp(messaggio(calc.nome, visibile))}
                    esterno
                    piena
                    className="calcolatrice-cta mt-6"
                    icona={<Messaggio className="h-5 w-5" />}
                    evento="click_whatsapp"
                    datiEvento={{ origine: "calcolatrici", modello: calc.id }}
                    aria-label={`Chiedi la ${calc.nome} su WhatsApp (si apre in una nuova scheda)`}
                  >
                    {calc.esaurita ? c.t("home.calcolatrici.pulsante-esaurita") : c.t("home.calcolatrici.pulsante")}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      {/* Google: prezzo e disponibilità di ogni calcolatrice (gli stessi valori che cambia la titolare) */}
      {calcolatrici.map((calc) => {
        const prezzo = calc.prezzo.mostra ? daPagare(calc.prezzo) : null;
        return (
          <JsonLd
            key={calc.id}
            dati={{
              "@context": "https://schema.org",
              "@type": "Product",
              name: calc.nome,
              description: `${calc.tipo} ${calc.nome}, in vendita da ${SITO.nome} ad ${c.comune.citta}.`,
              image: fotoEsterna(calc.foto.url) ? calc.foto.url : `${SITO.url}${calc.foto.url}`,
              brand: { "@type": "Brand", name: "Olivetti" },
              // senza prezzo visibile Google non riceve un'offerta: meglio niente che un dato sbagliato
              ...(prezzo !== null
                ? {
                    offers: {
                      "@type": "Offer",
                      price: prezzo,
                      priceCurrency: "EUR",
                      availability: calc.esaurita ? "https://schema.org/OutOfStock" : "https://schema.org/InStoreOnly",
                      url: `${SITO.url}/#calcolatrici`,
                      seller: { "@id": `${SITO.url}/#azienda` },
                    },
                  }
                : {}),
            }}
          />
        );
      })}
    </section>
  );
}
