"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Telefono } from "./Dispositivi";

gsap.registerPlugin(ScrollTrigger, useGSAP);

type Fase = {
  id: string;
  da: number;
  a: number;
  nome: string;
  breve: string;
  testo: string;
  punti?: { t: string; d: string }[];
  esempio: string;
  slug: string;
  colore: string;
};

/** La struttura di un reel da 30 secondi secondo il metodo YBD. */
const FASI: Fase[] = [
  {
    id: "hook",
    da: 0,
    a: 2,
    nome: "Triplo hook",
    breve: "0-2 s",
    testo:
      "Chi scorre decide in un attimo se fermarsi. Per questo il primo secondo lo agganciamo tre volte, nello stesso momento.",
    punti: [
      { t: "Hook visivo", d: "Qualcosa si muove già nel primo fotogramma: un oggetto che entra, un numero che scatta. Mai un logo fermo." },
      { t: "Hook scritto", d: "La promessa è scritta grande a schermo, perché molti guardano col volume a zero." },
      { t: "Hook parlato", d: "La prima frase detta o il primo suono confermano la scritta: occhi e orecchie ricevono lo stesso messaggio." },
    ],
    esempio: "«Il tuo menu è progettato per farti spendere di più.» Scritto, detto e mostrato insieme.",
    slug: "menu-ristorante",
    colore: "#D4FF3A",
  },
  {
    id: "promessa",
    da: 2,
    a: 5,
    nome: "La promessa",
    breve: "2-5 s",
    testo:
      "Subito dopo l'aggancio diciamo cosa ottiene chi resta fino alla fine. È il patto con chi guarda: se lo rispetti, guarda tutto.",
    esempio: "«Ti mostro i 3 trucchi, e il terzo lo usano quasi tutti i ristoranti.»",
    slug: "parrucchiere-prezzi",
    colore: "#FF5A4E",
  },
  {
    id: "loop",
    da: 5,
    a: 18,
    nome: "Sviluppo con open loop",
    breve: "5-18 s",
    testo:
      "A metà video apriamo una domanda e la chiudiamo solo alla fine. Il cervello vuole sapere come va a finire, quindi non scorre via. Intanto la scena cambia ogni 1-2 secondi, così l'occhio non si stacca.",
    punti: [
      { t: "Open loop", d: "Una frase che rimanda: «ma il punto vero arriva tra poco»." },
      { t: "Ritmo", d: "Cambio di inquadratura, numero, testo o colore ogni 1-2 secondi." },
    ],
    esempio: "«Il primo trucco lo conosci. Il secondo forse. Il terzo… ci arriviamo.»",
    slug: "incasso-bar",
    colore: "#B9A8FF",
  },
  {
    id: "payoff",
    da: 18,
    a: 25,
    nome: "Il payoff",
    breve: "18-25 s",
    testo:
      "Manteniamo la promessa: la risposta arriva chiara, con l'immagine più forte del video. È il momento che fa salvare e condividere il reel.",
    esempio: "Il terzo trucco, mostrato in grande, con il prezzo che cambia davanti agli occhi.",
    slug: "tessera-fedelta",
    colore: "#D4FF3A",
  },
  {
    id: "cta",
    da: 25,
    a: 28,
    nome: "Una sola azione",
    breve: "25-28 s",
    testo:
      "Alla fine una richiesta sola: prenota, scrivici, compra, seguici. Una, non tre. Grande, scritta e detta.",
    esempio: "«Prenota il tavolo dal link in bio.»",
    slug: "black-friday",
    colore: "#FF5A4E",
  },
  {
    id: "ritorno",
    da: 28,
    a: 30,
    nome: "Il loop finale",
    breve: "28-30 s",
    testo:
      "L'ultimo fotogramma si aggancia al primo: il video ricomincia senza che si veda lo stacco. Molti lo guardano due volte senza accorgersene, e per l'algoritmo è un segnale forte.",
    esempio: "L'ultima frase finisce dove inizia la prima: «…ed è per questo che il tuo menu è progettato…»",
    slug: "troppa-scelta",
    colore: "#B9A8FF",
  },
];


export default function Metodo() {
  const radice = useRef<HTMLDivElement>(null);
  const [attiva, setAttiva] = useState(0);

  // la fase al centro dello schermo decide il video nel telefono e la tacca accesa sulla barra
  useEffect(() => {
    const blocchi = Array.from(radice.current?.querySelectorAll<HTMLElement>("[data-fase]") ?? []);
    const io = new IntersectionObserver(
      (voci) => {
        for (const v of voci) if (v.isIntersecting) setAttiva(Number((v.target as HTMLElement).dataset.fase));
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    blocchi.forEach((b) => io.observe(b));
    return () => io.disconnect();
  }, []);

  useGSAP(
    () => {
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      // la barra del reel si disegna da sinistra a destra, segmento dopo segmento, poi il loop torna all'inizio
      const segmenti = gsap.utils.toArray<HTMLElement>("[data-segmento]");
      const freccia = radice.current!.querySelector("[data-freccia-loop]");
      gsap.set(segmenti, { scaleX: 0, transformOrigin: "0% 50%" });
      gsap.set(freccia, { strokeDashoffset: 400 });
      ScrollTrigger.create({
        trigger: radice.current!.querySelector("[data-barra-reel]"),
        start: "top 85%",
        once: true,
        onEnter: () => {
          gsap
            .timeline()
            .to(segmenti, { scaleX: 1, duration: 0.7, ease: "power3.out", stagger: 0.12 })
            .to(freccia, { strokeDashoffset: 0, duration: 1.2, ease: "power2.inOut" }, "-=0.2");
        },
      });
    },
    { scope: radice },
  );

  const fase = FASI[attiva];

  return (
    <div ref={radice}>
      {/* la struttura intera, in una riga */}
      <div data-barra-reel className="rounded-[28px] bg-ink-2 p-6 ring-1 ring-panna/10 md:p-8">
        <div className="flex items-center justify-between text-[14px] font-semibold text-fumo">
          <span>0 s</span>
          <span>Struttura di un reel da 30 secondi</span>
          <span>30 s</span>
        </div>
        <div className="relative mt-4 flex h-14 gap-1 md:h-16">
          {FASI.map((f, i) => (
            <button
              key={f.id}
              type="button"
              data-segmento
              onClick={() => document.getElementById(`fase-${f.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" })}
              className={`relative overflow-hidden rounded-lg text-left transition-[filter,transform] duration-200 hover:-translate-y-0.5 ${attiva === i ? "" : "brightness-50"}`}
              style={{ flexGrow: f.a - f.da, flexBasis: 0, background: f.colore }}
              aria-label={`${f.nome}, ${f.breve}`}
            >
              <span className="absolute inset-x-2 top-1/2 hidden -translate-y-1/2 truncate text-[13px] font-bold text-ink md:block">{f.nome}</span>
              <span className="absolute inset-0 grid place-items-center text-[13px] font-bold text-ink md:hidden">{i + 1}</span>
            </button>
          ))}
        </div>
        {/* il loop: dalla fine si torna all'inizio */}
        <svg viewBox="0 0 1000 40" preserveAspectRatio="none" className="mt-2 h-8 w-full" aria-hidden>
          <path
            data-freccia-loop
            d="M985 4 C 985 34, 960 36, 900 36 L 100 36 C 40 36, 15 34, 15 4"
            fill="none"
            stroke="#B9A8FF"
            strokeWidth="2.5"
            strokeDasharray="400"
            vectorEffect="non-scaling-stroke"
          />
          <path d="M8 14 L15 2 L22 14" fill="none" stroke="#B9A8FF" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        </svg>
        <p className="mt-1 text-center text-[14px] font-semibold text-lilla">Loop: la fine si aggancia all&apos;inizio</p>
      </div>

      {/* le fasi, una per blocco, con il telefono fermo accanto */}
      <div className="mt-16 grid gap-12 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-20">
        <ol className="flex flex-col gap-6">
          {FASI.map((f, i) => (
            <li
              key={f.id}
              id={`fase-${f.id}`}
              data-fase={i}
              className={`scroll-mt-28 rounded-[28px] p-6 ring-1 transition-[background-color,box-shadow] duration-300 md:p-9 ${
                attiva === i ? "bg-ink-2 ring-panna/20" : "bg-transparent ring-panna/8"
              }`}
            >
              <div className="flex flex-wrap items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-full text-[15px] font-bold text-ink" style={{ background: f.colore }}>
                  {i + 1}
                </span>
                <span className="rounded-full border border-panna/15 px-3 py-1 text-[14px] font-semibold text-fumo">{f.breve}</span>
              </div>
              <h3 data-entra={i % 2 ? "destra" : "sinistra"} className="titolo mt-5 text-[clamp(30px,3.6vw,48px)]">
                {f.nome}
              </h3>
              <p data-entra="sfuma" data-ritardo="0.15" className="mt-4 max-w-[60ch] text-[18px] leading-relaxed text-panna/85">
                {f.testo}
              </p>
              {f.punti ? (
                <ul className="mt-6 grid gap-3 md:grid-cols-3">
                  {f.punti.map((p, k) => (
                    <li
                      key={p.t}
                      data-entra="blur"
                      data-ritardo={String(0.2 + k * 0.12)}
                      className={`rounded-2xl bg-ink p-5 ring-1 ring-panna/10 ${f.punti!.length === 2 ? "md:col-span-1" : ""}`}
                    >
                      <p className="font-semibold" style={{ color: f.colore }}>
                        {p.t}
                      </p>
                      <p className="mt-2 text-[15px] leading-relaxed text-fumo">{p.d}</p>
                    </li>
                  ))}
                </ul>
              ) : null}
              <p className="mt-6 border-l-2 pl-4 text-[16px] italic text-panna/75" style={{ borderColor: f.colore }}>
                {f.esempio}
              </p>
            </li>
          ))}
        </ol>

        {/* telefono che resta accanto mentre scorri le fasi (solo computer) */}
        <div className="hidden lg:block">
          <div className="palco sticky top-28">
            <Telefono slug={fase.slug} titolo={`Esempio: ${fase.nome}`} fisso />
            <p className="mt-6 text-center text-[15px] font-semibold" style={{ color: fase.colore }}>
              {attiva + 1}. {fase.nome} · {fase.breve}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
