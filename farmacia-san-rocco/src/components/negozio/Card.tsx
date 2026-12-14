import Link from "next/link";
import { categoria, coloreDi, euro, sconto, type Prodotto } from "@/lib/negozio";
import { Aggiungi } from "./Aggiungi";
import { Confezione } from "./Confezione";

export function Etichette({ p }: { p: Prodotto }) {
  const s = sconto(p);
  if (!s && !p.badge) return null;
  return (
    <p className="bollini">
      {s > 0 && <span className="bollino bollino-sconto">−{s}%</span>}
      {p.badge === "novita" && <span className="bollino bollino-novita">Novità</span>}
      {p.badge === "consigliato" && <span className="bollino bollino-consiglio">
          Consigliato<span className="bollino-lungo"> dal farmacista</span>
        </span>}
    </p>
  );
}

export function Prezzo({ p, grande = false }: { p: Prodotto; grande?: boolean }) {
  return (
    <p className={`prezzo${grande ? " prezzo-grande" : ""}${p.pieno ? " prezzo-offerta" : ""}`}>
      <span className="sr-only">Prezzo: </span>
      {euro(p.prezzo)}
      {p.pieno && (
        <s>
          <span className="sr-only">invece di </span>
          {euro(p.pieno)}
        </s>
      )}
    </p>
  );
}

export function Card({ p, h = "h3" }: { p: Prodotto; h?: "h2" | "h3" }) {
  const c = categoria(p.cat);
  const Titolo = h;
  return (
    <article className="card" style={{ "--fondo": c.fondo } as React.CSSProperties}>
      <div className="card-foto">
        <Confezione forma={p.forma} colore={coloreDi(p)} etichetta={p.etichetta} />
        <Etichette p={p} />
      </div>
      <div className="card-corpo">
        <p className="card-cat">{c.nome}</p>
        <Titolo className="card-nome">
          <Link href={`/prodotto/${p.slug}`} className="card-link">
            {p.nome}
          </Link>
        </Titolo>
        <p className="card-formato">{p.formato}</p>
        <div className="card-piede">
          <Prezzo p={p} />
          <Aggiungi slug={p.slug} nome={p.nome} />
        </div>
      </div>
    </article>
  );
}

export function Griglia({ prodotti, h }: { prodotti: Prodotto[]; h?: "h2" | "h3" }) {
  return (
    <ul className="griglia">
      {prodotti.map((p) => (
        <li key={p.slug}>
          <Card p={p} h={h} />
        </li>
      ))}
    </ul>
  );
}
