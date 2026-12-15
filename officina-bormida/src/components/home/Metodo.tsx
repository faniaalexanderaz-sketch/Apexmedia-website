"use client";

import { useEffect, useRef } from "react";
import Colonne from "../Colonne";
import Testata from "../Testata";
import { caricaGsap, movimentoRidotto, quandoLibero } from "@/lib/gsap";

const FASI = [
  {
    nome: "Accettazione",
    tempo: "10 min",
    chi: "Giulia",
    testo: "Segniamo con te chilometri, carburante e graffi, davanti all'auto. Ti lasciamo il foglio con il numero di pratica.",
  },
  {
    nome: "Diagnosi",
    tempo: "30–60 min",
    chi: "Luca",
    testo: "Sul ponte, con il tester e con le mani. Quello che troviamo lo fotografiamo e lo misuriamo.",
  },
  {
    nome: "Approvazione del preventivo",
    tempo: "quando decidi tu",
    chi: "Tu",
    testo: "Ti scriviamo voce per voce cosa serve e quanto costa. Approvi dal telefono, una voce alla volta. Senza il tuo sì non si tocca niente.",
  },
  {
    nome: "Consegna",
    tempo: "15 min",
    chi: "Giulia",
    testo: "Ti spieghiamo cosa abbiamo fatto e ti ridiamo i pezzi vecchi, se li vuoi. Paghi solo quello che hai approvato.",
  },
];

/** Profilo d'auto a linea, appoggiato sul nastro. */
function AutoProfilo() {
  return (
    <svg viewBox="0 0 220 80" className="disegno h-auto w-[180px] md:w-[220px]" aria-hidden="true">
      <path d="M10 58 L10 44 Q12 36 30 34 L62 32 Q78 14 104 12 L142 12 Q160 14 176 32 L200 36 Q212 40 212 50 L212 58 Z" className="l pieno-carta" />
      <path d="M72 32 Q86 18 104 18 L118 18 L118 32 Z M126 18 L142 18 Q154 20 166 32 L126 32 Z" className="sottile" />
      <circle cx={52} cy={60} r={14} className="l pieno-carta" />
      <circle cx={52} cy={60} r={5} className="sottile" />
      <circle cx={170} cy={60} r={14} className="l pieno-carta" />
      <circle cx={170} cy={60} r={5} className="sottile" />
      <rect x={196} y={40} width={10} height={5} className="pieno-giallo" stroke="var(--nero)" strokeWidth={1} />
    </svg>
  );
}

export default function Metodo() {
  const sezione = useRef<HTMLElement>(null);
  const nastro = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const el = sezione.current;
    if (!el || movimentoRidotto()) return;
    let pulisci = () => {};
    let annullato = false;
    quandoLibero(() => {
      caricaGsap().then(({ gsap }) => {
        if (annullato) return;
        const mm = gsap.matchMedia();
        mm.add("(min-width: 1024px)", () => {
          el.classList.add("linea-attiva");
          const n = nastro.current!;
          const stazioni = gsap.utils.toArray<HTMLElement>("[data-stazione]", n);
          // a fine corsa l'ultima stazione è sotto l'auto, come la prima all'inizio
          const distanza = () => stazioni[stazioni.length - 1].offsetLeft - stazioni[0].offsetLeft;
          const rulli = el.querySelector("[data-rulli]");
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: el.querySelector("[data-pin]"),
              start: "top top+=64",
              end: () => `+=${distanza() * 1.2}`,
              pin: true,
              scrub: true,
              invalidateOnRefresh: true,
            },
          });
          // la catena avanza a scatti: parte, arriva alla stazione, si ferma
          const passo = (i: number) => () => -(stazioni[i].offsetLeft - stazioni[0].offsetLeft);
          for (let i = 1; i < stazioni.length; i++) {
            tl.to(n, { x: passo(i), ease: "power4.inOut", duration: 1 }, ">+0.35");
            if (rulli) tl.to(rulli, { x: passo(i), ease: "power4.inOut", duration: 1 }, "<");
          }
          tl.to({}, { duration: 0.35 });
          return () => el.classList.remove("linea-attiva");
        });
        pulisci = () => mm.revert();
      });
    });
    return () => {
      annullato = true;
      pulisci();
    };
  }, []);

  return (
    <section ref={sezione} id="metodo" data-tav="04" className="tavola overflow-hidden" aria-labelledby="titolo-metodo">
      <Colonne />
      <Testata tav="04" titolo="Come lavoriamo" nota="Linea in 4 stazioni · la tua auto passa da tutte" />
      <div data-pin className="relative pb-14 lg:flex lg:min-h-[calc(100svh-64px)] lg:flex-col lg:justify-center">
        <h2 id="titolo-metodo" className="t-espanso relative pt-10 text-[clamp(30px,4.4vw,60px)] lg:pt-0">
          Quattro stazioni. <span className="font-[400]">Una sola regola: decidi tu.</span>
        </h2>

        <div className="relative mt-10 lg:mt-14">
          {/* l'auto resta ferma, è la linea che scorre */}
          <div className="auto-ferma pointer-events-none absolute left-0 top-0 z-10 hidden" aria-hidden="true">
            <AutoProfilo />
          </div>
          <ol
            ref={nastro}
            className="nastro relative flex flex-col gap-0 border-l-[1.5px] border-nero pl-6 lg:grid lg:grid-cols-4 lg:border-l-0 lg:pl-0 lg:pt-[56px]"
          >
            {FASI.map((f, i) => (
              <li
                key={f.nome}
                data-stazione
                className="stazione relative pb-10 lg:border-l-[1.5px] lg:border-nero lg:pb-0 lg:pl-6 lg:pr-8 lg:pt-8"
              >
                <span className="absolute -left-[33px] top-1 size-4 border-[1.5px] border-nero bg-giallo lg:-left-[9px] lg:-top-[9px]" aria-hidden="true" />
                <p className="t-etichetta text-grigio">
                  Stazione {i + 1} / 4 · <span className="t-mono normal-case tracking-normal">{f.tempo}</span>
                </p>
                <h3 className="t-largo mt-2 text-[26px] md:text-[32px]">{f.nome}</h3>
                <p className="mt-3 max-w-[40ch] text-[16px]">{f.testo}</p>
                <p className="mt-3 font-mono text-[13px] text-blu">→ {f.chi === "Tu" ? "Decidi tu, dal telefono" : `Se ne occupa ${f.chi}`}</p>
              </li>
            ))}
            <li className="coda hidden" aria-hidden="true" />
          </ol>
          {/* nastro con i rulli */}
          <svg className="rulli disegno absolute left-0 right-0 top-[40px] hidden h-6 w-full lg:block" aria-hidden="true">
            <line x1="0" y1="2" x2="100%" y2="2" className="l" />
            <line x1="0" y1="22" x2="100%" y2="22" className="l" />
            <g data-rulli>
              {Array.from({ length: 130 }, (_, i) => (
                <circle key={i} cx={i * 36 + 12} cy={12} r={8} className="sottile" />
              ))}
            </g>
          </svg>
        </div>
      </div>
    </section>
  );
}
