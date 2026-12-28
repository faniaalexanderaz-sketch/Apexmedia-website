/* Scheda del catalogo: ritaglio, nome, prezzo, taglie. Niente stelle, bollini o anteprime rapide. */
import type { CSSProperties } from "react";
import Link from "next/link";
import type { Prodotto } from "@/lib/catalogo";
import { euro } from "@/lib/testo";
import { Figura } from "./Figura";

export function Scheda({ p, urgente = false, livello = 3 }: { p: Prodotto; urgente?: boolean; livello?: 2 | 3 }) {
  const Titolo = livello === 2 ? "h2" : "h3";
  const indirizzo = `/composizioni/${p.slug}`;
  const ritaglio = p.immagine.tipo === "ritaglio";
  return (
    <article className="scheda">
      <Link className={"scheda__campo" + (ritaglio ? "" : " scheda__campo--foto")} href={indirizzo} tabIndex={-1} aria-hidden="true">
        <Figura
          img={p.immagine} alt="" urgente={urgente}
          sizes="(min-width: 72rem) 20vw, (min-width: 48rem) 28vw, 42vw"
          stile={{ "--oggetto-l": `${p.immagine.oggettoL}%` } as CSSProperties}
        />
      </Link>
      <Titolo className="nome"><Link href={indirizzo}>{p.nome}</Link></Titolo>
      <p className="prezzo scheda__prezzo">{p.taglie.length > 1 ? "da " : ""}{euro(p.prezzoDa)}</p>
      <p className="dato">{p.tagliaUnica ? "Taglia unica" : p.taglie.length === 1 ? `Solo taglia ${p.taglie[0].nome}` : `${p.taglieClassiche ? "Taglie " : ""}${p.taglie.map((t) => t.nome).join(" · ")}`}</p>
    </article>
  );
}
