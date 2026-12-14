import type { Contenuti } from "@/lib/contenuti";

/** Negozio chiuso: la titolare lo accende dall'app (Il mio sito → Negozio). Fascia scura in cima a ogni pagina. */
export function FasciaNegozio({ c }: { c: Contenuti }) {
  if (!c.negozio.chiuso) return null;
  return (
    <div id="fascia-negozio" role="status" className="bg-[color:var(--color-inchiostro,#1B2A3A)] text-[#F1EBE0]">
      <p className="contenitore py-2.5 text-center text-[15px] leading-snug">
        <strong className="font-semibold">{c.t("tutte.fascia.titolo")}</strong>
        {c.negozio.messaggio && <> {c.negozio.messaggio}</>}
      </p>
    </div>
  );
}
