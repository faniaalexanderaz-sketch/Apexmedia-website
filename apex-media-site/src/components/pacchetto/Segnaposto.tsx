import { inAnteprima } from "@/lib/pacchetto/anteprima";

/** Riquadro tratteggiato per un materiale che manca. Si vede solo in anteprima: sul sito pubblico non c'è nulla. */
export function Segnaposto({ cosa, className = "" }: { cosa: string; className?: string }) {
  if (!inAnteprima()) return null;
  return (
    <div className={`p27-segnaposto ${className}`}>
      <b>Da fornire</b>
      <span>{cosa}</span>
      <small>Visibile solo in anteprima</small>
    </div>
  );
}
