"use client";
export default function Rotto({ reset }: { reset: () => void }) {
  return (
    <main className="rotto">
      <h1>Questa pagina si è fermata</h1>
      <p>I dati sono al sicuro. Riprova, oppure torna all&apos;inizio.</p>
      <div className="tasti"><button className="tasto" onClick={reset}>Riprova</button><button className="tasto linea" onClick={() => location.assign("/oggi")}>Torna a Oggi</button></div>
    </main>
  );
}
