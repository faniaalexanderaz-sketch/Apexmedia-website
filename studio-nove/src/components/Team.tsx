"use client";

import Image from "next/image";
import { STYLIST } from "@data/stylist";
import { componi, prossimoPosto } from "@/lib/agenda";
import { useStato } from "./Stato";

export function Team() {
  const { ora, prenotazioni, pronto, apriCassetto, lunghezza } = useStato();
  const fasi = componi(["piega"], lunghezza).fasi;
  return (
    <section className="team" id="team" aria-labelledby="titolo-team">
      <h2 id="titolo-team" className="titolo">
        Chi trovi in salone
      </h2>
      <div className="team-gruppo">
        {STYLIST.map((s) => (
          <Image key={s.id} className={`team-foto team-foto--${s.id}`} src={s.foto} alt={s.alt} width={s.w} height={s.h} sizes="(max-width: 860px) 45vw, 460px" quality={70} />
        ))}
      </div>
      <ul className="team-nomi">
        {STYLIST.map((s) => {
          const posto = pronto && ora ? prossimoPosto(s.id, fasi, prenotazioni, ora) : null;
          const nome = s.nome.split(" ")[0];
          return (
            <li key={s.id}>
              <h3>{s.nome}</h3>
              <p>
                {s.ruolo}. {s.specialita}.
              </p>
              <p className="team-posto">Primo posto: {posto ? posto.testo : pronto && ora ? "agenda piena per tre settimane" : "controllo l’agenda"}</p>
              <button className="link" onClick={() => apriCassetto({ stylist: s.id })}>
                Prenota con {nome}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
