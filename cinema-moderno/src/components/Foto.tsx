"use client";
import { createContext, useContext, useState } from "react";
import IMMAGINI from "@/lib/immagini.json";

// false finché il pannello o il rullo che contiene la foto non sta per vedersi:
// così le foto nascoste non rubano banda a quelle della prima schermata
export const Carica = createContext(true);

type Voce = { w: number; h: number; sizes: number[]; alpha: boolean; blur: string };
const M = IMMAGINI as Record<string, Voce>;

export const misure = (nome: string) => M[nome];

export default function Foto({
  nome,
  alt,
  sizes = "100vw",
  className,
  priorita,
  fuoco,
  style,
}: {
  nome: string;
  alt: string;
  sizes?: string;
  className?: string;
  priorita?: boolean;
  fuoco?: string;
  style?: React.CSSProperties;
}) {
  const v = M[nome];
  const carica = useContext(Carica);
  const [via, setVia] = useState(carica);
  if (carica && !via) setVia(true);
  if (!v) return null;
  const set = (ext: string) => v.sizes.map((w) => `/img/${nome}-${w}.${ext} ${w}w`).join(", ");
  const media = v.sizes[Math.min(1, v.sizes.length - 1)];
  return (
    <picture className={className} style={{ backgroundImage: v.alpha ? undefined : `url(${v.blur})`, ...style }}>
      {(via || priorita) && <source type="image/avif" srcSet={set("avif")} sizes={sizes} />}
      {(via || priorita) && <source type="image/webp" srcSet={set("webp")} sizes={sizes} />}
      {(via || priorita) && (
        // eslint-disable-next-line @next/next/no-img-element -- picture con AVIF/WebP già pronti
        <img
          src={`/img/${nome}-${media}.webp`}
          alt={alt}
          width={v.w}
          height={v.h}
          loading={priorita ? "eager" : "lazy"}
          fetchPriority={priorita ? "high" : undefined}
          decoding="async"
          style={fuoco ? { objectPosition: fuoco } : undefined}
        />
      )}
    </picture>
  );
}
