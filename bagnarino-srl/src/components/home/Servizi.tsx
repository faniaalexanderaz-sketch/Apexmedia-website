import type { Contenuti } from "@/lib/contenuti";
import { MarchioOlivetti } from "@/components/brand/MarchioOlivetti";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function Servizi({ c }: { c: Contenuti }) {
  const servizi = c.elenco("servizi");
  if (!servizi.length) return null;
  return (
    <section id="servizi" className="sezione" aria-labelledby="titolo-servizi">
      <div className="contenitore">
        <div className="griglia gap-y-10">
          <SectionHeading id="titolo-servizi" sopra={c.t("home.servizi.sopra")} titolo={c.t("home.servizi.titolo")} className="col-span-12 lg:col-span-4" />

          {/* Lista editoriale a due colonne: numero in mono, titolo, una frase */}
          <ol className="col-span-12 grid gap-x-[var(--colonna-gap)] sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
            {servizi.map((s, i) => (
              <li key={s.id} className="border-t border-[var(--linea)] pt-5 pb-9 md:pb-12">
                <div className="flex h-6 items-center justify-between gap-4">
                  <span className="mono numeri text-[13px] font-medium tracking-[0.08em] text-[color:var(--testo-2)]" aria-hidden="true">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {s.olivetti && <MarchioOlivetti altezza={20} />}
                </div>
                <h3 className="titolo-voce mt-4">{s.titolo}</h3>
                <p className="mt-3 max-w-[30em] text-[color:var(--testo-2)]">{s.testo}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
