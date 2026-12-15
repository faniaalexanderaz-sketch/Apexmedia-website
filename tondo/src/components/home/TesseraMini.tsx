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
    <section data-tinta="pomodoro" id="fedelta" className="sezione smerlo bg-[var(--color-pomodoro)]" style={{ ["--smerlo" as string]: "var(--color-pomodoro)" }} aria-labelledby="fedelta-titolo">
      <div className="contenitore grid items-center gap-10 lg:grid-cols-[1fr_1.1fr]">
        <div className="text-[var(--color-crema)]">
          <p className="occhiello inline-block rounded-full bg-[var(--color-crema)] px-3 py-1.5 text-[var(--color-nero)]">La tessera</p>
          <h2 id="fedelta-titolo" className="titolo titolo-l mt-2 max-w-[14ch]">
            Dieci timbri, una pizza la offriamo noi.
          </h2>
          <ul className="mt-6 max-w-[44ch] space-y-2 rounded-[24px] bg-[var(--color-crema)] p-5 text-[var(--color-nero)] [&>li]:relative [&>li]:pl-6 [&>li]:before:absolute [&>li]:before:top-[0.45em] [&>li]:before:left-0 [&>li]:before:h-3 [&>li]:before:w-3 [&>li]:before:rounded-full [&>li]:before:bg-[var(--color-pomodoro)]">
            <li>Ogni pizza ordinata qui vale un timbro. Fritti e bibite no.</li>
            <li>Al decimo timbro ti diamo un codice: vale la pizza più cara del prossimo ordine.</li>
            <li>Niente app, niente registrazione: la tessera vive in questo browser.</li>
          </ul>
        </div>
        <div>
          <Tessera timbri={timbri} premi={premi} animati={0} />
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link href="/fedelta" className="btn btn-nero">
              Apri la tua tessera
            </Link>
            <p className="titolo text-[1.2rem] font-bold text-[var(--color-crema)]">
              {timbri}/{TIMBRI_PER_PREMIO} timbri{premi ? ` · ${premi} pizza gratis da usare` : ""}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
