import { contenuti } from "@/lib/contenuti";
import { Button } from "@/components/ui/Button";
import { PhoneLink } from "@/components/ui/PhoneLink";

/** L'avviso "questa pagina non c'è": indirizzi sbagliati e pagine spente (es. Prodotti nel piano Base) */
export async function PaginaNonTrovata({ anteprima }: { anteprima?: string }) {
  const c = await contenuti(anteprima);
  return (
    <section id="non-trovata" className="contenitore pt-10 pb-24 md:pt-16 md:pb-36">
      <p className="sopratitolo">{c.t("non-trovata.testo.sopra")}</p>
      <h1 className="titolo-pagina mt-6 max-w-[11em]">{c.t("non-trovata.testo.titolo")}</h1>
      <p className="testo-grande misura mt-8">{c.t("non-trovata.testo.testo")}</p>
      <div className="mt-10 flex flex-col gap-x-7 gap-y-4 sm:flex-row sm:items-center">
        <Button href="/" freccia>
          {c.t("non-trovata.testo.pulsante")}
        </Button>
        <p className="text-[16px] text-[color:var(--testo-2)]">
          {c.t("non-trovata.testo.oppure")} <PhoneLink origine="404" className="link !inline-flex text-[17px] font-medium text-inchiostro" />
        </p>
      </div>
    </section>
  );
}
