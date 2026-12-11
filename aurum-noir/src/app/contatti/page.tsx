import type { Metadata } from "next";
import { SITO } from "@/lib/site";
import { Testata } from "@/components/pagina/Pagina";
import { LeadForm } from "@/components/forms/LeadForm";
import { IconaWhatsapp } from "@/components/ui/Icone";
import { Link } from "@/components/motion/TransitionLink";

export const metadata: Metadata = {
  title: "Contatti e Concierge",
  description: `Parla con il Concierge di Aurum Noir: WhatsApp, email o telefono. ${SITO.orariConcierge}.`,
  alternates: { canonical: "/contatti" },
};

export default function Pagina() {
  const wa = `https://wa.me/${SITO.whatsapp}?text=${encodeURIComponent("Buongiorno, vorrei un consiglio su ")}`;
  return (
    <>
      <Testata voci={[{ nome: "Contatti", href: "/contatti" }]} etichetta="Il Concierge" titolo={<>Una persona, <em>non un ticket</em>.</>} testo={`Consigli su formati e abbinamenti, regali, ordini speciali. ${SITO.orariConcierge}.`} />
      <div className="wrap grid gap-14 pb-24 lg:grid-cols-12">
        <div className="space-y-8 lg:col-span-5">
          <a href={wa} target="_blank" rel="noopener" className="cta cta-oro cta-piena" data-magnetico="0.15">
            <IconaWhatsapp className="h-5 w-5" /> Scrivi su WhatsApp
          </a>
          <dl className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
            <div className="border-t border-filetto pt-4">
              <dt className="etichetta text-perla">Email</dt>
              <dd className="mt-2">
                <a href={`mailto:${SITO.email}`} className="link-oro text-[17px]">
                  {SITO.email}
                </a>
              </dd>
            </div>
            <div className="border-t border-filetto pt-4">
              <dt className="etichetta text-perla">Telefono</dt>
              <dd className="mt-2">
                <a href={`tel:${SITO.telefono.replace(/\s/g, "")}`} className="link-oro text-[17px]">
                  {SITO.telefono}
                </a>
              </dd>
            </div>
            <div className="border-t border-filetto pt-4">
              <dt className="etichetta text-perla">Regali aziendali</dt>
              <dd className="mt-2 text-[15px] text-fumo">
                <Link href="/regali-aziendali" className="link-oro">
                  Richiedi una proposta
                </Link>{" "}
                · risposta entro 24 ore
              </dd>
            </div>
            <div className="border-t border-filetto pt-4">
              <dt className="etichetta text-perla">Sede</dt>
              <dd className="mt-2 text-[14px] text-fumo">
                {SITO.societa}
                <br />
                {SITO.sede}
                <br />
                P.IVA {SITO.partitaIva} · PEC {SITO.pec}
              </dd>
            </div>
          </dl>
        </div>
        <div className="rounded-2xl border border-filetto bg-velluto p-6 md:p-10 lg:col-span-7">
          <p className="etichetta text-aurum">Scrivi al Concierge</p>
          <p className="mt-2 mb-6 font-display text-3xl">Ti rispondiamo entro un giorno lavorativo.</p>
          <LeadForm tipo="concierge" interesse="Contatti" />
        </div>
      </div>
    </>
  );
}
