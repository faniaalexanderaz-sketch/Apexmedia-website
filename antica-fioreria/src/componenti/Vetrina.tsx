/* Hero-vetrina: una composizione vera, ritagliata, su blu notte. Esce dal bordo, tocca il titolo,
   e porta appeso il cartellino con nome, taglia in foto, prezzo e pulsante d'acquisto. */
import type { CSSProperties } from "react";
import Link from "next/link";
import { preload } from "react-dom";
import { prodottoDaId } from "@/lib/catalogo";
import type { Stagione } from "@/lib/stagioni";
import { euro } from "@/lib/testo";
import { Figura } from "./Figura";
import { Luci } from "./Luci";
import { Aggiungi } from "./Negozio";

const SIZES = "(min-width: 75rem) 45vw, (min-width: 48rem) 30rem, 100vw";

export function Vetrina({ stagione }: { stagione: Stagione }) {
  const p = prodottoDaId(stagione.vetrina.prodotto)!;
  const taglia = p.taglie.find((t) => t.id === p.tagliaIniziale)!;
  const indirizzo = `/composizioni/${p.slug}`;
  const img = p.immagine;
  preload(`${img.base}-${img.larghezze[Math.min(1, img.larghezze.length - 1)]}.avif`, {
    as: "image", fetchPriority: "high", imageSizes: SIZES, type: "image/avif",
    imageSrcSet: img.larghezze.map((l) => `${img.base}-${l}.avif ${l}w`).join(", "),
  });
  const natale = stagione.categoria === "natale";
  return (
    <section
      className="vetrina su-notte"
      style={{ "--ogg-alto": stagione.vetrina.alto, "--sporge": stagione.vetrina.sporge, "--esce": stagione.vetrina.esce } as CSSProperties}
    >
      {stagione.luci && <Luci />}
      <div className="vetrina__griglia">
        <div className="vetrina__testi">
          <h1 className="titolo-1">Composizioni di fiori artificiali fatte a mano ad Alessandria</h1>
          <div className="vetrina__seguito">
            <p className="vetrina__sotto"><span>Le prepariamo in bottega, una alla volta.</span> <span>Le spediamo in tutta Italia in 48/72 ore.</span></p>
            <Link className="pulsante pulsante--linea" href={natale ? "/collezioni/natale" : "/composizioni"}>
              {natale ? "Vedi le composizioni di Natale" : "Vedi tutte le composizioni"}
            </Link>
          </div>
        </div>
        <div className="vetrina__pezzo">
          <Link className="vetrina__collegamento" href={indirizzo} aria-label={`${p.nome}, vai alla scheda`}>
            <Figura img={img} alt={`${p.nome}: ${p.breve}`} sizes={SIZES} urgente appoggia />
          </Link>
          <article className="cartellino cartellino--appeso">
            <h2 className="nome"><Link href={indirizzo}>{p.nome}</Link></h2>
            {p.tagliaFoto && p.taglieClassiche && <p className="dato">In foto: taglia {p.tagliaFoto}</p>}
            <p className="prezzo cartellino__prezzo">{euro(taglia.prezzo)}</p>
            <Aggiungi id={p.id} taglia={taglia.id} />
          </article>
        </div>
      </div>
    </section>
  );
}
