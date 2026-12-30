/** Intestazione delle pagine-modulo (preventivo, prenotazione, stato): titolo, una riga di spiegazione, poi il modulo. */
export default function Foglio({ titolo, sotto, children }: { titolo: string; sotto: React.ReactNode; children: React.ReactNode }) {
  return (
    <main id="contenuto" className="fascia pb-24">
      <div className="dentro">
        <div className="py-8 md:py-12">
          <h1 className="t-espanso text-[clamp(44px,7vw,88px)]">{titolo}</h1>
          <p className="mt-3 max-w-[56ch] text-[17px] md:text-[19px]">{sotto}</p>
        </div>
        {children}
      </div>
    </main>
  );
}
