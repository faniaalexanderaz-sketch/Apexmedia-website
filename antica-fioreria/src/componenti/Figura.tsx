/* Immagine di una composizione: ritaglio con le sue due ombre, oppure foto originale in riquadro netto. */
import type { CSSProperties } from "react";
import type { Immagine } from "@/lib/catalogo";

function serie(img: Immagine, formato: "avif" | "webp"): string {
  return img.larghezze.map((l) => `${img.base}-${l}.${formato} ${l}w`).join(", ");
}

export function Figura({ img, alt, sizes, urgente = false, appoggia = false, misura, stile }: {
  img: Immagine; alt: string; sizes: string; urgente?: boolean; appoggia?: boolean; misura?: "grande" | "piccolo"; stile?: CSSProperties;
}) {
  const media = img.larghezze[Math.min(1, img.larghezze.length - 1)];
  const quadro = (
    <picture>
      <source type="image/avif" srcSet={serie(img, "avif")} sizes={sizes} />
      <source type="image/webp" srcSet={serie(img, "webp")} sizes={sizes} />
      <img
        src={`${img.base}-${media}.webp`} width={img.l} height={img.a} alt={alt}
        {...(urgente ? { fetchPriority: "high" as const } : { loading: "lazy" as const })} decoding="async"
      />
    </picture>
  );
  if (img.tipo === "foto") return quadro;
  const classi = ["oggetto", appoggia && "oggetto--appoggia", misura && `oggetto--${misura}`].filter(Boolean).join(" ");
  return (
    <span className={classi} style={{ "--base-c": `${img.baseC}%`, "--base-l": `${img.baseL}%`, ...stile } as CSSProperties}>
      {quadro}
    </span>
  );
}
