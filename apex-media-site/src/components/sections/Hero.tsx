import Image from "next/image";
import { FASCIA_SOCIAL } from "@content/pacchetto-2027";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { SitoCheScorre } from "@/components/home/SitoCheScorre";

/** I portatili sul bancone, da sinistra a destra: solo siti veri di clienti. */
const PORTATILI = [
  { slug: "fioreria", nome: "Antica Fioreria del Centro" },
  { slug: "essenza", nome: "Essenza d’Oriente", davanti: true },
  { slug: "bagnarino", nome: "Bagnarino Coworking" },
];

/**
 * Apertura: a sinistra titolo e tasti, a destra un negoziante col telefono che squilla, tre portatili con i siti
 * dei clienti appoggiati sulla riga gialla come su un bancone e i loghi dei social attorno.
 * La persona è illustrativa: non è un cliente, non ha nome, non dice nulla. Solo CSS (home.css, "apertura").
 */
export function Hero() {
  return (
    <section id="top" className="ap su-nero" data-hero>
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
            <Button href="#lavori" variant="link" className="ap-link" data-track="click_portfolio" data-track-cliente="hero">
              Guarda i lavori
            </Button>
          </div>
          <p className="ap-nota">Gratis, 20 minuti, senza impegno</p>
        </div>

        <div className="ap-scena">
          <div className="ap-palco">
            <div className="ap-onde" aria-hidden="true">
              <i />
              <i />
              <i />
            </div>
            <Image
              src="/hero/persona.webp"
              width={1100}
              height={1253}
              alt="Un negoziante sorpreso mostra il telefono: chiamata in arrivo, nuovo cliente"
              sizes="(min-width: 1024px) 560px, 80vw"
              preload
              className="ap-persona"
            />
            <ul className="ap-social" role="list" aria-label="Lavoriamo su">
              {FASCIA_SOCIAL.loghi.map((l) => (
                <li key={l.id} data-logo={l.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- file ufficiale, servito così com'è */}
                  <img src={l.file} width={l.width} height={l.height} alt={l.nome} decoding="async" draggable={false} />
                </li>
              ))}
            </ul>
            <ul className="ap-portatili" role="list" aria-label="Siti fatti da noi">
              {PORTATILI.map((s) => (
                <li key={s.slug} className="pc" data-davanti={s.davanti || undefined}>
                  <div className="pc-schermo">
                    <Image src={`/work/${s.slug}-desktop.webp`} width={1600} height={1000} alt={`Il sito di ${s.nome}`} sizes="(min-width: 1024px) 290px, 150px" loading="eager" />
                    {s.davanti && <SitoCheScorre src="/work/essenza-full.webp" width={1200} height={6690} sizes="(min-width: 1024px) 290px, 150px" />}
                  </div>
                  <span className="pc-base" />
                </li>
              ))}
            </ul>
          </div>
          <p className="ap-foto">Foto illustrativa</p>
        </div>
      </Container>
    </section>
  );
}
