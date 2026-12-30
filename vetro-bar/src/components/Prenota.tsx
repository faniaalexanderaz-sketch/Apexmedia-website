import Image from "next/image";
import { AMBIENTI, FOTO_PRENOTA } from "@data/foto";
import { MENU } from "@data/menu";
import { APERITIVO, PACCHETTI, PRIVE } from "@data/prenota";
import { TESTI } from "@data/testi";
import { TastoTavolo } from "./Azioni";
import { euro } from "./Hero";

const CONSOLE = AMBIENTI.find((a) => a.id === "console")!;
const BOTTIGLIE = MENU.find((m) => m.id === "bottiglie")!;

/** Di giorno si prenota il tavolo dell'aperitivo; di notte il tavolo o il privé, con le bottiglie. */
export function Prenota() {
  const minimo = Math.min(...PACCHETTI.map((p) => p.prezzo));
  return (
    <>
      <section className="prenota g" id="prenota" aria-labelledby="prenota-titolo">
        <figure className="prenota-foto">
          <Image src={FOTO_PRENOTA.giorno.src} alt={FOTO_PRENOTA.giorno.alt} width={1000} height={1250} sizes="(max-width: 899px) 100vw, 40vw" quality={62} />
        </figure>
        <div className="prenota-testo">
          <p className="fatto">{APERITIVO.quando} · {APERITIVO.orario}</p>
          <h2 id="prenota-titolo" className="titolo-sezione">{TESTI.prenota.titolo.giorno}</h2>
          <p>{APERITIVO.testo}</p>
          <p className="prenota-prezzo"><b>0 €</b> per prenotare · da {APERITIVO.persone.min} a {APERITIVO.persone.max} persone</p>
          <TastoTavolo tipo="aperitivo" className="btn btn-azione btn-grande">Prenota un tavolo</TastoTavolo>
          <p className="prenota-altro">
            Venerdì e sabato, dalle 23:{" "}
            <TastoTavolo tipo="serata" className="link link-tasto">tavolo o privé per la serata, da {minimo} €</TastoTavolo>
          </p>
        </div>
      </section>

      <section className="tavoli n" id="tavoli" aria-labelledby="tavoli-titolo">
        <div className="tavoli-testa">
          <p className="fatto">{PRIVE.quando} · {PRIVE.orario}</p>
          <h2 id="tavoli-titolo" className="titolo-sezione">{TESTI.prenota.titolo.notte}</h2>
          <p>{PRIVE.testo}</p>
        </div>
        <ul className="pacchetti-elenco">
          {PACCHETTI.map((p) => (
            <li key={p.id} className="pacchetto-riga">
              <span className="pacchetto-riga-nome">{p.nome}</span>
              <span className="pacchetto-riga-prezzo">{p.prezzo} €</span>
              <span className="pacchetto-riga-cosa">{p.cosa}</span>
              <span className="pacchetto-riga-persone">Fino a {p.persone} persone, ingresso compreso</span>
            </li>
          ))}
        </ul>
        <div className="tavoli-azione">
          <TastoTavolo tipo="serata" className="btn btn-azione btn-grande">Prenota un tavolo</TastoTavolo>
          <p className="prenota-altro">
            Solo l&apos;aperitivo, dalle 18?{" "}
            <TastoTavolo tipo="aperitivo" className="link link-tasto">Il tavolo si prenota gratis</TastoTavolo>
          </p>
        </div>
        <figure className="tavoli-foto">
          <Image src={CONSOLE.foto.notte.src} alt={CONSOLE.foto.notte.alt} width={1400} height={1050} sizes="(max-width: 899px) 100vw, 44vw" quality={62} />
          <figcaption><b>{CONSOLE.nome}.</b> {CONSOLE.didascalia.notte}</figcaption>
        </figure>
        <div className="bottiglie">
          <h3 className="foglio-titolo">{BOTTIGLIE.nome}</h3>
          <p className="foglio-quando">{BOTTIGLIE.quando}</p>
          <ul className="voci">
            {BOTTIGLIE.voci.map((v) => (
              <li key={v.nome} className="voce">
                <span className="voce-nome">{v.nome}</span>
                <span className="voce-prezzo">{euro(v.prezzo)}</span>
              </li>
            ))}
          </ul>
          {BOTTIGLIE.piede && <p className="foglio-piede">{BOTTIGLIE.piede}</p>}
        </div>
      </section>
    </>
  );
}
