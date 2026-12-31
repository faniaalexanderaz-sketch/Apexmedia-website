"use client";

import Link from "next/link";
import { useEffect } from "react";

/**
 * Sul telefono, quando il campo della targa esce dallo schermo, l'azione principale resta a portata di pollice.
 * Finché l'apertura si vede la barra non c'è: un solo tasto rosso per schermata.
 */
export default function BarraAzioni({ sentinella = "form-targa" }: { sentinella?: string }) {
  useEffect(() => {
    const el = document.getElementById(sentinella);
    if (!el) return;
    const oss = new IntersectionObserver(([v]) => {
      document.body.classList.toggle("barra-su", !v.isIntersecting && v.boundingClientRect.top < 0);
    });
    oss.observe(el);
    return () => {
      oss.disconnect();
      document.body.classList.remove("barra-su");
    };
  }, [sentinella]);

  return (
    <nav
      aria-label="Azioni rapide"
      className="barra-azioni fixed inset-x-0 bottom-0 z-40 flex items-center gap-4 border-t border-[var(--filo)] bg-white px-3 pb-[calc(8px+env(safe-area-inset-bottom))] pt-2 lg:hidden"
    >
      <Link href="/preventivo" className="btn btn-piccolo flex-1 whitespace-nowrap">
        Preventivo in 1 minuto
      </Link>
      <Link href="/stato" className="flex min-h-11 items-center whitespace-nowrap pr-1 text-[15px] font-semibold underline underline-offset-4">
        Segui l&apos;auto
      </Link>
    </nav>
  );
}
