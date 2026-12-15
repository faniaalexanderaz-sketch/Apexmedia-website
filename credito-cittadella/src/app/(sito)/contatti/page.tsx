import type { Metadata } from "next";
import Link from "next/link";
import { Phone, ShieldWarning } from "@phosphor-icons/react/dist/ssr";
import { BANCA, ORARI_TESTO } from "@data/filiale";
import { Mappa } from "@/components/Mappa";
import { StatoLive } from "@/components/guscio/StatoLive";

export const metadata: Metadata = {
  title: "Contatti e orari",
  description: "Indirizzo, orari completi, telefono e numero per il blocco carte della filiale di Alessandria Centro. Sito dimostrativo: numeri e indirizzo sono inventati.",
};

export default function Contatti() {
  return (
    <>
      <section className="contenitore griglia gap-y-6 pt-16 md:pt-24" aria-labelledby="titolo-contatti">
        <div className="col-span-12 md:col-span-8">
          <p className="occhiello">Dove siamo, quando ci trovi</p>
          <h1 id="titolo-contatti" className="display mt-5">
            Contatti
          </h1>
          <p className="mt-6 text-[1.125rem]">
            <StatoLive />
          </p>
        </div>
      </section>

      <section className="contenitore griglia mt-14 gap-y-10" aria-label="Blocco carte">
        <div className="col-span-12 flex flex-wrap items-center gap-x-10 gap-y-4 rounded-[6px] border-2 border-mattone bg-carta p-6 md:p-8">
          <ShieldWarning size={44} weight="light" className="text-mattone" aria-hidden />
          <div className="flex-1">
            <h2 className="titolo-3">Carta persa o rubata? Bloccala subito</h2>
            <p className="mt-1 text-muto">Gratis, 24 ore su 24, tutti i giorni. Dall&apos;estero: <span className="cifre">{BANCA.bloccoCarteEstero}</span></p>
          </div>
          <p className="text-right">
            <span className="cifre block font-serif text-[2.4rem] leading-none text-notte">{BANCA.bloccoCarte}</span>
            <span className="text-[0.95rem] font-semibold text-mattone">Numero dimostrativo: non chiamarlo</span>
          </p>
        </div>
      </section>

      <section className="contenitore griglia mt-16 gap-y-12" aria-labelledby="titolo-indirizzo">
        <div className="col-span-12 lg:col-span-5">
          <h2 id="titolo-indirizzo" className="titolo-2">
            Indirizzo
          </h2>
          <address className="mt-5 text-[1.25rem] leading-relaxed not-italic text-notte">
            {BANCA.palazzo}
            <br />
            {BANCA.indirizzo}
            <br />
            {BANCA.cap} {BANCA.citta}
          </address>
          <p className="mt-4 text-muto">A piedi: 3 minuti da piazza della Libertà. Parcheggio più vicino: piazza Garibaldi (indicazioni di esempio).</p>

          <h2 className="titolo-2 mt-12">Telefono</h2>
          <dl className="mt-5 space-y-4">
            {[
              ["Filiale", BANCA.telefono],
              ["Consulenza e appuntamenti", BANCA.telefonoConsulenza],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center gap-4">
                <Phone size={26} weight="light" className="text-ottone-testo" aria-hidden />
                <div>
                  <dt className="text-[0.95rem] text-muto">{k}</dt>
                  <dd className="cifre text-[1.35rem] font-semibold text-notte">
                    {v} <span className="text-[0.9rem] font-normal text-muto">(dimostrativo)</span>
                  </dd>
                </div>
              </div>
            ))}
          </dl>
          <p className="mt-8">
            Preferisci vederci?{" "}
            <Link href="/prenota" className="link">
              Prenota un appuntamento
            </Link>
          </p>
        </div>
        <div className="col-span-12 lg:col-span-7">
          <div className="overflow-hidden rounded-[6px] border border-pietra" data-rivela>
            <Mappa className="h-auto w-full" />
          </div>
        </div>
      </section>

      <section className="contenitore mt-20" aria-labelledby="titolo-orari">
        <h2 id="titolo-orari" className="titolo-2">
          Orari completi
        </h2>
        <div className="foglio mt-8 overflow-x-auto">
          <table className="cifre w-full min-w-[36rem] text-left">
            <caption className="sr-only">Orari della filiale</caption>
            <thead>
              <tr className="border-b border-pietra-2 text-[0.95rem] text-muto">
                <th scope="col" className="p-4 font-semibold">Servizio</th>
                <th scope="col" className="p-4 font-semibold">Quando</th>
              </tr>
            </thead>
            <tbody>
              {ORARI_TESTO.map((o) => (
                <tr key={o.cosa} className="border-b border-pietra last:border-0">
                  <th scope="row" className="p-4 font-normal">{o.cosa}</th>
                  <td className="p-4 font-semibold text-notte">{o.quando}</td>
                </tr>
              ))}
              <tr>
                <th scope="row" className="p-4 font-normal">Sabato, domenica e festivi</th>
                <td className="p-4 font-semibold text-notte">Chiuso (bancomat sempre attivi)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-[0.95rem] text-muto">Chiusi anche il 10 novembre, San Baudolino, patrono di Alessandria.</p>
      </section>
    </>
  );
}
