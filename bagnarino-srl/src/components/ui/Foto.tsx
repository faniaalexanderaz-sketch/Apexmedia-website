import Image from "next/image";

/**
 * Foto del sito: sempre next/image (AVIF/WebP), proporzione fissa per non far saltare
 * la pagina, stesso viraggio caldo per tutte (classe .foto in globals.css).
 * Per sostituire una foto basta cambiare il file in public/foto con lo stesso nome.
 */
export const FOTO = {
  hero: { src: "/foto/hero-banco-cassa.jpg", l: 1600, a: 2000, proporzione: "4 / 5" },
  mani: { src: "/foto/assistenza-mani.jpg", l: 1800, a: 1200, proporzione: "3 / 2" },
  marcella: { src: "/foto/marcella-ritratto.jpg", l: 1600, a: 2000, proporzione: "4 / 5" },
  negozio: { src: "/foto/negozio-interno.jpg", l: 1920, a: 1080, proporzione: "16 / 9" },
  coworking: { src: "/foto/coworking.jpg", l: 1800, a: 1200, proporzione: "3 / 2" },
  consumabili: { src: "/foto/consumabili.jpg", l: 1400, a: 1400, proporzione: "1 / 1" },
  ingresso: { src: "/foto/ingresso.jpg", l: 960, a: 960, proporzione: "1 / 1" },
} as const;

export function Foto({
  foto,
  alt,
  sizes,
  priority = false,
  didascalia,
  className,
  proporzione,
}: {
  foto: keyof typeof FOTO;
  alt: string;
  sizes: string;
  priority?: boolean;
  didascalia?: string;
  className?: string;
  /** Per ritagliare diversamente dal formato del file (es. una fascia larga) */
  proporzione?: string;
}) {
  const f = FOTO[foto];
  return (
    <figure className={className}>
      <div className="foto" style={{ aspectRatio: proporzione ?? f.proporzione }}>
        <Image src={f.src} alt={alt} fill sizes={sizes} loading={priority ? "eager" : "lazy"} fetchPriority={priority ? "high" : "auto"} />
      </div>
      {didascalia && <figcaption className="didascalia">{didascalia}</figcaption>}
    </figure>
  );
}
