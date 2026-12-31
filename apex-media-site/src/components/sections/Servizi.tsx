"use client";

import Image from "next/image";
import { useState } from "react";
import { Container } from "@/components/ui/Container";
import { ExternalIcon, PlusIcon } from "@/components/ui/Icons";
import { SERVIZI, type Servizio } from "@/data/servizi-home";
import { portfolio } from "@/data/portfolio";
import { segnaEsigenze } from "@/lib/esigenza";

function Esempio({ s }: { s: Servizio }) {
  const p = s.esempio && portfolio.find((x) => x.slug === s.esempio!.slug);
  return (
    <>
      {p && s.esempio && (
        <a
          href={p.url}
          target="_blank"
          rel="noopener noreferrer"
          className={s.esempio.telefono ? "sv-foto sv-foto-tel" : "sv-foto"}
          data-track="click_portfolio"
          data-track-cliente={p.name}
          data-track-azione={`servizi-${s.id}`}
        >
          <Image
            src={s.esempio.telefono ? p.shots.mobile.src : p.shots.desktop.src}
            width={s.esempio.telefono ? 640 : 1600}
            height={s.esempio.telefono ? 1385 : 1000}
            alt=""
            sizes={s.esempio.telefono ? "240px" : "(min-width: 1024px) 40vw, 90vw"}
          />
          <span>
            <strong>{p.name}.</strong> {s.esempio.cosa} <span className="sv-apri">Apri il sito</span> <ExternalIcon className="inline" />
          </span>
        </a>
      )}
      <a href="#videochiamata" onClick={() => segnaEsigenze([s.esigenza])} className={p ? "sv-prenota" : "sv-prenota sv-prenota-solo"} data-track="click_cta" data-track-posizione={`servizi-${s.id}`}>
        Prenota la videochiamata
      </a>
    </>
  );
}

/** Servizi: un elenco grande, riga per riga. Passando sopra (o toccando) si apre un esempio vero. */
export function Servizi() {
  const [aperto, setAperto] = useState(0);
  return (
    <section id="servizi" className="sez bg-carta" data-section="servizi" aria-labelledby="servizi-titolo">
      <Container>
        <h2 id="servizi-titolo" className="h-display titolo">
          Cosa facciamo
        </h2>
        <ul role="list" className="sv">
          {SERVIZI.map((s, i) => (
            <li key={s.id} data-aperto={i === aperto || undefined} onPointerEnter={(e) => e.pointerType === "mouse" && setAperto(i)}>
              <h3>
                <button type="button" className="sv-riga" aria-expanded={i === aperto} aria-controls={`sv-${s.id}`} onClick={() => setAperto(i === aperto && !window.matchMedia("(min-width: 1024px)").matches ? -1 : i)}>
                  <span className="h-display sv-nome">{s.nome}</span>
                  <PlusIcon className="sv-segno" />
                  <span className="sv-testo">{s.testo}</span>
                  {s.prezzo && (
                    <span className="sv-prezzo">
                      a partire da <strong>{s.prezzo}</strong>
                    </span>
                  )}
                </button>
              </h3>
              <div id={`sv-${s.id}`} className="sv-esempio" hidden={i !== aperto}>
                <Esempio s={s} />
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
