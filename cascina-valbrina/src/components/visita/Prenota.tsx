"use client";

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { CalendarPlus, CaretLeft, CaretRight, Clock, UsersThree } from "@phosphor-icons/react";
import { CAPIENZA_TURNO, ESPERIENZE, ULTIMI_POSTI, esperienzaDa, type Esperienza } from "@data/esperienze";
import { useIdratato, useNegozio, type Prenotazione } from "@/lib/store";
import { postiLiberi, statoGiorno, statoTurno, verificaPrenotazione, type Stato } from "@/lib/disponibilita";
import { aggiungiGiorni, dataLunga, maiuscola, fmt, giornoSettimana, giorniNelMese, nomeMese, oggiRoma, parti, type Giorno } from "@/lib/date";
import { codice, fileCalendario, scarica } from "@/lib/ics";
import { euro } from "@/lib/soldi";
import { Biglietto } from "./Biglietto";

const ETICHETTA: Record<Stato, string> = {
  libero: "posti liberi",
  ultimi: "ultimi posti",
  pieno: "completo",
  chiuso: "cantina chiusa",
  "fuori-stagione": "non in programma",
  passato: "passato",
};

const ore = (min: number) => (min < 60 ? `${min} minuti` : min === 60 ? "1 ora" : min % 60 ? `${Math.floor(min / 60)} h ${min % 60}′` : `${min / 60} ore`);

/** Primo giorno prenotabile a partire da domani. */
function primoLibero(e: Esperienza, oggi: Giorno, mie: Prenotazione[]) {
  let d = aggiungiGiorni(oggi, 1);
  for (let i = 0; i < 400; i++, d = aggiungiGiorni(d, 1)) {
    const s = statoGiorno(e, d, oggi, mie);
    if (s === "libero" || s === "ultimi") return d;
  }
  return null;
}

export function Prenota() {
  const pronto = useIdratato((s) => s.pronto);
  const prenotazioni = useNegozio((s) => s.prenotazioni);
  const aggiungiPrenotazione = useNegozio((s) => s.aggiungiPrenotazione);
  const parametri = useSearchParams();

  const [oggi, setOggi] = useState<Giorno | null>(null);
  const [slug, setSlug] = useState<Esperienza["slug"]>(() => esperienzaDa(parametri.get("esperienza") ?? "")?.slug ?? "degustazione");
  const e = esperienzaDa(slug)!;
  const [mese, setMese] = useState<{ a: number; m: number } | null>(null);
  const [giorno, setGiorno] = useState<Giorno | null>(null);
  const [ora, setOra] = useState<string | null>(null);
  const [persone, setPersone] = useState(2);
  const [bambini, setBambini] = useState(0);
  const [lingua, setLingua] = useState<"it" | "en">("it");
  const [intolleranze, setIntolleranze] = useState("");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [telefono, setTelefono] = useState("");
  const [errori, setErrori] = useState<Record<string, string>>({});
  const [fatta, setFatta] = useState<Prenotazione | null>(null);
  const confermaRef = useRef<HTMLHeadingElement>(null);

  // la data di oggi solo nel browser: niente differenze tra server e client
  useEffect(() => setOggi(oggiRoma()), []);

  // a ogni cambio di esperienza si apre il primo mese con posti
  useEffect(() => {
    if (!oggi || !pronto) return;
    const d = primoLibero(e, oggi, prenotazioni);
    const { a, m } = parti(d ?? oggi);
    setMese({ a, m });
    setGiorno(null);
    setOra(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug, oggi, pronto]);

  useEffect(() => {
    if (fatta) confermaRef.current?.focus();
  }, [fatta]);

  const celle = useMemo(() => {
    if (!mese || !oggi) return [];
    const primo = fmt(mese.a, mese.m, 1);
    const vuote = (giornoSettimana(primo) + 6) % 7; // si parte da lunedì
    const n = giorniNelMese(mese.a, mese.m);
    return [
      ...Array.from({ length: vuote }, () => null),
      ...Array.from({ length: n }, (_, i) => {
        const d = fmt(mese.a, mese.m, i + 1);
        return { d, g: i + 1, stato: statoGiorno(e, d, oggi, prenotazioni) };
      }),
    ];
  }, [mese, oggi, e, prenotazioni]);

  if (!oggi || !mese || !pronto) return <div className="min-h-[60vh]" aria-busy="true" />;

  if (fatta) {
    const esp = esperienzaDa(fatta.esperienza)!;
    return (
      <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
        <div className="lg:col-span-5">
          <p className="occhiello text-vigna">Prenotazione registrata</p>
          <h2 ref={confermaRef} tabIndex={-1} className="titolo t-xl mt-4 outline-none">
            Ci vediamo <span className="corsivo">{dataLunga(fatta.data, false)}.</span>
          </h2>
          <p className="lead mt-5">
            {esp.nome}, ore {fatta.ora}, {fatta.persone} {fatta.persone === 1 ? "persona" : "persone"}. Arriva 10 minuti prima: il cortile è dopo l&apos;ultima curva di Strada Valbrina.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              className="btn btn-rosso"
              onClick={() =>
                scarica(
                  `cascina-valbrina-${fatta.codice}.ics`,
                  fileCalendario({
                    titolo: esp.nome,
                    data: fatta.data,
                    ora: fatta.ora,
                    durata: esp.durata,
                    codice: fatta.codice,
                    dettagli: `${fatta.persone} persone, in ${fatta.lingua === "it" ? "italiano" : "inglese"}. ${esp.nota}`,
                  }),
                )
              }
            >
              <CalendarPlus size={20} weight="light" aria-hidden /> Aggiungi al calendario
            </button>
            <button type="button" className="btn btn-linea" onClick={() => setFatta(null)}>
              Prenota un&apos;altra visita
            </button>
          </div>
          <p className="mt-8 rounded-md border border-rosso/40 bg-rosso/5 p-4 text-[0.9375rem]">
            <strong>Demo: nessuna prenotazione è stata inviata.</strong> Il biglietto e il file del calendario sono veri, la cantina no.
          </p>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <Biglietto p={fatta} e={esp} />
        </div>
      </div>
    );
  }

  const turnoStato = (t: string) => (giorno ? statoTurno(e, giorno, t, oggi, prenotazioni) : null);
  const liberiOra = giorno && ora ? postiLiberi(e.slug, giorno, ora, prenotazioni) : CAPIENZA_TURNO;
  const maxPersone = Math.max(1, Math.min(liberiOra, CAPIENZA_TURNO));
  const totale = e.prezzo * (persone - bambini);
  const primoMese = parti(oggi);
  const puoiIndietro = mese.a > primoMese.a || (mese.a === primoMese.a && mese.m > primoMese.m);
  const cambiaMese = (delta: number) => {
    let m = mese.m + delta;
    let a = mese.a;
    if (m === 0) [m, a] = [12, a - 1];
    if (m === 13) [m, a] = [1, a + 1];
    setMese({ a, m });
  };

  const conferma = (ev: React.FormEvent) => {
    ev.preventDefault();
    const er: Record<string, string> = {};
    if (!giorno) er.giorno = "Scegli un giorno nel calendario.";
    else if (!ora) er.ora = "Scegli un orario.";
    else {
      const msg = verificaPrenotazione({ esperienza: e.slug, data: giorno, ora, persone }, oggi, prenotazioni);
      if (msg) er.ora = msg;
    }
    if (nome.trim().length < 2) er.nome = "Scrivi nome e cognome.";
    if (!/^\S+@\S+\.\S+$/.test(email)) er.email = "Controlla l'email: ti mandiamo lì la conferma.";
    if (telefono && !/^[+\d\s]{6,}$/.test(telefono)) er.telefono = "Usa solo numeri, spazi e il +.";
    setErrori(er);
    if (Object.keys(er).length) {
      const primo = Object.keys(er)[0];
      requestAnimationFrame(() => document.getElementById(`campo-${primo}`)?.focus());
      return;
    }
    const p: Prenotazione = {
      codice: codice("VB"),
      esperienza: e.slug,
      data: giorno!,
      ora: ora!,
      persone,
      bambini,
      lingua,
      intolleranze: intolleranze.trim(),
      nome: nome.trim(),
      email: email.trim(),
      telefono: telefono.trim(),
      creata: new Date().toISOString(),
    };
    aggiungiPrenotazione(p);
    setFatta(p);
    document.getElementById("prenota")?.scrollIntoView({ block: "start" });
  };

  return (
    <form onSubmit={conferma} noValidate className="grid gap-x-12 gap-y-14 lg:grid-cols-12">
      {/* 1 · esperienza */}
      <fieldset className="lg:col-span-12">
        <legend className="titolo t-m">
          <span className="num mr-3 text-rosso">1</span>Cosa vuoi fare
        </legend>
        <div className="mt-6 grid gap-3 md:grid-cols-3">
          {ESPERIENZE.map((x) => (
            <label key={x.slug} className="pillola block">
              <input type="radio" name="esperienza" checked={slug === x.slug} onChange={() => setSlug(x.slug)} />
              <span className="!grid !items-start gap-1 !p-0 overflow-hidden">
                <span className="relative block aspect-[3/1] w-full md:aspect-[16/9] overflow-hidden">
                  <Image src={x.foto} alt="" fill sizes="(min-width: 768px) 30vw, 90vw" className="object-cover" />
                </span>
                <span className="block px-4 pt-3 pb-4">
                  <strong className="block font-[family-name:var(--f-titolo)] text-[1.25rem] font-medium leading-tight">{x.nome}</strong>
                  <span className="num mt-1 block text-[0.9375rem] text-inchiostro-2">
                    {euro(x.prezzo)} a persona · {ore(x.durata)}
                  </span>
                  <span className="mt-1 block text-[0.875rem] text-inchiostro-2">{x.nota}</span>
                </span>
              </span>
            </label>
          ))}
        </div>
        <ul className="mt-6 grid gap-2 text-[0.9375rem] md:grid-cols-3 md:gap-6">
          {e.cosa.map((c) => (
            <li key={c} className="border-t border-[var(--linea)] pt-2">
              {c}
            </li>
          ))}
        </ul>
      </fieldset>

      {/* 2 · giorno */}
      <fieldset className="lg:col-span-7">
        <legend className="titolo t-m">
          <span className="num mr-3 text-rosso">2</span>Quando
        </legend>
        <div className="mt-6 flex items-center justify-between">
          <button type="button" className="btn-icona" onClick={() => cambiaMese(-1)} disabled={!puoiIndietro} aria-label="Mese precedente">
            <CaretLeft size={20} weight="light" aria-hidden />
          </button>
          <p className="font-[family-name:var(--f-titolo)] text-[1.5rem] capitalize" aria-live="polite">
            {nomeMese(mese.m)} <span className="annata">{mese.a}</span>
          </p>
          <button type="button" className="btn-icona" onClick={() => cambiaMese(1)} aria-label="Mese successivo">
            <CaretRight size={20} weight="light" aria-hidden />
          </button>
        </div>
        <div className="mt-4 grid grid-cols-7 text-center text-[0.75rem] tracking-[0.1em] text-inchiostro-2 uppercase" aria-hidden>
          {["lun", "mar", "mer", "gio", "ven", "sab", "dom"].map((g) => (
            <span key={g} className="py-2">
              {g}
            </span>
          ))}
        </div>
        <div id="campo-giorno" tabIndex={-1} className="calendario grid grid-cols-7 gap-1 outline-none" role="group" aria-label={`Giorni di ${nomeMese(mese.m)} ${mese.a}`}>
          {celle.map((c, i) =>
            c === null ? (
              <span key={`v${i}`} />
            ) : (
              <button
                key={c.d}
                type="button"
                className="giorno"
                data-stato={c.stato}
                aria-pressed={giorno === c.d}
                disabled={c.stato !== "libero" && c.stato !== "ultimi"}
                aria-label={`${dataLunga(c.d)}: ${ETICHETTA[c.stato]}`}
                onClick={() => {
                  setGiorno(c.d);
                  setOra(null);
                  setErrori({});
                }}
              >
                <span className="num">{c.g}</span>
              </button>
            ),
          )}
        </div>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[0.8125rem] text-inchiostro-2">
          <li className="flex items-center gap-2">
            <span className="segno" data-stato="libero" aria-hidden /> posti liberi
          </li>
          <li className="flex items-center gap-2">
            <span className="segno" data-stato="ultimi" aria-hidden /> ultimi {ULTIMI_POSTI} posti o meno
          </li>
          <li className="flex items-center gap-2">
            <span className="segno" data-stato="pieno" aria-hidden /> completo
          </li>
          <li className="flex items-center gap-2">
            <span className="segno" data-stato="chiuso" aria-hidden /> chiuso o non in programma
          </li>
        </ul>
        {errori.giorno && <p className="errore mt-2">{errori.giorno}</p>}
        <p className="matita mt-4">Lunedì chiuso. Dal 7 al 31 gennaio si pota: cantina chiusa.</p>
      </fieldset>

      {/* turni */}
      <div className="lg:col-span-5">
        <p className="titolo t-m" id="turni-titolo">
          {giorno ? maiuscola(dataLunga(giorno, false)) : "Scegli un giorno"}
        </p>
        {giorno ? (
          <div className="mt-6 grid gap-2" role="radiogroup" aria-labelledby="turni-titolo" id="campo-ora" tabIndex={-1}>
            {e.turni.map((t) => {
              const s = turnoStato(t)!;
              const liberi = postiLiberi(e.slug, giorno, t, prenotazioni);
              const ok = s === "libero" || s === "ultimi";
              return (
                <label key={t} className="pillola">
                  <input
                    type="radio"
                    name="ora"
                    disabled={!ok}
                    checked={ora === t}
                    onChange={() => {
                      setOra(t);
                      setPersone((p) => Math.min(p, liberi));
                      setBambini((b) => Math.min(b, Math.max(0, Math.min(persone, liberi) - 1)));
                    }}
                  />
                  <span className={`justify-between ${ok ? "" : "opacity-50"}`}>
                    <span className="flex items-center gap-2">
                      <Clock size={18} weight="light" aria-hidden />
                      <span className="num text-[1.0625rem] font-medium">{t}</span>
                    </span>
                    <span className={`num text-[0.875rem] ${s === "ultimi" ? "font-semibold text-rosso" : "text-inchiostro-2"}`}>
                      {s === "pieno" ? "completo" : s === "ultimi" ? `ultimi ${liberi} posti` : `${liberi} posti liberi`}
                    </span>
                  </span>
                </label>
              );
            })}
          </div>
        ) : (
          <p className="mt-6 text-inchiostro-2">
            Ogni turno ha {CAPIENZA_TURNO} posti. I giorni con il bordo rosso sono quasi pieni.
          </p>
        )}
        {errori.ora && <p className="errore mt-2">{errori.ora}</p>}
      </div>

      {/* 3 · chi viene */}
      <fieldset className="lg:col-span-7">
        <legend className="titolo t-m">
          <span className="num mr-3 text-rosso">3</span>Chi viene
        </legend>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Contatore
            etichetta="Persone in tutto"
            aiuto={ora ? `Massimo ${maxPersone} su questo turno` : `Massimo ${CAPIENZA_TURNO} per turno`}
            valore={persone}
            min={1}
            max={maxPersone}
            onChange={(v) => {
              setPersone(v);
              setBambini((b) => Math.min(b, v - 1));
            }}
          />
          <Contatore etichetta="Di cui bambini" aiuto="Sotto i 14 anni: non pagano, succo d'uva al posto del vino" valore={bambini} min={0} max={Math.max(0, persone - 1)} onChange={setBambini} />
          <fieldset className="campo">
            <legend className="mb-1.5 text-[0.875rem] font-medium">Lingua della visita</legend>
            <div className="grid grid-cols-2 gap-2">
              <label className="pillola">
                <input type="radio" name="lingua" checked={lingua === "it"} onChange={() => setLingua("it")} />
                <span>Italiano</span>
              </label>
              <label className="pillola">
                <input type="radio" name="lingua" checked={lingua === "en"} onChange={() => setLingua("en")} />
                <span lang="en">English</span>
              </label>
            </div>
          </fieldset>
          <label className="campo">
            <span>
              Intolleranze o allergie <span className="font-normal text-inchiostro-2">(facoltativo)</span>
            </span>
            <input className="input" value={intolleranze} onChange={(ev) => setIntolleranze(ev.target.value)} placeholder="es. celiachia, niente lattosio" />
          </label>
        </div>
      </fieldset>

      {/* 4 · dati e totale */}
      <fieldset className="lg:col-span-7">
        <legend className="titolo t-m">
          <span className="num mr-3 text-rosso">4</span>I tuoi dati
        </legend>
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Campo id="nome" etichetta="Nome e cognome" valore={nome} onChange={setNome} errore={errori.nome} auto="name" classe="sm:col-span-2" />
          <Campo id="email" etichetta="Email" tipo="email" valore={email} onChange={setEmail} errore={errori.email} auto="email" />
          <Campo id="telefono" etichetta="Telefono" facoltativo tipo="tel" valore={telefono} onChange={setTelefono} errore={errori.telefono} auto="tel" aiuto="Ti chiamiamo solo se piove sul pranzo." />
        </div>
      </fieldset>

      <aside className="lg:col-span-5 lg:row-span-1 lg:self-end" aria-label="Riepilogo">
        <div className="cornice bg-carta-2/50 p-6">
          <p className="occhiello text-inchiostro-2">Riepilogo</p>
          <p className="mt-3 font-[family-name:var(--f-titolo)] text-[1.375rem] leading-tight">{e.nome}</p>
          <p className="mt-2 text-[0.9375rem]">
            {giorno ? maiuscola(dataLunga(giorno)) : "giorno da scegliere"}
            {ora ? `, ore ${ora}` : ""}
          </p>
          <p className="mt-1 flex items-center gap-2 text-[0.9375rem]">
            <UsersThree size={18} weight="light" aria-hidden />
            <span className="num">
              {persone - bambini} {persone - bambini === 1 ? "adulto" : "adulti"}
              {bambini ? ` + ${bambini} ${bambini === 1 ? "bambino" : "bambini"}` : ""}
            </span>
          </p>
          <p className="num mt-4 flex items-baseline justify-between border-t border-[var(--linea)] pt-3">
            <span>Da pagare in cantina</span>
            <span className="font-[family-name:var(--f-titolo)] text-[1.75rem]">{euro(totale)}</span>
          </p>
          <button type="submit" className="btn btn-rosso mt-5 w-full">
            Conferma la prenotazione
          </button>
          <p className="mt-3 text-[0.8125rem] text-inchiostro-2">Si paga sul posto. Annulli gratis fino a 48 ore prima. Demo: nessuna prenotazione viene inviata.</p>
        </div>
      </aside>
    </form>
  );
}

function Contatore({ etichetta, aiuto, valore, min, max, onChange }: { etichetta: string; aiuto: string; valore: number; min: number; max: number; onChange: (v: number) => void }) {
  return (
    <div className="campo">
      <span className="text-[0.875rem] font-medium" id={`l-${etichetta}`}>
        {etichetta}
      </span>
      <div className="flex items-center gap-3" role="group" aria-labelledby={`l-${etichetta}`}>
        <button type="button" className="btn-icona" onClick={() => onChange(Math.max(min, valore - 1))} disabled={valore <= min} aria-label={`Togli: ${etichetta.toLowerCase()}`}>
          −
        </button>
        <output className="num w-8 text-center font-[family-name:var(--f-titolo)] text-[1.75rem]" aria-live="polite">
          {valore}
        </output>
        <button type="button" className="btn-icona" onClick={() => onChange(Math.min(max, valore + 1))} disabled={valore >= max} aria-label={`Aggiungi: ${etichetta.toLowerCase()}`}>
          +
        </button>
      </div>
      <span className="text-[0.8125rem] text-inchiostro-2">{aiuto}</span>
    </div>
  );
}

function Campo(p: { id: string; etichetta: string; valore: string; onChange: (v: string) => void; errore?: string; tipo?: string; auto?: string; classe?: string; aiuto?: string; facoltativo?: boolean }) {
  return (
    <label className={`campo ${p.classe ?? ""}`}>
      <span>
        {p.etichetta}
        {p.facoltativo && <span className="font-normal text-inchiostro-2"> (facoltativo)</span>}
      </span>
      <input
        id={`campo-${p.id}`}
        className="input"
        type={p.tipo ?? "text"}
        autoComplete={p.auto}
        value={p.valore}
        aria-invalid={!!p.errore}
        aria-describedby={p.errore ? `err-${p.id}` : undefined}
        onChange={(e) => p.onChange(e.target.value)}
      />
      {p.aiuto && !p.errore && <span className="text-[0.8125rem] text-inchiostro-2">{p.aiuto}</span>}
      {p.errore && (
        <span id={`err-${p.id}`} className="errore">
          {p.errore}
        </span>
      )}
    </label>
  );
}
