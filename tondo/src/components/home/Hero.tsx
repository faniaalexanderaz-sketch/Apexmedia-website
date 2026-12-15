import Link from "next/link";
import { PizzaAutomatica } from "./PizzaAutomatica";

export function Hero() {
  return (
    <section data-tinta="pesca" className="relative overflow-hidden bg-[var(--color-pesca)]">
      <div className="contenitore grid items-center gap-4 pt-8 pb-16 md:pt-14 lg:min-h-[calc(100dvh-68px)] lg:grid-cols-[1.05fr_1fr] lg:pb-20">
        <div className="relative z-10">
          <p className="etichetta bg-[var(--color-crema)] ring-2 ring-[var(--color-nero)]">Pizzeria d&apos;asporto · Alessandria</p>
          <h1 className="titolo titolo-xl mt-5">
            La tua pizza,
            <br />
            come la vuoi tu.
          </h1>
          <p className="titolo mt-4 max-w-[22ch] text-[clamp(1.25rem,2.4vw,1.9rem)] font-semibold text-[var(--color-oltremare)]">
            Il forno ci mette il resto.
          </p>
          <p className="mt-5 max-w-[44ch] text-[1.08rem] text-[var(--color-nero-2)]">
            Impasto a 72 ore, ingredienti di stagione con la provenienza scritta. La componi qui, la segui fino al citofono.
          </p>
          <div className="mt-8 flex items-center gap-6">
            <Link href="/componi" className="btn-tondo" style={{ ["--d" as string]: "152px" }}>
              Componi
              <br />
              la tua
            </Link>
            <div className="flex flex-col gap-1">
              <Link href="/#menu" className="link inline-flex min-h-11 items-center text-[1.08rem]">
                Scegli dal menu
              </Link>
              <span className="text-[0.92rem] text-[var(--color-nero-2)]">Margherita 7 €, consegna gratis sopra i 30 €</span>
            </div>
          </div>
        </div>

        <div className="relative -mr-[18vw] ml-auto w-[min(118vw,560px)] sm:mr-0 lg:w-full lg:max-w-[680px] lg:-mr-24">
          <PizzaAutomatica className="aspect-square w-full" />
          <span
            className="adesivo absolute top-[2%] left-[2%] h-[96px] w-[96px] bg-[var(--color-pistacchio)] p-2 text-[0.8rem] md:h-[118px] md:w-[118px] md:text-[0.95rem]"
            style={{ ["--r" as string]: "-12deg" }}
          >
            72 ore
            <br />
            di impasto
          </span>
          <span
            className="adesivo absolute right-[16%] bottom-[2%] h-[86px] w-[86px] bg-[var(--color-crema)] p-2 text-[0.72rem] ring-2 ring-[var(--color-nero)] md:right-[8%] md:h-[104px] md:w-[104px] md:text-[0.82rem]"
            style={{ ["--r" as string]: "9deg" }}
          >
            Asporto
            <br />
            pronto in
            <br />
            20 min
          </span>
        </div>
      </div>
    </section>
  );
}
