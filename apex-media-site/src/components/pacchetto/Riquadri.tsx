import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { POST_SOCIAL, riquadri, TESTO_BOTTONE, type Prezzi } from "@content/pacchetto-2027";
import { Segnaposto } from "./Segnaposto";

type Voce = { nome: string; voci: string[]; prezzo: string; invece: string; dopo: string };

function Corpo({ r }: { r: Voce }) {
  return (
    <>
      <ul role="list" className="p27-riq-voci">
        {r.voci.map((v) => (
          <li key={v}>{v}</li>
        ))}
      </ul>
      <p className="p27-riq-prezzo">
        <strong>{r.prezzo}</strong>
        {r.invece && (
          <span>
            invece di <s className="p27-barrato">{r.invece}</s>
          </span>
        )}
        {r.dopo && <span>{r.dopo}</span>}
      </p>
    </>
  );
}

/**
 * 5. Cosa ricevi: due riquadri grandi (sito + gestionale, gestione social), ognuno con un'immagine che ne esce,
 * e sotto la fascia nera con il conto insieme. Sostituisce listino e sezione prezzo: i numeri stanno qui una volta sola.
 */
export function Riquadri({ p, prenota, as: Titolo = "h2" }: { p: Prezzi; prenota: string; as?: "h1" | "h2" }) {
  const r = riquadri(p);
  return (
    <section id="cosa-ricevi" aria-labelledby="p27-ricevi" className="scroll-mt-[var(--nav-h)] border-t-2 border-ink bg-paper pt-14 text-ink lg:pt-24">
      <Container>
        <Titolo id="p27-ricevi" className="p27-h2" data-entra>
          {r.titolo}
        </Titolo>

        <div className="p27-riq-griglia">
          <article className="p27-riq" data-colore="blu" data-entra="su">
            <h3 className="p27-riq-testa">{r.sito.nome}</h3>
            <div className="p27-riq-foto" data-tipo="telefono">
              <span className="p27-cell">
                <Image src={r.sito.foto.src} width={r.sito.foto.width} height={r.sito.foto.height} alt={r.sito.fotoAlt} sizes="(min-width: 1024px) 220px, 40vw" loading="lazy" />
              </span>
              <small>Dati di esempio</small>
            </div>
            <Corpo r={r.sito} />
          </article>

          <article className="p27-riq" data-colore="arancio" data-entra="su">
            <h3 className="p27-riq-testa">{r.social.nome}</h3>
            {POST_SOCIAL.length > 0 ? (
              <div className="p27-riq-foto" data-tipo="griglia">
                {POST_SOCIAL.slice(0, 6).map((f) => (
                  <Image key={f.src} src={f.src} width={f.width} height={f.height} alt={f.alt} sizes="(min-width: 1024px) 110px, 20vw" loading="lazy" />
                ))}
              </div>
            ) : (
              <Segnaposto cosa="6 post e reel veri fatti da noi (copertine o schermate)" className="p27-riq-foto" />
            )}
            <Corpo r={r.social} />
          </article>
        </div>
      </Container>

      <div className="p27-insieme su-scuro">
        <Container className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <p className="p27-insieme-testo">
            {r.insieme[0]} <b>{r.insieme[1]}</b> {r.insieme[2]} <b>{r.insieme[3]}</b> <span>{r.totale}</span>
          </p>
          <a href={prenota} className="p27-tasto w-full shrink-0 sm:w-auto" data-stile="pieno" data-track="click_cta" data-track-posizione="riquadri" style={{ "--tasto-ombra": "rgb(244 239 230 / 0.35)" } as React.CSSProperties}>
            {TESTO_BOTTONE}
          </a>
        </Container>
      </div>
      <div className="border-t-2 border-ink bg-crema py-6">
        <Container>
          <p className="max-w-[78ch] text-[16px] font-medium leading-relaxed lg:text-[17px]">{r.nota}</p>
        </Container>
      </div>
    </section>
  );
}
