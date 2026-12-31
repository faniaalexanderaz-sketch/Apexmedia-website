import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Logo } from "@/components/ui/Logo";
import { SceltaContatto } from "@/components/SceltaContatto";
import { navLinks, site } from "@/data/site";

const link = "inline-flex min-h-11 items-center decoration-2 underline-offset-[6px] hover:underline";

export function Footer() {
  return (
    <footer className="su-nero mt-auto bg-ink text-carta" data-footer>
      <Container className="grid gap-x-8 gap-y-10 py-14 text-[17px] sm:grid-cols-2 lg:grid-cols-12 lg:py-20">
        <div className="sm:col-span-2 lg:col-span-5">
          <Logo onDark />
          <p className="mt-6 leading-relaxed text-carta/80">
            {site.address}
            <br />
            {site.postalCode} {site.city}
          </p>
        </div>
        <ul role="list" className="lg:col-span-3">
          {navLinks.map((l) => (
            <li key={l.href}>
              <a href={l.href} className={link}>
                {l.label}
              </a>
            </li>
          ))}
          <li>
            <Link href="/#videochiamata" className={link} data-track="click_cta" data-track-posizione="footer">
              Prenota la videochiamata
            </Link>
          </li>
        </ul>
        <ul role="list" className="lg:col-span-4">
          <li>
            <a href={site.whatsappUrl} className={link} data-scelta-contatto data-track="click_cta" data-track-posizione="footer">
              WhatsApp
            </a>
          </li>
          <li>
            <a href={`tel:+${site.whatsappNumber}`} className={link} data-track="click_telefono" data-track-posizione="footer">
              {site.whatsappDisplay}
            </a>
          </li>
          <li>
            <a href={`mailto:${site.email}`} className={link} data-track="click_email" data-track-posizione="footer">
              {site.email}
            </a>
          </li>
          <li>
            <a href={site.instagramUrl} target="_blank" rel="noopener noreferrer" className={link} data-track="click_instagram" data-track-posizione="footer">
              Instagram
            </a>
          </li>
          <li>
            <Link href="/privacy" className={link}>
              Privacy
            </Link>
          </li>
        </ul>
        <p className="text-[15px] text-carta/70 sm:col-span-2 lg:col-span-12">© {site.year} Apex Media, Alessandria</p>
      </Container>
      <SceltaContatto />
    </footer>
  );
}
