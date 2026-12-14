import { SITO } from "@/config/site";
import { datiTitolare } from "@/lib/datiTitolare";
import { Button } from "@/components/ui/Button";
import { Foto } from "@/components/ui/Foto";

/** 4.6 — rimando al negozio e al coworking, con la foto vera dell'ingresso */
export async function BandaNegozio() {
  const { prezziCoworking } = await datiTitolare();
  return (
    <section className="border-t border-[var(--linea)]" aria-labelledby="titolo-negozio">
      <div className="contenitore griglia items-center gap-y-10 py-16 md:py-24">
        <div className="col-span-12 md:col-span-5 lg:col-span-4">
          <Foto
            foto="ingresso"
            alt="L’ingresso di Bagnarino s.r.l. in corso Lamarmora 46 ad Alessandria, con le insegne Olivetti"
            sizes="(min-width: 1024px) 30vw, (min-width: 768px) 40vw, 100vw"
            didascalia={`L’ingresso, ${SITO.indirizzo.via.charAt(0).toLowerCase() + SITO.indirizzo.via.slice(1)}`}
            proporzione="5 / 4"
          />
        </div>
        <div className="col-span-12 md:col-span-7 md:col-start-7 lg:col-span-7 lg:col-start-6">
          <p className="sopratitolo mb-5">Negozio e coworking</p>
          <h2 id="titolo-negozio" className="titolo-sezione !text-[clamp(1.9rem,1.2rem+2.6vw,3.5rem)]" data-rivela="">
            {SITO.nomeBreve} è anche un negozio e uno spazio di coworking in centro.
          </h2>
          <p className="mt-5 text-[17px] text-[color:var(--testo-2)]">
            Coworking da {prezziCoworking[0].prezzo} € la mezza giornata, {prezziCoworking[1].prezzo} € la giornata, IVA compresa.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button href="/bagnarino" variante="secondary" freccia>
              Scopri chi siamo
            </Button>
            <Button href={SITO.sitoCoworkingConUtm} esterno variante="ghost" freccia evento="click_coworking" datiEvento={{ origine: "banda-home" }}>
              Prenota una postazione
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
