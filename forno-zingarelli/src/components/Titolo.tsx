import { Fragment, type ElementType } from "react";

type Riga = string | { testo: string; className?: string };

/**
 * Titolo diviso in lettere. Gli screen reader leggono solo aria-label sul titolo intero.
 * modo "css": entra appena si carica la pagina (hero), senza aspettare JavaScript.
 * modo "scroll": lo anima GSAP quando arriva sullo schermo (Movimento.tsx).
 */
export function Titolo({
  as: Tag = "h2",
  righe,
  className,
  modo = "scroll",
  id,
}: {
  as?: ElementType;
  righe: Riga[];
  className?: string;
  modo?: "css" | "scroll";
  id?: string;
}) {
  const norm = righe.map((r) => (typeof r === "string" ? { testo: r } : r));
  const intero = norm.map((r) => r.testo).join(" ");
  let i = 0;
  return (
    <Tag className={className} data-titolo={modo} aria-label={intero} id={id}>
      {norm.map((r, ri) => (
        <span key={ri} className={`riga ${r.className ?? ""}`} aria-hidden="true">
          {r.testo.split(" ").map((parola, pi, arr) => (
            <Fragment key={pi}>
              <span className="parola">
                {Array.from(parola).map((c, ci) => (
                  <span key={ci} className="l" style={{ "--i": i++ } as React.CSSProperties}>
                    {c}
                  </span>
                ))}
              </span>
              {pi < arr.length - 1 ? " " : null}
            </Fragment>
          ))}
        </span>
      ))}
    </Tag>
  );
}
