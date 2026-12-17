import immagini from "@data/immagini.json";

type Voce = { w: number; h: number; sfocata: string; alfa?: boolean; larghezze: number[] };
const ELENCO = immagini as Record<string, Voce>;

type Props = {
  nome: string;
  alt: string;
  /** Larghezza a schermo, per scegliere il file giusto. */
  sizes: string;
  /** true per le immagini della prima schermata. */
  subito?: boolean;
  className?: string;
};

/** Fotografia in AVIF e WebP a 640, 1280 e 2400 px, con segnaposto sfocato. */
export function Foto({ nome, alt, sizes, subito, className }: Props) {
  const v = ELENCO[nome];
  if (!v) return <span className={`foto foto--manca ${className ?? ""}`} role="img" aria-label={alt} />;
  const serie = (est: string) => v.larghezze.map((l) => `/foto/${nome}-${l}.${est} ${l}w`).join(", ");
  const ultima = v.larghezze[Math.min(1, v.larghezze.length - 1)];
  return (
    <picture className={`foto ${v.alfa ? "foto--ritaglio" : ""} ${className ?? ""}`} style={v.alfa ? undefined : { backgroundImage: `url(${v.sfocata})` }}>
      <source type="image/avif" srcSet={serie("avif")} sizes={sizes} />
      <source type="image/webp" srcSet={serie("webp")} sizes={sizes} />
      <img src={`/foto/${nome}-${ultima}.webp`} alt={alt} width={v.w} height={v.h} loading={subito ? "eager" : "lazy"} decoding="async" fetchPriority={subito ? "high" : undefined} />
    </picture>
  );
}

export const haFoto = (nome: string) => Boolean(ELENCO[nome]);
