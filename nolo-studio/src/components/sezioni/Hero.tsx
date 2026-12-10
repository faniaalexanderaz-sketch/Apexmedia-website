import { getImageProps } from "next/image";
import Logo from "../Logo";
import Titolo, { ConRosso } from "../Titolo";
import { BottonePrenota, Freccia } from "../Prenota";
import { HERO, TITOLI_HERO } from "@/lib/offerta";

const variante = (process.env.NEXT_PUBLIC_TITOLO_HERO || "a").toLowerCase() as keyof typeof TITOLI_HERO;
const TITOLO = TITOLI_HERO[variante] ?? TITOLI_HERO.a;

export function RiquadroNumeri({ className = "" }: { className?: string }) {
  return (
    <dl className={`riquadro-rosso divide-y divide-white/10 px-6 md:px-8 ${className}`}>
      {HERO.numeri.map((n) => (
        <div key={n.etichetta} className="flex items-center justify-between gap-4 py-5 md:py-6">
          <dt className="sr-only">{n.etichetta}</dt>
          <dd className="titolo largo rosso whitespace-nowrap text-[clamp(30px,8.6vw,44px)] leading-none">
            {n.prima}
            <span data-conta={n.valore}>{n.valore}</span>
            <span className="text-[0.62em]">{n.dopo}</span>
          </dd>
          <dd aria-hidden="true" className="text-right text-[11px] font-bold uppercase leading-snug tracking-[0.2em] text-cenere md:text-[12px]">
            {n.etichetta}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default function Hero() {
  const alt = "Postazione di lavoro al buio con computer e portatile che mostrano siti fatti da Nolo Studio";
  const comune = { alt, sizes: "100vw", quality: 75 };
  const {
    props: { srcSet: srcDesktop },
  } = getImageProps({ ...comune, src: "/img/hero-desktop.webp", width: 1360, height: 765 });
  const {
    props: { srcSet: srcMobile, ...img },
  } = getImageProps({ ...comune, src: "/img/hero-mobile.webp", width: 908, height: 1136, priority: true });

  return (
    <section id="inizio" className="relative overflow-hidden pt-[calc(var(--barra)+28px)] md:pt-[calc(var(--barra)+40px)]">
      {/* bagliori di fondo */}
      <div className="bagliore left-1/2 top-[4%] h-[340px] w-[120%] -translate-x-1/2 opacity-80 md:h-[520px] md:w-[1100px]" data-intro-alone />

      <div className="relative z-10 flex flex-col items-center text-center" data-intro>
        <p className="etichetta" data-intro-etichetta>
          {HERO.occhiello}
        </p>
        <h1 className="sr-only">Nolo Studio: siti web, landing page e app a rate</h1>
        <div className="logo-alone mt-4 w-[calc(100%-24px)] max-w-[1180px] md:mt-6">
          <Logo className="block h-auto w-full overflow-visible" id="argento-hero" />
        </div>
        <p className="etichetta mt-4 text-[10px] tracking-[0.3em] md:mt-6 md:text-[13px]" data-intro-etichetta>
          {HERO.servizi.join(" | ")}
        </p>
      </div>

      {/* Foto: verticale sul telefono, larga sul computer. Sale sotto il logo e sfuma nel nero */}
      <div className="relative -mt-10 md:-mt-24">
        <div className="relative mx-auto max-w-[1440px] overflow-hidden [mask-image:linear-gradient(180deg,transparent_0%,#000_14%,#000_62%,transparent_100%)]">
          <picture>
            <source media="(min-width: 768px)" srcSet={srcDesktop} />
            <source srcSet={srcMobile} />
            {/* eslint-disable-next-line jsx-a11y/alt-text */}
            <img {...img} data-intro-foto className="block h-auto w-full" fetchPriority="high" />
          </picture>
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_100%,rgb(226_59_51/0.25),transparent_60%)]" />
        </div>
      </div>

      <div className="wrap relative z-10 -mt-16 grid grid-cols-1 gap-10 pb-20 md:-mt-28 md:grid-cols-[1.15fr_1fr] md:gap-16 md:pb-32 lg:gap-24">
        <div className="min-w-0">
          <span className="trattino" />
          <Titolo
            as="h2"
            righe={TITOLO}
            className="mt-6 text-[clamp(40px,11.4vw,128px)] md:text-[clamp(52px,5.3vw,96px)]"
            ritardo={0.5}
          />
        </div>
        <div className="flex min-w-0 flex-col gap-8 md:pt-6">
          <p className="testo text-[18px] leading-relaxed text-cenere md:text-[20px]" data-sale>
            <ConRosso testo={HERO.sottotitolo} />
          </p>
          <div data-sale>
            <RiquadroNumeri />
          </div>
          <p className="testo text-[17px] leading-relaxed text-cenere" data-sale>
            <ConRosso testo={HERO.paragrafo} />
          </p>
          <div className="flex flex-col gap-3 sm:flex-row" data-sale>
            <BottonePrenota origine="hero" id="cta-hero" className="w-full sm:flex-1" />
            <a href="#pacchetti" className="btn btn-scuro w-full sm:w-auto">
              <span className="icona-tonda">
                <Freccia className="rotate-90 scale-75" />
              </span>
              {HERO.ctaSecondaria}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
