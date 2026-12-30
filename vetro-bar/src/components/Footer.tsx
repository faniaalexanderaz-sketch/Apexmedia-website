"use client";

import { useState } from "react";
import { LOCALE } from "@data/locale";

const SOCIAL = ["Instagram", "TikTok", "Spotify"];

export function Footer() {
  const [email, setEmail] = useState("");
  const [errore, setErrore] = useState("");
  const [fatto, setFatto] = useState(false);
  const [avviso, setAvviso] = useState("");

  const iscrivi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setErrore(email.trim() ? "Questa email non torna: controlla la chiocciola e il punto." : "Scrivi la tua email, poi premi Iscrivimi.");
      return;
    }
    setErrore("");
    setFatto(true);
  };

  return (
    <footer className="piede">
      <p className="piede-marchio" aria-hidden="true">Vetro</p>
      <div className="piede-news">
        <h2 className="piede-titolo">Ti scriviamo solo quando c&apos;è una serata che merita</h2>
        {fatto ? (
          <p className="piede-ok" role="status">
            Iscritto. La prossima email arriva quando c&apos;è un nome in console che vale il viaggio. Demo: non abbiamo salvato niente.
          </p>
        ) : (
          <form className="piede-form" onSubmit={iscrivi} noValidate>
            <label htmlFor="news-email">La tua email</label>
            <div className="piede-campo">
              <input
                id="news-email"
                type="email"
                autoComplete="email"
                inputMode="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={!!errore}
                aria-describedby={errore ? "news-errore" : undefined}
                placeholder="nome@esempio.it"
              />
              <button type="submit" className="btn btn-linea">Iscrivimi</button>
            </div>
            {errore && <p className="errore" id="news-errore">{errore}</p>}
          </form>
        )}
      </div>
      <div className="piede-info">
        <p>{LOCALE.via}, {LOCALE.citta}<br />{LOCALE.telefono}</p>
        <ul className="piede-social">
          {SOCIAL.map((s) => (
            <li key={s}>
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  setAvviso(`${s}: profilo finto, il locale non esiste.`);
                }}
              >
                {s}
              </a>
            </li>
          ))}
        </ul>
        <p className="piede-avviso" role="status">{avviso}</p>
      </div>
      <p className="piede-disclaimer">
        Sito dimostrativo realizzato da <a href={LOCALE.apex} target="_blank" rel="noopener">Apex Media</a>. Attività non reale: nomi, DJ, prezzi e indirizzo sono inventati. Foto degli ambienti da Unsplash, bicchieri e cornetto generati con l&apos;AI.
      </p>
    </footer>
  );
}
