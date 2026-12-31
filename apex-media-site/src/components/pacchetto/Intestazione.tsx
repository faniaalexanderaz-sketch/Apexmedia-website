import { ApexLogoMark } from "@/components/ui/Logo";
import { striscia, type Prezzi } from "@content/pacchetto-2027";

type Props = {
  p: Prezzi;
  /** Dove porta "Prenota la videochiamata": #prenota nella landing, la pagina /prenota altrove */
  prenota: string;
  lavori: string;
  /** Senza tasti nella pagina di conferma: lì non c'è più nulla da prenotare */
  tasti?: boolean;
};

/**
 * Striscia con l'offerta e intestazione della landing: logo a sinistra (NON cliccabile, qui non si esce dalla pagina),
 * a destra solo due tasti. Sul computer resta in alto mentre scorri, così "Prenota la videochiamata" è sempre a portata.
 */
export function Intestazione({ p, prenota, lavori, tasti = true }: Props) {
  return (
    <>
      <p className="p27-striscia">{striscia(p)}</p>
      <header className="p27-testa">
        <div className="mx-auto flex h-14 w-full max-w-[1480px] items-center justify-between gap-3 px-4 sm:px-8 lg:h-16 lg:px-12">
          <p className="inline-flex items-center gap-2.5">
            <ApexLogoMark className="h-[26px] w-auto sm:h-[32px]" />
            <span className="logo-scritta whitespace-nowrap text-[13px] font-semibold leading-none tracking-[0.2em] sm:text-[16px]">
              APEX MEDIA
            </span>
          </p>
          {tasti && (
            <nav aria-label="Azioni" className="flex items-center gap-2 sm:gap-3">
              <a
                href={lavori}
                aria-label="Guarda i lavori"
                className="p27-tasto"
                data-stile="bordo"
                data-misura="piccolo"
                data-track="guarda_lavori"
                data-track-posizione="intestazione"
              >
                <span className="sm:hidden">Lavori</span>
                <span className="hidden sm:inline">Guarda i lavori</span>
              </a>
              <a
                href={prenota}
                aria-label="Prenota la videochiamata"
                className="p27-tasto"
                data-stile="pieno"
                data-misura="piccolo"
                data-track="click_cta"
                data-track-posizione="intestazione"
              >
                <span className="sm:hidden">Prenota</span>
                <span className="hidden sm:inline">Prenota la videochiamata</span>
              </a>
            </nav>
          )}
        </div>
      </header>
    </>
  );
}
