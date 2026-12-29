"use client";

import { useState } from "react";

export function Newsletter() {
  const [stato, setStato] = useState<"fermo" | "invio" | "fatto">("fermo");
  const [errore, setErrore] = useState("");

  async function invia(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const dati = new FormData(e.currentTarget);
    setStato("invio"); setErrore("");
    try {
      const r = await fetch("/api/newsletter", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: String(dati.get("email") || ""), consenso: dati.get("consenso") === "on" }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Iscrizione non riuscita. Riprova tra poco.");
      setStato("fatto");
    } catch (err) {
      setErrore(err instanceof Error ? err.message : "Iscrizione non riuscita. Riprova tra poco.");
      setStato("fermo");
    }
  }

  if (stato === "fatto") {
    return <p className="newsletter__esito" role="status">Iscrizione registrata. Ti abbiamo mandato il codice BENVENUTO10 via email.</p>;
  }
  return (
    <form className="newsletter__modulo" onSubmit={invia}>
      <div className="campo">
        <label htmlFor="nl-email">La tua email</label>
        <div className="newsletter__riga">
          <input id="nl-email" name="email" type="email" autoComplete="email" required placeholder="nome@esempio.it" />
          <button className="pulsante pulsante--linea" type="submit" disabled={stato === "invio"}>{stato === "invio" ? "Un momento" : "Iscriviti"}</button>
        </div>
      </div>
      <label className="spunta">
        <input type="checkbox" name="consenso" required />
        <span>Accetto di ricevere le email della bottega. Leggi l’<a href="/privacy">informativa sulla privacy</a>.</span>
      </label>
      {errore && <p className="errore" role="alert">{errore}</p>}
    </form>
  );
}
