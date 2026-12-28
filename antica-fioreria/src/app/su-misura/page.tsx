import type { Metadata } from "next";
import { SuMisura } from "@/componenti/SuMisura";

export const metadata: Metadata = {
  title: "Composizioni di fiori artificiali su misura",
  description: "Dicci per chi è, dove andrà e che colori ti piacciono: prepariamo la composizione su misura nella bottega di Alessandria e ti mandiamo una proposta con il prezzo.",
  alternates: { canonical: "/su-misura" },
};

export default function Pagina() {
  return (
    <section className="misura misura--pagina su-notte" aria-labelledby="misura-titolo">
      <div className="contenitore misura__griglia">
        <div className="misura__testi">
          <h1 className="titolo-2" id="misura-titolo">Una composizione su misura</h1>
          <p className="testo">Per un regalo, per un ingresso, per una vetrina, per una tavola. Dicci per chi è, dove andrà e che colori ti piacciono.</p>
          <ol className="misura__passi">
            <li>Ci scrivi cosa hai in mente, anche con una foto della stanza.</li>
            <li>Ti mandiamo una proposta con il prezzo, prima di iniziare.</li>
            <li>La componiamo a mano in bottega e la spediamo, o la ritiri ad Alessandria.</li>
          </ol>
          <p className="misura__avviso">Le composizioni fatte su tue indicazioni non si possono restituire.</p>
        </div>
        <SuMisura id="misura-pagina" />
      </div>
    </section>
  );
}
