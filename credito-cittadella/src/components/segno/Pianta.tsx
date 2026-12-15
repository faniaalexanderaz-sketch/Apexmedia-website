import { esagono, rivellini, stella } from "@/lib/pianta";

/** La pianta della Cittadella a linea sottile d'ottone. `traccia` per disegnarla con GSAP. */
export function Pianta({ className = "", spessore = 1, conRivellini = true, conInterno = true }: { className?: string; spessore?: number; conRivellini?: boolean; conInterno?: boolean }) {
  return (
    <svg viewBox="-102 -102 204 204" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={spessore} vectorEffect="non-scaling-stroke">
      <path d={stella(100)} data-traccia vectorEffect="non-scaling-stroke" />
      <path d={stella(88)} data-traccia opacity="0.55" vectorEffect="non-scaling-stroke" />
      {conRivellini && <path d={rivellini(100)} data-traccia opacity="0.8" vectorEffect="non-scaling-stroke" />}
      {conInterno && <path d={esagono(34)} data-traccia opacity="0.6" vectorEffect="non-scaling-stroke" />}
    </svg>
  );
}

/** Separatore: tre piccole stelle su un filetto, la trama che ritorna tra le sezioni. */
export function Separatore({ className = "" }: { className?: string }) {
  const s = stella(7);
  return (
    <div className={`flex items-center gap-4 text-ottone ${className}`} aria-hidden="true">
      <span className="h-px flex-1 bg-current opacity-60" />
      <svg viewBox="-30 -9 60 18" className="h-4 w-14" fill="none" stroke="currentColor" strokeWidth="0.9">
        <path d={s} transform="translate(-20 0) scale(.7)" />
        <path d={s} />
        <path d={s} transform="translate(20 0) scale(.7)" />
      </svg>
      <span className="h-px flex-1 bg-current opacity-60" />
    </div>
  );
}
