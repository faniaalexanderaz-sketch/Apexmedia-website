import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { site } from "@/data/site";
import type { Giorno } from "@/lib/pacchetto/giorni";
import { PRENOTA } from "@content/pacchetto-2027";
import { Calendario } from "./Calendario";
import { Richiamata } from "./Richiamata";
import { Segnaposto } from "./Segnaposto";

type Props = {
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
 * 4.9 Prenotazione: dove portano tutti i tasti della pagina. Fondo giallo, a sinistra il titolo,
 * a destra il calendario; sotto, per chi preferisce, "vi chiamiamo noi" con tre campi.
 */
export function Prenotazione({ giorni, mostra = "tutto", as: Titolo = "h2" }: Props) {
  const calendario = mostra !== "richiamata";
  const richiamata = mostra !== "calendario";
  return (
    <section id="prenota" aria-labelledby="p27-prenota" className="scroll-mt-[var(--nav-h)] bg-giallo py-16 text-ink lg:py-24">
      <Container>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-[calc(var(--nav-h)+32px)]">
            <Titolo id="p27-prenota" className="p27-h2" data-entra="sx">
              {calendario ? PRENOTA.titolo : PRENOTA.richiamata}
              {calendario && (
                <span className="mt-5 block max-w-[30ch] font-sans text-[19px] font-medium normal-case leading-snug tracking-normal lg:text-[22px]">
                  {PRENOTA.testo}
                </span>
              )}
              {!calendario && (
                <span className="mt-5 block max-w-[30ch] font-sans text-[19px] font-medium normal-case leading-snug tracking-normal lg:text-[22px]">
                  Lasciaci il numero: ti chiamiamo entro 24 ore e in {PRENOTA.durataMinuti} minuti capiamo se fa per te.
                </span>
              )}
            </Titolo>
            {/* Foto vera di chi risponde alla videocall. Finché manca, lo spazio si vede solo in anteprima. */}
            {calendario &&
              (PRENOTA.foto.src ? (
                <figure className="p27-pren-foto">
                  <Image src={PRENOTA.foto.src} width={PRENOTA.foto.width} height={PRENOTA.foto.height} alt={PRENOTA.foto.alt} sizes="(min-width: 1024px) 34vw, 90vw" loading="lazy" />
                </figure>
              ) : (
                <Segnaposto cosa="Foto vera di Alex e Federico (orizzontale, anche dal telefono)" className="p27-pren-foto" />
              ))}
            </div>
          </div>

          <div className="lg:col-span-7">
            {calendario && <p className="mb-5 font-display text-[clamp(28px,1rem+2.2vw,50px)] uppercase leading-none">{PRENOTA.sopra}</p>}
            {calendario && <Calendario giorni={giorni} />}

            {richiamata && (
              <div className={calendario ? "mt-10 border-t-2 border-ink pt-8" : "p27-scheda p-5 sm:p-8"}>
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
        </div>
      </Container>
    </section>
  );
}
