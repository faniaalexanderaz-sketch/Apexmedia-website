import Link from "next/link";
import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Piede } from "@/components/Piede";
import { Forma } from "@/components/Marchio";
import { BottonePrenota } from "@/components/Prossimo";
import { BarraMobile } from "@/components/Prossimo";
import { CassettoPigro } from "@/components/Apex";

export const metadata: Metadata = { title: "Pagina non trovata · Moro & Associati" };

export default function NonTrovata() {
  return (
    <>
      <Header />
      <main id="contenuto" className="gabbia attesa">
        <Forma variante={1} />
        <p className="occhiello">Errore 404</p>
        <h1 className="t-xxl" style={{ color: "var(--color-bosco)", maxWidth: "14ch" }}>
          Questa pagina è in sala d&apos;attesa.
        </h1>
        <p className="lead">L&apos;indirizzo è sbagliato o la pagina non esiste più. Nel frattempo, il resto dello studio è aperto.</p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem 1.5rem", alignItems: "center" }}>
          <Link className="btn btn--bosco btn--grande" href="/">
            Torna alla pagina principale
          </Link>
          <BottonePrenota className="link" />
        </div>
      </main>
      <Piede />
      <BarraMobile />
      <CassettoPigro />
    </>
  );
}
