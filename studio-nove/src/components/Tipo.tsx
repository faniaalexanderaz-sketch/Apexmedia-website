import Image from "next/image";
import type { ElementType } from "react";

/**
 * Titolo in Bodoni diviso in lettere per l'entrata (aria-hidden), con il testo intero per i lettori
 * di schermo. Le parti con `em` sono in corsivo: la parola chiave.
 */
export function Titolo({ parti, as: Tag = "h2", className = "", id }: { parti: (string | { em: string })[]; as?: ElementType; className?: string; id?: string }) {
  const intero = parti.map((p) => (typeof p === "string" ? p : p.em)).join("");
  let n = 0;
  return (
    <Tag className={`titolo ${className}`} id={id} data-titolo>
      <span className="sr-only">{intero}</span>
      <span aria-hidden="true">
        {parti.map((p, i) => {
          const em = typeof p !== "string";
          const testo = em ? p.em : p;
          const parole = testo.split(/(\s+)/);
          const dentro = parole.map((w, j) =>
            /^\s+$/.test(w) ? (
              " "
            ) : (
              <span className="parola" key={j}>
                {[...w].map((c, k) => (
                  <span className="lettera" key={k} style={{ "--i": n++ } as React.CSSProperties}>
                    {c}
                  </span>
                ))}
              </span>
            ),
          );
          return em ? <em key={i}>{dentro}</em> : <span key={i}>{dentro}</span>;
        })}
      </span>
    </Tag>
  );
}

/** Testatina di pagina da rivista: rubrica a sinistra, numero di pagina a destra. */
export function Folio({ rubrica, pagina, chiaro = false }: { rubrica: string; pagina: number; chiaro?: boolean }) {
  return (
    <div className={`folio${chiaro ? " folio--chiaro" : ""}`} aria-hidden="true">
      <span>N°9 · {rubrica}</span>
      <span className="folio-riga" />
      <span>p. {String(pagina).padStart(2, "0")}</span>
    </div>
  );
}

/** Foto con reveal a tendina (solo transform). */
export function Foto({
  src,
  alt,
  w,
  h,
  className = "",
  sizes = "(max-width: 760px) 100vw, 50vw",
  priority = false,
  posizione,
  didascalia,
}: {
  src: string;
  alt: string;
  w: number;
  h: number;
  className?: string;
  sizes?: string;
  priority?: boolean;
  posizione?: string;
  didascalia?: React.ReactNode;
}) {
  const Tag: ElementType = didascalia ? "figure" : "div";
  return (
    <Tag className={`foto ${className}`}>
      <div className="foto-cornice" data-tendina>
        <Image src={src} alt={alt} width={w} height={h} sizes={sizes} priority={priority} quality={70} style={posizione ? { objectPosition: posizione } : undefined} />
        <span className="foto-tenda" aria-hidden="true" />
      </div>
      {didascalia && <figcaption className="didascalia">{didascalia}</figcaption>}
    </Tag>
  );
}
