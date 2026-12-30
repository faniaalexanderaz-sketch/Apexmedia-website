import { OFFICINA, ORARI_TABELLA } from "@/data/officina";
import { Mappa } from "../Disegni";

export default function Dove() {
  const wa = `https://wa.me/${OFFICINA.whatsapp}?text=${encodeURIComponent("Buongiorno, vorrei un appuntamento per la mia auto.")}`;
  return (
    <section id="dove" className="fascia py-16 lg:py-28" aria-labelledby="titolo-dove">
      <div className="dentro grid gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <h2 id="titolo-dove" className="t-espanso text-[clamp(46px,7vw,96px)]">
            Orari e mappa
          </h2>
          <table className="mt-8 w-full border-collapse text-[17px]">
            <caption className="sr-only">Orari di apertura</caption>
            <tbody>
              {ORARI_TABELLA.map((o) => (
                <tr key={o.giorni} className="border-b border-[var(--filo-forte)]">
                  <th scope="row" className="py-3 pr-4 text-left align-top font-bold">
                    {o.giorni}
                  </th>
                  <td className="cifre py-3 text-right">{o.fasce}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-[15px] text-grafite">Chiusi nei festivi nazionali. Ad agosto due settimane, le scriviamo qui a giugno.</p>

          <address className="mt-9 not-italic">
            <p className="t-largo text-[30px]">{OFFICINA.indirizzo}</p>
            <p className="text-[16px]">
              {OFFICINA.cap} {OFFICINA.citta} ({OFFICINA.provincia}). {OFFICINA.zona}.
            </p>
            <p className="t-prezzo cifre mt-5 text-[48px]">{OFFICINA.telefono}</p>
          </address>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href={OFFICINA.telefonoHref} className="btn w-full sm:w-auto">
              Chiama l&apos;officina
            </a>
            <a href={wa} className="btn btn-linea w-full sm:w-auto" target="_blank" rel="noopener">
              Scrivi su WhatsApp
            </a>
          </div>
        </div>

        <figure className="lg:col-span-7">
          <div className="pannello p-3 md:p-5">
            <Mappa />
          </div>
          <figcaption className="mt-3 max-w-[62ch] text-[15px] text-grafite">
            Dalla tangenziale prendi l&apos;uscita Alessandria Sud, alla rotonda la seconda a destra. Parcheggio davanti all&apos;officina.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
