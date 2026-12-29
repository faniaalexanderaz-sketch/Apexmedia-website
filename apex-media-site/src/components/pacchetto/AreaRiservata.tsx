import Image from "next/image";
import { Container } from "@/components/ui/Container";
import { AREA } from "@content/pacchetto-2027";
import { Binario } from "./Scorrimento";

/** Una finestra con dentro una schermata vera: versione larga dal tablet in su, ritaglio da telefono sotto. */
function Finestra({ n }: { n: number }) {
  const p = AREA.passi[n];
  return (
    <div className="p27-finestra">
      <div className="p27-finestra-barra">
        <i aria-hidden="true" />
        <i aria-hidden="true" />
        <span className="truncate">
          {AREA.progetto}
          <span className="hidden sm:inline"> · {p.dove}</span>
        </span>
        <span className="p27-esempio">{AREA.avviso}</span>
      </div>
      <div className="p27-schede" aria-hidden="true">
        {AREA.passi.map((q, i) => (
          <span key={q.nome} data-qui={i === n ? "" : undefined}>
            {q.nome}
          </span>
        ))}
      </div>
      <div className="p27-vista">
        <Image
          src={p.grande.src}
          width={p.grande.width}
          height={p.grande.height}
          alt={p.alt}
          sizes="(min-width: 1100px) 1040px, 94vw"
          loading="lazy"
          className="hidden sm:block"
        />
        <Image
          src={p.telefono.src}
          width={p.telefono.width}
          height={p.telefono.height}
          alt={p.alt}
          sizes="94vw"
          loading="lazy"
          className="sm:hidden"
        />
      </div>
    </div>
  );
}

/**
 * 4.3 Dentro l'area riservata: tutta larga, blu elettrico. Una finestra grande che sul computer resta ferma
 * mentre scorri e cambia schermata a ogni passo; sul telefono le finestre sono una sotto l'altra, ciascuna
 * con il suo testo. Le schermate sono vere (progetto dimostrativo Kinetica, dati di esempio): lo dice la nota.
 */
export function AreaRiservata({ as: Titolo = "h2" }: { as?: "h1" | "h2" }) {
  return (
    <section id="area-riservata" aria-labelledby="p27-area" className="p27-area">
      <Container className="pt-16 lg:pt-24">
        <Titolo id="p27-area" className="p27-h2 max-w-[18ch] !leading-[1.1]" data-entra>
          {AREA.titolo}
        </Titolo>
        <p className="mt-5 max-w-[52ch] text-[15px] font-medium leading-snug text-surface/85 lg:text-[16px]" data-entra>
          {AREA.nota}
        </p>
      </Container>
      <Binario>
        <div className="p27-palco">
          <Container className="py-10 lg:py-6">
            <ol role="list" className="p27-passi">
              {AREA.passi.map((p, i) => (
                <li key={p.nome} className="p27-passo" data-n={i}>
                  <Finestra n={i} />
                  <div className="p27-passo-testo">
                    <strong>
                      <span className="mr-3 font-mono text-[0.42em] font-semibold tracking-[0.06em] text-giallo">0{i + 1}</span>
                      {p.nome}
                    </strong>
                    <p>{p.testo}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Container>
        </div>
      </Binario>
      <div className="h-10 lg:h-16" aria-hidden="true" />
    </section>
  );
}
