import Image from "next/image";
import type { CSSProperties } from "react";
import {
  APERTURA,
  CONDIZIONE_48,
  NOTA_FOTO,
  euro,
  pacchetto,
  risultatoDaMostrare,
  scadenzaTesto,
  type Prezzi,
  type Variante,
} from "@content/pacchetto-2027";

type Props = { v: Variante; p: Prezzi; prenota: string; lavori: string };

/**
 * 4.1 Apertura: continua l'annuncio. Un solo messaggio, il prezzo è la cosa più grande della pagina.
 * Tre versioni (fondo, persona, titolo) scelte dal parametro ?v= dell'annuncio.
 * Titolo e prezzo sono già nell'HTML; il movimento è solo CSS (pacchetto.css) e finisce in 1,8 secondi.
 * La persona è un'immagine illustrativa: non è un cliente, non ha nome, non dice nulla.
 */
export function Apertura({ v, p, prenota, lavori }: Props) {
  const a = APERTURA[v];
  const s = scadenzaTesto();
  const r = risultatoDaMostrare();
  return (
    <section className="p27-apertura" data-variante={v} data-hero aria-labelledby="p27-titolo">
      <div className="p27-raggi" aria-hidden="true" />
      <div className="p27-ap">
        <h1 id="p27-titolo" className="p27-titolo" data-lungo={a.lungo ? "" : undefined}>
          {a.titolo.map((riga, i) => (
            <span key={riga} className="p27-riga">
              <span style={{ "--i": i } as CSSProperties}>{riga}</span>{" "}
            </span>
          ))}
        </h1>

        <div className="p27-scena">
          <p className="p27-stella">
            <span>Online in</span>
            <strong>{pacchetto.oreOnline} ore</strong>
          </p>
          <figure className="p27-persona" style={{ "--forma": `${a.persona.width} / ${a.persona.height}` } as CSSProperties}>
            <Image
              src={a.persona.src}
              width={a.persona.width}
              height={a.persona.height}
              alt={a.persona.alt}
              priority
              sizes="(min-width: 1024px) 36vw, (min-width: 640px) 44vw, 62vw"
            />
            <figcaption>{NOTA_FOTO}</figcaption>
          </figure>
        </div>

        <div className="p27-banda-fondo" aria-hidden="true" />
        <p className="p27-nuovo" data-lungo={p.sito >= 1000 ? "" : undefined}>
          <strong>{euro(p.sito)}</strong>
        </p>
        {p.attiva && (
          <p className="p27-vecchio">
            invece di <s className="p27-barrato">{euro(p.sitoNormale)}</s>
          </p>
        )}
        <p className="p27-condizione">
          Con {pacchetto.mesi} mesi di gestione social. Online in {pacchetto.oreOnline} ore dal pagamento e dai materiali.
        </p>

        <div className="p27-tasti">
          <a href={prenota} className="p27-tasto" data-stile="pieno" data-track="click_cta" data-track-posizione="apertura">
            Prenota la videocall gratuita
          </a>
          <a href={lavori} className="p27-tasto" data-stile="bordo" data-track="guarda_lavori" data-track-posizione="apertura">
            Guarda i lavori
          </a>
        </div>

        <p className="p27-nota">
          Con {pacchetto.mesi} mesi di gestione social a {euro(p.gestione)} al mese. Online in {pacchetto.oreOnline} ore {CONDIZIONE_48}.
          {p.attiva ? ` Fino al ${s.breve}.` : ""}
        </p>

        {r && (
          <div className="p27-risultato">
            <p className="font-display text-[clamp(26px,1rem+2.6vw,56px)] uppercase leading-none">
              Le aziende che lavorano con noi hanno aumentato il fatturato del {r.percentuale}% {r.periodo}
            </p>
            <p className="mt-2 max-w-[70ch] text-[15px] font-medium leading-snug">
              Media su {r.numeroAziende} aziende. {r.fonte}. I risultati cambiano da un&apos;attività all&apos;altra.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
