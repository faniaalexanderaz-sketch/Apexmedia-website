"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { SCELTE } from "@data/scelte";
import { vaiConFlip } from "@/lib/passaggio";
import { IconaScelta } from "../IconaScelta";

/** "Cosa devi fare oggi?": quattro scelte grandi, una per riga, come allo sportello informazioni. */
export function CosaDeviFare() {
  const router = useRouter();
  return (
    <section aria-labelledby="titolo-cosa" className="contenitore pt-24 md:pt-32">
      <div className="griglia items-end gap-y-6">
        <div className="col-span-12 md:col-span-7" data-rivela>
          <p className="occhiello">Per iniziare</p>
          <h2 id="titolo-cosa" className="titolo-2 mt-3">
            Cosa devi fare oggi?
          </h2>
        </div>
        <p className="col-span-12 text-muto md:col-span-5 md:text-right" data-rivela>
          Scegli una delle quattro strade. Ognuna ti porta a destinazione in pochi passi.
        </p>
      </div>
      <ul className="mt-10 border-b border-pietra-2">
        {SCELTE.map((s) => (
          <li key={s.id} data-rivela>
            <Link
              href={s.href}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                router.prefetch(s.href);
                vaiConFlip(e.currentTarget, s.href, (h) => router.push(h));
              }}
              data-flip-id={`scelta-${s.id}`}
              className="scelta-riga group grid grid-cols-[auto_1fr] items-center gap-x-5 gap-y-1 border-t border-pietra-2 bg-avorio py-7 transition-colors duration-300 hover:bg-carta focus-visible:bg-carta sm:grid-cols-[auto_1fr_auto] md:gap-x-8 md:py-9"
            >
              <span className="scelta-icona grid h-14 w-14 place-items-center rounded-full border border-ottone text-notte transition-colors duration-300 group-hover:bg-notte group-hover:text-avorio md:h-16 md:w-16">
                <IconaScelta id={s.id} className="h-7 w-7 md:h-8 md:w-8" />
              </span>
              <span className="min-w-0">
                <span className="scelta-titolo block font-serif text-[1.55rem] leading-tight text-notte md:text-[2.1rem]" style={{ fontVariationSettings: '"opsz" 40', fontWeight: 500 }}>
                  {s.titolo}
                </span>
                <span data-sparisce className="scelta-dopo grid">
                  <span className="overflow-hidden">
                    <span className="block pt-2 text-[1.0625rem] text-muto">{s.dopo}</span>
                  </span>
                </span>
              </span>
              <span data-sparisce className="col-span-2 mt-3 inline-flex items-center gap-3 justify-self-start font-semibold text-notte sm:col-span-1 sm:mt-0 sm:justify-self-end">
                {s.azione}
                <span aria-hidden className="grid h-10 w-10 place-items-center rounded-full bg-notte text-avorio transition-transform duration-300 group-hover:translate-x-1">
                  →
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
