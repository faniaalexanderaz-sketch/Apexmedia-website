import Image from "next/image";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Piede } from "@/components/Info";
import { CassettoPigro } from "@/components/Apex";

export default function NonTrovata() {
  return (
    <>
      <Header />
      <main id="contenuto" className="nontrovata">
        <div>
          <h1 className="titolo">Questa pagina non c’è</h1>
          <p className="sommarietto">L’indirizzo è sbagliato o la pagina è stata tolta. Listino, colori e orari sono in copertina.</p>
          <Link className="bottone bottone--primo bottone--grande" href="/">
            Torna alla copertina
          </Link>
        </div>
        <Image src="/ritagli/babylights.webp" alt="" width={1231} height={1200} sizes="(max-width: 860px) 80vw, 560px" quality={70} />
      </main>
      <Piede />
      <CassettoPigro />
    </>
  );
}
