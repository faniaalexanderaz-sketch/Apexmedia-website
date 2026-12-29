import { Suspense } from "react";
import { Nav } from "@/components/sections/Nav";
import { Hero } from "@/components/sections/Hero";
import { TrustStrip } from "@/components/sections/TrustStrip";
import { LoghiClienti } from "@/components/sections/LoghiClienti";
import { Impact } from "@/components/sections/Impact";
import { ServicesMarquee } from "@/components/sections/ServicesMarquee";
import { Showcase } from "@/components/sections/Showcase";
import { Work } from "@/components/sections/Work";
import { Servizi } from "@/components/sections/Servizi";
import { Method } from "@/components/sections/Method";
import { Test } from "@/components/sections/Test";
import { Team } from "@/components/sections/Team";
import { Faq } from "@/components/sections/Faq";
import { Contact } from "@/components/sections/Contact";
import { Videocall } from "@/components/sections/Videocall";
import { CtaVideochiamata } from "@/components/CtaVideochiamata";
import { Footer } from "@/components/sections/Footer";
import { MobileCtaBar } from "@/components/MobileCtaBar";
import { BottoneTest } from "@/components/BottoneTest";
import { CustomCursor } from "@/components/CustomCursor";
import { ScaldaImmagini } from "@/components/ScaldaImmagini";
import { showTeam } from "@/data/team";

export default function Home() {
  return (
    <>
      <a
        href="#lavori"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-20 focus:z-[60] focus:bg-giallo focus:px-4 focus:py-2"
      >
        Salta al contenuto
      </a>
      <Nav />
      <main className="pt-[calc(var(--nav-h)+4px)]">
        <Hero />
        <LoghiClienti />
        <Suspense>
          <Videocall />
        </Suspense>
        {/* Ogni sezione sotto la piega è un confine di Suspense: React la idrata in un task separato,
            così il browser può dipingere l’hero prima di finire tutto il JavaScript */}
        <Suspense>
          <ServicesMarquee />
        </Suspense>
        <Suspense>
          <Test />
        </Suspense>
        <Suspense>
          <Impact />
        </Suspense>
        {/* Google e Meta Partner: più in basso, dopo i numeri ("partner certificati") */}
        <TrustStrip />
        <Suspense>
          <Showcase />
        </Suspense>
        <Suspense>
          <Work />
        </Suspense>
        <CtaVideochiamata
          testo="Ti piace? Ne parliamo in 20 minuti."
          posizione="striscia-lavori"
        />
        <Suspense>
          <Servizi numero="02" />
        </Suspense>
        <Suspense>
          <Method numero="03" />
        </Suspense>
        <CtaVideochiamata
          testo="Il primo passo è una videochiamata. Gratis."
          posizione="striscia-metodo"
        />
        <Suspense>
          <Team />
          <Faq numero={showTeam ? "05" : "04"} />
        </Suspense>
        <CtaVideochiamata
          testo="Hai altre domande? Fammele in videochiamata."
          posizione="striscia-faq"
        />
        <Suspense>
          <Contact numero={showTeam ? "06" : "05"} />
        </Suspense>
      </main>
      <Suspense>
        <Footer />
        <MobileCtaBar />
        <BottoneTest />
        <CustomCursor />
        <ScaldaImmagini />
      </Suspense>
    </>
  );
}
