"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { prossimeSerate } from "@/lib/serate";
import { codiceNuovo } from "@/lib/prenota";
import { dataBreve, hhmm, minuti, oraRoma } from "@/lib/tempo";
import { postiRimasti } from "../Serate";
import { useStato } from "../Stato";
import { Avanzamento, Campo, Contatore, valida } from "./Campi";
import { Biglietto, type DatiBiglietto } from "./Biglietto";

const NOMI = ["Serata", "I tuoi dati", "Conferma"];

export function Lista({ serataIniziale }: { serataIniziale?: string }) {
  const { inLista, aggiungiInLista } = useStato();
  const serate = useMemo(() => prossimeSerate(6, oraRoma()), []);
  const primaLibera = serate.find((s) => postiRimasti(s, inLista) > 0)?.chiave ?? "";
  const [passo, setPasso] = useState(0);
  const [serata, setSerata] = useState(serataIniziale ?? primaLibera);
  const [nome, setNome] = useState("");
  const [cognome, setCognome] = useState("");
  const [telefono, setTelefono] = useState("");
  const [persone, setPersone] = useState(2);
  const [maggiorenne, setMaggiorenne] = useState(false);
  const [toccati, setToccati] = useState<Record<string, boolean>>({});
  const [biglietto, setBiglietto] = useState<DatiBiglietto | null>(null);
  const titolo = useRef<HTMLHeadingElement>(null);

  const s = serate.find((x) => x.chiave === serata);
  const restano = s ? postiRimasti(s, inLista) + (biglietto ? persone : 0) : 0;

  const errori = {
    nome: valida.nome(nome),
    cognome: valida.nome(cognome, "il cognome"),
    telefono: valida.telefono(telefono),
    persone: s && persone > restano ? `Per ${s.nome} restano ${restano} posti: scendi a ${restano} o scegli un'altra serata.` : "",
    maggiorenne: maggiorenne ? "" : "Spunta la casella: la sera entra solo chi ha 18 anni.",
  };

  // a ogni passo il fuoco va sul titolo, così chi usa la tastiera o il lettore di schermo sa dov'è
  useEffect(() => {
    titolo.current?.focus();
  }, [passo]);

  const avanti = () => {
    if (passo === 0) {
      if (!s) return;
      setPasso(1);
    } else if (passo === 1) {
      setToccati({ nome: true, cognome: true, telefono: true, persone: true });
      if (errori.nome || errori.cognome || errori.telefono || errori.persone) {
        requestAnimationFrame(() => document.querySelector<HTMLElement>(".cassetto [aria-invalid='true']")?.focus());
        return;
      }
      setPasso(2);
    } else if (passo === 2) {
      setToccati((t) => ({ ...t, maggiorenne: true }));
      if (errori.maggiorenne || !s) return;
      const cod = codiceNuovo(`${s.chiave}|${nome}|${cognome}|${telefono}`);
      aggiungiInLista(s.chiave, persone);
      setBiglietto({
        tipo: "In lista",
        titolo: s.nome,
        data: `${dataBreve(s.data)} · dalle ${hhmm(minuti(s.inizio))}`,
        dataIso: s.data,
        inizio: s.inizio,
        fine: s.fine,
        nome: `${nome.trim()} ${cognome.trim()}`,
        righe: [
          { k: "Ingressi", v: `${persone} × ${s.prezzo} € con un drink` },
          { k: "DJ", v: `${s.dj} · ${s.genere}` },
        ],
        codice: cod,
        calendario: {
          titolo: `${s.nome} da Vetro (in lista, ${persone} ${persone === 1 ? "ingresso" : "ingressi"})`,
          dettagli: `${s.dj}, ${s.genere}. Lista entro le 23:30, ingresso ${s.prezzo} € con un drink. Porta un documento.`,
        },
      });
      setPasso(3);
    }
  };

  if (passo === 3 && biglietto) return <Biglietto b={biglietto} titoloRef={titolo} />;

  return (
    <form
      className="flusso"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        avanti();
      }}
    >
      <Avanzamento passo={passo} totale={3} nomi={NOMI} />

      {passo === 0 && (
        <fieldset className="passo">
          <legend className="sr-only">Scegli la serata</legend>
          <h3 className="passo-titolo titolo" ref={titolo} tabIndex={-1}>Quale serata?</h3>
          <div className="scelte">
            {serate.map((x) => {
              const r = postiRimasti(x, inLista);
              return (
                <label key={x.chiave} className={`scelta${r === 0 ? " piena" : ""}`}>
                  <input type="radio" name="serata" value={x.chiave} checked={serata === x.chiave} disabled={r === 0} onChange={() => setSerata(x.chiave)} />
                  <span className="scelta-data">{x.stasera ? "Stasera" : dataBreve(x.data)}</span>
                  <span className="scelta-nome">{x.nome}</span>
                  <span className="scelta-info">{x.dj} · {x.genere}</span>
                  <span className="scelta-posti">{r === 0 ? "Lista piena" : `${r} posti · ${x.prezzo} €`}</span>
                </label>
              );
            })}
          </div>
        </fieldset>
      )}

      {passo === 1 && (
        <div className="passo">
          <h3 className="passo-titolo titolo" ref={titolo} tabIndex={-1}>Chi mettiamo in lista?</h3>
          <p className="passo-sotto">{s?.nome}, {s && dataBreve(s.data)}. Basta il nome di chi prenota: gli altri entrano con te.</p>
          <div className="campi-due">
            <Campo etichetta="Nome" valore={nome} cambia={setNome} auto="given-name" esci={() => setToccati((t) => ({ ...t, nome: true }))} errore={toccati.nome ? errori.nome : ""} />
            <Campo etichetta="Cognome" valore={cognome} cambia={setCognome} auto="family-name" esci={() => setToccati((t) => ({ ...t, cognome: true }))} errore={toccati.cognome ? errori.cognome : ""} />
          </div>
          <Contatore etichetta="Quante persone, te compreso" valore={persone} min={1} max={8} cambia={setPersone} nota="Da 1 a 8. Per gruppi più grandi c'è il privé." />
          {toccati.persone && errori.persone && <p className="errore">{errori.persone}</p>}
          <Campo
            etichetta="Telefono"
            tipo="tel"
            modo="tel"
            auto="tel"
            valore={telefono}
            cambia={setTelefono}
            esci={() => setToccati((t) => ({ ...t, telefono: true }))}
            errore={toccati.telefono ? errori.telefono : ""}
            aiuto="Solo per avvisarti se la serata cambia. Niente pubblicità."
          />
        </div>
      )}

      {passo === 2 && s && (
        <div className="passo">
          <h3 className="passo-titolo titolo" ref={titolo} tabIndex={-1}>Controlla e conferma</h3>
          <dl className="riepilogo">
            <div><dt>Serata</dt><dd>{s.nome} · {dataBreve(s.data)}</dd></div>
            <div><dt>DJ</dt><dd>{s.dj} · {s.genere}</dd></div>
            <div><dt>A nome di</dt><dd>{nome} {cognome}</dd></div>
            <div><dt>Telefono</dt><dd>{telefono}</dd></div>
            <div><dt>Ingressi</dt><dd>{persone} × {s.prezzo} € con un drink</dd></div>
            <div className="riepilogo-totale"><dt>Alla porta paghi</dt><dd>{persone * s.prezzo} €</dd></div>
          </dl>
          <label className={`spunta${toccati.maggiorenne && errori.maggiorenne ? " ha-errore" : ""}`}>
            <input
              type="checkbox"
              checked={maggiorenne}
              onChange={(e) => setMaggiorenne(e.target.checked)}
              aria-invalid={!!(toccati.maggiorenne && errori.maggiorenne)}
              aria-describedby={toccati.maggiorenne && errori.maggiorenne ? "err-18" : undefined}
            />
            <span>Confermo che tutte le persone in lista hanno almeno 18 anni. Alla porta chiediamo il documento.</span>
          </label>
          {toccati.maggiorenne && errori.maggiorenne && <p className="errore" id="err-18">{errori.maggiorenne}</p>}
        </div>
      )}

      <div className="flusso-azioni">
        {passo > 0 && (
          <button type="button" className="btn btn-secondario" onClick={() => setPasso((p) => p - 1)}>
            Indietro
          </button>
        )}
        <button type="submit" className="btn btn-primario" disabled={passo === 0 && !s}>
          {passo === 2 ? "Mettimi in lista" : "Continua"}
        </button>
      </div>
    </form>
  );
}
