import Colonne from "./Colonne";

/** Intestazione delle pagine-modulo (preventivo, prenotazione, stato): codice del modulo e titolo. */
export default function Foglio({
  codice,
  titolo,
  sotto,
  children,
}: {
  codice: string;
  titolo: string;
  sotto: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <main id="contenuto" className="tavola !border-t-0">
      <Colonne />
      <div className="testata-tav relative">
        <span className="t-etichetta flex-none whitespace-nowrap bg-nero px-1.5 py-0.5 text-carta">{codice}</span>
        <span className="t-etichetta">Officina Bormida · servizi online</span>
      </div>
      <div className="relative py-8 md:py-10">
        <h1 className="t-espanso text-[clamp(32px,4.6vw,64px)]">{titolo}</h1>
        <p className="mt-3 max-w-[60ch] text-[17px]">{sotto}</p>
      </div>
      <div className="relative border-t-[1.5px] border-nero bg-carta pt-8">{children}</div>
    </main>
  );
}
