import Image from "next/image";
import { TRAINER } from "@/data/catalogo";
import { Righe } from "./Righe";

export function Trainer() {
  return (
    <section id="trainer" className="bg-gesso" aria-labelledby="trainer-titolo">
      <div className="mx-auto max-w-[1440px] px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="occhiello text-cobalto">Trainer</p>
            <Righe id="trainer-titolo" className="titolo titolo-sezione mt-4" righe={["Tre trainer.", "Sempre loro."]} />
          </div>
          <p className="max-w-[30rem] self-end text-[1.08rem] text-grafite-2 lg:col-span-4 lg:col-start-9">
            Niente istruttori a rotazione: chi ti segue a gennaio ti segue anche a giugno, e si ricorda come stava il tuo ginocchio.
          </p>
        </div>
        <ul className="mt-14 grid gap-10 md:grid-cols-3 md:gap-6">
          {TRAINER.map((t, i) => (
            <li key={t.id} className={i === 1 ? "md:mt-24" : i === 2 ? "md:mt-10" : ""} data-entra>
              <div className="relative aspect-[4/5] overflow-hidden rounded-[var(--radius-s)] bg-cobalto-velo">
                <Image src={t.foto} alt={`${t.nome}, trainer di ${t.specializzazione.toLowerCase()}`} fill sizes="(min-width: 768px) 30vw, 92vw" className="object-cover" quality={70} />
              </div>
              <h3 className="titolo-m mt-5 text-[1.6rem]">{t.nome}</h3>
              <p className="mt-1 font-semibold text-cobalto">{t.specializzazione}</p>
              <p className="mt-3 text-grafite-2">{t.bio}</p>
              <ul className="mt-4 grid gap-1.5 border-t border-linea pt-4 text-[0.88rem] text-grafite-2">
                {t.certificazioni.map((c) => (
                  <li key={c} className="flex gap-2">
                    <span className="mt-[0.6em] h-[2px] w-3 shrink-0 bg-arancio" aria-hidden="true" />
                    {c}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
