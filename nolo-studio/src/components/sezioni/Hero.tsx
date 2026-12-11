import { getImageProps } from "next/image";
import { preload } from "react-dom";
import Logo from "../Logo";
import Titolo, { ConRosso } from "../Titolo";
import { BottonePrenota, Freccia } from "../Prenota";
import { BottoneWhatsApp } from "../WhatsApp";
import { Spunta } from "../Spunta";
import TelefonoRate from "../effetti/TelefonoRate";
import BaglioreSegue from "../effetti/BaglioreSegue";
import { HERO, TITOLI_HERO } from "@/lib/offerta";

const variante = (process.env.NEXT_PUBLIC_TITOLO_HERO || "a").toLowerCase() as keyof typeof TITOLI_HERO;
const TITOLO = TITOLI_HERO[variante] ?? TITOLI_HERO.a;

export default function Hero() {
  const alt = "Postazione di lavoro al buio con computer e portatile che mostrano siti fatti da Nolo Studio";
  const comune = { alt, sizes: "100vw", quality: 75 };
  const {
    props: { srcSet: srcDesktop },
  } = getImageProps({ ...comune, src: "/img/hero-desktop.webp", width: 1360, height: 765 });
  const {
    props: { srcSet: srcMobile, ...img },
  } = getImageProps({ ...comune, src: "/img/hero-mobile.webp", width: 908, height: 1136, priority: true });
  // La foto è l'elemento più grande della prima schermata: il browser la chiede subito, solo nella versione giusta
  preload(img.src, { as: "image", imageSrcSet: srcMobile, imageSizes: "100vw", fetchPriority: "high", media: "(max-width: 767px)" } as Parameters<typeof preload>[1]);
  preload(srcDesktop!.split(" ")[0], { as: "image", imageSrcSet: srcDesktop, imageSizes: "100vw", fetchPriority: "high", media: "(min-width: 768px)" } as Parameters<typeof preload>[1]);

  return (
    <section id="inizio" className="relative overflow-hidden pt-[calc(var(--barra)+28px)] md:pt-[calc(var(--barra)+40px)]">
      <BaglioreSegue />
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

      <div className="wrap relative z-10 -mt-16 grid grid-cols-1 gap-8 pb-16 md:-mt-28 md:grid-cols-[1.12fr_1fr] md:gap-x-16 md:gap-y-8 md:pb-24 lg:gap-x-24">
        <div className="min-w-0 md:col-start-1">
          <span className="trattino" />
          <Titolo
            as="h2"
            righe={TITOLO}
            lettere
            className="mt-6 text-[clamp(40px,11.4vw,128px)] md:text-[clamp(52px,5.3vw,96px)]"
            ritardo={0.35}
          />
        </div>

        {/* Il gancio: telefono col cartellino "a rate" + i 3 numeri */}
        <div className="grid min-w-0 grid-cols-[0.95fr_1fr] items-center gap-5 md:col-start-2 md:row-span-4 md:row-start-1 md:gap-8" data-hero style={{ "--r": "0.5s" } as React.CSSProperties}>
          <TelefonoRate className="w-full max-w-[250px]" />
          <dl className="flex flex-col divide-y divide-white/10">
            {HERO.numeri.map((n) => (
              <div key={n.etichetta} className="py-3 md:py-4">
                <dd className="titolo largo rosso whitespace-nowrap text-[clamp(30px,8.4vw,52px)] leading-none">
                  {n.prima}
                  <span data-conta={n.valore}>{n.valore}</span>
                  <span className="text-[0.55em]">{n.dopo}</span>
                </dd>
                <dt className="mt-1.5 text-[10px] font-bold uppercase leading-snug tracking-[0.2em] text-cenere md:text-[12px]">{n.etichetta}</dt>
              </div>
            ))}
          </dl>
        </div>

        <p className="testo text-[18px] leading-relaxed text-cenere md:col-start-1 md:text-[20px]" data-hero style={{ "--r": "0.7s" } as React.CSSProperties}>
          <ConRosso testo={HERO.sottotitolo} />
        </p>

        <div className="flex flex-col gap-3 md:col-start-1" data-hero style={{ "--r": "0.85s" } as React.CSSProperties}>
          <BottonePrenota origine="hero" id="cta-hero" className="w-full !min-h-[62px] !text-[18px]" />
          <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
            <a href="#calcolatore" className="btn btn-scuro !min-h-[54px] !px-5 !text-[16px]" data-magnete>
              <span className="icona-tonda !h-7 !w-7">
                <Freccia className="rotate-90 scale-75" />
              </span>
              {HERO.ctaCalcolatore}
            </a>
            <BottoneWhatsApp origine="hero" testo={HERO.ctaWhatsApp} className="!min-h-[54px] !px-5 !text-[16px]" />
          </div>
          <ul className="mt-2 flex flex-wrap gap-2" aria-label="Le garanzie">
            {HERO.pillole.map((t) => (
              <li key={t} className="flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-2 text-[13px] font-bold md:text-[14px]">
                <Spunta className="!mt-0 h-4 w-4" />
                {t}
              </li>
            ))}
          </ul>
        </div>

        <p className="testo text-[16px] leading-relaxed text-cenere md:col-start-1" data-hero style={{ "--r": "1s" } as React.CSSProperties}>
          <ConRosso testo={HERO.paragrafo} />
        </p>
      </div>
    </section>
  );
}
