import { CANTIERE } from "@/lib/offerta";

/**
 * Un sito che si costruisce in 4 fasi (0 foglio bianco, 1 struttura, 2 colori e testi, 3 online).
 * Solo CSS: la fase arriva da data-fase (globals.css, .cantiere).
 */
export function Cantiere({ fase, className = "" }: { fase: number; className?: string }) {
  return (
    <div className={`cantiere ${className}`} data-fase={fase} aria-label={`Fase: ${CANTIERE.fasi[fase]}`} role="img">
      <div className="c-barra">
        <span className="c-pallini" />
        <span className="c-url">
          <span className="c-lucchetto">●</span>
          <span className="c-url-vuoto">about:blank</span>
          <span className="c-url-pieno">iltuosito.it</span>
        </span>
        <span className="c-online">Online</span>
      </div>
      <div className="c-pagina">
        <span className="c-cursore" />
        <div className="c-wire">
          <span className="c-b c-nav" />
          <span className="c-b c-tit1" />
          <span className="c-b c-tit2" />
          <span className="c-b c-txt" />
          <span className="c-b c-btn" />
          <span className="c-b c-img" />
          <span className="c-b c-card1" />
          <span className="c-b c-card2" />
          <span className="c-b c-card3" />
        </div>
      </div>
      <span className="c-nome">{CANTIERE.fasi[fase]}</span>
    </div>
  );
}

/** Calendario dei 7 giorni: i giorni "pieni" si colorano, l'ultimo (il lancio) in rosso. */
export function Calendario({ pieni, className = "" }: { pieni: number; className?: string }) {
  const c = CANTIERE.calendario;
  return (
    <div className={className}>
      <p className="text-[12px] font-bold uppercase tracking-[0.22em] text-cenere">{c.titolo}</p>
      <ol className="mt-3 grid grid-cols-7 gap-1.5 md:gap-2">
        {Array.from({ length: 7 }, (_, i) => {
          const pieno = i < pieni;
          const lancio = i === 6;
          return (
            <li
              key={i}
              className={`flex aspect-[3/4] flex-col items-center justify-center rounded-xl border text-center transition-all duration-500 ${
                pieno
                  ? lancio
                    ? "scale-105 border-rosso bg-gradient-to-b from-[#f0544b] to-rosso-scuro shadow-[0_0_24px_rgb(226_59_51/0.8)]"
                    : "border-white/30 bg-white/15"
                  : "border-white/10 bg-white/[0.02] text-white/40"
              }`}
            >
              <span className="text-[9px] font-bold uppercase tracking-[0.1em] md:text-[10px]">{c.giorno}</span>
              <span className="titolo largo text-[20px] leading-none md:text-[26px]">{i + 1}</span>
              <span className="mt-1 h-[1.2em] text-[8px] font-bold md:text-[10px]">{i === 0 ? c.primo : lancio ? c.ultimo : ""}</span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
