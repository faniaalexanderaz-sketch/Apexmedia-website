"use client";

import dynamic from "next/dynamic";

// "Trova il tuo colore" è sotto la piega: si carica dopo, così la copertina arriva prima.
export const TrovaColorePigro = dynamic(() => import("./TrovaColore").then((m) => m.TrovaColore), {
  ssr: false,
  loading: () => <section className="pagina trova trova--attesa" id="trova" aria-label="Trova il tuo colore" />,
});
