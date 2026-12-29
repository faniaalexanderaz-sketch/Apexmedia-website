import Image from "next/image";
import type { CSSProperties } from "react";
import { Container } from "@/components/ui/Container";
import { FASCIA_SOCIAL, type Logo } from "@content/pacchetto-2027";

/* Gli stessi due badge della home (TrustStrip): file ufficiali, usati così come sono. */
const BADGE = [
  { src: "/badges/google-partner.png", alt: "Google Partner", width: 900, height: 900, className: "h-[68px] lg:h-[84px]", sizes: "84px" },
  { src: "/badges/meta-business-partner-badge.webp", alt: "Meta Business Partner", width: 1200, height: 900, className: "-my-7 h-[128px] lg:-my-9 lg:h-[156px]", sizes: "208px" },
] as const;

function Fila({ loghi, nascosta = false }: { loghi: Logo[]; nascosta?: boolean }) {
  return (
    <ul role="list" className="p27-social-fila" aria-hidden={nascosta ? "true" : undefined}>
      {loghi.map((l, i) => (
        <li key={`${l.id}-${i}`} className="p27-logo" style={{ "--forma": `${l.width} / ${l.height}` } as CSSProperties}>
          {/* eslint-disable-next-line @next/next/no-img-element -- file ufficiale, servito così com'è */}
          <img src={l.file} width={l.width} height={l.height} alt={nascosta ? "" : l.nome} loading="eager" decoding="async" draggable={false} />
        </li>
      ))}
    </ul>
  );
}

/**
 * 2. Fascia dei social, subito sotto l'apertura: nera, a tutta larghezza, con i loghi che scorrono.
 * Dice solo dove lavoriamo: mai che queste aziende ci consigliano o sono nostre clienti.
 * I due badge "Partner" sono gli stessi della home.
 */
export function FasciaSocial() {
  // Tre giri della stessa fila bastano a riempire anche gli schermi larghi; la seconda metà serve solo allo scorrimento
  const giro = [...FASCIA_SOCIAL.loghi, ...FASCIA_SOCIAL.loghi, ...FASCIA_SOCIAL.loghi];
  return (
    <section aria-labelledby="p27-social" className="p27-social su-scuro">
      <Container className="p27-social-griglia">
        <h2 id="p27-social" className="p27-social-titolo">
          {FASCIA_SOCIAL.titolo}
        </h2>
        <ul role="list" className="p27-social-badge">
          {BADGE.map((b) => (
            <li key={b.src} className="shrink-0">
              <Image src={b.src} alt={b.alt} width={b.width} height={b.height} sizes={b.sizes} className={`block w-auto ${b.className}`} />
            </li>
          ))}
        </ul>
      </Container>
      {FASCIA_SOCIAL.loghi.length > 0 && (
        <div className="p27-social-scorre">
          <div className="p27-social-nastro">
            <Fila loghi={giro} />
            <Fila loghi={giro} nascosta />
          </div>
        </div>
      )}
    </section>
  );
}
