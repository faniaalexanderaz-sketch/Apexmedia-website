"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { CORSI, FASCE, TRAINER } from "@/data/catalogo";
import { dataOra, finisce, giornoBreve, giornoSettimana, lunediDi, NOMI_GIORNI, oggi, piuGiorni } from "@/lib/date";
import { getLessons, getMember, moveLesson } from "@/lib/repo";
import type { Lezione } from "@/lib/tipi";
import { useDati } from "@/components/ui/Avvio";
import { Anello } from "@/components/ui/Anello";
import { Finestra } from "@/components/ui/Finestra";
import { Icona } from "@/components/ui/Icona";
import { toast } from "@/components/ui/Toast";
import { Testata } from "./Shell";
import { useTrascina } from "./trascina";

export function CalendarioGestionale() {
  const dati = useDati();
  const [settimana, setSettimana] = useState(0);
  const [aperta, setAperta] = useState<string | null>(null);
  const griglia = useRef<HTMLDivElement>(null);
  const ridotto = useReducedMotion();
  const pronto = !!dati;

  // Sul telefono la settimana non sta tutta: si parte dalla colonna di oggi.
  useEffect(() => {
    const box = griglia.current;
    const th = box?.querySelector<HTMLElement>("[data-oggi]");
    if (box && th && box.scrollWidth > box.clientWidth) box.scrollTo({ left: th.offsetLeft - 68 });
  }, [pronto, settimana]);

  const sposta = (id: string, dest: string) => {
    const [data, ora] = dest.split("|");
    const l = dati?.lezioni.find((x) => x.id === id);
    if (l && dataOra(data, ora) < new Date()) return toast("Non puoi spostare un corso nel passato.", "errore");
    const e = moveLesson(id, data, ora);
    if (e.messaggio) toast(e.messaggio, e.ok ? "ok" : "errore");
  };
  const { stato, maniglia, clickValido } = useTrascina({ onDrop: sposta, contenitore: griglia });

  if (!dati) return null;
  const g = oggi();
  const lunedi = piuGiorni(lunediDi(g), settimana * 7);
  const lezioni = getLessons(dati, lunedi, piuGiorni(lunedi, 5));
  const giorni = [0, 1, 2, 3, 4, 5].map((i) => piuGiorni(lunedi, i));
  const gruppo = lezioni.filter((l) => l.corso !== "personal");
  const occ = gruppo.reduce((s, l) => s + Math.min(l.iscritti.length, l.capienza), 0);
  const cap = gruppo.reduce((s, l) => s + l.capienza, 0);
  const attese = lezioni.reduce((s, l) => s + l.attesa.length, 0);
  const lezioneAperta = aperta ? dati.lezioni.find((l) => l.id === aperta) : undefined;
  const trascinata = stato ? dati.lezioni.find((l) => l.id === stato.id) : undefined;

  const blocco = (l: Lezione, fantasma = false) => {
    const c = CORSI[l.corso];
    const t = TRAINER.find((x) => x.id === l.trainer);
    const passata = dataOra(l.data, l.ora) < new Date();
    const pieno = l.iscritti.length >= l.capienza;
    return (
      <button
        type="button"
        {...(!fantasma && !passata ? maniglia(l.id) : {})}
        onClick={() => !fantasma && clickValido() && setAperta(l.id)}
        className={`${!passata ? "scheda-trascinabile" : ""} flex w-full min-w-0 items-center gap-2 overflow-hidden rounded-[var(--radius-s)] border bg-carta p-2 text-left transition-colors hover:border-grafite ${l.corso === "personal" ? "border-dashed border-linea-forte" : "border-linea"} ${passata ? "opacity-55" : ""}`}
        aria-label={`${c.nome} ${l.ora}, ${Math.min(l.iscritti.length, l.capienza)} su ${l.capienza} posti${l.attesa.length ? `, ${l.attesa.length} in lista d'attesa` : ""}. Apri il dettaglio.`}
      >
        <Anello valore={l.iscritti.length} massimo={l.capienza} dimensione={30} anima={!fantasma} />
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block truncate text-[0.86rem] font-semibold">{c.nome}</span>
          <span className="block truncate text-[0.74rem] text-grafite-2">
            <span className="num">
              {Math.min(l.iscritti.length, l.capienza)}/{l.capienza}
            </span>{" "}
            · {t?.breve}
            {l.attesa.length > 0 && <span className="font-semibold text-arancio-scuro"> · +{l.attesa.length} attesa</span>}
            {pieno && !l.attesa.length && l.capienza > 1 && <span className="font-semibold"> · pieno</span>}
          </span>
        </span>
      </button>
    );
  };

  return (
    <>
      <Testata
        titolo="Calendario"
        sotto="Trascina un corso in un'altra casella per spostarlo. Le prenotazioni dall'app si vedono qui in tempo reale."
        azioni={
          <div className="flex items-center gap-1 rounded-full border border-linea-forte bg-carta p-1">
            <button className="btn btn-s btn-quieto btn-tondo" onClick={() => setSettimana((s) => s - 1)} aria-label="Settimana precedente">
              <Icona nome="sinistra" size={18} />
            </button>
            <button className="btn btn-s btn-quieto" onClick={() => setSettimana(0)} aria-pressed={settimana === 0}>
              {settimana === 0 ? "Questa settimana" : `${giornoBreve(lunedi)} – ${giornoBreve(piuGiorni(lunedi, 5))}`}
            </button>
            <button className="btn btn-s btn-quieto btn-tondo" onClick={() => setSettimana((s) => s + 1)} aria-label="Settimana successiva">
              <Icona nome="destra" size={18} />
            </button>
          </div>
        }
      />
      <div className="mb-4 flex flex-wrap gap-x-8 gap-y-2 text-[0.9rem]">
        <p>
          Occupazione della settimana: <strong className="num">{cap ? Math.round((occ / cap) * 100) : 0}%</strong>{" "}
          <span className="num text-grafite-2">
            ({occ}/{cap} posti)
          </span>
        </p>
        <p>
          In lista d&apos;attesa: <strong className="num">{attese}</strong>
        </p>
        <p className="text-grafite-2">
          Bordo tratteggiato = personal (<span className="num">1</span> posto)
        </p>
      </div>

      <div ref={griglia} className="scorri-sottile relative -mx-4 overflow-x-auto px-4 pb-4 md:-mx-8 md:px-8">
        <table className="w-full min-w-[980px] table-fixed border-separate border-spacing-0 text-[0.85rem]">
          <thead>
            <tr>
              <th className="w-[68px]" />
              {giorni.map((d) => (
                <th key={d} scope="col" data-oggi={d === g || undefined} className={`border-b-2 px-1.5 pb-2 text-left font-semibold ${d === g ? "border-arancio" : "border-grafite"}`}>
                  {NOMI_GIORNI[giornoSettimana(d)]} <span className="num font-normal text-grafite-2">{d === g ? "· oggi" : giornoBreve(d).split(" ").slice(1).join(" ")}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {FASCE.map((f) => (
              <tr key={f}>
                <th scope="row" className="num border-b border-linea py-1.5 pr-2 text-left align-top text-[0.8rem] font-medium text-grafite-2">
                  {f}
                </th>
                {giorni.map((d) => {
                  const qui = lezioni.filter((l) => l.data === d && l.ora === f);
                  const sabatoChiuso = giornoSettimana(d) === 6 && (f < "09:00" || finisce(f, 45) > "13:00");
                  const chiave = `${d}|${f}`;
                  const sopra = stato?.sopra === chiave;
                  return (
                    <td
                      key={d}
                      data-drop={sabatoChiuso ? undefined : chiave}
                      className={`h-[58px] border-b border-l border-linea p-1 align-top transition-colors ${sopra ? "bg-cobalto-velo outline outline-2 -outline-offset-2 outline-cobalto" : ""} ${sabatoChiuso ? "bg-[repeating-linear-gradient(135deg,transparent_0_6px,var(--color-linea)_6px_7px)]" : ""}`}
                    >
                      <div className="grid gap-1">
                        {qui.map((l) => (
                          <motion.div key={l.id} layout={!ridotto} layoutId={ridotto ? undefined : `cal-${l.id}`} transition={{ duration: 0.22 }} style={{ opacity: stato?.id === l.id ? 0.3 : 1 }}>
                            {blocco(l)}
                          </motion.div>
                        ))}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {stato && trascinata && (
        <div className="pointer-events-none fixed z-[80] rotate-[2deg] shadow-[var(--ombra-l)]" style={{ left: stato.x - stato.dx, top: stato.y - stato.dy, width: stato.w }} aria-hidden="true">
          {blocco(trascinata, true)}
        </div>
      )}

      {lezioneAperta && <SchedaLezione l={lezioneAperta} onChiudi={() => setAperta(null)} onSposta={(data, ora) => sposta(lezioneAperta.id, `${data}|${ora}`)} />}
    </>
  );
}

function SchedaLezione({ l, onChiudi, onSposta }: { l: Lezione; onChiudi: () => void; onSposta: (d: string, o: string) => void }) {
  const dati = useDati()!;
  const c = CORSI[l.corso];
  const t = TRAINER.find((x) => x.id === l.trainer);
  const [data, setData] = useState(l.data);
  const [ora, setOra] = useState(l.ora);
  const passata = dataOra(l.data, l.ora) < new Date();
  const nome = (id: string) => {
    const m = getMember(dati, id);
    return m ? `${m.nome} ${m.cognome}` : "Cliente";
  };
  const giorniSett = [0, 1, 2, 3, 4, 5].map((i) => piuGiorni(lunediDi(l.data), i));
  return (
    <Finestra
      aperta
      tipo="lato"
      larghezza={480}
      onChiudi={onChiudi}
      titolo={c.nome}
      sottotitolo={`${NOMI_GIORNI[giornoSettimana(l.data)]} ${giornoBreve(l.data).split(" ").slice(1).join(" ")}, ${l.ora}–${finisce(l.ora, c.durata)} · con ${t?.nome}`}
    >
      <div className="grid gap-6">
        <div className="flex items-center gap-4 rounded-[var(--radius-m)] bg-gesso p-4">
          <Anello valore={l.iscritti.length} massimo={l.capienza} dimensione={64}>
            <span className="num text-[0.95rem] font-semibold">{Math.min(l.iscritti.length, l.capienza)}</span>
          </Anello>
          <div>
            <p className="font-semibold">
              <span className="num">{Math.min(l.iscritti.length, l.capienza)}</span> su <span className="num">{l.capienza}</span> posti occupati
            </p>
            <p className="text-[0.9rem] text-grafite-2">{l.attesa.length ? `${l.attesa.length} in lista d'attesa: entrano da soli se qualcuno disdice.` : "Nessuno in lista d'attesa."}</p>
          </div>
        </div>
        <section>
          <h3 className="font-semibold">{passata ? "Presenti" : "Prenotati"}</h3>
          {l.iscritti.length ? (
            <ol className="mt-2 grid gap-1 text-[0.92rem] sm:grid-cols-2">
              {l.iscritti.map((id, i) => (
                <li key={id} className="flex gap-2">
                  <span className="num w-5 text-right text-grafite-3">{i + 1}</span> {nome(id)}
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-1 text-grafite-2">Ancora nessuna prenotazione.</p>
          )}
        </section>
        {l.attesa.length > 0 && (
          <section>
            <h3 className="font-semibold">Lista d&apos;attesa</h3>
            <ol className="mt-2 grid gap-1 text-[0.92rem]">
              {l.attesa.map((id, i) => (
                <li key={id} className="flex gap-2">
                  <span className="num w-5 text-right text-grafite-3">{i + 1}</span> {nome(id)}
                </li>
              ))}
            </ol>
          </section>
        )}
        {!passata && (
          <section className="rounded-[var(--radius-m)] border border-linea p-4">
            <h3 className="font-semibold">Sposta il corso</h3>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div>
                <label className="etichetta" htmlFor="sp-g">
                  Giorno
                </label>
                <select id="sp-g" className="campo" value={data} onChange={(e) => setData(e.target.value)}>
                  {giorniSett.map((d) => (
                    <option key={d} value={d}>
                      {NOMI_GIORNI[giornoSettimana(d)]} {Number(d.slice(8))}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="etichetta" htmlFor="sp-o">
                  Ora
                </label>
                <select id="sp-o" className="campo num" value={ora} onChange={(e) => setOra(e.target.value)}>
                  {FASCE.map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
              </div>
            </div>
            <button className="btn btn-s btn-scuro mt-3" onClick={() => onSposta(data, ora)} disabled={data === l.data && ora === l.ora}>
              Sposta qui
            </button>
          </section>
        )}
      </div>
    </Finestra>
  );
}
