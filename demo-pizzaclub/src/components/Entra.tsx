"use client";
import { useState } from "react";
import { chiedi, type ErroreApi } from "@/lib/client";
export function Entra() {
  const [codice, setCodice] = useState("");
  const [errore, setErrore] = useState("");
  const [fa, setFa] = useState(false);
  const vai = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!codice.trim()) return setErrore("Scrivi il codice della demo.");
    setFa(true);
    try {
      await chiedi("/api/entra", { metodo: "POST", corpo: { codice }, tentativi: 2 });
      location.assign("/oggi");
    } catch (x) {
      setErrore((x as ErroreApi).message);
      setFa(false);
    }
  };
  return (
    <form onSubmit={vai} noValidate>
      <label className="campo"><span>Codice della demo</span><input value={codice} onChange={(e) => { setCodice(e.target.value); setErrore(""); }} autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false} aria-invalid={!!errore} aria-describedby="e-codice" /></label>
      <p className="errore" id="e-codice" role="alert">{errore}</p>
      <button className="tasto largo" disabled={fa}>{fa ? "Un momento" : "Entra"}</button>
    </form>
  );
}
