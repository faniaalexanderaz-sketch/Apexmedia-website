import { getImageProps } from "next/image";
import { SITO } from "@/lib/site";
import { Link } from "../motion/TransitionLink";
import { IconaFreccia } from "../ui/Icone";
import { Lettere } from "./Lettere";
import { Tilt3D } from "../motion/Tilt3D";

const ALT = "Latta di caviale AURUM NOIR aperta sul ghiaccio, con cucchiaino in madreperla";

/**
 * Hero fotografico: una sola immagine (diversa per telefono e computer) caricata per prima.
 * Niente 3D né video: la pagina è leggibile e cliccabile subito.
 */
function FotoHero() {
  const comuni = { alt: ALT, fetchPriority: "high" as const, loading: "eager" as const, quality: 80 };
  const {
    props: { srcSet: computer },
  } = getImageProps({ ...comuni, src: "/foto/hero.webp", width: 2048, height: 1360, sizes: "100vw" });
  const {
    props: { srcSet: telefono, ...resto },
  } = getImageProps({ ...comuni, src: "/foto/hero-mobile.webp", width: 1792, height: 2240, sizes: "100vw" });
  return (
    <picture>
      <source media="(min-width: 1024px)" srcSet={computer} />
      <source media="(max-width: 1023px)" srcSet={telefono} />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt arriva da getImageProps */}
      <img {...resto} className="absolute inset-0 h-full w-full object-cover object-[50%_70%] lg:object-[60%_50%]" />
    </picture>
  );
}

export function Hero() {
  return (
    <section className="relative isolate flex min-h-[100svh] overflow-hidden lg:min-h-[720px]" aria-labelledby="hero-titolo">
      <div className="absolute inset-0 -z-10 overflow-hidden lg:left-[26%]" data-hero-foto>
        <Tilt3D className="absolute inset-y-[-3%] left-0 right-[-3%]" gradi={3.5} riflesso={false} globale>
          <FotoHero />
        </Tilt3D>
        {/* leggibilità: scuro in alto e in basso sul telefono, a sinistra sul computer */}
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,10,11,0.9)_0%,rgba(10,10,11,0.35)_34%,rgba(10,10,11,0.15)_52%,rgba(10,10,11,0.92)_82%,#0A0A0B_100%)] lg:bg-[linear-gradient(90deg,#0A0A0B_0%,rgba(10,10,11,0.75)_14%,rgba(10,10,11,0.1)_42%,transparent_70%),linear-gradient(0deg,#0A0A0B_0%,transparent_22%)]" />
      </div>
      <div className="wrap relative flex w-full flex-col justify-between pt-[calc(var(--header-h)+28px)] pb-10 lg:justify-center lg:pt-[calc(var(--header-h)+40px)] lg:pb-16">
        <div className="relative z-10 lg:max-w-[60rem]">
          <p className="firma entra mb-2 text-[clamp(2rem,2.8vw,2.7rem)]" style={{ "--ritardo-entra": "0.1s" } as React.CSSProperties}>
            Maison de l&apos;Exceptionnel
          </p>
          <div id="hero-titolo">
            <Lettere
              className="titolo text-[clamp(3.3rem,6.1vw,7.3rem)] lg:[&_.incisa]:whitespace-nowrap"
              righe={[[{ t: "L'oro nero.", em: true }], [{ t: "E tutto ciò che merita", incisa: true }], [{ t: "di stargli accanto." }]]}
            />
          </div>
          <p className="entra mt-7 hidden max-w-[34rem] text-lg leading-relaxed text-avorio/85 lg:block">{SITO.sottotitolo}</p>
        </div>
        <div className="relative z-10">
          <p className="entra max-w-[34rem] text-[16px] leading-relaxed text-avorio/85 lg:hidden">{SITO.sottotitolo}</p>
          <div className="entra mt-7 flex flex-wrap items-center gap-x-8 gap-y-5 lg:mt-9" style={{ "--ritardo-entra": "0.6s" } as React.CSSProperties}>
            <Link href="/boutique/caviale" className="cta cta-oro" data-magnetico="0.25">
              Scopri l&apos;Oro Nero
            </Link>
            <Link href="/regali-aziendali" className="group inline-flex min-h-11 items-center gap-3 text-[12px] font-semibold tracking-[0.2em] text-perla uppercase">
              Regali su misura
              <IconaFreccia className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
      <div className="pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 lg:flex" aria-hidden="true">
        <span className="etichetta text-cenere">Scorri</span>
        <span className="h-10 w-px bg-gradient-to-b from-aurum to-transparent" />
      </div>
    </section>
  );
}
