"use client";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { carrello, contaPezzi, useCarrello } from "@/lib/cart/store";
import { euro } from "@/lib/format";
import { SPEDIZIONE } from "@/lib/site";
import { t } from "@/i18n";
import { Logo } from "../brand/Logo";
import { Link } from "../motion/TransitionLink";
import { scrollFermo } from "../motion/Movimento";
import { IconaCarrello, IconaChiudi, IconaMenu } from "../ui/Icone";

const VOCI = [
  { href: "/boutique/caviale", label: t.nav.caviale },
  { href: "/boutique/iberico", label: t.nav.iberico },
  { href: "/boutique/eccellenze-italiane", label: t.nav.italia },
  { href: "/boutique/tartufo", label: t.nav.tartufo },
  { href: "/boutique/dal-mare", label: t.nav.mare },
  { href: "/boutique/cofanetti", label: t.nav.cofanetti },
];

export function Header({ demo }: { demo: boolean }) {
  const { righe, impulso } = useCarrello();
  // il menu resta aperto solo sulla pagina in cui è stato aperto: cambiando rotta si chiude da sé
  const pathname = usePathname();
  const [menuSu, setMenuSu] = useState<string | null>(null);
  const menu = menuSu !== null && menuSu === pathname;
  const setMenu = (v: boolean | ((m: boolean) => boolean)) => setMenuSu((typeof v === "function" ? v(menu) : v) ? pathname : null);
  const [solido, setSolido] = useState(false);
  const pezzi = contaPezzi(righe);

  useEffect(() => {
    const f = () => setSolido(window.scrollY > 24);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);

  useEffect(() => {
    scrollFermo(menu);
    document.documentElement.style.overflow = menu ? "hidden" : "";
    if (!menu) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setMenuSu(null);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [menu]);

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${solido || menu ? "bg-noir/85 backdrop-blur-md" : ""}`}>
        {/* soglia di spedizione gratuita sempre visibile */}
        <div className="border-b border-filetto bg-noir/70 text-center text-[11px] tracking-[0.16em] text-fumo uppercase">
          <p className="wrap flex h-8 items-center justify-center gap-2 overflow-hidden whitespace-nowrap">
            <span className="text-perla">Spedizione refrigerata gratuita da {euro(SPEDIZIONE.sogliaGratuita)}</span>
            <span className="hidden sm:inline">· Consegna 24/48 h in tutta Italia</span>
            {demo ? <span className="hidden text-aurum md:inline">· Catalogo dimostrativo</span> : null}
          </p>
        </div>
        <div className={`wrap flex items-center justify-between gap-6 transition-[height] duration-500 ${solido ? "h-14 md:h-16" : "h-16 md:h-[76px]"}`}>
          <button type="button" className="-ml-2 grid h-11 w-11 place-items-center lg:hidden" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-controls="menu-mobile" aria-label={menu ? "Chiudi il menu" : "Apri il menu"}>
            {menu ? <IconaChiudi className="h-5 w-5" /> : <IconaMenu className="h-6 w-6" />}
          </button>
          <Link href="/" aria-label="Aurum Noir, home" className="shrink-0">
            <Logo />
          </Link>
          <nav aria-label="Principale" className="hidden flex-1 justify-center lg:flex">
            <ul className="flex items-center gap-7 text-[12px] font-medium tracking-[0.16em] uppercase">
              {VOCI.map((v) => (
                <li key={v.href}>
                  <Link href={v.href} className={`link-oro py-2 ${pathname.startsWith(v.href) ? "text-perla" : "text-avorio/85"}`}>
                    {v.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/riserva" className="link-oro py-2 text-aurum">
                  {t.nav.riserva}
                </Link>
              </li>
            </ul>
          </nav>
          <div className="flex items-center gap-1 md:gap-3">
            <Link href="/regali-aziendali" className="hidden text-[12px] font-medium tracking-[0.16em] text-avorio/85 uppercase xl:inline">
              {t.nav.regali}
            </Link>
            <button
              type="button"
              id="icona-carrello"
              onClick={() => carrello.apri()}
              className="relative -mr-2 grid h-11 w-11 place-items-center"
              aria-label={`${t.carrello.titolo}: ${pezzi} ${pezzi === 1 ? "articolo" : "articoli"}`}
            >
              <IconaCarrello className="h-6 w-6" />
              {pezzi > 0 ? (
                <span key={impulso} className="absolute top-1 right-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-aurum px-1 text-[10px] font-semibold text-noir">
                  {pezzi}
                </span>
              ) : null}
            </button>
          </div>
        </div>
      </header>

      <div
        id="menu-mobile"
        className={`fixed inset-0 z-40 bg-noir transition-[opacity,visibility] duration-500 lg:hidden ${menu ? "visible opacity-100" : "invisible opacity-0"}`}
        inert={!menu}
      >
        <nav aria-label="Menu" className="wrap flex h-full flex-col pt-32 pb-sicuro" data-lenis-prevent>
          <ul className="space-y-1">
            <li>
              <Link href="/boutique" className="titolo block py-2 text-[44px]">
                {t.nav.boutique}
              </Link>
            </li>
            {VOCI.map((v) => (
              <li key={v.href}>
                <Link href={v.href} className="titolo block py-1.5 text-[34px] text-avorio/85">
                  {v.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/riserva" className="titolo block py-1.5 text-[34px] text-aurum italic">
                {t.nav.riserva}
              </Link>
            </li>
          </ul>
          <div className="filetto my-8" />
          <ul className="grid grid-cols-2 gap-3 text-[12px] tracking-[0.16em] text-fumo uppercase">
            <li>
              <Link href="/regali-aziendali">{t.nav.regali}</Link>
            </li>
            <li>
              <Link href="/la-maison">{t.nav.maison}</Link>
            </li>
            <li>
              <Link href="/spedizioni">Spedizioni</Link>
            </li>
            <li>
              <Link href="/contatti">Contatti</Link>
            </li>
          </ul>
        </nav>
      </div>
    </>
  );
}
