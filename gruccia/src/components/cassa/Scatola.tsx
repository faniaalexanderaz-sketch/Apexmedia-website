"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { trovaCapo, euro } from "@data/collezione";
import { MAISON } from "@data/maison";
import type { Riga } from "@/lib/borsa";
import { foto, fotoCapo } from "@/lib/foto";
import { registra, gsap, ridotto } from "@/lib/moto";
import { Freccia } from "@/components/Freccia";
import { Badge } from "@/components/guscio/Badge";

/**
 * La conferma d'ordine è l'apertura della scatola, vista dall'alto e tutta in 2D:
 * il coperchio si solleva, la velina si apre in due falde, sotto c'è il tessuto e il biglietto con il numero.
 */
export function Scatola({ numero, righe, totale, biglietto, nome, ritiro }: { numero: string; righe: Riga[]; totale: number; biglietto: string; nome: string; ritiro: boolean }) {
  const radice = useRef<HTMLElement>(null);
  const primo = trovaCapo(righe[0]?.slug ?? "") ?? trovaCapo("cappotto-marengo")!;
  const tessuto = primo.macro ? foto(`foto/macro-${primo.slug}`) : fotoCapo(primo.slug, "fronte");
  const fondo = foto("ritagli/scatola-fondo");
  const coperchio = foto("ritagli/scatola-coperchio");
  const velina = foto("ritagli/velina");

  useEffect(() => {
    registra();
    const el = radice.current!;
    const q = (s: string) => el.querySelector<HTMLElement>(s);
    if (ridotto()) {
      gsap.set([q(".coperchio"), q(".falda-s"), q(".falda-d")], { autoAlpha: 0 });
      gsap.set([q(".biglietto-ordine"), q(".scatola-testo")], { autoAlpha: 1 });
      return;
    }
    const tl = gsap.timeline({ delay: 0.5 });
    // il coperchio: si stacca appena, poi sale e se ne va
    tl.to(q(".coperchio"), { y: -10, duration: 0.5, ease: "power2.inOut" })
      .to(q(".coperchio"), { y: () => -(q(".coperchio")!.getBoundingClientRect().bottom + 40), rotate: -3, scale: 1.035, duration: 1.4, ease: "expo.inOut" }, ">-0.05")
      .set(q(".coperchio"), { autoAlpha: 0 })
      // la velina: due falde che si aprono verso i lati
      .fromTo(q(".falda-s"), { scaleX: 1, x: 0 }, { scaleX: 0.06, x: "-4%", duration: 1.3, ease: "sipario" }, "-=0.45")
      .fromTo(q(".falda-d"), { scaleX: 1, x: 0 }, { scaleX: 0.06, x: "4%", duration: 1.3, ease: "sipario" }, "<0.1")
      .fromTo(q(".tessuto-dentro img"), { scale: 1.08 }, { scale: 1, duration: 1.8, ease: "sipario" }, "<-0.2")
      // il biglietto sale da sotto il tessuto
      .fromTo(q(".biglietto-ordine"), { autoAlpha: 0, yPercent: 30, rotate: 2 }, { autoAlpha: 1, yPercent: 0, rotate: -1.5, duration: 1.2, ease: "expo.out" }, "-=0.7")
      .fromTo(q(".scatola-testo"), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 1, ease: "expo.out" }, "-=0.6");
    return () => {
      tl.kill();
    };
  }, []);

  return (
    <main className="scatola-pagina" ref={radice}>
      <h1 className="sr">Ordine {numero} confermato</h1>
      <div className="scatola-box">
      <div className="scatola" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="fondo" src={fondo.src} alt="" width={fondo.width} height={fondo.height} />
        <div className="dentro">
          <div className="tessuto-dentro">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={tessuto.src} alt="" style={primo.macro ? undefined : { objectPosition: "50% 55%", scale: "2.4" }} />
          </div>
          <div className="falda falda-s" style={{ backgroundImage: `url(${velina.src})` }} />
          <div className="falda falda-d" style={{ backgroundImage: `url(${velina.src})` }} />
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="coperchio" src={coperchio.src} alt="" width={coperchio.width} height={coperchio.height} />
      </div>

      <figure className="biglietto biglietto-ordine">
        <span className="etichetta biglietto-testa">GRUCCIA</span>
        <blockquote className="biglietto-testo">{biglietto || `Grazie${nome ? `, ${nome}` : ""}. È partito da Corso Roma, piegato a mano.`}</blockquote>
        <figcaption className="etichetta secondario">Ordine {numero}</figcaption>
      </figure>
      </div>

      <div className="scatola-testo">
        <p className="etichetta">Ordine {numero} · confermato</p>
        <p className="t-m">{ritiro ? "Vi aspetta in boutique da domani alle 15.30." : "Arriva in 2–3 giorni, assicurato, con firma alla consegna."}</p>
        <ul className="piccolo secondario">
          {righe.map((r) => {
            const c = trovaCapo(r.slug);
            return c ? (
              <li key={r.id}>
                {c.nome}, taglia {r.taglia}
              </li>
            ) : null;
          })}
          <li className="num">Totale {euro(totale)}</li>
        </ul>
        <p className="piccolo secondario">{MAISON.notaDemo} Nessuna email è stata inviata.</p>
        <div className="scatola-azioni">
          <Link href="/#collezione" className="azione sottolineata">
            Torna alla collezione <Freccia />
          </Link>
          <Link href="/su-appuntamento?servizio=modifiche" className="azione">
            Un orlo da sistemare? Su appuntamento
          </Link>
        </div>
        <Badge inLinea />
      </div>
    </main>
  );
}
