/* Riga di servizio (un solo messaggio vero) e testata: marchio a sinistra, categorie al centro, azioni a destra. */
import Link from "next/link";
import { BOTTEGA } from "@/lib/bottega";
import type { Stagione } from "@/lib/stagioni";
import { VoceCarrello } from "./Negozio";
import { Menu } from "./Menu";

export function vociPrincipali(stagione: Stagione): { nome: string; href: string }[] {
  return [
    ...(stagione.categoria === "natale" ? [{ nome: "Natale", href: "/collezioni/natale" }] : []),
    { nome: "Tutte le composizioni", href: "/composizioni" },
    { nome: "Novità", href: "/collezioni/novita" },
    { nome: "Anniversario", href: "/collezioni/anniversario" },
    { nome: "Decorazioni", href: "/collezioni/decorazioni" },
    { nome: "Su misura", href: "/su-misura" },
  ];
}

export function Testata({ stagione }: { stagione: Stagione }) {
  const voci = vociPrincipali(stagione);
  return (
    <>
      <p className="servizio">{stagione.servizio}</p>
      <header className="testata">
        <div className="contenitore testata__riga">
          <Link className="marchio" href="/">
            <span className="marchio__nome">{BOTTEGA.nome}</span>
            <span className="marchio__luogo">{BOTTEGA.luogo}</span>
          </Link>
          <nav className="testata__voci" aria-label="Categorie">
            {voci.map((v) => <Link key={v.href} href={v.href}>{v.nome}</Link>)}
          </nav>
          <div className="testata__azioni">
            <Link className="solo-computer" href="/cerca">Cerca</Link>
            <Link className="solo-computer" href="/account">Accedi</Link>
            <VoceCarrello />
            <Menu voci={voci} />
          </div>
        </div>
      </header>
    </>
  );
}
