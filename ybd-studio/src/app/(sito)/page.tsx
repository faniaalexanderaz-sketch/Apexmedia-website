import Link from "next/link";
import Apertura from "@/components/Apertura";
import Calcolatore from "@/components/Calcolatore";
import Prezzi from "@/components/Prezzi";
import Domande from "@/components/Domande";
import BottoneCheckout from "@/components/BottoneCheckout";
import { DomandeLd, Offerte } from "@/components/DatiStrutturati";
import ScrollMorbido from "@/components/home/ScrollMorbido";
import Hero from "@/components/home/Hero";
import Metodo from "@/components/home/Metodo";
import Settori from "@/components/home/Settori";
import Formati from "@/components/home/Formati";
import Passi from "@/components/home/Passi";
import Confronto from "@/components/home/Confronto";
import { Telefono } from "@/components/home/Dispositivi";
import { DURATE, GARANZIA, SU_RICHIESTA, postiFondatori } from "@/lib/offerta";
import PacchettoYouTube from "@/components/PacchettoYouTube";
import SceltaDurata from "@/components/SceltaDurata";
import { SITO } from "@/lib/sito";

type Effetto = "sinistra" | "destra" | "sfuma" | "blur" | "lettere" | "parole" | "righe" | "macchina" | "parole-blur" | "scala";

/** Intestazione di sezione: ogni pezzo entra con il suo effetto (vedi Movimento.tsx). */
function Testa({
  occhiello,
  titolo,
  sotto,
  chiara = false,
  effetti = ["macchina", "lettere", "blur"],
}: {
  occhiello: string;
  titolo: string;
  sotto?: string;
  chiara?: boolean;
  effetti?: [Effetto, Effetto, Effetto];
}) {
  return (
    <div className="max-w-[880px]">
      <p data-entra={effetti[0]} className={`occhiello ${chiara ? "text-grafite" : "text-lime"}`}>
        {occhiello}
      </p>
      <h2 data-entra={effetti[1]} data-ritardo="0.1" className="titolo mt-5 text-[clamp(40px,6vw,88px)]">
        {titolo}
      </h2>
      {sotto ? (
        <p
          data-entra={effetti[2]}
          data-ritardo="0.35"
          className={`mt-6 max-w-[56ch] text-[18px] md:text-[21px] ${chiara ? "text-grafite" : "text-fumo"}`}
        >
          {sotto}
        </p>
      ) : null}
    </div>
  );
}

export default function Home() {
  const posti = postiFondatori();
  return (
    <>
      <ScrollMorbido />
      <Apertura />
      <Offerte />
      <DomandeLd />

      <Hero />

      {/* il manifesto: una frase grande */}
      <section className="sezione">
        <div className="wrap">
          <p data-entra="accendi" className="titolo max-w-[20ch] text-[clamp(34px,5vw,72px)] leading-[1.02]">
            Non facciamo video belli e basta.{" "}
            <span className="text-fumo">Facciamo video che la gente guarda fino alla fine, e poi compra.</span>
          </p>
        </div>
      </section>

      {/* il metodo YBD: come si costruisce un reel professionale */}
      <section id="metodo" className="sezione scroll-mt-16">
        <div className="wrap">
          <Testa
            occhiello="Il metodo YBD"
            titolo="Come si fa davvero un reel che vende."
            sotto="Ogni nostro video segue la stessa struttura: triplo hook, promessa, open loop, payoff, una sola azione e loop finale. Eccola, secondo per secondo."
            effetti={["macchina", "lettere", "blur"]}
          />
          <div className="mt-14">
            <Metodo />
          </div>
        </div>
      </section>

      {/* portfolio per settore */}
      <section id="lavori" className="sezione scroll-mt-16">
        <div className="wrap">
          <Testa
            occhiello="Lavori veri, per settore"
            titolo="Guarda cosa facciamo per il tuo lavoro."
            effetti={["macchina", "lettere", "blur"]}
            sotto="Ogni telefono è un video fatto da noi. Tocca e guardalo intero, con l'audio."
          />
          <div className="mt-14">
            <Settori />
          </div>
          <Link href="/portfolio" className="link mt-10 inline-block font-semibold text-lime">
            Tutto il portfolio
          </Link>
        </div>
      </section>

      {/* formati */}
      <section className="sezione">
        <div className="wrap">
          <Testa
            occhiello="Ogni formato, nello stesso abbonamento"
            titolo="Verticale per i social. Orizzontale per il sito."
            effetti={["sinistra", "parole", "sfuma"]}
            sotto="Lo stesso video, adattato per ogni posto dove lo pubblichi. Nel piano Growth e Pro tutti i formati sono inclusi."
          />
          <div className="mt-16">
            <Formati />
          </div>
        </div>
      </section>

      {/* confronto prezzo a video */}
      <section className="chiara sezione">
        <div className="wrap">
          <Testa occhiello="Il conto" titolo="Lo stesso video, a una frazione del prezzo." chiara effetti={["destra", "righe", "sfuma"]} />
          <div className="mt-16">
            <Confronto />
          </div>
        </div>
      </section>

      {/* come funziona */}
      <section id="come-funziona" className="sezione scroll-mt-16">
        <div className="wrap">
          <Testa occhiello="Come funziona" titolo="Dal modulo al video finito, in tre passi." effetti={["macchina", "parole-blur", "sfuma"]} />
          <div className="mt-20">
            <Passi />
          </div>
        </div>
      </section>

      {/* calcolatore */}
      <section className="chiara sezione">
        <div className="wrap">
          <Testa occhiello="Fai i conti" titolo="Quanto risparmi rispetto a un videomaker." chiara effetti={["sinistra", "lettere", "sfuma"]} />
          <div className="mt-12">
            <Calcolatore />
          </div>
        </div>
      </section>

      {/* prezzi */}
      <section id="prezzi" className="sezione scroll-mt-16">
        <div className="wrap">
          <Testa
            occhiello="Prezzi"
            titolo="Da 190 € al mese. Disdici quando vuoi."
            effetti={["macchina", "blur", "parole-blur"]}
            sotto="Un canone fisso, i video ogni settimana. Ai primi 20 clienti il prezzo resta bloccato per sempre."
          />
          <div className="mt-12">
            <Prezzi posti={posti} />
          </div>
          <div data-entra="blur" className="mt-5 flex flex-col gap-4 rounded-[22px] bg-ink-2 p-5 ring-1 ring-panna/10 sm:flex-row sm:items-center">
            <SceltaDurata />
            <p className="text-[16px] text-fumo">
              <span className="font-semibold text-panna">30 o 60 secondi, scegli tu.</span> {DURATE.nota.replace("Scegli tu la durata di ogni video: 30 o 60 secondi, senza costi in più. ", "")} Nessun costo in più.
            </p>
          </div>

          {/* pacchetto premium YouTube */}
          <div className="mt-10">
            <PacchettoYouTube />
          </div>

          {/* su richiesta */}
          <div className="mt-6 rounded-[28px] bg-ink-2 p-7 ring-1 ring-panna/10 md:p-10">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="occhiello text-lime">Su richiesta</p>
                <p data-entra="lettere" className="titolo mt-3 text-[clamp(30px,3.6vw,48px)]">Ti serve qualcosa in più?</p>
              </div>
              <a href={`mailto:${SITO.email}?subject=Preventivo%20YBD%20Studio`} className="btn btn-linea self-start md:self-auto">
                Chiedi un preventivo <span className="freccia" aria-hidden>→</span>
              </a>
            </div>
            <ul className="mt-8 grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
              {SU_RICHIESTA.map((s, i) => (
                <li key={s.nome} data-entra={i % 2 ? "destra" : "sinistra"} data-ritardo={String(i * 0.06)} className="border-t border-panna/10 pt-5">
                  <p className="font-semibold">{s.nome}</p>
                  <p className="mt-1.5 text-[15px] text-fumo">{s.d}</p>
                </li>
              ))}
            </ul>
          </div>

          <p data-entra="parole-blur" className="mt-8 flex items-start gap-3 text-[17px]">
            <span className="mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-lime text-[13px] font-bold text-ink" aria-hidden>
              ✓
            </span>
            <span>
              <strong className="font-semibold">Garanzia.</strong> {GARANZIA}
            </span>
          </p>
        </div>
      </section>

      {/* domande */}
      <section id="domande" className="sezione scroll-mt-16 !pt-0">
        <div className="wrap grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <h2 data-entra="righe" className="titolo max-w-[12ch] text-[clamp(40px,5.6vw,76px)]">
            Le domande di chi ci prova.
          </h2>
          <div data-entra="sfuma" data-ritardo="0.2">
            <Domande />
          </div>
        </div>
      </section>

      {/* chiusura */}
      <section className="relative overflow-hidden bg-lime text-ink">
        <div className="wrap grid items-center gap-12 py-24 md:grid-cols-[1.3fr_1fr] md:py-28">
          <div>
            <h2 data-entra="parole" className="titolo max-w-[13ch] text-[clamp(48px,7.4vw,112px)]">
              Il primo video te lo facciamo a 49 €.
            </h2>
            <p data-entra="blur" data-ritardo="0.4" className="mt-6 max-w-[46ch] text-[19px] text-ink/80">
              15 secondi nello stile che scegli, consegnato in 48 ore. Se ti abboni entro 14 giorni i 49 € te li scaliamo.
            </p>
            <div data-entra="scala" data-ritardo="0.6" className="mt-9">
              <BottoneCheckout piano="prova" className="btn btn-ink !min-h-14 !px-8 !text-[17px]">
                Prova il primo video a 49 € <span className="freccia" aria-hidden>→</span>
              </BottoneCheckout>
            </div>
          </div>
          <div className="palco hidden justify-center md:flex">
            <div data-entra="destra" data-ritardo="0.2" className="w-[58%] max-w-[260px] [transform:rotateY(-14deg)_rotateZ(3deg)]">
              <Telefono slug="barbiere-prezzi" titolo="Esempio di video per un barbiere" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
