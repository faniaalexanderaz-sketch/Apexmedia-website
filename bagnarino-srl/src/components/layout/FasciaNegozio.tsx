import { datiTitolare } from "@/lib/datiTitolare";

/** Negozio chiuso: la titolare lo accende dall'app (Il mio sito → Negozio). Fascia scura in cima a ogni pagina. */
export async function FasciaNegozio() {
  const { negozio } = await datiTitolare();
  if (!negozio.chiuso) return null;
  return (
    <div role="status" className="bg-[color:var(--color-inchiostro,#1B2A3A)] text-[#F1EBE0]">
      <p className="contenitore py-2.5 text-center text-[15px] leading-snug">
        <strong className="font-semibold">Oggi il negozio è chiuso.</strong>
        {negozio.messaggio && <> {negozio.messaggio}</>}
      </p>
    </div>
  );
}
