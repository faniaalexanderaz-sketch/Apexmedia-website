"use client";

import { CalendarPlus, MessageCircle, Pencil, RotateCcw } from "lucide-react";
import { useMemo, useState } from "react";
import { AvvisaWhatsApp } from "@/components/match/Avvisa";
import { MatchAcquirenti } from "@/components/match/ListaMatch";
import { AvatarAgente } from "@/components/ui/Avatar";
import { Finestra } from "@/components/ui/Finestra";
import { toastAnnulla } from "@/components/ui/Toast";
import { NuovaVisita } from "@/components/agenda/NuovaVisita";
import { dataBreve, giorniTra, oggi, ora, relativo } from "@/lib/date";
import { euro, mq, numero, percentuale } from "@/lib/formato";
import { provvigione } from "@/lib/provvigioni";
import { changePrice, esitoMatch, getAgent, getContact, getVisitsOfProperty, giorniSulMercato, matchForProperty, nomeCompleto, renewMandate } from "@/lib/repo";
import { useDati } from "@/lib/store";
import { apriContatto } from "@/lib/ui";
import { Galleria } from "./Galleria";
import { STATO_IMMOBILE } from "./etichette";
import { StoricoPrezzo } from "./StoricoPrezzo";

const INTERESSE = { alto: "chip-ok", medio: "chip-quasi", basso: "chip-no" } as const;

export function SchedaImmobile({ id }: { id: string }) {
  const d = useDati()!;
  const i = d.immobili.find((x) => x.id === id);
  const [avvisa, setAvvisa] = useState(false);
  const [prezzo, setPrezzo] = useState<string | null>(null);
  const [visita, setVisita] = useState(false);
  const match = useMemo(() => (i ? matchForProperty(d, i.id) : []), [d, i]);
  if (!i) return <p className="p-6 text-carbone-2">Questo immobile non è più disponibile: forse è stato ritirato.</p>;

  const da = match.filter((m) => !esitoMatch(d, i.id, m.contatto.id));
  const visite = getVisitsOfProperty(d, i.id);
  const agente = getAgent(d, i.agenteId);
  const proprietario = getContact(d, i.proprietarioId);
  const gm = giorniSulMercato(i);
  const scadenza = giorniTra(oggi(), i.mandato.scadenza);
  const affitto = i.contratto === "affitto";
  const stato = STATO_IMMOBILE[i.stato];
  const prov = provvigione(i.prezzo, i.contratto, d.impostazioni);
  const nuovoPrezzo = Number(prezzo?.replace(/\D/g, ""));
  const deltaPrezzo = nuovoPrezzo ? ((nuovoPrezzo - i.prezzo) / i.prezzo) * 100 : 0;

  const dati: [string, string][] = [
    ["Superficie", mq(i.mq)], ["Locali", String(i.locali)], ["Bagni", String(i.bagni)],
    ["Piano", i.piano === 0 ? (i.tipologia === "Casa indipendente" || i.tipologia === "Villa a schiera" ? "Terra + 1" : "Rialzato") : `${i.piano}° di ${i.pianiEdificio}`],
    ["Ascensore", i.ascensore ? "Sì" : "No"], ["Box auto", i.box ? "Sì" : "No"], ["Giardino", i.giardino ? "Sì" : i.balcone ? "Balcone" : "No"],
    ["Classe energetica", i.classe], ["Anno", String(i.anno)], ["Riscaldamento", i.riscaldamento === "autonomo" ? "Autonomo" : "Centralizzato"],
    ["Spese condominiali", i.speseCondominio ? `${euro(i.speseCondominio)}/mese` : "Nessuna"], [affitto ? "Euro al m²" : "Prezzo al m²", affitto ? `${(i.prezzo / i.mq).toFixed(1).replace(".", ",")} €` : `${numero(i.prezzo / i.mq)} €`],
  ];

  return (
    <article>
      <Galleria i={i} />
      <header className="px-5 pb-4 pt-4">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className={`chip ${stato.chip}`}>{stato.nome}</span>
          <span className="chip chip-neutro">{affitto ? "Affitto" : "Vendita"}</span>
          <span className="num text-carbone-3">{i.rif}</span>
          <span className="text-carbone-3">· {i.tipologia}</span>
        </div>
        <h2 className="indirizzo mt-2 text-[1.85rem] leading-tight">{i.indirizzo}</h2>
        <p className="quartiere text-[1.15rem] text-carbone-2">{i.zona}, Alessandria</p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="num text-[1.7rem] font-semibold leading-none tracking-tight">{euro(i.prezzo)}{affitto && <span className="text-base font-medium text-carbone-2">/mese</span>}</p>
            <p className="num mt-1 text-sm text-carbone-2">Provvigione {euro(prov)} + IVA · {gm === 0 ? "pubblicato oggi" : `${gm} giorni sul mercato`}</p>
          </div>
          <div className="flex gap-2">
            <button className="btn btn-linea btn-s" onClick={() => setPrezzo(String(i.prezzo))}><Pencil size={14} /> Prezzo</button>
            <button className="btn btn-linea btn-s" onClick={() => setVisita(true)}><CalendarPlus size={14} /> Visita</button>
          </div>
        </div>
      </header>

      <section className="border-t border-linea px-5 py-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <h3 className="etichetta" aria-live="polite">{match.length === 1 ? "1 acquirente compatibile" : `${match.length} acquirenti compatibili`}</h3>
          {da.length > 0 && <button className="btn btn-azione btn-s" onClick={() => setAvvisa(true)}><MessageCircle size={15} /> Avvisa {da.length === 1 ? "1 acquirente" : `${da.length} acquirenti`}</button>}
        </div>
        <MatchAcquirenti lista={match} vuoto="Nessun acquirente in archivio cerca una casa così. Quando ne entra uno sopra il 60%, lo trovi qui e nella pagina Match." esiti={(cid) => { const e = esitoMatch(d, i.id, cid); return e ? (e.esito === "proposto" ? "Proposto" : "Scartato") : undefined; }} />
      </section>

      <section className="border-t border-linea px-5 py-5">
        <h3 className="etichetta mb-3">Mandato</h3>
        <div className={`flex flex-wrap items-center gap-3 rounded-[var(--radius-m)] border px-4 py-3 ${scadenza <= 30 ? "border-quasi/50 bg-quasi-velo/50" : "border-linea bg-white"}`}>
          <div className="flex-1">
            <p className="font-semibold">{i.mandato.tipo === "esclusiva" ? "In esclusiva" : "Non in esclusiva"} · scade {relativo(i.mandato.scadenza)}</p>
            <p className="num text-sm text-carbone-2">Dal {dataBreve(i.mandato.inizio)} al {dataBreve(i.mandato.scadenza)}{proprietario && <> · <button className="font-semibold text-petrolio underline decoration-petrolio/30 underline-offset-2" onClick={() => apriContatto(proprietario.id)}>{nomeCompleto(proprietario)}</button></>}</p>
          </div>
          {scadenza <= 45 && <button className="btn btn-pieno btn-s" onClick={() => { renewMandate(i.id, 6); toastAnnulla("Mandato rinnovato di 6 mesi"); }}><RotateCcw size={14} /> Rinnova 6 mesi</button>}
        </div>
        <div className="mt-3 flex items-center gap-2 text-sm text-carbone-2"><AvatarAgente agente={agente} size={22} /> Seguito da {agente.nome} {agente.cognome}</div>
      </section>

      <section className="border-t border-linea px-5 py-5">
        <h3 className="etichetta mb-3">Caratteristiche</h3>
        <dl className="grid grid-cols-2 gap-x-6 gap-y-2.5 sm:grid-cols-3">
          {dati.map(([k, v]) => (
            <div key={k} className="border-b border-linea/70 pb-1.5"><dt className="text-xs text-carbone-3">{k}</dt><dd className="num font-semibold">{v}</dd></div>
          ))}
        </dl>
        <p className="mt-4 text-[0.93rem] leading-relaxed text-carbone-2">{i.descrizione}</p>
      </section>

      <section className="border-t border-linea px-5 py-5">
        <h3 className="etichetta mb-3">Storico del prezzo</h3>
        <StoricoPrezzo storico={i.storicoPrezzi} affitto={affitto} />
      </section>

      <section className="border-t border-linea px-5 py-5">
        <h3 className="etichetta mb-3">Visite · {visite.filter((v) => v.stato === "fatta").length} fatte, {visite.filter((v) => v.stato === "programmata").length} in programma</h3>
        {visite.length ? (
          <ul className="space-y-2">
            {visite.map((v) => {
              const c = getContact(d, v.contattoId);
              return (
                <li key={v.id} className="rounded-[var(--radius-s)] border border-linea bg-white px-3 py-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="num text-sm text-carbone-3">{relativo(v.inizio.slice(0, 10))} · {ora(v.inizio)}</span>
                    {c && <button className="font-semibold hover:text-petrolio" onClick={() => apriContatto(c.id)}>{nomeCompleto(c)}</button>}
                    <span className="ml-auto">
                      {v.stato === "fatta" && v.feedback && <span className={`chip ${INTERESSE[v.feedback.interesse]}`}>Interesse {v.feedback.interesse}</span>}
                      {v.stato === "programmata" && <span className="chip chip-lilla">In programma</span>}
                      {v.stato === "annullata" && <span className="chip chip-neutro">Annullata</span>}
                    </span>
                  </div>
                  {v.feedback && <p className="mt-1 text-sm text-carbone-2">&ldquo;{v.feedback.testo}&rdquo;</p>}
                </li>
              );
            })}
          </ul>
        ) : <p className="text-sm text-carbone-2">Ancora nessuna visita. {match.length ? "Parti dagli acquirenti compatibili qui sopra." : ""}</p>}
      </section>

      <AvvisaWhatsApp aperta={avvisa} onChiudi={() => setAvvisa(false)} immobile={i} lista={da} />
      <NuovaVisita aperta={visita} onChiudi={() => setVisita(false)} immobileId={i.id} />
      <Finestra
        aperta={prezzo !== null}
        onChiudi={() => setPrezzo(null)}
        titolo="Cambia il prezzo"
        sottotitolo={`Oggi ${euro(i.prezzo)}${affitto ? "/mese" : ""}. Il cambio entra nello storico.`}
        larghezza={420}
        piede={<><button className="btn btn-linea" onClick={() => setPrezzo(null)}>Annulla</button><button className="btn btn-azione" disabled={!nuovoPrezzo || nuovoPrezzo === i.prezzo} onClick={() => { changePrice(i.id, nuovoPrezzo); setPrezzo(null); toastAnnulla(`Prezzo aggiornato a ${euro(nuovoPrezzo)} (${percentuale(deltaPrezzo, 1)})`); }}>Salva prezzo</button></>}
      >
        <label className="block text-sm font-semibold text-carbone-2" htmlFor="nuovo-prezzo">Nuovo prezzo in euro</label>
        <input id="nuovo-prezzo" data-autofocus inputMode="numeric" className="campo num mt-1 text-lg" value={prezzo ? numero(Number(prezzo.replace(/\D/g, "")) || 0) : ""} onChange={(e) => setPrezzo(e.target.value)} />
        {nuovoPrezzo > 0 && nuovoPrezzo !== i.prezzo && (
          <p className="num mt-2 text-sm text-carbone-2">{deltaPrezzo < 0 ? "Ribasso" : "Aumento"} del {percentuale(Math.abs(deltaPrezzo), 1)}. Acquirenti compatibili dopo il cambio: <strong className="text-carbone">{matchForProperty({ ...d, immobili: d.immobili.map((x) => (x.id === i.id ? { ...x, prezzo: nuovoPrezzo } : x)) }, i.id).length}</strong> (oggi {match.length}).</p>
        )}
      </Finestra>
    </article>
  );
}
