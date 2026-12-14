import type { Contenuti } from "@/lib/contenuti";
import { Button } from "@/components/ui/Button";
import { PromemoriaForm, type TestiPromemoria } from "./PromemoriaForm";
import { messaggiPromemoria } from "./testi";

/** Le scritte del modulo, scelte dalla titolare (nome, telefono e attività sono quelle del modulo Richiamami) */
export function testiPromemoria(c: Contenuti): TestiPromemoria {
  return {
    nome: c.t("tutte.modulo.nome"),
    telefono: c.t("tutte.modulo.telefono"),
    telefonoEsempio: c.t("tutte.modulo.telefono-esempio"),
    attivita: c.t("tutte.modulo.attivita"),
    data: c.t("prodotti.promemoria.data"),
    dataAiuto: c.t("prodotti.promemoria.data-aiuto"),
    privacyPrima: c.t("tutte.modulo.privacy-prima"),
    privacyLink: c.t("tutte.modulo.privacy-link"),
    privacyDopo: c.t("prodotti.promemoria.privacy-dopo"),
    pulsante: c.t("prodotti.promemoria.pulsante"),
    conferma: c.t("prodotti.promemoria.conferma"),
    prossima: c.t("prodotti.promemoria.prossima"),
    passata: c.t("prodotti.promemoria.passata"),
    passataDopo: c.t("prodotti.promemoria.passata-dopo"),
    connessione: c.t("tutte.errori.connessione"),
    messaggi: messaggiPromemoria(c),
  };
}

/** Sezione completa, con il modulo: sta nella pagina Prodotti */
export function Promemoria({ pagina, c }: { pagina: string; c: Contenuti }) {
  return (
    <section id="promemoria" className="scuro sezione scroll-mt-[var(--h-testata-compatta)] bg-inchiostro" aria-labelledby="titolo-promemoria">
      <div className="contenitore griglia gap-y-12">
        <div className="col-span-12 lg:col-span-5">
          <p className="sopratitolo mb-5 md:mb-6">{c.t("prodotti.promemoria.sopra")}</p>
          <h2 id="titolo-promemoria" className="titolo-sezione" data-rivela="">
            {c.t("prodotti.promemoria.titolo")}
          </h2>
          <p className="testo-grande mt-6 max-w-[26em] text-[color:var(--testo-2)]">{c.t("prodotti.promemoria.testo")}</p>
        </div>
        <div className="col-span-12 lg:col-span-6 lg:col-start-7">
          <PromemoriaForm pagina={pagina} testi={testiPromemoria(c)} />
        </div>
      </div>
    </section>
  );
}

/** Versione compatta per la home: una riga e un pulsante, il modulo resta nella pagina Prodotti */
export function PromemoriaCompatto({ c }: { c: Contenuti }) {
  return (
    <section id="promemoria-home" className="border-t border-[var(--linea)] bg-sabbia" aria-labelledby="titolo-promemoria-home">
      <div className="contenitore griglia items-center gap-y-8 py-14 md:py-20">
        <div className="col-span-12 lg:col-span-7">
          <p className="sopratitolo mb-5">{c.t("prodotti.promemoria.sopra")}</p>
          <h2 id="titolo-promemoria-home" className="titolo-sezione !text-[clamp(1.9rem,1.2rem+2.6vw,3.5rem)]" data-rivela="">
            {c.t("prodotti.promemoria.titolo")}
          </h2>
          <p className="misura mt-5 text-[color:var(--testo-2)]">{c.t("prodotti.promemoria.testo")}</p>
        </div>
        <div className="col-span-12 lg:col-span-4 lg:col-start-9 lg:justify-self-end">
          <Button href="/prodotti#promemoria" variante="primary" freccia className="max-sm:w-full">
            {c.t("prodotti.promemoria.pulsante")}
          </Button>
        </div>
      </div>
    </section>
  );
}
