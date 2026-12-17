import { Container } from "@/components/ui/Container";

/**
 * Striscia "prenota la videochiamata" tra una sezione e l'altra della home:
 * chi ha appena visto lavori o metodo trova subito il tasto, senza tornare su.
 */
export function CtaVideochiamata({
  testo,
  posizione,
}: {
  testo: string;
  posizione: string;
}) {
  return (
    <aside
      className="border-y-2 border-ink bg-lime"
      aria-label="Prenota la videochiamata"
    >
      <Container className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:gap-8 lg:py-7">
        <p className="font-display text-[clamp(1.5rem,1rem+1.8vw,2.5rem)] uppercase leading-[0.95] text-ink">
          {testo}
        </p>
        <a
          href="#videochiamata"
          data-track="click_cta"
          data-track-posizione={posizione}
          className="inline-flex min-h-14 shrink-0 items-center justify-center gap-3 border-2 border-ink bg-ink px-6 font-display text-[19px] uppercase leading-none text-crema shadow-[5px_5px_0_var(--elettrico)] transition-transform hover:-translate-y-0.5 sm:text-[21px]"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden="true"
          >
            <path d="M2 5h8v6H2zM10 7l4-2v6l-4-2" />
          </svg>
          Prenota la videochiamata
        </a>
      </Container>
    </aside>
  );
}
