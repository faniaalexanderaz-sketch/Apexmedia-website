/* Pezzi comuni alle pagine aperte dai clienti */
export function TestaPubblica({ children }: { children: React.ReactNode }) {
  return (
    <header className="pubblica-testa">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="logo" src="/materiali/logo-bianco.webp" alt="PizzaClub No Limits" />
      {children}
    </header>
  );
}
export function PiePubblico() {
  return (
    <footer className="pubblica-pie">
      <p><b>Pagina dimostrativa di Apex Media.</b> I dati inseriti vengono cancellati entro 24 ore.</p>
      <details>
        <summary>Informativa breve</summary>
        <p>Nome, telefono e compleanno servono solo a far vedere come funziona questa prova. Li vede chi ha il codice della demo, non vengono usati per scriverti e si cancellano da soli entro 24 ore.</p>
        <p>Nella versione vera il numero servirebbe a riconoscere la tua tessera alla cassa. Novità e offerte arriverebbero solo a chi dà il consenso, che si può togliere quando si vuole rispondendo STOP.</p>
        <p><i>Testo di esempio, da far verificare prima dell&apos;uso reale.</i></p>
      </details>
      <p>Dimostrazione preparata da Apex Media</p>
    </footer>
  );
}
export function CodiceSpento() {
  return (
    <div className="pubblica">
      <TestaPubblica><h1>Questo codice non è più attivo</h1></TestaPubblica>
      <main className="pubblica-corpo"><p>Il QR è stato cambiato. Chiedi quello nuovo alla cassa.</p></main>
      <PiePubblico />
    </div>
  );
}
