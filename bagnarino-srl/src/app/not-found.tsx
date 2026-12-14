import type { Metadata } from "next";
import { Button } from "@/components/ui/Button";
import { PhoneLink } from "@/components/ui/PhoneLink";

export const metadata: Metadata = { title: "Pagina non trovata", robots: { index: false } };

export default function NonTrovata() {
  return (
    <section className="contenitore pt-10 pb-24 md:pt-16 md:pb-36">
      <p className="sopratitolo">Errore 404</p>
      <h1 className="titolo-pagina mt-6 max-w-[11em]">Questa pagina non c’è.</h1>
      <p className="testo-grande misura mt-8">
        Può darsi che l’indirizzo sia cambiato o che ci sia un errore di battitura. Se cercavi l’assistenza per la cassa o la stampante,
        sei a un passo.
      </p>
      <div className="mt-10 flex flex-col gap-x-7 gap-y-4 sm:flex-row sm:items-center">
        <Button href="/" freccia>
          Torna all’assistenza
        </Button>
        <p className="text-[16px] text-[color:var(--testo-2)]">
          Oppure chiama il <PhoneLink origine="404" className="link !inline-flex text-[17px] font-medium text-inchiostro" />
        </p>
      </div>
    </section>
  );
}
