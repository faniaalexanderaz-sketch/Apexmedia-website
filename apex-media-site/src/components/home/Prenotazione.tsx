import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { WhatsAppIcon } from "@/components/ui/Icons";
import { Prenota } from "@/components/prenota/Prenota";
import { site } from "@/data/site";
import { statoOfferta } from "@/lib/pacchetto/stato";
import { Visto } from "./Visto";

/** La sezione più importante della home: tutti i tasti "Prenota la videochiamata" portano qui. */
export async function Prenotazione() {
  const { oggi, giorni, attiva } = await statoOfferta();
  return (
    <section id="videochiamata" className="pz-sez su-nero" data-section="videochiamata" aria-labelledby="prenota-titolo">
      <div className="pz">
        <Visto className="pz-testa" soglia={0.4}>
          <h2 id="prenota-titolo" className="h-display">
            <span>Prenota la </span>
            <span>
              <span className="hl">videochiamata</span>{" "}
            </span>
            <span>
              di 20 minuti <span>con noi</span>
            </span>
          </h2>
          <p>Capiamo le tue esigenze, guardiamo insieme la tua attività e ti diciamo cosa faremmo e quanto costa. È gratis.</p>
          {/* La persona è illustrativa: niente nome, niente frasi. Lo schermo è scritto da noi */}
          <Image src="/prenota/persona.webp" width={820} height={1152} alt="" sizes="(min-width: 1024px) 400px, 190px" className="pz-persona" />
        </Visto>
        <Prenota oggi={oggi} riserva={giorni} pagina="home" offerta={attiva} />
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
