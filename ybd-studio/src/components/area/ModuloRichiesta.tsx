"use client";

import { useActionState } from "react";
import { creaRichiesta } from "@/lib/azioni";
import type { Esito } from "@/lib/regole";
import { DURATA_YOUTUBE, FORMATI, OBIETTIVI } from "@/lib/moduli";
import SceltaDurata from "../SceltaDurata";
import { STILI } from "@/lib/offerta";
import CaricaFile from "./CaricaFile";
import { Copertina } from "../VideoDemo";

const campo =
  "mt-2 min-h-14 w-full rounded-2xl border border-panna/20 bg-ink-2 px-4 text-[17px] text-panna placeholder:text-fumo/70";

function Errore({ e }: { e?: string }) {
  return e ? (
    <p role="alert" className="mt-2 text-[15px] font-medium text-corallo">
      {e}
    </p>
  ) : null;
}

export default function ModuloRichiesta({
  soloVerticale,
  stileIniziale,
  youtube = false,
}: {
  soloVerticale: boolean;
  stileIniziale?: string;
  youtube?: boolean;
}) {
  const [esito, azione, invio] = useActionState<Esito, FormData>(creaRichiesta, null);
  const c = esito?.campi ?? {};

  return (
    <form action={azione} className="flex flex-col gap-10" noValidate>
      {esito?.errore ? (
        <p role="alert" className="rounded-2xl bg-corallo p-4 font-semibold text-ink">
          {esito.errore}
        </p>
      ) : null}

      <fieldset>
        <legend className="titolo text-[26px]">1. A cosa serve il video?</legend>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {Object.entries(OBIETTIVI).map(([k, v], i) => (
            <label
              key={k}
              className="flex min-h-14 cursor-pointer items-center gap-3 rounded-2xl bg-ink-2 px-4 py-3 ring-1 ring-panna/15 transition-colors has-[:checked]:bg-lime has-[:checked]:text-ink"
            >
              <input type="radio" name="obiettivo" value={k} defaultChecked={i === 0} className="h-5 w-5 accent-[#16121F]" />
              {v}
            </label>
          ))}
        </div>
        <Errore e={c.obiettivo} />
      </fieldset>

      <fieldset>
        <legend className="titolo text-[26px]">2. Che stile ti piace?</legend>
        <p className="mt-1 text-fumo">Tocca un riquadro. Non sei sicuro? Scrivilo nelle note e scegliamo noi.</p>
        <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {STILI.map((s, i) => (
            <label key={s.slug} className="group cursor-pointer">
              <input
                type="radio"
                name="stile"
                value={s.slug}
                defaultChecked={stileIniziale ? stileIniziale === s.slug : i === 0}
                className="peer sr-only"
              />
              <span className="block overflow-hidden rounded-2xl ring-2 ring-transparent transition peer-checked:ring-lime peer-focus-visible:ring-panna">
                <span className="relative block aspect-[9/16] w-full [container-type:inline-size] transition-transform duration-200 group-hover:scale-[1.03]">
                  <Copertina slug={s.slug} />
                </span>
              </span>
              <span className="mt-2 block text-[14px] font-semibold leading-tight">{s.nome}</span>
            </label>
          ))}
        </div>
        <Errore e={c.stile} />
      </fieldset>

      <fieldset>
        <legend className="titolo text-[26px]">3. Formato e durata</legend>
        <label htmlFor="formato" className="sr-only">
          Formato
        </label>
        <select id="formato" name="formato" className={campo} defaultValue="9:16" aria-invalid={!!c.formato}>
          {Object.entries(FORMATI)
            .filter(([k]) => !soloVerticale || k === "9:16")
            .map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
        </select>
        <Errore e={c.formato} />
        <p className="mt-5 font-semibold">Durata</p>
        {youtube ? (
          <>
            <input type="hidden" name="durata" value="600" />
            <p className="mt-2 text-fumo">{DURATA_YOUTUBE["600"]}</p>
          </>
        ) : soloVerticale ? (
          <>
            <input type="hidden" name="durata" value="30" />
            <p className="mt-2 text-fumo">Con la Prova il video dura 15 secondi.</p>
          </>
        ) : (
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <SceltaDurata nome="durata" />
            <span className="text-[15px] text-fumo">Scegli tu, senza costi in più.</span>
          </div>
        )}
        <Errore e={c.durata} />
      </fieldset>

      <fieldset className="flex flex-col gap-6">
        <legend className="titolo text-[26px]">4. Cosa deve dire</legend>
        <div>
          <label htmlFor="testo" className="font-semibold">
            Testo o offerta da mettere nel video
          </label>
          <textarea
            id="testo"
            name="testo"
            rows={4}
            required
            aria-invalid={!!c.testo}
            placeholder="Es. Saldi -30% su tutte le sneaker fino a domenica. Spedizione gratis."
            className={`${campo} py-3`}
          />
          <Errore e={c.testo} />
        </div>
        <div>
          <label htmlFor="link" className="font-semibold">
            Link al sito o al prodotto
          </label>
          <input id="link" name="link" type="url" inputMode="url" placeholder="https://" className={campo} aria-invalid={!!c.link} />
          <Errore e={c.link} />
        </div>
        <CaricaFile
          nome="logo_url"
          etichetta="Il tuo logo"
          cartella="loghi"
          accetta="image/png,image/jpeg,image/svg+xml,image/webp,application/pdf"
          aiuto="PNG, SVG, JPG o PDF, fino a 10 MB."
          errore={c.logo_url}
        />
      </fieldset>

      <fieldset className="grid gap-6 sm:grid-cols-2">
        <legend className="titolo mb-4 text-[26px]">5. Ultimi dettagli</legend>
        <div>
          <label htmlFor="scadenza" className="font-semibold">
            Ti serve entro (facoltativo)
          </label>
          <input id="scadenza" name="scadenza" type="date" className={campo} aria-invalid={!!c.scadenza} />
          <Errore e={c.scadenza} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="note" className="font-semibold">
            Note (facoltativo)
          </label>
          <textarea
            id="note"
            name="note"
            rows={3}
            placeholder="Colori, musica, un video che ti piace, chi deve vederlo…"
            className={`${campo} py-3`}
          />
        </div>
      </fieldset>

      <button type="submit" className="btn btn-lime self-start" disabled={invio} aria-busy={invio}>
        {invio ? "Invio…" : "Manda la richiesta"} {invio ? null : <span className="freccia" aria-hidden>→</span>}
      </button>
    </form>
  );
}
