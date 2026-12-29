"use client";

/* Area clienti senza password: si entra con un link mandato via email. Mostra gli ordini fatti con quell'indirizzo. */
import { useEffect, useState } from "react";
import Link from "next/link";
import { StatoOrdine, type OrdineVisto } from "./Traccia";

type Stato = { tipo: "attesa" } | { tipo: "fuori"; attiva: boolean } | { tipo: "dentro"; email: string; ordini: OrdineVisto[] };

export function Account() {
  const [stato, setStato] = useState<Stato>({ tipo: "attesa" });
  const [invio, setInvio] = useState(false);
  const [messaggio, setMessaggio] = useState("");
  const [errore, setErrore] = useState("");

  useEffect(() => {
    if (new URLSearchParams(location.search).get("esito") === "scaduto") setErrore("Il link è scaduto o è già stato usato. Chiedine uno nuovo qui sotto.");
    fetch("/api/account-ordini").then(async (r) => {
      const d = await r.json().catch(() => ({}));
      if (r.ok) setStato({ tipo: "dentro", email: d.email, ordini: d.ordini || [] });
      else setStato({ tipo: "fuori", attiva: r.status === 401 ? d.attiva !== false : true });
    }).catch(() => setStato({ tipo: "fuori", attiva: true }));
  }, []);

  async function chiedi(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") || "");
    setInvio(true); setErrore(""); setMessaggio("");
    try {
      const r = await fetch("/api/accesso-richiedi", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Servizio momentaneamente non disponibile. Riprova tra poco.");
      setMessaggio("Ti abbiamo mandato un link: aprilo da questo dispositivo entro 30 minuti.");
    } catch (err) {
      setErrore(err instanceof Error ? err.message : "Servizio momentaneamente non disponibile. Riprova tra poco.");
    } finally { setInvio(false); }
  }
  async function esci() {
    await fetch("/api/accesso-esci", { method: "POST" }).catch(() => null);
    setStato({ tipo: "fuori", attiva: true });
  }

  if (stato.tipo === "attesa") return <p className="testo" role="status" aria-busy="true">Un momento.</p>;

  if (stato.tipo === "dentro") {
    return (
      <>
        <div className="account__testa">
          <p className="testo">Sei dentro come <strong>{stato.email}</strong>.</p>
          <button type="button" className="collegamento" onClick={esci}>Esci</button>
        </div>
        {stato.ordini.length === 0
          ? <div className="vuoto"><p className="testo">Con questa email non risultano ordini.</p><Link className="pulsante pulsante--linea" href="/composizioni">Vedi le composizioni</Link></div>
          : stato.ordini.map((o) => <StatoOrdine key={o.numeroOrdine} o={o} />)}
      </>
    );
  }

  return (
    <>
      <p className="testo">Per ordinare non serve un account. Se hai già ordinato, qui vedi i tuoi ordini e a che punto sono: ti mandiamo un link via email, senza password.</p>
      {stato.attiva ? (
        <form className="modulo modulo--stretto" onSubmit={chiedi}>
          <div className="campo">
            <label htmlFor="ac-email">Email usata per ordinare</label>
            <input id="ac-email" name="email" type="email" autoComplete="email" required />
          </div>
          <button className="pulsante pulsante--linea" type="submit" disabled={invio}>{invio ? "Un momento" : "Mandami il link per entrare"}</button>
          {messaggio && <p className="conferma" role="status">{messaggio}</p>}
          {errore && <p className="errore" role="alert">{errore}</p>}
        </form>
      ) : (
        <p className="errore" role="status">L’area clienti non è ancora attiva.</p>
      )}
      <p className="testo">Hai il numero d’ordine? <Link href="/traccia-ordine">Segui il tuo ordine</Link> senza entrare.</p>
    </>
  );
}
