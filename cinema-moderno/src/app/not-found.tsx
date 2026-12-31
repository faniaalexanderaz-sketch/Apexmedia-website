import Link from "next/link";

export default function NonTrovata() {
  return (
    <main className="fuori-programma">
      <h1 className="titolo">La pellicola si è rotta qui</h1>
      <p className="testo">
        Questa pagina non è in programma. Torna al cartellone e scegli un film.
      </p>
      <Link className="bottone" href="/">
        Vedi i film di oggi
      </Link>
      <p className="piccolo">Demo realizzata da Apex Media. Attività non reale.</p>
    </main>
  );
}
