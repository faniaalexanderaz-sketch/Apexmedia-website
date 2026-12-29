import { PIEDE } from "@content/pacchetto-2027";
import { site } from "@/data/site";
import { inAnteprima } from "@/lib/pacchetto/anteprima";
import { CookieLink } from "./CookieLink";

/** 4.10 Piè di pagina: una riga sola. Nessun altro link: da questa pagina si esce solo prenotando. */
export function Piede() {
  // Finché la partita IVA è un segnaposto ("[DA INSERIRE]") sul sito pubblico non si mostra nulla: mai un numero inventato.
  // In anteprima il segnaposto si vede, così si ricorda che manca.
  const iva = PIEDE.partitaIva.includes("[DA") && !inAnteprima() ? "" : PIEDE.partitaIva;
  return (
    <footer data-footer className="su-scuro bg-ink pb-28 pt-7 text-crema lg:pb-7">
      <div className="mx-auto flex w-full max-w-[1480px] flex-wrap items-center gap-x-6 gap-y-1 px-5 text-[15px] sm:px-8 lg:px-12">
        <span className="font-semibold">{site.name}</span>
        <span>{site.city}</span>
        <a href={`mailto:${site.email}`} className="inline-flex min-h-12 items-center underline underline-offset-4" data-track="click_email" data-track-posizione="piede">
          {site.email}
        </a>
        <a href="/privacy" className="inline-flex min-h-12 items-center underline underline-offset-4">
          Privacy
        </a>
        <CookieLink />
        {iva && <span>Partita IVA {iva}</span>}
      </div>
    </footer>
  );
}
