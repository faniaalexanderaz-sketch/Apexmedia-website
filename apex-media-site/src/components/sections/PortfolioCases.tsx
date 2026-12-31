import { Container } from "@/components/ui/Container";
import { Lavori } from "@/components/portfolio/Lavori";
import { portfolio } from "@/data/portfolio";

/** Pagina /portfolio: titolo, filtri per settore e tutte le schede, con il visore a schermo intero. */
export function PortfolioCases({ as: Heading = "h2" }: { as?: "h1" | "h2" }) {
  return (
    <section id="casi" className="pb-20 pt-12 lg:pb-28 lg:pt-16" data-section="portfolio">
      <Container>
        <Heading className="h-display text-[clamp(46px,1.4rem+5.4vw,112px)]">I nostri lavori</Heading>
        <p className="mt-5 max-w-[60ch] text-[17px] leading-relaxed lg:text-[20px]">
          Prima i siti dei nostri clienti, poi i progetti demo. Scegli il tuo settore, guarda la pagina intera su computer e
          telefono, poi apri il sito.
        </p>
        <Lavori items={portfolio} filtri livello={Heading === "h1" ? "h2" : "h3"} />
      </Container>
    </section>
  );
}
