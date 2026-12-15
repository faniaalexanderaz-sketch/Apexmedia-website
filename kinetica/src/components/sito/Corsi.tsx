import { CORSI, ELENCO_CORSI, SETTIMANA, TRAINER } from "@/data/catalogo";
import { LineeCinetiche } from "@/components/ui/LineeCinetiche";
import { Righe } from "./Righe";

export function Corsi() {
  const chi = (id: string) => TRAINER.filter((t) => SETTIMANA.some((x) => x.corso === id && x.trainer === t.id)).map((t) => t.breve);
  return (
    <section id="corsi" className="border-t border-linea bg-gesso" aria-labelledby="corsi-titolo">
      <div className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-12">
            <p className="occhiello text-cobalto">Corsi</p>
            <Righe id="corsi-titolo" className="titolo titolo-sezione mt-4" righe={["Otto corsi,", "da 30 a 60 minuti."]} />
          </div>
          <div className="hidden lg:col-span-4 lg:block">
            <p className="max-w-[22rem] text-[1.05rem] text-grafite-2">Nessuna lezione dura un&apos;ora di troppo: ogni corso ha la sua durata, scritta qui e nel calendario.</p>
            <LineeCinetiche scorre variante="corta" className="mt-8 w-28 text-grafite" />
          </div>
          <ul className="divide-y divide-linea border-y border-linea lg:col-span-8" data-entra>
            {ELENCO_CORSI.map((id) => {
              const c = CORSI[id];
              return (
                <li key={id} className="group grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 py-5 sm:grid-cols-[minmax(0,15rem)_1fr_auto]">
                  <h3 className="titolo-m text-[1.45rem] sm:text-[1.6rem]">{c.nome}</h3>
                  <p className="col-span-2 row-start-2 max-w-[34rem] text-[0.98rem] text-grafite-2 sm:col-span-1 sm:col-start-2 sm:row-start-1">
                    {c.descrizione}
                    <span className="mt-1 block text-[0.85rem] text-grafite-3">
                      {c.livello} · {id === "personal" ? "su appuntamento" : `fino a ${c.capienza} persone`} · con {chi(id).join(", ")}
                    </span>
                  </p>
                  <p className="num self-start text-right text-[1.5rem] font-semibold leading-none sm:text-[1.8rem]">
                    {c.durata}
                    <span className="ml-1 font-sans text-[0.9rem] font-medium text-grafite-2">min</span>
                  </p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
