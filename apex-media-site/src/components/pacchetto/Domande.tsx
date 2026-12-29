import { Container } from "@/components/ui/Container";
import { AccordionItem } from "@/components/ui/Accordion";
import { domande, type Prezzi } from "@content/pacchetto-2027";

/**
 * 4.8 Domande: usa la fisarmonica del sito (components/ui/Accordion), in una colonna sola.
 * Una risposta che contiene ancora "[DA COMPLETARE" non compare (la filtra domande()).
 */
export function Domande({ p, soloCosti = false }: { p: Prezzi; soloCosti?: boolean }) {
  const voci = domande(p).filter((d) => !soloCosti || d.costi);
  return (
    <section id="domande" aria-labelledby="p27-domande" className="bg-surface py-16 text-ink lg:py-24">
      <Container>
        <h2 id="p27-domande" className="p27-h2" data-entra="sx">
          {soloCosti ? "Domande sui costi" : "Domande"}
        </h2>
        <div className="mt-8 max-w-[1040px] border-b-2 border-ink lg:mt-12">
          {voci.map((d) => (
            <AccordionItem
              key={d.q}
              className="border-t-2 border-ink"
              summaryClassName="min-h-16 cursor-pointer items-center py-4"
              summary={<span className="font-display text-[clamp(22px,1rem+1.3vw,36px)] uppercase leading-[1.05]">{d.q}</span>}
            >
              <p className="max-w-[62ch] pb-6 text-[18px] font-medium leading-normal">{d.a}</p>
            </AccordionItem>
          ))}
        </div>
      </Container>
    </section>
  );
}
