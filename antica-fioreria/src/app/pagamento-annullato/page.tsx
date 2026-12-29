import type { Metadata } from "next";
import Link from "next/link";
import { whatsapp } from "@/lib/bottega";

export const metadata: Metadata = { title: "Pagamento non completato", robots: { index: false, follow: false } };

export default function Pagina() {
  return (
    <div className="contenitore pagina pagina--stretta">
      <div className="esito">
        <h1 className="titolo-2">Il pagamento non è stato completato</h1>
        <p className="testo">Non ti è stato addebitato nulla e il carrello è rimasto com’era. Puoi riprovare, anche con un altro metodo di pagamento.</p>
        <div className="esito__azioni">
          <Link className="pulsante pulsante--acquisto" href="/pagamento">Torna al pagamento</Link>
          <a className="collegamento" href={whatsapp("Buongiorno, ho avuto un problema con il pagamento sul sito.")} rel="noopener">Scrivici su WhatsApp</a>
        </div>
      </div>
    </div>
  );
}
