"use client";

import { useEffect, useState } from "react";

/** "TAV. 03 / 06": la cifra scorre come un contachilometri quando cambia la sezione. */
export default function IndicatoreTav() {
  const [n, setN] = useState(1);
  useEffect(() => {
    const sezioni = Array.from(document.querySelectorAll<HTMLElement>("[data-tav]"));
    const visibili = new Map<Element, boolean>();
    const io = new IntersectionObserver(
      (voci) => {
        for (const v of voci) visibili.set(v.target, v.isIntersecting);
        const attiva = sezioni.filter((s) => visibili.get(s)).pop();
        if (attiva) setN(Number(attiva.dataset.tav));
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sezioni.forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  return (
    <p className="ml-auto hidden items-center gap-1.5 border-[1.5px] border-nero bg-nero px-2 py-1 font-mono text-[13px] text-carta md:flex lg:ml-3" aria-label={`Tavola ${n} di 6`}>
      <span className="t-etichetta !text-[11px]">Tav.</span>
      <span aria-hidden="true">0</span>
      <span className="-ml-1.5 relative inline-block h-[1.2em] w-[1.3ch] overflow-hidden" aria-hidden="true">
        <span
          className="absolute left-0 top-0 flex flex-col transition-transform duration-300 ease-[var(--secco)]"
          style={{ transform: `translateY(${-(n - 1) * 1.2}em)` }}
        >
          {[1, 2, 3, 4, 5, 6].map((d) => (
            <span key={d} className="block h-[1.2em] leading-[1.2em]">
              {d}
            </span>
          ))}
        </span>
      </span>
      <span aria-hidden="true">/ 06</span>
    </p>
  );
}
