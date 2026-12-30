"use client";

import Link from "next/link";
import { useState } from "react";
import { fotoPizza } from "@/data/foto";
import { CATEGORIE_MENU, MENU } from "@/data/menu";
import type { CategoriaMenu, VoceMenu } from "@/data/tipi";
import { euro } from "@/lib/soldi";
import { useTondo } from "@/lib/store";
import { IcoPiu, NOMI_ALLERGENI } from "../Icone";

type Filtro = "vegetariana" | "senzaLattosio" | "piccante";
const FILTRI: { id: Filtro; nome: string }[] = [
  { id: "vegetariana", nome: "Vegetariane" },
  { id: "senzaLattosio", nome: "Senza lattosio" },
  { id: "piccante", nome: "Piccanti" },
];

/** Prima le pizze (stagione, poi classiche), poi il resto: due colonne sul computer. */
const COLONNE: CategoriaMenu[][] = [
  ["stagione", "classiche"],
  ["fritti", "dolci", "bevande"],
];
const NOME = Object.fromEntries(CATEGORIE_MENU.map((c) => [c.id, c.nome])) as Record<CategoriaMenu, string>;
const NOTA: Partial<Record<CategoriaMenu, string>> = {
  stagione: "Sei pizze d'inverno. A marzo cambiano.",
  classiche: "Impasto a 72 ore, come tutte.",
};

function Riga({ v, aggiungi }: { v: VoceMenu; aggiungi: (id: string) => void }) {
  const foto = fotoPizza(v.id);
  return (
    <li className="flex items-start gap-3 border-b border-black/15 py-3.5">
      {foto && <img src={foto.piccola} width={120} height={120} alt="" loading="lazy" decoding="async" className="-my-1.5 -ml-1.5 h-[62px] w-[62px] flex-none md:h-[72px] md:w-[72px]" />}
      <div className="min-w-0 flex-1">
        <h4 className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="titolo-s">{v.nome}</span>
          {v.vegetariana && <span className="chip-tag">Veg</span>}
          {v.senzaLattosio && <span className="chip-tag">Senza lattosio</span>}
          {v.piccante && <span className="chip-tag bg-[var(--color-giallo)]">Piccante</span>}
        </h4>
        <p className="mt-1 max-w-[52ch] text-[0.94rem] leading-snug text-[var(--color-nero-2)]">{v.descrizione}</p>
        <p className="mt-1 text-[0.8rem] leading-snug text-[var(--color-nero-2)]">
          {v.allergeni.length > 0 ? `Allergeni: ${v.allergeni.map((a) => NOMI_ALLERGENI[a].toLowerCase()).join(", ")}` : "Nessun allergene tra gli ingredienti"}
          {v.ricetta && (
            <>
              {" · "}
              <Link href={`/componi?pizza=${v.id}`} className="-my-3 inline-flex min-h-11 items-center font-bold text-[var(--color-nero)] underline underline-offset-2" aria-label={`Modifica la ${v.nome}`}>
                Modifica
              </Link>
            </>
          )}
        </p>
      </div>
      <div className="flex flex-none items-center gap-3 pt-0.5">
        <p className="prezzo text-[1.05rem]">{euro(v.prezzo)}</p>
        <button type="button" className="btn-piu" onClick={() => aggiungi(v.id)} aria-label={`Aggiungi ${v.nome} al cartone, ${euro(v.prezzo)}`}>
          <IcoPiu size={20} />
        </button>
      </div>
    </li>
  );
}

export function Menu() {
  const aggiungi = useTondo((s) => s.aggiungiVoce);
  const [filtri, setFiltri] = useState<Filtro[]>([]);
  const voci = MENU.filter((v) => filtri.every((f) => v[f]));
  const conVoci = (c: CategoriaMenu) => voci.some((v) => v.categoria === c);

  return (
    <section id="menu" className="bg-[var(--color-carta)] pt-12 pb-16 md:pt-20 md:pb-24" aria-labelledby="menu-titolo">
      <div className="contenitore">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
          <h2 id="menu-titolo" className="titolo titolo-l">
            Tutto il menu
          </h2>
          <fieldset className="flex flex-wrap gap-x-5">
            <legend className="sr-only">Mostra solo</legend>
            {FILTRI.map(({ id, nome }) => {
              const attivo = filtri.includes(id);
              return (
                <label key={id} className="inline-flex min-h-11 cursor-pointer items-center gap-2 font-bold">
                  <input
                    type="checkbox"
                    className="h-5 w-5 accent-[var(--color-nero)]"
                    checked={attivo}
                    onChange={() => setFiltri((f) => (attivo ? f.filter((x) => x !== id) : [...f, id]))}
                  />
                  {nome}
                </label>
              );
            })}
          </fieldset>
        </div>
      </div>

      <nav aria-label="Categorie del menu" className="sticky top-[60px] z-20 mt-5 border-y-2 border-[var(--color-nero)] bg-[var(--color-carta)]">
        <ul className="contenitore senza-barra flex gap-6 overflow-x-auto">
          {COLONNE.flat().map((c) => (
            <li key={c} className="flex-none">
              <a href={`#menu-${c}`} className="inline-flex min-h-12 items-center font-bold whitespace-nowrap underline-offset-[6px] hover:underline">
                {NOME[c]}
                <span className="prezzo ml-1.5 text-[0.8rem] text-[var(--color-nero-2)]">{voci.filter((v) => v.categoria === c).length}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="contenitore">
        {voci.length === 0 ? (
          <div className="mt-10 max-w-[52ch]">
            <p className="titolo titolo-m">Con questi filtri non c&apos;è niente.</p>
            <p className="mt-3 text-[var(--color-nero-2)]">Togli un filtro, oppure componi la tua pizza: lì scegli tu cosa metterci.</p>
            <button type="button" className="btn btn-nero btn-piccolo mt-5" onClick={() => setFiltri([])}>
              Togli i filtri
            </button>
          </div>
        ) : (
          <div className="lg:grid lg:grid-cols-2 lg:gap-x-20">
            {COLONNE.map((col, k) => (
              <div key={k}>
                {col.filter(conVoci).map((c) => (
                  <div key={c} id={`menu-${c}`} className="scroll-mt-[124px] pt-10">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 border-b-[3px] border-[var(--color-nero)] pb-2">
                      <h3 className="titolo titolo-m">{NOME[c]}</h3>
                      {NOTA[c] && <p className="text-[0.9rem] font-bold">{NOTA[c]}</p>}
                    </div>
                    <ul>
                      {voci
                        .filter((v) => v.categoria === c)
                        .map((v) => (
                          <Riga key={v.id} v={v} aggiungi={aggiungi} />
                        ))}
                    </ul>
                  </div>
                ))}
                {k === 1 && (
                  <p className="mt-10 border-l-[3px] border-[var(--color-nero)] pl-4 text-[0.94rem] leading-snug">
                    <strong>Allergeni.</strong> Usiamo farina di grano in tutto il locale: <strong>la cucina non è certificata per celiaci</strong> e ogni piatto può contenere tracce di
                    glutine, latte, frutta a guscio e pesce. Se hai un&apos;allergia, scrivilo nelle note o chiamaci prima di ordinare.
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
