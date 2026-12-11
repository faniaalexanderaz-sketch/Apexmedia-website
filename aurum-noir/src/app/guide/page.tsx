import type { Metadata } from "next";
import { GUIDE } from "@/lib/guide";
import { Testata } from "@/components/pagina/Pagina";
import { Link } from "@/components/motion/TransitionLink";

export const metadata: Metadata = {
  title: "Guide: come servire il caviale, Beluga o Oscietra, come tagliare il jamón",
  description: "Le guide della Maison: servire il caviale, scegliere tra Beluga e Oscietra, tagliare e conservare il jamón ibérico.",
  alternates: { canonical: "/guide" },
};

export default function Pagina() {
  return (
    <>
      <Testata voci={[{ nome: "Guide", href: "/guide" }]} etichetta="Le guide della Maison" titolo={<>Sapere, <em>prima</em> di assaggiare.</>} testo="Poche regole, spiegate bene. Per servire, scegliere e conservare senza sprecare nulla." />
      <div className="wrap pb-24">
        <ul className="grid gap-5 md:grid-cols-3">
          {GUIDE.map((g) => (
            <li key={g.slug} data-rivela className="group relative flex flex-col justify-between rounded-2xl border border-filetto p-7 transition-colors hover:border-aurum/50" style={{ background: `linear-gradient(160deg, ${g.atmo}, #0a0a0b 80%)` }}>
              <div>
                <p className="etichetta text-aurum">{g.etichetta}</p>
                <h2 className="titolo mt-4 text-4xl">
                  <Link href={`/guide/${g.slug}`} className="after:absolute after:inset-0">
                    {g.titolo}
                  </Link>
                </h2>
                <p className="mt-4 text-[15px] text-avorio/80">{g.descrizione}</p>
              </div>
              <p className="etichetta mt-8 text-cenere">{g.lettura} min di lettura →</p>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
