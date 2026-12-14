import Image from "next/image";
import { FARMACIA } from "@/lib/dati";
import { Croce } from "../Croce";
import { TitoloParole } from "../TitoloParole";
import { BottonePrenota } from "../prenota/BottonePrenota";
import { OggiAlBanco } from "./OggiAlBanco";

export function Hero() {
  return (
    <section className="hero" aria-labelledby="titolo-hero">
      <div className="hero-testo">
        <p className="occhiello">
          {FARMACIA.via} · Alessandria, {FARMACIA.quartiere}
        </p>
        <TitoloParole
          id="titolo-hero"
          className="hero-titolo"
          parti={[{ testo: "Pressione, analisi rapide e consigli veri." }, { testo: "Sotto casa.", em: true }]}
        />
        <p className="hero-sotto" data-entra>
          Glicemia e colesterolo in 5 minuti, ECG refertato dal cardiologo entro 24 ore, holter e consulenze pelle.
          Prenoti online in un minuto e paghi al banco.
        </p>
        <div className="hero-azioni" data-entra>
          <BottonePrenota>Prenota un servizio</BottonePrenota>
          <a href="#orari" className="link-freccia">
            Orari, turni e parcheggio
          </a>
        </div>
        <dl className="hero-fatti" data-entra>
          <div>
            <dt>Senza ricetta</dt>
            <dd>tutti e sei i servizi</dd>
          </div>
          <div>
            <dt>Paghi dopo</dt>
            <dd>al banco, anche con carta</dd>
          </div>
          <div>
            <dt>Disdici gratis</dt>
            <dd>fino a 2 ore prima</dd>
          </div>
        </dl>
      </div>

      <div className="hero-foto">
        <div className="hero-blocco" aria-hidden />
        <div className="hero-cornice">
          <Image
            src="/img/interno.webp"
            alt="L’interno della farmacia: pareti bianche curve, scaffali illuminati e un lungo banco in legno chiaro per la consulenza"
            fill
            preload
            sizes="(max-width: 860px) 92vw, 42vw"
            className="foto"
            data-parallax="0.08"
          />
        </div>
        <Croce
          size={92}
          className="hero-croce"
                    colori={["#F4D58D", "#2F5D50", "#E8735A", "#2F5D50", "#F4D58D"]}
        />
        <OggiAlBanco />
      </div>
    </section>
  );
}
