import { contenuti } from "@/lib/contenuti";
import { localBusiness } from "@/lib/datiStrutturati";
import { DatiSito } from "@/components/Sito";
import { JsonLd } from "@/components/JsonLd";
import { Animazioni } from "./Animazioni";
import { FasciaNegozio } from "./FasciaNegozio";
import { MobileActionBar } from "./MobileActionBar";
import { PiedePagina } from "./PiedePagina";
import { Rivela } from "./Rivela";
import { Testata } from "./Testata";

/**
 * Tutto quello che sta attorno a una pagina: fascia "negozio chiuso", testata, piè di
 * pagina, barra del telefono. Legge i contenuti della titolare (o le bozze, se c'è il
 * token dell'anteprima) e li passa anche ai componenti del browser con <DatiSito>.
 */
export async function Guscio({ anteprima, children }: { anteprima?: string; children: React.ReactNode }) {
  const c = await contenuti(anteprima);
  return (
    <DatiSito dati={c.perBrowser()}>
      <a
        href="#contenuto"
        className="sr-only z-[100] rounded-[4px] bg-notte px-5 py-3 font-medium text-carta focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {c.t("tutte.menu.salta")}
      </a>
      <FasciaNegozio c={c} />
      <Testata c={c} />
      <main id="contenuto" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <PiedePagina c={c} />
      <MobileActionBar />
      <Rivela />
      <Animazioni />
      <JsonLd dati={localBusiness(c)} />
    </DatiSito>
  );
}
