"use client";
import { filmDa } from "@data/film";
import { programma } from "@/lib/programma";
import { nomeMese, oggiRoma } from "@/lib/tempo";
import { useCinema } from "../contesto";
import Foto from "../Foto";
import IscrizioneSocio from "../Tessera";

export default function Cineforum() {
  const { apriBiglietti, adesso } = useCinema();
  const mercoledi = programma(oggiRoma(new Date(adesso)), 28)
    .flatMap((g) => g.spettacoli)
    .filter((s) => s.tipo === "cineforum" && s.inizio > adesso)
    .slice(0, 4);
  // la biglietteria vende i prossimi 14 giorni
  const limite = adesso + 13 * 86400000;
  return (
    <section className="cineforum" id="cineforum" aria-labelledby="cineforum-titolo">
      <Foto className="cineforum-foto" nome="pubblico" alt="Spettatori di spalle durante una proiezione, nel buio della sala" sizes="100vw" fuoco="50% 60%" />
      <h2 className="titolo" id="cineforum-titolo">
        Il mercoledì si resta a parlarne
      </h2>
      <div className="cineforum-testo">
        <p className="testo">
          Alle 21 un film scelto dai soci, 5 € per tutti. Dopo i titoli di coda Giorgio Ravera apre la discussione, poi parla chi vuole. Di solito si esce verso le 23:40.
        </p>
        <ol className="cf-date">
          {mercoledi.map((s) => (
            <li key={s.id}>
              <span className="ora">
                {s.giorno.d} {nomeMese(s.giorno)}
              </span>
              <span className="sp-titolo">{filmDa(s.film).titolo}</span>
              {s.inizio < limite ? (
                <button className="link" onClick={() => apriBiglietti(s.id)}>
                  Scegli il posto
                </button>
              ) : (
                <span className="piccolo">in vendita 14 giorni prima</span>
              )}
            </li>
          ))}
        </ol>
      </div>
      <IscrizioneSocio />
    </section>
  );
}
