import type { Metadata } from "next";
import BottoneCheckout from "@/components/BottoneCheckout";
import VideoDemo from "@/components/VideoDemo";
import { Spunta } from "@/components/Prezzi";
import { GARANZIA, PROVA, STILI, euro } from "@/lib/offerta";

export const metadata: Metadata = {
  title: "Prova il primo video animato a 49 €",
  description:
    "Un video animato da 15 secondi nello stile che scegli, consegnato in 48 ore. Se ti abboni entro 14 giorni i 49 € ti vengono scalati.",
  alternates: { canonical: "/prova" },
};

const COSA = [
  "1 video da 15 secondi, formato verticale 9:16",
  "Lo stile lo scegli tu, tra i 12",
  "Consegna in 48 ore lavorative",
  "Modifiche finché non ti convince",
  "Il video è tuo: usalo dove vuoi, anche negli annunci",
  "Abbonati entro 14 giorni e i 49 € ti vengono scalati",
];

const DOPO = [
  "Paghi 49 € con carta su Stripe.",
  "Ricevi un'email con il link alla tua area cliente.",
  "Compili il modulo: obiettivo, stile, testo, logo.",
  "In 48 ore lavorative il video è nella tua area.",
];

export default function Prova() {
  const vetrina = [STILI[3], STILI[0], STILI[11]];
  return (
    <>
      <section className="relative">
        <div className="wrap grid min-h-[calc(100svh-68px)] items-center gap-12 py-12 lg:grid-cols-[1.1fr_1fr]">
          <div>
            <p data-entra="macchina" className="occhiello text-lime">
              Prova · {euro(PROVA.prezzo)} una volta, senza abbonamento
            </p>
            <h1 data-entra="lettere" data-ritardo="0.1" className="titolo mt-5 text-[clamp(48px,7vw,96px)]">
              Il tuo primo video animato a 49 €
            </h1>
            <ul data-scatto="hero" className="mt-8 flex flex-col gap-3 text-[18px]">
              {COSA.map((x) => (
                <li key={x} className="flex gap-3">
                  <Spunta />
                  {x}
                </li>
              ))}
            </ul>
            <div data-scatto="hero" className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <BottoneCheckout piano="prova" className="btn btn-lime !min-h-14 !px-7 !text-[17px]">
                Paga 49 € e inizia <span className="freccia" aria-hidden>→</span>
              </BottoneCheckout>
              <p className="text-[15px] text-fumo">Pagamento sicuro con Stripe</p>
            </div>
            <p data-entra="blur" data-ritardo="0.35" className="mt-6 max-w-[52ch] text-[16px] text-fumo">
              <strong className="font-semibold text-panna">Garanzia.</strong> {GARANZIA}
            </p>
          </div>
          <div data-scatto="hero" className="grid grid-cols-3 gap-3 lg:gap-4">
            {vetrina.map((s, i) => (
              <div key={s.slug} className={i === 1 ? "lg:-translate-y-8" : "lg:translate-y-8"}>
                <VideoDemo slug={s.slug} titolo={s.nome} colore={s.colore} className="!rounded-[20px]" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="chiara sezione">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <h2 data-entra="righe" className="titolo max-w-[12ch] text-[clamp(40px,5.6vw,76px)]">
            Cosa succede dopo il pagamento
          </h2>
          <ol className="flex flex-col">
            {DOPO.map((x, i) => (
              <li key={x} data-scatto className="flex items-baseline gap-6 border-b border-ink/10 py-6 text-[20px] first:pt-0">
                <span className="titolo w-12 shrink-0 text-[40px]">{i + 1}</span>
                {x}
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
