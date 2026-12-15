import { TECNICHE_ARTICOLO } from "@data/contenuti";
import { Folio, Foto, Titolo } from "./Tipo";

const MISURE: Record<string, [number, number]> = {
  balayage: [1200, 801],
  shatush: [1200, 798],
  babylights: [380, 640],
  pieno: [1200, 700],
};

export function Colore() {
  return (
    <section className="pagina colore" id="colore" aria-labelledby="titolo-colore">
      <Folio rubrica="Colore" pagina={6} />
      <header className="colore-apertura">
        <p className="etichetta">Il servizio di questo numero</p>
        <Titolo id="titolo-colore" className="titolo--xxl" parti={["Quattro modi di dire ", { em: "luce." }]} />
        <p className="colore-sommario">
          Balayage, shatush, babylights o colore pieno non sono mode: sono quattro risposte diverse a una domanda sola, cioè dove deve cadere la luce sui tuoi capelli.
          Qui sotto le spieghiamo con una frase ciascuna. Il resto lo decidiamo allo specchio.
        </p>
      </header>

      <div className="articolo">
        {TECNICHE_ARTICOLO.map((t, i) => (
          <article className={`tecnica tecnica--${t.id}`} key={t.id} aria-labelledby={`tec-${t.id}`}>
            <Foto
              src={t.foto}
              alt={t.alt}
              w={MISURE[t.id][0]}
              h={MISURE[t.id][1]}
              className="tecnica-foto"
              sizes={i === 0 || t.id === "pieno" ? "(max-width: 760px) 100vw, 58vw" : "(max-width: 760px) 100vw, 40vw"}
              posizione={t.id === "shatush" ? "50% 60%" : undefined}
            />
            <div className="tecnica-testo">
              <h3 id={`tec-${t.id}`} className="tecnica-nome">
                {t.nome}
              </h3>
              <p className="tecnica-frase">{t.frase}</p>
              <p className="tecnica-tempo">
                <span className="etichetta">In salone</span> {t.tempo}
              </p>
            </div>
            {t.id === "balayage" && (
              <span className="adesivo adesivo--acido" aria-hidden="true">
                senza
                <br />
                ammoniaca
              </span>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
