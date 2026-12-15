"use client";

import { aggiungi, imposta, MAX_PEZZI, quantita, useCarrello } from "./carrello";
import { useNegozio } from "./ContestoNegozio";

type Props = { slug: string; nome: string; grande?: boolean };

export function Aggiungi({ slug, nome, grande = false }: Props) {
  const { righe } = useCarrello();
  const { segnala } = useNegozio();
  const q = quantita(righe, slug);

  if (q === 0) {
    return (
      <button
        type="button"
        className={`aggiungi${grande ? " aggiungi-grande" : ""}`}
        onClick={() => {
          aggiungi(slug);
          segnala(`${nome}: aggiunto al carrello`);
        }}
      >
        <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden>
          <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
        {grande ? "Aggiungi al carrello" : "Aggiungi"}
        {!grande && <span className="sr-only">: {nome}</span>}
      </button>
    );
  }

  return (
    <div className={`passo-q${grande ? " passo-q-grande" : ""}`} role="group" aria-label={`Quantità nel carrello: ${nome}`}>
      <button
        type="button"
        onClick={() => {
          imposta(slug, q - 1);
          segnala(q === 1 ? `${nome}: tolto dal carrello` : `${nome}: ${q - 1} nel carrello`);
        }}
        aria-label={q === 1 ? `Togli ${nome} dal carrello` : `Uno in meno: ${nome}`}
      >
        <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden>
          <path d="M4 10h12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </button>
      <output aria-live="off">{q}</output>
      <button
        type="button"
        disabled={q >= MAX_PEZZI}
        onClick={() => {
          aggiungi(slug);
          segnala(`${nome}: ${q + 1} nel carrello`);
        }}
        aria-label={`Uno in più: ${nome}`}
      >
        <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden>
          <path d="M10 4v12M4 10h12" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
}
