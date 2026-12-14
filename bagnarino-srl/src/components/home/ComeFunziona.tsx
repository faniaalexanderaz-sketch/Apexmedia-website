import type { Contenuti } from "@/lib/contenuti";
import { SectionHeading } from "@/components/ui/SectionHeading";

export function ComeFunziona({ c }: { c: Contenuti }) {
  const passi = c.elenco("passi");
  if (!passi.length) return null;
  return (
    <section id="come-funziona" className="sezione border-t border-[var(--linea)]" aria-labelledby="titolo-come">
      <div className="contenitore">
        <SectionHeading id="titolo-come" sopra={c.t("home.come-funziona.sopra")} titolo={c.t("home.come-funziona.titolo")} />

        <ol className="mt-12 grid gap-x-[var(--colonna-gap)] md:mt-16 md:grid-cols-3">
          {passi.map((p, i) => (
            <li key={p.id} className="relative border-t-[3px] border-inchiostro pt-6 pb-10 md:pb-0 md:pr-6">
              <span className="mono numeri block text-[13px] font-medium tracking-[0.08em] text-[color:var(--testo-2)]">
                <span className="sr-only">Passaggio </span>
                {i + 1} / {passi.length}
              </span>
              <h3 className="mt-5 font-display text-[clamp(1.75rem,1.2rem+1.9vw,2.75rem)] font-[760] leading-[1] tracking-[-0.015em] [font-stretch:112%]">
                {p.titolo}
              </h3>
              <p className="mt-4 max-w-[24em] text-[color:var(--testo-2)]">{p.testo}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
