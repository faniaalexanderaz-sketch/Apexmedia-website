"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import { Container } from "@/components/ui/Container";
import { ExternalIcon } from "@/components/ui/Icons";
import { MacBook } from "@/components/ui/MacBook";
import { CONDIZIONE_48, LAVORI, pacchetto, type Lavoro } from "@content/pacchetto-2027";

/**
 * 4.2 Guarda i lavori: fila orizzontale di siti veri dentro computer e telefono, da trascinare col dito o col mouse.
 * Quello al centro è a grandezza piena e la sua pagina scorre piano dall'alto in basso.
 * "Apri il sito" lo apre a tutto schermo sopra la pagina; se il sito non si lascia incorniciare, in una nuova scheda.
 * Senza JavaScript restano tre link veri ai siti.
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
    ul.setAttribute("data-vivo", "");
    const voci = Array.from(ul.children) as HTMLElement[];
    const centro = new IntersectionObserver(
      (es) => {
        for (const e of es) if (e.isIntersecting) setAttivo(voci.indexOf(e.target as HTMLElement));
      },
      { root: ul, threshold: 0.6 },
    );
    voci.forEach((v) => centro.observe(v));
    // La pagina scorre dentro lo schermo solo quando la sezione si vede: sul telefono non consuma batteria per niente
    const vista = new IntersectionObserver(([e]) => ul.toggleAttribute("data-in-vista", e.isIntersecting), { threshold: 0.15 });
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
    ul.scrollTo({ left: li.offsetLeft - (ul.clientWidth - li.clientWidth) / 2, behavior: "smooth" });
  };

  /* Trascinamento col mouse (col dito scorre da solo) */
  const giu = (e: PointerEvent<HTMLUListElement>) => {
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
    const meta = ul.scrollLeft + ul.clientWidth / 2;
    let vicino = 0;
    voci.forEach((v, i) => {
      if (Math.abs(v.offsetLeft + v.clientWidth / 2 - meta) < Math.abs(voci[vicino].offsetLeft + voci[vicino].clientWidth / 2 - meta)) vicino = i;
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
    <section id="lavori" aria-labelledby="p27-lavori" className="p27-lavori su-scuro scroll-mt-[var(--nav-h)] overflow-hidden py-14 lg:py-24">
      <Container className="flex items-end justify-between gap-6">
        <h2 id="p27-lavori" className="p27-h2" data-entra>
          Siti veri. <br />
          Aprili e provali.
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
        className="p27-nastro mt-7 lg:mt-12"
        onPointerDown={giu}
        onPointerMove={muovi}
        onPointerUp={su}
        onPointerLeave={su}
        onClickCapture={clicCatturato}
      >
        {LAVORI.map((l, i) => (
          <li key={l.slug} className="p27-lavoro" data-attivo={i === attivo ? "" : undefined}>
            <div className="p27-lavoro-telaio">
              <MacBook>
                <div className="p27-schermo">
                  <Image
                    src={l.pagina.src}
                    width={l.pagina.width}
                    height={l.pagina.height}
                    alt={`La pagina del sito ${l.nome}`}
                    sizes="(min-width: 768px) 50vw, 70vw"
                    loading="lazy"
                    draggable={false}
                    className="p27-pagina"
                    style={{ "--durata": `${Math.round(l.pagina.height / 190)}s` } as CSSProperties}
                  />
                </div>
              </MacBook>
              <div className="p27-telefono" aria-hidden="true">
                <span>
                  <Image src={l.telefono.src} width={l.telefono.width} height={l.telefono.height} alt="" sizes="(min-width: 768px) 12vw, 18vw" loading="lazy" draggable={false} />
                </span>
              </div>
            </div>
            <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
              <div className="min-w-0">
                <h3 className="font-display text-[clamp(28px,1rem+2.2vw,52px)] uppercase leading-none">{l.nome}</h3>
                <p className="mt-2 max-w-[44ch] text-[17px] font-medium leading-snug text-crema/90">{l.cosaFa}</p>
                {l.risultato && <p className="mt-2 text-[17px] font-semibold text-giallo">{l.risultato}</p>}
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
                style={{ "--tasto-ombra": "rgb(244 239 230 / 0.35)" } as CSSProperties}
              >
                Apri il sito
                {!l.riquadro && <ExternalIcon size={16} />}
                <span className="sr-only">{` ${l.nome}${l.riquadro ? "" : " (si apre in una nuova scheda)"}`}</span>
              </a>
            </div>
          </li>
        ))}
      </ul>

      <Container className="mt-12 flex flex-col gap-5 border-t-2 border-crema/25 pt-8 md:flex-row md:items-center md:justify-between lg:mt-16">
        <p className="max-w-[30ch] font-display text-[clamp(26px,1rem+1.8vw,44px)] uppercase leading-[1.02]">
          Vuoi il tuo così?{" "}
          <span className="text-giallo">
            Online in {pacchetto.oreOnline} ore {CONDIZIONE_48.replace("dalla consegna dei materiali", "dai materiali")}.
          </span>
        </p>
        <a href={prenota} className="p27-tasto shrink-0" data-stile="pieno" data-track="click_cta" data-track-posizione="lavori" style={{ "--tasto-ombra": "rgb(244 239 230 / 0.35)" } as CSSProperties}>
          Prenota la videocall gratuita
        </a>
      </Container>

      <dialog ref={visore} className="p27-visore" data-lenis-prevent aria-label={aperto ? `Il sito ${aperto.nome}` : "Sito del cliente"} onClose={() => setAperto(null)}>
        <div className="su-scuro flex items-center justify-between gap-3 border-b-2 border-crema/25 bg-ink px-3 py-2.5 text-crema sm:px-5">
          <button type="button" className="p27-tasto" data-stile="bordo" data-misura="piccolo" onClick={() => setAperto(null)}>
            <span aria-hidden="true">←</span> Torna all&apos;offerta
          </button>
          <span className="hidden min-w-0 truncate font-mono text-[12px] uppercase tracking-[0.08em] text-crema/75 md:block">{aperto?.dominio}</span>
          <a href={prenota} className="p27-tasto" data-stile="pieno" data-misura="piccolo" data-track="click_cta" data-track-posizione="visore" onClick={() => setAperto(null)}>
            Prenota la videocall
          </a>
        </div>
        {aperto && <iframe key={aperto.slug} src={aperto.url} title={`Il sito ${aperto.nome}`} loading="eager" referrerPolicy="strict-origin-when-cross-origin" />}
      </dialog>
    </section>
  );
}
