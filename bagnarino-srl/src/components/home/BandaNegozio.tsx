import type { Contenuti } from "@/lib/contenuti";
import { euro } from "@/content/riempi";
import { Button } from "@/components/ui/Button";
import { Foto } from "@/components/ui/Foto";

/** 4.6 — rimando al negozio e al coworking, con la foto vera dell'ingresso */
export function BandaNegozio({ c }: { c: Contenuti }) {
  return (
    <section id="negozio" className="border-t border-[var(--linea)]" aria-labelledby="titolo-negozio">
      <div className="contenitore griglia items-center gap-y-10 py-16 md:py-24">
        <div className="col-span-12 md:col-span-5 lg:col-span-4">
          <Foto
            foto={c.foto("home.negozio.foto")}
            sizes="(min-width: 1024px) 30vw, (min-width: 768px) 40vw, 100vw"
            didascalia={c.t("home.negozio.didascalia")}
            proporzione="5 / 4"
          />
        </div>
        <div className="col-span-12 md:col-span-7 md:col-start-7 lg:col-span-7 lg:col-start-6">
          <p className="sopratitolo mb-5">{c.t("home.negozio.sopra")}</p>
          <h2 id="titolo-negozio" className="titolo-sezione !text-[clamp(1.9rem,1.2rem+2.6vw,3.5rem)]" data-rivela="">
            {c.t("home.negozio.titolo")}
          </h2>
          <p className="mt-5 text-[17px] text-[color:var(--testo-2)]">
            {c.t("home.negozio.testo", { mezza: euro(c.coworking.mezza), giornata: euro(c.coworking.giornata) })}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Button href="/bagnarino" variante="secondary" freccia>
              {c.t("home.negozio.pulsante-chi-siamo")}
            </Button>
            <Button href={c.linkCoworking} esterno variante="ghost" freccia evento="click_coworking" datiEvento={{ origine: "banda-home" }}>
              {c.t("home.negozio.pulsante-prenota")}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
