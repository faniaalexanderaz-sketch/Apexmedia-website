import { RITAGLI } from "@data/foto";
import { LOCALE } from "@data/locale";
import { MENU } from "@data/menu";
import { TESTI } from "@data/testi";
import type { Serata } from "@/lib/serate";
import { dataBreve } from "@/lib/tempo";
import { TastoLista, TastoTavolo } from "./Azioni";
import { StatoLive } from "./Header";
import { Manifesto } from "./Manifesto";
import { Ritaglio } from "./Ritaglio";

const T = TESTI.hero;
export const euro = (n: number) => n.toLocaleString("it-IT", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }) + " €";
const prezzo = (scheda: string, inizio: string) => MENU.find((m) => m.id === scheda)?.voci.find((v) => v.nome.startsWith(inizio))?.prezzo ?? 0;

/**
 * Apertura: un bicchiere solo, grande, appoggiato sul banco. Dietro, un disco pieno: il sole di giorno,
 * la lampada di notte. L'interruttore scambia tazza e negroni, titolo, prezzi e tasto.
 */
export function Hero({ serate }: { serate: Serata[] }) {
  const prossima = serate[0];
  return (
    <section className="apertura" aria-labelledby="apertura-titolo">
      <div className="apertura-cielo">
        <div className="apertura-testo">
          <StatoLive className="stato-apertura" />
          <h1 id="apertura-titolo" className="apertura-titolo">
            <span className="g"><Manifesto righe={T.titolo.giorno} /></span>
            <span className="n"><Manifesto righe={T.titolo.notte} /></span>
          </h1>
        </div>
        <div className="scena">
          <span className="disco g" aria-hidden="true" />
          <span className="disco n" aria-hidden="true" />
          <Ritaglio r={RITAGLI.cappuccino} className="scena-tazza g" sizes="(max-width: 899px) 88vw, 46vw" subito />
          <Ritaglio r={RITAGLI.cornetto} className="scena-cornetto g" sizes="(max-width: 899px) 50vw, 24vw" subito />
          <Ritaglio r={RITAGLI.negroni} className="scena-negroni n" sizes="(max-width: 899px) 66vw, 36vw" subito />
        </div>
      </div>

      <div className="apertura-banco">
        <div className="banco-fatti">
          <p className="banco-prezzi g">
            <span>Cappuccino <b>{euro(prezzo("colazione", "Cappuccino"))}</b></span>
            <span>Cornetto <b>{euro(prezzo("colazione", "Cornetto"))}</b></span>
            <span>Spritz <b>{euro(prezzo("aperitivo", "Spritz"))}</b></span>
          </p>
          <p className="banco-prezzi n">
            <span>In lista <b>{prossima ? euro(prossima.prezzo) : "10 €"}</b> con un drink</span>
            {prossima && <span>Prossima: <b>{prossima.stasera ? "stasera" : dataBreve(prossima.data)}</b>, {prossima.nome}</span>}
          </p>
          <p className="banco-testo">
            <span className="g">{T.testo.giorno}</span>
            <span className="n">{T.testo.notte}</span>
          </p>
        </div>
        <div className="banco-azioni">
          <TastoTavolo tipo="aperitivo" className="btn btn-azione btn-grande g">{T.cta.giorno}</TastoTavolo>
          <TastoLista className="btn btn-azione btn-grande n">{T.cta.notte}</TastoLista>
          <a className="link g" href="#listino">{T.secondario.giorno}</a>
          <a className="link n" href="#serate">{T.secondario.notte}</a>
        </div>
        <p className="banco-via">{LOCALE.via}, {LOCALE.citta}</p>
      </div>
    </section>
  );
}
