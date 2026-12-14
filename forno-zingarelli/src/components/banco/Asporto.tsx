"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { MENU, euro } from "@/lib/dati";
import { codice as faiCodice, orariRitiro } from "@/lib/prenotazione";
import { Timbro } from "../Timbro";
import { useBanco } from "../Stato";
import { Campo, controllaNome, controllaTelefono } from "./Campi";
import { dataLunga } from "./Prenotazione";

const VELOCI = ["margherita", "diavola", "zingarelli", "cuoppo"];

export function Asporto({ chiudi }: { chiudi: () => void }) {
  const { carrello, aggiungi, togli, svuota, totale, pezzi } = useBanco();
  const ritiro = useMemo(() => orariRitiro(), []);
  const [ora, setOra] = useState(ritiro.orari[0] ?? "");
  const [nome, setNome] = useState("");
  const [tel, setTel] = useState("");
  const [toccati, setToccati] = useState({ nome: false, tel: false });
  const [fatto, setFatto] = useState<null | { codice: string; righe: [string, number, number][]; totale: number }>(null);
  const titolo = useRef<HTMLHeadingElement>(null);
  const totaleRef = useRef<HTMLSpanElement>(null);
  const primo = useRef(true);

  const righe = Object.entries(carrello)
    .map(([id, n]) => ({ v: MENU.find((m) => m.id === id)!, n }))
    .filter((r) => r.v);
  const errNome = controllaNome(nome, "l'ordine");
  const errTel = controllaTelefono(tel);

  useEffect(() => {
    if (primo.current) {
      primo.current = false;
      return;
    }
    if (fatto) titolo.current?.focus();
  }, [fatto]);

  // Il totale "salta" quando cambia
  useEffect(() => {
    if (!totaleRef.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(totaleRef.current, { y: -6, color: "#D7261E" }, { y: 0, duration: 0.45, ease: "back.out(3)", clearProps: "color" });
  }, [totale]);

  function conferma() {
    setToccati({ nome: true, tel: true });
    if (errNome || errTel || !ora || !pezzi) return;
    setFatto({
      codice: faiCodice(`${ora}${nome}${tel}${totale}${pezzi}`),
      righe: righe.map((r) => [r.v.nome + (r.v.categoria === "bevande" ? ` (${r.v.ingredienti})` : ""), r.n, r.v.prezzo * r.n]),
      totale,
    });
    svuota();
  }

  if (fatto) {
    return (
      <Comanda
        titoloRef={titolo}
        {...fatto}
        ora={ora}
        data={ritiro.data}
        oggi={ritiro.oggi}
        nome={nome.trim()}
        chiudi={chiudi}
        ricomincia={() => {
          setFatto(null);
          setToccati({ nome: false, tel: false });
        }}
      />
    );
  }

  if (!pezzi) {
    return (
      <div className="flusso">
        <div className="flusso-testa">
          <h2 className="flusso-titolo" ref={titolo} tabIndex={-1}>
            Il sacchetto è vuoto
          </h2>
        </div>
        <div className="flusso-corpo">
          <p>
            Scegli dal menu: ogni piatto ha il suo tasto <strong>+ Asporto</strong>. Oppure parti da quelle che si
            portano via di più:
          </p>
          <div className="veloci">
            {VELOCI.map((id) => {
              const v = MENU.find((m) => m.id === id)!;
              return (
                <button key={id} type="button" className="veloce" onClick={() => aggiungi(id)} aria-label={`Aggiungi ${v.nome}, ${euro(v.prezzo)}`}>
                  <span className="veloce-nome">{v.nome}</span>
                  <span className="veloce-prezzo">{euro(v.prezzo)}</span>
                  <span className="veloce-piu" aria-hidden="true">+</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="flusso-piede">
          <span />
          <a
            href="#menu"
            className="btn btn-vuoto"
            onClick={() => {
              chiudi();
            }}
          >
            Vai al menu completo
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="flusso">
      <div className="flusso-testa">
        <h2 className="flusso-titolo" ref={titolo} tabIndex={-1}>
          Il tuo sacchetto
        </h2>
      </div>
      <div className="flusso-corpo">
        <ul className="sacchetto">
          {righe.map(({ v, n }) => (
            <li key={v.id} className="sacchetto-riga">
              <span className="sacchetto-nome">
                {v.nome}
                {v.categoria === "bevande" && <span className="sacchetto-det"> {v.ingredienti}</span>}
              </span>
              <span className="contatore">
                <button type="button" onClick={() => togli(v.id)} aria-label={n === 1 ? `Togli ${v.nome} dal sacchetto` : `Togli una porzione di ${v.nome}`}>
                  −
                </button>
                <span aria-live="polite" aria-label={`${n} ${v.nome}`}>
                  {n}
                </span>
                <button type="button" onClick={() => aggiungi(v.id)} aria-label={`Aggiungi una porzione di ${v.nome}`} disabled={n >= 20}>
                  +
                </button>
              </span>
              <span className="sacchetto-prezzo">{euro(v.prezzo * n)}</span>
            </li>
          ))}
        </ul>
        <p className="sacchetto-totale">
          <span>Totale, da pagare al ritiro</span>
          <span ref={totaleRef} className="sacchetto-cifra">
            {euro(totale)}
          </span>
        </p>

        {ritiro.orari.length ? (
          <div className="campo">
            <label htmlFor="ritiro">Ritiro {ritiro.oggi ? "stasera" : dataLunga(ritiro.data)}, alle</label>
            <p className="campo-aiuto" id="ritiro-aiuto">
              {ritiro.oggi ? "Ci servono almeno 30 minuti: il forno è veloce, l'impasto no." : "Oggi siamo chiusi: puoi già ordinare per la prossima apertura."}
            </p>
            <select id="ritiro" value={ora} onChange={(e) => setOra(e.target.value)} aria-describedby="ritiro-aiuto">
              {ritiro.orari.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <p className="flusso-nota">Per l&apos;asporto non ci sono orari liberi nei prossimi giorni. Chiamaci.</p>
        )}

        <Campo
          etichetta="Nome"
          aiuto="Lo scriviamo sul cartone."
          valore={nome}
          onChange={setNome}
          onBlur={() => setToccati((t) => ({ ...t, nome: true }))}
          errore={toccati.nome ? errNome : ""}
          autoComplete="name"
        />
        <Campo
          etichetta="Telefono"
          aiuto="Solo se c'è un ritardo o manca un ingrediente."
          valore={tel}
          onChange={setTel}
          onBlur={() => setToccati((t) => ({ ...t, tel: true }))}
          errore={toccati.tel ? errTel : ""}
          tipo="tel"
          inputMode="tel"
          autoComplete="tel"
        />
      </div>
      <div className="flusso-piede">
        <a href="#menu" className="btn btn-vuoto" onClick={chiudi}>
          Aggiungi altro
        </a>
        <button type="button" className="btn btn-rosso btn-grande" onClick={conferma} disabled={!ritiro.orari.length}>
          Ordina · {euro(totale)}
        </button>
      </div>
    </div>
  );
}

function Comanda({ titoloRef, ...p }: {
  titoloRef: React.RefObject<HTMLHeadingElement | null>;
  codice: string;
  righe: [string, number, number][];
  totale: number;
  ora: string;
  data: string;
  oggi: boolean;
  nome: string;
  chiudi: () => void;
  ricomincia: () => void;
}) {
  const foglio = useRef<HTMLDivElement>(null);
  const timbro = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const tl = gsap.timeline();
    tl.from(foglio.current, { yPercent: -30, opacity: 0, duration: 0.5, ease: "power3.out" }).fromTo(
      timbro.current,
      { scale: 2.6, rotate: 30, opacity: 0 },
      { scale: 1, rotate: 8, opacity: 1, duration: 0.3, ease: "power4.in" },
    );
    return () => {
      tl.kill();
    };
  }, []);

  return (
    <div className="flusso conferma">
      <div className="biglietto comanda" ref={foglio}>
        <h2 className="flusso-titolo" ref={titoloRef} tabIndex={-1}>
          Ordine passato al forno.
        </h2>
        <p className="comanda-ritiro">
          Ritiro {p.oggi ? "stasera" : dataLunga(p.data)} alle <strong>{p.ora}</strong>, a nome {p.nome}.
        </p>
        <ul className="comanda-righe">
          {p.righe.map(([nome, n, prezzo]) => (
            <li key={nome}>
              <span>
                {n} × {nome}
              </span>
              <span>{euro(prezzo)}</span>
            </li>
          ))}
          <li className="comanda-totale">
            <span>Totale al ritiro</span>
            <span>{euro(p.totale)}</span>
          </li>
        </ul>
        <p className="biglietto-codice">Codice ritiro FZ-{p.codice}</p>
        <div className="biglietto-timbro comanda-timbro" ref={timbro} aria-hidden="true">
          <Timbro centro={p.ora} sotto="IN FORNO" colore="var(--basilico)" gira={false} />
        </div>
      </div>
      <div className="conferma-azioni">
        <button type="button" className="btn btn-rosso btn-grande" onClick={p.chiudi}>
          Fatto
        </button>
        <button type="button" className="btn btn-vuoto" onClick={p.ricomincia}>
          Nuovo ordine
        </button>
      </div>
      <p className="nota-demo">Demo: nessun ordine è stato inviato.</p>
    </div>
  );
}
