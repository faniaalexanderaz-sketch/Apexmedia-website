"use client";

// Il metodo: tre principi con scroll pinnato (GSAP) su schermi grandi.
// Su telefono e con "riduci movimento" i tre blocchi stanno semplicemente uno sotto l'altro.

import Image from "next/image";
import { useEffect, useRef } from "react";
import { caricaGsap, movimentoRidotto, quandoLibero } from "@/lib/gsap";
import { LineeCinetiche } from "@/components/ui/LineeCinetiche";

const PRINCIPI = [
  {
    nome: "Pochi, e seguiti",
    titolo: "Pochi, e seguiti.",
    testo:
      "In sala siete al massimo in 12, con un trainer che conosce il tuo nome, i tuoi carichi e la spalla che ti fa male. Ti corregge mentre ti muovi, non a fine lezione.",
    pratica: "12 posti per corso. Se è pieno, lista d'attesa dall'app.",
    foto: "/img/tappetino.webp",
    alt: "Allieve sul tappetino in una sala con grandi finestre, durante un esercizio a quattro appoggi",
  },
  {
    nome: "Movimenti, non macchine",
    titolo: "Movimenti, non macchine.",
    testo:
      "Spingere, tirare, accosciarsi, sollevare da terra, portare un peso, ruotare. Alleniamo i gesti che fai ogni giorno con kettlebell, corde, sacchi e corpo libero. File di macchine isotoniche qui non ne trovi.",
    pratica: "Kettlebell da 4 a 32 kg, corde, sacchi, sbarre e tanto spazio libero.",
    foto: "/img/corde.webp",
    alt: "Un atleta muove due corde pesanti in un capannone di cemento",
  },
  {
    nome: "Il carico sale piano",
    titolo: "Il carico sale piano.",
    testo:
      "Ogni quattro settimane ripetiamo gli stessi test e segniamo carichi e ripetizioni nella tua scheda. Si aumenta solo quando la tecnica regge: così si migliora senza farsi male.",
    pratica: "Test ogni 4 settimane, risultati nella tua area clienti.",
    foto: "/img/bilanciere.webp",
    alt: "Primo piano di un bilanciere caricato a terra, con le scarpe e i polsini dell'atleta",
  },
];

export function Metodo() {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || movimentoRidotto()) return;
    let pulisci = () => {};
    quandoLibero(() => {
      caricaGsap().then(({ gsap, ScrollTrigger }) => {
        const mm = gsap.matchMedia();
        mm.add("(min-width: 1024px)", () => {
          el.classList.add("metodo-attivo");
          const passi = gsap.utils.toArray<HTMLElement>(".metodo-passo", el);
          const indici = gsap.utils.toArray<HTMLElement>(".metodo-indice li", el);
          gsap.set(passi.slice(1), { autoAlpha: 0 });
          gsap.set(indici[0], { opacity: 1 });
          const tl = gsap.timeline({
            scrollTrigger: { trigger: el.querySelector(".metodo-scena"), start: "top top", end: "+=160%", pin: true, scrub: 0.4, anticipatePin: 1, refreshPriority: 1 },
          });
          tl.fromTo(el.querySelector(".metodo-barra"), { scaleY: 0 }, { scaleY: 1, ease: "none", duration: 3 }, 0);
          passi.forEach((p, i) => {
            if (i === 0) return;
            const t = i * 1 - 0.1;
            const prima = passi[i - 1];
            tl.to(prima.querySelector(".metodo-testo"), { autoAlpha: 0, y: -40, duration: 0.35 }, t)
              .to(prima.querySelector(".metodo-img"), { autoAlpha: 0, scale: 1.04, duration: 0.35 }, t)
              .set(p, { autoAlpha: 1 }, t + 0.2)
              .fromTo(p.querySelector(".metodo-testo"), { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, duration: 0.4 }, t + 0.25)
              .fromTo(p.querySelector(".metodo-img"), { autoAlpha: 0, scale: 0.96, xPercent: 6 }, { autoAlpha: 1, scale: 1, xPercent: 0, duration: 0.45 }, t + 0.2)
              .to(indici[i - 1], { opacity: 0.4, duration: 0.2 }, t + 0.2)
              .to(indici[i], { opacity: 1, duration: 0.2 }, t + 0.2);
          });
          tl.to({}, { duration: 0.3 });
          return () => el.classList.remove("metodo-attivo");
        });
        // Il pin aggiunge spazio alla pagina: le animazioni più in basso vanno ricalcolate subito.
        ScrollTrigger.refresh();
        pulisci = () => mm.revert();
      });
    });
    return () => pulisci();
  }, []);

  return (
    <section ref={ref} className="metodo bg-gesso" aria-labelledby="metodo-titolo">
      <div className="metodo-scena mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="metodo-testa pt-20 lg:pt-14">
          <p className="occhiello text-cobalto">Il metodo</p>
          <h2 id="metodo-titolo" className="titolo-m mt-3 max-w-[18ch] text-[clamp(1.9rem,3.4vw,3rem)]">
            Tre regole che in sala non cambiano mai.
          </h2>
          <ol className="metodo-indice mt-8 hidden gap-3 lg:grid" aria-hidden="true">
            {PRINCIPI.map((p) => (
              <li key={p.nome} className="flex items-center gap-3 text-[0.95rem] font-semibold opacity-40">
                <span className="h-[3px] w-6 rounded bg-arancio" />
                {p.nome}
              </li>
            ))}
          </ol>
          <div className="metodo-barra-wrap" aria-hidden="true">
            <span className="metodo-barra" />
          </div>
        </div>
        <div className="metodo-passi">
          {PRINCIPI.map((p) => (
            <article key={p.nome} className="metodo-passo">
              <div className="metodo-testo">
                <h3 className="titolo text-[clamp(1.8rem,9vw,2.6rem)] sm:text-[clamp(2.6rem,6.2vw,6.2rem)]">{p.titolo}</h3>
                <p className="mt-6 max-w-[36rem] text-[1.12rem] leading-relaxed text-grafite-2">{p.testo}</p>
                <p className="mt-6 inline-flex items-center gap-3 rounded-full bg-cipria px-4 py-2 text-[0.92rem] font-medium">
                  <span className="occhiello text-[0.7rem]">In pratica</span> {p.pratica}
                </p>
              </div>
              <div className="metodo-img relative overflow-hidden rounded-[var(--radius-s)]">
                <Image src={p.foto} alt={p.alt} fill sizes="(min-width: 1024px) 34vw, 92vw" className="object-cover" quality={70} />
              </div>
            </article>
          ))}
        </div>
        <LineeCinetiche variante="sezione" className="metodo-linee" />
      </div>
    </section>
  );
}
