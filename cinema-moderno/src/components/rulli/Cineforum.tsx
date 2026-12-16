"use client";
import { filmDa } from "@data/film";
import { CINEFORUM } from "@data/programma";
import { programma } from "@/lib/programma";
import { nomeMese } from "@/lib/tempo";
import { useAdesso, useCinema, useMontato } from "../contesto";
import IscrizioneSocio from "../Tessera";

export default function Cineforum() {
  const { apriBiglietti } = useCinema();
  const montato = useMontato();
  const adesso = useAdesso();
  const mercoledi = montato
    ? programma(undefined, 28)
        .flatMap((g) => g.spettacoli)
        .filter((s) => s.tipo === "cineforum" && s.inizio > adesso)
        .slice(0, 4)
    : [];

  return (
    <div className="rullo-dentro cineforum">
      <div className="cf-sinistra">
        <p className="etichetta" data-entra>
          Cineforum · dal 1972, con una pausa
        </p>
        <h2 className="titolo-l" data-entra>
          Il mercoledì
          <br />
          alle 21
        </h2>
        <p className="testo" data-entra>
          Un film scelto dai soci, 5 € per tutti, e dopo i titoli di coda si resta seduti: Giorgio Ravera apre la discussione, poi parla chi vuole. Si finisce quando l&apos;ultimo ha detto la sua, di solito verso le 23:40.
        </p>
        <ol className="cf-date" data-entra>
          {(mercoledi.length ? mercoledi : CINEFORUM.map((id) => ({ id, film: id, giorno: null }))).map((s) => {
            const f = filmDa(s.film);
            return (
              <li key={s.id}>
                {s.giorno ? (
                  <button className="cf-riga" onClick={() => apriBiglietti(s.id)}>
                    <span className="ora">
                      {s.giorno.d} {nomeMese(s.giorno)}
                    </span>
                    <span>{f.titolo}</span>
                    <span className="sp-tipo">5 € · posto</span>
                  </button>
                ) : (
                  <span className="cf-riga">{f.titolo}</span>
                )}
              </li>
            );
          })}
        </ol>
      </div>
      <div className="cf-destra" data-entra data-scorre>
        <IscrizioneSocio />
      </div>
    </div>
  );
}
