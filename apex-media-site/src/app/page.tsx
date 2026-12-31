import { Suspense } from "react";
import { Nav } from "@/components/sections/Nav";
import { Hero } from "@/components/sections/Hero";
import { LoghiClienti } from "@/components/sections/LoghiClienti";
import { Servizi } from "@/components/sections/Servizi";
import { Method } from "@/components/sections/Method";
import { Test } from "@/components/sections/Test";
import { Faq } from "@/components/sections/Faq";
import { Contact } from "@/components/sections/Contact";
import { Footer } from "@/components/sections/Footer";
import { Lavori } from "@/components/home/Lavori";
import { Prenotazione } from "@/components/home/Prenotazione";
import { RigaOfferta } from "@/components/home/RigaOfferta";
import { MobileCtaBar } from "@/components/MobileCtaBar";
import { ScaldaImmagini } from "@/components/ScaldaImmagini";
import { statoOfferta } from "@/lib/pacchetto/stato";
import "@/components/home/home.css";

export default async function Home() {
  const { attiva } = await statoOfferta();
  return (
    <>
      <a href="#lavori" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-20 focus:z-[60] focus:bg-giallo focus:px-4 focus:py-2">
        Salta al contenuto
      </a>
      <Nav />
      <main className="pt-[var(--nav-alta)]">
        <Hero />
        {attiva && <RigaOfferta />}
        <LoghiClienti />
        {/* Ogni sezione sotto la piega è un confine di Suspense: React la idrata in un task separato,
            così il browser può dipingere l'apertura prima di finire tutto il JavaScript */}
        <Suspense>
          <Lavori />
        </Suspense>
        <Suspense>
          <Prenotazione />
        </Suspense>
        <Suspense>
          <Servizi />
        </Suspense>
        <Suspense>
          <Method />
        </Suspense>
        <Suspense>
          <Test />
        </Suspense>
        <Suspense>
          <Faq />
        </Suspense>
        <Suspense>
          <Contact />
        </Suspense>
      </main>
      <Suspense>
        <Footer />
        <MobileCtaBar />
        <ScaldaImmagini />
      </Suspense>
    </>
  );
}
