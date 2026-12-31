import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { ExternalIcon } from "@/components/ui/Icons";
import { CLIENTI_HOME, DEMO_HOME } from "@/data/lavori-home";
import type { PortfolioItem } from "@/data/portfolio";
import { Visto } from "./Visto";

function Cliente({ p, posto }: { p: PortfolioItem; posto: number }) {
  // Il terzo si vede dal telefono, gli altri dal computer: misure diverse, non una fila di schede uguali
  const telefono = posto === 2;
  const foto = telefono ? p.shots.mobile : p.shots.desktop;
  return (
    <Visto as="li" className={`lv lv-${posto}`} soglia={0.2}>
      <a
        href={p.url}
        target="_blank"
        rel="noopener noreferrer"
        className="lv-link"
        data-track="click_portfolio"
        data-track-cliente={p.name}
        data-track-azione="home"
        aria-label={`Apri il sito di ${p.name} (si apre in una nuova scheda)`}
      >
        <span className={telefono ? "lv-foto lv-foto-tel" : "lv-foto"}>
          <Image
            src={foto.src}
            width={foto.width}
            height={foto.height}
            alt={`Il sito di ${p.name}`}
            sizes={telefono ? "(min-width: 1024px) 300px, 60vw" : posto === 0 ? "(min-width: 1024px) 62vw, 92vw" : "(min-width: 1024px) 54vw, 92vw"}
          />
        </span>
      </a>
      <div className="lv-testo">
        <h3 className="h-display">{p.name}</h3>
        <p className="lv-settore">{p.sector}</p>
        <p>{p.work}.</p>
        <a href={p.url} target="_blank" rel="noopener noreferrer" className="lv-apri" data-track="click_portfolio" data-track-cliente={p.name} data-track-azione="home-link">
          Apri il sito<span className="sr-only"> di {p.name}</span> <ExternalIcon />
        </a>
      </div>
    </Visto>
  );
}

/** Lavori: prima i clienti veri, grandi e di misure diverse; poi una riga di progetti demo, sempre segnati come tali. */
export function Lavori() {
  return (
    <section id="lavori" className="sez bg-carta" data-section="lavori" aria-labelledby="lavori-titolo">
      <Container>
        <h2 id="lavori-titolo" className="h-display titolo">
          I siti dei nostri clienti
        </h2>
        <ul role="list" className="lv-griglia">
          {CLIENTI_HOME.map((p, i) => (
            <Cliente key={p.slug} p={p} posto={i} />
          ))}
        </ul>

        <div className="lv-demo-testa">
          <div>
            <h3 className="h-display">Progetti demo</h3>
            <p>Le attività sono inventate, i siti funzionano davvero. Aprili e provali.</p>
          </div>
          <Link href="/portfolio" className="tasto-bordo" data-track="click_portfolio" data-track-cliente="tutti">
            Guarda tutti i lavori
          </Link>
        </div>
      </Container>
      <ul role="list" className="lv-demo" aria-label="Progetti demo">
        {DEMO_HOME.map((p, i) => {
          const telefono = i % 2 === 1;
          const foto = telefono ? p.shots.mobile : p.shots.desktop;
          return (
            <li key={p.slug}>
              <a href={p.url} target="_blank" rel="noopener noreferrer" data-track="click_portfolio" data-track-cliente={p.name} data-track-azione="home-demo">
                <Image src={foto.src} width={foto.width} height={foto.height} alt="" sizes={telefono ? "180px" : "(min-width: 1024px) 610px, 370px"} />
                <span className="lv-demo-nome">{p.name}</span>
                <span className="lv-demo-segno">Progetto demo</span>
                <span className="sr-only">(si apre in una nuova scheda)</span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
