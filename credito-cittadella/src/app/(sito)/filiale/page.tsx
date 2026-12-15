import type { Metadata } from "next";
import Link from "next/link";
import { CONSULENTI } from "@data/consulenti";
import { ACCESSIBILITA } from "@data/storia";
import { BANCA } from "@data/filiale";
import { Storia } from "@/components/filiale/Storia";
import { IconaAccessibilita } from "@/components/IconaAccessibilita";
import { Ritratto } from "@/components/Ritratto";
import { Separatore } from "@/components/segno/Pianta";

export const metadata: Metadata = {
  title: "La filiale",
  description: "Palazzo Merlani, nel centro di Alessandria: la storia del palazzo, i quattro consulenti e come è accessibile la filiale. Sito dimostrativo.",
};

export default function Filiale() {
  return (
    <>
      <section className="contenitore griglia gap-y-6 pt-16 md:pt-24" aria-labelledby="titolo-filiale">
        <div className="col-span-12 md:col-span-8">
          <p className="occhiello">{BANCA.palazzo} · dal 1911</p>
          <h1 id="titolo-filiale" className="display mt-5">
            La filiale
          </h1>
          <p className="introduzione mt-6">
            Un palazzo del Settecento nel centro di Alessandria, restaurato nel 2024. Quattro consulenti, due sportelli di cassa, uno sportello ribassato e una sala
            per le cassette di sicurezza nel vecchio caveau.
          </p>
        </div>
      </section>

      <Storia />

      <div className="contenitore mt-20">
        <Separatore />
      </div>

      <section className="contenitore mt-20" aria-labelledby="titolo-consulenti">
        <div className="griglia items-end gap-y-4">
          <div className="col-span-12 md:col-span-7" data-rivela>
            <p className="occhiello">Le persone</p>
            <h2 id="titolo-consulenti" className="titolo-2 mt-3">
              Chi trovi in filiale
            </h2>
          </div>
          <p className="col-span-12 text-muto md:col-span-5 md:text-right" data-rivela>
            Persone e nomi sono inventati: è una banca dimostrativa.
          </p>
        </div>
        <ul className="mt-10 grid gap-px overflow-hidden rounded-[6px] border border-pietra bg-pietra sm:grid-cols-2 lg:grid-cols-4">
          {CONSULENTI.map((c) => (
            <li key={c.id} className="flex flex-col bg-carta p-7" data-rivela>
              <Ritratto c={c} className="h-24 w-24" />
              <h3 className="titolo-3 mt-6">{c.nome}</h3>
              <p className="text-[1rem] font-semibold text-ottone-testo">{c.ruolo}</p>
              <p className="mt-3 flex-1 text-[1rem] text-muto">
                {c.breve} In filiale dal <span className="cifre">{c.inFiliale}</span>.{c.lingue ? ` ${c.lingue}.` : ""}
              </p>
              <Link href={`/prenota?consulente=${c.id}&motivo=${c.motivi[0]}`} className="link mt-5 self-start">
                Prenota con {c.nome.split(" ")[0]}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="contenitore griglia mt-24 gap-y-10 md:mt-32" aria-labelledby="titolo-access">
        <div className="col-span-12 md:col-span-4" data-rivela>
          <p className="occhiello">Accessibilità</p>
          <h2 id="titolo-access" className="titolo-2 mt-3">
            Comoda per tutti
          </h2>
          <p className="mt-5 text-muto">Hai un&apos;esigenza che qui non c&apos;è? Scrivila nella prenotazione: ci organizziamo prima.</p>
        </div>
        <ul className="col-span-12 grid gap-x-10 gap-y-8 sm:grid-cols-2 md:col-span-7 md:col-start-6">
          {ACCESSIBILITA.map((a) => (
            <li key={a.id} className="flex gap-4" data-rivela>
              <IconaAccessibilita id={a.id} className="h-9 w-9 shrink-0 text-ottone-testo" />
              <div>
                <h3 className="font-semibold text-notte">{a.titolo}</h3>
                <p className="mt-1 text-[1rem] text-muto">{a.testo}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
