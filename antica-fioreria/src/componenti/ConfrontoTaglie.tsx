/* Confronto delle taglie: sagome piatte in scala accanto a una bottiglia da 30 cm.
   Si disegna solo quando ci sono le misure vere in centimetri: senza, non compare. */
import type { CSSProperties } from "react";
import type { Prodotto } from "@/lib/catalogo";
import type { Misura } from "@/lib/misure";

const BOTTIGLIA_CM = 30;

export function ConfrontoTaglie({ p, misure }: { p: Prodotto; misure: Record<string, Misura> }) {
  const taglie = p.taglie.filter((t) => misure[t.id]);
  if (taglie.length === 0) return null;
  const massimo = Math.max(BOTTIGLIA_CM, ...taglie.map((t) => misure[t.id].a));
  const ritaglio = p.immagine.tipo === "ritaglio" ? `url(${p.immagine.base}-${p.immagine.larghezze[0]}.webp)` : null;
  return (
    <section className="confronto" aria-labelledby="confronto-titolo">
      <h2 className="nome" id="confronto-titolo">Quanto è grande</h2>
      <ul className="confronto__riga">
        <li style={{ "--alto": BOTTIGLIA_CM / massimo } as CSSProperties}>
          <svg className="confronto__bottiglia" viewBox="0 0 30 100" preserveAspectRatio="none" aria-hidden="true">
            <path d="M12 0h6v22c0 6 7 9 7 18v56c0 2-2 4-4 4H9c-2 0-4-2-4-4V40c0-9 7-12 7-18z" />
          </svg>
          <span className="dato">Bottiglia · {BOTTIGLIA_CM} cm</span>
        </li>
        {taglie.map((t) => (
          <li key={t.id} style={{ "--alto": misure[t.id].a / massimo, "--largo": misure[t.id].l / misure[t.id].a } as CSSProperties}>
            <span className="confronto__sagoma" style={ritaglio ? { maskImage: ritaglio, WebkitMaskImage: ritaglio } : undefined} />
            <span className="dato">{t.nome} · {misure[t.id].a} × {misure[t.id].l} cm</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
