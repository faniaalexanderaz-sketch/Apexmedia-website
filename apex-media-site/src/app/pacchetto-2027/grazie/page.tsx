import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import { Grazie } from "@/components/pacchetto/Grazie";
import { Intestazione } from "@/components/pacchetto/Intestazione";
import { Piede } from "@/components/pacchetto/Piede";
import { statoOfferta } from "@/lib/pacchetto/stato";

export const metadata: Metadata = {
  title: { absolute: "Ci sentiamo presto | Apex Media" },
  robots: { index: false, follow: false },
};

/** Pagina di conferma. Si apre solo dopo un invio riuscito: lo controlla src/proxy.ts. */
export default async function GraziePage() {
  const { prezzi: p } = await statoOfferta();
  return (
    <>
      <Intestazione p={p} prenota="" lavori="" tasti={false} />
      <main className="min-h-[72svh] bg-giallo text-ink">
        <Container className="py-14 lg:py-24">
          <h1 className="p27-h2">Ci sentiamo presto</h1>
          <Grazie />
        </Container>
      </main>
      <Piede />
    </>
  );
}
