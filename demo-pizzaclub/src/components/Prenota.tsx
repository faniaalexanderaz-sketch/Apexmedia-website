"use client";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { ArrowLeft, Minus, Plus } from "@phosphor-icons/react";
import { APERTI, IN_APERTURA, apertoIl, locale as trova } from "@/data/locali";
import { chiedi, type ErroreApi } from "@/lib/client";
import { GIORNI_PRENOTABILI, orariLiberi } from "@/lib/orari";
import { giornoCorto, giornoDi, giornoLungo, inizialeGiorno, piuGiorni } from "@/lib/tempo";
import { Margherita } from "./Margherita";
import { primoErrore, useModulo } from "./moduli";
import { TestaPubblica } from "./Pubblica";

const OCCASIONI = [["compleanno", "Compleanno"], ["gruppo", "Gruppo"], ["altro", "Altro"]];

export function Prenota({ codice, locale: fisso, attesa, ora: iso }: { codice: string; locale: string | null; attesa: string | null; ora: string }) {
  const ora = useMemo(() => new Date(iso), [iso]);
  const og = giornoDi(ora);
  const { v, set, svuota, nuovo } = useModulo(`prenota-${codice}`, { passo: fisso ? 2 : 1, locale: fisso ?? "", giorno: "", ora: "", persone: 2, bambini: 0, nome: "", telefono: "", occasione: "", consenso: false });
  const [campi, setCampi] = useState<Record<string, string>>({});
  const [errore, setErrore] = useState("");
  const [fa, setFa] = useState(false);
  const [fatta, setFatta] = useState(false);
  const titolo = useRef<HTMLHeadingElement>(null);
  const l = trova(v.locale);
  const giorni = useMemo(() => Array.from({ length: GIORNI_PRENOTABILI + 1 }, (_, i) => piuGiorni(og, i)), [og]);
  const primoLibero = l ? giorni.find((g) => orariLiberi(l.id, g, ora).length) : undefined;
  const g = l && v.giorno && orariLiberi(l.id, v.giorno, ora).length ? v.giorno : (primoLibero ?? "");
  const orari = l && g ? orariLiberi(l.id, g, ora) : [];
  const vai = (passo: number) => {
    set({ passo }); setErrore(""); setCampi({});
    scrollTo({ top: 0 });
    requestAnimationFrame(() => titolo.current?.focus({ preventScroll: true }));
  };
  const invia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fa) return;
    setFa(true); setErrore(""); setCampi({});
    try {
      await chiedi("/api/pubblica/prenotazione", { metodo: "POST", corpo: { ...v, giorno: g, codice } });
      svuota();
      setFatta(true);
      scrollTo({ top: 0 });
      requestAnimationFrame(() => titolo.current?.focus({ preventScroll: true }));
    } catch (x) {
      const er = x as ErroreApi;
      const c = er.campi ?? {};
      if (c.ora) { set({ ora: "" }); vai(2); setErrore(c.ora); }
      else { setCampi(c); setErrore(er.message); if (er.campi) primoErrore(); }
    }
    setFa(false);
  };
  const quando = g && v.ora ? `${giornoLungo(g)} alle ${v.ora}` : "";
  const quanti = `${v.persone} ${v.persone === 1 ? "persona" : "persone"}${v.bambini ? `, di cui ${v.bambini} ${v.bambini === 1 ? "bambino" : "bambini"}` : ""}`;

  if (fatta)
    return (
      <TestaPubblica>
        <div className="tessera fatta">
          <Margherita petali={0} tono="bianco" disegna etichetta="Margherita della tessera, ancora da colorare" />
          <h1 ref={titolo} tabIndex={-1}>Richiesta ricevuta.</h1>
          <p>PizzaClub {l?.nome}, {quando}, {quanti}.</p>
          <p className="riquadro">Questa è una demo: nessun tavolo è stato prenotato davvero.</p>
          <p className="piccolo">Quando arrivi al locale, la visita colora un petalo della tua tessera.</p>
          <button className="tasto chiaro" onClick={() => { nuovo(); setFatta(false); }}>Fai un&apos;altra prova</button>
        </div>
      </TestaPubblica>
    );
  return (
    <>
      <TestaPubblica>
        <div className="prenota-testa">
          <h1 ref={titolo} tabIndex={-1}>{v.passo === 1 ? "In quale locale?" : v.passo === 2 ? "Quando venite?" : "A chi lo teniamo?"}</h1>
          <p>Passo {v.passo} di 3</p>
        </div>
      </TestaPubblica>
      <main className="pubblica-corpo largo">
        {v.passo === 1 && (
          <ul className="locali-scelta">
            {APERTI.map((x) => <li key={x.id}><button onClick={() => { set({ locale: x.id, ora: "", giorno: "" }); vai(2); }}><b>{x.nome}</b><span>{x.indirizzo}</span>{!apertoIl(x.id, og) && <em>Oggi chiuso</em>}</button></li>)}
            {attesa && IN_APERTURA.map((x) => <li key={x.id} className="in-arrivo"><Link href={`/i/${attesa}`}><b>{x.nome}</b><span>Non si può ancora prenotare. Mettiti in lista.</span></Link></li>)}
          </ul>
        )}
        {v.passo === 2 && l && (
          <>
            <p className="dove-sei">PizzaClub {l.nome}, {l.indirizzo} <button className="collega" onClick={() => vai(1)}>Cambia locale</button></p>
            <div className="contatori">
              <Contatore nome="Persone" v={v.persone} min={1} max={30} set={(persone) => set({ persone, bambini: Math.min(v.bambini, persone) })} />
              <Contatore nome="Di cui bambini fino a 8 anni" v={v.bambini} min={0} max={v.persone} set={(bambini) => set({ bambini })} />
            </div>
            <h2>Giorno</h2>
            <div className="giorni" role="group" aria-label="Giorno">
              {giorni.map((x) => { const libero = orariLiberi(l.id, x, ora).length > 0; return <button key={x} disabled={!libero} aria-pressed={x === g} onClick={() => set({ giorno: x, ora: "" })}><span>{x === og ? "oggi" : inizialeGiorno(x)}</span><b>{giornoCorto(x)}</b>{!libero && <i>{apertoIl(l.id, x) ? "Tardi" : "Chiuso"}</i>}</button>; })}
            </div>
            <h2>Ora</h2>
            {[["Pranzo", orari.filter((o) => o < "17")], ["Cena", orari.filter((o) => o >= "17")]].map(([n, oo]) => oo.length > 0 && (
              <div key={n as string} className="ore" role="group" aria-label={n as string}>{orari.some((o) => o < "17") && <p>{n}</p>}{(oo as string[]).map((o) => <button key={o} aria-pressed={v.ora === o} onClick={() => { set({ ora: o, giorno: g }); setErrore(""); }}>{o}</button>)}</div>))}
            {errore && <p className="errore" role="alert">{errore}</p>}
            <button className="tasto largo" onClick={() => (v.ora && orari.includes(v.ora) ? vai(3) : setErrore("Scegli l'ora."))}>Avanti</button>
            {!fisso && <button className="collega indietro" onClick={() => vai(1)}><ArrowLeft aria-hidden weight="bold" />Indietro</button>}
          </>
        )}
        {v.passo === 3 && l && (
          <form onSubmit={invia} noValidate>
            <p className="dove-sei">PizzaClub {l.nome}, {quando}, {quanti} <button type="button" className="collega" onClick={() => vai(2)}>Cambia</button></p>
            <label className="campo"><span>Nome</span><input name="name" autoComplete="name" value={v.nome} onChange={(e) => set({ nome: e.target.value })} aria-invalid={!!campi.nome} /></label>
            {campi.nome && <p className="errore">{campi.nome}</p>}
            <label className="campo"><span>Telefono</span><input name="tel" type="tel" inputMode="tel" autoComplete="tel" value={v.telefono} onChange={(e) => set({ telefono: e.target.value })} aria-invalid={!!campi.telefono} /></label>
            {campi.telefono && <p className="errore">{campi.telefono}</p>}
            <fieldset className="campo occasione"><legend>Occasione, se c&apos;è</legend><div className="gruppi">{OCCASIONI.map(([k, n]) => <button type="button" key={k} aria-pressed={v.occasione === k} onClick={() => set({ occasione: v.occasione === k ? "" : k })}>{n}</button>)}</div></fieldset>
            <label className="casella"><input type="checkbox" checked={v.consenso} onChange={(e) => set({ consenso: e.target.checked })} /><span>Voglio ricevere novità e offerte di PizzaClub su WhatsApp <small>Facoltativo: non serve per prenotare.</small></span></label>
            {errore && !Object.keys(campi).some((k) => k === "nome" || k === "telefono") && <p className="errore" role="alert">{Object.values(campi)[0] ?? errore}</p>}
            <button className="tasto largo" disabled={fa}>{fa ? "Un momento" : "Invia la richiesta"}</button>
            <p className="nota">Demo: nessun tavolo viene prenotato davvero.</p>
          </form>
        )}
      </main>
    </>
  );
}

function Contatore({ nome, v, min, max, set }: { nome: string; v: number; min: number; max: number; set: (n: number) => void }) {
  return <div className="contatore" role="group" aria-label={nome}><span>{nome}</span><button aria-label="Uno in meno" disabled={v <= min} onClick={() => set(v - 1)}><Minus aria-hidden weight="bold" /></button><output aria-live="polite">{v}</output><button aria-label="Uno in più" disabled={v >= max} onClick={() => set(v + 1)}><Plus aria-hidden weight="bold" /></button></div>;
}
