"use client";

import { ArrowDownRight, ArrowUpRight, Check, MessageCircle, Minus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { MiniaturaImmobile } from "@/components/match/ListaMatch";
import { AvatarContatto } from "@/components/ui/Avatar";
import { Planimetria } from "@/components/ui/Planimetria";
import { Segmenti } from "@/components/ui/Segmenti";
import { Sparkline } from "@/components/ui/Sparkline";
import { toastAnnulla } from "@/components/ui/Toast";
import { giorniTra, giornoLungo, maiuscola, minutiDelGiorno, oggi, ora, piuGiorni, piuMinuti, relativo } from "@/lib/date";
import { euro, euroCorto, percentuale } from "@/lib/formato";
import { kpiProvvigioniMese, kpiTassoProposta, kpiTrattative, kpiValorePipeline, kpiVisiteSettimana, type Kpi } from "@/lib/kpi";
import { completeNextAction, getAgent, getContact, getProperty, giorniSulMercato, matchForProperty, nomeCompleto } from "@/lib/repo";
import { useDati } from "@/lib/store";
import { apriContatto, apriImmobile, useUI } from "@/lib/ui";
import { linkWa, testoPromemoria } from "@/lib/whatsapp";
import { GraficoProvvigioni } from "./GraficoProvvigioni";

function Variazione({ k, formato, inverti }: { k: Kpi; formato: (n: number) => string; inverti?: boolean }) {
  const diff = k.valore - k.precedente;
  if (Math.abs(diff) < 0.5) return <span className="flex items-center gap-1 text-carbone-2"><Minus size={14} aria-hidden /> stabile</span>;
  const su = diff > 0;
  const buono = inverti ? !su : su;
  const I = su ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={`num flex items-center gap-0.5 font-semibold ${buono ? "text-ok-testo" : "text-no-testo"}`}>
      <I size={14} aria-hidden /> {su ? "+" : "−"}{formato(Math.abs(diff))}
    </span>
  );
}

function Indicatore({ titolo, valore, k, formatoDelta, confronto, nota, spark }: { titolo: string; valore: string; k: Kpi; formatoDelta: (n: number) => string; confronto: string; nota?: string; spark: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-2 bg-bianco px-4 py-4 last:col-span-2 sm:px-5 md:last:col-span-2 xl:last:col-span-1">
      <div className="flex min-h-[2.75em] items-start justify-between gap-2 text-sm">
        <p className="text-sm font-semibold leading-snug text-carbone">{titolo}</p>
        <span className="hidden shrink-0 pt-0.5 sm:block"><Sparkline valori={k.serie} etichetta={spark} w={56} h={22} /></span>
      </div>
      <p className="cifra whitespace-nowrap text-[2.125rem] sm:text-[2.5rem]">{valore}</p>
      <p className="flex flex-wrap items-center gap-x-1.5 text-xs text-carbone-2"><Variazione k={k} formato={formatoDelta} /> {confronto}{nota && <span className="w-full text-carbone-3">{nota}</span>}</p>
    </div>
  );
}

function Blocco({ titolo, conteggio, children, azione }: { titolo: string; conteggio?: number; children: React.ReactNode; azione?: React.ReactNode }) {
  return (
    <section className="pannello flex min-w-0 flex-col">
      <header className="flex min-h-14 items-center justify-between gap-2 border-b border-linea px-4 py-2">
        <h2 className="display text-[1.0625rem]">{titolo}{conteggio !== undefined && <span className="num ml-2 font-sans text-base font-medium text-carbone-3">{conteggio}</span>}</h2>
        {azione}
      </header>
      <div className="flex-1">{children}</div>
    </section>
  );
}

function Vuoto({ children }: { children: React.ReactNode }) {
  return <p className="px-4 py-6 text-sm text-carbone-2">{children}</p>;
}

export function Oggi() {
  const d = useDati()!;
  const io = useUI((s) => s.agente)!;
  const [ambito, setAmbito] = useState<"io" | "agenzia">("io");
  const a = getAgent(d, io);
  const o = oggi();
  const chi = ambito === "io" ? io : undefined;
  const h = new Date().getHours();
  const saluto = h < 13 ? "Buongiorno" : h < 18 ? "Buon pomeriggio" : "Buonasera";

  const visiteOggi = d.visite.filter((v) => v.agenteId === io && v.inizio.startsWith(o) && v.stato !== "annullata").sort((x, y) => (x.inizio < y.inizio ? -1 : 1));
  const adesso = minutiDelGiorno(`${o}T${String(h).padStart(2, "0")}:${String(new Date().getMinutes()).padStart(2, "0")}`);
  const richiami = d.contatti.filter((c) => c.agenteId === io && c.prossimaAzione && c.prossimaAzione.data <= piuGiorni(o, 1)).sort((x, y) => (x.prossimaAzione!.data < y.prossimaAzione!.data ? -1 : 1));
  const mandati = d.immobili.filter((i) => (ambito === "agenzia" || i.agenteId === io) && i.stato !== "venduto" && i.mandato.scadenza >= o && giorniTra(o, i.mandato.scadenza) <= 30).sort((x, y) => (x.mandato.scadenza < y.mandato.scadenza ? -1 : 1));
  const lead = d.contatti.filter((c) => c.stato === "nuovo" && c.creatoIl >= piuGiorni(o, -7) && (ambito === "agenzia" || c.agenteId === io) && ["Sito", "Idealista", "Immobiliare.it", "Social"].includes(c.fonte)).sort((x, y) => (x.creatoIl < y.creatoIl ? 1 : -1));
  const fermi = d.immobili.filter((i) => i.stato === "disponibile" && i.contratto === "vendita" && giorniSulMercato(i) > 90 && (ambito === "agenzia" || i.agenteId === io)).sort((x, y) => giorniSulMercato(y) - giorniSulMercato(x));

  const kT = kpiTrattative(d, chi), kV = kpiValorePipeline(d, chi), kP = kpiProvvigioniMese(d, chi), kS = kpiVisiteSettimana(d, chi), kR = kpiTassoProposta(d, chi);

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-carbone-2">{maiuscola(giornoLungo(o))}</p>
          <h1 className="titolo-pagina mt-1">{saluto}, {a.nome}.</h1>
          <p className="mt-1.5 text-carbone-2">
            {visiteOggi.length ? `${visiteOggi.length === 1 ? "Una visita" : `${visiteOggi.length} visite`} in agenda` : "Nessuna visita in agenda"}
            {richiami.length ? `, ${richiami.length === 1 ? "un richiamo" : `${richiami.length} richiami`} da fare` : ""}
            {lead.length ? ` e ${lead.length === 1 ? "un lead nuovo" : `${lead.length} lead nuovi`}.` : "."}
          </p>
        </div>
        <Segmenti etichetta="Numeri di" valore={ambito} onCambia={setAmbito} opzioni={[{ valore: "io", label: "I miei numeri" }, { valore: "agenzia", label: "Tutta l'agenzia" }]} />
      </div>

      <section aria-label="Indicatori" className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-[var(--radius-m)] border border-linea bg-linea md:grid-cols-3 xl:grid-cols-5">
        <Indicatore titolo="Trattative attive" valore={String(kT.valore)} k={kT} formatoDelta={(n) => String(Math.round(n))} confronto="in 30 giorni" spark="Andamento delle trattative attive, ultime 8 settimane" />
        <Indicatore titolo="Valore della pipeline" valore={euroCorto(kV.valore)} k={kV} formatoDelta={euroCorto} confronto="in 30 giorni" spark="Valore della pipeline, ultime 8 settimane" />
        <Indicatore titolo="Provvigioni del mese" valore={euroCorto(kP.valore)} k={kP} formatoDelta={euroCorto} confronto="sul mese scorso" nota={`${euro(kP.incassate)} già incassate, il resto da rogiti accettati`} spark="Provvigioni per mese, ultimi 6 mesi" />
        <Indicatore titolo="Visite questa settimana" valore={String(kS.valore)} k={kS} formatoDelta={(n) => String(Math.round(n))} confronto="sulla scorsa" spark="Visite per settimana, ultime 9 settimane" />
        <Indicatore titolo="Visite → proposta" valore={percentuale(kR.valore)} k={kR} formatoDelta={(n) => `${Math.round(n)} punti`} confronto="in 30 giorni" nota="Proposte su visite fatte, ultimi 60 giorni" spark="Tasso visita-proposta, ultimi 3 mesi" />
      </section>

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-[1.25fr_1fr]">
        <Blocco titolo="La tua giornata" conteggio={visiteOggi.length} azione={<Link href="/agenda" className="btn btn-vuoto btn-s">Agenda</Link>}>
          {visiteOggi.length ? (
            <ol className="relative px-4 py-3">
              {visiteOggi.map((v, k) => {
                const i = getProperty(d, v.immobileId)!;
                const c = getContact(d, v.contattoId)!;
                const inizio = minutiDelGiorno(v.inizio);
                const passata = inizio + v.durata < adesso;
                const inCorso = inizio <= adesso && adesso < inizio + v.durata;
                const prossima = !passata && !inCorso && visiteOggi.findIndex((x) => minutiDelGiorno(x.inizio) + x.durata >= adesso) === k;
                return (
                  <li key={v.id} className={`relative flex gap-3 pb-4 last:pb-1 ${passata ? "opacity-60" : ""}`}>
                    <div className="w-[3.25rem] shrink-0 pt-0.5 text-right">
                      <p className="num font-semibold">{ora(v.inizio)}</p>
                      <p className="num text-xs text-carbone-3">{ora(piuMinuti(v.inizio, v.durata))}</p>
                    </div>
                    <div className="relative flex flex-col items-center">
                      <span className={`mt-1.5 h-3 w-3 rounded-full border-2 ${inCorso ? "border-cobalto bg-cobalto" : prossima ? "border-carbone bg-carbone" : "border-linea-forte bg-bianco"}`} aria-hidden />
                      {k < visiteOggi.length - 1 && <span className="mt-1 w-px flex-1 bg-linea" aria-hidden />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <button className="flex w-full items-start gap-3 text-left" onClick={() => apriImmobile(i.id)}>
                        <MiniaturaImmobile i={i} className="hidden h-12 w-16 shrink-0 sm:block" />
                        <span className="min-w-0">
                          <span className="indirizzo block text-[1.05rem] leading-tight">{i.indirizzo} <span className="quartiere text-carbone-2">{i.zona}</span></span>
                          <span className="block text-sm text-carbone-2">con {nomeCompleto(c)} · {inCorso ? <strong className="text-carbone">in corso</strong> : prossima ? <strong className="text-carbone">la prossima</strong> : passata ? "fatta" : `${v.durata} min`}</span>
                        </span>
                      </button>
                      {!passata && (
                        <a className="mt-1.5 inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-cobalto underline decoration-cobalto/30 underline-offset-2 hover:decoration-cobalto" href={linkWa(c.telefono, testoPromemoria(c, i, v, a))} target="_blank" rel="noopener">
                          <MessageCircle size={14} aria-hidden /> Promemoria al cliente
                        </a>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          ) : (
            <div className="flex items-center gap-4 px-4 py-6">
              <Planimetria seme="vuoto-oggi" locali={3} mq={90} etichette={false} className="w-24 shrink-0 opacity-70" />
              <p className="text-sm text-carbone-2">Nessuna visita oggi. Buon momento per richiamare i venditori in scadenza di mandato.</p>
            </div>
          )}
        </Blocco>

        <div className="grid min-w-0 grid-cols-1 gap-4">
          <Blocco titolo="Richiami" conteggio={richiami.length}>
            {richiami.length ? (
              <ul className="divide-y divide-linea">
                {richiami.slice(0, 6).map((c) => {
                  const ritardo = c.prossimaAzione!.data < o;
                  return (
                    <li key={c.id} className="flex min-h-14 items-center gap-3 px-4 py-2">
                      <button className="flex min-w-0 flex-1 items-center gap-3 text-left" onClick={() => apriContatto(c.id)}>
                        <AvatarContatto nome={c.nome} cognome={c.cognome} size={36} />
                        <span className="min-w-0">
                          <span className="block truncate font-semibold">{nomeCompleto(c)}</span>
                          <span className="block truncate text-sm text-carbone-2">{c.prossimaAzione!.testo}</span>
                        </span>
                      </button>
                      <span className={`num shrink-0 text-xs font-semibold ${ritardo ? "text-no-testo" : "text-carbone-2"}`}>{ritardo ? `${giorniTra(c.prossimaAzione!.data, o)} gg di ritardo` : relativo(c.prossimaAzione!.data)}</span>
                      <button className="btn btn-vuoto btn-s btn-icona" aria-label={`Segna come fatto: ${c.prossimaAzione!.testo}`} title="Fatto" onClick={() => { completeNextAction(c.id, io); toastAnnulla(`Richiamo a ${c.nome} segnato come fatto`); }}><Check size={16} /></button>
                    </li>
                  );
                })}
                {richiami.length > 6 && <li className="px-4 py-2 text-sm"><Link href="/contatti" className="font-semibold text-cobalto">Altri {richiami.length - 6} nei contatti</Link></li>}
              </ul>
            ) : <Vuoto>Nessun richiamo in sospeso. Se hai tempo, guarda i match da proporre.</Vuoto>}
          </Blocco>
          <Blocco titolo="Lead nuovi, ultimi 7 giorni" conteggio={lead.length}>
            {lead.length ? (
              <ul className="divide-y divide-linea">
                {lead.slice(0, 5).map((c) => (
                  <li key={c.id}>
                    <button className="flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left hover:bg-nebbia" onClick={() => apriContatto(c.id)}>
                      <span className="min-w-0 flex-1"><span className="block font-semibold">{nomeCompleto(c)}</span><span className="num block text-sm text-carbone-2">{c.criteri ? `${c.criteri.zone.join(", ")} · fino a ${euroCorto(c.criteri.budgetMax)}` : c.tipo}</span></span>
                      <span className="chip chip-neutro">{c.fonte}</span>
                      <span className="num w-[4.5rem] shrink-0 text-right text-xs text-carbone-2">{relativo(c.creatoIl.slice(0, 10))}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : <Vuoto>Nessun lead nuovo dal sito o dai portali questa settimana.</Vuoto>}
          </Blocco>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[1.25fr_1fr]">
        <GraficoProvvigioni d={d} />
        <div className="grid min-w-0 grid-cols-1 content-start gap-4">
          <Blocco titolo="Mandati in scadenza, 30 giorni" conteggio={mandati.length}>
            {mandati.length ? (
              <ul className="divide-y divide-linea">
                {mandati.map((i) => (
                  <li key={i.id}>
                    <button className="flex min-h-14 w-full items-center gap-3 px-4 py-2 text-left hover:bg-nebbia" onClick={() => apriImmobile(i.id)}>
                      <span className="min-w-0 flex-1"><span className="indirizzo block truncate">{i.indirizzo}</span><span className="text-sm text-carbone-2">{getContact(d, i.proprietarioId) ? nomeCompleto(getContact(d, i.proprietarioId)!) : ""} · {i.mandato.tipo}</span></span>
                      <span className={`num text-sm font-semibold ${giorniTra(o, i.mandato.scadenza) <= 10 ? "text-no-testo" : "text-quasi-testo"}`}>{relativo(i.mandato.scadenza)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : <Vuoto>Nessun mandato scade nel prossimo mese.</Vuoto>}
          </Blocco>
        </div>
      </div>

      <section className="pannello mt-4 overflow-hidden">
        <header className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5 border-b border-linea px-4 py-3.5">
          <h2 className="display text-[1.0625rem]">Fermi da più di 90 giorni <span className="num ml-1 font-sans text-base font-medium text-carbone-3">{fermi.length}</span></h2>
          <p className="text-sm text-carbone-2">Da rivedere di prezzo con il venditore.</p>
        </header>
        {fermi.length ? (
          <>
          {/* Sul telefono la tabella diventa un elenco: niente scorrimento laterale. */}
          <ul className="divide-y divide-linea md:hidden">
            {fermi.map((i) => {
              const rib = i.storicoPrezzi.length - 1;
              const delta = ((i.prezzo - i.storicoPrezzi[0].prezzo) / i.storicoPrezzi[0].prezzo) * 100;
              return (
                <li key={i.id}>
                  <button className="block w-full px-4 py-3 text-left" onClick={() => apriImmobile(i.id)}>
                    <span className="flex items-baseline justify-between gap-3"><span className="indirizzo min-w-0 truncate">{i.indirizzo} <span className="quartiere">{i.zona}</span></span><span className="num shrink-0 font-semibold">{euro(i.prezzo)}</span></span>
                    <span className="num mt-0.5 block text-sm text-carbone-2">{giorniSulMercato(i)} giorni · {rib ? <span className="font-semibold text-no-testo">{rib === 1 ? "1 ribasso" : `${rib} ribassi`} ({percentuale(delta, 1)})</span> : "nessun ribasso"} · {matchForProperty(d, i.id).length} acquirenti · {getAgent(d, i.agenteId).nome}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="hidden md:block">
            <table className="num w-full text-sm">
              <thead><tr className="bg-nebbia text-left text-xs text-carbone-2"><th className="px-4 py-2.5 font-semibold">Immobile</th><th className="px-3 py-2.5 text-right font-semibold">Prezzo</th><th className="px-3 py-2.5 text-right font-semibold">Ribassi</th><th className="px-3 py-2.5 text-right font-semibold">Giorni</th><th className="px-3 py-2.5 text-right font-semibold">Acquirenti</th><th className="px-4 py-2.5 text-right font-semibold">Agente</th></tr></thead>
              <tbody>
                {fermi.map((i) => {
                  const rib = i.storicoPrezzi.length - 1;
                  const delta = ((i.prezzo - i.storicoPrezzi[0].prezzo) / i.storicoPrezzi[0].prezzo) * 100;
                  return (
                    <tr key={i.id} className="h-[52px] cursor-pointer border-t border-linea hover:bg-nebbia" onClick={() => apriImmobile(i.id)}>
                      <td className="px-4 py-2.5"><button className="indirizzo text-left text-sm" onClick={(e) => { e.stopPropagation(); apriImmobile(i.id); }}>{i.indirizzo}</button> <span className="quartiere text-carbone-2">{i.zona}</span></td>
                      <td className="px-3 py-2.5 text-right font-semibold">{euro(i.prezzo)}</td>
                      <td className="px-3 py-2.5 text-right">{rib ? <span className="font-semibold text-no-testo">{rib} ({percentuale(delta, 1)})</span> : <span className="text-carbone-3">nessuno</span>}</td>
                      <td className="px-3 py-2.5 text-right">{giorniSulMercato(i)}</td>
                      <td className="px-3 py-2.5 text-right">{matchForProperty(d, i.id).length}</td>
                      <td className="px-4 py-2.5 text-right">{getAgent(d, i.agenteId).nome}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          </>
        ) : <Vuoto>Nessun immobile fermo da più di tre mesi. Il listino è in linea con il mercato.</Vuoto>}
      </section>
    </div>
  );
}
