import Image from "next/image";
import { FOTO_HERO } from "@data/foto";
import { TESTI } from "@data/testi";
import type { Serata } from "@/lib/serate";
import { D } from "./Doppio";
import { ContoAllaRovescia, CtaHero, StatoMobile } from "./HeroVivo";

const T = TESTI.hero;

function Righe({ righe }: { righe: readonly string[] }) {
  return (
    <>
      {righe.map((r, i) => (
        <span className="riga" key={i}>
          <span className="riga-in">{r}</span>{" "}
        </span>
      ))}
    </>
  );
}

export function Hero({ serate }: { serate: Serata[] }) {
  return (
    <section className="hero" aria-labelledby="hero-titolo">
      <div className="hero-testo">
        <StatoMobile />
        <p className="occhiello"><D v={T.occhiello} /></p>
        <h1 id="hero-titolo" className="hero-titolo titolo" data-hero-titolo>
          <span className="g"><Righe righe={T.titolo.giorno} /></span>
          <span className="n"><Righe righe={T.titolo.notte} /></span>
        </h1>
        <p className="hero-sotto"><D v={T.testo} /></p>
        <CtaHero />
        <div className="n">
          <ContoAllaRovescia iniziali={serate} />
        </div>
      </div>

      <figure className="hero-foto">
        <div className="foto hero-foto-cornice">
          {(["giorno", "notte"] as const).map((m) => (
            <Image
              key={m}
              className={m === "giorno" ? "g" : "n"}
              src={FOTO_HERO[m].src}
              alt={FOTO_HERO[m].alt}
              fill
              loading="eager"
              sizes="(max-width: 760px) 92vw, 46vw"
              quality={70}
            />
          ))}
          {/* la scheggia: un pezzo della stessa foto spostato, come visto attraverso un vetro rotto */}
          <div className="scheggia" aria-hidden="true">
            {(["giorno", "notte"] as const).map((m) => (
              <Image key={m} className={m === "giorno" ? "g" : "n"} src={FOTO_HERO[m].src} alt="" fill sizes="(max-width: 760px) 92vw, 46vw" quality={70} />
            ))}
          </div>
        </div>
        <svg className="hero-luci" viewBox="0 0 400 500" preserveAspectRatio="none" aria-hidden="true">
          <path data-luce-subito pathLength={1} d="M250 -10 L214 120 L262 188 L180 340 L226 520" />
          <path data-luce-subito pathLength={1} d="M214 120 L120 150" />
          <path data-luce-subito pathLength={1} d="M262 188 L410 230" />
        </svg>
        <figcaption className="hero-didascalia">
          <D v={{ giorno: "Bancone, ore 7:40", notte: "Console, sabato, ore 1:10" }} />
        </figcaption>
      </figure>
    </section>
  );
}
