"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { STILI } from "@/lib/offerta";
import { esempioPerStile } from "@/lib/portfolio";
import { Anteprima, Copertina } from "@/components/VideoDemo";

/**
 * I 12 stili come il pannello "effetti" di un programma di montaggio:
 * elenco con ricerca vera a sinistra, anteprima dello stile scelto a destra.
 */
export default function Effetti() {
  const [scelto, setScelto] = useState(STILI[0].slug);
  const [cerca, setCerca] = useState("");
  const id = useId();
  const lista = STILI.filter((s) => (s.nome + " " + s.idealePer).toLowerCase().includes(cerca.trim().toLowerCase()));
  const stile = STILI.find((s) => s.slug === scelto)!;
  const esempio = esempioPerStile(scelto);

  return (
    <div className="pannello">
      <div className="pannello-testa">
        <span className="pallini" aria-hidden>
          <i />
          <i />
          <i />
        </span>
        <span className="etichetta text-panna/80">Effetti</span>
        <span className="etichetta text-fumo">Preset di stile · {STILI.length}</span>
      </div>
      <div className="grid md:grid-cols-[1.15fr_1fr]">
        <div className="border-b border-panna/10 md:border-b-0 md:border-r">
          <div className="border-b border-panna/10 p-3">
            <label htmlFor={id} className="sr-only">
              Cerca uno stile
            </label>
            <input
              id={id}
              type="search"
              value={cerca}
              onChange={(e) => setCerca(e.target.value)}
              placeholder="Cerca: ristorante, prodotto, app…"
              className="mono min-h-11 w-full border border-panna/15 bg-ink px-3 text-[14px] text-panna placeholder:text-fumo/70 focus:border-lime"
            />
          </div>
          <ul className="max-h-[520px] overflow-y-auto" role="listbox" aria-label="Stili">
            {lista.map((s) => {
              const i = STILI.indexOf(s);
              const attivo = s.slug === scelto;
              return (
                <li key={s.slug} role="option" aria-selected={attivo}>
                  <button
                    type="button"
                    onClick={() => setScelto(s.slug)}
                    onMouseEnter={() => setScelto(s.slug)}
                    className={`group grid w-full grid-cols-[44px_1fr_auto] items-center gap-3 border-b border-panna/8 px-4 py-3 text-left transition-colors ${
                      attivo ? "bg-lime text-ink" : "hover:bg-panna/5"
                    }`}
                  >
                    <span className={`mono text-[12px] ${attivo ? "text-ink/70" : "text-fumo"}`}>FX{String(i + 1).padStart(2, "0")}</span>
                    <span>
                      <span className="block font-semibold">{s.nome}</span>
                      <span className={`block truncate text-[14px] ${attivo ? "text-ink/75" : "text-fumo"}`}>{s.idealePer}</span>
                    </span>
                    <span className={`mono text-[11px] ${attivo ? "text-ink" : "text-fumo"}`}>{esempioPerStile(s.slug) ? "▶ VIDEO" : "PRESET"}</span>
                  </button>
                </li>
              );
            })}
            {lista.length === 0 ? <li className="mono p-4 text-[13px] text-fumo">Nessuno stile trovato. Prova un&apos;altra parola.</li> : null}
          </ul>
        </div>
        <div className="flex flex-col gap-5 p-5 md:p-7">
          <div className="crocini relative mx-auto aspect-[9/16] w-full max-w-[260px] overflow-hidden bg-ink [container-type:inline-size]">
            {esempio ? (
              <Anteprima key={esempio.slug} src={`/portfolio/${esempio.slug}-anteprima.mp4`} poster={`/portfolio/${esempio.slug}.jpg`} titolo={`Esempio: ${esempio.titolo}`} />
            ) : (
              <Copertina slug={stile.slug} />
            )}
          </div>
          <div>
            <p className="font-display text-[28px] font-bold leading-none tracking-tight">{stile.nome}</p>
            <p className="mt-3 text-fumo">{stile.breve}</p>
            <p className="mono mt-4 text-[13px] text-panna/80">
              <span className="text-fumo">NEGLI ANNUNCI ·</span> {stile.esempio}
            </p>
            <Link href={`/stili#${stile.slug}`} className="link mt-5 inline-block font-semibold text-lime">
              Apri lo stile
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
