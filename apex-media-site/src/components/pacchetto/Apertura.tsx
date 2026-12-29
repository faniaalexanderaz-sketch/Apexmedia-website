import Image from "next/image";
import type { CSSProperties } from "react";
import {
  ADESIVI,
  APERTURA,
  CONDIZIONE_48_BREVE,
  GRAFICO_APERTURA,
  LAVORI,
  NOTA_FOTO,
  NOTIFICHE,
  euro,
  pacchetto,
  risultatoDaMostrare,
  type Prezzi,
  type Variante,
} from "@content/pacchetto-2027";

type Props = { v: Variante; p: Prezzi; prenota: string; lavori: string };

/* Il grafico dell'apertura: area 100 × 60, barre alte fino a 60. La linea passa poco sopra le barre
   e l'ultima parte esce dal bordo della finestra con la punta della freccia. */
const ALTO = 60;
const barre = GRAFICO_APERTURA.barre;
const punti = barre.map((h, i) => [((i + 0.5) / barre.length) * 100, ALTO - h * 0.6 - 6] as const);
const PUNTA = [109, -13] as const;
const linea = [...punti, PUNTA].map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
const ultimo = punti[punti.length - 1];
const angolo = (Math.atan2(PUNTA[1] - ultimo[1], PUNTA[0] - ultimo[0]) * 180) / Math.PI;

/**
 * 1. Apertura: in tre secondi si vedono i nostri siti, un grafico che sale, i social, il prezzo e il bottone.
 * Tre versioni (fondo, persona, titolo) scelte dal parametro ?v= dell'annuncio.
 * Titolo e prezzo sono fermi e visibili dal primo istante; la composizione attorno alla persona si monta
 * in meno di due secondi (solo CSS, solo transform e opacity) e poi restano in movimento soltanto le pagine
 * dei siti, che scorrono piano dentro le loro schermate.
 * La persona è un'immagine illustrativa: non è un cliente, non ha nome, non dice nulla.
 */
export function Apertura({ v, p, prenota, lavori }: Props) {
  const a = APERTURA[v];
  const r = risultatoDaMostrare();
  return (
    <section className="p27-apertura" data-variante={v} data-hero aria-labelledby="p27-titolo">
      <div className="p27-raggi" aria-hidden="true" />
      <div className="p27-ap">
        <h1 id="p27-titolo" className="p27-titolo" data-lungo={a.lungo ? "" : undefined}>
          {a.titolo.map((riga) => (
            <span key={riga.join(" ")} className="p27-riga">
              {riga.map((pezzo) => (
                <span key={pezzo}>{pezzo} </span>
              ))}
            </span>
          ))}
        </h1>

        <div className="p27-scena">
          {/* A) Siti veri, dietro la persona */}
          {LAVORI.map((l, i) => (
            <div key={l.slug} className="p27-sito" data-n={i} aria-hidden="true">
              <span className="p27-sito-barra">{l.dominio}</span>
              <span className="p27-sito-vista">
                <Image
                  src={l.apertura.src}
                  width={l.apertura.width}
                  height={l.apertura.height}
                  alt=""
                  sizes="(min-width: 1024px) 26vw, (min-width: 640px) 40vw, 49vw"
                  loading="eager"
                  // Dietro la persona: partono subito ma lasciano passare prima la foto (è lei l'immagine principale)
                  fetchPriority="low"
                  draggable={false}
                  style={{ "--durata": `${28 + i * 7}s` } as CSSProperties}
                />
              </span>
            </div>
          ))}

          <figure className="p27-persona" style={{ "--forma": `${a.persona.width} / ${a.persona.height}` } as CSSProperties}>
            <Image
              src={a.persona.src}
              width={a.persona.width}
              height={a.persona.height}
              alt={a.persona.alt}
              priority
              sizes="(min-width: 1024px) 30vw, (min-width: 640px) 42vw, 50vw"
            />
            <figcaption>{NOTA_FOTO}</figcaption>
          </figure>

          {/* B) Grafico che sale, davanti */}
          <div className="p27-grafico" aria-hidden="true">
            <p className="p27-grafico-testa">
              <b>{GRAFICO_APERTURA.titolo}</b>
              <span>{GRAFICO_APERTURA.etichetta}</span>
            </p>
            <div className="p27-grafico-area">
              <div className="p27-barre">
                {barre.map((h, i) => (
                  <i key={i} style={{ "--h": h / 100, "--i": i } as CSSProperties} />
                ))}
              </div>
              <div className="p27-traccia">
                <svg viewBox="0 -20 114 80" preserveAspectRatio="none" focusable="false">
                  <polyline points={linea} />
                  <polygon points="0,-5 9,0 0,5" transform={`translate(${PUNTA[0]} ${PUNTA[1]}) rotate(${angolo.toFixed(1)}) translate(-5 0)`} />
                </svg>
              </div>
            </div>
            <p className="p27-grafico-avviso">{GRAFICO_APERTURA.avviso}</p>
          </div>

          {/* C) Due notifiche di esempio */}
          {NOTIFICHE.map((n, i) => (
            <p key={n.testo} className="p27-notifica" data-n={i} aria-hidden="true">
              <i />
              <span>{n.testo}</span>
              <small>{n.avviso}</small>
            </p>
          ))}

          {/* D) Loghi dei social: file ufficiali dentro un adesivo bianco */}
          {ADESIVI.map((l, i) => (
            <span key={l.id} className="p27-adesivo" data-n={i} data-logo={l.id} style={{ "--forma": `${l.width} / ${l.height}` } as CSSProperties}>
              {/* eslint-disable-next-line @next/next/no-img-element -- SVG ufficiale, servito così com'è */}
              <img src={l.file} width={l.width} height={l.height} alt={l.nome} decoding="async" draggable={false} />
            </span>
          ))}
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

        <div className="p27-tasti">
          <a href={prenota} className="p27-tasto" data-stile="pieno" data-track="click_cta" data-track-posizione="apertura">
            Prenota la videocall gratuita
          </a>
          <a href={lavori} className="p27-tasto" data-stile="bordo" data-track="guarda_lavori" data-track-posizione="apertura">
            Guarda i lavori
          </a>
        </div>

        <p className="p27-nota">
          Con {pacchetto.mesi} mesi di gestione social a {euro(p.gestione)} al mese. Online in {pacchetto.oreOnline} ore {CONDIZIONE_48_BREVE}.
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
