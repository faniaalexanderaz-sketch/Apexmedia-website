"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { CORSI, ELENCO_CORSI, SETTIMANA, TRAINER } from "@/data/catalogo";
import { dataOra, finisce, giornoBreve, giornoSettimana, lunediDi, NOMI_GIORNI, NOMI_GIORNI_BREVI, oggi, piuGiorni } from "@/lib/date";
import { getLessons } from "@/lib/repo";
import type { IdCorso, Lezione, Livello } from "@/lib/tipi";
import { useDati } from "@/components/ui/Avvio";
import { Finestra } from "@/components/ui/Finestra";
import { useMontato } from "./montato";
import { useSceltaProva } from "./scelta";

type Voce = { id: string; corso: IdCorso; trainer: string; giorno: number; data: string | null; ora: string; occupati: number | null; capienza: number; attesa: number };

const LIVELLI: Livello[] = ["Base", "Intermedio", "Per tutti"];

/** I dodici posti della sala: pieni quelli già presi. */
function Posti({ occupati, capienza }: { occupati: number; capienza: number }) {
  return (
    <span className="tacche" aria-hidden="true">
      {Array.from({ length: capienza }, (_, i) => (
        <i key={i} className={i < occupati ? "preso" : undefined} />
      ))}
    </span>
  );
}

export function Calendario() {
  const dati = useDati();
  const montato = useMontato();
  const [scelta, setScelta] = useState<number | null>(null);
  const [corso, setCorso] = useState<IdCorso | "tutti">("tutti");
  const [livello, setLivello] = useState<Livello | "tutti">("tutti");
  const [giornoMobile, setGiornoMobile] = useState<number | null>(null);
  const [aperta, setAperta] = useState<Voce | null>(null);
  const imposta = useSceltaProva((s) => s.imposta);

  // Finché la pagina è quella del server non esiste un "oggi": si vede l'orario fisso, senza date.
  const g = montato ? oggi() : null;
  const ora = montato ? new Date() : null;
  const finita = !!g && (giornoSettimana(g) === 7 || (giornoSettimana(g) === 6 && !!ora && ora.getHours() >= 13));
  const settimana = scelta ?? (finita ? 1 : 0);
  const lunedi = g ? piuGiorni(lunediDi(g), settimana * 7) : null;
  const giornoAttivo = giornoMobile ?? (g && settimana === 0 ? Math.min(giornoSettimana(g), 6) : 1);

  const voci: Voce[] = useMemo(() => {
    if (dati && lunedi) {
      return getLessons(dati, lunedi, piuGiorni(lunedi, 5))
        .filter((l: Lezione) => l.corso !== "personal")
        .map((l) => ({ id: l.id, corso: l.corso, trainer: l.trainer, giorno: giornoSettimana(l.data), data: l.data, ora: l.ora, occupati: l.iscritti.length, capienza: l.capienza, attesa: l.attesa.length }));
    }
    return SETTIMANA.filter((s) => s.corso !== "personal").map((s) => ({
      id: s.id,
      corso: s.corso,
      trainer: s.trainer,
      giorno: s.giorno,
      data: lunedi ? piuGiorni(lunedi, s.giorno - 1) : null,
      ora: s.ora,
      occupati: null,
      capienza: CORSI[s.corso].capienza,
      attesa: 0,
    }));
  }, [dati, lunedi]);

  // Le righe scattano solo quando si cambia giorno, settimana o filtro: all'arrivo sono già ferme.
  const scatta = scelta !== null || giornoMobile !== null || corso !== "tutti" || livello !== "tutti";
  const filtrate = voci.filter((v) => (corso === "tutti" || v.corso === corso) && (livello === "tutti" || CORSI[v.corso].livello === livello));

  const c = aperta && CORSI[aperta.corso];
  const t = aperta && TRAINER.find((x) => x.id === aperta.trainer);
  const liberiAperta = aperta && aperta.occupati !== null ? aperta.capienza - aperta.occupati : null;

  return (
    <section id="orari" className="orari" aria-labelledby="orari-titolo">
      <div className="orari-dentro">
        <div className="orari-testa">
          <h2 id="orari-titolo" className="grido">
            Orari
          </h2>
          <div className="orari-comandi">
            <div className="settimane" role="group" aria-label="Scegli la settimana">
              {["Questa settimana", "La prossima"].map((label, i) => (
                <button key={label} aria-pressed={settimana === i} onClick={() => (setScelta(i), setGiornoMobile(null))}>
                  {label}
                </button>
              ))}
            </div>
            <label>
              <span className="sr-only">Corso</span>
              <select value={corso} onChange={(e) => setCorso(e.target.value as IdCorso | "tutti")}>
                <option value="tutti">Tutti i corsi</option>
                {ELENCO_CORSI.filter((x) => x !== "personal").map((id) => (
                  <option key={id} value={id}>
                    {CORSI[id].nome}
                  </option>
                ))}
              </select>
            </label>
            <label>
              <span className="sr-only">Livello</span>
              <select value={livello} onChange={(e) => setLivello(e.target.value as Livello | "tutti")}>
                <option value="tutti">Ogni livello</option>
                {LIVELLI.map((l) => (
                  <option key={l} value={l}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {/* Telefono: si sceglie il giorno. Sul computer la settimana è tutta aperta. */}
        <div className="giorni" role="group" aria-label="Scegli il giorno">
          {[1, 2, 3, 4, 5, 6].map((d) => (
            <button key={d} aria-pressed={giornoAttivo === d} onClick={() => setGiornoMobile(d)}>
              {NOMI_GIORNI_BREVI[d]}
              <b>{lunedi ? Number(piuGiorni(lunedi, d - 1).slice(8)) : " "}</b>
            </button>
          ))}
        </div>

        <div className={`tabellone ${scatta ? "scatta" : ""}`}>
          {[1, 2, 3, 4, 5, 6].map((d) => {
            const data = lunedi ? piuGiorni(lunedi, d - 1) : null;
            const qui = filtrate.filter((v) => v.giorno === d);
            return (
              <div key={d} className={`colonna ${giornoAttivo === d ? "attiva" : ""} ${data && data === g ? "di-oggi" : ""}`}>
                <h3>
                  {NOMI_GIORNI[d]} <span>{data ? (data === g ? "oggi" : giornoBreve(data).split(" ").slice(1).join(" ")) : ""}</span>
                </h3>
                <ul key={`${settimana}-${giornoAttivo === d}-${corso}-${livello}`}>
                  {qui.map((v, i) => {
                    const passata = !!(v.data && ora && dataOra(v.data, v.ora) < ora);
                    const liberi = v.occupati === null ? null : v.capienza - v.occupati;
                    return (
                      <li key={v.ora + v.corso} style={{ animationDelay: `${i * 40}ms` }}>
                        <button onClick={() => setAperta(v)} className={passata ? "passata" : undefined}>
                          <span className="tab-ora">{v.ora}</span>
                          <span className="tab-corso">{CORSI[v.corso].nome.replace(" matwork", "")}</span>
                          <span className="tab-chi">
                            {TRAINER.find((x) => x.id === v.trainer)?.breve}, {CORSI[v.corso].durata} min
                          </span>
                          {v.occupati !== null && !passata && <Posti occupati={v.occupati} capienza={v.capienza} />}
                          <span className={`tab-posti ${!passata && liberi !== null && liberi <= 2 ? "pochi" : ""}`}>
                            {passata ? "finita" : liberi === null ? "12 posti" : liberi <= 0 ? "pieno" : `${liberi} ${liberi === 1 ? "posto" : "posti"}`}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                  {!qui.length && <li className="vuoto">Nessun corso con questi filtri.</li>}
                </ul>
              </div>
            );
          })}
        </div>
        <p className="orari-nota">Il personal si fissa su appuntamento, dal lunedì al sabato. Tocca una lezione per vedere cosa portare.</p>
      </div>

      <Finestra
        aperta={!!aperta}
        onChiudi={() => setAperta(null)}
        titolo={c ? c.nome : ""}
        sottotitolo={aperta ? `${NOMI_GIORNI[aperta.giorno]}${aperta.data ? ` ${giornoBreve(aperta.data).split(" ").slice(1).join(" ")}` : ""}, ${aperta.ora}–${finisce(aperta.ora, c ? c.durata : 0)}` : ""}
        piede={
          aperta && (
            <a
              href="#prova"
              className="tasto"
              onClick={() => {
                imposta(aperta.corso, NOMI_GIORNI[aperta.giorno]);
                setAperta(null);
              }}
            >
              Prova questo corso gratis
            </a>
          )
        }
      >
        {aperta && c && t && (
          <div className="grid gap-5">
            <div className="finestra-posti">
              {aperta.occupati !== null && <Posti occupati={aperta.occupati} capienza={aperta.capienza} />}
              <div>
                <p className="font-semibold">
                  {liberiAperta === null ? "Posti in caricamento" : liberiAperta <= 0 ? "Pieno: c'è la lista d'attesa" : `${liberiAperta === 1 ? "Resta 1 posto" : `${liberiAperta} posti liberi`} su ${aperta.capienza}`}
                </p>
                <p className="text-[0.9rem] text-grafite-2">{aperta.attesa > 0 ? `${aperta.attesa} in lista d'attesa.` : "I clienti prenotano dall'app; tu puoi provarlo gratis."}</p>
              </div>
            </div>
            <dl className="grid grid-cols-[7.5rem_1fr] gap-x-4 gap-y-3 text-[0.95rem]">
              <dt className="text-grafite-2">Durata</dt>
              <dd className="num">{c.durata} minuti</dd>
              <dt className="text-grafite-2">Livello</dt>
              <dd>{c.livello}</dd>
              <dt className="text-grafite-2">Cosa portare</dt>
              <dd>{c.cosaPortare}</dd>
              <dt className="text-grafite-2">Cosa si fa</dt>
              <dd>{c.descrizione}</dd>
            </dl>
            <div className="flex items-center gap-3 border-t border-linea pt-4">
              <span className="relative h-[70px] w-14 shrink-0 overflow-hidden">
                <Image src={t.foto} alt="" fill sizes="56px" className="object-cover" />
              </span>
              <div>
                <p className="font-semibold">{t.nome}</p>
                <p className="text-[0.88rem] text-grafite-2">{t.specializzazione}</p>
              </div>
            </div>
          </div>
        )}
      </Finestra>
    </section>
  );
}
