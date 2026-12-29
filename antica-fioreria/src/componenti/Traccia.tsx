"use client";

import { useEffect, useState } from "react";
import { euro } from "@/lib/testo";

const STATI: Record<string, { nome: string; testo: string }> = {
  ricevuto: { nome: "Ricevuto", testo: "Abbiamo ricevuto l’ordine e lo mettiamo in lavorazione." },
  in_preparazione: { nome: "In preparazione", testo: "Stiamo preparando la composizione in bottega." },
  spedito: { nome: "Spedito", testo: "È partito con il corriere assicurato: arriva in 48/72 ore lavorative." },
  consegnato: { nome: "Consegnato", testo: "Risulta consegnato. Se qualcosa non va, scrivici entro 24 ore con una foto." },
};
const ORDINE = ["ricevuto", "in_preparazione", "spedito", "consegnato"];

export interface OrdineVisto { numeroOrdine: string; stato: string; totaleCentesimi: number; creatoIl: string; articoli: { nome: string; qty: number }[] }

export function StatoOrdine({ o }: { o: OrdineVisto }) {
  const passo = Math.max(0, ORDINE.indexOf(o.stato));
  const s = STATI[o.stato] ?? STATI.ricevuto;
  const data = new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Rome" }).format(new Date(o.creatoIl));
  return (
    <article className="ordine">
      <header>
        <h2 className="nome">Ordine {o.numeroOrdine}</h2>
        <p className="dato">Del {data}</p>
      </header>
      <ol className="passi" aria-label="A che punto è">
        {ORDINE.map((id, i) => (
          <li key={id} data-fatto={i <= passo ? "si" : "no"} aria-current={i === passo ? "step" : undefined}>{STATI[id].nome}</li>
        ))}
      </ol>
      <p className="testo">{s.testo}</p>
      <ul className="righe righe--strette">
        {o.articoli.map((a) => <li key={a.nome}><span>{a.qty > 1 ? `${a.qty} × ` : ""}{a.nome}</span></li>)}
        <li className="esito__totale"><span>Totale</span><span className="prezzo">{euro(o.totaleCentesimi / 100)}</span></li>
      </ul>
    </article>
  );
}

export function Traccia() {
  const [numero, setNumero] = useState("");
  const [email, setEmail] = useState("");
  const [invio, setInvio] = useState(false);
  const [errore, setErrore] = useState("");
  const [ordine, setOrdine] = useState<OrdineVisto | null>(null);

  async function cerca(n: string, e: string) {
    setInvio(true); setErrore(""); setOrdine(null);
    try {
      const r = await fetch("/api/traccia-ordine", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ numeroOrdine: n, email: e }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Non troviamo un ordine con questi dati. Controlla numero ed email.");
      setOrdine(d);
    } catch (err) {
      setErrore(err instanceof Error ? err.message : "Servizio momentaneamente non disponibile. Riprova tra poco.");
    } finally { setInvio(false); }
  }

  // il link nell'email di conferma porta già numero ed email
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const n = q.get("numero") || "", e = q.get("email") || "";
    setNumero(n); setEmail(e);
    if (n && e) cerca(n, e);
  }, []);

  return (
    <>
      <form className="modulo modulo--stretto" onSubmit={(ev) => { ev.preventDefault(); cerca(numero, email); }}>
        <div className="campo">
          <label htmlFor="tr-numero">Numero d’ordine</label>
          <input id="tr-numero" type="text" required value={numero} onChange={(e) => setNumero(e.target.value)} autoCapitalize="characters" autoComplete="off" spellCheck={false} />
          <p className="campo__aiuto">Lo trovi nell’email di conferma.</p>
        </div>
        <div className="campo">
          <label htmlFor="tr-email">Email usata per l’ordine</label>
          <input id="tr-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <button className="pulsante pulsante--linea" type="submit" disabled={invio}>{invio ? "Un momento" : "Cerca l’ordine"}</button>
        {errore && <p className="errore" role="alert">{errore}</p>}
      </form>
      <div aria-live="polite">{ordine && <StatoOrdine o={ordine} />}</div>
    </>
  );
}
