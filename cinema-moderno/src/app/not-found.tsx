import Link from "next/link";

export default function NonTrovata() {
  return (
    <main className="fuori-programma">
      <p className="etichetta">Errore 404 · rullo mancante</p>
      <h1 className="titolo-xl">La pellicola si è rotta qui</h1>
      <p className="testo">
        Questa pagina non è in programma. Il proiezionista sta già rimettendo il rullo nella macchina: nel frattempo torna in sala, il film riprende da dove l&apos;avevi lasciato.
      </p>
      <Link className="bottone" href="/">
        Torna in sala
      </Link>
      <p className="piccolo">Demo realizzata da Apex Media. Attività non reale.</p>
    </main>
  );
}
