import Link from "next/link";
import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Piede } from "@/components/Piede";
import { BottonePrenota } from "@/components/Prossimo";
import { CassettoPigro } from "@/components/Apex";

export const metadata: Metadata = { title: "Pagina non trovata · Studio Dentistico Maffei" };

export default function NonTrovata() {
  return (
    <>
      <Header />
      <main id="contenuto" className="gabbia attesa">
        <h1 className="t-xxl">Questa pagina non c&apos;è.</h1>
        <p className="lead">L&apos;indirizzo è sbagliato o la pagina non esiste più. Il resto dello studio è aperto.</p>
        <div className="attesa-azioni">
          <Link className="btn btn--grande" href="/">
            Torna alla pagina principale
          </Link>
          <BottonePrenota className="link" icona={false} />
        </div>
      </main>
      <Piede />
      <CassettoPigro />
    </>
  );
}
