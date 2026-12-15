"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { CORSI, ELENCO_CORSI, SETTIMANA, TRAINER } from "@/data/catalogo";
import { dataOra, finisce, giornoBreve, giornoSettimana, lunediDi, NOMI_GIORNI, NOMI_GIORNI_BREVI, oggi, piuGiorni } from "@/lib/date";
import { getLessons } from "@/lib/repo";
import type { IdCorso, Lezione, Livello } from "@/lib/tipi";
import { useDati } from "@/components/ui/Avvio";
import { Anello } from "@/components/ui/Anello";
import { Finestra } from "@/components/ui/Finestra";
import { Icona } from "@/components/ui/Icona";
import { Righe } from "./Righe";
import { useSceltaProva } from "./scelta";

type Voce = { id: string; corso: IdCorso; trainer: string; data: string; ora: string; occupati: number | null; capienza: number; attesa: number };

const LIVELLI: Livello[] = ["Base", "Intermedio", "Per tutti"];

export function Calendario() {
  const dati = useDati();
  const [settimana, setSettimana] = useState(() => (giornoSettimana(oggi()) === 7 ? 1 : 0));
  const [corso, setCorso] = useState<IdCorso | "tutti">("tutti");
  const [livello, setLivello] = useState<Livello | "tutti">("tutti");
  const [giornoMobile, setGiornoMobile] = useState<number | null>(null);
  const [aperta, setAperta] = useState<Voce | null>(null);
  const imposta = useSceltaProva((s) => s.imposta);

  const g = oggi();
  const lunedi = piuGiorni(lunediDi(g), settimana * 7);
  const giornoAttivo = giornoMobile ?? (settimana === 0 ? Math.min(giornoSettimana(g), 6) : 1);

  const voci: Voce[] = useMemo(() => {
    if (dati) {
      return getLessons(dati, lunedi, piuGiorni(lunedi, 5))
        .filter((l: Lezione) => l.corso !== "personal")
        .map((l) => ({ id: l.id, corso: l.corso, trainer: l.trainer, data: l.data, ora: l.ora, occupati: l.iscritti.length, capienza: l.capienza, attesa: l.attesa.length }));
    }
    return SETTIMANA.filter((s) => s.corso !== "personal").map((s) => ({
      id: s.id,
      corso: s.corso,
      trainer: s.trainer,
      data: piuGiorni(lunedi, s.giorno - 1),
      ora: s.ora,
      occupati: null,
      capienza: CORSI[s.corso].capienza,
      attesa: 0,
    }));
  }, [dati, lunedi]);

  const filtrate = voci.filter((v) => (corso === "tutti" || v.corso === corso) && (livello === "tutti" || CORSI[v.corso].livello === livello));
  const ora = new Date();

  const scheda = (v: Voce) => {
    const c = CORSI[v.corso];
    const passata = dataOra(v.data, v.ora) < ora;
    const liberi = v.occupati === null ? null : v.capienza - v.occupati;
    return (
      <button
        key={v.id}
        onClick={() => setAperta(v)}
        className={`group flex w-full items-center gap-3 rounded-[var(--radius-m)] border border-linea bg-carta p-3 text-left transition-[border-color,transform] hover:-translate-y-0.5 hover:border-grafite ${passata ? "border-dashed !bg-transparent" : ""}`}
      >
        <div className="min-w-0 flex-1">
          <p className="num text-[0.86rem] font-semibold text-grafite-2">
            <span className="sr-only">{NOMI_GIORNI[giornoSettimana(v.data)]}, </span>
            {v.ora}–{finisce(v.ora, c.durata)}
          </p>
          <p className="titolo-m truncate text-[1.06rem]">{c.nome}</p>
          <p className="truncate text-[0.82rem] text-grafite-3">
            {TRAINER.find((t) => t.id === v.trainer)?.breve} · {c.livello}
          </p>
        </div>
        <div className={`flex w-[54px] flex-col items-center gap-1 ${passata ? "[&_svg]:opacity-40" : ""}`}>
          {v.occupati === null ? (
            <span className="h-[38px] w-[38px] rounded-full border-[4px] border-linea" aria-hidden="true" />
          ) : (
            <Anello valore={v.occupati} massimo={v.capienza} dimensione={38} />
          )}
          <span className="num text-[0.72rem] font-semibold leading-none text-grafite-2" aria-hidden="true">
            {liberi === null ? " " : passata ? "fatto" : liberi <= 0 ? "pieno" : `${liberi} ${liberi === 1 ? "posto" : "posti"}`}
          </span>
        </div>
      </button>
    );
  };

  const c = aperta && CORSI[aperta.corso];
  const t = aperta && TRAINER.find((x) => x.id === aperta.trainer);
  const liberiAperta = aperta && aperta.occupati !== null ? aperta.capienza - aperta.occupati : null;

  return (
    <section id="orari" className="bg-gesso" aria-labelledby="orari-titolo">
      <div className="mx-auto max-w-[1440px] px-4 pb-20 pt-4 sm:px-6 lg:px-10 lg:pb-28">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="occhiello text-cobalto">Orari</p>
            <Righe id="orari-titolo" className="titolo titolo-sezione mt-4" righe={["La settimana,", "posto per posto."]} />
          </div>
          <div className="flex items-center gap-1 rounded-full border border-linea-forte p-1" role="group" aria-label="Scegli la settimana">
            {["Questa settimana", "Prossima"].map((label, i) => (
              <button key={label} className="chip border-0" aria-pressed={settimana === i} onClick={() => (setSettimana(i), setGiornoMobile(null))}>
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-3">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtra per corso">
            <span className="mr-1 w-16 text-[0.85rem] font-semibold text-grafite-2">Corso</span>
            <button className="chip" aria-pressed={corso === "tutti"} onClick={() => setCorso("tutti")}>
              Tutti
            </button>
            {ELENCO_CORSI.filter((x) => x !== "personal").map((id) => (
              <button key={id} className="chip" aria-pressed={corso === id} onClick={() => setCorso(id)}>
                {CORSI[id].nome}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtra per livello">
            <span className="mr-1 w-16 text-[0.85rem] font-semibold text-grafite-2">Livello</span>
            <button className="chip" aria-pressed={livello === "tutti"} onClick={() => setLivello("tutti")}>
              Qualsiasi
            </button>
            {LIVELLI.map((l) => (
              <button key={l} className="chip" aria-pressed={livello === l} onClick={() => setLivello(l)}>
                {l}
              </button>
            ))}
          </div>
        </div>

        {/* Telefono: un giorno alla volta */}
        <div className="mt-8 lg:hidden">
          <div className="flex gap-1 overflow-x-auto pb-2" role="tablist" aria-label="Giorni">
            {[1, 2, 3, 4, 5, 6].map((d) => {
              const data = piuGiorni(lunedi, d - 1);
              return (
                <button key={d} role="tab" aria-selected={giornoAttivo === d} className="chip min-w-[64px] flex-col justify-center gap-0 py-1 leading-tight" onClick={() => setGiornoMobile(d)}>
                  <span className="text-[0.8rem]">{NOMI_GIORNI_BREVI[d]}</span>
                  <span className="num text-[1rem] font-semibold">{Number(data.slice(8))}</span>
                </button>
              );
            })}
          </div>
          <div className="mt-3 grid gap-2" role="tabpanel">
            {filtrate.filter((v) => giornoSettimana(v.data) === giornoAttivo).map(scheda)}
            {!filtrate.some((v) => giornoSettimana(v.data) === giornoAttivo) && <Vuoto />}
          </div>
        </div>

        {/* Desktop: sei colonne */}
        <div className="mt-10 hidden grid-cols-6 gap-3 lg:grid">
          {[1, 2, 3, 4, 5, 6].map((d) => {
            const data = piuGiorni(lunedi, d - 1);
            const oggiQui = data === g;
            const qui = filtrate.filter((v) => giornoSettimana(v.data) === d);
            return (
              <div key={d} className="min-w-0">
                <h3 className={`mb-3 flex items-baseline justify-between border-b-2 pb-2 ${oggiQui ? "border-arancio" : "border-grafite"}`}>
                  <span className="font-semibold">{NOMI_GIORNI[d]}</span>
                  <span className="num text-[0.86rem] text-grafite-2">{oggiQui ? "oggi" : giornoBreve(data).split(" ").slice(1).join(" ")}</span>
                </h3>
                <div className="grid gap-2">
                  {qui.map(scheda)}
                  {!qui.length && <p className="rounded-[var(--radius-m)] border border-dashed border-linea-forte p-3 text-[0.85rem] text-grafite-3">Nessun corso con questi filtri.</p>}
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[0.88rem] text-grafite-2">
          <span className="inline-flex items-center gap-2">
            <Anello valore={9} massimo={12} dimensione={20} anima={false} etichetta="Esempio: 9 posti occupati su 12" /> ogni tacca è un posto occupato
          </span>
          <span className="inline-flex items-center gap-2">
            <Anello valore={11} massimo={12} dimensione={20} anima={false} etichetta="Esempio: quasi pieno" /> arancio: restano 2 posti o meno
          </span>
          <span>Personal: su appuntamento, dal lunedì al sabato.</span>
        </p>
      </div>

      <Finestra
        aperta={!!aperta}
        onChiudi={() => setAperta(null)}
        titolo={c ? c.nome : ""}
        sottotitolo={aperta ? `${NOMI_GIORNI[giornoSettimana(aperta.data)]} ${giornoBreve(aperta.data).split(" ").slice(1).join(" ")}, ${aperta.ora}–${finisce(aperta.ora, c ? c.durata : 0)}` : ""}
        piede={
          aperta && (
            <a
              href="#prova"
              className="btn btn-azione"
              onClick={() => {
                imposta(aperta.corso, NOMI_GIORNI[giornoSettimana(aperta.data)]);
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
            <div className="flex items-center gap-4 rounded-[var(--radius-m)] bg-gesso p-4">
              {aperta.occupati !== null && (
                <Anello valore={aperta.occupati} massimo={aperta.capienza} dimensione={64}>
                  <span className="num text-[0.95rem] font-semibold">{aperta.occupati}</span>
                </Anello>
              )}
              <div>
                <p className="font-semibold">
                  {liberiAperta === null ? "Posti in caricamento" : liberiAperta <= 0 ? "Pieno: c'è la lista d'attesa" : `${liberiAperta} posti liberi su ${aperta.capienza}`}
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
              <span className="relative h-12 w-12 overflow-hidden rounded-full">
                <Image src={t.foto} alt="" fill sizes="48px" className="object-cover" />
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

function Vuoto() {
  return (
    <p className="flex items-center gap-2 rounded-[var(--radius-m)] border border-dashed border-linea-forte p-4 text-[0.92rem] text-grafite-2">
      <Icona nome="info" size={18} /> Nessun corso con questi filtri in questo giorno. Prova a cambiare corso o livello.
    </p>
  );
}
