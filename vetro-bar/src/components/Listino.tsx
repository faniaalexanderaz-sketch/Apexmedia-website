import { RITAGLI } from "@data/foto";
import { MENU, type Scheda, type Voce } from "@data/menu";
import { TESTI } from "@data/testi";
import { euro } from "./Hero";
import { Quiz } from "./Quiz";
import { Ritaglio } from "./Ritaglio";

const scheda = (id: string) => MENU.find((m) => m.id === id)!;

function Voci({ voci, className = "" }: { voci: Voce[]; className?: string }) {
  return (
    <ul className={`voci ${className}`}>
      {voci.map((v) => (
        <li key={v.nome} className="voce">
          <span className="voce-nome">{v.nome}</span>
          <span className="voce-prezzo">{euro(v.prezzo)}</span>
          {v.nota && <span className="voce-nota">{v.nota}</span>}
        </li>
      ))}
    </ul>
  );
}

function Testa({ s, id }: { s: Scheda; id?: string }) {
  return (
    <header className="foglio-testa">
      <h3 className="foglio-titolo" id={id}>{s.nome}</h3>
      <p className="foglio-quando">{s.quando}</p>
    </header>
  );
}

/** Una scheda chiusa che si apre: elemento nativo, funziona anche senza script. */
function Altro({ titolo, schede }: { titolo: string; schede: Scheda[] }) {
  return (
    <details className="altro">
      <summary>{titolo}</summary>
      <div className="altro-dentro">
        {schede.map((s) => (
          <div key={s.id} className="altro-scheda">
            <Testa s={s} />
            <Voci voci={s.voci} />
            {s.piede && <p className="foglio-piede">{s.piede}</p>}
          </div>
        ))}
      </div>
    </details>
  );
}

/**
 * Il listino. Di giorno: colazione, pranzo, aperitivo, con cornetto, insalatona e spritz ritagliati in mezzo alle righe.
 * Di notte: i cocktail, quelli della casa in grande, con coppa e highball. Il resto è in una scheda che si apre.
 */
export function Listino() {
  const colazione = scheda("colazione");
  const pranzo = scheda("pranzo");
  const aperitivo = scheda("aperitivo");
  const cocktail = scheda("cocktail");
  const bottiglie = scheda("bottiglie");
  const firme = cocktail.voci.filter((v) => v.firma);
  const classici = cocktail.voci.filter((v) => !v.firma);

  return (
    <>
      {/* ---------- GIORNO ---------- */}
      <section className="listino g" id="listino" aria-labelledby="listino-titolo">
        <div className="foglio foglio-colazione">
          <h2 id="listino-titolo" className="titolo-sezione">{TESTI.menu.titolo.giorno}</h2>
          <Ritaglio r={RITAGLI.cornetto} className="rit-cornetto" sizes="(max-width: 899px) 70vw, 38vw" deriva />
          <div className="foglio-corpo">
            <Testa s={colazione} />
            <Voci voci={colazione.voci} className="voci-due" />
            {colazione.piede && <p className="foglio-piede">{colazione.piede}</p>}
          </div>
        </div>

        <div className="foglio foglio-pranzo">
          <Ritaglio r={RITAGLI.insalatona} className="rit-insalatona" sizes="(max-width: 899px) 88vw, 48vw" deriva />
          <div className="foglio-corpo">
            <Testa s={pranzo} />
            <Voci voci={pranzo.voci} />
          </div>
        </div>

        <div className="foglio foglio-aperitivo">
          <Ritaglio r={RITAGLI.spritz} className="rit-spritz" sizes="(max-width: 899px) 52vw, 26vw" deriva />
          <div className="foglio-corpo">
            <Testa s={aperitivo} />
            <Voci voci={aperitivo.voci} />
            {aperitivo.piede && <p className="foglio-piede">{aperitivo.piede}</p>}
          </div>
        </div>

        <Altro titolo="Dalle 18: cocktail e bottiglie" schede={[cocktail, bottiglie]} />
      </section>

      {/* ---------- NOTTE ---------- */}
      <section className="listino listino-notte n" id="cocktail" aria-labelledby="cocktail-titolo">
        <Ritaglio r={RITAGLI.coppa} className="rit-coppa" sizes="(max-width: 899px) 50vw, 26vw" deriva />
        <div className="cocktail-testa">
          <h2 id="cocktail-titolo" className="titolo-sezione">{TESTI.menu.titolo.notte}</h2>
          <p className="foglio-quando">{cocktail.quando}</p>
        </div>

        <ul className="firme" aria-label="I cocktail della casa">
          {firme.map((v) => (
            <li key={v.nome} className="firma">
              <span className="firma-nome">{v.nome}</span>
              <span className="firma-prezzo">{euro(v.prezzo)}</span>
              {v.nota && <span className="firma-nota">{v.nota}</span>}
            </li>
          ))}
        </ul>

        <div className="classici">
          <Ritaglio r={RITAGLI.highball} className="rit-highball" sizes="(max-width: 899px) 40vw, 20vw" deriva />
          <div className="classici-corpo">
            <h3 className="foglio-titolo">I classici</h3>
            <Voci voci={classici} />
            {cocktail.piede && <p className="foglio-piede">{cocktail.piede}</p>}
          </div>
        </div>

        <Quiz />
        <Altro titolo="Di giorno: colazione, pranzo, aperitivo" schede={[colazione, pranzo, aperitivo]} />
      </section>
    </>
  );
}
