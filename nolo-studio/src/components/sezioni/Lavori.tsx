"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { quandoVicino } from "@/lib/vicino";
import Titolo from "../Titolo";
import { BottonePrenota } from "../Prenota";
import { FILTRI_LAVORI, LAVORI, LAVORI_UI, type Lavoro } from "@/lib/offerta";
import { traccia } from "@/lib/traccia";

/**
 * Lavori. Computer: scorrimento orizzontale bloccato (pin). Telefono: swipe.
 * Dentro portatile e telefono disegnati la pagina intera scorre da sola (solo quando la scheda si vede).
 * Clic (o tocco lungo) sullo schermo: si apre a schermo intero.
 */
export default function Lavori() {
  const [filtro, setFiltro] = useState<string>("tutti");
  const [aperto, setAperto] = useState<Lavoro | null>(null);
  const sezione = useRef<HTMLElement>(null);
  const binario = useRef<HTMLUListElement>(null);
  const lista = LAVORI.filter((l) => filtro === "tutti" || l.categorie.includes(filtro));

  // Schermi vivi solo quando si vedono
  useEffect(() => {
    const o = new IntersectionObserver((voci) => voci.forEach((v) => v.target.classList.toggle("vivo", v.isIntersecting)), { threshold: 0.35 });
    binario.current?.querySelectorAll("[data-lavoro]").forEach((el) => o.observe(el));
    return () => o.disconnect();
  }, [filtro]);

  // Computer: pin e scorrimento orizzontale
  useEffect(() => {
    let annulla = () => {};
    let fermo = false;
    // GSAP solo quando la sezione si avvicina: la pagina parte più leggera
    const stacca = sezione.current ? quandoVicino(sezione.current, async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")]);
      if (fermo || !sezione.current || !binario.current) return;
      gsap.registerPlugin(ScrollTrigger);
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const b = binario.current!;
        const distanza = () => Math.max(0, b.scrollWidth - window.innerWidth);
        const tw = gsap.to(b, {
          x: () => -distanza(),
          ease: "none",
          scrollTrigger: {
            trigger: sezione.current,
            start: "top top",
            end: () => `+=${distanza()}`,
            pin: true,
            scrub: 0.6,
            invalidateOnRefresh: true,
          },
        });
        return () => {
          tw.scrollTrigger?.kill();
          tw.kill();
          gsap.set(b, { clearProps: "transform" });
        };
      });
      annulla = () => mm.revert();
    }) : () => {};
    return () => {
      fermo = true;
      stacca();
      annulla();
    };
  }, []);

  // Al cambio filtro la lunghezza cambia: ricalcola il pin
  const primo = useRef(true);
  useEffect(() => {
    if (primo.current) {
      primo.current = false;
      return;
    }
    import("gsap/ScrollTrigger").then(({ ScrollTrigger }) => ScrollTrigger.refresh());
  }, [filtro]);

  function scegli(id: string) {
    setFiltro(id);
    traccia("FiltroLavori", { filtro: id });
  }

  return (
    <section ref={sezione} id="lavori" className="relative overflow-hidden py-[clamp(88px,12vw,140px)] lg:flex lg:min-h-[100svh] lg:flex-col lg:justify-center lg:py-[calc(var(--barra)+28px)]" aria-labelledby="lavori-t">
      <div className="wrap">
        <p className="etichetta sinistra">Lavori</p>
        <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <Titolo id="lavori-t" righe={[{ t: "Siti veri." }, { t: "Attività vere.", rosso: "vere", larga: true }]} className="text-[clamp(44px,11vw,104px)] lg:text-[clamp(48px,5vw,84px)]" />
          <div role="group" aria-label="Filtra i lavori" className="flex flex-wrap gap-2">
            {FILTRI_LAVORI.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filtro === f.id}
                onClick={() => scegli(f.id)}
                className={`min-h-11 rounded-full border px-4 text-[14px] font-bold transition ${
                  filtro === f.id ? "border-rosso bg-rosso text-white shadow-[0_0_18px_rgb(226_59_51/0.6)]" : "border-white/15 bg-white/[0.04] text-cenere hover:text-white"
                }`}
              >
                {f.t}
              </button>
            ))}
          </div>
        </div>
      </div>

      <ul
        ref={binario}
        className="scorri mt-10 gap-5 px-[max(16px,calc((100vw-var(--wrap))/2))] pb-4 lg:mt-12 lg:gap-8 lg:overflow-visible lg:will-change-transform"
        aria-label="Lavori"
      >
        {lista.map((l) => (
          <Scheda key={l.id} l={l} apri={() => setAperto(l)} />
        ))}
      </ul>

      {aperto && <SchermoIntero l={aperto} chiudi={() => setAperto(null)} />}
    </section>
  );
}

function Schermo({ l, tipo, sizes }: { l: Lavoro; tipo: "desk" | "mob"; sizes: string }) {
  if (l.lunga) {
    // Pagina intera: scorre da sola dentro lo schermo
    return (
      <div className="schermo-lungo">
        <Image
          src={`/lavori/${l.id}-${tipo}-lunga.webp`}
          alt={`Il sito di ${l.nome} su ${tipo === "desk" ? "computer" : "telefono"}`}
          width={tipo === "desk" ? 640 : 300}
          height={tipo === "desk" ? 3840 : 2700}
          sizes={sizes}
          className="block h-auto w-full"
          loading="lazy"
          unoptimized
        />
      </div>
    );
  }
  return (
    <Image
      src={`/lavori/${l.id}-${tipo}.webp`}
      alt={`Il sito di ${l.nome} su ${tipo === "desk" ? "computer" : "telefono"}`}
      fill
      sizes={sizes}
      className="object-cover object-top"
      loading="lazy"
    />
  );
}

function Scheda({ l, apri }: { l: Lavoro; apri: () => void }) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Tocco lungo sul telefono: apre a schermo intero
  const giu = () => {
    timer.current = setTimeout(apri, 550);
  };
  const su = () => {
    if (timer.current) clearTimeout(timer.current);
  };
  return (
    <li data-lavoro className="w-[86vw] max-w-[620px] motion-safe:animate-[entra_.5s_cubic-bezier(.22,1,.36,1)] lg:w-[min(620px,44vw)]">
      <button
        type="button"
        onClick={apri}
        onPointerDown={giu}
        onPointerUp={su}
        onPointerLeave={su}
        onPointerCancel={su}
        onContextMenu={(e) => e.preventDefault()}
        className="group relative block w-full pb-6 pr-[16%] text-left [-webkit-touch-callout:none]"
        aria-label={`${l.nome}: ${LAVORI_UI.apri}`}
        data-cursore="Apri"
      >
        <div className="portatile transition-transform duration-500 group-hover:-translate-y-1">
          <div className="portatile-schermo">
            <div>
              <Schermo l={l} tipo="desk" sizes="(min-width: 1024px) 520px, 72vw" />
            </div>
          </div>
          <div className="portatile-base" />
        </div>
        <div className="telefono absolute bottom-0 right-0 w-[24%]">
          <div>
            <Schermo l={l} tipo="mob" sizes="150px" />
          </div>
        </div>
      </button>
      <div className="mt-5 border-t border-white/10 pt-4">
        <div className="flex items-baseline justify-between gap-4">
          <div>
            <p className="text-[20px] font-bold">{l.nome}</p>
            <p className="text-[13px] font-bold uppercase tracking-[0.2em] text-rosso">{l.tipo}</p>
          </div>
          {l.url && (
            <a href={l.url} target="_blank" rel="noopener" className="flex-none text-[15px] text-cenere underline underline-offset-4 hover:text-white">
              {LAVORI_UI.guarda}
            </a>
          )}
        </div>
        <BottonePrenota origine={`lavori-${l.id}`} testo={LAVORI_UI.neVoglio} className="btn-piccolo mt-4 !min-h-12 !px-5 !text-[15px]" />
      </div>
    </li>
  );
}

function SchermoIntero({ l, chiudi }: { l: Lavoro; chiudi: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const html = document.documentElement;
    html.style.overflow = "hidden";
    const esc = (e: KeyboardEvent) => e.key === "Escape" && chiudi();
    window.addEventListener("keydown", esc);
    box.current?.querySelector<HTMLElement>("button")?.focus();
    return () => {
      html.style.overflow = "";
      window.removeEventListener("keydown", esc);
    };
  }, [chiudi]);
  const desk = l.lunga ? `/lavori/${l.id}-desk-lunga.webp` : `/lavori/${l.id}-desk.webp`;
  const mob = l.lunga ? `/lavori/${l.id}-mob-lunga.webp` : `/lavori/${l.id}-mob.webp`;
  return (
    <div ref={box} role="dialog" aria-modal="true" aria-label={l.nome} className="fixed inset-0 z-[96] flex flex-col bg-notte/[0.97] backdrop-blur-md motion-safe:animate-[entra_.3s_ease-out]" data-lenis-prevent>
      <div className="wrap flex min-h-[72px] items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="truncate text-[18px] font-bold">{l.nome}</p>
          <p className="text-[12px] font-bold uppercase tracking-[0.2em] text-rosso">{l.tipo}</p>
        </div>
        <button type="button" onClick={chiudi} aria-label={LAVORI_UI.chiudi} className="grid h-11 w-11 flex-none place-items-center rounded-full border border-white/15">
          <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
            <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>
      <div className="wrap flex min-h-0 flex-1 gap-6 pb-4">
        <div className="hidden min-h-0 flex-1 overflow-y-auto rounded-2xl border border-white/10 md:block">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={desk} alt={`Il sito di ${l.nome} su computer`} className="block w-full" />
        </div>
        <div className="mx-auto min-h-0 w-full max-w-[340px] overflow-y-auto rounded-[28px] border border-white/10 md:w-[300px] md:flex-none">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={mob} alt={`Il sito di ${l.nome} su telefono`} className="block w-full" />
        </div>
      </div>
      <div className="wrap flex flex-col gap-3 pb-[max(16px,env(safe-area-inset-bottom))] sm:flex-row">
        <BottonePrenota origine={`lavori-aperto-${l.id}`} testo={LAVORI_UI.neVoglio} className="w-full sm:flex-1" />
        {l.url && (
          <a href={l.url} target="_blank" rel="noopener" className="btn btn-scuro w-full sm:w-auto">
            {LAVORI_UI.guarda}
          </a>
        )}
      </div>
    </div>
  );
}
