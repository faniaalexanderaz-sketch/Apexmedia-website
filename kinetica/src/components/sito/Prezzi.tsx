import Image from "next/image";
import { PREZZI } from "@/data/catalogo";

export function Prezzi() {
  return (
    <section id="prezzi" className="prezzi" aria-labelledby="prezzi-titolo">
      <div className="prezzi-foto" aria-hidden="true">
        <div className="prezzi-riquadro" />
        <Image className="ombra" src="/atleti/swing-ombra.webp" alt="" width={871} height={1500} sizes="(min-width: 1024px) 440px, 45vw" />
        <Image src="/atleti/swing.webp" alt="" width={871} height={1500} sizes="(min-width: 1024px) 440px, 45vw" quality={75} />
      </div>
      <div className="prezzi-testa">
        <h2 id="prezzi-titolo" className="grido">
          Prezzi
        </h2>
        <p>IVA e assicurazione comprese. Niente quota d&apos;iscrizione, nessun vincolo annuale.</p>
      </div>
      <ul className="listino">
        {PREZZI.map((p) => (
          <li key={p.id} className={p.consigliato ? "scelto" : undefined}>
            <h3>{p.nome}</h3>
            <p className="listino-prezzo">
              <strong>{p.prezzo} €</strong>
              <span>{p.unita.replace("60'", "60 minuti")}</span>
            </p>
            <p className="listino-dettaglio">{(p.consigliato ?? p.dettaglio.join(". ") + ".").replaceAll(" €", "\u00a0€")}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
