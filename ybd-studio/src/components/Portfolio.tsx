"use client";

import { useRef, useState } from "react";
import { PORTFOLIO, SETTORI, durataTesto, type Lavoro, type Settore } from "@/lib/portfolio";
import { STILI } from "@/lib/offerta";
import { Anteprima } from "./VideoDemo";

/**
 * Portfolio per tipo di attività: filtri in alto, anteprime mute che girano da sole,
 * tocco → il video intero con l'audio in una finestra.
 */
export default function Portfolio({ limite, chiara = false }: { limite?: number; chiara?: boolean }) {
  const [filtro, setFiltro] = useState<Settore | "tutti">("tutti");
  const [aperto, setAperto] = useState<Lavoro | null>(null);
  const dialogo = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  const lista = PORTFOLIO.filter((l) => filtro === "tutti" || l.settore === filtro).slice(0, limite);

  function apri(l: Lavoro) {
    setAperto(l);
    dialogo.current?.showModal();
  }
  function chiudi() {
    video.current?.pause();
    dialogo.current?.close();
  }

  const chip = (attivo: boolean) =>
    `inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[15px] font-semibold transition-[background-color,color,transform] duration-150 hover:-translate-y-0.5 ${
      attivo
        ? chiara
          ? "bg-ink text-panna"
          : "bg-panna text-ink"
        : chiara
          ? "bg-panna-2 text-ink ring-1 ring-ink/10"
          : "bg-ink-2 text-panna ring-1 ring-panna/10"
    }`;

  return (
    <div>
      <div role="group" aria-label="Filtra per tipo di attività" className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={filtro === "tutti"} className={chip(filtro === "tutti")} onClick={() => setFiltro("tutti")}>
          Tutti <span className="opacity-60">{PORTFOLIO.length}</span>
        </button>
        {SETTORI.map((s) => (
          <button key={s.id} type="button" aria-pressed={filtro === s.id} className={chip(filtro === s.id)} onClick={() => setFiltro(s.id)}>
            {s.nome} <span className="opacity-60">{PORTFOLIO.filter((l) => l.settore === s.id).length}</span>
          </button>
        ))}
      </div>

      <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3 lg:grid-cols-4">
        {lista.map((l) => {
          const stile = STILI.find((s) => s.slug === l.stile);
          const settore = SETTORI.find((s) => s.id === l.settore);
          return (
            <li key={l.slug}>
              <button type="button" onClick={() => apri(l)} className="scheda-link group block w-full text-left" aria-label={`Guarda il video: ${l.titolo}`}>
                <span className="telefono block">
                  <Anteprima src={`/portfolio/${l.slug}-anteprima.mp4`} poster={`/portfolio/${l.slug}.jpg`} titolo={l.titolo} />
                  <span className="absolute bottom-3 left-3 z-10 inline-flex items-center gap-2 rounded-full bg-ink/80 py-1.5 pl-1.5 pr-3 text-[13px] font-semibold text-panna backdrop-blur transition-transform duration-200 group-hover:scale-105">
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-lime text-ink">
                      <svg viewBox="0 0 20 20" className="h-3 w-3" aria-hidden>
                        <path d="M6 4l10 6-10 6z" fill="currentColor" />
                      </svg>
                    </span>
                    {durataTesto(l.durata)}
                  </span>
                </span>
                <span className="mt-4 block font-display text-[19px] font-bold leading-tight tracking-tight">{l.titolo}</span>
                <span className={`mt-1 block text-[14px] ${chiara ? "text-grafite" : "text-fumo"}`}>
                  {settore?.nome} · {stile?.nome}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <dialog
        ref={dialogo}
        onClose={() => {
          video.current?.pause();
          setAperto(null);
        }}
        onClick={(e) => e.target === dialogo.current && chiudi()}
        aria-label={aperto ? aperto.titolo : "Video"}
        className="m-auto max-h-[100dvh] w-full max-w-[min(440px,100vw)] bg-transparent p-3 backdrop:bg-ink/85 backdrop:backdrop-blur-sm"
      >
        {aperto ? (
          <div className="relative">
            <video
              ref={video}
              key={aperto.slug}
              src={`/portfolio/${aperto.slug}.mp4`}
              poster={`/portfolio/${aperto.slug}.jpg`}
              controls
              autoPlay
              playsInline
              className="aspect-[9/16] max-h-[calc(100dvh-90px)] w-full rounded-[24px] bg-ink-2 object-contain"
            />
            <div className="mt-3 flex items-center justify-between gap-3 text-panna">
              <p className="font-display text-[17px] font-bold leading-tight">{aperto.titolo}</p>
              <button type="button" onClick={chiudi} className="btn btn-lime !min-h-11 shrink-0 !px-5 !text-[15px]" autoFocus>
                Chiudi
              </button>
            </div>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
