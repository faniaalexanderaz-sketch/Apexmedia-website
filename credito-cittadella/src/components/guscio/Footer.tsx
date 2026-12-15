import Link from "next/link";
import { BANCA, ORARI_TESTO } from "@data/filiale";
import { NAV } from "@data/navigazione";
import { CATALOGO } from "@data/prodotti";
import { Monogramma } from "../segno/Logo";
import { Pianta } from "../segno/Pianta";
import { RiduciAnimazioni } from "./RiduciAnimazioni";

export function Footer() {
  return (
    <footer className="su-notte relative mt-32 overflow-hidden bg-notte text-avorio">
      <Pianta className="pointer-events-none absolute -right-40 -bottom-56 h-[640px] w-[640px] text-ottone opacity-[0.16]" />
      <div className="contenitore relative pt-20 pb-32 md:pb-16">
        <div className="griglia gap-y-12">
          <div className="col-span-12 lg:col-span-5">
            <div className="flex items-center gap-3">
              <Monogramma className="h-12 w-12 text-avorio" />
              <p className="font-serif text-[1.6rem] leading-tight" style={{ fontVariationSettings: '"opsz" 40' }}>
                Credito Cittadella
                <span className="block text-[0.95rem] font-sans text-ottone-chiaro">{BANCA.filiale}</span>
              </p>
            </div>
            <address className="mt-8 not-italic leading-relaxed text-avorio/90">
              {BANCA.palazzo}, {BANCA.indirizzo}
              <br />
              {BANCA.cap} {BANCA.citta}
              <br />
              Telefono <span className="cifre">{BANCA.telefono}</span> <span className="text-ottone-chiaro">(numero dimostrativo)</span>
            </address>
            <p className="mt-6 rounded-[4px] border border-ottone-chiaro/60 p-4 text-[1rem]">
              <strong className="block font-semibold">Blocco carte, 24 ore su 24</strong>
              <span className="cifre font-serif text-[1.6rem]">{BANCA.bloccoCarte}</span>
              <span className="block text-[0.9rem] text-ottone-chiaro">Numero dimostrativo: non chiamarlo.</span>
            </p>
          </div>

          <nav aria-label="Prodotti" className="col-span-6 md:col-span-4 lg:col-span-2">
            <p className="occhiello">Prodotti</p>
            <ul className="mt-4 space-y-2.5">
              {CATALOGO.flatMap((g) => g.voci).map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="link font-medium">
                    {n.nome}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Pagine del sito" className="col-span-6 md:col-span-4 lg:col-span-2">
            <p className="occhiello">Il sito</p>
            <ul className="mt-4 space-y-2.5">
              {[{ href: "/", nome: "Pagina iniziale" }, ...NAV, { href: "/area-clienti", nome: "Area clienti (demo)" }, { href: "/note-legali", nome: "Note legali (demo)" }].map((n) => (
                <li key={n.href}>
                  <Link href={n.href} className="link font-medium">
                    {n.nome}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="col-span-12 sm:col-span-6 md:col-span-4 lg:col-span-3">
            <p className="occhiello">Orari</p>
            <dl className="mt-4 space-y-3">
              {ORARI_TESTO.map((o) => (
                <div key={o.cosa}>
                  <dt className="text-[0.95rem] text-avorio/80">{o.cosa}</dt>
                  <dd className="cifre font-semibold">{o.quando}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-8">
              <RiduciAnimazioni />
              <p className="mt-2 text-[0.9rem] text-avorio/75">Ferma intro, scorrimento morbido e transizioni. Resta salvato su questo dispositivo.</p>
            </div>
          </div>
        </div>

        <div className="mt-16 border-t border-ottone-chiaro/40 pt-8 text-[0.9375rem] leading-relaxed text-avorio/85">
          <p className="max-w-4xl">
            <strong className="text-avorio">Questo è un sito dimostrativo.</strong> Credito Cittadella è una banca inventata da Apex Media per il proprio
            portfolio: non esiste, non raccoglie risparmio e non offre servizi. Nomi, persone, indirizzi, numeri di telefono, tassi e importi sono di
            fantasia. I dati che inserisci nei moduli restano nel tuo browser e non vengono inviati a nessuno.
          </p>
          <p className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
            <span>© 2026 Credito Cittadella (demo)</span>
            <Link href="/note-legali" className="link">Note legali e privacy (demo)</Link>
            <a href="https://infoapex.eu" className="link" target="_blank" rel="noopener">Progetto di Apex Media</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
