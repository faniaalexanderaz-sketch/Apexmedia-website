import Link from "next/link";
import { MESTIERE } from "@/data/officina";
import { PREZZO_DIAGNOSI, SERVIZI, durata, euro } from "@/data/listino";
import Colonne from "../Colonne";
import Testata from "../Testata";
import Esploso from "../Esploso";
import { FiltroOlio, LEGENDA_FILTRO } from "../Disegni";

export default function Listino() {
  return (
    <section id="listino" data-tav="03" className="tavola" aria-labelledby="titolo-listino">
      <Colonne />
      <Testata tav="03" titolo="Listino indicativo" nota="Prezzi IVA inclusa · aggiornato a dicembre 2026" />
      <div className="griglia relative py-10 md:py-14">
        <div className="col-span-12 lg:col-span-8">
          <h2 id="titolo-listino" className="t-espanso text-[clamp(30px,4.4vw,60px)]">
            Quanto costa, scritto prima.
          </h2>
          <p className="mt-4 max-w-[52ch] text-[17px]">
            Il prezzo &quot;da&quot; vale per un&apos;utilitaria. Tocca una riga: si apre il preventivo con quel lavoro già scelto e il
            prezzo per la tua auto.
          </p>

          <div className="mt-8 border-t-[1.5px] border-nero" role="list" aria-label="Servizi del listino">
            <div className="hidden grid-cols-[92px_1fr_92px_110px_52px] border-b border-nero py-2 md:grid" aria-hidden="true">
              <span className="t-etichetta">Codice</span>
              <span className="t-etichetta">Servizio</span>
              <span className="t-etichetta">Tempo medio</span>
              <span className="t-etichetta text-right">Prezzo da</span>
              <span />
            </div>
            {SERVIZI.map((s) => (
              <div role="listitem" key={s.codice}>
                <Link
                  href={`/preventivo?servizio=${s.codice}`}
                  className="riga-listino group grid grid-cols-[1fr_auto] gap-x-4 border-b border-nero py-4 no-underline md:grid-cols-[92px_1fr_92px_110px_52px] md:items-center md:py-3"
                >
                  <span className="font-mono text-[13px] text-grigio md:text-[14px] md:text-nero">
                    {s.codice}
                    <span className="md:hidden"> · {s.minuti ? durata(s.minuti) : s.unita}</span>
                  </span>
                  <span className="col-start-1 row-start-2 md:col-start-auto md:row-start-auto">
                    <span className="t-largo block text-[19px] md:text-[20px]">{s.nome}</span>
                    <span className="block text-[14px] text-grigio">{s.descrizione}</span>
                  </span>
                  <span className="hidden font-mono text-[14px] md:block">{s.minuti ? durata(s.minuti) : "—"}</span>
                  <span className="row-span-2 self-center text-right font-mono md:row-span-1">
                    <span className="sr-only">prezzo da </span>
                    <span className="text-[22px] font-semibold">{euro(s.da)}</span>
                    {s.unita ? <span className="block text-[12px] text-grigio">{s.unita}</span> : null}
                  </span>
                  <span
                    className="hidden size-11 items-center justify-center justify-self-end border-[1.5px] border-nero bg-carta font-mono text-[20px] md:flex"
                    aria-hidden="true"
                  >
                    →
                  </span>
                  <span className="sr-only">: apri il preventivo con questo lavoro</span>
                </Link>
              </div>
            ))}
            <div role="listitem" className="grid grid-cols-[1fr_auto] gap-x-4 border-b border-nero bg-cemento py-4 md:grid-cols-[92px_1fr_92px_110px_52px] md:items-center md:py-3">
              <span className="font-mono text-[13px] md:text-[14px]">DGN-0x</span>
              <span className="col-start-1 row-start-2 md:col-start-auto md:row-start-auto">
                <span className="t-largo block text-[19px] md:text-[20px]">Diagnosi di un sintomo</span>
                <span className="block text-[14px]">Se poi fai la riparazione da noi, la scaliamo dal conto.</span>
              </span>
              <span className="hidden font-mono text-[14px] md:block">30 min</span>
              <span className="row-span-2 self-center text-right font-mono text-[22px] font-semibold md:row-span-1">{euro(PREZZO_DIAGNOSI)}</span>
              <span className="hidden md:block" />
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-3 border-[1.5px] border-nero bg-white p-4 sm:flex-row sm:items-center">
            <p className="flex-1 text-[16px]">
              <span className="font-semibold">Sai già cosa ti serve?</span> Prenota il tagliando: scegli giorno e ora, il prezzo te lo confermiamo all&apos;accettazione.
            </p>
            <Link href="/prenota" className="btn btn-giallo whitespace-nowrap">
              Prenota il tagliando
            </Link>
          </div>

          <h3 className="t-etichetta mt-10 text-[14px]">Note</h3>
          <ol className="mt-3 grid gap-x-8 gap-y-5 md:grid-cols-2">
            {MESTIERE.map((m, i) => (
              <li key={m.voce} className="grid grid-cols-[28px_1fr] border-t border-nero pt-3">
                <span className="font-mono text-[14px] font-semibold">{i + 1}.</span>
                <span>
                  <span className="t-etichetta block text-blu">{m.voce}</span>
                  <span className="mt-1 block text-[15px]">{m.testo}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>

        <figure className="col-span-12 mt-12 md:col-span-6 md:col-start-4 lg:col-span-3 lg:col-start-10 lg:mt-0 lg:pl-6">
          <div className="lg:sticky lg:top-24">
            <p className="t-etichetta mb-2 text-grigio">DIS. 03.1 · filtro olio a cartuccia</p>
            <Esploso modo="smonta" inizio="top 80%" fine="center 30%" className="mx-auto max-w-[260px]">
              <FiltroOlio />
            </Esploso>
            <figcaption className="mt-2 border-t border-nero pt-2 font-mono text-[12px]">
              {LEGENDA_FILTRO.map(([n, t]) => (
                <span key={n} className="block">
                  <b className="font-semibold">{n}</b> · {t}
                </span>
              ))}
            </figcaption>
          </div>
        </figure>
      </div>
    </section>
  );
}
