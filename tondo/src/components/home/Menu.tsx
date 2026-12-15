"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { CATEGORIE_MENU, MENU } from "@/data/menu";
import type { CategoriaMenu } from "@/data/tipi";
import { euro } from "@/lib/soldi";
import { useTondo } from "@/lib/store";
import { IcoAllergene, IcoFoglia, IcoGoccia, IcoMatita, IcoPeperoncino, IcoPiu, NOMI_ALLERGENI } from "../Icone";

type Filtro = "vegetariana" | "senzaLattosio" | "piccante";
const FILTRI: { id: Filtro; nome: string; Icona: typeof IcoFoglia }[] = [
  { id: "vegetariana", nome: "Vegetariana", Icona: IcoFoglia },
  { id: "senzaLattosio", nome: "Senza lattosio", Icona: IcoGoccia },
  { id: "piccante", nome: "Piccante", Icona: IcoPeperoncino },
];

export function Menu() {
  const aggiungi = useTondo((s) => s.aggiungiVoce);
  const [tab, setTab] = useState<CategoriaMenu>("classiche");
  const [filtri, setFiltri] = useState<Filtro[]>([]);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const voci = MENU.filter((v) => v.categoria === tab).filter((v) => filtri.every((f) => v[f]));

  function tastiera(e: React.KeyboardEvent, i: number) {
    const n = CATEGORIE_MENU.length;
    let j = -1;
    if (e.key === "ArrowRight") j = (i + 1) % n;
    if (e.key === "ArrowLeft") j = (i - 1 + n) % n;
    if (e.key === "Home") j = 0;
    if (e.key === "End") j = n - 1;
    if (j < 0) return;
    e.preventDefault();
    setTab(CATEGORIE_MENU[j].id);
    tabs.current[j]?.focus();
  }

  return (
    <section data-tinta="crema" id="menu" className="sezione smerlo bg-[var(--color-crema)]" style={{ ["--smerlo" as string]: "var(--color-crema)" }} aria-labelledby="menu-titolo">
      <div className="contenitore grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <p className="occhiello">Il menu</p>
          <h2 id="menu-titolo" className="titolo titolo-l mt-2">
            Tutto, anche il fritto.
          </h2>
          <p className="mt-4 text-[var(--color-nero-2)]">Ogni pizza si può modificare: la apri nel configuratore e cambi quello che vuoi.</p>

          <fieldset className="mt-8">
            <legend className="occhiello mb-3">Filtra</legend>
            <div className="flex flex-wrap gap-2">
              {FILTRI.map(({ id, nome, Icona }) => {
                const attivo = filtri.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={attivo}
                    onClick={() => setFiltri((f) => (attivo ? f.filter((x) => x !== id) : [...f, id]))}
                    className={`inline-flex min-h-12 items-center gap-2 rounded-full px-4 font-semibold ${attivo ? "bg-[var(--color-nero)] text-[var(--color-crema)]" : "ring-2 ring-black/20 hover:ring-[var(--color-nero)]"}`}
                  >
                    <Icona size={18} />
                    {nome}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="mt-8 rounded-[22px] bg-[var(--color-pesca)] p-5">
            <p className="font-semibold">Allergeni, detto chiaro.</p>
            <p className="mt-1.5 text-[0.92rem] leading-snug">
              Usiamo farina di grano in tutto il locale: <strong>la cucina non è certificata per celiaci</strong> e ogni piatto può contenere tracce di glutine, latte, frutta a guscio e
              pesce. Se hai un&apos;allergia, scrivilo nelle note o chiamaci prima di ordinare.
            </p>
          </div>
        </div>

        <div>
          <div role="tablist" aria-label="Categorie del menu" className="senza-barra -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:flex-wrap md:px-0">
            {CATEGORIE_MENU.map((c, i) => (
              <button
                key={c.id}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                id={`tab-${c.id}`}
                role="tab"
                type="button"
                aria-selected={tab === c.id}
                aria-controls="pannello-menu"
                tabIndex={tab === c.id ? 0 : -1}
                onClick={() => setTab(c.id)}
                onKeyDown={(e) => tastiera(e, i)}
                className={`min-h-12 flex-none rounded-full px-5 font-[family-name:var(--font-titolo)] text-[0.95rem] font-bold ${tab === c.id ? "bg-[var(--color-oltremare)] text-[var(--color-crema)]" : "bg-white ring-2 ring-black/15 hover:ring-[var(--color-nero)]"}`}
              >
                {c.nome}
              </button>
            ))}
          </div>

          <div id="pannello-menu" role="tabpanel" aria-labelledby={`tab-${tab}`} className="mt-6">
            {voci.length === 0 ? (
              <div className="rounded-[22px] border-2 border-dashed border-black/25 p-8">
                <p className="titolo titolo-s">Qui con questi filtri non c&apos;è niente.</p>
                <p className="mt-2 text-[var(--color-nero-2)]">Togli un filtro, oppure componi la tua pizza: lì scegli tu cosa metterci.</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button type="button" className="btn btn-crema btn-piccolo" onClick={() => setFiltri([])}>
                    Togli i filtri
                  </button>
                  <Link href="/componi" className="btn btn-blu btn-piccolo">
                    Componi la tua
                  </Link>
                </div>
              </div>
            ) : (
              <ul className="divide-y-2 divide-dashed divide-black/15 border-y-2 border-[var(--color-nero)]">
                {voci.map((v) => (
                  <li key={v.id} className="flex gap-4 py-5">
                    <div className="min-w-0 flex-1">
                      <h3 className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="titolo-s font-[family-name:var(--font-titolo)]">{v.nome}</span>
                        {v.vegetariana && (
                          <span className="chip-tag bg-[var(--color-pistacchio)]/60">
                            <IcoFoglia size={13} /> Veg
                          </span>
                        )}
                        {v.senzaLattosio && (
                          <span className="chip-tag">
                            <IcoGoccia size={13} /> Senza lattosio
                          </span>
                        )}
                        {v.piccante && (
                          <span className="chip-tag bg-[var(--color-pesca)]">
                            <IcoPeperoncino size={13} /> Piccante
                          </span>
                        )}
                      </h3>
                      <p className="mt-1 max-w-[60ch] text-[0.97rem] leading-snug text-[var(--color-nero-2)]">{v.descrizione}</p>
                      {v.allergeni.length > 0 && (
                        <p className="mt-2 flex flex-wrap items-center gap-2 text-[var(--color-nero-2)]">
                          <span className="sr-only">Allergeni: {v.allergeni.map((a) => NOMI_ALLERGENI[a]).join(", ")}</span>
                          {v.allergeni.map((a) => (
                            <span key={a} aria-hidden="true" title={NOMI_ALLERGENI[a]} className="inline-grid h-8 w-8 place-items-center rounded-full bg-[var(--color-cartone)]">
                              <IcoAllergene a={a} size={18} />
                            </span>
                          ))}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-none flex-col items-end gap-2">
                      <p className="titolo text-[1.2rem]">{euro(v.prezzo)}</p>
                      <div className="flex items-center gap-1.5">
                        {v.ricetta && (
                          <Link href={`/componi?pizza=${v.id}`} className="inline-flex min-h-12 items-center gap-1 rounded-full px-2.5 text-[0.9rem] font-semibold hover:bg-black/5" aria-label={`Modifica ${v.nome}`}>
                            <IcoMatita size={17} /> Modifica
                          </Link>
                        )}
                        <button type="button" className="btn-piu" onClick={() => aggiungi(v.id)} aria-label={`Aggiungi ${v.nome} al carrello, ${euro(v.prezzo)}`}>
                          <IcoPiu size={20} />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <details className="mt-6">
            <summary className="inline-flex min-h-12 items-center gap-2 font-semibold underline decoration-2 underline-offset-4">Cosa vogliono dire i simboli</summary>
            <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {(Object.keys(NOMI_ALLERGENI) as (keyof typeof NOMI_ALLERGENI)[]).map((a) => (
                <li key={a} className="flex items-center gap-2 text-[0.92rem]">
                  <span className="inline-grid h-8 w-8 place-items-center rounded-full bg-[var(--color-cartone)]" aria-hidden="true">
                    <IcoAllergene a={a} size={18} />
                  </span>
                  {NOMI_ALLERGENI[a]}
                </li>
              ))}
            </ul>
          </details>
        </div>
      </div>
    </section>
  );
}
