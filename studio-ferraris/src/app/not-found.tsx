import Link from "next/link";
import { Foto } from "@/components/Foto";
import { Freccia } from "@/components/Freccia";
import { Colophon } from "@/components/Colophon";

export default function NonTrovata() {
  return (
    <main className="secondaria">
      <section className="pagina griglia" aria-labelledby="abrogato">
        <header className="articolo__testa" style={{ marginBottom: 48 }}>
          <span className="articolo__riga" aria-hidden="true" />
          <p className="articolo__numero">
            <span className="sc">Art.</span>
            <span className="num" style={{ fontSize: "clamp(3rem, 1rem + 4.4vw, 5.5rem)", textDecoration: "line-through", textDecorationThickness: "2px", textDecorationColor: "var(--ceralacca)" }}>
              404
            </span>
          </p>
          <div className="articolo__titoli">
            <h1 className="articolo__titolo" id="abrogato">
              Articolo abrogato
            </h1>
            <p className="articolo__rubrica">La pagina che cerchi non è più in vigore, o non lo è mai stata.</p>
          </div>
        </header>
        <ol className="commi">
          <li className="comma">
            <span className="comma__n" aria-hidden="true">
              1.
            </span>
            <p className="comma__testo">
              L&apos;indirizzo potrebbe essere sbagliato, oppure la pagina è stata spostata. Il contenuto dello studio è tutto nell&apos;indice.
            </p>
            <p className="nota">
              <span className="nota__n">1</span>
              Abrogazione: eliminazione di una norma dall&apos;ordinamento. Qui, più modestamente, di una pagina.
            </p>
          </li>
          <li className="comma">
            <span className="comma__n" aria-hidden="true">
              2.
            </span>
            <div className="comma__testo">
              <p style={{ margin: "0 0 18px" }}>Se cercavi un avvocato, la strada più breve è questa:</p>
              <p style={{ display: "flex", flexWrap: "wrap", gap: "14px 28px", alignItems: "center", margin: 0 }}>
                <Link className="riquadro riquadro--pieno" href="/prima-consulenza">
                  Prenota la prima consulenza <Freccia />
                </Link>
                <Link className="azione" href="/">
                  Torna all&apos;indice <Freccia />
                </Link>
              </p>
            </div>
          </li>
        </ol>
        <div className="tavola">
          <Foto nome="portici" alt="Un portico deserto del centro storico, nella nebbia del mattino" sizes="(max-width: 1099px) 100vw, 80vw" />
        </div>
      </section>
      <Colophon />
    </main>
  );
}
