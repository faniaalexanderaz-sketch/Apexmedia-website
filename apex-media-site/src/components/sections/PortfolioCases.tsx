import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Lavori } from "@/components/portfolio/Lavori";
import { portfolio } from "@/data/portfolio";

/** Pagina /portfolio: titolo, filtri per settore e tutte le schede, con il visore a schermo intero. */
export function PortfolioCases({ as: Heading = "h2" }: { as?: "h1" | "h2" }) {
  return (
    <section id="casi" className="pb-20 pt-12 lg:pb-28 lg:pt-16" data-section="portfolio">
      <Container>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <SectionLabel numero="01" testo="Portfolio" />
          </div>
          <div className="lg:col-span-9">
            <Heading className="h-display text-[clamp(2.4rem,1rem+5vw,5.5rem)] leading-[0.9]">
              I nostri lavori. Aprili e provali.
            </Heading>
            <p className="text-body mt-5 max-w-[60ch] text-ink/75 md:text-lg">
              Siti per attività di Alessandria e dintorni. Scegli il tuo settore, guarda la
              pagina intera su computer e telefono, poi apri il sito vero.
            </p>
          </div>
        </div>
        <Lavori items={portfolio} filtri livello={Heading === "h1" ? "h2" : "h3"} />
      </Container>
    </section>
  );
}
