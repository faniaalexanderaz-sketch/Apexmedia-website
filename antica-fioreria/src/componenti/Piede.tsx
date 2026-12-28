/* Piè di pagina su blu notte: newsletter, bottega, acquisti, informazioni. */
import Link from "next/link";
import { BOTTEGA, whatsapp } from "@/lib/bottega";
import { Newsletter } from "./Newsletter";
import { PreferenzeCookie } from "./Cookie";

export function Piede() {
  return (
    <footer className="piede su-notte">
      <div className="contenitore">
        <section className="newsletter" aria-labelledby="newsletter-titolo">
          <div>
            <h2 className="titolo-2" id="newsletter-titolo">Iscriviti alla newsletter</h2>
            <p className="testo">Ti scriviamo quando in bottega c’è qualcosa di nuovo. Con l’iscrizione ricevi il codice BENVENUTO10: 10% sul primo ordine.</p>
          </div>
          <Newsletter />
        </section>

        <div className="piede__colonne">
          <div>
            <h2 className="dato">La bottega</h2>
            <address>
              {BOTTEGA.nome}<br />
              {BOTTEGA.via}, {BOTTEGA.citta}<br />
              {BOTTEGA.orari}. {BOTTEGA.chiusura}.
            </address>
            <ul>
              <li><a href={`tel:${BOTTEGA.telefonoLink}`}>{BOTTEGA.telefono}</a></li>
              <li><a href={whatsapp("Buongiorno, vorrei un’informazione.")} rel="noopener">Scrivici su WhatsApp</a></li>
              <li><a href={`mailto:${BOTTEGA.email}`}>{BOTTEGA.email}</a></li>
            </ul>
          </div>
          <div>
            <h2 className="dato">Acquisti</h2>
            <ul>
              <li><Link href="/composizioni">Tutte le composizioni</Link></li>
              <li><Link href="/su-misura">Composizioni su misura</Link></li>
              <li><Link href="/traccia-ordine">Segui il tuo ordine</Link></li>
              <li><Link href="/account">Area clienti</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="dato">Informazioni</h2>
            <ul>
              <li><Link href="/spedizioni-e-resi">Spedizioni e resi</Link></li>
              <li><Link href="/termini">Condizioni di vendita</Link></li>
              <li><Link href="/privacy">Privacy</Link></li>
              <li><Link href="/cookie">Cookie</Link></li>
              <li><PreferenzeCookie /></li>
            </ul>
          </div>
        </div>

        <p className="piede__fondo">
          © {new Date().getFullYear()} {BOTTEGA.nome} · P.IVA {BOTTEGA.partitaIva}
        </p>
      </div>
    </footer>
  );
}
