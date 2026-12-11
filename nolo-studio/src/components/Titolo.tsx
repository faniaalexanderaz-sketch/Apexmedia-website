import type { Riga } from "@/lib/offerta";

/** Titolo a righe: ogni riga entra dal basso (Movimento.tsx). Parte "rosso" colorata, righe larghe o in corsivo. */
export default function Titolo({
  righe,
  as: Tag = "h2",
  className = "",
  ritardo,
  id,
  lettere = false,
}: {
  righe: Riga[];
  as?: "h1" | "h2" | "p";
  className?: string;
  ritardo?: number;
  id?: string;
  /** Entra lettera per lettera; la parte rossa poi "si accende" (hero). */
  lettere?: boolean;
}) {
  if (lettere) {
    const intero = righe.map((r) => r.t).join(" ");
    return (
      <Tag id={id} className={`titolo ${className}`} data-lettere data-ritardo={ritardo} aria-label={intero}>
        {righe.map((r, i) => {
          const cls = `${r.larga ? "largo " : ""}${r.corsivo ? "corsivo " : ""}`;
          const pezzi: { t: string; rosso: boolean }[] =
            r.rosso && r.t.includes(r.rosso)
              ? (() => {
                  const [a, b] = r.t.split(r.rosso);
                  return [
                    { t: a, rosso: false },
                    { t: r.rosso, rosso: true },
                    { t: b, rosso: false },
                  ];
                })()
              : [{ t: r.t, rosso: false }];
          return (
            <span key={i} className={`block ${cls}`} aria-hidden="true">
              {pezzi.map((p, j) =>
                p.t ? (
                  <span key={j} className={p.rosso ? "accendi" : undefined}>
                    {/* parole intere che non si spezzano, lettere animate una per una */}
                    {p.t.split(/(\s+)/).map((parola, k) =>
                      /^\s+$/.test(parola) ? (
                        " "
                      ) : (
                        <span key={k} className="inline-block whitespace-nowrap">
                          {[...parola].map((c, n) => (
                            <span key={n} className="l inline-block">
                              {c}
                            </span>
                          ))}
                        </span>
                      ),
                    )}
                  </span>
                ) : null,
              )}
            </span>
          );
        })}
      </Tag>
    );
  }
  return (
    <Tag id={id} className={`titolo ${className}`} data-righe data-ritardo={ritardo}>
      {righe.map((r, i) => {
        const cls = `${r.larga ? "largo " : ""}${r.corsivo ? "corsivo " : ""}`;
        let contenuto: React.ReactNode = r.t;
        if (r.rosso && r.t.includes(r.rosso)) {
          const [a, b] = r.t.split(r.rosso);
          contenuto = (
            <>
              {a}
              <span className="rosso">{r.rosso}</span>
              {b}
            </>
          );
        }
        return (
          <span key={i} className={`riga ${cls}`}>
            <span>{contenuto}</span>
            {i < righe.length - 1 ? " " : ""}
          </span>
        );
      })}
    </Tag>
  );
}

/** Testo con **parole chiave** in rosso e __grassetti__ in bianco. */
export function ConRosso({ testo }: { testo: string }) {
  return (
    <>
      {testo.split(/(\*\*[^*]+\*\*|__[^_]+__)/).map((p, i) =>
        p.startsWith("**") ? (
          <span key={i} className="rosso">
            {p.slice(2, -2)}
          </span>
        ) : p.startsWith("__") ? (
          <b key={i}>{p.slice(2, -2)}</b>
        ) : (
          p
        ),
      )}
    </>
  );
}
