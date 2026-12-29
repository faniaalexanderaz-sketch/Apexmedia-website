"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  categories,
  type CategoryId,
  type PortfolioItem,
} from "@/data/portfolio";
import { ArrowIcon, ExternalIcon } from "@/components/ui/Icons";

/*
 * Portfolio "a manifesti": schede grandi con il sito su computer e telefono,
 * filtri a blocchi colorati e un visore a schermo intero per guardare tutta la pagina.
 * Niente WebGL e niente animazioni legate allo scroll: solo CSS (classi .pf-* in globals.css).
 */

/** Colori pieni delle schede, a rotazione come nelle grafiche: mai due uguali vicini. */
const FONDI = [
  "bg-lime",
  "bg-arancio",
  "bg-rosa",
  "bg-prato",
  "bg-sole",
  "bg-elettrico",
];

/** Nomi corti per i filtri (sul telefono stanno in una riga che scorre). */
const BREVE: Record<CategoryId, string> = {
  clienti: "Clienti",
  cibo: "Cibo e locali",
  persona: "Bellezza e sport",
  salute: "Salute",
  servizi: "Servizi",
};

const isDemo = (p: PortfolioItem) => p.category !== "clienti";
const settore = (p: PortfolioItem) => {
  const t = p.sector.replace(/^Progetto dimostrativo:\s*/i, "");
  return t.charAt(0).toUpperCase() + t.slice(1);
};
const haPagina = (p: PortfolioItem) => p.shots.full.height > 0;
/** Siti a esperienza: la "pagina intera" è una sequenza di momenti, non una pagina che scorre. */
const INTERATTIVI = new Set(["ago", "colata", "stanza17", "diottria", "marengo", "alba", "cinema", "solco"]);

type Livello = "h2" | "h3";

/* ------------------------------------------------------------------ scheda */

function Scheda({
  item,
  livello: Titolo,
  onApri,
  indice,
}: {
  item: PortfolioItem;
  livello: Livello;
  onApri: () => void;
  indice: number;
}) {
  const intera = haPagina(item);
  const box = useRef<HTMLSpanElement>(null);
  // La pagina intera si carica quando la scheda si avvicina e scorre dentro lo schermo:
  // con il mouse passandoci sopra, sul telefono quando la scheda è ben in vista.
  const [carica, setCarica] = useState(false);
  const [pronta, setPronta] = useState(false);
  const [scorre, setScorre] = useState(false);
  const mouse = useRef(false);

  useEffect(() => {
    const el = box.current;
    if (!intera || !el) return;
    mouse.current = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    ).matches;
    const calma = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Con il mouse la pagina intera si prepara quando la scheda si avvicina (parte subito al passaggio).
    // Sul telefono pesa (fino a 300 KB a scheda): si carica solo se la scheda resta ben in vista,
    // così scorrendo le anteprime non aspettano dietro a immagini che nessuno guarda.
    let vicino: IntersectionObserver | undefined;
    let vista: IntersectionObserver | undefined;
    let attesa: number | undefined;
    if (mouse.current) {
      vicino = new IntersectionObserver(
        ([e]) => {
          if (e.isIntersecting) {
            setCarica(true);
            vicino?.disconnect();
          }
        },
        { rootMargin: "300px" },
      );
      vicino.observe(el);
    } else if (!calma) {
      vista = new IntersectionObserver(
        ([e]) => {
          setScorre(e.isIntersecting);
          window.clearTimeout(attesa);
          if (e.isIntersecting) {
            attesa = window.setTimeout(() => setCarica(true), 600);
          }
        },
        { threshold: 0.85 },
      );
      vista.observe(el);
    }
    return () => {
      window.clearTimeout(attesa);
      vicino?.disconnect();
      vista?.disconnect();
    };
  }, [intera]);

  const { height: altezza } = item.shots.full;
  // Quanto sale l'immagine (in % della sua altezza) per arrivare in fondo: lo schermo è 16:10
  const corsa = intera
    ? (1 - (item.shots.full.width * 10) / 16 / altezza) * 100
    : 0;
  const durata = Math.min(14, Math.max(4, altezza / 900));
  const muovi = (on: boolean) => {
    if (!intera || !mouse.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setCarica(true);
    setScorre(on);
  };

  return (
    <li
      id={item.slug}
      className="pf-scheda scroll-mt-32"
      style={{ animationDelay: `${Math.min(indice, 5) * 60}ms` }}
    >
      <article className="pf-card flex h-full flex-col border-2 border-ink bg-crema">
        <button
          type="button"
          onClick={onApri}
          className={`pf-anteprima group relative block w-full overflow-hidden border-b-2 border-ink text-left ${FONDI[indice % FONDI.length]}`}
          aria-label={`Guarda ${item.name} da vicino`}
          data-track="click_portfolio"
          data-track-cliente={item.name}
          data-track-azione="anteprima"
          onPointerEnter={() => muovi(true)}
          onPointerLeave={() => muovi(false)}
          onFocus={() => muovi(true)}
          onBlur={() => muovi(false)}
        >
          <span className="block px-[7%] pb-[15%] pt-[13%]">
            <span className="pf-schermo block">
              <span className="pf-barra" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span
                ref={box}
                className="relative block aspect-[16/10] overflow-hidden bg-white"
              >
                <Image
                  src={item.shots.desktop.src}
                  alt={`Il sito ${item.name} su computer`}
                  fill
                  sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 85vw"
                  className="pf-foto object-cover object-top"
                />
                {intera && carica ? (
                  <Image
                    src={item.shots.full.src}
                    width={item.shots.full.width}
                    height={altezza}
                    alt=""
                    aria-hidden="true"
                    sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 85vw"
                    onLoad={() => setPronta(true)}
                    className="pf-pagina"
                    data-pronta={pronta || undefined}
                    data-scorre={(pronta && scorre) || undefined}
                    style={
                      {
                        "--corsa": `-${corsa.toFixed(2)}%`,
                        "--durata": `${durata.toFixed(1)}s`,
                      } as React.CSSProperties
                    }
                  />
                ) : null}
              </span>
            </span>
          </span>
          <span className="pf-tel" aria-hidden="true">
            <span className="pf-tel-schermo">
              <Image
                src={item.shots.mobile.src}
                alt=""
                fill
                sizes="(min-width: 1024px) 8vw, 22vw"
                className="object-cover object-top"
              />
            </span>
          </span>
          <span
            className={`absolute left-3 top-3 border-2 border-ink px-2 py-1 font-mono text-[10px] font-semibold uppercase leading-none tracking-[0.08em] text-ink ${isDemo(item) ? "bg-crema" : "bg-white"}`}
          >
            {isDemo(item) ? "Progetto demo" : "Sito online"}
          </span>
          <span className="pf-lente absolute right-3 top-3 grid size-9 place-content-center border-2 border-ink bg-ink text-crema">
            <svg
              width="16"
              height="16"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <path d="M9.5 2.5h4v4M13.5 2.5 9 7M6.5 13.5h-4v-4M2.5 13.5 7 9" />
            </svg>
          </span>
        </button>

        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <Titolo className="font-display text-[clamp(1.6rem,1.2rem+1vw,2.1rem)] leading-[0.95]">
            {item.name}
          </Titolo>
          <p className="mt-2 text-[15px] leading-snug text-ink/70">
            {settore(item)}
          </p>
          <div className="mt-auto flex flex-wrap gap-3 pt-5">
            <button
              type="button"
              onClick={onApri}
              className="pf-tasto bg-crema text-ink"
              data-track="click_portfolio"
              data-track-cliente={item.name}
              data-track-azione="guarda"
            >
              Guarda
            </button>
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="pf-tasto bg-elettrico text-crema"
              data-track="click_portfolio"
              data-track-cliente={item.name}
              data-track-azione="visita"
              aria-label={`Visita il sito ${item.name} (si apre in una nuova scheda)`}
            >
              Visita il sito
              <ExternalIcon />
            </a>
          </div>
        </div>
      </article>
    </li>
  );
}

/* ------------------------------------------------------------------ visore */

function Visore({
  items,
  indice,
  vai,
  chiudi,
}: {
  items: PortfolioItem[];
  indice: number;
  vai: (i: number) => void;
  chiudi: () => void;
}) {
  const item = items[indice];
  const [vista, setVista] = useState<"pc" | "tel">("pc");
  const scorri = useRef<HTMLDivElement>(null);
  const chiudiRef = useRef<HTMLButtonElement>(null);
  const prima = () => vai((indice - 1 + items.length) % items.length);
  const dopo = () => vai((indice + 1) % items.length);

  // Blocca la pagina sotto, Esc chiude, frecce per scorrere i lavori, focus restituito alla chiusura
  useEffect(() => {
    const precedente = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    const overflow = html.style.overflow;
    html.style.overflow = "hidden";
    chiudiRef.current?.focus();
    return () => {
      html.style.overflow = overflow;
      precedente?.focus?.();
    };
  }, []);

  useEffect(() => {
    const tasti = (e: KeyboardEvent) => {
      if (e.key === "Escape") chiudi();
      else if (e.key === "ArrowLeft")
        vai((indice - 1 + items.length) % items.length);
      else if (e.key === "ArrowRight") vai((indice + 1) % items.length);
    };
    window.addEventListener("keydown", tasti);
    return () => window.removeEventListener("keydown", tasti);
  }, [indice, items.length, vai, chiudi]);

  useEffect(() => {
    scorri.current?.scrollTo({ top: 0 });
  }, [indice, vista]);

  const intera = haPagina(item);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${item.name}: anteprima del sito`}
      className="pf-visore fixed inset-0 z-[200] flex flex-col bg-ink text-crema"
    >
      <header className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-crema/15 px-4 py-3 sm:px-6">
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-[24px] leading-none sm:text-[28px]">
            {item.name}
          </p>
          <p className="mt-1 truncate text-[13px] text-crema/60">
            {isDemo(item) ? "Progetto demo · " : "Sito online · "}
            {settore(item)}
          </p>
        </div>
        <button
          ref={chiudiRef}
          type="button"
          onClick={chiudi}
          className="order-2 grid size-11 shrink-0 place-content-center border-2 border-crema/80 text-crema hover:bg-crema hover:text-ink sm:order-4"
          aria-label="Chiudi"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M3 3l12 12M15 3 3 15" />
          </svg>
        </button>
        <div className="order-3 flex w-full items-center gap-3 sm:w-auto">
          <div
            className="flex border-2 border-crema/80"
            role="group"
            aria-label="Come vederlo"
          >
            {(
              [
                ["pc", "Computer"],
                ["tel", "Telefono"],
              ] as const
            ).map(([id, testo]) => (
              <button
                key={id}
                type="button"
                aria-pressed={vista === id}
                onClick={() => setVista(id)}
                className={`min-h-10 px-3.5 font-display text-[16px] uppercase leading-none ${vista === id ? "bg-crema text-ink" : "text-crema hover:bg-crema/10"}`}
              >
                {testo}
              </button>
            ))}
          </div>
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="pf-tasto ml-auto bg-elettrico text-crema sm:ml-0"
            data-track="click_portfolio"
            data-track-cliente={item.name}
            data-track-azione="visita-visore"
          >
            Visita il sito
            <ExternalIcon />
          </a>
        </div>
      </header>

      <div
        ref={scorri}
        data-lenis-prevent
        className="flex-1 overflow-y-auto overscroll-contain"
      >
        {vista === "pc" ? (
          <div className="mx-auto w-full max-w-[1100px] px-3 py-5 sm:px-6 sm:py-8">
            <div className="overflow-hidden border-2 border-crema/25 bg-white">
              <div className="flex items-center gap-1.5 border-b border-ink/10 bg-[#ece9e1] px-3 py-2">
                <i className="size-2.5 rounded-full bg-ink/20" />
                <i className="size-2.5 rounded-full bg-ink/20" />
                <i className="size-2.5 rounded-full bg-ink/20" />
                <span className="ml-3 truncate font-mono text-[11px] text-ink/60">
                  {item.domain}
                </span>
              </div>
              {intera ? (
                <Image
                  key={item.slug}
                  src={item.shots.full.src}
                  width={item.shots.full.width}
                  height={item.shots.full.height}
                  alt={`La pagina intera del sito ${item.name}`}
                  sizes="(min-width: 1100px) 1100px, 100vw"
                  className="block h-auto w-full"
                />
              ) : (
                <Image
                  key={item.slug}
                  src={item.shots.desktop.src}
                  width={item.shots.desktop.width}
                  height={item.shots.desktop.height}
                  alt={`Il sito ${item.name} su computer`}
                  sizes="(min-width: 1100px) 1100px, 100vw"
                  className="block h-auto w-full"
                />
              )}
            </div>
            <p className="mt-4 text-center text-[14px] text-crema/60">
              {INTERATTIVI.has(item.slug)
                ? "Alcuni momenti del sito. È interattivo: aprilo con “Visita il sito” per provarlo."
                : intera
                ? "Scorri per vedere tutta la pagina."
                : "È un sito interattivo: aprilo con “Visita il sito” per provarlo."}
            </p>
          </div>
        ) : (
          <div className="flex justify-center px-4 py-8">
            <div className="pf-visore-tel">
              <div className="relative aspect-[640/1385] overflow-hidden rounded-[9%/4.2%] bg-white">
                <Image
                  key={item.slug}
                  src={item.shots.mobile.src}
                  fill
                  alt={`Il sito ${item.name} su telefono`}
                  sizes="340px"
                  className="object-cover object-top"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      <footer className="flex items-center gap-3 border-t border-crema/15 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={prima}
          className="grid size-11 shrink-0 place-content-center border-2 border-crema/80 hover:bg-crema hover:text-ink"
          aria-label="Lavoro precedente"
        >
          <ArrowIcon className="rotate-180" />
        </button>
        <p className="line-clamp-2 flex-1 text-center text-[13px] leading-snug text-crema/75 sm:text-[14px]">
          {item.work}
        </p>
        <span className="hidden font-mono text-[12px] text-crema/50 sm:block">
          {indice + 1}/{items.length}
        </span>
        <button
          type="button"
          onClick={dopo}
          className="grid size-11 shrink-0 place-content-center border-2 border-crema/80 hover:bg-crema hover:text-ink"
          aria-label="Lavoro successivo"
        >
          <ArrowIcon />
        </button>
      </footer>
    </div>
  );
}

/* ------------------------------------------------------------------ insieme */

/**
 * Griglia dei lavori. Con `filtri` mostra i blocchi per settore (pagina /portfolio);
 * con `carosello` sul telefono le schede scorrono di lato (home).
 */
export function Lavori({
  items,
  filtri = false,
  carosello = false,
  livello = "h3",
}: {
  items: PortfolioItem[];
  filtri?: boolean;
  carosello?: boolean;
  livello?: Livello;
}) {
  const [attivo, setAttivo] = useState<CategoryId | "tutti">("tutti");
  const [aperto, setAperto] = useState<number | null>(null);

  const visibili =
    attivo === "tutti" ? items : items.filter((p) => p.category === attivo);
  const gruppi = categories
    .map((c) => ({ ...c, n: items.filter((p) => p.category === c.id).length }))
    .filter((c) => c.n > 0);
  const intro =
    attivo === "tutti" ? null : categories.find((c) => c.id === attivo)?.intro;

  return (
    <>
      {filtri ? (
        <div className="pf-filtri -mx-5 mt-10 px-5 py-3 sm:mx-0 sm:px-0 lg:mt-12">
          <div
            className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]"
            role="group"
            aria-label="Filtra i lavori per settore"
          >
            {[{ id: "tutti" as const, n: items.length }, ...gruppi].map((c) => {
              const on = attivo === c.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setAttivo(c.id)}
                  className={`flex min-h-11 shrink-0 items-center gap-2 border-2 border-ink px-4 font-display text-[17px] uppercase leading-none transition-[transform,box-shadow] duration-150 ${on ? "bg-ink text-crema shadow-[3px_3px_0_var(--elettrico)]" : "bg-crema text-ink hover:-translate-y-0.5"}`}
                  data-track="click_portfolio"
                  data-track-cliente={`filtro-${c.id}`}
                >
                  {c.id === "tutti" ? "Tutti" : BREVE[c.id]}
                  <span className="font-mono text-[11px] opacity-70">
                    {c.n}
                  </span>
                </button>
              );
            })}
          </div>
          <p
            className="mt-2 min-h-5 text-[14px] text-ink/65"
            aria-live="polite"
          >
            {intro ??
              `${items.length} lavori: tocca una scheda per guardare il sito da vicino.`}
          </p>
        </div>
      ) : null}

      {carosello ? (
        <p
          className="mt-8 flex items-center gap-2 font-mono text-[12px] uppercase tracking-[0.1em] text-ink/60 sm:hidden"
          aria-hidden="true"
        >
          Scorri di lato <ArrowIcon size={14} /> {items.length} lavori
        </p>
      ) : null}
      <ul
        key={attivo}
        role="list"
        className={
          carosello
            ? "pf-carosello -mx-5 mt-3 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-6 sm:overflow-visible sm:mt-10 sm:px-0 lg:mt-14 lg:grid-cols-3 lg:gap-8"
            : "mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-8"
        }
      >
        {visibili.map((item, i) => (
          <Scheda
            key={item.slug}
            item={item}
            livello={livello}
            indice={i}
            onApri={() => setAperto(i)}
          />
        ))}
      </ul>

      {aperto !== null && visibili[aperto] ? (
        <Visore
          items={visibili}
          indice={aperto}
          vai={setAperto}
          chiudi={() => setAperto(null)}
        />
      ) : null}
    </>
  );
}
