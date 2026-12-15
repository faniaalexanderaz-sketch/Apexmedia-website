import { calcolaParcelle } from "@/lib/terreno";
import { MappaParcelle } from "../mappa/MappaParcelle";

export function Vigneti() {
  const dati = calcolaParcelle();
  return (
    <section id="vigneti" aria-labelledby="vigneti-titolo" className="pt-[var(--ritmo)]">
      <div className="contenitore mb-10 grid gap-6 lg:mb-14 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <p className="occhiello text-rosso">Vigneti</p>
          <h2 id="vigneti-titolo" className="titolo t-xl mt-5">
            Quattordici ettari, <span className="corsivo">otto parcelle.</span>
          </h2>
        </div>
        <p className="lead lg:col-span-4 lg:col-start-9">
          Ogni vigna ha un&apos;esposizione, una quota e un terreno suoi, e diventa un vino diverso. Scegline una sulla mappa per vedere com&apos;è fatta.
        </p>
      </div>
      <MappaParcelle dati={{ parcelle: dati.parcelle, cime: dati.cime, cascina: dati.cascina }} />
    </section>
  );
}
