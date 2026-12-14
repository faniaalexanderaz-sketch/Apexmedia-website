import Image from "next/image";
import { NOTA_PREZZI_CALCOLATRICI, SITO, linkWhatsApp, testoWhatsAppCalcolatrice } from "@/config/site";
import { JsonLd } from "@/components/JsonLd";
import { datiTitolare } from "@/lib/datiTitolare";
import { Button } from "@/components/ui/Button";
import { Messaggio } from "@/components/ui/Icone";

/**
 * Vendita calcolatrici Olivetti: l'unico punto "vetrina" del sito.
 * Fascia scura per staccare dal resto, prezzo grande, un solo pulsante per modello:
 * WhatsApp con il messaggio già scritto (modello + prezzo).
 */
export async function Calcolatrici() {
  const { calcolatrici } = await datiTitolare();
  if (!calcolatrici.length) return null;
  return (
    <section id="calcolatrici" className="calcolatrici" aria-labelledby="titolo-calcolatrici">
      <div className="contenitore py-[clamp(64px,8vw,128px)]">
        <div className="griglia items-end gap-y-6">
          <div className="col-span-12 lg:col-span-7">
            <p className="sopratitolo calcolatrici-sopra mb-5">In vendita in negozio</p>
            <h2 id="titolo-calcolatrici" className="titolo-sezione" data-rivela="">
              Calcolatrici scriventi Olivetti
            </h2>
          </div>
          <p className="col-span-12 max-w-[30em] text-[17px] lg:col-span-4 lg:col-start-9 calcolatrici-testo">
            Scegli il modello e scrivici su WhatsApp: ti confermiamo se c’è e te la teniamo da parte in corso Lamarmora.
          </p>
        </div>

        <ul className="mt-12 grid gap-6 md:mt-16 md:grid-cols-2 md:gap-8">
          {calcolatrici.map((c, i) => (
            <li key={c.id} className="calcolatrice">
              <div className="calcolatrice-foto">
                <Image
                  src={c.foto}
                  alt={`${c.nome}, calcolatrice scrivente da tavolo, su fondo bianco`}
                  width={1200}
                  height={1440}
                  sizes="(min-width: 768px) 46vw, 100vw"
                  loading={i === 0 ? "eager" : "lazy"}
                />
              </div>
              <div className="calcolatrice-corpo">
                <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
                  <div>
                    <h3 className="titolo-voce">{c.nome}</h3>
                    <p className="mt-1 text-[15px] text-[color:var(--testo-2)]">{c.tipo}</p>
                  </div>
                  <p className="calcolatrice-prezzo mono numeri" aria-label={`Prezzo ${c.prezzo} euro`}>
                    {c.prezzo}
                    <span> €</span>
                  </p>
                </div>
                {NOTA_PREZZI_CALCOLATRICI && <p className="mt-2 text-[13px] text-[color:var(--testo-2)]">{NOTA_PREZZI_CALCOLATRICI}</p>}
                {c.esaurita ? (
                  <p className="calcolatrice-esaurita mt-6">Esaurita</p>
                ) : null}
                <Button
                  href={linkWhatsApp(testoWhatsAppCalcolatrice(c))}
                  esterno
                  piena
                  className="calcolatrice-cta mt-6"
                  icona={<Messaggio className="h-5 w-5" />}
                  evento="click_whatsapp"
                  datiEvento={{ origine: "calcolatrici", modello: c.id }}
                  aria-label={`Chiedi la ${c.nome} su WhatsApp (si apre in una nuova scheda)`}
                >
                  {c.esaurita ? "Chiedi quando torna" : "Chiedila su WhatsApp"}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </div>
      {/* Google: prezzo e disponibilità di ogni calcolatrice (gli stessi valori che cambia la titolare) */}
      {calcolatrici.map((c) => (
        <JsonLd
          key={c.id}
          dati={{
            "@context": "https://schema.org",
            "@type": "Product",
            name: c.nome,
            description: `${c.tipo} ${c.nome}, in vendita da ${SITO.nome} ad ${SITO.citta}.`,
            image: `${SITO.url}${c.foto}`,
            brand: { "@type": "Brand", name: "Olivetti" },
            offers: {
              "@type": "Offer",
              price: c.prezzo,
              priceCurrency: "EUR",
              availability: c.esaurita ? "https://schema.org/OutOfStock" : "https://schema.org/InStoreOnly",
              url: `${SITO.url}/#calcolatrici`,
              seller: { "@id": `${SITO.url}/#azienda` },
            },
          }}
        />
      ))}
    </section>
  );
}
