import Link from "next/link";
import { FAQ, OFFICINA, ORARI_TABELLA, SOSTITUTIVA } from "@/data/officina";
import Colonne from "../Colonne";
import Testata from "../Testata";
import { Mappa } from "../Disegni";

export default function Info() {
  const wa = `https://wa.me/${OFFICINA.whatsapp}?text=${encodeURIComponent("Buongiorno, vorrei un appuntamento per la mia auto.")}`;
  return (
    <section id="info" data-tav="06" className="tavola" aria-labelledby="titolo-info">
      <Colonne />
      <Testata tav="06" titolo="Orari, dove siamo, domande" nota={`${OFFICINA.geo.lat}° N · ${OFFICINA.geo.lng}° E`} />
      <div className="griglia relative gap-y-12 py-10 md:py-14">
        <div className="col-span-12 md:col-span-5 lg:col-span-4">
          <h2 id="titolo-info" className="t-espanso text-[clamp(30px,4.4vw,60px)]">Orari</h2>
          <table className="mt-6 w-full border-collapse font-mono text-[15px]">
            <caption className="sr-only">Orari di apertura</caption>
            <tbody>
              {ORARI_TABELLA.map((o) => (
                <tr key={o.giorni} className="border-b border-nero">
                  <th scope="row" className="t-etichetta py-3 pr-4 text-left align-top !text-[14px]">
                    {o.giorni}
                  </th>
                  <td className="py-3 text-right">{o.fasce}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-[14px] text-grigio">Chiusi nei festivi nazionali. Ad agosto due settimane, le scriviamo qui a giugno.</p>

          <address className="mt-10 not-italic">
            <p className="t-etichetta text-grigio">Indirizzo</p>
            <p className="t-largo mt-1 text-[22px]">{OFFICINA.indirizzo}</p>
            <p className="text-[16px]">
              {OFFICINA.cap} {OFFICINA.citta} ({OFFICINA.provincia}) · {OFFICINA.zona}
            </p>
            <p className="mt-4 font-mono text-[20px] font-semibold">{OFFICINA.telefono}</p>
          </address>
          <div className="mt-5 flex flex-wrap gap-3">
            <a href={OFFICINA.telefonoHref} className="btn btn-giallo">
              Chiama l&apos;officina
            </a>
            <a href={wa} className="btn btn-carta" target="_blank" rel="noopener">
              Scrivi su WhatsApp
            </a>
          </div>
        </div>

        <figure className="col-span-12 md:col-span-7 md:col-start-6 lg:col-span-8 lg:col-start-5 lg:-mr-[var(--margine)]">
          <div className="border-[1.5px] border-nero bg-carta p-3 lg:border-r-0">
            <Mappa />
          </div>
          <figcaption className="mt-2 font-mono text-[13px]">
            DIS. 06.1 · Dalla tangenziale prendi l&apos;uscita Alessandria Sud, alla rotonda la seconda a destra. Parcheggio davanti
            all&apos;officina.
          </figcaption>
        </figure>

        <div className="col-span-12 border-[1.5px] border-nero bg-blu p-6 text-white shadow-[5px_5px_0_var(--nero)] su-scuro md:p-8 lg:col-span-5">
          <p className="t-etichetta text-giallo">Su prenotazione</p>
          <h3 className="t-largo mt-2 text-[28px]">{SOSTITUTIVA.titolo}</h3>
          <p className="mt-3 text-[16px]">{SOSTITUTIVA.testo}</p>
          <Link href="/prenota" className="btn btn-giallo mt-6">
            Prenota il lavoro con l&apos;auto
          </Link>
        </div>

        <div className="col-span-12 lg:col-span-6 lg:col-start-7">
          <h3 className="t-largo text-[28px]">Le domande che ci fate al banco</h3>
          <div className="mt-4 border-t-[1.5px] border-nero">
            {FAQ.map((f, i) => (
              <details key={f.d} className="border-b border-nero">
                <summary className="flex min-h-14 items-start gap-4 py-4">
                  <span className="font-mono text-[13px] text-grigio">Q{i + 1}</span>
                  <span className="flex-1 text-[17px] font-medium">{f.d}</span>
                  <span className="segno-piu font-mono text-[22px] leading-none" aria-hidden="true">
                    +
                  </span>
                </summary>
                <p className="pb-5 pl-9 pr-8 text-[16px]">{f.r}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
