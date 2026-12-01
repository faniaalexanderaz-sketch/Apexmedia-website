import type { Metadata } from "next";
import Prezzi, { Spunta } from "@/components/Prezzi";
import PacchettoYouTube from "@/components/PacchettoYouTube";
import Domande from "@/components/Domande";
import VistaPrezzi from "@/components/VistaPrezzi";
import { DomandeLd, Offerte } from "@/components/DatiStrutturati";
import { GARANZIA, PIANI, PROVA, euro, postiFondatori } from "@/lib/offerta";

export const metadata: Metadata = {
  title: "Prezzi: da 190 € al mese, prova a 49 €",
  description:
    "Start 190 €/mese, Growth 290 €/mese, Pro 490 €/mese. Annuale con 2 mesi gratis. Prova a 49 € scalati se ti abboni entro 14 giorni. Disdici quando vuoi.",
  alternates: { canonical: "/prezzi" },
};

type Riga = { voce: string; prova: string | boolean; valori: (string | boolean)[] };

const RIGHE: Riga[] = [
  { voce: "Video", prova: "1 da 15 s", valori: ["3 al mese", "6 al mese", "12 al mese"] },
  { voce: "Durata", prova: "15 s", valori: ["30 o 60 s", "30 o 60 s", "30 o 60 s"] },
  { voce: "Video in lavorazione insieme", prova: "1", valori: ["1", "1", "2"] },
  { voce: "Consegna", prova: "48 ore", valori: ["48 ore", "48 ore", "24 ore, con priorità"] },
  { voce: "Tutti i 12 stili", prova: true, valori: [true, true, true] },
  { voce: "Revisioni illimitate", prova: true, valori: [true, true, true] },
  { voce: "Formati", prova: "9:16", valori: ["9:16 e 1:1", "Tutti", "Tutti"] },
  { voce: "Sottotitoli", prova: false, valori: [false, true, true] },
  { voce: "2 varianti di gancio per test A/B", prova: false, valori: [false, true, true] },
  { voce: "Canale diretto con chi anima", prova: false, valori: [false, false, true] },
  { voce: "Video tuoi per sempre, anche dopo la disdetta", prova: true, valori: [true, true, true] },
  { voce: "Pausa e disdetta quando vuoi", prova: "—", valori: [true, true, true] },
];

function Cella({ v }: { v: string | boolean }) {
  if (v === true)
    return (
      <span className="inline-flex">
        <Spunta />
        <span className="sr-only">Incluso</span>
      </span>
    );
  if (v === false)
    return (
      <span className="text-fumo/70" aria-label="Non incluso">
        —
      </span>
    );
  return <span>{v}</span>;
}

const AVVISI: Record<string, string> = {
  pagamenti: "I pagamenti online si stanno attivando in questi giorni. Scrivici e ti attiviamo noi il piano.",
  errore: "Il pagamento non è partito. Riprova tra un attimo o scrivici.",
};

export default async function PaginaPrezzi({ searchParams }: PageProps<"/prezzi">) {
  const sp = await searchParams;
  const avviso = typeof sp.avviso === "string" ? AVVISI[sp.avviso] : undefined;
  return (
    <>
      {avviso ? (
        <p role="status" className="bg-corallo px-4 py-3 text-center font-semibold text-ink">
          {avviso}
        </p>
      ) : null}
      <VistaPrezzi />
      <Offerte />
      <DomandeLd />
      <section className="pb-16 pt-14 md:pt-20">
        <div className="wrap">
          <p data-entra="macchina" className="occhiello text-lime">
            Canone fisso, niente sorprese
          </p>
          <h1 data-entra="lettere" data-ritardo="0.1" className="titolo mt-5 max-w-[18ch] text-[clamp(48px,7vw,100px)]">
            Prezzi dei video animati in abbonamento
          </h1>
          <p data-entra="blur" data-ritardo="0.35" className="mt-6 max-w-[56ch] text-[19px] text-fumo">
            Da {euro(PIANI[0].mensile)} al mese, consegna in 48 ore, revisioni illimitate. Paghi annuale e hai 2 mesi
            gratis.
          </p>
          <div data-scatto="hero" className="mt-10">
            <Prezzi posti={postiFondatori()} />
          </div>
          <p className="mt-8 flex items-start gap-3 text-[17px]">
            <span className="mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-lime text-[13px] font-bold text-ink" aria-hidden>
              ✓
            </span>
            <span>
              <strong className="font-semibold">Garanzia.</strong> {GARANZIA}
            </span>
          </p>
          <div className="mt-10">
            <PacchettoYouTube />
          </div>
          <p className="mt-3 text-[15px] text-fumo">Prezzi in euro. Il trattamento IVA è indicato in fattura.</p>
        </div>
      </section>

      <section className="chiara sezione">
        <div className="wrap">
          <h2 data-entra="righe" className="titolo text-[clamp(40px,5.6vw,76px)]">Il confronto completo</h2>
          <div data-scatto className="mt-10 overflow-x-auto rounded-[28px] bg-ink text-panna">
            <table className="w-full min-w-[720px] border-collapse text-left text-[16px]">
              <caption className="sr-only">Cosa è incluso in ogni piano</caption>
              <thead>
                <tr className="border-b border-panna/10">
                  <th scope="col" className="p-5 font-semibold text-fumo">
                    Cosa ricevi
                  </th>
                  <th scope="col" className="p-5">
                    <span className="titolo text-[22px]">{PROVA.nome}</span>
                    <span className="block text-[14px] font-normal text-fumo">{euro(PROVA.prezzo)} una volta</span>
                  </th>
                  {PIANI.map((p) => (
                    <th key={p.id} scope="col" className={`p-5 ${p.consigliato ? "bg-lime text-ink" : ""}`}>
                      <span className="titolo text-[22px]">{p.nome}</span>
                      <span className={`block text-[14px] font-normal ${p.consigliato ? "text-ink/75" : "text-fumo"}`}>
                        {euro(p.mensile)}/mese
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {RIGHE.map((r) => (
                  <tr key={r.voce} className="border-b border-panna/10 last:border-0">
                    <th scope="row" className="p-5 font-medium">
                      {r.voce}
                    </th>
                    <td className="p-5">
                      <Cella v={r.prova} />
                    </td>
                    {r.valori.map((v, i) => (
                      <td key={i} className={`p-5 ${PIANI[i].consigliato ? "bg-lime/10" : ""}`}>
                        <Cella v={v} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="sezione">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <h2 data-entra="parole" className="titolo max-w-[12ch] text-[clamp(40px,5.6vw,76px)]">
            Domande sui prezzi
          </h2>
          <div data-scatto>
            <Domande />
          </div>
        </div>
      </section>
    </>
  );
}
