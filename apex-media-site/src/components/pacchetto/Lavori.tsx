"use client";

import Image, { getImageProps } from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import { Container } from "@/components/ui/Container";
import { ExternalIcon } from "@/components/ui/Icons";
import { LAVORI, MINIATURE, TESTO_BOTTONE, TITOLO_LAVORI, type Lavoro } from "@content/pacchetto-2027";

/**
 * 3. Siti veri, grandi. Un sito occupa quasi tutta la finestra e il successivo spunta a destra
 * (per un terzo sul computer, 40 px sul telefono). Ogni riquadro ha il colore del sito che mostra.
 * La pagina scorre da sola dentro lo schermo, piano, e si ferma quando la tocchi.
 * "Apri il sito" lo apre a tutto schermo sopra la pagina; se il sito non si lascia incorniciare, in una nuova scheda.
 * Sotto: altri sei lavori in miniatura; quelli dimostrativi portano l'etichetta "Demo".
 */
export function Lavori({ prenota }: { prenota: string }) {
  const nastro = useRef<HTMLUListElement>(null);
  const visore = useRef<HTMLDialogElement>(null);
  const [attivo, setAttivo] = useState(0);
  const [aperto, setAperto] = useState<Lavoro | null>(null);
  const trascino = useRef({ giu: false, mosso: false, x: 0, sinistra: 0 });

  useEffect(() => {
    const ul = nastro.current;
    if (!ul) return;
    const voci = Array.from(ul.children) as HTMLElement[];
    const centro = new IntersectionObserver(
      (es) => {
        for (const e of es) if (e.isIntersecting) setAttivo(voci.indexOf(e.target as HTMLElement));
      },
      { root: ul, threshold: 0.6 },
    );
    voci.forEach((v) => centro.observe(v));
    // La pagina scorre dentro lo schermo solo quando la sezione si vede: sul telefono non consuma batteria per niente
    const vista = new IntersectionObserver(([e]) => ul.toggleAttribute("data-in-vista", e.isIntersecting), { threshold: 0.1 });
    vista.observe(ul);
    return () => {
      centro.disconnect();
      vista.disconnect();
    };
  }, []);

  useEffect(() => {
    const d = visore.current;
    if (!d) return;
    if (aperto && !d.open) d.showModal();
    if (!aperto && d.open) d.close();
  }, [aperto]);

  const vai = (i: number) => {
    const ul = nastro.current;
    const li = ul?.children[i] as HTMLElement | undefined;
    if (!ul || !li) return;
    ul.scrollTo({ left: li.offsetLeft - (ul.children[0] as HTMLElement).offsetLeft, behavior: "smooth" });
  };

  /* Trascinamento col mouse (col dito scorre da solo) */
  const giu = (e: PointerEvent<HTMLUListElement>) => {
    // Toccare lo schermo ferma la pagina che scorre in quel riquadro
    (e.target as HTMLElement).closest(".p27-vetrina-schermo")?.setAttribute("data-ferma", "");
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    trascino.current = { giu: true, mosso: false, x: e.clientX, sinistra: e.currentTarget.scrollLeft };
  };
  const muovi = (e: PointerEvent<HTMLUListElement>) => {
    const t = trascino.current;
    if (!t.giu) return;
    const dx = e.clientX - t.x;
    if (!t.mosso && Math.abs(dx) < 6) return;
    if (!t.mosso) {
      t.mosso = true;
      e.currentTarget.setAttribute("data-trascina", "");
    }
    e.currentTarget.scrollLeft = t.sinistra - dx;
  };
  const su = (e: PointerEvent<HTMLUListElement>) => {
    const t = trascino.current;
    if (!t.giu) return;
    t.giu = false;
    if (!t.mosso) return;
    const ul = e.currentTarget;
    const voci = Array.from(ul.children) as HTMLElement[];
    const inizio = ul.scrollLeft + voci[0].offsetLeft;
    let vicino = 0;
    voci.forEach((v, i) => {
      if (Math.abs(v.offsetLeft - inizio) < Math.abs(voci[vicino].offsetLeft - inizio)) vicino = i;
    });
    vai(vicino);
    window.setTimeout(() => ul.removeAttribute("data-trascina"), 450);
  };
  // Dopo un trascinamento il clic sul tasto non deve aprire il sito
  const clicCatturato = (e: MouseEvent<HTMLUListElement>) => {
    if (!trascino.current.mosso) return;
    trascino.current.mosso = false;
    e.preventDefault();
    e.stopPropagation();
  };

  const apri = (e: MouseEvent<HTMLAnchorElement>, l: Lavoro) => {
    if (!l.riquadro || e.metaKey || e.ctrlKey || e.shiftKey) return; // nuova scheda
    e.preventDefault();
    setAperto(l);
  };

  return (
    <section id="lavori" aria-labelledby="p27-lavori" className="p27-lavori scroll-mt-[var(--nav-h)] overflow-hidden border-t-2 border-ink bg-crema py-14 text-ink lg:py-24">
      <Container className="flex items-end justify-between gap-6">
        <h2 id="p27-lavori" className="p27-h2" data-entra>
          {TITOLO_LAVORI[0]} <br />
          {TITOLO_LAVORI[1]}
        </h2>
        <div className="hidden shrink-0 gap-3 pb-2 md:flex">
          <button type="button" className="p27-freccia" aria-label="Sito precedente" disabled={attivo === 0} onClick={() => vai(attivo - 1)}>
            <span aria-hidden="true">←</span>
          </button>
          <button type="button" className="p27-freccia" aria-label="Sito successivo" disabled={attivo === LAVORI.length - 1} onClick={() => vai(attivo + 1)}>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </Container>

      <ul
        ref={nastro}
        role="list"
        aria-label="Siti dei nostri clienti: scorri di lato"
        className="p27-vetrina mt-7 lg:mt-12"
        onPointerDown={giu}
        onPointerMove={muovi}
        onPointerUp={su}
        onPointerLeave={su}
        onClickCapture={clicCatturato}
      >
        {LAVORI.map((l) => {
          // Sul telefono la pagina vista da telefono, sul computer quella da computer: il browser ne scarica una sola
          const grande = getImageProps({ src: l.pagina.src, width: l.pagina.width, height: l.pagina.height, alt: "", sizes: "70vw" }).props;
          return (
          <li key={l.slug} className="p27-vetrina-sito" style={{ "--fondo": l.colore.fondo, "--testo": l.colore.testo, "--accento": l.colore.accento } as CSSProperties}>
            <p className="p27-vetrina-etichetta">{l.etichetta}</p>
            <div className="p27-vetrina-schermo">
              <span className="p27-vetrina-barra" aria-hidden="true">
                <i />
                <i />
                <i />
                <b>{l.dominio}</b>
              </span>
              <span className="p27-vetrina-vista">
                <picture>
                  <source media="(min-width: 768px)" srcSet={grande.srcSet} sizes={grande.sizes} width={l.pagina.width} height={l.pagina.height} />
                  <Image
                    src={l.telefono.src}
                    width={l.telefono.width}
                    height={l.telefono.height}
                    alt={`La pagina del sito ${l.nome}`}
                    sizes="84vw"
                    loading="lazy"
                    draggable={false}
                    className="p27-vetrina-pagina"
                  />
                </picture>
              </span>
            </div>
            <div className="p27-vetrina-piede">
              <div className="min-w-0">
                <h3 className="font-display text-[clamp(26px,1rem+1.6vw,44px)] uppercase leading-none">{l.nome}</h3>
                <p className="mt-2 max-w-[44ch] text-[17px] font-medium leading-snug">{l.cosaFa}</p>
                {l.risultato && <p className="mt-2 text-[17px] font-semibold">{l.risultato}</p>}
              </div>
              <a
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => apri(e, l)}
                className="p27-tasto shrink-0"
                data-stile="pieno"
                data-track="apri_sito_cliente"
                data-track-sito={l.slug}
                data-track-posizione="siti"
              >
                Apri il sito
                {!l.riquadro && <ExternalIcon size={16} />}
                <span className="sr-only">{` ${l.nome}${l.riquadro ? "" : " (si apre in una nuova scheda)"}`}</span>
              </a>
            </div>
          </li>
          );
        })}
      </ul>

      <Container className="mt-12 lg:mt-20">
        <h3 className="font-display text-[clamp(26px,1rem+1.8vw,44px)] uppercase leading-none">Altri lavori</h3>
        <ul role="list" className="p27-miniature mt-5">
          {MINIATURE.map((m) => (
            <li key={m.slug}>
              <span className="p27-miniatura">
                <Image src={`/work/${m.slug}-desktop.webp`} width={1600} height={1000} alt={`Il sito ${m.nome}`} sizes="(min-width: 1024px) 31vw, 46vw" loading="lazy" />
                {m.demo && <b>Demo</b>}
              </span>
              <span className="mt-2 block font-display text-[19px] uppercase leading-none lg:text-[22px]">{m.nome}</span>
              <span className="mt-1 block text-[15px] font-medium leading-snug">{m.settore}</span>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-[15px] font-medium leading-snug">Demo = progetto dimostrativo del nostro portfolio: l&apos;attività non esiste, il sito sì.</p>

        <div className="mt-10 flex flex-col gap-5 border-t-2 border-ink pt-8 md:flex-row md:items-center md:justify-between">
          <p className="max-w-[24ch] font-display text-[clamp(26px,1rem+1.8vw,44px)] uppercase leading-[1.02]">Vuoi il tuo così?</p>
          <a href={prenota} className="p27-tasto shrink-0" data-stile="pieno" data-track="click_cta" data-track-posizione="siti">
            {TESTO_BOTTONE}
          </a>
        </div>
      </Container>

      <dialog ref={visore} className="p27-visore" data-lenis-prevent aria-label={aperto ? `Il sito ${aperto.nome}` : "Sito del cliente"} onClose={() => setAperto(null)}>
        <div className="su-scuro flex items-center justify-between gap-3 border-b-2 border-crema/25 bg-ink px-3 py-2.5 text-crema sm:px-5">
          <button type="button" className="p27-tasto" data-stile="bordo" data-misura="piccolo" onClick={() => setAperto(null)}>
            <span aria-hidden="true">←</span> Torna all&apos;offerta
          </button>
          <span className="hidden min-w-0 truncate font-mono text-[12px] uppercase tracking-[0.08em] text-crema/75 md:block">{aperto?.dominio}</span>
          <a href={prenota} className="p27-tasto" data-stile="pieno" data-misura="piccolo" data-track="click_cta" data-track-posizione="visore" onClick={() => setAperto(null)}>
            Prenota la videochiamata
          </a>
        </div>
        {aperto && <iframe key={aperto.slug} src={aperto.url} title={`Il sito ${aperto.nome}`} loading="eager" referrerPolicy="strict-origin-when-cross-origin" />}
      </dialog>
    </section>
  );
}
