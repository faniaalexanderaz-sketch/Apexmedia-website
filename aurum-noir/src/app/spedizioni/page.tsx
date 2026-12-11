import type { Metadata } from "next";
import { SPEDIZIONE } from "@/lib/site";
import { ETICHETTA_CONSERVAZIONE } from "@/lib/spedizione";
import { euro } from "@/lib/format";
import type { Conservazione } from "@/lib/catalog/types";
import { Chiusura, Testata } from "@/components/pagina/Pagina";
import { RitoConsegna } from "@/components/home/RitoConsegna";
import { IconaConservazione } from "@/components/ui/Icone";

export const metadata: Metadata = {
  title: "Spedizioni refrigerate: giorni, costi e catena del freddo",
  description: `Fresco e surgelato partono dal lunedì al mercoledì e arrivano il giorno dopo, mai nel weekend. Spedizione refrigerata gratuita da ${euro(SPEDIZIONE.sogliaGratuita)}. Data di consegna a scelta.`,
  alternates: { canonical: "/spedizioni" },
};

const PARTENZE: Record<Conservazione, string> = {
  refrigerato: "Parte lunedì, martedì o mercoledì. Arriva il giorno dopo.",
  surgelato: "Parte lunedì, martedì o mercoledì. Arriva il giorno dopo.",
  ambiente: "Parte dal lunedì al venerdì. Arriva il giorno lavorativo successivo.",
};

const FAQ = [
  { d: "Perché il fresco non parte il giovedì e il venerdì?", r: "Perché arriverebbe o resterebbe in deposito nel fine settimana. Preferiamo non rischiare nemmeno un'ora fuori dalla catena del freddo." },
  { d: "Ho un carrello misto: come funziona?", r: "Il carrello si divide da solo in spedizioni separate per tipo di conservazione. Vedi ogni costo prima di pagare, e sopra la soglia sono tutte gratuite." },
  { d: "E se non sono in casa?", r: "Il corriere ti avvisa il giorno prima con la fascia oraria. Il box isotermico mantiene la temperatura per almeno 48 ore, ma ti chiediamo di mettere il prodotto in frigorifero appena arriva." },
  { d: "Spedite all'estero?", r: "Oggi consegniamo in Italia. Per isole minori ed estero scrivi al Concierge prima di ordinare: ti confermiamo tempi e catena del freddo." },
  { d: "Ordino un regalo: posso scegliere la data?", r: "Sì. Al checkout scegli la data di consegna tra quelle valide, il destinatario e il testo del biglietto. Il prezzo non compare nel pacco." },
];

export default function Pagina() {
  const tipi = Object.keys(ETICHETTA_CONSERVAZIONE) as Conservazione[];
  return (
    <>
      <Testata voci={[{ nome: "Spedizioni", href: "/spedizioni" }]} etichetta="Spedizioni refrigerate" titolo={<>Il freddo <em>non si interrompe</em>.</>} testo={`Ordini entro le ${SPEDIZIONE.orarioLimite}:00 partono in giornata, nei giorni validi. Spedizione refrigerata gratuita da ${euro(SPEDIZIONE.sogliaGratuita)}.`} />
      <section className="wrap pb-16" aria-label="Tipi di spedizione">
        <ul className="grid gap-5 md:grid-cols-3">
          {tipi.map((c) => {
            const e = ETICHETTA_CONSERVAZIONE[c];
            return (
              <li key={c} className="rounded-2xl border border-filetto bg-velluto p-7">
                <IconaConservazione tipo={c} className="h-8 w-8 text-aurum" />
                <h2 className="titolo mt-5 text-3xl">{e.nome}</h2>
                <p className="etichetta mt-2 text-perla">{e.temperatura}</p>
                <p className="mt-4 text-[15px] text-avorio/85">{PARTENZE[c]}</p>
                <p className="mt-2 text-[14px] text-fumo">{e.imballo}</p>
                <p className="mt-6 border-t border-filetto pt-4 text-[15px]">
                  {euro(SPEDIZIONE.costi[c])} <span className="text-fumo">· gratuita da {euro(SPEDIZIONE.sogliaGratuita)}</span>
                </p>
              </li>
            );
          })}
        </ul>
      </section>
      <section className="wrap py-10" aria-label="Il Rito della Consegna">
        <RitoConsegna />
      </section>
      <section className="wrap max-w-3xl py-20" aria-labelledby="faq-sped">
        <h2 id="faq-sped" className="titolo text-4xl">
          Domande frequenti
        </h2>
        <div className="mt-6 divide-y divide-filetto border-y border-filetto">
          {FAQ.map((f) => (
            <details key={f.d} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 text-[17px]">
                {f.d}
                <span aria-hidden="true" className="text-aurum transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 text-[15px] text-avorio/80">{f.r}</p>
            </details>
          ))}
        </div>
      </section>
      <Chiusura titolo={<>Scegli tu <em>il giorno</em>.</>} cta="Entra in boutique" href="/boutique" />
    </>
  );
}
