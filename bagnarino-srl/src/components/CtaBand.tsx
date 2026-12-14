import { SITO, linkWhatsApp } from "@/config/site";
import { CallbackForm } from "@/components/form/CallbackForm";
import { LinkTracciato } from "@/components/ui/LinkTracciato";
import { PhoneLink } from "@/components/ui/PhoneLink";
import { Messaggio } from "@/components/ui/Icone";

/**
 * La banda "Richiamami": fondo scuro, modulo e contatti diretti.
 * È la stessa sulla home (4.4) e in chiusura della pagina /bagnarino (5.4).
 */
export function CtaBand({ pagina }: { pagina: string }) {
  return (
    <section id="richiamami" className="scuro sezione bg-notte" aria-labelledby="titolo-richiamami">
      <div className="contenitore griglia gap-y-12">
        <div className="col-span-12 lg:col-span-5">
          <p className="sopratitolo mb-5 md:mb-6">Richiamami</p>
          <h2 id="titolo-richiamami" className="titolo-sezione" data-rivela="">
            Lasciaci il numero, ti richiamiamo noi.
          </h2>
          <p className="testo-grande mt-6 max-w-[24em] text-[color:var(--testo-2)]">
            Nessun impegno. Ti chiamiamo, capiamo il problema e ti diciamo come lo risolviamo e quanto costa.
          </p>
        </div>

        <div className="col-span-12 lg:col-span-6 lg:col-start-7 lg:row-span-2">
          <CallbackForm pagina={pagina} />
        </div>

        {/* Accanto al modulo su computer, sotto sul telefono */}
        <aside className="col-span-12 self-end border-t border-[var(--linea)] pt-8 lg:col-span-5" aria-labelledby="titolo-subito">
          <h3 id="titolo-subito" className="mono text-[12.5px] font-medium uppercase tracking-[0.1em] text-[color:var(--testo-2)]">
            Preferisci parlare subito?
          </h3>
          <p className="mt-4">
            <PhoneLink
              origine="modulo"
              className="font-display text-[clamp(2rem,1.3rem+3vw,3.25rem)] font-[760] leading-none tracking-[-0.01em] [font-stretch:112%]"
            />
          </p>
          <p className="mt-6">
            <LinkTracciato
              href={linkWhatsApp()}
              evento="click_whatsapp"
              origine="modulo"
              className="link inline-flex items-center gap-3 text-[17px] font-medium"
              ariaLabel="Scrivici su WhatsApp (si apre in una nuova scheda)"
            >
              <Messaggio className="h-5 w-5" />
              Scrivici su WhatsApp
            </LinkTracciato>
          </p>
          <p className="mono mt-6 text-[13px] uppercase tracking-[0.08em] text-[color:var(--testo-2)]">{SITO.apertura}</p>
        </aside>
      </div>
    </section>
  );
}
