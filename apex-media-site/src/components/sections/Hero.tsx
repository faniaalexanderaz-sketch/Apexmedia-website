import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { SitoCheScorre } from "@/components/home/SitoCheScorre";

const TELEFONI = [
  { slug: "fioreria", nome: "Antica Fioreria del Centro" },
  { slug: "bagnarino", nome: "Bagnarino Coworking" },
  { slug: "essenza", nome: "Essenza d’Oriente", davanti: true },
];

/**
 * Apertura: titolo e tasti a sinistra, a destra tre siti veri di clienti. I telefoni escono dal bordo in basso,
 * dove comincia la riga gialla: insieme stanno nella prima schermata. Solo CSS (home.css, "Apertura").
 */
export function Hero() {
  return (
    <section id="top" className="ap" data-hero>
      <Container className="ap-griglia">
        <div className="ap-testo">
          <h1 className="h-display ap-titolo">
            Il marketing che fa <span className="hl">squillare il telefono.</span>
          </h1>
          <p className="ap-sotto">Social, video, pubblicità e siti web per attività locali. Un solo team, dal primo contenuto al cliente che ti chiama.</p>
          <div className="ap-tasti">
            <Button href="#videochiamata" size="lg" data-track="click_cta" data-track-posizione="hero">
              Prenota la videochiamata
            </Button>
            <Button href="#lavori" variant="link" data-track="click_portfolio" data-track-cliente="hero">
              Guarda i lavori
            </Button>
          </div>
          <p className="ap-nota">Gratis, 20 minuti, senza impegno</p>
        </div>

        <ul className="ap-telefoni" role="list" aria-label="Siti fatti da noi">
          {TELEFONI.map((t) => (
            <li key={t.slug} className={`ap-tel ap-tel-${t.slug}`}>
              <p>{t.nome}</p>
              <div className="tel">
                <div className="tel-schermo">
                  <Image
                    src={`/hero/${t.slug}.webp`}
                    width={640}
                    height={1385}
                    alt={`Il sito di ${t.nome} sul telefono`}
                    sizes="(min-width: 1024px) 320px, 190px"
                    preload={t.davanti}
                    loading={t.davanti ? undefined : "eager"}
                  />
                  {t.davanti && <SitoCheScorre src="/hero/essenza-lunga.webp" width={640} height={4595} />}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
