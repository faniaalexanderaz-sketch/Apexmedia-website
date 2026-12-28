/* Pagina di catalogo: titolo, filtri come etichette in alto, griglia a 2 colonne sul telefono. */
import Link from "next/link";
import { CATEGORIE, PRODOTTI, type Prodotto } from "@/lib/catalogo";
import { TETTO_PENSIERO } from "@/lib/home";
import type { Stagione } from "@/lib/stagioni";
import { Scheda } from "./Scheda";

export function Catalogo({ titolo, testo, prodotti, attiva, stagione }: {
  titolo: string; testo: string; prodotti: Prodotto[]; attiva: string; stagione: Stagione;
}) {
  // la categoria di stagione passa davanti alle altre
  const ordinate = [...CATEGORIE].sort((a, b) => Number(b.id === stagione.categoria) - Number(a.id === stagione.categoria));
  const filtri = [
    { id: "tutte", nome: "Tutte", href: "/composizioni" },
    ...ordinate.map((c) => ({ id: c.id, nome: c.nome, href: `/collezioni/${c.id}` })),
    { id: "fino-a-50", nome: `Fino a ${TETTO_PENSIERO}\u00a0€`, href: "/collezioni/fino-a-50" },
  ];
  return (
    <div className="contenitore catalogo">
      <header className="catalogo__testa">
        <h1 className="titolo-2">{titolo}</h1>
        <p className="testo">{testo}</p>
      </header>
      <nav className="filtri" aria-label="Filtra le composizioni">
        <ul>
          {filtri.map((f) => (
            <li key={f.id}>
              <Link className="filtro" href={f.href} aria-current={f.id === attiva ? "page" : undefined}>{f.nome}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <p className="dato catalogo__conta">{prodotti.length === 1 ? "1 composizione" : `${prodotti.length} composizioni`} su {PRODOTTI.length}</p>
      <div className="scaffale">
        {prodotti.map((p, i) => <Scheda key={p.id} p={p} urgente={i < 4} livello={2} />)}
      </div>
    </div>
  );
}
