import Image from "next/image";
import { Forma } from "./Marchio";
import { BottonePrenota, PostoCard } from "./Prossimo";
import { Cartella, Foglio, Calcolo, Freccia } from "./Icone";
import foto from "../../public/foto/hero.webp";

export function Hero() {
  return (
    <section className="hero" aria-labelledby="titolo-hero">
      <div className="gabbia">
        <div className="hero-griglia">
          <div>
            <p className="occhiello" style={{ marginBottom: "1.5rem" }}>
              Studio dentistico · Corso Roma 41, Alessandria
            </p>
            {/* Righe già divise nel markup: entrano con CSS senza aspettare il JS (LCP). */}
            <h1 id="titolo-hero" className="t-xxl">
              <span className="riga"><span>Cure chiare,</span></span>
              <span className="riga"><span>prezzi chiari.</span></span>
              <span className="riga"><span className="tenue">Anche per chi ha</span></span>
              <span className="riga"><span className="tenue">paura del dentista.</span></span>
            </h1>
            <p className="lead" style={{ marginTop: "1.75rem" }}>
              Quattro dentisti e due igieniste. Prima di toccare qualsiasi cosa ti spieghiamo cosa vediamo, cosa serve e quanto costa, per iscritto.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.5rem 1.5rem", marginTop: "2rem" }}>
              <BottonePrenota className="btn btn--grande" />
              <a className="link" href="#prezzi">
                Vedi i prezzi indicativi <Freccia size={18} />
              </a>
            </div>
          </div>
          <div className="hero-foto">
            <Forma />
            <div className="maschera">
              <Image src={foto} alt="Una sala dello studio: poltrona, lampada e una grande finestra sul cortile" priority sizes="(max-width: 899px) 100vw, 46vw" quality={70} placeholder="blur" />
            </div>
            <PostoCard />
          </div>
        </div>
        <ul className="fatti">
          <li>
            <Cartella size={26} />
            <b>Prima visita con piano di cura scritto</b>
            60 €, scalati se poi inizi le cure con noi.
          </li>
          <li>
            <Foglio size={26} />
            <b>Preventivo firmato prima di iniziare</b>
            Il prezzo che leggi è quello che paghi. Se cambia qualcosa, te lo diciamo prima.
          </li>
          <li>
            <Calcolo size={26} />
            <b>Pagamento a rate</b>
            Da 300 €: fino a 12 mesi senza interessi, oltre con finanziamento.
          </li>
        </ul>
      </div>
    </section>
  );
}
