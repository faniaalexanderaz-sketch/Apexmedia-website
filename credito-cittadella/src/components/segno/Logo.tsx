import { esagono, monogramma, stella } from "@/lib/pianta";

const STELLA = stella(30);
const INTERNO = esagono(13.5);
const [C1, C2] = monogramma(9);

/** Monogramma CC dentro la pianta a stella. Decorativo: il nome è nel testo accanto. */
export function Monogramma({ className = "", titolo }: { className?: string; titolo?: string }) {
  return (
    <svg viewBox="-32 -32 64 64" className={className} role={titolo ? "img" : undefined} aria-hidden={titolo ? undefined : true} aria-label={titolo}>
      <path d={STELLA} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="miter" className="logo-stella" />
      <path d={INTERNO} fill="none" stroke="var(--c-ottone)" strokeWidth="1" opacity="0.9" className="logo-interno" />
      <path d={C1} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="butt" />
      <path d={C2} fill="none" stroke="var(--c-ottone)" strokeWidth="2.4" strokeLinecap="butt" />
    </svg>
  );
}

export function Logo({ suNotte = false }: { suNotte?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <span data-flip-id="logo-cc" className={`block h-11 w-11 shrink-0 ${suNotte ? "text-avorio" : "text-notte"}`}>
        <Monogramma className="h-full w-full" />
      </span>
      <span className="leading-none">
        <span className={`block font-serif text-[1.3rem] font-semibold tracking-[-0.01em] ${suNotte ? "text-avorio" : "text-notte"}`} style={{ fontVariationSettings: '"opsz" 32' }}>
          Credito Cittadella
        </span>
        <span className={`mt-1 block text-[0.75rem] font-medium tracking-[0.08em] uppercase ${suNotte ? "text-ottone-chiaro" : "text-ottone-testo"}`}>
          <span className="hidden sm:inline">Filiale di </span>Alessandria Centro
        </span>
      </span>
    </span>
  );
}
