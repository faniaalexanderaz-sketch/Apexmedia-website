import type { Metadata } from "next";
import Link from "next/link";
import { ATM, CASSETTE, VALUTE } from "@data/servizi";
import { BANCA } from "@data/filiale";
import { TestataFlusso } from "@/components/TestataFlusso";

export const metadata: Metadata = {
  title: "Servizi della filiale",
  description: "Bancomat 24 ore su 24 con lo stato in diretta, cassette di sicurezza, cambio valuta su prenotazione, consegna documenti. Sito dimostrativo.",
};

const euro = (n: number) => `${n.toLocaleString("it-IT", { useGrouping: "always" })} €`;

export default function Servizi() {
  return (
    <>
      <TestataFlusso id="servizi" sotto="Bancomat, cassette di sicurezza, cambio valuta e documenti: cosa c'è e come si usa." />

      <nav aria-label="In questa pagina" className="contenitore mt-10">
        <ul className="flex flex-wrap gap-3">
          {[
            ["#bancomat", "Bancomat"],
            ["#cassette", "Cassette di sicurezza"],
            ["#valuta", "Cambio valuta"],
            ["#documenti", "Consegna documenti"],
          ].map(([h, n]) => (
            <li key={h}>
              <a href={h} className="btn btn-secondario btn-piccolo">
                {n}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* ===== BANCOMAT ===== */}
      <section id="bancomat" className="contenitore griglia mt-16 gap-y-8" aria-labelledby="t-atm">
        <div className="col-span-12 md:col-span-4" data-rivela>
          <h2 id="t-atm" className="titolo-2">
            Bancomat 24 ore su 24
          </h2>
          <p className="mt-4 text-muto">Lo stato si aggiorna da solo. Stato dimostrativo.</p>
        </div>
        <ul className="col-span-12 grid gap-4 md:col-span-8">
          {ATM.map((a) => (
            <li key={a.id} className="foglio flex flex-wrap items-start gap-x-6 gap-y-3 p-6" data-rivela>
              <span
                className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-[0.9rem] font-semibold ${
                  a.stato === "ok" ? "bg-salvia/15 text-salvia-testo" : "bg-mattone/10 text-mattone"
                }`}
              >
                <span aria-hidden className={`h-2 w-2 rounded-full ${a.stato === "ok" ? "bg-salvia" : "bg-mattone"}`} />
                {a.stato === "ok" ? "Funzionante" : "Versamenti non disponibili"}
              </span>
              <div className="min-w-[16rem] flex-1">
                <h3 className="font-semibold text-notte">{a.dove}</h3>
                <p className="mt-1 text-[1rem] text-muto">{a.nota}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* ===== CASSETTE ===== */}
      <section id="cassette" className="contenitore griglia mt-24 gap-y-8" aria-labelledby="t-cassette">
        <div className="col-span-12 md:col-span-4" data-rivela>
          <h2 id="t-cassette" className="titolo-2">
            Cassette di sicurezza
          </h2>
          <p className="mt-4 text-muto">Nel vecchio caveau, aperto dal lunedì al venerdì 9:00–13:00, su appuntamento.</p>
        </div>
        <div className="col-span-12 md:col-span-8">
          <div className="foglio overflow-x-auto" data-rivela>
            <table className="cifre w-full min-w-[34rem] text-left">
              <caption className="sr-only">Taglie e canoni delle cassette di sicurezza</caption>
              <thead>
                <tr className="border-b border-pietra-2 text-[0.95rem] text-muto">
                  <th scope="col" className="p-4 font-semibold">Taglia</th>
                  <th scope="col" className="p-4 font-semibold">Misure interne</th>
                  <th scope="col" className="p-4 font-semibold">Ci sta</th>
                  <th scope="col" className="p-4 text-right font-semibold">All&apos;anno</th>
                </tr>
              </thead>
              <tbody>
                {CASSETTE.map((c) => (
                  <tr key={c.taglia} className="border-b border-pietra last:border-0">
                    <th scope="row" className="p-4 font-serif text-[1.2rem] font-medium text-notte">{c.taglia}</th>
                    <td className="p-4">{c.misure}</td>
                    <td className="p-4 text-muto">{c.adatta}</td>
                    <td className="p-4 text-right font-semibold text-notte">{euro(c.canone)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h3 className="titolo-3 mt-10" data-rivela>
            Come richiederla
          </h3>
          <ol className="mt-5 grid gap-6 sm:grid-cols-3" data-rivela>
            {[
              ["Prenota", "Un appuntamento con motivo «Altro»: ci dici che taglia ti serve."],
              ["Firma", "In filiale, con documento d'identità e codice fiscale. Il canone si paga dal conto."],
              ["Ritira le chiavi", "Sono due e restano solo a te. Puoi indicare chi altro può accedere."],
            ].map(([t, d], i) => (
              <li key={t} className="border-t-2 border-ottone pt-4">
                <span className="cifre text-[0.9rem] font-semibold text-ottone-testo">Passo {i + 1}</span>
                <p className="mt-1 font-semibold text-notte">{t}</p>
                <p className="mt-1 text-[1rem] text-muto">{d}</p>
              </li>
            ))}
          </ol>
          <Link href="/prenota?motivo=altro" className="btn btn-primario mt-8">
            Prenota per una cassetta
          </Link>
        </div>
      </section>

      {/* ===== VALUTA ===== */}
      <section id="valuta" className="contenitore griglia mt-24 gap-y-8" aria-labelledby="t-valuta">
        <div className="col-span-12 md:col-span-4" data-rivela>
          <h2 id="t-valuta" className="titolo-2">
            Cambio valuta
          </h2>
          <p className="mt-4 text-muto">Su prenotazione: ordini oggi, ritiri allo sportello dopo due giorni lavorativi.</p>
        </div>
        <div className="col-span-12 md:col-span-8" data-rivela>
          <ul className="grid gap-px overflow-hidden rounded-[6px] border border-pietra bg-pietra sm:grid-cols-2">
            {VALUTE.map((v) => (
              <li key={v.codice} className="flex items-baseline gap-4 bg-carta p-5">
                <span className="cifre font-serif text-[1.5rem] text-notte">{v.codice}</span>
                <span className="text-muto">{v.nome}</span>
              </li>
            ))}
          </ul>
          <p className="mt-5">Altre valute su richiesta. Per i clienti il cambio è senza commissioni fino a 1.000 € all&apos;anno (condizione dimostrativa).</p>
          <Link href="/prenota?motivo=altro" className="link mt-4 inline-block">
            Prenota il cambio
          </Link>
        </div>
      </section>

      {/* ===== DOCUMENTI ===== */}
      <section id="documenti" className="contenitore griglia mt-24 gap-y-8" aria-labelledby="t-doc">
        <div className="col-span-12 md:col-span-4" data-rivela>
          <h2 id="t-doc" className="titolo-2">
            Consegna documenti
          </h2>
          <p className="mt-4 text-muto">Per un mutuo, una successione o un aggiornamento dei tuoi dati.</p>
        </div>
        <dl className="col-span-12 divide-y divide-pietra border-y border-pietra md:col-span-8">
          {[
            ["Allo sportello «Consulenza rapida»", "Prendi il numero R: in dieci minuti facciamo la copia e ti ridiamo gli originali."],
            ["Nella cassetta documenti dell'atrio", "Busta chiusa con nome e numero di telefono. La svuotiamo due volte al giorno."],
            ["Per email al tuo consulente", `Scrivi a ${BANCA.email} (indirizzo dimostrativo). Mai mandare password o codici.`],
          ].map(([t, d]) => (
            <div key={t} className="py-5" data-rivela>
              <dt className="font-semibold text-notte">{t}</dt>
              <dd className="mt-1 text-muto">{d}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
