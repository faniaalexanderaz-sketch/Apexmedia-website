import type { Metadata } from "next";
import { Nav } from "@/components/sections/Nav";
import { PortfolioCases } from "@/components/sections/PortfolioCases";
import { Footer } from "@/components/sections/Footer";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { site } from "@/data/site";
import { BarraPortfolio } from "@/components/pacchetto/BarraPortfolio";

export const metadata: Metadata = {
  title: "Portfolio",
  description:
    "Siti, e-commerce e gestionali per attività locali ad Alessandria, divisi per settore: clienti, ristoranti e bar, bellezza e tempo libero, salute, servizi e professioni.",
  alternates: { canonical: "/portfolio" },
  openGraph: { title: "Portfolio · Apex Media", url: `${site.url}/portfolio` },
};

export default function PortfolioPage() {
  return (
    <>
      <Nav />
      <main className="pt-[var(--nav-alta)]">
        <PortfolioCases as="h1" />
        <section className="border-t border-ink/10 py-16 lg:py-20" aria-labelledby="portfolio-cta">
          <Container className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <h2 id="portfolio-cta" className="h-display text-[clamp(1.75rem,1rem+2.4vw,3rem)]">
                La tua attività è la prossima?
              </h2>
              <p className="text-body mt-3 text-ink/75">La prima videochiamata è gratuita, dura 20 minuti e non ti impegna.</p>
            </div>
            <Button href="/#videochiamata" data-track="click_cta" data-track-posizione="portfolio">
              Prenota la videochiamata
            </Button>
          </Container>
        </section>
      </main>
      <Footer />
      <BarraPortfolio />
    </>
  );
}
