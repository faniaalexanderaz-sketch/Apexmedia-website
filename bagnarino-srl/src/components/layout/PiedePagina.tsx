import Link from "next/link";
import { SITO } from "@/config/site";
import type { Contenuti } from "@/lib/contenuti";
import { Logo } from "@/components/brand/Logo";
import { MarchioOlivetti } from "@/components/brand/MarchioOlivetti";
import { PhoneLink } from "@/components/ui/PhoneLink";
import { LinkTracciato } from "@/components/ui/LinkTracciato";
import { InterruttoreSuoni } from "./InterruttoreSuoni";

export function PiedePagina({ c }: { c: Contenuti }) {
  const { comune } = c;
  return (
    <footer id="pie-di-pagina" className="scuro bg-notte">
      <div className="contenitore pt-20 pb-10 md:pt-24">
        <div className="griglia gap-y-14">
          <div className="col-span-12 lg:col-span-5">
            <Logo variante="v3" tono="scuro" className="h-[38px] w-auto md:h-[46px]" />
            <p className="mt-8 max-w-[26em] text-[color:var(--testo-2)]">
              {c.t("tutte.pie.testo")}
            </p>
            <p className="mt-8 flex flex-wrap items-center gap-4 text-[15px] text-[color:var(--testo-2)]">
              <MarchioOlivetti altezza={22} />
              <span>{c.t("tutte.olivetti.dicitura")}</span>
            </p>
          </div>

          <div className="col-span-12 sm:col-span-6 lg:col-span-3">
            <h2 className="sopratitolo mb-6">{c.t("tutte.pie.contatti")}</h2>
            <ul className="space-y-5 text-[16px]">
              <li className="flex flex-wrap items-baseline gap-x-3">
                <span className="mono w-24 text-[12.5px] uppercase tracking-[0.1em] text-[color:var(--testo-2)]">{c.t("tutte.pie.cellulare")}</span>
                <PhoneLink origine="footer" className="mono text-[16px]" />
              </li>
              <li className="flex flex-wrap items-baseline gap-x-3">
                <span className="mono w-24 text-[12.5px] uppercase tracking-[0.1em] text-[color:var(--testo-2)]">{c.t("tutte.pie.negozio")}</span>
                <PhoneLink origine="footer-fisso" numero={c.telefonoNegozio} className="mono text-[16px]" />
              </li>
              <li className="flex flex-wrap items-baseline gap-x-3">
                <span className="mono w-24 text-[12.5px] uppercase tracking-[0.1em] text-[color:var(--testo-2)]">{c.t("tutte.pie.whatsapp")}</span>
                <LinkTracciato href={c.linkWhatsApp()} evento="click_whatsapp" origine="footer" className="link tocco mono text-[16px]">
                  {c.t("tutte.pie.scrivici")}
                </LinkTracciato>
              </li>
              <li className="flex flex-wrap items-baseline gap-x-3">
                <span className="mono w-24 text-[12.5px] uppercase tracking-[0.1em] text-[color:var(--testo-2)]">{c.t("tutte.pie.email")}</span>
                <a href={`mailto:${comune.email}`} className="link tocco mono text-[16px]">
                  {comune.email}
                </a>
              </li>
            </ul>
          </div>

          <div className="col-span-12 sm:col-span-6 lg:col-span-4">
            <h2 className="sopratitolo mb-6">{c.t("tutte.pie.dove")}</h2>
            <address className="not-italic">
              <span className="block">{SITO.ragioneSociale}</span>
              <span className="block">{comune.indirizzo}</span>
              <span className="block">
                {comune.cap} {comune.citta} ({comune.provincia})
              </span>
            </address>
            <p className="mono mt-5 text-[14px] uppercase tracking-[0.08em] text-[color:var(--testo-2)]">{comune.apertura}</p>
            <p className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[16px]">
              {c.isPlus && (
                <Link href="/prodotti" className="link tocco">
                  {c.t("tutte.pie.link-prodotti")}
                </Link>
              )}
              <Link href="/bagnarino" className="link tocco">
                {c.t("tutte.pie.link-chi-siamo")}
              </Link>
              <LinkTracciato href={c.linkCoworking} evento="click_coworking" origine="footer" className="link tocco">
                {c.t("tutte.pie.link-coworking")}
              </LinkTracciato>
            </p>
          </div>
        </div>

        <div className="mt-20 flex flex-col gap-6 border-t border-[var(--linea)] pt-8 text-[14px] text-[color:var(--testo-2)] md:flex-row md:items-center md:justify-between">
          <p className="mono numeri text-[13px] tracking-[0.02em]">
            {SITO.ragioneSociale} · P. IVA {SITO.piva}
          </p>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-6">
            <Link href="/privacy" className="link tocco">
              {c.t("tutte.pie.link-privacy")}
            </Link>
            <InterruttoreSuoni />
            <a href={SITO.credit.url} className="link tocco" rel="noopener" target="_blank">
              {SITO.credit.testo}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
