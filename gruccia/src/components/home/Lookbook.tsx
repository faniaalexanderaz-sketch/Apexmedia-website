import Link from "next/link";
import Image from "next/image";
import { LOOKBOOK, type VoceLook } from "@data/natale";
import { trovaCapo, euro } from "@data/collezione";
import { foto } from "@/lib/foto";
import { Freccia } from "@/components/Freccia";

const SIZES: Record<VoceLook["formato"], string> = {
  panorama: "100vw",
  verticale: "(max-width: 760px) 86vw, 42vw",
  orizzontale: "(max-width: 760px) 100vw, 75vw",
  dettaglio: "(max-width: 760px) 70vw, 34vw",
};

function Voce({ v }: { v: VoceLook }) {
  const f = foto(v.img);
  const capo = v.slug ? trovaCapo(v.slug) : undefined;
  const corpo = (
    <>
      <div className="lb-foto">
        <Image src={f.src} width={f.width} height={f.height} alt={v.alt} sizes={SIZES[v.formato]} quality={80} placeholder={f.blurDataURL ? "blur" : "empty"} blurDataURL={f.blurDataURL} />
      </div>
      <figcaption className="lb-didascalia">
        <span className="lb-nome">{v.titolo}</span>
        <span className="lb-nota">{v.nota}</span>
        {capo && (
          <span className="lb-prezzo">
            {euro(capo.prezzo)} <Freccia />
          </span>
        )}
      </figcaption>
    </>
  );
  const stile = { "--da": v.da, "--a": v.a, "--giu": `${v.giu ?? 0}vh` } as React.CSSProperties;
  return (
    <figure className={`lb-voce lb-${v.formato}`} style={stile}>
      {v.slug ? (
        <Link href={`/capi/${v.slug}`} className="lb-link" aria-label={`${v.titolo}: apri la scheda`}>
          {corpo}
        </Link>
      ) : (
        corpo
      )}
    </figure>
  );
}

/** Il lookbook dei cappotti: il marchio resta fermo e le foto ci scorrono sopra. */
export function Lookbook() {
  const [apertura, ...resto] = LOOKBOOK;
  return (
    <section className="lookbook" aria-labelledby="lb-titolo">
      <div className="lb-marchio" aria-hidden="true">
        <span>GRUCCIA</span>
      </div>
      <div className="lb-apertura">
        <Image src={foto(apertura.img).src} width={foto(apertura.img).width} height={foto(apertura.img).height} alt={apertura.alt} sizes="100vw" quality={80} placeholder="blur" blurDataURL={foto(apertura.img).blurDataURL} />
        <div className="lb-apertura-testo">
          <p className="etichetta">{apertura.nota}</p>
          <h2 id="lb-titolo" className="lb-titolo">{apertura.titolo}</h2>
        </div>
      </div>
      <div className="lb-griglia">
        {resto.map((v) => (
          <Voce key={v.img + v.titolo} v={v} />
        ))}
      </div>
      <div className="lb-fine">
        <a href="#collezione" className="h-bottone h-bottone-chiaro">
          Tutta la collezione
        </a>
      </div>
    </section>
  );
}
