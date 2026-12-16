import foto from "@/lib/foto.json";

type Voce = { w: number; h: number; sizes: number[]; blur: string };
const FOTO = foto as Record<string, Voce>;

/** Foto in bianco e nero: AVIF + WebP responsive, lazy, con segnaposto sfocato. */
export function Foto({
  nome,
  alt,
  sizes = "100vw",
  priorita = false,
  tendina = true,
  className = "",
  didascalia,
}: {
  nome: string;
  alt: string;
  sizes?: string;
  priorita?: boolean;
  tendina?: boolean;
  className?: string;
  didascalia?: string;
}) {
  const v = FOTO[nome];
  if (!v) throw new Error(`Foto mancante: ${nome}`);
  const set = (ext: string) => v.sizes.map((s) => `/img/${nome}-${s}.${ext} ${s}w`).join(", ");
  const media = v.sizes[Math.min(1, v.sizes.length - 1)];
  return (
    <>
      <figure className={`foto ${className}`} data-tendina={tendina ? "" : undefined} style={{ backgroundImage: `url(${v.blur})`, backgroundSize: "cover" }}>
        <picture>
          <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
          <source type="image/webp" srcSet={set("webp")} sizes={sizes} />
          <img
            src={`/img/${nome}-${media}.webp`}
            alt={alt}
            width={v.w}
            height={v.h}
            loading={priorita ? "eager" : "lazy"}
            decoding="async"
            fetchPriority={priorita ? "high" : undefined}
          />
        </picture>
      </figure>
      {didascalia && <p className="didascalia">{didascalia}</p>}
    </>
  );
}
