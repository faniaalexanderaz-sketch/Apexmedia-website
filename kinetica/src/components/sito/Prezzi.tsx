import { PREZZI } from "@/data/catalogo";
import { Icona } from "@/components/ui/Icona";
import { LineeCinetiche } from "@/components/ui/LineeCinetiche";
import { Righe } from "./Righe";

// I prezzi come cartellini appesi: foro, cordino, prezzo grande. Il consigliato è in cipria con il motivo in una riga.

export function Prezzi() {
  return (
    <section id="prezzi" className="su-cobalto relative overflow-hidden bg-cobalto text-gesso" aria-labelledby="prezzi-titolo">
      <LineeCinetiche scorre variante="sezione" className="absolute -right-[6%] top-16 hidden w-[36%] opacity-90 lg:block" />
      <div className="relative mx-auto max-w-[1440px] px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="occhiello text-cipria">Prezzi</p>
            <Righe id="prezzi-titolo" className="titolo titolo-sezione mt-4" righe={["Quattro prezzi,", "IVA compresa."]} />
          </div>
          <p className="max-w-[30rem] self-end text-[1.08rem] text-gesso/85 lg:col-span-4 lg:col-start-9">
            Niente quota d&apos;iscrizione e nessun vincolo annuale: smetti quando vuoi. L&apos;assicurazione è inclusa.
          </p>
        </div>

        <ul className="mt-16 grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
          {PREZZI.map((p, i) => {
            const top = p.consigliato;
            return (
              <li key={p.id} className={`cartellino-wrap ${i % 2 ? "lg:mt-14" : ""}`} data-entra>
                <span className="cartellino-cordino" aria-hidden="true" />
                <article className={`cartellino ${top ? "bg-cipria" : "bg-gesso"} text-grafite`} style={{ ["--giro" as string]: `${[-1.5, 1.2, -0.8, 1.6][i]}deg` }}>
                  <span className="cartellino-foro" aria-hidden="true" />
                  {top && <p className="absolute right-4 top-4 rounded-full bg-arancio px-3 py-1 text-[0.78rem] font-semibold">Consigliato</p>}
                  <h3 className="titolo-m mt-8 text-[1.5rem]">{p.nome}</h3>
                  <p className="mt-4 flex items-baseline gap-1">
                    <span className="num text-[3.6rem] font-semibold leading-none tracking-[-0.02em]">{p.prezzo}</span>
                    <span className="text-[1.5rem] font-semibold">€</span>
                  </p>
                  <p className="text-[0.92rem] text-grafite-2">{p.unita}</p>
                  {top && <p className="mt-4 border-l-[3px] border-arancio pl-3 text-[0.92rem] font-medium leading-snug">{p.consigliato}</p>}
                  <ul className="mt-5 grid gap-2 border-t border-grafite/15 pt-4 text-[0.92rem]">
                    {p.dettaglio.map((d) => (
                      <li key={d} className="flex gap-2">
                        <Icona nome="ok" size={16} className="mt-1 text-cobalto" /> {d}
                      </li>
                    ))}
                  </ul>
                </article>
              </li>
            );
          })}
        </ul>

        <div className="mt-16 flex flex-wrap items-center gap-x-6 gap-y-4">
          <a href="#prova" className="btn btn-azione h-14 px-7">
            Prima la prova, poi decidi
          </a>
          <p className="text-[0.95rem] text-gesso/85">Non sai quale scegliere? Te lo diciamo noi dopo la prova, in base a quante volte vieni.</p>
        </div>
      </div>
    </section>
  );
}
