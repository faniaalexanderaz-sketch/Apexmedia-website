import { Container } from "@/components/ui/Container";
import { CHIUSURA, TESTO_BOTTONE } from "@content/pacchetto-2027";

/** Ultima fascia prima del piè di pagina: lo stesso bottone di tutta la pagina. */
export function Chiusura({ prenota }: { prenota: string }) {
  return (
    <section aria-labelledby="p27-chiusura" className="border-t-2 border-ink bg-giallo py-14 text-ink lg:py-20">
      <Container className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
        <div>
          <h2 id="p27-chiusura" className="p27-h2">
            {CHIUSURA.titolo}
          </h2>
          <p className="mt-4 max-w-[36ch] text-[19px] font-medium leading-snug lg:text-[22px]">{CHIUSURA.testo}</p>
        </div>
        <a href={prenota} className="p27-tasto w-full shrink-0 sm:w-auto" data-stile="pieno" data-track="click_cta" data-track-posizione="fondo" style={{ "--tasto": "var(--ink)", "--tasto-testo": "#fff", "--tasto-ombra": "transparent" } as React.CSSProperties}>
          {TESTO_BOTTONE}
        </a>
      </Container>
    </section>
  );
}
