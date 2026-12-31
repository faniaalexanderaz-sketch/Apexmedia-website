"use client";
import { filmDa } from "@data/film";
import { RASSEGNE } from "@data/rassegne";
import { cartellone, nomeDaOggi } from "@/lib/insegna";
import { useCinema } from "../contesto";
import Locandina from "../Locandina";

export default function Rassegne() {
  const { apriBiglietti, adesso } = useCinema();
  const inSala = new Map(cartellone(adesso).map((c) => [c.film, c.spettacoli[0]]));
  return (
    <section className="rassegne" id="rassegne" aria-label="Le rassegne dell'inverno">
      {RASSEGNE.map((r) => (
        <article key={r.id} className={`rassegna rassegna-${r.id}`}>
          <h2 className="titolo">{r.titolo}</h2>
          {r.id === "muto" ? (
            <div className="bobina" aria-hidden>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="bobina-ombra" src="/img/bobina-ombra.webp" alt="" width={480} height={480} loading="lazy" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="bobina-metallo" src="/img/bobina-ritaglio-960.webp" srcSet="/img/bobina-ritaglio-480.webp 480w, /img/bobina-ritaglio-960.webp 960w" sizes="(max-width: 760px) 78vw, 40vw" alt="" width={960} height={961} loading="lazy" />
            </div>
          ) : (
            <div className="mazzo" aria-hidden>
              {r.film.map((id) => (
                <Locandina key={id} film={filmDa(id)} sizes="(max-width: 760px) 40vw, 16vw" muta />
              ))}
            </div>
          )}
          <div className="rassegna-testo">
            <p className="rassegna-quando">{r.quando}</p>
            <p className="testo">{r.testo}</p>
            <ul>
              {r.film.map((id) => {
                const f = filmDa(id), s = inSala.get(id);
                return (
                  <li key={id}>
                    <span>{f.titolo}</span>
                    {s ? (
                      <button className="link" onClick={() => apriBiglietti(s.id)}>
                        {nomeDaOggi(s.giorno, adesso)} {["oggi", "domani"].includes(nomeDaOggi(s.giorno, adesso)) ? "" : `${s.giorno.d} `}alle {s.ora}
                      </button>
                    ) : (
                      <span className="piccolo">torna più avanti</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </article>
      ))}
    </section>
  );
}
