import Image from "next/image";

/**
 * Marchio Olivetti ufficiale (public/brand/olivetti/olivetti.png), mai ridisegnato,
 * ricolorato o deformato. Altezza tra 20 e 24 px, sempre più piccolo del logo Bagnarino.
 * Se la cartella resta vuota, al suo posto compare un riquadro segnaposto.
 */
const PROPORZIONE = 366 / 130;

export function MarchioOlivetti({ altezza = 22, className }: { altezza?: 20 | 22 | 24; className?: string }) {
  const larghezza = Math.round(altezza * PROPORZIONE);
  return (
    <span className={`targa-olivetti ${className ?? ""}`}>
      <Image
        src="/brand/olivetti/olivetti.png"
        alt="Olivetti"
        width={larghezza}
        height={altezza}
        style={{ height: altezza, width: larghezza }}
      />
    </span>
  );
}
