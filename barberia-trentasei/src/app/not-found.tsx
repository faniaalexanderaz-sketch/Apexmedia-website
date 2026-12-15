import Image from "next/image";
import Link from "next/link";

export default function NonTrovata() {
  return (
    <main className="non-trovata">
      <Link href="/" className="marchio">
        <span className="marchio-nome">Trentasei</span>
        <span className="marchio-sotto">Barberia · AL</span>
      </Link>
      <p className="non-trovata-numero tab" aria-hidden="true">
        404
      </p>
      <div className="non-trovata-foto">
        <Image src="/img/poltrona.webp" alt="Una poltrona da barbiere vuota" fill sizes="(max-width: 760px) 60vw, 24vw" quality={60} priority />
      </div>
      <div className="non-trovata-testo">
        <h1>Questa pagina ha saltato l&apos;appuntamento.</h1>
        <p>L&apos;indirizzo è sbagliato o la pagina non c&apos;è più. La poltrona però è ancora lì.</p>
        <Link href="/" className="tasto tasto-rosso tasto-grande">
          Torna alla bottega
        </Link>
      </div>
      <p className="non-trovata-demo mono">Sito dimostrativo di Apex Media. Attività non reale.</p>
    </main>
  );
}
