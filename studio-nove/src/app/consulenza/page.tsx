import type { Metadata } from "next";
import Image from "next/image";
import { Header } from "@/components/Header";
import { Piede } from "@/components/Info";
import { Consulenza } from "@/components/Consulenza";
import { BadgeApex, CassettoPigro } from "@/components/Apex";

export const metadata: Metadata = {
  title: "Consulenza colore online · Studio N°9",
  description: "Mandaci una foto dei tuoi capelli: ti rispondiamo entro 24 ore con un preventivo per il colore. Studio N°9, Alessandria.",
};

export default function Pagina() {
  return (
    <>
      <Header />
      <main id="contenuto" className="consulenza">
        <div className="consulenza-lato">
          <h1 className="titolo">Mandaci una foto dei tuoi capelli</h1>
          <p className="sommarietto">Ti rispondiamo entro 24 ore con tecnica, sedute e prezzo. È gratis e il preventivo vale trenta giorni.</p>
          <Image className="consulenza-ritratto" src="/ritagli/pieno.webp" alt="" width={1040} height={1200} sizes="(max-width: 860px) 45vw, 520px" quality={70} preload />
        </div>
        <Consulenza />
      </main>
      <Piede />
      <CassettoPigro />
      <BadgeApex />
    </>
  );
}
