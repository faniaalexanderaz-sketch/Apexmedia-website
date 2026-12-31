import { Container } from "@/components/ui/Container";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { Prenota } from "@/components/prenota/Prenota";
import { site } from "@/data/site";
import { statoOfferta } from "@/lib/pacchetto/stato";
import { Visto } from "./Visto";

/** La sezione più importante della home: tutti i tasti "Prenota la videochiamata" portano qui. */
export async function Prenotazione() {
  const { oggi, giorni } = await statoOfferta();
  return (
    <section id="videochiamata" className="sez su-nero bg-ink text-carta" data-section="videochiamata" aria-labelledby="prenota-titolo">
      <div className="pz">
        <Visto className="pz-testa" soglia={0.5}>
          <h2 id="prenota-titolo" className="h-display titolo">
            Scegli <span className="hl">quando</span> ci sentiamo.
          </h2>
          <p>Videochiamata gratuita di 20 minuti con Alex o Federico. Guardiamo insieme la tua attività e ti diciamo cosa faremmo e quanto costa.</p>
        </Visto>
        <Prenota oggi={oggi} riserva={giorni} pagina="home" />
      </div>
      <Container>
        <p className="pz-altro">
          Preferisci scriverci?
          <a href={site.whatsappUrl} data-scelta-contatto data-track="click_cta" data-track-posizione="prenotazione">
            <WhatsAppIcon size={20} /> WhatsApp
          </a>
          <a href={`tel:+${site.whatsappNumber}`} data-track="click_telefono" data-track-posizione="prenotazione">
            {site.whatsappDisplay}
          </a>
        </p>
      </Container>
    </section>
  );
}
