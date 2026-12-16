import FOTO from "@/lib/foto.json";

type Voce = { w: number; h: number; sizes: number[]; blur: string };
const archivio = FOTO as Record<string, Voce>;

export const datiFoto = (nome: string) => archivio[nome];

type Props = {
  nome: string;
  alt: string;
  /** attributo sizes dell'immagine, es. "(max-width: 900px) 100vw, 46vw" */
  sizes?: string;
  priorita?: boolean;
  className?: string;
  style?: React.CSSProperties;
  posizione?: string;
};

/** Foto con AVIF e WebP responsive, segnaposto sfocato e caricamento lazy. */
export function Foto({ nome, alt, sizes = "100vw", priorita = false, className, style, posizione }: Props) {
  const f = archivio[nome];
  if (!f) return <div className={`foto ${className ?? ""}`} style={style} />;
  const set = (ext: string) => f.sizes.map((w) => `/img/${nome}-${w}.${ext} ${w}w`).join(", ");
  const media = f.sizes[Math.min(1, f.sizes.length - 1)];
  return (
    <div className={`foto ${className ?? ""}`} style={{ backgroundImage: `url(${f.blur})`, ...style }}>
      <picture>
        <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
        <source type="image/webp" srcSet={set("webp")} sizes={sizes} />
        <img
          src={`/img/${nome}-${media}.webp`}
          alt={alt}
          width={f.w}
          height={f.h}
          loading={priorita ? "eager" : "lazy"}
          fetchPriority={priorita ? "high" : "auto"}
          decoding="async"
          style={posizione ? { objectPosition: posizione } : undefined}
        />
      </picture>
    </div>
  );
}
