"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { consulente } from "@data/consulenti";
import { MODALITA, motivo } from "@data/motivi";
import { useBanca, useCaricato } from "@/lib/store";
import { dataLunga, hhmm } from "@/lib/tempo";

/** Il "link finto" dell'email di conferma: modifica o cancella. */
export function Gestisci() {
  const codice = useSearchParams().get("codice") ?? "";
  const caricato = useCaricato();
  const prenotazioni = useBanca((s) => s.prenotazioni);
  const aggiorna = useBanca((s) => s.aggiornaPrenotazione);
  const setPrecompila = useBanca((s) => s.setPrecompila);
  const [chiedi, setChiedi] = useState(false);
  const p = prenotazioni.find((x) => x.codice === codice) ?? (codice ? undefined : prenotazioni.find((x) => x.stato === "attiva"));

  if (!caricato) return <p className="contenitore py-20 text-muto">Un momento…</p>;

  if (!p)
    return (
      <section className="contenitore py-20">
        <h1 className="titolo-2">Prenotazione non trovata</h1>
        <p className="introduzione mt-4">
          In questo browser non c&apos;è una prenotazione con il codice {codice ? <strong className="cifre">{codice}</strong> : "indicato"}. Nella demo le prenotazioni restano
          sul dispositivo dove le hai fatte.
        </p>
        <Link href="/prenota" className="btn btn-primario mt-8">
          Prenota un appuntamento
        </Link>
      </section>
    );

  const c = consulente(p.consulente)!;
  return (
    <section className="contenitore griglia py-16 md:py-20" aria-labelledby="titolo-gestisci">
      <div className="col-span-12 lg:col-span-7">
        <p className="occhiello">Prenotazione {p.codice}</p>
        <h1 id="titolo-gestisci" className="titolo-2 mt-3">
          {p.stato === "cancellata" ? "Prenotazione cancellata" : "La tua prenotazione"}
        </h1>
        <dl className="foglio mt-8 divide-y divide-pietra">
          {[
            ["Motivo", motivo(p.motivo)!.titolo],
            ["Quando", `${dataLunga(p.giorno)}, ore ${hhmm(p.inizio)}`],
            ["Con", `${c.nome}, ${c.ruolo}`],
            ["Modalità", MODALITA.find((x) => x.id === p.modalita)!.titolo],
          ].map(([k, v]) => (
            <div key={k} className="grid gap-1 p-5 sm:grid-cols-[9rem_1fr]">
              <dt className="text-muto">{k}</dt>
              <dd className={`font-semibold ${p.stato === "cancellata" ? "text-muto line-through" : "text-notte"}`}>{v}</dd>
            </div>
          ))}
        </dl>

        {p.stato === "attiva" ? (
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/prenota"
              className="btn btn-primario"
              onClick={() => {
                aggiorna(p.codice, { stato: "cancellata" });
                setPrecompila({ motivo: p.motivo, nota: p.nota || `Cambio della prenotazione ${p.codice}`, consulente: p.consulente });
              }}
            >
              Cambia giorno o ora
            </Link>
            {!chiedi ? (
              <button type="button" className="btn btn-secondario" onClick={() => setChiedi(true)}>
                Cancella la prenotazione
              </button>
            ) : (
              <div role="alertdialog" aria-labelledby="chiedi-titolo" className="w-full rounded-[6px] border border-mattone/50 bg-carta p-5">
                <p id="chiedi-titolo" className="font-semibold text-notte">
                  Vuoi davvero cancellare l&apos;appuntamento del {dataLunga(p.giorno)}?
                </p>
                <div className="mt-4 flex flex-wrap gap-3">
                  <button type="button" autoFocus className="btn bg-mattone text-avorio hover:opacity-90" onClick={() => aggiorna(p.codice, { stato: "cancellata" })}>
                    Sì, cancella
                  </button>
                  <button type="button" className="btn btn-secondario" onClick={() => setChiedi(false)}>
                    No, tienila
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-8" role="status">
            <p>L&apos;orario è di nuovo libero per altri clienti.</p>
            <Link href="/prenota" className="btn btn-primario mt-6">
              Prenota un altro appuntamento
            </Link>
          </div>
        )}
        <p className="mt-8 text-[0.95rem] text-muto">Demo: questa pagina simula il link che arriverebbe per email. Nessuna modifica viene inviata.</p>
      </div>
    </section>
  );
}
