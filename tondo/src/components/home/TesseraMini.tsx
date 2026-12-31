"use client";

import Link from "next/link";
import { TIMBRI_PER_PREMIO } from "@/lib/timbri";
import { useIdratato, useTondo } from "@/lib/store";
import { Tessera } from "../fedelta/Tessera";

export function FedeltaHome() {
  const pronto = useIdratato((s) => s.pronto);
  const tessera = useTondo((s) => s.tessera);
  const timbri = pronto ? tessera.timbri : 0;
  const premi = pronto ? tessera.codici.filter((c) => !c.usato).length : 0;
  return (
    <section id="fedelta" className="relative bg-[var(--color-cartone)] pt-24 pb-28 md:pt-36 md:pb-28" aria-labelledby="fedelta-titolo">
      <div className="contenitore grid items-center gap-x-16 gap-y-8 lg:grid-cols-[1.1fr_1fr]">
        <div className="lg:order-2">
          <h2 id="fedelta-titolo" className="titolo titolo-l max-w-[14ch]" style={{ lineHeight: 1 }}>
            Dieci timbri, la pizza dopo è gratis
          </h2>
          <ul className="mt-5 max-w-[44ch] space-y-1.5 text-[1.02rem] leading-snug">
            <li>Ogni pizza ordinata qui vale un timbro. Fritti e bibite no.</li>
            <li>Al decimo timbro esce un codice: vale la pizza più cara dell&apos;ordine dopo.</li>
            <li>Niente app e niente registrazione: la tessera vive in questo browser.</li>
          </ul>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/fedelta" className="btn btn-nero">
              Apri la tessera
            </Link>
            <p className="prezzo text-[1.05rem]">
              {timbri}/{TIMBRI_PER_PREMIO} timbri{premi ? ` · ${premi} pizza gratis da usare` : ""}
            </p>
          </div>
        </div>
        <div className="lg:order-1">
          <Tessera timbri={timbri} premi={premi} animati={0} />
        </div>
      </div>
    </section>
  );
}
