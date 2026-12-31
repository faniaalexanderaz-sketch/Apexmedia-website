import { calcolaParcelle } from "@/lib/terreno";
import { CANTINA } from "@data/cantina";
import { PARCELLE } from "@data/parcelle";
import { ANNATE } from "@data/racconto";
import { MappaParcelle } from "../mappa/MappaParcelle";

/** La mappa incisa delle otto vigne, e sotto tre date della famiglia. */
export function Vigne() {
  const dati = calcolaParcelle();
  return (
    <section id="vigne" aria-labelledby="vigne-titolo" className="pt-[var(--ritmo)]">
      <div className="contenitore mb-8 grid gap-5 lg:mb-10 lg:grid-cols-12 lg:items-end">
        <h2 id="vigne-titolo" className="titolo t-xl lg:col-span-7">
          {PARCELLE.length === 8 ? "Otto" : PARCELLE.length} vigne, {CANTINA.ettari} ettari
        </h2>
        <p className="lead lg:col-span-4 lg:col-start-9">
          Ogni vigna ha esposizione, quota e terreno suoi, e diventa un vino diverso. Toccane una sulla mappa.
        </p>
      </div>
      <MappaParcelle dati={{ parcelle: dati.parcelle, cime: dati.cime, cascina: dati.cascina }} />

      <div className="contenitore pt-10 pb-[var(--ritmo)] lg:pt-14">
        <ol className="grid gap-8 md:grid-cols-3 md:gap-10">
          {ANNATE.map((a) => (
            <li key={a.anno} className="border-t border-inchiostro pt-4">
              <p className="annata text-[2.5rem] leading-none text-vigna">{a.anno}</p>
              <h3 className="titolo t-m mt-3">{a.titolo}</h3>
              <p className="mt-2 text-[0.9375rem] text-inchiostro-2">{a.testo}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
