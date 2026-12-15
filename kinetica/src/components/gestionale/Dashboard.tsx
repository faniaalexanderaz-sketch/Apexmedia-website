"use client";

import Link from "next/link";
import { useState } from "react";
import { CORSI } from "@/data/catalogo";
import { dataBreve, euro, giorniTra, giornoLungo, mese, meseBreve, nomeMese, numero, oggi, piuGiorni } from "@/lib/date";
import { daFareOggi, heatmapOccupazione, kpiConversione, kpiIncasso, kpiIscritti, kpiLead, kpiOccupazione, type Kpi } from "@/lib/calcoli";
import { linkWhatsApp, messaggioLead, messaggioRinnovo } from "@/lib/whatsapp";
import { useDati } from "@/components/ui/Avvio";
import { Anello } from "@/components/ui/Anello";
import { Barre, Heatmap, Sparkline } from "@/components/ui/grafici";
import { Icona } from "@/components/ui/Icona";
import { NOMI_GIORNI_BREVI } from "@/lib/date";
import { Numero } from "./Numero";
import { Testata } from "./Shell";

const intero = (v: number) => numero(Math.round(v));
const percento = (v: number) => `${numero(Math.round(v * 100))}%`;
const soldi = (v: number) => euro(Math.round(v));

function Variazione({ k, tipo, rispetto }: { k: Kpi; tipo: "numero" | "percento" | "euro"; rispetto: string }) {
  const diff = k.valore - k.precedente;
  const su = diff > 0;
  const zero = Math.abs(diff) < (tipo === "percento" ? 0.005 : 0.5);
  const testo =
    tipo === "percento" ? `${su ? "+" : "−"}${numero(Math.abs(Math.round(diff * 100)))} punti` : tipo === "euro" ? `${su ? "+" : "−"}${euro(Math.abs(Math.round(diff)))}` : `${su ? "+" : "−"}${numero(Math.abs(Math.round(diff)))}`;
  return (
    <p className="mt-1 text-[0.8rem] text-grafite-2">
      {zero ? (
        <span className="font-semibold">invariato</span>
      ) : (
        <span className={`inline-flex items-center gap-0.5 font-semibold ${su ? "text-cobalto" : "text-arancio-scuro"}`}>
          <svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true" className={su ? "" : "rotate-180"}>
            <path d="M5 1 9 8H1z" fill="currentColor" />
          </svg>
          <span className="num">{testo}</span>
        </span>
      )}{" "}
      {rispetto}
    </p>
  );
}

function Tessera({ titolo, k, formato, tipo, rispetto, spiega, serieDesc }: { titolo: string; k: Kpi; formato: (v: number) => string; tipo: "numero" | "percento" | "euro"; rispetto: string; spiega: string; serieDesc: string }) {
  return (
    <div className="carta flex flex-col justify-between p-4">
      <div>
        <p className="text-[0.85rem] font-medium text-grafite-2" title={spiega}>
          {titolo}
        </p>
        <p className="mt-2 text-[1.9rem] font-semibold leading-none tracking-[-0.01em]">
          <Numero valore={k.valore} formato={formato} />
        </p>
        <Variazione k={k} tipo={tipo} rispetto={rispetto} />
      </div>
      <div className="mt-3">
        <Sparkline valori={k.serie} larghezza={140} altezza={30} descrizione={serieDesc} />
      </div>
    </div>
  );
}

export function Dashboard() {
  const dati = useDati();
  const [tabIncassi, setTabIncassi] = useState(false);
  if (!dati) return null;
  const g = oggi();
  const kI = kpiIscritti(dati);
  const kL = kpiLead(dati);
  const kC = kpiConversione(dati);
  const kE = kpiIncasso(dati);
  const kO = kpiOccupazione(dati);
  const fare = daFareOggi(dati);
  const heat = heatmapOccupazione(dati);
  const m = mese(g);
  const giornoMese = Number(g.slice(8));
  const ora = new Date().getHours();
  const saluto = ora < 12 ? "Buongiorno" : ora < 18 ? "Buon pomeriggio" : "Buonasera";

  return (
    <>
      <Testata titolo={`${saluto}, ${dati.firma}.`} sotto={<span className="capitalize">{giornoLungo(g)}</span>} />

      <section aria-label="Numeri principali" className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Tessera titolo="Iscritti attivi" k={kI} formato={intero} tipo="numero" rispetto="da fine mese scorso" spiega="Abbonamenti non scaduti oggi" serieDesc={`Iscritti attivi a fine mese, ultimi 6 mesi: ${kI.serie.join(", ")}`} />
        <Tessera titolo="Nuovi lead, 30 giorni" k={kL} formato={intero} tipo="numero" rispetto="rispetto ai 30 prima" spiega="Contatti arrivati negli ultimi 30 giorni" serieDesc={`Lead per settimana, ultime 8 settimane: ${kL.serie.join(", ")}`} />
        <Tessera titolo="Lead → iscritti" k={kC} formato={percento} tipo="percento" rispetto="rispetto a un mese fa" spiega="Lead diventati iscritti, su quelli arrivati negli ultimi 60 giorni" serieDesc={`Conversione nelle ultime 6 settimane: ${kC.serie.map((v) => Math.round(v * 100) + "%").join(", ")}`} />
        <Tessera titolo={`Incasso di ${nomeMese(m)}`} k={kE} formato={soldi} tipo="euro" rispetto={`su ${meseBreve(piuGiorni(m + "-01", -1).slice(0, 7))} al giorno ${giornoMese}`} spiega="Incassato dal 1° a oggi, contro lo stesso periodo del mese scorso" serieDesc={`Incassi mensili, ultimi 6 mesi: ${kE.serie.map((v) => euro(v)).join(", ")}`} />
        <Tessera titolo="Occupazione corsi, 7 giorni" k={kO} formato={percento} tipo="percento" rispetto="sulla settimana prima" spiega="Posti occupati sui posti disponibili nei corsi di gruppo" serieDesc={`Occupazione settimanale, ultime 5 settimane: ${kO.serie.map((v) => Math.round(v * 100) + "%").join(", ")}`} />
      </section>

      <section aria-labelledby="oggi" className="mt-8">
        <h2 id="oggi" className="titolo-m text-[1.4rem]">
          Da fare oggi
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-3 lg:grid-cols-3">
          <div className="carta p-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Lead da richiamare</h3>
              <span className="num rounded-full bg-gesso px-2 text-[0.85rem] font-semibold">{fare.lead.length}</span>
            </div>
            {fare.lead.length ? (
              <ul className="mt-3 divide-y divide-linea">
                {fare.lead.slice(0, 5).map((l) => {
                  const ritardo = giorniTra(l.prossimaAzione!.data, g);
                  return (
                    <li key={l.id} className="flex items-center gap-3 py-2.5">
                      <div className="min-w-0 flex-1">
                        <Link href={`/gestionale/crm?lead=${l.id}`} className="block truncate font-medium hover:underline">
                          {l.nome}
                        </Link>
                        <p className="truncate text-[0.82rem] text-grafite-2">
                          {l.prossimaAzione!.testo}
                          {ritardo > 0 && <span className="font-semibold text-arancio-scuro"> · in ritardo di {ritardo} {ritardo === 1 ? "giorno" : "giorni"}</span>}
                        </p>
                      </div>
                      <a href={linkWhatsApp(messaggioLead(l, dati.firma), l.telefono, l.telefonoVero)} target="_blank" rel="noopener" className="btn btn-s btn-bordo btn-tondo text-grafite" aria-label={`Scrivi su WhatsApp a ${l.nome}`}>
                        <Icona nome="chat" size={18} />
                      </a>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-3 text-[0.92rem] text-grafite-2">Nessun lead da richiamare oggi. Ottimo lavoro.</p>
            )}
            {fare.lead.length > 5 && (
              <Link href="/gestionale/crm" className="mt-2 inline-block text-[0.88rem] font-semibold text-cobalto hover:underline">
                Vedi tutti i {fare.lead.length} nel CRM
              </Link>
            )}
          </div>

          <div className="carta p-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Abbonamenti in scadenza, 7 giorni</h3>
              <span className="num rounded-full bg-gesso px-2 text-[0.85rem] font-semibold">{fare.scadenze.length}</span>
            </div>
            {fare.scadenze.length ? (
              <ul className="mt-3 divide-y divide-linea">
                {fare.scadenze.slice(0, 5).map((s) => {
                  const tra = giorniTra(g, s.abbonamento.scadenza);
                  return (
                    <li key={s.id} className="flex items-center gap-3 py-2.5">
                      <div className="min-w-0 flex-1">
                        <Link href={`/gestionale/iscritti?id=${s.id}`} className="block truncate font-medium hover:underline">
                          {s.nome} {s.cognome}
                        </Link>
                        <p className="text-[0.82rem] text-grafite-2">
                          {tra <= 0 ? "Scade oggi" : tra === 1 ? "Scade domani" : `Scade ${dataBreve(s.abbonamento.scadenza)}`}
                          {s.abbonamento.tipo === "dieci" && ` · ${(s.abbonamento.ingressiTotali ?? 0) - (s.abbonamento.ingressiUsati ?? 0)} ingressi rimasti`}
                        </p>
                      </div>
                      <a href={linkWhatsApp(messaggioRinnovo(s, dati.firma), s.telefono, s.telefonoVero)} target="_blank" rel="noopener" className="btn btn-s btn-bordo text-grafite">
                        Ricorda il rinnovo
                      </a>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-3 text-[0.92rem] text-grafite-2">Nessun abbonamento in scadenza questa settimana.</p>
            )}
          </div>

          <div className="carta p-4">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Corsi quasi pieni, oggi e domani</h3>
              <span className="num rounded-full bg-gesso px-2 text-[0.85rem] font-semibold">{fare.quasiPieni.length}</span>
            </div>
            {fare.quasiPieni.length ? (
              <ul className="mt-3 divide-y divide-linea">
                {fare.quasiPieni.slice(0, 5).map((l) => (
                  <li key={l.id} className="flex items-center gap-3 py-2.5">
                    <Anello valore={l.iscritti.length} massimo={l.capienza} dimensione={34} />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">
                        {CORSI[l.corso].nome} <span className="num font-normal text-grafite-2">· {l.data === g ? "oggi" : "domani"} {l.ora}</span>
                      </p>
                      <p className="text-[0.82rem] text-grafite-2">
                        <span className="num">
                          {Math.min(l.iscritti.length, l.capienza)}/{l.capienza}
                        </span>{" "}
                        posti{l.attesa.length > 0 && <> · <span className="num">{l.attesa.length}</span> in lista d&apos;attesa</>}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-[0.92rem] text-grafite-2">Nessun corso vicino al pieno. C&apos;è posto per tutti.</p>
            )}
            <Link href="/gestionale/calendario" className="mt-2 inline-block text-[0.88rem] font-semibold text-cobalto hover:underline">
              Apri il calendario
            </Link>
          </div>
        </div>
      </section>

      <div className="mt-8 grid grid-cols-1 gap-3 xl:grid-cols-[1fr_1.15fr]">
        <section className="carta p-4" aria-labelledby="g-inc">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 id="g-inc" className="font-semibold">
                Incassi, ultimi 6 mesi
              </h2>
              <p className="text-[0.82rem] text-grafite-2">{nomeMese(m)} è parziale: fino a oggi.</p>
            </div>
            <button className="btn btn-s btn-quieto" aria-pressed={tabIncassi} onClick={() => setTabIncassi((t) => !t)}>
              {tabIncassi ? "Vedi grafico" : "Vedi tabella"}
            </button>
          </div>
          {tabIncassi ? (
            <table className="mt-3 w-full text-[0.9rem]">
              <thead>
                <tr className="border-b border-linea text-left text-grafite-2">
                  <th className="py-2 font-medium">Mese</th>
                  <th className="py-2 text-right font-medium">Incassato</th>
                </tr>
              </thead>
              <tbody>
                {kE.serieEtichette.map((mm, i) => (
                  <tr key={mm} className="border-b border-linea">
                    <td className="py-2 capitalize">{nomeMese(mm)}</td>
                    <td className="num py-2 text-right">{euro(kE.serie[i])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <Barre
              dati={kE.serieEtichette.map((mm, i) => ({ etichetta: meseBreve(mm), valore: kE.serie[i], nota: mm === m ? `fino al ${giornoMese}` : undefined }))}
              formato={(v) => (v >= 1000 ? `${numero(v / 1000, 1)}k` : numero(v))}
              unita="€"
              altezza={230}
              evidenzia={5}
              descrizione={`Incassi degli ultimi 6 mesi: ${kE.serieEtichette.map((mm, i) => `${nomeMese(mm)} ${euro(kE.serie[i])}`).join(", ")}`}
            />
          )}
        </section>
        <section className="carta p-4" aria-labelledby="g-heat">
          <h2 id="g-heat" className="font-semibold">
            Occupazione per fascia oraria
          </h2>
          <p className="mb-3 text-[0.82rem] text-grafite-2">Media delle ultime 4 settimane, corsi di gruppo.</p>
          <Heatmap
            righe={[1, 2, 3, 4, 5, 6].map((d) => NOMI_GIORNI_BREVI[d])}
            colonne={heat.fasce}
            valori={heat.righe}
            descrizione="Percentuale di posti occupati per giorno della settimana e fascia oraria, media delle ultime 4 settimane"
          />
        </section>
      </div>
    </>
  );
}
