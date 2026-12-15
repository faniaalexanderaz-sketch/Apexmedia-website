import type { Metadata } from "next";
import Link from "next/link";
import { PLATINUM } from "@data/prodotti";
import { CartaInMano, ConvienePlatinum } from "@/components/prodotti/Platinum";
import { TestataProdotto } from "@/components/prodotti/TestataProdotto";
import { Illustrativo } from "@/components/prodotti/Illustrativo";
import { Prenotami } from "@/components/prodotti/Prenotami";
import { Termine } from "@/components/Termine";

export const metadata: Metadata = {
  title: "Cittadella Platinum: la carta di credito per chi viaggia",
  description: "Assicurazione viaggio per tutta la famiglia, nessuna commissione sulle valute, sale d'attesa in aeroporto, protezione acquisti 180 giorni. Calcola se ti conviene. Sito dimostrativo.",
};

const euro = (n: number) => `${n.toLocaleString("it-IT", { useGrouping: "always" })} €`;

export default function PaginaPlatinum() {
  return (
    <>
      <TestataProdotto
        scura
        percorso={[
          { href: "/carte", nome: "Carte" },
          { href: "/carte/platinum", nome: "Cittadella Platinum" },
        ]}
        occhiello="Carta di credito"
        titolo={
          <>
            Cittadella Platinum.
            <br />
            <em className="text-ottone-chiaro">Per chi parte spesso.</em>
          </>
        }
        sotto="Viaggi assicurati, valute senza commissioni, una persona al telefono a qualsiasi ora. E se spendi abbastanza, il canone non lo paghi."
      >
        <CartaInMano />
      </TestataProdotto>

      <section className="contenitore mt-12" aria-label="La Platinum in cifre">
        <dl className="grid gap-px overflow-hidden rounded-[6px] border border-pietra bg-pietra sm:grid-cols-2 lg:grid-cols-4">
          {[
            { v: euro(PLATINUM.canoneAnno), d: "canone l'anno", n: `0 € sopra ${euro(PLATINUM.sogliaCanoneZero)} di spesa` },
            { v: euro(PLATINUM.plafondMax), d: "spesa al mese", n: "il plafond lo decidi con il consulente", t: "Plafond" },
            { v: "0%", d: "commissione sulle valute", n: "le altre carte chiedono l'1,50%" },
            { v: "6", d: "ingressi in sala d'attesa", n: "ogni anno, con un accompagnatore" },
          ].map((x) => (
            <div key={x.d} className="flex flex-col bg-carta p-6">
              <dt className="text-muto">{x.t ? <Termine t={x.t}>{x.d}</Termine> : x.d}</dt>
              <dd className="cifre order-first font-serif text-[2.5rem] leading-none text-notte">{x.v}</dd>
              <dd className="mt-2 text-[0.95rem] text-muto">{x.n}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="contenitore mt-8">
        <Illustrativo>Coperture, partner e cifre sono inventati, come la banca. In una carta vera valgono le condizioni della polizza.</Illustrativo>
      </div>

      {PLATINUM.vantaggi.map((g) => (
        <section key={g.gruppo} className="contenitore griglia mt-20 gap-y-8" aria-labelledby={`t-${g.gruppo}`}>
          <h2 id={`t-${g.gruppo}`} className="titolo-2 col-span-12 md:col-span-4">
            {g.gruppo}
          </h2>
          <dl className="col-span-12 md:col-span-8">
            {g.voci.map((v) => (
              <div key={v.titolo} className="grid gap-2 border-t border-pietra-2 py-6 sm:grid-cols-[minmax(0,16rem)_minmax(0,1fr)] sm:gap-8">
                <dt className="font-serif text-[1.3rem] leading-snug text-notte" style={{ fontWeight: 500 }}>
                  {v.titolo}
                </dt>
                <dd className="text-[1.0625rem] text-muto">{v.testo}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}

      <section className="contenitore mt-24" aria-labelledby="t-conviene">
        <p className="occhiello">Fai due conti</p>
        <h2 id="t-conviene" className="titolo-2 mt-3">
          Ti conviene la Platinum?
        </h2>
        <p className="mt-3 max-w-2xl text-muto">Muovi i cursori con le tue abitudini: sommiamo i vantaggi che useresti davvero e togliamo il canone.</p>
        <div className="mt-10">
          <ConvienePlatinum />
        </div>
      </section>

      <section className="contenitore griglia mt-24 gap-y-8" aria-labelledby="t-requisiti">
        <div className="col-span-12 md:col-span-5">
          <h2 id="t-requisiti" className="titolo-2">
            Cosa serve per averla
          </h2>
          <ul className="mt-6 space-y-3">
            {PLATINUM.requisiti.map((r) => (
              <li key={r} className="flex gap-3 text-[1.0625rem] text-notte">
                <span aria-hidden className="mt-[0.55em] h-1.5 w-1.5 shrink-0 rotate-45 bg-ottone" />
                {r}
              </li>
            ))}
          </ul>
        </div>
        <div className="su-notte col-span-12 self-start rounded-[6px] bg-notte p-7 text-avorio md:col-span-6 md:col-start-7 md:p-9">
          <p className="font-serif text-[1.6rem] leading-snug">Ne parliamo con calma, in filiale. Ti diciamo anche se ti basta una carta più semplice.</p>
          <Prenotami motivo="conto" nota="Vorrei richiedere la carta Cittadella Platinum." className="btn btn-ottone mt-7">
            Prenota un appuntamento
          </Prenotami>
          <p className="mt-5 text-[0.95rem] text-avorio/80">
            Oppure{" "}
            <Link href="/carte" className="link">
              confronta tutte le carte
            </Link>
            .
          </p>
        </div>
      </section>
    </>
  );
}
