import Image from "next/image";
import { ORARI_CARTELLO } from "@data/orari";
import { servizio } from "@data/servizi";

const VOCI = [
  { href: "#colore", t: "Quattro modi di fare il colore", d: `da ${servizio("colore").prezzo.corti} €` },
  { href: "#trova", t: "Trova il tuo colore", d: "tre scelte" },
  { href: "#listino", t: "Il listino", d: `da ${servizio("piega").prezzo.corti} €` },
  { href: "#team", t: "Giulia, Marco e Irene", d: "chi è libero prima" },
  { href: "/consulenza", t: "Preventivo con una foto", d: "gratis, 24 ore" },
  { href: "#info", t: "Dove siamo e gli orari", d: `giovedì ${ORARI_CARTELLO[1].ore.replace(" – ", "–")}` },
];

export function Sommario() {
  return (
    <nav className="sommario" aria-labelledby="titolo-sommario">
      <h2 id="titolo-sommario" className="titolo">
        In questo numero
      </h2>
      <Image className="sommario-ritratto" src="/ritagli/ricci.webp" alt="Donna di tre quarti con ricci scuri corti e pieni" width={752} height={1200} sizes="(max-width: 860px) 50vw, 480px" quality={70} />
      <ul className="sommario-voci">
        {VOCI.map((v) => (
          <li key={v.href}>
            <a href={v.href}>
              <span className="sommario-t">{v.t}</span>
              <span className="sommario-d">{v.d}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
