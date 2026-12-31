import Link from "next/link";
import { CASSA, SPEDIZIONE } from "@data/spedizioni";
import { ORDINE_DI_ASSAGGIO } from "@data/vini";
import { contoCassa } from "@/lib/carrello";
import { euro } from "@/lib/soldi";

// Tre casse d'esempio: i prezzi escono dagli stessi conti del carrello.
const ESEMPI = [
  { nome: "Sei Barbera d'Asti", nota: "la cassa di casa", bottiglie: Array(6).fill("barbera-d-asti") as string[] },
  { nome: "Una per vino", nota: "tutte e sei le etichette", bottiglie: ORDINE_DI_ASSAGGIO },
  { nome: "Sei Barbera Superiore", nota: "da mettere via", bottiglie: Array(6).fill("barbera-superiore") as string[] },
];

/** La cassa da 6 come un listino: tre esempi con prezzo pieno e prezzo scontato. */
export function CassaDaSei() {
  return (
    <section aria-labelledby="cassa-titolo" className="cassa">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="cassa-foglia" src="/foto/ritagli/foglia.webp" width={1050} height={1100} alt="" loading="lazy" decoding="async" />
      <div className="contenitore sezione grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-8">
        <div className="lg:col-span-5">
          <h2 id="cassa-titolo" className="titolo t-xl max-w-[9ch] lg:max-w-none">
            Cassa da {CASSA.posti}, {CASSA.sconto}% in meno
          </h2>
          <p className="lead mt-5 max-w-[30rem]">
            Scegli sei bottiglie, anche tutte diverse: lo sconto si applica da solo. Sopra i {euro(SPEDIZIONE.gratisDa, false)} la spedizione è gratis.
          </p>
          <Link href="/shop#cassa" className="btn btn-rosso mt-7 no-underline">
            Componi la cassa
          </Link>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <ul className="listino">
            {ESEMPI.map((e) => {
              const c = contoCassa(e.bottiglie);
              return (
                <li key={e.nome}>
                  <span>
                    <span className="block text-[1.125rem] font-medium">{e.nome}</span>
                    <span className="block text-[0.875rem] text-matita">{e.nota}</span>
                  </span>
                  <s className="num text-[0.9375rem] text-matita">{euro(c.pieno)}</s>
                  <span className="num text-[1.375rem] font-medium whitespace-nowrap">{euro(c.totale)}</span>
                </li>
              );
            })}
          </ul>
          <p className="mt-5 text-[0.9375rem] text-inchiostro-2">
            Preferisci una cassa che arriva da sola ogni tre mesi?{" "}
            <Link href="/wine-club" className="link font-medium text-inchiostro">
              C&apos;è il wine club
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
