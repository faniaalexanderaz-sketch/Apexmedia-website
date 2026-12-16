import { BOTTEGA } from "@data/bottega";

// Chiusura del libretto, come il colophon di un volume stampato. Qui vive il badge della demo.
export function Colophon() {
  return (
    <footer className="colophon">
      <div className="colophon__fregio" aria-hidden>
        ~
      </div>
      <p>
        Nebbia · Profumi d&apos;Alessandria
        <br />
        {BOTTEGA.via}, {BOTTEGA.citta}
        <br />
        Prezzi finali, IVA inclusa. Spedizione gratuita sopra 80 €, altrimenti 6,90 €.
      </p>
      <p>
        Demo realizzata da Apex Media. Attività non reale.
        <br />
        Demo: nessun dato inviato, nessun pagamento.
      </p>
      <a className="colophon__demo" href={BOTTEGA.apex} target="_blank" rel="noopener">
        Demo · Apex Media
      </a>
    </footer>
  );
}
