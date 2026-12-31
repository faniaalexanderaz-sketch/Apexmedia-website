import Image from "next/image";
import type { Ritaglio as Dati } from "@data/foto";

/** Foto ritagliata (sfondo trasparente, ombra già nel file). Sotto la prima schermata si carica quando serve. */
export function Ritaglio({
  r, className = "", sizes, subito = false, deriva = false, muta = false,
}: { r: Dati; className?: string; sizes: string; subito?: boolean; deriva?: boolean; muta?: boolean }) {
  return (
    <Image
      className={`ritaglio ${className}`}
      src={r.src}
      alt={muta ? "" : r.alt}
      width={r.w}
      height={r.h}
      sizes={sizes}
      quality={75}
      loading={subito ? "eager" : "lazy"}
      fetchPriority={subito ? "high" : "auto"}
      data-deriva={deriva ? "" : undefined}
    />
  );
}
