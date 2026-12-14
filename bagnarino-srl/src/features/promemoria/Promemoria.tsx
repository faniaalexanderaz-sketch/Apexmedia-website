import { Button } from "@/components/ui/Button";
import { PromemoriaForm } from "./PromemoriaForm";

const TITOLO = "Non perdere la scadenza della verifica.";
const TESTO = "Il registratore di cassa telematico va verificato periodicamente. Lasciaci la data dell’ultima verifica: ti avvisiamo noi prima della scadenza.";

/** Sezione completa, con il modulo: sta nella pagina Prodotti */
export function Promemoria({ pagina }: { pagina: string }) {
  return (
    <section id="promemoria" className="scuro sezione scroll-mt-[var(--h-testata-compatta)] bg-inchiostro" aria-labelledby="titolo-promemoria">
      <div className="contenitore griglia gap-y-12">
        <div className="col-span-12 lg:col-span-5">
          <p className="sopratitolo mb-5 md:mb-6">Verificazione periodica</p>
          <h2 id="titolo-promemoria" className="titolo-sezione" data-rivela="">
            {TITOLO}
          </h2>
          <p className="testo-grande mt-6 max-w-[26em] text-[color:var(--testo-2)]">{TESTO}</p>
        </div>
        <div className="col-span-12 lg:col-span-6 lg:col-start-7">
          <PromemoriaForm pagina={pagina} />
        </div>
      </div>
    </section>
  );
}

/** Versione compatta per la home: una riga e un pulsante, il modulo resta nella pagina Prodotti */
export function PromemoriaCompatto() {
  return (
    <section className="border-t border-[var(--linea)] bg-sabbia" aria-labelledby="titolo-promemoria-home">
      <div className="contenitore griglia items-center gap-y-8 py-14 md:py-20">
        <div className="col-span-12 lg:col-span-7">
          <p className="sopratitolo mb-5">Verificazione periodica</p>
          <h2 id="titolo-promemoria-home" className="titolo-sezione !text-[clamp(1.9rem,1.2rem+2.6vw,3.5rem)]" data-rivela="">
            {TITOLO}
          </h2>
          <p className="misura mt-5 text-[color:var(--testo-2)]">{TESTO}</p>
        </div>
        <div className="col-span-12 lg:col-span-4 lg:col-start-9 lg:justify-self-end">
          <Button href="/prodotti#promemoria" variante="primary" freccia className="max-sm:w-full">
            Avvisami prima della scadenza
          </Button>
        </div>
      </div>
    </section>
  );
}
