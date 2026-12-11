import Titolo from "../Titolo";
import { BottonePrenota } from "../Prenota";
import PrimaDopo from "../effetti/PrimaDopo";
import { PROBLEMA, PROBLEMA_PLUS } from "@/lib/offerta";

export default function Problema() {
  return (
    <section className="sezione sezione-calda pigra" aria-labelledby="problema-t">
      <div className="bagliore left-[-30%] top-[20%] h-[420px] w-[420px] opacity-40" />
      <div className="wrap relative grid gap-12 md:grid-cols-[1.3fr_1fr] md:items-end md:gap-20">
        <div>
          <p className="etichetta sinistra">{PROBLEMA.occhiello}</p>
          <div className="mt-5">
            <Titolo
              id="problema-t"
              righe={[
                { t: "Un sito fatto bene" },
                { t: "costa 2.000-3.000 €", rosso: "2.000-3.000 €", larga: true },
                { t: "subito.", corsivo: true },
              ]}
              className="text-[clamp(44px,11.4vw,112px)] md:text-[clamp(56px,6.2vw,100px)]"
            />
            <p className="mt-6 max-w-[34ch] text-[20px] leading-snug text-cenere md:text-[24px]" data-sale>
              {PROBLEMA.sotto}
            </p>
          </div>
        </div>
        <ul className="flex flex-col divide-y divide-white/10 border-y border-white/10">
          {PROBLEMA.punti.map((p) => (
            <li key={p.t} className="flex gap-5 py-6" data-sale>
              <span className="mt-1 grid h-8 w-8 flex-none place-items-center rounded-full border border-rosso/70 text-rosso shadow-[0_0_14px_rgb(226_59_51/0.35)]" aria-hidden="true">
                <svg viewBox="0 0 20 20" width="14" height="14">
                  <path d="M5 5l10 10M15 5 5 15" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
                </svg>
              </span>
              <span>
                <span className="block text-[19px] font-bold">{p.t}</span>
                <span className="mt-1 block text-cenere">{p.d}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="wrap relative mt-16 grid gap-12 md:mt-24 md:grid-cols-2 md:items-center md:gap-16">
        <div data-sale>
          <PrimaDopo />
        </div>
        {/* Le frasi del problema come notifiche sul telefono */}
        <div className="relative mx-auto w-full max-w-[420px]">
          <p className="mb-4 text-center text-[13px] font-bold uppercase tracking-[0.2em] text-cenere">Intanto, sul tuo telefono</p>
          <ul className="flex flex-col gap-3" aria-label="Cosa succede con un sito che non funziona">
            {PROBLEMA_PLUS.notifiche.map((n) => (
              <li key={n.t} className="notifica flex items-start gap-3 rounded-[22px] border border-white/10 bg-white/[0.07] p-4 backdrop-blur-xl" data-sale>
                <span className="grid h-10 w-10 flex-none place-items-center rounded-xl bg-gradient-to-b from-[#f0544b] to-rosso-scuro text-[15px] font-extrabold" aria-hidden="true">
                  !
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex justify-between gap-3 text-[12px] text-cenere">
                    <span className="font-bold uppercase tracking-[0.12em]">{n.app}</span>
                    <span>{n.quando}</span>
                  </span>
                  <span className="mt-0.5 block text-[16px] font-bold leading-snug">{n.t}</span>
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-8" data-sale>
            <BottonePrenota origine="problema" testo={PROBLEMA_PLUS.cta} className="w-full !whitespace-normal !text-[16px]" />
          </div>
        </div>
      </div>
    </section>
  );
}
