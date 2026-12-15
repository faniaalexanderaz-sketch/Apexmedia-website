/** Riga di intestazione di una tavola: "TAV. 03 / 06 — Listino indicativo", con nota a destra. */
export default function Testata({ tav, titolo, nota }: { tav: string; titolo: string; nota?: string }) {
  return (
    <div className="testata-tav relative">
      <span className="t-etichetta flex-none whitespace-nowrap bg-nero px-1.5 py-0.5 text-carta">Tav. {tav} / 06</span>
      <span className="t-etichetta">{titolo}</span>
      {nota ? <span className="ml-auto hidden font-mono text-[12px] text-grigio sm:inline">{nota}</span> : null}
    </div>
  );
}
