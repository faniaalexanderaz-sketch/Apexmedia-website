import { Fragment } from "react";

// Testo diviso in lettere già nell'HTML (niente salto di impaginazione quando parte GSAP).
// Il lettore di schermo legge la frase intera, le lettere sono solo disegno.

export function Lettere({ testo, da = 0 }: { testo: string; da?: number }) {
  let i = da;
  return (
    <>
      <span className="sr-only">{testo}</span>
      <span aria-hidden="true">
        {testo.split(" ").map((parola, p) => (
          <Fragment key={p}>
            {p > 0 && " "}
            <span className="parola">
              {[...parola].map((c, k) => (
                <span key={k} className="ch" style={{ "--i": i++ } as React.CSSProperties}>
                  {c}
                </span>
              ))}
            </span>
          </Fragment>
        ))}
      </span>
    </>
  );
}

/** Etichetta di sezione in mono: "(02) — I barbieri". */
export function Occhiello({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <p className="occhiello">
      <span className="tab">({n})</span>
      <span aria-hidden="true" className="occhiello-linea" />
      {children}
    </p>
  );
}

export function Freccia({ className }: { className?: string }) {
  return (
    <svg className={`freccia${className ? ` ${className}` : ""}`} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M3 12h17M14 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
    </svg>
  );
}
