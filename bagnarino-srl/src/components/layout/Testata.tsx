import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { BottoneRichiamami } from "@/components/ui/BottoneRichiamami";
import { PhoneLink } from "@/components/ui/PhoneLink";
import { CompattaTestata } from "./CompattaTestata";
import type { Contenuti } from "@/lib/contenuti";
import { MenuMobile, NavLink, NavMobile } from "./NavLink";

/** Voci del menu: "Calcolatrici" c'è se ce n'è almeno una in vendita, "Prodotti" solo nel piano Plus */
export const vociMenu = (c: Contenuti) => [
  { href: "/", etichetta: c.t("tutte.menu.assistenza") },
  ...(c.elenco("calcolatrici").length ? [{ href: "/#calcolatrici", etichetta: c.t("tutte.menu.calcolatrici") }] : []),
  ...(c.isPlus ? [{ href: "/prodotti", etichetta: c.t("tutte.menu.prodotti") }] : []),
  { href: "/bagnarino", etichetta: c.t("tutte.menu.chi-siamo") },
];

export function Testata({ c }: { c: Contenuti }) {
  const voci = vociMenu(c);
  return (
    <header id="testata" className="testata" data-compatta="false">
      <div className="testata-barra">
        <div className="contenitore flex items-center justify-between gap-4 lg:gap-6">
          <Link href="/" className="testata-logo -my-4 flex items-center py-4" aria-label="Bagnarino s.r.l., vai all’assistenza">
            <Logo variante="v3" className="h-[30px] w-auto sm:h-[34px] lg:h-[40px]" decorativo />
          </Link>

          <nav aria-label="Principale" className="hidden items-center gap-7 lg:flex">
            {voci.map((v) => (
              <NavLink key={v.href} href={v.href}>
                {v.etichetta}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3 md:gap-2 lg:gap-5">
            <div className="md:order-last lg:hidden">
              {c.isPlus ? <MenuMobile voci={voci} /> : <NavMobile />}
            </div>
            <div className="hidden items-center gap-2 md:flex">
              <span className="sopratitolo !text-[11.5px] before:!hidden max-xl:!hidden">{c.t("tutte.menu.chiama")}</span>
              <PhoneLink origine="testata" icona className="px-1 py-2.5 text-[17px] font-medium" />
            </div>
            <div className="hidden md:block">
              <BottoneRichiamami className="!min-h-[44px] !px-4 !text-[16px] lg:!px-5" />
            </div>
          </div>
        </div>
      </div>
      <CompattaTestata />
    </header>
  );
}
