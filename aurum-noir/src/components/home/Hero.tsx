import { SITO } from "@/lib/site";
import { Link } from "../motion/TransitionLink";
import { IconaFreccia } from "../ui/Icone";
import { HeroMedia } from "./HeroMedia";
import { Lettere } from "./Lettere";

export function Hero() {
  return (
    <section className="relative overflow-hidden lg:h-[100svh] lg:min-h-[720px]" aria-labelledby="hero-titolo">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(60%_55%_at_72%_48%,rgba(201,162,75,0.10),transparent_70%)]" />
      <div className="wrap relative grid h-full items-center gap-6 pt-[calc(var(--header-h)+56px)] pb-10 lg:grid-cols-12 lg:pt-[var(--header-h)] lg:pb-0">
        <div className="relative z-10 lg:col-span-7">
          <p className="etichetta entra mb-6 text-aurum" style={{ "--ritardo-entra": "0.1s" } as React.CSSProperties}>
            Maison de l&apos;Exceptionnel
          </p>
          <div id="hero-titolo">
            <Lettere
              className="titolo text-[clamp(2.9rem,5.5vw,6.6rem)]"
              righe={[[{ t: "L'oro nero.", em: true }], [{ t: "E tutto ciò che merita" }], [{ t: "di stargli accanto." }]]}
            />
          </div>
          <p className="entra mt-7 max-w-[34rem] text-[17px] leading-relaxed text-avorio/85 md:text-lg">{SITO.sottotitolo}</p>
          <div className="entra mt-9 flex flex-wrap items-center gap-x-8 gap-y-5" style={{ "--ritardo-entra": "1.05s" } as React.CSSProperties}>
            <Link href="/boutique/caviale" className="cta cta-oro" data-magnetico="0.25">
              Scopri l&apos;Oro Nero
            </Link>
            <Link href="/regali-aziendali" className="group inline-flex min-h-11 items-center gap-3 text-[12px] font-semibold tracking-[0.2em] text-perla uppercase">
              Regali su misura
              <IconaFreccia className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
        <div className="relative aspect-square w-full lg:absolute lg:top-0 lg:right-[-4vw] lg:h-full lg:w-[58%] lg:aspect-auto">
          <HeroMedia />
        </div>
      </div>
      <div className="pointer-events-none absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 lg:flex" aria-hidden="true">
        <span className="etichetta text-cenere">Scorri</span>
        <span className="h-10 w-px bg-gradient-to-b from-aurum to-transparent" />
      </div>
    </section>
  );
}
