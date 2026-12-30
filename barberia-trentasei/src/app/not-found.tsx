import Image from "next/image";
import Link from "next/link";
import { Riga } from "@/components/Riga";

export default function NonTrovata() {
  return (
    <main className="non-trovata">
      <p className="giusta" aria-hidden="true">
        <Riga testo="404" wdth={125} em={2.49} />
      </p>
      <div className="oggetto rasoio">
        <Image src="/ritagli/rasoio-ombra.webp" alt="" width={1300} height={1022} sizes="60vw" className="ombra" />
        <Image src="/ritagli/rasoio.webp" alt="" width={1100} height={865} sizes="60vw" priority />
      </div>
      <h1>Questa pagina è stata tagliata.</h1>
      <p>L&apos;indirizzo è sbagliato o la pagina non c&apos;è più.</p>
      <Link href="/" className="tasto tasto-rosso">
        Torna alla bottega
      </Link>
      <p className="non-trovata-demo">Sito dimostrativo di Apex Media. Attività non reale.</p>
    </main>
  );
}
