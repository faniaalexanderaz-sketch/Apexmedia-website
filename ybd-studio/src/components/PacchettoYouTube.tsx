import { YOUTUBE, euro, prezzoAnnuo } from "@/lib/offerta";
import { SITO } from "@/lib/sito";
import { Laptop } from "@/components/home/Dispositivi";
import { Spunta } from "@/components/Prezzi";
import BottoneCheckout from "@/components/BottoneCheckout";

/** Il pacchetto premium per un canale di video lunghi. */
export default function PacchettoYouTube() {
  return (
    <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-ink-3 via-ink-2 to-ink p-7 ring-1 ring-lime/30 md:p-12">
      <div className="alone right-[-10%] top-[-20%] h-[420px] w-[520px] bg-lime/10" aria-hidden />
      <div className="relative grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <div>
          <p data-entra="macchina" className="occhiello text-lime">
            Pacchetto premium · video lunghi
          </p>
          <h3 data-entra="lettere" className="titolo mt-4 text-[clamp(40px,5vw,72px)]">
            Il tuo canale YouTube, fatto da noi.
          </h3>
          <p data-entra="blur" data-ritardo="0.3" className="mt-5 max-w-[50ch] text-[18px] text-fumo">
            {YOUTUBE.videoMese} video al mese da oltre 10 minuti: spiegazioni, storie, approfondimenti sul tuo settore. Noi
            scriviamo, animiamo e montiamo. Tu pubblichi e costruisci un pubblico che ti conosce prima ancora di comprare.
          </p>
          <ul className="mt-7 grid gap-3 text-[16px] sm:grid-cols-2">
            {YOUTUBE.punti.map((x, i) => (
              <li key={x} data-entra={i % 2 ? "destra" : "sinistra"} data-ritardo={String(i * 0.05)} className="flex gap-3">
                <Spunta />
                {x}
              </li>
            ))}
          </ul>
          <div className="mt-9 flex flex-col gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="flex items-baseline gap-2">
                <span className="titolo text-[56px] tabular-nums">{euro(YOUTUBE.mensile)}</span>
                <span className="text-fumo">/mese</span>
              </p>
              <p className="text-[14px] text-fumo">
                oppure {euro(prezzoAnnuo(YOUTUBE))} l&apos;anno (2 mesi gratis) · {YOUTUBE.consegna}
              </p>
            </div>
          </div>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <BottoneCheckout piano="youtube" className="btn btn-lime">
              Attiva il pacchetto YouTube <span className="freccia" aria-hidden>→</span>
            </BottoneCheckout>
            <a href={`mailto:${SITO.email}?subject=Pacchetto%20YouTube`} className="btn btn-linea">
              Parliamone prima
            </a>
          </div>
        </div>
        <div className="palco">
          <div data-entra="scala" className="tre-d [transform:rotateY(-12deg)_rotateX(4deg)]">
            <Laptop slug="bernays" titolo="Esempio di video lungo: Il trucco di Bernays" />
          </div>
        </div>
      </div>
    </div>
  );
}
