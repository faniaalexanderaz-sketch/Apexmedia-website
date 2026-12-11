import { SITO } from "@/lib/site";
import { CATEGORIE } from "@/lib/catalog/data";
import { Monogramma } from "../brand/Logo";
import { Link } from "../motion/TransitionLink";
import { BottoneCookie } from "./CookieConsent";

export function Footer() {
  const anno = new Date().getFullYear();
  return (
    <footer className="relative mt-24 border-t border-filetto bg-noir">
      <div className="wrap grid gap-12 py-16 md:grid-cols-12">
        <div className="md:col-span-4">
          <Monogramma className="h-12 w-auto" titolo="" />
          <p className="titolo mt-6 max-w-xs text-3xl">
            L&apos;oro nero. <em>E tutto ciò che merita di stargli accanto.</em>
          </p>
          <p className="mt-6 text-sm text-fumo">
            Concierge: {SITO.orariConcierge}
            <br />
            <a className="link-oro inline-block py-1.5" href={`mailto:${SITO.email}`}>
              {SITO.email}
            </a>
            <br />
            <a className="link-oro inline-block py-1.5" href={`tel:${SITO.telefono.replace(/\s/g, "")}`}>
              {SITO.telefono}
            </a>
          </p>
        </div>
        <nav aria-label="Boutique" className="md:col-span-2">
          <h2 className="etichetta mb-4 text-aurum">Boutique</h2>
          <ul className="space-y-2.5 text-sm text-avorio/80">
            {CATEGORIE.map((c) => (
              <li key={c.id}>
                <Link className="link-oro" href={`/boutique/${c.id}`}>
                  {c.nome}
                </Link>
              </li>
            ))}
            <li>
              <Link className="link-oro" href="/riserva">
                Riserva
              </Link>
            </li>
          </ul>
        </nav>
        <nav aria-label="La Maison" className="md:col-span-3">
          <h2 className="etichetta mb-4 text-aurum">La Maison</h2>
          <ul className="space-y-2.5 text-sm text-avorio/80">
            <li><Link className="link-oro" href="/la-maison">Chi siamo e come selezioniamo</Link></li>
            <li><Link className="link-oro" href="/provenienza">Provenienza e tracciabilità</Link></li>
            <li><Link className="link-oro" href="/spedizioni">Spedizioni refrigerate</Link></li>
            <li><Link className="link-oro" href="/regali-aziendali">Regali aziendali</Link></li>
            <li><Link className="link-oro" href="/guide">Guide: servire, tagliare, scegliere</Link></li>
            <li><Link className="link-oro" href="/contatti">Contatti</Link></li>
          </ul>
        </nav>
        <nav aria-label="Informazioni legali" className="md:col-span-3">
          <h2 className="etichetta mb-4 text-aurum">Legale</h2>
          <ul className="space-y-2.5 text-sm text-avorio/80">
            <li><Link className="link-oro" href="/legale/termini">Termini di vendita</Link></li>
            <li><Link className="link-oro" href="/legale/recesso">Diritto di recesso</Link></li>
            <li><Link className="link-oro" href="/legale/privacy">Privacy</Link></li>
            <li><Link className="link-oro" href="/legale/cookie">Cookie</Link></li>
            <li><BottoneCookie /></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-filetto">
        <div className="wrap flex flex-col gap-4 py-8 text-[12px] leading-relaxed text-fumo md:flex-row md:items-end md:justify-between">
          <p>
            © {anno} {SITO.societa} · {SITO.sede} · P.IVA {SITO.partitaIva} · REA {SITO.rea} · {SITO.capitale} · PEC {SITO.pec}
            <br />
            Vendita online di prodotti alimentari. Nessun prodotto alcolico in catalogo.
          </p>
          <p className="tracking-[0.12em] uppercase">Apple Pay · Google Pay · Visa · Mastercard · Amex · PayPal</p>
        </div>
      </div>
    </footer>
  );
}
