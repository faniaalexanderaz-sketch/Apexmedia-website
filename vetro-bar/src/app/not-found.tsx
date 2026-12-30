import Link from "next/link";

export default function NonTrovata() {
  return (
    <main className="fumo">
      <p className="fumo-numero">404</p>
      <h1 className="titolo-sezione">Questa pagina è uscita a fumare.</h1>
      <p>Ha detto «torno subito» venti minuti fa. Nel frattempo il resto del locale è ancora aperto.</p>
      <p>
        <Link className="btn btn-azione" href="/">Torna dentro</Link>
      </p>
    </main>
  );
}
