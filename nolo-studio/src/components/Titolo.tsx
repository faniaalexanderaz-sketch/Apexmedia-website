import type { Riga } from "@/lib/offerta";

/** Titolo a righe: ogni riga entra dal basso (Movimento.tsx). Parte "rosso" colorata, righe larghe o in corsivo. */
export default function Titolo({
  righe,
  as: Tag = "h2",
  className = "",
  ritardo,
  id,
}: {
  righe: Riga[];
  as?: "h1" | "h2" | "p";
  className?: string;
  ritardo?: number;
  id?: string;
}) {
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
