import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Button } from "@/components/ui/Button";
import { ArrowIcon } from "@/components/ui/Icons";
import { Lavori } from "@/components/portfolio/Lavori";
import { portfolio } from "@/data/portfolio";

/** In home: sei lavori scelti (clienti veri e i demo più forti); tutti gli altri sono in /portfolio. */
const SCELTI = ["bagnarino", "essenza", "fioreria", "diottria", "barberia", "kinetica"];
const inHome = SCELTI.flatMap((s) => portfolio.filter((p) => p.slug === s));

export function Work() {
  return (
    <section
      id="lavori"
      className="py-20 lg:py-28"
      data-section="lavori"
    >
      <Container>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-3">
            <SectionLabel numero="01" testo="Lavori" />
          </div>
          <div className="lg:col-span-9" data-work-head>
            <h2 className="h-display text-[clamp(2rem,1rem+3.6vw,4.25rem)]">
              Siti web, social e campagne per attività locali.
            </h2>
            <p className="text-body mt-5 text-ink/75 md:text-lg">
              Tocca un lavoro per vedere il sito da vicino, su computer e telefono.
            </p>
          </div>
        </div>

        <Lavori items={inHome} carosello />

        <div
          className="mt-14 flex flex-col gap-5 border-t border-ink/10 pt-8 sm:flex-row sm:items-center sm:justify-between lg:mt-20"
          data-work-cta
        >
          <Button
            href="/portfolio"
            variant="secondary"
            data-track="click_portfolio"
            data-track-cliente="tutti"
          >
            Vedi tutti i {portfolio.length} lavori
            <ArrowIcon />
          </Button>
          <Button
            href="#videochiamata"
            variant="link"
            className="text-[17px] md:text-lg"
            data-track="click_cta"
            data-track-posizione="lavori"
          >
            Vuoi un lavoro così per la tua attività? Prenota la videochiamata
          </Button>
        </div>
      </Container>
    </section>
  );
}
