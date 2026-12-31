"use client";
import { filmDa } from "@data/film";
import { ETICHETTA } from "@data/programma";
import { programma, type Giornata } from "@/lib/programma";
import { nomeDaOggi } from "@/lib/insegna";
import { nomeMese, oggiRoma } from "@/lib/tempo";
import { useCinema } from "../contesto";

function Giorni({ giorni }: { giorni: Giornata[] }) {
  const { apriBiglietti, adesso } = useCinema();
  return (
    <ol className="giorni">
      {giorni.map((g) => (
        <li key={g.giorno.iso}>
          <h3>
            <strong>{g.giorno.d}</strong>
            <span>
              {nomeDaOggi(g.giorno, adesso)}
              <br />
              {nomeMese(g.giorno)}
            </span>
          </h3>
          <div>
            {g.nota && <p className="giorni-nota">{g.nota}</p>}
            <ul>
              {g.spettacoli.map((s) => {
                const passato = s.inizio <= adesso;
                return (
                  <li key={s.id}>
                    <button className="spettacolo" onClick={() => apriBiglietti(s.id)} disabled={passato}>
                      <span className="ora">{s.ora}</span>
                      <span className="sp-titolo">{filmDa(s.film).titolo}</span>
                      <span className="sp-tipo">{passato ? "Già iniziato" : ETICHETTA[s.tipo]}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function Programma() {
  const { adesso } = useCinema();
  const giorni = programma(oggiRoma(new Date(adesso)));
  return (
    <section className="programma" id="programma" aria-labelledby="programma-titolo">
      <div className="striscia" aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element -- ritaglio WebP già pronto */}
        <img src="/img/pellicola-striscia-1400.webp" srcSet="/img/pellicola-striscia-1400.webp 1400w, /img/pellicola-striscia-2800.webp 2800w" sizes="(max-width: 760px) 230vw, 116vw" alt="" width={2800} height={473} loading="lazy" />
      </div>
      <div className="programma-testa">
        <h2 className="titolo" id="programma-titolo">
          Giorno per giorno
        </h2>
        <p className="testo">Il film parte all&apos;ora scritta, senza pubblicità. Martedì e giovedì alle 9:30 la sala è delle scuole.</p>
      </div>
      <div className="programma-giorni">
        <Giorni giorni={giorni.slice(0, 7)} />
        <details className="altri-giorni">
          <summary>La settimana dopo</summary>
          <Giorni giorni={giorni.slice(7)} />
        </details>
      </div>
    </section>
  );
}
