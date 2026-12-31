import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { site } from "@/data/site";
import type { Giorno } from "@/lib/pacchetto/giorni";
import { PRENOTA } from "@content/pacchetto-2027";
import { Prenota } from "@/components/prenota/Prenota";
import { Richiamata } from "./Richiamata";
import { Segnaposto } from "./Segnaposto";

type Props = {
  oggi: string;
  giorni: Giorno[];
  /** "tutto" nella landing; "calendario" e "richiamata" nelle due pagine dei sitelink */
  mostra?: "tutto" | "calendario" | "richiamata";
  as?: "h1" | "h2";
};

function Informativa() {
  return (
    <p className="mt-5 text-[15px] font-medium leading-snug">
      {PRENOTA.informativa}{" "}
      <a href="/privacy" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
        Informativa sulla privacy
      </a>
    </p>
  );
}

/**
 * 4.9 Prenotazione: dove portano tutti i tasti della pagina. Fondo giallo, titolo, poi lo stesso pannello della home
 * a tutta larghezza; sotto, per chi preferisce, "vi chiamiamo noi" con tre campi.
 */
export function Prenotazione({ oggi, giorni, mostra = "tutto", as: Titolo = "h2" }: Props) {
  const calendario = mostra !== "richiamata";
  const richiamata = mostra !== "calendario";
  return (
    <section id="prenota" aria-labelledby="p27-prenota" className="scroll-mt-[var(--nav-h)] bg-giallo py-16 text-ink lg:py-24">
      <Container className="max-w-[1276px]! max-sm:px-3!">
        <div className="max-sm:px-2">
          <Titolo id="p27-prenota" className="p27-h2" data-entra="sx">
            {calendario ? PRENOTA.titolo : PRENOTA.richiamata}
          </Titolo>
          <p className="mb-8 mt-5 max-w-[60ch] text-[18px] font-medium leading-snug lg:text-[22px]">
            {calendario ? PRENOTA.testo : `Lasciaci il numero: ti chiamiamo entro 24 ore e in ${PRENOTA.durataMinuti} minuti capiamo se fa per te.`}
          </p>
        </div>
        {/* Foto vera di chi risponde alla videochiamata. Finché manca, lo spazio si vede solo in anteprima. */}
        {calendario &&
          (PRENOTA.foto.src ? (
            <figure className="p27-pren-foto">
              <Image src={PRENOTA.foto.src} width={PRENOTA.foto.width} height={PRENOTA.foto.height} alt={PRENOTA.foto.alt} sizes="(min-width: 1024px) 34vw, 90vw" loading="lazy" />
            </figure>
          ) : (
            <Segnaposto cosa="Foto vera di Alex e Federico (orizzontale, anche dal telefono)" className="p27-pren-foto" />
          ))}

        {calendario && <Prenota oggi={oggi} riserva={giorni} pagina="landing" />}

        <div className="max-sm:px-2">
          {richiamata && (
            <div className={calendario ? "mt-12 border-t-2 border-ink pt-8" : "p27-scheda p-5 sm:p-8"}>
              {calendario && <h3 className="font-display text-[clamp(26px,1rem+1.8vw,40px)] uppercase leading-none">{PRENOTA.richiamata}</h3>}
              <Richiamata className={calendario ? "mt-5" : ""} />
            </div>
          )}

          <Informativa />
          <p className="text-[15px] font-medium leading-snug">
            Oppure chiama tu:{" "}
            <a href={`tel:+${site.whatsappNumber}`} className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4" data-track="click_telefono" data-track-posizione="prenotazione">
              {site.whatsappDisplay}
            </a>
          </p>
        </div>
      </Container>
    </section>
  );
}
