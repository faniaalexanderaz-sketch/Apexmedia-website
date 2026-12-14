import Image from "next/image";

/**
 * Marchio Olivetti ufficiale (public/brand/olivetti/olivetti.png), mai ridisegnato,
 * ricolorato o deformato. Altezza tra 20 e 24 px nelle righe di testo; 28-32 px solo nella
 * targa da concessionario in cima alla home (`hero-partner`).
 * Se la cartella resta vuota, al suo posto compare un riquadro segnaposto.
 */
const PROPORZIONE = 366 / 130;

export function MarchioOlivetti({ altezza = 22, className }: { altezza?: 20 | 22 | 24 | 28 | 32; className?: string }) {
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
