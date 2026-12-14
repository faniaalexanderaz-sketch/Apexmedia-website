import Image from "next/image";
import type { FotoBase } from "@/content/modello";

/** Una foto caricata dall'app arriva da un altro indirizzo: si mostra così com'è, senza passare dal ridimensionamento del sito */
export const fotoEsterna = (url: string) => /^https?:\/\//.test(url);

/**
 * Foto del sito: sempre next/image (AVIF/WebP per i file del sito), proporzione fissa per
 * non far saltare la pagina, stesso viraggio caldo per tutte (classe .foto in globals.css).
 * La foto e la sua descrizione arrivano dai contenuti: `c.foto("chi-siamo.apertura.foto")`.
 */
export function Foto({
  foto,
  sizes,
  priority = false,
  didascalia,
  className,
  proporzione,
}: {
  foto: FotoBase;
  sizes: string;
  priority?: boolean;
  didascalia?: string;
  className?: string;
  /** Il ritaglio, es. "4 / 5": lo stesso `formato` scritto nel modello dei contenuti */
  proporzione: string;
}) {
  return (
    <figure className={className}>
      <div className="foto" style={{ aspectRatio: proporzione }}>
        <Image src={foto.url} alt={foto.alt} fill sizes={sizes} unoptimized={fotoEsterna(foto.url)} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} />
      </div>
      {didascalia && <figcaption className="didascalia">{didascalia}</figcaption>}
    </figure>
  );
}
