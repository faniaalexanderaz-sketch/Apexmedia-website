import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { AccordionItem } from "@/components/ui/Accordion";
import { faq } from "@/data/faq";
import { statoOfferta } from "@/lib/pacchetto/stato";
import { PERCORSI, euro, pacchetto, scadenzaTesto } from "@content/pacchetto-2027";

export async function Faq() {
  const { attiva, prezzi: p } = await statoOfferta();
  return (
    <section id="faq" className="sez bg-carta" data-section="faq" aria-labelledby="faq-titolo">
      <Container>
        <div className="grid gap-10 lg:grid-cols-12">
          <h2 id="faq-titolo" className="h-display titolo lg:col-span-4">
            Domande frequenti
          </h2>
          <div className="border-t-[1.5px] border-ink lg:col-span-8">
            {attiva && (
              <Voce q={`Cosa comprende l'offerta ${scadenzaTesto().lunga.slice(-4)}?`}>
                <p>
                  Il sito web con CRM a {euro(p.sito)} e la gestione a {euro(p.gestione)} al mese, con un contratto minimo di {pacchetto.mesi} mesi. Paghi {euro(p.primoMese)} il primo mese, poi {euro(p.gestione)} il
                  secondo e {euro(p.gestione)} il terzo: {euro(p.totale)} in tutto. Il budget pubblicitario è escluso. L&apos;offerta vale fino al {scadenzaTesto().lunga}.
                </p>
                <p className="mt-3">
                  <Link href={PERCORSI.landing} className="font-bold underline decoration-2 underline-offset-4" data-track="offerta_click" data-track-posizione="faq">
                    Guarda l&apos;offerta completa
                  </Link>
                </p>
              </Voce>
            )}
            {faq.map((x) => (
              <Voce key={x.q} q={x.q}>
                <p>{x.a}</p>
              </Voce>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}

function Voce({ q, children }: { q: string; children: React.ReactNode }) {
  return (
    <AccordionItem
      className="border-b-[1.5px] border-ink/25"
      summaryClassName="min-h-16 items-center! py-5"
      summary={<h3 className="text-[19px] font-bold leading-snug lg:text-[23px]">{q}</h3>}
    >
      <div className="max-w-[62ch] pb-7 text-[17px] leading-relaxed lg:text-[18px]">{children}</div>
    </AccordionItem>
  );
}
