import Link from "next/link";
import { FASI, PRATICA_ESEMPIO } from "@/data/pratica";
import { targaLeggibile } from "@/data/auto";
import { euro } from "@/data/listino";
import { Freccia, Spunta } from "../Icone";

/** Fascia nera: la pratica di esempio, vera, presa dai dati. */
export default function Segui() {
  const p = PRATICA_ESEMPIO;
  const passo = p.passi[p.faseIniziale];
  return (
    <section id="segui" className="su-scuro fascia bg-gomma py-16 text-white lg:py-28" aria-labelledby="titolo-segui">
      <div className="dentro grid gap-10 lg:grid-cols-12 lg:gap-8">
        <div className="lg:col-span-5">
          <h2 id="titolo-segui" className="t-espanso text-[clamp(46px,7vw,96px)]">
            Segui la tua auto dal telefono
          </h2>
          <p className="mt-5 max-w-[42ch] text-[18px] text-[#e9e6e0]">
            Con il numero di pratica e la targa vedi a che punto è il lavoro. Se troviamo altro, approvi le voci una per una: senza il tuo sì
            non le facciamo.
          </p>
          <Link href={`/stato?pratica=${p.numero}&targa=${p.targa}`} className="btn mt-7 w-full sm:w-auto">
            Apri la pratica di esempio
            <Freccia />
          </Link>
          <p className="mt-2">
            <Link href="/stato" className="link inline-flex min-h-11 items-center text-[16px] font-semibold">
              Ho già un numero di pratica
            </Link>
          </p>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <div className="rounded-[var(--r-m)] bg-white p-5 text-gomma md:p-8">
            <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b-[3px] border-gomma pb-4">
              <p>
                <span className="block text-[14px] font-semibold text-grafite">Pratica di esempio</span>
                <span className="t-prezzo cifre block text-[clamp(34px,5vw,52px)]">{p.numero}</span>
              </p>
              <p className="text-[15px] sm:text-right">
                <span className="cifre block font-bold tracking-[0.06em]">{targaLeggibile(p.targa)}</span>
                <span className="block text-grafite">{p.auto}</span>
              </p>
            </div>
            <ol className="mt-4">
              {FASI.map((f, i) => {
                const fatta = i < p.faseIniziale;
                const ora = i === p.faseIniziale;
                return (
                  <li
                    key={f.chiave}
                    className={`flex items-center gap-3 py-2 text-[17px] ${ora ? "-mx-3 rounded-[var(--r-s)] bg-minio px-3 font-bold" : fatta ? "font-semibold" : "text-grafite"}`}
                    aria-current={ora ? "step" : undefined}
                  >
                    <span className="grid size-6 flex-none place-items-center">
                      {fatta ? <Spunta size={18} /> : <span className={`block size-2.5 rounded-full ${ora ? "bg-gomma" : "border-2 border-[var(--perla)]"}`} />}
                    </span>
                    <span className="flex-1">{f.nome}</span>
                    {fatta || ora ? <span className="cifre text-[15px] font-semibold">{p.passi[i].ora}</span> : null}
                  </li>
                );
              })}
            </ol>
            <p className="mt-4 text-[16px]">
              <strong className="font-semibold">{passo.chi}:</strong> {passo.nota}
            </p>
            <ul className="mt-4 border-t border-[var(--filo-forte)]">
              {p.aggiuntive.map((a) => (
                <li key={a.id} className="flex items-baseline justify-between gap-4 border-b border-[var(--filo)] py-2.5 text-[16px]">
                  <span>{a.nome}</span>
                  <span className="t-prezzo text-[26px]">{euro(a.prezzo)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
