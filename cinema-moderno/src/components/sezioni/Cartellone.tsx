"use client";
import { filmDa } from "@data/film";
import { cartellone, nomeDaOggi } from "@/lib/insegna";
import { useCinema } from "../contesto";
import Locandina from "../Locandina";

export default function Cartellone() {
  const { apriBiglietti, adesso } = useCinema();
  const film = cartellone(adesso);
  return (
    <section className="cartellone" id="cartellone" aria-labelledby="cartellone-titolo">
      <h2 className="titolo" id="cartellone-titolo">
        {film.length} film in due settimane
      </h2>
      <p className="testo">Tocca un orario sotto la locandina: scegli la poltrona dalla pianta e vedi com&apos;è lo schermo da lì.</p>
      <ul className="muro">
        {film.map(({ film: id, spettacoli }) => {
          const f = filmDa(id);
          return (
            <li key={id} className="appeso">
              <button className="appeso-foglio" onClick={() => apriBiglietti(spettacoli[0].id)} aria-label={`${f.titolo}: scegli il posto per il prossimo spettacolo`}>
                <Locandina film={f} sizes="(max-width: 760px) 46vw, 26vw" />
              </button>
              <h3>{f.titolo}</h3>
              <p className="appeso-dati">
                {f.regia}, {f.paese} {f.anno}
              </p>
              <ul className="appeso-orari">
                {spettacoli.slice(0, 2).map((s) => (
                  <li key={s.id}>
                    <button onClick={() => apriBiglietti(s.id)}>
                      {nomeDaOggi(s.giorno, adesso)} {["oggi", "domani"].includes(nomeDaOggi(s.giorno, adesso)) ? "" : `${s.giorno.d} `}
                      <b>{s.ora}</b>
                    </button>
                  </li>
                ))}
              </ul>
              <details>
                <summary>Di cosa parla</summary>
                <p>{f.sinossi}</p>
                <p>
                  {f.lingua}. {f.durata} minuti.
                </p>
              </details>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
