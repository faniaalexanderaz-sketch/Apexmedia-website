"use client";

import Link from "next/link";
import { useOra } from "@/lib/ora";
import { statoFiliale } from "@/lib/stato";
import { tabellone, etichetta } from "@/lib/coda";
import { festivo } from "@/lib/festivi";
import { dataLunga } from "@/lib/tempo";
import { Tabellone } from "../Tabellone";

/** "Oggi in filiale": stato dello sportello, orari e attesa alla cassa, a tabellone. */
export function Oggi() {
  const o = useOra(5_000);
  const s = o ? statoFiliale(o.ora) : null;
  const t = o && s?.sportelloAperto ? tabellone("cassa", o.ora.iso, s.msDaApertura) : null;
  const fest = o ? festivo(o.ora.iso) : null;

  return (
    <section aria-labelledby="titolo-oggi" className="border-y border-pietra bg-carta">
      <div className="contenitore griglia gap-y-10 py-14">
        <div className="col-span-12 lg:col-span-4" data-rivela>
          <p className="occhiello">{o ? dataLunga(o.ora.iso) : "Oggi"}</p>
          <h2 id="titolo-oggi" className="titolo-2 mt-3">
            Oggi in filiale
          </h2>
          <p className="mt-4 flex items-start gap-3 text-[1.125rem]" aria-live="polite">
            <span className="punto-vivo mt-2.5" data-aperto={String(!!s?.sportelloAperto)} aria-hidden />
            <span>
              <strong className="block font-semibold text-notte">{s ? s.breve : "Orari dello sportello"}</strong>
              <span className="text-muto">{fest ? `Oggi è ${fest}: la filiale è chiusa.` : s?.dettaglio}</span>
            </span>
          </p>
        </div>

        <dl className="col-span-12 grid gap-px overflow-hidden rounded-[6px] border border-pietra bg-pietra sm:grid-cols-3 lg:col-span-8">
          <div className="bg-carta p-6" data-rivela>
            <dt className="text-[0.95rem] text-muto">Sportello, mattina</dt>
            <dd className="mt-3 text-[clamp(1.2rem,1.5vw,1.35rem)]">
              <Tabellone valore="8:30 13:30" etichetta="dalle 8:30 alle 13:30" />
            </dd>
          </div>
          <div className="bg-carta p-6" data-rivela>
            <dt className="text-[0.95rem] text-muto">Sportello, pomeriggio</dt>
            <dd className="mt-3 text-[clamp(1.2rem,1.5vw,1.35rem)]">
              <Tabellone valore="14:45 16:00" etichetta="dalle 14:45 alle 16:00" />
            </dd>
          </div>
          <div className="bg-carta p-6" data-rivela>
            <dt className="text-[0.95rem] text-muto">Attesa alla cassa adesso</dt>
            <dd className="mt-3 text-[clamp(1.2rem,1.5vw,1.35rem)]">
              {t ? (
                <>
                  <Tabellone valore={String(t.minuti).padStart(2, "0")} etichetta="minuti di attesa" />
                  <span className="ml-2 text-[1rem] text-muto">minuti</span>
                  <span className="mt-2 block text-[0.95rem] text-muto">
                    Ora serviamo <span className="cifre font-semibold text-notte">{etichetta("cassa", t.ultimo)}</span>
                  </span>
                </>
              ) : (
                <span className="block text-[1.05rem] leading-snug text-grafite">
                  Sportello chiuso.{" "}
                  <Link href="/prenota" className="link">
                    Prenota un appuntamento
                  </Link>
                </span>
              )}
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
