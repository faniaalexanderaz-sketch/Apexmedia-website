import { Container } from "@/components/ui/Container";
import { InstagramIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { ContactForm } from "./ContactForm";
import { site } from "@/data/site";

const tratto = { fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinejoin: "round", strokeLinecap: "round" } as const;

/** Contatti: quattro tasti grandi e il modulo corto, tutto in una schermata. */
export function Contact() {
  return (
    <section id="contatti" className="sez ct-sez" data-section="contatti" aria-labelledby="contatti-titolo">
      <Container className="grid gap-6 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6">
          <h2 id="contatti-titolo" className="h-display titolo max-w-[9em] leading-[1.12]!">
            Parliamo della tua attività
          </h2>
          <ul role="list" className="ct">
            <li>
              <a href={site.whatsappUrl} data-scelta-contatto data-track="click_cta" data-track-posizione="contatti">
                <WhatsAppIcon size={28} />
                <span>
                  WhatsApp <small>{site.whatsappDisplay}</small>
                </span>
              </a>
            </li>
            <li>
              <a href={`tel:+${site.whatsappNumber}`} data-track="click_telefono" data-track-posizione="contatti">
                <svg viewBox="0 0 24 24" aria-hidden="true" {...tratto}>
                  <path d="M5 3h4l2 5-2.500 1.700a12 12 0 0 0 5.800 5.800L16 13l5 2v4a2 2 0 0 1-2.200 2A17 17 0 0 1 3 5.200 2 2 0 0 1 5 3Z" />
                </svg>
                <span>
                  Chiamaci <small>{site.whatsappDisplay}</small>
                </span>
              </a>
            </li>
            <li>
              <a href={`mailto:${site.email}`} data-track="click_email" data-track-posizione="contatti">
                <svg viewBox="0 0 24 24" aria-hidden="true" {...tratto}>
                  <path d="M3 5h18v14H3ZM3 6l9 7 9-7" />
                </svg>
                <span>
                  Email <small>{site.email}</small>
                </span>
              </a>
            </li>
            <li>
              <a href={site.instagramUrl} target="_blank" rel="noopener noreferrer" data-track="click_instagram" data-track-posizione="contatti">
                <InstagramIcon size={28} />
                <span>
                  Instagram <small>{site.instagramHandle}</small>
                </span>
              </a>
            </li>
          </ul>
        </div>
        <div className="ct-modulo lg:col-span-5 lg:col-start-8">
          <ContactForm />
        </div>
      </Container>
    </section>
  );
}
