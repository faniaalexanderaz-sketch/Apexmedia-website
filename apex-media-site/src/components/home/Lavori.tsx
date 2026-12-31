import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { VETRINA_HOME } from "@/data/lavori-home";
import { Visto } from "./Visto";

/** Lavori: una fila corta di computer e telefoni aperti, senza testi sotto. Chi vuole vedere tutto va su /portfolio. */
export function Lavori() {
  return (
    <section id="lavori" className="lv-sez" data-section="lavori" aria-labelledby="lavori-titolo">
      <Container>
        <div className="lv-testa">
          <h2 id="lavori-titolo" className="h-display titolo">
            I nostri lavori
          </h2>
          <Link href="/portfolio" className="tasto-scuro" data-track="click_portfolio" data-track-cliente="tutti">
            Vedi tutti i progetti
          </Link>
        </div>
        <Visto as="ul" role="list" className="lv-fila" soglia={0.2}>
          {VETRINA_HOME.map(({ p, telefono }) => (
            <li key={p.slug} className={telefono ? "tl" : "pc"}>
              <a
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Apri il sito di ${p.name} (si apre in una nuova scheda)`}
                data-track="click_portfolio"
                data-track-cliente={p.name}
                data-track-azione="home"
              >
                {telefono ? (
                  <span className="tl-schermo">
                    <Image src={p.shots.mobile.src} width={p.shots.mobile.width} height={p.shots.mobile.height} alt="" sizes="130px" />
                  </span>
                ) : (
                  <>
                    <span className="pc-schermo">
                      <Image src={p.shots.desktop.src} width={p.shots.desktop.width} height={p.shots.desktop.height} alt="" sizes="(min-width: 1024px) 430px, 210px" />
                    </span>
                    <span className="pc-base" />
                  </>
                )}
              </a>
            </li>
          ))}
        </Visto>
      </Container>
    </section>
  );
}
