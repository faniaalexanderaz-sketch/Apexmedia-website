"use client";
import { useRef, useState } from "react";
import { chiedi, type ErroreApi } from "@/lib/client";
import { Margherita } from "./Margherita";
import { MESI, primoErrore, useModulo } from "./moduli";
import { TestaPubblica } from "./Pubblica";

type Esito = { esito: "iscritto" | "gia"; nome?: string };

export function Iscrizione({ codice, locale, attesa }: { codice: string; locale: string; attesa: boolean }) {
  const { v, set, svuota, nuovo } = useModulo(`iscrizione-${codice}`, { nome: "", telefono: "", nato_giorno: "", nato_mese: "", consenso: false });
  const [campi, setCampi] = useState<Record<string, string>>({});
  const [errore, setErrore] = useState("");
  const [fa, setFa] = useState(false);
  const [esito, setEsito] = useState<Esito | null>(null);
  const titolo = useRef<HTMLHeadingElement>(null);

  const invia = async (e: React.FormEvent) => {
    e.preventDefault();
    if (fa) return;
    setFa(true); setErrore(""); setCampi({});
    try {
      const r = await chiedi<Esito>("/api/pubblica/iscrizione", { metodo: "POST", corpo: { ...v, codice } });
      svuota();
      setEsito(r);
      scrollTo({ top: 0 });
      requestAnimationFrame(() => titolo.current?.focus({ preventScroll: true }));
    } catch (x) {
      const er = x as ErroreApi;
      setCampi(er.campi ?? {});
      setErrore(er.message);
      if (er.campi) primoErrore();
    }
    setFa(false);
  };

  if (esito?.esito === "iscritto")
    return (
      <TestaPubblica>
        <div className="tessera fatta">
          <Margherita petali={attesa ? 0 : 1} da={0} tono="bianco" ritardo={450} />
          <h1 ref={titolo} tabIndex={-1}>{attesa ? `${esito.nome}, sei in lista.` : `${esito.nome}, il primo petalo è tuo.`}</h1>
          <p>{attesa ? "Ti scriviamo appena si può prenotare." : "Mostrala alla cassa quando torni."}</p>
          {!attesa && <p className="piccolo">Ne mancano 7 al premio. Se cambi telefono basta il tuo numero.</p>}
        </div>
      </TestaPubblica>
    );
  if (esito)
    return (
      <TestaPubblica>
        <div className="tessera fatta">
          <Margherita petali={0} tono="bianco" etichetta="Margherita della tessera" />
          <h1 ref={titolo} tabIndex={-1}>Sei già iscritto.</h1>
          <p>Mostra il numero alla cassa.</p>
          <button className="tasto chiaro" onClick={() => { nuovo(); setEsito(null); }}>Usa un altro numero</button>
        </div>
      </TestaPubblica>
    );
  return (
    <>
      <TestaPubblica>
        <div className="tessera">
          <div><h1>{attesa ? "Stiamo per aprire." : "Il primo petalo è già tuo."}</h1>
            <p>{attesa ? "Lascia nome e telefono: ti scriviamo appena si può prenotare." : "A ogni visita ne colori uno. All'ottavo ti aspetta un premio."}</p></div>
          <Margherita petali={0} tono="bianco" disegna etichetta="Tessera con 8 petali da colorare" />
        </div>
      </TestaPubblica>
      <main className="pubblica-corpo">
        <form onSubmit={invia} noValidate>
          <p className="dove-sei">{attesa ? "Locale di esempio, in apertura" : `PizzaClub ${locale}`}</p>
          <label className="campo"><span>Nome</span><input name="name" autoComplete="given-name" value={v.nome} onChange={(e) => set({ nome: e.target.value })} aria-invalid={!!campi.nome} aria-describedby="e-nome" /></label>
          {campi.nome && <p className="errore" id="e-nome">{campi.nome}</p>}
          <label className="campo"><span>Telefono</span><input name="tel" type="tel" inputMode="tel" autoComplete="tel" value={v.telefono} onChange={(e) => set({ telefono: e.target.value })} aria-invalid={!!campi.telefono} aria-describedby="e-tel" /></label>
          {campi.telefono && <p className="errore" id="e-tel">{campi.telefono}</p>}
          <fieldset className="campo compleanno"><legend>Compleanno, se vuoi</legend>
            <select aria-label="Giorno" value={v.nato_giorno} onChange={(e) => set({ nato_giorno: e.target.value })} aria-invalid={!!campi.compleanno}><option value="">Giorno</option>{Array.from({ length: 31 }, (_, i) => <option key={i} value={i + 1}>{i + 1}</option>)}</select>
            <select aria-label="Mese" value={v.nato_mese} onChange={(e) => set({ nato_mese: e.target.value })} aria-invalid={!!campi.compleanno}><option value="">Mese</option>{MESI.map((m, i) => <option key={m} value={i + 1}>{m}</option>)}</select>
          </fieldset>
          {campi.compleanno && <p className="errore">{campi.compleanno}</p>}
          <label className="casella"><input type="checkbox" checked={v.consenso} onChange={(e) => set({ consenso: e.target.checked })} /><span>Voglio ricevere novità e offerte di PizzaClub su WhatsApp <small>Facoltativo: la tessera funziona anche senza.</small></span></label>
          {errore && !Object.keys(campi).length && <p className="errore" role="alert">{errore}</p>}
          <button className="tasto largo" disabled={fa}>{fa ? "Un momento" : attesa ? "Mettimi in lista" : "Colora il primo petalo"}</button>
        </form>
      </main>
    </>
  );
}
