"use client";

import { useEffect, useState } from "react";

const TASTI = [
  { id: "3", nome: "Terzo piano, le suite" },
  { id: "2", nome: "Secondo piano, le affrescate" },
  { id: "1", nome: "Primo piano, le classiche" },
  { id: "T", nome: "Piano terra, cortile e colazione" },
];

/** L'ascensore, ridotto a quattro tasti piatti: dice a che piano sei e ti ci porta. Compare dopo l'apertura. */
export function Piani() {
  const [attivo, setAttivo] = useState<string | null>(null);
  useEffect(() => {
    const sezioni = TASTI.map((t) => document.getElementById(`piano-${t.id}`)).filter((x): x is HTMLElement => !!x);
    const oss = new IntersectionObserver(
      (voci) => {
        for (const v of voci) {
          const id = v.target.id.replace("piano-", "");
          if (v.isIntersecting) setAttivo(id);
          else setAttivo((a) => (a === id ? null : a));
        }
      },
      { rootMargin: "-45% 0px -54% 0px" },
    );
    sezioni.forEach((s) => oss.observe(s));
    return () => oss.disconnect();
  }, []);
  return (
    <nav className="ascensore" data-visibile={attivo !== null} aria-label="Piani del palazzo">
      {TASTI.map((t) => (
        <a key={t.id} href={`#piano-${t.id}`} aria-label={t.nome} aria-current={attivo === t.id ? "true" : undefined} tabIndex={attivo === null ? -1 : undefined}>
          {t.id}
        </a>
      ))}
    </nav>
  );
}
