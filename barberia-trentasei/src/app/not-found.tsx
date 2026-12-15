import Link from "next/link";
import { Logo, Palo } from "@/components/Grafica";

export default function NonTrovata() {
  return (
    <main className="non-trovata">
      <Link href="/" className="testata-logo">
        <Logo />
      </Link>
      <p className="occhiello">Errore 404</p>
      <h1 className="non-trovata-titolo">
        Questa pagina ha saltato <em>l&apos;appuntamento.</em>
      </h1>
      <p>Succede: l&apos;indirizzo è sbagliato o la pagina non c&apos;è più. La poltrona però è ancora lì.</p>
      <Link href="/" className="btn btn-grande btn-mattone">
        Torna alla bottega
      </Link>
      <Palo className="non-trovata-palo" />
    </main>
  );
}
