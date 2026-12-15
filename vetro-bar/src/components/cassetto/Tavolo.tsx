"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { APERITIVO, PACCHETTI, PRIVE } from "@data/prenota";
import { codiceNuovo, prossimiGiorni, slotDi, statoSlot, type Tipo } from "@/lib/prenota";
import { dataBreve, dataParti, hhmm, minuti, oraRoma } from "@/lib/tempo";
import { Avanzamento, Campo, Contatore, valida } from "./Campi";
import { Biglietto, type DatiBiglietto } from "./Biglietto";

const NOMI = ["Che tavolo", "Giorno e ora", "Quanti siete", "I tuoi dati"];

export function Tavolo({ tipoIniziale }: { tipoIniziale?: Tipo }) {
  const [passo, setPasso] = useState(tipoIniziale ? 1 : 0);
  const [tipo, setTipo] = useState<Tipo>(tipoIniziale ?? "aperitivo");
  const [data, setData] = useState("");
  const [ora, setOra] = useState("");
  const [persone, setPersone] = useState(4);
  const [pacchetto, setPacchetto] = useState("prive");
  const [nome, setNome] = useState("");
  const [cognome, setCognome] = useState("");
  const [telefono, setTelefono] = useState("");
  const [maggiorenne, setMaggiorenne] = useState(false);
  const [toccati, setToccati] = useState<Record<string, boolean>>({});
  const [avviso, setAvviso] = useState("");
  const [biglietto, setBiglietto] = useState<DatiBiglietto | null>(null);
  const titolo = useRef<HTMLHeadingElement>(null);

  const o = useMemo(() => oraRoma(), []);
  const giorni = useMemo(() => prossimiGiorni(tipo, 14, o), [tipo, o]);
  const pac = PACCHETTI.find((p) => p.id === pacchetto)!;
  const limiti = tipo === "aperitivo" ? APERITIVO.persone : PRIVE.persone;

  useEffect(() => {
    titolo.current?.focus();
  }, [passo]);

  const errori = {
    nome: valida.nome(nome),
    cognome: valida.nome(cognome, "il cognome"),
    telefono: valida.telefono(telefono),
    maggiorenne: tipo === "serata" && !maggiorenne ? "Spunta la casella: la sera entra solo chi ha 18 anni." : "",
  };

  const scegliTipo = (t: Tipo) => {
    if (t !== tipo) {
      setData("");
      setOra("");
      setPersone(t === "aperitivo" ? 4 : 6);
    }
    setTipo(t);
  };

  const totale = tipo === "serata" ? pac.prezzo : 0;
  const quando = (d: string, h: string) => `${dataBreve(d)}, ore ${hhmm(minuti(h))}${minuti(h) < 360 ? " (dopo mezzanotte)" : ""}`;

  const avanti = () => {
    setAvviso("");
    if (passo === 1 && (!data || !ora)) {
      setAvviso(!data ? "Scegli un giorno tra quelli liberi." : "Scegli un orario: quelli barrati sono già pieni.");
      return;
    }
    if (passo === 2 && tipo === "serata" && persone > pac.persone) {
      setAvviso(`${pac.nome} è per massimo ${pac.persone} persone: scegli un pacchetto più grande o togli qualcuno.`);
      return;
    }
    if (passo === 3) {
      setToccati({ nome: true, cognome: true, telefono: true, maggiorenne: true });
      if (errori.nome || errori.cognome || errori.telefono || errori.maggiorenne) {
        requestAnimationFrame(() => document.querySelector<HTMLElement>(".cassetto [aria-invalid='true']")?.focus());
        return;
      }
      const cod = codiceNuovo(`${tipo}|${data}|${ora}|${nome}|${telefono}`);
      const serata = tipo === "serata";
      setBiglietto({
        tipo: serata ? (pac.id === "tavolo" ? "Tavolo per la serata" : pac.nome) : "Tavolo aperitivo",
        titolo: serata ? "Tavolo in serata" : "Aperitivo",
        data: quando(data, ora),
        dataIso: data,
        inizio: ora,
        fine: serata ? "03:00" : hhmm(Math.min(minuti(ora) + 120, minuti("21:00"))).padStart(5, "0"),
        nome: `${nome.trim()} ${cognome.trim()}`,
        righe: [
          { k: "Persone", v: String(persone) },
          serata ? { k: "Pacchetto", v: `${pac.nome} · ${pac.prezzo} €` } : { k: "Al tavolo", v: `circa ${APERITIVO.aTesta} € a testa` },
        ],
        codice: cod,
        calendario: {
          titolo: serata ? `${pac.nome} da Vetro (${persone} persone)` : `Aperitivo da Vetro (${persone} persone)`,
          dettagli: serata
            ? `${pac.cosa} Totale ${pac.prezzo} €, si paga al tavolo. Ingresso compreso per tutti. Porta un documento.`
            : `Tavolo per ${persone}. Lo teniamo 20 minuti dall'orario scelto.`,
        },
      });
      setPasso(4);
      return;
    }
    setPasso((p) => p + 1);
  };

  if (passo === 4 && biglietto) return <Biglietto b={biglietto} titoloRef={titolo} />;

  return (
    <form
      className="flusso"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        avanti();
      }}
    >
      <Avanzamento passo={passo} totale={4} nomi={NOMI} />

      {passo === 0 && (
        <fieldset className="passo">
          <legend className="sr-only">Che tavolo vuoi</legend>
          <h3 className="passo-titolo titolo" ref={titolo} tabIndex={-1}>Che tavolo ti serve?</h3>
          <div className="scelte">
            <label className="scelta scelta-grande">
              <input type="radio" name="tipo" checked={tipo === "aperitivo"} onChange={() => scegliTipo("aperitivo")} />
              <span className="scelta-nome">Aperitivo</span>
              <span className="scelta-data">{APERITIVO.quando}, {APERITIVO.orario}</span>
              <span className="scelta-info">Prenotare è gratis, paghi quello che bevi.</span>
            </label>
            <label className="scelta scelta-grande">
              <input type="radio" name="tipo" checked={tipo === "serata"} onChange={() => scegliTipo("serata")} />
              <span className="scelta-nome">Serata con privé</span>
              <span className="scelta-data">{PRIVE.quando}, {PRIVE.orario}</span>
              <span className="scelta-info">Con una bottiglia, da {Math.min(...PACCHETTI.map((p) => p.prezzo))} €. Ingresso compreso.</span>
            </label>
          </div>
        </fieldset>
      )}

      {passo === 1 && (
        <div className="passo">
          <h3 className="passo-titolo titolo" ref={titolo} tabIndex={-1}>
            {tipo === "aperitivo" ? "Che giorno, a che ora?" : "Quale serata?"}
          </h3>
          <p className="passo-sotto">
            {tipo === "aperitivo" ? "I prossimi 14 giorni. Il sabato si riempie per primo." : "Solo venerdì, sabato e le date speciali."}
          </p>
          <fieldset className="giorni">
            <legend className="sr-only">Giorno</legend>
            {giorni.map((g) => {
              const p = dataParti(g.data);
              return (
                <label key={g.data} className={`giorno${g.disponibile ? "" : " no"}`}>
                  <input
                    type="radio"
                    name="giorno"
                    checked={data === g.data}
                    disabled={!g.disponibile}
                    onChange={() => {
                      setData(g.data);
                      setOra("");
                    }}
                  />
                  <span className="giorno-gg">{g.data === o.data ? "Oggi" : p.giorno}</span>
                  <span className="giorno-num">{p.numero}</span>
                  <span className="giorno-stato">{g.disponibile ? p.mese : g.motivo}</span>
                </label>
              );
            })}
          </fieldset>
          {data && (
            <fieldset className="orari-slot">
              <legend>Orario, {dataBreve(data)}</legend>
              {slotDi(tipo).map((s) => {
                const st = statoSlot(tipo, data, s, o);
                return (
                  <label key={s} className={`slot ${st}`}>
                    <input type="radio" name="ora" checked={ora === s} disabled={st !== "libero"} onChange={() => setOra(s)} />
                    <span>{hhmm(minuti(s))}</span>
                    {st === "pieno" && <span className="sr-only"> (pieno)</span>}
                  </label>
                );
              })}
            </fieldset>
          )}
        </div>
      )}

      {passo === 2 && (
        <div className="passo">
          <h3 className="passo-titolo titolo" ref={titolo} tabIndex={-1}>Quanti siete?</h3>
          <Contatore
            etichetta="Persone"
            valore={persone}
            min={limiti.min}
            max={limiti.max}
            cambia={(n) => {
              setPersone(n);
              if (tipo === "serata") {
                const adatto = PACCHETTI.find((p) => p.persone >= n);
                if (adatto && pac.persone < n) setPacchetto(adatto.id);
              }
            }}
            nota={`Da ${limiti.min} a ${limiti.max} persone.`}
          />
          {tipo === "serata" && (
            <fieldset className="pacchetti">
              <legend>Scegli il pacchetto</legend>
              {PACCHETTI.map((p) => (
                <label key={p.id} className={`pacchetto${p.scelto ? " scelto" : ""}${p.persone < persone ? " stretto" : ""}`}>
                  <input type="radio" name="pacchetto" checked={pacchetto === p.id} onChange={() => setPacchetto(p.id)} />
                  {p.scelto && <span className="pacchetto-tag">Il più scelto</span>}
                  <span className="pacchetto-nome">{p.nome}</span>
                  <span className="pacchetto-prezzo">{p.prezzo} €</span>
                  <span className="pacchetto-cosa">{p.cosa}</span>
                  <span className="pacchetto-persone">Fino a {p.persone} persone</span>
                </label>
              ))}
            </fieldset>
          )}
        </div>
      )}

      {passo === 3 && (
        <div className="passo">
          <h3 className="passo-titolo titolo" ref={titolo} tabIndex={-1}>A chi intestiamo il tavolo?</h3>
          <div className="campi-due">
            <Campo etichetta="Nome" valore={nome} cambia={setNome} auto="given-name" esci={() => setToccati((t) => ({ ...t, nome: true }))} errore={toccati.nome ? errori.nome : ""} />
            <Campo etichetta="Cognome" valore={cognome} cambia={setCognome} auto="family-name" esci={() => setToccati((t) => ({ ...t, cognome: true }))} errore={toccati.cognome ? errori.cognome : ""} />
          </div>
          <Campo etichetta="Telefono" tipo="tel" modo="tel" auto="tel" valore={telefono} cambia={setTelefono} esci={() => setToccati((t) => ({ ...t, telefono: true }))} errore={toccati.telefono ? errori.telefono : ""} aiuto="Ti chiamiamo solo se c'è un problema col tavolo." />
          <dl className="riepilogo">
            <div><dt>Tavolo</dt><dd>{tipo === "aperitivo" ? "Aperitivo" : `Serata · ${pac.nome}`}</dd></div>
            <div><dt>Quando</dt><dd>{quando(data, ora)}</dd></div>
            <div><dt>Persone</dt><dd>{persone}</dd></div>
            {tipo === "serata" ? (
              <>
                <div><dt>Pacchetto</dt><dd>{pac.cosa}</dd></div>
                <div className="riepilogo-totale"><dt>Totale, al tavolo</dt><dd>{totale} €</dd></div>
                <div><dt>A testa</dt><dd>circa {Math.ceil(totale / persone)} €, ingresso compreso</dd></div>
              </>
            ) : (
              <>
                <div className="riepilogo-totale"><dt>Da pagare ora</dt><dd>0 €</dd></div>
                <div><dt>Al tavolo</dt><dd>circa {APERITIVO.aTesta * persone} € in tutto ({APERITIVO.aTesta} € a testa)</dd></div>
              </>
            )}
          </dl>
          {tipo === "serata" && (
            <>
              <label className={`spunta${toccati.maggiorenne && errori.maggiorenne ? " ha-errore" : ""}`}>
                <input type="checkbox" checked={maggiorenne} onChange={(e) => setMaggiorenne(e.target.checked)} aria-invalid={!!(toccati.maggiorenne && errori.maggiorenne)} aria-describedby={toccati.maggiorenne && errori.maggiorenne ? "err-18t" : undefined} />
                <span>Confermo che tutte le persone al tavolo hanno almeno 18 anni.</span>
              </label>
              {toccati.maggiorenne && errori.maggiorenne && <p className="errore" id="err-18t">{errori.maggiorenne}</p>}
            </>
          )}
        </div>
      )}

      {avviso && <p className="errore" role="alert">{avviso}</p>}

      <div className="flusso-azioni">
        {passo > 0 && (
          <button type="button" className="btn btn-secondario" onClick={() => { setAvviso(""); setPasso((p) => p - 1); }}>
            Indietro
          </button>
        )}
        <button type="submit" className="btn btn-primario">
          {passo === 3 ? (tipo === "serata" ? `Prenota il tavolo · ${totale} €` : "Prenota il tavolo") : "Continua"}
        </button>
      </div>
    </form>
  );
}
