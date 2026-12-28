import type { Metadata } from "next";
import Link from "next/link";
import { Nav } from "@/components/sections/Nav";
import { Footer } from "@/components/sections/Footer";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { site } from "@/data/site";
import { ConsentReset } from "@/components/ConsentBanner";

export const metadata: Metadata = {
  title: "Privacy",
  description: "Informativa sulla privacy del sito infoapex.eu di Apex Media.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <>
      <Nav />
      <main className="pt-[calc(var(--nav-h)+4px)]">
        <Container className="py-20 lg:py-28">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-3">
              <SectionLabel numero="00" testo="Privacy" />
            </div>
            <article className="lg:col-span-7">
              <h1 className="h-display text-[clamp(2rem,1rem+3.6vw,4.25rem)]">Informativa sulla privacy.</h1>
              <p className="label-mono mt-6 text-ink/60">Aggiornata il 23 dicembre 2026</p>

              <div className="mt-10 space-y-8 text-[17px] text-ink/85">
                <section>
                  <h2 className="font-display text-[22px] font-bold tracking-tight text-ink">Chi siamo</h2>
                  <p className="mt-2">
                    Il titolare del trattamento è Apex Media, Alessandria (Piemonte). Puoi scriverci a{" "}
                    <a href={`mailto:${site.email}`} className="underline">
                      {site.email}
                    </a>
                    .
                  </p>
                  <p className="mt-2">
                    Sede: {site.address}, {site.postalCode} {site.city}. Partita IVA {site.vat}.
                  </p>
                </section>

                <section>
                  <h2 className="font-display text-[22px] font-bold tracking-tight text-ink">Quali dati raccogliamo</h2>
                  <p className="mt-2">
                    Quando invii il modulo dei contatti, prenoti la videochiamata o chiedi di essere ricontattato riceviamo quello che hai scritto o
                    scelto: nome, attività, di cosa hai bisogno, budget, messaggio, giorno e ora e, se lo lasci, il telefono. I dati arrivano nel gestionale di Apex Media, ospitato
                    da Vercel e Neon, che li trattano per nostro conto. Li usiamo solo per risponderti e prepararti una
                    proposta, su tua richiesta (art. 6, par. 1, lett. b del GDPR). Non li usiamo per mandarti pubblicità
                    e non li vendiamo.
                  </p>
                  <p className="mt-2">
                    Se scegli WhatsApp si apre anche un messaggio già scritto nella tua app: se lo invii, per quel messaggio
                    vale l’informativa di WhatsApp.
                  </p>
                  <p className="mt-2">
                    Se ci scrivi su WhatsApp o via email, usiamo nome, contatto e contenuto del messaggio solo per
                    risponderti e preparare una proposta. Li conserviamo per il tempo necessario a gestire la
                    richiesta e, se diventi cliente, per la durata del rapporto.
                  </p>
                </section>

                <section>
                  <h2 className="font-display text-[22px] font-bold tracking-tight text-ink">Statistiche e cookie</h2>
                  <p className="mt-2">
                    Per capire quante persone visitano il sito usiamo Vercel Web Analytics e Speed Insights: non usano
                    cookie e non identificano la persona. L’hosting (Vercel) registra log tecnici anonimi necessari al
                    funzionamento del servizio.
                  </p>
                  <p className="mt-2">
                    Solo se accetti dal banner, attiviamo Google Analytics 4 e il pixel di Meta, che usano cookie per
                    misurare le campagne pubblicitarie. Se rifiuti, non vengono caricati. La scelta resta salvata nel tuo
                    browser e puoi cambiarla quando vuoi.
                  </p>
                  <p className="mt-3">
                    <ConsentReset />
                  </p>
                </section>

                <section>
                  <h2 className="font-display text-[22px] font-bold tracking-tight text-ink">I tuoi diritti</h2>
                  <p className="mt-2">
                    Puoi chiederci in ogni momento di vedere, correggere o cancellare i tuoi dati, scrivendo a{" "}
                    <a href={`mailto:${site.email}`} className="underline">
                      {site.email}
                    </a>
                    . Hai anche il diritto di presentare reclamo al Garante per la protezione dei dati personali.
                  </p>
                </section>
              </div>

              <p className="mt-12">
                <Link href="/" className="font-semibold underline decoration-1 underline-offset-[5px] hover:text-viola">
                  Torna alla home
                </Link>
              </p>
            </article>
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}
