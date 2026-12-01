"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { POSE, S, decidiQualita, type Qualita } from "./stato";
import Fiducia from "@/components/Fiducia";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);
// sul telefono la barra di Safari che entra/esce non deve ricalcolare tutto (causa scatti)
ScrollTrigger.config({ ignoreMobileResize: true });

// la scena 3D arriva dopo: titolo e pulsante sono già lì
const Scena = dynamic(() => import("./Scena"), { ssr: false });

type Finestra = Window & { __ybdPasso?: (ms: number) => void; __ybd?: Record<string, unknown> };

/** Durate in "vh di scroll": la timeline 3D ha la stessa lunghezza della pagina. */
const T = { totale: 900 };

export default function Esperienza() {
  const radice = useRef<HTMLDivElement>(null);
  const [qualita, setQualita] = useState<Qualita | null>(null);
  const [pronta, setPronta] = useState(false);

  // qualità decisa una volta sola all'apertura
  useEffect(() => {
    const q = decidiQualita();
    S.qualita = q;
    S.ridotto = matchMedia("(prefers-reduced-motion: reduce)").matches;
    S.cattura = new URLSearchParams(location.search).has("cattura");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQualita(q);
  }, []);

  useGSAP(
    () => {
      if (!qualita) return;
      const w = window as Finestra;

      // ---- Lenis + ScrollTrigger + rendering nello stesso ciclo (ticker di GSAP) ----
      const lenis = new Lenis({ autoRaf: false, lerp: S.cattura ? 1 : 0.1, smoothWheel: !S.ridotto });
      lenis.on("scroll", ScrollTrigger.update);
      const passo = (secondi: number) => {
        lenis.raf(secondi * 1000);
        w.__ybdPasso?.(secondi * 1000);
      };
      gsap.ticker.add(passo);
      gsap.ticker.lagSmoothing(0);

      // ---- posa iniziale ----
      const [cx, cy, cz] = POSE.hero.c;
      const [tx, ty, tz] = POSE.hero.t;
      const [dxTel, dyTel] = POSE.hero.tel;
      Object.assign(S, { cx, cy, cz, tx, ty, tz, dxTel, dyTel, coperchio: 0, acceso: 0, schermo: 0, esplosione: 0, spirale: 0, fuoco: 0 });

      // ---- la timeline 3D guidata dallo scroll ----
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: "#esperienza",
          start: "top top",
          end: "bottom bottom",
          scrub: S.ridotto || !matchMedia("(pointer: coarse)").matches ? true : 0.35,
        },
      });
      const posa = (p: { c: readonly number[]; t: readonly number[]; tel: readonly number[] }) => ({
        cx: p.c[0], cy: p.c[1], cz: p.c[2], tx: p.t[0], ty: p.t[1], tz: p.t[2], dxTel: p.tel[0], dyTel: p.tel[1],
      });
      // 3. la camera scende sul laptop, il coperchio si apre, lo schermo si accende, la camera ci entra
      tl.to(S, { ...posa(POSE.laptop), duration: 130, ease: "power2.inOut" }, 0)
        .to(S, { coperchio: 1, duration: 120, ease: "power2.inOut" }, 30)
        .to(S, { fuoco: 1, duration: 60 }, 60)
        .to(S, { acceso: 1, duration: 40, ease: "steps(6)" }, 135)
        .to(S, { fuoco: 0, duration: 40 }, 160)
        .to(S, { schermo: 1, duration: 120, ease: "power2.in" }, 175)
        // 4. si esce dallo schermo: i telefoni si alzano e vanno a spirale
        .to(S, { ...posa(POSE.spiraleInizio), duration: 100, ease: "power2.inOut" }, 380)
        .to(S, { schermo: 0, duration: 90, ease: "power2.out" }, 400)
        .to(S, { esplosione: 1, duration: 190, ease: "power1.inOut" }, 430)
        .to(S, { ...posa(POSE.spiraleFine), spirale: 1, duration: 260, ease: "none" }, 600)
        .to({}, { duration: 40 }, 860);
      tl.duration(T.totale); // già in vh: 1 unità = 1 vh di scroll

      // ---- 1. apertura: buio → schermo che si accende → logo → studio (saltabile) ----
      const apertura = gsap.to(S, { intro: 1, duration: 1.6, ease: "power1.inOut", paused: true });
      const salta = () => apertura.progress(1);
      if (S.ridotto) S.intro = 1;
      else S.intro = 0.12;
      window.addEventListener("wheel", salta, { once: true, passive: true });
      window.addEventListener("touchstart", salta, { once: true, passive: true });
      window.addEventListener("keydown", salta, { once: true });

      // ---- titoli: lettere che salgono da una maschera, a ritmo con la camera ----
      const divisi: SplitText[] = [];
      gsap.utils.toArray<HTMLElement>("[data-lettere]").forEach((el) => {
        const sp = new SplitText(el, { type: "lines,chars", mask: "lines" });
        divisi.push(sp);
        gsap.from(sp.chars, {
          yPercent: 115,
          rotate: 6,
          stagger: 0.012,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top 88%", end: "top 45%", scrub: S.ridotto ? false : 0.4, toggleActions: "play none none none" },
        });
      });

      // ---- parallasse col mouse ----
      const muovi = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        S.px = (e.clientX / innerWidth) * 2 - 1;
        S.py = -((e.clientY / innerHeight) * 2 - 1);
      };
      window.addEventListener("pointermove", muovi);

      // per le registrazioni fotogramma per fotogramma
      w.__ybd = { S, lenis, tl, apertura, ScrollTrigger };
      (w.__ybd as Record<string, unknown>).avviaApertura = () => apertura.play();

      return () => {
        gsap.ticker.remove(passo);
        lenis.destroy();
        divisi.forEach((d) => d.revert());
        window.removeEventListener("pointermove", muovi);
        window.removeEventListener("wheel", salta);
        window.removeEventListener("touchstart", salta);
        window.removeEventListener("keydown", salta);
      };
    },
    { scope: radice, dependencies: [qualita] },
  );

  // quando la scena è pronta parte l'apertura (dal fotogramma dell'immagine statica)
  useEffect(() => {
    if (!pronta) return;
    const w = window as Finestra;
    if (!S.cattura) (w.__ybd?.avviaApertura as (() => void) | undefined)?.();
  }, [pronta]);

  const conScena = qualita && qualita !== "nessuna";

  return (
    <div ref={radice}>
      {/* lo sfondo: immagine renderizzata dalla scena, poi il canvas WebGL fisso dietro tutta la pagina */}
      <div className="fixed inset-x-0 top-0 -z-0 h-[100lvh]" aria-hidden="true">
        <picture>
          <source media="(max-aspect-ratio: 9/10)" srcSet="/3d/statica-tel.webp" />
          <img
            src="/3d/statica.webp"
            alt=""
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${pronta ? "opacity-0" : "opacity-100"}`}
            fetchPriority="high"
          />
        </picture>
        {conScena ? (
          <div className={`absolute inset-0 transition-opacity duration-500 ${pronta ? "opacity-100" : "opacity-0"}`}>
            <Scena qualita={qualita} onPronta={() => setPronta(true)} />
          </div>
        ) : null}
      </div>

      <div id="esperienza" className="relative z-10">
        {/* 2. HERO: testo HTML leggibile subito, la scena sta dietro */}
        <section className="relative flex h-[100svh] items-start pt-[92px] lg:items-center lg:pt-0">
          <div className="wrap">
            <div className="max-w-[640px]">
              <p className="occhiello text-lime">Video animati in abbonamento</p>
              <h1 className="titolo mt-5 text-[clamp(44px,6.6vw,96px)]">
                Video che fermano il pollice. <span className="text-lime">In 48 ore, a prezzo fisso.</span>
              </h1>
              <p className="mt-6 max-w-[44ch] text-[18px] text-fumo md:text-[20px]">
                Reels, TikTok e annunci per negozi, locali, app e professionisti. Un canone al mese, revisioni illimitate.
              </p>
              <div className="mt-8 hidden gap-3 sm:flex">
                <Link href="/prova" className="btn btn-lime !min-h-14 !px-7 !text-[17px]">
                  Prova il primo video a 49 € <span className="freccia" aria-hidden>→</span>
                </Link>
                <Link href="/prezzi" className="btn btn-linea !min-h-14 !px-7 !text-[17px]">
                  Guarda i prezzi
                </Link>
              </div>
              <Fiducia className="mt-8 hidden text-panna/90 lg:flex" />
            </div>
          </div>
        </section>

        {/* 3. il laptop si apre: spazio di scroll, la scena parla da sola */}
        <section className="h-[200vh]" aria-label="Il laptop si apre">
          <div className="sticky top-0 flex h-[100svh] items-end pb-24">
            <p className="wrap occhiello text-panna/70" data-lettere>
              Apri lo studio
            </p>
          </div>
        </section>

        {/* dentro lo schermo: il video è lo sfondo della sezione */}
        <section className="h-[200vh]">
          <div className="sticky top-0 flex h-[100svh] items-end bg-gradient-to-t from-ink/85 via-ink/20 to-transparent pb-[max(96px,12vh)]">
            <div className="wrap">
              <h2 className="titolo max-w-[13ch] text-[clamp(44px,7vw,104px)]" data-lettere>
                Video che fermano il pollice.
              </h2>
              <p className="mt-5 max-w-[46ch] text-[18px] text-panna/90 md:text-[20px]">
                Questo è un nostro video vero. Il tuo arriva in 48 ore, nello stile che scegli, pronto per Reels, TikTok e
                annunci.
              </p>
            </div>
          </div>
        </section>

        {/* 4. esplosione dei telefoni: il muro di video, in 3D */}
        <section className="h-[400vh]">
          <div className="sticky top-0 flex h-[100svh] items-start pt-[96px]">
            <div className="wrap">
              <h2 className="titolo max-w-[12ch] text-[clamp(40px,5.6vw,80px)]" data-lettere>
                Un video per ogni annuncio.
              </h2>
              <p className="mt-4 max-w-[36ch] text-[17px] text-fumo md:text-[19px]">
                Ristoranti, parrucchieri, negozi, app. Ogni telefono è un lavoro vero.
              </p>
            </div>
          </div>
        </section>

        <section className="flex h-[100svh] items-end pb-28">
          <div className="wrap">
            <h2 className="titolo max-w-[14ch] text-[clamp(44px,6.6vw,96px)]" data-lettere>
              Il prossimo è il tuo.
            </h2>
            <Link href="/prova" className="btn btn-lime mt-8 hidden !min-h-14 !px-7 !text-[17px] sm:inline-flex">
              Prova il primo video a 49 € <span className="freccia" aria-hidden>→</span>
            </Link>
          </div>
        </section>
      </div>

      {/* telefono: il pulsante resta sempre in basso, sopra la barra dell'iPhone */}
      <div className="fixed inset-x-0 bottom-0 z-40 bg-gradient-to-t from-ink via-ink/80 to-transparent px-4 pb-[max(14px,env(safe-area-inset-bottom))] pt-6 sm:hidden">
        <Link href="/prova" className="btn btn-lime w-full !min-h-14 !text-[17px]">
          Prova il primo video a 49 € <span className="freccia" aria-hidden>→</span>
        </Link>
      </div>
    </div>
  );
}
