import Link from "next/link";
import Colonne from "../Colonne";
import Testata from "../Testata";
import Esploso from "../Esploso";
import { DiscoFreno, LEGENDA_DISCO } from "../Disegni";

export default function Hero() {
  return (
    <section id="inizio" data-tav="02" className="tavola !border-t-0" aria-labelledby="titolo-hero">
      <Colonne />
      <Testata tav="02" titolo="Officina Bormida · Alessandria, dal 1962" nota="DIS. 02.1 · gruppo freno anteriore · scala 1:4" />
      <div className="griglia relative pb-12 pt-8 md:pt-12 lg:pb-20">
        <h1 id="titolo-hero" className="t-espanso col-span-12 text-[clamp(34px,5.1vw,78px)] lg:col-span-8 lg:col-start-1 lg:row-start-1 relative z-10">
          Tre generazioni di mani sporche d&apos;olio.{" "}
          <span className="font-[400] text-blu">Prezzi chiari dal primo giorno.</span>
        </h1>

        <div className="col-span-12 mt-8 flex flex-col gap-6 md:col-span-6 lg:col-span-5 lg:col-start-1 lg:row-start-2 lg:mt-10">
          <p className="max-w-[46ch] text-[17px] md:text-[18px]">
            Meccanica e gomme in Via dei Carradori dal 1962. Calcoli il preventivo da qui, prenoti il giorno e segui la
            riparazione dal telefono, voce per voce.
          </p>

          <ul className="flex flex-col gap-4">
            <li>
              <Link href="/preventivo" className="accesso btn-giallo">
                <span className="t-etichetta">A · un minuto, senza registrarti</span>
                <span className="t-largo text-[26px] md:text-[30px]">Calcola il preventivo</span>
                <span className="text-[15px]">Targa, lavori, prezzo da–a. Il PDF te lo scarichi subito.</span>
                <span className="accesso-freccia" aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
            <li>
              <Link href="/stato" className="accesso btn-blu su-scuro">
                <span className="t-etichetta text-giallo">B · numero di pratica e targa</span>
                <span className="t-largo text-[26px] md:text-[30px]">Segui la tua auto</span>
                <span className="text-[15px]">A che punto è, chi ci lavora, cosa approvare.</span>
                <span className="accesso-freccia" aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
          </ul>
        </div>

        {/* il disegno esce apposta dalla griglia verso destra */}
        <figure className="relative col-span-12 mt-10 md:col-span-6 md:col-start-7 md:-mr-[var(--margine)] md:mt-0 lg:col-span-6 lg:col-start-7 lg:row-span-2 lg:row-start-1 lg:mt-24 lg:pl-6">
          <Esploso modo="monta" inizio="top 64px" fine="bottom 20%">
            <DiscoFreno />
          </Esploso>
          <figcaption className="mt-2 grid grid-cols-1 gap-x-6 border-t border-nero pt-2 font-mono text-[12px] sm:grid-cols-2 md:mr-[var(--margine)]">
            {LEGENDA_DISCO.map(([n, t]) => (
              <span key={n}>
                <b className="font-semibold">{n}</b> · {t}
              </span>
            ))}
          </figcaption>
        </figure>
      </div>

      <div className="relative -mx-[var(--margine)] border-t-[1.5px] border-nero bg-nero px-[var(--margine)] py-8 text-carta md:py-10">
        <p className="t-largo max-w-[30ch] text-[clamp(24px,3.2vw,40px)]">
          Il prezzo finale te lo diciamo prima di toccare la macchina. <span className="bg-giallo px-1 text-nero">Sempre.</span>
        </p>
        <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-1 font-mono text-[13px]">
          <li>Ricambi originali o equivalenti</li>
          <li>Garanzia 12 mesi sul lavoro</li>
          <li>Auto sostitutiva su prenotazione</li>
        </ul>
      </div>
    </section>
  );
}
