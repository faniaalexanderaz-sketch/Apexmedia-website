import { Container } from "@/components/ui/Container";
import { ContactForm } from "./ContactForm";
import { site } from "@/data/site";

export function Contact() {
  return (
    <section id="contatti" className="sez bg-surface" data-section="contatti" aria-labelledby="contatti-titolo">
      <Container className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h2 id="contatti-titolo" className="h-display titolo max-w-[9em] leading-[1.12]!">
            Parliamo della tua attività
          </h2>
          <ul role="list" className="ct">
            <li>
              WhatsApp
              <a href={site.whatsappUrl} data-scelta-contatto data-track="click_cta" data-track-posizione="contatti">
                {site.whatsappDisplay}
              </a>
            </li>
            <li>
              Telefono
              <a href={`tel:+${site.whatsappNumber}`} data-track="click_telefono" data-track-posizione="contatti">
                {site.whatsappDisplay}
              </a>
            </li>
            <li>
              Email
              <a href={`mailto:${site.email}`} data-track="click_email" data-track-posizione="contatti">
                {site.email}
              </a>
            </li>
            <li>
              Instagram
              <a href={site.instagramUrl} target="_blank" rel="noopener noreferrer" data-track="click_instagram" data-track-posizione="contatti">
                {site.instagramHandle}
              </a>
            </li>
          </ul>
        </div>
        <div className="lg:col-span-5 lg:col-start-8">
          <ContactForm />
        </div>
      </Container>
    </section>
  );
}
