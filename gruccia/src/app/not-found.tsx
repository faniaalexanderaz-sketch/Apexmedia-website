import Link from "next/link";
import { foto } from "@/lib/foto";
import { Freccia } from "@/components/Freccia";

export default function NonTrovato() {
  const f = foto("foto/boutique-poltrona");
  return (
    <main className="vuoto">
      <div className="vuoto-anta" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/_next/image?url=${encodeURIComponent(f.src)}&w=1280&q=70`} alt="" width={f.width} height={f.height} />
      </div>
      <div className="vuoto-testo">
        <p className="etichetta secondario">Errore 404</p>
        <h1 className="t-xl">Questo capo è già stato venduto.</h1>
        <p className="corpo secondario">O forse non è mai stato in vetrina. Sulla gruccia è rimasto solo il cartellino.</p>
        <Link href="/#collezione" className="azione sottolineata">
          Torna alla collezione <Freccia />
        </Link>
      </div>
    </main>
  );
}
