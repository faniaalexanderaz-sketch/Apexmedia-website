"use client";

import Link from "next/link";
import { statoApertura } from "@/lib/orari";
import { CATEGORIE, euro, SPEDIZIONE } from "@/lib/negozio";
import { Croce } from "./Croce";
import { useCarrello } from "./negozio/carrello";
import { useNegozio } from "./negozio/ContestoNegozio";
import { BottonePrenota } from "./prenota/BottonePrenota";
import { useOra } from "./useOra";

export function StatoApertura({ className = "" }: { className?: string }) {
  const ora = useOra();
  if (!ora) return <span className={`stato stato-vuoto ${className}`} aria-hidden />;
  const s = statoApertura(ora);
  return (
    <Link href="/#orari" className={`stato ${s.aperta ? "stato-aperta" : "stato-chiusa"} ${className}`}>
      <span className="stato-punto" aria-hidden />
      <span className="stato-titolo">{s.titolo}</span>
      <span className="stato-dettaglio">{s.dettaglio}</span>
    </Link>
  );
}

function BottoneCarrello() {
  const { pezzi, subtotale } = useCarrello();
  const { apri } = useNegozio();
  return (
    <button type="button" className="tasto-carrello" aria-haspopup="dialog" onClick={(e) => apri(e.currentTarget)}>
      <svg viewBox="0 0 28 28" width="26" height="26" aria-hidden>
        <path
          d="M3 5h3.2l2.6 13.2h13.4L25 9H8"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="11" cy="23" r="1.8" fill="currentColor" />
        <circle cx="20" cy="23" r="1.8" fill="currentColor" />
      </svg>
      <span className="tasto-carrello-testo">{pezzi ? euro(subtotale) : "Carrello"}</span>
      {pezzi > 0 && (
        <span className="contatore" key={pezzi}>
          {pezzi}
        </span>
      )}
      <span className="sr-only">{pezzi ? `: ${pezzi} ${pezzi === 1 ? "prodotto" : "prodotti"}` : ", vuoto"}</span>
    </button>
  );
}

export function Testata({ cerca = "" }: { cerca?: string }) {
  return (
    <header className="testata">
      <div className="barra-promo">
        <p>
          <span>Spedizione gratis da {euro(SPEDIZIONE.gratisDa)}</span>
          <span className="solo-desk">Ritiro in farmacia in 2 ore</span>
          <span className="solo-desk">Un farmacista risponde al telefono</span>
        </p>
        <StatoApertura className="barra-stato" />
      </div>
      <div className="testata-riga">
        <Link href="/" className="marchio">
          <Croce size={26} className="marchio-croce" />
          <span className="marchio-nome">
            San Rocco
            <small>Farmacia · Alessandria</small>
          </span>
        </Link>
        <form action="/negozio" className="cerca" role="search">
          <label htmlFor="cerca" className="sr-only">
            Cerca un prodotto
          </label>
          <input
            id="cerca"
            name="q"
            type="search"
            placeholder="Cerca vitamina C, termometro…"
            defaultValue={cerca}
            autoComplete="off"
          />
          <button type="submit" aria-label="Cerca">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
              <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="M15.5 15.5 21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </form>
        <BottonePrenota className="prenota-testata">Prenota un servizio</BottonePrenota>
        <BottoneCarrello />
      </div>
      <nav aria-label="Reparti" className="reparti">
        <ul>
          <li>
            <Link href="/negozio?cat=offerte" className="reparto-offerte">
              Offerte
            </Link>
          </li>
          {CATEGORIE.map((c) => (
            <li key={c.id}>
              <Link href={`/negozio?cat=${c.id}`}>{c.nome}</Link>
            </li>
          ))}
          <li>
            <Link href="/#servizi">Servizi in farmacia</Link>
          </li>
        </ul>
      </nav>
    </header>
  );
}
