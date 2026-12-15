"use client";

import { ArrowRight, Storefront, UserCircle } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { Logotipo } from "@/components/ui/Logo";
import { useAvvio } from "@/components/guscio/Avvio";
import { useBanco } from "@/lib/store";
import type { Ruolo } from "@/lib/tipi";

const RUOLI: { ruolo: Ruolo; titolo: string; testo: string; Icona: typeof Storefront }[] = [
  { ruolo: "titolare", titolo: "Entra come titolare (demo)", testo: "Cassa, fatture, clienti, conti e chiusura della giornata.", Icona: Storefront },
  { ruolo: "commessa", titolo: "Entra come commessa (demo)", testo: "Solo la cassa e i propri scontrini di oggi. Gli annulli li approva il titolare.", Icona: UserCircle },
];

export function Accesso() {
  useAvvio();
  const router = useRouter();
  const entra = (r: Ruolo) => {
    useBanco.getState().entra(r);
    router.push("/cassa");
  };
  return (
    <main className="min-h-dvh px-5 py-8 md:px-12 md:py-12">
      <div className="mx-auto grid max-w-[1080px] items-start gap-12 lg:grid-cols-[1fr_340px] lg:gap-20">
        <section>
          <Logotipo />
          <h1 className="mt-14 max-w-[15ch] text-[44px] font-semibold leading-[1.02] tracking-[-0.035em] text-inchiostro md:text-[64px]">
            Apri il banco.
          </h1>
          <p className="mt-5 max-w-[46ch] text-[17px] leading-relaxed text-grafite">
            Il gestionale di cassa e fatturazione di <span className="evidenzia text-nero">Bottega Galimberti</span>, gastronomia in via dei Guasco ad Alessandria:
            scontrini al banco, fatture elettroniche ai clienti business, conti e chiusura di fine giornata.
          </p>
          <div className="mt-10 grid max-w-[620px] gap-3">
            {RUOLI.map(({ ruolo, titolo, testo, Icona }) => (
              <button
                key={ruolo}
                onClick={() => entra(ruolo)}
                className="group flex min-h-[84px] items-center gap-4 rounded-l bg-bianco px-5 py-4 text-left ring-1 ring-riga-forte transition-[box-shadow,transform] hover:ring-2 hover:ring-inchiostro active:translate-y-px"
              >
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-m bg-inchiostro-velo text-inchiostro">
                  <Icona size={26} weight="duotone" />
                </span>
                <span className="flex-1">
                  <span className="block text-[17px] font-semibold text-nero">{titolo}</span>
                  <span className="mt-0.5 block text-[14px] text-grafite">{testo}</span>
                </span>
                <ArrowRight size={22} className="text-inchiostro transition-transform group-hover:translate-x-1" />
              </button>
            ))}
          </div>
          <p className="mt-8 flex max-w-[620px] items-start gap-2.5 border-l-[3px] border-bordeaux pl-3 text-[14px] text-nero">
            Demo con dati inventati. Nessun documento ha valore fiscale.
          </p>
          <p className="mt-3 max-w-[620px] text-[13px] text-grafite">
            Non invia niente all&apos;Agenzia delle Entrate né allo SdI e non è un registratore telematico. Nessuna password: i dati restano in questo browser.
          </p>
        </section>

        <aside aria-label="Orari della bottega" className="hidden lg:block">
          <div className="mx-auto w-[300px] rotate-[1.2deg] drop-shadow-[0_14px_22px_rgb(25_29_43/0.18)]">
            <div className="carta-termica seghettato mono px-6 pb-9 pt-7 text-[12.5px] leading-[1.65]">
              <p className="text-center text-[14px] font-semibold tracking-[0.06em]">BOTTEGA GALIMBERTI</p>
              <p className="text-center">Via dei Guasco 14 · Alessandria</p>
              <p className="my-3 border-t border-dashed border-[#23242a]/50" />
              <p className="text-center font-semibold tracking-[0.08em]">ORARI DEL BANCO</p>
              <div className="mt-2 space-y-0.5">
                {[
                  ["Lunedì", "chiuso"],
                  ["Mar – Sab", "8:00–13:00"],
                  ["", "16:00–19:30"],
                  ["Domenica", "9:00–13:00"],
                ].map(([g, o], i) => (
                  <p key={i} className="flex justify-between">
                    <span>{g}</span>
                    <span>{o}</span>
                  </p>
                ))}
              </div>
              <p className="my-3 border-t border-dashed border-[#23242a]/50" />
              <p>SALUMI · FORMAGGI · PIATTI PRONTI</p>
              <p>VINI · CESTI REGALO · CATERING</p>
              <p className="my-3 border-t border-dashed border-[#23242a]/50" />
              <p className="text-center text-[11px] font-semibold uppercase tracking-[0.06em] text-bordeaux">DEMO – documento senza valore fiscale</p>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
