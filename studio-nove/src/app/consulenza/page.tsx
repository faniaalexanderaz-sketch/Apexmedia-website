import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Piede } from "@/components/Info";
import { Consulenza } from "@/components/Consulenza";
import { BadgeApex, CassettoPigro } from "@/components/Apex";
import { Folio, Foto, Titolo } from "@/components/Tipo";

export const metadata: Metadata = {
  title: "Consulenza colore online · Studio N°9",
  description: "Mandaci una foto dei tuoi capelli: ti rispondiamo entro 24 ore con un preventivo per il colore. Studio N°9, Alessandria.",
};

export default function Pagina() {
  return (
    <>
      <Header />
      <main id="contenuto" className="pagina consulenza">
        <Folio rubrica="Consulenza" pagina={20} />
        <div className="consulenza-griglia">
          <aside className="consulenza-margine">
            <Titolo as="h1" className="titolo--xl titolo--subito" parti={["Mandaci una ", { em: "foto" }, " dei tuoi capelli."]} />
            <p className="occhiello">Dicci cosa vuoi. Ti diremo cosa ti sta meglio, e quanto costa davvero.</p>
            <Foto
              src="/img/piega.webp"
              alt="Mani della stylist che asciugano a spazzola una cliente"
              w={1200}
              h={801}
              className="consulenza-foto"
              sizes="(max-width: 760px) 100vw, 35vw"
              didascalia="La consulenza è gratuita. Il preventivo vale trenta giorni."
            />
          </aside>
          <Consulenza />
        </div>
      </main>
      <Piede />
      <CassettoPigro />
      <BadgeApex />
    </>
  );
}
