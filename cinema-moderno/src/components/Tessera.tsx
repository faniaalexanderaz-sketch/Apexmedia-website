"use client";
import { useState } from "react";
import { SOCIO } from "@data/sala";
import { nuovoCodice, salvaTessera, type Tessera as T } from "@/lib/cassa";
import { euro } from "@/lib/tempo";
import { matriceFinta } from "@/lib/qr";

export function Codice({ seme, className = "" }: { seme: string; className?: string }) {
  const m = matriceFinta(seme);
  return (
    <svg className={`codice ${className}`} viewBox={`-2 -2 ${m.length + 4} ${m.length + 4}`} role="img" aria-label="Codice da mostrare all'ingresso (dimostrativo)">
      <rect x="-2" y="-2" width={m.length + 4} height={m.length + 4} fill="#F2EFE8" />
      {m.flatMap((riga, y) => riga.map((v, x) => (v ? <rect key={`${x}-${y}`} x={x} y={y} width="1.02" height="1.02" fill="#0B0A09" /> : null)))}
    </svg>
  );
}

export function CartaSocio({ t }: { t: T }) {
  return (
    <div className="carta-socio" aria-label={`Tessera socio di ${t.nome} ${t.cognome ?? ""}`}>
      <div className="cs-testa">
        <span>Cinema Moderno</span>
        <span>Cineforum {SOCIO.stagione}</span>
      </div>
      <p className="cs-nome">
        {t.nome}
        <br />
        {t.cognome}
      </p>
      <div className="cs-piede">
        <div>
          <span className="etichetta">Socio n.</span>
          <span className="cs-codice">{t.codice}</span>
          <span className="etichetta">Via Trotti 27 · Alessandria</span>
        </div>
        <Codice seme={t.codice} />
      </div>
      <span className="cs-demo">Demo · tessera non valida</span>
    </div>
  );
}

export default function IscrizioneSocio() {
  const [t, setT] = useState<T | null>(null);
  const [errore, setErrore] = useState("");

  const invia = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const nome = String(fd.get("nome") || "").trim();
    const cognome = String(fd.get("cognome") || "").trim();
    if (nome.length < 2 || cognome.length < 2) {
      setErrore("Servono nome e cognome: vanno stampati sulla tessera.");
      return;
    }
    const nuova: T = { codice: nuovoCodice("SOCIO"), tipo: "socio", nome, cognome, creato: Date.now() };
    salvaTessera(nuova);
    setErrore("");
    setT(nuova);
  };

  if (t)
    return (
      <div className="socio-fatto">
        <CartaSocio t={t} />
        <p className="piccolo">
          Fatto: la tessera è salvata in questo browser. Alla prima proiezione la mostri in cassa e ti diamo quella di cartone, con il timbro. <em>Demo: nessun dato inviato, nessun pagamento.</em>
        </p>
        <button className="link" onClick={() => setT(null)}>
          Iscrivi un&apos;altra persona
        </button>
      </div>
    );

  return (
    <form className="socio-modulo" onSubmit={invia} noValidate>
      <p className="etichetta">Tessera socio {SOCIO.stagione} · {euro(SOCIO.prezzo)} l&apos;anno</p>
      <ul className="vantaggi">
        {SOCIO.vantaggi.map((v) => (
          <li key={v}>{v}</li>
        ))}
      </ul>
      <div className="campi">
        <label>
          <span>Nome</span>
          <input name="nome" autoComplete="given-name" required />
        </label>
        <label>
          <span>Cognome</span>
          <input name="cognome" autoComplete="family-name" required />
        </label>
      </div>
      {errore && (
        <p className="errore" role="alert">
          {errore}
        </p>
      )}
      <button className="bottone" type="submit">
        Fai la tessera <span>{euro(SOCIO.prezzo)}</span>
      </button>
      <p className="piccolo">Demo: nessun dato inviato, nessun pagamento.</p>
    </form>
  );
}
