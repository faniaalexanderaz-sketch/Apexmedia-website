// Elementi grafici disegnati in SVG/CSS: palo, logo, titoli a righe. Niente clipart.

type TitoloProps = {
  righe: React.ReactNode[];
  as?: "h1" | "h2" | "h3";
  className?: string;
  id?: string;
};

/** Titolo che entra per righe, con maschera (l'animazione è in Movimento). */
export function Titolo({ righe, as: Tag = "h2", className = "", id }: TitoloProps) {
  return (
    <Tag className={`titolo ${className}`} id={id} data-titolo="">
      {righe.map((r, i) => (
        <span className="riga" key={i}>
          <span className="riga-dentro">{r}</span>
        </span>
      ))}
    </Tag>
  );
}

/** Le strisce del palo da barbiere, in diagonale, che scorrono. Solo separatore e loader. */
export function Palo({ className = "" }: { className?: string }) {
  return (
    <div className={`palo ${className}`} aria-hidden="true">
      <div className="palo-strisce" />
    </div>
  );
}

/** Logo: l'insegna ad arco con il 36 e la scritta. */
export function Logo({ chiaro = false }: { chiaro?: boolean }) {
  return (
    <span className={`logo-segno${chiaro ? " chiaro" : ""}`}>
      <svg viewBox="0 0 44 52" width="34" height="40" aria-hidden="true" focusable="false">
        <path d="M3 50V22a19 19 0 0 1 38 0v28z" fill="var(--color-verde)" />
        <path d="M7 46V22.5a15 15 0 0 1 30 0V46z" fill="none" stroke="var(--color-senape)" strokeWidth="1.6" />
        <text x="22" y="37" textAnchor="middle" fontFamily="var(--f-rye)" fontSize="17" fill="var(--color-carta)">36</text>
      </svg>
      <span className="logo-testo">
        <span className="logo-piccolo">Barberia</span>{" "}
        <span className="logo-grande">Trentasei</span>
      </span>
    </span>
  );
}

/** Freccia disegnata a mano libera, usata nei bottoni. */
export function Freccia() {
  return (
    <svg className="freccia" viewBox="0 0 24 14" width="22" height="13" aria-hidden="true" focusable="false">
      <path d="M1 7.5c6-.6 13-.4 20-.4M15.5 1.8c2 2 3.6 3.6 5.6 5.3-2 1.6-3.6 3.2-5.4 5.1" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
