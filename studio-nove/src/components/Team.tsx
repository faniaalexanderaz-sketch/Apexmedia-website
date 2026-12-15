"use client";

import { STYLIST } from "@data/stylist";
import { componi, prossimoPosto } from "@/lib/agenda";
import { useStato } from "./Stato";
import { Folio, Foto, Titolo } from "./Tipo";

export function Team() {
  const { ora, prenotazioni, pronto, apriCassetto, lunghezza } = useStato();
  const fasi = componi(["piega"], lunghezza).fasi;
  return (
    <section className="pagina team" id="team" aria-labelledby="titolo-team">
      <Folio rubrica="Persone" pagina={10} />
      <header className="team-apertura">
        <Titolo id="titolo-team" className="titolo--xxl" parti={["Tre paia di ", { em: "mani." }]} />
        <p className="occhiello">Una colorista, un tagliatore, una che fa il pastello e le spose. Scegli tu o lascia scegliere all&apos;agenda.</p>
      </header>
      <div className="team-pagine">
        {STYLIST.map((s, i) => {
          const posto = pronto && ora ? prossimoPosto(s.id, fasi, prenotazioni, ora) : null;
          const [w, h] = s.id === "marco" ? [1200, 1553] : [1200, 1800];
          return (
            <article className={`persona persona--${i + 1}`} key={s.id} aria-labelledby={`p-${s.id}`}>
              <Foto src={s.foto} alt={s.alt} w={w} h={h} className="persona-foto" sizes="(max-width: 760px) 100vw, 40vw" />
              <div className="persona-testo">
                <p className="etichetta">{s.ruolo}</p>
                <h3 className="persona-nome" id={`p-${s.id}`}>
                  {s.nome.split(" ")[0]} <em>{s.nome.split(" ")[1]}</em>
                </h3>
                <blockquote className="persona-citazione">
                  <p>“{s.citazione}”</p>
                </blockquote>
                <p className="persona-spec">{s.specialita}</p>
                <p className="persona-posto">
                  <span className="etichetta">Posto libero più vicino</span>
                  <span>{posto ? posto.testo : pronto ? "agenda piena per tre settimane" : "…"}</span>
                </p>
                <button className="bottone bottone--linea" onClick={() => apriCassetto({ stylist: s.id })}>
                  Prenota con {s.nome.split(" ")[0]}
                </button>
              </div>
              {s.id === "irene" && (
                <span className="adesivo adesivo--lavanda" aria-hidden="true">
                  pastello
                  <br />e spose
                </span>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
