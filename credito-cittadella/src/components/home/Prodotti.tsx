import Link from "next/link";
import { AGEVOLAZIONI, CARTE, FINALITA, VINCOLI } from "@data/prodotti";
import { TASSI } from "@data/mutuo";
import { euroCent, perc, rata } from "@/lib/mutuo";
import { rataMesi } from "@/lib/prestito";
import { CartaProdotto } from "../prodotti/CartaProdotto";

const PLAT = CARTE.find((c) => c.id === "platinum")!;
const spese = FINALITA.find((f) => f.id === "liquidita")!;
const d12 = VINCOLI.find((v) => v.id === "12")!;

/** I prodotti in home: un conto in primo piano, una carta, poi una riga per ogni calcolo. */
export function ProdottiHome() {
  const righe = [
    { href: "/prestiti", cosa: "Prestiti", cifra: `${euroCent(rataMesi(10_000, spese.tan, 60))}`, dopo: "al mese per 10.000 € in 5 anni", azione: "Calcola la tua rata" },
    { href: "/mutuo", cosa: "Mutuo casa", cifra: `${euroCent(rata(150_000, TASSI.fisso.tan, 25))}`, dopo: "al mese per 150.000 € in 25 anni, tasso fisso", azione: "Calcola il mutuo" },
    { href: "/risparmio", cosa: "Deposito Torrione", cifra: perc(d12.tasso), dopo: "lordo a 12 mesi. Ti diciamo anche il netto", azione: "Quanto guadagni" },
    { href: "/agevolazioni", cosa: "Agevolazioni", cifra: String(AGEVOLAZIONI.length), dopo: "sconti per giovani, famiglie, pensionati e imprese", azione: "Trova le tue" },
  ];
  return (
    <section aria-labelledby="titolo-prodotti" className="contenitore pt-24 md:pt-32">
      <div className="griglia items-end gap-y-6">
        <div className="col-span-12 md:col-span-7" data-rivela>
          <p className="occhiello">Conti, carte, prestiti</p>
          <h2 id="titolo-prodotti" className="titolo-2 mt-3">
            Quello che puoi fare con noi
          </h2>
        </div>
        <p className="col-span-12 text-muto md:col-span-5 md:text-right" data-rivela>
          Ogni prodotto ha il suo calcolo: vedi i numeri prima di venire in filiale.
        </p>
      </div>

      <div className="griglia mt-10 gap-y-5">
        <Link href="/conti/under-35" className="su-notte group col-span-12 grid overflow-hidden rounded-[6px] bg-notte p-7 text-avorio md:p-10 lg:col-span-7" data-rivela>
          <span className="occhiello">Conto Under 35</span>
          <span className="mt-4 flex flex-wrap items-end gap-x-6 gap-y-2">
            <span className="font-serif leading-[0.8]" style={{ fontSize: "clamp(6rem,13vw,10rem)", fontVariationSettings: '"opsz" 60', fontWeight: 400 }}>
              0<span className="text-ottone-chiaro">€</span>
            </span>
            <span className="max-w-[16rem] pb-2 text-[1.125rem] text-avorio/85">di canone fino a 35 anni. Carta, bonifici e prelievi gratis.</span>
          </span>
          <span className="mt-8 flex flex-wrap gap-2 text-[0.9375rem]">
            {["Mutuo −0,30%", "Prestito studio 2,90%", "Cauzione a tasso zero"].map((t) => (
              <span key={t} className="rounded-full border border-ottone-chiaro/60 px-3 py-1">
                {t}
              </span>
            ))}
          </span>
          <span className="mt-8 inline-flex items-center gap-3 font-semibold">
            Tutti i vantaggi
            <span aria-hidden className="grid h-10 w-10 place-items-center rounded-full bg-ottone text-notte transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </span>
        </Link>

        <Link href="/carte/platinum" className="group col-span-12 flex flex-col justify-between gap-6 rounded-[6px] border border-pietra bg-carta p-7 md:p-10 lg:col-span-5" data-rivela>
          <span>
            <span className="occhiello">Carta di credito</span>
            <span className="mt-3 block font-serif text-[2rem] leading-tight text-notte" style={{ fontWeight: 500 }}>
              Cittadella Platinum
            </span>
            <span className="mt-2 block text-muto">Viaggi assicurati, zero commissioni sulle valute. Scopri se ti conviene.</span>
          </span>
          <span className="block max-w-[19rem] -rotate-3 transition-transform duration-500 group-hover:rotate-0">
            <CartaProdotto c={PLAT} nascosta />
          </span>
          <span className="flex items-center justify-between gap-4 font-semibold text-notte">
            <span>
              Oppure <span className="underline decoration-ottone underline-offset-4">tutte le carte</span>
            </span>
            <span aria-hidden className="grid h-10 w-10 place-items-center rounded-full bg-notte text-avorio transition-transform duration-300 group-hover:translate-x-1">
              →
            </span>
          </span>
        </Link>
      </div>

      <ul className="mt-5 border-b border-pietra-2">
        {righe.map((r) => (
          <li key={r.href} data-rivela>
            <Link href={r.href} className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-1 border-t border-pietra-2 py-6 transition-colors hover:bg-carta md:grid-cols-[minmax(0,12rem)_minmax(0,14rem)_minmax(0,1fr)_auto] md:px-3">
              <span className="font-semibold text-notte">{r.cosa}</span>
              <span className="cifre col-start-1 font-serif text-[2rem] leading-none text-notte md:col-start-auto">{r.cifra}</span>
              <span className="col-start-1 text-muto md:col-start-auto">{r.dopo}</span>
              <span className="col-start-2 row-span-3 row-start-1 inline-flex items-center gap-3 font-semibold text-notte md:row-span-1 md:col-start-auto md:row-start-auto">
                <span className="hidden sm:inline">{r.azione}</span>
                <span aria-hidden className="grid h-10 w-10 place-items-center rounded-full border border-ottone transition-colors duration-300 group-hover:bg-notte group-hover:text-avorio">
                  →
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
