"use client";
// Prenotazione della prova in bottega: calendario, orario, nome, conferma con codice e file .ics.
import { useMemo, useState } from "react";
import { calendario, creaIcs, type Giorno } from "@/lib/agenda";
import { codiceCasuale, useNegozio, type Prova as TProva } from "@/lib/negozio";
import { BOTTEGA } from "@data/bottega";
import { PROFUMI } from "@data/profumi";
import { useMontato } from "@/lib/movimento";
import { Vai } from "./Vai";

const GIORNI = ["mar", "mer", "gio", "ven", "sab"];
const fmt = (d: Date) => d.toLocaleDateString("it-IT", { weekday: "long", day: "numeric", month: "long" });

export function Prova() {
  const montato = useMontato();
  const aggiungiProva = useNegozio((s) => s.aggiungiProva);
  const celle = useMemo(() => (montato ? calendario(new Date()) : []), [montato]);
  const [giorno, setGiorno] = useState<Giorno | null>(null);
  const [ora, setOra] = useState<string | null>(null);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [curiosita, setCuriosita] = useState<string[]>([]);
  const [errore, setErrore] = useState("");
  const [fatta, setFatta] = useState<TProva | null>(null);

  if (!montato) return <p className="testo">Apro il calendario…</p>;

  const scarica = (p: TProva) => {
    const ics = creaIcs({ codice: p.codice, iso: p.giorno, ora: p.ora, nome: p.nome, via: BOTTEGA.via });
    const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `nebbia-prova-${p.codice}.ics`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  if (fatta) {
    const d = new Date(`${fatta.giorno}T12:00:00`);
    return (
      <div>
        <p className="occhiello">Prova prenotata</p>
        <h2 className="titolo-l">
          Ci vediamo {fmt(d)}, alle {fatta.ora}.
        </h2>
        <p className="testo">Il codice della prenotazione è</p>
        <p className="conferma-codice">{fatta.codice}</p>
        <p className="testo">
          {BOTTEGA.via}, {BOTTEGA.citta}. Vieni senza profumo addosso: così senti meglio i nostri. Se non puoi più venire, rispondi all&apos;email di conferma.
        </p>
        <div className="azioni" style={{ justifyContent: "flex-start" }}>
          <button type="button" className="tag tag--pieno" onClick={() => scarica(fatta)}>
            Aggiungi al calendario (.ics)
          </button>
          <Vai href="/" className="collegamento">
            Torna all&apos;organo
          </Vai>
        </div>
        <p className="nota-demo" style={{ textAlign: "left" }}>
          Demo: nessun dato inviato, nessun pagamento. La prenotazione resta solo in questo browser.
        </p>
      </div>
    );
  }

  const conferma = (e: React.FormEvent) => {
    e.preventDefault();
    if (!giorno || !ora) return setErrore("Scegli un giorno e un orario nel calendario.");
    if (nome.trim().length < 2) return setErrore("Scrivi il tuo nome.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setErrore("Serve un'email valida per la conferma.");
    const p: TProva = { codice: codiceCasuale("PB"), giorno: giorno.iso, ora, nome: nome.trim() };
    aggiungiProva(p);
    setFatta(p);
    window.scrollTo({ top: 0 });
  };

  return (
    <form onSubmit={conferma} noValidate>
      <p className="occhiello" id="cal-titolo">
        1 · Scegli il giorno
      </p>
      <div className="calendario" role="group" aria-labelledby="cal-titolo">
        {GIORNI.map((g) => (
          <div key={g} className="calendario__intestazione" aria-hidden>
            {g}
          </div>
        ))}
        {celle.map((c, i) =>
          c ? (
            <button
              key={c.iso}
              type="button"
              className="giorno"
              aria-pressed={giorno?.iso === c.iso}
              disabled={!c.orari.some((o) => o.libero)}
              onClick={() => (setGiorno(c), setOra(null), setErrore(""))}
            >
              <span aria-hidden>
                {c.data.getDate()}
                <small>{c.festa ? "chiuso" : c.data.toLocaleDateString("it-IT", { month: "short" })}</small>
              </span>
              <span className="solo-lettori">
                {fmt(c.data)}, {c.festa ? "festivo, chiuso" : `${c.orari.filter((o) => o.libero).length} orari liberi`}
              </span>
            </button>
          ) : (
            <div key={`v${i}`} className="giorno" aria-hidden />
          ),
        )}
      </div>

      <p className="occhiello">2 · Scegli l&apos;orario {giorno && `di ${fmt(giorno.data)}`}</p>
      {giorno ? (
        <div className="orari-liberi" role="group" aria-label="Orari">
          {giorno.orari.map((o) => (
            <button key={o.ora} type="button" aria-pressed={ora === o.ora} disabled={!o.libero} onClick={() => (setOra(o.ora), setErrore(""))} style={o.libero ? undefined : { opacity: 0.35, textDecoration: "line-through" }}>
              {o.ora}
              {!o.libero && <span className="sr"> (occupato)</span>}
            </button>
          ))}
        </div>
      ) : (
        <p className="testo" style={{ margin: "0.8rem 0 1.6rem" }}>
          Prima tocca un giorno nel calendario.
        </p>
      )}

      <p className="occhiello">3 · Chi viene</p>
      <div className="griglia-campi">
        <label className="campo">
          Nome
          <input value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="given-name" />
        </label>
        <label className="campo">
          Email per la conferma
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" inputMode="email" />
        </label>
      </div>
      <fieldset className="formati" style={{ marginTop: "1.4rem" }}>
        <legend>Quali vuoi sentire per primi? (facoltativo)</legend>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem 1.2rem", paddingTop: "0.8rem" }}>
          {PROFUMI.map((p) => (
            <label key={p.slug} className="spunta" style={{ fontSize: "var(--t-piccolo)", whiteSpace: "nowrap" }}>
              <input
                type="checkbox"
                checked={curiosita.includes(p.slug)}
                onChange={(e) => setCuriosita(e.target.checked ? [...curiosita, p.slug] : curiosita.filter((x) => x !== p.slug))}
              />
              {p.nome}
            </label>
          ))}
        </div>
      </fieldset>
      {errore && (
        <p className="errore" role="alert" style={{ marginTop: "1rem" }}>
          {errore}
        </p>
      )}
      <div className="navigazione-passi">
        <span className="nota-demo">Demo: nessun dato inviato.</span>
        <button type="submit" className="tag tag--pieno">
          Prenota la prova{giorno && ora ? ` · ${GIORNI[(giorno.data.getDay() + 5) % 7]} ${giorno.data.getDate()}, ${ora}` : ""}
        </button>
      </div>
    </form>
  );
}
